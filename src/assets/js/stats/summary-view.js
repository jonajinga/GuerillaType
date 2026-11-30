/* The summary of Stats (plans/quiet.md, T1): a few figures for a time
   range, the points of one speed chart, the keys to work on, and the one
   figure each report shows on its row. Pure functions of the profile, so
   scripts/check-stats-now.mjs can test them in node; pages/stats-boot.js
   paints what they return.

   A range is "7", "30", "365" (days back from today) or "all". The
   figures compare it with the same length of time just before it. Speed
   and accuracy are averages over the counted runs the profile keeps (a
   flagged run is left out, as everywhere); time typed and runs come from
   the day buckets, which outlive the thousand runs kept. */

import { dayRuns } from "../engine/catalog.js";

const DAY = 86400000;
const pad = (n) => String(n).padStart(2, "0");
const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const counted = (s) => s && !s.suspect && Number.isFinite(Number(s.wpm)) && Number(s.chars) > 0 && s.at;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const num = (x) => Number(x) || 0;

export const RANGES = ["7", "30", "365", "all"];
export const rangeWords = (range) => (range === "7" ? "7 days" : range === "30" ? "30 days" : range === "365" ? "12 months" : "");

function periodKey(d, unit) {
  if (unit === "month") return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`;
  if (unit === "week") {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return localDay(x);
  }
  return localDay(d);
}
function shortLabel(key, unit) {
  const [y, m, d] = key.split("-").map(Number);
  return unit === "month"
    ? new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "short", year: "numeric" })
    : new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

/* { speed, speedChange, acc, accChange, ms, runs, series, unit }.
   A figure with nothing to show is null. */
export function rangeSummary(profile, range = "30", now = new Date()) {
  const p = profile || {};
  const all = (p.sessions || []).filter(counted);
  const days = range === "all" ? null : Number(range);
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const from = days == null ? -Infinity : end - days * DAY;
  const before = days == null ? null : from - days * DAY;
  const t = (s) => new Date(s.at).getTime();
  const cur = all.filter((s) => t(s) >= from && t(s) < end);
  const prev = before == null ? [] : all.filter((s) => t(s) >= before && t(s) < from);
  const speed = mean(cur.map((s) => Number(s.wpm)));
  const acc = mean(cur.map((s) => Number(s.acc)).filter(Number.isFinite));
  const pSpeed = mean(prev.map((s) => Number(s.wpm)));
  const pAcc = mean(prev.map((s) => Number(s.acc)).filter(Number.isFinite));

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
     year, and for all time whichever fits the span of the runs kept. */
  let unit = days == null ? "month" : days <= 30 ? "day" : "week";
  if (days == null && cur.length) {
    const span = (Math.max(...cur.map(t)) - Math.min(...cur.map(t))) / DAY;
    unit = span <= 45 ? "day" : span <= 400 ? "week" : "month";
  }
  const map = new Map();
  for (const s of cur) {
    const k = periodKey(new Date(s.at), unit);
    (map.get(k) || map.set(k, []).get(k)).push(Number(s.wpm));
  }
  const series = [...map.entries()].sort((a, b) => (a[0] < b[0] ? -1 : 1)).map(([key, w]) => ({ key, wpm: mean(w), label: shortLabel(key, unit) }));

  return {
    speed, acc, ms, runs, series, unit,
    speedChange: speed != null && pSpeed != null ? speed - pSpeed : null,
    accChange: acc != null && pAcc != null ? acc - pAcc : null,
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
