#!/usr/bin/env node
/* The tables in notes/xp-model.md, section "What the prototype shows".

   Plays seven made-up histories through the model in model.mjs and
   through today's XP (the real engine/xp.js), and prints Markdown
   tables. Seeded: the same tables on every machine.

   Usage: node scripts/xp-model/simulate.mjs */

import * as M from "./model.mjs";
import * as S from "./sim.mjs";

const f0 = (x) => Math.round(x).toLocaleString("en-US");
const f1 = (x) => (Math.round(x * 10) / 10).toFixed(1);
const pct = (x) => `${Math.round(x * 100)}%`;
const signed = (x) => (x == null ? "" : x > 0 ? `+${f0(x)}` : x < 0 ? `-${f0(-x)}` : "0");
const out = [];
const say = (s = "") => out.push(s);

function table(head, rows) {
  say(`| ${head.join(" | ")} |`);
  say(`|${head.map(() => "---").join("|")}|`);
  for (const r of rows) say(`| ${r.join(" | ")} |`);
  say();
}
const mean = (a) => a.reduce((s, x) => s + x, 0) / (a.length || 1);

/* The usual columns, one row per reported run. `win` averages the runs'
   own speed over the window before the row, as the stats page's trend
   does, so the table can compare the model with the plain average. */
function trajectory(rows, win = 20) {
  const rep = rows.filter((r) => r.sk);
  table(
    ["Run", "Day", "True wpm", "Runs' wpm (last 20)", "Effective wpm", "Level", "XP", "Change", "Today's XP", "Today's level", "1k mastery", "Solid letters"],
    rep.map((r) => {
      const last = rows.slice(Math.max(0, r.i - win), r.i);
      return [r.i, r.day, f1(r.trueWpm), f1(mean(last.map((x) => x.runWpm))), `${f1(r.sk.speed.wpm)} ± ${f1(r.sk.speed.se)}`,
        r.level || "none yet", f0(r.xp), signed(r.gain), f0(r.oldXp), r.oldLevel, pct(r.sk.listMastery.share), `${r.sk.keyMastery.kinds.letters.solid} of ${r.sk.keyMastery.kinds.letters.of}`];
    }),
  );
}

/* ------------------------------------------------------------------ */
say("### A. A learner who improves");
say();
say("Four one-minute runs a day for 60 days (the first ten days, 30-second runs). True effective speed climbs from 18 to about 53 wpm, quickly at first. The right hand improves a little faster than the left. From run 120, one run in five has punctuation and numbers.");
say();
const A = S.play({
  runs: 240, every: 20, seed: 11, rightBias: 1.3,
  plan: (i) => ({ wpm: 55 - 37 * Math.exp(-i / 90), e: 1 + Math.exp(-i / 90), seconds: i < 40 ? 30 : 60, extras: i >= 120 && i % 5 === 0 ? 0.3 : 0 }),
});
trajectory(A.rows);
{
  const at = (n) => A.rows[n - 1].track;
  const reg = (t) => M.regions(t, A.ref, (c) => S.keyCellFor(c, "qwerty"));
  const lines = M.describeChanges(reg(at(120)), reg(at(240)), 3);
  const sk = A.rows[239].sk;
  say("What the stats page would say at run 240, comparing with run 120:");
  say();
  for (const l of lines) say(`- ${l}`);
  say(`- Mastery of English 1k: ${pct(sk.listMastery.share)} (${f0(sk.listMastery.mastered)} of ${f0(sk.listMastery.of)} words at ${M.PARAMS.TARGET_WPM} wpm and ${Math.round(M.PARAMS.WORD_ACC * 100)}% accuracy).`);
  const k = sk.keyMastery.kinds;
  say(`- Solid keys at ${M.PARAMS.TARGET_WPM} wpm: ${k.letters.solid} of ${k.letters.of} letters, ${k.digits.solid} of ${k.digits.of} digits, ${k.punctuation.solid} of ${k.punctuation.of} punctuation keys.`);
  say();
}

/* ------------------------------------------------------------------ */
say("### B. A typist on a plateau");
say();
say("Steady at 70 wpm with few mistakes, four runs a day for 60 days. Every run is scored, to show how much XP moves from one run to the next when nothing real changes.");
say();
const B = S.play({ runs: 240, every: 1, seed: 22, plan: () => ({ wpm: 70, e: 0.8 }) });
B.rows.forEach((r) => { r.sk = (r.i % 20 === 0) ? r.sk : null; });
{
  // Recompute the change against the row 20 runs earlier, for the table.
  let prev = null;
  for (const r of B.rows) if (r.sk) { r.gain = prev == null ? null : r.xp - prev; prev = r.xp; }
}
trajectory(B.rows);
{
  const gains = B.rows.slice(40).map((r, j) => B.rows[40 + j].xp - B.rows[39 + j].xp).map(Math.abs).sort((a, b) => a - b);
  const q = (p) => gains[Math.min(gains.length - 1, Math.floor(p * gains.length))];
  say(`From run 41 on, the XP change after one run: median ${f0(q(0.5))}, 90th percentile ${f0(q(0.9))}, largest ${f0(gains[gains.length - 1])}, on an XP of about ${f0(B.rows[239].xp)}. Today's XP for the same 240 runs: ${f0(B.rows[239].oldXp)}, level ${B.rows[239].oldLevel}, and still climbing at about ${f0((B.rows[239].oldXp - B.rows[199].oldXp) / 10)} a day.`);
  say();
}

