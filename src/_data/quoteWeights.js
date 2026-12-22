/* Each quote file's weight for the random pick, by length (engine/
   quotes.js, shardWeights and randomQuote): written as /data/quote-
   weights.json (src/quote-weights-data.njk) and into the head of the
   practice page (partials/practice/early-data.njk), which picks the
   file for the first quote. A DEFAULT EXPORT ONLY. */

import fs from "node:fs";
import path from "node:path";
import { shardWeights } from "../assets/js/engine/quotes.js";

function load() {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.resolve("src/data/quotes.json"), "utf8")); } catch {}
  return shardWeights((Array.isArray(list) ? list : []).filter((q) => q && q.id && q.text));
}

export default load();
