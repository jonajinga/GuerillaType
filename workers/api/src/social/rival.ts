import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS, nowIso } from "../crypto.js";
import { limitUser, readJsonObject, round2 } from "./common.js";
import { blockedEitherWay } from "./inbox.js";
import { weekOf } from "./groups.js";
import { KEEP_WEEKS, MIN_RUNS, SPEED_WEEKS, inBand } from "../../../../src/assets/js/social/rival.js";
import type { Env } from "../env.js";

/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival" and "A rival for everyone").

   Find me a rival, under Compete -> Your rival, is on for every account
   unless it is turned off (PUT /rival; the owner, 23 November 2026:
   "turn on all notifications and all features as default and then let
   people turn them off as they wish"). An account that turned it off
   has a row in rival_optouts; rival_optins keeps the rest of a person's
   state (the last rival, the "ended" mark, the day typed), made when
   first needed, and an account without a row is on. Since the same day
   nobody waits for a rival (the owner: "it should pair them with
   someone no matter what", and "Even if it's just me they pair with as
   a fallback"):

   - Turning it on, or opening the Rival page or Compete with no rival,
     pairs you at once with the best person waiting, if there is one;
     every hourly sweep (src/sweep.ts) pairs everyone still waiting.
   - The best person is someone near your speed (social/rival.js,
     inBand), nearest first; then the nearest speed outside the band;
     then someone whose speed is not known, people with no speed going
     together.
   - A person's speed is the average of the ranked runs this Worker
     counted while the switch was on, over the last SPEED_WEEKS weeks,
     once there are MIN_RUNS of them (recordRivalRun). Until then, the
     ranked runs the Worker already keeps for the boards stand in: the
     runs of the last weeks (lb_runs, Most improved; lb_skill_runs,
     Skill), then the Skill board's standing speed (lb_skill), then any
     counted run at all. Only what the person already sent, and only to
     pair: a rival still sees only the counted weeks.
   - Nobody is paired with someone either of them blocked, nor with the
     one who just ended a pairing with them (until the weekly step clears
     the mark). Someone either of them follows, or the rival they had
     last, only when one of the two cannot have the owner stand in, and
     never the owner so (the owner is everyone's friend, and stands in
     for them instead).
   - With no person to pair, the site's owner (OWNER_ACCOUNT) stands in
     (rival_standins), even with the owner's own switch off: the owner
     said yes. The owner can stand in for any number of people at once,
     and has their own one rival by the rules above if they turned the
     switch on. A person who turns up takes the owner's place at the
     next sweep, or at once on turning the switch on. Never for someone
     who blocked the owner or whom the owner blocked, nor for someone
     who ended the owner's pairing with them, until they have had
     another rival. Without OWNER_ACCOUNT, for those, and for the owner,
     the page shows a sparring rival the browser works out itself
     (social/rival.js, sparring), plainly not a person.

   Each sees the other's generated handle, their speed this week and
   last week, and whether they practiced today, by the other's own
   device's date, which it sends only while it has a rival (PUT
   /rival/day). Never a picture, a link or anything else. Nothing can be
   sent between rivals: every route that sends something to a person
   needs the two to be friends (social/inbox.ts and the rest), and two
   who follow each other are paired only when one of them cannot have
   the owner. The owner is everyone's friend (social/owner-friend.ts),
   as before.

   A pairing lasts until either ends it (DELETE /rival/pair) or turns
   the switch off, and the weekly step ends it when the two speeds are
   no longer near and either has someone near waiting (60.2 A). The
   other is told only that it ended. Block deletes it (social/
   routes.ts). */

const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const WEEK_MS = 7 * DAY_MS;
/* At most this many people are looked at by one pairing; the rest wait
   an hour. Bounded, as every sweep step is. */
const MAX_POOL = 5000;
/* In-band pairing looks at this many neighbors by speed. */
const NEAR = 12;
const MAX_WPM = 400;

type Pair = { a_id: string; b_id: string; at: string };
type Person = { id: string; prev: string | null; ended: number; speed: number | null };
type Score = [number, number, number, number];

const weekAgo = (ms: number, n: number) => weekOf(ms - n * WEEK_MS);
const ownerId = (env: Env) => env.OWNER_ACCOUNT || "";

let made = false;
/* Made on first use as well as by migration 0062, so a Worker deployed
   before the migration still answers. */
export async function ensureRivalTables(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS rival_standins (
         user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, at TEXT NOT NULL, day TEXT
       )`,
    ),
    env.DB.prepare(
      `CREATE TABLE IF NOT EXISTS rival_optouts (
         user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE, at TEXT NOT NULL
       )`,
    ),
  ]);
  made = true;
}

/* Everyone with the switch on: every account but those that turned it
   off. */
const POOL = `SELECT id FROM users WHERE id NOT IN (SELECT user_id FROM rival_optouts)`;
const isOn = async (env: Env, userId: string) =>
  !(await env.DB.prepare(`SELECT 1 FROM rival_optouts WHERE user_id = ?`).bind(userId).first());

async function pairOf(env: Env, userId: string): Promise<Pair | null> {
  return env.DB.prepare(`SELECT a_id, b_id, at FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1 LIMIT 1`)
    .bind(userId).first<Pair>();
}
const otherOf = (p: Pair, me: string) => (p.a_id === me ? p.b_id : p.a_id);

/* End a pairing: the rows go, each remembers the other so they are not
   paired again straight away, the days typed go, and the other (not
   `by`) is told only that it ended. */
function endStatements(env: Env, p: Pair, by: string | null) {
  const told = (side: string) => (by && side !== by ? 1 : 0);
  const at = nowIso();
  const remember = (me: string, them: string) => env.DB.prepare(
    `INSERT INTO rival_optins (user_id, at, prev_id, ended) VALUES (?1, ?2, ?3, ?4)
     ON CONFLICT (user_id) DO UPDATE SET prev_id = excluded.prev_id, day = NULL, ended = excluded.ended`,
  ).bind(me, at, them, told(me));
  return [
    env.DB.prepare(`DELETE FROM rival_pairs WHERE a_id = ? AND b_id = ?`).bind(p.a_id, p.b_id),
    remember(p.a_id, p.b_id),
    remember(p.b_id, p.a_id),
  ];
}

/* A new pairing, written only while neither has one (two requests at
   once cannot give a person two rivals); the owner's stand-in for the
   two goes with it. The first statement is the pairing itself. */
function pairStatements(env: Env, a: string, b: string, at: string) {
  return [
    env.DB.prepare(
      `INSERT INTO rival_pairs (a_id, b_id, at) SELECT ?1, ?2, ?3
        WHERE NOT EXISTS (SELECT 1 FROM rival_pairs WHERE a_id IN (?1, ?2) OR b_id IN (?1, ?2))`,
    ).bind(a, b, at),
    env.DB.prepare(
      `UPDATE rival_optins SET day = NULL, ended = 0 WHERE user_id IN (?1, ?2)
         AND EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?1 AND b_id = ?2)`,
    ).bind(a, b),
    env.DB.prepare(
      `DELETE FROM rival_standins WHERE user_id IN (?1, ?2)
         AND EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?1 AND b_id = ?2)`,
    ).bind(a, b),
  ];
}

/* One week's speed for a person, from the runs counted while the
   switch was on, or null with none. */
async function weekSpeed(env: Env, userId: string, week: string): Promise<number | null> {
  const r = await env.DB.prepare(`SELECT n, sum FROM rival_speeds WHERE user_id = ? AND week = ?`)
    .bind(userId, week).first<{ n: number; sum: number }>();
  return r && r.n > 0 ? round2(r.sum / r.n) : null;
}

/* A query on a table a Worker deployed before its migration may lack:
   no rows rather than a failure. */
async function rowsOf<T>(stmt: D1PreparedStatement): Promise<T[]> {
  try { return (await stmt.all<T>()).results ?? []; } catch { return []; }
}

/* The owner's speed in the UTC week that begins on `week`, standing in:
   the runs counted while the owner's switch was on, else the ranked runs
   the boards keep from that week (Most improved's, then Skill's), else
   null ("No ranked runs yet"). */
async function ownerWeekSpeed(env: Env, owner: string, week: string): Promise<number | null> {
  const counted = await weekSpeed(env, owner, week);
  if (counted != null) return counted;
  const from = week + "T00:00:00.000Z";
  const to = new Date(Date.parse(from) + WEEK_MS).toISOString();
  for (const table of ["lb_runs", "lb_skill_runs"]) {
    const [r] = await rowsOf<{ n: number; w: number | null }>(env.DB.prepare(
      `SELECT COUNT(*) AS n, AVG(wpm) AS w FROM ${table} WHERE user_id = ? AND at >= ? AND at < ?`,
    ).bind(owner, from, to));
    if (r && r.n > 0 && r.w != null) return round2(r.w);
  }
  return null;
}

/* How many ranked runs count toward a person's speed now, and its
   average. */
async function poolSpeed(env: Env, userId: string, nowMs: number): Promise<{ runs: number; wpm: number | null }> {
  const r = await env.DB.prepare(`SELECT SUM(n) AS n, SUM(sum) AS s FROM rival_speeds WHERE user_id = ? AND week >= ?`)
    .bind(userId, weekAgo(nowMs, SPEED_WEEKS - 1)).first<{ n: number | null; s: number | null }>();
  const runs = r?.n ?? 0;
  return { runs, wpm: runs > 0 && r?.s != null ? round2(r.s / runs) : null };
}

/* Everyone with the switch on, with the speed they are paired by (see
   the top of this file), oldest account first. */
async function loadPeople(env: Env, nowMs: number): Promise<Person[]> {
  const { results: rows } = await env.DB.prepare(
    `SELECT u.id, o.prev_id AS prev, COALESCE(o.ended, 0) AS ended FROM users u
       LEFT JOIN rival_optins o ON o.user_id = u.id
      WHERE u.id NOT IN (SELECT user_id FROM rival_optouts)
      ORDER BY u.created_at, u.id LIMIT ?`,
  ).bind(MAX_POOL).all<{ id: string; prev: string | null; ended: number }>();
  const IN = `user_id IN (${POOL})`;
  const firstWeek = weekAgo(nowMs, SPEED_WEEKS - 1);
  const counted = new Map<string, { n: number; s: number }>();
  for (const r of await rowsOf<{ id: string; n: number; s: number }>(env.DB.prepare(
    `SELECT user_id AS id, SUM(n) AS n, SUM(sum) AS s FROM rival_speeds WHERE week >= ? AND ${IN} GROUP BY user_id`,
  ).bind(firstWeek))) counted.set(r.id, r);
  /* Most improved's runs over Skill's, where a person has both. */
  const recent = new Map<string, number>();
  for (const table of ["lb_skill_runs", "lb_runs"]) {
    for (const r of await rowsOf<{ id: string; w: number }>(env.DB.prepare(
      `SELECT user_id AS id, AVG(wpm) AS w FROM ${table} WHERE at >= ? AND ${IN} GROUP BY user_id`,
    ).bind(firstWeek + "T00:00:00.000Z"))) recent.set(r.id, r.w);
  }
  /* The Skill track with the most runs, where a person has several. */
  const standing = new Map<string, number>();
  for (const r of await rowsOf<{ id: string; w: number }>(env.DB.prepare(
    `SELECT user_id AS id, wpm AS w FROM lb_skill WHERE ${IN} ORDER BY runs ASC`,
  ))) standing.set(r.id, r.w);
  const ok = (x: number | null | undefined) => (x != null && Number.isFinite(x) && x > 0 ? x : null);
  return (rows ?? []).map((p) => {
    const c = counted.get(p.id);
    const speed = (c && c.n >= MIN_RUNS ? ok(c.s / c.n) : null)
      ?? ok(recent.get(p.id)) ?? ok(standing.get(p.id))
      ?? (c && c.n > 0 ? ok(c.s / c.n) : null);
    return { id: p.id, prev: p.prev, ended: p.ended, speed };
  });
}

/* Follows and blocks between people with the switch on, either way, and
   everyone with a block either way with the owner. */
async function linksOf(env: Env, owner: string) {
  const between = async (table: "follows" | "blocks", col: "follows_id" | "blocked_id") => {
    const out = new Set<string>();
    const { results } = await env.DB.prepare(
      `SELECT user_id AS a, ${col} AS b FROM ${table}
        WHERE user_id IN (${POOL}) AND ${col} IN (${POOL})`,
    ).all<{ a: string; b: string }>();
    for (const l of results ?? []) { out.add(`${l.a}|${l.b}`); out.add(`${l.b}|${l.a}`); }
    return out;
  };
  const blocks = await between("blocks", "blocked_id");
  const follows = await between("follows", "follows_id");
  const ownerBlocks = new Set<string>();
  if (owner) {
    const { results } = await env.DB.prepare(`SELECT user_id AS a, blocked_id AS b FROM blocks WHERE user_id = ?1 OR blocked_id = ?1`)
      .bind(owner).all<{ a: string; b: string }>();
    for (const l of results ?? []) ownerBlocks.add(l.a === owner ? l.b : l.a);
  }
  return { blocks, follows, ownerBlocks };
}

/* The rules of choice, over one pool. */
function rules(people: Person[], links: Awaited<ReturnType<typeof linksOf>>, owner: string, ownerHere: boolean) {
  const by = new Map(people.map((p) => [p.id, p]));
  /* Whether the owner can stand in for `p`. */
  const standIn = (p: Person) => ownerHere && p.id !== owner && !links.ownerBlocks.has(p.id) && p.prev !== owner;
  /* Never: a block either way, or the one who just ended it with you. */
  const hard = (a: Person, b: Person) =>
    links.blocks.has(`${a.id}|${b.id}`) || (a.prev === b.id && a.ended === 1) || (b.prev === a.id && b.ended === 1);
  /* Only when one of the two cannot have the owner: a follow either
     way, or the last rival. */
  const soft = (a: Person, b: Person) => links.follows.has(`${a.id}|${b.id}`) || a.prev === b.id || b.prev === a.id;
  const allowed = (a: Person, b: Person) => a.id !== b.id && !hard(a, b)
    && (!soft(a, b) || (a.id !== owner && b.id !== owner && (!standIn(a) || !standIn(b))));
  /* Lower is better: [soft, owner, tier, distance]. The owner, as an
     ordinary rival, comes after every other person. Tiers: near (0),
     known but apart (1), both unknown (2), one unknown (3). */
  const score = (a: Person, b: Person): Score => {
    const s = soft(a, b) ? 1 : 0;
    const o = a.id === owner || b.id === owner ? 1 : 0;
    if (a.speed != null && b.speed != null) return [s, o, inBand(a.speed, b.speed) ? 0 : 1, Math.abs(a.speed - b.speed)];
    return [s, o, a.speed == null && b.speed == null ? 2 : 3, 0];
  };
  const better = (x: Score, y: Score) => {
    for (let i = 0; i < x.length; i++) if (x[i] !== y[i]) return x[i]! < y[i]!;
    return false;
  };
  /* The best of `pool` for `a`, or null. */
  const best = (a: Person, pool: Person[]): Person | null => {
    let got: Person | null = null;
    let top: Score | null = null;
    for (const b of pool) {
      if (!allowed(a, b)) continue;
      const sc = score(a, b);
      if (!top || better(sc, top)) { got = b; top = sc; }
      if (top[0] === 0 && top[1] === 0 && top[3] === 0 && (top[2] === 0 || top[2] === 2)) break;
    }
    return got;
  };
  return { by, standIn, hard, soft, best };
}

/* Pairs everyone waiting (`focus` absent), or only the people in
   `focus` who are waiting (turning the switch on, ending a pairing),
   then sets the owner to stand in for those left over, or takes the
   stand-in away where it may not stay. Returns how many new pairings it
   wrote. */
async function pairWaiting(env: Env, nowMs: number, focus?: string[]): Promise<number> {
  await ensureRivalTables(env);
  const owner = ownerId(env);
  const ownerHere = !!owner && !!(await env.DB.prepare(`SELECT 1 FROM users WHERE id = ?`).bind(owner).first());
  const people = await loadPeople(env, nowMs);
  const links = await linksOf(env, owner);
  const R = rules(people, links, owner, ownerHere);
  const { results: pairs } = await env.DB.prepare(`SELECT a_id, b_id FROM rival_pairs`).all<Pair>();
  const paired = new Set<string>();
  for (const p of pairs ?? []) { paired.add(p.a_id); paired.add(p.b_id); }
  const waiting = people.filter((p) => !paired.has(p.id));
  const used = new Set<string>();
  const made: [string, string][] = [];
  const take = (a: Person, b: Person) => { used.add(a.id); used.add(b.id); made.push([a.id, b.id]); };
  const rest = (a: Person) => waiting.filter((p) => !used.has(p.id) && p.id !== a.id);

  if (!focus) {
    /* 1. Near each other's speed, nearest first, across everyone. */
    const known = waiting.filter((p) => p.speed != null).sort((x, y) => x.speed! - y.speed!);
    const edges: [number, Person, Person][] = [];
    for (let i = 0; i < known.length; i++) {
      for (let j = i + 1; j < Math.min(known.length, i + 1 + NEAR); j++) {
        const a = known[i]!, b = known[j]!;
        if (!inBand(a.speed!, b.speed!)) break;
        if (!R.hard(a, b) && !R.soft(a, b) && a.id !== owner && b.id !== owner) edges.push([b.speed! - a.speed!, a, b]);
      }
    }
    edges.sort((x, y) => x[0] - y[0]);
    for (const [, a, b] of edges) if (!used.has(a.id) && !used.has(b.id)) take(a, b);
    /* 2. Everyone left, oldest account first, with the best of the rest. */
    for (const a of waiting) {
      if (used.has(a.id)) continue;
      const b = R.best(a, rest(a));
      if (b) take(a, b);
    }
  } else {
    for (const id of focus) {
      const a = R.by.get(id);
      if (!a || paired.has(id) || used.has(id)) continue;
      const b = R.best(a, rest(a));
      if (b) take(a, b);
    }
  }

  const at = new Date(nowMs).toISOString();
  const writes: D1PreparedStatement[] = [];
  const pairAt: number[] = [];
  for (const [a, b] of made) { pairAt.push(writes.length); writes.push(...pairStatements(env, a, b, at)); }
  /* The owner stands in for whoever is left; nobody else keeps a
     stand-in. A new stand-in starts with the day the owner last typed,
     as the owner's other stand-ins have it. */
  const left = (focus ? waiting.filter((p) => focus.includes(p.id)) : waiting).filter((p) => !used.has(p.id));
  for (const p of left) {
    writes.push(R.standIn(p)
      ? env.DB.prepare(
        `INSERT INTO rival_standins (user_id, at, day)
           SELECT ?1, ?2, (SELECT MAX(day) FROM rival_standins)
            WHERE NOT EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1)
         ON CONFLICT (user_id) DO NOTHING`,
      ).bind(p.id, at)
      : env.DB.prepare(`DELETE FROM rival_standins WHERE user_id = ?`).bind(p.id));
  }
  if (!focus) {
    writes.push(env.DB.prepare(
      `DELETE FROM rival_standins WHERE user_id IN (SELECT user_id FROM rival_optouts)
          OR user_id IN (SELECT a_id FROM rival_pairs UNION SELECT b_id FROM rival_pairs)`,
    ));
    if (!ownerHere) writes.push(env.DB.prepare(`DELETE FROM rival_standins`));
  }
  /* In batches of whole pairings, so the count reads each pairing's own
     first statement. */
  let n = 0;
  const starts = new Set(pairAt);
  for (let k = 0; k < writes.length;) {
    let end = Math.min(writes.length, k + 50);
    while (end < writes.length && pairAt.some((s) => s < end && end < s + 3)) end++;
    const res = await env.DB.batch(writes.slice(k, end));
    res.forEach((r, i) => { if (starts.has(k + i)) n += r.meta?.changes ?? 0; });
    k = end;
  }
  return n;
}

/* A ranked run the server replayed and accepted (lb/routes.ts, submit):
   counted toward the week's speed, unless the switch is off. Never
   costs the run: a failure is logged and the run stands. */
export async function recordRivalRun(env: Env, userId: string, wpm: number, nowMs = Date.now()): Promise<void> {
  if (!Number.isFinite(wpm) || wpm <= 0 || wpm > MAX_WPM) return;
  try {
    await env.DB.prepare(
      `INSERT INTO rival_speeds (user_id, week, n, sum)
         SELECT ?1, ?2, 1, ?3 WHERE NOT EXISTS (SELECT 1 FROM rival_optouts WHERE user_id = ?1)
       ON CONFLICT (user_id, week) DO UPDATE SET n = n + 1, sum = sum + excluded.sum`,
    ).bind(userId, weekOf(nowMs), wpm).run();
  } catch (e) {
    /* A Worker deployed before its migration has no table yet. */
    console.error("[guerillatype-api] counting a ranked run for a rival failed", e);
  }
}

/* What GET /rival answers, for `userId`:
   { on, rival: { handle, day, week, last, since, standIn? } | null, mine: { week, last, runs }, min, ended, standingIn? }
   `week` and `last` are speeds in wpm for this UTC week and the last,
   or null; `day` is the last day the rival typed, in their device's own
   date, or null; `runs` is how many of your ranked runs count toward
   your speed now. `rival.standIn` is true when the rival is the site's
   owner standing in. `standingIn`, for the owner alone, is how many
   people the owner stands in for, whether the owner's switch is on or
   not. A pairing with a block between the two is deleted here, as the
   block deletes it. */
async function view(env: Env, userId: string, nowMs = Date.now()) {
  await ensureRivalTables(env);
  const owner = ownerId(env);
  const extra = owner && owner === userId
    ? { standingIn: Number((await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM rival_standins WHERE user_id NOT IN (SELECT user_id FROM rival_optouts)`,
    ).first<{ n: number }>())?.n ?? 0) }
    : {};
  const week = weekOf(nowMs), last = weekAgo(nowMs, 1);
  if (!(await isOn(env, userId))) return { on: false, rival: null, mine: null, min: MIN_RUNS, ended: false, ...extra };
  let rival: Record<string, unknown> | null = null;
  const p = await pairOf(env, userId);
  if (p) {
    const them = otherOf(p, userId);
    if (await blockedEitherWay(env, userId, them)) {
      await env.DB.batch(endStatements(env, p, null));
    } else {
      const r = await env.DB.prepare(
        `SELECT u.handle, o.day FROM users u LEFT JOIN rival_optins o ON o.user_id = u.id WHERE u.id = ?`,
      ).bind(them).first<{ handle: string; day: string | null }>();
      if (r) {
        rival = { handle: r.handle, day: r.day, week: await weekSpeed(env, them, week), last: await weekSpeed(env, them, last), since: p.at };
      }
    }
  } else if (owner && owner !== userId) {
    const s = await env.DB.prepare(
      `SELECT s.at, s.day, u.handle FROM rival_standins s JOIN users u ON u.id = ?2 WHERE s.user_id = ?1`,
    ).bind(userId, owner).first<{ at: string; day: string | null; handle: string }>();
    if (s) {
      if (await blockedEitherWay(env, userId, owner)) {
        await env.DB.prepare(`DELETE FROM rival_standins WHERE user_id = ?`).bind(userId).run();
      } else {
        rival = {
          handle: s.handle, day: s.day,
          week: await ownerWeekSpeed(env, owner, week), last: await ownerWeekSpeed(env, owner, last),
          since: s.at, standIn: true,
        };
      }
    }
  }
  const pool = await poolSpeed(env, userId, nowMs);
  const opt = await env.DB.prepare(`SELECT ended FROM rival_optins WHERE user_id = ?`).bind(userId).first<{ ended: number }>();
  return {
    on: true,
    rival,
    mine: { week: await weekSpeed(env, userId, week), last: await weekSpeed(env, userId, last), runs: pool.runs },
    min: MIN_RUNS,
    ended: !rival && opt?.ended === 1,
    ...extra,
  };
}

