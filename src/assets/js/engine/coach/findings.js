/* The Coach's findings (plans/coach.md, section 4): one rule for each,
   each taking (summary, profile, ctx) and returning null or a Finding:

     { id, strength (0 to 1), title, sub, facts: [[label, value]],
       go: { label, href } | null, stats: { label, href } | null,
       measure: { id, value } | null,
       view: what the Coach page draws (words.js, "The drawings") }

   `ctx` is what gather() (summary.js) read from the profile, with the
   kinds (ctx.kinds) and the layout names. A rule that fails its floor
   returns null: a finding is never shown in a weaker form. Every figure
   comes from the site's own functions through gather(); every sentence
   from words.js; the kinds (kinds.js) say which findings may show.

   Pure: no page, no storage. */

import { fold, drillHref } from "../confusions.js";
import { stageOf, passRule } from "../course.js";
import { layoutTitle } from "../layouts.js";
import { KINDS } from "../error-kinds.js";
import { FINDING_IDS } from "./kinds.js";
import { FADE_MIN } from "./summary.js";
import * as W from "./words.js";

/* Counted runs a finding about runs needs. */
export const MIN_RUNS = 10;
/* mistakes-cost: raw less speed, in wpm as a person reads it, or accuracy
   under MISTAKE_ACC; and the accuracy a test aims at. */
export const MISTAKE_GAP = 5;
export const MISTAKE_ACC = 95;
export const TARGET_ACC = 96;
/* weak-keys: a key's accuracy (pulled toward the person's own, as
   engine/weak-keys.js does) this many points under all keys, and as few
   as 5 for a fast typist; at most KEYS_SHOWN keys. */
export const KEY_GAP = 3;
export const FAST_KEY_GAP = 5;
export const KEYS_SHOWN = 3;
export const PAIRS_SHOWN = 3;
/* kind-of-mistake: one kind's share of the mistakes, and the mistakes
   (over KIND_RUNS runs) behind it. */
export const KIND_SHARE = 0.4;
export const KIND_MIN = 30;
/* late-mistakes: the second half's rate against the first, over this
   many runs, with this many keys in each half. */
export const LATE_RATIO = 1.5;
export const LATE_RUNS = 20;
export const LATE_KEYS = 200;
/* notice-late: runs that kept what their mistakes cost, the least needed,
   and the least the cost a run may be (wpm, to one decimal). */
export const NOTICE_RUNS = 20;
export const NOTICE_COST = 0.1;
/* fades: the last quarter's mean this much (percent) under the first's,
   over at least FADE_MIN runs (summary.js) that hold the speed of each
   quarter. */
export const FADES_PCT = 6;
/* unsteady: mean steadiness under this. */
export const UNSTEADY_CONS = 60;
/* plateau: weeks flat, runs in them, and the most a week the line may
   move (wpm). rising and slipping: the least. */
export const PLATEAU_WEEKS = 4;
export const PLATEAU_RUNS = 20;
export const PLATEAU_MOVE = 1;
export const TREND_MOVE = 0.5;
/* short-runs: the share of runs under 30 seconds. */
export const SHORT_SHARE = 0.8;
/* few-days: days with typing in the last 14, and how old the first run
   must be before the days mean anything. */
export const FEW_DAYS = 4;
export const FEW_DAYS_AGE = 14;
/* mode-gap: real text this far under plain words, with this many runs. */
export const MODE_GAP = 0.15;
export const MODE_RUNS = 10;
/* fatigue: the last quarter this much slower, over this many long runs. */
export const FATIGUE_PCT = 8;
export const FATIGUE_RUNS = 2;

/* How much each finding weighs, strongest first: a learner's next steps,
   a returning person's welcome, then the order of plans/coach.md. Each
   weight is at most a tenth under the one before it, so how far past its
   floor a finding is (up to a tenth of its weight, see strengthOf) moves
   it only against its neighbors' own spread, never past the one above. */
