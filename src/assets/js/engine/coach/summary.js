/* The Coach's summary (plans/coach.md, sections 4 and 5): one small
   object of numbers and ids, worked out from a profile with the site's
   own functions, and the only thing that may ever be sent to a model.

   gather() reads the profile once and returns every fact the Coach
   uses, in wpm and in full; buildSummary() turns it into the summary,
   in the person's unit, and checkSummary() is the fixed list of what a
   summary may hold.

   Like with like: a figure is worked out inside one layout and one kind
   of input (the kind of the newest run), from runs that count: not
   flagged, not failed, at least 15 seconds or 10 words long
   (engine/run-counts.js). "Now" is the mean of the last 30 such runs
   and "before" the 30 before.

   Never read, here or anywhere in engine/coach: missed or slow words,
   a person's own texts, the ids or titles of books, the profile's name,
   a date. Every string in a summary is one character, two characters
   or an id from a list in this folder.

   Pure: no page, no storage, no clock except `now` as an argument. */

import { counted, localDay, daysBack } from "../../stats/kept-range.js";
import { countsAsRun, fairSpeed } from "../run-counts.js";
import { weakestKeys } from "../weak-keys.js";
import { slowPairs } from "../../stats/slow-pairs.js";
import { keyNumbers } from "../../stats/key-numbers.js";
import { confusionPairs } from "../confusions.js";
import { dayNumber } from "../typed-instead.js";
import { measuredReadings, trendOf } from "../../stats/measured-view.js";
import { reviewDue, courseOrder, stageOf, COURSE_STAGES, stageIds } from "../course.js";
import { runKinds, runQ4, runCosts, KINDS } from "../error-kinds.js";
import { readSplits, fatigueOf } from "../endurance-analysis.js";
import { MODE_NAMES } from "../../stats/mode-names.js";
import { LAYOUT_LIST } from "../layouts.js";
import { keyMaps } from "../keys-by.js";
import { KIND_IDS, AIM_IDS, UNIT_IDS, FINDING_IDS, PRACTICE_IDS, MEASURE_IDS, PER_WPM, AWAY_DAYS, AWAY_RUNS, RETURN_RUNS, LAYOUT_LAST, LAYOUT_SHARE, PHONE_LAST } from "./kinds.js";

const DAY = 86400000;
/* Runs behind "now" and "before". */
export const WINDOW = 30;
/* Runs "before" needs to be said. */
export const PREV_MIN = 10;
/* The speed of each quarter (plans/coach.md, C4): the newest FADE_RUNS
   counted runs that hold it and last FADE_SECONDS or more, endurance runs
   left out (they have their own reading), and as many as FADE_MIN. */
export const FADE_RUNS = 30;
export const FADE_MIN = 8;
export const FADE_SECONDS = 30;
/* Presses a key or pair needs before the Coach names it. */
export const KEY_MIN_PRESSES = 20;
export const PAIR_MIN_TIMED = 8;
export const PAIR_SLOW = 1.25;
/* Hesitation: timed presses a key needs, slow presses it needs, its share
   of presses over half a second against the person's own, and at least. */
export const PAUSE_MIN_TIMED = 30;
export const PAUSE_MIN_SLOW = 5;
export const PAUSE_TIMES = 2;
export const PAUSE_MIN_SHARE = 0.05;
export const TREND_STATES = ["up", "flat", "down"];
export const MODE_IDS = Object.keys(MODE_NAMES);
export const LAYOUT_IDS = LAYOUT_LIST.map((l) => l.id);
export { KIND_IDS, AIM_IDS, UNIT_IDS, FINDING_IDS, KINDS };

const r1 = (x) => Math.round(x * 10) / 10;
const sum = (xs) => xs.reduce((a, b) => a + b, 0);
const mean = (xs) => (xs.length ? sum(xs) / xs.length : null);
const median = (xs) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const at = (s) => Date.parse(s.at);
const finite = (x) => Number.isFinite(Number(x)) && x !== null && x !== "";
const runLayout = (s) => s.layout || "qwerty";
/* A run the Coach counts. */
export const qualifies = (s) => !!s && counted(s) && !s.failed && countsAsRun(s);
const seconds = (s) => (finite(s.ms) && Number(s.ms) > 0 ? Number(s.ms) / 1000 : finite(s.duration) ? Number(s.duration) : 0);

