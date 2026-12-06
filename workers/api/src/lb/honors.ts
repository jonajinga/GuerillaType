import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { DAY_MS } from "../crypto.js";
import { NO_STORE, limitUser, readJsonObject } from "../social/common.js";
import { ensureDefaults, optedOut, setOptOut } from "../social/defaults.js";
import { BOARD_IDS, boardSpec, periodOf, periodStart, periodEnd, shiftPeriod } from "../../../../src/assets/js/engine/ranked.js";
import { seasonPlaces } from "./service.js";
import type { Env } from "../env.js";

/* Season honors (release 270; plans/coins.md, C2; the owner, November
   29 and December 1, 2026).

   A season is a calendar quarter in UTC ("2026-Q4"), the boards' own
   season window (engine/ranked.js). At its close the hourly sweep
   records the top three of each ranked board, once (closeSeason): a
   place earns a badge and a title ("Daily 50 words, fall 2026, 1st",
   named in the browser, lb/honors.js), never coins, and is kept for
   good, with the account.

   Which boards: every board of BOARD_IDS but the text of the year, whose
   period is a year and so holds no season. A test's board keeps its
   season itself (period "YYYY-Qn"); the Daily's boards keep each day,
   and the Weekly challenge each week, so for those a person's best run
   of the season's days or weeks (a week belongs to the season its Monday
   is in) is their entry. A layout's board ("<board>~<layout>") holds the
   same runs again and is left out, as are a quote's own boards, the
   weekly hour, the games and the endless runs, which are not ranked
   runs' boards.
   Service, the effort board (release 311, lb/service.ts), is the one
   board apart from the ranked runs that gives honors: its season's most
   service points, the earlier first on a tie, as the owner asked on
   December 1, 2026.

   Ties: the board's own order, faster first and, as fast, the earlier
   run first (lb/routes.ts, rankOf). The places are recorded
   HONORS_AFTER_MS after the close, so that a run waiting for the
   owner's review (lb/fairness.ts) or a report on an entry (lb/
   reports.ts) is settled first, and what is recorded never changes.

   Show my season honors, on Your public page, starts on, as every
   switch does (social/defaults.ts): an opt_outs row ('honors') means
   off, and the public profile (profile/routes.ts) then sends none. The
   person always sees their own (GET /honors/me). */

export const FIRST_SEASON = "2026-Q4";
export const HONORS_AFTER_MS = 7 * DAY_MS;
export const PLACES = 3;
/* At most this many honors go with a public profile. */
export const MAX_PUBLIC = 60;

const CREATE = [
  `CREATE TABLE IF NOT EXISTS season_honors (
    season TEXT NOT NULL, board TEXT NOT NULL, place INTEGER NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    wpm REAL NOT NULL, at TEXT NOT NULL,
    PRIMARY KEY (season, board, place)) WITHOUT ROWID`,
  `CREATE INDEX IF NOT EXISTS idx_season_honors_user ON season_honors(user_id, season)`,
  `CREATE TABLE IF NOT EXISTS season_closes (
    season TEXT PRIMARY KEY, at TEXT NOT NULL, places INTEGER NOT NULL) WITHOUT ROWID`,
];
let made = false;
/* Made on first use as well as by migration 0077, so a Worker deployed
   before the migration runs answers as it should. */
export async function ensureHonors(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch(CREATE.map((s) => env.DB.prepare(s)));
  made = true;
}
/* For the tests, which drop the tables. */
export const forgetHonorsTables = () => { made = false; };

/* The boards that give honors: [test boards], [daily boards], [weekly]. */
const HONOR_BOARDS = BOARD_IDS.filter((b) => { const s = boardSpec(b); return !!s && !s.yearly; });
const WINDOWED = new Set(HONOR_BOARDS.filter((b) => boardSpec(b)!.windowed));
const DAILY = HONOR_BOARDS.filter((b) => boardSpec(b)!.daily);
const WEEKLY = HONOR_BOARDS.filter((b) => boardSpec(b)!.weekly);
export const isHonorBoard = (b: string) => HONOR_BOARDS.includes(b);

/* The season that the sweep may record at `nowMs`: the latest season
   whose close is HONORS_AFTER_MS or more behind, or null before the
   first. */
export function seasonToClose(nowMs: number): string | null {
  const s = shiftPeriod(periodOf("season", nowMs - HONORS_AFTER_MS) as string, -1) as string;
  return s >= FIRST_SEASON ? s : null;
}

/* The weeks (YYYY-Www) whose Monday is in the season. */
function weeksOf(season: string): string[] {
  const start = periodStart(season)!, end = periodEnd(season)!;
  const out: string[] = [];
  let w = periodOf("week", start) as string;
  if (periodStart(w)! < start) w = shiftPeriod(w, 1) as string;
  for (; periodStart(w)! < end; w = shiftPeriod(w, 1) as string) out.push(w);
  return out;
}

export interface Place { board: string; place: number; userId: string; wpm: number; at: string }

/* The top three of each board for a season, in the board's own order.
   One statement: each person's best entry of the season on each board
   (their one entry on a test's board; their fastest day or week on the
   Daily's and the Weekly challenge's), then the first three. */
