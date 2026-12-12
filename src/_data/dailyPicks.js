/* Today's picks on /today/ (plans/content-modes.md, section 6;
   release 27): a book, a passage, a fact and a speech for each day of
   the year, the same for everyone. One file per month,
   /data/daily/<MM>.json (src/daily-data.njk), each a list of that
   month's days; assets/js/today.js reads the month's file and shows the
   entry of the day, by the reader's own date (the owner, December 12,
   2026).

   Each pick is short enough to type at one sitting (the owner's
   decisions of 14 November 2026): at most MAX_WORDS words, as
   util/time-text.js counts them, and at most MAX_WORDS typing words of
   five characters, so at most ten minutes at 40 wpm. The book is a
   passage of it, one whole paragraph, typed on its own, with a link to
   the whole book; a speech is given whole where it fits, and otherwise
   as one paragraph of it in the same way, with a link to the whole
   speech; a passage or a fact that does not fit is left out. Each pick carries its words and
   characters, so /today/ shows its length and its typing time.

   A fact has no title, so its row shows its first sentence, whole
   (`first`). The row keeps room for three lines on a phone, so the
   day's fact is dealt from the facts whose first sentence is at most
   FACT_LINE characters, which fit that room at 390 px (check-today
   measures every one). Dealing is not filtering: every fact stays in the
   Library, and no text is changed.

   Each kind is put in a fixed shuffled order and dealt out a day at a
   time, so nothing comes twice in a year while a kind has 366 items or
   more, and a day's picks change only when the library does. The same day
   brings the same picks every year, and a book always gives the same
   paragraph.

   A DEFAULT EXPORT ONLY (see quotes.js). The cap rides on the export as
   `maxWords`, not enumerable, for scripts/check-today.mjs. */

import fs from "node:fs";
import path from "node:path";
import books from "./books.js";
import quotes from "./quotes.js";
import facts from "./facts.js";
import speeches from "./speeches.js";
import { topicName } from "../assets/js/shorts/data.js";
import { countWords } from "../assets/js/util/time-text.js";
import { FRONT, BACK, open } from "../../scripts/lib/book-lines.mjs";

/* The longest a pick may be, in words; also in typing words of five
   characters, so 400 is ten minutes at 40 wpm. */
