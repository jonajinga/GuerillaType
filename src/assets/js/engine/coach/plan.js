/* The Coach's plan for the week (plans/coach.md, section 4: "The week's
   plan", "One-press practice", "Coaching on the results card"): a few
   steps chosen from the findings, the progress made on them from the
   runs the profile keeps, what last week's plan did, and the second
   prescription when the same one has not helped twice.

   What is stored is `profile.coach` and nothing else:

     { aim: "auto", plan: Plan | null, log: Outcome[] }   (log: newest first, 12 at most)

   A step is done for a day when `count` runs that match it are saved on
   that local day; a sitting is a local day of the plan's week on which at
   least half of the steps (rounded up) are done. One run counts toward
   one step: the first, in the plan's order, that still has room that day.

   Practice on the keys you mix up (?practice=confusions), on your slow
   words (?practice=slow) and a review lesson (?review=) all run as a word
   test typed as practice: mode "words", noBest "practice". Since release
   481 the run also says which it was (`pk`: "mixups", "slow", "review",
   or "missed" for Practice my mistakes), and each step counts only its
   own. A run saved before that has no `pk` and counts for any of the
   three, as it did.

   Pure: no page, no storage, and `now` is always passed. */

import { qualifies, gather } from "./summary.js";
import { AIM_IDS, PER_WPM, PRACTICE_IDS } from "./kinds.js";
import { targetFor, TARGET_ACC } from "./findings.js";
import { localDay, daysBack } from "../../stats/kept-range.js";
import { confusionPairs } from "../confusions.js";
import { dayNumber } from "../typed-instead.js";
import * as W from "./words.js";

export const LOG_WEEKS = 12;
export { PRACTICE_IDS };
/* Sittings a week: half the days typed in the last 14, between these. */
export const SITTINGS_MIN = 3;
export const SITTINGS_MAX = 6;
/* A typing day of this many minutes or more (the median one) gets the long plan. */
export const LONG_DAY_MINUTES = 20;
/* Runs a speed or accuracy needs inside the week to be measured. */
export const MEASURE_RUNS = 3;

const r1 = (x) => Math.round(x * 10) / 10;
const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);
const median = (xs) => {
  if (!xs.length) return null;
  const a = [...xs].sort((x, y) => x - y), m = a.length >> 1;
  return a.length % 2 ? a[m] : (a[m - 1] + a[m]) / 2;
};
const isObj = (x) => !!x && typeof x === "object" && !Array.isArray(x);
const at = (q, id) => `/practice/?${q}&coach=${id}`;

function need(now) {
  if (typeof now !== "number" || !Number.isFinite(now)) throw new TypeError("The coach's plan needs `now`, in milliseconds.");
  return now;
}

/* ── The stored state and the week ─────────────────────────────────── */

export function coachState(profile) {
  const c = profile && typeof profile === "object" && isObj(profile.coach) ? profile.coach : {};
  const plan = isObj(c.plan) && c.plan.v === 1 && typeof c.plan.week === "string" && Array.isArray(c.plan.steps) ? c.plan : null;
  const log = (Array.isArray(c.log) ? c.log : []).filter((o) => isObj(o) && typeof o.week === "string").slice(0, LOG_WEEKS);
  return { aim: AIM_IDS.includes(c.aim) ? c.aim : "auto", plan, log };
}

/* The Monday of now's week, in local time: "2026-12-07". */
export function weekOf(now) {
  need(now);
  const d = new Date(now);
  return localDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() - ((d.getDay() + 6) % 7)));
}
function addDays(week, n) {
  const [y, m, d] = week.split("-").map(Number);
  return localDay(new Date(y, m - 1, d + n));
}
const weekDays = (week) => [0, 1, 2, 3, 4, 5, 6].map((i) => addDays(week, i));
const dayOf = (run) => { const t = Date.parse(run.at); return Number.isFinite(t) ? localDay(new Date(t)) : null; };
const sameKeys = (a, b) => JSON.stringify([...(a || [])].sort()) === JSON.stringify([...(b || [])].sort());

/* ── Making a plan ─────────────────────────────────────────────────── */

