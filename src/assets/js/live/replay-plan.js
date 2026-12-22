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
import { boardLang, boardPlainLetters } from "../engine/ranked.js";
import { FLAG_WPM } from "../engine/limits.js";
import { nobodyLeads } from "../engine/places.js";
/* For the watching view, which reaches the engine's folder only through here. */
export { nobodyLeads };
import { exactTime, tenthTime } from "../util/exact-time.js";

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
  const run = new HeadlessRun({ entries, text, prefs: {}, model: { mode: "words", lang: boardLang(board), plainLetters: boardPlainLetters(board) } });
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
   included. Until someone leads, a row has no place (0). Rows have the shape live/watch-view.js draws. */
/* A speed while a race runs (the owner's report of December 16, 2026: a
   replay showed 12,000 wpm at 0:00). None until SPEED_AFTER_MS have
   passed and SPEED_AFTER_CHARS letters are typed, so a first key over a
   few milliseconds says nothing; then a whole number, never above what
   the replay check would accept (FLAG_WPM). null means no speed yet. */
export const SPEED_AFTER_MS = 1500, SPEED_AFTER_CHARS = 10;
export function liveSpeed(chars, ms) {
  if (!(ms >= SPEED_AFTER_MS) || !(chars >= SPEED_AFTER_CHARS)) return null;
  return Math.round(Math.min(FLAG_WPM, (chars / 5) / (ms / 60000)));
}

export function standings(racers, t, total) {
  const over = t >= total;
  if (over) {
    return [...racers].sort((a, b) => a.place - b.place).map((r) => ({
      n: r.n, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, you: r.you, rec: !!r.rec, mark: r.mark, wpm: r.wpm, ms: r.ms, tied: !!r.tied, i: r.length || 0,
      gone: false, fin: r.tl ? r.tl.end : 0, place: r.place, final: true,
    }));
  }
  const rows = racers.filter((r) => r.tl).map((r) => {
    const p = positionAt(r.tl, t);
    const elapsed = Math.min(t, r.tl.end);
    return {
      n: r.n, handle: r.handle, pic: r.pic, rankNo: r.rank || undefined, you: r.you, rec: !!r.rec, mark: r.mark,
      wpm: liveSpeed(p.chars, elapsed), i: p.chars, gone: false,
      fin: p.done ? r.tl.end : null, place: 0, final: false,
    };
  });
  rows.sort((a, b) => b.i - a.i || (a.fin !== null && b.fin !== null ? a.fin - b.fin : 0) || a.n - b.n);
  if (nobodyLeads(rows)) return rows;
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
/* The replay's own clock: tenths while it plays, which is all an eye can
   follow, and the exact time when it rests. `end` is the slowest racer's
   time as the service keeps it, which is what the list says too. */
export const replayClock = (t, total, playing, end = total) =>
  `${t >= total ? exactTime(end) : playing ? tenthTime(t) : exactTime(t)} / ${exactTime(end)}`;
/* The slowest time among the racers the replay plays, or the clock's length. */
export const endOf = (racers, total) => racers.reduce((m, r) => (r.tl ? Math.max(m, Math.round(Number(r.ms) || 0)) : m), 0) || total;
/* "9 seconds of 17", for a screen reader. */
export const clockWords = (t, total) => {
  const all = Math.max(1, Math.ceil(total / 1000));
  const now = wholeSeconds(t, total);
  return `${now} ${now === 1 ? "second" : "seconds"} of ${all}`;
};
