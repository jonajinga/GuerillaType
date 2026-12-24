/* Plays the crew game's rules with scripted typists and prints the
   figures. Node only; no page loads it.

     node notes/boards/crew-game/sim.mjs [--runs=120] [--only=a,b,c,d,e,f,g]
          [--sizes=solo,2,4,8] [--speeds=0.85,1,1.15]

   Exits 1 when an invariant breaks. */

import { availableParallelism } from "node:os";
import { Worker, isMainThread, parentPort } from "node:worker_threads";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";
import { voyage, RULES } from "./crew-rules.js";
import * as words from "./crew-words.js";
import { mate, person, read, own, TEMPERS } from "./crew-mates.js";

const arg = (name, or) => (process.argv.find((a) => a.startsWith(`--${name}=`)) || "").split("=")[1] || or;
const RUNS = Number(arg("runs", 120));
const ONLY = arg("only", "a,b,c,d,e,f,g").split(",");
const PACES = arg("paces", "20,40,80,110").split(",").map(Number);
const SPEEDS = arg("speeds", "0.85,1,1.15").split(",").map(Number), SIZES = arg("sizes", "solo,2,4,8").split(",");
/* --tune='{"LIFT":3}' tries other figures without editing the rules. */
const TUNE = JSON.parse(arg("tune", "{}"));
const DT = 0.1, LONGEST = 1800;

const DECK = words.CONTROLS, HANDS = words.HANDS;

const broken = new Set();
const must = (ok, what) => { if (!ok) broken.add(what); };
for (const c of DECK) {
  must(!"sopt".includes(c.name[0]), `a control's name begins with s, o, p, or t: ${c.name}`);
  must(new Set(c.settings.map((w) => w[0])).size === c.settings.length, `two settings of ${c.name} share a first letter`);
  c.orders.forEach((o, i) => {
    must(/^[sopt]/i.test(o), `an order begins with another letter: ${o}`);
    const low = o.toLowerCase();
    must(c.name.split(" ").every((w) => low.includes(w)) && low.includes(c.settings[i]), `an order does not name its control and setting: ${o}`);
  });
}

const second = (c) => c.name.split(" ")[1];
const sharing = (p, q) => p.some((x) => q.some((y) => x !== y && second(x) === second(y)));
const LINE_KEYS = "caller,done,id,left,said,total", PANEL_KEYS = "at,name,rung,settings,typed";
function check(game, known) {
  const names = game.state.panels.flat().map((c) => c.name);
  must(new Set(names).size === names.length, "a control is on two panels");
  for (const panel of game.state.panels) {
    must(panel.every((c) => !"sopt".includes(c.name[0])), "a panel holds a name that begins like an order");
    must(new Set(panel.map((c) => c.name[0])).size === panel.length, "a panel breaks the first-letter rule");
  }
  const { panels, leg } = game.state;
  if (panels.length > 1) {
    if (leg >= 1) must(panels.some((p, i) => panels.some((q, j) => j > i && sharing(p, q))), "no near pair across panels");
    if (leg >= 2) must(panels.some((p) => sharing(p, p)), "no near pair on one panel");
  }
  for (let i = 0; i < panels.length; i++) {
    must(game.state.orders.filter((o) => o.caller === i && !o.called).length <= 1, "a seat holds two orders");
    must(game.state.orders.filter((o) => o.caller === i && o.called).length <= RULES.WAITING + 1, "too many calls wait");
    must(game.state.orders.filter((o) => o.holder === i).length <= RULES.AGAINST, "too many orders against a panel");
  }
  for (const o of game.state.orders) {
    if (known.has(o.id)) continue;
    known.add(o.id);
    must(o.setting !== o.control.at, "an order asks for the current setting");
  }
  for (let i = 0; i < game.state.panels.length; i++) {
    const v = game.view(i);
    must(v.line.length <= RULES.LINE_MOST[v.leg], "a line holds too many calls");
    const mine = game.state.orders.filter((o) => o.holder === i && o.caller !== i && (o.called || (game.state.calling === "open" && (o.typed || o.lost.size))));
    must(mine.every((o) => v.line.some((c) => c.id === o.id)), "a line lacks a call for its panel");
    must(v.strain >= 0 && v.strain <= 1, "strain is out of range");
    must(v.line.every((c) => Object.keys(c).sort().join() === LINE_KEYS), "a line tells more than it should");
    must(v.panel.every((c) => Object.keys(c).sort().join() === PANEL_KEYS), "a panel tells more than it should");
    must(!/"(holder|control|setting|decoy)":/.test(JSON.stringify(v)), "a view leaks the holder");
  }
}

