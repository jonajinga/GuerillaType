/* The quotes in a few files, /data/quotes/<n>.json, for the practice
   page, which types one quote and should not fetch every one to do it
   (src/quotes-shards.njk). Each file is an object of quotes by id, as
   src/data/quotes.json keeps them, a quote in file shardOf(id). The
   count and the function are engine/quotes.js's, so the page and the
   files cannot disagree. A DEFAULT EXPORT ONLY. */

import fs from "node:fs";
import path from "node:path";
import { QUOTE_SHARDS, quoteShardOf } from "../assets/js/engine/quotes.js";

function load() {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.resolve("src/data/quotes.json"), "utf8")); } catch {}
  const out = Array.from({ length: QUOTE_SHARDS }, (_, n) => ({ n, items: {} }));
  for (const q of Array.isArray(list) ? list : []) if (q && q.id && q.text) out[quoteShardOf(q.id)].items[q.id] = q;
  return out;
}

export default load();
