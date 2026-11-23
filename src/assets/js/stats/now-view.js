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

import { totalsFor, monthKey } from "../engine/periodic.js";
import { testKey, setupOfRun, TEST_MODES } from "../engine/test-rules.js";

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
   { key, label, runs, wpm, acc, best }. At most `max` of the latest. */
function periodKey(d, unit) {
  if (unit === "month") return monthKey(d);
  if (unit === "week") {
    const x = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    x.setDate(x.getDate() - ((x.getDay() + 6) % 7));
    return localDay(x);
  }
  return localDay(d);
}
export function progressSeries(profile, unit = "week", max = 26) {
  const runs = ((profile && profile.sessions) || []).filter(counted).slice().sort((a, b) => (a.at < b.at ? -1 : 1));
  const bests = new Set(recordBests(profile).map((b) => b.id));
  const map = new Map();
  for (const s of runs) {
    const k = periodKey(new Date(s.at), unit);
    const p = map.get(k) || { key: k, w: [], a: [], best: false };
    p.w.push(Number(s.wpm)); p.a.push(Number(s.acc));
    if (bests.has(s.id)) p.best = true;
    map.set(k, p);
  }
  return [...map.values()].sort((a, b) => (a.key < b.key ? -1 : 1)).slice(-max).map((p) => ({
    key: p.key, runs: p.w.length, wpm: mean(p.w), acc: mean(p.a), best: p.best,
  }));
}
export function periodLabel(key, unit) {
  const [y, m, d] = key.split("-").map(Number);
  if (unit === "month") return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
  const day = new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
  return unit === "week" ? `Week of ${day}` : day;
}

/* Each run that set a new personal best, oldest first: a counted test,
   faster than every earlier counted test of its setup in the runs kept. */
export function recordBests(profile) {
  const runs = ((profile && profile.sessions) || []).filter((s) => counted(s) && TEST_MODES.has(s.mode) && !s.noBest).slice().sort((a, b) => (a.at < b.at ? -1 : 1));
  const top = new Map();
  const out = [];
  for (const s of runs) {
    let key = null;
    try { key = testKey(setupOfRun(s)); } catch { key = null; }
    if (!key) continue;
    const prev = top.get(key);
    if (prev == null || Number(s.wpm) > prev) {
      top.set(key, Number(s.wpm));
      out.push({ id: s.id, at: s.at, key, wpm: Number(s.wpm), acc: Number(s.acc), first: prev == null, setup: setupOfRun(s) });
    }
  }
  return out;
}

/* The timeline: bests and achievements, newest first. `nameOf(id)` names
   an achievement (null drops it). */
export function recordsTimeline(profile, nameOf) {
  const items = recordBests(profile).map((b) => ({ at: b.at, kind: "best", best: b }));
  const dates = (profile && profile.achievementDates) || {};
  for (const [id, at] of Object.entries(dates)) {
    const name = nameOf ? nameOf(id) : id;
    if (name && typeof at === "string") items.push({ at, kind: "achievement", id, name });
  }
  return items.sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
}
