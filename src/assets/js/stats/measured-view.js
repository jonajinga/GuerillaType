/* A fair trend (release 256; the owner's decision of November 30, 2026):
   Progress's speed line, drawn from your measured speed.

   After each run of 30 seconds or more the skill model reads your
   measured speed: the speed it predicts on a fixed text of everyday
   words, from your own keys and pairs, mistakes included (engine/
   skill.js; the results card's level line). It does not move with how
   hard one text was, so a day of long quotes or code does not read as a
   slump, as an average of the runs' own speeds does. Each day keeps its
   last reading of each track, for 120 days (skill.days).

   The line is the average of the readings within a week either side of
   each day (SMOOTH_DAYS), and the band around it is one standard error
   of that average either side: how far the average itself could be off,
   from how much the readings around it differ. A day with no reading
   near it has neither.

   The trend: a straight line fitted to the readings of the last six
   weeks (TREND_DAYS), once at least MIN_DAYS days have one and they
   span four weeks (MIN_SPAN). It is clearly up when its 90% interval is
   above zero, clearly down when below, and otherwise holding steady.
   Only when it is clearly up does Progress say how long the next rank
   may take, as a range from the slope less and more one standard error,
   in whole weeks, and only when that is a year or less.

   Pure, so scripts/check-stats-additions.mjs tests it in Node. */

import { mainTrack } from "../engine/skill-summary.js";
import { rankOfLevel, nextRank, rankFloorWpm } from "../engine/rank.js";
import { wpmText } from "../util/speed-figure.js";

export const SMOOTH_DAYS = 7;
export const TREND_DAYS = 42;
export const MIN_DAYS = 8;
export const MIN_SPAN = 28;
export const Z90 = 1.645;
export const MAX_WEEKS = 52;
export const SHOWN_DAYS = 120;

const DAY = 86400000;
const dayMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const dayOf = (ms) => new Date(ms).toISOString().slice(0, 10);
const isDay = (d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d);
/* Today as the local calendar has it, as a day key. */
const today = (now) => { const d = new Date(now); return dayOf(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())); };

/* The track the line is of (the one typed most lately, as Level and XP
   shows it) and its readings, oldest first: [{ day, w }]. */
export function measuredReadings(profile, now = Date.now()) {
  const tid = mainTrack(profile, now);
  const days = profile && profile.skill && profile.skill.days && typeof profile.skill.days === "object" ? profile.skill.days : {};
  if (!tid) return { track: null, points: [] };
  const points = Object.keys(days).filter(isDay).sort()
    .map((day) => ({ day, r: days[day] && days[day][tid] }))
    .filter((x) => Array.isArray(x.r) && Number.isFinite(Number(x.r[1])) && Number(x.r[1]) > 0)
    .map((x) => ({ day: x.day, w: Number(x.r[1]) }));
  return { track: tid, points };
}

/* Every day from the first reading (at most SHOWN_DAYS back) to today:
   { key, w (that day's reading, or null), v (the line), lo, hi (the
   band), n (readings averaged) }. */
export function measuredSeries(points, now = Date.now()) {
  const pts = (points || []).filter((p) => isDay(p.day));
  if (!pts.length) return [];
  const end = dayMs(today(now));
  const start = Math.max(dayMs(pts[0].day), end - (SHOWN_DAYS - 1) * DAY);
  const at = new Map(pts.map((p) => [p.day, p.w]));
  const out = [];
  for (let t = start; t <= end; t += DAY) {
    const key = dayOf(t);
    const near = pts.filter((p) => Math.abs(dayMs(p.day) - t) <= SMOOTH_DAYS * DAY).map((p) => p.w);
    const row = { key, w: at.has(key) ? at.get(key) : null, v: null, lo: null, hi: null, n: near.length };
    if (near.length) {
      const m = near.reduce((a, b) => a + b, 0) / near.length;
      row.v = m;
      if (near.length >= 2) {
        const sd = Math.sqrt(near.reduce((a, b) => a + (b - m) * (b - m), 0) / (near.length - 1));
        const se = sd / Math.sqrt(near.length);
        row.lo = m - se;
        row.hi = m + se;
      }
    }
    out.push(row);
  }
  return out;
}

