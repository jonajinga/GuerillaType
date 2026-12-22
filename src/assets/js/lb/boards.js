/* Leaderboards, the browser's half: what a board is called, what a
   refusal means in plain words, whether a finished ranked run may be
   sent to a board, and how a stored proof becomes a /r/ link.

   Pure on purpose: no DOM, no fetch, no account state. The practice page
   (pages/ranked-run.js) and the leaderboards page
   (pages/leaderboards-boot.js) both import it, and scripts/
   check-leaderboards.mjs imports it in Node to check the /r/ link it
   builds against the one the page opened. Everything that talks to the
   server is in net/lb-api.js.

   The numbers on a board are always the server's. This file never
   decides what goes on a board; it only decides whether it is worth
   ASKING, by running the same verifier the Worker runs
   (engine/verify.js) before a ranked run posts itself (pages/
   ranked-run.js) or a quote run posts itself (lb/quote-board.js). A
   run that the server would refuse is never sent, so a ticket is never
   spent on it, and a ranked run's card says why. */

import { BOARDS, boardSpec, boardPlainLetters, boardFor, RANKED_PREFS, utcDay, RANKED_LANGS, CODE_LISTS, CODE_LIST_NAMES, windowOf, periodOf, periodStart, boardTest, boardLang, rankedText } from "../engine/ranked.js";
import { RANKED_LANG_NAMES } from "../engine/ranked-words/langs.js";
import { FACT_BATCHES, FACT_BOARDS } from "../engine/ranked-facts/batches.js";
import { verifyRun } from "../engine/verify.js";
import { lineFor } from "../engine/metrics.js";
import {
  buildFragment, decodeLog, fromBase64Url, encodeLog, toBase64Url,
  MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, linesUp, withoutRule,
} from "../share/codec.js";
import { FLAG_WPM } from "../engine/limits.js";
import { shownAccuracy } from "../util/number-look.js";

/* The runs, in the groups the Ranked runs page and the Filters sheet
   list them in (the owner's "More ranked runs" of 14 November 2026). */
