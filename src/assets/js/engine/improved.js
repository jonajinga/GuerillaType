/* Most improved (release 54; plans/social.md, section 6, 54; plans/boards.md,
   "Release 54"): a weekly board that ranks gains over your own past
   speed, not top speed, so a beginner can win it.

   Shared, unchanged, by the account service (workers/api/src/lb/improved.ts
   works the board out with these rules), the Most improved page
   (pages/most-improved-boot.js) and the gate (scripts/check-most-improved.mjs).
   Pure: no DOM, no fetch, no Date unless passed in.

   The rules, as the tier 8 board answered them (every recommendation):
   - Only ranked runs the account service replayed and accepted count
     (POST /lb/submit), on a board of a test whose words are fresh on
     every run: timed, word, quote, punctuation and code runs. The Daily,
     the Weekly challenge, and the text of the year are left out, since
     their text is the same all day, week or year, and a quote's own
     board, since it is one quote: typing one text again and again would
     measure memory, not speed.
   - A week runs from Monday 00:00 UTC, as every board's week does.
   - Your gain is your best speed this week against the average of your
     runs in the four weeks before, on the same board (54.2 A: in
     percent, fair across speeds).
   - You need 5 runs this week and 5 in the four weeks before (54.1 A),
     so one lucky run cannot decide it.
   - The board lists the top 20 (54.5 A); a gain under 1% is no gain
     and is not listed. */

import { boardSpec, periodOf, shiftPeriod } from "./ranked.js";

/* Runs needed in each period (54.1 A). */
export const MIN_RUNS = 5;
/* The weeks before this one that the average is taken over. */
export const WEEKS_BEFORE = 4;
/* How many are listed (54.5 A). */
export const TOP = 20;

/* Does a board's run count toward Most improved? A windowed test only. */
export function isImprovedBoard(board) {
  const s = boardSpec(board);
  return !!(s && s.windowed);
}

/* The week a run started at `ms` counts in, "2026-W47". */
export const weekOf = (ms) => periodOf("week", ms);

/* The four weeks before `week`, newest first. */
export function weeksBefore(week) {
  const out = [];
  for (let n = 1; n <= WEEKS_BEFORE; n++) out.push(shiftPeriod(week, -n));
  return out.every(Boolean) ? out : [];
}

/* The gain, in percent, of a best speed over an average: 66 over 60 is
   10. null when either is missing. */
export function gainOf(best, average) {
  const b = Number(best), a = Number(average);
  if (!(b > 0) || !(a > 0)) return null;
  return (b / a - 1) * 100;
}

/* The gain as the board shows it: a whole percent. */
export const gainPercent = (gain) => (gain == null ? null : Math.round(gain));

/* Has a person enough runs in both periods? */
export const hasEnoughRuns = (runsWeek, runsBefore) =>
  Number(runsWeek) >= MIN_RUNS && Number(runsBefore) >= MIN_RUNS;

/* Is a person on the board? Enough runs, and a gain of 1% or more. */
export function isListed(row) {
  if (!row || !hasEnoughRuns(row.runsWeek, row.runsBefore)) return false;
  const g = gainPercent(gainOf(row.best, row.average));
  return g != null && g >= 1;
}

/* The board, from each person's runs this week and before:
   rows are { id, handle, runsWeek, runsBefore, best, average }. Only the
   listed are kept, largest gain first; on a tie the faster best, then
   the handle, so the order never depends on how the rows were read.
   Every row gains `gain` (exact) and `rank`. */
export function rankImproved(rows) {
  const listed = (rows || []).filter(isListed).map((r) => ({ ...r, gain: gainOf(r.best, r.average) }));
  listed.sort((a, b) => b.gain - a.gain || b.best - a.best || (a.handle < b.handle ? -1 : a.handle > b.handle ? 1 : 0));
  return listed.map((r, i) => ({ ...r, rank: i + 1 }));
}
