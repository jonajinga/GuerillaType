import { DAY_MS } from "../crypto.js";
import { boardSpec, periodFor, periodOf, utcDay } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

/* Rank over time (release 36, the later part; migration 0018).

   A daily record of the places of the public profiles whose owners
   chose "Show my leaderboard places", so the profile can show how the
   best place moved. Nothing is recorded for anyone else, nothing before
   the switch goes on, and the rows go at once when it goes off
   (profile/routes.ts), when the person deletes their leaderboard
   entries (lb/routes.ts) or deletes the account (the cascade). The
   hourly sweep writes the day's rows and deletes a row a year after its
   day (sweep.ts). */

/* How long a day's row is kept. The privacy page says a year. */
export const PLACE_DAYS_KEEP = 365;

/* The sweep runs at 17 minutes past every hour (wrangler.jsonc). It
   records the day's places on its runs from this UTC hour on, each run
   replacing the last, so the row that stays is the place as the day
   ended, and one failed run loses nothing. */
export const RECORD_FROM_HOUR = 21;

/* A profile shows at most this many weeks or months. */
export const MAX_HISTORY_ROWS = 6;

/* Up to this many boards are recorded in one statement batch, and at
   most MAX_PAIRS boards a run, so one run stays bounded. */
const BATCH = 50;
const MAX_PAIRS = 2000;

/* The period a board opens on: this week for a test, today for a daily
   board, this week for the weekly challenge, this year for the text of
   the year. placesFor counts places in it, and so does the record. */
export function openPeriod(board: string, nowMs: number): string | null {
  const spec = boardSpec(board);
  if (!spec) return null;
  return spec.windowed ? periodOf("week", nowMs) : periodFor(board, nowMs);
}

const SHOWS_PLACES = `SELECT user_id FROM public_profiles WHERE json_extract(summary, '$.show.ranks') = 1`;

/* Write today's row for every profile that shows its places, on every
   board it holds a place on. A place is counted as placesFor counts it:
   one plus the entries that are faster, or as fast and earlier. */
export async function recordPlaces(env: Env, nowMs: number): Promise<number> {
  const periods = [...new Set(["day", "week", "year"].map((w) => periodOf(w, nowMs)!))];
  const { results } = await env.DB.prepare(
    `SELECT DISTINCT e.board, e.period FROM lb_entries e
      WHERE e.user_id IN (${SHOWS_PLACES})
        AND e.board NOT LIKE '%~%' AND e.period IN (${periods.map(() => "?").join(", ")})
      LIMIT ?`,
  ).bind(...periods, MAX_PAIRS).all<{ board: string; period: string }>();
  const pairs = (results ?? []).filter((r) => r.period === openPeriod(r.board, nowMs));
  const day = utcDay(nowMs);
  let written = 0;
  for (let i = 0; i < pairs.length; i += BATCH) {
    const done = await env.DB.batch(pairs.slice(i, i + BATCH).map((p) => env.DB.prepare(
      `INSERT INTO place_days (user_id, board, day, rank, total)
       SELECT user_id, board, ?1, place, n FROM (
         SELECT user_id, board, RANK() OVER (ORDER BY wpm DESC, at) AS place, COUNT(*) OVER () AS n
           FROM lb_entries WHERE board = ?2 AND period = ?3)
        WHERE user_id IN (${SHOWS_PLACES})
       ON CONFLICT (user_id, board, day) DO UPDATE SET rank = excluded.rank, total = excluded.total`,
    ).bind(day, p.board, p.period)));
    for (const r of done) written += r.meta.changes ?? 0;
  }
  return written;
}

/* Remove a bounded batch of rows past their year. */
export async function sweepPlaceDays(env: Env, nowMs: number, limit: number): Promise<number> {
  const r = await env.DB.prepare(
    `DELETE FROM place_days WHERE rowid IN (SELECT rowid FROM place_days WHERE day < ? LIMIT ?)`,
  ).bind(utcDay(nowMs - PLACE_DAYS_KEEP * DAY_MS), limit).run();
  return r.meta.changes ?? 0;
}

export const deletePlaceDays = (env: Env, userId: string) =>
  env.DB.prepare(`DELETE FROM place_days WHERE user_id = ?`).bind(userId).run();

export interface HistoryRow { from: string; board: string; rank: number; total: number }

/* The Monday of a UTC day's week, and the first of its month. Boards'
   weeks start on Monday too (ranked.js, periodOf). */
const weekOf = (day: string) => {
  const ms = Date.parse(`${day}T00:00:00Z`);
  return utcDay(ms - ((new Date(ms).getUTCDay() + 6) % 7) * DAY_MS);
};
const monthOf = (day: string) => `${day.slice(0, 7)}-01`;

/* A better place: a lower rank, then a larger board, then the board's
   name, so the choice never depends on the order rows were read. */
const better = (a: HistoryRow, b: HistoryRow) =>
  a.rank - b.rank || b.total - a.total || (a.board < b.board ? -1 : a.board > b.board ? 1 : 0);

/* The best place in each of the last weeks, newest first, while the
   record is six weeks old or less; after that the best in each of the
   last months. `from` is the week's Monday or the month's first day. */
export async function placeHistory(env: Env, userId: string, nowMs: number): Promise<{ by: "week" | "month"; rows: HistoryRow[] }> {
  const { results } = await env.DB.prepare(
    `SELECT day, board, rank, total FROM place_days WHERE user_id = ? AND day >= ? ORDER BY day`,
  ).bind(userId, utcDay(nowMs - PLACE_DAYS_KEEP * DAY_MS)).all<{ day: string; board: string; rank: number; total: number }>();
  const days = (results ?? []).filter((r) => boardSpec(r.board));
  const oldestWeek = utcDay(Date.parse(`${weekOf(utcDay(nowMs))}T00:00:00Z`) - (MAX_HISTORY_ROWS - 1) * 7 * DAY_MS);
  const by = !days.length || days[0]!.day >= oldestWeek ? "week" : "month";
  const key = by === "week" ? weekOf : monthOf;
  const best = new Map<string, HistoryRow>();
  for (const r of days) {
    const row = { from: key(r.day), board: r.board, rank: r.rank, total: r.total };
    const held = best.get(row.from);
    if (!held || better(row, held) < 0) best.set(row.from, row);
  }
  const rows = [...best.values()].sort((a, b) => (a.from < b.from ? 1 : -1)).slice(0, MAX_HISTORY_ROWS);
  return { by, rows };
}
