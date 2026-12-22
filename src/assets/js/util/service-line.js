/* The one line that says what a run earned in service points (release
   999; the owner, December 6, 2026: "show people their service score ...
   on results cards"). The results card, a game's end card, a race and a
   dispatcher call all say it through this file, so the words are one.
   The rules are engine/service.js's; this only puts them in a sentence.

     serviceText(b, week)  -> "+120 service points, 1,840 this week"
                              or, when the run earned none, why, in the
                              words Stats uses ("No service points:
                              accuracy 80% is under 85%.").
     weekLine(week)        -> "1,840 service points this week".

   `b` is engine/service.js's pointsOf answer for the run, `week` the
   points of this week after the run. Pure: no DOM, no storage. */

import { pointsText, breakdownText } from "../engine/service.js";

const n = (v) => Math.round(Number(v) || 0).toLocaleString("en-US");

export function serviceText(b, week) {
  if (!b) return null;
  if (b.why) return breakdownText(b);
  const wk = `${n(week)} this week`;
  if (!(b.points > 0)) return `No service points this run, ${wk}`;
  return `+${pointsText(b.points)}, ${wk}`;
}

export const weekLine = (week) => `${pointsText(week)} this week`;
/* The You page's line: "1,840 service points this week, 52,300 all time". */
export const headLine = (week, all) => `${weekLine(week)}, ${n(all)} all time`;

/* Lines run together as sentences, each ending in one period: for a
   place that has one paragraph to say them in (a game's end card, a
   dispatcher call). */
export const sentences = (...parts) => parts.filter(Boolean).map((t) => `${String(t).replace(/\.$/, "")}.`).join(" ");
