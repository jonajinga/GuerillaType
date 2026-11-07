/* One key for one character (plans/copy.md, Typography; the owner's
   decisions of November 7, 2026).

   Literature keeps the characters its authors used: real em and en
   dashes, curly quotation marks and apostrophes, accented letters. None
   of those has a key on most keyboards, so each is typed with the plain
   key that stands for it, one keystroke for one character:

     - a hyphen types any dash (em, en, figure, minus, the two- and
       three-em dashes of a name left out);
     - ' types a curly apostrophe or single quotation mark;
     - " types a curly double quotation mark;
     - in library texts (a book, story, quote, poem, parable or idiom),
       a plain letter types its accented form (e types é).

   The character typed with its own key is right too. The ellipsis is
   not here: one glyph for three keys would make a character no longer
   a keystroke, so typed texts keep "...".

   Used by the engine (typing-engine.js), the replay of a run
   (metrics.js analyseRun), and the next-key marks on the keyboards, so
   the three agree about which key a character asks for. */

export const DASHES = "\u2010\u2011\u2012\u2013\u2014\u2015\u2212\u2E3A\u2E3B";

const PLAIN = new Map([
  ["\u2018", "'"], ["\u2019", "'"], ["\u02BC", "'"], ["\u201B", "'"],
  // The okina and its kin, apostrophes in transliterations from Standard
  // Ebooks ("Tenk\u02BBia", "Abu al-\u02BBAla"): typed with the apostrophe key.
  ["\u02BB", "'"], ["\u02BD", "'"],
  ["\u201C", "\""], ["\u201D", "\""], ["\u201F", "\""],
  ...[...DASHES].map((d) => [d, "-"]),
]);

/* The modes whose texts are library texts: a plain letter types its
   accented form there. Not word lists in other languages, where the
   accent is the thing being practised (lazy mode is the switch there). */
export const LIBRARY_MODES = new Set(["book", "quote", "poem", "parable", "idiom"]);

export const isDash = (ch) => typeof ch === "string" && ch.length === 1 && DASHES.includes(ch);

/* The plain key for a typographic character, or the character itself. */
export function plainKey(ch) {
  return PLAIN.get(ch) || ch;
}

/* A letter without its accents ("é" to "e"); anything else unchanged. */
export function baseLetter(ch) {
  if (typeof ch !== "string" || ch.charCodeAt(0) < 128) return ch;
  const b = ch.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  return b.length === 1 ? b : ch;
}

/* The key that types `ch`: its plain key, and in library texts the
   letter without its accents. */
export function keyFor(ch, plainLetters = false) {
  if (ch == null) return ch;
  const k = plainKey(ch);
  return plainLetters ? baseLetter(k) : k;
}

/* Does the key `typed` type the character `expected`, by the rules
   above? Exact matches, case folding and lazy mode are the caller's. */
export function typesAs(typed, expected, plainLetters = false) {
  if (typed === expected) return true;
  if (expected == null || typed == null) return false;
  const k = plainKey(expected);
  if (typed === k) return true;
  return plainLetters && k.charCodeAt(0) > 127 && typed === baseLetter(k);
}
