#!/usr/bin/env node
/* The notes on the library's authors and the books' descriptions (the
   owner's request of 22 November 2026): on a book's page an information
   button by the author's name opens a short note on the author, and one
   by the title opens the book's description from its Standard Ebooks
   edition (CC0; scripts/fetch-se-descriptions.mjs).

   The notes are one file, src/_data/authorNotes.json, keyed by the
   author as the book names them. This holds it to the owner's rules:

     A. Every author of a book in the library has a note, and every note
        is for an author of the library.
     B. Each note is two to four sentences and at most 75 words: born and
        died, nationality, what they are known for. Their books in the
        library are listed under it from the data, not in it.
     C. No em or en dash, no "&", no straight double quote (plans/copy.md).
     D. No copied phrasing: no run of eight words in a row that a
        description in src/_data/bookDescriptions.json also has (the one
        outside text about these books the build holds), and no two
        notes that share a run of twelve words.
     E. Every description is one or more paragraphs of text with no
        markup but <i>, for a book that is in the library.

   With a built site (_site), it also reads A Christmas Carol's page:
     F. The author's button and its dialog, with the note and the book
        in the library; the description's button and its dialog, with the
        credit to the edition; Continue and Read side by side.

   Run: node scripts/check-author-notes.mjs */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const ROOT = resolve(import.meta.dirname, "..");
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 300) : ""}`);
}

const notes = JSON.parse(readFileSync(resolve(ROOT, "src/_data/authorNotes.json"), "utf8"));
const descPath = resolve(ROOT, "src/_data/bookDescriptions.json");
const descs = existsSync(descPath) ? JSON.parse(readFileSync(descPath, "utf8")) : {};
const dir = resolve(ROOT, "src/data/books");
const books = readdirSync(dir).filter((f) => f.endsWith(".json")).map((f) => JSON.parse(readFileSync(resolve(dir, f), "utf8")));
const authors = new Set(books.map((b) => b.author));
const slugs = new Set(books.map((b) => b.slug));

console.log("\nA. a note for every author");
const missing = [...authors].filter((a) => !(typeof notes[a] === "string" && notes[a].trim()));
const extra = Object.keys(notes).filter((a) => !authors.has(a));
chk(missing.length === 0, `every one of the ${authors.size} authors of the library has a note`, missing.slice(0, 8).join(" | "));
chk(extra.length === 0, "and every note is for an author of the library", extra.slice(0, 8).join(" | "));

/* Sentences: a stop followed by a space and a capital, or the end, but
   not the stop of an initial ("G. K."), a title ("Dr."), "St." or "Jr.". */
function sentences(t) {
  const cut = t.replace(/\b(?:[A-Z]|Dr|Mr|Mrs|St|Jr|Sr|Ms)\.(?=\s)/g, (m) => m.replace(".", "\u0000"));
  return cut.split(/(?<=[.!?])\s+(?=[A-Z0-9])/).filter((s) => s.trim());
}
const words = (t) => t.toLowerCase().replace(/[^a-z0-9'’\s]/g, " ").split(/\s+/).filter(Boolean);

console.log("\nB. short");
const long = [], few = [], many = [];
for (const [a, t] of Object.entries(notes)) {
  const n = sentences(t).length;
  if (n < 2) few.push(a);
  if (n > 4) many.push(`${a} (${n})`);
  if (words(t).length > 75) long.push(`${a} (${words(t).length})`);
}
chk(few.length === 0, "each note is at least two sentences", few.slice(0, 8).join(" | "));
chk(many.length === 0, "and at most four", many.slice(0, 8).join(" | "));
chk(long.length === 0, "and at most 75 words", long.slice(0, 8).join(" | "));

console.log("\nC. the site's typography");
const marks = Object.entries(notes).filter(([, t]) => /[–—&"]/.test(t)).map(([a]) => a);
chk(marks.length === 0, "no em or en dash, no ampersand, no straight double quote in a note", marks.slice(0, 8).join(" | "));

console.log("\nD. written fresh");
const RUN = 8;
/* The title of a book in the library is no one's phrasing: a run of the
   note that is a title (or two titles side by side) is left out. */
const titles = [...new Set(books.map((b) => words(b.title).join(" ")))].filter((t) => t.split(" ").length >= 3).sort((a, b) => b.length - a.length);
const untitled = (t) => { let x = " " + words(t).join(" ") + " "; for (const ti of titles) x = x.split(" " + ti + " ").join(" | "); return x.trim(); };
const runs = new Map();
for (const [slug, d] of Object.entries(descs)) {
  const w = words((d.paras || []).join(" ").replace(/<[^>]+>/g, ""));
  for (let i = 0; i + RUN <= w.length; i++) runs.set(w.slice(i, i + RUN).join(" "), slug);
}
const copied = [];
for (const [a, t] of Object.entries(notes)) {
  const w = untitled(t).split(" ");
  for (let i = 0; i + RUN <= w.length; i++) {
    const k = w.slice(i, i + RUN).join(" ");
    if (runs.has(k)) { copied.push(`${a}: "${k}" (${runs.get(k)})`); break; }
  }
}
chk(copied.length === 0, `no note shares a run of ${RUN} words with a book's description (${Object.keys(descs).length} held)`, copied.slice(0, 5).join(" | "));
const SAME = 12;
const seen = new Map(), twins = [];
for (const [a, t] of Object.entries(notes)) {
  const w = words(t);
  for (let i = 0; i + SAME <= w.length; i++) {
    const k = w.slice(i, i + SAME).join(" ");
    if (seen.has(k) && seen.get(k) !== a) { twins.push(`${seen.get(k)} / ${a}`); break; }
    seen.set(k, a);
  }
}
chk(twins.length === 0, `no two notes share a run of ${SAME} words`, twins.join(" | "));

