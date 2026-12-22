/* Plays: src/data/plays/<slug>.json -> the paginated /plays/<slug>/
   pages and the list at /plays/ (notes/plays.md), the first of the
   collections (TODO.md, section 00, release 41).

   Each play is a scene of a longer play or a short play whole, stored in
   the book format, as a speech is, so the book reader on its page and
   the practice page's book mode type it a page at a time and keep the
   reader's place, with no typing code of its own. Each file also
   carries the play's name and scene, its kind, its translator, the
   Standard Ebooks edition it is typed from and the word check against
   it. scripts/import-plays.mjs writes them from scripts/lib/plays.json,
   and scripts/check-plays.mjs holds them to their sources.

   A DEFAULT EXPORT ONLY (see quotes.js): a named export beside it would
   make `plays` the module namespace and paginate over nothing. */

import fs from "node:fs";
import path from "node:path";
import { pageStarts } from "../assets/js/engine/book-structure.js";
import { opening } from "../../scripts/lib/book-parts.mjs";
import { countWords } from "../assets/js/util/time-text.js";
import drafts from "./bookDrafts.js";

const DIR = path.resolve("src/data/plays");

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  return fs.readdirSync(DIR)
    .filter((f) => f.endsWith(".json"))
    .map((f) => {
      try { return JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); }
      catch { return null; }
    })
    .filter((p) => p && p.slug && Array.isArray(p.chapters))
    // Oldest first, the default order of the list; a play's scenes in order.
    .sort((a, b) => (a.yearNum - b.yearNum) || a.play.localeCompare(b.play) || a.title.localeCompare(b.title, "en", { numeric: true }));
}

/* The book page's reader (partials/book-reader.njk) reads an outline, as
   for a story (src/_data/stories.js). */
function withOutline(p) {
  const chapters = p.chapters.map((c) => ({ ...c, n: c.paragraphs.length, pages: pageStarts(c.paragraphs.map((x) => x.text)),
    c: c.paragraphs.reduce((m, x) => m + x.text.length, 0), w: c.paragraphs.reduce((m, x) => m + countWords(x.text), 0) }));
  return { ...p, chapters, first: opening(p.chapters[0], chapters[0] ? chapters[0].pages : [0]) };
}

/* The whole play, when the library has it and it is live. */
const inLibrary = (slug) => !!slug && !drafts[slug] && fs.existsSync(path.resolve("src/data/books", `${slug}.json`));

const bookTitle = (slug) => { try { return JSON.parse(fs.readFileSync(path.resolve("src/data/books", `${slug}.json`), "utf8")).title || ""; } catch { return ""; } };

export default loadAll().map((p) => ({
  ...withOutline(p),
  library: inLibrary(p.library) ? p.library : null,
  libraryTitle: inLibrary(p.library) ? bookTitle(p.library) : null,
  permalink: `/plays/${p.slug}/`,
}));
