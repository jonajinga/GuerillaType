#!/usr/bin/env node
/* Myths (release 262; plans/modes.md, item 6; the owner's choice of
   November 29, 2026, confirmed December 1): short tellings from Thomas
   Bulfinch's Mythology, Greek and Roman, Norse, and Arthurian, one test
   each, written to src/data/myths/.

   Source: Bulfinch's Mythology (The Age of Fable, 1855; The Age of
   Chivalry, 1858; in one volume as Bulfinch's Mythology), Project
   Gutenberg ebook 4928, read from the Project Gutenberg mirror into
   .cache/myths-src/ (created empty by this script; the cache is not
   committed, the data is). Printed before 1931, so in the public domain
   in the United States.

   What is taken, by the book's own chapters:
     Greek and Roman   The Age of Fable, chapters II to XXXIII
     Norse             The Age of Fable, chapters XXXVIII to XL
     Arthurian         The Age of Chivalry, King Arthur and His Knights,
                       chapters II to XXIII
   The chapters on the origin of mythology, the East, Egypt, the Druids,
   and the book's introductions are left out: they are about myths, not
   tellings of them.

   Each chapter is cut where Bulfinch cuts it, at his headings ("APOLLO
   AND DAPHNE"). A telling longer than MAX_WORDS is cut again at
   paragraph breaks into parts as even as they can be, each under
   MAX_WORDS ("Perseus and Medusa, part 1 of 2"); a telling shorter than
   MIN_WORDS joins the one before it in its chapter, or is left out when
   there is none. Bulfinch's words are kept as he printed them: only the
   footnotes, set inline in this text, are taken out, and the text is set
   as all literature on the site is (real dashes, curly quotes).

   The records are written as src/data/myths/<n>.json, a few files each
   an object of records by id, and src/data/myths/meta.json, every id in
   order with the source (src/assets/js/puzzles/pd-texts.js).

     node scripts/import-myths.mjs           writes src/data/myths/
     node scripts/import-myths.mjs --check   fails if the file is stale
     node scripts/import-myths.mjs --list    prints each telling's words */

import fs from "node:fs";
import { sourceText, paragraphsOf, wordCount, slugOf } from "./lib/pd-text.mjs";
import { typedOk } from "./lib/typeset.mjs";
import { writeShards, shardsCurrent } from "./lib/pd-shards.mjs";

export const OUT = "src/data/myths";
export const CACHE = ".cache/myths-src";
export const MIN_WORDS = 100;
export const MAX_WORDS = 600;
export const SOURCE = {
  title: "Bulfinch’s Mythology",
  by: "Thomas Bulfinch",
  works: "The Age of Fable (1855) and The Age of Chivalry (1858)",
  printed: "The Age of Fable, 1855; The Age of Chivalry, 1858",
  rights: "Printed before 1931, so in the public domain in the United States.",
  host: "Project Gutenberg",
  ebook: 4928,
  url: "https://www.gutenberg.org/ebooks/4928",
  fetched: "https://gutenberg.pglaf.org/cache/epub/4928/pg4928.txt",
};
export const TRADITIONS = [
  { id: "greek", name: "Greek and Roman", work: "The Age of Fable" },
  { id: "norse", name: "Norse", work: "The Age of Fable" },
  { id: "arthurian", name: "Arthurian", work: "The Age of Chivalry" },
];

