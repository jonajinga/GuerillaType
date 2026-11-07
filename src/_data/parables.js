/* Parables data — src/data/parables.json -> the paginated
   /parables/<id>/ pages. Default export only; see quotes.js.

   Each parable is a whole fable as its edition prints it, and carries
   `source` (the edition) and `sourceRef` (where in it to check the
   text); scripts/import-aesop-parables.mjs writes the file and
   scripts/check-parables.mjs holds every text to its edition. Every
   parable has a `moral`: its own edition's where it sets one on its own
   line, else another edition's or one written for the site, marked by
   `moralSource` (scripts/lib/aesop-editions.mjs). `moralCredit` is the
   line the page shows for a moral that is not the text's own, from the
   same helper the practice page and the reader use. */

import fs from "node:fs";
import path from "node:path";
import { moralCredit } from "../assets/js/engine/moral-credit.js";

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
  .map((it) => ({ ...it, moralCredit: moralCredit(it), permalink: `/parables/${it.id}/` }));
