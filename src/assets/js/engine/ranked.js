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
import { FACT_BATCHES } from "./ranked-facts/batches.js";
import { RANKED_WORDS } from "./ranked-words.js";
import { RANKED_LANGS } from "./ranked-words/langs.js";
import { YEAR_TEXTS } from "./ranked-year-texts.js";
import { ALL_REGISTRY } from "./layout-registry.js";
import { CODE_LISTS, CODE_LIST_NAMES } from "./ranked-words/code-langs.js";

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
/* The quote boards' frozen quotes, { short, medium, long }, registered
   the same way (ranked-quotes.js): the account service registers them,
   the browser only for a quote run. */
let QUOTES = {};
/* Release 37 (plans/boards.md, Q1 to Q3): each of those quotes also has
   a board of its own, whose id is the quote's id ("q-anthony-failure").
   Its text is the frozen copy, so its proofs replay as long as the site
   lasts; a quote typed with other keys than the plain ones (curly quotes,
   dashes) or longer than a passage has no board. */
/** @type {Map<string, string>} */
let QUOTE_BY_ID = new Map();
export function useRankedQuotes(q) {
  if (q && typeof q === "object") {
    QUOTES = q;
    /** @type {Map<string, string>} */
    const byId = new Map();
    for (const list of Object.values(q)) if (Array.isArray(list)) for (const x of list) byId.set(String(x.id), String(x.text));
    QUOTE_BY_ID = byId;
  }
}
export const hasRankedQuotes = () => !!(QUOTES.short && QUOTES.short.length);
/* Is this the id of a quote with a board of its own? Only quote ids,
   which begin "q-", can be; no test's board does. */
export const QUOTE_BOARD_RE = /^q-[a-z0-9-]{1,120}$/;
export const isQuoteBoard = (board) => typeof board === "string" && QUOTE_BOARD_RE.test(board) && QUOTE_BY_ID.has(board);
/* The spec of a quote's board: one run to the last word of the quote,
   kept for all time only (a top ten that never closes). */
function quoteBoardSpec(id) {
  return Object.freeze({
    id, test: "quote", quote: id, mode: "words", duration: 0, words: 0,
    daily: false, weekly: false, yearly: false, windowed: false,
    list: "quote-one", ttlMin: 10,
  });
}
/* The dialogue boards' frozen passages, { short, medium, long }
   (ranked-dialogue.js, rating plan P6), registered the same way: the
   account service registers them, the browser only for a dialogue run. */
let DIALOGUE = {};
export function useRankedDialogue(d) {
  if (d && typeof d === "object") DIALOGUE = d;
}
export const hasRankedDialogue = () => !!(DIALOGUE.short && DIALOGUE.short.length);
/* The song board's frozen stanzas, one list of 1,200 (ranked-songs.js,
   rating plan P7), registered the same way. */
let SONGS = [];
export function useRankedSongs(list) {
  if (Array.isArray(list)) SONGS = list;
}
export const hasRankedSongs = () => SONGS.length > 0;
/* The long facts' frozen batches (ranked-facts/<batch>.js, rating plan
   P8), one list a batch, registered the same way. Each batch has a board
   of its own, so a later batch never changes the texts an older board's
   runs replay against. */
/** @type {Record<string, readonly any[]>} */
const FACTS = {};
export function useRankedFacts(batch, list) {
  if (typeof batch === "string" && Array.isArray(list)) FACTS[batch] = list;
}
export const hasRankedFacts = (batch) => Object.prototype.hasOwnProperty.call(FACTS, batch) && FACTS[batch].length > 0;
/* The weekly challenge's passages, registered the same way. */
let PASSAGES = [];
export function useRankedPassages(list) {
  if (Array.isArray(list) && list.length) PASSAGES = list;
}
export const hasRankedPassages = () => PASSAGES.length > 0;
export function useRankedWords(lang, list) {
  if (typeof lang === "string" && Array.isArray(list) && list.length) WORDS[lang] = list;
}
export const hasRankedWords = (lang) => !!WORDS[lang || "en"];
/* A language's frozen words as registered, or null (the rating measures
   a text against them, engine/rating.js referenceMeasure). */
