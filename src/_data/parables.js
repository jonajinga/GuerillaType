/* Parables data — src/data/parables.json -> the paginated
   /parables/<id>/ pages. Default export only; see quotes.js.

   Each parable is a whole fable as its edition prints it, and carries
   `source` (the edition) and `sourceRef` (where in it to check the
   text); scripts/import-aesop-parables.mjs writes the file and
   scripts/check-parables.mjs holds every text to its edition. A
   `moral` is there only where the edition sets one on its own line,
   about a third of them. The template treats it as optional and the
   practice page appends it as a second paragraph only when it exists,
   so nothing here invents one. */

import fs from "node:fs";
import path from "node:path";

const FILE = path.resolve("src/data/parables.json");

function load() {
  if (!fs.existsSync(FILE)) return [];
  try {
    const items = JSON.parse(fs.readFileSync(FILE, "utf8"));
    return Array.isArray(items) ? items : [];
  } catch {
    return [];
  }
}

export default load()
  .filter((it) => it && it.id && it.text)
  .map((it) => ({ ...it, permalink: `/parables/${it.id}/` }));
