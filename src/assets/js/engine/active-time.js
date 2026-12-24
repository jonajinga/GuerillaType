/* One measure of time typing, sitewide (release 311; the owner,
   December 1, 2026; plans/next-2026-12-07.md, "One measure of time
   typing, sitewide").

   Time typed is ACTIVE time: the gaps between keystrokes, each counted
   as one second at most. A run's first key counts nothing of the wait
   before it, and an explicit pause counts nothing at all. Site totals
   (/totals/), the time-typed board, Service and each person's Stats all
   count a run's time this way, from this one module:

     - the typing page reads a run's keystroke log (typing-engine.js
       keylog: [key or marker, ms since the entry before]) with
       activeMsOfLog, which is also how the account service reads a
       replayed run (lb/time-skill.ts);
     - the games, which have no such log, feed each key's time to an
       activeClock as it is typed (games/shell.js).

   Restarted and abandoned runs report the active time they had. A long
   run reports in pieces of about PIECE_MS (half an hour), so no run is
   ever dropped for being long.

   Timing no person could produce counts toward nothing that pays or
   ranks (Service): keystrokes that come at the same interval, to within
   EVEN_CV of their mean, for EVEN_KEYS keys in a row (minutes of a
   machine's typing), or a speed over the site's flag limit (limits.js
   FLAG_WPM), which the page already marks as `suspect`.

   Pure: no DOM, no storage. scripts/check-service.mjs holds it to its
   numbers in node. */

/* A gap between two keystrokes counts as this much at most. */
export const GAP_CAP_MS = 1000;
/* A long run reports in pieces of about this much active time. */
export const PIECE_MS = 30 * 60 * 1000;
/* Even timing: EVEN_KEYS gaps in a row, each under EVEN_MAX_GAP_MS,
   whose spread is under EVEN_CV of their mean. A person's gaps spread
   by a third of their mean or more; a script's by nothing. */
export const EVEN_KEYS = 300;
export const EVEN_CV = 0.02;
export const EVEN_MAX_GAP_MS = 10000;

/* The keylog's markers (share/codec.js): a pause and the end of a run
   are not keystrokes, so the gap before them counts nothing. Written
   out here, as their char codes, so this file imports nothing. */
const PAUSE = String.fromCharCode(0x03);
const END = String.fromCharCode(0x04);
const NOT_A_KEY = new Set([PAUSE, END]);
/* The mark of a run that lined up at each space: first in its log, and
   no entry of time at all. */
const RULE = String.fromCharCode(0x06);

/* One gap, as it counts. */
export const gapMs = (ms, cap = GAP_CAP_MS) => {
  const v = Number(ms);
  return Number.isFinite(v) && v > 0 ? Math.min(cap, v) : 0;
};

/* A clock fed one keystroke at a time.
     key(t)    a key typed at time t, in ms (any clock that only goes
               forward: performance.now, a game's own time)
     pause()   an explicit pause: the gap across it counts nothing
     ms        the active time so far
     keys      the keys counted
     even      true once EVEN_KEYS gaps in a row came evenly
     take()    the active ms since the last take(), for a piece
   The first key starts the clock and counts nothing. */
export function activeClock(cap = GAP_CAP_MS) {
  let last = null, ms = 0, keys = 0, taken = 0, even = false;
  /* The run of gaps under study: their count, sum and sum of squares. */
  let n = 0, s = 0, s2 = 0;
  const resetRun = () => { n = 0; s = 0; s2 = 0; };
  return {
    key(t) {
      const now = Number(t);
      if (!Number.isFinite(now)) return;
      keys++;
      if (last !== null && now >= last) {
        const gap = now - last;
        ms += gapMs(gap, cap);
        if (!even) {
          if (gap > 0 && gap < EVEN_MAX_GAP_MS) {
            n++; s += gap; s2 += gap * gap;
            if (n >= EVEN_KEYS) {
              const mean = s / n;
              const sd = Math.sqrt(Math.max(0, s2 / n - mean * mean));
              if (mean > 0 && sd / mean < EVEN_CV) even = true;
              resetRun();
            }
          } else resetRun();
        }
      }
      last = now;
    },
    pause() { last = null; resetRun(); },
    /* Start the clock at t without a key: the gap to the next key counts. */
    start(t) { const v = Number(t); if (Number.isFinite(v)) last = v; },
    get ms() { return Math.round(ms); },
    get keys() { return keys; },
    get even() { return even; },
    take() { const out = Math.round(ms) - taken; taken = Math.round(ms); return out; },
    get untaken() { return Math.round(ms) - taken; },
  };
}

/* A run's active time from its keystroke log, [[key or marker, gap ms,
   ...], ...]: each keystroke's gap, one second at most; nothing for the
   first key, a pause marker or the end marker, and nothing for the key
   after a pause, whose gap the engine starts at the pause's end.
   `from` reads on from an entry (for a piece of a long run): -> { ms,
   keys, even, next }, `next` the entry to read from next time. `cap`
   is the most a gap may count: a picture story allows a longer look
   than a test does (story/last-run.js), and its time typed does not. */
export function readLog(log, from = 0, cap = GAP_CAP_MS) {
  const list = Array.isArray(log) ? log : [];
  const clock = activeClock(cap);
  let t = 0;
  /* A piece reads on from the key before it: its first gap counts. */
  let first = !(from > 0);
  if (!first) clock.start(0);
  for (let i = Math.max(0, from | 0); i < list.length; i++) {
    const e = list[i];
    if (!Array.isArray(e) || e[0] === RULE) continue;
    const gap = Math.max(0, Number(e[1]) || 0);
    t += gap;
    if (NOT_A_KEY.has(e[0])) {
      /* The key after a pause starts the clock again, as the first does. */
      if (e[0] === PAUSE) { clock.pause(); first = true; }
      continue;
    }
    if (first) { clock.pause(); clock.start(t); first = false; }
    clock.key(t);
  }
  return { ms: clock.ms, keys: clock.keys, even: clock.even, next: list.length };
}
export const activeMsOfLog = (log) => readLog(log).ms;

/* Whether a run's timing is one no person could produce: the page's
   own flag (a speed over FLAG_WPM), or keystrokes evenly timed for
   EVEN_KEYS keys in a row. */
export const implausible = ({ suspect, even } = {}) => !!suspect || !!even;

export default { GAP_CAP_MS, PIECE_MS, EVEN_KEYS, EVEN_CV, gapMs, activeClock, readLog, activeMsOfLog, implausible };
