/* The still and the loop of each tile on the games page, and the square
   pair a phone has in its two columns, by the game's id,
   with "two" for A race of two and "together" for Play together
   (src/games.njk). The files are made by `npm run game-loops`, which writes
   their names in gameLoopFiles.json. A loop's address begins with the data
   host in the build that has one (lib/data-origin.js); a still is always
   this site's own. */
import fs from "node:fs";
import { dataHref } from "../../lib/data-origin.js";
const files = JSON.parse(fs.readFileSync(new URL("./gameLoopFiles.json", import.meta.url), "utf8"));
const DIR = "assets/img/game-loops";
const at = (f) => dataHref(`/${DIR}/${f}`);
export default Object.fromEntries(Object.entries(files).map(([id, f]) => [id, { still: at(f.still), loop: at(f.loop), squareStill: at(f.squareStill), squareLoop: at(f.squareLoop) }]));
