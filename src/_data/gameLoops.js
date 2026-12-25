/* The still and the loop of each tile on the games page, by the game's id,
   with "two" for A race of two and "together" for Play together
   (src/games.njk). The files are made by `npm run game-loops`, which writes
   their names in gameLoopFiles.json. A loop's address begins with the data
   host in the build that has one (lib/data-origin.js); a still is always
   this site's own. */
import fs from "node:fs";
import { dataHref } from "../../lib/data-origin.js";
const files = JSON.parse(fs.readFileSync(new URL("./gameLoopFiles.json", import.meta.url), "utf8"));
const DIR = "assets/img/game-loops";
export default Object.fromEntries(Object.entries(files).map(([id, f]) => [id, { still: `/${DIR}/${f.still}`, loop: dataHref(`/${DIR}/${f.loop}`) }]));
