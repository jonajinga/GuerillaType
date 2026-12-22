/* Slowest letter pairs (release 256; the owner's decision of November 30,
   2026), in Letters and words, where the bigram chord was.

   The adaptive model keeps, for every pair of keys typed one after the
   other, a window of about its last 100 presses (perBigram), and for
   every three keys about the last 60 (perTrigram), engine/adaptive.js.
   A pair's time is the time of its second key, after the first. Since
   release 256 each entry also keeps t, its timed presses, and tMs, their
   time, so the time a press is tMs / t; an entry from before is read as
   stats/key-numbers.js pressTiming reads a key.

   A pair typed three times can be slow by chance. So the list ranks each
   pair by its time pulled toward the person's own usual pair time, as if
   it had PRIOR more presses at that usual time:

     shrunk = (tMs + PRIOR x usual) / (t + PRIOR)

   A pair with many presses keeps nearly its own time; one with few sits
   near the usual time and cannot top the list. The speed shown is this
   shrunk time as a speed (12,000 / ms, wpm), and every row says how many
   presses it is from. Pairs with a space in them are left out: every
   word boundary passes through the space bar.

   Pure, so scripts/check-stats-additions.mjs tests it in Node. */

import { pressTiming } from "./key-numbers.js";

export const PRIOR = 10;
/* A pair needs this many timed presses to be listed at all. */
export const MIN_TIMED = 3;
export const SHOWN = 10;
/* A pair's triples: those ending in it, each with this many timed
   presses or more, the slowest first, at most this many. */
export const TRIPLE_MIN = 2;
export const TRIPLES_SHOWN = 5;

const hasSpace = (k) => /\s/.test(k);

/* { rows, usual, pairs }: rows slowest first, each { ab, n, timed, ms,
   shrunkMs, errorRate }; `usual` the mean time over every timed press
   of every pair listed; `pairs` how many pairs had enough presses. */
export function slowPairs(perBigram, { prior = PRIOR, min = MIN_TIMED } = {}) {
  const src = perBigram && typeof perBigram === "object" ? perBigram : {};
  const items = [];
  for (const ab of Object.keys(src)) {
    if (Array.from(ab).length !== 2 || hasSpace(ab)) continue;
    const e = src[ab];
    if (!e || typeof e !== "object") continue;
    const n = Number(e.n) || 0;
    const tm = pressTiming(e);
    if (!(tm.n >= min) || !(tm.ms > 0)) continue;
    items.push({ ab, n, timed: tm.n, sumMs: tm.ms, errors: Math.max(0, Number(e.errors) || 0) });
  }
  const totT = items.reduce((a, x) => a + x.timed, 0);
  const usual = totT > 0 ? items.reduce((a, x) => a + x.sumMs, 0) / totT : 0;
  const rows = items.map((x) => ({
    ab: x.ab,
    n: Math.round(x.n),
    timed: Math.round(x.timed),
    ms: Math.round(x.sumMs / x.timed),
    shrunkMs: (x.sumMs + prior * usual) / (x.timed + prior),
    errorRate: x.n > 0 ? Math.min(1, x.errors / x.n) : 0,
  })).sort((a, b) => (b.shrunkMs - a.shrunkMs) || (a.ab < b.ab ? -1 : 1));
  return { rows, usual, pairs: rows.length };
}

/* The triples that end in `ab` ("eth", "nth" for "th"): which key
   before the pair goes with a slow one. Each { abc, n, ms }, the
   slowest first. The time of a triple is the time of its last key, the
   pair's own second key, so the triples of a pair compare. */
export function pairTriples(perTrigram, ab, { min = TRIPLE_MIN, max = TRIPLES_SHOWN } = {}) {
  const src = perTrigram && typeof perTrigram === "object" ? perTrigram : {};
  const out = [];
  for (const abc of Object.keys(src)) {
    const cs = Array.from(abc);
    if (cs.length !== 3 || cs.slice(1).join("") !== ab || hasSpace(cs[0])) continue;
    const e = src[abc];
    if (!e || typeof e !== "object") continue;
    const tm = pressTiming(e);
    if (!(tm.n >= min) || !(tm.ms > 0)) continue;
    out.push({ abc, n: Math.round(Number(e.n) || 0), ms: Math.round(tm.ms / tm.n) });
  }
  return out.sort((a, b) => (b.ms - a.ms) || (a.abc < b.abc ? -1 : 1)).slice(0, max);
}