/* The straight line through the last TREND_DAYS of readings:
   { state: "up" | "down" | "steady" | null, slope (wpm a day), se, n,
   weeks }. null state: too few readings to say. */
export function trendOf(points, now = Date.now()) {
  const end = dayMs(today(now));
  const pts = (points || []).filter((p) => isDay(p.day) && dayMs(p.day) > end - TREND_DAYS * DAY && dayMs(p.day) <= end);
  const out = { state: null, slope: null, se: null, n: pts.length, weeks: 0 };
  if (pts.length < MIN_DAYS) return out;
  const xs = pts.map((p) => (dayMs(p.day) - end) / DAY), ys = pts.map((p) => p.w);
  const span = Math.max(...xs) - Math.min(...xs);
  out.weeks = Math.round(span / 7);
  if (span < MIN_SPAN) return out;
  const n = xs.length;
  const mx = xs.reduce((a, b) => a + b, 0) / n, my = ys.reduce((a, b) => a + b, 0) / n;
  let sxx = 0, sxy = 0;
  for (let i = 0; i < n; i++) { sxx += (xs[i] - mx) ** 2; sxy += (xs[i] - mx) * (ys[i] - my); }
  if (!(sxx > 0)) return out;
  const slope = sxy / sxx;
  let ssr = 0;
  for (let i = 0; i < n; i++) ssr += (ys[i] - (my + slope * (xs[i] - mx))) ** 2;
  const se = Math.sqrt(ssr / (n - 2) / sxx);
  out.slope = slope;
  out.se = se;
  out.state = slope - Z90 * se > 0 ? "up" : slope + Z90 * se < 0 ? "down" : "steady";
  return out;
}

/* How long the next rank may take at this pace: { rank, lo, hi } in
   whole weeks, or null (not clearly up, no next rank, already past its
   floor, or more than MAX_WEEKS away). `w` is the measured speed now,
   `level` the level now. */
export function rankProjection(trend, w, level) {
  if (!trend || trend.state !== "up" || !(trend.slope > 0)) return null;
  const next = nextRank(rankOfLevel(level));
  if (!next) return null;
  const gap = rankFloorWpm(next) - Number(w);
  if (!(gap > 0)) return null;
  const fast = trend.slope + trend.se, slow = trend.slope - trend.se;
  if (!(slow > 0)) return null;
  const lo = Math.max(1, Math.round(gap / (fast * 7)));
  const hi = Math.max(lo, Math.round(gap / (slow * 7)));
  if (hi > MAX_WEEKS) return null;
  return { rank: next.name, lo, hi };
}

const weeksText = (p) => (p.lo === p.hi ? `about ${p.lo} ${p.lo === 1 ? "week" : "weeks"}` : `about ${p.lo} to ${p.hi} weeks`);

/* The one sentence under the line, or "" when there is too little to
   say. `rise(wpm)` writes a rise a week in the person's unit. */
export function trendLine(trend, w, level, { rise = (x) => wpmText(x) } = {}) {
  if (!trend || !trend.state) return "";
  const span = `the last ${trend.weeks} weeks`;
  if (trend.state === "up") {
    const p = rankProjection(trend, w, level);
    if (p) return `Rising over ${span}: at this pace, ${weeksText(p)} to ${p.rank}.`;
    return `Rising over ${span}, about ${rise(trend.slope * 7)} a week.`;
  }
  if (trend.state === "down") return `A little slower than ${trend.weeks} weeks ago. Short runs most days, at an easy pace, bring it back.`;
  return `Holding steady over ${span}. A few minutes of Practice weak keys most days is the surest way up.`;
}

/* The words for the rank card's "to go", or "". */
export function rankCardWeeks(trend, w, level) {
  const p = rankProjection(trend, w, level);
  return p ? `, in ${weeksText(p)} at this pace` : "";
}
