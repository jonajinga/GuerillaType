/* A book page on the practice page needs one chapter, not the whole
   book. The whole book is up to 3.8 MB of JSON (War and Peace), which a
   phone downloads and parses before it can draw a page of it; a
   chapter's page arrived at about five seconds (plans/app.md, section
   5, 1 November 2026). So each book is also written in two smaller
   shapes, next to the whole file the library page and the share
   renderer still read:

     /data/books/<slug>/index.json   the book's outline: slug, title,
                                     author, year, and for each chapter
                                     its title, its paragraph count (n),
                                     the part that holds its text and
                                     where its pages start (pages)
     /data/books/<slug>/<k>.json     part k: { first, chapters }, the
                                     paragraphs of chapters first,
                                     first+1, ... as plain strings

   A part holds whole chapters, about PART_BYTES of text at most (one
   chapter bigger than that has a part to itself), so the first page of
   any chapter costs the outline and one part: a few kilobytes and a
   few tens. A book makes about ten parts.

   Paragraph ids are left out: every chapter's are p0, p1, p2 ... in
   order (check-book-reader asserts it), so a reader rebuilds them from
   the index. A chapter whose ids do not follow that rule keeps them, as
   { id, text } objects, and the readers take either shape.

   Run from eleventy.config.js, after src/data is copied to _site/data.
   The practice page's early script (partials/practice/typing-shell.njk)
   and practice-boot.js read these files. */
import fs from "node:fs";
import path from "node:path";
import { pageStarts } from "../../src/assets/js/engine/book-structure.js";

export const PART_BYTES = 64 * 1024;

/* `skip` holds the slugs of books held back (src/_data/bookDrafts.js):
   no parts are written for them, and any an earlier build left behind
   are removed, so a draft has no files under /data/books/. */
export function writeBookParts(srcDir, outDir, skip = new Set()) {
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
    /* The address the practice page asks for is the file's name, which
       is the slug the library links with. */
    const slug = f.replace(/\.json$/, "");
    const dir = path.join(outDir, slug);
    fs.mkdirSync(dir, { recursive: true });
    const index = { slug, title: book.title || "", author: book.author || "", year: book.year || "", chapters: [] };
    /* Where the practice page sends a reader back to: a short story's
       page is /stories/<slug>/, not /library/<slug>/. Books carry none. */
    if (typeof book.home === "string" && book.home) index.home = book.home;
    if (book.kind === "story") index.kind = "story";
    let cur = null, curBytes = 0, k = -1;
    const flush = () => {
      if (!cur) return;
      fs.writeFileSync(path.join(dir, `${k}.json`), JSON.stringify(cur));
      parts++;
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
      /* Where each page starts (engine/book-structure.js), so a reader
         can page a chapter before its text has arrived. */
      index.chapters.push({ title: c.title || "", n: paras.length, part: k, pages: pageStarts(paras.map((p) => String((p && p.text) || ""))) });
    });
    flush();
    fs.writeFileSync(path.join(dir, "index.json"), JSON.stringify(index));
    books++;
  }
  return { books, parts };
}
