/* The leaderboards page's choice of a board (release 202; the owner's
   approval of November 28, 2026): the kind, the length or the board
   within the kind, and the word list. Pure on purpose: no DOM, no
   fetch. pages/leaderboards-boot.js and leaderboards-time-skill.js
   draw it with lb/picker-ui.js, and scripts/check-leaderboards-hub.mjs
   imports it in Node.

   A board is a kind and a test: "Timed" and "time-60", "Code" and
   "code-py". The word list is the language of the boards that have
   one (engine/ranked.js testHasLanguages): the timed and word tests,
   the Daily, and Skill. Quotes, the Weekly challenge, the Text of the
   year and code are in English, and Time typed counts every language,
   so those kinds have no word list.

   Games and Endless are not boards of this page: each game and each
   group of endless runs has a page of its own, and the choice leads
   to it. Service (release 276) is a page of its own too, and choosing
   it opens that page. */

import { CODE_LISTS, RANKED_LANGS, boardFor, boardTest, isQuoteBoard, testHasLanguages } from "../engine/ranked.js";
import { RANKED_LANG_NAMES } from "../engine/ranked-words/langs.js";
import { boardName, hubName, hubBoardFor } from "./boards.js";

export const KINDS = Object.freeze([
  { id: "timed", name: "Timed", tests: ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600", "time-60-pn"], first: "time-60" },
  { id: "words", name: "Words", tests: ["words-10", "words-25", "words-50", "words-100", "words-200", "words-500"], first: "words-50" },
  /* Service, the effort board (release 276): a page of its own. */
  { id: "service", name: "Service", href: "/leaderboards/service/" },
  { id: "quotes", name: "Quotes", tests: ["quote-short", "quote-medium", "quote-long"], first: "quote-short" },
  { id: "daily", name: "Daily", tests: ["daily"], first: "daily" },
  { id: "weekly", name: "Weekly", tests: ["weekly"], first: "weekly" },
  { id: "year", name: "Year", tests: ["year"], first: "year" },
  { id: "code", name: "Code", tests: CODE_LISTS.map((c) => `code-${c}`), first: `code-${CODE_LISTS[0]}` },
  { id: "games", name: "Games", link: true },
  { id: "endless", name: "Endless", link: true },
  { id: "skill", name: "Skill", tests: ["skill"], first: "skill", own: true },
  { id: "time-typed", name: "Time typed", tests: ["time-typed"], first: "time-typed", own: true },
]);
export const kindById = (id) => KINDS.find((k) => k.id === id) || null;

/* The kind a test belongs to ("time-60" is Timed; a quote's own board
   is Quotes). */
export function kindOfTest(test) {
  if (isQuoteBoard(test)) return "quotes";
  const k = KINDS.find((x) => x.tests && x.tests.includes(test));
  return k ? k.id : null;
}

/* The kind of a board on screen, whatever its language: "time-60-pl"
   is Timed, "skill-pl" is Skill, "daily-pl" is Daily. */
export function kindOfBoard(board) {
  const s = String(board || "");
  if (s === "time-typed") return "time-typed";
  if (/^skill(-[a-z]{2,3})?$/.test(s)) return "skill";
  if (isQuoteBoard(s)) return "quotes";
  const t = boardTest(s);
  return t ? kindOfTest(t) : null;
}

/* What an option is called inside its kind's list: "15 seconds",
   "Punctuation and numbers", "Short quote", "Python". */
export function optionName(test) {
  if (/^code-/.test(test)) return hubName(test);
  if (test === "time-typed" || test === "skill") return hubName(test);
  return boardName(test, "short");
}

/* The second choice's options, [{ value, name }], and what it is
   called for a screen reader. Code's is the language of the code,
   which is the board; Daily, Weekly, Year, Skill and Time typed have
   no second choice. */
export function testOptions(kindId) {
  const k = kindById(kindId);
  if (!k || !k.tests || k.tests.length < 2) return [];
  return k.tests.map((t) => ({ value: t, name: optionName(t) }));
}
export const testLabel = (kindId) => (kindId === "code" ? "Language of the code" : kindId === "timed" ? "Length" : kindId === "words" ? "Number of words" : "Length");

/* Does this kind's board have a word list (a language)? */
export function hasWordList(kindId, test) {
  if (kindId === "skill") return true;
  const k = kindById(kindId);
  return !!(k && k.tests && !k.own && testHasLanguages(test || k.first));
}

/* The languages, English first and then by name, as the Language
   select has always listed them. */
export const LANGUAGES = Object.freeze([
  { code: "en", name: "English" },
  ...RANKED_LANGS.map((c) => ({ code: c, name: RANKED_LANG_NAMES[c] || c })).sort((a, b) => a.name.localeCompare(b.name)),
]);
export const languageName = (code) => (LANGUAGES.find((l) => l.code === code) || LANGUAGES[0]).name;
export const isLanguage = (code) => LANGUAGES.some((l) => l.code === code);

/* The board of a choice, in the word list chosen. */
export function boardOfChoice(kindId, test, lang) {
  if (kindId === "skill") return hubBoardFor("skill", lang);
  if (kindId === "time-typed") return "time-typed";
  return boardFor(test, lang);
}

/* The test a kind opens on when it is chosen, keeping what can be kept:
   from "words-50" to Timed it is "time-60". */
export const firstTest = (kindId) => (kindById(kindId) || {}).first || null;

/* The periods a board has, for the This week and All time control: a
   windowed board has both, every other board one period (or, for Time
   typed, four, chosen in Filters). */
export const hasBothPeriods = (spec) => !!(spec && spec.windowed);
