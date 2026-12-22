/* Handicap duels (release 58; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58"): each player is scored against
   their own average, so a beginner and an expert can duel fairly.

   A player's share is how far their duel run was above their average,
   as a percentage of it. The larger share wins; shares within
   DRAW_POINTS of each other are a draw (58.5). The averages are each
   player's last AVG_RUNS runs: the account service's replayed runs when
   it holds at least MIN_REPLAYED of them, else the browser's own figure,
   and the result says which (58.4).

   Shared, unchanged, by the account service (workers/api/src/social/
   duels.ts, which works out the shares it keeps) and the site (the
   inbox and the duel's page, which say them). Pure: no DOM. */

export const AVG_RUNS = 30;
export const MIN_REPLAYED = 5;
export const DRAW_POINTS = 0.5;

/* A share to the tenth of a point: (wpm - avg) / avg, in percent. */
export function shareOf(wpm, avg) {
  const w = Number(wpm), a = Number(avg);
  if (!Number.isFinite(w) || !Number.isFinite(a) || a <= 0) return 0;
  return Math.round(((w - a) / a) * 1000) / 10;
}

/* "mine", "theirs" or "draw". */
export function winnerOf(mine, theirs) {
  const d = Number(mine) - Number(theirs);
  if (!Number.isFinite(d) || Math.abs(d) <= DRAW_POINTS) return "draw";
  return d > 0 ? "mine" : "theirs";
}

const pct = (s) => `${Math.round(Math.abs(Number(s) || 0))}%`;
/* A name at the start of a sentence: "Your friend", or the handle as it is. */
const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/* "You beat your average by 12%, and SteadyHeron208 beat theirs by 7%."
   `other` names the other player ("your friend" when the name is not
   known). */
export function sharesLine(mine, theirs, other) {
  const me = Math.round(Number(mine) || 0) === 0 ? "You matched your average"
    : mine > 0 ? `You beat your average by ${pct(mine)}` : `You were ${pct(mine)} under your average`;
  const them = Math.round(Number(theirs) || 0) === 0 ? `${other} matched theirs`
    : theirs > 0 ? `${other} beat theirs by ${pct(theirs)}` : `${other} was ${pct(theirs)} under theirs`;
  return `${me}, and ${them}.`;
}

/* "You won.", "SteadyHeron208 won.", or the draw (58.5). */
export function verdictLine(mine, theirs, other) {
  const w = winnerOf(mine, theirs);
  if (w === "mine") return "You won.";
  if (w === "theirs") return `${cap(other)} won.`;
  return mine >= 0 && theirs >= 0 ? "Both of you beat your averages by about the same share."
    : "Both of you ended about the same share from your averages.";
}

/* The sentences 58.4 asks for: whose average is not of replayed runs. */
export function replayNote(mineReplayed, theirsReplayed, other) {
  const out = [];
  if (mineReplayed === false) out.push("Your average is from runs I could not replay.");
  if (theirsReplayed === false) out.push(`${cap(other)}'s average is from runs I could not replay.`);
  return out.join(" ");
}

export default { AVG_RUNS, MIN_REPLAYED, DRAW_POINTS, shareOf, winnerOf, sharesLine, verdictLine, replayNote };
