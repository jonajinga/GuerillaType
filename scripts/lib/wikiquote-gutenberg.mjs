/* B of scripts/find-wikiquote-quotes.mjs: authors the site does not hold
   (notes/quotes.md, step 8; notes/quotes-wikiquote.md). Each line
   Wikiquote lists for such an author, from a work published in PD_LAST_YEAR or
   earlier, is looked for in Project Gutenberg's transcriptions of that
   author's own works: collected and single works in English, never an
   anthology of several hands, a translation or a book about the author.
   A match confirms the attribution and gives the words, as the
   transcription has them, set as the site sets literature.

   Gutenberg is read only from gutenberg.pglaf.org/cache/epub/N/pgN.txt,
   one request at least 3 seconds after the last, and every file is kept
   in .cache/gutenberg/, so nothing is fetched twice. Its catalog is
   GUTINDEX.ALL (.cache/gutenberg/GUTINDEX.ALL, fetched once if missing).

   The authors go in order of how many of their lines qualify, each with
   their ebooks ranked by how many of those lines name a work in the
   ebook's title, until the run's cap on fetches (--max). */

import fs from "node:fs";
import path from "node:path";
import { wikiIndex, linesByPage, unitsOf, windowOf, libraryDocs, MATCH } from "../find-wikiquote-quotes.mjs";
import { matchLines, lineWords, tokens } from "./line-match.mjs";
import { DupIndex, words } from "../find-quotes.mjs";
import { typesetProse } from "../../src/assets/js/util/typeset.js";
import { PD_LAST_YEAR } from "../../src/assets/js/engine/public-domain.js";

const root = path.resolve(".");
const CACHE = path.join(root, ".cache/wikiquote");
const GUT = path.join(root, ".cache/gutenberg");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));
const HOST = "https://gutenberg.pglaf.org";
const GAP = 3000;
const PER_AUTHOR = 4;

/* ── The catalog ─────────────────────────────────────────────────── */

export function catalog() {
  const f = path.join(GUT, "GUTINDEX.ALL");
  const text = fs.readFileSync(f, "utf8");
  const out = [];
  for (const block of text.split(/\r?\n\s*\r?\n/)) {
    const ls = block.split(/\r?\n/).filter((l) => l.trim());
    if (!ls.length) continue;
    const m = /^(\S.*?)\s{2,}(\d+)[A-Z]?\s*$/.exec(ls[0]) || /^(\S.*?)\s+(\d{1,6})[A-Z]?$/.exec(ls[0]);
    if (!m) continue;
    let head = m[1];
    const meta = {};
    for (const l of ls.slice(1)) {
      const mm = /^\s*\[(\w[\w ]*?):\s*(.*?)\]?\s*$/.exec(l);
      if (mm) (meta[mm[1].toLowerCase()] ||= []).push(mm[2]);
      else if (!/^\s/.test(l)) head += " " + l.trim();
    }
    const by = head.lastIndexOf(", by ");
    if (by < 0) continue;
    out.push({ n: Number(m[2]), title: head.slice(0, by).trim(), author: head.slice(by + 5).trim(), meta });
  }
  return out;
}

const nameKey = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z ]/g, " ").replace(/\s+/g, " ").trim();
/* "W. H. (William Henry) Wilkins": both the name as printed and with the
   parentheses spelled out. */
export function namesOf(author) {
  const a = String(author).replace(/,? (Jr|Sr)\.?$/, "");
  const plainName = a.replace(/\s*\([^)]*\)/g, "");
  const full = a.replace(/(?:[A-Z]\.\s*)+\(([^)]+)\)/g, "$1");
  return [...new Set([plainName, full].map(nameKey))];
}

/* ── Which authors, which lines ──────────────────────────────────── */

const ENGLISH = /\b(English|American|British|Scottish|Scots|Irish|Welsh|Canadian|Australian|New Zealand|Anglo-Irish|Anglo-American)\b/;
const yearIn = (s) => { const m = /\b(1[0-9]\d\d|20[0-2]\d)\b/.exec(String(s || "")); return m ? Number(m[1]) : null; };