export const rankedWordList = (lang) => WORDS[lang || "en"] || null;

/* Bump together with new board ids if the list or the text recipe ever
   changes; old entries keep replaying against the old recipe. */
export const RANKED_LIST_VERSION = 1;

/* mode     "time": runs to the bell; "words": runs to the last word.
   duration seconds, time boards only.
   words    how many words of text. Time boards get far more than anyone
            can type in the time (250 wpm for 60 s is 250 words).
   daily    the seed is the UTC date, so everyone types the same text
            that day; its period is that date.
   weekly   the same for the ISO week (release 31); its period is the week.
   yearly   the text of the year; its period is the year.
   windowed a test whose text is fresh on every run, kept in four
            windows: this week, this month, this season, all time.
   decor    "pn": punctuation and numbers are added to the words.
   list     "code": the `code` word list (ranked-words/code-<code>.js);
            "quote": a quote of `bucket` length, picked by the seed from
            a frozen list (ranked-quotes.js); "passage": a passage from a
            book of the library (ranked-passages.js), the weekly
            challenge's; "dialogue": a passage of spoken lines of
            `bucket` length, picked by the seed from a frozen list
            (ranked-dialogue.js); "song": one stanza of a song, picked by
            the seed from a frozen list of 1,200 (ranked-songs.js); "fact":
            one long fact of the frozen batch named by `batch`, picked by
            the seed from that batch's list (ranked-facts/<batch>.js).
   ttlMin   how long a ticket lasts, in minutes: ten, or more for a
            long run, which must fit inside it.

   Release 31 (plans/boards.md, L4, and the owner's "More ranked runs"
   of 14 November 2026): every test has a board in every language where
   that makes sense. "time-15" is English; "time-15-pl" is the same test
   on the Polish words. Quotes and the weekly challenge's passages are
   English, as the site's quotes and library are; each code list is its
   own run. */
const T = (mode, n, extra = {}) => Object.freeze({
  mode, duration: mode === "time" ? n : 0,
  /* Enough words that 250 wpm never runs out, and never fewer than the
     400 the first two time boards were built with (their proofs replay
     against these texts). The flag limit rose to 285 wpm on November
     22, 2026 (engine/limits.js, FLAG_WPM); this recipe did not, since
     every entry of a board replays against it. */
  words: mode === "time" ? Math.max(400, Math.ceil((n / 60) * 250 * 1.05)) : n,
  ...extra,
});
export const TESTS = Object.freeze({
  "time-15": T("time", 15),
  "time-30": T("time", 30),
  "time-60": T("time", 60),
  "time-120": T("time", 120, { ttlMin: 13 }),
  "time-300": T("time", 300, { ttlMin: 16 }),
  "time-600": T("time", 600, { ttlMin: 21 }),
  "words-10": T("words", 10),
  "words-25": T("words", 25),
  "words-50": T("words", 50),
  "words-100": T("words", 100, { ttlMin: 15 }),
  "words-200": T("words", 200, { ttlMin: 25 }),
  "words-500": T("words", 500, { ttlMin: 45 }),
  "quote-short": T("words", 0, { list: "quote", bucket: "short", english: true }),
  "quote-medium": T("words", 0, { list: "quote", bucket: "medium", english: true }),
  "quote-long": T("words", 0, { list: "quote", bucket: "long", english: true, ttlMin: 15 }),
  "daily": T("words", 50, { fixed: "day" }),
  "dialogue-short": T("words", 0, { list: "dialogue", bucket: "short", english: true }),
  "dialogue-medium": T("words", 0, { list: "dialogue", bucket: "medium", english: true }),
  "dialogue-long": T("words", 0, { list: "dialogue", bucket: "long", english: true, ttlMin: 15 }),
  "song": T("words", 0, { list: "song", english: true, ttlMin: 15 }),
  /* One board a rated batch of long facts, named for it. */
  ...Object.fromEntries(FACT_BATCHES.map(([batch]) => [`fact-${batch}`, T("words", 0, { list: "fact", batch, english: true, ttlMin: 15 })])),
  "weekly": T("words", 0, { list: "passage", fixed: "week", english: true, ttlMin: 15 }),
  /* From 2027 the year's text is 380 to 480 words (release 275), so its
     ticket lasts as long as 500 words' does. */
  "year": T("words", 0, { fixed: "year", english: true, ttlMin: 45 }),
  "time-60-pn": T("time", 60, { decor: "pn" }),
  /* A 60-second run for each code word list with a board (the owner's
     answer of 14 November; scripts/build-ranked-quotes.mjs names them):
     "code-js", "code-py"... */
  ...Object.fromEntries(CODE_LISTS.map((c) => [`code-${c}`, T("time", 60, { list: "code", code: c, english: true })])),
});
export { CODE_LISTS, CODE_LIST_NAMES };
/* The longest a ticket lasts, for the sweep of unspent ones. */
export const MAX_TTL_MIN = Math.max(10, ...Object.values(TESTS).map((t) => t.ttlMin || 10));

