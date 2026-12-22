/* A book page on the practice page needs one chapter, not the whole
   book. The whole book is up to 3.8 MB of JSON (War and Peace), which a
   phone downloads and parses before it can draw a page of it; a
   chapter's page arrived at about five seconds (plans/app.md, section
   5, 1 November 2026). So each book is also written in two smaller
   shapes (the site no longer ships the whole file):

     /data/books/<slug>/index.json   the book's outline: slug, title,
                                     author, year, and for each chapter
                                     its title, its paragraph count (n),
                                     the part that holds its text and
                                     where its pages start (pages)
     /data/books/<slug>/<k>.json     part k: { first, chapters }, the
                                     paragraphs of chapters first,
                                     first+1, ... as plain strings

   A book whose text fits in one part of at most INLINE_BYTES (about
   three in five of the books and stories) has no 0.json: its outline
   carries that part as `text`, the same { first, chapters }. Every reader fetches the outline and then a
   part anyway, so this saves a request, and a file each under Cloudflare
   Pages' 20,000 (notes/standard-ebooks.md, "Wave 8: the file count").
   Every reader (practice-boot.js, read-boot.js, book-reader.njk, the
   practice page's early scripts, lib/og/resolve.js) takes part 0 from
   `text` when the outline has it.

   A part holds whole chapters, about PART_BYTES of text at most (one
   chapter bigger than that has a part to itself), so the first page of
   any chapter costs the outline and one part: a few kilobytes and up to
   about a megabyte. Most novels fit in one part; the longest make a few.

   Paragraph ids are left out: every chapter's are p0, p1, p2 ... in
   order (check-book-reader asserts it), so a reader rebuilds them from
   the index. A chapter whose ids do not follow that rule keeps them, as
   { id, text } objects, and the readers take either shape.

   Run from eleventy.config.js, after src/data is copied to _site/data.
   The practice page's early script (partials/practice/typing-shell.njk),
   practice-boot.js, the book page (library-detail.njk), the reader and
   the share card (lib/og/resolve.js) read these files. */
import { readingForm } from "../../src/assets/js/util/typeset.js";
import fs from "node:fs";
import path from "node:path";
import { pageStarts } from "../../src/assets/js/engine/book-structure.js";
import { titleAlone } from "../../lib/book-title.js";

/* 1 MB since release 218 (29 November 2026): the whole site came to
   about 19,150 files against Cloudflare Pages' 20,000, and the owner
   chose fewer, larger parts to free room for more texts. It was 64 KB,
   then 256 KB (notes/standard-ebooks.md, phase 2), then 384 KB when
   every cover came to the site (8 November 2026, "Every cover"). A long
   book's chapter waits on a part of about 351 KB compressed (the
   median, gzip) where it waited on 135 KB. */
export const PART_BYTES = 1024 * 1024;

/* A work in one part carries it in its outline only up to INLINE_BYTES,
   the old part size, so a book page, which fetches the outline before it
   shows, never waits on a megabyte; a work between that and PART_BYTES
   has its one part as 0.json (release 218, the coordinator's decision). */
export const INLINE_BYTES = 384 * 1024;

/* What a book page holds of the text itself (src/_data/books.js and
   src/_data/stories.js): the first chapter's opening pages, whole pages
   up to BOOK_FIRST_CHARS, the whole first chapter for most books.
   `starts` is the chapter's pageStarts. */