export const WEIGHTS = {
  "review-due": 1, "welcome-back": 1, "new-layout": 0.97, "next-lesson": 0.95,
  "mistakes-cost": 0.9, "weak-keys": 0.8, "late-mistakes": 0.7, fades: 0.66, "mix-ups": 0.62, "kind-of-mistake": 0.55, "notice-late": 0.5,
  plateau: 0.49, "mode-gap": 0.44, unsteady: 0.39, "short-runs": 0.35, "few-days": 0.31, hesitation: 0.27,
  "weak-pairs": 0.24, fatigue: 0.21, rising: 0.18, slipping: 0.18,
};
/* The aim a person chose lifts the findings that belong to it. */
const AIM_LIFT = {
  keys: ["weak-keys", "weak-pairs", "mix-ups", "hesitation", "next-lesson", "review-due"],
  speed: ["plateau", "rising", "slipping", "short-runs", "mode-gap", "fatigue", "fades"],
  accuracy: ["mistakes-cost", "kind-of-mistake", "late-mistakes", "notice-late", "mix-ups"],
  steadiness: ["unsteady", "hesitation", "late-mistakes"],
};

const clamp01 = (x) => Math.max(0, Math.min(1, x));
const has = (ctx, k) => ctx.kinds.includes(k);
const at = (x) => `/practice/?${x}`;
const test = (seconds, id) => at(`mode=time&duration=${seconds}&coach=${id}`);
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

function strengthOf(id, over, ctx) {
  const fixed = id === "review-due" || id === "welcome-back" || id === "new-layout" || id === "next-lesson";
  let s = WEIGHTS[id] * (fixed ? 1 : 0.9 + 0.1 * clamp01(over));
  if (ctx.aim && AIM_LIFT[ctx.aim] && AIM_LIFT[ctx.aim].includes(id)) s *= 1.1;
  return Math.round(Math.min(1, s) * 1000) / 1000;
}
function make(id, over, ctx, w, href, statsHref, measure) {
  return {
    id,
    strength: strengthOf(id, over, ctx),
    title: w.title,
    sub: w.sub,
    facts: w.facts,
    go: w.go && href ? { label: w.go, href } : null,
    stats: { label: w.stats, href: `/stats/#${statsHref}` },
    measure: measure || null,
    view: w.view || null,
  };
}
const r1 = (x) => Math.round(x * 10) / 10;
const layoutName = (id) => { return layoutTitle(id).replace(/\s*\(.*\)\s*$/, ""); };

/* The accuracy a test aims at. */
export const targetFor = (acc) => (acc < TARGET_ACC ? TARGET_ACC : Math.min(99, Math.floor(acc) + 2));

/* Whether mistakes cost this person (the rule of mistakes-cost), apart
   from the kinds that may not hear it. */
function costOf(ctx) {
  if (ctx.recent.length < MIN_RUNS) return null;
  const raw = ctx.speedRaw, wpm = ctx.speedNow, acc = ctx.acc.now;
  if (raw == null || wpm == null || acc == null) return null;
  const gap = Number(W.gapFig(raw, wpm, "wpm"));
  if (!(gap >= 1) || !(gap >= MISTAKE_GAP || acc < MISTAKE_ACC)) return null;
  return { raw, wpm, acc, gap };
}

export function mistakesCost(summary, profile, ctx) {
  if (has(ctx, "learner")) return null;
  const c = costOf(ctx);
  if (!c) return null;
  const over = Math.max((c.gap - MISTAKE_GAP) / 10, (MISTAKE_ACC - c.acc) / 10);
  const w = W.mistakesCost({ ...c, runs: ctx.recent.length, target: targetFor(c.acc), unit: ctx.unit });
  return make("mistakes-cost", over, ctx, w, test(60, "mistakes-cost"), "accuracy", { id: "accuracy", value: r1(c.acc) });
}

/* The skill track's counts fade with time (engine/skill.js), so a key's
   presses come out as 102.2. They are ranked as they are and said whole. */
