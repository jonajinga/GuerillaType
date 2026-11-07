#!/usr/bin/env node
/* Give the library's Project Gutenberg books the same em dash as the rest.

   The site's rule for typing is that an em dash is typed "--"
   (engine/import-parsers.js, and scripts/import-standard-ebooks.mjs for
   the Standard Ebooks editions). scripts/ingest-books.mjs used to make it
   "-", so in a Gutenberg book whose source has a real em dash, "of—but"
   became "of-but", which reads as a hyphenated word. Gutenberg sources
   that wrote "--" kept it. The owner asked on 7 November 2026 for the
   older books to match.

   A "-" in a book cannot be told from a hyphen by itself, so this reads
   the book's source in src/content/books/<slug>.txt: for every em dash
   there, the few characters on each side (folded the way the ingest
   folds them) find the same place in the book, and that "-" becomes
   "--". Nothing else changes, and no paragraph is added or removed, so
   the marks people have made in the book stay.

   Usage: node scripts/fix-book-dashes.mjs [slug ...]   (default: every
   book without a Standard Ebooks source block) */
import fs from "node:fs";
import path from "node:path";

const BOOKS = "src/data/books";
const SOURCES = "src/content/books";
const SIDE = 10;

/* The ingest's folds, enough to line the source up with the book. */
const fold = (s) => String(s)
  .replace(/\r\n?/g, "\n")
  .replace(/[“”]/g, "\"").replace(/[‘’]/g, "'").replace(/…/g, "...")
  .replace(/_([^_\n]+)_/g, "$1")
  .normalize("NFD").replace(/[̀-ͯ]/g, "")
  .replace(/\s+/g, " ");

export function fixDashes(book, sourceText) {
  const src = fold(sourceText.replace(/—/g, "\u0001").replace(/–/g, "-"));
  const keys = new Set();
  for (let i = src.indexOf("\u0001"); i >= 0; i = src.indexOf("\u0001", i + 1)) {
    const left = src.slice(Math.max(0, i - SIDE), i).replace(/\u0001/g, "-");
    const right = src.slice(i + 1, i + 1 + SIDE).replace(/\u0001/g, "-");
    if (left.trim() && right.trim()) keys.add(`${left}\u0001${right}`);
  }
  let changed = 0;
  for (const c of book.chapters) {
    for (const p of c.paragraphs) {
      let t = p.text;
      for (let i = t.indexOf("-"); i >= 0; i = t.indexOf("-", i + 1)) {
        if (t[i - 1] === "-" || t[i + 1] === "-") continue;
        const left = t.slice(Math.max(0, i - SIDE), i);
        const right = t.slice(i + 1, i + 1 + SIDE);
        if (keys.has(`${left}\u0001${right}`)) { t = t.slice(0, i) + "--" + t.slice(i + 1); i++; changed++; }
      }
      p.text = t;
    }
  }
  book.charCount = book.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0);
  return changed;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  let slugs = process.argv.slice(2);
  if (!slugs.length) {
    slugs = fs.readdirSync(BOOKS).filter((f) => f.endsWith(".json")).map((f) => f.slice(0, -5))
      .filter((s) => { const b = JSON.parse(fs.readFileSync(path.join(BOOKS, `${s}.json`), "utf8")); return !(b.source && b.source.name === "Standard Ebooks"); });
  }
  for (const slug of slugs) {
    const srcFile = path.join(SOURCES, `${slug}.txt`);
    if (!fs.existsSync(srcFile)) { console.log(`${slug}: no source file, left alone`); continue; }
    const file = path.join(BOOKS, `${slug}.json`);
    const raw = fs.readFileSync(file, "utf8");
    const book = JSON.parse(raw);
    const before = book.chapters.map((c) => c.paragraphs.map((p) => p.text));
    const n = fixDashes(book, fs.readFileSync(srcFile, "utf8"));
    /* Changed in place, text by text, so the file keeps the shape it was
       written in (the books' files were written by different passes, with
       different spacing), and the diff shows only the dashes. */
    let out = raw;
    let ok = true;
    book.chapters.forEach((c, ci) => c.paragraphs.forEach((p, pi) => {
      const old = before[ci][pi];
      if (old === p.text) return;
      const at = out.indexOf(JSON.stringify(old));
      if (at < 0) { ok = false; return; }
      out = out.slice(0, at) + JSON.stringify(p.text) + out.slice(at + JSON.stringify(old).length);
    }));
    out = out.replace(/("charCount":\s*)\d+/, `$1${book.charCount}`);
    if (!ok || JSON.stringify(JSON.parse(out)) !== JSON.stringify(book)) { console.log(`${slug}: could not change in place, left alone`); continue; }
    if (n) fs.writeFileSync(file, out);
    console.log(`${slug}: ${n} em dashes now typed "--"`);
  }
}
