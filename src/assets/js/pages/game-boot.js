/* Catch the Word (/practice/game/): the game is games/catch.js, run by
   the shared game shell (games/shell.js). Guard was a mode of it for a day,
   so a link or a pin to that mode leads to Skyline Guard, in the form it
   named. */
import { runGame } from "../games/shell.js";
import game from "../games/catch.js";
const q = new URLSearchParams(location.search), asked = q.get("mode");
if (asked === "guard" || asked === "guard-endless") location.replace(asked === "guard" && q.get("length") === "120" ? "/practice/guard/?mode=sprint" : "/practice/guard/");
else runGame(game);
