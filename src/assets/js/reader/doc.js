/* What the reader shows, built from the very text the practice page
   types (the owner's request of 2 November 2026: read mode).

   A text to read is a list of paragraphs, each made of parts: one part
   for a paragraph of prose, one per line for a stanza of a poem. Every
   part carries `start`, where it begins in the target the practice page
   types (engine/piece-target.js), so Type this book can name the very
   character to start from, and the practice page's Read can find the
   paragraph the cursor is in. The offsets go through the same cut the
   resume spot uses (engine/resume-spot.js, sliceTarget), so the two
   pages cannot disagree about where a paragraph starts.

   No DOM here, and nothing but piece-target.js, book-structure.js and
   moral-credit.js: scripts/check-read-mode.mjs imports this in node. */

import { poemToLines, parableParts, workName, quoteToTarget } from "../engine/piece-target.js";
import { moralCredit } from "../engine/moral-credit.js";
import { PARAS_PER_PAGE, pageStarts, pageOf, isCustomBookSlug } from "../engine/book-structure.js";

/* The target the practice page types for an item opened by its id
   (practice-boot.js buildText, the pinned branches). */
export function itemTarget(kind, item) {
  if (!item) return "";
  if (kind === "poem") return poemToLines(item.text);
  if (kind === "parable") return parableParts(item.text, item.moral);
  if (kind === "quote") return quoteToTarget(item.text);
  return String(item.text || "");
}

const BLANK = /\n[ \t]*\n+/;

/* Paragraphs from a target: an array is joined with one typed
   character between elements; a blank line inside an element (a
   parable written in paragraphs) starts another paragraph to read. */
function proseParas(target) {
  const list = Array.isArray(target) ? target.map(String) : [String(target || "")];
  const out = [];
  let base = 0;
  list.forEach((el, i) => {
    let from = 0;
    for (const chunk of el.split(BLANK)) {
      const at = el.indexOf(chunk, from);
      from = at + chunk.length;
      const text = chunk.trim();
      if (text) out.push({ parts: [{ text, start: base + at + chunk.indexOf(text) }], el: i });
    }
    base += el.length + 1;
  });
  return out;
}

/* A poem's stanzas: the lines of the target, grouped where the source
   has a blank line. poemToLines keeps every line that is not blank, in
   order, so the n-th such line of the source is the n-th of the target. */
function poemStanzas(source, lines) {
  const starts = [];
  let acc = 0;
  for (const l of lines) { starts.push(acc); acc += l.length + 1; }
  const out = [];
  let cur = null, n = 0;
  for (const raw of String(source || "").replace(/\r\n?/g, "\n").split("\n")) {
    if (!raw.trim()) { cur = null; continue; }
    if (n >= lines.length) break;
    if (!cur) { cur = { parts: [] }; out.push(cur); }
    cur.parts.push({ text: lines[n], start: starts[n] });
    n++;
  }
  /* Lines the source did not account for (it cannot happen while both
     come from the same text) still show, in one last stanza. */
  if (n < lines.length) out.push({ parts: lines.slice(n).map((text, i) => ({ text, start: starts[n + i] })) });
  return out;
}

/* The document for a quote, idiom, poem or parable. `target` is what the
   practice page types (itemTarget, or the run's own target, which for a
   quote picked by length is tidied); `item` is the record in /data/. */
export function itemDoc(kind, item, target) {
  const t = target != null ? target : itemTarget(kind, item);
  const doc = { kind, id: item && item.id, title: "", byline: "", note: "", paras: [], target: t };
  if (!item) return doc;
  const by = (...xs) => xs.filter((x) => x !== undefined && x !== null && x !== "").join(" · ");
  /* The byline names the work, not its credit (workName): the reader is
     for reading, and the piece's own page, one link back, has the credit. */
  if (kind === "poem") {
    doc.title = item.title || "";
    doc.byline = by(item.author, item.year, workName(item.source));
    doc.paras = poemStanzas(item.text, Array.isArray(t) ? t : poemToLines(String(t)));
    doc.unit = "stanza";
  } else if (kind === "parable") {
    doc.title = item.title || "";
    /* A moral that is not the text's own edition's is credited on the
       same line as the work. */
    doc.byline = by(workName(item.source), moralCredit(item));
    doc.paras = proseParas(t);
    /* The moral is the last element of the target when there is one. */
    if (item.moral && Array.isArray(t)) for (const p of doc.paras) if (p.el === t.length - 1) p.cls = "moral";
  } else if (kind === "idiom") {
    doc.title = String(t || item.text || "");
    doc.note = item.meaning || "";
    doc.paras = proseParas(t);
  } else {
    doc.byline = by(item.author, item.year, workName(item.source));
    doc.paras = proseParas(t);
  }
  doc.unit = doc.unit || "paragraph";
  return doc;
}

