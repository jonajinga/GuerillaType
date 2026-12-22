/* Made-up typing histories for the Coach's gate (plans/coach.md, section
   7, item 4). Every profile is built from a seed by a small generator:
   no real person's typing is in them. A history is
     { name, profile, expect: { kinds, has, lacks, first } }
   where `first` is the id of the strongest finding, null when there must
   be no finding at all, and undefined when the order does not matter.

   Runs alternate a little above and below their figure, in pairs with
   equal size, so the mean of any even number of newest runs is the
   figure itself: "raw 61, speed 54" gives exactly those means. The key
   tables come from the real AdaptiveModel, fed a made-up text with a
   fixed rate of mistakes for each key. */

import { newProfile } from "../../../src/assets/js/profiles.js";
import { AdaptiveModel } from "../../../src/assets/js/engine/adaptive.js";
import { courseOrder, COURSE_STAGES, stageIds } from "../../../src/assets/js/engine/course.js";
import { dayNumber } from "../../../src/assets/js/engine/typed-instead.js";
import { KINDS } from "../../../src/assets/js/engine/error-kinds.js";

export const NOW = Date.UTC(2026, 11, 11, 12);
const DAY = 86400000;

/* A small linear congruential generator: a fresh stream for each seed. */
export function lcg(seed) {
  let s = seed >>> 0;
  return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; };
}
const seedOf = (name) => [...name].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 7);

const MAG = [2.0, 1.2, 0.6, 1.6];
/* The weights of the seven kinds of mistake, in KINDS order. */
const KIND_W = { next: 0.3, missed: 0.2, extra: 0.15, swapped: 0.1, doubled: 0.1, case: 0.1, other: 0.05 };
const r2 = (x) => Math.round(x * 100) / 100;
const r1 = (x) => Math.round(x * 10) / 10;

/* `total` split by weights into whole numbers that add up to it. */
function split(total, weights) {
  const raw = weights.map((w) => total * w);
  const out = raw.map(Math.floor);
  let left = total - out.reduce((a, b) => a + b, 0);
  raw.map((x, i) => [x - Math.floor(x), i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]).forEach(([, i]) => { if (left > 0) { out[i]++; left--; } });
  return out;
}

/* The runs of one segment, newest first. */
function makeRuns(o, rnd, tag) {
  const perDay = o.perDay ?? 6, apw = o.activePerWeek ?? 5, durs = o.durations ?? [60, 60, 60, 120];
  const lastAgo = o.lastAgo ?? 0;
  const weights = KINDS.map((k) => (o.kinds || KIND_W)[k] ?? 0);
  const wsum = weights.reduce((a, b) => a + b, 0);
  const out = [];
  for (let i = 0; i < o.n; i++) {
    const k = Math.floor(i / perDay), r = i % perDay;
    const off = o.offsets ? o.offsets[k] : Math.floor(k / apw) * 7 + Math.floor(((k % apw) * 7) / apw);
    const t = NOW - (lastAgo + off) * DAY - r * 600000 - Math.floor(rnd() * 50) * 1000;
    const sign = i % 2 ? -1 : 1, mag = MAG[(i >> 1) % 4];
    const over = (o.at && o.at(i)) || {};
    const mode = over.mode ?? (o.modeAt ? o.modeAt(i) : o.mode ?? "time");
    const dur = over.dur ?? durs[i % durs.length];
    const delta = over.delta ?? 0;
    const wpm = (o.wpm + delta) + sign * mag, raw = (o.raw + delta) + sign * mag, acc = o.acc + sign * mag * 0.1;
    const ms = dur * 1000;
    const chars = Math.round((raw * ms) / 12000);
    const errors = Math.round((chars * (100 - acc)) / 100);
    const k1 = Math.floor(chars / 2), k2 = chars - k1;
    const w1 = Math.round(errors / (1 + (o.late ?? 1))), w2 = errors - w1;
    const run = {
      id: `s_${tag}_${i}`,
      at: new Date(t).toISOString(),
      mode,
      duration: mode === "time" ? dur : null,
      wpm: r2(wpm), raw: r2(raw), acc: r1(acc),
      cons: r1((o.cons ?? 80) + sign * mag),
      chars, correctChars: chars - errors, errors,
      lang: o.lang ?? "en-1k",
      layout: o.layout ?? "qwerty",
      suspect: false,
      ms,
      cs: [chars - errors, errors, 0, 0],
      eh: [k1, w1, k2, w2],
      ek: split(errors, weights.map((w) => w / wsum)),
      rule: "standard",
    };
    /* The speed of each quarter (release 498): the figures, a little
       above and below in pairs like the speed, so the mean of any even
       number of newest runs is the figure itself. */
    const q4 = over.q4 !== undefined ? over.q4 : o.q4;
    if (q4) run.q4 = q4.map((x) => Math.round(x + sign * mag));
    /* What the fixed mistakes cost (polish S2): ms to notice, ms to fix, wpm. */
    const mc = over.mc !== undefined ? over.mc : o.mc;
    if (mc) run.mc = mc;
    if (o.touch) run.tch = 1;
    if (mode === "lesson" || mode === "quote") run.end = 1;
    if (over.sp) { run.sp = over.sp; run.duration = dur; }
    out.push(run);
  }
  return out;
}

