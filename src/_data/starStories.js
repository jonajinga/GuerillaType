/* The stories of Star by Star for the guide (partials/guide/star-by-star.md):
   each constellation, its stars, and the works its lines were read in, from
   the game's own lines and art/constellations/sources.json. */
import { readFileSync } from "node:fs";
import { STORIES } from "../assets/js/games/constellations-lines.js";
import { FIGURES } from "../assets/js/games/constellation-field.js";
const read = JSON.parse(readFileSync(new URL("../../art/constellations/sources.json", import.meta.url), "utf8"));
export default {
  all: FIGURES.length,
  stories: STORIES.map((s) => {
    const f = FIGURES.find((x) => x.con === s.con), seen = read.figures[s.con], keys = [...new Set([...seen.lines, seen.after].flatMap((l) => l.from.split(" ")))];
    return { name: f.name, stars: s.lines.length, works: keys.map((k) => read.works[k]) };
  }),
};
