#!/usr/bin/env node
/* Turn one Standard Ebooks source repository into a library book.

   The owner decided on 7 November 2026 to read every book Standard Ebooks
   (standardebooks.org) has from their edition. This reads one book's
   source, as cloned from github.com/standardebooks/<repo>, and makes the
   same JSON shape scripts/ingest-books.mjs makes from a Project Gutenberg
   text file, plus a "source" block that credits Standard Ebooks and holds
   the word check. notes/standard-ebooks.md has the research and the terms;
   scripts/sync-standard-ebooks.mjs runs this over the whole library.

   Usage (the clone fetches only the text, about 1 MB instead of the
   50 MB a full clone of a book with cover art can be):
     git clone --depth 1 --filter=blob:none --no-checkout \
       https://github.com/standardebooks/jane-austen_emma <dir>
     git -C <dir> sparse-checkout set --no-cone /src/epub/content.opf /src/epub/toc.xhtml '/src/epub/text/*' /src/epub/css/local.css
     git -C <dir> checkout
     node scripts/import-standard-ebooks.mjs <dir> --slug emma --out <dir for the JSON>
         [--only bartleby.xhtml]   one work out of a collection
         [--title "..."]           the title to show

   As a module (other scripts use it; keep these exports steady):
     importBook(dir, { slug, only, title, author })  -> book
     importChecked(dir, opts) -> { book, audit, ok }  (refused if more than
                                 1 word in 2,000 differs from the source)
     writeBook(book, outDir), typeable(text), auditBook, bookWords, wordHash

   The clone is data, never code: this script reads its files and runs
   nothing from it.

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

   TYPOGRAPHY: literature keeps its real dashes, curly quotes and
   accented letters, and the plain key types each of them
   (src/assets/js/engine/plain-keys.js; plans/copy.md, Typography, the
   owner's decisions of November 7, 2026). What no plain key types is
   still made typeable: see typeable() below. Words are compared with the
   source through flatten(), the older, plainer form. */

import { smartQuotes } from "../src/assets/js/util/typeset.js";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { genreFromSE } from "./lib/book-facts.mjs";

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

/* The plainest form of a text: straight quotes, "--", no accents. Used
   to compare a book's words with its source (wordsOf), never stored. */
export function flatten(s) {
  return String(s)
    // Invisible joiners Standard Ebooks sets around dashes and ellipses,
    // the hair space between nested quotes and before an ellipsis,
    // direction marks and invisible maths operators: none has a key, and
    // a hair space typed as a space would put a gap where the book has none.
    .replace(/[⁠​‌‍﻿­ ‎‏⁡-⁤]/g, "")
    // The no-break space after "Mr." and every other wide space.
    .replace(/[  -   　]/g, " ")
    // Dashes: the two- and three-em dashes stand for a name left out
    // ("Miss F⸺", "the ⸻ regiment"); a horizontal bar opens
    // speech in Joyce.
    .replace(/⸻/g, "------").replace(/⸺/g, "----")
    .replace(/[—―]/g, "--")
    .replace(/[‐-–−]/g, "-")
    .replace(/[“”„‟″]/g, "\"")
    .replace(/[‘’‚‛′ʼ]/g, "'")
    // Guillemets as quotes, with the space French sets inside them.
    .replace(/«\s?/g, "\"").replace(/\s?»/g, "\"")
    .replace(/‹\s?/g, "'").replace(/\s?›/g, "'")
    .replace(/…/g, "...")
    // A vertical ellipsis marks lines left out of a quoted poem.
    .replace(/⋮/g, "...")
    .replace(/[ﬀ-ﬆ]/g, (c) => LIGATURES[c] || c)
    // Fractions, as ingest-books.mjs maps them: "1 3/8", never "13/8".
    .replace(/(\d)\s*([¼-¾⅐-⅟])/g, "$1 $2")
    .replace(/[¼-¾⅐-⅟]/g, (f) => f.normalize("NFKC"))
    // Superscript and subscript figures ("H₂O", "10⁸") as plain ones.
    .replace(/[²³¹⁰-₟]/g, (c) => c.normalize("NFKC"))
    .replace(/⁄/g, "/")
    // Marks with a plain form a keyboard has: times (also the crosses of
    // a school report in The Way of All Flesh, with its noughts),
    // division, care of, a full-width pound, a ratio's colon (Plato's
    // "gymnastic : cookery"), an arrow in a chemical formula.
    .replace(/[×✕]/g, "x").replace(/○/g, "o").replace(/÷/g, "/")
    .replace(/℅/g, "c/o").replace(/￡/g, "£")
    .replace(/∶/g, ":").replace(/⟶/g, "-->")
    // The Avenger's transcription sets the long s as an integral sign
    // ("hi∫ arrival"): it is an s.
    .replace(/∫/g, "s")
    // Accents off Latin letters; other scripts (Greek, Hebrew) keep
    // their letters, which the typing page allows.
    .replace(/[ÆæŒœßØøŁłĐđÞþÐðı]/g, (c) => FOLD[c])
    .replace(/[A-Za-zÀ-ɏḀ-ỿ][̀-ͯ]*/g, (c) => c.normalize("NFD").replace(/[̀-ͯ]/g, ""))
    .replace(/[ \t]+/g, " ");
}

