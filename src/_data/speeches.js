/* Speeches: src/data/speeches/<slug>.json -> the paginated
   /speeches/<slug>/ pages and the list at /speeches/ (notes/speeches.md;
   the owner's decisions of 8 November 2026).

   Each speech is stored in the book format, as a short story is (one
   part, or one per 2,000 words or so of a long speech), so the book
   reader on its page and the practice page's book mode type it a page
   at a time and keep the reader's place, with no typing code of its
   own. Each file also carries who gave it, when, where and on what
   occasion, its kind, the edition it is typed from and why it may be
   published. scripts/import-speeches.mjs writes them from
   scripts/lib/speeches.json, and scripts/check-speeches.mjs holds them
   to their sources.

   A DEFAULT EXPORT ONLY (see quotes.js): a named export beside it would
   make `speeches` the module namespace and paginate over nothing. */

import fs from "node:fs";
import path from "node:path";
import { pageStarts } from "../assets/js/engine/book-structure.js";
import { opening } from "../../scripts/lib/book-parts.mjs";
/* Reading and typing times (util/time-text.js) and the similar ones on
   each page (scripts/lib/similar.mjs), as for a book (books.js). */
import { countWords } from "../assets/js/util/time-text.js";
import { pickSimilar, speechRule } from "../../scripts/lib/similar.mjs";

const DIR = path.resolve("src/data/speeches");

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter((s) => s && s.slug && Array.isArray(s.chapters))
    // Oldest first: the default order of the list.
    .sort((a, b) => (a.yearNum - b.yearNum) || String(a.dateText).localeCompare(String(b.dateText)) || a.title.localeCompare(b.title));
}

/* The book page's reader (partials/book-reader.njk) reads an outline:
   each part's paragraph count `n` and page starts `pages`, and `first`,
   the opening pages, as for a story (src/_data/stories.js). */
function withOutline(s) {
  const chapters = s.chapters.map((c) => ({ ...c, n: c.paragraphs.length, pages: pageStarts(c.paragraphs.map((p) => p.text)),
    c: c.paragraphs.reduce((m, p) => m + p.text.length, 0), w: c.paragraphs.reduce((m, p) => m + countWords(p.text), 0) }));
  return { ...s, chapters, first: opening(s.chapters[0], chapters[0] ? chapters[0].pages : [0]) };
}

const all = loadAll().map((s) => ({ ...withOutline(s), permalink: `/speeches/${s.slug}/` }));
const similar = pickSimilar(all, speechRule, { minPts: 1.5 });
export default all.map((s) => ({
  ...s,
  similar: (similar.get(s.slug) || []).map(({ b: o, why }) => ({ slug: o.slug, title: o.title, author: o.author, year: o.year, permalink: o.permalink, why })),
}));