/* ── The keys ──────────────────────────────────────────────────────── */

const WORDS = ("the of and to in is that for it as was with be by on not he this are or his from at which but have an had they you were their one all we can her has there been if more when will would who so no said what up its about than into them only other new some could time these two may then do first any my now such like our over man me even most made after also did many before must through back years where much your way well down should because each just those people how too little state good very make world still own see men work long get here between both life being under never day same another know while last might us great old year off come since against go came right used take three").split(" ");

/* A model fed a text of the common words. Each key slips on a fixed
   count of its presses (`every`, 1 in 33 by default), `weak` names
   keys that slip more often, `slow` the pairs typed slowly (ms), and
   `pause` the keys with a press of over half a second now and then. */
function keyTables(layout, o = {}) {
  const m = new AdaptiveModel({}, { layout });
  const every = o.every ?? 33, weak = o.weak || {}, slow = o.slow || {}, pause = o.pause || {};
  const count = {};
  let prev = null, prev2 = null;
  for (let i = 0; i < (o.words ?? 1400); i++) {
    for (const ch of Array.from(WORDS[(i * 17) % WORDS.length] + " ")) {
      const c = (count[ch] = (count[ch] || 0) + 1);
      const ev = weak[ch] || every;
      const correct = c % ev !== Math.floor(ev / 2);
      let ms = 150 + (c % 5) * 4;
      if (prev && slow[prev + ch]) ms = slow[prev + ch];
      const pz = pause[ch];
      if (pz && c % pz.every === 0) ms = pz.ms;
      m.record(prev, ch, correct, ms, prev2);
      prev2 = prev; prev = ch;
    }
  }
  for (const e of Object.values(m.perCharDetail)) { e.lastSeen = NOW; if (e.lastError) e.lastError = NOW; }
  return m;
}

/* ── Readings for the speed line ───────────────────────────────────── */

function skillFor(o, layout) {
  const tid = `${layout}|${o.touch ? "touch" : "keyboard"}`;
  const days = {};
  const [from, to] = o.trend;
  const rnd = lcg(11);
  for (let k = 41; k >= 0; k--) {
    const w = from + ((to - from) * (41 - k)) / 41 + (rnd() - 0.5) * 0.4;
    days[new Date(NOW - k * DAY).toISOString().slice(0, 10)] = { [tid]: [Math.max(1, Math.round(w / 5)), r2(w)] };
  }
  return { tracks: { [tid]: { cur: { l: Math.max(1, Math.round(to / 5)), at: Math.floor(NOW / 60000) } } }, days, peak: 0 };
}

/* ── One history ───────────────────────────────────────────────────── */

const ALL = ["mistakes-cost", "weak-keys", "weak-pairs", "mix-ups", "kind-of-mistake", "late-mistakes", "notice-late", "fades", "hesitation", "unsteady", "plateau", "rising", "slipping", "short-runs", "few-days", "mode-gap", "fatigue", "review-due", "next-lesson", "welcome-back", "new-layout"];
export const everythingBut = (...ids) => ALL.filter((x) => !ids.includes(x));

