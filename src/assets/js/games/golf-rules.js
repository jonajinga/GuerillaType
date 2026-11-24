/* Typing Golf's rules (games/golf.js, release 123), kept apart from the
   drawing so the gate can check them in Node.

   A round is nine holes. A hole is a short text, and its par is its
   number of characters: the keys a clean typing takes. Every right key
   is a stroke, and so is every Backspace. A wrong key is typed in red
   and the cursor waits until Backspace takes it out, so each mistake is
   one stroke over par. A hole scores points, as some golf scoring
   does, so a higher score is better: 3 at par, 2 one over, 1 two over, and
   none for more.

   No imports that touch the page: plain-keys.js is pure. */

import { typesAs } from "../engine/plain-keys.js";

export const HOLES = 9;
/* The pause between one hole and the next. */
export const NEXT_MS = 1400;
export const par = (text) => [...String(text)].length;
export function pointsFor(over) {
  if (over <= 0) return 3;
  if (over === 1) return 2;
  if (over === 2) return 1;
  return 0;
}
export function resultName(over) {
  if (over <= 0) return "Par";
  if (over === 1) return "Bogey";
  if (over === 2) return "Double bogey";
  if (over === 3) return "Triple bogey";
  return `${over} over par`;
}
/* Strokes over par as a golfer writes them: "Even", "+3". */
export const overText = (over) => (over <= 0 ? "Even" : `+${over}`);

/* Nine holes from a pool, none twice. */
export function course(pool, rand = Math.random) {
  const list = Array.isArray(pool) ? pool.slice() : [];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.slice(0, HOLES);
}

/* Where Backspace with a modifier (a word at a time) goes back to: the
   start of the word the cursor is in, or of the one before it. */
export function wordStart(text, pos) {
  const t = [...String(text)];
  let i = pos;
  while (i > 0 && t[i - 1] === " ") i--;
  while (i > 0 && t[i - 1] !== " ") i--;
  return i;
}

/* ---- The game board's replay (plans/boards.md, "Game boards") ----

   A round of golf has no clock to judge: its score is its strokes. The
   browser sends the keys it took, each with its time in the round, and
   this plays them again on the same rules. The holes are the ticket's:
   the short course is drawn from seeded(seed) as the page draws it; the
   long course's holes are the ones the browser names, which the caller
   has checked against the course's shape.

   events: [[t, k], ...]: a key, "\b" (Backspace), "\u007f" (Backspace
   with a modifier, a word at a time), "\n" (Enter, which golf passes
   over), or MARK, logged as each hole after the first begins, NEXT_MS
   after the last one ended.

   -> { points, holes, strokes, over, rights, wrongs, ms, flags } */
export const MARK = "\u0001";
export const MARK_SLACK_MS = 120;

export function replayGolf({ holes, events }) {
  const flags = [];
  let h = 0, text = [...String((holes[0] || {}).text || "")], pos = 0, err = null, strokes = 0;
  let between = false, finishAt = 0, last = 0, points = 0, played = 0, rights = 0, wrongs = 0, overSum = 0, strokeSum = 0;
  if (!holes.length) return { points: 0, holes: 0, strokes: 0, over: 0, rights: 0, wrongs: 0, ms: 0, flags: ["no_round"] };
  const done = () => between && h >= holes.length - 1;
  for (const [t, k] of events) {
    if (!(t >= last)) { flags.push("bad_log"); break; }
    last = t;
    if (k === MARK) {
      if (!between || done() || t < finishAt + NEXT_MS - 2 || t > finishAt + NEXT_MS + MARK_SLACK_MS) { flags.push("bad_mark"); break; }
      h++;
      text = [...String(holes[h].text)];
      pos = 0; err = null; strokes = 0; between = false;
      continue;
    }
    if (between) {
      if (!done() && t > finishAt + NEXT_MS + MARK_SLACK_MS) { flags.push("bad_mark"); break; }
      continue;
    }
    if (k === "\n") continue;
    if (k === "\b" || k === "\u007f") {
      const word = k === "\u007f";
      if (err === null && pos === 0) continue;
      if (err !== null) { err = null; if (word) pos = wordStart(text.join(""), pos); }
      else pos = word ? wordStart(text.join(""), pos) : pos - 1;
      strokes++;
      continue;
    }
    if (err !== null) { wrongs++; continue; }
    if (typesAs(k, text[pos], true)) {
      pos++; strokes++; rights++;
      if (pos >= text.length) {
        const over = Math.max(0, strokes - text.length);
        points += pointsFor(over);
        overSum += over; strokeSum += strokes; played++;
        between = true; finishAt = t;
      }
      continue;
    }
    err = k; wrongs++;
  }
  return { points, holes: played, strokes: strokeSum, over: overSum, rights, wrongs, ms: last, flags };
}
