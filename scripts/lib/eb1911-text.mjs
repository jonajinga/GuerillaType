/* A 1911 encyclopedia article, as Wikisource renders it, made into
   text to read and type (release 264; scripts/import-eb1911.mjs;
   notes/eb1911.md).

   In: the HTML Wikisource's parser writes for one article. Out:
     { title, by, volume, page, quality, chars, leftChars, left,
       chapters: [{ title, paragraphs: [text, ...] }] }
   where `by` is the contributor Wikisource credits, `volume` and `page`
   where the article begins in print, `quality` the lowest proofreading
   level of its printed pages (3 proofread, 4 validated), `chars` the
   length of its text and `leftChars` the length of what was left out
   (tables, figures and formulas), with `left` counting each kind.

   What is kept is the article's own words and punctuation, as printed:
   its capitals ("ABBEY (Lat. abbatia ...)"), its curly quotation marks
   and dashes (the plain keys type them, engine/plain-keys.js), its
   abbreviations ("&c."), words in other alphabets (passed over while
   typing, as Wikipedia's are), and the initials that sign it.

   What is left out, because no one can type it, or because it is the
   transcription's and not the encyclopedia's:
     tables        tables of figures, counted in `leftChars`
     figures       pictures and their captions, counted
     formulas      mathematics set as a formula, counted, and a
                   paragraph left with no letter or figure a keyboard
                   types (a line all in Greek), counted with them
     footnotes     the marks that point to footnotes, and the notes
     Wikisource    its header, page numbers, links to other works and
                   anything it marks as not for export
   A fraction set as one sign (3 and a half) is written "3 1/2", which a
   keyboard types. A space of any width is a space.

   A margin note (a shoulder heading) is left out of the text; at the
   start of a paragraph it names the section that begins there, as a
   run-in heading does (release 274: release 264 ran it into the
   sentence beside it).

   Sections: the encyclopedia heads a section in two ways, a heading on
   a line of its own, and a run-in heading in italics at the start of a
   paragraph ("Area and Population.—The following ..."). Each starts a
   section, its heading the section's name; a heading line is the name
   and is not typed, a run-in heading stays in its paragraph as printed.
   A section shorter than MIN_SECTION runs on into the next, so each is
   worth sitting down to; an article with no headings and more than
   PART_CHARS and a half of text is typed in parts of about PART_CHARS,
   at paragraph ends. */

import { parseDocument } from "htmlparser2";

