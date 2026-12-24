/* Books data. Every src/data/books/*.json, read at build time, as what
   the pages need of it: the list (/library/) and each book's page
   (/library/{slug}/).

   Not the whole text (phase 2 of notes/standard-ebooks.md). A book page
   holds every chapter's title, paragraph count and page starts, and the
   text of the first chapter's opening pages (BOOK_FIRST_CHARS of it);
   the rest of a book is read by the browser from /data/books/, which
   scripts/lib/book-parts.mjs writes from the files themselves. Keeping
   only that much here is what lets the build hold 1,500 books: the
   whole text of them all is about a gigabyte.

   A book named in bookDrafts.js is held back: it is not here, so it has
   no page, no row on /library/ and the site map, and no part in any
   count the site shows ("{{ books.length }} books"). Its file stays. */

import fs from "node:fs";
import path from "node:path";
import drafts from "./bookDrafts.js";
import { SMALL, bookInSample } from "../../lib/small.js";
import bookMeta from "./bookMeta.js";
import { bookFacts } from "../../scripts/lib/book-facts.mjs";
import { pageStarts } from "../assets/js/engine/book-structure.js";
/* The first chapter's opening pages (scripts/lib/book-parts.mjs), shared
   with the short stories (stories.js). */
import { opening } from "../../scripts/lib/book-parts.mjs";
/* How long a book takes to read (util/time-text.js) counts its words, and
   "Similar books" on its page (scripts/lib/similar.mjs) are picked here. */
import { countWords } from "../assets/js/util/time-text.js";
import { pickSimilar, bookRule } from "../../scripts/lib/similar.mjs";
import { GENRES } from "../../scripts/lib/book-facts.mjs";
/* The book's first and last lines, for /first-lines/ and /last-lines/
   (scripts/lib/book-lines.mjs; release 27). */
import { firstLine, lastLine } from "../../scripts/lib/book-lines.mjs";

const DIR = path.resolve("src/data/books");

function outline(b) {
  /* c and w: each chapter's characters and words, for its reading and
     typing times on the book's page (partials/book-reader.njk). */
  const chapters = b.chapters.map((c) => ({ title: c.title || "", n: c.paragraphs.length, pages: pageStarts(c.paragraphs.map((p) => p.text)),
    c: c.paragraphs.reduce((m, p) => m + p.text.length, 0), w: c.paragraphs.reduce((m, p) => m + countWords(p.text), 0) }));
  const src = b.source || null;
  return {
    slug: b.slug,
    title: b.title,
    author: b.author,
    year: b.year,
    ...bookFacts(b, bookMeta[b.slug]),
    /* repository: the edition's cover is found by it (lib/covers.js repoOf). */
    source: src && { name: src.name, url: src.url, title: src.title, only: src.only, translators: src.translators, translated: src.translationYear, repository: src.repository },
    chapterCount: b.chapters.length,
    paragraphCount: chapters.reduce((n, c) => n + c.n, 0),
    charCount: chapters.reduce((n, c) => n + c.c, 0),
    wordCount: chapters.reduce((n, c) => n + c.w, 0),
    /* The edition's subject tags (Standard Ebooks' schema:genre), for
       Similar books; [] for a Project Gutenberg text. */
    tags: src && Array.isArray(src.genre) ? src.genre.map(String) : [],
    chapters,
    first: opening(b.chapters[0], chapters[0] ? chapters[0].pages : [0]),
    /* { text, ch, p, words } or null; the genre is the page's own
       (bookFacts), so a play or a book of verse has neither. */
    firstLine: firstLine({ ...b, genre: bookFacts(b, bookMeta[b.slug]).genre }),
    lastLine: lastLine({ ...b, genre: bookFacts(b, bookMeta[b.slug]).genre }),
  };
}

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  const out = [];
  for (const f of fs.readdirSync(DIR)) {
    if (!f.endsWith(".json")) continue;
    /* The small build (lib/small.js) skips the files it leaves out
       before reading them: they are most of 925 MB. */
    if (SMALL && !bookInSample(f.slice(0, -5))) continue;
    let b;
    try { b = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch { continue; }
    if (!b || Object.hasOwn(drafts, b.slug)) continue;
    out.push(outline(b));
  }
  return out.sort((a, b) => (a.author || "").localeCompare(b.author || "")
                 || (a.title  || "").localeCompare(b.title  || ""));
}

const books = loadAll();

/* Similar books, at most six for each (scripts/lib/similar.mjs), kept as
   what the page's list shows of each: its title, author, year and
   address, and the reason it was picked. */
const MANY = Object.fromEntries(GENRES.map(([id, many]) => [id, id === "children" ? "children’s books" : many]));
const similar = pickSimilar(books, bookRule((g) => MANY[g]));
export default books.map((b) => ({
  ...b,
  permalink: `/library/${b.slug}/`,
  similar: (similar.get(b.slug) || []).map(({ b: o, why }) => ({ slug: o.slug, title: o.title, author: o.author, pubYear: o.pubYear, permalink: `/library/${o.slug}/`, why,
    /* What finds its cover (lib/covers.js, repoOf). */
    source: o.source && o.source.repository ? { name: o.source.name, repository: o.source.repository } : null })),
}));
