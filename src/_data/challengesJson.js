/* /data/challenges.json (src/challenges-data.njk): every challenge, then
   each old id as { id, alias }, so a link made before the catalog opens
   the challenge it became (engine/catalog.js, CHALLENGE_ALIASES). */
import challenges from "./challenges.js";
import { CHALLENGE_ALIASES } from "../assets/js/engine/catalog.js";

export default [...challenges, ...Object.entries(CHALLENGE_ALIASES).map(([id, alias]) => ({ id, alias }))];