export const TEST_GROUPS = [
  ["Time", ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600"]],
  ["Words", ["words-10", "words-25", "words-50", "words-100", "words-200", "words-500"]],
  ["Texts", ["quote-short", "quote-medium", "quote-long", "dialogue-short", "dialogue-medium", "dialogue-long", ...FACT_BOARDS, "song", "daily", "weekly", "year"]],
  ["Other", ["time-60-pn", ...CODE_LISTS.map((c) => `code-${c}`)]],
];
/* Every run, in that order. */
export const BOARD_ORDER = TEST_GROUPS.flatMap(([, list]) => list);

/* The leaderboards hub (release 81; plans/boards.md, "Release 81, the
   leaderboards hub"): every board, in five groups, [id, title, tests].
   The texts everyone types the same come first, since they are the
   boards of the day and the week; then the timed tests with the one
   that adds punctuation and numbers, the word tests, the quotes, and a
   board for each code word list. Every test is in exactly one group
   (check-leaderboards-hub holds it). */
export const HUB_GROUPS = [
  ["shared", "Today, this week, and this year", ["daily", "weekly", "year"]],
  ["timed", "Timed", ["time-15", "time-30", "time-60", "time-120", "time-300", "time-600", "time-60-pn"]],
  ["words", "Words", ["words-10", "words-25", "words-50", "words-100", "words-200", "words-500"]],
  ["quotes", "Quotes", ["quote-short", "quote-medium", "quote-long"]],
  ["dialogue", "Dialogue", ["dialogue-short", "dialogue-medium", "dialogue-long"]],
  ["longfacts", "Long facts", FACT_BOARDS],
  ["songs", "Songs", ["song"]],
  ["code", "Code", CODE_LISTS.map((c) => `code-${c}`)],
  /* Release 88: two boards that are not of one test. Time typed counts
     effort in every language; Skill is measured speed in the language chosen
     (engine/time-skill.js). */
  ["time-skill", "Time and skill", ["time-typed", "skill"]],
];
/* The board a hub row opens in a language: a test's board, "time-typed"
   in every language, and "skill" or "skill-pl". */
export function hubBoardFor(test, lang) {
  if (test === "skill") return lang && lang !== "en" && RANKED_LANGS.includes(lang) ? `skill-${lang}` : "skill";
  return boardFor(test, lang);
}
/* A board's name on the hub, where its group already says what kind it
   is: "15 seconds", "Short quote", "Daily 50 words", "Python". */
export function hubName(test) {
  if (test === "time-typed") return "Time typed";
  if (test === "skill") return "Skill";
  if (/^code-/.test(test)) return CODE_LIST_NAMES[test.slice(5)] || test;
  if (test === "daily" || test === "time-60-pn") return NAMES[test].long;
  return NAMES[test] ? NAMES[test].short : String(test || "");
}
/* What a board with no entry yet says, by the period it opens on. */
export function noRunsText(test) {
  if (test === "time-typed") return "No time typed yet this week. Be the first.";
  if (test === "skill") return "Nobody is on this board yet.";
  const spec = boardSpec(test);
  const when = spec && spec.daily ? "today" : spec && spec.yearly ? "this year" : "this week";
  return `No runs yet ${when}. Be the first.`;
}
/* The daily boards, English first, then each language by its name. */
export const DAILY_BOARDS = ["daily", ...RANKED_LANGS.map((c) => `daily-${c}`)];

/* Names a person reads. Short ones for rows and the sheet, long ones
   for headings. */
const NAMES = {
  "time-15": { short: "15 seconds", long: "15-second test" },
  "time-30": { short: "30 seconds", long: "30-second test" },
  "time-60": { short: "60 seconds", long: "60-second test" },
  "time-120": { short: "2 minutes", long: "2-minute test" },
  "time-300": { short: "5 minutes", long: "5-minute test" },
  "time-600": { short: "10 minutes", long: "10-minute test" },
  "words-10": { short: "10 words", long: "10-word test" },
  "words-25": { short: "25 words", long: "25-word test" },
  "words-50": { short: "50 words", long: "50-word test" },
  "words-100": { short: "100 words", long: "100-word test" },
  "words-200": { short: "200 words", long: "200-word test" },
  "words-500": { short: "500 words", long: "500-word test" },
  "quote-short": { short: "Short quote", long: "Short quotes" },
  "quote-medium": { short: "Medium quote", long: "Medium quotes" },
  "quote-long": { short: "Long quote", long: "Long quotes" },
  "dialogue-short": { short: "Short dialogue", long: "Short dialogue" },
  "dialogue-medium": { short: "Medium dialogue", long: "Medium dialogue" },
  "dialogue-long": { short: "Long dialogue", long: "Long dialogue" },
  /* A long facts board is named for its batch's topic: "Space" under the
     kind's own heading, "Long facts, space" wherever it stands alone. */
  ...Object.fromEntries(FACT_BATCHES.map(([batch, name]) => [`fact-${batch}`, { short: `Long facts, ${name.toLowerCase()}`, long: `Long facts, ${name.toLowerCase()}`, option: name }])),
  "song": { short: "Songs", long: "Songs" },
  "daily": { short: "Daily", long: "Daily 50 words" },
  "weekly": { short: "Weekly challenge", long: "Weekly challenge" },
  "year": { short: "Text of the year", long: "Text of the year" },
  /* The weekly typing hour (release 63): a page of its own, on no list. */
  "hour": { short: "Weekly hour", long: "Weekly hour" },
  "time-60-pn": { short: "Punctuation and numbers", long: "60 seconds with punctuation and numbers" },
  /* Each code list: "Code: Python", "60 seconds of Python". */
  ...Object.fromEntries(CODE_LISTS.map((c) => [`code-${c}`, { short: `Code: ${CODE_LIST_NAMES[c]}`, long: `60 seconds of ${CODE_LIST_NAMES[c]}` }])),
};
/* What a board is called inside its kind's own list, where the kind's
   name already says what it is ("Space" under Long facts), or null. */
export const optionLabel = (test) => (NAMES[test] && NAMES[test].option) || null;
/* "Polish": the language of any board ("English" for one that names none). */
export function boardLanguage(board) {
  const l = boardLang(board);
  return l === "en" ? "English" : RANKED_LANG_NAMES[l] || "";
}
export const dailyLanguage = boardLanguage;

/* "60-second test", "60-second test, Polish"; short: "60 seconds". */
export function boardName(board, form = "long") {
  const spec = boardSpec(board);
  /* A quote's own board (release 37): the quote's first words. */
  if (spec && spec.test === "quote") {
    if (form === "short") return "Quote";
    const words = rankedText(board, 0).split(" ");
    return `"${words.slice(0, 6).join(" ")}${words.length > 6 ? "…" : ""}"`;
  }
  const n = spec ? NAMES[spec.test] : NAMES[board];
  if (!n) return String(board || "");
  if (form === "short") return n.short;
  return spec && spec.lang ? `${n.long}, ${boardLanguage(board)}` : n.long;
}

/* A board as a sentence names it: "the 30-second board", "the 50-word
   board in Polish", "the daily board", "the Python board". The card of
   a run that posted itself says "Posted to the 30-second board"
   (pages/ranked-run.js). */
export function boardPhrase(board) {
  const spec = boardSpec(board);
  if (!spec) return "the board";
  if (spec.test === "quote") return "the quote's board";
  const n = NAMES[spec.test];
  if (!n) return "the board";
  const lang = spec.lang && boardLang(board) !== "en" ? ` in ${boardLanguage(board)}` : "";
  if (/ test$/.test(n.long)) return `the ${n.long.replace(/ test$/, "")} board${lang}`;
  if (spec.list === "code") return `the ${CODE_LIST_NAMES[spec.code]} board`;
  return `the ${n.short.toLowerCase()} board${lang}`;
}

/* ── Windows, in words (release 31) ────────────────────────────────
   The names in the Filters sheet, and the name of the period on
   screen: "This week" while it runs, "Week of November 2" once it has
   closed. */
export const WINDOW_NAMES = { week: "This week", month: "This month", season: "This season", all: "All time" };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export function periodName(period, now = Date.now()) {
  const win = windowOf(period);
  if (win === "all") return "All time";
  if (win === "day") return longDate(period);
  if (win === "year") return period;
  if (win && periodOf(win, now) === period) return WINDOW_NAMES[win];
  const start = periodStart(period);
  if (start == null) return "";
  const d = new Date(start);
  const m = d.getUTCMonth(), y = d.getUTCFullYear();
  if (win === "week") return `Week of ${MONTHS[m]} ${d.getUTCDate()}${y === new Date(now).getUTCFullYear() ? "" : `, ${y}`}`;
  if (win === "month") return `${MONTHS[m]} ${y}`;
  if (win === "season") return `${MONTHS[m]} to ${MONTHS[m + 2]} ${y}`;
  return "";
}
/* "this week's board", "the November 2026 board": a period inside a sentence. */
export function periodPhrase(period, now = Date.now()) {
  const win = windowOf(period);
  if (win === "all") return "the all-time board";
  if (win === "day") return periodOf("day", now) === period ? "today's board" : `the board of ${longDate(period)}`;
  if (win && periodOf(win, now) === period) return `this ${win}'s board`;
  if (win === "week") return `the board of the ${periodName(period, now).replace(/^Week/, "week")}`;
  return `the ${periodName(period, now)} board`;
}
export { boardTest };

/* A board the leaderboards show. The weekly hour (release 63) is not
   one: its runs stay off the boards, and its page is /weekly-hour/. */
export const isBoard = (b) => !!boardSpec(b) && b !== "hour";

/* "YYYY-MM-DD" today, in UTC: the daily board's period. Every person on
   earth types the same daily text for the same 24 hours, so the day has
   to be one clock, and UTC is the one the server uses. */
export const todayUtc = (now = Date.now()) => utcDay(now);

/* The first daily board there can be (the Worker refuses earlier ones). */
export const FIRST_DAY = "2026-01-01";

/* "1st", "22nd", "113th": a place on a board. */
export const ordinal = (n) => { const s = ["th", "st", "nd", "rd"], v = n % 100; return n + (s[(v - 20) % 10] || s[v] || s[0]); };

/* "November 13, 2026": a daily board's day, which is a UTC day, or the
   moment an entry was typed, in the reader's own time. */
export function longDate(v) {
  const day = /^\d{4}-\d{2}-\d{2}$/.test(String(v));
  const d = new Date(day ? `${v}T12:00:00Z` : v);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", ...(day ? { timeZone: "UTC" } : {}) });
}

/* "Resets in 4 h 12 min", "Resets in 1 d 23 h": how long a board has
   left, from the milliseconds to its reset, in the one format of
   lb/reset-text.js (release 243). Empty once it is due. */
export { resetText } from "./reset-text.js";

/* ── Why a run was refused, in words ───────────────────────────────
   The server answers with a reason code (routes.ts submit) and the
   browser's own pre-check uses the verifier's flag names. One table for
   both, so the card says the same thing whichever side noticed. The bot
   checks share one sentence on purpose: the server does not say which
   threshold a script crossed, and neither does the page. */
const REASONS = {
  settings: "it was typed with a setting that changes what a key means. Ranked runs use the default settings.",
  bad_log: "its keystroke record could not be read.",
  rule: "it was typed on a page from another version of the site. Reload the page and type it again.",
  bot: "the timing between keys did not look like a person typing.",
  bot_median: "the timing between keys did not look like a person typing.",
  bot_burst: "the timing between keys did not look like a person typing.",
  bot_even: "the timing between keys did not look like a person typing.",
  bot_shape: "the timing between keys did not look like a person typing.",
  /* Release 246 (workers/api/src/lb/fairness.ts). */
  cursor: "the text did not move on: what stood at the bell was far less than what was typed.",
  copied: "the same keystrokes were posted before. A board takes each run once, and only from the person who typed it.",
  short: "it did not reach the end. A words board needs every word, a time board the whole time.",
  mismatch: "the numbers on this card and the server's replay of the keystrokes did not agree.",
  too_quick: "it took longer than the time since the run was started, which cannot happen.",
  paused: "it was paused. Ranked runs cannot pause.",
  stopped: "it was stopped before the end.",
  skip: "part of its text was skipped. Ranked runs type every word.",
  overrun: "keys were typed after the run was over.",
  overtime: "keys were typed after the bell.",
  accuracy: "accuracy was under 95%. A ranked run needs 95% or better.",
  speed: `it was faster than ${FLAG_WPM} wpm, which the boards do not accept.`,
  empty: "nothing was typed.",
  too_long: "its keystroke record is longer than any real run of this board.",
  board: "the board it was typed for does not exist.",
  /* Post my runs to the boards is off (lb/posting.js). */
  posting_off: "posting to the boards is off.",
};

/* A run fast enough to wait for review (release 246): the card's line. */
export const PENDING_TEXT = "Waiting for review: a run this fast goes on the board once it is checked.";

export function reasonText(code) {
  return REASONS[code] || "the server would not accept it.";
}

/* An ApiError from net/api.js, as a sentence. Covers what every
   leaderboard route can answer (429 everywhere, the ticket errors at
   submit). */
export function errorText(err) {
  const code = err && err.code;
  if (err && err.offline) return "The account service could not be reached. Check the connection and try again.";
  switch (code) {
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "ticket_expired": return "This run was started more than ten minutes ago, which is as long as a ranked run's ticket lasts. Start a new ranked run.";
    case "ticket_used": return "This run is already posted.";
    case "bad_ticket": case "wrong_ticket": case "wrong_board": return "This run's ticket was not accepted. Start a new ranked run.";
    case "unauthenticated": return "You are signed out. Sign in again to use the leaderboards.";
    case "not_found": return "That entry is no longer on the board.";
    case "self": return "That is your own entry.";
    case "no_board": case "bad_board": return "That board is not open yet.";
    /* The weekly hour (release 63; workers/api/src/lb/hour.ts). */
    case "hour_closed": return "The weekly hour is not open now. A run may start until two minutes before it closes, and counts only if it ends before the close.";
    case "hour_typed": return "You have already started this hour's ranked run, and each person has one. The results appear when the hour closes.";
    /* Post my runs to the boards is off (lb/posting.js). */
    case "posting_off": return "Posting to the boards is off, so the weekly hour cannot take your run. Turn it on under Account.";
    default: return (err && err.message) || "The server did not answer as expected, so that did not go through. Try again in a minute.";
  }
}

/* ── Before a run is sent ───────────────────────────────────────────
   preflight({ board, text, result, stopped, expiresAt, now })
     -> { ok: true, claimed, log, computed } or { ok: false, reason, text }

   `result` is the engine's result (typing-engine.js finish): wpm, raw,
   accuracy, ms and keylog. `text` is the ranked text the run was typed
   against, as rankedText built it from the ticket's seed.

   The checks are the server's, in the server's order where it matters:
   a stopped run is refused outright (the "stopped" marker would be
   flagged anyway, but the card should say "stopped", not something the
   verifier noticed second); then the verifier's flags; then the claimed
   numbers against the replay, with the server's tolerances (1 wpm, 1
   raw, 1 point of accuracy; a time run's length within its duration
   -250 ms / +1 s; a words run's within 1 s of the replay); then the
   ticket's age. */
export const CLAIM_TOLERANCE = 1;
export const TIME_SHORT_MS = 250;
export const OVERTIME_MS = 1000;
export const WORDS_MS_TOLERANCE = 1000;

export function preflight({ board, text, result, stopped, expiresAt, lines = false, now = Date.now() } = {}) {
  const spec = boardSpec(board);
  const no = (reason, extra = {}) => ({ ok: false, reason, text: reasonText(reason), ...extra });
  if (!spec) return no("board");
  if (stopped) return no("stopped");
  const r = result || {};
  /* `lines`: the ticket's word that runs line up at each space. Where it
     does, a run typed with Strict matching is another test. Where it does
     not (a ticket from before January 1, 2027, or a duel), a run typed on
     the practice page is read for the board as the board reads every run,
     one place at a time, and the board's figures are claimed; a run whose
     slips were all put right reads the same by both. */
  const lined = linesUp(r.keylog);
  if (lines && !lined && Array.isArray(r.keylog) && r.keylog.length) return no("settings");
  const marked = lined && !lines;
  const keylog = lines ? r.keylog || [] : withoutRule(r.keylog);
  const v = verifyRun({ target: text, log: keylog, board, lines });
  if (v.flags.length) {
    const first = v.flags.find((f) => f.startsWith("bot_")) ? "bot" : v.flags[0];
    /* Would the board have taken it by the rule it was typed under? Then
       only the rule stands between them, and the card says so. */
    const byRule = marked && !verifyRun({ target: text, log: r.keylog, board, lines: true }).flags.length;
    return no(first, { flags: v.flags, computed: v, ...(byRule ? { ruled: true } : {}) });
  }
  const claimed = {
    wpm: (marked ? v.wpm : Number(r.wpm)) || 0,
    raw: (marked ? v.raw : Number(r.raw)) || 0,
    acc: (marked ? v.acc : Number(r.accuracy)) || 0,
    ms: Math.round(Number(r.ms) || 0),
    /* This page's consistency counts the last word. A page from before says
       nothing, and the account service keeps the figure that page showed. */
    lastWord: true,
  };
  if (spec.mode === "time") {
    const d = spec.duration * 1000;
    if (claimed.ms < d - TIME_SHORT_MS) return no("short", { computed: v });
    if (claimed.ms > d + OVERTIME_MS) return no("mismatch", { computed: v });
  } else if (Math.abs(claimed.ms - v.ms) > WORDS_MS_TOLERANCE) {
    return no("mismatch", { computed: v });
  }
  if (Math.abs(claimed.wpm - v.wpm) > CLAIM_TOLERANCE
    || Math.abs(claimed.raw - v.raw) > CLAIM_TOLERANCE
    || Math.abs(claimed.acc - v.acc) > CLAIM_TOLERANCE) {
    return no("mismatch", { computed: v });
  }
  if (expiresAt && now > Date.parse(expiresAt)) {
    return { ok: false, reason: "ticket_expired", text: errorText({ code: "ticket_expired" }), computed: v };
  }
  return {
    ok: true,
    claimed,
    log: toBase64Url(encodeLog(keylog, { quantum: 1 })),
    computed: v,
    /* The board's figures are not the card's. */
    ...(marked && (Math.abs(v.wpm - (Number(r.wpm) || 0)) >= 0.05 || Math.abs(v.acc - (Number(r.accuracy) || 0)) >= 0.05) ? { ruled: true } : {}),
  };
}

/* The card's one line for a run the board reads by another rule than the
   page did (`ruled`, above), or "". It can only be wanted until the boards
   line up too: from then a ticket names the page's own rule. `speed` writes
   a speed in the person's unit, `accuracy` a percent as the card shows it. */
export function ruleNote(check, speed, accuracy) {
  if (!check || !check.ruled) return "";
  if (!check.ok) return "Not posted. Until January 1, 2027, the boards compare each key with the text one place at a time, and a slip put this run's later keys out of place.";
  return `The board reads this run as ${speed(check.claimed.wpm)} at ${accuracy(check.claimed.acc)}% accuracy. Until January 1, 2027, it compares each key with the text one place at a time.`;
}

/* ── A proof, as a /r/ link ────────────────────────────────────────
   The furthest the caret got. A time board's text is 400 words and a
   run uses a fraction of them; the proof route returns all 400, and a
   link carrying the rest would be several kilobytes of words nobody
   typed. The walk is the verifier's (engine/verify.js engineWordWpm):
   with ranked settings every key moves the caret one place, a
   backspace one back, a word backspace back over the word. */
export function furthestCursor(entries, text) {
  const arr = Array.from(String(text || ""));
  let cursor = 0, max = 0;
  /* A run that lines up at each space moves by its own rule. */
  if (linesUp(entries)) {
    const line = lineFor(arr, { plainLetters: true });
    for (const [op] of withoutRule(entries)) {
      if (op === MARK_PAUSE) continue;
      if (op === MARK_END) break;
      if (op === MARK_BACKSPACE || op === MARK_WORD_BACKSPACE) line.back(op === MARK_WORD_BACKSPACE);
      else line.key(op);
      if (line.cursor > max) max = line.cursor;
    }
    return max;
  }
  for (const e of entries || []) {
    const op = e && e[0];
    if (op === MARK_PAUSE) continue;
    if (op === MARK_END) break;
    if (op === MARK_BACKSPACE || op === MARK_WORD_BACKSPACE) {
      let steps = 1;
      if (op === MARK_WORD_BACKSPACE) {
        steps = 0;
        let i = cursor - 1;
        while (i >= 0 && arr[i] === " ") { steps++; i--; }
        while (i >= 0 && arr[i] !== " ") { steps++; i--; }
        if (steps === 0) steps = 1;
      }
      cursor = Math.max(0, cursor - steps);
      continue;
    }
    if (cursor < arr.length) cursor++;
    if (cursor > max) max = cursor;
  }
  return max;
}

/* The text cut after the word the caret reached, plus one more word, so
   the replay's last frame shows the word that was coming next, as the
   practice page did. Never cut inside a word. */
export function trimToRun(text, entries) {
  const arr = Array.from(String(text || ""));
  const reach = furthestCursor(entries, text);
  let end = reach;
  for (let words = 0; end < arr.length && words < 2; end++) {
    if (arr[end] === " " && end > reach) words++;
    if (words === 2) break;
  }
  return arr.slice(0, end).join("").replace(/\s+$/, "");
}

/* yyyy-mm-dd in local time, as share/result-link.js todayStamp writes
   it, so a board entry's link carries the date its typist would call
   it. */
function localDay(at) {
  const d = new Date(at);
  if (Number.isNaN(d.getTime())) return null;
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const clampInt = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(n) || 0)));
const clamp2 = (n, lo, hi) => Math.max(lo, Math.min(hi, Math.round((Number(n) || 0) * 100) / 100));

