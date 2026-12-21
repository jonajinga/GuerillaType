import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { nowIso } from "../crypto.js";
import { requireOwner } from "../messages/routes.js";
import { NO_STORE, readJsonObject, userIdByHandle } from "../social/common.js";
import { boardSpec, windowOf } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

/* Reported runs (P3 of the rating plan; plans/rating-and-competition.md):
   the desk's list of board entries people reported (POST /lb/report,
   lb/reports.ts). 404 to everyone but OWNER_ACCOUNT, as the rest of the
   desk.

   GET  /desk/reports -> { runs: [{ board, period, handle, wpm, acc, at, proof, reports,
                                    reasons: { bot, impossible, other }, last }] }
   POST /desk/reports { board, period, handle, action: "clear" | "remove" } -> { ok, action }

   A run is listed while it stands and has a report the owner has not
   cleared. Clear keeps the run: its reports leave this list but stay for
   their 180 days, and a new report brings the run back. Remove takes
   the run off every board window where it stands, with its keystrokes,
   and takes the run out of the typist's rating
   (rating_runs). The stored rating (`ratings`) is left alone: the Monday
   recompute works it again from the runs that are left, so a removed
   run leaves the rating at the next recompute, and not before. */

const noColumn = (e: unknown) => /no such column/i.test(String((e as Error)?.message ?? e));

/* How many reported runs wait, for GET /desk/count. Never throws; a
   database without migration 0105 counts none. */
export async function reportsCount(env: Env): Promise<number> {
  try {
    const r = await env.DB.prepare(
      `SELECT COUNT(*) AS n FROM (
         SELECT 1 FROM lb_flags f
           JOIN lb_entries e ON e.board = f.board AND e.period = f.period AND e.user_id = f.user_id
          WHERE f.run_kind = 'board' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
          GROUP BY f.board, f.period, f.user_id)`,
    ).first<{ n: number }>();
    return r?.n ?? 0;
  } catch { return 0; }
}

type Row = {
  board: string; period: string; handle: string; wpm: number; acc: number; at: string; proof: number;
  reports: number; bot: number; impossible: number; other: number; last: string;
};

export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  const { results } = await env.DB.prepare(
    `SELECT f.board, f.period, u.handle, e.wpm, e.acc, e.at, (e.proof_key IS NOT NULL) AS proof,
            COUNT(*) AS reports,
            SUM(f.reason = 'bot') AS bot, SUM(f.reason = 'impossible') AS impossible, SUM(f.reason = 'other') AS other,
            MAX(f.at) AS last
       FROM lb_flags f
       JOIN lb_entries e ON e.board = f.board AND e.period = f.period AND e.user_id = f.user_id
       JOIN users u ON u.id = f.user_id
      WHERE f.run_kind = 'board' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
      GROUP BY f.board, f.period, f.user_id
      ORDER BY reports DESC, last DESC
      LIMIT 200`,
  ).all<Row>();
  const runs = (results ?? []).map((r) => ({
    board: r.board, period: r.period, handle: r.handle, wpm: r.wpm, acc: r.acc, at: r.at, proof: !!r.proof,
    reports: r.reports, reasons: { bot: r.bot ?? 0, impossible: r.impossible ?? 0, other: r.other ?? 0 }, last: r.last,
  }));
  return json({ runs }, request, env, { headers: NO_STORE });
}

export async function decide(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 512, "Too much to send.");
  const { board, period, handle, action } = body;
  if (action !== "clear" && action !== "remove") throw new HttpError(400, "bad_request", "Send action: clear or remove.");
  if (typeof board !== "string" || !boardSpec(board.split("~")[0]!)) throw new HttpError(400, "bad_board", "No such board.");
  if (typeof period !== "string" || !windowOf(period)) throw new HttpError(400, "bad_period", "Bad period.");
  const gone = () => new HttpError(404, "not_found", "That run is no longer on its board.");
  const userId = typeof handle === "string" ? await userIdByHandle(env, handle) : null;
  if (!userId) throw gone();
  const entry = await env.DB.prepare(
    `SELECT wpm, proof_key FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`,
  ).bind(board, period, userId).first<{ wpm: number; proof_key: string | null }>();
  if (!entry) throw gone();

  if (action === "clear") {
    await env.DB.prepare(
      `UPDATE lb_flags SET cleared_at = ? WHERE board = ? AND period = ? AND user_id = ? AND run_kind = 'board' AND cleared_at IS NULL`,
    ).bind(nowIso(), board, period, userId).run();
    return json({ ok: true, action }, request, env);
  }

  /* Remove: the run comes off every board window where it stands. One
     run is kept in several windows and on its layout's board, all on one
     proof, so every entry of this typist with the reported entry's proof
     goes; an entry with no proof is removed alone. The keystrokes are
     deleted after, since nothing uses them any more. */
  const rows = entry.proof_key
    ? ((await env.DB.prepare(`SELECT board, period FROM lb_entries WHERE user_id = ? AND proof_key = ?`)
        .bind(userId, entry.proof_key).all<{ board: string; period: string }>()).results ?? [])
    : [{ board, period }];
  const del = await env.DB.prepare(`DELETE FROM lb_entries WHERE board = ? AND period = ? AND user_id = ?`)
    .bind(board, period, userId).run();
  if (!del.meta.changes) throw gone();
  if (entry.proof_key) {
    await env.DB.prepare(`DELETE FROM lb_entries WHERE user_id = ? AND proof_key = ?`).bind(userId, entry.proof_key).run();
    try { await env.SYNC.delete(entry.proof_key); } catch (e) {
      console.error("[guerillatype-api] could not delete a removed run's keystrokes", e);
    }
  }
  /* Their reports are kept 30 days more, as after Remove my entries
     (lb/reports.ts), for these entries only. */
  try {
    const at = nowIso();
    await env.DB.batch(rows.map((r) => env.DB.prepare(
      `UPDATE lb_flags SET entry_gone_at = ? WHERE board = ? AND period = ? AND user_id = ? AND entry_gone_at IS NULL`,
    ).bind(at, r.board, r.period, userId)));
  } catch (e) {
    if (!noColumn(e)) throw e;
  }
  /* The rating's run of this person on this board with this speed, in any
     season. The stored rating is not touched here: the Monday recompute
     works it again from the runs that remain. */
  await env.DB.prepare(`DELETE FROM rating_runs WHERE user_id = ? AND board = ? AND ABS(wpm - ?) < 0.01`)
    .bind(userId, board.split("~")[0]!, entry.wpm).run();
  return json({ ok: true, action }, request, env);
}
