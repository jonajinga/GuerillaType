/* A run's words, as numbers (plans/duels-and-live-races.md, D5).

   The run just typed can be a duel only if the account service can
   rebuild its text and replay the keystrokes against it. No text may
   travel, so the browser sends each word's place in the site's own
   English list (engine/duel-words.js, the words of en-1k, whose version,
   DUEL_LIST, travels with the request), and the service builds the words
   from the numbers. Every word is one the site wrote.

   Shared, unchanged, by the browser and the API Worker (which imports
   it by relative path, as it imports ranked.js). Pure: no DOM, no
   fetch, no globals. */
import { DUEL_LIST, DUEL_WORDS } from "./duel-words.js";

export { DUEL_LIST };

/* The lengths a duel may be. */
export const WORD_COUNTS = Object.freeze([10, 25, 50, 100]);

let PLACE = null;
/* The first place of each word. */
function placeOf(word) {
  if (!PLACE) {
    PLACE = new Map();
    DUEL_WORDS.forEach((w, i) => { if (!PLACE.has(w)) PLACE.set(w, i); });
  }
  return PLACE.get(word);
}

/* The text of a plain words run as an array of integers, or null when
   it is not one: anything but lowercase words and single spaces, a word
   the list does not hold, or a count other than 10, 25, 50, or 100. */
export function numbersOf(text) {
  if (typeof text !== "string" || !/^[a-z]+( [a-z]+)*$/.test(text)) return null;
  const words = text.split(" ");
  if (!WORD_COUNTS.includes(words.length)) return null;
  const out = [];
  for (const w of words) {
    const i = placeOf(w);
    if (i === undefined) return null;
    out.push(i);
  }
  return out;
}

/* Are these numbers a run's words: 10, 25, 50, or 100 integers, each a
   place in the list. */
export function validNumbers(numbers) {
  return Array.isArray(numbers) && WORD_COUNTS.includes(numbers.length)
    && numbers.every((i) => Number.isInteger(i) && i >= 0 && i < DUEL_WORDS.length);
}

/* The text of the numbers, words joined by single spaces, or null. */
export function textOfNumbers(numbers) {
  return validNumbers(numbers) ? numbers.map((i) => DUEL_WORDS[i]).join(" ") : null;
}

/* The board a run of these numbers is typed on, or null. */
export const boardOfNumbers = (numbers) => (validNumbers(numbers) ? `words-${numbers.length}` : null);

export default { numbersOf, textOfNumbers, boardOfNumbers, validNumbers, WORD_COUNTS };
