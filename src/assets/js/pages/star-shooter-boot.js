/* Star Shooter (/practice/star-shooter/, release 110): the game is
   games/stars.js, run by the shared game shell (games/shell.js). Its
   Survival gave way to Keep the Fire, so an old link to that mode leads
   there. */
import { runGame } from "../games/shell.js";
import game from "../games/stars.js";
if (new URLSearchParams(location.search).get("mode") === "survival") location.replace("/practice/keep-the-fire/");
else runGame(game);
