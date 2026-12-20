#!/usr/bin/env node
/* Writes the quotes found with Wikiquote's lists as a guide (release 273;
   notes/quotes.md, steps 5 and 8; notes/quotes-wikiquote.md) into the
   quotes. scripts/find-wikiquote-quotes.mjs proposes, a person reads every
   candidate, and scripts/lib/quotes-wikiquote.json keeps the lines kept:

     { link, text }    A. a line of the site's own text: the reader link
                       names its book, story or speech, chapter and
                       paragraph
     { ebook, title, text, author, work, part?, year?, died? }
                       B. a line of an author the site does not hold, in
                       the words of a Project Gutenberg transcription of
                       the author's own work: ebook is its number, title
                       its title, work the poem, essay or book the line
                       is from (part: set in quotation marks), year the
                       work's first publication where it is known, died
                       the year its author died otherwise

   For each it checks the words (A: the paragraph's own, in order, as
   scripts/check-quotes.mjs does; B: the transcription's, in order, from
   .cache/gutenberg/pg<n>.txt), the length, the plain keys and that no
   quote on the site or in the list is a near duplicate; gives it a new
   id, q-<surname>-<first words>, never one in use; and adds it to
   src/data/quotes.json in the list's order and its source to
   src/data/quote-sources.json, with found: { in: "wikiquote" }. A line
   already on the site is left as it is, so the script can run again.

   Usage: node scripts/add-wikiquote-quotes.mjs [--dry] */

import fs from "node:fs";
import path from "node:path";
import { typedOk } from "../src/assets/js/util/typeset.js";
import { DupIndex, words, flat, isCollection, workOfChapter, MIN_WORDS, MAX_WORDS } from "./find-quotes.mjs";
import { parasOfGutenberg } from "./lib/wikiquote-gutenberg.mjs";
import { PD_LAST_YEAR, PD_BEFORE } from "../src/assets/js/engine/public-domain.js";

const read = (f) => JSON.parse(fs.readFileSync(path.resolve(f), "utf8"));
const args = new Set(process.argv.slice(2));
export const LIST = "scripts/lib/quotes-wikiquote.json";

