/* Typing Golf's rules (games/golf.js, release 123), kept apart from the
   drawing so the gate can check them in Node.

   A round is nine holes. A hole is a short text, and its par is its
   number of characters: the keys a clean typing takes. Every right key
   is a stroke, and so is every Backspace. A wrong key is typed in red
   and the cursor waits: Backspace takes it out, or the right key goes
   on, and either way the mistake is one stroke over par. Backspaces for
   the wrong keys pressed after it take out nothing and cost nothing. A hole scores points, as some golf scoring
   does, so a higher score is better: 3 at par, 2 one over, 1 two over, and
   none for more.

   No imports that touch the page: plain-keys.js and ciphers-rules.js
   are pure. */

import { typesAs } from "../engine/plain-keys.js";
import { hash, seeded } from "./ciphers-rules.js";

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

function shuffled(pool, rand) {
  const list = pool.slice();
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list;
}
/* Nine holes from a pool, none twice. */
export const course = (pool, rand = Math.random) => shuffled(Array.isArray(pool) ? pool : [], rand).slice(0, HOLES);

/* ---- The daily course (plans/games.md, section 4) ----

   Nine holes from the short course's proverbs, chosen by the UTC date
   and the same for everyone. The pool is shuffled once for each run of
   days it can fill (ten, with ninety proverbs) and dealt out nine at a
   time, so no proverb comes twice within a run. */
export function dailyCourse(pool, day) {
  const list = Array.isArray(pool) ? pool : [];
  const date = Date.parse(`${day}T00:00:00Z`);
  if (list.length < HOLES || !Number.isFinite(date)) return [];
  const n = Math.round(date / 86400000), days = Math.floor(list.length / HOLES);
  const run = Math.floor(n / days), at = n - run * days;
  return shuffled(list, seeded(hash("golf-daily-v1:" + run))).slice(at * HOLES, (at + 1) * HOLES);
}
/* The daily course's board and a camp's card count strokes over par, not
   points: two cards of 20 points can be 7 over and 30 over. On a board a
   higher score is better, so it is this number less the strokes over. */
export const DAILY_TOP = 10000;
export const dailyScore = (over) => Math.max(0, DAILY_TOP - Math.max(0, over | 0));
export const dailyOver = (score) => Math.max(0, DAILY_TOP - (Number(score) || 0));
/* In words, for a heading: "even par", "2 over par". */
export const overWords = (over) => (over <= 0 ? "even par" : `${over} over par`);
/* On a scorecard, where a hole has a narrow column: "E", "+1". */
export const overShort = (over) => (over <= 0 ? "E" : `+${over}`);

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
   daily course from the ticket's day; the
   long course's holes are the ones the browser names, which the caller
   has checked against the course's shape.

   events: [[t, k], ...]: a key, "\b" (Backspace), "\u007f" (Backspace
   with a modifier, a word at a time), "\n" (Enter, which golf passes
   over), or MARK, logged as each hole after the first begins, NEXT_MS
   after the last one ended.

   held: a log from a page of the old rule, where nothing but Backspace
   took a wrong key out (log-rules.js).

   -> { points, holes, strokes, over, card, rights, wrongs, ms, flags }
   card: the strokes over par of each hole played, in their order.
   at: where the log stops, for a round gone on with (games/golf-match.js). */
export const MARK = "\u0001";
export const MARK_SLACK_MS = 120;

export function replayGolf({ holes, events, held = false }) {
  const flags = [], played = [];
  let h = 0, text = [...String((holes[0] || {}).text || "")], pos = 0, err = null, strokes = 0, slips = 0, backs = 0;
  let between = false, finishAt = 0, last = 0, points = 0, rights = 0, wrongs = 0, overSum = 0, strokeSum = 0;
  if (!holes.length) return { points: 0, holes: 0, strokes: 0, over: 0, card: [], rights: 0, wrongs: 0, ms: 0, flags: ["no_round"] };
  const done = () => between && h >= holes.length - 1;
  for (const [t, k] of events) {
    if (!(t >= last)) { flags.push("bad_log"); break; }
    last = t;
    if (k === MARK) {
      if (!between || done() || t < finishAt + NEXT_MS - 2 || t > finishAt + NEXT_MS + MARK_SLACK_MS) { flags.push("bad_mark"); break; }
      h++;
      text = [...String(holes[h].text)];
      pos = 0; err = null; strokes = 0; slips = 0; backs = 0; between = false;
      continue;
    }
    if (between) {
      if (!done() && t > finishAt + NEXT_MS + MARK_SLACK_MS) { flags.push("bad_mark"); break; }
      continue;
    }
    if (k === "\n") continue;
    if (k === "\b" || k === "\u007f") {
      const word = k === "\u007f";
      if (err === null && slips > 0 && !held) { slips--; continue; }
      if (err === null && pos === 0) continue;
      if (err !== null) { err = null; slips = word ? 0 : slips - 1; if (word) pos = wordStart(text.join(""), pos); }
      else pos = word ? wordStart(text.join(""), pos) : pos - 1;
      strokes++; backs++;
      continue;
    }
    if (err !== null && held) { wrongs++; continue; }
    if (typesAs(k, text[pos], true)) {
      if (err !== null) { err = null; strokes++; }
      slips = 0;
      pos++; strokes++; rights++;
      if (pos >= text.length) {
        const over = Math.max(0, strokes - text.length);
        points += pointsFor(over);
        played.push({ par: text.length, strokes, over, backs }); overSum += over; strokeSum += strokes;
        between = true; finishAt = t;
      }
      continue;
    }
    if (err === null) err = k;
    slips++; wrongs++;
  }
  return { points, holes: played.length, strokes: strokeSum, over: overSum, card: played.map((c) => c.over), rights, wrongs, ms: last, flags, at: { h, pos, err, strokes, slips, backs, between, finishAt, card: played } };
}
