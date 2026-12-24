/* The picture library (plans/background-pictures.md): the catalog
   scripts/fetch-pictures.mjs writes, for the templates and for
   /data/pictures.json, which the chooser reads.

   Its files live on the data host alone, so a build that names no data
   host (lib/data-origin.js) offers none of it: `on` is false, `pictures`
   is empty, and the pages say nothing of it. */
import fs from "node:fs";
import { BACKGROUNDS } from "../assets/js/engine/backgrounds.js";
import { PICTURE_KINDS, MUSEUM_KINDS } from "../assets/js/engine/picture-kinds.js";
import { dataOrigin } from "../../lib/data-origin.js";
const FILE = new URL("../data/held/pictures.json", import.meta.url);
export default () => {
  const on = dataOrigin() !== "" && fs.existsSync(FILE);
  const c = on ? JSON.parse(fs.readFileSync(FILE, "utf8")) : { cell: [240, 150], cols: 8, groups: [], holders: {}, sheets: [], pictures: [] };
  const counts = Object.fromEntries(c.groups.map((g) => [g.id, c.pictures.filter((p) => p.g === g.id).length]));
  const holders = Object.entries(c.holders).map(([id, h]) => ({ id, ...h, count: c.pictures.filter((p) => p.h === id).length }));
  /* The chooser's kinds, with the museum pictures that join each. */
  const kinds = PICTURE_KINDS.map((k) => ({ ...k, count: (counts[k.id] || 0) + BACKGROUNDS.filter((b) => MUSEUM_KINDS[b.group] === k.id).length })).filter((k) => k.count);
  return { on, file: c, count: c.pictures.length, all: c.pictures.length + BACKGROUNDS.length, kinds, holders };
};
