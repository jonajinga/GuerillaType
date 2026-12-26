/* The trial of the hand (plans/good-company.md, section 6).
 *
 * It types invented texts at every speed and in every manner, and
 * measures the shape of what comes out against the shape that the
 * published studies of typing describe. No person's run is read: the
 * texts are made here from a short list of plain words.
 *
 *   node notes/trials/good-company/trial.mjs
 *
 * It prints a table and ends with a failure if a check does not hold. */

import { type, at, pace, where, finishMs, plainBoard, MANNERS, seedOf } from "./typist.mjs";

const WORDS = "the of and to a in is it you that was for on are with as they be at one have this from or had by but what all were we when your can said there use each which do how their if will up other about out many then them so some would make like into time has look two more go see no way could my than first been who its now find long down day did get come made may water river morning garden quiet yellow window letter branch thunder question journey bright simple between because through another picture mountain remember together children important beautiful".split(" ");

function textOf(seed, words) {
  let h = seedOf("text" + seed);
  const out = [];
  for (let i = 0; i < words; i++) {
    h = (Math.imul(h ^ (h >>> 13), 0x5bd1e995) + i) >>> 0;
    out.push(WORDS[h % WORDS.length]);
  }
  return out.join(" ");
}

const mean = (a) => a.reduce((s, x) => s + x, 0) / a.length;
const median = (a) => { const b = [...a].sort((x, y) => x - y); return b[b.length >> 1]; };
const sd = (a) => { const m = mean(a); return Math.sqrt(mean(a.map((x) => (x - m) ** 2))); };
const fails = [];
const check = (name, ok, said) => { if (!ok) fails.push(name + ": " + said); return ok ? "yes" : "NO"; };

/* 1. The promised time is kept. */
const SPEEDS = [10, 15, 20, 30, 40, 52, 60, 80, 100, 120, 150];
const rows = [];
for (const wpm of SPEEDS) {
  const gapsAll = [];
  const cls = { other: [], same: [], finger: [] };
  let off = 0, accs = [], wrongs = 0, keys = 0, lag = [], firsts = [], inner = [], worst = 0;
  for (let s = 0; s < 60; s++) {
    const text = textOf(s, 50);
    const manner = Object.keys(MANNERS)[s % 6];
    const run = type(text, { wpm, manner, seed: s });
    const want = finishMs(text.length, wpm, manner, seedOf(text) ^ s);
    off = Math.max(off, Math.abs(run.ms - want));
    const net = (text.length / 5) / (run.ms / 60000);
    worst = Math.max(worst, Math.abs(net / wpm - 1));
    accs.push(run.acc); wrongs += run.wrong; keys += run.keys;
    let prevT = 0, prevKey = null;
    const g = [];
    for (const [t, kind, pos, good] of run.events) {
      if (kind === 0 && pos === good && pos > 1) {
        const gap = t - prevT;
        g.push(gap);
        const ch = text[pos - 1], before = text[pos - 2];
        const a = plainBoard(ch), b = plainBoard(before);
        if (ch !== " " && before !== " " && a && b) {
          if ((a.finger <= 4) !== (b.finger <= 4)) cls.other.push(gap);
          else if (a.finger !== b.finger) cls.same.push(gap);
          else if (ch !== before) cls.finger.push(gap);
          inner.push(gap);
        }
        if (before === " ") firsts.push(gap);
      }
      prevT = t;
    }
    gapsAll.push(...g);
    /* The pace of one stretch of ten keys against the next. */
    const w = [];
    for (let i = 0; i + 10 <= g.length; i += 10) w.push(mean(g.slice(i, i + 10)));
    const m = mean(w);
    let num = 0, den = 0;
    for (let i = 1; i < w.length; i++) { num += (w[i] - m) * (w[i - 1] - m); den += (w[i] - m) ** 2; }
    lag.push(den ? num / den : 0);
  }
  rows.push({
    wpm, gap: Math.round(mean(gapsAll)), med: Math.round(median(gapsAll)), cv: +(sd(gapsAll) / mean(gapsAll)).toFixed(2),
    other: Math.round(mean(cls.other)), same: Math.round(mean(cls.same)), finger: Math.round(mean(cls.finger)),
    first: +(mean(firsts) / mean(inner)).toFixed(2), acc: +(mean(accs) * 100).toFixed(1), lag: +mean(lag).toFixed(2),
    off, worst: +(worst * 100).toFixed(1),
  });
}
console.table(rows);

