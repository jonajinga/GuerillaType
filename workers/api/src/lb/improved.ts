import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { boardHeaders, limitClient, limitUser } from "../social/common.js";
import { periodEnd, shiftPeriod } from "../../../../src/assets/js/engine/ranked.js";
import {
  MIN_RUNS, TOP, WEEKS_BEFORE, gainOf, gainPercent, hasEnoughRuns, isImprovedBoard, rankImproved, weekOf, weeksBefore,
} from "../../../../src/assets/js/engine/improved.js";
import type { Env } from "../env.js";

/* Most improved (release 54; plans/boards.md, "Release 54").

   Every accepted ranked run of a windowed test is kept here as one row
   (lb_runs, migration 0030): the board, the week it began in, the
   Worker's own replayed speed and the time. POST /lb/submit writes it
   after its own verdict, so a claimed number never reaches it. The
   board is worked out when asked, from the rules in engine/improved.js,
   which the page and the gate share: your best this week against your
   average of the four weeks before, on the same board, with 5 runs in
   each.

   Only people who are on the boards appear: a run is kept only once its
   typist pressed Submit, and a person is listed only while they hold an
   entry on that board (Remove my entries deletes both). The list shows
   handles and gains, never anyone's speeds; the speeds and counts
   behind your own gain are shown to you alone.

   Rows are kept while their week is this week or one of the four
   before it; the hourly sweep deletes older ones (sweepRuns). */

const CREATE = `CREATE TABLE IF NOT EXISTS lb_runs (
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  board   TEXT NOT NULL,
  week    TEXT NOT NULL,
  wpm     REAL NOT NULL,
  at      TEXT NOT NULL,
  points  REAL
)`;
let made = false;
/* The table is made on first use as well as by migration 0030, so a
   Worker deployed before the migration is applied neither fails a
   submission nor answers the board with an error. Weekly leagues
   (release 55, lb/leagues.ts) read the same runs, so it is theirs too.
   A table made before migration 0106 has no `points` column; the
   callers that write or read it meet that (recordRun, lb/leagues.ts). */
