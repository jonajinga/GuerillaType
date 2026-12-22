#!/usr/bin/env node
/* The library's mechanical cleanup (notes/books-readiness.md, 2 November
   2026): three faults a script can find and fix without judging the
   text, applied to every book that is live (not in src/_data/bookDrafts.js).
   A draft is left exactly as it is, so the progress people saved in it
   still fits it when it comes back.

     1. Stray underscores. Project Gutenberg marks italics _like this_.
        The ingest strips a pair that sits on one line; a pair that
        spanned a line break left both underscores in the text, to be
        typed. A single underscore at the edge of a word is removed; a
        run of two or more ("Mr. B____", a blank in the author's text)
        is kept. Text only: no paragraph is added or removed.

     2. Illustration tags. A paragraph that is a tag, "[Illustration]" or
        "[Illustration: caption]", is removed, and so is a tag whose
        caption runs over the next paragraphs ("[Illustration:" ...
        "[Copyright 1894 by George Allen.]]"), followed by its brackets
        to the one that closes it, four paragraphs at most. A caption is
        the illustrator's, not the author's; one that quotes the text
        quotes words the book still has where the author put them. A
        paragraph whose tag is followed by more than a caption is left
        alone and reported. So is a caption longer than 80 characters
        after a closed tag ("[Illustration] Captain Nemo's state-room"
        goes; a tag glued to the start of a real paragraph stays).

     3. Matter after the end. A modern edition's "A NOTE ON THE TEXT" and
        what follows it, or a printer's line ("PRINTED IN GREAT BRITAIN
        BY ...", "Electrotyped and Printed by ..."), in the last few
        paragraphs of the last chapter, is removed.

   Fixes 2 and 3 remove paragraphs. That changes the book's structure
   (engine/book-structure.js), so the marks saved in it are cleared the
   next time its page opens, as for any book split again.

   Paragraph ids are renumbered p0, p1, ... in each chapter, and the
   book's paragraphCount and charCount, and its row in library.json,
   are recomputed. Idempotent: a second run changes nothing.

   Run: node scripts/clean-book-markup.mjs [--dry] [slug ...] */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DIR = path.join(ROOT, "src/data/books");
const INDEX = path.join(ROOT, "src/data/library.json");
const drafts = (await import(path.join(ROOT, "src/_data/bookDrafts.js"))).default;

const args = process.argv.slice(2);
const dry = args.includes("--dry");
const only = args.filter((a) => !a.startsWith("--"));

/* 1. An underscore alone at the start of a word (after a space, a quote
   or a bracket) or at its end (before a space or punctuation). */
function dropItalicMarks(t) {
  return t
    .replace(/(^|[\s"'(\[{-])_(?!_)(?=[A-Za-z0-9"'(])/g, "$1")
    .replace(/(?<=[A-Za-z0-9.,;:!?"')\]])(?<!_)_(?!_)(?=$|[\s"'),.;:!?\]}-])/g, "");
}

const OPENS_TAG = /^\[(?:Illustration|Frontispiece|Plate)\b/i;
const depth = (t) => (t.match(/\[/g) || []).length - (t.match(/\]/g) || []).length;

/* 2. The paragraphs of a chapter that are illustration tags and their
   captions; returns the indexes to drop and the tags left in place. */
function illustrationSpans(paras) {
  const drop = new Set();
  const left = [];
  for (let i = 0; i < paras.length; i++) {
    const t = paras[i].trim();
    if (!OPENS_TAG.test(t)) {
      if (/\[(?:Illustration|Frontispiece|Plate)\b/i.test(t)) left.push(t.slice(0, 80));
      continue;
    }
    let d = depth(t), j = i;
    while (d > 0 && j + 1 < paras.length && j - i < 4) { j++; d += depth(paras[j]); }
    if (d > 0) { left.push(t.slice(0, 80)); continue; }   // never closes: leave it
    /* The tag closes; anything after the closing bracket of the last
       paragraph must be nothing but more brackets. */
    /* "[Illustration] Captain Nemo's state-room": a caption after the
       closed tag, in the same paragraph, is dropped with it when it is
       caption-short (the longest in the live books is 68 characters). */
    const tail = paras[j].slice(paras[j].lastIndexOf("]") + 1).trim();
    if (tail && (j > i || tail.length > 80)) { left.push(t.slice(0, 80)); continue; }
    for (let k = i; k <= j; k++) drop.add(k);
    i = j;
  }
  return { drop, left };
}

/* 3. Matter after the end, in the last chapter. */
const NOTE_HEAD = /^(?:A )?NOTE ON THE TEXT\.?$/i;
const PRINTER = /^(?:PRINTED (?:IN|BY)\b.*|.*\b(?:Electrotyped and )?Printed by [^.]{3,80}(?:&|and) Co\.?)$/i;
function afterTheEnd(paras) {
  const n = paras.length;
  for (let i = Math.max(0, n - 4); i < n; i++) {
    if (NOTE_HEAD.test(paras[i].trim())) return i;
  }
  if (n && PRINTER.test(paras[n - 1].trim())) return n - 1;
  return -1;
}

const index = JSON.parse(fs.readFileSync(INDEX, "utf8"));
let touched = 0;
for (const f of fs.readdirSync(DIR).filter((x) => x.endsWith(".json")).sort()) {
  const slug = f.slice(0, -5);
  if (Object.hasOwn(drafts, slug)) continue;
  if (only.length && !only.includes(slug)) continue;
  const file = path.join(DIR, f);
  const book = JSON.parse(fs.readFileSync(file, "utf8"));
  const report = { italics: 0, tags: [], end: [], left: [] };
  book.chapters.forEach((c, ci) => {
    let texts = c.paragraphs.map((p) => p.text);
    texts = texts.map((t) => { const u = dropItalicMarks(t); if (u !== t) report.italics++; return u; });
    const { drop, left } = illustrationSpans(texts);
    for (const k of drop) report.tags.push(texts[k]);
    for (const l of left) report.left.push(l);
    texts = texts.filter((_, k) => !drop.has(k));
    if (ci === book.chapters.length - 1) {
      const cut = afterTheEnd(texts);
      if (cut >= 0) { report.end.push(...texts.slice(cut)); texts = texts.slice(0, cut); }
    }
    c.paragraphs = texts.map((text, k) => ({ id: `p${k}`, text }));
  });
  const changed = report.italics || report.tags.length || report.end.length;
  if (report.left.length) console.log(`  ${slug}: left in place (not a whole tag): ${report.left.join(" | ")}`);
  if (!changed) continue;
  touched++;
  book.paragraphCount = book.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
  book.charCount = book.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0);
  console.log(`${slug}: ${report.italics} paragraph(s) lost stray underscores, ${report.tags.length} illustration paragraph(s) removed, ${report.end.length} after the end removed`);
  for (const t of report.end) console.log(`    end: ${t.slice(0, 120)}`);
  if (!dry) {
    /* In the layout the file already has: some books are written one
       line per value, some on one line, and a rewrite in the other
       layout would be a diff of the whole file. */
    const raw = fs.readFileSync(file, "utf8");
    const out = raw.startsWith("{\n") ? JSON.stringify(book, null, 2) : JSON.stringify(book);
    fs.writeFileSync(file, out + (raw.endsWith("\n") ? "\n" : ""));
    const row = index.find((r) => r.slug === slug);
    if (row) { row.paragraphCount = book.paragraphCount; row.charCount = book.charCount; }
  }
}
if (!dry) fs.writeFileSync(INDEX, JSON.stringify(index, null, 2));
console.log(`\n${touched} book(s) ${dry ? "would change" : "changed"}`);
