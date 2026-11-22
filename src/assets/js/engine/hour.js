/* The weekly typing hour (release 63; plans/social.md, section 6, 63;
   plans/boards.md, "Release 63").

   Once a week everyone types the same text within one hour, and the
   results appear when the hour closes. Shared, unchanged, by the account
   service (workers/api/src/lb/hour.ts), the Weekly hour page
   (pages/weekly-hour-boot.js), the Compete row (lb/compete-values.js),
   the practice page and the gate (scripts/check-typing-hour.mjs). Pure:
   no DOM, no fetch, no Date unless passed in.

   The rules, as the tier 10 board answered them (every recommendation,
   15 November 2026):
   - 63.1 A: every Sunday from 16:00 to 17:00 UTC, shown in each
     person's own time. One time to remember.
   - 63.2 A: one counted run in the hour. The first ranked run a person
     starts in the hour is their one try, since everyone types the same
     text and a second try would be rehearsed.
   - 63.3 A: a timed 60 seconds on the hour's text, so it compares with
     the 60-second ranked run. The text is the ranked words, shuffled by
     a seed only the account service knows until the hour opens.
   - 63.4 A: the top ten and your own place. The number who typed and
     your place show at any size (the owner, 22 November 2026, ended the
     floor of 10 for counts). The list of handles still shows only at
     LIST_MIN typists or more: under it, the hours typed so far were
     typed on the promise that no handle would show, so that floor waits
     for the owner's own word (plans/boards.md, "Real counts").
   - A run counts only inside the hour: a ranked run may start until two
     minutes before the close, so a minute's run fits, and is counted only
     if it is submitted before the close. The board is published only
     after the hour has closed. */

import { periodOf, periodStart } from "./ranked.js";

/* The hour's board id. Not a test of the Ranked runs page and not on
   the leaderboards: it has a page of its own. */
export const HOUR_BOARD = "hour";
/* Sunday, the sixth day after the ISO week's Monday, at 16:00 UTC (63.1 A). */
export const HOUR_DAY_OFFSET = 6;
export const HOUR_UTC = 16;
export const HOUR_MS = 3600000;
/* The last start: two minutes before the close, so a 60-second run and
   its Submit fit inside the hour. */
export const LAST_START_MS = 2 * 60000;
/* The run (63.3 A). */
export const HOUR_SECONDS = 60;
/* What the board shows (63.4 A). */
export const TOP = 10;
export const LIST_MIN = 10;
/* How long the hour's runs are kept, in weeks after their own. */
export const KEEP_WEEKS = 4;

const DAY = 86400000;
const WEEK = 7 * DAY;

export const isHourBoard = (board) => board === HOUR_BOARD;

/* The ISO week ("2026-W47") that holds `ms`: the hour's period. */
export const hourWeek = (ms) => periodOf("week", ms);

/* When a week's hour opens and closes, in ms; null for a week that is not one. */
export function opensAt(week) {
  const start = periodStart(week);
  return start == null ? null : start + HOUR_DAY_OFFSET * DAY + HOUR_UTC * HOUR_MS;
}
export const closesAt = (week) => { const o = opensAt(week); return o == null ? null : o + HOUR_MS; };
export const lastStartAt = (week) => { const c = closesAt(week); return c == null ? null : c - LAST_START_MS; };

/* Where this week's hour stands at `ms`: "before" it opens, "open", or
   "closed" (from the close until Monday 00:00 UTC, when the next week
   begins). */
export function hourState(ms) {
  const week = hourWeek(ms);
  const o = opensAt(week), c = o + HOUR_MS;
  const state = ms < o ? "before" : ms < c ? "open" : "closed";
  return { week, state, opensAt: o, closesAt: c, lastStartAt: c - LAST_START_MS };
}

/* May a ranked run of this week's hour start at `ms`? Only inside the
   hour, and not in its last two minutes. */
export function canStart(week, ms) {
  const o = opensAt(week);
  return o != null && ms >= o && ms < o + HOUR_MS - LAST_START_MS;
}
/* Does a run of `week`'s hour submitted at `ms` count? Only before the close. */
export function counts(week, ms) {
  const o = opensAt(week);
  return o != null && ms >= o && ms < o + HOUR_MS;
}
/* Has `week`'s hour closed by `ms`, so its board may be published? */
export function isClosed(week, ms) {
  const c = closesAt(week);
  return c != null && ms >= c;
}

/* The latest hour that has closed by `ms`: this week's once it has
   closed, else last week's. */
export function lastClosedWeek(ms) {
  const now = hourState(ms);
  return now.state === "closed" ? now.week : hourWeek(ms - WEEK);
}
/* When the next hour opens: this week's, or next week's once this
   week's has opened. */
export function nextOpensAt(ms) {
  const now = hourState(ms);
  return now.state === "before" ? now.opensAt : opensAt(hourWeek(ms + WEEK));
}

/* Is the board's list of handles shown (63.4 A)? At LIST_MIN or more
   only. The count and your place always show. */
export const showsList = (n) => Number(n) >= LIST_MIN;

/* The oldest week whose runs are still kept at `ms`. */
export const oldestKeptWeek = (ms) => hourWeek(ms - KEEP_WEEKS * WEEK);

export default { HOUR_BOARD, TOP, LIST_MIN, hourState, canStart, counts, isClosed, lastClosedWeek, nextOpensAt, opensAt, closesAt };
