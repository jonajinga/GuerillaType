/* Builds the course's Reading passages stage (release 247):
   src/_data/lesson-passages.json, lessons 541 to 596.

   Short passages, about 150 to 400 characters, from the site's own
   public-domain library: the books (src/data/books), the quotes
   (src/data/quotes.json) and the parables (src/data/parables.json).
   Each keeps the literature's own punctuation; curly quotes and dashes
   are typed with the plain key, as everywhere (engine/plain-keys.js).

   Which passages. One that reads well alone:
     - 150 to 400 characters, starting with a capital (or a quotation
       mark and a capital) and ending a sentence;
     - quotation marks that pair up, and no bracket, digit, footnote
       mark, ellipsis glyph, accented letter or other character the
       plain keys do not type;
     - not opening on a word that points back to something before it
       (He, She, It, They, This, But, And and the like);
     - no heading and no run of marks such as "--" or "...";
     - no word the word filter keeps out of the site's own lists. The
       text itself is never changed (CLAUDE.md); a passage with such a
       word is simply not chosen.
   Only text published before PD_BEFORE (the owner's decision of November 7,
   2026: a lesson types only public-domain text published before PD_BEFORE
   or a US government work; scripts/check-typed-text.mjs, section G),
   and none by an author whose texts were replaced under that rule. At
   most one passage per author, so the stage reads widely.

   The order, from plain to demanding, by a measure anyone can compute
   again: the mean word length in letters, plus the marks of punctuation
   per ten characters, plus the capitals per ten characters (score
   below). The candidates are sorted by it and N are taken at even
   steps along it, each the nearest one by an author not yet taken.

   Run: node scripts/build-lesson-passages.mjs (about a minute; it reads
   every book). The output is checked in, so the build does not run it. */
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const FIRST_ID = 541;
const N = 56;
const MIN = 150, MAX = 400;
const BEFORE = PD_BEFORE;
/* The authors whose texts were replaced under the rule above (check-typed-text, G). */
const GONE = /Sagan|Hemingway|Churchill|Mandela|Havel|Chief Seattle/;
const yearOf = (...ys) => { for (const y of ys) { const n = parseInt(String(y || ""), 10); if (Number.isFinite(n) && n > 0) return n; } return null; };
const early = (y) => y != null && y < BEFORE;

/* The characters a passage may hold: ASCII letters and the marks of
   prose, plus the curly quotes and dashes the plain keys type. */
const OK = /^[A-Za-z ,.;:!?'"()\-‘’“”–—]+$/;
const BACK = /^(?:N\.B\.)|^(?:[“"‘']\s*)?(?:He|She|It|They|This|That|These|Those|But|And|Or|So|Then|Yet|His|Her|Its|Their|There|Here|Now|Thus|Such|Again|Also|Nor|For)\b/;
const START = /^[“"‘']?[A-Z]/;
const END = /[.!?][”"’']?$/;

/* The author's name as the library gives it, without dates. */
const authorName = (name) => String(name || "").replace(/\s*\(.*?\)\s*/g, " ").trim();

function readsAlone(t) {
  if (t.length < MIN || t.length > MAX) return false;
  if (!OK.test(t) || !START.test(t) || !END.test(t) || BACK.test(t)) return false;
  const open = (t.match(/“/g) || []).length, close = (t.match(/”/g) || []).length;
  if (open !== close || ((t.match(/"/g) || []).length % 2)) return false;
  if ((t.match(/\(/g) || []).length !== (t.match(/\)/g) || []).length) return false;
  const words = t.toLowerCase().match(/[a-z]+/g) || [];
  if (words.some((w) => isBlocked(w))) return false;
  const caps = (t.match(/[A-Z]/g) || []).length;
  if (caps / t.length > 0.08) return false;
  /* A heading (CHAPTER XIV), a run of marks ("--", "...", "!!"). */
  if (/\b(?!I\b)[A-Z]{3,}\b/.test(t) || /--|\.\.|[!?]{2}/.test(t)) return false;
  return true;
}

export function score(t) {
  const words = t.match(/[A-Za-z’']+/g) || [];
  const letters = words.reduce((n, w) => n + w.replace(/[^A-Za-z]/g, "").length, 0);
  const punct = (t.match(/[,.;:!?'"()\-‘’“”–—]/g) || []).length;
  const caps = (t.match(/[A-Z]/g) || []).length;
  return letters / Math.max(1, words.length) + (10 * punct) / t.length + (10 * caps) / t.length;
}

const cands = [];
/* Quotes and parables first: they are written to stand alone. */
for (const q of JSON.parse(readFileSync(resolve(ROOT, "src/data/quotes.json"), "utf8"))) {
  if (!q.author || !q.source || GONE.test(q.author) || !early(yearOf(q.year)) || !readsAlone(q.text)) continue;
  cands.push({ text: q.text, author: q.author, work: q.source, year: yearOf(q.year), kind: "quote" });
}
for (const p of JSON.parse(readFileSync(resolve(ROOT, "src/data/parables.json"), "utf8"))) {
  if (!early(yearOf(p.year)) || !readsAlone(p.text)) continue;
  cands.push({ text: p.text, author: "Aesop", work: p.title, year: yearOf(p.year), kind: "parable" });
}
/* From each book, the first paragraph that reads alone, past its first
   chapter's opening (front matter and dedications). */
const dir = resolve(ROOT, "src/data/books");
for (const f of readdirSync(dir).filter((x) => x.endsWith(".json")).sort()) {
  let b;
  try { b = JSON.parse(readFileSync(resolve(dir, f), "utf8")); } catch { continue; }
  if (!b || !b.author || !b.title || !Array.isArray(b.chapters) || GONE.test(b.author) || !early(yearOf(b.pubYear, b.year))) continue;
  let found = null;
  for (const ch of b.chapters.slice(0, 6)) {
    for (const p of (ch.paragraphs || []).slice(1, 40)) {
      const t = String(p.text || "").trim();
      if (readsAlone(t)) { found = t; break; }
    }
    if (found) break;
  }
  if (found) cands.push({ text: found, author: b.author, work: b.title, year: yearOf(b.pubYear, b.year), kind: "book" });
}

for (const c of cands) c.score = score(c.text);
cands.sort((a, b) => a.score - b.score || (a.text < b.text ? -1 : 1));

const used = new Set();
const picks = [];
for (let i = 0; i < N; i++) {
  const at = Math.round((i * (cands.length - 1)) / (N - 1));
  let best = null;
  for (let d = 0; d < cands.length && !best; d++) {
    for (const j of [at + d, at - d]) {
      const c = cands[j];
      if (c && !used.has(c.author) && !picks.includes(c)) { best = c; break; }
    }
  }
  if (!best) break;
  used.add(best.author);
  picks.push(best);
}
picks.sort((a, b) => a.score - b.score);

const out = picks.map((c, i) => ({
  id: FIRST_ID + i,
  /* The work's name alone: the author is credited once, under the
     lesson's title, as a library text's is (pages/practice-boot.js). */
  title: c.work,
  source: "literal",
  difficulty: Math.min(5, 3 + Math.floor((3 * i) / picks.length)),
  tags: ["prose", "reading", c.kind],
  author: authorName(c.author),
  work: c.work,
  year: c.year || null,
  score: Math.round(c.score * 100) / 100,
  text: c.text,
}));
writeFileSync(resolve(ROOT, "src/_data/lesson-passages.json"), JSON.stringify(out, null, 1) + "\n");
console.log(`${cands.length} candidates, ${out.length} passages, scores ${out[0].score} to ${out[out.length - 1].score}`);
