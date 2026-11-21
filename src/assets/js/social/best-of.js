/* Best of three between friends: the rules the account service and the
   site share (workers/api/src/social/duel-series.ts).

   A best of three is up to three duels between the same two friends,
   each on a fresh text the service picks. Each round goes to the faster
   of the two, by the speeds the service worked out by replaying each
   run; within TIE_WPM of each other it is a tie, which goes to nobody.
   The first to WIN_ROUNDS round wins takes it. After BEST_OF rounds, or
   when a round closes before both have typed it, the one with more
   round wins takes it, and with as many each it is a draw.

   No imports: the Worker reads this file too. */

export const BEST_OF = 3;
export const WIN_ROUNDS = 2;
export const TIE_WPM = 0.005;

/* One round: "a", "b", "tie", or null while either has not typed it. */
export function roundWinner(a, b) {
  if (a == null || b == null) return null;
  if (Math.abs(Number(a) - Number(b)) < TIE_WPM) return "tie";
  return Number(a) > Number(b) ? "a" : "b";
}

/* The rounds so far, in order, each { a, b, ended } (a and b the two
   speeds, null where not typed; `ended`, its time is up) ->
   { a, b, done, winner, next }: each side's round wins; whether the
   series is over; "a", "b" or "draw" once it is; and `next`, whether
   another round is due now. */
export function seriesState(rounds) {
  const list = Array.isArray(rounds) ? rounds : [];
  let a = 0, b = 0, played = 0;
  let cut = false;
  for (const r of list) {
    const w = roundWinner(r && r.a, r && r.b);
    if (w === null) { if (r && r.ended) cut = true; break; }
    played++;
    if (w === "a") a++;
    else if (w === "b") b++;
    if (a >= WIN_ROUNDS || b >= WIN_ROUNDS) break;
  }
  const done = a >= WIN_ROUNDS || b >= WIN_ROUNDS || played >= BEST_OF || cut;
  const winner = !done ? null : a > b ? "a" : b > a ? "b" : "draw";
  const next = !done && played === list.length && played < BEST_OF;
  return { a, b, done, winner, next };
}

/* The score as a reader says it: "2 to 1". */
export const scoreText = (mine, theirs) => `${Number(mine) || 0} to ${Number(theirs) || 0}`;

const cap = (s) => String(s).charAt(0).toUpperCase() + String(s).slice(1);

/* A series as one of its two reads it, from the service's view (`score`
   { mine, theirs }, `done`, `winner` "you", "them" or "draw"):
   "You won the best of three, 2 to 1.", "BrassKestrel482 won the best
   of three, 2 to 0.", "The best of three is a draw, 1 to 1." or, while
   it goes on, "Best of three: you 1, BrassKestrel482 0." */
export function seriesLine(s, them = "your friend") {
  if (!s || !s.score) return "";
  const mine = Number(s.score.mine) || 0, theirs = Number(s.score.theirs) || 0;
  if (!s.done) return `Best of three: you ${mine}, ${them} ${theirs}.`;
  if (s.winner === "you") return `You won the best of three, ${scoreText(mine, theirs)}.`;
  if (s.winner === "them") return `${cap(them)} won the best of three, ${scoreText(theirs, mine)}.`;
  return `The best of three is a draw, ${scoreText(mine, theirs)}.`;
}

/* One round's verdict: "You took it.", "BrassKestrel482 took it.",
   "A tie." or "" while it is not decided. */
export function roundLine(winner, them = "your friend") {
  if (winner === "you") return "You took it.";
  if (winner === "them") return `${cap(them)} took it.`;
  if (winner === "tie") return "A tie.";
  return "";
}
