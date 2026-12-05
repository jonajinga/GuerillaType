/* The text of each year as src/_data/yearTexts.json pins it (release 275).

   A year is pinned in one of two ways:
   - a quote's id (a string), as every year was until release 275: the
     quote's text from src/data/quotes.json. 2026 and 2035 to 2040.
   - a passage of a book on the site (the owner's choice of December 1,
     2026, for 2027 to 2034): { id, book, chapter, from, to, part? },
     the paragraphs `from` to `to` of chapter index `chapter` of
     src/data/books/<book>.json, every paragraph between them, nothing
     skipped. `part` says the source is a story in a collection, so its
     name is the chapter's, in quotation marks, rather than the book's.

   A book passage keeps its paragraphs: their texts, each with its
   spaces collapsed, joined by "\n". The typed text is the same with a
   space for each "\n" (engine/ranked.js rankedWords), which is how a
   book's paragraphs are typed everywhere on the site; the "\n" only
   tells the page where to draw a new paragraph.

   Read by scripts/build-ranked-lang-words.mjs (which freezes the text
   into engine/ranked-year-texts.js), src/_data/periodic.js (the
   challenges page and /data/year-texts.json) and
   scripts/check-periodic.mjs. */

import { readFileSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");

let quotesById = null;
function quotes() {
  if (!quotesById) {
    const raw = JSON.parse(readFileSync(resolve(ROOT, "src/data/quotes.json"), "utf8"));
    const list = Array.isArray(raw) ? raw : raw.quotes || [];
    quotesById = new Map(list.map((q) => [q.id, q]));
  }
  return quotesById;
}
const books = new Map();
function book(slug) {
  if (!books.has(slug)) books.set(slug, JSON.parse(readFileSync(resolve(ROOT, `src/data/books/${slug}.json`), "utf8")));
  return books.get(slug);
}

export const isBookPin = (pin) => !!pin && typeof pin === "object" && typeof pin.book === "string";
export const pinId = (pin) => (isBookPin(pin) ? pin.id : pin);

/* The paragraphs of a book pin, as the book holds them, or null when the
   book, the chapter or either end is missing, or the range runs
   backwards. */
export function bookParagraphs(pin) {
  let b;
  try { b = book(pin.book); } catch { return null; }
  const ch = b && Array.isArray(b.chapters) ? b.chapters[pin.chapter] : null;
  if (!ch || !Array.isArray(ch.paragraphs)) return null;
  const i = ch.paragraphs.findIndex((p) => p.id === pin.from);
  const j = ch.paragraphs.findIndex((p) => p.id === pin.to);
  if (i < 0 || j < i) return null;
  return { book: b, chapter: ch, paragraphs: ch.paragraphs.slice(i, j + 1).map((p) => String(p.text)) };
}

/* A year's passage: { id, text, author, source, part, paragraphs }, or
   null when its pin names nothing on the site. `text` keeps a book
   passage's paragraphs, joined by "\n"; a quote's is one paragraph. */
export function yearPassage(pin) {
  if (isBookPin(pin)) {
    const got = bookParagraphs(pin);
    if (!got) return null;
    const paragraphs = got.paragraphs.map((t) => t.replace(/\s+/g, " ").trim());
    return {
      id: pin.id,
      text: paragraphs.join("\n"),
      author: got.book.author || "",
      source: pin.part ? got.chapter.title || "" : got.book.title || "",
      part: !!pin.part,
      paragraphs,
    };
  }
  const q = quotes().get(pin);
  if (!q) return null;
  const text = String(q.text).replace(/\s+/g, " ").trim();
  return { id: pin, text, author: q.author || "", source: q.source || "", part: q.sourceKind === "part", paragraphs: [text] };
}

/* src/_data/yearTexts.json, year by year. */
export function yearPins() {
  return JSON.parse(readFileSync(resolve(ROOT, "src/_data/yearTexts.json"), "utf8"));
}
