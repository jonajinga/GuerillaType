/* Endless runs (src/assets/js/sequences/sequences.js; plans/boards.md,
   "Endless runs"), for the pages: the groups and their sequences in
   order, and the counts the pages state, worked out from the data (the
   digits shipped, from src/data/digits/; the elements and countries,
   from their lists). A default export only (see src/_data/quotes.js). */
import fs from "node:fs";
import { GROUPS, SEQUENCES, SEQUENCE_IDS, createStream } from "../assets/js/sequences/sequences.js";
import { SEQ_MODES, seqAddress } from "../assets/js/sequences/seq-modes.js";

const chunk = (() => { try { return JSON.parse(fs.readFileSync("src/data/digits/pi-00.json", "utf8")); } catch { return null; } })();
const list = SEQUENCE_IDS.map((id) => SEQUENCES[id]);
const length = (id) => createStream(id).itemCount();

export default {
  groups: GROUPS.map(([id, title]) => ({ id, title, list: list.filter((s) => s.group === id).map((s) => ({ id: s.id, name: s.name, shown: s.shown, sprint: !!s.sprint })) })),
  count: list.length,
  /* The runs as modes of the typing test (release 182; sequences/
     seq-modes.js): each with its name, its group and its address on
     the practice page, and their ids joined for the first paint's
     pattern. */
  modes: SEQ_MODES.map((m) => ({ id: m.mode, name: SEQUENCES[m.seq].name, group: SEQUENCES[m.seq].group, href: `/practice/?mode=${m.mode}` })),
  modeIds: SEQ_MODES.map((m) => m.mode).join("|"),
  /* Each run's address on the practice page, for the old /endless/
     page, which forwards to it (src/endless.njk). */
  forward: Object.fromEntries(SEQUENCE_IDS.map((id) => [id, seqAddress(id)])),
  digits: chunk ? chunk.total : 0,
  elements: length("elements"),
  countries: length("countries"),
  alphabet: length("phonetic"),
  romanEnd: length("roman"),
};