/* proof (GET /lb/:board/proof/:handle) -> the /r/ address that plays it.

   Built the way share/result-link.js builds a run's own link, so the /r/
   page reads it with nothing new: the numbers in the query (only keys
   lib/og/validate.js accepts, so the card renders and the preview image
   exists), and the text and the keystrokes in the fragment through
   share/codec.js buildFragment, with its size ladder. The fragment is
   never sent to any server by a browser; the proof itself is public
   already, which is why it may travel in a link at all.

   The query carries no handle and no board: a /r/ card shows a run, and
   the person who typed it is named on the board, not in a link that
   gets pasted around. */
export async function watchUrl(proof, origin = "") {
  const p = proof || {};
  const spec = boardSpec(p.board);
  if (!spec) throw new Error("unknown board");
  const entries = decodeLog(fromBase64Url(p.log)).entries;
  const text = spec.mode === "time" ? trimToRun(p.text, entries) : String(p.text || "");
  const q = new URLSearchParams();
  q.set("v", "1");
  /* Speeds to the hundredth, as the board shows them (release 257), so
     the /r/ card says what the row said. */
  q.set("wpm", String(clamp2(p.wpm, 0, 400)));
  q.set("raw", String(clamp2(p.raw, 0, 600)));
  /* Rounded down, as the card shows it (util/number-look.js
     shownAccuracy). Rounded to the nearest, 99.5% went into the link as
     100 and the /r/ card said 100% over a replay that read 99%. */
  q.set("acc", String(clampInt(shownAccuracy(p.acc, false), 0, 100)));
  if (p.consistency != null && Number.isFinite(Number(p.consistency))) q.set("con", String(clampInt(p.consistency, 0, 100)));
  q.set("dur", String(clampInt((Number(p.ms) || 0) / 1000, 0, 3600)));
  /* A library board's run plays as the library text it is, where a
     plain letter types an accented one, as it did on the page and in the
     server's replay (ranked.js boardPlainLetters): a quote board's as a
     quote, the weekly passage, a song's stanza and the year's text as a book. */
  q.set("mode", boardPlainLetters(p.board) ? (spec.list === "passage" || spec.yearly ? "book" : spec.list === "dialogue" ? "dialogue" : spec.list === "song" || spec.list === "fact" ? "book" : "quote") : spec.mode);
  q.set("lang", spec.lang ? `${spec.lang}-1k` : "en-1k");
  const day = localDay(p.at);
  if (day) q.set("d", day);
  const frag = await buildFragment({ keylog: entries, text, prefs: 0 });
  return `${origin}/r/?${q.toString()}${frag.fragment ? "#" + frag.fragment : ""}`;
}

