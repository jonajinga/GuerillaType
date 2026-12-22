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
   to it. Service (release 311) is a page of its own too, and choosing
   it opens that page. */

import { CODE_LISTS, RANKED_LANGS, boardFor, boardTest, isQuoteBoard, testHasLanguages } from "../engine/ranked.js";
import { RANKED_LANG_NAMES } from "../engine/ranked-words/langs.js";
import { FACT_BOARDS } from "../engine/ranked-facts/batches.js";
import { boardName, hubName, hubBoardFor, boardLanguage, optionLabel } from "./boards.js";

/* In the owner's order (December 1, 2026, "Boards, Redesigned"):
   Timed, Words, Service (release 311), Daily, Weekly, Year, Quotes,
   Dialogue (rating plan, P6), Long facts (P8), Songs (P7), Code,
   Games. Endless, Skill and
   Time typed follow, so that every board stays three choices away. */
export const KINDS = Object.freeze([
  { id: "timed", name: "Timed", tests: ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600", "time-60-pn"], first: "time-60" },
  { id: "words", name: "Words", tests: ["words-10", "words-25", "words-50", "words-100", "words-200", "words-500"], first: "words-50" },
  /* Service, the effort board (release 311): a page of its own. */
  { id: "service", name: "Service", href: "/leaderboards/service/" },
  { id: "daily", name: "Daily", tests: ["daily"], first: "daily" },
  { id: "weekly", name: "Weekly", tests: ["weekly"], first: "weekly" },
  { id: "year", name: "Year", tests: ["year"], first: "year" },
  { id: "quotes", name: "Quotes", tests: ["quote-short", "quote-medium", "quote-long"], first: "quote-short" },
  { id: "dialogue", name: "Dialogue", tests: ["dialogue-short", "dialogue-medium", "dialogue-long"], first: "dialogue-short" },
  { id: "longfacts", name: "Long facts", tests: FACT_BOARDS, first: FACT_BOARDS[0] },
  { id: "songs", name: "Songs", tests: ["song"], first: "song" },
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
  if (optionLabel(test)) return optionLabel(test);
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

/* The periods a board's tabs offer (release 275): a test's board has
   This week, This season and All time (This month and the closed
   periods are in More filters); the Daily is Today, the Weekly This
   week, the Year this year, each one tab. [{ id, name }]. */
export function periodTabs(spec, year) {
  if (!spec) return [];
  if (spec.windowed) return [{ id: "week", name: "This week" }, { id: "season", name: "This season" }, { id: "all", name: "All time" }];
  if (spec.daily) return [{ id: "day", name: "Today" }];
  if (spec.weekly) return [{ id: "week", name: "This week" }];
  if (spec.yearly) return [{ id: "year", name: year ? String(year) : "This year" }];
  return [{ id: "all", name: "All time" }];
}

/* ── Finding a board by words (release 275) ─────────────────────────
   "60 polish", "python", "daily", "text of the year", "500 words
   german": every word of the query must begin a word of the board's
   description (its kind, its name, its language and a few plain
   synonyms). A query that names no language finds the boards in the
   language the page is in. The boards of a game or a group of endless
   runs are found by their names, from the page's own data. */
const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const EXTRA = {
  timed: "time seconds minutes timed test", words: "words word test", daily: "daily today day", weekly: "weekly week challenge",
  year: "year yearly text of the year", quotes: "quote quotes", longfacts: "long fact facts source", songs: "song songs verse lyrics", code: "code programming", skill: "skill xp", "time-typed": "time typed effort",
};
function describe(kind, test, lang) {
  const parts = [kind.name, EXTRA[kind.id] || "", optionName(test), test === "time-60-pn" ? "60 seconds punctuation numbers" : ""];
  if (hasWordList(kind.id, test)) parts.push(languageName(lang), lang);
  return norm(parts.join(" ")).split(" ");
}
const matches = (q, words) => q.every((w) => words.some((x) => x.startsWith(w)));

/* [{ kind, test, lang, board, name } | { kind, link, href, name }], at
   most `max`, in the order the three choices list them. */
export function findBoards(query, { lang = "en", links = { games: [], endless: [] }, max = 8 } = {}) {
  const q = norm(query).split(" ").filter(Boolean);
  if (!q.length) return [];
  /* A language the query names, by its name or its code ("pl"). */
  const named = LANGUAGES.filter((l) => q.some((w) => norm(l.name).startsWith(w) && w.length >= 3 || w === l.code));
  const langs = named.length ? named.map((l) => l.code) : [lang];
  const out = [];
  for (const kind of KINDS) {
    if (kind.link) {
      for (const g of (links[kind.id] || [])) {
        if (matches(q, norm(`${kind.name} ${kind.id === "games" ? "game" : "endless runs"} ${g.title}`).split(" "))) out.push({ kind: kind.id, link: g.id, href: g.href, name: `${g.title} boards` });
      }
      continue;
    }
    /* Service (release 311): one board, on a page of its own. */
    if (kind.href) {
      if (matches(q, ["service", "effort", "points"])) out.push({ kind: kind.id, href: kind.href, name: "Service board" });
      continue;
    }
    for (const test of kind.tests) {
      const many = hasWordList(kind.id, test);
      for (const l of many ? langs : ["en"]) {
        /* A language-less board is found whatever language is named, but
           only once. */
        if (!matches(q.filter((w) => many || !named.some((n) => norm(n.name).startsWith(w) || w === n.code)), describe(kind, test, l))) continue;
        const board = boardOfChoice(kind.id, test, l);
        if (out.some((x) => x.board === board)) continue;
        out.push({ kind: kind.id, test, lang: l, board, name: many ? `${optionName(test)}, ${languageName(l)}` : kind.tests.length > 1 ? `${kind.name}: ${optionName(test)}` : optionName(test) });
      }
    }
  }
  return out.slice(0, max);
}
export { boardLanguage };
