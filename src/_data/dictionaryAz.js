/* The dictionary, A to Z (release 214; lib/dictionary-az.js): what the
   page /library/dictionary/ draws at build time. Each letter with its
   count, its number of pages and its first entry's id, the whole, and
   A's first page, which the page holds in its HTML. The alphabetical
   files themselves are written by eleventy.config.js.

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { dictionaryAz, PAGE_SIZE } from "../../lib/dictionary-az.js";

const d = dictionaryAz();
const firstLetter = d.letters.find((L) => L.count) || null;

export default {
  total: d.total,
  pageSize: PAGE_SIZE,
  letters: d.letters.map(({ l, L, count, pages, first }) => ({ l, L, count, pages: pages.length, first })),
  first: firstLetter ? { l: firstLetter.l, L: firstLetter.L, items: firstLetter.pages[0] } : null,
};
