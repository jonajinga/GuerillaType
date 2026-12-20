#!/usr/bin/env node
/* The Wikiquote finder (notes/quotes.md, steps 5 and 8; release 273;
   the owner, December 1, 2026: "take all of your recommendations for
   using wikiquote to full advantage").

   Wikiquote (CC BY-SA) is a finding aid only. Its lines are read from a
   downloaded dump of the whole of English Wikiquote, never from the live
   site, and nothing of it is written into the repository: a line it
   lists is a run of words to look for in a public-domain text, and a
   candidate is that text's own words, from the start of a sentence (or a
   line of verse) to the end of one. Every candidate is then read by a
   person against the rules of November 8, 2026
   (notes/quotes-wikiquote.md); scripts/add-wikiquote-quotes.mjs writes
   the kept ones.

   Two passes:
     --library    A. Every author whose works are on the site (books,
                  stories, plays, poems and speeches published in PD_LAST_YEAR or
                  earlier, and speeches of US officials in office): each
                  of the author's lines is looked for in the site's own
                  texts by that author (step 5).
     --gutenberg  B. Authors the site does not hold: each line of an
                  author whose works were published in PD_LAST_YEAR or earlier is
                  looked for in Project Gutenberg's transcriptions of that
                  author's own works (step 8), fetched from
                  gutenberg.pglaf.org at most one every 3 seconds and kept
                  under .cache/gutenberg/, so nothing is fetched twice.
                  --max=<n> caps the ebooks fetched in a run.

   Usage:
     node scripts/find-wikiquote-quotes.mjs --extract=<dump.xml.bz2>
     node scripts/find-wikiquote-quotes.mjs --index
     node scripts/find-wikiquote-quotes.mjs --library
     node scripts/find-wikiquote-quotes.mjs --gutenberg [--max=1500]

   Output under .cache/wikiquote/ (never committed): pages.jsonl,
   lines.jsonl and index.json from the dump; library.json and
   gutenberg.json, the candidates, and a .txt of each to read. */

import fs from "node:fs";
import path from "node:path";
import { spawn } from "node:child_process";
import readline from "node:readline";
import { pagesOf, linesOf, leadOf } from "./lib/wikiquote-dump.mjs";
import { tokens, lineWords, matchLines } from "./lib/line-match.mjs";
import { sentences, runsOf, usable, score, words, DupIndex, isCollection, workOfChapter, collectionTooLate, SKIP, NO_CANDIDATES, MIN_WORDS, MAX_WORDS } from "./find-quotes.mjs";
import { PD_LAST_YEAR } from "../src/assets/js/engine/public-domain.js";

const root = path.resolve(".");
const CACHE = path.join(root, ".cache/wikiquote");
const read = (f) => JSON.parse(fs.readFileSync(path.join(root, f), "utf8"));

/* ── The dump ────────────────────────────────────────────────────── */

