/* The time ranges of Stats, and what the runs kept can say about them
   (release 242).

   A range is "7", "30", "365" (today and the days before it) or "all".
   It is counted back by calendar days, new Date(y, m, d + 1 - days), so
   a range holds the same days across a change of the clocks: 24-hour
   steps would gain or lose an hour of runs at each end for the weeks
   after one.

   The profile keeps its last SESSIONS_CAP runs (engine/limits.js); the
   day buckets (profile.daily) outlast them. From release 242 each day
   also keeps the sums of its runs' speed and accuracy (ws and as, in
   tenths, over wn runs; engine/session-recorder.js), so an average can
   reach past the runs kept. A day before these sums and before the runs
   kept can say how many runs it had, not how fast they were: a range
   that reaches such a day is "cut", and the page says it counts from the
   runs kept. Pure functions of the profile, for node. */

import { isLine } from "../engine/run-counts.js";
import { SESSIONS_CAP } from "../engine/limits.js";

const pad = (n) => String(n).padStart(2, "0");
export const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const num = (x) => Number(x) || 0;
const time = (s) => (s && s.at ? Date.parse(s.at) : NaN);
/* A run Stats averages: not flagged, typed something, with a speed. */
export const counted = (s) => s && !s.suspect && !isLine(s) && Number.isFinite(Number(s.wpm)) && Number(s.chars) > 0 && Number.isFinite(time(s));

/* The first moment of the day `days` days before tomorrow: today and
   the days - 1 before it. */
export function daysBack(now, days) {
  return new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1 - days).getTime();
}
/* The first moment of a range, or -Infinity for all time. */
export function rangeStart(range, now = new Date()) {
  if (range === "all" || range == null) return -Infinity;
  return daysBack(now, Number(range));
}
/* The end of every range: the first moment of tomorrow. */
export const rangeEnd = (now = new Date()) => daysBack(now, 0);
/* The same length of time just before a range. */
export function rangeBefore(range, now = new Date()) {
  if (range === "all" || range == null) return null;
  return daysBack(now, 2 * Number(range));
}

/* What the runs kept cover: the unflagged runs kept on each local day,
   the oldest such day, how many runs are kept, and whether any have
   fallen past the cap (the lifetime count is larger). */
export function keptCover(profile) {
  const p = profile || {};
  const byDay = new Map();
  let oldest = null, n = 0;
  for (const s of Array.isArray(p.sessions) ? p.sessions : []) {
    if (!s || s.suspect) continue;
    const t = time(s);
    if (!Number.isFinite(t)) continue;
    const d = localDay(new Date(t));
    byDay.set(d, (byDay.get(d) || 0) + 1);
    n++;
    if (oldest == null || d < oldest) oldest = d;
  }
  const kept = Array.isArray(p.sessions) ? p.sessions.length : 0;
  return { byDay, oldest, kept, trimmed: num(p.lifetime && p.lifetime.sessions) > n };
}

const dayBounds = (from, end) => [from === -Infinity ? "" : localDay(new Date(from)), end === Infinity ? "9999" : localDay(new Date(end - 1))];

/* Whether [from, end) reaches a day whose runs are not all kept: a day
   on or before the oldest kept that counted more runs than are kept
   from it. With `sums`, a day whose speed sums hold all its runs is
   whole. */
export function rangeCut(profile, from = -Infinity, end = Infinity, { sums = false, cover = keptCover(profile) } = {}) {
  if (!cover.trimmed) return false;
  const [first, last] = dayBounds(from, end);
  let all = 0;
  for (const [day, b] of Object.entries((profile && profile.daily) || {})) {
    if (!b || typeof b !== "object") continue;
    all += num(b.sessions);
    if (day < first || day > last) continue;
    if (cover.oldest != null && day > cover.oldest) continue;
    const have = Math.max(cover.byDay.get(day) || 0, sums ? num(b.wn) : 0);
    if (num(b.sessions) > have) return true;
  }
  /* All time, with runs gone that no day bucket counts (a profile from
     before the buckets): those are not kept either. */
  return from === -Infinity && all < num(profile && profile.lifetime && profile.lifetime.sessions);
}