function build(name, spec, expect) {
  const rnd = lcg(spec.seed ?? seedOf(name));
  const layout = spec.settingsLayout ?? spec.layout ?? "qwerty";
  const segments = [spec, ...(spec.also || [])];
  const sessions = segments.flatMap((s, j) => makeRuns({ ...s, layout: s.layout ?? layout }, rnd, `${name.slice(0, 6)}${j}`)).sort((a, b) => (a.at < b.at ? 1 : a.at > b.at ? -1 : 0));
  const p = newProfile(spec.profileName ?? `Made up ${name}`);
  p.id = `p_${name}`;
  p.createdAt = new Date(NOW - 90 * DAY).toISOString();
  p.settings.layout = layout;
  p.sessions = sessions;
  p.lifetime.sessions = sessions.length;
  const model = keyTables(layout, spec.keys || {});
  for (const f of ["perKey", "perBigram", "perTrigram", "perFinger", "perCharDetail"]) p[f] = model[f];
  if (spec.mix) {
    p.typedInstead = {}; p.typedInsteadDay = {};
    for (const [want, typed, n, ago] of spec.mix) {
      (p.typedInstead[want] = p.typedInstead[want] || {})[typed] = n;
      (p.typedInsteadDay[want] = p.typedInsteadDay[want] || {})[typed] = dayNumber(NOW - ago * DAY);
    }
  }
  if (spec.trend) p.skill = skillFor(spec, layout);
  if (spec.lessons) {
    const order = courseOrder(COURSE_STAGES.flatMap(stageIds));
    const skip = new Set(spec.lessons.due.map((n) => n - 1));
    p.lessonBests = {}; p.lessonResults = [];
    order.slice(0, spec.lessons.upTo).forEach((id, i) => { if (!skip.has(i)) p.lessonBests[id] = { wpm: 24, acc: 96 }; });
    for (const i of skip) p.lessonResults.push({ lessonId: order[i], sessionId: `s_due_${i}`, at: new Date(NOW - DAY).toISOString(), wpm: 20, acc: 90, durMs: 45000, errors: 5, passed: false });
  }
  if (spec.letters) p.letters = { [`en:${layout}`]: { open: spec.letters, keys: {}, ok: "", at: new Date(NOW - DAY).toISOString() } };
  if (spec.plant) spec.plant(p);
  return { name, profile: p, expect: { kinds: [], has: [], lacks: [], ...expect } };
}

/* ── The histories ─────────────────────────────────────────────────── */

const IMPROVER = { n: 120, wpm: 54, raw: 61, acc: 93.8, cons: 78 };
const CLEAN = { n: 120, wpm: 56, raw: 58, acc: 96, cons: 80 };
const WEAK = { b: 7, y: 7, p: 8 };
const MIX = [["t", "r", 9, 2], ["i", "e", 7, 3]];
const flat = (v) => [v, v];

