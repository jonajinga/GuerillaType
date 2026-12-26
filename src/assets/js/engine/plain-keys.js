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
     - in library texts (a book, story, quote, poem, parable, or idiom)
       and in lessons, and in a passage or Hard words run of a text of your
       own, a plain letter types its accented form (e types é), and o types ø.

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
  // Wikipedia's signs (wikipedia/clean.js): the multiplication sign with
  // x, the prime and double prime of feet and minutes with ' and ", and a
  // superscript or subscript digit ("mc\u00B2", "H\u2082O") with the digit's key.
  ["\u00D7", "x"], ["\u2032", "'"], ["\u2033", "\""],
  ...[..."\u2070\u00B9\u00B2\u00B3\u2074\u2075\u2076\u2077\u2078\u2079"].map((d, i) => [d, String(i)]),
  ...[..."\u2080\u2081\u2082\u2083\u2084\u2085\u2086\u2087\u2088\u2089"].map((d, i) => [d, String(i)]),
  ["\u207A", "+"], ["\u207B", "-"], ["\u208A", "+"], ["\u208B", "-"],
]);

/* The modes whose texts are library texts: a plain letter types its
   accented form there. Not word lists in other languages, where the
   accent is the thing being practised (lazy mode is the switch there). */
/* A lesson is one too (release 247): the course's prose, poems and
   reading passages keep their authors' letters (Ántonia, Château d'If),
   and no lesson is about typing an accent. */
/* Correspondence and Myths (release 262) and a recipe (release 263) too: Keats's "hertè" is typed with a plain e, and an old cookbook's words (purée, entrée) the same. */
export const LIBRARY_MODES = new Set(["book", "quote", "dialogue", "dictionary", "poem", "parable", "idiom", "proverb", "blank", "lesson", "correspondence", "myth", "recipe"]);

export const isDash = (ch) => typeof ch === "string" && ch.length === 1 && DASHES.includes(ch);

/* The plain key for a typographic character, or the character itself. */
export function plainKey(ch) {
  return PLAIN.get(ch) || ch;
}

/* Letters that have no decomposition, but one key stands for: ø is an o
   with a stroke through it, not an o and a mark, so it is named here. ß and
   œ are two letters each and have no one key; they are typed as themselves. */
const STROKED = new Map([["\u00F8", "o"], ["\u00D8", "O"]]);

/* A letter without its accents ("é" to "e", "ø" to "o"); anything else unchanged. */
export function baseLetter(ch) {
  if (typeof ch !== "string" || ch.charCodeAt(0) < 128) return ch;
  if (STROKED.has(ch)) return STROKED.get(ch);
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

/* Can a plain key type this character (above), on the
   site's keyboards? Printable ASCII; a dash, a curly quote or one of the
   other marks with a plain key; a Latin letter whose accents fold away
   ("é" is typed with "e"). Not a letter of another script, and not a
   sign with no key (°, ß). */
export function typeableChar(ch) {
  const c = ch.charCodeAt(0);
  if (c >= 0x20 && c < 0x7f) return true;
  const k = plainKey(ch);
  if (k.length === 1 && k.charCodeAt(0) >= 0x20 && k.charCodeAt(0) < 0x7f) return true;
  const b = baseLetter(k);
  return b.length === 1 && b.charCodeAt(0) >= 0x20 && b.charCodeAt(0) < 0x7f;
}
