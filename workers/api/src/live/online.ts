import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import { picturesFor } from "../social/pictures.js";
import { withRanks } from "../social/ranks.js";
import { today } from "../help/limits.js";
import type { Env } from "../env.js";

/* Online now (release 539; plans/races-more.md, change 2, and the first
   part of change 4).

   Presence. Every signed-in tab asks GET /inbox/count at most once every
   two minutes (social/notice-dot.js on the site). That request writes
   `presence (user_id, seen_at)`, at most once a minute for an account, so
   knowing who is here costs no request of its own. A person is online
   while their row is under ONLINE_MS old. Show me as online, off (an
   opt_outs row, `live_online`), writes nothing and deletes the row.

     GET /live/online -> { on, more, people: [{ handle, pic, rankNo, wpm,
       friend, race }] }
       Up to LIST people online now, the most recently seen first: never
       the viewer, the site's owner, anyone blocked either way, or anyone
       with Show me as online off. `wpm` is the average of their last ten
       ranked runs the service kept (lb_runs), or null; `race` says the
       viewer may ask them to race: a friend, or someone with Let anyone
       challenge me on. `more` is how many others are online beyond the
       list. `on` is the viewer's own switch.
     GET and PUT /live/online-switch { on }
     GET and PUT /live/challenge-switch { on }
       Let anyone challenge me (an opt_outs row, `challenge_any`). Off,
       only friends may ask the person to race.

   Asking someone who is not a friend (routes.ts, ask) spends one of the
   day's CHALLENGE_DAILY challenges (help_counts, kind "challenge"), and a
   second ask to the same person while the first is under ASK_OPEN_MS old
   is refused: one open challenge per pair. */

export const ONLINE_MS = 5 * 60_000;
const WRITE_GAP_MS = 60_000;
export const LIST = 20;
export const ASK_OPEN_MS = 2 * 60_000;
export const DEFAULT_CHALLENGES = 20;