export function makeHistories() {
  const H = [];
  const add = (name, spec, expect) => H.push(build(name, spec, expect));

  add("new-3", { ...CLEAN, n: 3 }, { kinds: ["new"], first: null });
  add("new-9", { ...IMPROVER, n: 9, keys: { weak: WEAK }, mix: MIX }, { kinds: ["new"], first: null });

  add("learner-37", { n: 64, perDay: 8, mode: "lesson", durations: [45], wpm: 24, raw: 29.5, acc: 91, cons: 50, keys: { weak: WEAK, slow: { th: 320 } }, lessons: { upTo: 37, due: [20, 30] } },
    { kinds: ["learner"], has: ["review-due", "next-lesson", "weak-keys"], lacks: ["mistakes-cost", "unsteady", "plateau", "weak-pairs", "late-mistakes", "short-runs", "welcome-back", "new-layout"], first: "review-due" });
  add("learner-letters", { n: 40, perDay: 8, mode: "words", durations: [45], wpm: 20, raw: 21, acc: 96, letters: "etaoin" },
    { kinds: ["learner"], has: [], lacks: ["review-due", "next-lesson", "mistakes-cost", "plateau"], first: null });

  add("improver-mistakes", { ...IMPROVER, keys: { weak: WEAK, slow: { th: 320, ou: 320 } }, mix: MIX },
    { kinds: ["improver"], has: ["mistakes-cost", "weak-keys", "weak-pairs", "mix-ups"], lacks: everythingBut("mistakes-cost", "weak-keys", "weak-pairs", "mix-ups"), first: "mistakes-cost" });

  add("fast-flat", { n: 90, wpm: 96, raw: 98.5, acc: 97.5, cons: 85, trend: flat(96), keys: { every: 40, weak: { b: 16 } } },
    { kinds: ["fast"], has: ["plateau"], lacks: everythingBut("plateau"), first: "plateau" });

  add("returning-34", { n: 60, lastAgo: 34, wpm: 57, raw: 59, acc: 96.5, cons: 80 },
    { kinds: ["returning"], has: ["welcome-back"], lacks: ["few-days", "plateau", "slipping", "rising", "mistakes-cost"], first: "welcome-back" });

  add("layout-colemak", { n: 14, perDay: 1, activePerWeek: 6, wpm: 23, raw: 24, acc: 95.5, cons: 70, layout: "colemak", also: [{ n: 300, lastAgo: 13, wpm: 71, raw: 73, acc: 97, cons: 85, layout: "qwerty" }] },
    { kinds: ["layout", "bursts"], has: ["new-layout"], lacks: everythingBut("new-layout"), first: "new-layout" });

  add("phone", { n: 80, touch: true, wpm: 27, raw: 33, acc: 88, cons: 70, keys: { weak: WEAK, slow: { th: 320 }, pause: { b: { every: 4, ms: 600 } } }, mix: [["t", "r", 9, 2], ["i", "e", 7, 3]] },
    { kinds: ["phone"], has: ["mistakes-cost", "mix-ups"], lacks: ["weak-keys", "weak-pairs", "hesitation", "fatigue", "welcome-back", "new-layout"], first: "mistakes-cost" });

  add("bursts-15", { n: 120, perDay: 12, durations: [15], wpm: 52, raw: 55, acc: 95.5, cons: 80 },
    { kinds: ["improver", "bursts"], has: ["short-runs"], lacks: everythingBut("short-runs"), first: "short-runs" });

  add("late-mistakes", { ...CLEAN, late: 2.2 }, { kinds: ["improver"], has: ["late-mistakes"], lacks: everythingBut("late-mistakes"), first: "late-mistakes" });
  /* Polish S2: noticing a mistake takes longer than fixing it. Twenty runs
     that kept the cost fire it; nineteen do not; a history where fixing
     takes longer does not. */
  const NOTICE = [900, 400, 2.6];
  add("notice-late", { ...CLEAN, mc: NOTICE }, { kinds: ["improver"], has: ["notice-late"], lacks: everythingBut("notice-late"), first: "notice-late" });
  add("notice-few", { ...CLEAN, at: (i) => (i < 19 ? { mc: NOTICE } : null) }, { kinds: ["improver"], lacks: ALL, first: null });
  add("notice-fixing", { ...CLEAN, mc: [300, 700, 2.6] }, { kinds: ["improver"], lacks: ALL, first: null });
  /* C4: the speed of each quarter. A speed that falls, a steady one, too
     few runs that know it, exactly eight, and a fall with late mistakes,
     which one finding speaks of. */
  const FALLING = [60, 57, 55, 52];
  add("fades", { ...CLEAN, q4: FALLING }, { kinds: ["improver"], has: ["fades"], lacks: everythingBut("fades"), first: "fades" });
  add("fades-late", { ...CLEAN, late: 2.2, q4: FALLING }, { kinds: ["improver"], has: ["late-mistakes"], lacks: everythingBut("late-mistakes"), first: "late-mistakes" });
  add("quarters-steady", { ...CLEAN, q4: [57, 57, 57, 57] }, { kinds: ["improver"], lacks: ALL, first: null });
  add("quarters-few", { ...CLEAN, at: (i) => (i < 7 ? { q4: FALLING } : null) }, { kinds: ["improver"], lacks: ALL, first: null });
  add("quarters-eight", { ...CLEAN, at: (i) => (i < 8 ? { q4: FALLING } : null) }, { kinds: ["improver"], has: ["fades"], lacks: everythingBut("fades"), first: "fades" });
  add("late-near", { ...CLEAN, late: 1.3 }, { kinds: ["improver"], lacks: ALL, first: null });
  add("mix-ups", { ...CLEAN, mix: MIX }, { kinds: ["improver"], has: ["mix-ups"], lacks: everythingBut("mix-ups"), first: "mix-ups" });
  add("mix-ups-near", { ...CLEAN, mix: [["t", "r", 4, 0], ["i", "e", 3, 0]] }, { kinds: ["improver"], lacks: ALL, first: null });
  add("gap-near", { n: 120, wpm: 56, raw: 60, acc: 96, cons: 80 }, { kinds: ["improver"], lacks: ALL, first: null });
  add("kind-swapped", { ...CLEAN, kinds: { next: 0.25, missed: 0.1, extra: 0.08, swapped: 0.45, doubled: 0.05, case: 0.04, other: 0.03 } }, { kinds: ["improver"], has: ["kind-of-mistake"], lacks: everythingBut("kind-of-mistake"), first: "kind-of-mistake" });
  add("unsteady", { ...CLEAN, cons: 48 }, { kinds: ["improver"], has: ["unsteady"], lacks: everythingBut("unsteady"), first: "unsteady" });
  add("rising", { n: 120, wpm: 54, raw: 55, acc: 97, cons: 80, trend: [46, 54] }, { kinds: ["improver"], has: ["rising"], lacks: everythingBut("rising"), first: "rising" });
  add("slipping", { n: 120, wpm: 52, raw: 53, acc: 97, cons: 80, trend: [56, 48] }, { kinds: ["improver"], has: ["slipping"], lacks: everythingBut("slipping"), first: "slipping" });
  add("plateau-costs", { ...IMPROVER, trend: flat(54) }, { kinds: ["improver"], has: ["mistakes-cost", "plateau"], lacks: everythingBut("mistakes-cost", "plateau"), first: "mistakes-cost" });
  add("few-days", { n: 50, perDay: 5, offsets: [0, 5, 11, 16, 19, 22, 26, 31, 38, 45], wpm: 50, raw: 52, acc: 96.5, cons: 80 },
    { kinds: ["improver"], has: ["few-days"], lacks: everythingBut("few-days"), first: "few-days" });
  add("mode-gap", { n: 80, perDay: 8, wpm: 60, raw: 62, acc: 96.5, cons: 80, modeAt: (i) => (i % 2 ? "quote" : "words"), at: (i) => ({ delta: i % 2 ? -8 : 8 }) },
    { kinds: ["improver"], has: ["mode-gap"], lacks: everythingBut("mode-gap"), first: "mode-gap" });
  const longRun = (i) => (i === 2 || i === 10 || i === 18 ? { dur: 600, sp: [[58, 96], [58, 96], [57, 96], [57, 96], [55, 96], [54, 96], [53, 96], [52, 96], [51, 96], [51, 96]] } : null);
  add("fatigue", { ...CLEAN, n: 60, at: longRun }, { kinds: ["improver"], has: ["fatigue"], lacks: everythingBut("fatigue"), first: "fatigue" });
  add("hesitation", { ...CLEAN, keys: { pause: { b: { every: 4, ms: 600 } } } }, { kinds: ["improver"], has: ["hesitation"], lacks: ["mistakes-cost", "weak-keys", "mix-ups", "plateau", "welcome-back"] });
  add("weak-pairs", { ...CLEAN, keys: { slow: { th: 320, ou: 320 } } }, { kinds: ["improver"], has: ["weak-pairs"], lacks: everythingBut("weak-pairs"), first: "weak-pairs" });
  add("weak-keys", { ...CLEAN, keys: { weak: WEAK } }, { kinds: ["improver"], has: ["weak-keys"], lacks: everythingBut("weak-keys"), first: "weak-keys" });

  /* Words that must never reach a summary. */
  const M1 = "ZEBRAQUARTZ", M2 = "OXJUMPVELD";
  add("markers", {
    ...IMPROVER, keys: { weak: WEAK, slow: { th: 320, ou: 320 } }, mix: MIX, profileName: M1,
    at: (i) => (i % 5 === 0 ? { mode: i % 10 === 0 ? M2 : "book" } : null),
    plant(p) {
      p.missedWords = { [M1]: 5, [M2 + "s"]: 3 };
      p.slowWords = { [M2]: 4, [M1.toLowerCase()]: 2 };
      p.typedInstead[M1] = { x: 9 };
      p.typedInstead.r = { ...(p.typedInstead.r || {}), [M2]: 9 };
      p.customTexts = [{ id: "c1", title: M1, body: `${M2} ${M1} ${M2}` }];
      p.works = { [M2]: { title: M1, words: 40 } };
      p.bookProgress = { [M1]: { page: 3 } };
      p.corpusProgress = { [M2]: { done: 1 } };
      p.sessions.forEach((s, i) => { if (i % 3 === 0) { s.lang = M2; s.link = { kind: "book", id: M1 }; } });
    },
  }, { kinds: ["improver"], has: ["mistakes-cost", "weak-keys", "weak-pairs", "mix-ups"], first: "mistakes-cost" });

  for (const h of H) if (h.name in PLANS) h.expect.plan = PLANS[h.name];
  return H;
}