export async function ensureTable(env: Env): Promise<void> {
  if (made) return;
  await env.DB.batch([
    env.DB.prepare(CREATE),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_lb_runs_board_week ON lb_runs(board, week, user_id)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_lb_runs_user ON lb_runs(user_id)`),
    env.DB.prepare(`CREATE INDEX IF NOT EXISTS idx_lb_runs_week ON lb_runs(week)`),
  ]);
  made = true;
}

/* Keep one accepted run. Called by POST /lb/submit with the Worker's
   own numbers; `startMs` is when its ticket was issued, as for the
   boards' windows. A run of a board that does not count is not kept, and
   a row is only written while the account exists. Never throws: a
   failure here must not cost a run its place on the boards. */
export const noColumn = (e: unknown) => /no such column|has no column named/i.test(String((e as Error)?.message ?? e));

/* `points` is what the rated board gave the run (lb/rating.ts, runPoints),
   which the weekly leagues score by; null for a board that is not rated.
   Before migration 0106 the column is missing, and the run is kept
   without it. */
export async function recordRun(
  env: Env, userId: string, board: string, wpm: number, startMs: number, nowMs: number, points: number | null = null,
): Promise<boolean> {
  if (!isImprovedBoard(board) || !(wpm > 0)) return false;
  try {
    await ensureTable(env);
    const at = new Date(nowMs).toISOString();
    let r;
    try {
      r = await env.DB.prepare(
        `INSERT INTO lb_runs (user_id, board, week, wpm, at, points)
         SELECT ?, ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)`,
      ).bind(userId, board, weekOf(startMs), wpm, at, points != null && points > 0 ? points : null, userId).run();
    } catch (e) {
      if (!noColumn(e)) throw e;
      r = await env.DB.prepare(
        `INSERT INTO lb_runs (user_id, board, week, wpm, at)
         SELECT ?, ?, ?, ?, ? WHERE EXISTS (SELECT 1 FROM users WHERE id = ?)`,
      ).bind(userId, board, weekOf(startMs), wpm, at, userId).run();
    }
    return (r.meta.changes ?? 0) > 0;
  } catch (e) {
    console.error("[guerillatype-api] could not keep a run for Most improved", e);
    return false;
  }
}

interface Agg {
  user_id: string; handle: string; runs_week: number; runs_before: number; best: number | null; average: number | null;
}

/* Each person's counts, best and average on one board, for this week
   and the four before. `only` limits it to one person. Only people who
   hold an entry on the board itself are read. */
async function aggregate(env: Env, board: string, week: string, only?: string): Promise<Agg[]> {
  const before = weeksBefore(week);
  const { results } = await env.DB.prepare(
    `SELECT r.user_id, u.handle,
            SUM(CASE WHEN r.week = ?1 THEN 1 ELSE 0 END) AS runs_week,
            SUM(CASE WHEN r.week <> ?1 THEN 1 ELSE 0 END) AS runs_before,
            MAX(CASE WHEN r.week = ?1 THEN r.wpm END) AS best,
            AVG(CASE WHEN r.week <> ?1 THEN r.wpm END) AS average
       FROM lb_runs r JOIN users u ON u.id = r.user_id
      WHERE r.board = ?2 AND r.week IN (?1, ?3, ?4, ?5, ?6)
        ${only ? "AND r.user_id = ?7" : ""}
        AND EXISTS (SELECT 1 FROM lb_entries e WHERE e.board = r.board AND e.period = 'all' AND e.user_id = r.user_id)
      GROUP BY r.user_id`,
  ).bind(week, board, ...before, ...(only ? [only] : [])).all<Agg>();
  return results ?? [];
}

interface Ranked { id: string; handle: string; best: number; gain: number; rank: number }

const round1 = (n: number | null) => (n == null ? null : Math.round(n * 10) / 10);

/* GET /lb/improved?board=<board>
   -> { board, week, now, resetsAt, need, weeksBefore, top, entries: [{ rank, handle, gain }], me?, version }

   Public. Signed out it is the same for everyone and kept for a
   minute by the browser that asked (boardHeaders). Signed in it hides the people you blocked (places stay the
   board's) and adds `me`: your runs this week and before, your best,
   your average, your gain and your place, seen by you alone. `gain` is
   a whole percent. */
export async function board(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const boardId = url.searchParams.get("board") ?? "";
  if (!isImprovedBoard(boardId)) throw new HttpError(400, "bad_board", "Most improved has no such board.");
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  await ensureTable(env);
  const nowMs = Date.now();
  const week = weekOf(nowMs) as string;
  const rows = (await aggregate(env, boardId, week)).map((r) => ({
    id: r.user_id, handle: r.handle, runsWeek: r.runs_week, runsBefore: r.runs_before, best: r.best ?? 0, average: r.average ?? 0,
  }));
  const ranked: Ranked[] = rankImproved(rows);
  let hide = new Set<string>();
  const me = session?.user.id;
  if (me) {
    const blocked = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
    hide = new Set((blocked.results ?? []).map((b) => b.blocked_id));
  }
  const entries = ranked.slice(0, TOP).filter((r) => !hide.has(r.id))
    .map((r) => ({ rank: r.rank, handle: r.handle, gain: gainPercent(r.gain) }));
  const out: Record<string, unknown> = {
    board: boardId, week, now: new Date(nowMs).toISOString(), resetsAt: new Date(periodEnd(week)!).toISOString(),
    need: MIN_RUNS, weeksBefore: WEEKS_BEFORE, top: TOP, entries, version: 1,
  };
  if (me) {
    /* Your own counts come from your runs whether or not you hold an
       entry on the board, so the page can say what is missing. */
    const { results } = await env.DB.prepare(
      `SELECT SUM(CASE WHEN week = ?1 THEN 1 ELSE 0 END) AS runs_week,
              SUM(CASE WHEN week <> ?1 THEN 1 ELSE 0 END) AS runs_before,
              MAX(CASE WHEN week = ?1 THEN wpm END) AS best,
              AVG(CASE WHEN week <> ?1 THEN wpm END) AS average
         FROM lb_runs WHERE user_id = ?2 AND board = ?3 AND week IN (?1, ?4, ?5, ?6, ?7)`,
    ).bind(week, me, boardId, ...weeksBefore(week)).all<{ runs_week: number | null; runs_before: number | null; best: number | null; average: number | null }>();
    const m = results?.[0] ?? { runs_week: 0, runs_before: 0, best: null, average: null };
    const runsWeek = m.runs_week ?? 0, runsBefore = m.runs_before ?? 0;
    const placed = ranked.find((r) => r.id === me);
    const enough = hasEnoughRuns(runsWeek, runsBefore);
    out.me = {
      runsWeek, runsBefore, best: round1(m.best), average: round1(m.average),
      gain: enough ? gainPercent(gainOf(m.best, m.average)) : null,
      listed: !!placed, rank: placed ? placed.rank : null,
    };
  }
  return json(out, request, env, { headers: boardHeaders(!!session) });
}

/* Delete the rows whose week is older than the four before this one, a
   bounded batch at a time (sweep.ts). */
export async function sweepRuns(env: Env, nowMs: number, limit: number): Promise<number> {
  await ensureTable(env);
  const oldest = shiftPeriod(weekOf(nowMs) as string, -WEEKS_BEFORE);
  if (!oldest) return 0;
  const r = await env.DB.prepare(
    `DELETE FROM lb_runs WHERE rowid IN (SELECT rowid FROM lb_runs WHERE week < ? LIMIT ?)`,
  ).bind(oldest, limit).run();
  return r.meta.changes ?? 0;
}

/* DELETE /lb/me takes these with the entries. */
export async function deleteRuns(env: Env, userId: string): Promise<void> {
  await ensureTable(env);
  await env.DB.prepare(`DELETE FROM lb_runs WHERE user_id = ?`).bind(userId).run();
}