const CREATE = `CREATE TABLE IF NOT EXISTS presence (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  seen_at TEXT NOT NULL) WITHOUT ROWID`;
let made = false;
export async function ensurePresence(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([env.DB.prepare(CREATE), env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_presence_seen ON presence(seen_at)`)]);
  made = true;
}

/* The count request's side work: this account was here just now. One
   statement, which writes nothing for someone with the switch off and
   nothing within a minute of the last write. */
export async function notePresence(env: Env, userId: string, now = Date.now()): Promise<void> {
  try {
    await ensurePresence(env);
    await ensureDefaults(env);
    await env.DB.prepare(
      `INSERT INTO presence (user_id, seen_at) SELECT ?1, ?2 WHERE ${notOptedOut("?1", "live_online")}
         ON CONFLICT (user_id) DO UPDATE SET seen_at = excluded.seen_at WHERE presence.seen_at < ?3`,
    ).bind(userId, new Date(now).toISOString(), new Date(now - WRITE_GAP_MS).toISOString()).run();
  } catch { /* presence is never worth failing a request for */ }
}

const challengeCap = (env: Env): number => {
  const n = Number(env.CHALLENGE_DAILY ?? DEFAULT_CHALLENGES);
  return Number.isFinite(n) && n >= 0 ? Math.floor(n) : DEFAULT_CHALLENGES;
};

/* May `from` ask `to` to race, though they are not friends? Their switch,
   then the pair rule, then the day's cap, which is spent here. Throws a
   plain sentence when not. */
export async function spendChallenge(env: Env, from: string, to: string, now = Date.now()): Promise<void> {
  if (await optedOut(env, to, "challenge_any")) throw new HttpError(404, "not_friend", "They take races from friends only.");
  const open = await env.DB.prepare(
    `SELECT 1 FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'live_duel' AND at >= ? LIMIT 1`,
  ).bind(to, from, new Date(now - ASK_OPEN_MS).toISOString()).first();
  if (open) throw new HttpError(409, "asked", "You have asked already. Wait for an answer, or try again in two minutes.");
  const cap = challengeCap(env);
  const r = cap > 0 ? await env.DB.prepare(
    `INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, 'challenge', 1)
     ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1 WHERE n < ?3
     RETURNING n`,
  ).bind(today(), from, cap).first<{ n: number }>() : null;
  if (!r) throw new HttpError(429, "too_many", `You can ask ${cap} people who are not your friends to race each day. Try again tomorrow, or ask a friend.`);
}

/* GET /live/online */
export async function online(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensurePresence(env), ensureDefaults(env)]);
  const owner = env.OWNER_ACCOUNT || "";
  const since = new Date(Date.now() - ONLINE_MS).toISOString();
  const who = `p.user_id != ?1 AND p.user_id != ?2 AND p.seen_at >= ?3 AND ${notOptedOut("p.user_id", "live_online")}
    AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.user_id = ?1 AND bl.blocked_id = p.user_id) OR (bl.user_id = p.user_id AND bl.blocked_id = ?1))`;
  const [rows, all] = await Promise.all([
    env.DB.prepare(
      `SELECT u.handle,
              (SELECT AVG(w) FROM (SELECT l.wpm AS w FROM lb_runs l WHERE l.user_id = p.user_id ORDER BY l.at DESC LIMIT 10)) AS wpm,
              (EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ?1 AND f.follows_id = p.user_id)
               AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = p.user_id AND f.follows_id = ?1)) AS friend,
              ${notOptedOut("p.user_id", "challenge_any")} AS anyone
         FROM presence p JOIN users u ON u.id = p.user_id
        WHERE ${who}
        ORDER BY p.seen_at DESC, u.handle LIMIT ${LIST}`,
    ).bind(user.id, owner, since).all<{ handle: string; wpm: number | null; friend: number; anyone: number }>(),
    env.DB.prepare(`SELECT COUNT(*) AS n FROM presence p WHERE ${who}`).bind(user.id, owner, since).first<{ n: number }>(),
  ]);
  const list = rows.results ?? [];
  const pics = await picturesFor(env, user.id, list.map((r) => r.handle));
  const people = list.map((r) => ({
    handle: r.handle, pic: pics.get(r.handle) ?? null,
    wpm: typeof r.wpm === "number" && r.wpm > 0 ? Math.round(r.wpm) : null,
    friend: !!r.friend, race: !!r.friend || !!r.anyone,
  }));
  const on = !(await optedOut(env, user.id, "live_online"));
  return withRanks(json({ on, more: Math.max(0, (all?.n ?? 0) - people.length), people }, request, env, { headers: NO_STORE }), env);
}

/* GET /live/online/<handle> (release 548; plans/races-more.md, change 12)
   -> { online, race }: whether one person is online now, for a Race me
   link's page, and whether you may ask them to race (a friend, or Let
   anyone challenge me on). Signed in. Someone who turned off Show me as
   online, a blocked pair either way, the owner's account and you
   yourself read as not online. */
export async function onlineOne(request: Request, env: Env, ctx: ExecutionContext, rawHandle: string): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensurePresence(env), ensureDefaults(env)]);
  const handle = String(rawHandle || "");
  const off = { online: false, race: false };
  if (!/^[A-Za-z0-9-]{3,64}$/.test(handle)) return json(off, request, env, { headers: NO_STORE });
  const since = new Date(Date.now() - ONLINE_MS).toISOString();
  const row = await env.DB.prepare(
    `SELECT u.id,
            (EXISTS (SELECT 1 FROM follows f WHERE f.user_id = ?2 AND f.follows_id = u.id)
             AND EXISTS (SELECT 1 FROM follows f WHERE f.user_id = u.id AND f.follows_id = ?2)) AS friend,
            ${notOptedOut("u.id", "challenge_any")} AS anyone
       FROM users u JOIN presence p ON p.user_id = u.id
      WHERE u.handle = ?1 AND u.id != ?2 AND u.id != ?3 AND p.seen_at >= ?4 AND ${notOptedOut("u.id", "live_online")}
        AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.user_id = ?2 AND bl.blocked_id = u.id) OR (bl.user_id = u.id AND bl.blocked_id = ?2))`,
  ).bind(handle, user.id, env.OWNER_ACCOUNT || "", since).first<{ id: string; friend: number; anyone: number }>().catch(() => null);
  if (!row) return json(off, request, env, { headers: NO_STORE });
  return json({ online: true, race: !!row.friend || !!row.anyone }, request, env, { headers: NO_STORE });
}

/* GET and PUT for the two switches. Turning Show me as online off takes
   the person off the list at once. */
async function getSwitch(request: Request, env: Env, ctx: ExecutionContext, what: "live_online" | "challenge_any"): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, what)) }, request, env, { headers: NO_STORE });
}
async function putSwitch(request: Request, env: Env, ctx: ExecutionContext, what: "live_online" | "challenge_any"): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean" || Object.keys(body).some((k) => k !== "on")) throw new HttpError(400, "bad_switch", "It is on or off.");
  await Promise.all([ensureDefaults(env), ensurePresence(env)]);
  const stmts = [setOptOut(env, user.id, what, !body.on)];
  if (what === "live_online" && !body.on) stmts.push(env.DB.prepare(`DELETE FROM presence WHERE user_id = ?`).bind(user.id));
  await env.DB.batch(stmts);
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
export const getOnlineSwitch = (r: Request, e: Env, c: ExecutionContext) => getSwitch(r, e, c, "live_online");
export const setOnlineSwitch = (r: Request, e: Env, c: ExecutionContext) => putSwitch(r, e, c, "live_online");
export const getChallengeSwitch = (r: Request, e: Env, c: ExecutionContext) => getSwitch(r, e, c, "challenge_any");
export const setChallengeSwitch = (r: Request, e: Env, c: ExecutionContext) => putSwitch(r, e, c, "challenge_any");
