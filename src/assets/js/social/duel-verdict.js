/* Who won a duel between two, in words, as the service judged it (RR2;
   plans/race-results.md, section 2). The service's answer carries
   `outcome`, "mine", "theirs" or "tie", from the reader's side; a duel
   judged before it was kept has none, and keeps the rule of its day: the
   faster to within half a hundredth of a wpm. */
import { speedText, speedUnit } from "../util/speed-unit.js";
import { gapTime } from "../util/exact-time.js";

/* The outcome as placeTwo reads it, yours first; null when not kept. */
export const sideOf = (outcome) => ({ mine: "a", theirs: "b", tie: "tie" }[outcome] || null);

/* "You won by 3.20 wpm.", "CedarHeron219 won by 0.003 s." (a gap too small
   to show as a speed is said as a time) or "A tie." `mine` and `theirs`
   are { wpm, ms }. */
export function duelVerdict({ mine, theirs, outcome }, them) {
  const a = Number(mine && mine.wpm) || 0, b = Number(theirs && theirs.wpm) || 0;
  const gap = Math.abs(a - b), close = gap < 0.005;
  if (outcome ? outcome === "tie" : close) return "A tie.";
  const ms = Math.abs((Number(mine && mine.ms) || 0) - (Number(theirs && theirs.ms) || 0));
  const by = close && ms > 0 ? gapTime(ms) : speedText(gap, speedUnit());
  return `${(outcome ? outcome === "mine" : a > b) ? "You" : them} won by ${by}.`;
}
