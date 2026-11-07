#!/usr/bin/env node
/* Turn one Standard Ebooks source repository into a library book.

   The owner asked on 7 November 2026 to "look into grabbing all ebooks"
   from Standard Ebooks (standardebooks.org). This is the pilot: it reads
   one book's source, as cloned from github.com/standardebooks/<repo>,
   and writes the same JSON shape scripts/ingest-books.mjs writes from a
   Project Gutenberg text file, plus a "source" block that credits
   Standard Ebooks. notes/standard-ebooks.md has the research behind it.

   Usage (the clone fetches only the text, about 1 MB instead of the
   50 MB a full clone of a book with cover art can be):
     git clone --depth 1 --filter=blob:none --no-checkout \
       https://github.com/standardebooks/jane-austen_emma <dir>
     git -C <dir> sparse-checkout set --no-cone /src/epub/content.opf /src/epub/toc.xhtml '/src/epub/text/*'
     git -C <dir> checkout
     node scripts/import-standard-ebooks.mjs <dir> [--slug emma] [--out pilot/standard-ebooks]

   The clone is data, never code: this script reads its files and runs
   nothing from it.

   Nothing it writes reaches the site by default. The output goes to
   pilot/standard-ebooks/, outside src/, and only a build run with
   GT_SE_PILOT=1 reads it (src/_data/books.js and the book-parts step in
   eleventy.config.js), where it stands in for the library book of the
   same slug. Cloudflare Pages never sets that variable.

   WHAT IT READS
     src/epub/content.opf  title, author, translator, genre, word count,
                           sources, the spine (reading order), and which
                           files are front, body or back matter
     src/epub/toc.xhtml    the chapter list: every entry of the table of
                           contents that points into the body becomes a
                           chapter, titled from the entry and the entries
                           above it ("Act I, Scene II")
     src/epub/text/*.xhtml the text, body matter only. Title pages,
                           imprint, dedication, endnotes, colophon and the
                           Uncopyright are not the work and are left out.

   HOW THE MARKUP MAPS
     <p>                   one paragraph; one over 500 characters is cut
                           at sentence ends, as ingest-books.mjs does
     verse (<span> lines   one paragraph per stanza, its lines joined by
       and <br/>)          "\n"; a stanza over 500 characters is cut at
                           a line end
     drama (<table> rows   one paragraph per speech: "HAMLET. To be, or
       with a persona)     not to be..." (the library's convention for
                           plays); verse speeches keep their lines
     stage directions      in square brackets, "[Exit.]"
     noterefs              dropped (the endnotes are back matter)
     <hr/>, images         dropped; nothing in them is typed
     <i>, <em>, <b>,       the tags go, the words stay
       <abbr>, small caps

   TYPOGRAPHY, made typeable (the site-wide rule in
   engine/import-parsers.js: em dash "--", en dash "-", straight quotes,
   "..."): see typeable() below. */

import fs from "node:fs";
import path from "node:path";

/* ── A small XML reader ────────────────────────────────────────────────
   Standard Ebooks' sources are well-formed XHTML (their linter enforces
   it), so a plain tokenizer is enough and the script needs no package. */

const ENTITIES = { amp: "&", lt: "<", gt: ">", quot: "\"", apos: "'", nbsp: " " };
function decode(s) {
  return s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => {
    if (e[0] === "#") return String.fromCodePoint(e[1] === "x" || e[1] === "X" ? parseInt(e.slice(2), 16) : parseInt(e.slice(1), 10));
    return ENTITIES[e] ?? m;
  });
}