console.log("\nE. the descriptions");
const badDesc = Object.entries(descs).filter(([slug, d]) => !slugs.has(slug) || !Array.isArray(d.paras) || !d.paras.length || d.paras.some((p) => typeof p !== "string" || !p.trim() || /<(?!\/?i>)[^>]*>/.test(p))).map(([s]) => s);
chk(badDesc.length === 0, "each description is paragraphs of text with no markup but <i>, for a book in the library", badDesc.slice(0, 8).join(" | "));

const page = resolve(ROOT, "_site/library/a-christmas-carol/index.html");
if (existsSync(page)) {
  console.log("\nF. A Christmas Carol's page, as built");
  /* The built page is minified: attribute values lose their quotes. */
  const html = readFileSync(page, "utf8").replace(/="([^"<>\s]*)"/g, "=$1");
  chk(/id=author-about-open[^>]*data-opens=author-about/.test(html) && /<dialog[^>]*id=author-about/.test(html), "the author's information button and its dialog");
  const dlg = (html.match(/<dialog[^>]*id=author-about[\s\S]*?<\/dialog>/) || [""])[0];
  chk(dlg.includes(notes["Charles Dickens"].slice(0, 40)) && /In this library:[\s\S]*\/library\/a-christmas-carol\//.test(dlg), "the dialog holds the note and the author's books in the library", dlg.replace(/\s+/g, " ").slice(0, 200));
  if (descs["a-christmas-carol"]) {
    const dd = (html.match(/<dialog[^>]*id=book-about[\s\S]*?<\/dialog>/) || [""])[0];
    chk(/id=book-about-open[^>]*data-opens=book-about/.test(html) && /Ebenezer Scrooge/.test(dd) && /Standard Ebooks edition<\/a>, which its makers dedicate to the public domain/.test(dd), "the description's button and its dialog, with the credit to the edition", dd.replace(/\s+/g, " ").slice(0, 200));
  }
  const head = (html.match(/<header class=book-header>[\s\S]*?<\/header>/) || [""])[0];
  chk(/book-header__details[\s\S]*book-header__title[\s\S]*book-header__byline[\s\S]*book-header__go[\s\S]*id=book-resume[^>]*>Continue<[\s\S]*id=book-read-link[^>]*zen=1/.test(head) || /book-header__details[\s\S]*book-header__title[\s\S]*book-header__byline[\s\S]*book-header__go[\s\S]*>Continue<[\s\S]*zen=1[^>]*id=book-read-link/.test(head), "the cover, the title, the author, then Continue and Read, in that order, with Read opening Zen", head.replace(/\s+/g, " ").slice(-300));
} else console.log("\n(no _site: F skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
