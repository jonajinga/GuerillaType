/* What the guide says of Off the Earth's chapters (partials/guide/off-the-earth.md):
   the pages the lines were read in, and where each person is named, from
   art/off-the-earth/sources.json. */
import { readFileSync } from "node:fs";
const d = JSON.parse(readFileSync(new URL("../../art/off-the-earth/sources.json", import.meta.url), "utf8")), keys = (v) => v.from.split(" "), row = (v) => ({ ...v, work: d.works[keys(v)[0]] });
export default Object.values(d.chapters).map((c) => ({ lines: c.lines.length, works: [...new Set(c.lines.flatMap(keys))].map((k) => d.works[k]), people: c.people.map(row), remembered: c.remembered.map(row) }));
