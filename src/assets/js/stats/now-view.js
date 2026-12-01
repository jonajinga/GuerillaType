/* The top of the Stats page, progress over time, and the timeline of
   records (plans/stats-and-profiles.md, section 2; release 20, 13
   November 2026). Pure functions of the profile, so
   scripts/check-stats-now.mjs can test them in node; stats-boot.js
   paints what they return.

   NOW. This month against last month, by the visitor's own calendar:
   the average speed and accuracy of the runs typed in each (a run
   flagged as faster than a person types is left out, as everywhere),
   and the time typed, words typed and days practiced, from the day
   buckets (engine/periodic.js).

   SUMMARY. Up to three sentences in plain words from the same numbers
   and the key missed most often. On unless the person turns it off
   (Settings, After a run, Summary in words; the owner's decision of 23
   November 2026, after decision 4 of 12 November 2026 had it off).

   PROGRESS. The average speed and accuracy of the runs of each day,
   week (from Monday) or month, oldest first, from the runs the profile
   keeps; a period in which a test set a new personal best is marked.

   RECORDS. Each new personal best, in the order it was set, from the
   runs the profile keeps, and each achievement on the date it was
   earned. Newest first. */

import { runWpm } from "../util/speed-unit.js";
import { totalsFor, monthKey } from "../engine/periodic.js";
import { testKey, setupOfRun, TEST_MODES } from "../engine/test-rules.js";
import { keptCover, rangeCut, rangeEnd, speedDays, periodSeries, periodKey } from "./kept-range.js";

const pad = (n) => String(n).padStart(2, "0");
const localDay = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const counted = (s) => s && !s.suspect && Number.isFinite(Number(s.wpm)) && Number(s.chars) > 0 && s.at;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

export function lastMonthKey(now = new Date()) {
  return monthKey(new Date(now.getFullYear(), now.getMonth() - 1, 15));
}

/* { month, last } each { runs, wpm, acc, words, hours, days }. */
export function nowSummary(profile, now = new Date()) {
  const runs = ((profile && profile.sessions) || []).filter(counted);
  const of = (key) => {
    const rs = runs.filter((s) => localDay(new Date(s.at)).startsWith(key));
    const t = totalsFor(profile, key);
    return { runs: rs.length, wpm: mean(rs.map((s) => Number(s.wpm))), acc: mean(rs.map((s) => Number(s.acc))), words: t.words, hours: t.hours, days: t.days };
  };
  return { month: of(monthKey(now)), last: of(lastMonthKey(now)) };
}

/* The key missed most often, from the adaptive model's counts: one typed
   50 times or more, with its share of misses. */
export function mostMissedKey(profile) {
  const per = (profile && profile.perKey) || {};
  let best = null;
  for (const [k, v] of Object.entries(per)) {
    const n = Number(v && v.n) || 0, e = Number(v && v.errors) || 0;
    if (n < 50 || !/^\S$/.test(k) || k === " ") continue;
    const rate = e / n;
    if (!best || rate > best.rate) best = { key: k, rate };
  }
  return best && best.rate >= 0.02 ? best : null;
}

/* Up to three short sentences, or [] when there is too little to say.
   `sp(wpm)` writes a speed in the person's unit. */
export function plainWords(profile, sum, sp) {
  const out = [];
  const m = sum.month, l = sum.last;
  if (m.runs >= 5 && l.runs >= 5) {
    const d = m.wpm - l.wpm;
    if (Math.abs(d) < 1) out.push(`Your average speed this month is about the same as last month's, ${sp(m.wpm)}.`);
    else out.push(`Your average speed this month is ${sp(Math.abs(d))} ${d > 0 ? "higher" : "lower"} than last month's, at ${sp(m.wpm)}.`);
    const a = m.acc - l.acc;
    if (Math.abs(a) >= 0.5) out.push(`Your accuracy is ${Math.abs(a).toFixed(1)} points ${a > 0 ? "higher" : "lower"}, at ${m.acc.toFixed(1)}%.`);
  } else if (m.runs >= 5) {
    out.push(`This month your runs average ${sp(m.wpm)} at ${m.acc.toFixed(1)}% accuracy.`);
  }
  const k = mostMissedKey(profile);
  if (k && out.length) out.push(`You miss the ${k.key} key most often, about ${Math.round(k.rate * 100)} times in 100.`);
  return out;
}

/* The periods of `unit` ("day", "week" or "month"), oldest first, each
   { key, label, runs, wpm, acc, best }: every period of the last `max`,
   in order and empty ones too (wpm null, runs 0), so a chart keeps time
   (release 242). The window starts at the first period with a run when
   that is later, so a new profile's chart is not mostly gaps. Speed and
   accuracy come from the runs kept and, past them, each day's sums
   (stats/kept-range.js). */
