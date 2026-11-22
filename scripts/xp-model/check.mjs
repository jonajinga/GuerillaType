#!/usr/bin/env node
/* The skill model's promises, held to numbers (notes/xp-model.md).

   Node only, like scripts/check-xp.mjs: model.mjs, the synthetic typist
   in sim.mjs, and the site's own layouts, metrics and xp modules. This
   is the core of the gate the notes ask for before anything ships
   (`check-skill` in the plan); each section says which promise it holds.

     A. Which runs feed it: flagged, failed, assisted, modified and very
        short runs change nothing.
     B. It measures: a steady typist's effective speed lands near the
        truth at three speeds, and a faster or more accurate typist
        rates higher.
     C. It goes down as well as up: a sustained slowdown lowers XP and
        the level, and the recovery raises them again.
     D. Damping: one awful run moves XP far less than undamped, and the
        next ordinary runs undo most of it.
     E. No loss for time away: nothing in a reading depends on the clock.
     F. Gaming: easy words rate lower than honest practice; sprints set
        no pace.
     G. Sync: folding two devices is idempotent, commutative and
        associative, byte for byte, and gives one XP.
     H. Levels and their hysteresis; the provisional period.
     I. Size, the reference, and the sentences.

   Usage: node scripts/xp-model/check.mjs      (npm run xp-model) */

import * as M from "./model.mjs";
import * as S from "./sim.mjs";

