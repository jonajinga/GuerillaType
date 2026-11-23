import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso, randomToken } from "../crypto.js";
import { cleanPicture, limitUser, readJsonObject } from "./common.js";
import { pictureOf } from "./owner-picture.js";
import { ensureDefaults, markPrefsWritten, prefsWritten, switchOnSql } from "./defaults.js";
import type { Env } from "../env.js";

/* The friends feed (release 39; plans/boards.md, F1 to F3).

   A person's friends see plain events from them: a new personal best, a
   book finished, an achievement earned. Nothing is shared until the
   person turns on the one switch to share (F2); the kinds beneath it say
   which events go. An event arrives here from the person's own device
   after the run that earned it; the Worker keeps it only while the
   switch and its kind are on, and drops it without a word otherwise.

   What an event holds: a speed and the kind of test for a best, a
   book's id from the site's library, an achievement's id. The site
   shows the title or the name from its own lists, so an event carries
   no words anybody wrote.

   Who sees it: friends (a follow returned, both ways) whom neither has
   blocked, while the sharer's switch and the event's kind are still on.
   Turning the switch off deletes every event of one's own, and turning
   a kind off deletes the events of that kind. Every event is deleted
   14 days after it was made (F3; src/sweep.ts). */

export const FEED_TTL_DAYS = 14;
export const DAILY_EVENTS = 20;
const MAX_EVENTS = 100;
const MAX_WPM = 400;

export const FEED_KINDS = ["best", "book", "badge"] as const;
export type FeedKind = typeof FEED_KINDS[number];

export type FeedPrefs = { share: boolean; best: boolean; book: boolean; badge: boolean };
/* Every switch starts on (the owner, 23 November 2026;
   social/defaults.ts): a person's friends see their events unless they
   turn Share with friends, or a kind of it, off. OLD_FEED_PREFS is what
   each started as before then: in a row written before, a switch still
   at an old default of off was never touched, and reads as on. */
export const DEFAULT_FEED_PREFS: FeedPrefs = { share: true, best: true, book: true, badge: true };
export const OLD_FEED_PREFS: FeedPrefs = { share: false, best: true, book: true, badge: true };
const PREF_KEYS = Object.keys(DEFAULT_FEED_PREFS) as (keyof FeedPrefs)[];

/* The site's own ids: a book's slug, an achievement's id, a mode. */
const SITE_ID = /^[a-z0-9][a-z0-9-]{0,79}$/;
const MODES = new Set(["time", "words", "quote", "book", "ranked"]);

export async function feedPrefsOf(env: Env, userId: string): Promise<FeedPrefs> {
  const [r, written] = await Promise.all([
    env.DB.prepare(`SELECT share, best, book, badge FROM feed_prefs WHERE user_id = ?`)
      .bind(userId).first<Record<keyof FeedPrefs, number>>(),
    prefsWritten(env, userId, "feed"),
  ]);
  if (!r) return { ...DEFAULT_FEED_PREFS };
  const out = { ...DEFAULT_FEED_PREFS };
  for (const k of PREF_KEYS) {
    const v = !!r[k];
    out[k] = written || v !== OLD_FEED_PREFS[k] ? v : DEFAULT_FEED_PREFS[k];
  }
  return out;
}

const since = () => new Date(Date.now() - FEED_TTL_DAYS * DAY_MS).toISOString();

/* GET /feed -> { events, prefs }

   Friends' events, newest first: { id, from, pic, kind, data, at }. Events
   whose kind the sharer has since turned off are already deleted. */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureDefaults(env);
  const [rows, prefs] = await Promise.all([
    env.DB.prepare(
      `SELECT e.id, e.kind, e.data, e.at, e.user_id AS uid, u.handle, COALESCE(u.pic, (SELECT q.pic FROM public_profiles q WHERE q.user_id = u.id)) AS pic
         FROM feed_events e
         JOIN users u ON u.id = e.user_id
         LEFT JOIN feed_prefs p ON p.user_id = e.user_id
        WHERE e.at >= ? AND ${switchOnSql("p", "share", "feed")}
          AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ? AND f.follows_id = e.user_id)
          AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = e.user_id AND f.follows_id = ?)
          AND NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ? AND b.blocked_id = e.user_id)
                                                    OR (b.user_id = e.user_id AND b.blocked_id = ?))
        ORDER BY e.at DESC LIMIT ?`,
    ).bind(since(), user.id, user.id, user.id, user.id, MAX_EVENTS).all<any>(),
    feedPrefsOf(env, user.id),
  ]);
  const events = (rows.results ?? []).map((r) => {
    let data: unknown = {};
    try { data = JSON.parse(r.data); } catch {}
    /* Every event is a friend's, so its picture is theirs, always
       (release 41b, social/pictures.ts). */
    return { id: r.id, from: r.handle, pic: pictureOf(env, r.uid, cleanPicture(r.pic)), kind: r.kind, data, at: r.at };
  });
  return json({ events, prefs }, request, env);
}

