/* Word ladder (release 263; plans/modes.md, item 4, the owner's choice
   of November 29, 2026): change one word into another a letter at a
   time, each step a real word, as COLD, CORD, CARD, WARD, WARM. A mode
   of the typing test beside Word chain, run by pages/quiz-mode.js.

   THE WORDS  Word chain's list (src/data/quiz/chain-words.json: every
              headword of Webster's of 1913 and the site's English lists,
              the word filter applied, puzzles/chain.js). A step counts
              when it is a word of that list, as long as the word before,
              with one letter changed.
   THE LADDERS Made at build time by scripts/build-ladders.mjs with a
              breadth-first search: two common words (English 5k) of four
              or five letters whose shortest ladder is 3 to 7 steps, and
              which a ladder of familiar words (English 20k) climbs in as
              few, so the shortest is one a person can find. Each is kept
              with one shortest ladder, the card's example
              (src/data/quiz/ladders.json, "cold cord card ward warm").
   THE DAILY  The same ladder for everyone on a day, by the UTC day as
              Ciphers' Daily is (ladderOfDay): the day's name, hashed,
              picks it from the file. "Any ladder" draws one at random.
   THE SCORE  The steps taken against the shortest, and the time. With
              accounts, a signed-in daily ladder posts itself to the Word
              ladder board (games/game-boards.js, "ladder"), where the
              service draws the day's ladder again and replays the keys
              (replayLadder), so the board's count is its own.

   Pure: no page, so the gate and the Worker run it. */

/* The board's score: LADDER_TOP for the shortest, one less for each
   step more. A ladder this many steps over the shortest is not posted. */
export const LADDER_TOP = 100;
/* No ladder word is longer than this; a longer one is a key held down. */
export const LADDER_MAX_WORD = 12;
/* The most words a ladder's log may hold. */
export const LADDER_MAX_STEPS = 200;

/* The file's ladders as lists of words: [["cold", "cord", ...], ...]. */
export function laddersOf(file) {
  const list = file && Array.isArray(file.ladders) ? file.ladders : [];
  return list.map((s) => String(s).split(" ")).filter((p) => p.length >= 2);
}

/* A ladder as the page and the service use it. */
export const ladderInfo = (path) => (path && path.length >= 2 ? { from: path[0], to: path[path.length - 1], shortest: path.length - 1, path } : null);

/* FNV-1a, as Ciphers' Daily hashes its day (games/ciphers-rules.js). */
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return h >>> 0;
}
/* The UTC day, "YYYY-MM-DD": the daily ladder is everyone's on that day,
   wherever they are. */
export const ladderDay = (ms = Date.now()) => new Date(ms).toISOString().slice(0, 10);
/* The day's ladder, the same for everyone: its place in the file. */
export function ladderIndexOfDay(count, day) {
  if (!(count > 0) || !/^\d{4}-\d{2}-\d{2}$/.test(String(day || ""))) return -1;
  return hash(`ladder-daily-v1:${day}`) % count;
}
export function ladderOfDay(ladders, day) {
  const i = ladderIndexOfDay(ladders ? ladders.length : 0, day);
  return i < 0 ? null : ladderInfo(ladders[i]);
}

/* A typed word as it is judged: lower case, letters only. */
export const cleanStep = (s) => String(s || "").toLowerCase().replace(/[^a-z]/g, "");

/* Whether two words are a step apart: as long, with one letter changed. */
export function oneApart(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) if (a[i] !== b[i] && ++diff > 1) return false;
  return diff === 1;
}

/* A step, judged: { ok: true } or { ok: false, reason }.
     from   the word the step is from
     words  the list's words (a Set) */
export function judgeStep(word, { from, words }) {
  const w = cleanStep(word);
  if (!w) return { ok: false, reason: "empty" };
  if (w === from) return { ok: false, reason: "same" };
  if (w.length !== from.length) return { ok: false, reason: "length" };
  if (!oneApart(w, from)) return { ok: false, reason: "letters" };
  if (!words || !words.has(w)) return { ok: false, reason: "not_word" };
  return { ok: true };
}

/* What the page says of a step that does not count, briefly. */
export function stepRefusedText(reason, word, from) {
  const w = cleanStep(word);
  if (reason === "same") return `${w} is the word you are on.`;
  if (reason === "length") return `${w} has ${w.length} letters, and ${from} has ${from.length}.`;
  if (reason === "letters") return `${w} changes more than one letter of ${from}.`;
  if (reason === "not_word") return `${w} is not in the word list.`;
  return "Type a word first.";
}

/* The keys of a ladder, as its log keeps them (games/game-check.js's
   format): a letter, Backspace ("\b"), and Enter ("\n"), which ends a
   word; the page logs Space as Enter. A ladder played again from them:
   [[t, key], ...] -> { solved, steps, path, rights, wrongs, refused, flags }.
   Keys after the end word is reached are a bad log. */
const BACK = new Set(["\b", "\u007f"]);
const ENDS = new Set(["\n", " "]);
export function replayLadder({ ladder, events, words }) {
  const flags = [];
  if (!ladder) return { solved: false, steps: 0, path: [], rights: 0, wrongs: 0, refused: 0, flags: ["no_round"] };
  const path = [ladder.from];
  let cur = "", rights = 0, wrongs = 0, refused = 0, solved = false;
  for (const [, k] of events || []) {
    if (solved) { flags.push("bad_log"); break; }
    if (BACK.has(k)) { cur = cur.slice(0, -1); continue; }
    if (ENDS.has(k)) {
      if (!cur) continue;
      const v = judgeStep(cur, { from: path[path.length - 1], words });
      if (v.ok) {
        path.push(cur); rights += cur.length;
        if (cur === ladder.to) solved = true;
        if (path.length - 1 > LADDER_MAX_STEPS) { flags.push("bad_log"); break; }
      } else { wrongs += cur.length; refused++; }
      cur = "";
      continue;
    }
    if (!/^[a-z]$/.test(k)) { flags.push("bad_log"); break; }
    cur += k;
    if (cur.length > LADDER_MAX_WORD) { flags.push("bad_log"); break; }
  }
  return { solved, steps: path.length - 1, path, rights, wrongs, refused, flags: [...new Set(flags)] };
}

/* The board's score for a ladder solved in `steps`. */
export const ladderScore = (steps, shortest) => LADDER_TOP - Math.max(0, (steps | 0) - (shortest | 0));
/* The steps over the shortest a board's score stands for. */
export const stepsOver = (score) => Math.max(0, LADDER_TOP - (Number(score) || 0));

/* A best, comparable as one number (sync/merge.js keeps the higher):
   the fewer steps over the shortest, and of two as few, the quicker. */
export const ladderBest = (over, ms) => (LADDER_TOP - Math.max(0, over | 0)) * 100000 + Math.max(0, 99999 - Math.round((Number(ms) || 0) / 100));

/* "the shortest", "1 step over", "3 steps over". */
export const overText = (over) => (over > 0 ? `${over} ${over === 1 ? "step" : "steps"} over` : "the shortest");

export default { LADDER_TOP, laddersOf, ladderInfo, ladderDay, ladderIndexOfDay, ladderOfDay, cleanStep, oneApart, judgeStep, stepRefusedText, replayLadder, ladderScore, stepsOver, ladderBest, overText };
