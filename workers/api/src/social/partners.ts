import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { cleanPicture, limitUser, readJsonObject, userIdByHandle } from "./common.js";
import { areFriends, blockedEitherWay, putAsk, spendSend } from "./inbox.js";
import { pictureOf } from "./owner-picture.js";
import type { Env } from "../env.js";

/* Study partners (release 39; plans/boards.md, F9). On the site, your
   study partner is a line at the top of You.

   Two friends pair up; each has at most one partner. One asks (one of
   the day's 20 sends, Limits), and the other says yes by asking back,
   so there is one way to do both. A person may have one ask out at a
   time; a new one takes the old one back. Ending, declining and taking
   back an ask are one route, DELETE /partner/:handle.

   What a partner sees: the other's handle and the last day they typed,
   as the other's own device reports it, in its own date. Nothing else.
   A pair whose two are no longer friends, or between whom there is a
   block, is deleted when it is next read; a block deletes it at once
   (social/routes.ts). */

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;

type Row = { a_id: string; b_id: string; joined: number; a_day: string | null; b_day: string | null; at: string };

async function rowsOf(env: Env, userId: string): Promise<Row[]> {
  const r = await env.DB.prepare(`SELECT a_id, b_id, joined, a_day, b_day, at FROM study_partners WHERE a_id = ? OR b_id = ?`)
    .bind(userId, userId).all<Row>();
  return r.results ?? [];
}
const other = (r: Row, me: string) => (r.a_id === me ? r.b_id : r.a_id);
const drop = (env: Env, a: string, b: string) => env.DB.prepare(
  `DELETE FROM study_partners WHERE (a_id = ? AND b_id = ?) OR (a_id = ? AND b_id = ?)`).bind(a, b, b, a);

async function handleOf(env: Env, id: string): Promise<string | null> {
  const r = await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(id).first<{ handle: string }>();
  return r?.handle ?? null;
}
/* A friend's picture, always (release 41b, social/pictures.ts). Asked
   only for a partner already checked to be an unblocked friend. */
async function picOf(env: Env, id: string): Promise<string | null> {
  const r = await env.DB.prepare(
    `SELECT COALESCE(pic, (SELECT p.pic FROM public_profiles p WHERE p.user_id = users.id)) AS pic FROM users WHERE id = ?`,
  ).bind(id).first<{ pic: string | null }>();
  return pictureOf(env, id, cleanPicture(r?.pic));
}

/* GET /partner -> { partner: { handle, pic, day, since } | null, asks: [handle], asking: handle | null }

   `day` is the last day the partner typed, in the partner's own date,
   or null. `asks` are friends who asked you; `asking` is the friend you
   asked. */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  let partner = null;
  const asks: string[] = [];
  let asking: string | null = null;
  for (const r of await rowsOf(env, user.id)) {
    const them = other(r, user.id);
    if (!(await areFriends(env, user.id, them)) || (await blockedEitherWay(env, user.id, them))) {
      await drop(env, user.id, them).run();
      continue;
    }
    const handle = await handleOf(env, them);
    if (!handle) continue;
    if (r.joined) partner = { handle, pic: await picOf(env, them), day: r.a_id === them ? r.a_day : r.b_day, since: r.at };
    else if (r.b_id === user.id) asks.push(handle);
    else asking = handle;
  }
  return json({ partner, asks, asking }, request, env);
}

/* POST /partner { to } -> { ok, joined }

   Ask a friend to be study partners, or, when they asked you, say yes. */
export async function ask(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to send.");
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (!target || target === user.id || !(await areFriends(env, user.id, target)) || (await blockedEitherWay(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "Only a friend can be your study partner.");
  }
  const mine = await rowsOf(env, user.id);
  const paired = mine.find((r) => r.joined);
  if (paired) {
    if (other(paired, user.id) === target) return json({ ok: true, joined: true }, request, env);
    throw new HttpError(409, "has_partner", "You already have a study partner. End that first.");
  }
  const theirs = await rowsOf(env, target);
  if (theirs.some((r) => r.joined)) throw new HttpError(409, "has_partner", "They already have a study partner.");

  const asked = mine.find((r) => r.a_id === target && r.b_id === user.id && !r.joined);
  if (asked) {
    /* A yes. Every other ask to or from either of the two goes. */
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM study_partners WHERE joined = 0 AND (a_id IN (?, ?) OR b_id IN (?, ?)) AND NOT (a_id = ? AND b_id = ?)`)
        .bind(user.id, target, user.id, target, target, user.id),
      env.DB.prepare(`UPDATE study_partners SET joined = 1, at = ? WHERE a_id = ? AND b_id = ?`).bind(nowIso(), target, user.id),
    ]);
    return json({ ok: true, joined: true }, request, env);
  }
  if (mine.some((r) => r.a_id === user.id && r.b_id === target)) return json({ ok: true, joined: false }, request, env);
  await spendSend(env, user.id);
  await env.DB.batch([
    /* One ask out at a time: a new one takes the old one back. */
    env.DB.prepare(`DELETE FROM study_partners WHERE a_id = ? AND joined = 0`).bind(user.id),
    env.DB.prepare(`INSERT INTO study_partners (a_id, b_id, joined, at) VALUES (?, ?, 0, ?)`).bind(user.id, target, nowIso()),
  ]);
  await putAsk(env, target, user.id, "partner_ask", {}, null);
  return json({ ok: true, joined: false }, request, env);
}

/* DELETE /partner/:handle -> { ok } (idempotent): end the pair, decline
   an ask, or take one's own ask back. The other is not told. */
export async function end(request: Request, env: Env, ctx: ExecutionContext, handle: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const target = await userIdByHandle(env, handle);
  if (target) await drop(env, user.id, target).run();
  return json({ ok: true }, request, env);
}

/* PUT /partner/day { day } -> { ok, kept }: the device says it typed on
   `day`, its own date. Kept only for someone with a partner, and only a
   date within a day of the server's. */
export async function putDay(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const day = body.day;
  const ms = typeof day === "string" && DAY_RE.test(day) ? Date.parse(day + "T12:00:00Z") : NaN;
  if (!Number.isFinite(ms) || Math.abs(ms - Date.now()) > 1.5 * DAY_MS) throw new HttpError(400, "bad_day", "That is not today's date.");
  const r = await env.DB.batch([
    env.DB.prepare(`UPDATE study_partners SET a_day = ? WHERE a_id = ? AND joined = 1`).bind(day, user.id),
    env.DB.prepare(`UPDATE study_partners SET b_day = ? WHERE b_id = ? AND joined = 1`).bind(day, user.id),
  ]);
  const kept = r.some((x) => (x.meta?.changes ?? 0) > 0);
  return json({ ok: true, kept }, request, env);
}