/* The first moment of the earliest of the last `max` periods. */
export function windowStart(unit, max, now = new Date()) {
  const y = now.getFullYear(), m = now.getMonth(), d = now.getDate();
  if (unit === "month") return new Date(y, m - (max - 1), 1).getTime();
  if (unit === "week") return new Date(y, m, d - ((now.getDay() + 6) % 7) - 7 * (max - 1)).getTime();
  return new Date(y, m, d - (max - 1)).getTime();
}
export function progressSeries(profile, unit = "week", max = 26, now = new Date()) {
  const from = windowStart(unit, max, now);
  const cover = keptCover(profile);
  const days = speedDays(profile, from, rangeEnd(now), cover);
  if (!days.size) return [];
  const bestRuns = new Set(recordBests(profile).map((b) => b.id));
  const bestKeys = new Set(((profile && profile.sessions) || []).filter((s) => s && s.id && bestRuns.has(s.id) && s.at).map((s) => periodKey(new Date(s.at), unit)));
  /* The profile's first day with a run, kept or counted by day. */
  const daily = (profile && profile.daily) || {};
  const first = [cover.oldest, ...Object.keys(daily).filter((k) => daily[k] && Number(daily[k].sessions) > 0)].filter(Boolean).sort()[0] || [...days.keys()].sort()[0];
  const [fy, fm, fd] = first.split("-").map(Number);
  const start = new Date(Math.max(from, new Date(fy, fm - 1, fd).getTime()));
  return periodSeries(days, start, new Date(now.getFullYear(), now.getMonth(), now.getDate()), unit)
    .map((p) => ({ key: p.key, runs: p.runs, wpm: p.wpm, acc: p.acc, best: bestKeys.has(p.key) }));
}
/* Whether a Progress window reaches past the runs kept and their sums. */
export function progressCut(profile, unit = "week", max = 26, now = new Date()) {
  return rangeCut(profile, windowStart(unit, max, now), rangeEnd(now), { sums: true });
}
export function periodLabel(key, unit) {
  const [y, m, d] = key.split("-").map(Number);
  if (unit === "month") return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const day = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return unit === "week" ? `Week of ${day}` : day;
}

/* Each run that set a new personal best, oldest first: a counted test,
   faster than every earlier counted test of its setup.

   The runs kept may not reach back to the start (the cap,
   engine/limits.js), so the comparison starts from the bests the
   profile holds (profile.testBests, what the results card and Personal
   bests read): a best whose run is no longer kept stands before every
   run kept, and a slower run after it is no best (release 242). A run
   recorded from release 242 on carries `pb` itself (0 for none, 1, or 2
   for the first best of its setup; engine/session-recorder.js): a 0 is
   never a best, though the runs before it are gone. A first best is
   called so only when the runs kept are every run, or the run says so. */
export function recordBests(profile) {
  const p = profile || {};
  const runs = (p.sessions || []).filter((s) => counted(s) && TEST_MODES.has(s.mode) && !s.noBest).slice().sort((a, b) => (a.at < b.at ? -1 : 1));
  const cover = keptCover(p);
  const keptIds = new Set((p.sessions || []).map((s) => s && s.id).filter(Boolean));
  const oldest = runs.length ? runs[0].at : null;
  const top = new Map();
  for (const [key, b] of Object.entries(p.testBests || {})) {
    if (!b || !Number.isFinite(Number(b.wpm))) continue;
    if (b.id && keptIds.has(b.id)) continue;
    if (b.at && oldest && b.at >= oldest) continue;
    top.set(key, Number(b.wpm));
  }
  const out = [];
  for (const s of runs) {
    let key = null;
    try { key = testKey(setupOfRun(s)); } catch { key = null; }
    if (!key) continue;
    const prev = top.has(key) ? top.get(key) : null;
    const faster = prev == null || Number(s.wpm) > prev;
    if (faster) top.set(key, Number(s.wpm));
    /* A run that says it set no best set none; one that says it did is
       still checked against the bests before it, since another device's
       faster run may have come first. */
    const told = s.pb === 0 || s.pb === 1 || s.pb === 2;
    if (faster && (!told || s.pb > 0)) {
      const first = s.pb === 2 || (!told && prev == null && !cover.trimmed);
      /* Shown at the run's exact speed (release 257), as the card showed it. */
      out.push({ id: s.id, at: s.at, key, wpm: runWpm(s), acc: Number(s.acc), first, setup: setupOfRun(s) });
    }
  }
  return out;
}

/* Each personal best's own history (release 255, C3): the runs that
   set a new best of its setup, newest first, under the setup's key, as
   Personal bests names it (profile.testBests). The Records timeline
   listed the same runs, all setups in one line with the achievements
   between them; the achievements are under Achievements, each with its
   day. */
export function bestHistories(profile) {
  const out = new Map();
  for (const b of recordBests(profile)) {
    if (!out.has(b.key)) out.set(b.key, []);
    out.get(b.key).push(b);
  }
  for (const list of out.values()) list.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  return out;
}
