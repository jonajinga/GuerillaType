/* The dictionary, A to Z (release 214, plans/dictionary.md, D1).

   Dictionary mode reads its entries from DICTIONARY_SHARDS files split
   by a hash of the id (engine/dictionary.js), which suits a random test
   and not reading in order. The page /library/dictionary/ reads the same
   entries, and only those, in alphabetical files written at build time
   (eleventy.config.js) beside the hash files, which stay as they are:

     /data/dictionary/az/<letter>-<n>.json   PAGE_SIZE entries of one
                                             letter, the nth page of it,
                                             each { id, w, p, d }
     /data/dictionary/az/<letter>.json       the letter's ids in order,
                                             for search and for finding
                                             the page an id is on

   No page holds two letters, so a letter's first page is where the
   index goes. The order is by headword, then by the number an id adds
   for a second sense ("bear", "bear-2"). src/_data/dictionaryAz.js
   gives the page its letters, counts and first page; the page's script
   (pages/dictionary-page.js) holds PAGE_SIZE too. */

import fs from "node:fs";
import path from "node:path";

export const PAGE_SIZE = 50;
export const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const SRC = path.resolve("src/data/dictionary");

const senseOf = (e) => {
  const m = /-(\d+)$/.exec(e.id.slice(e.w.length));
  return m ? Number(m[1]) : 1;
};
const byWord = (a, b) => (a.w < b.w ? -1 : a.w > b.w ? 1 : senseOf(a) - senseOf(b) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));

let cached = null;
/* Every entry Dictionary mode uses, in order, split by letter. */
export function dictionaryAz() {
  if (cached) return cached;
  const all = [];
  if (fs.existsSync(SRC)) {
    for (const f of fs.readdirSync(SRC)) {
      if (!/^\d+\.json$/.test(f)) continue;
      const items = JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
      /* What the test itself would type (engine/dictionary.js,
         inDictionaryBand): a headword and a definition. */
      for (const e of Array.isArray(items) ? items : []) if (e && e.id && e.w && e.d) all.push({ id: e.id, w: e.w, p: e.p, d: e.d });
    }
  }
  all.sort(byWord);
  const letters = LETTERS.map((l) => {
    const items = all.filter((e) => e.w[0] === l);
    const pages = [];
    for (let i = 0; i < items.length; i += PAGE_SIZE) pages.push(items.slice(i, i + PAGE_SIZE));
    return { l, L: l.toUpperCase(), count: items.length, pages, first: items[0] ? items[0].id : "" };
  });
  cached = { total: all.length, letters };
  return cached;
}

/* Writes the alphabetical files under `dest` (_site/data/dictionary/az),
   removing what an earlier build left there. Returns the number of
   files written and their bytes. */
export function writeDictionaryAz(dest) {
  const { letters } = dictionaryAz();
  fs.rmSync(dest, { recursive: true, force: true });
  fs.mkdirSync(dest, { recursive: true });
  let files = 0, bytes = 0;
  const put = (name, value) => {
    const s = JSON.stringify(value);
    fs.writeFileSync(path.join(dest, name), s);
    files++;
    bytes += Buffer.byteLength(s);
  };
  for (const L of letters) {
    if (!L.count) continue;
    put(`${L.l}.json`, L.pages.flat().map((e) => e.id));
    L.pages.forEach((page, n) => put(`${L.l}-${n}.json`, page));
  }
  return { files, bytes };
}