/* Small words a heading keeps in lower case, and names it spells its own way. */
const SMALL = new Set(["and", "or", "of", "the", "to", "in", "on", "with", "a", "an", "at", "by", "for", "from", "as"]);
const NAMES = { "MORTE D'ARTHUR": "Morte d’Arthur", "QUEEN GUENEVER'S PERIL": "Queen Guenever’s Peril", "SIR AGRIVAIN'S TREASON": "Sir Agrivain’s Treason", "THOR'S VISIT TO JOTUNHEIM": "Thor’s Visit to Jotunheim", "SIR TRISTRAM'S BATTLE WITH SIR LAUNCELOT": "Sir Tristram’s Battle with Sir Launcelot" };
export function headingTitle(h) {
  const s = h.trim().replace(/\.$/, "");
  if (NAMES[s]) return NAMES[s];
  return s.toLowerCase().split(/(\s+|-)/).map((w, i) => {
    if (!/[a-z]/.test(w)) return w;
    if (i > 0 && SMALL.has(w)) return w;
    return w.charAt(0).toUpperCase() + w.slice(1);
  }).join("").replace(/'/g, "’");
}

/* Headings over Bulfinch's notes about myths rather than a telling of
   one: the alphabet of the runes, the poets of the North, Iceland, the
   games, Wagner's operas. */
export const NOT_TELLINGS = new Set(["Runic Letters", "The Skalds", "Iceland", "Wagner’s Nibelungen Ring", "Olympic and Other Games"]);

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
const roman = (r) => [...r].reduce((t, c, i, a) => (ROMAN[c] < (ROMAN[a[i + 1]] || 0) ? t - ROMAN[c] : t + ROMAN[c]), 0);

/* Bulfinch's subheadings: a line of capitals on its own, at the margin,
   with a blank line before it. */
const isHeading = (lines, i) => {
  const l = lines[i];
  return /^[A-Z][A-Z ,;:.'’-]{2,}[A-Z.)]$/.test(l) && !/^CHAPTER /.test(l) && !lines[i - 1].trim() && /[A-Z]{3}/.test(l);
};

export function cut(text) {
  const lines = text.split("\n");
  const arthurStart = lines.findIndex((l, i) => l === "KING ARTHUR AND HIS KNIGHTS" && i > 14000);
  const mabStart = lines.findIndex((l, i) => l === "THE MABINOGEON" && i > arthurStart && arthurStart > 0);
  if (arthurStart < 0 || mabStart < 0) throw new Error("the book's parts were not found");
  /* Every chapter: its part, its number, its first and last line. */
  const chapters = [];
  for (let i = 0; i < lines.length; i++) {
    const m = /^CHAPTER ([IVXLC]+)$/.exec(lines[i]);
    if (!m || i < 400) continue;
    if (i >= mabStart) break;
    chapters.push({ part: i > arthurStart ? "chivalry" : "fable", n: roman(m[1]), at: i });
  }
  chapters.forEach((c, k) => { c.end = k + 1 < chapters.length ? chapters[k + 1].at : mabStart; });
  const tradition = (c) => (c.part === "chivalry" ? (c.n >= 2 && c.n <= 23 ? "arthurian" : null)
    : c.n >= 2 && c.n <= 33 ? "greek" : c.n >= 38 && c.n <= 40 ? "norse" : null);

  const out = [];
  const skipped = [];
  const all = [];
  for (const c of chapters) {
    const trad = tradition(c);
    if (!trad) continue;
    /* The chapter's title, the lines after its number up to a blank. */
    let i = c.at + 1;
    while (!lines[i].trim()) i++;
    const titleLines = [];
    while (lines[i].trim()) titleLines.push(lines[i++].trim());
    const chapterTitle = titleLines.join(" ");
    const first = headingTitle(chapterTitle.split(/--|-(?=[A-Z])/)[0]);
    /* The sections: the chapter's opening under the chapter's first
       title, then each heading's. */
    const sections = [{ title: first, from: i, opening: true }];
    for (let j = i; j < c.end; j++) {
      if (!isHeading(lines, j)) continue;
      /* A heading that runs onto a second line of capitals. */
      const at = j;
      const head = [lines[j]];
      while (/^[A-Z][A-Z ,;:.'’-]*[A-Z.)]$/.test(lines[j + 1] || "")) head.push(lines[++j]);
      sections.push({ title: headingTitle(head.join(" ")), from: j + 1, line: at + 1 });
    }
    sections.forEach((s, k) => { s.to = k + 1 < sections.length ? sections[k + 1].from - 1 : c.end; });
    /* An opening whose title a heading in the chapter repeats is the
       chapter's preface, not that telling: it is left out. */
    const titles = new Set(sections.filter((s) => !s.opening).map((s) => s.title.toLowerCase()));
    const kept = [];
    for (const s of sections) {
      if (s.opening && titles.has(s.title.toLowerCase())) continue;
      if (NOT_TELLINGS.has(s.title)) continue;
      const paras = paragraphsOf(lines.slice(s.from, s.to));
      const words = wordCount(paras);
      if (!words) continue;
      if (words < MIN_WORDS) {
        const prev = kept[kept.length - 1];
        if (prev) { prev.paras.push(...paras); prev.extra = (prev.extra || 0) + 1; }
        continue;
      }
      /* A chapter Bulfinch marks "(Continued)" opens with more of the
         telling the chapter before it ended with. */
      const base = s.title.replace(/\s*\(Continued\)$/i, "");
      const last = all[all.length - 1];
      if (s.opening && base !== s.title && last && last.title === base && !kept.length) { last.paras.push(...paras); continue; }
      kept.push({ title: base, paras, line: (s.line || s.from) + 1, trad, c });
    }
    all.push(...kept);
  }
  /* The same heading twice (Bulfinch heads two episodes "Sir Galahad")
     is named by the chapter it is in the second time. */
  const seen = new Map();
  for (const s of all) {
    const k = s.title.toLowerCase();
    seen.set(k, (seen.get(k) || 0) + 1);
    if (seen.get(k) > 1) s.title = `${s.title}, again`;
  }
  for (const s of all) {
    const { trad, c } = s;
    {
      const words = wordCount(s.paras);
      const n = Math.ceil(words / MAX_WORDS);
      const parts = n <= 1 ? [s.paras] : splitEven(s.paras);
      /* A telling that no break cuts within the bounds is left out. */
      if (!parts) { skipped.push(`${s.title} (${words} words)`); continue; }
      parts.forEach((paras, k) => {
        const title = parts.length > 1 ? `${s.title}, part ${k + 1} of ${parts.length}` : s.title;
        out.push({
          id: slugOf(parts.length > 1 ? `${s.title} ${k + 1}` : s.title, 9),
          title, story: s.title, part: parts.length > 1 ? k + 1 : 0, parts: parts.length > 1 ? parts.length : 0,
          tradition: trad, chapter: `${c.part === "chivalry" ? "The Age of Chivalry, King Arthur and His Knights" : "The Age of Fable"}, chapter ${c.n}`,
          paras, words: wordCount(paras), ref: `Project Gutenberg ebook 4928, line ${s.line}`,
        });
      });
    }
  }
  return { myths: out, skipped };
}

/* Paragraphs into the fewest parts that each hold MIN_WORDS to
   MAX_WORDS, and of those cuts the most even, cut only at paragraph
   breaks; null when no cut keeps every part inside the bounds (a
   paragraph longer than MAX_WORDS). */
function splitEven(paras) {
  const sizes = paras.map((p) => wordCount([p]));
  const n = sizes.length;
  const pre = [0];
  for (const s of sizes) pre.push(pre[pre.length - 1] + s);
  /* best[i]: the cut of the first i paragraphs, [parts, sum of squares]. */
  const best = [[0, 0, -1]];
  for (let i = 1; i <= n; i++) {
    let b = null;
    for (let j = i - 1; j >= 0; j--) {
      const w = pre[i] - pre[j];
      if (w > MAX_WORDS) break;
      if (w < MIN_WORDS || !best[j]) continue;
      const c = [best[j][0] + 1, best[j][1] + w * w, j];
      if (!b || c[0] < b[0] || (c[0] === b[0] && c[1] < b[1])) b = c;
    }
    best[i] = b;
  }
  if (!best[n]) return null;
  const out = [];
  for (let i = n; i > 0; i = best[i][2]) out.unshift(paras.slice(best[i][2], i));
  return out;
}

export async function build() {
  const text = await sourceText(SOURCE.fetched, CACHE, "pg4928.txt");
  const { myths, skipped } = cut(text);
  const ids = new Set();
  for (const m of myths) {
    let id = m.id, k = 2;
    while (ids.has(id)) id = `${m.id}-${k++}`;
    m.id = id;
    ids.add(id);
  }
  const bad = myths.filter((m) => !m.paras.every(typedOk));
  return { data: { source: SOURCE, traditions: TRADITIONS, minWords: MIN_WORDS, maxWords: MAX_WORDS, myths }, bad, skipped };
}

const isMain = import.meta.url === `file://${process.argv[1]}`;
if (isMain) {
  const { data, bad, skipped } = await build();
  if (process.argv.includes("--list")) {
    for (const m of data.myths) console.log(`${m.tradition}\t${m.words}\t${m.id}\t${m.title}`);
    console.log(`${data.myths.length} tellings; left out: ${skipped.join("; ") || "none"}`);
    process.exit(0);
  }
  if (bad.length) { console.error("a character no key types in:", bad.map((m) => m.id)); process.exit(1); }
  const { myths, ...meta } = data;
  if (process.argv.includes("--check")) {
    if (!shardsCurrent("myth", OUT, meta, myths)) { console.error(`${OUT} is stale: run node scripts/import-myths.mjs`); process.exit(1); }
    console.log(`${OUT} is current (${myths.length} myths)`);
  } else {
    writeShards("myth", OUT, meta, myths);
    console.log(`${myths.length} myths written to ${OUT}/`);
  }
}