function keyList(f) {
  return (f.facts || []).filter(([label]) => /^Key /.test(label)).map(([label]) => label.slice(4));
}
const lessonId = (f) => { const m = /(?:lesson|review)=(\d+)/.exec((f.go && f.go.href) || ""); return m ? m[1] : null; };
const lessonNum = (f) => { const m = /(\d+)$/.exec((f.go && f.go.label) || ""); return m ? Number(m[1]) : null; };

function minutesFor(result, profile, now) {
  if (result.kinds.includes("bursts")) return 5;
  const from = daysBack(new Date(now), 28);
  const days = new Map();
  for (const s of Array.isArray(profile && profile.sessions) ? profile.sessions : []) {
    if (!qualifies(s)) continue;
    const t = Date.parse(s.at);
    if (!(t >= from && t <= now)) continue;
    const d = localDay(new Date(t));
    const ms = Number.isFinite(Number(s.am)) && s.am !== null && s.am !== "" ? Number(s.am) : Number(s.ms) || 0;
    days.set(d, (days.get(d) || 0) + ms / 60000);
  }
  const m = median([...days.values()]);
  return m != null && m >= LONG_DAY_MINUTES ? 15 : 10;
}

/* The second prescription: the step that stands in for one that did not
   help, and the measure each one answers to. */
const ALT_OF = { "drill-keys": "keys-acc", "test-accuracy": "acc", sprints: "speed" };
function stuck(log, step) {
  if (!ALT_OF[step.id] || step.measure.id !== ALT_OF[step.id] || log.length < 2) return false;
  const [a, b] = log;
  if (!a.followed || !b.followed || !Array.isArray(a.steps) || !Array.isArray(b.steps) || !a.steps.includes(step.id) || !b.steps.includes(step.id)) return false;
  const find = (o) => (o.measures || []).find((m) => m && m.id === step.measure.id && sameKeys(m.keys, step.measure.keys));
  const ma = find(a), mb = find(b);
  return !!ma && !!mb && Number.isFinite(ma.after) && Number.isFinite(mb.after) && !ma.better && !mb.better;
}
function alternative(step) {
  const keep = { finding: step.finding, value: "", count: step.count, aim: step.aim, alt: true, measure: step.measure };
  if (step.id === "drill-keys") {
    const w = W.planWords("adaptive", { keys: step.measure.keys });
    return { id: "adaptive", ...keep, label: w.label, value: w.value, href: at("mode=adaptive", "adaptive"), count: 1 };
  }
  if (step.id === "test-accuracy") {
    const acc = step.aim && step.aim.acc;
    return { id: "test-30", ...keep, label: W.planWords("test-30", { count: step.count, acc }).label, href: at("mode=time&duration=30", "test-30") };
  }
  const w = W.planWords("test-60", { count: 2 });
  return { id: "test-60", ...keep, label: w.label, href: at("mode=time&duration=60", "test-60"), count: 2 };
}

/* The week's plan from the Coach's answer, or null when the Coach has
   too few runs to say anything. `log` is the outcomes so far, newest
   first, which decide the second prescription. */