export async function topThree(env: Env, season: string): Promise<Place[]> {
  const start = periodStart(season)!, end = periodEnd(season)!;
  const first = new Date(start).toISOString().slice(0, 10);
  const last = new Date(end - DAY_MS).toISOString().slice(0, 10);
  const weeks = weeksOf(season);
  const daily = DAILY.map(() => "?").join(", ");
  const weekly = WEEKLY.length && weeks.length ? `(board IN (${WEEKLY.map(() => "?").join(", ")}) AND period IN (${weeks.map(() => "?").join(", ")}))` : "0";
  const { results } = await env.DB.prepare(
    `WITH entries AS (
       SELECT board, user_id, wpm, at FROM lb_entries
        WHERE board NOT LIKE '%~%' AND (
          period = ?
          OR (board IN (${daily}) AND period GLOB '[0-9][0-9][0-9][0-9]-[0-9][0-9]-[0-9][0-9]' AND period >= ? AND period <= ?)
          OR ${weekly})),
     best AS (
       SELECT board, user_id, wpm, at,
              ROW_NUMBER() OVER (PARTITION BY board, user_id ORDER BY wpm DESC, at ASC) AS k
         FROM entries),
     ranked AS (
       SELECT board, user_id, wpm, at,
              ROW_NUMBER() OVER (PARTITION BY board ORDER BY wpm DESC, at ASC) AS place
         FROM best WHERE k = 1)
     SELECT board, user_id, wpm, at, place FROM ranked WHERE place <= ${PLACES} ORDER BY board, place`,
  ).bind(season, ...DAILY, first, last, ...(weekly === "0" ? [] : [...WEEKLY, ...weeks]))
    .all<{ board: string; user_id: string; wpm: number; at: string; place: number }>();
  return (results ?? [])
    .filter((r) => isHonorBoard(r.board) && (WINDOWED.has(r.board) || DAILY.includes(r.board) || WEEKLY.includes(r.board)))
    .map((r) => ({ board: r.board, place: r.place, userId: r.user_id, wpm: r.wpm, at: r.at }));
}

/* Record a season's honors, once. Returns how many places were
   recorded, or null when the season was recorded before. The claim and
   the places are one batch, so either both are written or neither, and
   a second run (or a sweep racing this one) writes nothing new: the
   claim is there, and a place already held is never replaced. */
export async function recordSeason(env: Env, season: string, nowMs = Date.now()): Promise<number | null> {
  await ensureHonors(env);
  const done = await env.DB.prepare(`SELECT 1 FROM season_closes WHERE season = ?`).bind(season).first();
  if (done) return null;
  /* The ranked boards' places, and Service's (release 311, lb/service.ts:
     the season's most service points, its points kept where a board
     keeps its speed). */
  const places = [...await topThree(env, season), ...await seasonPlaces(env, season)];
  const at = new Date(nowMs).toISOString();
  const writes: D1PreparedStatement[] = [
    env.DB.prepare(`INSERT INTO season_closes (season, at, places) VALUES (?, ?, ?) ON CONFLICT (season) DO NOTHING`).bind(season, at, places.length),
  ];
  /* Sixteen places to a statement: D1 binds at most 100 values. */
  for (let i = 0; i < places.length; i += 16) {
    const chunk = places.slice(i, i + 16);
    writes.push(env.DB.prepare(
      `INSERT OR IGNORE INTO season_honors (season, board, place, user_id, wpm, at) VALUES ${chunk.map(() => "(?, ?, ?, ?, ?, ?)").join(", ")}`,
    ).bind(...chunk.flatMap((p) => [season, p.board, p.place, p.userId, p.wpm, p.at])));
  }
  await env.DB.batch(writes);
  return places.length;
}

/* From the hourly sweep (sweep.ts): the season that closed, once it is
   HONORS_AFTER_MS behind; nothing in any other hour. */
export async function closeSeason(env: Env, nowMs = Date.now()): Promise<number | null> {
  const season = seasonToClose(nowMs);
  if (!season) return null;
  return recordSeason(env, season, nowMs);
}

export interface Honor { season: string; board: string; place: number; wpm: number }

/* A person's honors, newest season first, then by place and board. */
export async function honorsOf(env: Env, userId: string, limit = 500): Promise<Honor[]> {
  await ensureHonors(env);
  const { results } = await env.DB.prepare(
    `SELECT season, board, place, wpm FROM season_honors WHERE user_id = ? ORDER BY season DESC, place ASC, board ASC LIMIT ?`,
  ).bind(userId, limit).all<Honor>();
  return (results ?? []).map((r) => ({ season: r.season, board: r.board, place: r.place, wpm: r.wpm }));
}

/* The honors a public profile shows: none while the switch is off, and
   none on an account that holds none. The switch is read here, on the
   server, so a profile never sends what its person hid. */
export async function publicHonors(env: Env, userId: string): Promise<{ list: Honor[]; total: number } | null> {
  try {
    if (await optedOut(env, userId, "honors")) return null;
    const all = await honorsOf(env, userId);
    if (!all.length) return null;
    return { list: all.slice(0, MAX_PUBLIC), total: all.length };
  } catch (e) {
    console.error("[guerillatype-api] could not read season honors", e);
    return null;
  }
}

/* GET /honors/me -> { on, honors: [{ season, board, place, wpm }] } */
export async function mine(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const [on, honors] = [!(await optedOut(env, user.id, "honors")), await honorsOf(env, user.id)];
  return json({ on, honors }, request, env, { headers: NO_STORE });
}

/* PUT /honors/public { on: boolean } -> { on } */
export async function setPublic(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Request too large.");
  if (typeof body.on !== "boolean") throw new HttpError(400, "bad_request", "Send on: true or on: false.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "honors", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}
