/* Word chain (release quizzes, the owner's word of 24 November 2026): a
   mode on /modes/, run by pages/quiz-mode.js. The site draws a letter;
   each word must start with the last letter of the word before (the
   first, with the letter drawn), be in the chain's word list, and not be
   in the chain already. The run ends when End is pressed, or after a
   minute with no key. Ranked by the longest chain.

   The words (release 210, the owner, November 29, 2026: it refused
   "eagle"): every headword of Webster's of 1913, and the words of the
   site's English lists, which bring the everyday and modern words,
   plurals and past tenses; no form is made by rule. Made into one list
   by scripts/build-chain-words.mjs with chainWordsFrom below:
   src/data/quiz/chain-words.json, which the page fetches and the
   account service imports, so both judge a chain by the same words.
   Adding words never makes a chain on the board wrong: the board keeps
   the count the service gave when the chain was posted, and plays no
   chain again.

   With accounts, a signed-in run posts itself to the Word chain board
   (games/game-boards.js, "chain"). The service draws the first letter
   again from the run's ticket and replays the run's keys into words
   (replayChain), so the board's count is its own.

   Pure: no page, so the gate and the Worker run it. */

import { isBlocked } from "../engine/wordfilter.js";

/* A minute with no key ends the run. */
export const CHAIN_IDLE_MS = 60000;
/* No word of the list is this long (the longest has 23 letters); a
   longer word is a key held down. */
export const CHAIN_MAX_WORD = 40;
/* The letters a chain may start with: each starts 500 words or more,
   so the first word is never a puzzle in itself (check-quizzes holds
   each to it). Kept as they were before release 210, though j, k, n, q
   and v now start 500 words too, since a ticket's seed picks its letter
   from this list and the page and the service must agree. */
export const START_LETTERS = Object.freeze([..."abcdefghilmoprstuw"]);

const WORD = /^[a-z]+(?:-[a-z]+)*$/;

/* The list from its sources' words: lower case, letters with a
   hyphen between them at most, two letters or more, none the word
   filter holds back, each once, sorted. */
export function chainWordsFrom(heads) {
  const out = new Set();
  for (const h of heads || []) {
    const w = String(h || "").trim().toLowerCase();
    if (WORD.test(w) && w.replace(/-/g, "").length >= 2 && !isBlocked(w)) out.add(w);
  }
  return [...out].sort();
}

/* The file's words as a set. */
export function wordSet(file) {
  const s = file && typeof file.words === "string" ? file.words : "";
  return new Set(s ? s.split("\n") : []);
}

/* A typed word as it is judged: lower case, letters and hyphens only. */
export const cleanWord = (s) => String(s || "").toLowerCase().replace(/[^a-z-]/g, "");

/* The letter a ticket's seed (or the page's own draw) starts the chain with. */
export const firstLetter = (seed) => START_LETTERS[(Number(seed) >>> 0) % START_LETTERS.length];

/* The letter the next word must start with. */
export function lastLetter(word) {
  const m = String(word || "").match(/([a-z])[^a-z]*$/);
  return m ? m[1] : "";
}
export const firstOf = (word) => (String(word || "").match(/[a-z]/) || [""])[0];

/* Whether any word of the list starts with a letter. Since release 210
   every letter starts one, x included (xylophone), so this ends no chain
   today; it stays for a list that someday lacks a letter. */
export function anyStartsWith(letter, words) {
  for (const w of words) if (w[0] === letter) return true;
  return false;
}

/* A word, judged: { ok: true } or { ok: false, reason }.
     letter  the letter it must start with
     used    the words of the chain so far (a Set)
     words   the chain's words (a Set) */
export function judgeWord(word, { letter, used, words }) {
  const w = cleanWord(word);
  if (!w) return { ok: false, reason: "empty" };
  if (firstOf(w) !== letter) return { ok: false, reason: "letter" };
  if (used && used.has(w)) return { ok: false, reason: "again" };
  if (!words || !words.has(w)) return { ok: false, reason: "not_word" };
  return { ok: true };
}

/* What the page says of a word that does not count, briefly. */
export function refusedText(reason, word, letter) {
  const w = cleanWord(word);
  if (reason === "letter") return `${w} starts with ${firstOf(w) || "no letter"}, not ${letter}.`;
  if (reason === "again") return `${w} is in this chain already.`;
  if (reason === "not_word") return `${w} is not in the word list.`;
  return "Type a word first.";
}

/* The page reads the box's value, not the keys pressed, so a phone's
   keyboard, a word it corrects and a key held down all log alike: what
   was taken off the end of the word is so many Backspaces, and what was
   added, its letters. A space in the box ends the word.
   valueKeys(was, raw) -> { keys: ["b", "\b", ...], value, ends } */
export function valueKeys(was, raw) {
  const s = String(raw || "");
  const cut = s.search(/\s/);
  const value = cleanWord(cut >= 0 ? s.slice(0, cut) : s);
  const prev = String(was || "");
  let same = 0;
  while (same < value.length && same < prev.length && value[same] === prev[same]) same++;
  const keys = [];
  for (let i = prev.length; i > same; i--) keys.push("\b");
  for (const ch of value.slice(same)) keys.push(ch);
  return { keys, value, ends: cut >= 0 };
}

/* The keys of a run, as its log keeps them (games/game-check.js's
   format): a letter or a hyphen, Backspace ("\b"), and Enter ("\n"),
   which ends a word; the page logs Space as Enter. */
const BACK = new Set(["\b", "\u007f"]);
const ENDS = new Set(["\n", " "]);

/* A run played again from its keys: [[t, key], ...], t the run's time.
   -> { chain, count, rights, wrongs, refused, flags }
   rights are the letters of the words that counted, wrongs of those
   that did not. A gap of more than a minute (and a second's slack) means
   the run went on past its end. */
export function replayChain({ seed, events, words }) {
  const flags = [];
  const chain = [];
  const used = new Set();
  let letter = firstLetter(seed);
  let cur = "", rights = 0, wrongs = 0, refused = 0, last = 0, dead = false;
  for (const [t, k] of events || []) {
    if (t - last > CHAIN_IDLE_MS + 1000) flags.push("overtime");
    last = t;
    if (BACK.has(k)) { cur = cur.slice(0, -1); continue; }
    if (ENDS.has(k)) {
      if (!cur) continue;
      const v = dead ? { ok: false } : judgeWord(cur, { letter, used, words });
      if (v.ok) {
        chain.push(cur); used.add(cur); rights += cur.length;
        letter = lastLetter(cur);
        if (!anyStartsWith(letter, words)) dead = true;
      } else { wrongs += cur.length; refused++; }
      cur = "";
      continue;
    }
    if (!/^[a-z-]$/.test(k)) { flags.push("bad_log"); break; }
    cur += k;
    if (cur.length > CHAIN_MAX_WORD) { flags.push("bad_log"); break; }
  }
  return { chain, count: chain.length, rights, wrongs, refused, flags: [...new Set(flags)] };
}

/* A chain's best, comparable as one number (sync/merge.js keeps the
   higher): the longer chain, and of two as long, the quicker. */
export const chainScore = (count, ms) => count * 100000 + Math.max(0, 99999 - Math.round((Number(ms) || 0) / 100));

export default { CHAIN_IDLE_MS, START_LETTERS, chainWordsFrom, wordSet, cleanWord, valueKeys, firstLetter, lastLetter, judgeWord, refusedText, replayChain, chainScore };
