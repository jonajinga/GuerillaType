/* Most improved (release 54), in words: what the page says for a gain,
   for your own row, and when the board cannot be shown. Pure, so
   scripts/check-most-improved.mjs reads the same sentences in Node that
   pages/most-improved-boot.js paints. The rules are in engine/improved.js;
   every number comes from the account service. */

import { ordinal } from "./boards.js";

/* "+12%": a gain on the board, a whole percent of 1 or more. */
export const gainText = (pct) => `+${pct}%`;

/* A count of a total: drawn "3/5", spoken "3 of 5" (owner, December 9,
   2026). A row's value is a string, or this when it holds a count. */
const ofCount = (a, b) => ({ short: `${a}/${b}`, words: `${a} of ${b}` });

/* Your own row (54.4 A). `me` is the service's: { runsWeek, runsBefore,
   best, average, gain, listed, rank }; `need` the runs needed in each
   period; `speed` writes a wpm in the reader's unit. Returns the note
   above the rows (or "") and the rows, as [label, value]; a value that is a count is { short, words }. */
export function mineView(me, need, speed) {
  const n = Number(need) || 0;
  const week = Number(me && me.runsWeek) || 0;
  const before = Number(me && me.runsBefore) || 0;
  if (week < n || before < n) {
    return {
      note: `You are not on this board yet. You need ${n} ranked runs this week and ${n} in the four weeks before.`,
      rows: [
        ["Runs this week", ofCount(Math.min(week, n), n)],
        ["Runs in the four weeks before", ofCount(Math.min(before, n), n)],
      ],
    };
  }
  const listed = !!(me.listed && me.rank);
  const gain = Number(me.gain);
  return {
    note: listed ? "" : "Your best this week is not yet 1% over your average of the four weeks before.",
    rows: [
      ...(listed ? [["Place", ordinal(me.rank)]] : []),
      ["Gain", listed && gain >= 1 ? gainText(gain) : "None yet"],
      ["Best this week", speed(me.best)],
      ["Average of the four weeks before", speed(me.average)],
    ],
  };
}

/* The one line when the board cannot be shown. A service from before
   release 54 answers 404: not ready, said plainly. */
export function failText(err) {
  if (err && err.status === 404) return "Most improved is not ready yet. Try again later.";
  if (err && err.offline) return "The board could not be reached. Check the connection and try again.";
  return "The board could not be loaded. Try again later.";
}
