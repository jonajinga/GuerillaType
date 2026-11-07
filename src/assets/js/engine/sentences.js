/* Where a sentence ends, for Skip sentence in a long text (the owner's
   request of 7 November 2026; TypingEngine.skipSentence).

   sentenceEnd(chars, from, end) looks along `chars` (an array of single
   characters, the engine's targetArr) from `from` and returns where the
   next sentence starts: the place just after the space that follows a
   full stop, question mark, exclamation mark or ellipsis, with any
   closing quotes or brackets after the mark taken along. It never looks
   past `end`, the end of the paragraph, and returns `end` when no
   sentence ends before it.

   A full stop is not the end of a sentence after a title or a common
   short form ("Mr.", "Dr.", "e.g.") or a single capital letter, an
   initial ("J. R. R."), and not when the next word starts with a small
   letter ("p. 12" or "etc. and so on"). No imports: the engine and the
   gate load it as it is. */

const TERMINAL = new Set([".", "!", "?", "…"]);
const CLOSERS = new Set(["\"", "'", "”", "’", ")", "]", "}", "»", "*", "_"]);
const SHORT_FORMS = new Set([
  "mr", "mrs", "ms", "messrs", "mme", "mlle", "dr", "st", "jr", "sr", "rev", "prof", "capt", "col",
  "gen", "lt", "sgt", "gov", "hon", "mt", "ft", "no", "vol", "vols", "ch", "chap", "fig", "vs",
  "etc", "eg", "ie", "cf", "viz", "esq", "co", "inc", "ltd", "bros", "jan", "feb", "mar", "apr",
  "jun", "jul", "aug", "sep", "sept", "oct", "nov", "dec",
]);

function wordBefore(chars, i) {
  let j = i - 1;
  let w = "";
  while (j >= 0 && /[A-Za-z.]/.test(chars[j])) { w = chars[j] + w; j--; }
  return w.replace(/\./g, "");
}

function endsHere(chars, i) {
  const ch = chars[i];
  if (!TERMINAL.has(ch)) return false;
  if (ch !== ".") return true;
  /* An ellipsis written as three full stops ends where its last one is. */
  if (chars[i + 1] === ".") return false;
  const w = wordBefore(chars, i);
  if (/^[A-Z]$/.test(w)) return false;
  if (SHORT_FORMS.has(w.toLowerCase())) return false;
  return true;
}

export function sentenceEnd(chars, from, end) {
  const stop = Math.min(end, chars.length);
  for (let i = Math.max(0, from); i < stop; i++) {
    if (!endsHere(chars, i)) continue;
    let k = i + 1;
    while (k < stop && (CLOSERS.has(chars[k]) || TERMINAL.has(chars[k]))) k++;
    if (k >= stop) return stop;
    if (chars[k] !== " ") continue;
    /* The next word starts with a small letter: the sentence goes on. */
    let n = k;
    while (n < stop && chars[n] === " ") n++;
    if (n >= stop) return stop;
    if (/\p{Ll}/u.test(chars[n])) continue;
    return n;
  }
  return stop;
}
