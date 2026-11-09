/* The authors and the sources that lead somewhere (lib/authors.js): what
   /authors/ (src/authors.njk) lists, the files its entries are read from
   (/data/authors/<n>.json, src/authors-shards.njk), the search's list of
   authors (/data/authors.json) and the names and sources the browser
   links (/data/links.json, util/work-links.js).

   A DEFAULT EXPORT ONLY (see quotes.js). */

import { buildAuthorIndex, KINDS } from "../../lib/authors.js";
import { AUTHOR_SHARDS, authorShardOf } from "../assets/js/util/author-names.js";
import { sourceHref } from "../assets/js/util/work-links.js";
import fs from "node:fs";
import path from "node:path";

function load() {
  const x = buildAuthorIndex();
  const nouns = Object.fromEntries(KINDS.map(([k, one, many]) => [k, [one, many]]));
  /* "3 books · 12 quotes", in KINDS' order. */
  const summary = (c) => KINDS.filter(([k]) => c[k]).map(([k, one, many]) => `${c[k].toLocaleString("en-US")} ${c[k] === 1 ? one : many}`).join(" · ");
  const authors = x.authors.map((a) => ({ slug: a.slug, name: a.name, names: a.names, total: a.total, counts: a.counts, summary: summary(a.counts), kinds: Object.keys(a.counts) }));
  const shards = Array.from({ length: AUTHOR_SHARDS }, (_, n) => ({ n, items: {} }));
  for (const a of x.authors) shards[authorShardOf(a.slug)].items[a.slug] = { n: a.name, c: a.counts, l: a.listed, s: a.lists };
  /* The work each quote in the list is from, for the rows the quotes
     list draws from /data/quotes-list.json (src/quotes-list-data.njk):
     each page once, [href, the work's title when the quote names a part
     of it], and each quote's index into them. */
  const quoteWorks = { works: [], at: {} };
  const seen = new Map();
  let quotes = [];
  try { quotes = JSON.parse(fs.readFileSync(path.resolve("src/data/quotes.json"), "utf8")); } catch {}
  for (const q of Array.isArray(quotes) ? quotes : []) {
    const href = q && q.source ? sourceHref(x.links, q.source, q.author, `quote:${q.id}`) : "";
    if (!href) continue;
    if (!seen.has(href)) { seen.set(href, quoteWorks.works.length); quoteWorks.works.push([href, x.links.t[href] || ""]); }
    quoteWorks.at[q.id] = seen.get(href);
  }
  return { authors, shards, quoteWorks, links: x.links, stats: x.stats, nouns, kinds: KINDS.filter(([k]) => x.authors.some((a) => a.counts[k])).map(([k, , many]) => [k, many[0].toUpperCase() + many.slice(1)]) };
}

export default load();
