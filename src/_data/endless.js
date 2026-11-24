/* Endless runs (src/assets/js/sequences/sequences.js; plans/boards.md,
   "Endless runs"), for the pages: the groups and their sequences in
   order, and the counts the pages state, worked out from the data (the
   digits shipped, from src/data/digits/; the elements and countries,
   from their lists). A default export only (see src/_data/quotes.js). */
import fs from "node:fs";
import { GROUPS, SEQUENCES, SEQUENCE_IDS, createStream } from "../assets/js/sequences/sequences.js";

const chunk = (() => { try { return JSON.parse(fs.readFileSync("src/data/digits/pi-00.json", "utf8")); } catch { return null; } })();
const list = SEQUENCE_IDS.map((id) => SEQUENCES[id]);
const length = (id) => createStream(id).itemCount();

export default {
  groups: GROUPS.map(([id, title]) => ({ id, title, list: list.filter((s) => s.group === id).map((s) => ({ id: s.id, name: s.name, shown: s.shown, sprint: !!s.sprint })) })),
  count: list.length,
  digits: chunk ? chunk.total : 0,
  elements: length("elements"),
  countries: length("countries"),
  alphabet: length("phonetic"),
  romanEnd: length("roman"),
};
