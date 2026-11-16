import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { limitUser, readJsonObject, round2 } from "./common.js";
import { blockedEitherWay } from "./inbox.js";
import { weekOf } from "./groups.js";
import { KEEP_WEEKS, MIN_RUNS, SPEED_WEEKS, inBand } from "../../../../src/assets/js/social/rival.js";
import type { Env } from "../env.js";

/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival").

   Both turn on Find me a rival, under You -> Rival; it is off until
   they do (PUT /rival). Once a week, in the first hourly sweep of the
   UTC week (src/sweep.ts), the Worker pairs people near each other's
   speed (social/rival.js, inBand), one rival each. A person's speed is
   the average of the ranked runs this Worker replayed and accepted in
   the last SPEED_WEEKS weeks, counted only while the switch is on
   (recordRivalRun, from POST /lb/submit), and only once there are
   MIN_RUNS of them. Nobody is paired with someone either of them
   follows, someone either of them blocked, or the rival they had last.

   Each sees the other's generated handle, their speed this week and
   last week, and whether they practiced today, by the other's own
   device's date, which it sends only while it has a rival (PUT
   /rival/day). Never a picture, a link or anything else. Nothing can be
   sent between rivals: every route that sends something to a person
   needs the two to be friends (social/inbox.ts and the rest), and
   rivals are never paired as friends. Following each other, as with
   anyone, makes them friends.

   A pairing lasts until either ends it (DELETE /rival/pair) or turns
   the switch off, and the weekly pairing replaces it when the two
   speeds are no longer near (60.2 A). The other is told only that it
   ended. Block deletes it (social/routes.ts). */

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const WEEK_MS = 7 * DAY_MS;
/* At most this many people are looked at by one weekly pairing; the
   rest wait a week. Bounded, as every sweep step is. */
const MAX_POOL = 5000;
const MAX_WPM = 400;

type Pair = { a_id: string; b_id: string; at: string };

const weekAgo = (ms: number, n: number) => weekOf(ms - n * WEEK_MS);

async function pairOf(env: Env, userId: string): Promise<Pair | null> {
  return env.DB.prepare(`SELECT a_id, b_id, at FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1 LIMIT 1`)
    .bind(userId).first<Pair>();
}
const otherOf = (p: Pair, me: string) => (p.a_id === me ? p.b_id : p.a_id);

/* End a pairing: the rows go, each remembers the other so they are not
   paired again next week, the days typed go, and the other (not `by`)
   is told only that it ended. */
function endStatements(env: Env, p: Pair, by: string | null) {
  const told = (side: string) => (by && side !== by ? 1 : 0);
  return [
    env.DB.prepare(`DELETE FROM rival_pairs WHERE a_id = ? AND b_id = ?`).bind(p.a_id, p.b_id),
    env.DB.prepare(`UPDATE rival_optins SET prev_id = ?, day = NULL, ended = ? WHERE user_id = ?`).bind(p.b_id, told(p.a_id), p.a_id),
    env.DB.prepare(`UPDATE rival_optins SET prev_id = ?, day = NULL, ended = ? WHERE user_id = ?`).bind(p.a_id, told(p.b_id), p.b_id),
  ];
}

/* One week's speed for a person, or null with no ranked run. */
async function weekSpeed(env: Env, userId: string, week: string): Promise<number | null> {
  const r = await env.DB.prepare(`SELECT n, sum FROM rival_speeds WHERE user_id = ? AND week = ?`)
    .bind(userId, week).first<{ n: number; sum: number }>();
  return r && r.n > 0 ? round2(r.sum / r.n) : null;
}

/* How many ranked runs count toward a person's speed now, and its
   average. */
async function poolSpeed(env: Env, userId: string, nowMs: number): Promise<{ runs: number; wpm: number | null }> {
  const r = await env.DB.prepare(`SELECT SUM(n) AS n, SUM(sum) AS s FROM rival_speeds WHERE user_id = ? AND week >= ?`)
    .bind(userId, weekAgo(nowMs, SPEED_WEEKS - 1)).first<{ n: number | null; s: number | null }>();
  const runs = r?.n ?? 0;
  return { runs, wpm: runs > 0 && r?.s != null ? round2(r.s / runs) : null };
}

/* A ranked run the server replayed and accepted (lb/routes.ts, submit):
   counted toward the week's speed, only while the switch is on. Never
   costs the run: a failure is logged and the run stands. */
