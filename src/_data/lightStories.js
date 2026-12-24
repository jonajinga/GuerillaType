/* The stories of Coming to Light for the guide (partials/guide/
   coming-to-light.md): each picture, whose it is, and the pages its lines were
   read in, from the game's own lines and art/coming-to-light/sources.json. */
import { readFileSync } from "node:fs";
import { STORIES } from "../assets/js/games/light-stories.js";
import { nameOf } from "../assets/js/games/light-day.js";
const read = JSON.parse(readFileSync(new URL("../../art/coming-to-light/sources.json", import.meta.url), "utf8"));
export default {
  stories: STORIES.map((s) => ({ name: nameOf(s.id), holder: s.holder, page: s.page, works: [...new Set(read.stories[s.id].lines.flatMap((l) => l.from.split(" ")))].map((k) => read.works[k]) })),
};