export function makePlan(result, profile, { now, aim = "auto", log = [] } = {}) {
  need(now);
  if (!result || !result.enough || !isObj(result.summary)) return null;
  aim = AIM_IDS.includes(aim) ? aim : "auto";
  const sum = result.summary, kinds = result.kinds, findings = result.findings || [];
  const F = Object.fromEntries(findings.slice().reverse().map((f) => [f.id, f]));
  const phone = kinds.includes("phone");
  const wpm = sum.speed && sum.speed.now != null ? r1(sum.speed.now / (PER_WPM[sum.unit] || 1)) : null;
  const speedMeasure = { id: "speed", value: wpm, keys: [] };

  const make = (id, o = {}) => {
    const count = o.count || 1;
    const w = W.planWords(id, { keys: o.keys, acc: o.acc, count, num: o.num });
    return {
      id, finding: o.finding || null, label: w.label, value: w.value, href: o.href, count,
      aim: o.acc ? { acc: o.acc } : null, alt: false, measure: o.measure || { ...speedMeasure },
    };
  };
  const lesson = (id, f) => {
    const lid = lessonId(f);
    return lid ? make(id, { finding: f.id, num: lessonNum(f), href: at(`${id === "review" ? "review" : "lesson"}=${lid}`, id) }) : null;
  };
  const keysStep = (f) => {
    const keys = keyList(f);
    /* The keys themselves go with the drill, so it types those keys,
       symbols and capitals included, not only common words (the owner's
       report of December 13, 2026: "Drill ), D, and :" typed plain words). */
    const one = keys.filter((k) => Array.from(k).length === 1).join("");
    return make("drill-keys", { finding: f.id, keys, href: at(`drill=you-keys${one ? `&keys=${encodeURIComponent(one)}` : ""}`, "drill-keys"), measure: { id: "keys-acc", value: f.measure ? f.measure.value : null, keys } });
  };
  const drillFor = (f) => {
    switch (f.id) {
      case "weak-keys": return phone ? null : keysStep(f);
      case "mix-ups": {
        const href = f.go && f.go.href;
        const ids = href ? decodeURIComponent((/pairs=([^&]*)/.exec(href) || [, ""])[1]).split(",").filter(Boolean) : [];
        return href ? make("mix-ups", { finding: f.id, href: `${href}&coach=mix-ups`, measure: { id: "mixups", value: mixupsNow(profile, ids, now, sum.layout), keys: ids } }) : null;
      }
      case "weak-pairs": return phone ? null : make("drill-pairs", { finding: f.id, href: at("drill=you-pairs", "drill-pairs") });
      case "kind-of-mistake": return !phone && f.go && f.go.href.includes("you-pairs") ? make("drill-pairs", { finding: f.id, href: at("drill=you-pairs", "drill-pairs") }) : null;
      case "unsteady": return make("slow-words", { finding: f.id, href: at("practice=slow", "slow-words") });
      case "hesitation": return phone ? null : make("letters", { finding: f.id, href: at("mode=letters", "letters") });
      default: return null;
    }
  };
  const lettersStep = (f) => make("letters", { finding: f ? f.id : null, href: at("mode=letters", "letters") });
  const slowStep = () => make("slow-words", { finding: F.unsteady ? "unsteady" : null, href: at("practice=slow", "slow-words") });

  let steps = [];
  if (kinds.includes("returning")) {
    steps = [make("test-60", { finding: "welcome-back", href: at("mode=time&duration=60", "test-60") })];
  } else if (kinds.includes("learner") || (aim === "keys" && (F["next-lesson"] || F["review-due"]))) {
    if (F["review-due"]) steps.push(lesson("review", F["review-due"]));
    if (F["next-lesson"]) steps.push(lesson("next-lesson", F["next-lesson"]));
    if (F["weak-keys"] && !phone) steps.push(keysStep(F["weak-keys"]));
    steps = steps.filter(Boolean);
    if (!steps.length) steps = [sum.letters && sum.letters.open > 0 && !phone ? lettersStep(null) : make("test-60", { count: 2, href: at("mode=time&duration=60", "test-60") })];
  } else if (kinds.includes("layout")) {
    if (!phone) steps.push(lettersStep(F["new-layout"]));
    if (F["next-lesson"]) steps.push(lesson("next-lesson", F["next-lesson"]));
    steps = steps.filter(Boolean);
    if (!steps.length) steps = [make("test-60", { count: 2, href: at("mode=time&duration=60", "test-60") })];
  } else {
    /* Step 1: the drill for the strongest finding that can be drilled. */
    let first = null;
    for (const f of findings) { first = drillFor(f); if (first) break; }
    if (aim === "keys") first = F["weak-keys"] && !phone ? keysStep(F["weak-keys"]) : !phone ? lettersStep(F.hesitation) : first;

    /* Step 2: tests. */
    const acc = sum.acc && sum.acc.now != null ? sum.acc.now : null;
    const costly = !!F["mistakes-cost"] || (acc != null && acc < TARGET_ACC);
    const target = targetFor(acc == null ? 0 : acc);
    const sprints = () => make("sprints", { finding: F.plateau ? "plateau" : null, count: 3, href: at("mode=time&duration=30", "sprints") });
    const accuracy = () => make("test-accuracy", { finding: F["mistakes-cost"] ? "mistakes-cost" : null, count: 2, acc: target, href: at("mode=time&duration=60", "test-accuracy"), measure: { id: "acc", value: acc, keys: [] } });
    let tests;
    if (aim === "speed") tests = sprints();
    else if (aim === "accuracy") tests = accuracy();
    else if (findings[0] && findings[0].id === "late-mistakes") tests = make("test-30", { finding: "late-mistakes", count: 2, href: at("mode=time&duration=30", "test-30"), measure: { id: "late", value: sum.mistakes && sum.mistakes.late != null ? sum.mistakes.late : F["late-mistakes"].measure.value, keys: [] } });
    else if (costly) tests = accuracy();
    else if (kinds.includes("fast") && F.plateau) tests = sprints();
    else tests = make("test-60", { count: 2, href: at("mode=time&duration=60", "test-60") });

    /* Step 3: real text. */
    const text = findings.find((f) => f.id === "mode-gap" || f.id === "fatigue" || f.id === "fades");
    const third = text && text.id === "mode-gap" ? make("punctuation", { finding: "mode-gap", href: at("mode=words&punctuation=1", "punctuation") })
      : text ? make("stamina", { finding: text.id, href: at("endurance=1", "stamina") })
        : make("quote", { href: at("mode=quote", "quote") });

    if (aim === "steadiness") {
      const lead = slowStep();
      steps = [lead, ...(first && first.id !== lead.id ? [first] : []), tests, third];
    } else if (aim === "accuracy") steps = [tests, ...(first ? [first] : []), third];
    else steps = [...(first ? [first] : []), tests, third];
    steps = steps.slice(0, 3);
  }
  if (kinds.includes("bursts")) steps = steps.slice(0, 2);

  /* The second prescription. */
  const history = Array.isArray(log) ? log.filter(isObj) : [];
  steps = steps.map((s) => (stuck(history, s) ? alternative(s) : s));

  const d14 = sum.days && Number.isFinite(sum.days.d14) ? sum.days.d14 : 0;
  return {
    v: 1,
    week: weekOf(now),
    made: now,
    aim,
    sittings: Math.max(SITTINGS_MIN, Math.min(SITTINGS_MAX, Math.round(d14 / 2))),
    minutes: minutesFor(result, profile, now),
    speed: wpm,
    steps,
  };
}

