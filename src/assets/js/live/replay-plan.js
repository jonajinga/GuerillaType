/* What a replay of a live race works out from the kept keystroke logs
   (release 483, L5; plans/duels-and-live-races.md, B4a).

   A racer's log is played once, through the real typing engine with nothing
   on screen (share/replay.js HeadlessRun, as the ghost in a recorded duel
   is), and what it leaves is a timeline: after each key, how far the cursor
   stood and whether that key was a mistake. Every racer's clock starts with
   their own first key, as the result was judged, so the timelines share one
   clock that starts at zero and ends with the last racer to finish.

   Everything after that is plain arithmetic on the timelines and is pure:
   positionAt, standings and the clock's words. It touches no page and no network. */

import { decodeLog, fromBase64Url } from "../share/codec.js";
import { boardLang } from "../engine/ranked.js";

/* A log played to the end: { times, cursors, wrong, end }, or null when it
   cannot be read or does not reach the end of the text (the racer then
   shows the result alone). `times` are ms from that racer's first key. */
export async function timelineOf({ log, text, board }) {
  if (typeof log !== "string" || !log || !text) return null;
  let entries;
  try {
    entries = decodeLog(fromBase64Url(log)).entries;
  } catch { return null; }
  const { HeadlessRun, deliverEvent } = await import("../share/replay.js");
  const run = new HeadlessRun({ entries, text, prefs: {}, model: { mode: "words", lang: boardLang(board) } });
  const n = Array.from(text).length;
  const times = [], cursors = [], wrong = [];
  try {
    const t0 = run.times.length ? run.times[0] : 0;
    for (let k = 0; k < run.events.length && !run.finished; k++) {
      run.clock = run.times[k];
      const kind = deliverEvent(run, k);
      times.push(Math.max(0, run.times[k] - t0));
      cursors.push(Math.min(n, run.cursor));
      wrong.push(kind === "char" && run.lastWrong);
    }
    const reached = cursors.length ? cursors[cursors.length - 1] >= n : false;
    if (!reached) return null;
    return { times, cursors, wrong, end: times[times.length - 1] || 0, length: n };
  } finally {
    run.destroy();
  }
}

/* Where a racer stood `t` ms into the shared clock: the state after the
   last key at or before `t`. */
export function positionAt(tl, t) {
  const a = tl.times;
  if (!a.length || t < a[0]) return { chars: 0, wrong: false, done: false };
  let lo = 0, hi = a.length - 1;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (a[mid] <= t) lo = mid; else hi = mid - 1;
  }
  return { chars: tl.cursors[lo], wrong: tl.wrong[lo], done: t >= tl.end && tl.cursors[lo] >= tl.length };
}

/* The place list at time `t`. `racers` is [{ n, handle, pic, rank, you,
   place, wpm, tl }], `tl` null for a racer who shows the result alone.
   Until every cursor has finished, the order is who stands furthest, a
   finisher ahead of one still typing and the earlier finish first; and
   when the replay has run its whole length the list is the result's:
   the service's places and figures, and every row, the result-only ones
   included. Rows have the shape live/watch-view.js draws. */
export function standings(racers, t, total) {
  const over = t >= total;
  if (over) {
    return [...racers].sort((a, b) => a.place - b.place).map((r) => ({
      n: r.n, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, you: r.you, wpm: r.wpm, i: r.length || 0,
      gone: false, fin: r.tl ? r.tl.end : 0, place: r.place, final: true,
    }));
  }
  const rows = racers.filter((r) => r.tl).map((r) => {
    const p = positionAt(r.tl, t);
    const elapsed = Math.max(1, Math.min(t, r.tl.end));
    return {
      n: r.n, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, you: r.you,
      wpm: p.chars > 0 ? (p.chars / 5) / (elapsed / 60000) : 0, i: p.chars, gone: false,
      fin: p.done ? r.tl.end : null, place: 0, final: false,
    };
  });
  rows.sort((a, b) => b.i - a.i || (a.fin !== null && b.fin !== null ? a.fin - b.fin : 0) || a.n - b.n);
  let place = 0, prev = null;
  rows.forEach((r, k) => {
    const key = `${r.i}:${r.fin}`;
    if (key !== prev) place = k + 1;
    prev = key;
    r.place = place;
  });
  return rows;
}

/* The shared clock's length: the last racer's last key, or the longest
   judged time when a log cannot be played. */
export function totalOf(racers) {
  let m = 0;
  for (const r of racers) m = Math.max(m, r.tl ? r.tl.end : 0);
  return m;
}

/* Whole seconds on the clock: the time so far never reads past the whole. */
export const wholeSeconds = (t, total) => (t >= total ? Math.max(1, Math.ceil(total / 1000)) : Math.min(Math.max(1, Math.ceil(total / 1000)), Math.floor(t / 1000)));
export const clockLine = (t, total) => {
  const all = Math.max(1, Math.ceil(total / 1000));
  const now = wholeSeconds(t, total);
  const f = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
  return `${f(now)} / ${f(all)}`;
};
/* "9 seconds of 17", for a screen reader. */
export const clockWords = (t, total) => {
  const all = Math.max(1, Math.ceil(total / 1000));
  const now = wholeSeconds(t, total);
  return `${now} ${now === 1 ? "second" : "seconds"} of ${all}`;
};
