/* The summary of Stats (plans/quiet.md, T1): a few figures for a time
   range, the points of one speed chart, the keys to work on, and the one
   figure each report shows on its row. Pure functions of the profile, so
   scripts/check-stats-now.mjs can test them in node; pages/stats-boot.js
   paints what they return.

   A range is "7", "30", "365" (today and the days before it, counted
   back by calendar days) or "all" (stats/kept-range.js). The figures
   compare it with the same length of time just before it, when each has
   5 runs or more and the earlier one is wholly kept. Speed and accuracy
   are averages over the counted runs (a flagged run is left out, as
   everywhere): from the runs kept, and past them from each day's sums
   of speed and accuracy (release 242). A range that reaches days before
   either is `cut`, and the page says it counts from the runs kept. Time
   typed and runs come from the day buckets, which outlive the runs
   kept. */

import { dayRuns } from "../engine/catalog.js";
import { localDay, daysBack, rangeEnd, keptCover, rangeCut, speedDays, meanOf, periodSeries } from "./kept-range.js";

const DAY = 86400000;
const num = (x) => Number(x) || 0;

export const RANGES = ["7", "30", "365", "all"];
export const rangeWords = (range) => (range === "7" ? "7 days" : range === "30" ? "30 days" : range === "365" ? "12 months" : "");
/* The runs each side of a comparison needs (B5). */
export const COMPARE_RUNS = 5;

/* { speed, speedChange, acc, accChange, ms, runs, series, unit, cut,
   speedRuns }. A figure with nothing to show is null. `series` holds
   every period of the range, `wpm` null for one with no runs. */
export function rangeSummary(profile, range = "30", now = new Date()) {
  const p = profile || {};
  const days = range === "all" ? null : Number(range);
  const end = rangeEnd(now);
  const from = days == null ? -Infinity : daysBack(now, days);
  const before = days == null ? null : daysBack(now, 2 * days);
  const cover = keptCover(p);
  const curDays = speedDays(p, from, end, cover);
  const cur = meanOf(curDays);
  const prev = before == null ? { runs: 0, wpm: null, acc: null } : meanOf(speedDays(p, before, from, cover));
  /* A comparison needs 5 runs each side, and an earlier range kept
     whole: a part of it would compare with its newest runs only. */
  const compare = before != null && cur.runs >= COMPARE_RUNS && prev.runs >= COMPARE_RUNS && !rangeCut(p, before, from, { sums: true, cover });

  let ms = 0, runs = 0;
  if (days == null) {
    ms = num(p.lifetime && p.lifetime.totalMs);
    runs = num(p.lifetime && p.lifetime.sessions);
  } else {
    const first = localDay(new Date(from));
    for (const [day, b] of Object.entries(p.daily || {})) {
      if (!b || typeof b !== "object" || day < first) continue;
      ms += num(b.timeMs);
      runs += num(b.sessions);
    }
  }

  /* The chart: a point for each day of a short range, each week of a
     year, and for all time whichever fits the span of the runs. Every
     period is drawn in its place, an empty one as a gap. */
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let unit = days == null ? "month" : days <= 30 ? "day" : "week";
  let start = days == null ? null : new Date(from);
  if (days == null) {
    const keys = [...curDays.keys()].sort();
    if (keys.length) {
      const [y, m, d] = keys[0].split("-").map(Number);
      start = new Date(y, m - 1, d);
      const span = (today - start) / DAY;
      unit = span <= 45 ? "day" : span <= 400 ? "week" : "month";
    }
  }
  const series = start && cur.runs ? periodSeries(curDays, start, today, unit) : [];

  return {
    speed: cur.wpm, acc: cur.acc, speedRuns: cur.runs, ms, runs, series, unit,
    cut: rangeCut(p, from, end, { sums: true, cover }),
    speedChange: compare && cur.wpm != null && prev.wpm != null ? cur.wpm - prev.wpm : null,
    accChange: compare && cur.acc != null && prev.acc != null ? cur.acc - prev.acc : null,
  };
}

/* The longest run of days in a row with a run on each. */
export function longestStreak(profile) {
  const d = (profile && profile.daily) || {};
  const days = Object.keys(d).filter((k) => d[k] && Number(d[k].sessions) > 0);
  return Math.max(num(profile && profile.lifetime && profile.lifetime.streakDays), dayRuns(days).longest || 0);
}

/* The slowest keys, slowest first: a key pressed five times or more
   with a press time, the space bar left out. `keys` is
   stats/key-numbers.js's map, with each case of a letter its own row:
   a capital is typed with Shift and is slower, and the page names it
   "Shift Z" (key-numbers.js, keyCapHtml). Each { ch, wpm, n, errorRate };
   a key's speed is from its summed press time over its timed presses
   (key-numbers.js, pressTiming), as Keys at a glance works it out, not
   from the rounded milliseconds. `average` is the
   speed over all of them: the time of the average press of every key
   ever typed, for all time, which is faster than a run's speed, since a
   run also counts its pauses and mistakes. */
export function slowestKeys(keys, max = 30) {
  const rows = [];
  let n = 0, ms = 0;
  for (const [ch, k] of Object.entries(keys || {})) {
    if (!k || ch === " " || !(k.n >= 5) || !(k.timedMs > 0) || !(k.timedN > 0)) continue;
    rows.push({ ch, wpm: 12000 / (k.timedMs / k.timedN), n: k.n, errorRate: k.errorRate });
    n += k.timedN; ms += k.timedMs;
  }
  rows.sort((a, b) => a.wpm - b.wpm || (a.ch < b.ch ? -1 : 1));
  return { rows: rows.slice(0, max), total: rows.length, average: ms > 0 ? 12000 / (ms / n) : null };
}

/* The rounds of every game and mode. */
export function gameRounds(profile) {
  const by = ((profile && profile.gameStats) || {}).byMode || {};
  return Object.values(by).reduce((t, m) => t + (m && typeof m === "object" ? Math.round(num(m.rounds)) : 0), 0);
}