/* PUT /feed/prefs { share?, best?, book?, badge? } -> { prefs } */
export async function putPrefs(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Too much to save.");
  const next = await feedPrefsOf(env, user.id);
  for (const k of PREF_KEYS) {
    if (body[k] === undefined) continue;
    if (typeof body[k] !== "boolean") throw new HttpError(400, "bad_prefs", "Each switch is on or off.");
    next[k] = body[k] as boolean;
  }
  const off = next.share ? FEED_KINDS.filter((k) => !next[k]) : [...FEED_KINDS];
  await env.DB.batch([
    env.DB.prepare(
      `INSERT INTO feed_prefs (user_id, share, best, book, badge, at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id) DO UPDATE SET share = excluded.share, best = excluded.best,
         book = excluded.book, badge = excluded.badge, at = excluded.at`,
    ).bind(user.id, +next.share, +next.best, +next.book, +next.badge, nowIso()),
    markPrefsWritten(env, user.id, "feed"),
    ...off.map((k) => env.DB.prepare(`DELETE FROM feed_events WHERE user_id = ? AND kind = ?`).bind(user.id, k)),
  ]);
  return json({ prefs: next }, request, env);
}

/* An event's data, checked and rebuilt, or null. */
function eventData(kind: FeedKind, body: Record<string, unknown>): Record<string, unknown> | null {
  if (kind === "best") {
    const wpm = body.wpm;
    if (typeof wpm !== "number" || !Number.isFinite(wpm) || wpm <= 0 || wpm > MAX_WPM) return null;
    const mode = typeof body.mode === "string" && MODES.has(body.mode) ? body.mode : null;
    return { wpm: Math.round(wpm * 100) / 100, mode };
  }
  const id = body.id;
  if (typeof id !== "string" || !SITE_ID.test(id)) return null;
  return { id };
}

/* POST /feed { kind, wpm?, mode?, id? } -> { ok }

   The answer is { ok: true } whether or not the event was kept: a
   switch turned off drops it. At most 20 events a UTC day are kept. */
export async function post(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 1024, "Too much to share.");
  const kind = body.kind;
  if (typeof kind !== "string" || !(FEED_KINDS as readonly string[]).includes(kind)) {
    throw new HttpError(400, "bad_kind", "That is not a kind of event.");
  }
  const data = eventData(kind as FeedKind, body);
  if (!data) throw new HttpError(400, "bad_event", "That event is not one the site makes.");
  const prefs = await feedPrefsOf(env, user.id);
  if (!prefs.share || !prefs[kind as FeedKind]) return json({ ok: true }, request, env);
  const today = nowIso().slice(0, 10) + "T00:00:00.000Z";
  const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM feed_events WHERE user_id = ? AND at >= ?`)
    .bind(user.id, today).first<{ n: number }>();
  if ((n?.n ?? 0) >= DAILY_EVENTS) return json({ ok: true }, request, env);
  await env.DB.prepare(`INSERT INTO feed_events (id, user_id, kind, data, at) VALUES (?, ?, ?, ?, ?)`)
    .bind(randomToken(12), user.id, kind, JSON.stringify(data), nowIso()).run();
  return json({ ok: true }, request, env);
}

/* DELETE /feed/:id -> { ok } (idempotent): one of one's own events,
   gone for good. */
export async function remove(request: Request, env: Env, ctx: ExecutionContext, id: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await env.DB.prepare(`DELETE FROM feed_events WHERE id = ? AND user_id = ?`).bind(id, user.id).run();
  return json({ ok: true }, request, env);
}
