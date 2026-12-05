/* The quotes in a few files, /data/quotes/<n>.json, for the practice
   page, which types one quote and should not fetch every one to do it
   (src/quotes-shards.njk). Each file is an object of quotes by id, as
   src/data/quotes.json keeps them, a quote in file shardOf(id). The
   count and the function are engine/quotes.js's, so the page and the
   files cannot disagree. Each quote also carries `wn` and `wa`, the
   number of its work's quotes of its length and of any length but a
   passage, by which the random pick weighs it (engine/quotes.js,
   randomQuote: a work first, then a quote of it). A DEFAULT EXPORT
   ONLY. */

import fs from "node:fs";
import path from "node:path";
import { QUOTE_SHARDS, quoteShardOf, quoteWorkCounts } from "../assets/js/engine/quotes.js";

function load() {
  let list = [];
  try { list = JSON.parse(fs.readFileSync(path.resolve("src/data/quotes.json"), "utf8")); } catch {}
  list = (Array.isArray(list) ? list : []).filter((q) => q && q.id && q.text);
  const counts = quoteWorkCounts(list);
  const out = Array.from({ length: QUOTE_SHARDS }, (_, n) => ({ n, items: {} }));
  list.forEach((q, i) => { out[quoteShardOf(q.id)].items[q.id] = { ...q, ...counts[i] }; });
  return out;
}

export default load();