/* The settings a ranked run is typed with, in the engine's own terms
   (runConfig in practice-boot.js). RANKED_PREFS names the seven that
   change what a key means; these are the rest of what could fail a run
   or refuse a key, all at their defaults, so a ranked run is the plain
   test every board is measured on. */
export const RANKED_ENGINE = Object.freeze({
  stopOnError: "off",
  freedom: true,
  difficulty: "normal",
  minWpm: 0,
  minAcc: 0,
  minBurst: 0,
  confidenceMode: "off",
  lazyMode: RANKED_PREFS.lazyMode,
  strictSpace: RANKED_PREFS.strictSpace,
  /* One place at a time, unless the run's ticket says otherwise
     (pages/ranked-run.js, engineConfig). */
  lineUp: false,
  spaceSkipsWords: RANKED_PREFS.spaceSkipsWords,
  forgiveErrors: RANKED_PREFS.forgiveErrors,
  ignoreCapitalization: RANKED_PREFS.ignoreCapitalization,
  skipPunctuation: RANKED_PREFS.skipPunctuation,
  /* The input extras (plans/options.md, section 6): off, so a ranked
     run judges every key the same way for everyone. */
  oppositeShift: false,
  deleteOnError: "off",
  splitAt: 0,
  canFail: false,
});

/* A live race and a duel (the owner, December 16, 2026): the ranked rules,
   and every mistake must be fixed before the run can finish, as other race
   sites ask. Accuracy still counts every wrong key. The settings a person
   could otherwise bring along are set the same for everyone: no locked
   words to stand between a racer and a mistake to fix, no blind mode that
   hides it, and no quick end. */
export const RACE_ENGINE = Object.freeze({
  ...RANKED_ENGINE,
  fixToFinish: true,
  quickEnd: false,
  lockCorrectWords: false,
  blindMode: false,
});

export { BOARDS };
