import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { nowIso } from "../crypto.js";
import { requireOwner } from "../messages/routes.js";
import { NO_STORE, readJsonObject, userIdByHandle } from "../social/common.js";
import { boardSpec, windowOf } from "../../../../src/assets/js/engine/ranked.js";
import { removeResults } from "../social/duel-record.js";
import { removeRatedRace } from "./rating.js";
import type { Env } from "../env.js";

/* Reported runs (P3 of the rating plan; plans/rating-and-competition.md):
   the desk's list of board entries, race runs and duel runs people
   reported (POST /lb/report, lb/reports.ts). 404 to everyone but
   OWNER_ACCOUNT, as the rest of the desk.

   GET  /desk/reports -> { runs: [{ kind: "board" | "race" | "duel", handle, wpm, acc, at, reports,
                                    reasons: { bot, impossible, other }, last,
                                    board, period, proof          (a board entry)
                                    id, replay, watch             (a race or a duel run) }] }
   POST /desk/reports { board, period, handle, action: "clear" | "remove" } -> { ok, action }
   POST /desk/reports { kind: "race" | "duel", id, handle, action } -> { ok, action }
   A public page people reported is kind "page", with its address in
   `watch` and no figures of its own; its one action is clear.

   A run is listed while it stands and has a report the owner has not
   cleared. Clear keeps the run: its reports leave this list but stay for
   their 180 days, and a new report brings the run back. Remove takes
   the run off every board window where it stands, with its keystrokes,
   and takes the run out of the typist's rating
   (rating_runs). The stored rating (`ratings`) is left alone: the Monday
   recompute works it again from the runs that are left, so a removed
   run leaves the rating at the next recompute, and not before.

   A race run or a duel run is removed by marking it (removed_at, migration
   0106): it leaves that race's or duel's replay and results, the duel
   record and Race now's recordings, and its reports are marked gone. A
   race is not rated yet; once a release rates races, the run's row says
   where to take it out of the rating. Typing time and Service already
   counted stay. `replay` says the run has a kept log; `watch` is the
   address the race's own replay opens at, and null for a duel, whose
   replay is served to its two people only. */

const noColumn = (e: unknown) => /no such column/i.test(String((e as Error)?.message ?? e));
const noTable = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));

/* How many reported runs wait, for GET /desk/count. Never throws; a
   database without migration 0106 counts none. */
export async function reportsCount(env: Env): Promise<number> {
  try {
    const r = await env.DB.prepare(
      `SELECT (SELECT COUNT(*) FROM (
         SELECT 1 FROM lb_flags f
           JOIN lb_entries e ON e.board = f.board AND e.period = f.period AND e.user_id = f.user_id
          WHERE f.run_kind = 'board' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
          GROUP BY f.board, f.period, f.user_id))
       + (SELECT COUNT(*) FROM (
         SELECT 1 FROM lb_flags f
           JOIN live_race_runs r ON r.race_id = f.period AND r.user_id = f.user_id
          WHERE f.run_kind = 'race' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL AND r.removed_at IS NULL
          GROUP BY f.period, f.user_id))
       + (SELECT COUNT(*) FROM (
         SELECT 1 FROM lb_flags f
           JOIN duels d ON d.id = f.period AND (d.a_id = f.user_id OR d.b_id = f.user_id)
          WHERE f.run_kind = 'duel' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL AND d.removed_at IS NULL
          GROUP BY f.period, f.user_id))
       + (SELECT COUNT(*) FROM (
         SELECT 1 FROM lb_flags f
           JOIN open_duels d ON d.code = f.period
          WHERE f.run_kind = 'open' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
            AND ((d.maker_id = f.user_id AND d.maker_at IS NOT NULL) OR EXISTS (SELECT 1 FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = f.user_id))
          GROUP BY f.period, f.user_id))
       + (SELECT COUNT(DISTINCT f.user_id) FROM lb_flags f JOIN public_profiles p ON p.user_id = f.user_id
          WHERE f.run_kind = 'page' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL) AS n`,
    ).first<{ n: number }>();
    return r?.n ?? 0;
  } catch { return 0; }
}

type Row = {
  board: string; period: string; handle: string; wpm: number; acc: number; at: string; proof: number;
  reports: number; bot: number; impossible: number; other: number; last: string;
};

