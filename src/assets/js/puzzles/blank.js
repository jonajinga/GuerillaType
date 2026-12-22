/* Fill in the blank (release 118): a sentence from the site's quotes
   with one word left blank. The whole sentence is typed, the missing
   word with it; the blank is judged like any other letter.

   Which sentences: a quote of one sentence, 40 to 120 characters, with
   no line break, every sign typeable (util/typeset.js, typedOk), and no
   word the word filter blocks (a quote is never changed by the filter;
   such a quote is simply not chosen for a game).
   Which word: one of five letters or more, letters only, not the first
   word and not a name (no capital), picked by the quote's id, so the
   same quote always blanks the same word. A quote with no such word is
   not chosen.

   Pure; the build (src/_data/blanks.js) and the gate run it in Node. */

import { blockedIn } from "../engine/wordfilter.js";
import { typedOk } from "../util/typeset.js";

export const MIN_CHARS = 40;
export const MAX_CHARS = 120;
export const MIN_WORD = 5;

function hash(s) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

/* The words of a text with their places, in characters as the engine
   counts them (Array.from). */
export function wordsWithPlaces(text) {
  const t = Array.from(String(text || ""));
  const out = [];
  let s = -1;
  for (let i = 0; i <= t.length; i++) {
    const gap = i === t.length || /\s/.test(t[i]);
    if (!gap && s < 0) s = i;
    if (gap && s >= 0) { out.push({ s, e: i, w: t.slice(s, i).join("") }); s = -1; }
  }
  return out;
}

/* The blank of a quote: [start, end) of the word, or null. */
export function blankOf(q) {
  if (!q || typeof q.text !== "string" || !q.id) return null;
  const words = wordsWithPlaces(q.text);
  const cands = [];
  words.forEach((x, i) => {
    if (i === 0) return;
    /* The word without the punctuation around it. */
    const m = /^([“"‘'(]*)(\p{Ll}+)([”"’'),.;:!?]*)$/u.exec(x.w);
    if (!m || Array.from(m[2]).length < MIN_WORD) return;
    const lead = Array.from(m[1]).length;
    cands.push([x.s + lead, x.s + lead + Array.from(m[2]).length]);
  });
  if (!cands.length) return null;
  return cands[hash(q.id) % cands.length];
}

export function isSentence(text) {
  const t = String(text || "");
  const n = Array.from(t).length;
  if (n < MIN_CHARS || n > MAX_CHARS || /\n/.test(t) || !typedOk(t)) return false;
  /* One sentence: no full stop, question or exclamation mark before the end. */
  return !/[.!?…]["”’']?\s+\S/.test(t);
}

/* The rows of /data/blanks.json: { id, text, b: [start, end], author,
   source, year }, in the quotes' order. */
export function blankRows(quotes) {
  const out = [];
  for (const q of Array.isArray(quotes) ? quotes : []) {
    if (!q || !isSentence(q.text) || blockedIn(q.text).length) continue;
    const b = blankOf(q);
    if (!b) continue;
    const row = { id: q.id, text: q.text, b, author: q.author || "" };
    if (q.source) row.source = q.source;
    if (q.year) row.year = q.year;
    out.push(row);
  }
  return out;
}

/* The sentence as the prompt reads it to a screen reader. */
export function blankSaid(row) {
  const t = Array.from(row.text);
  return `${t.slice(0, row.b[0]).join("")}blank${t.slice(row.b[1]).join("")}`;
}
