/* The stories of World by World for the guide (partials/guide/world-by-world.md):
   each world, its lines, and the pages they were read in, from the game's own
   lines and art/worlds/sources.json. */
import { readFileSync } from "node:fs";
import { STORIES } from "../assets/js/games/worlds-lines.js";
import { NAMES } from "../assets/js/games/worlds-index.js";
const read = JSON.parse(readFileSync(new URL("../../art/worlds/sources.json", import.meta.url), "utf8"));
export default STORIES.map((s) => ({ name: NAMES[s.con], lines: s.lines.length, works: [...new Set(read.worlds[s.con].lines.flatMap((l) => l.from.split(" ")))].map((k) => read.works[k]) }));