type RaceRow = {
  id: string; handle: string; wpm: number; acc: number; at: string; code: string; round: number; board: string; replay: number;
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
      ORDER BY reports DESC, last DESC, MAX(f.rowid) DESC
      LIMIT 200`,
  ).all<Row>();
  const reasonsOf = (r: { bot: number; impossible: number; other: number }) => ({ bot: r.bot ?? 0, impossible: r.impossible ?? 0, other: r.other ?? 0 });
  const runs: Record<string, unknown>[] = (results ?? []).map((r) => ({
    kind: "board", board: r.board, period: r.period, handle: r.handle, wpm: r.wpm, acc: r.acc, at: r.at, proof: !!r.proof,
    reports: r.reports, reasons: reasonsOf(r), last: r.last,
  }));
  /* Race runs and duel runs. A database without migration 0106's columns
     has none to list. */
  try {
    const races = (await env.DB.prepare(
      `SELECT f.period AS id, u.handle, r.wpm, r.acc, l.ended_at AS at, l.code, l.round, l.board, (r.log != '') AS replay,
              COUNT(*) AS reports,
              SUM(f.reason = 'bot') AS bot, SUM(f.reason = 'impossible') AS impossible, SUM(f.reason = 'other') AS other,
              MAX(f.at) AS last
         FROM lb_flags f
         JOIN live_race_runs r ON r.race_id = f.period AND r.user_id = f.user_id
         JOIN live_races l ON l.id = r.race_id
         JOIN users u ON u.id = f.user_id
        WHERE f.run_kind = 'race' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL AND r.removed_at IS NULL
        GROUP BY f.period, f.user_id
        LIMIT 200`,
    ).all<RaceRow>()).results ?? [];
    for (const r of races) {
      runs.push({
        kind: "race", id: r.id, board: r.board, handle: r.handle, wpm: r.wpm, acc: r.acc, at: r.at, replay: !!r.replay,
        watch: r.replay ? `/practice/?live=${encodeURIComponent(r.code)}&replay=1&round=${r.round}` : null,
        reports: r.reports, reasons: reasonsOf(r), last: r.last,
      });
    }
    const duels = (await env.DB.prepare(
      `SELECT f.period AS id, u.handle, d.board,
              CASE WHEN d.a_id = f.user_id THEN d.a_wpm ELSE d.b_wpm END AS wpm,
              CASE WHEN d.a_id = f.user_id THEN d.a_acc ELSE d.b_acc END AS acc,
              CASE WHEN d.a_id = f.user_id THEN d.a_at ELSE d.b_at END AS at,
              (SELECT COUNT(*) FROM duel_run_logs g WHERE g.duel_id = d.id) = 2 AS replay,
              COUNT(*) AS reports,
              SUM(f.reason = 'bot') AS bot, SUM(f.reason = 'impossible') AS impossible, SUM(f.reason = 'other') AS other,
              MAX(f.at) AS last
         FROM lb_flags f
         JOIN duels d ON d.id = f.period AND (d.a_id = f.user_id OR d.b_id = f.user_id)
         JOIN users u ON u.id = f.user_id
        WHERE f.run_kind = 'duel' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL AND d.removed_at IS NULL
        GROUP BY f.period, f.user_id
        LIMIT 200`,
    ).all<RaceRow>()).results ?? [];
    for (const r of duels) {
      runs.push({
        kind: "duel", id: r.id, board: r.board, handle: r.handle, wpm: r.wpm, acc: r.acc, at: r.at, replay: !!r.replay, watch: null,
        reports: r.reports, reasons: reasonsOf(r), last: r.last,
      });
    }
    const opens = (await env.DB.prepare(
      `SELECT f.period AS id, u.handle, d.board,
              CASE WHEN d.maker_id = f.user_id THEN d.maker_wpm ELSE (SELECT r.wpm FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = f.user_id) END AS wpm,
              CASE WHEN d.maker_id = f.user_id THEN d.maker_acc ELSE (SELECT r.acc FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = f.user_id) END AS acc,
              CASE WHEN d.maker_id = f.user_id THEN d.maker_at ELSE (SELECT r.at FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = f.user_id) END AS at,
              COUNT(*) AS reports,
              SUM(f.reason = 'bot') AS bot, SUM(f.reason = 'impossible') AS impossible, SUM(f.reason = 'other') AS other,
              MAX(f.at) AS last
         FROM lb_flags f
         JOIN open_duels d ON d.code = f.period
         JOIN users u ON u.id = f.user_id
        WHERE f.run_kind = 'open' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
          AND ((d.maker_id = f.user_id AND d.maker_at IS NOT NULL) OR EXISTS (SELECT 1 FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = f.user_id))
        GROUP BY f.period, f.user_id
        LIMIT 200`,
    ).all<RaceRow>()).results ?? [];
    for (const r of opens) {
      runs.push({
        kind: "open", id: r.id, board: r.board, handle: r.handle, wpm: r.wpm, acc: r.acc, at: r.at, replay: true, watch: null,
        reports: r.reports, reasons: reasonsOf(r), last: r.last,
      });
    }
    /* Public pages, while they are on. */
    const pages = (await env.DB.prepare(
      `SELECT f.period AS id, u.handle, p.updated_at AS at, COUNT(*) AS reports,
              SUM(f.reason = 'bot') AS bot, SUM(f.reason = 'impossible') AS impossible, SUM(f.reason = 'other') AS other,
              MAX(f.at) AS last
         FROM lb_flags f
         JOIN public_profiles p ON p.user_id = f.user_id
         JOIN users u ON u.id = f.user_id
        WHERE f.run_kind = 'page' AND f.cleared_at IS NULL AND f.entry_gone_at IS NULL
        GROUP BY f.user_id
        LIMIT 200`,
    ).all<Pick<RaceRow, "id" | "handle" | "at" | "reports" | "bot" | "impossible" | "other" | "last">>()).results ?? [];
    for (const r of pages) {
      runs.push({ kind: "page", id: r.id, handle: r.handle, at: r.at, watch: `/u/${encodeURIComponent(r.handle)}`, reports: r.reports, reasons: reasonsOf(r), last: r.last });
    }
  } catch (e) {
    if (!noColumn(e) && !noTable(e)) throw e;
  }
  /* Two reports in the same instant keep the order the board's query gave
     them (the later report first): Array.prototype.sort is stable. */
  runs.sort((a, b) => (b.reports as number) - (a.reports as number) || String(b.last).localeCompare(String(a.last)));
  return json({ runs: runs.slice(0, 200) }, request, env, { headers: NO_STORE });
}

export async function decide(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const body = await readJsonObject(request, 512, "Too much to send.");
  const { board, period, handle, action, kind, id } = body;
  if (action !== "clear" && action !== "remove") throw new HttpError(400, "bad_request", "Send action: clear or remove.");
  if (kind === "race" || kind === "duel" || kind === "open") return decideRun(request, env, kind, id, handle, action);
  /* A page has no run to take away: Clear lets it stand. */
  if (kind === "page") {
    const userId = typeof handle === "string" ? await userIdByHandle(env, handle) : null;
    if (!userId) throw new HttpError(404, "not_found", "That page is no longer there.");
    if (action !== "clear") throw new HttpError(400, "bad_request", "A page is cleared, not removed.");
    await env.DB.prepare(`UPDATE lb_flags SET cleared_at = ? WHERE run_kind = 'page' AND user_id = ? AND cleared_at IS NULL`).bind(nowIso(), userId).run();
    return json({ ok: true, action }, request, env);
  }
  if (kind !== undefined && kind !== "board") throw new HttpError(400, "bad_request", "Send kind: board, race, duel, open or page.");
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

/* Clear or Remove for a race run or a duel run. Clear is as for a board
   run. Remove marks the run (removed_at) so every read leaves it out, and
   marks its reports gone, kept 30 days more as for a removed entry. A
   duel's two runs make one result, so removing either run removes the
   duel's result and its place in the record; the other person's run
   stays theirs. */
async function decideRun(request: Request, env: Env, kind: "race" | "duel" | "open", id: unknown, handle: unknown, action: "clear" | "remove"): Promise<Response> {
  const gone = () => new HttpError(404, "not_found", "That run is no longer there.");
  const userId = typeof handle === "string" ? await userIdByHandle(env, handle) : null;
  if (!userId || typeof id !== "string") throw gone();
  const stands = kind === "open"
    ? await env.DB.prepare(
        `SELECT d.code, d.board, d.seed, d.words, d.maker_id, d.maker_wpm,
                (SELECT r.wpm FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = ?2) AS taker_wpm
           FROM open_duels d WHERE d.code = ?1
            AND ((d.maker_id = ?2 AND d.maker_at IS NOT NULL) OR EXISTS (SELECT 1 FROM open_duel_runs r WHERE r.code = d.code AND r.user_id = ?2))`,
      ).bind(id, userId).first<{ code: string; board: string; seed: number; words: string | null; maker_id: string; maker_wpm: number | null; taker_wpm: number | null }>()
    : kind === "race"
    ? await env.DB.prepare(`SELECT l.code, l.kind, l.board, l.seed, r.wpm FROM live_race_runs r JOIN live_races l ON l.id = r.race_id WHERE r.race_id = ? AND r.user_id = ? AND r.removed_at IS NULL`)
        .bind(id, userId).first<{ code: string; kind: string; board: string; seed: number; wpm: number }>()
    : await env.DB.prepare(`SELECT id, board, seed, words, a_id, a_wpm, b_wpm FROM duels WHERE id = ? AND (a_id = ? OR b_id = ?) AND removed_at IS NULL`)
        .bind(id, userId, userId).first<{ id: string; board: string; seed: number; words: string | null; a_id: string; a_wpm: number; b_wpm: number }>();
  if (!stands) throw gone();

  if (action === "clear") {
    await env.DB.prepare(
      `UPDATE lb_flags SET cleared_at = ? WHERE run_kind = ? AND run_id = ? AND user_id = ? AND cleared_at IS NULL`,
    ).bind(nowIso(), kind, id, userId).run();
    return json({ ok: true, action }, request, env);
  }

  const at = nowIso();
  if (kind === "open") {
    /* An open duel's run leaves for good: its numbers are taken out, since
       the duel has no column to mark (a removed maker's run ends the duel,
       a removed taker's leaves the maker's board of takers), with the
       keystrokes and the result in the record, and the rating. */
    const o = stands as { code: string; board: string; seed: number; words: string | null; maker_id: string; maker_wpm: number | null; taker_wpm: number | null };
    if (o.maker_id === userId) {
      await env.DB.batch([
        env.DB.prepare(`UPDATE open_duels SET maker_wpm = NULL, maker_acc = NULL, maker_ms = NULL, maker_at = NULL, ends_at = ? WHERE code = ?`).bind(at, o.code),
        env.DB.prepare(`DELETE FROM open_duel_logs WHERE code = ?`).bind(o.code),
      ]);
      await removeResults(env, "open", o.code);
    } else {
      await env.DB.batch([
        env.DB.prepare(`DELETE FROM open_duel_runs WHERE code = ? AND user_id = ?`).bind(o.code, userId),
        env.DB.prepare(`DELETE FROM open_duel_run_logs WHERE code = ? AND user_id = ?`).bind(o.code, userId),
      ]);
      await removeResults(env, "open", o.code, userId);
    }
    if (!o.words) {
      await removeRatedRace(env, userId, { board: o.board, seed: o.seed, wpm: (o.maker_id === userId ? o.maker_wpm : o.taker_wpm) ?? 0, id: `open:${o.code}` });
    }
    await env.DB.prepare(
      `UPDATE lb_flags SET entry_gone_at = ? WHERE run_kind = 'open' AND run_id = ? AND user_id = ? AND entry_gone_at IS NULL`,
    ).bind(at, id, userId).run();
    return json({ ok: true, action }, request, env);
  }
  if (kind === "race") {
    const race = stands as { code: string; kind: string; board: string; seed: number; wpm: number };
    await env.DB.prepare(`UPDATE live_race_runs SET removed_at = ? WHERE race_id = ? AND user_id = ?`).bind(at, id, userId).run();
    /* A raced run is rated (lb/rating.ts): its row leaves the rating
       here, and the stored rating at the next recompute. */
    await removeRatedRace(env, userId, { board: race.board, seed: race.seed, wpm: race.wpm, id });
    /* A live duel's result is a row of the record (room.ts). */
    if (race.kind === "duel") await removeResults(env, "live", race.code);
  } else {
    await env.DB.prepare(`UPDATE duels SET removed_at = ? WHERE id = ?`).bind(at, id).run();
    /* A friends' duel typed on a rated text rated both runs; only the
       reported person's leaves the rating, as the other's run stays
       theirs. A duel made from a run's own words was never rated. */
    const duel = stands as { board: string; seed: number; words: string | null; a_id: string; a_wpm: number; b_wpm: number };
    if (!duel.words) {
      await removeRatedRace(env, userId, { board: duel.board, seed: duel.seed, wpm: duel.a_id === userId ? duel.a_wpm : duel.b_wpm, id: `duel:${id}` });
    }
    await removeResults(env, "friend", id);
  }
  await env.DB.prepare(
    `UPDATE lb_flags SET entry_gone_at = ? WHERE run_kind = ? AND run_id = ? AND user_id = ? AND entry_gone_at IS NULL`,
  ).bind(at, kind, id, userId).run();
  return json({ ok: true, action }, request, env);
}
