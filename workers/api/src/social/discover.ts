import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { NO_STORE, limitUser, readJsonObject } from "./common.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "./defaults.js";
import { ensureFriendAsks } from "./friend-asks.js";
import { ensureOpenDuels } from "./open-duels.js";
import { picturesFor } from "./pictures.js";
import { weekOf } from "../../../../src/assets/js/engine/improved.js";
import type { Env } from "../env.js";

/* Discover (release 203; the owner's answers of 28 November 2026).

   People a signed-in person might type with, each with the reason the
   service has for suggesting them. Nobody becomes a friend from here:
   the page's Add friend sends a friend request, as Add by codename does
   (social/friend-asks.ts).

     GET /friends/discover        { on, people: [{ handle, pic, reason, ... }] }
     GET /friends/discover/pref   { on }
     PUT /friends/discover/pref { on }   { on }

   The reasons, in the order a person gets the first that fits:

     friends  friends in common (the same list People your friends know
              shows, so it needs that switch on for both people), with
              how many, never which
     duel     a duel, an open duel or a race with you in the last 30 days
     camp     a camp you are both in (its name goes with it)
     speed    a ranked run this week within about 15 percent of your best
              this week (the speed goes with it)
     reading  a book a camp of theirs is reading that a camp of yours is
              reading too (the book's id goes with it)

   Never: you, the site's owner, anyone either of you blocked, anyone you
   follow or who follows you (a friend, or a request waiting either way),
   anyone with a friend request between you in the last 30 days, and
   anyone who turned off Show me in Discover (an opt_outs row,
   `discover`, which starts on: no row means shown). At most
   PER_REASON of each reason and MAX_PEOPLE in all. */

export const MAX_PEOPLE = 50;
const PER_REASON = 10;
const DAY = 86_400_000;
export const REASONS = ["friends", "duel", "camp", "speed", "reading"] as const;
type Reason = (typeof REASONS)[number];
type Found = { handle: string; reason: Reason; shared?: number; camp?: string; with?: string; wpm?: number; mine?: number; book?: string };

/* Who may not be suggested, for the candidate id in `c`: ?1 is the
   viewer, ?2 the site's owner. */
const eligible = (c: string) => `
  ${c} != ?1 AND ${c} != ?2
  AND ${notOptedOut(c, "discover")}
  AND NOT EXISTS (SELECT 1 FROM follows f WHERE (f.user_id = ?1 AND f.follows_id = ${c}) OR (f.user_id = ${c} AND f.follows_id = ?1))
  AND NOT EXISTS (SELECT 1 FROM blocks bl WHERE (bl.user_id = ?1 AND bl.blocked_id = ${c}) OR (bl.user_id = ${c} AND bl.blocked_id = ?1))
  AND NOT EXISTS (SELECT 1 FROM friend_asks fa WHERE (fa.from_id = ?1 AND fa.to_id = ${c}) OR (fa.from_id = ${c} AND fa.to_id = ?1))`;

async function friendsKnow(env: Env, me: string, owner: string): Promise<Found[]> {
  if (await optedOut(env, me, "known")) return [];
  const r = await env.DB.prepare(
    `WITH mine AS (
       SELECT a.follows_id AS id FROM follows a JOIN follows b ON b.user_id = a.follows_id AND b.follows_id = a.user_id WHERE a.user_id = ?1 AND a.follows_id != ?2
     ), theirs AS (
       SELECT a.user_id AS who, a.follows_id AS friend FROM follows a JOIN follows b ON b.user_id = a.follows_id AND b.follows_id = a.user_id
        WHERE a.follows_id IN (SELECT id FROM mine)
     )
     SELECT u.handle, COUNT(DISTINCT t.friend) AS shared FROM theirs t JOIN users u ON u.id = t.who
      WHERE ${eligible("t.who")} AND ${notOptedOut("t.who", "known")}
      GROUP BY t.who ORDER BY shared DESC, u.handle LIMIT ${PER_REASON}`,
  ).bind(me, owner).all<{ handle: string; shared: number }>();
  return (r.results ?? []).map((x) => ({ handle: x.handle, reason: "friends" as const, shared: x.shared }));
}

async function met(env: Env, me: string, owner: string): Promise<Found[]> {
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const r = await env.DB.prepare(
    `WITH seen AS (
       SELECT CASE WHEN a_id = ?1 THEN b_id ELSE a_id END AS who, created_at AS at, 'duel' AS kind FROM duels
        WHERE (a_id = ?1 OR b_id = ?1) AND created_at > ?3
       UNION ALL
       SELECT r.user_id, d.created_at, 'duel' FROM open_duels d JOIN open_duel_runs r ON r.code = d.code WHERE d.maker_id = ?1 AND d.created_at > ?3
       UNION ALL
       SELECT d.maker_id, d.created_at, 'duel' FROM open_duels d JOIN open_duel_runs r ON r.code = d.code WHERE r.user_id = ?1 AND d.created_at > ?3
       UNION ALL
       SELECT o.user_id, g.created_at, 'race' FROM group_race_runs m JOIN group_races g ON g.id = m.race_id JOIN group_race_runs o ON o.race_id = m.race_id
        WHERE m.user_id = ?1 AND o.user_id != ?1 AND g.created_at > ?3
     )
     SELECT u.handle, MAX(s.at) AS at, MIN(s.kind) AS kind FROM seen s JOIN users u ON u.id = s.who
      WHERE ${eligible("s.who")}
      GROUP BY s.who ORDER BY at DESC LIMIT ${PER_REASON}`,
  ).bind(me, owner, since).all<{ handle: string; kind: string }>();
  return (r.results ?? []).map((x) => ({ handle: x.handle, reason: "duel" as const, with: x.kind === "race" ? "race" : "duel" }));
}