export function weakKeys(summary, profile, ctx) {
  if (has(ctx, "phone") || ctx.keysAcc == null) return null;
  const gap = has(ctx, "fast") ? FAST_KEY_GAP : KEY_GAP;
  const rows = ctx.keyRows.filter((r) => (1 - r.rate) * 100 <= ctx.keysAcc - gap);
  if (!rows.length) return null;
  const keys = rows.slice(0, KEYS_SHOWN).map((r) => ({ k: r.ch, acc: Math.round((1 - r.raw) * 100), n: Math.round(r.n) }));
  const w = W.weakKeys({ keys, overall: ctx.keysAcc });
  const over = (ctx.keysAcc - (1 - rows[0].rate) * 100 - gap) / 10;
  const one = keys.map((x) => x.k).filter((k) => Array.from(k).length === 1).join("");
  return make("weak-keys", over, ctx, w, at(`drill=you-keys${one ? `&keys=${encodeURIComponent(one)}` : ""}`), "slowest-keys", { id: "key-accuracy", value: r1(mean(keys.map((x) => x.acc))) });
}

export function weakPairs(summary, profile, ctx) {
  if (has(ctx, "phone") || has(ctx, "learner") || !ctx.pairRows.length) return null;
  const rows = ctx.pairRows.slice(0, PAIRS_SHOWN);
  const w = W.weakPairs({ pairs: rows.map((r) => ({ p: r.ab, ms: r.ms, timed: r.timed })), usual: ctx.pairsUsual });
  const over = (rows[0].shrunkMs / ctx.pairsUsual - 1.25) / 0.75;
  return make("weak-pairs", over, ctx, w, at("drill=you-pairs"), "slow-pairs", { id: "pair-ms", value: r1(mean(rows.map((r) => r.ms))) });
}

/* Times `typed` was pressed where `want` was the text's key, either case. */
function direction(map, want, typed) {
  let n = 0;
  for (const [x, inner] of Object.entries(map && typeof map === "object" ? map : {})) {
    if (fold(x) !== want || !inner || typeof inner !== "object") continue;
    for (const [y, c] of Object.entries(inner)) if (fold(y) === typed && Number(c) > 0) n += Math.round(Number(c));
  }
  return n;
}
export function mixUps(summary, profile, ctx) {
  let rows = ctx.mixRows;
  if (has(ctx, "phone")) rows = rows.filter((r) => r.tags.includes("neighbor"));
  if (!rows.length) return null;
  /* The three pairs that weigh most now (a slip fades with time), said in
     the order of the counts a person reads, the most first. */
  const items = rows.slice(0, 3).map((r) => {
    const ab = direction(profile.typedInstead, r.a, r.b), ba = direction(profile.typedInstead, r.b, r.a);
    return ab >= ba ? { want: r.a, typed: r.b, n: ab, id: r.id } : { want: r.b, typed: r.a, n: ba, id: r.id };
  }).sort((a, b) => b.n - a.n);
  const w = W.mixUps({ items, pairs: rows.length });
  return make("mix-ups", (rows[0].w - 5) / 15, ctx, w, drillHref(rows.slice(0, 3).map((r) => r.id)), "mix-ups", { id: "mix-ups", value: items.reduce((a, x) => a + x.n, 0) });
}

export function kindOfMistake(summary, profile, ctx) {
  if (ctx.kindRuns < MIN_RUNS || ctx.mistakeTotal < KIND_MIN) return null;
  let best = -1;
  KINDS.forEach((k, i) => { if (k !== "other" && (best < 0 || ctx.counts[i] > ctx.counts[best])) best = i; });
  const share = ctx.counts[best] / ctx.mistakeTotal;
  if (!(share >= KIND_SHARE)) return null;
  const kind = KINDS[best];
  const w = W.kindOfMistake({ kind, share: Math.round(share * 100), total: ctx.mistakeTotal, runs: ctx.kindRuns });
  const href = kind === "swapped" ? at("drill=you-pairs") : kind === "next" ? at("drill=you-keys") : test(60, "kind-of-mistake");
  return make("kind-of-mistake", (share - KIND_SHARE) / 0.3, ctx, w, href, "error-kinds", { id: "kind-share", value: Math.round(share * 100) });
}

