/* Short stories: src/data/stories/<slug>.json -> the paginated
   /stories/<slug>/ pages and the list at /stories/ (notes/short-stories.md;
   the owner's decision of 7 November 2026).

   Each story is stored in the book format (one chapter, or one per
   numbered section, its paragraphs as its edition prints them), so the
   book reader on its page and the practice page's book mode type it a
   page at a time and keep the reader's place, with no typing code of
   its own. Each file also carries `source` and `sourceUrl` (the edition
   it is typed from), `sourceRef` (where in that edition) and
   `firstPublished`. scripts/import-short-stories.mjs
   writes them from scripts/lib/short-stories.json, and
   scripts/check-short-stories.mjs holds them to their sources.

   A DEFAULT EXPORT ONLY (see quotes.js): a named export beside it would
   make `stories` the module namespace and paginate over nothing. */

import fs from "node:fs";
import path from "node:path";
import { pageStarts } from "../assets/js/engine/book-structure.js";
import { opening } from "../../scripts/lib/book-parts.mjs";
/* Reading and typing times (util/time-text.js) and the similar ones on
   each page (scripts/lib/similar.mjs), as for a book (books.js). */
import { countWords } from "../assets/js/util/time-text.js";
import { pickSimilar, storyRule } from "../../scripts/lib/similar.mjs";

const DIR = path.resolve("src/data/stories");

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter((s) => s && s.slug && Array.isArray(s.chapters))
    .sort((a, b) => (a.title || "").replace(/^(The|A|An) /, "").localeCompare((b.title || "").replace(/^(The|A|An) /, "")));
}

/* The book page's reader (partials/book-reader.njk) reads a book's
   outline (src/_data/books.js): each chapter's paragraph count `n` and
   page starts `pages`, and `first`, the opening pages. A story gets the
   same, beside its text, which the list and its card still read. */
function withOutline(s) {
  const chapters = s.chapters.map((c) => ({ ...c, n: c.paragraphs.length, pages: pageStarts(c.paragraphs.map((p) => p.text)),
    c: c.paragraphs.reduce((m, p) => m + p.text.length, 0), w: c.paragraphs.reduce((m, p) => m + countWords(p.text), 0) }));
  return { ...s, chapters, first: opening(s.chapters[0], chapters[0] ? chapters[0].pages : [0]) };
}

const all = loadAll().map((s) => ({ ...withOutline(s), permalink: `/stories/${s.slug}/` }));
const similar = pickSimilar(all, storyRule, { minPts: 1 });
export default all.map((s) => ({
  ...s,
  similar: (similar.get(s.slug) || []).map(({ b: o, why }) => ({ slug: o.slug, title: o.title, author: o.author, year: o.year, permalink: o.permalink, why, sourceRef: o.sourceRef })),
}));