/* Everything the Coach reads from a profile, in wpm. */
export function gather(profile, opts = {}) {
  const p = profile && typeof profile === "object" ? profile : {};
  const now = Number.isFinite(opts.now) ? opts.now : Date.now();
  const layout = opts.layout || (p.settings && p.settings.layout) || "qwerty";
  const unit = UNIT_IDS.includes(opts.unit) ? opts.unit : "wpm";
  const aim = AIM_IDS.includes(opts.aim) ? opts.aim : "auto";

  const all = (Array.isArray(p.sessions) ? p.sessions : []).filter(qualifies).sort((a, b) => at(b) - at(a));
  const onLayout = all.filter((s) => runLayout(s) === layout);
  const newest = onLayout[0] || all[0] || null;
  const touch = !!(newest && newest.tch);
  const scoped = onLayout.filter((s) => !!s.tch === touch);
  const recent = scoped.slice(0, WINDOW);
  const before = scoped.slice(WINDOW, WINDOW * 2);
  const wpmOf = (s) => Number(s.wpm);
  const meanOf = (runs, f) => mean(runs.map(f).filter((x) => Number.isFinite(x)));

  const speed = {
    now: meanOf(recent, wpmOf),
    prev: before.length >= PREV_MIN ? meanOf(before, wpmOf) : null,
    best: (() => { const xs = scoped.filter(fairSpeed).map(wpmOf).filter(Number.isFinite); return xs.length ? Math.max(...xs) : null; })(),
    raw: meanOf(recent, (s) => (finite(s.raw) ? Number(s.raw) : NaN)),
  };
  const acc = {
    now: meanOf(recent, (s) => (finite(s.acc) ? Number(s.acc) : NaN)),
    prev: before.length >= PREV_MIN ? meanOf(before, (s) => (finite(s.acc) ? Number(s.acc) : NaN)) : null,
  };
  const steady = meanOf(recent, (s) => (finite(s.cons) ? Number(s.cons) : NaN));
  const consRuns = recent.filter((s) => finite(s.cons)).length;

  /* Time: runs, days and minutes over the last 7, 14 and 28 days. */
  const t7 = now - 7 * DAY, t28 = now - 28 * DAY;
  const d14 = daysBack(new Date(now), 14), d28 = daysBack(new Date(now), 28);
  const dayCount = (from) => new Set(all.filter((s) => at(s) >= from).map((s) => localDay(new Date(at(s))))).size;
  const mins = (from) => sum(all.filter((s) => at(s) >= from).map((s) => (finite(s.am) ? Number(s.am) : Number(s.ms) || 0))) / 60000;
  const runs = { all: all.length, d7: all.filter((s) => at(s) >= t7).length, d28: all.filter((s) => at(s) >= t28).length };
  const days = { d14: dayCount(d14), d28: dayCount(d28) };
  /* Each of the last 14 days, oldest first: typed or not. */
  const typedOn = new Set(all.map((s) => localDay(new Date(at(s)))));
  const last14 = Array.from({ length: 14 }, (_, i) => { const d = new Date(now); d.setDate(d.getDate() - (13 - i)); return typedOn.has(localDay(d)); });
  const minutes = { d7: mins(t7), d28: mins(t28) };
  const since = all.length ? Math.max(0, Math.floor((now - at(all[0])) / DAY)) : null;
  const firstAge = all.length ? Math.floor((now - at(all[all.length - 1])) / DAY) : 0;
  const touchShare = all.length ? all.slice(0, PHONE_LAST).filter((s) => s.tch).length / Math.min(all.length, PHONE_LAST) : 0;

  const secs = recent.map(seconds).filter((x) => x > 0);
  const length = { median: median(secs), short: secs.length ? secs.filter((x) => x < 30).length / secs.length : null, runs: secs.length };

  /* Kinds of typing, from the newest 100 runs. */
  const byMode = new Map();
  for (const s of scoped.slice(0, 100)) {
    const m = String(s.mode || "");
    if (!MODE_IDS.includes(m)) continue;
    (byMode.get(m) || byMode.set(m, []).get(m)).push(s);
  }
  const modes = [...byMode.entries()].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1)).slice(0, 6)
    .map(([m, rs]) => ({ m, n: rs.length, wpm: meanOf(rs, wpmOf), acc: meanOf(rs, (s) => (finite(s.acc) ? Number(s.acc) : NaN)) }));
  /* The groups the mode gap compares: plain words against real text. */
  const plainRuns = scoped.filter((s) => (s.mode === "time" || s.mode === "words") && !s.extras).slice(0, WINDOW);
  const textRuns = {};
  for (const m of ["quote", "book", "custom"]) textRuns[m] = scoped.filter((s) => s.mode === m).slice(0, WINDOW);

  /* Keys. */
  /* The keys and pairs of the layout and the kind of input the newest run
     was typed on, from that track (engine/keys-by.js, release 510); the
     whole profile's table until the track has enough presses to speak. */
  const maps = keyMaps(p, { layout, touch, script: newest && newest.scr });
  const perKey = maps.perKey;
  let keyN = 0, keyErr = 0;
  for (const e of Object.values(perKey)) { if (e && typeof e === "object") { keyN += Number(e.n) || 0; keyErr += Math.min(Number(e.n) || 0, Number(e.errors) || 0); } }
  const keysAcc = keyN > 0 ? (1 - keyErr / keyN) * 100 : null;
  const keyRows = weakestKeys(perKey, { layout, max: 8 }).filter((r) => r.n >= KEY_MIN_PRESSES);
  const pairs = slowPairs(maps.perBigram);
  const pairRows = pairs.rows.filter((r) => r.timed >= PAIR_MIN_TIMED && r.shrunkMs >= PAIR_SLOW * pairs.usual);
  const mixRows = confusionPairs(p.typedInstead, { layout, last: p.typedInsteadDay, today: dayNumber(now) });
  const detail = keyNumbers(p.perCharDetail, p.perKey);
  let slowAll = 0, timedAll = 0;
  for (const k of Object.values(detail)) { slowAll += k.hist[5]; timedAll += k.hist.reduce((a, b) => a + b, 0); }
  const ownShare = timedAll > 0 ? slowAll / timedAll : 0;
  const pauseRows = [];
  for (const [k, e] of Object.entries(detail)) {
    if (Array.from(k).length !== 1) continue;
    const timed = e.hist.reduce((a, b) => a + b, 0);
    if (timed < PAUSE_MIN_TIMED || e.hist[5] < PAUSE_MIN_SLOW) continue;
    const share = e.hist[5] / timed;
    if (share >= PAUSE_MIN_SHARE && share >= PAUSE_TIMES * ownShare) pauseRows.push({ k, share, slow: e.hist[5], timed, ratio: ownShare > 0 ? share / ownShare : Infinity });
  }
  pauseRows.sort((a, b) => b.share - a.share || (a.k < b.k ? -1 : 1));

  /* Mistakes: kinds, and the second half against the first. */
  const kindRuns = recent.map(runKinds).filter(Boolean);
  const counts = KINDS.map(() => 0);
  const h = [0, 0, 0, 0];
  for (const r of kindRuns) { r.ek.forEach((n, i) => { counts[i] += n; }); r.eh.forEach((n, i) => { h[i] += n; }); }
  const mistakeTotal = sum(counts);
  const shares = {};
  if (mistakeTotal > 0) KINDS.forEach((k, i) => { shares[k] = Math.round((counts[i] / mistakeTotal) * 100); });
  const halves = { k1: h[0], w1: h[1], k2: h[2], w2: h[3], runs: kindRuns.length };
  const late = h[0] > 0 && h[2] > 0 && h[1] > 0 ? h[3] / h[2] / (h[1] / h[0]) : null;

  /* What the fixed mistakes cost (polish S2): the time spent noticing and
     the time spent fixing, in all, and the speed lost a run on average,
     over the newest runs that kept them. */
  const costed = recent.map(runCosts).filter(Boolean);
  const noticing = { runs: costed.length, notice: sum(costed.map((c) => c[0])), fix: sum(costed.map((c) => c[1])), cost: costed.length ? mean(costed.map((c) => c[2])) : null };

  /* The speed of the first and last quarter of a run, over the newest
     runs that know it. */
  const quartered = scoped.filter((s) => !Array.isArray(s.sp) && seconds(s) >= FADE_SECONDS && runQ4(s)).slice(0, FADE_RUNS);
  const fade = { runs: quartered.length, first: null, last: null, pct: null, quarters: [] };
  if (quartered.length) {
    fade.first = mean(quartered.map((s) => s.q4[0]));
    fade.last = mean(quartered.map((s) => s.q4[3]));
    fade.quarters = [0, 1, 2, 3].map((i) => mean(quartered.map((s) => s.q4[i])));
    fade.pct = fade.first > 0 ? ((fade.first - fade.last) / fade.first) * 100 : null;
  }

  /* The trend, from the measured readings Stats draws. */
  const points = measuredReadings(p, now).points;
  const trendRaw = trendOf(points, now);
  const trend = trendRaw.state ? { state: trendRaw.state === "steady" ? "flat" : trendRaw.state, weeks: trendRaw.weeks, slopeWeek: trendRaw.slope * 7 } : null;
  /* The readings the trend was measured on, oldest first, for its drawing. */
  const trendLine = trend ? points.filter((x) => Date.parse(`${x.day}T00:00:00Z`) > now - (trend.weeks * 7 + 1) * DAY).map((x) => x.w).filter(Number.isFinite) : [];
  const runsInWeeks = (weeks) => scoped.filter((s) => at(s) >= now - weeks * 7 * DAY).length;

  /* Endurance runs: the fall across a long run. */
  const endurance = [];
  for (const s of scoped) {
    if (!Array.isArray(s.sp) || s.sp.length < 4) continue;
    const { splits, spm } = readSplits(s);
    const f = fatigueOf(splits, Number(s.ms) || 0);
    if (f) {
      /* The mean of each quarter; the first and the last are fatigueOf's. */
      const q = Math.floor(splits.length / 4), part = (from, to) => mean(splits.slice(from, to).map((x) => x.wpm));
      endurance.push({ f, minutes: splits.length * spm, quarters: [f.first, part(q, 2 * q), part(2 * q, splits.length - q), f.last] });
    }
    if (endurance.length >= 3) break;
  }
  let long = { minutes: null, fade: null };
  const enduro = { runs: endurance.length, minutes: null, first: null, last: null, pct: null, quarters: [] };
  if (endurance.length) {
    enduro.quarters = [0, 1, 2, 3].map((i) => mean(endurance.map((e) => e.quarters[i])));
    enduro.minutes = Math.round(mean(endurance.map((e) => e.minutes)));
    enduro.first = mean(endurance.map((e) => e.f.first));
    enduro.last = mean(endurance.map((e) => e.f.last));
    enduro.pct = enduro.first > 0 ? Math.round(((enduro.first - enduro.last) / enduro.first) * 100) : null;
    long = { minutes: enduro.minutes, fade: enduro.pct };
  }

  /* The course. */
  const order = courseOrder(COURSE_STAGES.flatMap(stageIds));
  const place = new Map(order.map((id, i) => [id, i]));
  const bests = p.lessonBests && typeof p.lessonBests === "object" ? p.lessonBests : {};
  const passedIds = Object.keys(bests).filter((id) => bests[id] && /^\d+$/.test(id) && place.has(Number(id))).map(Number);
  const furthest = passedIds.length ? Math.max(...passedIds.map((id) => place.get(id))) : -1;
  const nextId = furthest + 1 < order.length ? order[furthest + 1] : null;
  const dueIds = reviewDue(p.lessonResults, p.lessonBests, now).filter((id) => place.has(id)).sort((a, b) => place.get(a) - place.get(b));
  const lessons = {
    passed: passedIds.length,
    stage: furthest >= 0 ? (stageOf(order[furthest]) || { num: 0 }).num : 0,
    reviewDue: dueIds.length,
    order, place, nextId, dueIds,
    furthest: furthest >= 0 ? order[furthest] : null,
    done: passedIds.length > 0 && furthest === order.length - 1,
  };
  const lettersFor = (id) => {
    const all = p.letters && typeof p.letters === "object" ? p.letters : {};
    let n = 0;
    for (const [key, rec] of Object.entries(all)) if (key.endsWith(`:${id}`) && rec && typeof rec.open === "string") n = Math.max(n, Array.from(rec.open).length);
    return n;
  };
  const lettersOpen = lettersFor(layout);

  /* Another layout. */
  const byLayout = new Map();
  for (const s of all) (byLayout.get(runLayout(s)) || byLayout.set(runLayout(s), []).get(runLayout(s))).push(s);
  let otherLayout = null;
  for (const [id, rs] of [...byLayout.entries()].sort((a, b) => b[1].length - a[1].length || (a[0] < b[0] ? -1 : 1))) {
    if (id === layout || rs.length < AWAY_RUNS) continue;
    const same = rs.filter((s) => !!s.tch === touch).slice(0, WINDOW);
    if (same.length >= AWAY_RUNS) { otherLayout = { layout: id, wpm: meanOf(same, wpmOf), runs: rs.length }; break; }
  }
  const lastN = all.slice(0, LAYOUT_LAST);
  const holdShare = all.length ? onLayout.length / all.length : 0;
  const lastOn = lastN.length >= LAYOUT_LAST && lastN.every((s) => runLayout(s) === layout);
  const layoutInfo = {
    share: holdShare,
    holds: !!otherLayout && ((lastOn && holdShare < LAYOUT_SHARE) || (lettersOpen > 0 && holdShare < 0.5)),
  };

  /* A person who has been away. */
  let away = null;
  const beforeSpeed = (olderRuns) => {
    const same = olderRuns.filter((s) => runLayout(s) === layout && !!s.tch === touch);
    return meanOf((same.length ? same : olderRuns).slice(0, WINDOW), wpmOf);
  };
  if (all.length >= AWAY_RUNS) {
    const gapNow = Math.floor((now - at(all[0])) / DAY);
    if (gapNow >= AWAY_DAYS) away = { days: gapNow, ongoing: true, runsSince: 0, before: beforeSpeed(all) };
    else {
      for (let i = 0; i + 1 < Math.min(RETURN_RUNS, all.length); i++) {
        const gap = at(all[i]) - at(all[i + 1]);
        if (gap >= AWAY_DAYS * DAY && all.length - (i + 1) >= AWAY_RUNS) { away = { days: Math.floor(gap / DAY), ongoing: false, runsSince: i + 1, before: beforeSpeed(all.slice(i + 1)) }; break; }
      }
    }
  }

  return {
    p, now, layout, unit, aim, all, scoped, recent, touch,
    speed, acc, steady, consRuns, speedNow: speed.now, speedRaw: speed.raw,
    runs, days, last14, minutes, since, last: all[0] || null, firstAge, touchShare, length, modes, plainRuns, textRuns,
    keyRows, keysAcc, keysScoped: maps.scoped, pairRows, pairsUsual: pairs.usual, mixRows, pauseRows, ownShare,
    counts, mistakeTotal, shares, halves, late, kindRuns: kindRuns.length, noticing, fade,
    trend, trendLine, runsInWeeks, enduro, long, lessons, lettersOpen,
    otherLayout, layoutInfo, away, order,
  };
}