const fast = rows.filter((r) => r.wpm >= 60), slow = rows.filter((r) => r.wpm <= 20);
console.log("The time promised is the time taken, to the millisecond:", check("time", rows.every((r) => r.off <= 1), "off by more than one"));
console.log("The speed on the label is the speed typed, within 3.5 percent:", check("label", rows.every((r) => r.worst <= 3.5), "a label off"));
console.log("Gaps lean right, the middle below the mean, at every speed:", check("skew", rows.every((r) => r.med < r.gap), "not skewed"));
console.log("A practiced hand: the other hand is quickest, then another finger, then the same finger:", check("pairs", fast.every((r) => r.other < r.same && r.same < r.finger), "order broken"));
console.log("A new hand shows less of that order than a practiced one:", check("new", (slow[0].finger / slow[0].other) < (fast[fast.length - 1].finger / fast[fast.length - 1].other), "no less"));
console.log("A word's first key waits longer than the keys inside it:", check("first", rows.every((r) => r.first > 1.1), "no wait"));
console.log("A practiced hand is evener than a new one:", check("even", fast[fast.length - 1].cv < slow[0].cv, "no evener"));
console.log("Pace wanders: a quick stretch of ten keys is followed by a quick one more often than not:", check("wander", rows.every((r) => r.lag > 0.02 && r.lag < 0.6), "no wander"));
console.log("Between 90 and 99.7 keys in a hundred are right:", check("care", rows.every((r) => r.acc >= 90 && r.acc <= 99.7), "accuracy out of range"));

/* 2. The same inputs give the same timeline; another seed, another. */
const t1 = textOf(7, 40);
const a = JSON.stringify(type(t1, { wpm: 47, manner: "quick", seed: 3 }).events);
const b = JSON.stringify(type(t1, { wpm: 47, manner: "quick", seed: 3 }).events);
const c = JSON.stringify(type(t1, { wpm: 47, manner: "quick", seed: 4 }).events);
console.log("The same text and seed, the same timeline:", check("same", a === b, "differs"));
console.log("Another seed, another timeline:", check("other", a !== c, "the same"));
console.log("A sum of it, to hold against another machine:", seedOf(a).toString(16));

/* 3. A mended mistake never leaves a wrong letter standing at the end,
      and the cursor never runs backward past what is right. */
let sound = true;
for (let s = 0; s < 200; s++) {
  const text = textOf(s + 500, 30);
  const run = type(text, { wpm: 20 + (s % 14) * 10, manner: Object.keys(MANNERS)[s % 6], seed: s });
  const end = run.events[run.events.length - 1];
  if (end[2] !== text.length || end[3] !== text.length) sound = false;
  let t = -1;
  for (const ev of run.events) { if (ev[0] <= t || ev[3] > ev[2]) sound = false; t = ev[0]; }
  if (at(run.events, run.ms).good !== text.length) sound = false;
}
console.log("Every run ends with the whole text right, in order of time:", check("sound", sound, "a run ended wrong"));

/* 4. What is given out: a place five times a second, never a key. It
      ends where the keys end, never runs backward, and holds too few
      moments to be a log of the keys. */
let coarse = true;
for (let s = 0; s < 100; s++) {
  const text = textOf(s + 900, 30);
  const o = { wpm: 30 + (s % 12) * 10, manner: Object.keys(MANNERS)[s % 6], seed: s };
  const p = pace(text, o), keys = type(text, o);
  if (p.ms !== keys.ms || where(p.samples, p.ms).good !== text.length) coarse = false;
  let g = -1;
  for (let t = 0; t <= p.ms; t += 37) { const w = where(p.samples, t).good; if (w < g - 1e-9) coarse = false; g = w; }
  if (o.wpm >= 70 && p.samples.length >= keys.keys) coarse = false;
  if (p.samples.some((x) => x.length !== 3)) coarse = false;
}
console.log("What is given out is a place five times a second, in order, ending right:", check("coarse", coarse, "a pace went wrong"));

/* 5. What it costs. */
const long = textOf(99, 100);
const t0 = performance.now();
let bytes = 0;
for (let i = 0; i < 400; i++) bytes = type(long, { wpm: 60, manner: "lead", seed: i }).events.length;
const each = (performance.now() - t0) / 400;
console.log(`A hundred words: ${each.toFixed(3)} ms to make, ${bytes} events.`);
check("cost", each < 2, "over 2 ms");

if (fails.length) { console.error("\nNot held:\n" + fails.join("\n")); process.exit(1); }
console.log("\nEvery check held.");