/* The second half's rate against the first, when it holds. */
function lateOf(ctx) {
  const h = ctx.halves;
  if (has(ctx, "learner") || h.runs < LATE_RUNS || h.k1 < LATE_KEYS || h.k2 < LATE_KEYS || h.w1 < 1 || h.w2 < 1) return null;
  if (!(ctx.late >= LATE_RATIO)) return null;
  return { early: Math.round(h.k1 / h.w1), late: Math.round(h.k2 / h.w2), runs: h.runs };
}
/* The speed of the first and last quarter, when enough runs know it. */
function quartersOf(ctx) {
  const f = ctx.fade;
  return f && f.runs >= FADE_MIN && f.first != null && f.last != null ? f : null;
}

export function lateMistakes(summary, profile, ctx) {
  const l = lateOf(ctx);
  if (!l) return null;
  const q = quartersOf(ctx);
  const fades = !!q && q.pct >= FADES_PCT;
  const w = W.lateMistakes({ ...l, speed: q ? { first: q.first, last: q.last, fades } : null, unit: ctx.unit });
  return make("late-mistakes", (ctx.late - LATE_RATIO) / 1.5, ctx, w, test(30, "late-mistakes"), "early-and-late", { id: "late-ratio", value: r1(ctx.late) });
}

/* Time spent noticing a mistake is more than time spent fixing it, over
   the recent runs that kept both (summary.js, `noticing`): the cost a run
   is the mean of what each run's mistakes took from its speed. */
export function noticeLate(summary, profile, ctx) {
  const n = ctx.noticing;
  if (!n || n.runs < NOTICE_RUNS || !(n.notice > n.fix) || n.cost == null || !(r1(n.cost) >= NOTICE_COST)) return null;
  const w = W.noticeLate({ cost: n.cost, notice: n.notice / n.runs, fix: n.fix / n.runs, runs: n.runs, unit: ctx.unit });
  return make("notice-late", Math.min(1, (n.notice / Math.max(1, n.fix) - 1) / 2), ctx, w, test(60, "notice-late"), "error-kinds", { id: "notice-cost", value: r1(n.cost) });
}

/* Speed that falls over an ordinary test. When mistakes also rise late,
   late-mistakes speaks of both and this stays quiet: one cause, one
   finding. Endurance runs are left to fatigue. */
export function fades(summary, profile, ctx) {
  const q = quartersOf(ctx);
  if (has(ctx, "learner") || !q || !(q.pct >= FADES_PCT) || lateOf(ctx)) return null;
  const w = W.fades({ quarters: q.quarters, first: q.first, last: q.last, runs: q.runs, unit: ctx.unit });
  return make("fades", (q.pct - FADES_PCT) / 20, ctx, w, at("endurance=1"), "trend", { id: "fade", value: r1(q.pct) });
}

export function hesitation(summary, profile, ctx) {
  if (has(ctx, "phone") || has(ctx, "learner") || !ctx.pauseRows.length || !(ctx.ownShare > 0)) return null;
  const rows = ctx.pauseRows.slice(0, 3);
  const w = W.hesitation({ keys: rows.map((r) => ({ k: r.k, every: Math.round(r.timed / r.slow) })), own: Math.round(1 / ctx.ownShare) });
  return make("hesitation", (rows[0].ratio - 2) / 3, ctx, w, at("mode=letters"), "slowest-keys", { id: "pause-share", value: r1(rows[0].share * 100) });
}

export function unsteady(summary, profile, ctx) {
  if (has(ctx, "learner") || ctx.consRuns < MIN_RUNS || ctx.steady == null || !(ctx.steady < UNSTEADY_CONS)) return null;
  const w = W.unsteady({ steady: UNSTEADY_CONS, cons: ctx.steady, runs: ctx.consRuns });
  return make("unsteady", (UNSTEADY_CONS - ctx.steady) / 30, ctx, w, at("practice=slow"), "trend", { id: "steadiness", value: r1(ctx.steady) });
}