/* The newest counted run, in the person's unit: its speed, its accuracy, its
   length in seconds, its kind as an id from MODE_NAMES, and the whole days
   since it. Numbers and one id, never a date or a time of day. A field the
   run does not hold is left out. */
function lastRun(s, per, days) {
  const out = {};
  if (finite(s.wpm)) out.wpm = r1(Number(s.wpm) * per);
  if (finite(s.acc)) out.acc = r1(Number(s.acc));
  const secs = seconds(s);
  if (secs > 0) out.secs = Math.round(secs);
  if (MODE_IDS.includes(String(s.mode || ""))) out.mode = String(s.mode);
  out.days = days == null ? 0 : days;
  return out;
}

/* The summary, in the person's unit. `kind` and `findings` are filled by
   index.js. */
export function buildSummary(g) {
  const per = PER_WPM[g.unit] || 1;
  const u = (x) => (x == null ? null : r1(x * per));
  const t = g.trend;
  return {
    kind: [],
    aim: g.aim,
    unit: g.unit,
    layout: g.layout,
    touch: r1(g.touchShare * 100) / 100,
    runs: { ...g.runs },
    days: { ...g.days },
    minutes: { d7: r1(g.minutes.d7), d28: r1(g.minutes.d28) },
    since: g.since,
    last: g.last ? lastRun(g.last, per, g.since) : null,
    speed: { now: u(g.speed.now), prev: u(g.speed.prev), best: u(g.speed.best), raw: u(g.speed.raw) },
    acc: { now: g.acc.now == null ? null : r1(g.acc.now), prev: g.acc.prev == null ? null : r1(g.acc.prev) },
    steady: { now: g.steady == null ? null : r1(g.steady) },
    trend: t ? { state: t.state, weeks: t.weeks, perWeek: u(t.slopeWeek) } : null,
    length: { median: g.length.median == null ? null : r1(g.length.median), short: g.length.short == null ? null : Math.round(g.length.short * 100) / 100 },
    modes: g.modes.map((m) => ({ m: m.m, n: m.n, wpm: u(m.wpm), acc: m.acc == null ? null : r1(m.acc) })),
    keys: g.keyRows.slice(0, 5).map((r) => ({ k: r.ch, acc: Math.round((1 - r.raw) * 100), ms: r.ms == null ? 0 : Math.round(r.ms) })),
    pairs: g.pairRows.slice(0, 5).map((r) => ({ p: r.ab, ms: r.ms })),
    mixups: g.mixRows.slice(0, 3).map((r) => r.id),
    mistakes: { shares: { ...g.shares }, late: g.late == null ? null : r1(g.late) },
    fade: g.fade.runs >= FADE_MIN && g.fade.first != null ? { first: u(g.fade.first), last: u(g.fade.last) } : null,
    pauses: g.pauseRows.slice(0, 3).map((r) => r.k),
    lessons: { passed: g.lessons.passed, stage: g.lessons.stage, reviewDue: g.lessons.reviewDue },
    letters: { open: g.lettersOpen },
    long: { ...g.long },
    other: g.otherLayout ? { layout: g.otherLayout.layout, wpm: u(g.otherLayout.wpm) } : null,
    findings: [],
  };
}

