#!/usr/bin/env node
/* The notes on the library's authors and the books' descriptions (the
   owner's request of 22 November 2026): a short note on each author, on
   their page (/authors/?a=<slug>) or, for an author with no page, on
   their book's page; and each book's description from its Standard
   Ebooks edition (CC0; scripts/fetch-se-descriptions.mjs), as prose at
   the head of the book's page.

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

     G. The life in one line on an author's page (lib/author-lives.js,
        plans/apple-sitewide.md, phase 1): read out of the note, every
        year of it in the note.

   With a built site (_site), it also reads book pages (phase 1: shown,
   not hidden):
     F. A Christmas Carol's description as prose in the head, whole and
        credited, with no information button; then the progress line and
        Continue and Read. A long description: its first paragraph, and
        More opens the whole. An author with no page of their own: the
        note at the foot of the book's page.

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

console.log("\nG. the life in one line (lib/author-lives.js)");
/* An author's page opens with their life in one plain line, read out of
   the note, so each year in it must be in the note, and a word of where
   they were from must open the note's first sentence. */
const { lifeLine } = await import("../lib/author-lives.js");
const lines = Object.entries(notes).map(([a, t]) => [a, t, lifeLine(t)]);
const badLine = lines.filter(([, t, l]) => l && ((l.match(/\d+/g) || []).some((y) => !new RegExp(`\\b${y}\\b`).test(t)) || !/^(?:(?:About )?\d+ to \d+(?: BC)?\.)?(?: ?[A-Z][a-z]+(?: [A-Z][a-z]+)?\.)?$/.test(l))).map(([a, , l]) => `${a}: ${l}`);
chk(badLine.length === 0, "every year in a life line is in its note, and the line is dates, a nationality, or both", badLine.slice(0, 5).join(" | "));
const withLine = lines.filter(([, , l]) => l).length;
chk(withLine >= Math.floor(lines.length * 0.9), `most notes give a line (${withLine} of ${lines.length})`);
chk(lifeLine(notes["Charles Dickens"]) === "1812 to 1870. English.", "Charles Dickens: 1812 to 1870. English.", lifeLine(notes["Charles Dickens"]));

const page = resolve(ROOT, "_site/library/a-christmas-carol/index.html");
if (existsSync(page)) {
  console.log("\nF. book pages, as built (plans/apple-sitewide.md, phase 1)");
  /* The built page is minified: attribute values lose their quotes. */
  const unq = (f) => readFileSync(f, "utf8").replace(/="([^"<>\s]*)"/g, "=$1");
  const html = unq(page);
  const head = (html.match(/<header class="?[^>]*\bbook-header\b[^>]*>[\s\S]*?<\/header>/) || [""])[0];
  /* A short description is shown whole, as prose in the head, with the
     credit to the edition, and no button or dialog. */
  const about = (head.match(/<div class=book-header__about>[\s\S]*?<\/div>/) || [""])[0];
  chk(/Ebenezer Scrooge/.test(about) && (about.match(/<p>/g) || []).length === descs["a-christmas-carol"].paras.length && />Description: Standard Ebooks<\/a>/.test(about) && !/From the description/.test(about) && !/id=book-about/.test(html), "A Christmas Carol: its description as prose in the head, whole, credited, with no button or dialog", about.replace(/\s+/g, " ").slice(0, 200));
  chk(!/info-btn/.test(head) && !/id=author-about/.test(html), "no information button in the head, and no author's dialog");
  chk(/book-header__details[\s\S]*book-header__title[\s\S]*book-header__byline[\s\S]*book-header__about[\s\S]*book-header__progress[\s\S]*book-header__go[\s\S]*id=book-resume[^>]*>Type<[\s\S]*zen=1[^>]*id=book-read-link/.test(head.replace(/id=book-read-link([^>]*)href=(\S+)/, "href=$2$1id=book-read-link")), "the cover, the title, the author, the description, the progress line, then Type (Continue once begun) and Read, with Read opening Zen", head.replace(/\s+/g, " ").slice(-300));
  chk(/class=book-header__byline>[\s\S]*Charles Dickens[\s\S]*, 1843</.test(head), "the author and the year on one line", (head.match(/<p class=book-header__byline>[\s\S]*?<\/p>/) || [""])[0]);
  chk(/role=progressbar/.test(head) && /id=book-place>Not typed yet\.</.test(head), "a thin progress line, and words under it that a script fills");
  chk(!/class=book-author\b/.test(html), "Dickens has his own page, so his note is there, not here");
  /* A long description: its first paragraph, and More opens all of it. */
  const long = Object.entries(descs).find(([slug, d]) => d.paras.length > 1 && d.paras.join(" ").length > 900 && existsSync(resolve(ROOT, `_site/library/${slug}/index.html`)));
  if (long) {
    const h2 = unq(resolve(ROOT, `_site/library/${long[0]}/index.html`));
    const ab = (h2.match(/<div class=book-header__about>[\s\S]*?<\/div>/) || [""])[0];
    const dlg = (h2.match(/<dialog[^>]*id=book-about[\s\S]*?<\/dialog>/) || [""])[0];
    chk((ab.match(/<p>/g) || []).length === 1 && /id=book-about-open[^>]*data-opens=book-about[^>]*>More</.test(ab) && (dlg.match(/<p>/g) || []).length === long[1].paras.length && /which its makers dedicate to the public domain/.test(dlg), `${long[0]}: a long description shows its first paragraph, and More opens the whole in a dialog`, ab.replace(/\s+/g, " ").slice(0, 200));
  }
  /* An author with no page of their own: the note on this page, as prose. */
  const { buildAuthorIndex } = await import("../lib/authors.js");
  const X = buildAuthorIndex();
  const lone = books.find((b) => notes[b.author] && !Object.hasOwn(X.links.a, b.author) && existsSync(resolve(ROOT, `_site/library/${b.slug}/index.html`)));
  if (lone) {
    const h3 = unq(resolve(ROOT, `_site/library/${lone.slug}/index.html`));
    const sec = (h3.match(/<section[^>]*class=book-author[\s\S]*?<\/section>/) || [""])[0];
    chk(sec.includes(notes[lone.author].slice(0, 40).replace(/&/g, "&amp;").replace(/'/g, "&#39;")) || sec.includes(notes[lone.author].slice(0, 20)), `${lone.slug}: an author with no page has the note on the book's page, as prose`, sec.replace(/\s+/g, " ").slice(0, 200));
  }
} else console.log("\n(no _site: F skipped)");

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
