#!/usr/bin/env node
/* Writes a reviewed batch of quotes from the library into the quotes
   (notes/quotes.md, "Exhaustive"; scripts/find-quotes.mjs proposes,
   a person reviews, notes/quotes-batch-<n>.md records the review).

   Reads scripts/lib/quotes-batch-<n>.json, { kept: [{ link, text }] },
   and for each kept line:
     - checks its words are the words of the paragraph its link names,
       in order (as scripts/check-quotes.mjs does), that it is 10 to 60
       words, typed with plain keys, and no near duplicate of a quote
       on the site or of another in the batch;
     - gives it a new id, q-<surname>-<its first words>, never one in
       use (an existing id never changes);
     - adds it to src/data/quotes.json in the list's order (by the
       author's surname) and its source to src/data/quote-sources.json:
       from "library", the place in the work, the reader link, the year
       and why it may be here, and the batch that found it.
   A line already on the site (the same words from the same place) is
   left as it is, so the script can run again.

   Usage: node scripts/add-library-quotes.mjs --batch=1 [--dry] */

import fs from "node:fs";
import path from "node:path";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { DupIndex, words, flat, isCollection, workOfChapter, MIN_WORDS, MAX_WORDS } from "./find-quotes.mjs";
import { PD_LAST_YEAR, PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const read = (f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
const n = Number(args.batch || 0);
if (!n) { console.error("Give --batch=<n>."); process.exit(2); }

const batch = read(`scripts/lib/quotes-batch-${n}.json`);
const quotes = read("src/data/quotes.json");
const sources = read("src/data/quote-sources.json");
const lib = new Map(read("src/data/library.json").map((b) => [b.slug, b]));

/* The surname as the list sorts by it (src/_data/quotes.js, surname). */
export const surname = (a) => {
  const w = String(a || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/,? (Jr\.|Sr\.|the Younger|the Elder)$/, "").trim().split(/\s+/);
  return w.length ? w[w.length - 1] : "";
};
const ascii = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
export function idFor(author, text) {
  const who = ascii(surname(author)).replace(/[^a-z]/g, "");
  const head = ascii(text).replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 40).replace(/-+$/, "");
  return `q-${who}-${head}`;
}
const sortKey = (q) => `${ascii(surname(q.author))}\u0000${ascii(q.text)}`;

const books = new Map();
function book(slug) {
  if (!books.has(slug)) books.set(slug, read(`src/data/books/${slug}.json`));
  return books.get(slug);
}

/* The quote's words, in order, in the paragraph the link names (the
   gate's own test: scripts/check-quotes.mjs). */
function inParagraph(slug, ch, p, text) {
  const c = book(slug).chapters[ch];
  if (!c || !c.paragraphs[p]) return false;
  const plain = (xs) => xs.map((x) => x.text).join(" ").replace(/\[[^\]]*\]/g, " ");
  const from = flat(plain(c.paragraphs.slice(0, p))).length;
  const to = flat(plain(c.paragraphs.slice(0, p + 1))).length;
  const cw = flat(plain(c.paragraphs));
  const qw = flat(text);
  for (let i = from; i <= Math.min(cw.length - qw.length, to); i++) {
    let k = 0;
    while (k < qw.length && cw[i + k] === qw[k]) k++;
    if (k === qw.length) return true;
  }
  return false;
}

const idx = new DupIndex();
for (const q of quotes) if (!/^p-/.test(q.id)) idx.add(q.id, q.text);
const ids = new Set(quotes.map((q) => q.id));
const here = new Set(quotes.map((q) => `${(sources[q.id] || {}).link}\u0000${flat(q.text).join(" ")}`));