function specOf(test, lang) {
  const t = TESTS[test];
  /* "daily" keeps its old id, and "daily-pl" its: a language goes after
     the test's name, as it does for every board. */
  const id = lang ? `${test}-${lang}` : test;
  return [id, Object.freeze({
    id, test, mode: t.mode, duration: t.duration, words: t.words,
    daily: t.fixed === "day", weekly: t.fixed === "week", yearly: t.fixed === "year",
    windowed: !t.fixed,
    ...(t.decor ? { decor: t.decor } : {}),
    ...(t.list ? { list: t.list } : {}),
    ...(t.bucket ? { bucket: t.bucket } : {}),
    ...(t.batch ? { batch: t.batch } : {}),
    ...(t.code ? { code: t.code } : {}),
    ...(lang ? { lang } : {}),
    ttlMin: t.ttlMin || 10,
  })];
}
export const BOARDS = Object.freeze(Object.fromEntries(Object.entries(TESTS).flatMap(([test, t]) => [
  specOf(test, null),
  ...(t.english ? [] : RANKED_LANGS.map((c) => specOf(test, c))),
])));
export { RANKED_LANGS };
/* The board of a language's daily text: "daily" for English. */
export const dailyBoardFor = (lang) => boardFor("daily", lang);
/* The board of a test in a language: "time-15" for English,
   "time-15-pl" for Polish; the test itself where it has no languages. */
export function boardFor(test, lang) {
  if (!TESTS[test]) return test;
  if (TESTS[test].english) return test;
  return lang && lang !== "en" && RANKED_LANGS.includes(lang) ? `${test}-${lang}` : test;
}
/* Does this test have a board in each language? */
export const testHasLanguages = (test) => !!TESTS[test] && !TESTS[test].english;
/* How long a board's ticket lasts, in ms. */
export const ticketTtlMs = (board) => ((boardSpec(board) || {}).ttlMin || 10) * 60000;
/* The test a board is of ("time-15" for "time-15-pl"; "daily" for every
   daily board) and its language ("en" when it names none). */
export const boardTest = (board) => { const s = boardSpec(board); return s ? s.test : null; };
export const boardLang = (board) => { const s = boardSpec(board); return (s && s.lang) || "en"; };

export const BOARD_IDS = Object.freeze(Object.keys(BOARDS));

/* The weekly typing hour (release 63; engine/hour.js): a 60-second run
   on the ranked words, like "time-60", whose seed only the account
   service knows until the hour opens. Its period is the ISO week. It is
   not in BOARDS, so the Ranked runs page, the leaderboards and Most
   improved never list it: it has a page of its own. */
const HOUR_SPEC = Object.freeze({
  id: "hour", test: "hour", mode: "time", duration: 60, words: TESTS["time-60"].words,
  daily: false, weekly: false, yearly: false, windowed: false, hour: true, ttlMin: 10,
});