/* ------------------------------------------------------------------ */
say("### C. A typist who regresses, then recovers");
say();
say("Steady at 60 wpm for 20 days; then over 20 days slows to 42 wpm with twice the mistakes (an injury, a new keyboard, time away from the desk); then recovers to 58 wpm over 20 days.");
say();
const C = S.play({
  runs: 240, every: 20, seed: 33,
  plan: (i) => {
    if (i < 80) return { wpm: 60, e: 1 };
    if (i < 160) { const x = (i - 80) / 80; return { wpm: 60 - 18 * x, e: 1 + 1 * x }; }
    const x = (i - 160) / 80; return { wpm: 42 + 16 * x, e: 2 - 1 * x };
  },
});
trajectory(C.rows);

/* ------------------------------------------------------------------ */
say("### D. One bad run, and three");
say();
say("Steady at 60 wpm. Run 61 is a disaster: half speed and eight times the mistakes (a cat on the keyboard, a phone call mid-run). In the second pair of columns, runs 61, 62 and 63 are all like that. \"Weight\" is how much the run counted (1 is fully); \"undamped\" is the same history with damping switched off.");
say();
{
  const bad1 = (i) => (i === 60 ? { wpm: 60, e: 1, day: 1.8, dayErr: 8 } : { wpm: 60, e: 1 });
  const bad3 = (i) => (i >= 60 && i <= 62 ? { wpm: 60, e: 1, day: 1.8, dayErr: 8 } : { wpm: 60, e: 1 });
  const noDamp = { ...M.PARAMS, HUBER_K: Infinity };
  const d1 = S.play({ runs: 70, every: 1, seed: 44, plan: bad1 });
  const d1u = S.play({ runs: 70, every: 1, seed: 44, plan: bad1, P: noDamp });
  const d3 = S.play({ runs: 70, every: 1, seed: 44, plan: bad3 });
  const d3u = S.play({ runs: 70, every: 1, seed: 44, plan: bad3, P: noDamp });
  const rows = [];
  for (let n = 59; n <= 68; n++) {
    const a = d1.rows[n - 1], au = d1u.rows[n - 1], b = d3.rows[n - 1], bu = d3u.rows[n - 1];
    rows.push([n, `${f0(a.runWpm)} wpm, ${f0(a.runAcc)}%`, f1(a.w), f0(a.xp), signed(a.gain), signed(au.gain), `${f0(b.runWpm)} wpm`, f1(b.w), f0(b.xp), signed(b.gain), signed(bu.gain), `${a.level} / ${b.level}`]);
  }
  table(["Run", "One bad run", "Weight", "XP", "Change", "Change, undamped", "Three bad runs", "Weight", "XP", "Change", "Change, undamped", "Level (one / three)"], rows);
  const lost1 = d1.rows[59].xp - d1.rows[60].xp, lost1u = d1u.rows[59].xp - d1u.rows[60].xp;
  const pctOf = (x, of) => `${(Math.round((x / of) * 1000) / 10).toFixed(1)}%`;
  say(`One bad run costs ${f0(lost1)} XP with damping (${pctOf(lost1, d1.rows[59].xp)} of the total) and ${f0(lost1u)} without; the next ordinary run wins most of it back. Three in a row cost ${f0(d3.rows[59].xp - d3.rows[62].xp)} with damping and ${f0(d3u.rows[59].xp - d3u.rows[62].xp)} without, and one level. Ordinary runs afterwards wander by about as much as they did before: the bad runs leave nothing behind but their small share of the window.`);
  say();
}

