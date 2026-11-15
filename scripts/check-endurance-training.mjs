#!/usr/bin/env node
/* check-endurance-training: endurance training's rules (release 40;
   plans/boards.md, P2 and P3; engine/endurance-training.js).

     A. The stamina plan (node only): seven steps from 5 minutes to 60,
        read from the endurance bests; a step is done by a run of its
        length or longer typed to its end; nothing has a date.
     B. Intervals and tempo runs (node only): the blocks fill the run,
        fast and easy in turn, the easy pace four fifths of the target;
        where a run stands after a given typing time; the line under the
        text.

   The page itself (P1, the Training group on /endurance/) is not built
   yet, so this gate has no browser half.

   Usage: node scripts/check-endurance-training.mjs */

import { STAMINA_STEPS, longestTyped, staminaPlan, stepHref, blocksOf, phaseAt, clockText, phaseLine } from "../src/assets/js/engine/endurance-training.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const MIN = 60000;

console.log("A. The stamina plan");
{
  chk(STAMINA_STEPS.join(",") === "5,10,15,20,30,45,60", "A. seven steps, 5, 10, 15, 20, 30, 45 and 60 minutes", STAMINA_STEPS);
  const none = staminaPlan({});
  chk(none.next === 0 && none.done === 0 && none.total === 7, "A. with no run typed to its end, the plan starts at 5 minutes", JSON.stringify(none).slice(0, 120));
  chk(staminaPlan(null).next === 0 && staminaPlan("x").next === 0, "A. no bests, or broken ones, start the plan");
  const b = { "t:600": { wpm: 70, acc: 96 }, "t:300": { wpm: 76, acc: 97 } };
  const p = staminaPlan(b);
  chk(p.done === 2 && p.next === 2 && p.steps[2].minutes === 15, "A. 10 minutes typed to its end opens 15 minutes", `${p.done} ${p.next}`);
  chk(staminaPlan({ "t:1800": { wpm: 70 } }).next === 5, "A. a longer run done counts for every shorter step");
  chk(staminaPlan({ "t:3600": { wpm: 60 } }).next === -1 && staminaPlan({ "t:86400": { wpm: 50 } }).done === 7, "A. an hour or more typed to its end completes the plan");
  chk(longestTyped({ "t:1800": { wpm: 0 }, "t:x": { wpm: 80 }, "q:9": { wpm: 80 } }) === 0, "A. a record with no speed, or not a timed length, counts for nothing");
  chk(!JSON.stringify(staminaPlan(b)).match(/"(at|date|day|week)"/), "A. no step carries a date or a day");
  chk(stepHref(p.steps[2]) === "/practice/?mode=time&duration=900&endurance=1", "A. a step opens a timed endurance run of its length", stepHref(p.steps[2]));
}

console.log("B. Intervals and tempo runs");
{
  const iv = blocksOf("intervals", 20 * MIN, 75);
  chk(iv.map((x) => x.kind[0]).join("") === "fefefefe" && iv.reduce((a, x) => a + x.ms, 0) === 20 * MIN, "B. 20 minutes of intervals: four fast blocks and four easy, filling the run", iv.map((x) => `${x.kind}:${x.ms / MIN}`).join(" "));
  chk(iv[0].ms === 2 * MIN && iv[1].ms === 3 * MIN, "B. a fast block is 2 minutes and an easy block 3");
  chk(iv[0].wpm === 75 && iv[1].wpm === 60, "B. the fast pace is the target, the easy pace four fifths of it", `${iv[0].wpm} ${iv[1].wpm}`);
  const odd = blocksOf("intervals", 6 * MIN, 50);
  chk(odd.length === 3 && odd[2].kind === "fast" && odd[2].ms === MIN, "B. the last block is cut to fit the run", odd.map((x) => x.ms / MIN).join(","));
  const tempo = blocksOf("tempo", 30 * MIN, 70);
  chk(tempo.length === 1 && tempo[0].kind === "tempo" && tempo[0].wpm === 70 && tempo[0].ms === 30 * MIN, "B. a tempo run is one block at the target speed");
  chk(blocksOf("other", MIN, 50).length === 0 && blocksOf("tempo", 0, 50).length === 0, "B. an unknown kind, or no time, has no blocks");
  const at = phaseAt(iv, 2 * MIN + 1700);
  chk(at && at.kind === "easy" && at.index === 1 && at.leftMs === 3 * MIN - 1700 && at.wpm === 60, "B. 2 minutes and a bit in, the run is in its first easy block", JSON.stringify(at));
  chk(phaseAt(iv, 0).kind === "fast" && phaseAt(iv, 20 * MIN) === null, "B. a run starts fast and has no block after its end");
  chk(clockText(80000) === "1:20" && clockText(79001) === "1:20" && clockText(500) === "0:01" && clockText(0) === "0:00", "B. the time left is minutes and seconds, rounded up");
  const fastAt = phaseAt(iv, 40000);
  chk(phaseLine(fastAt) === "Fast block, 1:20 left. Pace 75 wpm.", "B. the line under the text names the block, its time left and its pace", phaseLine(fastAt));
  chk(phaseLine(phaseAt(tempo, 10 * MIN), (w) => `${w * 5} cpm`) === "Tempo, 20:00 left. Pace 350 cpm.", "B. a tempo run's line, in the person's unit", phaseLine(phaseAt(tempo, 10 * MIN), (w) => `${w * 5} cpm`));
  chk(phaseLine(null) === "", "B. no block, no line");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