async function camps(env: Env, me: string, owner: string): Promise<Found[]> {
  const r = await env.DB.prepare(
    `SELECT u.handle, MIN(g.name) AS camp FROM group_members a
       JOIN group_members b ON b.group_id = a.group_id AND b.joined = 1 AND b.user_id != a.user_id
       JOIN friend_groups g ON g.id = a.group_id
       JOIN users u ON u.id = b.user_id
      WHERE a.user_id = ?1 AND a.joined = 1 AND ${eligible("b.user_id")}
      GROUP BY b.user_id ORDER BY u.handle LIMIT ${PER_REASON}`,
  ).bind(me, owner).all<{ handle: string; camp: string }>();
  return (r.results ?? []).map((x) => ({ handle: x.handle, reason: "camp" as const, camp: x.camp }));
}

async function nearSpeed(env: Env, me: string, owner: string): Promise<Found[]> {
  const week = weekOf(Date.now()) as string;
  const mine = await env.DB.prepare(`SELECT MAX(wpm) AS w FROM lb_runs WHERE user_id = ? AND week = ?`).bind(me, week).first<{ w: number | null }>();
  const w = mine?.w ?? 0;
  if (!(w > 0)) return [];
  const band = Math.max(8, w * 0.15);
  const r = await env.DB.prepare(
    `SELECT u.handle, MAX(l.wpm) AS wpm FROM lb_runs l JOIN users u ON u.id = l.user_id
      WHERE l.week = ?3 AND ${eligible("l.user_id")} AND ${notOptedOut("l.user_id", "boards")}
      GROUP BY l.user_id HAVING MAX(l.wpm) BETWEEN ?4 AND ?5
      ORDER BY ABS(MAX(l.wpm) - ?6), u.handle LIMIT ${PER_REASON}`,
  ).bind(me, owner, week, w - band, w + band, w).all<{ handle: string; wpm: number }>();
  return (r.results ?? []).map((x) => ({ handle: x.handle, reason: "speed" as const, wpm: Math.round(x.wpm * 10) / 10, mine: Math.round(w * 10) / 10 }));
}

async function sameBook(env: Env, me: string, owner: string): Promise<Found[]> {
  const r = await env.DB.prepare(
    `SELECT u.handle, MIN(gr.book) AS book FROM group_reading_progress mine
       JOIN group_readings mr ON mr.id = mine.reading_id AND mr.finished_at IS NULL
       JOIN group_readings gr ON gr.book = mr.book AND gr.finished_at IS NULL
       JOIN group_reading_progress p ON p.reading_id = gr.id AND p.user_id != ?1
       JOIN users u ON u.id = p.user_id
      WHERE mine.user_id = ?1 AND ${eligible("p.user_id")}
      GROUP BY p.user_id ORDER BY u.handle LIMIT ${PER_REASON}`,
  ).bind(me, owner).all<{ handle: string; book: string }>();
  return (r.results ?? []).map((x) => ({ handle: x.handle, reason: "reading" as const, book: x.book }));
}

/* GET /friends/discover */
export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await Promise.all([ensureDefaults(env), ensureFriendAsks(env), ensureOpenDuels(env)]);
  const on = !(await optedOut(env, user.id, "discover"));
  const owner = env.OWNER_ACCOUNT || "";
  /* A table a service from before its release lacks answers none of its
     people, not an error. */
  const safely = async (f: () => Promise<Found[]>) => { try { return await f(); } catch (e) { if (/no such (table|column)/i.test(String((e as Error)?.message ?? e))) return []; throw e; } };
  const groups = await Promise.all([
    safely(() => friendsKnow(env, user.id, owner)),
    safely(() => met(env, user.id, owner)),
    safely(() => camps(env, user.id, owner)),
    safely(() => nearSpeed(env, user.id, owner)),
    safely(() => sameBook(env, user.id, owner)),
  ]);
  const seen = new Set<string>();
  const people: Found[] = [];
  for (const g of groups) for (const p of g) {
    if (seen.has(p.handle) || people.length >= MAX_PEOPLE) continue;
    seen.add(p.handle);
    people.push(p);
  }
  const pics = await picturesFor(env, user.id, people.map((p) => p.handle));
  return json({ on, people: people.map((p) => ({ ...p, pic: pics.get(p.handle) ?? null })) }, request, env, { headers: NO_STORE });
}

export async function getPref(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "discover")) }, request, env, { headers: NO_STORE });
}

export async function setPref(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_discover", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "discover", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