export async function plan() {
  const W = wikiIndex();
  const docs = await libraryDocs();
  const held = new Set();
  for (const a of new Set(docs.map((d) => d.author))) { const t = W.pageFor(a); if (t) held.add(t); }
  const people = Object.keys(W.pages).filter((t) => W.isPerson(t) && !held.has(t));
  const want = new Set();
  for (const t of people) { want.add(t); for (const w of W.worksOf.get(t) || []) want.add(w); }
  const lines = await linesByPage(want);
  const authors = [];
  const tally = { people: people.length, english: 0, lines: 0, eligible: 0, dropped: {} };
  const drop = (why, n = 1) => { tally.dropped[why] = (tally.dropped[why] || 0) + n; };
  for (const t of people) {
    const p = W.pages[t];
    const first = p.lead.split(/(?<=\.)\s/)[0];
    const ps = [t, ...(W.worksOf.get(t) || [])];
    const all = ps.flatMap((pg) => (lines.get(pg) || []).map((l, i) => ({ l, id: `${pg}#${i}`, pg })));
    if (!all.length) continue;
    tally.lines += all.length;
    if (!ENGLISH.test(first)) { drop("an author who did not write in English", all.length); continue; }
    if (p.born != null && p.born < 1000) { drop("an author who did not write in English", all.length); continue; }
    tally.english++;
    const units = [];
    for (const { l, id, pg } of all) {
      const y = yearIn(l.section) ?? yearIn(l.cite) ?? (pg !== t ? W.pages[pg].year : null);
      const died = p.died;
      let year = null;
      if (y != null && y <= PD_LAST_YEAR && (died == null || y <= died + 5) && (p.born == null || y >= p.born + 8)) year = y;
      else if (died != null && died <= PD_LAST_YEAR && (y == null || y > died)) year = null;
      else { drop(`a work published after ${PD_LAST_YEAR}, or of no known year`); continue; }
      for (const u of unitsOf(l, id, drop)) units.push({ ...u, year, died });
    }
    if (!units.length) continue;
    tally.eligible += units.length;
    authors.push({ page: t, born: p.born, died: p.died, units });
  }
  authors.sort((a, b) => b.units.length - a.units.length || a.page.localeCompare(b.page));
  return { authors, tally };
}

/* The ebooks of an author: by that author alone, in English, not a
   translation, not an anthology; ranked by the lines that cite a work
   named in the ebook's title. */
export function ebooksFor(author, cat, units) {
  if (!cat.byName) {
    cat.byName = new Map();
    for (const e of cat) for (const k of namesOf(e.author)) { if (!cat.byName.has(k)) cat.byName.set(k, []); cat.byName.get(k).push(e); }
  }
  const mine = [...new Set(namesOf(author).flatMap((k) => cat.byName.get(k) || []))];
  const ok = mine.filter((e) => !(e.meta.language || []).some((l) => !/english/i.test(l)) && !e.meta.translator && !/\b(anthology|selections from various|letters to|life of|biography|memoir of|concordance|index of|bibliography)\b/i.test(e.title) && !/^the project gutenberg|audio|^\s*$/i.test(e.title));
  const cited = units.map((u) => nameKey(u.work || "")).filter((w) => w.length > 3);
  const rank = ok.map((e) => {
    const t = nameKey(e.title);
    const hits = cited.filter((w) => t.includes(w)).length;
    const broad = /\b(works|poems|poetical|essays|writings|collected|complete|selected|speeches|sketches|tales|stories|plays|letters)\b/.test(t) ? 1 : 0;
    return { ...e, hits, broad };
  });
  rank.sort((a, b) => b.hits - a.hits || b.broad - a.broad || a.n - b.n);
  return rank;
}

/* ── Fetching ────────────────────────────────────────────────────── */

let last = 0;
async function fetchText(n) {
  const f = path.join(GUT, `pg${n}.txt`);
  if (fs.existsSync(f)) return { text: fs.readFileSync(f, "utf8"), fetched: false };
  const miss = path.join(GUT, `pg${n}.missing`);
  if (fs.existsSync(miss)) return { text: null, fetched: false };
  const wait = last + GAP - Date.now();
  if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  last = Date.now();
  const url = `${HOST}/cache/epub/${n}/pg${n}.txt`;
  try {
    const r = await fetch(url, { headers: { "User-Agent": "GuerillaType quote research (https://guerillatype.com/contact/)" } });
    if (!r.ok) { fs.writeFileSync(miss, String(r.status)); return { text: null, fetched: true }; }
    const text = await r.text();
    fs.writeFileSync(f, text);
    return { text, fetched: true };
  } catch (e) {
    return { text: null, fetched: true, error: String(e) };
  }
}

/* ── A transcription's paragraphs ────────────────────────────────── */

