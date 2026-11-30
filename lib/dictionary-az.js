/* The dictionary, A to Z (release 214, plans/dictionary.md, D1; since
   release 236 the whole dictionary, every sense).

   Dictionary mode reads its senses from DICTIONARY_SHARDS files split
   by a hash of the id (engine/dictionary.js), which suits a random test
   and not reading in order. The page /library/dictionary/ reads the same
   senses, and only those, in alphabetical files written at build time
   (eleventy.config.js) beside the hash files, which stay as they are:

     /data/dictionary/az/<letter>-<n>.json   the nth page of one letter:
                                             entries in order, each
                                             { e (the entry's id), w, p,
                                             s: [[suffix, d], ...] }, a
                                             sense's id the entry's id
                                             and its suffix ("" or
                                             "-s3"), in the entry's order
     /data/dictionary/az/<letter>.json       the letter's pages, each
                                             [its first entry's key, its
                                             senses], for search and for
                                             finding the page an id is on

   A page holds whole entries up to PAGE_BYTES of JSON, so a phone loads
   about 30 KB at a time whatever the entries' length; no page holds two
   letters, so a letter's first page is where the index goes. The order
   is by key (keyOf: the headword in lower case, its accents dropped,
   what is not a letter or a digit a hyphen), then by the entry's number
   ("bear", "bear-2"). An id's key is its own letters before "-s3" and,
   where it ends in one, before "-2" (idKeys), so the page script finds
   an id's page from the letter's file alone. src/_data/dictionaryAz.js
   gives the page its letters, counts and first page; the page's script
   (pages/dictionary-page.js) holds keyOf and idKeys too: change them
   together. */

import fs from "node:fs";
import path from "node:path";

export const PAGE_BYTES = 32 * 1024;
export const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const SRC = path.resolve("src/data/dictionary");

export const keyOf = (w) => String(w).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase()
  .replace(/æ/g, "ae").replace(/œ/g, "oe").replace(/['’.]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
export const entryOf = (id) => String(id).replace(/-s\d+$/, "");
export const idKeys = (id) => { const e = entryOf(id); const k = e.replace(/-\d+$/, ""); return k !== e ? [k, e] : [e]; };
const numberOf = (g) => { const m = /-(\d+)$/.exec(g.e); return m && g.e.slice(0, m.index) === g.k ? Number(m[1]) : 1; };

let cached = null;
/* Every sense Dictionary mode uses, as entries in order, split by
   letter and into pages. */
export function dictionaryAz() {
  if (cached) return cached;
  const byEntry = new Map();
  let senses = 0;
  if (fs.existsSync(SRC)) {
    for (const f of fs.readdirSync(SRC)) {
      if (!/^\d+\.json$/.test(f)) continue;
      const items = JSON.parse(fs.readFileSync(path.join(SRC, f), "utf8"));
      /* What the test itself would type (engine/dictionary.js): a
         headword and a definition. */
      for (const x of Array.isArray(items) ? items : []) {
        if (!x || !x.id || !x.w || !x.d) continue;
        const e = entryOf(x.id);
        if (!byEntry.has(e)) byEntry.set(e, { e, w: x.w, p: x.p || "", k: keyOf(x.w), s: [] });
        byEntry.get(e).s.push({ id: x.id, n: x.n || 1, d: x.d });
        senses++;
      }
    }
  }
  const all = [...byEntry.values()];
  for (const g of all) { g.s.sort((a, b) => a.n - b.n); g.num = numberOf(g); }
  all.sort((a, b) => (a.k < b.k ? -1 : a.k > b.k ? 1 : a.num - b.num || (a.e < b.e ? -1 : a.e > b.e ? 1 : 0)));
  const fileOf = (g) => ({ e: g.e, w: g.w, ...(g.p ? { p: g.p } : {}), s: g.s.map((x) => [x.id.slice(g.e.length), x.d]) });
  const letters = LETTERS.map((l) => {
    const items = all.filter((g) => g.k[0] === l);
    const pages = [];
    let cur = [], bytes = 2;
    for (const g of items) {
      const b = Buffer.byteLength(JSON.stringify(fileOf(g))) + 1;
      if (cur.length && bytes + b > PAGE_BYTES) { pages.push(cur); cur = []; bytes = 2; }
      cur.push(g);
      bytes += b;
    }
    if (cur.length) pages.push(cur);
    const count = items.reduce((n, g) => n + g.s.length, 0);
    return { l, L: l.toUpperCase(), count, entries: items.length, pages, first: items[0] ? items[0].s[0].id : "" };
  });
  cached = { total: senses, entries: all.length, letters, fileOf };
  return cached;
}

/* Writes the alphabetical files under `dest` (_site/data/dictionary/az),
   removing what an earlier build left there. Returns the number of
   files written and their bytes. */
export function writeDictionaryAz(dest) {
  const { letters, fileOf } = dictionaryAz();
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
    put(`${L.l}.json`, L.pages.map((page) => [page[0].k, page.reduce((n, g) => n + g.s.length, 0)]));
    L.pages.forEach((page, n) => put(`${L.l}-${n}.json`, page.map(fileOf)));
  }
  return { files, bytes };
}
