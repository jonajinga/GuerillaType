/* What a finished picture story says about itself on its last page
   (plans/stories-and-courses.md): the time at the keys, the speed, the
   accuracy, and the words that slipped. Pure functions, no page and no
   storage; scripts/check-picture-story.mjs tests them.

   A wrong key waits for the right one, so a letter is one slip however
   many wrong keys were pressed at it, and accuracy is the letters that
   were right at the first press. A look at the picture counts three
   seconds at most, so nobody is timed for looking. */

import { readLog } from "../engine/active-time.js";
import { netWpm } from "../engine/metrics.js";
import { linesOf } from "./shape.js";

export const LOOK_MS = 3000;
export const CARDS = 3;

/* A word without the marks around it. */
export const bare = (w) => String(w).replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "");

/* -> { words, clean, slips, ms, wpm, acc, missed: [{ word, slips, done }] },
   `done` the count of words after which the picture has answered it. */
export function readRun(story, { keylog, erroredCursors, correctChars, targetLen, ms }) {
  const words = linesOf(story).join(" ").split(" ");
  const ends = [], slips = words.map(() => 0);
  let at = -1;
  for (const w of words) { at += [...w].length + 1; ends.push(at); }      // the Space after a word is the word's
  for (const c of new Set(erroredCursors || [])) {
    const i = ends.findIndex((e) => c <= e);
    if (i >= 0) slips[i]++;
  }
  const n = slips.reduce((a, b) => a + b, 0), time = readLog(keylog, 0, LOOK_MS).ms || Number(ms) || 0;
  const by = new Map();
  slips.forEach((k, i) => {
    const word = bare(words[i]);
    if (!k || !word) return;
    const was = by.get(word.toLowerCase());
    if (was) was.slips += k;
    else by.set(word.toLowerCase(), { word, slips: k, done: i + 1 });
  });
  const missed = [...by.values()].sort((a, b) => b.slips - a.slips || a.done - b.done).slice(0, CARDS).sort((a, b) => a.done - b.done);
  return { words: words.length, clean: slips.filter((k) => !k).length, slips: n, ms: time, wpm: netWpm(correctChars, time), acc: targetLen > 0 ? ((targetLen - n) / targetLen) * 100 : 100, missed };
}

/* The count of words after which a term has been said and drawn, or the
   whole story's when its sentences never say it. A term that is drawn and
   not said names its line, counted from one. */
export function momentOf(story, term, line = 0) {
  if (line) return linesOf(story).slice(0, line).join(" ").split(" ").length;
  const words = linesOf(story).join(" ").split(" ").map((w) => bare(w).toLowerCase());
  const want = String(term).toLowerCase().split(" ");
  for (let i = 0; i + want.length <= words.length; i++) if (want.every((w, k) => words[i + k].startsWith(w))) return i + want.length;
  return words.length;
}

/* Minutes and seconds: 1:06. */
export const clock = (ms) => { const s = Math.round(ms / 1000); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/* Which figures the last page shows: "speed", or "words", the gentler
   form, which a child's place shows until somebody chooses. */
export const formOf = (prefs, child) => (["speed", "words"].includes((prefs || {}).storyFigures) ? prefs.storyFigures : child ? "words" : "speed");

/* What the best was, and whether this run beat it. */
export function against(kept, run) {
  if (!kept || !(kept.wpm > 0)) return { best: false, was: null };
  return { best: run.wpm > kept.wpm, was: kept };
}