const surname = (a) => {
  const w = String(a || "").replace(/\s*\(.*?\)\s*/g, " ").replace(/,? (Jr\.|Sr\.|the Younger|the Elder)$/, "").trim().split(/\s+/);
  return w.length ? w[w.length - 1] : "";
};
const ascii = (s) => String(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
function idFor(author, text) {
  const who = ascii(surname(author)).replace(/[^a-z]/g, "");
  const head = ascii(text).replace(/[’']/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+/, "").slice(0, 40).replace(/-+$/, "");
  return `q-${who}-${head}`;
}
const sortKey = (q) => `${ascii(surname(q.author))}\u0000${ascii(q.text)}`;

/* A text of the site: a book, a story or a speech, by its slug. */
const texts = new Map();
function textOf(slug) {
  if (!texts.has(slug)) {
    let t = null;
    for (const [dir, kind] of [["books", "book"], ["stories", "story"], ["speeches", "speech"]]) {
      const f = `src/data/${dir}/${slug}.json`;
      if (fs.existsSync(f)) { t = { kind, data: read(f) }; break; }
    }
    texts.set(slug, t);
  }
  return texts.get(slug);
}
function inParagraph(data, ch, p, text) {
  const c = data.chapters[ch];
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
/* The words of a transcription, in order (B). */
const books = new Map();
function inEbook(n, text) {
  if (!books.has(n)) {
    const f = `.cache/gutenberg/pg${n}.txt`;
    /* The paragraphs as the finder read them (line numbers, footnote
       marks and italics marks taken out), each on its own. */
    books.set(n, fs.existsSync(f) ? parasOfGutenberg(fs.readFileSync(f, "utf8")).map((t) => ` ${flat(t).join(" ")} `) : null);
  }
  const all = books.get(n);
  if (all == null) return null;
  const want = ` ${flat(text).join(" ")} `;
  return all.some((p) => p.includes(want));
}

/* The year each translation on the site was published, as the quotes'
   own records give it. */
const transOf = new Map();
for (const v of Object.values(read("src/data/quote-sources.json"))) {
  const b = /book=([a-z0-9-]+)/.exec(v.link || "");
  const t = /this translation, by (.+?),? (?:was published )?in (\d{4})/i.exec(v.pd || "");
  if (b && t && !transOf.has(b[1])) transOf.set(b[1], { translator: t[1], year: Number(t[2]) });
}

const list = read(LIST);
const quotes = read("src/data/quotes.json");
const sources = read("src/data/quote-sources.json");
const lib = new Map(read("src/data/library.json").map((b) => [b.slug, b]));

const idx = new DupIndex();
for (const q of quotes) if (!/^p-/.test(q.id)) idx.add(q.id, q.text);
const ids = new Set(quotes.map((q) => q.id));
const here = new Set(quotes.map((q) => `${(sources[q.id] || {}).link || ((sources[q.id] || {}).print || {}).url}\u0000${flat(q.text).join(" ")}`));

const problems = [];
const added = [];
let already = 0;
for (const k of list.kept) {
  const nw = words(k.text);
  const at = k.link || `ebook ${k.ebook}`;
  if (nw < MIN_WORDS || nw > MAX_WORDS) problems.push(`${at}: ${nw} words`);
  if (!typedOk(k.text)) problems.push(`${at}: a character no keyboard types`);
  /* 400 characters and up is a passage's length (engine/quotes.js). */
  if (k.text.length >= 400) problems.push(`${at}: ${k.text.length} characters, a passage's length`);
  let q, s;
  if (k.link) {
    const m = /^\/read\/\?book=([a-z0-9-]+)&ch=(\d+)&p=(\d+)$/.exec(k.link);
    if (!m) { problems.push(`${k.link}: not a reader link`); continue; }
    if (here.has(`${k.link}\u0000${flat(k.text).join(" ")}`)) { already++; continue; }
    const [, slug, chS, pS] = m;
    const ch = Number(chS), p = Number(pS);
    const t = textOf(slug);
    if (!t) { problems.push(`${k.link}: no such text`); continue; }
    if (!inParagraph(t.data, ch, p, k.text)) problems.push(`${k.link}: the words are not that paragraph's`);
    const d = t.data;
    const chapter = d.chapters[ch];
    if (t.kind === "book") {
      const meta = lib.get(slug);
      if (!meta) { problems.push(`${k.link}: not in the library`); continue; }
      const coll = isCollection(d.title);
      const w = coll ? workOfChapter(chapter.title) : null;
      const tr = (d.source || {}).translators && d.source.translators.length ? transOf.get(slug) : null;
      if ((d.source || {}).translators && d.source.translators.length && !tr) problems.push(`${k.link}: a translation of no known year`);
      q = { id: "", text: k.text, author: meta.author, source: coll ? w.work : meta.title };
      if (coll) q.sourceKind = "part";
      else if (!tr) q.year = meta.pubYear;
      s = { from: "library" };
      const where = coll ? w.where : chapter.title;
      if (where) s.where = where;
      s.link = k.link;
      s.y = meta.pubYear;
      s.pd = tr ? (meta.pubYear >= 1000 ? `Published in ${meta.pubYear}; this translation, by ${tr.translator}, in ${tr.year}.` : `This translation, by ${tr.translator}, was published in ${tr.year}.`) : coll ? `Published before ${PD_BEFORE}.` : `Published in ${meta.pubYear}.`;
    } else {
      const y = t.kind === "speech" ? d.yearNum : Number(d.year);
      const gov = t.kind === "speech" && d.rights === "us-gov";
      if (!(y <= PD_LAST_YEAR || gov)) problems.push(`${k.link}: ${y}`);
      const tr = t.kind === "story" && /translat/i.test(d.source || "") ? (() => { const r = /Standard Ebooks, ([^,]+),/.exec(d.sourceRef || ""); for (const [b, v] of transOf) { const bd = textOf(b); if (bd && r && ((bd.data.source || {}).repository || "").endsWith(`/${r[1]}`)) return v; } return null; })() : null;
      if (t.kind === "story" && /translat/i.test(d.source || "") && !tr) problems.push(`${k.link}: a translation of no known year`);
      q = { id: "", text: k.text, author: d.author, source: d.title, sourceKind: "part" };
      if (!tr) q.year = y;
      s = { from: "library" };
      if (chapter.title) s.where = chapter.title;
      s.link = k.link;
      s.y = y;
      s.pd = gov ? "A work of the United States government, given by an official in office." : tr ? `Published in ${y}; this translation, by ${tr.translator}, in ${tr.year}.` : `Published in ${y}.`;
    }
  } else {
    const url = `https://www.gutenberg.org/ebooks/${k.ebook}`;
    if (here.has(`${url}\u0000${flat(k.text).join(" ")}`)) { already++; continue; }
    const ok = inEbook(k.ebook, k.text);
    if (ok === null) problems.push(`${at}: .cache/gutenberg/pg${k.ebook}.txt is missing (scripts/find-wikiquote-quotes.mjs --gutenberg fetches it)`);
    else if (!ok) problems.push(`${at}: the words are not the transcription's`);
    if (!(k.year ? k.year <= PD_LAST_YEAR : k.died && k.died <= PD_LAST_YEAR)) problems.push(`${at}: no year of ${PD_LAST_YEAR} or earlier`);
    q = { id: "", text: k.text, author: k.author, source: k.work };
    if (k.part) q.sourceKind = "part";
    if (k.year) q.year = k.year;
    s = { from: "dictionary" };
    if (k.where) s.where = k.where;
    s.print = { title: k.title, url };
    s.y = k.year || k.died;
    s.pd = k.year ? `Published in ${k.year}.` : `Its author died in ${k.died}, and it was printed before ${PD_BEFORE}.`;
  }
  const dup = idx.find(k.text);
  if (dup) { problems.push(`${at}: a near duplicate of ${dup}`); continue; }
  let id = idFor(q.author, k.text);
  for (let i = 2; ids.has(id); i++) id = `${idFor(q.author, k.text)}-${i}`;
  ids.add(id);
  idx.add(id, k.text);
  q.id = id;
  s.found = { in: "wikiquote" };
  added.push({ q, s });
}

if (problems.length) {
  console.error(`${problems.length} problem(s); nothing written:\n  ${problems.join("\n  ")}`);
  process.exit(1);
}
for (const { q, s } of added) {
  const key = sortKey(q);
  let i = quotes.findIndex((x) => sortKey(x) > key);
  if (i < 0) i = quotes.length;
  quotes.splice(i, 0, q);
  sources[q.id] = s;
}
const nA = added.filter(({ s }) => s.link).length;
console.log(`${added.length} quotes added (${nA} from the site's own texts, ${added.length - nA} from Project Gutenberg transcriptions; ${already} already on the site); ${quotes.length} quotes in all`);
if (args.has("--dry")) process.exit(0);

const py = (v) => Array.isArray(v) ? `[${v.map(py).join(", ")}]`
  : v && typeof v === "object" ? `{${Object.entries(v).map(([k, x]) => `${JSON.stringify(k)}: ${py(x)}`).join(", ")}}`
  : JSON.stringify(v);
fs.writeFileSync("src/data/quotes.json", "[\n" + quotes.map(py).join(",\n") + "\n]\n");
fs.writeFileSync("src/data/quote-sources.json", "{\n" + Object.entries(sources).map(([k, v]) => `${JSON.stringify(k)}: ${py(v)}`).join(",\n") + "\n}\n");