export const BOOK_FIRST_CHARS = 40000;
export function opening(chapter, starts) {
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

/* `skip` holds the slugs of books held back (src/_data/bookDrafts.js):
   no parts are written for them, and any an earlier build left behind
   are removed, so a draft has no files under /data/books/. `generic`,
   the titles that need their author when they stand alone
   (lib/book-title.js genericTitles), gives an outline its `alone`.
   `visit`, when given, is handed each work as it is read, so another
   pass over the text (Dialogue mode's passages, scripts/lib/dialogue.mjs)
   need not read every file again. */
export function writeBookParts(srcDir, outDir, skip = new Set(), generic = new Set(), visit = null) {
  if (!fs.existsSync(srcDir)) return { books: 0, parts: 0 };
  let books = 0, parts = 0;
  for (const f of fs.readdirSync(srcDir)) {
    if (!f.endsWith(".json")) continue;
    if (skip.has(f.replace(/\.json$/, ""))) {
      fs.rmSync(path.join(outDir, f.replace(/\.json$/, "")), { recursive: true, force: true });
      continue;
    }
    let book;
    try { book = JSON.parse(fs.readFileSync(path.join(srcDir, f), "utf8")); } catch { continue; }
    if (!book || !Array.isArray(book.chapters)) continue;
    if (visit) visit(book, f.replace(/\.json$/, ""));
    /* The address the practice page asks for is the file's name, which
       is the slug the library links with. */
    const slug = f.replace(/\.json$/, "");
    const dir = path.join(outDir, slug);
    fs.mkdirSync(dir, { recursive: true });
    const index = { slug, title: book.title || "", author: book.author || "", year: book.year || "", chapters: [] };
    /* "Poetry, by John Keats": the title where it stands alone. */
    const alone = titleAlone(index.title, index.author, generic);
    if (alone !== index.title) index.alone = alone;
    /* Where the practice page sends a reader back to: a short story's
       page is /stories/<slug>/, a speech's /speeches/<slug>/ and a
       play's /plays/<slug>/, not
       /library/<slug>/. Books carry none. */
    if (typeof book.home === "string" && book.home) index.home = book.home;
    if (book.kind === "story" || book.kind === "speech" || book.kind === "play") index.kind = book.kind;
    let cur = null, curBytes = 0, curBytesTotal = 0, k = -1;
    const written = [];
    const flush = () => {
      if (!cur) return;
      written.push({ k, part: cur });
    };
    book.chapters.forEach((c, ci) => {
      const paras = Array.isArray(c.paragraphs) ? c.paragraphs : [];
      const canonical = paras.every((p, i) => p && p.id === `p${i}`);
      const body = canonical ? paras.map((p) => String(p.text || "")) : paras.map((p) => ({ id: p.id, text: String(p.text || "") }));
      const bytes = JSON.stringify(body).length;
      if (!cur || (curBytes > 0 && curBytes + bytes > PART_BYTES)) {
        flush();
        k++;
        cur = { first: ci, chapters: [] };
        curBytes = 0;
      }
      cur.chapters.push(body);
      curBytes += bytes;
      curBytesTotal += bytes;
      /* Where each page starts (engine/book-structure.js), so a reader
         can page a chapter before its text has arrived. `display`: the
         title set for reading (real dashes, curly quotes), when that
         differs from the stored title. The stored title stays as it is:
         it is part of the book's structure fingerprint, and changing it
         would clear the marks readers have made. The practice page's
         early script draws `display`; practice-boot.js sets the same
         with readingForm. */
      const title = c.title || "";
      const display = readingForm(title);
      const entry = { title, n: paras.length, part: k, pages: pageStarts(paras.map((p) => String((p && p.text) || ""))) };
      if (display !== title) entry.display = display;
      index.chapters.push(entry);
    });
    flush();
    /* One part of at most INLINE_BYTES rides in the outline; a bigger
       one, or more than one, is each its own file. */
    const inline = written.length === 1 && curBytesTotal <= INLINE_BYTES;
    if (inline) index.text = written[0].part;
    else for (const w of written) fs.writeFileSync(path.join(dir, `${w.k}.json`), JSON.stringify(w.part));
    parts += written.length;
    /* Eleventy never deletes old output: a part an earlier build wrote
       that this one did not (a 0.json now in the outline, or a part
       past the book's end) would ship as a stray file. */
    const keep = new Set(inline ? [] : written.map((w) => `${w.k}.json`));
    for (const f of fs.readdirSync(dir)) if (/^\d+\.json$/.test(f) && !keep.has(f)) fs.rmSync(path.join(dir, f), { force: true });
    fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));
    books++;
  }
  return { books, parts };
}
