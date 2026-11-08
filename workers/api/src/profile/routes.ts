import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { PROFILE_RE } from "../sync/routes.js";
import { cacheHeaders, isDay, limitClient, limitUser, readJsonObject, round2, HANDLE_RE } from "../social/common.js";
import { proofPath } from "../lb/routes.js";
import { REGISTRY } from "../../../../src/assets/js/engine/layout-registry.js";
import type { Env } from "../env.js";

/* Public profiles (M4).

   The one principle: the server never reads sync blobs. What a public
   profile shows is either PUBLISHED by the person's own browser on
   purpose (the summary, labelled on the page as recorded in the owner's
   browser) or VERIFIED by the server itself (leaderboard bests it
   replayed). Nothing is public until the person turns it on, and turning
   it off deletes the row.

   The summary is numbers only. No free text, no profile name, no list
   names: unknown keys are dropped, numbers are clamped, and anything of
   the wrong type is dropped rather than coerced. */

const MAX_PUBLIC_BYTES = 16 * 1024;
const MAX_BESTS = 16;
const ACTIVITY_DAYS = 365;

/* Badge ids the Worker knows. Only these are ever shown, whatever a
   hand-written user_badges row says. */
export const KNOWN_BADGES = ["contributor", "early-adopter"] as const;

/* The keyboard layouts a level may be on: the site's own list
   (engine/layout-registry.js), plus the numeric pad. */
export const LAYOUT_IDS: readonly string[] = [...REGISTRY.map((l: { id: string }) => l.id), "numpad"];

/* A level and its XP measure skill on one keyboard layout and kind of
   input (src/assets/js/engine/skill.js). They replaced the old `xp` and
   `level`, which counted practice and were removed on 8 November 2026:
   a summary stored before then still has them, and they are dropped
   here like any other unknown key, so an old count is never shown. */
export interface Skill {
  level: number;
  xp: number;
  layout: string;
  input: "keyboard" | "touch";
  /* The alphabet, when it is not the Latin one (src/assets/js/engine/
     skill-summary.js, SCRIPTS). Absent for a Latin level. */
  script?: "cyrl" | "grek";
}

export interface Summary {
  skill?: Skill;
  streakDays: number;
  bests: Record<string, { wpm: number; acc: number }>;
  achievements: number;
  activity: Record<string, number>;
}

function num(v: unknown, lo: number, hi: number, integer: boolean): number | undefined {
  if (typeof v !== "number" || !Number.isFinite(v)) return undefined;
  const c = Math.min(hi, Math.max(lo, v));
  return integer ? Math.round(c) : round2(c);
}

const isPlainObject = (v: unknown): v is Record<string, unknown> =>
  !!v && typeof v === "object" && !Array.isArray(v);

/* Validate and clamp a published summary. Exported for the tests. */
export function cleanSummary(input: unknown, nowMs: number = Date.now()): Summary {
  const s = isPlainObject(input) ? input : {};
  const out: Summary = {
    streakDays: num(s.streakDays, 0, 36500, true) ?? 0,
    bests: {},
    achievements: num(s.achievements, 0, 10000, true) ?? 0,
    activity: {},
  };

  /* The level: kept only whole, with a layout from the list and a
     known kind of input. A level is a 5 wpm band, so 1000 is far past
     anything typed. */
  if (isPlainObject(s.skill)) {
    const k = s.skill;
    const level = num(k.level, 1, 1000, true);
    const xp = num(k.xp, 0, 1e9, true);
    if (level !== undefined && xp !== undefined && typeof k.layout === "string" && LAYOUT_IDS.includes(k.layout)
      && (k.input === "keyboard" || k.input === "touch") && (k.script === undefined || k.script === "cyrl" || k.script === "grek")) {
      out.skill = { level, xp, layout: k.layout, input: k.input };
      if (k.script === "cyrl" || k.script === "grek") out.skill.script = k.script;
    }
  }

  /* "time:60", "words:50": a mode and a length, nothing else. */
  if (isPlainObject(s.bests)) {
    let n = 0;
    for (const [key, v] of Object.entries(s.bests)) {
      if (n >= MAX_BESTS) break;
      if (!/^(time|words):\d{1,4}$/.test(key) || !isPlainObject(v)) continue;
      const wpm = num(v.wpm, 0, 400, false);
      const acc = num(v.acc, 0, 100, false);
      if (wpm === undefined || acc === undefined) continue;
      out.bests[key] = { wpm, acc };
      n++;
    }
  }

  /* Sessions per day, for the last 365 days only (a day of slack either
     side for time zones). Older or future days are dropped. */
  if (isPlainObject(s.activity)) {
    const today = Date.parse(new Date(nowMs).toISOString().slice(0, 10) + "T00:00:00Z");
    const from = today - ACTIVITY_DAYS * DAY_MS;
    const to = today + DAY_MS;
    const days = Object.keys(s.activity).filter((d) => isDay(d)).sort();
    for (const day of days) {
      const t = Date.parse(day + "T00:00:00Z");
      if (t < from || t > to) continue;
      const v = num(s.activity[day], 0, 10000, true);
      if (v === undefined || v === 0) continue;
      out.activity[day] = v;
    }
  }
  return out;
}

