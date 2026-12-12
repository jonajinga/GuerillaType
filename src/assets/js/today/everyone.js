/* With everyone (plans/todays-picks.md, "The page"; T5): the Today
   page's last group, in the build with accounts only. Three rows:
   Today's duel with its state, the daily board with the person's place
   on it, and the hardest word today.

   The values are written by lb/compete-values.js, which already writes
   a place on a board beside a link to it, and only for a person who is
   signed in: signed out, neither the duel nor the board is asked for.
   The hardest word is everyone's (engine/missed-words.js, release 53),
   and is asked for either way, as it was before it moved here.
   The duel's state comes from a peek (GET /duels/daily?peek=1), which
   asks and chooses no opponent, so opening Today never starts a duel.

   No DOM here: the state's words are a pure function, for the gate. */

/* What Today's duel says, from the peek's answer:
     nobody to race yet         "Nobody yet"
     not typed                  "To type"
     typed                      "Won", "Lost" or "Tied"
   An account service from before this release says only whether it is
   typed, and then a typed duel reads "Typed". No answer: nothing. */
export function duelState(d) {
  if (!d || typeof d !== "object") return "";
  if (d.typed) return d.won === true ? "Won" : d.tie === true ? "Tied" : d.won === false ? "Lost" : "Typed";
  if (d.none === true) return "Nobody yet";
  return "To type";
}
