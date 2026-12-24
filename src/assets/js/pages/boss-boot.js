/* Boss Battle (/practice/boss/): the game is games/boss.js, run by the shared
   game shell (games/shell.js). */
import { runGame } from "../games/shell.js";
import game from "../games/boss.js";
import { gameFolds } from "../games/folds.js";
gameFolds();
runGame(game);