/* ── Which runs count ──────────────────────────────────────────────── */

const drillOf = (run) => (run.link && (run.link.drillId || run.link.drill)) || null;
/* A word test typed as practice, of the kind a step asks for. A run from
   before release 497 does not say its kind, and counts for any. */
const PK = { "mix-ups": "mixups", "slow-words": "slow", review: "review" };
const practiceWords = (run, stepId) => run.mode === "words" && run.noBest === "practice" && (typeof run.pk !== "string" || run.pk === PK[stepId]);
const stepLesson = (step) => { const m = /(?:lesson|review)=(\d+)/.exec(String(step.href || "")); return m ? m[1] : null; };

/* Does one saved run count toward a step? By the run's own record:
   its mode, its length and its link ids; never by the coach= address. */
export function matches(step, run) {
  if (!isObj(step) || !isObj(run) || run.failed || !qualifies(run)) return false;
  const secs = Number(run.duration);
  switch (step.id) {
    case "drill-keys": return run.mode === "drill" && drillOf(run) === "you-keys";
    case "drill-pairs": return run.mode === "drill" && drillOf(run) === "you-pairs";
    case "mix-ups":
    case "slow-words":
    case "review": return practiceWords(run, step.id);
    case "letters": return run.mode === "letters";
    case "adaptive": return run.mode === "adaptive";
    case "test-60":
    case "test-accuracy": return run.mode === "time" && secs === 60;
    case "test-30":
    case "sprints": return run.mode === "time" && secs === 30;
    case "punctuation": return run.mode === "words" && run.noBest !== "practice" && /p/.test(String(run.extras || ""));
    case "quote": return run.mode === "quote";
    case "next-lesson": {
      const id = stepLesson(step);
      return run.mode === "lesson" && id != null && run.link != null && String(run.link.lessonId) === id;
    }
    case "stamina": return Array.isArray(run.sp) && run.sp.length > 0;
    default: return false;
  }
}

/* ── Progress ──────────────────────────────────────────────────────── */