export function parasOfGutenberg(raw) {
  let t = raw.replace(/\r/g, "");
  const a = t.search(/^\*\*\* ?START OF (THE|THIS) PROJECT GUTENBERG[^\n]*$/m);
  if (a >= 0) t = t.slice(t.indexOf("\n", a) + 1);
  const b = t.search(/^\*\*\* ?END OF (THE|THIS) PROJECT GUTENBERG/m);
  if (b >= 0) t = t.slice(0, b);
  const paras = [];
  for (const block of t.split(/\n[ \t]*\n/)) {
    let ls = block.split("\n").map((l) => l.replace(/\s+$/, "")).filter((l) => l.trim());
    if (!ls.length) continue;
    /* Footnote marks, line numbers at a verse line's end, italics. */
    ls = ls.map((l) => l.replace(/\[(?:\d+|[A-Z]|\*|†|Footnote[^\]]*)\]/g, "").replace(/\s{2,}\d{1,4}$/, "").replace(/_/g, ""));
    const starts = ls.filter((l) => /^\s*["'“‘(]?[A-Z]/.test(l)).length;
    const avg = ls.reduce((s, l) => s + l.trim().length, 0) / ls.length;
    const verse = ls.length >= 2 && starts / ls.length >= 0.8 && (avg < 52 || ls.some((l) => /^\s{2,}/.test(l)));
    const text = verse ? ls.map((l) => l.trim()).join("\n") : ls.map((l) => l.trim()).join(" ");
    paras.push(typesetProse(text.replace(/[ \t]+/g, " ")));
  }
  return paras;
}

export function titleOf(raw, fallback) {
  const m = /^Title:\s*(.+(?:\n\s{2,}.+)*)/m.exec(raw);
  return m ? m[1].replace(/\s+/g, " ").trim() : fallback;
}

/* ── The run ─────────────────────────────────────────────────────── */

export async function gutenberg({ max = 1500, only = "" }) {
  fs.mkdirSync(GUT, { recursive: true });
  if (!fs.existsSync(path.join(GUT, "GUTINDEX.ALL"))) {
    const r = await fetch(`${HOST}/GUTINDEX.ALL`);
    fs.writeFileSync(path.join(GUT, "GUTINDEX.ALL"), await r.text());
    last = Date.now();
  }
  const cat = catalog();
  const { authors, tally } = await plan();
  const quotes = read("src/data/quotes.json");
  const idx = new DupIndex();
  for (const q of quotes) if (!/^p-/.test(q.id)) idx.add(q.id, q.text);
  /* Candidates the library pass already proposed are near duplicates too. */
  try { for (const c of JSON.parse(fs.readFileSync(path.join(CACHE, "library.json"), "utf8")).candidates) idx.add(c.key, c.text); } catch {}
  const cands = [];
  const drop = (why) => { tally.dropped[why] = (tally.dropped[why] || 0) + 1; };
  let used = 0, fetched = 0, nAuthors = 0, noBooks = 0;
  const remaining = [];
  const done = [];
  for (const a of authors) {
    if (only && a.page !== only) continue;
    const books = ebooksFor(a.page, cat, a.units).slice(0, PER_AUTHOR);
    if (!books.length) { noBooks++; continue; }
    if (used >= max) { remaining.push({ page: a.page, lines: a.units.length, ebooks: books.length }); continue; }
    nAuthors++;
    const byId = new Map(a.units.map((u) => [u.id, u]));
    const seen = new Set();
    const got = [];
    for (const e of books) {
      if (used >= max) break;
      const r = await fetchText(e.n);
      used++;
      if (r.fetched) fetched++;
      if (!r.text) continue;
      got.push(e.n);
      const paras = parasOfGutenberg(r.text);
      const hits = matchLines(a.units.filter((u) => !seen.has(u.id)), [{ id: String(e.n), paras }], MATCH);
      for (const h of hits) {
        if (seen.has(h.line)) continue;
        const u = byId.get(h.line);
        const w = windowOf(paras[h.para], h.s, h.e, { bold: u.bold });
        if (!w.text || w.why) { drop(w.why); continue; }
        const dup = idx.find(w.text);
        seen.add(h.line);
        if (dup) { drop(/^c:|^g:/.test(dup) ? "near duplicate of another candidate" : "near duplicate of a quote on the site"); continue; }
        const key = `g:${cands.length + 1}`;
        idx.add(key, w.text);
        cands.push({ key, author: a.page, born: a.born, died: a.died, year: u.year, work: u.work || "", cite: u.cite, ebook: e.n, ebookTitle: titleOf(r.text, e.title), para: h.para, text: w.text, how: w.how, words: words(w.text), cover: h.cover });
      }
    }
    done.push({ page: a.page, lines: a.units.length, ebooks: got });
    if (fetched && fetched % 25 === 0) console.log(`${fetched} fetched, ${cands.length} candidates`);
  }
  tally.authorsSearched = nAuthors; tally.authorsWithNoEbook = noBooks; tally.ebooksRead = used; tally.ebooksFetched = fetched;
  fs.writeFileSync(path.join(CACHE, "gutenberg.json"), JSON.stringify({ tally, done, remaining, candidates: cands }, null, 1));
  const out = [];
  let lastA = "";
  for (const c of cands) {
    if (c.author !== lastA) { out.push(`\n## ${c.author} (${c.born}–${c.died})`); lastA = c.author; }
    out.push(`${c.key}\t#${c.ebook} ${c.ebookTitle.slice(0, 50)} | ${c.work} ${c.year || ""}${c.how ? ` (${c.how})` : ""}\t${c.text.replace(/\n/g, " / ")}`);
  }
  fs.writeFileSync(path.join(CACHE, "gutenberg.txt"), out.join("\n") + "\n");
  console.log(JSON.stringify(tally, null, 1));
  console.log(`${cands.length} candidates; ${remaining.length} authors left for a later run (${remaining.reduce((s, r) => s + r.ebooks, 0)} ebooks)`);
}