/* PUT /me/public { profileId, summary } -- publish, or republish. */
export async function putPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_PUBLIC_BYTES, "A public profile summary is at most 16 KB.");
  const profileId = body.profileId;
  if (typeof profileId !== "string" || !PROFILE_RE.test(profileId)) {
    throw new HttpError(400, "bad_profile_id", "Malformed profile id.");
  }
  if (!isPlainObject(body.summary)) throw new HttpError(400, "bad_summary", "A summary object is required.");
  const summary = cleanSummary(body.summary);
  const ts = nowIso();
  await env.DB.prepare(
    `INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, ?, ?, ?)
     ON CONFLICT (user_id) DO UPDATE SET profile_id = excluded.profile_id,
       summary = excluded.summary, updated_at = excluded.updated_at`,
  ).bind(user.id, profileId, JSON.stringify(summary), ts).run();
  return json({ public: true, handle: user.handle, profileId, summary, updatedAt: ts }, request, env);
}

/* DELETE /me/public -- withdraw it. The row is deleted, not hidden. */
export async function deletePublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await env.DB.prepare(`DELETE FROM public_profiles WHERE user_id = ?`).bind(user.id).run();
  return json({ public: false }, request, env);
}

/* GET /me/public -- is mine on, and which profile is it. For the
   Account card, so a second device shows the switch the right way. */
export async function getMyPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const row = await env.DB.prepare(`SELECT profile_id, updated_at FROM public_profiles WHERE user_id = ?`)
    .bind(user.id).first<{ profile_id: string; updated_at: string }>();
  return json(row
    ? { public: true, handle: user.handle, profileId: row.profile_id, updatedAt: row.updated_at }
    : { public: false, handle: user.handle }, request, env);
}

/* The badges an account holds: the hand-granted ones Worker knows, and
   Early adopter worked out from the account's age. */
export async function badgesFor(env: Env, userId: string, createdAt: string): Promise<{ id: string; grantedAt: string }[]> {
  const { results } = await env.DB.prepare(
    `SELECT badge, granted_at FROM user_badges WHERE user_id = ? ORDER BY granted_at`,
  ).bind(userId).all<{ badge: string; granted_at: string }>();
  const out = (results ?? [])
    .filter((r) => (KNOWN_BADGES as readonly string[]).includes(r.badge))
    .map((r) => ({ id: r.badge, grantedAt: r.granted_at }));
  const cutoff = Date.parse(env.EARLY_ADOPTER_BEFORE ?? "");
  if (Number.isFinite(cutoff) && Date.parse(createdAt) < cutoff && !out.some((b) => b.id === "early-adopter")) {
    out.push({ id: "early-adopter", grantedAt: createdAt });
  }
  return out;
}

/* GET /me/badges */
export async function myBadges(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const u = await env.DB.prepare(`SELECT created_at FROM users WHERE id = ?`).bind(user.id).first<{ created_at: string }>();
  return json({ badges: await badgesFor(env, user.id, u?.created_at ?? nowIso()) }, request, env);
}

/* The leaderboard bests the server verified itself: each all-time board,
   and the fastest daily run. */
export async function verifiedFor(env: Env, userId: string, handle: string) {
  const [all, daily] = await env.DB.batch<any>([
    env.DB.prepare(
      `SELECT board, period, wpm, raw, acc, consistency, ms, at, proof_key FROM lb_entries
        WHERE user_id = ? AND period = 'all'`,
    ).bind(userId),
    env.DB.prepare(
      `SELECT board, period, wpm, raw, acc, consistency, ms, at, proof_key FROM lb_entries
        WHERE user_id = ? AND board = 'daily' ORDER BY wpm DESC, at LIMIT 1`,
    ).bind(userId),
  ]);
  const out: Record<string, unknown> = {};
  for (const r of [...(all?.results ?? []), ...(daily?.results ?? [])]) {
    out[r.board] = {
      period: r.period, wpm: r.wpm, raw: r.raw, acc: r.acc, consistency: r.consistency, ms: r.ms, at: r.at,
      proof: r.proof_key ? proofPath(r.board, r.period, handle) : null,
    };
  }
  return out;
}

/* GET /u/:handle -> { handle, since, updatedAt, summary, verified, badges }

   Public, cached for a minute. 404 when the handle is unknown or its
   owner has not turned a public profile on: the two are deliberately
   indistinguishable. A rerolled handle 404s at once. */
export async function getPublicProfile(request: Request, env: Env, handle: string): Promise<Response> {
  await limitClient(env, request);
  if (!HANDLE_RE.test(handle)) throw new HttpError(404, "not_found", "No such profile.");
  const row = await env.DB.prepare(
    `SELECT u.id, u.handle, u.created_at, p.summary, p.updated_at
       FROM users u JOIN public_profiles p ON p.user_id = u.id WHERE u.handle = ?`,
  ).bind(handle).first<{ id: string; handle: string; created_at: string; summary: string; updated_at: string }>();
  if (!row) throw new HttpError(404, "not_found", "No such profile.");
  let summary: Summary;
  try { summary = cleanSummary(JSON.parse(row.summary)); } catch { summary = cleanSummary({}); }
  const [verified, badges] = await Promise.all([
    verifiedFor(env, row.id, row.handle),
    badgesFor(env, row.id, row.created_at),
  ]);
  return json({
    handle: row.handle,
    since: row.created_at.slice(0, 10),
    updatedAt: row.updated_at,
    summary,
    verified,
    badges,
  }, request, env, { headers: cacheHeaders(false) });
}