/* ------------------------------------------------------------------ */
say("### E. Gaming it");
say();
say("Four typists with the same true skill (70 wpm on real text), 240 runs each. The honest one types the English 1k list. The second types only eight easy words (the, and, you, that, a, to, is, it) over and over. The third types only 10-second sprints, 13% faster than they can sustain. The fourth types 10-second sprints too, but with the pace counted from runs of any length (the rule switched off), to show what the rule prevents.");
say();
{
  const easy = ["the", "and", "you", "that", "a", "to", "is", "it"];
  const honest = S.play({ runs: 240, every: 240, seed: 55, plan: () => ({ wpm: 70, e: 0.8 }) });
  const gamer = S.play({ runs: 240, every: 240, seed: 55, plan: () => ({ wpm: 70, e: 0.8, text: easy }) });
  const sprint = S.play({ runs: 240, every: 240, seed: 55, plan: () => ({ wpm: 70, e: 0.8, seconds: 10.5, day: 0.885 }) });
  const sprintAny = S.play({ runs: 240, every: 240, seed: 55, P: { ...M.PARAMS, PACE_MIN_SECONDS: 0 }, plan: () => ({ wpm: 70, e: 0.8, seconds: 10.5, day: 0.885 }) });
  const row = (name, x) => { const r = x.rows[239]; return [name, r.sk.provisional ? "not measured" : f1(r.sk.speed.wpm), pct(r.sk.speed.coverage), r.level || "none yet", r.sk.provisional ? "none yet" : f0(r.xp), r.sk.provisional ? "not measured" : pct(r.sk.listMastery.share), f0(r.oldXp), r.oldLevel, f1(mean(x.rows.map((q) => q.runWpm)))]; };
  table(["Typist", "Effective wpm", "Reference covered", "Level", "XP", "1k mastery", "Today's XP", "Today's level", "Their runs' average wpm"],
    [row("Honest, English 1k", honest), row("Eight easy words", gamer), row("10-second sprints", sprint), row("10-second sprints, no length rule", sprintAny)]);
  say("Typing only easy words shows a high speed on every run but earns a lower rating than honest practice: the keys and pairs it never types stay at the cautious guess, and its word list mastery stays near zero. Sprints teach the table which keys are hard but set no pace, so they earn no level until some runs of 30 seconds or more are typed; without that rule they would rate two levels above the typist's real one-minute speed. Today's XP pays the easy-word typist about as much as the honest one, and the sprinter far less, because it counts volume, not skill.");
  say();
}

/* ------------------------------------------------------------------ */
say("### F. Time away");
say();
say("Steady at 60 wpm for 30 days, then 60 days away, then back: rusty for the first dozen runs (30% slower at first, fading), then back to normal.");
say();
{
  const F = S.play({
    runs: 180, every: 1, seed: 66,
    plan: (i) => {
      if (i < 120) return { wpm: 60, e: 1 };
      const k = i - 120;
      return { wpm: 60, e: 1, day: 1 + 0.3 * Math.max(0, 1 - k / 12), gapDays: k === 0 ? 60 : 0 };
    },
  });
  const pick = [120, 121, 122, 123, 125, 128, 132, 140, 160, 180];
  table(["Run", "Day", "Run wpm", "Effective wpm", "Level", "XP", "Change since run 120", "Today's XP", "Today's level"],
    pick.map((n) => { const r = F.rows[n - 1]; return [n, r.day, f0(r.runWpm), f1(r.sk.speed.wpm), r.level, f0(r.xp), signed(r.xp - F.rows[119].xp), f0(r.oldXp), r.oldLevel]; }));
  say("Nothing moves during the 60 days away: the table is not touched by the clock. The first runs back are slower and cost some XP; it comes back as the speed does. The page would add \"Last measured 60 days ago\" beside the level until the first run back.");
  say();
}

/* ------------------------------------------------------------------ */
say("### G. Two devices");
say();
{
  const r = S.rng(77);
  const tr = S.truth("qwerty");
  const list = S.words("en-1k");
  const ref = M.buildReference(list);
  const pick = S.zipfPicker(list, r);
  let a = M.newTrack(), b = M.newTrack();
  const t0 = new Date(2026, 2, 1, 9).getTime();
  for (let i = 0; i < 120; i++) {
    const s = S.factorFor(tr, ref, i % 2 ? 62 : 58, 1);
    const run = S.typeRun({ tr, pick, s, e: 1, seconds: 60, r, at: t0 + i * 3600e3 });
    if (i % 3 === 0) b = M.feedRun(b, run).track; else a = M.feedRun(a, run).track;
  }
  const sk = (t) => M.skill(t, ref, list);
  const ab = M.mergeTrack(a, b), ba = M.mergeTrack(b, a), aba = M.mergeTrack(M.mergeTrack(a, b), a);
  table(["Copy", "Effective wpm", "XP", "Stored size"], [
    ["Laptop alone (80 runs)", f1(sk(a).speed.wpm), f0(sk(a).xp), `${f0(M.sizeOf(a))} characters`],
    ["Desktop alone (40 runs)", f1(sk(b).speed.wpm), f0(sk(b).xp), `${f0(M.sizeOf(b))} characters`],
    ["Laptop, then desktop folded in", f1(sk(ab).speed.wpm), f0(sk(ab).xp), `${f0(M.sizeOf(ab))} characters`],
    ["Desktop, then laptop folded in", f1(sk(ba).speed.wpm), f0(sk(ba).xp), `${f0(M.sizeOf(ba))} characters`],
    ["Folded twice", f1(sk(aba).speed.wpm), f0(sk(aba).xp), `${f0(M.sizeOf(aba))} characters`],
  ]);
  say(`The two orders and the double fold give the same table, byte for byte: ${JSON.stringify(ab) === JSON.stringify(ba) && JSON.stringify(ab) === JSON.stringify(aba) ? "yes" : "NO"}.`);
  say();
}

console.log(out.join("\n"));