/* crew: [{ temper, pace, game }] */
function run(crew, { seed, calling = "open", solo = false }) {
  const rand = mulberry32(seed);
  const seen = { legs: [], calls: 0, rings: 0, worked: 0, early: 0, play: 0, idle: crew.map(() => 0), keys: crew.map(() => 0), rang: [0, 0], unrang: [0, 0], messages: 0, rests: 0, byLeg: Array.from({ length: 5 }, () => ({ samples: 0, line: 0, most: 0, things: 0, play: 0, idle: crew.map(() => 0) })) };
  let from = 0;
  const sent = crew.map(() => -9), pending = crew.map(() => false);
  const send = (seat) => {
    if (game.state.t - sent[seat] < 0.7) { pending[seat] = true; return; }
    sent[seat] = game.state.t; pending[seat] = false; seen.messages++;
  };
  const game = voyage({
    seats: crew.map((c) => ({ pace: c.pace, game: !!c.game })), deck: DECK, hands: HANDS, calling, solo, rand, tune: TUNE,
    on(name, d) {
      if (name === "call-done") seen.calls++;
      if (name === "ring") seen.rings++;
      if (name === "worked") {
        seen.messages++;
        const o = d.order, into = o.rang ? seen.rang : seen.unrang;
        if (!o.decoy) { seen.worked++; if (d.early) seen.early++; if (o.first !== undefined) { into[0] += game.state.t - o.first; into[1]++; } }
      }
      if (name === "changed") seen.messages++;
      if (name === "leg-made") { seen.legs.push(game.state.t - from); seen.rests += RULES.REST; }
      if (name === "leg-start") from = game.state.t;
    },
  });
  const mates = crew.map((c, i) => mate(c.temper, { rand: mulberry32(seed * 31 + i + 1), calling }));
  const counted = { ...game, key(seat, ch) {
    seen.keys[seat]++;
    const calling_ = game.state.orders.find((o) => o.caller === seat && !o.called);
    const word = game.state.hands && !game.state.hands.seats[seat].landed;
    const result = game.key(seat, ch);
    if (word && result === "done") seen.messages++;
    else if (calling_ && (calling_.typed || calling_.lost.size) && game.view(seat).target?.kind !== "control") {
      if (calling_.first === undefined) calling_.first = game.state.t;
      send(seat);
    }
    return result;
  } };
  const known = new Set();
  for (let step = 0; !game.state.over && step < LONGEST / DT; step++) {
    game.step(DT);
    for (let i = 0; i < crew.length; i++) if (pending[i]) send(i);
    /* The invariants are dear, so they are looked at every two seconds. */
    if (step % 20 === 0) check(game, known);
    else for (const o of game.state.orders) if (!known.has(o.id)) { known.add(o.id); must(o.setting !== o.control.at, "an order asks for the current setting"); }
    if (!game.state.over && !game.state.rest && step % 5 === 0) {
      seen.play += DT * 5;
      for (let i = 0; i < crew.length; i++) {
        const v = game.view(i);
        const L = seen.byLeg[game.state.leg];
        L.samples++;
        L.play += DT * 5 / crew.length;
        L.line += v.line.length;
        L.most = Math.max(L.most, v.line.length);
        L.things += v.line.length + (v.order ? 1 : 0) + v.waiting.length + v.panel.filter((c) => c.rung >= 0).length;
        const busy = v.order || v.panel.some((c) => c.rung >= 0 && c.rung !== c.at) || read(v, crew[i].temper.infers).length || own(v, calling).length || (v.hands && !v.hands.landed);
        if (!busy) { seen.idle[i] += DT * 5; L.idle[i] += DT * 5; }
      }
    }
    /* Who types first changes each step, so no seat is always ahead. */
    for (let i = 0; i < mates.length; i++) { const seat = (i + step) % mates.length; mates[seat].step(DT, counted, seat); }
  }
  must(game.state.over, "a run never ended");
  return { ...seen, made: game.state.over === "made", tally: game.state.tally, seconds: game.state.t + seen.rests };
}
/* A cell's runs are shared between this machine's cores. */
if (!isMainThread) {
  parentPort.on("message", ({ crew, opts, seeds }) => parentPort.postMessage({ runs: seeds.map((seed) => run(crew, { ...opts, seed })), broken: [...broken] }));
  await new Promise(() => {});
}
const pool = Array.from({ length: availableParallelism() }, () => new Worker(new URL(import.meta.url), { argv: process.argv.slice(2) }));
async function cell(crew, opts) {
  const seeds = Array.from({ length: RUNS }, (_, i) => 1000 + i);
  const parts = await Promise.all(pool.map((w, k) => new Promise((done, fail) => {
    w.once("error", fail);
    w.once("message", (m) => { w.off("error", fail); done(m); });
    w.postMessage({ crew, opts, seeds: seeds.filter((_, i) => i % pool.length === k) });
  })));
  for (const p of parts) for (const what of p.broken) broken.add(what);
  return parts.flatMap((p) => p.runs);
}
const sum = (list, f) => list.reduce((a, x) => a + f(x), 0);
const mean = (list, f) => (list.length ? sum(list, f) / list.length : 0);
const pct = (x) => `${Math.round(x * 100)}%`;
function table(rows) {
  const wide = rows[0].map((_, i) => Math.max(...rows.map((r) => String(r[i]).length)));
  for (const r of rows) console.log(r.map((v, i) => (i ? String(v).padStart(wide[i]) : String(v).padEnd(wide[i]))).join("  "));
}