/* One chapter of a book, as the reader shows it: its paragraphs, each
   with the page the practice page types it on and where it starts on
   that page (joined with one typed space). A library book's pages are cut
   by length (engine/book-structure.js pageStarts); a text of your own,
   whose slug says so, has PARAS_PER_PAGE to a page. */
export function chapterParas(texts, slug) {
  const out = [];
  let pageStart = 0;
  const plain = texts.map((raw) => String(raw && typeof raw === "object" ? raw.text : raw || ""));
  const starts = isCustomBookSlug(slug) ? null : pageStarts(plain);
  texts.forEach((raw, i) => {
    const text = plain[i];
    const page = starts ? pageOf(starts, i) : Math.floor(i / PARAS_PER_PAGE);
    if (starts ? starts[page] === i : i % PARAS_PER_PAGE === 0) pageStart = 0;
    out.push({ parts: [{ text, start: pageStart }], page, idx: i });
    pageStart += text.length + 1;
  });
  return out;
}

/* Which paragraph, part and character an offset into the target falls
   on: { para, part, char }. An offset on the break between two parts
   counts as the start of the next one. */
export function locate(paras, offset) {
  const o = Math.max(0, Math.floor(Number(offset) || 0));
  let hit = { para: 0, part: 0, char: 0 };
  for (let i = 0; i < paras.length; i++) {
    const parts = paras[i].parts;
    for (let j = 0; j < parts.length; j++) {
      const s = parts[j].start, e = s + parts[j].text.length;
      if (o < s) return hit;
      hit = { para: i, part: j, char: Math.min(o - s, parts[j].text.length) };
      if (o <= e) return o === e && !(j === parts.length - 1 && i === paras.length - 1) ? next(paras, i, j) : hit;
    }
  }
  return hit;
}
function next(paras, i, j) {
  if (j + 1 < paras[i].parts.length) return { para: i, part: j + 1, char: 0 };
  if (i + 1 < paras.length) return { para: i + 1, part: 0, char: 0 };
  return { para: i, part: j, char: paras[i].parts[j].text.length };
}

/* The practice page's address for Type this book, from a paragraph. `at` is left out
   at the very start, where it means nothing. */
export function practiceHref(kind, id, at, extra = {}) {
  const q = new URLSearchParams();
  if (kind === "book") {
    q.set("book", id);
    q.set("ch", String(extra.ch || 0));
    q.set("page", String(extra.page || 0));
  } else if (kind === "quote") {
    q.set("mode", "quote"); q.set("quote", "id"); q.set("qid", id); q.set("from", "quote");
  } else if (kind === "idiom") {
    q.set("mode", "idiom"); q.set("iid", id); q.set("from", "idiom");
  } else {
    q.set("mode", kind); q.set("pid", id); q.set("from", kind);
  }
  if (at > 0 && (kind === "book" || kind === "poem" || kind === "parable")) q.set("at", String(at));
  return "/practice/?" + q.toString();
}

/* Where each kind's own page and data live. */
export const KIND_INFO = {
  quote: { file: "/data/quotes.json", dir: "quotes", list: "quotes", one: "quote" },
  idiom: { file: "/data/idioms.json", dir: "idioms", list: "idioms", one: "idiom" },
  parable: { file: "/data/parables.json", dir: "parables", list: "parables", one: "parable" },
  poem: { file: "/data/poetry.json", dir: "poetry", list: "poetry", one: "poem" },
};