export function parseXml(src) {
  const root = { name: "#root", attrs: {}, children: [], parent: null };
  let cur = root;
  const re = /<!--[\s\S]*?-->|<\?[\s\S]*?\?>|<!\[CDATA\[([\s\S]*?)\]\]>|<!DOCTYPE[^>]*>|<\/([^\s>]+)\s*>|<([^\s/>]+)((?:\s+[^\s=]+\s*=\s*(?:"[^"]*"|'[^']*'))*)\s*(\/?)>|([^<]+)/g;
  let m;
  while ((m = re.exec(src))) {
    if (m[1] != null) cur.children.push({ text: m[1], parent: cur });
    else if (m[2]) { if (cur.parent) cur = cur.parent; }
    else if (m[3]) {
      const attrs = {};
      for (const a of m[4].matchAll(/([^\s=]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g)) attrs[a[1]] = decode(a[2] ?? a[3]);
      const el = { name: m[3].replace(/^.*:/, "").toLowerCase(), attrs, children: [], parent: cur };
      cur.children.push(el);
      if (!m[5]) cur = el;
    } else if (m[6] != null) cur.children.push({ text: decode(m[6]), parent: cur });
  }
  return root;
}

const isEl = (n) => n && n.name;
const types = (n) => String((n && n.attrs && n.attrs["epub:type"]) || "").split(/\s+/);
const hasType = (n, re) => types(n).some((t) => re.test(t));
function* walkEls(n) { for (const c of n.children || []) if (isEl(c)) { yield c; yield* walkEls(c); } }
const find = (n, pred) => { for (const e of walkEls(n)) if (pred(e)) return e; return null; };
const findAll = (n, pred) => [...walkEls(n)].filter(pred);
const plain = (n) => n.text != null ? n.text : (n.children || []).map(plain).join("");

/* ── Typography a keyboard can send ──────────────────────────────────── */

/* The same folds scripts/ingest-books.mjs makes (its ACCENT_MAP), so a
   Standard Ebooks book reads like the rest of the library. Whether to
   keep the accents instead is one of the owner's decisions
   (notes/standard-ebooks.md). */
const FOLD = { "Æ": "AE", "æ": "ae", "Œ": "OE", "œ": "oe", "ß": "ss", "Ø": "O", "ø": "o", "Ł": "L", "ł": "l", "Đ": "D", "đ": "d", "Þ": "Th", "þ": "th", "Ð": "D", "ð": "d", "ı": "i" };
const LIGATURES = { "ﬀ": "ff", "ﬁ": "fi", "ﬂ": "fl", "ﬃ": "ffi", "ﬄ": "ffl", "ﬅ": "st", "ﬆ": "st" };

export function typeable(s) {
  return String(s)
    // Invisible joiners Standard Ebooks sets around dashes and ellipses,
    // and the hair space between nested quotes (’ ”) and before an
    // ellipsis: none has a key, and a hair space typed as a space would
    // put a gap where the book has none.
    .replace(/[⁠​‌‍﻿­ ]/g, "")
    // The no-break space after "Mr." and every other wide space.
    .replace(/[  -   　]/g, " ")
    // Dashes: the two- and three-em dashes stand for a name left out
    // ("Miss F⸺", "the ⸻ regiment").
    .replace(/⸻/g, "------").replace(/⸺/g, "----")
    .replace(/—/g, "--")
    .replace(/[–‑‐−]/g, "-")
    .replace(/[“”„‟″]/g, "\"")
    .replace(/[‘’‚‛′ʼ]/g, "'")
    .replace(/…/g, "...")
    .replace(/[ﬀ-ﬆ]/g, (c) => LIGATURES[c] || c)
    // Fractions and the times sign, as ingest-books.mjs maps them.
    .replace(/(\d)\s*½/g, "$1 1/2").replace(/½/g, "1/2")
    .replace(/(\d)\s*¼/g, "$1 1/4").replace(/¼/g, "1/4")
    .replace(/(\d)\s*¾/g, "$1 3/4").replace(/¾/g, "3/4")
    .replace(/(\d\s*)×(\s*\d)/g, "$1x$2")
    // Accents off Latin letters; other scripts (Greek, Hebrew) keep
    // their letters, which the typing page allows.
    .replace(/[ÆæŒœßØøŁłĐđÞþÐðı]/g, (c) => FOLD[c])
    .replace(/[A-Za-zÀ-ɏḀ-ỿ][̀-ͯ]*/g, (c) => c.normalize("NFD").replace(/[̀-ͯ]/g, ""))
    .replace(/[ \t]+/g, " ");
}

/* ── Turning markup into paragraphs ──────────────────────────────────── */

const MAX = 500;
const BR = "\u0001";

/* An element's words as one line of text: tags gone, source whitespace
   collapsed, <br/> kept as a line break, note references dropped, stage
   directions in brackets. */
function inline(n, opts = {}) {
  if (n.text != null) return n.text;
  if (n.name === "br") return BR;
  if (n.name === "img" || n.name === "hr") return "";
  if (hasType(n, /noteref/)) return "";
  if (/^h[1-6]$/.test(n.name) && opts.skipHeads) return "";
  let s = (n.children || []).map((c) => inline(c, opts)).join("");
  if (hasType(n, /stage-direction/) && !opts.inDirection) {
    s = (n.children || []).map((c) => inline(c, { ...opts, inDirection: true })).join("");
    return `[${s.replace(/\s+/g, " ").trim()}]`;
  }
  // A verse line is a <span>: in a stanza they are separated by <br/>,
  // but a line set on its own needs no more than that.
  return s;
}

function lines(s) {
  return typeable(s.replace(/\s+/g, " "))
    .split(BR).map((l) => l.trim()).filter(Boolean);
}

const ABBR = /\b(?:Mr|Mrs|Messrs|Dr|St|Mt|M|Mme|Mlle|Col|Capt|Gen|Lt|Sgt|Rev|Hon|Prof|Sr|Jr|No|vs|viz|i\.e|e\.g|cf|Co|Esq)\.$/;
/* A prose paragraph over MAX characters, cut at sentence ends like the
   ingest's chunkParagraphs, but never after a title such as "Mr." (the
   readiness review found that cut in every book alike). */
function cutProse(p) {
  if (p.length <= MAX) return [p];
  const parts = p.split(/(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[A-Z0-9])/);
  const out = [];
  let buf = "";
  for (const s of parts) {
    if (buf && (buf + " " + s).length > MAX && !ABBR.test(buf)) { out.push(buf); buf = s; }
    else buf = buf ? buf + " " + s : s;
  }
  if (buf) out.push(buf);
  return out;
}
/* A stanza or speech over MAX characters, cut at line ends into pieces
   of about the same size, so no piece is a single stray line. */
function cutVerse(ls, prefix = "") {
  const total = prefix.length + ls.reduce((n, l) => n + l.length + 1, 0);
  const target = total / Math.ceil(total / MAX);
  const out = [];
  let cur = [];
  let size = prefix.length;
  for (const l of ls) {
    if (cur.length && size + (l.length + 1) / 2 > target) { out.push(cur.join("\n")); cur = []; size = 0; }
    cur.push(l);
    size += l.length + 1;
  }
  if (cur.length) out.push(cur.join("\n"));
  if (out.length && prefix) out[0] = prefix + out[0];
  return out;
}

const isVerse = (n) => hasType(n, /z3998:(poem|verse|song|hymn|lyrics)$/);
const inVerse = (n) => { for (let p = n; p; p = p.parent) if (isVerse(p)) return true; return false; };

/* One drama row: a persona cell (or an empty one) and the speech. */
function dramaRow(tr, carry) {
  const tds = (tr.children || []).filter((c) => c.name === "td" || c.name === "th");
  if (!tds.length) return [];
  let who = "";
  const personaTd = tds.find((td) => hasType(td, /persona/));
  if (personaTd) {
    who = typeable(plain(personaTd).replace(/\s+/g, " ").trim()).toUpperCase();
    const span = parseInt(personaTd.attrs.rowspan || "1", 10);
    carry.who = who; carry.left = span - 1;
  } else if (carry.left > 0) { who = carry.who; carry.left--; }
  const speech = tds[tds.length - 1] === personaTd ? null : tds[tds.length - 1];
  if (!speech) return [];
  const prefix = who ? `${who}. ` : "";
  const blocks = (speech.children || []).filter((c) => c.name === "p" || c.name === "blockquote" || c.name === "div");
  const verse = isVerse(speech) || inVerse(speech) || blocks.some(isVerse);
  if (verse) {
    const ls = [];
    for (const b of (blocks.length ? blocks : [speech])) ls.push(...lines(inline(b)));
    return ls.length ? cutVerse(ls, prefix) : [];
  }
  const paras = (blocks.length ? blocks : [speech]).map((b) => lines(inline(b)).join(" ")).filter(Boolean);
  if (!paras.length) return [];
  paras[0] = prefix + paras[0];
  return paras.flatMap(cutProse);
}

/* ── The book ────────────────────────────────────────────────────────── */

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const romanToInt = (r) => [...r].reduce((acc, ch, i, a) => acc + (ROMAN[a[i + 1]] > ROMAN[ch] ? -ROMAN[ch] : ROMAN[ch]), 0);

function tocEntries(tocDoc, bodyFiles) {
  const nav = find(tocDoc, (e) => e.name === "nav" && hasType(e, /^toc$/));
  const out = [];
  const visit = (ol, trail) => {
    for (const li of (ol.children || []).filter((c) => c.name === "li")) {
      const a = (li.children || []).find((c) => c.name === "a");
      const sub = (li.children || []).find((c) => c.name === "ol");
      if (!a) { if (sub) visit(sub, trail); continue; }
      const href = a.attrs.href || "";
      const [file, frag] = href.replace(/^text\//, "").split("#");
      const label = typeable(plain(a).replace(/\s+/g, " ").trim());
      /* The half-title page heads the body ("Emma", "Hamlet"): its
         entries are the book's own, and its name is the book's. */
      if (/halftitle/.test(file)) { if (sub) visit(sub, trail); continue; }
      const inBody = bodyFiles.has(file);
      if (inBody) out.push({ file, frag: frag || null, label, trail: [...trail] });
      if (sub) visit(sub, inBody ? [...trail, label] : trail);
    }
  };
  const top = nav && (nav.children || []).find((c) => c.name === "ol");
  if (top) visit(top, []);
  return out;
}

function chapterTitle(e) {
  const fix = (l) => {
    if (/^[IVXLCDM]+\.?$/.test(l)) return `Chapter ${romanToInt(l.replace(".", ""))}`;
    if (/^\d+\.?$/.test(l)) return `Chapter ${parseInt(l, 10)}`;
    const m = l.match(/^(?:[IVXLCDM]+|\d+)[.:]\s+(.+)$/);
    return m ? m[1] : l;
  };
  return [...e.trail, e.label].map((l, i, a) => (i === a.length - 1 ? fix(l) : l)).join(", ");
}

function meta(opf) {
  const md = find(opf, (e) => e.name === "metadata");
  const els = (name) => findAll(md, (e) => e.name === name);
  const byId = Object.fromEntries(els("creator").concat(els("contributor")).map((e) => [e.attrs.id, plain(e).trim()]));
  const roles = {};
  for (const m of els("meta")) if (m.attrs.property === "role" && m.attrs.refines) (roles[m.attrs.refines.slice(1)] ||= []).push(plain(m).trim());
  const metaProp = (p) => els("meta").filter((m) => m.attrs.property === p).map((m) => plain(m).trim());
  const who = (role) => Object.keys(byId).filter((id) => (roles[id] || []).includes(role)).map((id) => byId[id]);
  const authors = els("creator").map((e) => plain(e).trim());
  const repo = els("link").find((l) => l.attrs.rel === "schema:codeRepository");
  return {
    url: plain(els("identifier")[0] || { text: "" }).trim(),
    title: plain(els("title")[0]).trim(),
    authors,
    translators: who("trl"),
    transcribers: who("trc"),
    producers: who("bkp"),
    genre: metaProp("schema:genre").concat(metaProp("se:subject")),
    wordCount: parseInt(metaProp("schema:wordCount")[0] || "0", 10) || null,
    sources: els("source").map((e) => plain(e).trim()),
    repo: repo ? repo.attrs.href : null,
  };
}

export function importBook(dir, { slug } = {}) {
  const epub = path.join(dir, "src/epub");
  const opf = parseXml(fs.readFileSync(path.join(epub, "content.opf"), "utf8"));
  const info = meta(opf);
  const manifest = Object.fromEntries(findAll(opf, (e) => e.name === "item").map((i) => [i.attrs.id, i.attrs.href]));
  const spine = findAll(opf, (e) => e.name === "itemref").map((r) => manifest[r.attrs.idref]).filter(Boolean).map((h) => h.replace(/^text\//, ""));

  // Parse the spine's files; keep those whose <body> is body matter.
  const docs = new Map();
  const bodyFiles = new Set();
  for (const f of spine) {
    const doc = parseXml(fs.readFileSync(path.join(epub, "text", f), "utf8"));
    const body = find(doc, (e) => e.name === "body");
    docs.set(f, body);
    if (hasType(body, /^bodymatter$/)) bodyFiles.add(f);
  }

  const toc = tocEntries(parseXml(fs.readFileSync(path.join(epub, "toc.xhtml"), "utf8")), bodyFiles);
  /* Where each chapter starts: the element the entry points to, or for
     an entry without a fragment the file's first section. */
  const starts = new Map();
  for (const e of toc) {
    const body = docs.get(e.file);
    if (!body) continue;
    const el = e.frag ? find(body, (x) => x.attrs.id === e.frag) : find(body, (x) => /^(section|article)$/.test(x.name)) || body;
    if (el && !starts.has(el)) starts.set(el, chapterTitle(e));
  }

  const chapters = [];
  let cur = null;
  const push = (...ps) => {
    if (!cur) { cur = { title: "", paragraphs: [] }; chapters.push(cur); }
    for (const p of ps) if (p && p.trim()) cur.paragraphs.push(p.trim());
  };
  const carry = { who: "", left: 0 };

  const block = (n) => {
    if (n.text != null) { const t = lines(n.text).join(" "); if (t) push(t); return; }
    if (starts.has(n)) { cur = { title: starts.get(n), paragraphs: [] }; chapters.push(cur); }
    const name = n.name;
    if (/^h[1-6]$/.test(name) || name === "hgroup") {
      // A chapter's own heading is its title, already in the list.
      const owner = n.parent && (starts.has(n.parent) || (n.parent.name === "header" && starts.has(n.parent.parent)) || (n.parent.name === "hgroup"));
      if (!owner && name !== "hgroup") push(lines(inline(n)).join(" "));
      return;
    }
    if (name === "hr" || name === "img" || name === "figure" || name === "aside" && hasType(n, /note/)) return;
    if (name === "table") {
      const rows = findAll(n, (e) => e.name === "tr");
      const drama = rows.some((tr) => (tr.children || []).some((td) => hasType(td, /persona/)));
      for (const tr of rows) {
        if (drama) push(...dramaRow(tr, carry));
        else push(lines(inline(tr)).join(" ") || "");
      }
      return;
    }
    if (name === "p" || name === "dt" || name === "dd" || (name === "li" && !(n.children || []).some((c) => isEl(c) && /^(p|ol|ul|blockquote)$/.test(c.name)))) {
      const ls = lines(inline(n));
      if (!ls.length) return;
      if (inVerse(n) || ls.length > 1 && (n.children || []).some((c) => c.name === "span")) push(...cutVerse(ls));
      else push(...cutProse(ls.join(" ")));
      return;
    }
    for (const c of n.children || []) block(c);
  };
  for (const f of spine) if (bodyFiles.has(f)) block(docs.get(f));

  const kept = chapters.filter((c) => c.paragraphs.length);
  // Text before the first entry (rare) joins the first chapter.
  if (kept.length && !kept[0].title) kept[0].title = kept[1] ? "Opening" : info.title;
  const book = {
    slug: slug || path.basename(info.url || dir),
    title: typeable(info.title),
    author: typeable(info.authors.join(" and ")),
    year: null,
    chapters: kept.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((text, i) => ({ id: `p${i}`, text })) })),
  };
  book.chapterCount = book.chapters.length;
  book.paragraphCount = book.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
  book.charCount = book.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0);

  // The year the work first appeared, from the colophon ("was published in 1815").
  const colophon = docs.get("colophon.xhtml");
  const y = colophon && plain(colophon).replace(/\s+/g, " ").match(/(?:first )?published in (\d{3,4})/);
  if (y) book.year = y[1];

  const transcriptions = info.sources.filter((u) => /gutenberg|wikisource|fadedpage|shakespeare\.mit|opensourceshakespeare|spoonriveranthology|sacred-texts|perseus|bartleby/.test(u));
  let commit = null;
  try {
    const head = fs.readFileSync(path.join(dir, ".git/HEAD"), "utf8").trim();
    commit = head.startsWith("ref: ") ? fs.readFileSync(path.join(dir, ".git", head.slice(5)), "utf8").trim() : head;
  } catch {}
  book.source = {
    name: "Standard Ebooks",
    url: info.url,
    repository: info.repo,
    commit,
    dedication: "CC0 1.0 Universal Public Domain Dedication",
    dedicationUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    rights: "The text is believed to be in the U.S. public domain; Standard Ebooks dedicates its own work on this edition to the public domain under CC0.",
    translators: info.translators,
    transcriptions,
    pageScans: info.sources.filter((u) => !transcriptions.includes(u)),
    transcribers: info.transcribers,
    producers: info.producers,
    genre: info.genre,
    wordCount: info.wordCount,
    importedAt: new Date().toISOString().slice(0, 10),
  };
  return book;
}

/* ── Command line ────────────────────────────────────────────────────── */

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const slug = opt("--slug");
  const out = opt("--out") || "pilot/standard-ebooks";
  const dir = args[0];
  if (!dir || !fs.existsSync(path.join(dir, "src/epub/content.opf"))) {
    console.error("Give the folder of a cloned Standard Ebooks repository: node scripts/import-standard-ebooks.mjs <dir> [--slug <slug>] [--out <dir>]");
    process.exit(1);
  }
  const book = importBook(dir, { slug });
  fs.mkdirSync(out, { recursive: true });
  const file = path.join(out, `${book.slug}.json`);
  fs.writeFileSync(file, JSON.stringify(book, null, 2) + "\n");
  const odd = new Set();
  for (const c of book.chapters) for (const p of c.paragraphs) for (const ch of p.text) if (ch.charCodeAt(0) > 126 && !/\p{L}/u.test(ch)) odd.add(ch);
  console.log(`${file}: ${book.title}, ${book.author}; ${book.chapterCount} chapters, ${book.paragraphCount} paragraphs, ${book.charCount} characters${odd.size ? `; still untypeable: ${[...odd].join(" ")}` : ""}`);
}