const byTime = (a, b) => Date.parse(a.at) - Date.parse(b.at) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
function runsByDay(profile) {
  const out = new Map();
  for (const s of Array.isArray(profile && profile.sessions) ? profile.sessions : []) {
    if (!qualifies(s)) continue;
    const d = dayOf(s);
    if (d) (out.get(d) || out.set(d, []).get(d)).push(s);
  }
  for (const rs of out.values()) rs.sort(byTime);
  return out;
}
/* One day's runs given to the steps: [runs done for each step, capped at
   its count], and which step each run went to. */
function allocate(plan, runs) {
  const n = plan.steps.map(() => 0), owner = new Map();
  for (const run of runs) {
    const i = plan.steps.findIndex((s, j) => n[j] < (s.count || 1) && matches(s, run));
    if (i >= 0) { n[i]++; owner.set(run, i); }
  }
  return { n, owner };
}
const stepsDone = (plan, n) => n.filter((v, i) => v >= (plan.steps[i].count || 1)).length;

export function progress(plan, profile, { now } = {}) {
  need(now);
  const days = runsByDay(profile);
  const today = allocate(plan, days.get(localDay(new Date(now))) || []);
  const need2 = Math.ceil(plan.steps.length / 2);
  let done = 0;
  for (const d of weekDays(plan.week)) {
    const { n } = allocate(plan, days.get(d) || []);
    if (plan.steps.length && stepsDone(plan, n) >= need2) done++;
  }
  const next = plan.steps.find((s, i) => today.n[i] < (s.count || 1)) || null;
  return {
    today: { steps: today.n, done: stepsDone(plan, today.n), of: plan.steps.length, next },
    sittings: { done, of: plan.sittings },
  };
}

/* ── The outcome of a week ─────────────────────────────────────────── */

function keysAccNow(profile, keys) {
  const perKey = profile && isObj(profile.perKey) ? profile.perKey : {};
  const xs = [];
  for (const k of keys) {
    const e = perKey[k];
    if (isObj(e) && Number(e.n) > 0) xs.push(Math.round((1 - Math.min(Number(e.n), Number(e.errors) || 0) / Number(e.n)) * 100));
  }
  return xs.length ? r1(mean(xs)) : null;
}
function mixupsNow(profile, ids, now, layout) {
  const rows = confusionPairs(profile && profile.typedInstead, { layout: layout || (profile && profile.settings && profile.settings.layout) || "qwerty", floor: 0, last: profile && profile.typedInsteadDay, today: dayNumber(now) });
  return r1(rows.filter((r) => ids.includes(r.id)).reduce((a, r) => a + r.w, 0));
}
/* The mean of a run figure over the counted runs saved inside a week,
   or null under MEASURE_RUNS of them. */
function weekMean(profile, week, field) {
  const days = new Set(weekDays(week));
  const xs = (Array.isArray(profile && profile.sessions) ? profile.sessions : []).filter((s) => qualifies(s) && days.has(dayOf(s))).map((s) => Number(s[field])).filter(Number.isFinite);
  return xs.length >= MEASURE_RUNS ? r1(mean(xs)) : null;
}
function afterOf(m, plan, profile, now) {
  switch (m.id) {
    case "keys-acc": return keysAccNow(profile, m.keys);
    case "acc": return weekMean(profile, plan.week, "acc");
    case "speed": return weekMean(profile, plan.week, "wpm");
    case "late": { const g = gather(profile, { now }); return g.late == null ? null : r1(g.late); }
    case "mixups": return mixupsNow(profile, m.keys, now);
    default: return null;
  }
}
function betterThan(id, before, after) {
  if (!Number.isFinite(before) || !Number.isFinite(after)) return false;
  const eps = 1e-9;
  switch (id) {
    case "keys-acc": case "acc": case "speed": return after - before >= 1 - eps;
    case "late": return before - after >= 0.2 - eps;
    case "mixups": return before - after >= 1 - eps;
    default: return false;
  }
}

