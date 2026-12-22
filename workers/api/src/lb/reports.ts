import { DAY_MS, nowIso } from "../crypto.js";
import type { Env } from "../env.js";

/* How long a report on a leaderboard entry is kept (release 89; plans/
   boards.md, "Release 89, reports kept and caches cleared").

   A report (lb_flags, POST /lb/report) is one of three fixed reasons,
   with who reported which entry and when, and only the owner reads it.
   It serves two things: judging whether the entry was cheated, and
   noticing the same account doing it again. So:

   - while the entry stands, a report is kept 180 days from when it was
     made (a second report by the same person on the same entry makes it
     anew). Half a year is long enough for the owner to look and for a
     pattern to show, and a report older than that says little about an
     entry that has stood unchallenged since;
   - once the entry is removed (Remove my entries), its reports are kept
     30 days more, never longer than the 180, so removing an entry the
     moment it is reported and typing it again does not wipe the report,
     and a cheat who comes back within the month is seen as the same one;
   - deleting the reported account deletes its reports at once, and
     deleting the reporter's account deletes the reports it made, since a
     report whose reporter is gone cannot be weighed (was it one of many
     from the same person?). Both are the foreign keys of migration 0007,
     which cascade.

   The hourly sweep (sweep.ts) does the deleting. Migration 0053 adds
   `entry_gone_at`; until it is applied the Worker works without it, and
   a report is then kept to its 180 days whether or not the entry is
   removed. */

export const REPORT_KEEP_DAYS = 180;
export const REPORT_AFTER_REMOVAL_DAYS = 30;

const noColumn = (e: unknown) => /no such column/i.test(String((e as Error)?.message ?? e));

/* Remove my entries: every report on one of this person's entries that
   still stands is marked as about a removed entry, now. A report already
   marked keeps its earlier time. */
export async function markReportsGone(env: Env, userId: string, at = nowIso()): Promise<void> {
  try {
    /* Only reports about board entries: Remove my entries does not take
       a race or duel run away, so its reports keep their 180 days. */
    await env.DB.prepare(`UPDATE lb_flags SET entry_gone_at = ? WHERE user_id = ? AND entry_gone_at IS NULL AND run_kind = 'board'`)
      .bind(at, userId).run();
  } catch (e) {
    if (!noColumn(e)) throw e;
    try {
      await env.DB.prepare(`UPDATE lb_flags SET entry_gone_at = ? WHERE user_id = ? AND entry_gone_at IS NULL`)
        .bind(at, userId).run();
    } catch (e2) {
      if (!noColumn(e2)) throw e2;
    }
  }
}

/* POST /lb/report for a race run or a duel run (P3; migration 0106).
   The primary key of lb_flags is (board, period, user_id, reporter_id),
   so a run off the boards puts its kind in `board` ("race" or "duel")
   and its id in `period` (the race's id, or the duel's), which keeps one
   report for each reporter and run; run_kind and run_id say the same
   plainly for the desk's queries. A public page is kind "page", and its
   id is the word again: a person has one. A second report by the same person on
   the same run makes it anew and brings back a run the owner cleared. */
export async function writeRunReport(env: Env, kind: "race" | "duel" | "open" | "page", id: string, userId: string, reporterId: string, reason: string): Promise<void> {
  await env.DB.prepare(
    `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at, run_kind, run_id) VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?1, ?2)
     ON CONFLICT (board, period, user_id, reporter_id) DO UPDATE SET reason = excluded.reason, at = excluded.at, entry_gone_at = NULL, cleared_at = NULL`,
  ).bind(kind, id, userId, reporterId, reason, nowIso()).run();
}

/* POST /lb/report: one report per reporter per entry; a second one makes
   it anew, on an entry that stands, and brings a run the owner cleared
   (migration 0106) back to the desk's list. A database without the
   newest columns falls back to the older writes. */
export async function writeReport(env: Env, board: string, period: string, userId: string, reporterId: string, reason: string): Promise<void> {
  const at = nowIso();
  try {
    await env.DB.prepare(
      `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (board, period, user_id, reporter_id) DO UPDATE SET reason = excluded.reason, at = excluded.at, entry_gone_at = NULL, cleared_at = NULL`,
    ).bind(board, period, userId, reporterId, reason, at).run();
  } catch (e) {
    if (!noColumn(e)) throw e;
    try {
      await env.DB.prepare(
        `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (board, period, user_id, reporter_id) DO UPDATE SET reason = excluded.reason, at = excluded.at, entry_gone_at = NULL`,
      ).bind(board, period, userId, reporterId, reason, at).run();
    } catch (e2) {
      if (!noColumn(e2)) throw e2;
      await env.DB.prepare(
        `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (board, period, user_id, reporter_id) DO UPDATE SET reason = excluded.reason, at = excluded.at`,
      ).bind(board, period, userId, reporterId, reason, at).run();
    }
  }
}

/* The sweep: a report 180 days after it was made, and one about a
   removed entry 30 days after the removal. One bounded batch; the
   caller repeats it while a full batch comes back. */
export async function sweepReports(env: Env, nowMs: number, limit: number): Promise<number> {
  const made = new Date(nowMs - REPORT_KEEP_DAYS * DAY_MS).toISOString();
  const gone = new Date(nowMs - REPORT_AFTER_REMOVAL_DAYS * DAY_MS).toISOString();
  const old = await env.DB.prepare(
    `DELETE FROM lb_flags WHERE rowid IN (SELECT rowid FROM lb_flags WHERE at < ? LIMIT ?)`,
  ).bind(made, limit).run();
  let removed = 0;
  try {
    removed = (await env.DB.prepare(
      `DELETE FROM lb_flags WHERE rowid IN (SELECT rowid FROM lb_flags WHERE entry_gone_at < ? LIMIT ?)`,
    ).bind(gone, limit).run()).meta.changes ?? 0;
  } catch (e) {
    if (!noColumn(e)) throw e;
  }
  return Math.max(old.meta.changes ?? 0, removed);
}