export function plateau(summary, profile, ctx) {
  const t = ctx.trend;
  if (has(ctx, "learner") || has(ctx, "returning") || !t || t.state !== "flat" || t.weeks < PLATEAU_WEEKS || Math.abs(t.slopeWeek) > PLATEAU_MOVE || ctx.speedNow == null) return null;
  const runs = ctx.runsInWeeks(t.weeks);
  if (runs < PLATEAU_RUNS) return null;
  const c = costOf(ctx);
  const w = W.plateau({ line: ctx.trendLine, wpm: ctx.speedNow, weeks: t.weeks, runs, costs: !!c, target: c ? targetFor(c.acc) : TARGET_ACC, unit: ctx.unit });
  return make("plateau", (t.weeks - PLATEAU_WEEKS) / 8, ctx, w, c ? test(60, "plateau") : test(30, "plateau"), "trend", { id: "speed", value: r1(ctx.speedNow) });
}

export function rising(summary, profile, ctx) {
  const t = ctx.trend;
  if (has(ctx, "learner") || has(ctx, "returning") || !t || t.state !== "up" || t.weeks < PLATEAU_WEEKS || t.slopeWeek < TREND_MOVE) return null;
  return make("rising", t.slopeWeek / 3, ctx, W.rising({ line: ctx.trendLine, perWeek: t.slopeWeek, weeks: t.weeks, unit: ctx.unit }), null, "trend", null);
}

export function slipping(summary, profile, ctx) {
  const t = ctx.trend;
  if (has(ctx, "learner") || has(ctx, "returning") || !t || t.state !== "down" || t.weeks < PLATEAU_WEEKS || t.slopeWeek > -TREND_MOVE) return null;
  return make("slipping", -t.slopeWeek / 3, ctx, W.slipping({ line: ctx.trendLine, perWeek: t.slopeWeek, weeks: t.weeks, unit: ctx.unit }), null, "trend", null);
}

export function shortRuns(summary, profile, ctx) {
  const l = ctx.length;
  if (has(ctx, "learner") || l.runs < MIN_RUNS || l.short == null || l.short < SHORT_SHARE) return null;
  const w = W.shortRuns({ median: l.median, share: l.short, runs: l.runs });
  return make("short-runs", (l.short - SHORT_SHARE) / 0.2, ctx, w, test(60, "short-runs"), "habits", { id: "run-length", value: r1(l.median) });
}

export function fewDays(summary, profile, ctx) {
  if (has(ctx, "returning") || ctx.runs.all < MIN_RUNS || ctx.firstAge < FEW_DAYS_AGE || ctx.days.d14 < 1 || ctx.days.d14 >= FEW_DAYS) return null;
  const w = W.fewDays({ last14: ctx.last14, d14: ctx.days.d14, d28: ctx.days.d28, minutes7: ctx.minutes.d7 });
  return make("few-days", (FEW_DAYS - ctx.days.d14) / 3, ctx, w, test(60, "few-days"), "contribution", { id: "days", value: ctx.days.d14 });
}

export function modeGap(summary, profile, ctx) {
  if (has(ctx, "learner") || ctx.plainRuns.length < MODE_RUNS) return null;
  const wpm = (rs) => mean(rs.map((s) => Number(s.wpm)));
  const plain = wpm(ctx.plainRuns);
  let best = null;
  for (const [mode, rs] of Object.entries(ctx.textRuns)) {
    if (rs.length < MODE_RUNS) continue;
    const other = wpm(rs), gap = (plain - other) / plain;
    if (gap >= MODE_GAP && (!best || gap > best.gap)) best = { mode, other, gap, n: rs.length };
  }
  if (!best) return null;
  const w = W.modeGap({ mode: best.mode, plain, other: best.other, gap: Math.round(best.gap * 100), nPlain: ctx.plainRuns.length, nOther: best.n, unit: ctx.unit });
  return make("mode-gap", (best.gap - MODE_GAP) / 0.3, ctx, w, at("mode=words&punctuation=1&coach=mode-gap"), "by-kind", { id: "mode-gap", value: Math.round(best.gap * 100) });
}

