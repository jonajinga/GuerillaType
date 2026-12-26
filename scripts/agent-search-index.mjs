/* Post-build: the prebuilt index the search for agents reads
   (lib/agent-search.js; the owner, December 17, 2026: the free plan allows
   about 10 ms of CPU a request, so a query must not read or score every
   entry).

   An inverted index of the site search's two files (_site/data/
   search-pages.json and search-titles.json), in small shards by the first
   two characters of a word: _site/data/agent-search/<ab>.json holds
   { kinds, synonyms, pages, rows, t }, where pages and rows are the
   entries that hold a word starting with <ab>, in the two files' own
   shapes, and t maps each such word to the entries (by their place in
   pages, then rows) that hold it. A query reads the shard of its longest
   word and scores only the entries of the words that start with it, with
   the site search's own code. A word too common to say anything (STOP),
   a word of one character, and the numbers in a title's line (an author
   and a year) are not keys.

   check-agent-search holds the time per query; check-markdown counts the
   shards toward the site's limit on files. */

import { readFile, writeFile, mkdir, rm } from "node:fs/promises";
import { existsSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { low, titleRows } from "../src/assets/js/search-core.js";
import { shardOf, wordsOf, STOP } from "../lib/agent-search-keys.js";

const ROOT = resolve(fileURLToPath(new URL(".", import.meta.url)), "..");
const SITE = resolve(process.env.SITE || join(ROOT, "_site"));
const OUT = join(SITE, "data", "agent-search");

async function main() {
  const t0 = Date.now();
  const pagesFile = join(SITE, "data", "search-pages.json"), titlesFile = join(SITE, "data", "search-titles.json");
  if (!existsSync(pagesFile)) { console.log("agent-search-index: no search data; skipped"); return; }
  const pages = JSON.parse(await readFile(pagesFile, "utf8"));
  const titles = existsSync(titlesFile) ? JSON.parse(await readFile(titlesFile, "utf8")) : { kinds: [], rows: [] };
  const synonyms = (Array.isArray(pages.synonyms) ? pages.synonyms : []).filter((s) => Array.isArray(s) && s[0] && s[1]);

  /* Every entry once, with the words that key it. */
  const all = [];
  const keyWords = (...texts) => [...new Set(texts.flatMap((t) => wordsOf(low(t))).filter((w) => w.length > 1 && !STOP.has(w)))];
  for (const p of pages.pages || []) {
    if (p && p.title && p.url && !p.alias) all.push({ page: p, words: keyWords(p.title, p.section, p.keywords) });
  }
  for (const r of titleRows(titles)) {
    if (Array.isArray(r) && r[1] && r[3]) all.push({ row: r, words: keyWords(r[1], String(r[2] || "").replace(/\d+/g, " ")) });
  }

  const shards = new Map();
  for (let id = 0; id < all.length; id++) {
    for (const w of all[id].words) {
      const k = shardOf(w);
      let s = shards.get(k);
      if (!s) shards.set(k, s = { ids: [], at: new Map(), t: {} });
      if (!s.at.has(id)) { s.at.set(id, s.ids.length); s.ids.push(id); }
      (s.t[w] ||= []).push(s.at.get(id));
    }
  }

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });
  let bytes = 0, biggest = 0;
  for (const [k, s] of shards) {
    /* Pages first, then rows; t's numbers are places in that order. */
    const pagesHere = s.ids.filter((id) => all[id].page), rowsHere = s.ids.filter((id) => all[id].row);
    const place = new Map([...pagesHere, ...rowsHere].map((id, i) => [id, i]));
    const t = {};
    for (const [w, list] of Object.entries(s.t)) t[w] = list.map((local) => place.get(s.ids[local]));
    const json = JSON.stringify({ kinds: titles.kinds || [], synonyms, pages: pagesHere.map((id) => all[id].page), rows: rowsHere.map((id) => all[id].row), t });
    bytes += json.length;
    biggest = Math.max(biggest, json.length);
    await writeFile(join(OUT, `${k}.json`), json);
  }
  console.log(`agent-search-index: ${shards.size} shards, ${(bytes / 1024).toFixed(0)} KB (largest ${(biggest / 1024).toFixed(0)} KB), in ${Date.now() - t0} ms`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) await main();