export async function recordRivalRun(env: Env, userId: string, wpm: number, nowMs = Date.now()): Promise<void> {
  if (!Number.isFinite(wpm) || wpm <= 0 || wpm > MAX_WPM) return;
  try {
    await env.DB.prepare(
      `INSERT INTO rival_speeds (user_id, week, n, sum)
         SELECT ?1, ?2, 1, ?3 WHERE EXISTS (SELECT 1 FROM rival_optins WHERE user_id = ?1)
       ON CONFLICT (user_id, week) DO UPDATE SET n = n + 1, sum = sum + excluded.sum`,
    ).bind(userId, weekOf(nowMs), wpm).run();
  } catch (e) {
    /* A Worker deployed before its migration has no table yet. */
    console.error("[guerillatype-api] counting a ranked run for a rival failed", e);
  }
}

/* What GET /rival answers, for `userId`:
   { on, rival: { handle, day, week, last } | null, mine: { week, last, runs }, min, ended }
   `week` and `last` are speeds in wpm for this UTC week and the last,
   or null; `day` is the last day the rival typed, in their device's own
   date, or null; `runs` is how many of your ranked runs count toward
   your speed now. A pairing with a block between the two is deleted
   here, as the block deletes it. */
async function view(env: Env, userId: string, nowMs = Date.now()) {
  const opt = await env.DB.prepare(`SELECT ended FROM rival_optins WHERE user_id = ?`).bind(userId).first<{ ended: number }>();
  const week = weekOf(nowMs), last = weekAgo(nowMs, 1);
  if (!opt) return { on: false, rival: null, mine: null, min: MIN_RUNS, ended: false };
  let rival = null;
  const p = await pairOf(env, userId);
  if (p) {
    const them = otherOf(p, userId);
    if (await blockedEitherWay(env, userId, them)) {
      await env.DB.batch(endStatements(env, p, null));
    } else {
      const r = await env.DB.prepare(
        `SELECT u.handle, o.day FROM users u JOIN rival_optins o ON o.user_id = u.id WHERE u.id = ?`,
      ).bind(them).first<{ handle: string; day: string | null }>();
      if (r) {
        rival = { handle: r.handle, day: r.day, week: await weekSpeed(env, them, week), last: await weekSpeed(env, them, last), since: p.at };
      }
    }
  }
  const pool = await poolSpeed(env, userId, nowMs);
  return {
    on: true,
    rival,
    mine: { week: await weekSpeed(env, userId, week), last: await weekSpeed(env, userId, last), runs: pool.runs },
    min: MIN_RUNS,
    ended: !rival && opt.ended === 1,
  };
}

/* GET /rival -> view */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await view(env, user.id), request, env);
}