const PACE = 40;
const human = (wpm, pace = wpm, slip = 30) => ({ temper: person(wpm, slip), pace });
const played = (pace) => ({ temper: { ...TEMPERS.steady, wpm: pace }, pace, game: true });

if (ONLY.includes("a")) {
  console.log(`\n(a) Pace ${PACE}, open calling, ${RUNS} runs a cell`);
  const rows = [["crew", "speed", "leg 1", "leg 2", "leg 3", "all 5", "s a leg", "legs 1-3 min", "most idle seat"]];
  for (const name of SIZES) {
    const solo = name === "solo", size = solo ? 4 : Number(name), label = solo ? "1 and 3 game" : `${size} people`;
    for (const factor of SPEEDS) {
      const crew = Array.from({ length: size }, (_, i) => (solo && i ? played(PACE) : human(PACE * factor, PACE)));
      const runs = await cell(crew, { solo: !!solo });
      const reach = (leg) => pct(mean(runs, (r) => (r.legs.length >= leg ? 1 : 0)));
      const all = runs.flatMap((r) => r.legs), three = runs.filter((r) => r.legs.length >= 3);
      rows.push([label, factor.toFixed(2), reach(1), reach(2), reach(3), reach(5), Math.round(mean(all, (x) => x)), (mean(three, (r) => r.legs[0] + r.legs[1] + r.legs[2] + 2 * RULES.REST) / 60).toFixed(1), pct(Math.max(...crew.map((_, i) => sum(runs, (r) => r.idle[i]) / sum(runs, (r) => r.play))))]);
    }
  }
  table(rows);
}
async function mixed(title, pace) {
  console.log(`\n${title}, ${RUNS} runs a cell`);
  for (const calling of ["open", "direct"]) {
    const runs = await cell([25, 50, 90].map((w) => human(w, pace || w)), { calling });
    console.log(`${calling}: made ${pct(mean(runs, (r) => (r.made ? 1 : 0)))}, legs ${mean(runs, (r) => r.legs.length).toFixed(1)}, worked early ${pct(sum(runs, (r) => r.early) / sum(runs, (r) => r.worked))}`);
    const rows = [["  seat", "pace", "idle", "keys a min", "worked", "missed", "score"]];
    [25, 50, 90].forEach((w, i) => {
      rows.push([`  ${w} wpm`, pace || w, pct(sum(runs, (r) => r.idle[i]) / sum(runs, (r) => r.play)), Math.round((sum(runs, (r) => r.keys[i]) * 60) / sum(runs, (r) => r.play)),
        mean(runs, (r) => r.tally[i].worked).toFixed(1), mean(runs, (r) => r.tally[i].missed).toFixed(1), Math.round(mean(runs, (r) => r.tally[i].score))]);
    });
    table(rows);
  }
}
if (ONLY.includes("b")) await mixed("(b) Mixed crew, each at their own pace", null);
if (ONLY.includes("c")) await mixed("(c) Mixed crew, every seat at pace 50", 50);
if (ONLY.includes("d")) {
  console.log(`\n(d) Four people at pace ${PACE}, open calling, ${RUNS} runs a cell`);
  const rows = [["slips", "all 5", "legs", "calls that rang", "s to worked, rang", "not rang", "worked early"]];
  for (const one of [15, 25, 40]) {
    const runs = await cell(Array.from({ length: 4 }, () => human(PACE, PACE, one)), {});
    const secs = (k) => (sum(runs, (r) => r[k][0]) / sum(runs, (r) => r[k][1])).toFixed(1);
    rows.push([`one in ${one}`, pct(mean(runs, (r) => (r.made ? 1 : 0))), mean(runs, (r) => r.legs.length).toFixed(1), pct(sum(runs, (r) => r.rings) / sum(runs, (r) => r.calls)), secs("rang"), secs("unrang"), pct(sum(runs, (r) => r.early) / sum(runs, (r) => r.worked))]);
  }
  table(rows);
}
if (ONLY.includes("e")) {
  console.log(`\n(e) A run at pace 50, open calling, ${RUNS} runs a cell (runs made only)`);
  const rows = [["crew", "seconds", "calls", "messages"]];
  for (const size of [4, 8]) {
    const runs = (await cell(Array.from({ length: size }, () => human(50, 50)), {})).filter((r) => r.made);
    rows.push([`${size} people`, Math.round(mean(runs, (r) => r.seconds)), Math.round(mean(runs, (r) => r.calls)), Math.round(mean(runs, (r) => r.messages))]);
  }
  table(rows);
}