export const markers = ["ZEBRAQUARTZ", "OXJUMPVELD"];

/* ── The plans (C2) ────────────────────────────────────────────────── */

/* The step ids the rules of plans/coach.md, section 4 ("The week's
   plan") give each history, in order; null where there is no plan. */
export const PLANS = {
  "new-3": null,
  "new-9": null,
  "learner-37": ["review", "next-lesson", "drill-keys"],
  "learner-letters": ["letters"],
  "improver-mistakes": ["drill-keys", "test-accuracy", "quote"],
  "fast-flat": ["sprints", "quote"],
  "returning-34": ["test-60"],
  "layout-colemak": ["letters"],
  phone: ["mix-ups", "test-accuracy", "quote"],
  "bursts-15": ["test-accuracy", "quote"],
  "late-mistakes": ["test-30", "quote"],
  fades: ["test-60", "stamina"],
  "fades-late": ["test-30", "quote"],
  "quarters-steady": ["test-60", "quote"],
  "quarters-few": ["test-60", "quote"],
  "quarters-eight": ["test-60", "stamina"],
  "notice-late": ["test-60", "quote"],
  "notice-few": ["test-60", "quote"],
  "notice-fixing": ["test-60", "quote"],
  "late-near": ["test-60", "quote"],
  "mix-ups": ["mix-ups", "test-60", "quote"],
  "mix-ups-near": ["test-60", "quote"],
  "gap-near": ["test-60", "quote"],
  "kind-swapped": ["drill-pairs", "test-60", "quote"],
  unsteady: ["slow-words", "test-60", "quote"],
  rising: ["test-60", "quote"],
  slipping: ["test-60", "quote"],
  "plateau-costs": ["test-accuracy", "quote"],
  "few-days": ["test-60", "quote"],
  "mode-gap": ["test-60", "punctuation"],
  fatigue: ["test-60", "stamina"],
  hesitation: ["letters", "test-60", "quote"],
  "weak-pairs": ["drill-pairs", "test-60", "quote"],
  "weak-keys": ["drill-keys", "test-60", "quote"],
  markers: ["drill-keys", "test-accuracy", "quote"],
};

/* One saved run as the recorder writes it (engine/session-recorder.js):
   a 60-second test at 54 wpm unless `over` says otherwise. `at` is an
   ISO string or a number of milliseconds. */
let runSeq = 0;
export function runRecord(at, over = {}) {
  const t = typeof at === "number" ? new Date(at).toISOString() : at;
  return {
    id: `s_plan_${++runSeq}`, at: t, mode: "time", duration: 60,
    wpm: 54, raw: 56, acc: 93.8, cons: 80, chars: 270, correctChars: 255, errors: 15,
    lang: "en-1k", layout: "qwerty", suspect: false, ms: 60000, ...over,
  };
}
