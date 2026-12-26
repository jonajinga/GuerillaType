/* The clean words of a list, and the text Typing Race draws from them: the
   same on the page (words.js) and in the account service, which draws a
   round's text again from its ticket's seed and the same list
   (game-check.js).

   Pure: no page, and no file is read here. */
import { isBlocked } from "../engine/wordfilter.js";

/* The letters of a word, as a person counts them. */
export const letters = (w) => [...w].length;

/* A list's words that a game may ask for: one word of lowercase letters
   (no apostrophe, hyphen or space), not blocked in its language.
   `other` is the language's set from wordfilter-langs.js; English
   needs none. */
/** @param {unknown} list @param {{ lang?: string, other?: Set<string> | null }} [opts] */
export function cleanWords(list, { lang = "en", other = null } = {}) {
  const out = [];
  for (const raw of Array.isArray(list) ? list : []) {
    if (typeof raw !== "string") continue;
    const w = raw.normalize("NFC");
    if (!(lang === "en" ? /^[a-z]+$/.test(w) : /^\p{Ll}+$/u.test(w))) continue;
    if (lang === "en" ? isBlocked(w) : isBlocked(w, other || new Set())) continue;
    out.push(w);
  }
  return out;
}

/* A race's text: thirty words of two to eight letters, none of the twelve
   before it again, where the list has as many. */
export const RACE_WORDS = 30;
export function raceText(words, rand = Math.random) {
  const pool = words.filter((w) => letters(w) >= 2 && letters(w) <= 8), out = [];
  if (pool.length <= 12) return "";
  /* A list may hold a word more than once. With twelve different words or
     fewer, no word could be new after the twelfth and the draw would never
     end, so it looks back less far. */
  const back = Math.min(12, new Set(pool).size - 1);
  while (out.length < RACE_WORDS) {
    const w = pool[Math.floor(rand() * pool.length)];
    if (!back || !out.slice(-back).includes(w)) out.push(w);
  }
  return out.join(" ");
}
