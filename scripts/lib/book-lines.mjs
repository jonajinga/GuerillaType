/* The first and last lines of a book (plans/content-modes.md, section 1;
   release 27): the first sentence of its first paragraph and the last
   sentence of its last, taken from the text as the site has it.

   No line is taken from a play or a book of verse (a paragraph with
   line breaks in it), from front matter (a preface, an introduction, a
   dedication) or back matter (an appendix, notes), or from a paragraph
   that is not a sentence (a heading, a date, "The End"). A book with no
   such line has none, and is left off the lists.

   Used by src/_data/books.js at build time and by
   scripts/check-book-lines.mjs. */

const ABBR = new Set(["mr", "mrs", "ms", "dr", "st", "mt", "messrs", "prof", "capt", "col", "gen", "lieut", "lt", "rev", "hon", "sr", "jr", "esq", "no", "vs", "etc", "mme", "mlle", "mdlle", "m", "sergt", "sgt", "gov", "pres", "vol", "fig", "viz", "ie", "eg", "cf", "ch", "ft"]);
export const FRONT = /^(the\s+)?(author[’']s\s+)?(preface|prefatory|introduction|introductory|foreword|dedication|epigraph|note|contents|advertisement|to the reader|publisher[’']s note|editor[’']s note|translator[’']s note|argument)\b/i;
export const BACK = /^(the\s+)?(appendix|appendices|notes?|endnotes|glossary|index|afterword|postscript|colophon|bibliography|addenda|addendum)\b/i;
const CLOSERS = "\"'”’)]»";
const OPENERS = "\"'“‘([«";
const ENDS = /[.!?…]/;

/* Where each sentence of a paragraph ends: the index just past its last
   character (its closing quote included). */
export function sentenceEnds(text) {
  const t = String(text || "");
  const out = [];
  for (let i = 0; i < t.length; i++) {
    if (!ENDS.test(t[i])) continue;
    let j = i + 1;
    while (j < t.length && (ENDS.test(t[j]) || CLOSERS.includes(t[j]))) j++;
    if (j >= t.length) { out.push(t.length); break; }
    if (!/\s/.test(t[j])) { i = j - 1; continue; }
    let k = j;
    while (k < t.length && /\s/.test(t[k])) k++;
    while (k < t.length && OPENERS.includes(t[k])) k++;
    /* The next sentence starts with a capital or a figure. */
    if (!(k < t.length && /[\p{Lu}\d]/u.test(t[k]))) { i = j - 1; continue; }
    if (t[i] === ".") {
      const before = /([\p{L}.]+)$/u.exec(t.slice(0, i));
      const word = before ? before[1].replace(/\./g, "").toLowerCase() : "";
      /* "Mr. Holmes", "J. R. Smith", "i.e. this". */
      if (before && (ABBR.has(word) || /^\p{Lu}$/u.test(before[1]) || /\./.test(before[1]))) { i = j - 1; continue; }
    }
    out.push(j);
    i = j - 1;
  }
  if (!out.length || out[out.length - 1] !== t.length) out.push(t.length);
  return out;
}

/* A line of single letters (a cipher printed in a story) is no sentence. */
const spelled = (s) => { const w = s.match(/\p{L}+/gu) || []; return w.length > 0 && w.join("").length / w.length >= 2; };
const isSentence = (s) => /[.!?…]["'”’)\]»]*$/.test(s) && /\p{Ll}/u.test(s) && !/\n/.test(s) && spelled(s);
/* Curly double quotes opened and not closed, or closed and not opened. */
export const open = (s) => (s.match(/“/g) || []).length - (s.match(/”/g) || []).length;
const words = (s) => (s.match(/\S+/g) || []).length;
const NOT_A_LINE = /^(the end|finis|fin|end)\W*$/i;

function usable(p) {
  const t = p && typeof p.text === "string" ? p.text.trim() : "";
  return t && !/\n/.test(t) && !NOT_A_LINE.test(t) && isSentence(t) ? t : "";
}

/* { text, ch, p, words } or null. */
export function firstLine(book) {
  const chs = (book && book.chapters) || [];
  if (book && (book.genre === "play" || book.genre === "poetry")) return null;
  for (let c = 0; c < chs.length && c < 4; c++) {
    if (FRONT.test(String(chs[c].title || "").trim())) continue;
    const p = (chs[c].paragraphs || [])[0];
    const t = usable(p);
    if (!t) return null;
    /* A sentence that stops inside a quotation goes on to its close. */
    const ends = sentenceEnds(t);
    let e = 0;
    while (e < ends.length - 1 && open(t.slice(0, ends[e])) > 0) e++;
    const text = t.slice(0, ends[e]).trim();
    return isSentence(text) ? { text, ch: c, p: p.id, words: words(text) } : null;
  }
  return null;
}

export function lastLine(book) {
  const chs = (book && book.chapters) || [];
  if (book && (book.genre === "play" || book.genre === "poetry")) return null;
  for (let c = chs.length - 1; c >= 0 && c >= chs.length - 4; c--) {
    if (BACK.test(String(chs[c].title || "").trim())) continue;
    const ps = chs[c].paragraphs || [];
    /* "The End" and a closing date or place are passed over. */
    for (let i = ps.length - 1; i >= 0 && i >= ps.length - 3; i--) {
      const raw = ps[i] && typeof ps[i].text === "string" ? ps[i].text.trim() : "";
      if (/\n/.test(raw)) return null;
      const t = usable(ps[i]);
      if (!t) continue;
      const ends = sentenceEnds(t);
      let k = ends.length - 2;
      while (k >= 0 && open(t.slice(ends[k])) < 0) k--;
      const text = t.slice(k >= 0 ? ends[k] : 0).trim();
      return isSentence(text) ? { text, ch: c, p: ps[i].id, words: words(text) } : null;
    }
    return null;
  }
  return null;
}