export function outcome(plan, profile, { now } = {}) {
  need(now);
  const prog = progress(plan, profile, { now });
  const measures = [];
  const seen = new Set();
  const add = (id, finding, keys, before) => {
    const key = `${id}|${[...keys].sort().join("")}`;
    if (seen.has(key)) return;
    seen.add(key);
    const after = afterOf({ id, keys }, plan, profile, now);
    measures.push({ id, finding, keys, before: Number.isFinite(before) ? before : null, after, better: betterThan(id, before, after) });
  };
  for (const s of plan.steps) if (s.measure) add(s.measure.id, s.finding || null, Array.isArray(s.measure.keys) ? s.measure.keys : [], s.measure.value);
  if (!measures.some((m) => m.id === "speed")) add("speed", null, [], plan.speed);
  return {
    week: plan.week,
    aim: plan.aim,
    sittings: { done: prog.sittings.done, of: plan.sittings },
    followed: prog.sittings.done >= Math.ceil(plan.sittings / 2),
    measures,
    steps: plan.steps.map((s) => s.id),
  };
}

/* ── Keeping the plan up ───────────────────────────────────────────── */

const closed = (state, profile, now) => {
  const old = state.plan;
  if (!old || old.week >= weekOf(now) || state.log.some((o) => o.week === old.week)) return state.log;
  return [outcome(old, profile, { now }), ...state.log].slice(0, LOG_WEEKS);
};
const pickAim = (aim, state) => (AIM_IDS.includes(aim) ? aim : state.aim);
const result = (state, coach) => ({ coach, changed: JSON.stringify(coach) !== JSON.stringify(state) });

/* The coach to save for this week: unchanged, or with last week closed
   into the log and a new plan made, or this week's plan made again for a
   new aim. */
export function advance(profile, res, { now, aim } = {}) {
  need(now);
  const state = coachState(profile);
  const next = pickAim(aim, state);
  const week = weekOf(now);
  if (state.plan && state.plan.week > week) return { coach: state, changed: false };
  if (!state.plan || state.plan.week !== week) {
    const log = closed(state, profile, now);
    return result(state, { aim: next, plan: makePlan(res, profile, { now, aim: next, log }), log });
  }
  if (next !== state.aim) return result(state, { aim: next, plan: makePlan(res, profile, { now, aim: next, log: state.log }), log: state.log });
  return { coach: state, changed: false };
}

/* "Make a new plan": this week's plan made again, the log kept. */
export function remake(profile, res, { now, aim } = {}) {
  need(now);
  const state = coachState(profile);
  const next = pickAim(aim, state);
  const log = closed(state, profile, now);
  return result(state, { aim: next, plan: makePlan(res, profile, { now, aim: next, log }), log });
}

/* The newest outcome, when it is the week before this one. */
export function lastWeek(from, { now } = {}) {
  need(now);
  const state = from && isObj(from.coach) ? coachState(from) : coachState({ coach: from });
  const o = state.log[0];
  return o && o.week === addDays(weekOf(now), -7) ? o : null;
}

/* ── On the results card and the practice page ─────────────────────── */

export function planCoaching(run, profile, { now } = {}) {
  need(now);
  const { plan } = coachState(profile);
  if (!plan || plan.week !== weekOf(now) || !isObj(run) || run.failed || !qualifies(run)) return null;
  const day = dayOf(run);
  if (!day) return null;
  const sameDay = (runsByDay(profile).get(day) || []).filter((s) => s.id !== run.id || run.id == null);
  const runs = [...sameDay, run].sort(byTime);
  const { owner } = allocate(plan, runs);
  let i = owner.has(run) ? owner.get(run) : plan.steps.findIndex((s) => matches(s, run));
  if (i < 0) return null;
  const prog = progress(plan, profile, { now });
  const w = W.planItemWords({ step: i + 1, of: prog.today.of, done: prog.today.done, sittings: prog.sittings });
  return { id: "plan", name: w.name, strong: w.strong, rest: w.rest, tip: w.tip, go: { label: w.go, href: "/coach/" } };
}

/* The practice page's one line for ?coach=<step id>: "" or "Coach: aim for 96% or better." */
export function aimLine(stepId, profile, { now } = {}) {
  need(now);
  const { plan } = coachState(profile);
  if (!plan || plan.week !== weekOf(now)) return "";
  const step = plan.steps.find((s) => s && s.id === stepId);
  return step && step.aim && Number.isFinite(step.aim.acc) ? W.aimWords({ acc: step.aim.acc }) : "";
}
