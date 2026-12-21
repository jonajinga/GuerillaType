import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { cacheHeaders, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { ensureTable as ensureRuns, noColumn } from "./improved.js";
import { TICKET_TTL_MS } from "./ticket.js";
import { DAY_MS } from "../crypto.js";
import { periodEnd, periodStart, shiftPeriod } from "../../../../src/assets/js/engine/ranked.js";
import { seasonOf } from "../../../../src/assets/js/engine/rating.js";
import {
  DOWN, MIN_BOARD, SIZE, UP, buildBoards, inSeasonsFirstWeek, lastWeekOf, levelAt, movedLevel, placingRating, rankBoard, weekOf,
} from "../../../../src/assets/js/engine/leagues.js";
import { ensureDefaults, notOptedOut, optedOut, setOptOut } from "../social/defaults.js";
import type { Env } from "../env.js";

/* Weekly leagues (release 55; plans/boards.md, "Release 55").

   On for everyone with an account unless they turn it off (the owner,
   23 November 2026; social/defaults.ts): a person with a ranked run is
   made a member at the next placing, and PUT /leagues { on: false }
   leaves in one step, deleting everything kept for them here and
   recording the choice (opt_outs, leagues); { on: true } joins again. A
   member is in a league (Lowland to Summit, engine/leagues.js), and
   starts in Lowland.

   Once a week, in the first hourly sweep of the UTC week after last
   week's longest ticket has expired (src/sweep.ts, placeLeagues), the
   Worker claims the week (league_weeks), moves the
   members of last week's boards by their places (the top 5 up, the
   bottom 5 down, 55.1 A), and places every member who has a ranked run
   in the week before on a board of about 30 near their rating, by
   league (league_places).

   The scores are the runs Most improved keeps (lb_runs, lb/improved.ts):
   each one a ranked run this Worker replayed and accepted, with the
   points its rated board gave it (migration 0106). A week's score is the
   best of those points, so a hard text is no handicap; a run without
   points, from a board that is not rated or kept before the migration,
   does not score. Nothing a browser claims reaches a board.

   A board shows the handles of the members who have a scoring run this
   week, their place, their best points of the week and whether they move
   up, stay or move down; nothing else about anyone. The people you blocked
   are hidden for you (places stay the board's). No route here sends
   anything to anyone: a board is read, never written to by another
   member. */

const MAX_POOL = 20000;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS league_members (
    user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    level      INTEGER NOT NULL DEFAULT 0,
    joined_at  TEXT NOT NULL,
    moved_week TEXT,
    moved_from INTEGER
  )`,
  `CREATE TABLE IF NOT EXISTS league_places (
    week    TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    level   INTEGER NOT NULL,
    grp     INTEGER NOT NULL,
    PRIMARY KEY (week, user_id)
  )`,
  `CREATE INDEX IF NOT EXISTS idx_league_places_grp ON league_places(week, grp)`,
  `CREATE INDEX IF NOT EXISTS idx_league_places_user ON league_places(user_id)`,
  `CREATE TABLE IF NOT EXISTS league_weeks (
    week TEXT PRIMARY KEY,
    at   TEXT NOT NULL
  )`,
];
let made = false;
/* Made on first use as well as by migration 0034, so a Worker deployed
   before the migration is applied answers rather than failing. */
async function ensureTables(env: Env): Promise<void> {
  if (made) return;
  await ensureRuns(env);
  await ensureDefaults(env);
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}

type Row = { id: string; handle: string; level: number; best: number | null; at: string | null };
type Ranked = Row & { rank: number; move: "up" | "stay" | "down" };

/* Reads rows scored by points. A database from before migration 0106 has
   no `points` column: nobody has a score there until it is applied, so
   the same query is run with none, and the Worker answers rather than
   failing. */
const SCORE = "MAX(r.points) AS best, r.at AS at";
const NO_SCORE = "NULL AS best, NULL AS at";
async function scored<T>(env: Env, sql: (score: string) => string, ...binds: unknown[]): Promise<T[]> {
  try {
    return (await env.DB.prepare(sql(SCORE)).bind(...binds).all<T>()).results ?? [];
  } catch (e) {
    if (!noColumn(e)) throw e;
    return (await env.DB.prepare(sql(NO_SCORE)).bind(...binds).all<T>()).results ?? [];
  }
}

/* One week's board: every member placed on it, with their best rated run
   of that week in points (null with none) and when it was typed. A member
   who has left the leagues is gone from it. */
async function boardRows(env: Env, week: string, grp: number): Promise<Row[]> {
  return scored<Row>(env, (score) =>
    `SELECT p.user_id AS id, u.handle, p.level, ${score}
       FROM league_places p
       JOIN users u ON u.id = p.user_id
       JOIN league_members m ON m.user_id = p.user_id
       LEFT JOIN lb_runs r ON r.user_id = p.user_id AND r.week = ?1
      WHERE p.week = ?1 AND p.grp = ?2
      GROUP BY p.user_id`, week, grp);
}

const round1 = (n: number | null) => (n == null ? null : Math.round(n * 10) / 10);

/* What GET /leagues answers. The rules are there for everyone; signed in
   it adds whether you joined, your league, last week's move (55.3 A)
   and this week's board. */
async function view(env: Env, me: string | null, nowMs = Date.now()) {
  const week = weekOf(nowMs) as string;
  const base = {
    week, now: new Date(nowMs).toISOString(), resetsAt: new Date(periodEnd(week)!).toISOString(),
    up: UP, down: DOWN, size: SIZE, min: MIN_BOARD, version: 1,
  };
  if (!me) return { ...base, signedIn: false, on: false };
  const m = await env.DB.prepare(`SELECT level, moved_week, moved_from FROM league_members WHERE user_id = ?`)
    .bind(me).first<{ level: number; moved_week: string | null; moved_from: number | null }>();
  /* Not a member yet: on, in Lowland from the next placing, unless the
     person turned the leagues off. */
  if (!m) {
    return (await optedOut(env, me, "leagues"))
      ? { ...base, signedIn: true, on: false }
      : { ...base, signedIn: true, on: true, level: levelAt(0)!.id, moved: null, board: null };
  }
  const level = levelAt(m.level) ?? levelAt(0)!;
  const from = m.moved_from == null ? null : levelAt(m.moved_from);
  const moved = m.moved_week === week && from && m.moved_from !== m.level
    ? { dir: m.level > m.moved_from! ? "up" : "down", from: from.id }
    : null;
  const place = await env.DB.prepare(`SELECT grp FROM league_places WHERE week = ? AND user_id = ?`)
    .bind(week, me).first<{ grp: number }>();
  let board = null;
  if (place) {
    const rows = await boardRows(env, week, place.grp);
    const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
    const hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
    const ranked: Ranked[] = rankBoard(rows);
    board = {
      members: rows.length,
      listed: ranked.some((r) => r.id === me),
      entries: ranked.filter((r) => !hide.has(r.id))
        .map((r) => ({ rank: r.rank, handle: r.handle, points: round1(r.best), move: r.move, ...(r.id === me ? { me: true } : {}) })),
    };
  }
  return { ...base, signedIn: true, on: true, level: level.id, moved, board };
}

/* GET /leagues: public; signed in it is your own, never cached. */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureTables(env);
  return json(await view(env, session?.user.id ?? null), request, env, { headers: cacheHeaders(!!session) });
}

/* PUT /leagues { on } -> the view. On: you are placed at the next
   Monday's placing, in Lowland. Off: your league, your move and your
   places are deleted at once, and you leave every board. */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await ensureTables(env);
  if (body.on) {
    await env.DB.batch([
      env.DB.prepare(
        `INSERT INTO league_members (user_id, level, joined_at) SELECT ?1, 0, ?2 WHERE EXISTS (SELECT 1 FROM users WHERE id = ?1)
         ON CONFLICT (user_id) DO NOTHING`,
      ).bind(user.id, new Date().toISOString()),
      setOptOut(env, user.id, "leagues", false),
    ]);
  } else {
    await env.DB.batch([
      env.DB.prepare(`DELETE FROM league_places WHERE user_id = ?`).bind(user.id),
      env.DB.prepare(`DELETE FROM league_members WHERE user_id = ?`).bind(user.id),
      setOptOut(env, user.id, "leagues", true),
    ]);
  }
  return json(await view(env, user.id), request, env, { headers: cacheHeaders(true) });
}

/* The weekly placing. Runs at most once for each UTC week, on its
   Monday: the first call that day claims the week and works; any other
   call that week does nothing and returns null.

   1. Last week's boards are ranked and their members moved: the top up
      a league and the bottom down (55.1 A), by their own league; anyone
      with no run last week keeps theirs (55.4 A).
   2. Every member with a ranked run last week is placed on this week's
      boards, by league and by rating (placingRating; buildBoards, 55.5 A
      for a board under MIN_BOARD).
   Old places go in sweepLeagues, every hour. */
export async function placeLeagues(env: Env, nowMs = Date.now()): Promise<{ moved: number; placed: number; boards: number } | null> {
  await ensureTables(env);
  const week = weekOf(nowMs) as string;
  const last = lastWeekOf(week) as string;
  /* Only on the week's Monday (UTC), so the guide's "early each Monday"
     stays true: a Worker first deployed later in a week places nobody
     until the next Monday. */
  if (!(nowMs - periodStart(week)! < DAY_MS)) return null;
  /* And only once the longest ticket of last week has expired (release
     246): a run's week is its ticket's, and a ticket lasts up to 45
     minutes, so until then a run of last week can still arrive. The
     first sweep after that places. */
  if (nowMs - periodStart(week)! < TICKET_TTL_MS) return null;
  const claim = await env.DB.prepare(`INSERT INTO league_weeks (week, at) VALUES (?, ?) ON CONFLICT (week) DO NOTHING`)
    .bind(week, new Date(nowMs).toISOString()).run();
  if ((claim.meta?.changes ?? 0) === 0) return null;

  /* 1. Moves, from last week's boards. */
  const lastRows = await scored<Row & { grp: number }>(env, (score) =>
    `SELECT p.user_id AS id, p.grp, u.handle, p.level, ${score}
       FROM league_places p
       JOIN users u ON u.id = p.user_id
       JOIN league_members m ON m.user_id = p.user_id
       LEFT JOIN lb_runs r ON r.user_id = p.user_id AND r.week = ?1
      WHERE p.week = ?1
      GROUP BY p.user_id`, last);
  const groups = new Map<number, Row[]>();
  for (const r of lastRows) {
    if (!groups.has(r.grp)) groups.set(r.grp, []);
    groups.get(r.grp)!.push(r);
  }
  const writes: D1PreparedStatement[] = [];
  let moved = 0;
  for (const rows of groups.values()) {
    for (const r of rankBoard(rows) as Ranked[]) {
      if (r.move === "stay") continue;
      const to = movedLevel(r.level, r.move);
      if (to === r.level) continue;
      writes.push(env.DB.prepare(
        `UPDATE league_members SET level = ?, moved_week = ?, moved_from = ? WHERE user_id = ? AND level = ?`,
      ).bind(to, week, r.level, r.id, r.level));
      moved++;
    }
  }
  for (let k = 0; k < writes.length; k += 50) await env.DB.batch(writes.slice(k, k + 50));

  /* 2. This week's boards. Everyone with a ranked run last week who
     has not turned the leagues off is a member from now, in Lowland. */
  await env.DB.prepare(
    `INSERT INTO league_members (user_id, level, joined_at)
       SELECT DISTINCT r.user_id, 0, ?2 FROM lb_runs r
        WHERE r.week = ?1 AND ${notOptedOut("r.user_id", "leagues")}
     ON CONFLICT (user_id) DO NOTHING`,
  ).bind(last, new Date(nowMs).toISOString()).run();
  /* Placed by rating (P4): this season's, or in a season's first week
     for someone with fewer than five rated runs, last season's final
     one. Someone with neither is placed after everyone who has one. */
  const season = seasonOf(nowMs) as string;
  const firstWeek = inSeasonsFirstWeek(nowMs);
  const { results: pool } = await env.DB.prepare(
    `SELECT m.user_id AS id, m.level, cur.points AS cur, cur.texts AS runs, prev.points AS prev
       FROM league_members m
       LEFT JOIN ratings cur ON cur.season = ?2 AND cur.user_id = m.user_id
       LEFT JOIN ratings prev ON prev.season = ?3 AND prev.user_id = m.user_id
      WHERE EXISTS (SELECT 1 FROM lb_runs r WHERE r.user_id = m.user_id AND r.week = ?1)
      ORDER BY m.joined_at LIMIT ?4`,
  ).bind(last, season, shiftPeriod(season, -1), MAX_POOL)
    .all<{ id: string; level: number; cur: number | null; runs: number | null; prev: number | null }>();
  const levelOf = new Map((pool ?? []).map((p) => [p.id, p.level]));
  const boards = buildBoards((pool ?? []).map((p) => ({
    id: p.id, level: p.level, rating: placingRating(p.cur, p.runs, p.prev, firstWeek),
  })));
  const places: D1PreparedStatement[] = [];
  boards.forEach((b, i) => {
    for (const id of b.ids) {
      places.push(env.DB.prepare(
        `INSERT INTO league_places (week, user_id, level, grp) VALUES (?, ?, ?, ?)
         ON CONFLICT (week, user_id) DO UPDATE SET level = excluded.level, grp = excluded.grp`,
      ).bind(week, id, levelOf.get(id) ?? 0, i + 1));
    }
  });
  for (let k = 0; k < places.length; k += 50) await env.DB.batch(places.slice(k, k + 50));
  return { moved, placed: places.length, boards: boards.length };
}

/* Every hour (src/sweep.ts): a week's places go once the week after it
   has ended, since they are read for this week's board and, on Monday,
   for last week's moves. The record that a week was placed goes after
   eight weeks. */
export async function sweepLeagues(env: Env, nowMs = Date.now()): Promise<void> {
  await ensureTables(env);
  const week = weekOf(nowMs) as string;
  const last = lastWeekOf(week);
  if (last) await env.DB.prepare(`DELETE FROM league_places WHERE week < ?`).bind(last).run();
  const old = shiftPeriod(week, -8);
  if (old) await env.DB.prepare(`DELETE FROM league_weeks WHERE week < ?`).bind(old).run();
}
