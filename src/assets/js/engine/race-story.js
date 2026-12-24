/* A race, word by word (release RR4; plans/race-results.md, section 6): what
   the chart draws and the line about where the race was won says, worked out
   from the kept keystroke logs.

   raceStory({ text, racers }) -> { words, from, racers, leaders, changes }
     racers in   [{ n, handle, you, rec, place, wpm, ms, tl }], in place
                 order, `tl` a timeline from live/replay-plan.js timelineOf
                 ({ times, cursors, wrong, end, length }), or null for a
                 racer with no log to play.
     words       the text's words, in order.
     from        the first word a speed so far is shown at: over one or two
                 words it says nothing.
     racers out  each racer with a line: the same fields, and
                   at[w]     ms from their first key to the end of word w
                   speed[w]  their speed so far there, in wpm; the last is
                             the result's own figure, so one run never shows
                             two speeds
                   gap[w]    ms behind whoever was first to that word
                   slips     the words they made a mistake on, in order
     missing     the racers with no line.
     leaders[w]  the `n` of the racer first to word w. While two arrive at
                 the same moment, the one already leading leads.
     changes     [{ word, n }], each time the lead changed hands, the first
                 leader not included.

   Words are counted from 0 here and shown from 1. Every racer's clock
   starts at their own first key, as the result is judged. Pure: it touches
   no page, no network and no clock. */

/* Where each word ends, in letters from the start, its space not counted. */
export function wordEnds(text) {
  const chars = Array.from(String(text || ""));
  const ends = [];
  for (let i = 0; i < chars.length; i++) if (chars[i] !== " " && (i + 1 === chars.length || chars[i + 1] === " ")) ends.push(i + 1);
  return ends;
}

/* When a racer reached `end` letters for good: the key after the last
   moment they stood short of it, so a word gone back to is not done yet. */
function reached(tl, end) {
  let k = tl.cursors.length - 1;
  while (k >= 0 && tl.cursors[k] >= end) k--;
  return k + 1 < tl.times.length ? tl.times[k + 1] : null;
}

/* The words a racer slipped on. A wrong key belongs to the word it was
   typed at; one typed at a space, to the word before it. */
function slipsOf(tl, ends) {
  const out = new Set();
  for (let k = 0; k < tl.wrong.length; k++) {
    if (!tl.wrong[k]) continue;
    const at = k ? tl.cursors[k - 1] : 0;
    let w = ends.findIndex((e) => at < e + 1);
    if (w < 0) w = ends.length - 1;
    out.add(w);
  }
  return [...out].sort((a, b) => a - b);
}

export const FIRST_SHOWN = 2;

export function raceStory({ text, racers }) {
  const ends = wordEnds(text);
  const words = String(text || "").split(" ").filter(Boolean);
  const last = ends.length - 1;
  const lines = [], missing = [];
  for (const r of racers) {
    if (!r.tl || !r.tl.times.length || last < 0) { missing.push(r); continue; }
    const at = ends.map((e) => reached(r.tl, e));
    if (at.some((t) => t === null)) { missing.push(r); continue; }
    const speed = at.map((t, w) => (w === last ? Number(r.wpm) || 0 : t > 0 ? (ends[w] / 5) / (t / 60000) : null));
    lines.push({ ...r, at, speed, slips: slipsOf(r.tl, ends), gap: [] });
  }
  const leaders = [], changes = [];
  for (let w = 0; w <= last && lines.length; w++) {
    const best = Math.min(...lines.map((r) => r.at[w]));
    const first = lines.filter((r) => r.at[w] === best);
    const had = w ? leaders[w - 1] : null;
    const lead = first.some((r) => r.n === had) ? had : first[0].n;
    leaders.push(lead);
    if (had !== null && lead !== had) changes.push({ word: w, n: lead });
    for (const r of lines) r.gap.push(r.at[w] - best);
  }
  return { words, from: Math.min(FIRST_SHOWN, Math.max(0, last)), racers: lines, missing, leaders, changes };
}

/* Where the race was won, or null when it cannot be said: a racer with no
   line may have led, a recording was not typed in this race, and a tie has
   no winner. { n, word }: who won, and the word at which they took the lead
   for good, or word null when they led from the first. */
export function wonAt(story) {
  const { racers, missing, leaders, changes } = story;
  if (racers.length < 2 || missing.length || racers.some((r) => r.rec)) return null;
  const last = leaders.length - 1;
  const level = racers.filter((r) => r.gap[last] === 0);
  if (level.length !== 1) return null;
  const at = changes.length ? changes[changes.length - 1] : null;
  return { n: level[0].n, word: at ? at.word : null };
}

/* The racers drawn in full when there are more than `full` lines: yours,
   the winner's, and the two on either side of you. The rest are thin until
   pointed at. With no racer as you, the first four. */
export function drawnInFull(lines, full = 4) {
  if (lines.length <= full) return new Set(lines.map((r) => r.n));
  const me = lines.findIndex((r) => r.you);
  const keep = new Set(me < 0 ? [] : [0, me - 1, me, me + 1].filter((k) => k >= 0 && k < lines.length));
  /* Second or last, two of those are one racer: the next ones fill in. */
  for (let k = 0; keep.size < full && k < lines.length; k++) keep.add(k);
  return new Set([...keep].sort((a, b) => a - b).map((k) => lines[k].n));
}

/* The nearest round numbers around a span, and the steps between them, for
   an axis of about `want` lines: { lo, hi, step }. */
export function niceSpan(min, max, want = 5) {
  const lo0 = Math.min(min, max), hi0 = Math.max(min, max);
  const raw = Math.max(1e-9, (hi0 - lo0) || Math.abs(hi0) * 0.1 || 1) / Math.max(1, want - 1);
  const mag = 10 ** Math.floor(Math.log10(raw));
  const step = [1, 2, 5, 10].map((m) => m * mag).find((s) => s >= raw - 1e-9);
  const lo = Math.floor(lo0 / step + 1e-9) * step;
  let hi = Math.ceil(hi0 / step - 1e-9) * step;
  if (hi <= lo) hi = lo + step;
  return { lo, hi, step };
}

/* How many of an axis's lines carry a figure: each one, or every other one
   when there are more than four. niceSpan draws from two to six, as the
   speeds of a race fall, and a page must not say more on one race than on
   the next: this way the axis never holds more than four figures. */
export const figureEvery = (lines) => (lines > 4 ? 2 : 1);