/* Pairing at once must never cost the request: a failure is logged and
   the next sweep pairs. */
async function pairSoon(env: Env, ids: string[]): Promise<void> {
  try { await pairWaiting(env, Date.now(), ids); } catch (e) {
    console.error("[guerillatype-api] pairing a rival at once failed; the sweep pairs within the hour", e);
  }
}

/* GET /rival -> view. With the switch on and no rival yet (an account
   new since the last sweep, say), you are paired first. */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureRivalTables(env);
  const waiting = await env.DB.prepare(
    `SELECT 1 WHERE NOT EXISTS (SELECT 1 FROM rival_optouts WHERE user_id = ?1)
       AND NOT EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1)
       AND NOT EXISTS (SELECT 1 FROM rival_standins WHERE user_id = ?1)`,
  ).bind(user.id).first();
  if (waiting) await pairSoon(env, [user.id]);
  return json(await view(env, user.id), request, env);
}

/* PUT /rival { on } -> view. On (as every account starts): you are
   paired at once with the best person waiting, or the owner stands in.
   Off: any pairing ends, your row, your weeks' speeds and any stand-in
   are deleted, and an opt-out row keeps it off; the one left is paired
   again at once if someone is waiting. */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await ensureRivalTables(env);
  if (body.on) {
    await env.DB.prepare(`DELETE FROM rival_optouts WHERE user_id = ?`).bind(user.id).run();
    await pairSoon(env, [user.id]);
  } else {
    const p = await pairOf(env, user.id);
    await env.DB.batch([
      ...(p ? endStatements(env, p, user.id) : []),
      env.DB.prepare(`DELETE FROM rival_optins WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`DELETE FROM rival_speeds WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`DELETE FROM rival_standins WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`INSERT INTO rival_optouts (user_id, at) VALUES (?, ?) ON CONFLICT (user_id) DO NOTHING`).bind(user.id, nowIso()),
    ]);
    if (p) await pairSoon(env, [otherOf(p, user.id)]);
  }
  return json(await view(env, user.id), request, env);
}

/* DELETE /rival/pair -> view (idempotent): end the pairing now, for
   both, and pair each again at once with someone else waiting, or have
   the owner stand in; the two are not paired with each other again
   until the weekly step. With the owner standing in, the stand-in ends,
   and the owner does not stand in again until you have had another
   rival. */
export async function end(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureRivalTables(env);
  const p = await pairOf(env, user.id);
  if (p) {
    await env.DB.batch(endStatements(env, p, user.id));
    await pairSoon(env, [user.id, otherOf(p, user.id)]);
  } else if (ownerId(env)) {
    const r = await env.DB.prepare(`DELETE FROM rival_standins WHERE user_id = ?`).bind(user.id).run();
    if ((r.meta?.changes ?? 0) > 0) {
      await env.DB.prepare(
        `INSERT INTO rival_optins (user_id, at, prev_id, ended) VALUES (?1, ?2, ?3, 0)
         ON CONFLICT (user_id) DO UPDATE SET prev_id = excluded.prev_id, ended = 0, day = NULL`,
      ).bind(user.id, nowIso(), ownerId(env)).run();
      await pairSoon(env, [user.id]);
    }
  }
  return json(await view(env, user.id), request, env);
}

/* PUT /rival/day { day } -> { ok, kept }: the device says it typed on
   `day`, its own date. Kept only while you have a rival, or, for the
   owner, while standing in for anyone, and only a date within a day and
   a half of the server's. */
export async function putDay(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await ensureRivalTables(env);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const day = body.day;
  const ms = typeof day === "string" && DAY_RE.test(day) ? Date.parse(day + "T12:00:00Z") : NaN;
  if (!Number.isFinite(ms) || Math.abs(ms - Date.now()) > 1.5 * DAY_MS) throw new HttpError(400, "bad_day", "That is not today's date.");
  const r = await env.DB.prepare(
    `INSERT INTO rival_optins (user_id, at, day) SELECT ?2, ?3, ?1
      WHERE EXISTS (SELECT 1 FROM rival_pairs WHERE a_id = ?2 OR b_id = ?2)
     ON CONFLICT (user_id) DO UPDATE SET day = excluded.day`,
  ).bind(day, user.id, nowIso()).run();
  let kept = (r.meta?.changes ?? 0) > 0;
  if (ownerId(env) === user.id) {
    const s = await env.DB.prepare(`UPDATE rival_standins SET day = ?`).bind(day).run();
    kept = kept || (s.meta?.changes ?? 0) > 0;
  }
  return json({ ok: true, kept }, request, env);
}

/* The pairing, in every hourly sweep. Returns how many new pairings it
   made.

   Once each UTC week (the first sweep of the week claims it in
   rival_weeks), first:
   1. Every "ended" mark goes: the page said it until now, and the two
      may be paired again if one of them cannot have the owner.
   2. A pairing whose two speeds are no longer near ends, when either of
      the two has someone near waiting, so both may be paired anew below
      (60.2 A).
   Then, every hour, a pairing with a block between the two ends, and
   everyone waiting is paired (pairWaiting). */
export async function pairRivals(env: Env, nowMs = Date.now()): Promise<number> {
  await ensureRivalTables(env);
  const claim = await env.DB.prepare(`INSERT INTO rival_weeks (week, at) VALUES (?, ?) ON CONFLICT (week) DO NOTHING`)
    .bind(weekOf(nowMs), new Date(nowMs).toISOString()).run();
  const weekly = (claim.meta?.changes ?? 0) > 0;
  if (weekly) await env.DB.prepare(`UPDATE rival_optins SET ended = 0 WHERE ended = 1`).run();

  const { results: pairs } = await env.DB.prepare(`SELECT a_id, b_id, at FROM rival_pairs`).all<Pair>();
  if (pairs && pairs.length) {
    const owner = ownerId(env);
    const people = await loadPeople(env, nowMs);
    const links = await linksOf(env, owner);
    const R = rules(people, links, owner, false);
    const paired = new Set<string>();
    for (const p of pairs) { paired.add(p.a_id); paired.add(p.b_id); }
    const drifted = weekly
      ? pairs.filter((p) => {
        const a = R.by.get(p.a_id), b = R.by.get(p.b_id);
        return a?.speed != null && b?.speed != null && !inBand(a.speed, b.speed);
      })
      : [];
    const free = [
      ...people.filter((p) => !paired.has(p.id)),
      ...drifted.flatMap((p) => [R.by.get(p.a_id)!, R.by.get(p.b_id)!]),
    ];
    const writes: D1PreparedStatement[] = [];
    for (const p of pairs) {
      if (links.blocks.has(`${p.a_id}|${p.b_id}`)) { writes.push(...endStatements(env, p, null)); continue; }
      if (!drifted.includes(p)) continue;
      const a = R.by.get(p.a_id)!, b = R.by.get(p.b_id)!;
      const near = (x: Person) => free.some((c) => c.id !== a.id && c.id !== b.id && c.speed != null
        && inBand(x.speed!, c.speed) && !R.hard(x, c) && !R.soft(x, c));
      if (near(a) || near(b)) writes.push(...endStatements(env, p, null));
    }
    for (let k = 0; k < writes.length; k += 48) await env.DB.batch(writes.slice(k, k + 48));
  }
  return pairWaiting(env, nowMs);
}

/* The sweep's part: a week's speeds five weeks after it began, and the
   record that a week's pairing ran after eight. */
export async function sweepRivals(env: Env, nowMs = Date.now()): Promise<void> {
  await env.DB.prepare(`DELETE FROM rival_speeds WHERE week < ?`).bind(weekAgo(nowMs, KEEP_WEEKS - 1)).run();
  await env.DB.prepare(`DELETE FROM rival_weeks WHERE week < ?`).bind(weekAgo(nowMs, 8)).run();
}