export function boardSpec(board) {
  if (Object.prototype.hasOwnProperty.call(BOARDS, board)) return BOARDS[board];
  if (board === "hour") return HOUR_SPEC;
  return isQuoteBoard(board) ? quoteBoardSpec(board) : null;
}

/* A library board (plans/rating-and-competition.md, P1; the owner,
   December 20, 2026): a board whose text is a quote or a passage from a
   book, the quote boards, each quote's own board, the dialogue boards,
   the song board, the long facts' boards, the weekly challenge and the year's text. There a plain letter types its accented form (e
   types é), as it does in the library modes on the practice page
   (plain-keys.js LIBRARY_MODES). A word board, in any language, is not
   one: there the accent is the thing practised. Curly quotes and dashes
   need no rule here, since their plain keys type them on every board.
   The page's engine (pages/ranked-run.js, live-run.js, duel-run.js), the
   replay that verifies a run (verify.js, on the page and in the account
   service) and the /r/ replay of a proof all read this one answer, so a
   run scores the same in all of them. */
export function boardPlainLetters(board) {
  const s = boardSpec(board);
  return !!s && (s.list === "quote" || s.list === "quote-one" || s.list === "dialogue" || s.list === "song" || s.list === "fact" || s.list === "passage" || !!s.yearly);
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

/* From this moment a ranked run lines up again at each space
   (engine/word-line.js), as tests on the practice page do (the owner,
   December 22, 2026; plans/slips.md, S5). It is 00:00 UTC on January 1,
   2027, when the day, the month, the season and the year turn over
   together, so each of those boards holds one rule. The account service
   alone reads it, as it issues a ticket (workers/api/src/lb/ticket.ts): the
   ticket names the rule and the page types by it, so two clocks can never
   disagree about a run. */
export const RANKED_LINES_FROM = Date.UTC(2027, 0, 1);
/* And 30 days on, a page open since before is no longer taken: a run on a
   ticket that names the rule must have been typed by it (S6). */
export const RANKED_LINES_ONLY = RANKED_LINES_FROM + 30 * 86400000;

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
  if (spec.weekly || spec.hour) return periodOf("week", ms);
  return spec.daily ? utcDay(ms) : "all";
}

/* ── Windows (release 31; plans/boards.md, L2 and L3) ──────────────
   A test's board is kept four times over: this week, this month, this
   season and all time. Weeks run from Monday, seasons are the calendar
   quarters, and every window turns over at 00:00 UTC, as the daily
   boards do. A period names its window by its shape:
     "all"          all time
     "2026-W46"     an ISO week (Monday to Sunday, UTC)
     "2026-11"      a month
     "2026-Q4"      a season, a calendar quarter
     "2026-11-14"   a day (the daily boards)
     "2026"         a year (the text of the year) */
