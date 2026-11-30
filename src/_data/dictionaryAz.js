/* The dictionary, A to Z (release 214, release 236; lib/dictionary-az.js):
   what the page /library/dictionary/ draws at build time. Each letter
   with its count of senses, its number of pages and its first sense's
   id, the whole, and A's first page, which the page holds in its HTML,
   each entry with its senses, numbered when there are more than one.
   The alphabetical files themselves are written by eleventy.config.js.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { dictionaryAz, PAGE_BYTES } from "../../lib/dictionary-az.js";

const d = dictionaryAz();
const firstLetter = d.letters.find((L) => L.count) || null;

export default {
  total: d.total,
  entries: d.entries,
  pageBytes: PAGE_BYTES,
  letters: d.letters.map(({ l, L, count, entries, pages, first }) => ({ l, L, count, entries, pages: pages.length, first })),
  first: firstLetter ? {
    l: firstLetter.l,
    L: firstLetter.L,
    items: firstLetter.pages[0].map((g) => ({ e: g.e, w: g.w, p: g.p, s: g.s.map((x, i) => ({ id: x.id, n: g.s.length > 1 ? i + 1 : 0, d: x.d })) })),
  } : null,
};
