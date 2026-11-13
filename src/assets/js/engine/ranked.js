/* Ranked boards: what each board is, and the text a ranked run types.

   Shared, unchanged, by the browser (practice page, leaderboards page)
   and the API Worker (workers/api, which bundles this file by relative
   import). It must stay pure: no DOM, no fetch, no globals, no Date
   unless passed in. The Worker regenerates the text from the seed in a
   ticket and replays the keystroke log against it, so the two sides must
   build exactly the same string from the same seed, on any engine.

   The text is a mulberry32 shuffle of a frozen copy of en-1k
   (ranked-words.js; see scripts/build-ranked-words.mjs for why it is a
   frozen copy), cut to the board's length and joined with single
   spaces. No punctuation, no capitals, no repeats. */

import { mulberry32, shuffle } from "../util/rng.js";
import { RANKED_WORDS } from "./ranked-words.js";
import { RANKED_LANGS } from "./ranked-words/langs.js";
import { YEAR_TEXTS } from "./ranked-year-texts.js";

/* Release 22 (plans/leaderboards.md, sections 10 and 11): a daily board
   for each language the site shows with a 1,000-word list, "daily-<code>",
   its words from a frozen copy (ranked-words/<code>.js, written by
   scripts/build-ranked-lang-words.mjs); and the text of the year's board,
   "year", whose text is the year's passage (ranked-year-texts.js), the
   same for everyone, its period the UTC year. "daily" stays English. Every
   board resets at 00:00 UTC (the owner's decision of 13 November 2026).

   The words of a language reach this file through useRankedWords: the
   account service registers every language (ranked-words/all.js), the
   browser only the one a run needs (pages/ranked-run.js). */
/** @type {Record<string, readonly string[]>} */
const WORDS = { en: RANKED_WORDS };
export function useRankedWords(lang, list) {
  if (typeof lang === "string" && Array.isArray(list) && list.length) WORDS[lang] = list;
}
export const hasRankedWords = (lang) => !!WORDS[lang || "en"];

/* Bump together with new board ids if the list or the text recipe ever
   changes; old entries keep replaying against the old recipe. */
export const RANKED_LIST_VERSION = 1;

/* mode     "time": runs to the bell; "words": runs to the last word.
   duration seconds, time boards only.
   words    how many words of text. Time boards get far more than anyone
            can type in the time (250 wpm for 60 s is 250 words).
   daily    the seed is the UTC date, so everyone types the same text
            that day; its period is that date. */
export const BOARDS = Object.freeze({
  "time-15": Object.freeze({ id: "time-15", mode: "time", duration: 15, words: 400, daily: false }),
  "time-60": Object.freeze({ id: "time-60", mode: "time", duration: 60, words: 400, daily: false }),
  "words-50": Object.freeze({ id: "words-50", mode: "words", duration: 0, words: 50, daily: false }),
  "daily": Object.freeze({ id: "daily", mode: "words", duration: 0, words: 50, daily: true }),
  ...Object.fromEntries(RANKED_LANGS.map((c) => [`daily-${c}`, Object.freeze({ id: `daily-${c}`, mode: "words", duration: 0, words: 50, daily: true, lang: c })])),
  "year": Object.freeze({ id: "year", mode: "words", duration: 0, words: 0, daily: false, yearly: true }),
});
export { RANKED_LANGS };
/* The board of a language's daily text: "daily" for English. */
export const dailyBoardFor = (lang) => (lang && lang !== "en" && RANKED_LANGS.includes(lang) ? `daily-${lang}` : "daily");

export const BOARD_IDS = Object.freeze(Object.keys(BOARDS));

export function boardSpec(board) {
  return Object.prototype.hasOwnProperty.call(BOARDS, board) ? BOARDS[board] : null;
}

/* The settings a ranked run is typed with: the defaults, every one of
   the seven that change what a key means switched off, so the share
   mask is 0. The practice page applies these for a ranked run whatever
   the person's own settings are. */
export const RANKED_PREFS = Object.freeze({
  stopOnError: false,
  spaceSkipsWords: false,
  forgiveErrors: false,
  ignoreCapitalization: false,
  skipPunctuation: false,
  lazyMode: false,
  strictSpace: false,
});

/* "YYYY-MM-DD" in UTC for a time in ms. */
export function utcDay(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

/* The board's period for a run started at `ms`: "all" for the all-time
   boards, the UTC date for the daily board. */
export function periodFor(board, ms) {
  const spec = boardSpec(board);
  if (!spec) return null;
  if (spec.yearly) return utcDay(ms).slice(0, 4);
  return spec.daily ? utcDay(ms) : "all";
}

/* FNV-1a, 32 bit. Turns the date into the daily seed. */
function fnv1a(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return h >>> 0;
}

/* The daily board's seed for a UTC date ("YYYY-MM-DD"). */
export function dailySeed(day) {
  return fnv1a("guerillatype-daily-v1:" + String(day));
}

/* Is `seed` a usable seed: an integer in [0, 2^32). */
export function isSeed(seed) {
  return Number.isInteger(seed) && seed >= 0 && seed <= 0xffffffff;
}

/* The words of a ranked run, as an array.
   @returns {string[]} */
export function rankedWords(board, seed) {
  const spec = boardSpec(board);
  if (!spec) throw new Error("unknown board " + board);
  if (!isSeed(seed)) throw new Error("bad seed");
  /* The year's board: its seed is the year, its text that year's passage. */
  if (spec.yearly) {
    const t = YEAR_TEXTS[String(seed)];
    if (!t) throw new Error("no text for the year " + seed);
    return String(t.text).split(" ");
  }
  const RANKED_WORDS = WORDS[spec.lang || "en"];
  if (!RANKED_WORDS) throw new Error("the words of " + spec.lang + " are not loaded");
  const rng = mulberry32(seed >>> 0);
  const out = [];
  /* A fresh shuffle per pass, so a board longer than the list (none is
     today) still never repeats a word inside one pass. */
  while (out.length < spec.words) {
    const pass = shuffle(RANKED_WORDS, rng);
    for (const w of pass) {
      if (out.length >= spec.words) break;
      out.push(w);
    }
  }
  return out;
}

/* The text of a ranked run: rankedWords joined with single spaces.
   @returns {string} */
export function rankedText(board, seed) {
  return rankedWords(board, seed).join(" ");
}

/* The year's board: the year its seed names, and that year's passage. */
export const yearSeed = (year) => Number(year);
export const yearText = (year) => YEAR_TEXTS[String(year)] || null;

export default { BOARDS, BOARD_IDS, RANKED_PREFS, boardSpec, periodFor, utcDay, dailySeed, isSeed, rankedWords, rankedText };
