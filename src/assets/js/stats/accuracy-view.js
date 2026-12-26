/* What accuracy means on the Stats page, and the person's totals.

   A best accuracy says nothing once one run was perfect, so the page
   shows what a person can use instead (plans/stats-and-profiles.md,
   section 1), all worked out from the runs the profile keeps:

     average accuracy   over the last 30 counted runs, against the 30 before
     clean runs         the share of those runs with no error left in the text
     errors per 1,000   keys, over those runs and over every kept run
     accuracy at speed  on the runs at or above the person's own median
                        speed, and on the rest

     mistakes fixed     of the wrong keys typed in those runs, the share
                        no longer wrong when each run ended (release 256)

   A counted run is one that is not flagged and typed something. Runs
   are newest first, as the profile keeps them. */

import { isLine } from "../engine/run-counts.js";
export const WINDOW = 30;
/* Mistakes fixed needs this many wrong keys before it says anything. */
export const MIN_FIX_ERRORS = 20;

/* Fixed against left in (release 256): a run's wrong keys (`errors`)
   against the characters still wrong when it ended, incorrect, extra
   and missed (`cs`). Each wrong key left in is one of those, so a run
   leaves in at most its wrong keys and fixed the rest. It is close
   rather than exact: one wrong key can leave two characters wrong (a
   space typed inside a word), and the count of those left is held to
   the wrong keys. Only runs that kept `cs`; null under the floor. */
/* One run's wrong keys left in, held to its wrong keys, as fixedOf
   counts them; null for a run that did not keep `cs`. */
export function leftIn(errors, cs) {
  if (!Array.isArray(cs) || cs.length !== 4) return null;
  const e = Math.max(0, Math.round(Number(errors) || 0));
  return Math.min(e, Math.max(0, (Number(cs[1]) || 0) + (Number(cs[2]) || 0) + (Number(cs[3]) || 0)));
}
export function fixedOf(runs) {
  let errors = 0, left = 0, n = 0;
  for (const s of runs || []) {
    if (!s || !Array.isArray(s.cs) || s.cs.length !== 4) continue;
    const e = Math.max(0, Math.round(Number(s.errors) || 0));
    n++;
    errors += e;
    left += Math.min(e, Math.max(0, (Number(s.cs[1]) || 0) + (Number(s.cs[2]) || 0) + (Number(s.cs[3]) || 0)));
  }
  if (errors < MIN_FIX_ERRORS) return null;
  return { runs: n, errors, left, fixed: errors - left, share: (errors - left) / errors };
}

const counted = (s) => s && !s.suspect && !isLine(s) && Number(s.chars) > 0 && Number.isFinite(Number(s.acc));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const median = (xs) => {
  const a = [...xs].sort((x, y) => x - y);
  const m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};

/* No error left in the text when the run ended: nothing incorrect, extra
   or missed in the character counts (`cs`), or, for a run recorded before
   those were kept, an accuracy of 100. */
export function isClean(s) {
  if (Array.isArray(s.cs) && s.cs.length === 4) return s.cs[1] + s.cs[2] + s.cs[3] === 0;
  return Number(s.acc) >= 100;
}

const per1000 = (runs) => {
  const keys = runs.reduce((n, s) => n + (Number(s.chars) || 0), 0);
  if (!keys) return null;
  return (runs.reduce((n, s) => n + (Number(s.errors) || 0), 0) / keys) * 1000;
};

export function accuracySummary(sessions) {
  const all = (Array.isArray(sessions) ? sessions : []).filter(counted);
  const recent = all.slice(0, WINDOW);
  const before = all.slice(WINDOW, WINDOW * 2);
  const out = { runs: recent.length, kept: all.length, average: null, change: null, clean: null, errorsRecent: null, errorsAll: null, fast: null, slow: null, medianWpm: null, fixed: null };
  if (!recent.length) return out;
  out.fixed = fixedOf(recent);
  out.average = mean(recent.map((s) => Number(s.acc)));
  if (before.length >= 10) out.change = out.average - mean(before.map((s) => Number(s.acc)));
  out.clean = recent.filter(isClean).length / recent.length;
  out.errorsRecent = per1000(recent);
  out.errorsAll = per1000(all);
  if (recent.length >= 6) {
    const mid = median(recent.map((s) => Number(s.wpm) || 0));
    const fast = recent.filter((s) => (Number(s.wpm) || 0) >= mid);
    const slow = recent.filter((s) => (Number(s.wpm) || 0) < mid);
    if (fast.length && slow.length) {
      out.fast = mean(fast.map((s) => Number(s.acc)));
      out.slow = mean(slow.map((s) => Number(s.acc)));
      out.medianWpm = mid;
    }
  }
  return out;
}

/* The totals of a person, from the lifetime counters. A profile that
   has not kept a counter yet shows what it has; runs started is never
   fewer than runs finished, since a finished run was started. */
export function totalsOf(lifetime) {
  const lt = lifetime || {};
  const n = (k) => Math.max(0, Math.round(Number(lt[k]) || 0));
  const finished = n("runsFinished");
  return {
    chars: n("chars"),
    ms: n("totalMs"),
    started: Math.max(n("runsStarted"), finished),
    finished,
    restarts: n("restarts"),
  };
}

export const fmtPct = (x, digits = 1) => (x == null ? "None yet" : `${x.toFixed(digits)}%`);
export const fmtShare = (x) => (x == null ? "None yet" : `${Math.round(x * 100)}%`);
export const fmtRate = (x) => (x == null ? "None yet" : x.toFixed(1));

export function timeText(ms) {
  const min = Math.floor(ms / 60000);
  if (min < 1) return ms > 0 ? "Under a minute" : "None yet";
  if (min < 60) return `${min} min`;
  const h = Math.floor(min / 60), m = min % 60;
  return `${h.toLocaleString()} h${m ? ` ${m} min` : ""}`;
}