const problems = [];
const added = [];
let already = 0;
for (const k of batch.kept) {
  const m = /^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)&p=(\d+)$/.exec(k.link);
  if (!m) { problems.push(`${k.link}: not a reader link`); continue; }
  const [, slug, chS, pS] = m;
  const ch = Number(chS), p = Number(pS);
  if (here.has(`${k.link}\u0000${flat(k.text).join(" ")}`)) { already++; continue; }
  const meta = lib.get(slug);
  const b = book(slug);
  if (!meta) { problems.push(`${k.link}: no such book in the library`); continue; }
  const nw = words(k.text);
  if (nw < MIN_WORDS || nw > MAX_WORDS) problems.push(`${k.link}: ${nw} words`);
  if (!typedOk(k.text)) problems.push(`${k.link}: a character no keyboard types`);
  if (!inParagraph(slug, ch, p, k.text)) problems.push(`${k.link}: the words are not that paragraph's`);
  if (!(typeof meta.pubYear === "number" && meta.pubYear <= PD_LAST_YEAR)) problems.push(`${k.link}: published ${meta.pubYear}`);
  const dup = idx.find(k.text);
  if (dup) { problems.push(`${k.link}: a near duplicate of ${dup}`); continue; }

  const author = meta.author;
  const coll = isCollection(b.title);
  const chapter = b.chapters[ch];
  const w = coll ? workOfChapter(chapter.title) : null;
  let id = idFor(author, k.text);
  for (let i = 2; ids.has(id); i++) id = `${idFor(author, k.text)}-${i}`;
  ids.add(id);
  idx.add(id, k.text);
  const q = { id, text: k.text, author, source: coll ? w.work : meta.title };
  if (coll) q.sourceKind = "part";
  else q.year = meta.pubYear;
  const s = { from: "library" };
  const where = coll ? w.where : chapter.title;
  if (where) s.where = where;
  s.link = k.link;
  s.y = meta.pubYear;
  s.pd = coll ? `Published before ${PD_BEFORE}.` : `Published in ${meta.pubYear}.`;
  /* Found by the finder, batch n (the license page counts them apart
     from the lines found with a list of an author's known lines). */
  s.batch = n;
  added.push({ q, s });
}

if (problems.length) {
  console.error(`${problems.length} problem(s); nothing written:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}

/* Each in the list's order: before the first quote that sorts after it. */
for (const { q, s } of added) {
  const key = sortKey(q);
  let at = quotes.findIndex((x) => sortKey(x) > key);
  if (at < 0) at = quotes.length;
  quotes.splice(at, 0, q);
  sources[q.id] = s;
}
const works = new Set(added.map(({ q }) => `${q.author}\u0000${q.source}`));
console.log(`batch ${n}: ${added.length} quotes added from ${works.size} works (${already} already on the site); ${quotes.length} quotes in all`);
if (args.dry) process.exit(0);

/* The files keep their own layout: one quote to a line, with a space
   after each comma and colon. */
const py = (v) => Array.isArray(v) ? `[${v.map(py).join(", ")}]`
  : v && typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(", ")}}`
  : JSON.stringify(v);
const lines = (arr) => "[\n" + arr.map(py).join(",\n") + "\n]\n";
const objLines = (o) => "{\n" + Object.entries(o).map(([k, v]) => `${JSON.stringify(k)}: ${py(v)}`).join(",\n") + "\n}\n";
const fmtQ = fs.readFileSync("src/data/quotes.json", "utf8");
const fmtS = fs.readFileSync("src/data/quote-sources.json", "utf8");
fs.writeFileSync("src/data/quotes.json", sameLayout(fmtQ, quotes, lines));
fs.writeFileSync("src/data/quote-sources.json", sameLayout(fmtS, sources, objLines));

/* Write in the layout the file already has, so a diff shows only the
   new lines. */
function sameLayout(before, value, oneToALine) {
  if (before.startsWith("[\n{") || before.startsWith("{\n\"")) return oneToALine(value);
  const indent = /^[[{]\n( +)/.exec(before);
  return JSON.stringify(value, null, indent ? indent[1].length : 0) + (before.endsWith("\n") ? "\n" : "");
}