const ENT = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'" };
const unxml = (s) => s.replace(/&(amp|lt|gt|quot|apos|#\d+|#x[0-9a-f]+);/gi, (m, e) => e[0] === "#" ? String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : Number(e.slice(1))) : ENT[e]);

async function extract(dump) {
  fs.mkdirSync(CACHE, { recursive: true });
  const bz = spawn("bzip2", ["-dc", dump], { stdio: ["ignore", "pipe", "inherit"] });
  const rl = readline.createInterface({ input: bz.stdout, crlfDelay: Infinity });
  const out = fs.createWriteStream(path.join(CACHE, "pages.jsonl"));
  let page = null, inText = false, text = [], n = 0;
  for await (const line of rl) {
    if (!page) { if (/^\s*<page>/.test(line)) page = { t: "", ns: "", r: null }; continue; }
    if (inText) {
      const end = line.indexOf("</text>");
      if (end >= 0) { text.push(line.slice(0, end)); inText = false; } else text.push(line);
      continue;
    }
    let m;
    if ((m = /<title>(.*)<\/title>/.exec(line))) page.t = unxml(m[1]);
    else if ((m = /<ns>(\d+)<\/ns>/.exec(line))) page.ns = m[1];
    else if ((m = /<redirect title="([^"]*)"/.exec(line))) page.r = unxml(m[1]);
    else if ((m = /<text\b[^>]*?(\/)?>(.*)$/.exec(line))) {
      if (m[1]) text = [];
      else {
        const rest = m[2];
        const end = rest.indexOf("</text>");
        if (end >= 0) text = [rest.slice(0, end)]; else { text = [rest]; inText = true; }
      }
    } else if (/^\s*<\/page>/.test(line)) {
      if (page.ns === "0") { out.write(JSON.stringify({ t: page.t, r: page.r, x: page.r ? "" : unxml(text.join("\n")) }) + "\n"); n++; }
      page = null; text = [];
    }
  }
  out.end();
  console.log(`${n} pages of the main namespace`);
}

async function index() {
  const pages = {}, redirects = {};
  const lo = fs.createWriteStream(path.join(CACHE, "lines.jsonl"));
  let nl = 0;
  for await (const p of pagesOf(path.join(CACHE, "pages.jsonl"))) {
    if (p.r) { redirects[p.t] = p.r; continue; }
    const ls = linesOf(p.x);
    pages[p.t] = { ...leadOf(p.x), n: ls.length };
    for (const l of ls) { lo.write(JSON.stringify({ page: p.t, ...l }) + "\n"); nl++; }
  }
  lo.end();
  fs.writeFileSync(path.join(CACHE, "index.json"), JSON.stringify({ pages, redirects }));
  console.log(`${Object.keys(pages).length} pages, ${Object.keys(redirects).length} redirects, ${nl} lines`);
}

/* ── Whose page is whose ─────────────────────────────────────────── */

export function wikiIndex() {
  const { pages, redirects } = JSON.parse(fs.readFileSync(path.join(CACHE, "index.json"), "utf8"));
  const res = (t) => { let x = t; for (let i = 0; i < 4 && x && redirects[x]; i++) x = redirects[x]; return x; };
  const isPerson = (t) => !!(pages[t] && (pages[t].born != null || pages[t].died != null));
  /* A work's page belongs to the person its opening says it is by, or
     else the first person its opening links. */
  const worksOf = new Map();
  for (const [t, p] of Object.entries(pages)) {
    if (isPerson(t)) continue;
    let who = p.by && res(p.by);
    if (!(who && isPerson(who))) who = (p.links || []).map(res).find(isPerson);
    if (!who) continue;
    if (!worksOf.has(who)) worksOf.set(who, []);
    worksOf.get(who).push(t);
  }
  /* The page for a name as the site writes it. */
  const byInitials = new Map();
  for (const t of Object.keys(pages)) {
    const w = t.replace(/\s*\(.*\)$/, "").split(/\s+/);
    if (w.length < 2) continue;
    const key = `${w[w.length - 1].toLowerCase()}|${w.slice(0, -1).map((x) => x[0].toLowerCase()).join("")}`;
    if (!byInitials.has(key)) byInitials.set(key, []);
    byInitials.get(key).push(t);
  }
  function pageFor(name) {
    const a = String(name).replace(/\s*\(.*?\)\s*/g, " ").trim();
    for (const c of [a, a.replace(/,? Jr\.$/, ""), `${a} Sr.`, a.replace(/^(Sir|Lord|Lady|Baroness|Captain) /, "")]) {
      const t = res(c);
      if (pages[t] && pages[t].n + (worksOf.get(t) || []).length > 0) return t;
    }
    const w = a.split(/\s+/);
    if (w.length >= 2) {
      const key = `${w[w.length - 1].toLowerCase()}|${w.slice(0, -1).map((x) => x[0].toLowerCase()).join("")}`;
      const c = (byInitials.get(key) || []).filter((t) => isPerson(t));
      if (c.length === 1) return c[0];
    }
    return null;
  }
  return { pages, redirects, res, isPerson, worksOf, pageFor };
}

export async function linesByPage(want) {
  const out = new Map();
  for await (const l of pagesOf(path.join(CACHE, "lines.jsonl"))) {
    if (!want.has(l.page)) continue;
    if (!out.has(l.page)) out.set(l.page, []);
    out.get(l.page).push(l);
  }
  return out;
}

/* ── A quote's words from a hit ──────────────────────────────────── */

/* The text's own words around a hit: from the start of the sentence the
   hit starts in to the end of the one it ends in, inside one run of the
   paragraph (narration, or one whole speech); for verse, whole lines.
   Too long, and the best run of sentences inside it that is 10 to 60
   words (the line's bold words first); too short, and the next sentence
   or the one before, so a short famous line may still stand. */
export function windowOf(text, s, e, { isPlay = false, bold = [] } = {}) {
  const runs = runsOf(text, isPlay);
  if (!runs.length) return { why: "a stage direction or a bracket in the paragraph" };
  let run = null, best = 0;
  for (const r of runs) {
    const a = Math.max(s, r.off), b = Math.min(e, r.off + r.text.length);
    if (b - a > best) { best = b - a; run = r; }
  }
  if (!run) return { why: "not in one speech or in narration" };
  const rs = Math.max(0, s - run.off), re = Math.min(run.text.length, e - run.off);
  const t = run.text;
  const isVerse = /\n/.test(text);
  let ss = sentences(t);
  if (isVerse) {
    /* A unit is a run of whole lines that ends a sentence. */
    const units = [];
    let st = 0;
    const lines = [];
    for (let i = 0; i <= t.length; i++) if (i === t.length || t[i] === "\n") { lines.push({ s: st, e: i }); st = i + 1; }
    let cur = null;
    for (const ln of lines) {
      if (!cur) cur = { s: ln.s, e: ln.e }; else cur.e = ln.e;
      if (/[.!?][’”)]*\s*$/.test(t.slice(ln.s, ln.e))) { units.push(cur); cur = null; }
    }
    if (cur) units.push(cur);
    ss = units.filter((u) => t.slice(u.s, u.e).trim());
  }
  let i = ss.findIndex((x) => x.e > rs);
  let j = ss.findIndex((x) => x.e >= re);
  if (i < 0) i = ss.length - 1;
  if (j < 0) j = ss.length - 1;
  const take = (a, b) => t.slice(ss[a].s, ss[b].e).trim();
  let w = take(i, j);
  let how = "";
  if (words(w) > MAX_WORDS) {
    const bw = new Set(bold.flatMap((b) => tokens(b).map((x) => x.w)));
    let pick = null;
    for (let a = i; a <= j; a++) for (let b = a; b <= j; b++) {
      const c = take(a, b);
      const n = words(c);
      if (n < MIN_WORDS || n > MAX_WORDS) continue;
      const ov = bw.size ? tokens(c).filter((x) => bw.has(x.w)).length / bw.size : 0;
      const sc = score(c) + 10 * ov;
      if (!pick || sc > pick.sc) pick = { c, sc };
    }
    if (!pick) return { why: "a sentence over 60 words", text: w };
    w = pick.c; how = "cut";
  } else if (words(w) < MIN_WORDS) {
    if (j + 1 < ss.length && words(take(i, j + 1)) <= 40) { w = take(i, j + 1); how = "and the next sentence"; }
    else if (i > 0 && words(take(i - 1, j)) <= 40) { w = take(i - 1, j); how = "and the sentence before"; }
    else return { why: "under 10 words", text: w };
    if (words(w) < MIN_WORDS) return { why: "under 10 words", text: w };
  }
  const u = usable(w);
  if (u) return { why: u, text: w };
  const off = run.off + t.indexOf(w);
  return { text: w, how, s: off, e: off + w.length };
}

/* What is looked for, from one of Wikiquote's lines: the line, when it is
   a quote's length; from a longer passage, only the parts it marks in
   bold as the known words; a passage with none marked is not a line and
   gives nothing. */
export const LONGEST = 60;
export const MATCH = { minRun: 8, minCover: 0.6, minWords: Infinity };
export function unitsOf(l, id, drop) {
  const w = lineWords(l.text);
  if (w.length < 6) { drop("a line under 6 words"); return []; }
  if (w.length <= LONGEST) return [{ ...l, id, words: w }];
  const bold = l.bold.map((b, k) => ({ ...l, text: b, bold: [b], id: `${id}.${k}`, words: lineWords(b) })).filter((u) => u.words.length >= 6 && u.words.length <= LONGEST);
  if (!bold.length) drop("a passage over 60 words with no line marked");
  return bold;
}

/* ── A. The library ──────────────────────────────────────────────── */

/* The year each translation on the site was published, as the quotes'
   own records give it ("this translation, by George Long, was published
   in 1862"), by the book a quote links. */
function translationYears() {
  const out = new Map();
  for (const v of Object.values(read("src/data/quote-sources.json"))) {
    const b = /book=([a-z0-9-]+)/.exec(v.link || "");
    const t = /this translation, by (.+?),? (?:was published )?in (\d{4})/i.exec(v.pd || "");
    if (b && t) out.set(b[1], { translator: t[1], year: Number(t[2]) });
  }
  return out;
}

/* Books the library dates to PD_LAST_YEAR or earlier that were first published
   later (found while reviewing release 273): they give nothing. */
export const MISDATED = { "right-ho-jeeves": 1934 };

export async function libraryDocs() {
  const drafts = (await import(path.join(root, "src/_data/bookDrafts.js"))).default;
  const trans = translationYears();
  const byRepo = new Map();
  const docs = [];
  for (const b of read("src/data/library.json")) {
    if (Object.hasOwn(drafts, b.slug) || Object.hasOwn(SKIP, b.slug)) continue;
    const d = read(`src/data/books/${b.slug}.json`);
    const src = d.source || {};
    const translated = Array.isArray(src.translators) && src.translators.length;
    let why = "";
    if (!(typeof b.pubYear === "number" && b.pubYear <= PD_LAST_YEAR) || Object.hasOwn(MISDATED, b.slug)) why = `published after ${PD_LAST_YEAR}`;
    else if (Object.hasOwn(NO_CANDIDATES, b.slug)) why = "a translation the edition does not flag";
    else if (collectionTooLate(d.title, b.author)) why = "a collection whose pieces may be later than 1930";
    else if (/ and /.test(b.author)) why = "by more than one author";
    const tr = translated ? trans.get(b.slug) || null : null;
    if (!why && translated && !(tr && tr.year <= PD_LAST_YEAR)) why = "a translation whose year is not in the data";
    if (src.repository && tr) byRepo.set(src.repository.replace(/^.*\//, ""), tr);
    docs.push({ kind: "book", slug: b.slug, author: b.author, title: d.title, year: b.pubYear, isPlay: b.genre === "play", coll: isCollection(d.title), trans: tr, why, data: d });
  }
  for (const f of fs.readdirSync(path.join(root, "src/data/stories"))) {
    const d = read(`src/data/stories/${f}`);
    const y = Number(d.year);
    const translated = /translated|translators/i.test(d.source || "");
    const repo = /Standard Ebooks, ([^,]+),/.exec(d.sourceRef || "");
    const tr = translated ? (repo && byRepo.get(repo[1])) || null : null;
    let why = "";
    if (!(y <= PD_LAST_YEAR)) why = `published after ${PD_LAST_YEAR}`;
    else if (/ and /.test(d.author)) why = "by more than one author";
    else if (translated && !(tr && tr.year <= PD_LAST_YEAR)) why = "a translation whose year is not in the data";
    docs.push({ kind: "story", slug: d.slug, author: d.author, title: d.title, year: y, isPlay: false, coll: false, part: true, trans: tr, why, data: d });
  }
  for (const f of fs.readdirSync(path.join(root, "src/data/speeches"))) {
    const d = read(`src/data/speeches/${f}`);
    const gov = d.rights === "us-gov";
    let why = "";
    if (!(d.yearNum <= PD_LAST_YEAR || gov)) why = `given after ${PD_LAST_YEAR}, not by a US official in office`;
    docs.push({ kind: "speech", slug: d.slug, author: d.author, title: d.title, year: d.yearNum, gov, govPd: d.rightsReason, isPlay: false, coll: false, part: true, why, data: d });
  }
  return docs;
}

/* The paragraphs of a doc, each with its chapter and place. */
function parasOf(doc) {
  const paras = [], at = [];
  (doc.data.chapters || []).forEach((c, ch) => (c.paragraphs || []).forEach((p, i) => { paras.push(p.text); at.push([ch, i]); }));
  return { paras, at };
}

async function library() {
  const W = wikiIndex();
  const docs = await libraryDocs();
  const byAuthor = new Map();
  for (const d of docs) { if (!byAuthor.has(d.author)) byAuthor.set(d.author, []); byAuthor.get(d.author).push(d); }
  const authorPage = new Map();
  const want = new Set();
  for (const a of byAuthor.keys()) {
    const t = W.pageFor(a);
    if (!t) continue;
    const ps = [t, ...(W.worksOf.get(t) || [])];
    authorPage.set(a, ps);
    ps.forEach((p) => want.add(p));
  }
  const lines = await linesByPage(want);
  const quotes = read("src/data/quotes.json");
  const idx = new DupIndex();
  for (const q of quotes) if (!/^p-/.test(q.id)) idx.add(q.id, q.text);
  const cands = [];
  const tally = { authors: byAuthor.size, withPage: authorPage.size, lines: 0, hits: 0, dropped: {} };
  const drop = (why) => { tally.dropped[why] = (tally.dropped[why] || 0) + 1; };
  for (const [author, ps] of [...authorPage].sort((x, y) => x[0].localeCompare(y[0]))) {
    const ls = [];
    for (const p of ps) (lines.get(p) || []).forEach((l, i) => { for (const u of unitsOf(l, `${p}#${i}`, drop)) ls.push(u); });
    tally.lines += ls.length;
    if (!ls.length) continue;
    const mine = byAuthor.get(author).sort((x, y) => (x.kind === "book") - (y.kind === "book") || x.slug.localeCompare(y.slug));
    const lineById = new Map(ls.map((l) => [l.id, l]));
    const seenLine = new Set();
    for (const doc of mine) {
      const { paras, at } = parasOf(doc);
      const hits = matchLines(ls, [{ id: doc.slug, paras }], MATCH);
      for (const h of hits) {
        tally.hits++;
        const l = lineById.get(h.line);
        const w = windowOf(paras[h.para], h.s, h.e, { isPlay: doc.isPlay, bold: l.bold });
        const [ch, p] = at[h.para];
        const link = `/read/?book=${doc.slug}&ch=${ch}&p=${p}`;
        if (doc.why) { drop(doc.why); continue; }
        if (!w.text || w.why) { drop(w.why); continue; }
        const dup = idx.find(w.text);
        if (dup) { drop(/^c:/.test(dup) ? "near duplicate of another candidate" : "near duplicate of a quote on the site"); seenLine.add(h.line); continue; }
        const key = `c:${cands.length + 1}`;
        idx.add(key, w.text);
        seenLine.add(h.line);
        const c = doc.coll ? workOfChapter(doc.data.chapters[ch].title) : null;
        cands.push({ key, author, kind: doc.kind, slug: doc.slug, work: doc.coll ? c.work : doc.title, part: !!(doc.coll || doc.part), where: doc.coll ? c.where : (doc.data.chapters[ch].title || ""), year: doc.year, trans: doc.trans || null, gov: !!doc.gov, link, text: w.text, how: w.how, words: words(w.text), page: l.page, cover: h.cover });
      }
    }
  }
  fs.writeFileSync(path.join(CACHE, "library.json"), JSON.stringify({ tally, candidates: cands }, null, 1));
  const out = [];
  let last = "";
  for (const c of cands) {
    if (c.author !== last) { out.push(`\n## ${c.author}`); last = c.author; }
    out.push(`${c.key}\t${c.slug}${c.how ? ` (${c.how})` : ""}\t${c.text.replace(/\n/g, " / ")}`);
  }
  fs.writeFileSync(path.join(CACHE, "library.txt"), out.join("\n") + "\n");
  console.log(JSON.stringify(tally, null, 1));
  console.log(`${cands.length} candidates from ${new Set(cands.map((c) => c.author)).size} authors`);
}

/* ── Main ────────────────────────────────────────────────────────── */

const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, ...v] = a.replace(/^--/, "").split("="); return [k, v.length ? v.join("=") : true]; }));
/* No await at the top level: the Gutenberg pass imports this file. */
if (import.meta.url === `file://${process.argv[1]}`) {
  (async () => {
    if (args.extract) await extract(args.extract);
    else if (args.index) await index();
    else if (args.library) await library();
    else if (args.gutenberg) await (await import("./lib/wikiquote-gutenberg.mjs")).gutenberg({ max: Number(args.max || 1500), only: args.only || "" });
    else { console.error("Give --extract=<dump>, --index, --library or --gutenberg."); process.exit(2); }
  })();
}