export function summarize(profile, { now = Date.now(), layout, unit = "wpm", aim = "auto" } = {}) {
  return buildSummary(gather(profile, { now, layout, unit, aim }));
}

/* ── What a summary may hold ───────────────────────────────────────── */

const NUM = "num";
const one = { chars: 2 };
const nums = (...ks) => ({ obj: Object.fromEntries(ks.map((k) => [k, NUM])) });
const SCHEMA = {
  kind: { arr: { id: KIND_IDS }, max: 8 },
  aim: { id: AIM_IDS },
  unit: { id: UNIT_IDS },
  layout: { id: LAYOUT_IDS },
  touch: NUM,
  runs: nums("all", "d7", "d28"),
  days: nums("d14", "d28"),
  minutes: nums("d7", "d28"),
  since: NUM,
  /* The newest counted run: speed, accuracy, seconds, kind and whole days
     since it (release 469). */
  last: { obj: { wpm: NUM, acc: NUM, secs: NUM, mode: { id: MODE_IDS }, days: NUM }, nullable: true },
  speed: nums("now", "prev", "best", "raw"),
  acc: nums("now", "prev"),
  steady: nums("now"),
  trend: { obj: { state: { id: TREND_STATES }, weeks: NUM, perWeek: NUM }, nullable: true },
  length: nums("median", "short"),
  modes: { arr: { obj: { m: { id: MODE_IDS }, n: NUM, wpm: NUM, acc: NUM } }, max: 6 },
  keys: { arr: { obj: { k: one, acc: NUM, ms: NUM } }, max: 5 },
  pairs: { arr: { obj: { p: one, ms: NUM } }, max: 5 },
  mixups: { arr: one, max: 3 },
  mistakes: { obj: { shares: { map: KINDS }, late: NUM } },
  fade: { obj: { first: NUM, last: NUM }, nullable: true },
  pauses: { arr: one, max: 3 },
  lessons: nums("passed", "stage", "reviewDue"),
  letters: nums("open"),
  long: nums("minutes", "fade"),
  other: { obj: { layout: { id: LAYOUT_IDS }, wpm: NUM }, nullable: true },
  findings: { arr: { id: FINDING_IDS }, max: FINDING_IDS.length },
  /* The week's plan (release 433): the ids of its steps with the runs done
     today and the runs each asks for, the sittings, and last week's result
     as one measure before and after. Added by engine/coach/ask.js. */
  plan: {
    obj: {
      steps: { arr: { obj: { id: { id: PRACTICE_IDS }, done: NUM, of: NUM } }, max: 3 },
      sittings: nums("done", "of"),
      last: { obj: { followed: NUM, better: NUM, measure: { id: MEASURE_IDS }, before: NUM, after: NUM, done: NUM, of: NUM }, nullable: true },
    },
  },
};
/* The top-level fields a summary may hold. */
export const SUMMARY_FIELDS = Object.keys(SCHEMA);
export const SUMMARY_BYTES = 2048;

