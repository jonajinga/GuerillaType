/* The rules of a shared poem's id: which file holds it, and its address
   (engine/poem-store.js says more). No imports: the browser, the build
   and the Pages function that answers /poem/ (functions/poem/) all read
   this one. */

export const isShared = (id) => String(id || "").includes("--");

/* A poem whose id has changed: the old id and the new one. An old link,
   a favorite and a best open the poem under its new name. */
export const MOVED_POEMS = { "alice-gary--november": "alice-cary--november" };
/* Poems taken off the site: scraps of plays that
   had been listed as poems. An old link opens the poet's poems, and a
   list that holds one still has its name. */
export const GONE_POEMS = {
  "ernest-dowson--the-scene": { title: "The Scene", author: "Ernest Dowson" },
  "john-milton--the-argument": { title: "The Argument", author: "John Milton" },
};
const own = (o, k) => (Object.hasOwn(o, k) ? o[k] : null);
export const poemNow = (id) => own(MOVED_POEMS, id) || id;
export const gonePoem = (id) => own(GONE_POEMS, id);
/* Where an address with no poem of its own now leads, or "". */
export function poemMovedTo(id) {
  return gonePoem(id) ? `/poetry/?by=${id.split("--")[0]}` : poemNow(id) !== id ? poemHref(poemNow(id)) : "";
}

/* Which shared file holds an id: two hexadecimal figures. */
export function shardOf(id) {
  let h = 2166136261;
  const s = String(id);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
  return ((h >>> 0) & 255).toString(16).padStart(2, "0");
}

/* The search's file for a word's first two letters; a small word is in
   too many titles to be worth one. */
export const findKey = (ab) => (parseInt(shardOf(`find ${ab}`), 16) & 63).toString(16).padStart(2, "0");
export const SMALL_WORDS = new Set("the of and to in on an at by for from with".split(" "));

/* The search by a poem's own words: the words of a text or a query, and
   the file that says which poems hold one. A list of poems is their
   places in the index, each as the step from the one before, in figures
   of base 36 with a stop between. */
export const poemWords = (folded) => [...new Set(folded.replace(/'/g, "").match(/[a-z0-9]{3,}/g) || [])];
export const wordKey = (w) => (parseInt(shardOf(`word ${w}`), 16) & 127).toString(16).padStart(2, "0");
export const packPlaces = (list) => list.map((n, i) => (i ? n - list[i - 1] : n).toString(36)).join(".");
export function placesOf(s) { let at = 0; return s ? s.split(".").map((x) => (at += parseInt(x, 36))) : []; }

export const poemHref = (id) => (isShared(id) ? `/poem/${String(id).split("--").map(encodeURIComponent).join("/")}/` : `/poetry/${encodeURIComponent(id)}/`);
/* The id an address names, or "". */
export function idFromPath(p) {
  const m = /^\/poem\/([a-z0-9-]{1,40})\/([a-z0-9-]{1,80})\/?$/.exec(String(p));
  return m && !m[1].includes("--") && !m[2].includes("--") ? `${m[1]}--${m[2]}` : "";
}

/* The years of a poem's book, as they are written: "1890", or "1827 to
   1845" for poems gathered from several. Said only where the edition
   itself says it (Standard Ebooks does, in every book's colophon);
   Project Gutenberg seldom names the printing its text was made from. A
   poem in src/data/poems-dated.json says its own. */
export const bookYears = (p) => (p.dated ? String(p.dated) : !/standardebooks/.test(p.at) ? "" : p.since ? `${p.since} to ${p.year}` : p.year ? String(p.year) : "");

/* What a share link calls one part of a long poem: <id>--p<n>. */
export const partId = (id, part) => (part > 1 ? `${id}--p${part}` : id);
export function splitPart(id) {
  const m = /^(.*--.*)--p(\d{1,2})$/.exec(String(id));
  return m ? [m[1], Number(m[2])] : [String(id), 1];
}