/* The note a cut range carries: "From your last 1,000 runs." */
export function capNote(profile) {
  const kept = Array.isArray(profile && profile.sessions) ? profile.sessions.length : 0;
  const n = Math.min(SESSIONS_CAP, Math.max(kept, 1));
  return `From your last ${n.toLocaleString("en-US")} ${n === 1 ? "run" : "runs"}.`;
}

/* Each day of [from, end) with runs, as Map(day -> { n, ws, as }): the
   number of runs averaged and the sums of their speed and accuracy. A
   day the runs kept hold whole is read from them; a day past them,
   from its sums when those hold more runs than are kept. */
export function speedDays(profile, from = -Infinity, end = Infinity, cover = keptCover(profile)) {
  const p = profile || {};
  const days = new Map();
  for (const s of Array.isArray(p.sessions) ? p.sessions : []) {
    if (!counted(s)) continue;
    const t = time(s);
    if (t < from || t >= end) continue;
    const d = localDay(new Date(t));
    const e = days.get(d) || { n: 0, ws: 0, as: 0, an: 0 };
    e.n++;
    e.ws += Number(s.wpm);
    if (Number.isFinite(Number(s.acc))) { e.as += Number(s.acc); e.an++; }
    days.set(d, e);
  }
  if (cover.trimmed) {
    const [first, last] = dayBounds(from, end);
    for (const [day, b] of Object.entries(p.daily || {})) {
      if (!b || typeof b !== "object" || day < first || day > last) continue;
      if (cover.oldest != null && day > cover.oldest) continue;
      const wn = num(b.wn);
      if (wn > ((days.get(day) || {}).n || 0)) days.set(day, { n: wn, ws: num(b.ws) / 10, as: num(b.as) / 10, an: wn });
    }
  }
  return days;
}

/* { runs, wpm, acc } over some of speedDays' days (all of them by
   default); wpm and acc null with no runs. */
export function meanOf(days, keep = () => true) {
  let n = 0, ws = 0, as = 0, an = 0;
  for (const [day, e] of days) {
    if (!keep(day)) continue;
    n += e.n; ws += e.ws; as += e.as; an += e.an;
  }
  return { runs: n, wpm: n ? ws / n : null, acc: an ? as / an : null };
}

/* ── Periods for the charts ───────────────────────────────────────── */

export function periodKey(d, unit) {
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
const dayDate = (key) => { const [y, m, d] = key.split("-").map(Number); return new Date(y, m - 1, d || 1); };

/* Every period of `unit` from the one holding `from` to the one holding
   `last` (dates), oldest first: a key for each, empty or not, so a chart
   draws time as it passed. */
export function periodKeys(from, last, unit) {
  const keys = [];
  let d = new Date(from.getFullYear(), from.getMonth(), unit === "month" ? 1 : from.getDate());
  if (unit === "week") d.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  const stop = periodKey(last, unit);
  for (let i = 0; i < 5000; i++) {
    const k = periodKey(d, unit);
    keys.push(k);
    if (k >= stop) break;
    d = unit === "month" ? new Date(d.getFullYear(), d.getMonth() + 1, 1) : new Date(d.getFullYear(), d.getMonth(), d.getDate() + (unit === "week" ? 7 : 1));
  }
  return keys;
}

/* The points of a chart: every period of [first, last] with the mean of
   its days, null where it had no runs. */
export function periodSeries(days, first, last, unit) {
  const by = new Map();
  for (const [day, e] of days) {
    const k = periodKey(dayDate(day), unit);
    const p = by.get(k) || { n: 0, ws: 0, as: 0, an: 0 };
    p.n += e.n; p.ws += e.ws; p.as += e.as; p.an += e.an;
    by.set(k, p);
  }
  return periodKeys(first, last, unit).map((key) => {
    const p = by.get(key);
    return { key, label: shortLabel(key, unit), runs: p ? p.n : 0, wpm: p && p.n ? p.ws / p.n : null, acc: p && p.an ? p.as / p.an : null };
  });
}
