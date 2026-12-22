/* The ranks (src/assets/js/engine/rank.js), for the pages that list
   them, such as the guide: each with its levels in words and the speed
   where it begins, so no page writes the list by hand. */
import { RANKS, rankFloorWpm } from "../assets/js/engine/rank.js";

const levels = (r) => (r.to === Infinity ? `${r.from} and up` : r.to === r.from + 1 ? `${r.from} and ${r.to}` : `${r.from} to ${r.to}`);

export default RANKS.map((r) => ({ n: r.n, id: r.id, name: r.name, from: r.from, levels: levels(r), fromWpm: rankFloorWpm(r) }));