if (ONLY.includes("f")) {
  console.log(`\n(f) By leg, typists at the pace, open calling, ${RUNS} runs a cell`);
  const rows = [["crew", "pace", "leg", "made", "line mean", "line most", "things to read", "most idle seat", "s a leg", "all 5"]];
  for (const name of SIZES.filter((x) => x !== "8" || process.argv.some((a) => a.startsWith("--sizes")))) {
    for (const pace of [20, 40, 80]) {
      const solo = name === "solo", size = solo ? 4 : Number(name);
      const crew = Array.from({ length: size }, (_, i) => (solo && i ? played(pace) : human(pace)));
      const runs = await cell(crew, { solo });
      const made = pct(mean(runs, (r) => (r.made ? 1 : 0)));
      for (let leg = 0; leg < 5; leg++) {
        const all = runs.map((r) => r.byLeg[leg]);
        const samples = sum(all, (L) => L.samples) || 1;
        const idle = Math.max(...crew.map((_, i) => sum(all, (L) => L.idle[i]) / (sum(all, (L) => L.play) || 1)));
        rows.push([solo ? "1 and 3 game" : `${size} people`, pace, leg + 1, pct(mean(runs, (r) => (r.legs.length > leg ? 1 : 0))), (sum(all, (L) => L.line) / samples).toFixed(1), Math.max(...all.map((L) => L.most)), (sum(all, (L) => L.things) / samples).toFixed(1), pct(idle), Math.round(mean(runs.filter((r) => r.legs.length > leg), (r) => r.legs[leg])), made]);
      }
    }
  }
  table(rows);
}

if (ONLY.includes("g")) {
  console.log(`\n(g) The ladder: all 5 legs at 0.85, 1, and 1.15 of the pace, open calling, ${RUNS} runs a cell`);
  const rows = [["crew", "pace", ...SPEEDS.map((x) => x.toFixed(2)), "s a leg"]];
  for (const name of SIZES) {
    const solo = name === "solo", size = solo ? 4 : Number(name);
    for (const pace of PACES) {
      const made = [];
      let leg = 0;
      for (const factor of SPEEDS) {
        const crew = Array.from({ length: size }, (_, i) => (solo && i ? played(pace) : human(pace * factor, pace)));
        const runs = await cell(crew, { solo });
        made.push(pct(mean(runs, (r) => (r.made ? 1 : 0))));
        if (factor === 1) leg = Math.round(mean(runs.flatMap((r) => r.legs), (x) => x));
      }
      rows.push([solo ? "1 and 3 game" : `${size} people`, pace, ...made, leg]);
    }
  }
  table(rows);
}

await Promise.all(pool.map((w) => w.terminate()));
if (broken.size) {
  console.error(`\nBroken:\n  ${[...broken].slice(0, 20).join("\n  ")}`);
  process.exit(1);
}
console.log("\nInvariants held.");