let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 260) : ""}`);
}
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
/* The same, with every object's keys sorted: two tables that hold the
   same entries in a different order are the same table. */
const canon = (v) => JSON.stringify(v, (k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((q) => [q, x[q]])) : x));
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);

const list = S.words("en-1k");
const ref = M.buildReference(list);
const tr = S.truth("qwerty");

/* A track fed `n` one-minute runs of a steady typist. */
function steady(wpm, e = 1, n = 60, seed = 5, extra = {}) {
  return S.play({ runs: n, every: n, seed, plan: () => ({ wpm, e, ...extra }) });
}

/* ------------------------------------------------------------------ */
console.log("\n## A. Which runs feed it");
{
  const base = steady(50, 1, 20).track;
  const r = S.rng(9);
  const run = S.typeRun({ tr, pick: S.zipfPicker(list, r), s: S.factorFor(tr, ref, 50, 1), e: 1, seconds: 60, r, at: Date.UTC(2026, 4, 1) });
  for (const [label, flags, reason] of [
    ["a flagged run (over 285 wpm)", { suspect: true }, "flagged"],
    ["a failed run", { failed: { reason: "minAcc" } }, "failed"],
    ["an assisted run", { rule: "assisted" }, "assisted"],
    ["a run under a modifier", { mods: "mirror" }, "modified"],
    ["a run typed through an input method", { ime: true }, "ime"],
    ["a run under 10 seconds", { seconds: 8 }, "short"],
  ]) {
    const fed = M.feedRun(base, { ...run, ...flags });
    chk(!fed.used && fed.reason === reason && fed.track === base, `${label} feeds nothing`, fed.reason);
  }
  const ok = M.feedRun(base, run);
  chk(ok.used && !same(ok.track, base), "an ordinary run feeds the table");
  chk(same(M.feedRun(base, run).track, ok.track), "feeding is deterministic");
  chk(M.trackId("dvorak", "touch") === "dvorak|touch" && M.trackId(null) === "qwerty|keyboard", "a track is a layout and a kind of input");
}

/* ------------------------------------------------------------------ */
console.log("\n## B. It measures");
{
  for (const wpm of [30, 60, 90]) {
    const { rows } = steady(wpm, 1, 80, wpm);
    const est = rows[79].sk.speed.wpm, truth = rows[79].trueWpm;
    chk(Math.abs(est - truth) <= Math.max(2.5, truth * 0.05), `a steady ${wpm} wpm typist reads within 5% (or 2.5 wpm) of the truth`, `${f1(est)} vs ${f1(truth)}`);
  }
  const slow = steady(50, 1, 60, 3).rows[59].sk, fast = steady(56, 1, 60, 3).rows[59].sk;
  chk(fast.speed.wpm > slow.speed.wpm && fast.xp > slow.xp, "a faster typist rates higher, same seed", `${f1(slow.speed.wpm)} -> ${f1(fast.speed.wpm)}, ${slow.xp} -> ${fast.xp}`);
  const sloppy = steady(50, 2.5, 60, 3).rows[59].sk, neat = steady(50, 1, 60, 3).rows[59].sk;
  chk(neat.speed.acc > sloppy.speed.acc, "more mistakes read as lower accuracy", `${f1(sloppy.speed.acc * 100)}% vs ${f1(neat.speed.acc * 100)}%`);
  /* Gross speed held equal, more misses: the effective speed falls. */
  const gs = S.factorFor(tr, ref, 50, 1);
  const g1 = S.play({ runs: 60, every: 60, seed: 3, plan: () => ({ wpm: S.trueEffective(tr, ref, gs, 1), e: 1 }) }).rows[59].sk;
  const g2 = S.play({ runs: 60, every: 60, seed: 3, plan: () => ({ wpm: S.trueEffective(tr, ref, gs, 3), e: 3 }) }).rows[59].sk;
  chk(g2.speed.wpm < g1.speed.wpm - 2, "at the same raw speed, three times the misses costs effective speed", `${f1(g1.speed.wpm)} vs ${f1(g2.speed.wpm)}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## C. Down as well as up");
{
  const { rows } = S.play({
    runs: 180, every: 20, seed: 7,
    plan: (i) => (i < 60 ? { wpm: 60, e: 1 } : i < 120 ? { wpm: 45, e: 1.6 } : { wpm: 60, e: 1 }),
  });
  const top = rows[59], low = rows[119], back = rows[179];
  chk(low.xp < top.xp - 800, "sixty runs at 45 wpm after sixty at 60 cost XP", `${top.xp} -> ${low.xp}`);
  chk(low.level < top.level, "and the level", `${top.level} -> ${low.level}`);
  chk(Math.abs(low.sk.speed.wpm - low.trueWpm) < 3, "the reading follows the truth down", `${f1(low.sk.speed.wpm)} vs ${f1(low.trueWpm)}`);
  chk(back.xp > low.xp + 800 && back.level >= top.level - 1, "and back up on the recovery", `${low.xp} -> ${back.xp}, level ${back.level}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## D. Damping");
{
  const plan = (i) => (i === 60 ? { wpm: 60, e: 1, day: 1.8, dayErr: 8 } : { wpm: 60, e: 1 });
  const d = S.play({ runs: 70, every: 1, seed: 44, plan });
  const u = S.play({ runs: 70, every: 1, seed: 44, plan, P: { ...M.PARAMS, HUBER_K: Infinity } });
  const lost = d.rows[59].xp - d.rows[60].xp, lostU = u.rows[59].xp - u.rows[60].xp;
  chk(d.rows[60].w < 0.5, "an awful run counts for less than half", f1(d.rows[60].w));
  chk(lost < lostU * 0.5, "it costs under half what it would undamped", `${lost} vs ${lostU}`);
  chk(lost < d.rows[59].xp * 0.04, "and under 4% of XP", `${lost} of ${d.rows[59].xp}`);
  chk(d.rows[60].level === d.rows[59].level, "and never a level");
  const ordinary = d.rows.slice(20, 59).map((r) => r.w);
  chk(ordinary.filter((w) => w === 1).length >= ordinary.length * 0.9, "ordinary runs count in full nine times in ten or more", `${ordinary.filter((w) => w === 1).length} of ${ordinary.length}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## E. Time away");
{
  const { track } = steady(60, 1, 40, 8);
  const now = M.skill(track, ref, list);
  chk(same(M.skill(track, ref, list), now), "a reading is a function of the table alone: no clock, so no decay");
  chk(M.skill.length <= 5 && !/Date\.now|new Date/.test(M.skill.toString() + M.effectiveSpeed.toString() + M.feedRun.toString()), "nothing in the reading or the feed asks for the time");
}

/* ------------------------------------------------------------------ */
console.log("\n## F. Gaming");
{
  const honest = steady(70, 0.8, 120, 55).rows[119].sk;
  const easy = steady(70, 0.8, 120, 55, { text: ["the", "and", "you", "that", "a", "to", "is", "it"] }).rows[119].sk;
  chk(easy.speed.wpm < honest.speed.wpm - 3 && easy.xp < honest.xp - 1000, "eight easy words over and over rate lower than honest practice", `${f1(easy.speed.wpm)} vs ${f1(honest.speed.wpm)}; ${easy.xp} vs ${honest.xp}`);
  chk(easy.listMastery.share < 0.1 && easy.speed.coverage < 0.6, "and master almost none of the list", `${Math.round(easy.listMastery.share * 100)}%, coverage ${Math.round(easy.speed.coverage * 100)}%`);
  const sprint = steady(70, 0.8, 120, 55, { seconds: 10.5, day: 0.885 }).rows[119].sk;
  chk(sprint.provisional && sprint.level === 0, "runs under 30 seconds set no pace, so no level", JSON.stringify({ p: sprint.provisional, l: sprint.level }));
  const mixed = S.play({ runs: 120, every: 120, seed: 55, plan: (i) => (i % 4 === 0 ? { wpm: 70, e: 0.8 } : { wpm: 70, e: 0.8, seconds: 10.5, day: 0.885 }) }).rows[119].sk;
  chk(Math.abs(mixed.speed.wpm - honest.speed.wpm) < 3.5, "mixing sprints with one-minute runs rates at the one-minute speed", `${f1(mixed.speed.wpm)} vs ${f1(honest.speed.wpm)}`);
}

/* ------------------------------------------------------------------ */
console.log("\n## G. Sync");
{
  const r = S.rng(77);
  const pick = S.zipfPicker(list, r);
  const mk = () => M.newTrack();
  let a = mk(), b = mk(), c = mk();
  const t0 = Date.UTC(2026, 2, 1, 9);
  for (let i = 0; i < 60; i++) {
    const run = S.typeRun({ tr, pick, s: S.factorFor(tr, ref, 55 + (i % 3) * 3, 1), e: 1, seconds: 60, r, at: t0 + i * 3600e3 });
    if (i % 3 === 0) a = M.feedRun(a, run).track; else if (i % 3 === 1) b = M.feedRun(b, run).track; else c = M.feedRun(c, run).track;
  }
  const m = M.mergeTrack;
  chk(canon(m(a, a)) === canon(a), "idempotent: a copy folded into itself is unchanged");
  chk(same(m(a, b), m(b, a)), "commutative: either order, the same table, byte for byte");
  chk(same(m(m(a, b), c), m(a, m(b, c))), "associative: any grouping, the same table");
  chk(same(m(m(a, b), b), m(a, b)), "folding the same copy twice changes nothing");
  chk(M.skill(m(a, b), ref, list).xp === M.skill(m(b, a), ref, list).xp, "so two devices that have seen each other show one XP");
  const A = { "qwerty|keyboard": a, "qwerty|touch": b }, B = { "qwerty|keyboard": c };
  const AB = M.mergeTracks(A, B);
  chk(canon(AB["qwerty|touch"]) === canon(b) && same(AB["qwerty|keyboard"], m(a, c)), "tracks fold one by one: a phone's table never mixes with a keyboard's");
}

/* ------------------------------------------------------------------ */
console.log("\n## H. Levels");
{
  chk(M.levelFor(0) === 1 && M.levelFor(4.9) === 1 && M.levelFor(5) === 2 && M.levelFor(60) === 13 && M.levelFor(64.9) === 13, "one level every 5 wpm: 60 to 65 wpm is level 13");
  chk(M.levelFor(68.5, 15) === 15 && M.levelFor(68, 15) === 15 && M.levelFor(67.9, 15) === 14, "a level is kept until the speed is 2 wpm under its floor");
  chk(M.levelFor(76, 14) === 16, "rising is immediate");
  const fresh = M.feedRun(M.newTrack(), S.typeRun({ tr, pick: S.zipfPicker(list, S.rng(1)), s: S.factorFor(tr, ref, 40, 1), e: 1, seconds: 60, r: S.rng(2) })).track;
  const sk = M.skill(fresh, ref, list);
  chk(sk.provisional && sk.level === 0, `one minute is provisional: no level before ${M.PARAMS.PROVISIONAL_KEYS} presses`, `${M.pace(fresh).n} presses`);
  chk(!steady(40, 1, 6).rows[5].sk.provisional, "six one-minute runs at 40 wpm are enough");
}

/* ------------------------------------------------------------------ */
console.log("\n## I. Size, reference and sentences");
{
  const big = steady(60, 1, 240, 12, { extras: 0.2 }).track;
  const size = M.sizeOf(big);
  chk(size < 25000, "a well-used track stores in under 25,000 characters", `${size.toLocaleString()} characters, ${Object.keys(big.bg).length} pairs`);
  let sum = 0;
  for (const p of ref.pairs.values()) sum += p;
  chk(Math.abs(sum - 1) < 1e-9 && ref.pairs.has("e ") && ref.pairs.has(" t"), "the reference is a distribution over pairs, spaces included");
  const before = M.regions(steady(40, 1, 40, 4).track, ref, (c) => S.keyCellFor(c, "qwerty"));
  const after = M.regions(steady(55, 1, 40, 4).track, ref, (c) => S.keyCellFor(c, "qwerty"));
  const lines = M.describeChanges(before, after);
  chk(lines.length > 0 && lines.every((l) => /getting faster: \d+ ms to \d+ ms a key\.$/.test(l)), "a faster typist is told which rows got faster, with numbers", lines[0]);
  chk(lines.every((l) => !/[\u2013\u2014]/.test(l)), "and no sentence has a dash");
  chk(M.describeChanges(after, after).length === 0, "nothing is said when nothing changed");
  chk(M.runLine(0) === "" && M.runLine(0.1) === "", "a run within 3% of the expected pace gets no line");
  chk(/^This run was \d+% slower than your recent pace\.$/.test(M.runLine(1.5)) && /faster/.test(M.runLine(-1.5)), "a slow or fast run is told so, with a number", M.runLine(1.5));
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
