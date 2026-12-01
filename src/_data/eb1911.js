/* The 1911 encyclopedia (release 264; lib/eb1911.js, notes/eb1911.md):
   what the page /library/encyclopedia/ and the guide draw at build time.
   Every count from the files themselves: the articles, their
   characters, each letter with its count and pages, and A's first page,
   which the page holds in its HTML. The files are copied to the site as
   they are (src/data/eb1911/).

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { readEb1911, LETTERS } from "../../lib/eb1911.js";

const d = readEb1911();
const letters = LETTERS.map((l) => {
  const pages = (d && d.index.l[l]) || [];
  return { l, L: l.toUpperCase(), count: pages.reduce((n, [, c]) => n + c, 0), pages: pages.length, first: pages.length ? pages[0][0] : "" };
});
const firstLetter = letters.find((L) => L.count) || null;
/* A's first page is drawn about a screen at a time, as the dictionary's
   is: this many rows, as pages/encyclopedia-page.js draws the rest. */
const FIRST_ROWS = 60;

export default {
  total: d ? d.index.n : 0,
  chars: d ? d.index.chars : 0,
  letters,
  first: firstLetter ? {
    l: firstLetter.l,
    L: firstLetter.L,
    rows: d.page(firstLetter.l, 0).slice(0, FIRST_ROWS).map(([id, title, chars, sections, paras]) => ({ id, title, chars, sections, paras })),
  } : null,
};
