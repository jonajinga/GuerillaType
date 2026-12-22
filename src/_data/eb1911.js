/* The 1911 encyclopedia (release 264; lib/eb1911.js, notes/eb1911.md):
   what the page /library/encyclopedia/ and the guide draw at build time.
   Every count from the files themselves: the articles, their
   characters, those not yet proofread, each letter with its count and pages, and A's first page,
   which the page holds in its HTML. The files are copied to the site as
   they are (src/data/eb1911/).

   A DEFAULT EXPORT ONLY (see quotes.js). */
import { readEb1911, LETTERS } from "../../lib/eb1911.js";
import { smallEb1911Dir } from "../../lib/small.js";

/* The small build reads its sample of the articles (lib/small.js). */
const d = readEb1911(smallEb1911Dir() || undefined);
/* A letter's page (library-encyclopedia-letter.njk) holds this many of
   its first rows in its HTML, about a screen, as the dictionary's page
   does; pages/encyclopedia-page.js draws the rest. */
const FIRST_ROWS = 60;
const letters = LETTERS.map((l) => {
  const pages = (d && d.index.l[l]) || [];
  const rows = pages.length ? d.page(l, 0).slice(0, FIRST_ROWS).map(([id, title, chars, sections, paras]) => ({ id, title, chars, sections, paras })) : [];
  return { l, L: l.toUpperCase(), count: pages.reduce((n, [, c]) => n + c, 0), pages: pages.length, first: pages.length ? pages[0][0] : "", rows };
});

export default {
  total: d ? d.index.n : 0,
  chars: d ? d.index.chars : 0,
  /* The articles whose printed pages Wikisource has not all proofread
     yet (release 274), counted by the import (index.json, u). */
  unproofread: d ? d.index.u || 0 : 0,
  letters,
  /* The pages of the encyclopedia (library-encyclopedia.njk): the one
     that opens it, with the letters and the search, and a page for each
     letter that has articles. A letter's title and description are
     computed here so that each is its own. */
  pages: [
    { url: "/library/encyclopedia/", letter: "", title: "The 1911 encyclopedia", description: "Articles of the encyclopedia of 1911, A to Z, as printed: read one, type its opening paragraph, or type the whole article a section at a time." },
    ...letters.filter((L) => L.count).map((L) => ({
      url: `/library/encyclopedia/${L.l}/`,
      letter: L.l,
      L: L.L,
      rows: L.rows,
      title: `1911 encyclopedia: ${L.L}`,
      description: `Articles of the 1911 encyclopedia beginning with ${L.L}, a public-domain reference work, to read and type.`,
    })),
  ],
};