export const MIN_SECTION = 3000;
/* A letter or a figure a keyboard types, accented Latin letters included. */
export const TYPEABLE = /[A-Za-z0-9\u00C0-\u024F]/;
export const PART_CHARS = 8000;
/* Signs of a formula set on a line of its own. */
export const FORMULA_LINE = /[=＝+∫√≯≮≤≥·×÷∑^]| − |\/\s*[(√]/;

/* The articles of one rendered batch, by their place in it. */
export function splitBatch(html, n) {
  const parts = String(html).split(/<div class="gt-art" data-n="(\d+)">/);
  const out = new Array(n).fill(null);
  for (let i = 1; i < parts.length; i += 2) {
    const k = Number(parts[i]);
    if (k >= 0 && k < n) out[k] = parts[i + 1];
  }
  return out;
}

const cls = (el) => ` ${((el.attribs && el.attribs.class) || "").replace(/\s+/g, " ")} `;
const has = (el, c) => cls(el).includes(` ${c} `);
const BLOCK = new Set(["p", "div", "blockquote", "li", "dd", "dt", "h1", "h2", "h3", "h4", "h5", "h6", "ul", "ol", "dl", "center", "section"]);
const HEAD = new Set(["h1", "h2", "h3", "h4", "h5", "h6"]);

const walkAll = (n, f) => { f(n); for (const c of n.children || []) walkAll(c, f); };
/* Plain text of a node, everything in it, for measuring what is left. */
function allText(n) {
  if (n.type === "text") return n.data;
  if (n.name === "style" || n.name === "script") return "";
  return (n.children || []).map(allText).join("");
}
const measure = (n) => allText(n).replace(/\s+/g, " ").trim().length;

/* Skipped outright: not the encyclopedia's words. */
function skipped(el) {
  const n = el.name;
  if (n === "style" || n === "script" || n === "link" || n === "meta") return true;
  return / (ws-noexport|noprint|pagenum|ws-pagenum|reference|references|reflist|mw-references-wrap|mw-cite-backlink|error|ws-header|wst-header|similar|wst-pagebreak|mw-editsection|sr-only) /.test(cls(el));
}
const isTable = (el) => el.name === "table";
const isFigure = (el) => el.name === "figure" || el.name === "img" || / (mw-file-description|thumb|img-floatright|img-floatleft|gallery) /.test(cls(el));
/* A margin note (the encyclopedia's shoulder headings, "Santa Laura,
   Mount Athos."), printed beside the text and not in it: Wikisource
   sets it as a floated span, and the download's renderer marks it
   (scripts/lib/eb1911-wiki.mjs). Release 274. */
const isShoulder = (el) => el.name === "span" && (has(el, "gt-shoulder") || (/float:\s*(left|right)/.test((el.attribs && el.attribs.style) || "") && /font-style:\s*italic/.test((el.attribs && el.attribs.style) || "") && /width:/.test((el.attribs && el.attribs.style) || "")));
const isMath = (el) => el.name === "math" || / (mwe-math-element|mwe-math-fallback-image-inline|mwe-math-fallback-image-display) /.test(cls(el));

/* The article from its rendered HTML, or null when it holds no text. */
export function articleFromHtml(title, html) {
  if (!html) return null;
  const doc = parseDocument(String(html), { decodeEntities: true });
  /* What Wikisource credits and where the article stands in print. */
  let by = "", volume = 0, page = 0, quality = 4, pages = 0;
  walkAll(doc, (n) => {
    if (n.type !== "tag") return;
    if (!by && has(n, "contributor-text")) {
      walkAll(n, (x) => { if (!by && x.name === "a" && /^Author:/.test((x.attribs || {}).title || "")) by = allText(x).replace(/\s+/g, " ").trim(); });
    }
    if (has(n, "ws-pagenum") && n.attribs["data-page-quality"] != null) {
      pages++;
      quality = Math.min(quality, Number(n.attribs["data-page-quality"]) || 0);
      if (!volume) {
        const m = /Volume (\d+)\.djvu/.exec(n.attribs["data-page-name"] || "");
        if (m) { volume = Number(m[1]); page = Number(n.attribs["data-page-number"]) || 0; }
      }
    }
  });
  if (!pages) quality = 0;

  /* The blocks of text, in order. */
  const blocks = [];
  const left = { tables: 0, figures: 0, formulas: 0 };
  let leftChars = 0;
  let cur = null;
  const open = (kind = "p") => { if (!cur) cur = { kind, parts: [], runIn: null, first: true, centered: false }; };
  const flush = () => {
    if (cur) {
      const text = tidy(cur.parts.join(""), cur.kind === "poem");
      /* A paragraph with no letter or figure a keyboard types (what a
         formula left, a line all in Greek) would be a run with nothing
         to type: it goes, counted with the formulas. */
      if (text && !TYPEABLE.test(text)) { left.formulas++; leftChars += text.length; }
      else if (text) blocks.push({ kind: cur.kind, text, runIn: cur.runIn, centered: cur.centered });
    }
    cur = null;
  };
  const put = (s) => {
    open();
    cur.parts.push(s);
    if (/\S/.test(s)) cur.first = false;
  };
  const sofar = () => (cur ? cur.parts.join("") : "");
  /* The text right after an element, a few characters of it. */
  const nextText = (n) => {
    let s = n.next, out = "";
    while (s && out.length < 6) { out += s.type === "text" ? s.data : allText(s); s = s.next; }
    return out;
  };
  const textOfClass = (n, c) => { let out = ""; walkAll(n, (x) => { if (x.type === "tag" && has(x, c)) out += allText(x); }); return out.trim(); };

  function walk(n, inPoem) {
    if (n.type === "text") { put(inPoem ? n.data : n.data.replace(/\n/g, " ")); return; }
    if (n.type !== "tag") return;
    if (skipped(n)) return;
    if (isTable(n)) { flush(); left.tables++; leftChars += measure(n); return; }
    if (isFigure(n)) { left.figures++; leftChars += measure(n); return; }
    if (isMath(n)) { left.formulas++; leftChars += Math.max(1, measure(n)); put(" "); return; }
    /* A margin note is not typed. At the start of a paragraph it names
       the section that begins there, as a run-in heading does. */
    if (isShoulder(n)) {
      const t = allText(n).replace(/\s+/g, " ").trim().replace(/[.:]$/, "");
      if (t && cur && cur.first && cur.kind === "p" && !cur.runIn) cur.runIn = t;
      else if (t && !cur) { open(); cur.runIn = t; }
      return;
    }
    if (has(n, "sfrac")) {
      const num = textOfClass(n, "num"), den = textOfClass(n, "den");
      if (num && den) put(`${/\d$/.test(sofar()) ? " " : ""}${num}/${den}`);
      return;
    }
    if (n.name === "br") { put(inPoem ? "\n" : " "); return; }
    const poem = inPoem || has(n, "poem");
    if (BLOCK.has(n.name)) {
      flush();
      open(HEAD.has(n.name) ? "head" : poem ? "poem" : "p");
      if (has(n, "wst-center") || has(n, "wst-block-center") || n.name === "center" || /text-align:\s*center/.test((n.attribs && n.attribs.style) || "")) cur.centered = true;
      for (const c of n.children || []) walk(c, poem);
      flush();
      return;
    }
    /* A run-in heading: italics before any other word of the paragraph,
       followed by a full stop and a dash. */
    if (n.name === "i" && cur && cur.first && cur.kind === "p" && !cur.runIn) {
      const t = allText(n).replace(/\s+/g, " ").trim();
      if (t && t.length <= 60 && /^\s*[.:]?\s*—/.test(nextText(n))) cur.runIn = t.replace(/[.:]$/, "");
    }
    for (const c of n.children || []) walk(c, poem);
  }

  const roots = [];
  walkAll(doc, (n) => { if (n.type === "tag" && has(n, "prp-pages-output")) roots.push(n); });
  if (!roots.length) return null;
  for (const r of roots) { for (const c of r.children || []) walk(c, false); flush(); }

  /* Headings and paragraphs. A heading element is a heading, and so is
     a short centered line after the article's first paragraph that is
     not a sentence. */
  const items = [];
  for (const b of blocks) {
    const short = b.text.length <= 70 && !/[.;:,?!]\s+\S/.test(b.text.replace(/\b[A-Za-z]{1,4}\.\s/g, ""));
    /* A centered line that is a formula (an "=" or a sign of
       mathematics in it) is not a heading (release 274: Mechanics had
       sections named "R2 = X2 + Y2 + Z2"); it is typed as a paragraph. */
    if (items.some((x) => x.text) && (b.kind === "head" || (b.centered && short && !FORMULA_LINE.test(b.text)))) { const h = b.text.replace(/[.:]$/, "").trim(); if (h) items.push({ head: h }); }
    else items.push({ text: b.text, runIn: b.runIn });
  }
  /* Sections, each at least MIN_SECTION long, or the rest. */
  const sections = [];
  let sec = { title: "", paragraphs: [], chars: 0 };
  const startSection = (name) => {
    if (sec.chars < MIN_SECTION) return;
    sections.push(sec);
    sec = { title: name, paragraphs: [], chars: 0 };
  };
  for (const it of items) {
    if (it.head) { startSection(it.head); continue; }
    if (it.runIn) startSection(it.runIn);
    sec.paragraphs.push(it.text);
    sec.chars += it.text.length;
  }
  if (sec.paragraphs.length) sections.push(sec);
  if (!sections.length) return null;
  /* A last section of under half that joins the one before. */
  if (sections.length > 1 && sections[sections.length - 1].chars < MIN_SECTION / 2) {
    const last = sections.pop();
    sections[sections.length - 1].paragraphs.push(...last.paragraphs);
    sections[sections.length - 1].chars += last.chars;
  }
  let chapters = sections.map((s, i) => ({ title: i === 0 ? "" : s.title, paragraphs: s.paragraphs }));
  const chars = chapters.reduce((n, c) => n + c.paragraphs.reduce((m, p) => m + p.length, 0), 0);
  if (chapters.length === 1 && chars > PART_CHARS * 1.5) {
    /* No headings: parts of about PART_CHARS. */
    const parts = Math.round(chars / PART_CHARS);
    const each = chars / parts;
    const out = [];
    let c = [], n = 0;
    for (const p of chapters[0].paragraphs) {
      if (c.length && n >= each * (out.length + 1) && out.length < parts - 1) { out.push(c); c = []; }
      c.push(p);
      n += p.length;
    }
    out.push(c);
    chapters = out.map((paragraphs, i) => ({ title: `Part ${i + 1}`, paragraphs }));
  } else if (chapters.length > 1) {
    chapters[0].title = "Opening";
  }
  return { title, by, volume, page, quality, chars, leftChars, left, chapters };
}

/* One paragraph's text, made plain for a keyboard without changing a
   word: spaces of every width are one space, the invisible joins go,
   and what the left-out marks leave behind ("( )", a space before a
   comma) is tidied. */
export function tidy(s, poem = false) {
  let t = String(s)
    .replace(/[\u200b\u200c\u200d\u2060\ufeff\u00ad]/g, "")
    .replace(/[\u00a0\u2002-\u200a\u202f\u205f]/g, " ");
  if (poem) t = t.split("\n").map((l) => l.replace(/[ \t]+/g, " ").trim()).filter(Boolean).join("\n");
  else t = t.replace(/\s+/g, " ");
  return t.replace(/\(\s*\)/g, "").replace(/\[\s*\]/g, "")
    .replace(/ +([,.;:!?)\]])/g, "$1")
    .replace(/([(\[‘“]) +/g, "$1")
    .replace(/ {2,}/g, " ")
    .trim();
}
