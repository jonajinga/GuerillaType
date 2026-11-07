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
import bookMeta from "./bookMeta.js";
import { bookFacts } from "../../scripts/lib/book-facts.mjs";
import { pageStarts } from "../assets/js/engine/book-structure.js";

const DIR = path.resolve("src/data/books");
const BOOK_FIRST_CHARS = 40000;

/* The first chapter's opening pages, whole pages up to BOOK_FIRST_CHARS:
   the whole first chapter for most books. */
function opening(chapter, starts) {
  const paras = chapter ? chapter.paragraphs.map((p) => p.text) : [];
  const first = [];
  let chars = 0;
  for (let k = 0; k < starts.length; k++) {
    const page = paras.slice(starts[k], k + 1 < starts.length ? starts[k + 1] : paras.length);
    const size = page.reduce((n, t) => n + t.length, 0);
    if (first.length && chars + size > BOOK_FIRST_CHARS) break;
    first.push(...page);
    chars += size;
  }
  return first;
}

function outline(b) {
  const chapters = b.chapters.map((c) => ({ title: c.title || "", n: c.paragraphs.length, pages: pageStarts(c.paragraphs.map((p) => p.text)) }));
  const src = b.source || null;
  return {
    slug: b.slug,
    title: b.title,
    author: b.author,
    year: b.year,
    ...bookFacts(b, bookMeta[b.slug]),
    source: src && { name: src.name, url: src.url, title: src.title, only: src.only, translators: src.translators },
    chapterCount: b.chapters.length,
    paragraphCount: chapters.reduce((n, c) => n + c.n, 0),
    charCount: b.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0),
    chapters,
    first: opening(b.chapters[0], chapters[0] ? chapters[0].pages : [0]),
  };
}

function loadAll() {
  if (!fs.existsSync(DIR)) return [];
  const out = [];
  for (const f of fs.readdirSync(DIR)) {
    if (!f.endsWith(".json")) continue;
    let b;
    try { b = JSON.parse(fs.readFileSync(path.join(DIR, f), "utf8")); } catch { continue; }
    if (!b || Object.hasOwn(drafts, b.slug)) continue;
    out.push(outline(b));
  }
  return out.sort((a, b) => (a.author || "").localeCompare(b.author || "")
                 || (a.title  || "").localeCompare(b.title  || ""));
}

const books = loadAll();
export default books.map((b) => ({ ...b, permalink: `/library/${b.slug}/` }));
