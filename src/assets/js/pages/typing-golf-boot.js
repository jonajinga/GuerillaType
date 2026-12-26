/* Typing Golf (/practice/typing-golf/, release 123): the game is
   games/golf.js, run by the shared game shell (games/shell.js). With
   ?match=<code> its round is one of a match (games/golf-match.js), and the
   start screen has Start alone. Accounts-on builds only. */
import { runGame } from "../games/shell.js";
import game from "../games/golf.js";
import { normalizeInvite } from "../social/invites.js";

const code = document.querySelector('meta[name="gt-api"]') ? normalizeInvite(new URLSearchParams(location.search).get("match") || "") : "";
if (code) {
  document.getElementById("gx").dataset.inMatch = "";
  game.match = (await import("../games/golf-match.js")).golfMatch(code);
}
runGame(game);
if (code) {
  /* The press was on the match's page. A phone that types with its own
     keyboard needs one here, since only a press may raise it. */
  const { siteKeyboard } = await import("../keyboards/touch-choice.js"), { getActive } = await import("../profiles.js");
  if (matchMedia("(hover: hover) and (pointer: fine)").matches || siteKeyboard("game", (getActive() || {}).preferences || {})) document.getElementById("game-start").click();
} else import("./golf-matches.js").then((m) => m.wireMatches()).catch(() => {});