/* The text as the library stores it: everything flatten() does to what
   no key types (invisible joiners, wide spaces, ligatures, fractions,
   superscripts, the letters with no plain form), but the dashes, curly
   quotes and accented letters stay, each typed with its plain key. A
   low or reversed quote, a prime and a guillemet become the curly quote
   they stand for. They are set aside before flatten() runs and put back
   after it. */
const KEEP = "\u2014\u2013\u2015\u2012\u2E3A\u2E3B\u201C\u201D\u2018\u2019";
const PUA = 0xE000;
export function typeable(s, opts = {}) {
  let t = String(s).normalize("NFC")
    .replace(/[\u201E\u201F]/g, "\u201C").replace(/\u201A/g, "\u2018").replace(/[\u201B\u02BC]/g, "\u2019")
    .replace(/\u2033/g, "\u201D").replace(/\u2032/g, "\u2019")
    .replace(/\u00AB[\s\u00A0\u202F]?/g, "\u201C").replace(/[\s\u00A0\u202F]?\u00BB/g, "\u201D")
    // A ligature before a small letter is spelled with one capital: Aesop.
    .replace(/\u00C6(?=[a-z])/g, "Ae").replace(/\u0152(?=[a-z])/g, "Oe");
  const kept = [];
  t = t.replace(/[\u2014\u2013\u2015\u2012\u2E3A\u2E3B\u201C\u201D\u2018\u2019]|[\u00C0-\u024F\u1E00-\u1EFF]/g, (c) => {
    if (FOLD[c] || c === "\u00D7" || c === "\u00F7") return c;
    kept.push(c);
    return String.fromCharCode(PUA + Math.min(kept.length - 1, 0x18FF));
  });
  /* A keyboard's own characters stay as flatten() leaves them; the
     set-aside ones come back in order. (More than 6,400 in one string
     would wrap the private-use range; a paragraph is under 600.) */
  let k = 0;
  /* A straight quote the source left (two in all the books) is set
     curly like the rest. */
  /* An ellipsis set with spaces (". . .", Mina Loy's, Babbage's) is
     typed "...", the one form the site uses (check-typed-text). */
  return smartQuotes(flatten(t).replace(/[\uE000-\uF8FF]/g, () => kept[k++] || ""))
    .replace(/(?<!\. )\. \. \.(?! \.)/g, "...")
    // A dash the source spelled with two hyphens ("C-stlew--d" in Esmond)
    // is set as the em dash it is. Only two: a run of four or six is a
    // name left out ("Mr. ----"), which a Project Gutenberg story's text
    // brings here (import-short-stories.mjs) and util/typeset.js sets as
    // the two- or three-em dash.
    .replace(/(?<=[^\s-])--(?=[^\s-])/g, (d) => (opts.hyphenDashes === false ? d : "\u2014"));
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
  // A figure is a picture (a score, a map); its caption goes with it.
  if (n.name === "img" || n.name === "hr" || n.name === "figure") return "";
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

/* A numbered list. Standard Ebooks once wrote the numbers into the
   paragraphs ("1. By Road."); since November 2026 they set such
   paragraphs as an <ol> (in running text <ol class="inline">) and let
   the reader's style sheet draw the numbers, so the number is no longer
   in the text. The
   importer writes it back, as the style sheet shows it: the item's place
   in the list, from the list's start (or the item's own value), in the
   list's type (1, a, A, i, I), then a full stop and a space. The word
   check reads the same number on the source's side (listMark in
   sourceWords), so both lists of words agree. */
const roman = (n) => [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]].reduce((s, [v, r]) => { while (n >= v) { s += r; n -= v; } return s; }, "");
/* The style sheet says which numbers a list shows ("#chapter-62
   ol.inline { list-style-type: upper-roman; }"). readSource reads the
   book's local.css into listStyles; a rule counts when its selector is an
   ol, with its classes and place (:nth-of-type), alone or under elements
   named by their id. */