const MISSING = Symbol("missing");
/* A value cleaned by its spec, or MISSING. An object with a field that is
   present and wrong is dropped whole; one inside a list needs every field. */
function clean(spec, v, whole = false) {
  if (spec === NUM) return v === null ? null : typeof v === "number" && Number.isFinite(v) ? r1(v) : MISSING;
  if (spec.id) return typeof v === "string" && spec.id.includes(v) ? v : MISSING;
  if (spec.chars) {
    if (typeof v !== "string") return MISSING;
    const n = Array.from(v).length;
    return n >= 1 && n <= spec.chars ? v : MISSING;
  }
  if (spec.arr) {
    if (!Array.isArray(v)) return MISSING;
    const out = [];
    for (const x of v) { const c = clean(spec.arr, x, true); if (c !== MISSING && c !== null) out.push(c); if (out.length >= spec.max) break; }
    return out;
  }
  if (spec.map) {
    if (!v || typeof v !== "object" || Array.isArray(v)) return MISSING;
    const out = {};
    for (const k of spec.map) if (k in v) { const c = clean(NUM, v[k]); if (c === MISSING) return MISSING; if (c !== null) out[k] = c; }
    return out;
  }
  if (spec.obj) {
    if (v === null && spec.nullable) return null;
    if (!v || typeof v !== "object" || Array.isArray(v)) return MISSING;
    const out = {};
    for (const [k, s] of Object.entries(spec.obj)) {
      if (!(k in v)) { if (whole) return MISSING; continue; }
      const c = clean(s, v[k]);
      if (c === MISSING) return MISSING;
      out[k] = c;
    }
    return out;
  }
  return MISSING;
}

/* A cleaned copy of a summary: only the fields above, only values of the
   shapes above (numbers finite and to one decimal; strings one or two
   characters, or an id on a list). Throws when the JSON is over `limit`
   bytes (SUMMARY_BYTES, 2 KB). */
export function checkSummary(obj, limit = SUMMARY_BYTES) {
  const out = {};
  const src = obj && typeof obj === "object" ? obj : {};
  for (const [k, spec] of Object.entries(SCHEMA)) {
    if (!(k in src)) continue;
    const c = clean(spec, src[k]);
    if (c !== MISSING) out[k] = c;
  }
  const bytes = new TextEncoder().encode(JSON.stringify(out)).length;
  if (bytes > limit) throw new Error(`The coach summary is ${bytes} bytes; the limit is ${limit}.`);
  return out;
}