export const WINDOWS = Object.freeze(["week", "month", "season", "all"]);
const DAY = 86400000;
const pad2 = (n) => String(n).padStart(2, "0");
/* The Monday 00:00 UTC on or before `ms`. 1970-01-01 was a Thursday. */
function mondayOf(ms) {
  const d = Math.floor(ms / DAY);
  return (d - ((d + 3) % 7)) * DAY;
}
export function windowOf(period) {
  const p = String(period || "");
  if (p === "all") return "all";
  if (/^\d{4}-W\d{2}$/.test(p)) return "week";
  if (/^\d{4}-Q[1-4]$/.test(p)) return "season";
  if (/^\d{4}-\d{2}-\d{2}$/.test(p)) return "day";
  if (/^\d{4}-\d{2}$/.test(p)) return "month";
  if (/^\d{4}$/.test(p)) return "year";
  return null;
}
/* The period of a window that holds the moment `ms`. */
export function periodOf(win, ms) {
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  switch (win) {
    case "all": return "all";
    case "day": return utcDay(ms);
    case "month": return `${y}-${pad2(d.getUTCMonth() + 1)}`;
    case "season": return `${y}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
    case "year": return String(y);
    case "week": {
      const thu = mondayOf(ms) + 3 * DAY;
      const iy = new Date(thu).getUTCFullYear();
      return `${iy}-W${pad2(Math.floor((thu - Date.UTC(iy, 0, 1)) / DAY / 7) + 1)}`;
    }
    default: return null;
  }
}
/* When a period begins, in ms; null for "all" or a period that is not one. */
export function periodStart(period) {
  const p = String(period || "");
  const win = windowOf(p);
  const y = Number(p.slice(0, 4));
  switch (win) {
    case "day": return Date.parse(`${p}T00:00:00Z`);
    case "month": return Date.UTC(y, Number(p.slice(5, 7)) - 1, 1);
    case "season": return Date.UTC(y, (Number(p.slice(6)) - 1) * 3, 1);
    case "year": return Date.UTC(y, 0, 1);
    case "week": {
      const w = Number(p.slice(6));
      if (w < 1 || w > 53) return null;
      const start = mondayOf(Date.UTC(y, 0, 4)) + (w - 1) * 7 * DAY;
      return periodOf("week", start) === p ? start : null;
    }
    default: return null;
  }
}
/* The period `n` steps after `period` in its own window (n < 0: before). */
export function shiftPeriod(period, n) {
  const win = windowOf(period);
  const start = periodStart(period);
  if (start == null) return null;
  const d = new Date(start);
  const y = d.getUTCFullYear(), m = d.getUTCMonth();
  switch (win) {
    case "day": return periodOf("day", start + n * DAY);
    case "week": return periodOf("week", start + n * 7 * DAY);
    case "month": return periodOf("month", Date.UTC(y, m + n, 1));
    case "season": return periodOf("season", Date.UTC(y, m + 3 * n, 1));
    case "year": return String(y + n);
    default: return null;
  }
}
/* When a period ends, which is when the next begins; null for "all". */
export const periodEnd = (period) => { const n = shiftPeriod(period, 1); return n == null ? null : periodStart(n); };

/* Every period a run started at `ms` counts toward on its board: a
   test's four windows, the daily board's day, the year's board's year. */
export function periodsFor(board, ms) {
  const spec = boardSpec(board);
  if (!spec) return [];
  if (spec.windowed) return WINDOWS.map((w) => periodOf(w, ms));
  return [periodFor(board, ms)];
}

/* ── Layouts (release 31; plans/boards.md, L5) ─────────────────────
   A run's layout is the keyboard layout setting it was typed with. It
   shows on the entry and makes a board for each layout. The server
   cannot check it, so it only takes an id from the site's own list,
   never words. */
export const RANKED_LAYOUTS = Object.freeze(ALL_REGISTRY.map((l) => l.id));
const LAYOUT_NAMES = Object.fromEntries(ALL_REGISTRY.map((l) => [l.id, l.name]));
export const isRankedLayout = (id) => typeof id === "string" && Object.prototype.hasOwnProperty.call(LAYOUT_NAMES, id);
export const layoutName = (id) => (isRankedLayout(id) ? LAYOUT_NAMES[id] : "");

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

/* The weekly challenge's seed for an ISO week ("2026-W46"). */
export function weeklySeed(week) {
  return fnv1a("guerillatype-weekly-v1:" + String(week));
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
  /* The year's board: its seed is the year, its text that year's passage.
     From 2027 a passage keeps its paragraphs, joined by "\n"
     (ranked-year-texts.js); each break is typed as one space, as a
     book's paragraphs are, so the text a run types and the server
     replays has a space there. 2026's text has none. */
  if (spec.yearly) {
    const t = YEAR_TEXTS[String(seed)];
    if (!t) throw new Error("no text for the year " + seed);
    return String(t.text).replace(/\n/g, " ").split(" ");
  }
  /* A quote's own board: that quote, whatever the seed. */
  if (spec.list === "quote-one") return String(QUOTE_BY_ID.get(String(spec.quote))).split(" ");
  /* A quote board: the seed picks one quote of the length. */
  if (spec.list === "quote") {
    const list = QUOTES[spec.bucket];
    if (!list || !list.length) throw new Error("the ranked quotes are not loaded");
    return String(list[seed % list.length].text).split(" ");
  }
  /* A dialogue board: the seed picks one passage of the length. */
  if (spec.list === "dialogue") {
    const list = DIALOGUE[spec.bucket];
    if (!list || !list.length) throw new Error("the ranked dialogue is not loaded");
    return String(list[seed % list.length].text).split(" ");
  }
  /* The song board: the seed picks one stanza of the 1,200. */
  if (spec.list === "song") {
    if (!SONGS.length) throw new Error("the ranked songs are not loaded");
    return String(SONGS[seed % SONGS.length].text).split(" ");
  }
  /* A long facts board: the seed picks one fact of its batch. */
  if (spec.list === "fact") {
    const list = FACTS[spec.batch];
    if (!list || !list.length) throw new Error("the ranked long facts are not loaded");
    return String(list[seed % list.length].text).split(" ");
  }
  /* The weekly challenge: the seed (the week's) picks a passage. */
  if (spec.list === "passage") {
    if (!PASSAGES.length) throw new Error("the ranked passages are not loaded");
    return String(PASSAGES[seed % PASSAGES.length].text).split(" ");
  }
  const key = spec.list === "code" ? `code-${spec.code}` : spec.lang || "en";
  const RANKED_WORDS = WORDS[key];
  if (!RANKED_WORDS) throw new Error("the words of " + key + " are not loaded");
  const rng = mulberry32(seed >>> 0);
  const out = [];
  /* A fresh shuffle per pass, so a board longer than the list still
     never repeats a word inside one pass. */
  while (out.length < spec.words) {
    const pass = shuffle(RANKED_WORDS, rng);
    for (const w of pass) {
      if (out.length >= spec.words) break;
      out.push(w);
    }
  }
  return spec.decor === "pn" ? decorate(out, rng) : out;
}

/* Punctuation and numbers, drawn from the same generator after the
   words, so the server and the browser build the same text: a number
   in place of about one word in ten, sentences of a few words with a
   capital at the start and a full stop, question mark or exclamation
   mark at the end, and now and then a comma, a colon or a semicolon
   after a word. Written for the ranked runs; it is not the practice
   page's own punctuation, which may change, while a board's text may
   not. */
function decorate(words, rng) {
  const out = [];
  let start = true;
  for (let i = 0; i < words.length; i++) {
    let w = rng() < 0.1 ? String(Math.floor(rng() * (rng() < 0.5 ? 100 : 10000))) : words[i];
    if (start) w = w.charAt(0).toUpperCase() + w.slice(1);
    start = false;
    const last = i === words.length - 1;
    const r = rng();
    if (last || r < 0.1) {
      const e = rng();
      w += e < 0.8 ? "." : e < 0.9 ? "?" : "!";
      start = true;
    } else if (r < 0.2) {
      const e = rng();
      w += e < 0.8 ? "," : e < 0.9 ? ";" : ":";
    }
    out.push(w);
  }
  return out;
}

/* The text of a ranked run: rankedWords joined with single spaces.
   @returns {string} */
export function rankedText(board, seed) {
  return rankedWords(board, seed).join(" ");
}

/* The long fact a run of a long facts board typed, with its source for
   the results card, or null for any other board or text. */
export function rankedFactOf(board, text) {
  const spec = boardSpec(board);
  const list = spec && spec.list === "fact" ? FACTS[spec.batch] : null;
  return (list && list.find((f) => f.text === text)) || null;
}

/* The year's board: the year its seed names, and that year's passage. */
export const yearSeed = (year) => Number(year);
export const yearText = (year) => YEAR_TEXTS[String(year)] || null;
/* The year's passage as its paragraphs, for the page to draw each as a
   block (typing-engine.js joins them with one space, the text above). */
export const yearParagraphs = (year) => {
  const t = YEAR_TEXTS[String(year)];
  return t ? String(t.text).split("\n") : null;
};

export default { BOARDS, BOARD_IDS, RANKED_PREFS, boardSpec, periodFor, utcDay, dailySeed, weeklySeed, isSeed, rankedWords, rankedText };
