/* Slow words (release 256; the owner's decision of November 30, 2026):
   the words a person hesitates on, kept beside the missed words.

   A word's hesitation is the pause before it: from the key that closed
   the word before it to the word's first key (engine/metrics.js,
   analyseRun, each word's `lead`). Read against the same run's own
   median pause, so a slow typist and a fast one are each measured
   against themselves:

     slow    a pause at least SLOW_RATIO times the run's median, and at
             least SLOW_EXTRA_MS longer than it
     quick   a pause at most QUICK_RATIO times the median, in a word typed
             with no wrong key

   A pause over LEAD_MAX is a break, not a hesitation, and counts as
   neither. A run needs MIN_STARTS timed word starts before any word in
   it is called slow or quick: with fewer, its median says little.

   The profile keeps `slowWords`, { word: { n, s, last, since, k, c } }:
   n is the runs the word was slow in, s the sum of its pauses as
   multiples of each run's median (so s / n is how long the person
   usually pauses before it), last and since are times as the missed
   words have them, k the quick clean typings since it was last slow,
   and c marks a word from a text of the person's own, which never
   leaves the device. After SLOW_CLEAN_TO_RETIRE quick clean typings a
   word leaves the list (as release 247 retires a missed word), and
   `slowRetired` keeps when, so sync drops it everywhere.

   Pure: no imports, so the recorder, the fold (sync/merge.js), Stats and
   the gates share it. */

export const SLOW_RATIO = 2;
export const SLOW_EXTRA_MS = 200;
export const QUICK_RATIO = 1.25;
export const LEAD_MAX = 3000;
export const MIN_STARTS = 8;
export const SLOW_CLEAN_TO_RETIRE = 3;

/* A word of the text in the form the missed words keep: the marks at
   either end gone, lowercase, two characters or more; else null. */
export function slowKey(text) {
  const w = String(text || "").replace(/^[^\p{L}\p{N}_'-]+|[^\p{L}\p{N}_'-]+$/gu, "").toLowerCase();
  return w.length >= 2 && w.length <= 40 && !/\s/.test(w) ? w : null;
}

const median = (xs) => {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/* One run's words (analyseRun's `words`) to { slow: [{ word, ratio }],
   quick: [word], median }, each word once: slow if any of its typings
   was, with its largest ratio; quick only if every typing was quick and
   none was slow. Empty lists when the run has too few timed starts. */
export function runSlowWords(words) {
  const starts = (Array.isArray(words) ? words : []).filter((w) => w && !w.partial && Number.isFinite(w.lead) && w.lead >= 0 && w.lead <= LEAD_MAX);
  const out = { slow: [], quick: [], median: null };
  if (starts.length < MIN_STARTS) return out;
  const mid = median(starts.map((w) => w.lead));
  out.median = mid;
  if (!(mid > 0)) return out;
  const slow = new Map(), quick = new Set(), notQuick = new Set();
  for (const w of starts) {
    const key = slowKey(w.word);
    if (!key) continue;
    if (w.lead >= mid * SLOW_RATIO && w.lead - mid >= SLOW_EXTRA_MS) {
      slow.set(key, Math.max(slow.get(key) || 0, w.lead / mid));
      notQuick.add(key);
    } else if (w.lead <= mid * QUICK_RATIO && w.clean && !w.errors) quick.add(key);
    else notQuick.add(key);
  }
  out.slow = [...slow].map(([word, ratio]) => ({ word, ratio: Math.round(ratio * 10) / 10 }));
  out.quick = [...quick].filter((w) => !notQuick.has(w));
  return out;
}

/* The order of the list: the pauses, weighted by how recent they are,
   with the half-life the missed words use (two weeks). */
export function slowScore(entry, nowMs) {
  const e = entry || {};
  const ageMs = Math.max(0, nowMs - (Number(e.last) || 0));
  const decay = Math.pow(0.5, ageMs / (14 * 86400000));
  const s = Number(e.s) > 0 ? Number(e.s) : (Number(e.n) || 0) * SLOW_RATIO;
  return s * decay;
}

/* How long the person usually pauses before the word, as a multiple of
   their usual pause, to one decimal; null with nothing kept. */
export function usualRatio(entry) {
  const n = Number(entry && entry.n) || 0, s = Number(entry && entry.s) || 0;
  return n > 0 && s > 0 ? Math.round((s / n) * 10) / 10 : null;
}