export function fatigue(summary, profile, ctx) {
  const e = ctx.enduro;
  if (has(ctx, "learner") || e.runs < FATIGUE_RUNS || e.pct == null || e.pct < FATIGUE_PCT) return null;
  const w = W.fatigue({ quarters: e.quarters, first: e.first, last: e.last, pct: e.pct, minutes: e.minutes, runs: e.runs, unit: ctx.unit });
  return make("fatigue", (e.pct - FATIGUE_PCT) / 20, ctx, w, at("endurance=1"), "endurance-report", { id: "fade", value: e.pct });
}

export function reviewDue(summary, profile, ctx) {
  const L = ctx.lessons;
  if (!has(ctx, "learner") || !L.dueIds.length) return null;
  const id = L.dueIds[0];
  const w = W.reviewDue({ count: L.dueIds.length, num: L.place.get(id) + 1, id });
  return make("review-due", 1, ctx, w, at(`review=${id}`), "lesson-trends", { id: "reviews", value: L.dueIds.length });
}

export function nextLesson(summary, profile, ctx) {
  const L = ctx.lessons;
  if (!has(ctx, "learner") || L.nextId == null || L.passed < 1) return null;
  const rule = passRule(L.nextId);
  const w = W.nextLesson({ num: L.place.get(L.nextId) + 1, stage: (stageOf(L.nextId) || { name: "course" }).name, acc: rule.acc, wpm: rule.wpm, passed: L.passed, total: L.order.length, unit: ctx.unit });
  return make("next-lesson", 1, ctx, w, at(`lesson=${L.nextId}`), "lesson-trends", { id: "lesson", value: L.place.get(L.nextId) + 1 });
}

export function welcomeBack(summary, profile, ctx) {
  const a = ctx.away;
  if (!has(ctx, "returning") || !a || a.before == null) return null;
  const w = W.welcomeBack({ days: a.days, before: a.before, ongoing: a.ongoing, runsSince: a.runsSince, unit: ctx.unit });
  return make("welcome-back", 1, ctx, w, test(60, "welcome-back"), "progress", { id: "speed", value: r1(a.before) });
}

export function newLayout(summary, profile, ctx) {
  const o = ctx.otherLayout;
  if (!has(ctx, "layout") || !o || ctx.speedNow == null || o.wpm == null) return null;
  const w = W.newLayout({ name: layoutName(ctx.layout), wpm: ctx.speedNow, otherName: layoutName(o.layout), otherWpm: o.wpm, runs: ctx.scoped.length, unit: ctx.unit });
  return make("new-layout", 1, ctx, w, at("mode=letters"), "training-report", { id: "speed", value: r1(ctx.speedNow) });
}

/* One rule for each finding id. */
export const RULES = {
  "mistakes-cost": mistakesCost, "weak-keys": weakKeys, "weak-pairs": weakPairs, "mix-ups": mixUps,
  "kind-of-mistake": kindOfMistake, "late-mistakes": lateMistakes, "notice-late": noticeLate, fades, hesitation, unsteady, plateau, rising, slipping,
  "short-runs": shortRuns, "few-days": fewDays, "mode-gap": modeGap, fatigue, "review-due": reviewDue,
  "next-lesson": nextLesson, "welcome-back": welcomeBack, "new-layout": newLayout,
};

/* Every finding that holds, strongest first. */
export function runFindings(summary, profile, ctx) {
  const out = [];
  for (const id of FINDING_IDS) {
    const f = RULES[id](summary, profile, ctx);
    if (f) out.push(f);
  }
  return out.sort((a, b) => b.strength - a.strength || FINDING_IDS.indexOf(a.id) - FINDING_IDS.indexOf(b.id));
}