/* PUT /rival { on } -> view. On: you may be paired at the next weekly
   pairing. Off: any pairing ends, and your row and your weeks' speeds
   are deleted. */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  if (body.on) {
    await env.DB.prepare(`INSERT INTO rival_optins (user_id, at) VALUES (?, ?) ON CONFLICT (user_id) DO NOTHING`)
      .bind(user.id, nowIso()).run();
  } else {
    const p = await pairOf(env, user.id);
    await env.DB.batch([
      ...(p ? endStatements(env, p, user.id) : []),
      env.DB.prepare(`DELETE FROM rival_optins WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`DELETE FROM rival_speeds WHERE user_id = ?`).bind(user.id),
    ]);
  }
  return json(await view(env, user.id), request, env);
}

/* DELETE /rival/pair -> view (idempotent): end the pairing now, for
   both. The switch stays on: the next weekly pairing may find another. */
export async function end(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const p = await pairOf(env, user.id);
  if (p) await env.DB.batch(endStatements(env, p, user.id));
  return json(await view(env, user.id), request, env);
}

/* PUT /rival/day { day } -> { ok, kept }: the device says it typed on
   `day`, its own date. Kept only while you have a rival, and only a date
   within a day and a half of the server's. */
export async function putDay(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const day = body.day;
  const ms = typeof day === "string" && DAY_RE.test(day) ? Date.parse(day + "T12:00:00Z") : NaN;
  if (!Number.isFinite(ms) || Math.abs(ms - Date.now()) > 1.5 * DAY_MS) throw new HttpError(400, "bad_day", "That is not today's date.");
  const r = await env.DB.prepare(
    `UPDATE rival_optins SET day = ?1 WHERE user_id = ?2
       AND EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?2 OR b_id = ?2)`,
  ).bind(day, user.id).run();
  return json({ ok: true, kept: (r.meta?.changes ?? 0) > 0 }, request, env);
}

/* The weekly pairing. Runs at most once for each UTC week: the first
   call in a week claims it (rival_weeks) and pairs; any other call that
   week does nothing. Returns how many new pairings it made, or null
   when the week's pairing had already run.

   1. Every "ended" mark goes: the page said it until now.
   2. A pairing stays while both speeds are near, or while either has
      too few ranked runs to tell; else it ends, and both may be paired
      anew below (60.2 A).
   3. Everyone else with the switch on and a speed is sorted by speed,
      and each is paired with the next nearest who is near enough, not
      their last rival, and with no follow or block between them either
      way, so a rival is always someone you do not know here. */
export async function pairRivals(env: Env, nowMs = Date.now()): Promise<number | null> {
  const week = weekOf(nowMs);
  const claim = await env.DB.prepare(`INSERT INTO rival_weeks (week, at) VALUES (?, ?) ON CONFLICT (week) DO NOTHING`)
    .bind(week, new Date(nowMs).toISOString()).run();
  if ((claim.meta?.changes ?? 0) === 0) return null;

  await env.DB.prepare(`UPDATE rival_optins SET ended = 0 WHERE ended = 1`).run();

  const { results: people } = await env.DB.prepare(
    `SELECT o.user_id AS id, o.prev_id AS prev, SUM(s.n) AS n, SUM(s.sum) AS s
       FROM rival_optins o LEFT JOIN rival_speeds s ON s.user_id = o.user_id AND s.week >= ?
      GROUP BY o.user_id ORDER BY o.at LIMIT ?`,
  ).bind(weekAgo(nowMs, SPEED_WEEKS - 1), MAX_POOL).all<{ id: string; prev: string | null; n: number | null; s: number | null }>();
  const speed = new Map<string, number>();
  const prev = new Map<string, string | null>();
  for (const p of people ?? []) {
    prev.set(p.id, p.prev);
    if ((p.n ?? 0) >= MIN_RUNS && p.s != null) speed.set(p.id, p.s / p.n!);
  }

  /* Follows and blocks between people with the switch on, either way:
     a block ends a pairing, and a follow or a block keeps two from
     being paired. Two rivals who come to follow each other are friends,
     and stay rivals. */
  const between = async (table: "follows" | "blocks", col: "follows_id" | "blocked_id") => {
    const out = new Set<string>();
    const { results } = await env.DB.prepare(
      `SELECT user_id AS a, ${col} AS b FROM ${table}
        WHERE user_id IN (SELECT user_id FROM rival_optins) AND ${col} IN (SELECT user_id FROM rival_optins)`,
    ).all<{ a: string; b: string }>();
    for (const l of results ?? []) { out.add(`${l.a}|${l.b}`); out.add(`${l.b}|${l.a}`); }
    return out;
  };
  const blocks = await between("blocks", "blocked_id");
  const follows = await between("follows", "follows_id");

  const writes: D1PreparedStatement[] = [];
  const paired = new Set<string>();
  const { results: pairs } = await env.DB.prepare(`SELECT a_id, b_id, at FROM rival_pairs`).all<Pair>();
  for (const p of pairs ?? []) {
    const a = speed.get(p.a_id), b = speed.get(p.b_id);
    /* Too few runs on either side to tell: the pairing stays. */
    const near = a == null || b == null || inBand(a, b);
    if (near && !blocks.has(`${p.a_id}|${p.b_id}`)) {
      paired.add(p.a_id);
      paired.add(p.b_id);
    } else {
      writes.push(...endStatements(env, p, null));
    }
  }

  const pool = [...speed.entries()].filter(([id]) => !paired.has(id)).sort((x, y) => x[1] - y[1]);
  const used = new Set<string>();
  const now = new Date(nowMs).toISOString();
  let made = 0;
  for (let i = 0; i < pool.length; i++) {
    const [a, sa] = pool[i]!;
    if (used.has(a)) continue;
    for (let j = i + 1; j < pool.length; j++) {
      const [b, sb] = pool[j]!;
      if (!inBand(sa, sb)) break;
      if (used.has(b) || blocks.has(`${a}|${b}`) || follows.has(`${a}|${b}`) || prev.get(a) === b || prev.get(b) === a) continue;
      used.add(a);
      used.add(b);
      writes.push(
        env.DB.prepare(`INSERT INTO rival_pairs (a_id, b_id, at) VALUES (?, ?, ?)`).bind(a, b, now),
        env.DB.prepare(`UPDATE rival_optins SET day = NULL, ended = 0 WHERE user_id IN (?, ?)`).bind(a, b),
      );
      made++;
      break;
    }
  }
  for (let k = 0; k < writes.length; k += 50) await env.DB.batch(writes.slice(k, k + 50));
  return made;
}

/* The sweep's part: a week's speeds five weeks after it began, and the
   record that a week's pairing ran after eight. */
export async function sweepRivals(env: Env, nowMs = Date.now()): Promise<void> {
  await env.DB.prepare(`DELETE FROM rival_speeds WHERE week < ?`).bind(weekAgo(nowMs, KEEP_WEEKS - 1)).run();
  await env.DB.prepare(`DELETE FROM rival_weeks WHERE week < ?`).bind(weekAgo(nowMs, 8)).run();
}