const LIST_TYPES = { decimal: "1", "lower-roman": "i", "upper-roman": "I", "lower-alpha": "a", "lower-latin": "a", "upper-alpha": "A", "upper-latin": "A" };
let listStyles = [];
/* "n + 4", "-n + 3", "2n+1", "odd", "5": the places an+b names. */
function nth(expr) {
  const e = expr.replace(/\s+/g, "");
  if (e === "odd") return { a: 2, b: 1 };
  if (e === "even") return { a: 2, b: 0 };
  const m = e.match(/^([+-]?\d*)n([+-]\d+)?$/);
  if (m) return { a: m[1] === "" || m[1] === "+" ? 1 : m[1] === "-" ? -1 : parseInt(m[1], 10), b: m[2] ? parseInt(m[2], 10) : 0 };
  return /^\d+$/.test(e) ? { a: 0, b: parseInt(e, 10) } : null;
}
const nthHas = ({ a, b }, k) => (a === 0 ? k === b : (k - b) / a >= 0 && (k - b) % a === 0);
function readListStyles(css) {
  const out = [];
  for (const m of css.replace(/\/\*[\s\S]*?\*\//g, "").matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
    const t = (m[2].match(/list-style-type\s*:\s*([a-z-]+)/) || [])[1];
    if (!t || !LIST_TYPES[t]) continue;
    for (const sel of m[1].split(",")) {
      // Ids above the list, each with its combinator, then the list itself.
      const toks = sel.trim().replace(/\s*>\s*/g, " > ").split(/\s+/);
      const last = (toks.pop() || "").match(/^ol((?:\.[\w-]+)*)(?::nth-of-type\(([^)]*)\))?$/);
      if (!last) continue;
      const of = last[2] != null ? nth(last[2]) : null;
      if (last[2] != null && !of) continue;
      const up = [];
      let child = false, ok = true;
      for (let i = toks.length - 1; i >= 0; i--) {
        if (toks[i] === ">") { child = true; continue; }
        const id = (toks[i].match(/^[a-z]*#([\w-]+)$/) || [])[1];
        if (!id) { ok = false; break; }
        up.push({ id, child }); child = false;
      }
      if (!ok) continue;
      // up[0] is the nearest; its combinator is the one before the list.
      const near = sel.trim().replace(/\s*>\s*/g, " > ").split(/\s+/).slice(-2, -1)[0] === ">";
      if (up.length) up[0].child = near;
      out.push({ up, of, classes: last[1].split(".").slice(1), type: LIST_TYPES[t], weight: up.length * 100 + (of ? 10 : 0) + last[1].split(".").length });
    }
  }
  return out;
}
function listStyleOf(ol) {
  let type = null, best = -1;
  const cls = ((ol.attrs && ol.attrs.class) || "").split(/\s+/);
  const place = ol.parent ? (ol.parent.children || []).filter((c) => c.name === "ol").indexOf(ol) + 1 : 1;
  for (const r of listStyles) {
    if (!r.classes.every((c) => cls.includes(c))) continue;
    if (r.of && !nthHas(r.of, place)) continue;
    let at = ol, ok = true;
    for (const { id, child } of r.up) {
      let p = at.parent;
      if (child) { if (!(p && p.attrs && p.attrs.id === id)) { ok = false; break; } }
      else { while (p && !(p.attrs && p.attrs.id === id)) p = p.parent; if (!p) { ok = false; break; } }
      at = p;
    }
    // A later rule of the same weight wins, as in a style sheet.
    if (ok && r.weight >= best) { best = r.weight; type = r.type; }
  }
  return type;
}
function listMark(li) {
  const ol = li.parent;
  if (!ol || ol.name !== "ol") return "";
  const items = (ol.children || []).filter((c) => c.name === "li");
  const rev = ol.attrs.reversed != null;
  let n = ol.attrs.start != null ? parseInt(ol.attrs.start, 10) : (rev ? items.length : 1);
  for (const it of items) {
    if (it.attrs && it.attrs.value != null) n = parseInt(it.attrs.value, 10);
    if (it === li) break;
    n += rev ? -1 : 1;
  }
  const t = ol.attrs.type || listStyleOf(ol) || "1";
  const s = t === "a" ? String.fromCharCode(96 + n) : t === "A" ? String.fromCharCode(64 + n) : t === "i" ? roman(n) : t === "I" ? roman(n).toUpperCase() : String(n);
  return `${s}. `;
}

function lines(s) {
  return typeable(s.replace(/\s+/g, " "))
    .split(BR).map((l) => l.trim()).filter(Boolean);
}

const ABBR = /\b(?:Mr|Mrs|Messrs|Dr|St|Mt|M|Mme|Mlle|Col|Capt|Gen|Lt|Sgt|Rev|Hon|Prof|Sr|Jr|No|vs|viz|i\.e|e\.g|cf|Co|Esq)\.$/;
/* Nor after an initial ("Captain R. C. Temple") or a page's "p.", for a book that asks:
   the books already here keep the cuts that readers' places count by. */
let initials = false;
export const keepInitials = (on = true) => { initials = on; };
/* A prose paragraph over MAX characters, cut at sentence ends like the
   ingest's chunkParagraphs, but never after a title such as "Mr." (the
   readiness review found that cut in every book alike). */
function cutProse(p) {
  if (p.length <= MAX) return [p];
  const parts = p.split(/(?<=[.!?]["')\]]?)\s+(?=["'(\[]?[A-Z0-9])/);
  const out = [];
  let buf = "";
  for (const s of parts) {
    if (buf && (buf + " " + s).length > MAX && !ABBR.test(buf) && !(initials && /\b(?:[A-Z]|pp?|ch|chap|vol|Vol|cit|sqq?|fig|Fig)\.$/.test(buf))) { out.push(buf); buf = s; }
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

/* An element's lines, block by block: a speech cell may hold a stanza, or
   a <div> with a heading ("Strophe 1") and then the stanza, and each block
   starts a line of its own. */
const BLOCKS = new Set(["p", "div", "header", "footer", "blockquote", "section", "article", "ol", "ul", "li", "table", "tbody", "tr", "td"]);
function blockSegments(el) {
  const kids = el.children || [];
  if (!kids.some((c) => isEl(c) && BLOCKS.has(c.name))) return [lines(inline(el))];
  /* Words set between the blocks (a stage direction before a song) are a
     segment of their own, in their place. */
  const out = [];
  let run = [];
  const flush = () => { if (run.length) { const ls = lines(run.map((n) => inline(n)).join("")); if (ls.length) out.push(ls); run = []; } };
  for (const c of kids) {
    if (isEl(c) && BLOCKS.has(c.name)) { flush(); out.push(...blockSegments(c)); }
    else run.push(c);
  }
  flush();
  return out;
}
function blockLines(el) {
  return blockSegments(el).flat();
}

/* One drama row: a persona cell (or an empty one) and the speech. A
   persona cell can name several speakers, one per line; when it spans as
   many rows as it names speakers, those rows are their lines spoken
   together, in order. */
/* The cell that names who speaks: marked as a persona, or, in a row of
   two or more cells, a first cell that holds marked names ("<b>Ancient</b>
   and <b>Dame</b> together"). The word check passes over it too. */
function isPersonaCell(td) {
  if (!td || !(td.name === "td" || td.name === "th")) return false;
  if (hasType(td, /^z3998:persona$/)) return true;
  const tds = ((td.parent && td.parent.children) || []).filter((c) => c.name === "td" || c.name === "th");
  return tds.length >= 2 && tds[0] === td && !!find(td, (e) => hasType(e, /^z3998:persona$/));
}

function dramaRow(tr, carry) {
  const tds = (tr.children || []).filter((c) => c.name === "td" || c.name === "th");
  if (!tds.length) return [];
  let who = "";
  const personaTd = tds.find(isPersonaCell);
  if (personaTd) {
    const names = lines(inline(personaTd)).map((n) => n.toUpperCase());
    const span = parseInt(personaTd.attrs.rowspan || "1", 10);
    if (span > 1 && names.length === span) { who = names[0]; carry.queue = names.slice(1); carry.who = ""; carry.left = 0; }
    else { who = names.join(", "); carry.who = who; carry.left = span - 1; carry.queue = []; }
  } else if (carry.queue && carry.queue.length) { who = carry.queue.shift(); }
  else if (carry.left > 0) { who = carry.who; carry.left--; }
  if (who) (carry.speakers ||= new Set()).add(who);
  const speech = tds[tds.length - 1] === personaTd ? null : tds[tds.length - 1];
  if (!speech) return [];
  const prefix = who ? `${who}. ` : "";
  const blocks = (speech.children || []).filter((c) => isEl(c) && BLOCKS.has(c.name));
  const verse = isVerse(speech) || inVerse(speech) || blocks.some((b) => isVerse(b) || find(b, isVerse));
  if (verse) {
    const ls = blockLines(speech);
    return ls.length ? cutVerse(ls, prefix) : [];
  }
  const paras = blockSegments(speech).map((ls) => ls.join(" ")).filter(Boolean);
  if (!paras.length) return [];
  paras[0] = prefix + paras[0];
  return paras.flatMap(cutProse);
}

/* ── The book ────────────────────────────────────────────────────────── */

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
const romanToInt = (r) => [...r].reduce((acc, ch, i, a) => acc + (ROMAN[a[i + 1]] > ROMAN[ch] ? -ROMAN[ch] : ROMAN[ch]), 0);

/* "bartleby.xhtml" or "dialogues.xhtml#apology": the part of a collection
   to take, when a book of ours is one work inside one of theirs. */
const splitHref = (h) => { const [file, frag] = String(h).replace(/^text\//, "").split("#"); return { file: /\.xhtml$/.test(file) ? file : `${file}.xhtml`, frag: frag || null }; };

function tocEntries(tocDoc, bodyFiles, only) {
  const nav = find(tocDoc, (e) => e.name === "nav" && hasType(e, /^toc$/));
  const out = [];
  const picks = only ? only.map(splitHref) : null;
  const picked = (file, frag) => picks.some((p) => p.file === file && (!p.frag || p.frag === frag));
  const visit = (ol, trail, inside) => {
    for (const li of (ol.children || []).filter((c) => c.name === "li")) {
      const a = (li.children || []).find((c) => c.name === "a");
      const sub = (li.children || []).find((c) => c.name === "ol");
      if (!a) { if (sub) visit(sub, trail, inside); continue; }
      const { file, frag } = splitHref(a.attrs.href || "");
      const label = typeable(plain(a).replace(/\s+/g, " ").trim());
      /* The half-title page heads the body ("Emma", "Hamlet"): its
         entries are the book's own, and its name is the book's. */
      if (/halftitle/.test(file)) { if (sub) visit(sub, trail, inside); continue; }
      const here = inside || (picks ? picked(file, frag) : true);
      /* A picked entry with parts under it ("The Republic", then "Book I")
         names the book, not its chapters, so it is left out of their titles. */
      const own = picks && !inside && here && sub;
      const inBody = bodyFiles.has(file);
      if (inBody && here) out.push({ file, frag, label, trail: [...trail], own: !!own });
      if (sub) visit(sub, inBody && here && !own ? [...trail, label] : trail, here);
    }
  };
  const top = nav && (nav.children || []).find((c) => c.name === "ol");
  if (top) visit(top, [], false);
  return out;
}

function chapterTitle(e, bookTitle) {
  const fix = (l) => {
    if (/^[IVXLCDM]+\.?$/.test(l)) return `Chapter ${romanToInt(l.replace(".", ""))}`;
    if (/^\d+\.?$/.test(l)) return `Chapter ${parseInt(l, 10)}`;
    // "Stave I: Marley's Ghost" and "Chapter IV: The Pool" are titled by
    // their names, as the library's other books are; a bare "Stave III"
    // keeps its word with the number in figures.
    const m = l.match(/^(?:(?:Chapter|Stave|Letter)\s+)?(?:[IVXLCDM]+|\d+)[.:]\s+(.+)$/);
    if (m) return m[1];
    const w = l.match(/^(Chapter|Stave|Letter)\s+([IVXLCDM]+|\d+)\.?$/);
    if (w) return `${w[1]} ${/\d/.test(w[2]) ? parseInt(w[2], 10) : romanToInt(w[2])}`;
    return l;
  };
  if (e.own) return bookTitle;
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
    language: plain(els("language")[0] || { text: "" }).trim(),
    repo: repo ? repo.attrs.href : null,
  };
}

function headCommit(dir) {
  try {
    const head = fs.readFileSync(path.join(dir, ".git/HEAD"), "utf8").trim();
    if (!head.startsWith("ref: ")) return head;
    const ref = head.slice(5);
    const loose = path.join(dir, ".git", ref);
    if (fs.existsSync(loose)) return fs.readFileSync(loose, "utf8").trim();
    const packed = fs.readFileSync(path.join(dir, ".git/packed-refs"), "utf8").split("\n").find((l) => l.endsWith(" " + ref));
    return packed ? packed.split(" ")[0] : null;
  } catch { return null; }
}

/* Everything importBook and auditBook share: the parsed files, which of
   them are the body, and the part to take. */
function readSource(dir, only) {
  const epub = path.join(dir, "src/epub");
  const css = path.join(epub, "css/local.css");
  listStyles = fs.existsSync(css) ? readListStyles(fs.readFileSync(css, "utf8")) : [];
  const opf = parseXml(fs.readFileSync(path.join(epub, "content.opf"), "utf8"));
  const info = meta(opf);
  const manifest = Object.fromEntries(findAll(opf, (e) => e.name === "item").map((i) => [i.attrs.id, i.attrs.href]));
  const spine = findAll(opf, (e) => e.name === "itemref").map((r) => manifest[r.attrs.idref]).filter(Boolean).map((h) => h.replace(/^text\//, ""));
  const docs = new Map();
  for (const f of spine) {
    const file = path.join(epub, "text", f);
    if (!fs.existsSync(file)) continue;
    docs.set(f, find(parseXml(fs.readFileSync(file, "utf8")), (e) => e.name === "body"));
  }
  /* The body starts at the file the table of contents' landmarks call
     "bodymatter" (else the first file whose <body> says so) and runs to
     the back matter. A file's own type is not enough between them: in a
     book of parts Standard Ebooks marks a chapter's file by its place in
     the part, so The Protestant Ethic's chapters say "frontmatter" though
     they follow Part I. */
  const tocDoc = parseXml(fs.readFileSync(path.join(epub, "toc.xhtml"), "utf8"));
  const landmarks = find(tocDoc, (e) => e.name === "nav" && hasType(e, /^landmarks$/));
  const startA = landmarks && find(landmarks, (e) => e.name === "a" && hasType(e, /^bodymatter$/));
  const startFile = startA ? splitHref(startA.attrs.href || "").file : null;
  const bodyFiles = new Set();
  const typed = (f, t) => docs.get(f) && hasType(docs.get(f), t);
  const start = startFile && spine.includes(startFile) ? spine.indexOf(startFile) : spine.findIndex((f) => typed(f, /^bodymatter$/));
  /* The back matter proper: the files the landmarks name as back matter,
     and the colophon, Uncopyright, endnotes and the like. The body ends
     before the first of them. A file marked back matter before that (an
     afterword between Lavengro's two books) is not the text either. */
  const backA = landmarks ? findAll(landmarks, (e) => e.name === "a" && hasType(e, /^backmatter$/)).map((a) => splitHref(a.attrs.href || "").file) : [];
  const BACK_FILE = /^(endnotes|colophon|uncopyright|loi|glossary|bibliography|index)(-\d+)?\.xhtml$/;
  let end = spine.length - 1;
  if (start >= 0) for (let i = start + 1; i < spine.length; i++) if (backA.includes(spine[i]) || BACK_FILE.test(spine[i])) { end = i - 1; break; }
  if (start >= 0) {
    /* Between them, a file marked front matter that is a preface, a
       foreword, an introduction, an epigraph or the like is left out
       (The Romany Rye's foreword); one marked front matter that is a
       chapter (The Protestant Ethic's, marked by their place in a part)
       is the text, and so is a file marked neither (Synge's plays). */
    const NOT_TEXT = /^(preface|foreword|introduction|epigraph|dedication|acknowledgments|halftitlepage|titlepage|imprint|toc|loi|z3998:publisher-note|z3998:editorial-note|z3998:translator-note)$/;
    for (let i = start; i <= end; i++) {
      const f = spine[i];
      if (!docs.get(f) || typed(f, /^backmatter$/)) continue;
      if (typed(f, /^frontmatter$/)) {
        const sec = find(docs.get(f), (e) => /^(section|article|nav)$/.test(e.name));
        if (!sec || hasType(sec, NOT_TEXT)) continue;
      }
      bodyFiles.add(f);
    }
  } else {
    /* A book with no body marked at all (Shaw's Short Plays): every file
       that is not marked front or back matter. */
    for (const f of spine) if (docs.get(f) && !typed(f, /^(frontmatter|backmatter)$/)) bodyFiles.add(f);
  }
  const toc = tocEntries(tocDoc, bodyFiles, only);
  /* The roots to read, in reading order: every body file; or, for a work
     taken out of a collection, the picked elements and every file that a
     table of contents entry under them points to (a part's chapters are
     often files of their own). */
  const roots = [];
  if (only) {
    const picks = only.map(splitHref);
    for (const p of picks) {
      if (!docs.get(p.file)) throw new Error(`${dir}: there is no ${p.file} in the spine`);
      if (p.frag && !find(docs.get(p.file), (x) => x.attrs.id === p.frag)) throw new Error(`${dir}: there is no #${p.frag} in ${p.file}`);
    }
    const files = new Set(toc.map((e) => e.file));
    for (const f of spine) {
      const fragPicks = picks.filter((p) => p.file === f && p.frag);
      if (fragPicks.length) for (const p of fragPicks) roots.push(find(docs.get(f), (x) => x.attrs.id === p.frag));
      else if (files.has(f) || picks.some((p) => p.file === f)) roots.push(docs.get(f));
    }
  } else for (const f of spine) if (bodyFiles.has(f)) roots.push(docs.get(f));
  return { info, spine, docs, bodyFiles, roots, toc };
}

export function colophonYear(colophon) {
  if (!colophon) return 0;
  const t = plain(colophon).replace(/\s+/g, " ");
  const at = t.search(/\b(?:was|were|is thought to have been|are thought to have been)\b/);
  if (at < 0) return 0;
  const sentence = t.slice(at).split(/\. (?=[A-Z])| It was translated| This ebook/)[0];
  const m = sentence.match(/\b(\d{1,4})\b(?!\s*(?:st|nd|rd|th)\b)/);
  if (!m) return 0;
  return /\bB\.?C\.?(?:E\.?)?\b/.test(sentence) ? -Number(m[1]) : Number(m[1]);
}

/* importBook(dir, options) reads a cloned Standard Ebooks repository and
   returns a library book. Options:
     slug    the book's address on our site (default: the last part of
             its Standard Ebooks address)
     only    ["bartleby.xhtml"] or ["dialogues.xhtml#apology"]: take one
             work out of a collection; its chapters come from the table
             of contents entries at and under the picked ones
     title   the title to show (default: theirs, or for a work taken out
             of a collection, its table of contents entry)
     author  the author to show (default: theirs) */
/* Colophons that give the wrong first year (found while reviewing
   release 273): the slug and the year the work first appeared. */
export const YEAR_FIX = { "right-ho-jeeves": 1934 };

export function importBook(dir, { slug, only, title, author } = {}) {
  const { info, docs, roots, toc } = readSource(dir, only);
  const bookTitle = typeable(title || (only && toc.length && (toc.find((e) => e.own) || toc.length === 1) ? (toc.find((e) => e.own) || toc[0]).label : info.title));

  /* Where each chapter starts: the element the entry points to, or for
     an entry without a fragment the file's first section. */
  const starts = new Map();
  for (const e of toc) {
    const body = docs.get(e.file);
    if (!body) continue;
    const el = e.frag ? find(body, (x) => x.attrs.id === e.frag) : find(body, (x) => /^(section|article)$/.test(x.name)) || body;
    if (el && !starts.has(el)) starts.set(el, chapterTitle(e, bookTitle));
  }

  const chapters = [];
  let cur = null;
  const push = (...ps) => {
    if (!cur) { cur = { title: "", paragraphs: [] }; chapters.push(cur); }
    for (const p of ps) if (p && p.trim()) cur.paragraphs.push(p.trim());
  };
  const carry = { who: "", left: 0 };
  let mark = "";

  const block = (n) => {
    if (n.text != null) { const t = lines(n.text).join(" "); if (t) push(t); return; }
    if (starts.has(n)) { cur = { title: starts.get(n), paragraphs: [] }; chapters.push(cur); }
    const name = n.name;
    if (/^h[1-6]$/.test(name) || name === "hgroup") {
      // A chapter's own heading is its title, already in the list.
      const owner = n.parent && (starts.has(n.parent) || (n.parent.name === "header" && starts.has(n.parent.parent)) || (n.parent.name === "hgroup") || roots.includes(n.parent));
      if (!owner && name !== "hgroup") push(lines(inline(n)).join(" "));
      return;
    }
    if (name === "hr" || name === "img" || name === "figure" || name === "aside" && hasType(n, /note/)) return;
    if (name === "table") {
      const rows = findAll(n, (e) => e.name === "tr");
      const drama = rows.some((tr) => (tr.children || []).some(isPersonaCell));
      // A table's caption ("Note on the regulation of my household expenses") is its first line.
      const caption = (n.children || []).find((c) => c.name === "caption");
      if (caption) push(lines(inline(caption)).join(" "));
      for (const tr of rows) {
        if (drama) push(...dramaRow(tr, carry));
        else push(lines(inline(tr)).join(" ") || "");
      }
      return;
    }
    // A list item or a definition is a paragraph, unless it holds blocks of
    // its own (a dictionary entry with a dialogue in it), which are read as blocks.
    if (name === "li") mark = listMark(n) || mark;
    if (name === "p" || (/^(li|dt|dd)$/.test(name) && !(n.children || []).some((c) => isEl(c) && /^(p|div|ol|ul|dl|blockquote|table|section|figure)$/.test(c.name)))) {
      const ls = lines(inline(n));
      if (!ls.length) return;
      // The number of a list's item goes before its first paragraph.
      if (mark) { ls[0] = mark + ls[0]; mark = ""; }
      if (inVerse(n) || ls.length > 1 && (n.children || []).some((c) => c.name === "span")) push(...cutVerse(ls));
      else push(...cutProse(ls.join(" ")));
      return;
    }
    for (const c of n.children || []) block(c);
  };
  for (const r of roots) block(r);

  const kept = chapters.filter((c) => c.paragraphs.length);
  // Text before the first entry (rare) joins the first chapter.
  if (kept.length && !kept[0].title) kept[0].title = kept[1] ? "Opening" : bookTitle;
  const book = {
    slug: slug || path.basename(info.url || dir),
    title: bookTitle,
    author: typeable(author || info.authors.join(" and ")),
    year: null,
    chapters: kept.map((c) => ({ title: c.title, paragraphs: c.paragraphs.map((text, i) => ({ id: `p${i}`, text })) })),
  };
  book.chapterCount = book.chapters.length;
  book.paragraphCount = book.chapters.reduce((n, c) => n + c.paragraphs.length, 0);
  book.charCount = book.chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.text.length, 0), 0);

  /* The year the work first appeared, from the colophon's first sentence
     ("Emma was published in 1815 by Jane Austen.", "Antigone was written
     circa 441 BCE by Sophocles."): "1815", or "441 BCE", and as a number
     for the library's era filter; and the library's genre from their
     schema:genre tags (scripts/lib/book-facts.mjs). */
  const year = colophonYear(docs.get("colophon.xhtml"));
  if (year) { book.year = year > 0 ? String(year) : `${-year} BCE`; book.pubYear = year; }
  /* A colophon that gives the wrong year (src/_data/bookMeta.js keeps the
     right one for the pages). */
  if (Object.hasOwn(YEAR_FIX, book.slug)) { book.year = String(YEAR_FIX[book.slug]); book.pubYear = YEAR_FIX[book.slug]; }
  book.genre = genreFromSE(info.genre);

  const transcriptions = info.sources.filter((u) => /gutenberg|wikisource|fadedpage|shakespeare\.mit|opensourceshakespeare|spoonriveranthology|sacred-texts|perseus|bartleby|gutenberg\.net\.au|gutenberg\.ca/.test(u));
  book.source = {
    name: "Standard Ebooks",
    url: info.url,
    title: typeable(info.title),
    repository: info.repo,
    commit: headCommit(dir),
    only: only || undefined,
    dedication: "CC0 1.0 Universal Public Domain Dedication",
    dedicationUrl: "https://creativecommons.org/publicdomain/zero/1.0/",
    rights: "The text is believed to be in the U.S. public domain; Standard Ebooks dedicates its own work on this edition to the public domain under CC0.",
    translators: info.translators.map(typeable),
    transcriptions,
    pageScans: info.sources.filter((u) => !transcriptions.includes(u)),
    transcribers: info.transcribers.map(typeable),
    producers: info.producers.map(typeable),
    genre: info.genre.map(typeable),
    wordCount: info.wordCount,
    language: info.language,
    /* The speakers set before speeches ("HAMLET. "), which the word check
       leaves out on both sides: a name is written once in the source for
       lines spoken together, and before each of them here. */
    speakers: carry.speakers ? [...carry.speakers].sort() : undefined,
  };
  return book;
}

/* ── The check: every word of the source, in order ─────────────────────
   Read independently of the paragraph rules above: every text node of the
   body matter (or of the picked part), less headings, note references
   and figures, through the same typography folds. Then the book's words
   are walked against it. A run of words in one and not the other is
   counted; anything over a few words is a real loss or gain. */

const INLINE = new Set(["span", "i", "em", "b", "strong", "abbr", "a", "sup", "sub", "small", "cite", "code", "q", "var", "time", "u", "s", "mark", "dfn", "bdi", "bdo", "data", "kbd", "samp",
  // MathML, set inline in a sentence (Babbage's "a·10⁵⁰ + b").
  "math", "mi", "mn", "mo", "ms", "mtext", "mrow", "msup", "msub", "msubsup", "mfrac", "msqrt", "mroot", "mover", "munder", "munderover", "mfenced", "mspace", "mstyle", "semantics", "annotation"]);

export const wordsOf = (s) => flatten(s).toLowerCase().match(/[a-z0-9]+/g) || [];

function sourceWords(dir, only) {
  const { roots } = readSource(dir, only);
  const out = [];
  const walk = (n) => {
    if (n.text != null) { out.push(n.text); return; }
    if (/^h[1-6]$/.test(n.name) || n.name === "hgroup" || n.name === "figure" || n.name === "img" || hasType(n, /noteref/)) return;
    if (n.name === "aside" && hasType(n, /note/)) return;
    if (isPersonaCell(n)) { out.push(" "); return; }
    if (n.name === "li") out.push(" ", listMark(n));
    for (const c of n.children || []) walk(c);
    // A word may end inside an inline element ("un<i>moral</i>"), so only
    // blocks and line breaks part words.
    if (!INLINE.has(n.name)) out.push(" ");
  };
  for (const r of roots) walk(r);
  return wordsOf(out.join(""));
}

export function bookWords(book) {
  const names = ((book.source && book.source.speakers) || []).map((n) => `${n}. `).sort((x, y) => y.length - x.length);
  const bare = (t) => { for (const n of names) if (t.startsWith(n)) return t.slice(n.length); return t; };
  return wordsOf(book.chapters.map((c) => c.paragraphs.map((p) => bare(p.text)).join(" ")).join(" "));
}

/* Walk two word lists; on a mismatch, find the nearest point where five
   words agree again and count what was skipped on each side. */
export function compareWords(src, ours, look = 400) {
  let i = 0, j = 0;
  const missing = [], extra = [];
  const agree = (a, b) => { for (let k = 0; k < 5; k++) { if (a + k >= src.length || b + k >= ours.length) return a + k >= src.length && b + k >= ours.length; if (src[a + k] !== ours[b + k]) return false; } return true; };
  while (i < src.length || j < ours.length) {
    if (i < src.length && j < ours.length && src[i] === ours[j]) { i++; j++; continue; }
    let found = null;
    for (let d = 1; d <= look && !found; d++) {
      for (let a = 0; a <= d; a++) {
        const b = d - a;
        if (agree(i + a, j + b)) { found = [a, b]; break; }
      }
    }
    if (!found) found = [src.length - i, ours.length - j];
    if (found[0]) missing.push(src.slice(i, i + found[0]).join(" "));
    if (found[1]) extra.push(ours.slice(j, j + found[1]).join(" "));
    i += found[0]; j += found[1];
  }
  const n = (runs) => runs.reduce((k, r) => k + r.split(" ").length, 0);
  return { sourceWords: src.length, bookWords: ours.length, missingWords: n(missing), extraWords: n(extra), missing, extra };
}

export function auditBook(dir, book, { only } = {}) {
  return compareWords(sourceWords(dir, only), bookWords(book));
}

/* A fingerprint of the book's words, so a gate can tell the words are
   still the ones that were checked against the source. */
export function wordHash(book, words = bookWords(book)) {
  return crypto.createHash("sha256").update(words.join(" ")).digest("hex").slice(0, 16);
}

/* Import, check and stamp one book. The audit goes into the book's source
   block; a book whose words differ from the source by more than a few is
   refused rather than written. */
export function importChecked(dir, opts = {}) {
  const book = importBook(dir, opts);
  const a = auditBook(dir, book, opts);
  const limit = Math.max(3, Math.round(a.sourceWords * 0.0005));
  book.source.check = { sourceWords: a.sourceWords, bookWords: a.bookWords, missingWords: a.missingWords, extraWords: a.extraWords, hash: wordHash(book) };
  const ok = a.missingWords <= limit && a.extraWords <= limit && book.chapters.length > 0;
  return { book, audit: a, ok, limit };
}

export function writeBook(book, outDir, { pretty = false } = {}) {
  fs.mkdirSync(outDir, { recursive: true });
  const file = path.join(outDir, `${book.slug}.json`);
  fs.writeFileSync(file, pretty ? JSON.stringify(book, null, 2) + "\n" : JSON.stringify(book) + "\n");
  return file;
}

/* ── Command line ────────────────────────────────────────────────────── */

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  const opt = (k) => { const i = args.indexOf(k); return i >= 0 ? args.splice(i, 2)[1] : null; };
  const slug = opt("--slug");
  const out = opt("--out");
  const only = opt("--only");
  const title = opt("--title");
  const dir = args[0];
  if (!dir || !out || !fs.existsSync(path.join(dir, "src/epub/content.opf"))) {
    console.error("Give the folder of a cloned Standard Ebooks repository: node scripts/import-standard-ebooks.mjs <dir> --out <dir> [--slug <slug>] [--only <file.xhtml[#id]>,...] [--title <title>]");
    process.exit(1);
  }
  const { book, audit, ok, limit } = importChecked(dir, { slug, only: only ? only.split(",") : undefined, title });
  const odd = new Set();
  for (const c of book.chapters) for (const p of c.paragraphs) for (const ch of p.text) if (ch.charCodeAt(0) > 126 && !/\p{L}/u.test(ch)) odd.add(ch);
  console.log(`${book.slug}: ${book.title}, ${book.author}; ${book.chapterCount} chapters, ${book.paragraphCount} paragraphs; words ${audit.bookWords} of ${audit.sourceWords}, ${audit.missingWords} missing, ${audit.extraWords} extra${odd.size ? `; untypeable: ${[...odd].join(" ")}` : ""}`);
  for (const r of audit.missing.slice(0, 5)) console.log(`  missing: ${r.slice(0, 120)}`);
  for (const r of audit.extra.slice(0, 5)) console.log(`  extra:   ${r.slice(0, 120)}`);
  if (!ok) { console.error(`  refused: more than ${limit} words differ from the source`); process.exit(2); }
  console.log(`  wrote ${writeBook(book, out)}`);
}
