/* A qualifying run (release 87; plans/boards.md, "Release 87, a
   qualifying run is offered to its board").

   The owner, 17 November 2026: a test on the main page whose settings
   are exactly a ranked board's is offered for that board when it ends,
   so nobody has to go to the ranked run itself. A board compares runs
   on a text the account service chose (a ticket's seed), so the page
   types that board's text from a ticket it got beforehand
   (pages/qualifying-run.js); this file only says which board, if any,
   a setup is exactly.

   Pure, like lb/boards.js: no DOM, no fetch, no account state.
   scripts/check-qualifying-runs.mjs holds it against every board in
   engine/ranked.js.

   A setup is what the practice page knows about the test it is about
   to show:
     plain        a test from the mode bar, and nothing else: not a
                  lesson, drill, book, text of your own, challenge,
                  ranked run, daily or hourly text, word practice,
                  Repeat, dictation or endurance
     mode         "time" or "words" (the bar's own words; tape is not)
     duration     seconds, a time test
     words        how many words, a words test
     language     the word list's id: "en-1k", "pl-1k", "code-js"
     punctuation, numbers   the two extras
     british      British spelling, which changes the words drawn
     mods         the test modifiers in force (engine/modifiers.js)
     layout       the keyboard layout setting
     engine       the settings the run is typed under (runConfig) */

import { BOARDS, RANKED_LANGS, CODE_LISTS, boardFor, isRankedLayout } from "../engine/ranked.js";
import { RANKED_ENGINE } from "./boards.js";

/* The settings a ranked run is typed with (lb/boards.js RANKED_ENGINE,
   over engine/ranked.js RANKED_PREFS): each must be the same, or the
   board's replay would judge the keys another way. A setting the page
   leaves unsaid is the engine's default, which is the ranked one. Lining
   up at a space (engine/word-line.js) is the one that may differ: the run
   is read for the board by the board's rule, and the card says so where
   that changes its figures (lb/boards.js, ruleNote). */
export function engineMatches(cfg) {
  if (!cfg || typeof cfg !== "object") return false;
  return Object.entries(RANKED_ENGINE).every(([k, v]) => k === "lineUp" || cfg[k] === undefined || cfg[k] === v);
}

/* The board a setup is exactly, or null. */
export function qualifyingBoard(setup) {
  const s = setup || {};
  if (s.plain !== true) return null;
  if (s.mode !== "time" && s.mode !== "words") return null;
  if (Array.isArray(s.mods) ? s.mods.length : s.mods) return null;
  if (s.british) return null;
  if (!isRankedLayout(s.layout)) return null;
  if (!engineMatches(s.engine)) return null;
  const n = s.mode === "time" ? Number(s.duration) : Number(s.words);
  if (!Number.isInteger(n) || n <= 0) return null;
  const punct = !!s.punctuation, nums = !!s.numbers;
  const lang = String(s.language || "");
  let board = null;
  const code = /^code-([a-z0-9]+)$/.exec(lang);
  if (code) {
    /* A code word list's board: 60 seconds of its words, as they are. */
    if (CODE_LISTS.includes(code[1]) && !punct && !nums) board = `code-${code[1]}`;
  } else {
    const m = /^([a-z]{2})-1k$/.exec(lang);
    if (!m || (m[1] !== "en" && !RANKED_LANGS.includes(m[1]))) return null;
    /* Punctuation and numbers together have one board in each
       language, 60 seconds; one of the two alone has none. */
    if (punct || nums) board = punct && nums ? boardFor(`${s.mode}-${n}-pn`, m[1]) : null;
    else board = boardFor(`${s.mode}-${n}`, m[1]);
  }
  const spec = board && Object.prototype.hasOwnProperty.call(BOARDS, board) ? BOARDS[board] : null;
  if (!spec || !spec.windowed || spec.mode !== s.mode) return null;
  if (s.mode === "time" ? spec.duration !== n : spec.words !== n) return null;
  if (spec.list === "quote" || spec.list === "passage" || spec.list === "dialogue" || spec.list === "song" || spec.list === "fact") return null;
  return board;
}

/* The extras a board's text is drawn with, as the practice page keeps
   them with a run ("pn" or ""). */
export const boardExtras = (board) => ((BOARDS[board] || {}).decor === "pn" ? "pn" : "");

/* The word list a board's text is drawn from, as engine/ranked.js
   registers it: "en", "pl", "code-js". */
export function boardWords(board) {
  const spec = BOARDS[board];
  if (!spec) return null;
  return spec.list === "code" ? `code-${spec.code}` : spec.lang || "en";
}

export default { qualifyingBoard, engineMatches, boardExtras, boardWords };