const MAX_WORDS = 400;
/* A book's passage is a real passage: no shorter than this. */
const MIN_PASSAGE_WORDS = 80;
/* The longest first sentence a fact's row shows, in characters. */
const FACT_LINE = 72;
const firstSentence = (text) => (String(text).match(/^.*?[.!?]["”’)]*(?=\s|$)/) || [String(text)])[0];
const fits = (words, chars) => words <= MAX_WORDS && chars <= MAX_WORDS * 5;

const DAYS = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

function rng(seed) {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/* A fixed order: sorted by id first, so the order of the files on disk
   never matters. */
function dealt(list, key, seed) {
  const a = list.slice().sort((x, y) => String(key(x)).localeCompare(String(key(y))));
  const r = rng(seed);
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}

/* A number from a text, for a seed that does not depend on order. */
function hash(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) h = Math.imul(h ^ str.charCodeAt(i), 16777619);
  return h >>> 0;
}

/* One whole paragraph of a book or a speech to type on its own, or
   null: not in front or back matter, MIN_PASSAGE_WORDS to MAX_WORDS
   long, beginning with a capital (or a quotation mark before one) and
   ending a sentence, with every quotation it opens closed. Chosen among
   those by the text's own slug, so the same text always gives the same
   paragraph. The text itself is read from its file here and left there:
   the page needs only its place, its words and its characters. The word
   filter never touches a book or a speech. */
const BOOKS_DIR = path.resolve("src/data/books");
const SPEECHES_DIR = path.resolve("src/data/speeches");
function passageOf(dir, slug) {
  let b;
  try { b = JSON.parse(fs.readFileSync(path.join(dir, `${slug}.json`), "utf8")); } catch { return null; }
  const found = [];
  (b.chapters || []).forEach((c, ch) => {
    const title = String(c.title || "").trim();
    if (FRONT.test(title) || BACK.test(title)) return;
    for (const p of c.paragraphs || []) {
      const t = typeof p.text === "string" ? p.text : "";
      const words = countWords(t);
      if (words < MIN_PASSAGE_WORDS || !fits(words, t.length) || t !== t.trim()) continue;
      if (!/^["'“‘(]*\p{Lu}/u.test(t) || !/[.!?…]["'”’)\]]*$/.test(t) || open(t) !== 0 || (t.match(/"/g) || []).length % 2) continue;
      found.push({ ch, p: p.id, words, chars: t.length });
    }
  });
  return found.length ? found[hash(slug) % found.length] : null;
}

/* A speech's pick: the whole speech where it fits and is one page of
   one part (so its first page is all of it), its paragraphs joined by
   one space each; otherwise one paragraph of it, as for a book. Its
   words are counted here, as for every other pick, not taken from the
   file's own count. Null when neither will do. */
function speechPick(s) {
  const words = s.chapters.reduce((n, c) => n + c.w, 0);
  const chars = s.chapters.reduce((n, c) => n + c.c + c.n, 0) - 1;
  if (fits(words, chars) && s.chapters.length === 1 && s.chapters[0].pages.length === 1) return { whole: true, ch: 0, words, chars };
  const at = passageOf(SPEECHES_DIR, s.slug);
  return at && { whole: false, ...at };
}

function load() {
  /* Books, until 366 are found that hold a passage: each comes once a year. */
  const B = [];
  for (const b of dealt(books, (x) => x.slug, 11)) {
    if (B.length >= 366) break;
    const at = passageOf(BOOKS_DIR, b.slug);
    if (at) B.push({ b, at });
  }
  const P = dealt(quotes.filter((q) => q.opening && fits(countWords(q.text), q.text.length)), (q) => q.id, 23);
  const F = dealt(facts.list.filter((f) => fits(countWords(f.text), f.text.length) && firstSentence(f.text).length <= FACT_LINE), (f) => f.id, 37);
  const S = dealt(speeches, (x) => x.slug, 41).map((x) => ({ s: x, at: speechPick(x) })).filter((x) => x.at);
  if (!B.length || !P.length || !F.length || !S.length) return [];
  const months = [];
  let d = 0;
  for (let m = 0; m < 12; m++) {
    const days = [];
    for (let i = 0; i < DAYS[m]; i++, d++) {
      const { b, at } = B[d % B.length], p = P[d % P.length], f = F[d % F.length], { s, at: sp } = S[d % S.length];
      days.push({
        book: { slug: b.slug, title: b.title, author: b.author, ch: at.ch, p: at.p, words: at.words, chars: at.chars },
        passage: { id: p.id, author: p.author || "", from: p.source || "", words: countWords(p.text), chars: p.text.length },
        fact: { id: f.id, topic: topicName(f.topic), first: firstSentence(f.text), words: countWords(f.text), chars: f.text.length },
        speech: { slug: s.slug, title: s.title, author: s.author, whole: sp.whole, ch: sp.ch, ...(sp.whole ? {} : { p: sp.p }), words: sp.words, chars: sp.chars },
      });
    }
    months.push({ month: String(m + 1).padStart(2, "0"), days });
  }
  /* Hidden properties, so Eleventy still sees one list of months: the
     cap, and the speech pick On this day reuses (release 99,
     onThisDay.js). A named export would make Eleventy read the whole
     module instead. */
  Object.defineProperty(months, "speechPick", { value: speechPick });
  Object.defineProperty(months, "factLine", { value: FACT_LINE });
  Object.defineProperty(months, "firstSentence", { value: firstSentence });
  return Object.defineProperty(months, "maxWords", { value: MAX_WORDS });
}

export default load();
