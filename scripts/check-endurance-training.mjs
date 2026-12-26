#!/usr/bin/env node
/* check-endurance-training: endurance training's rules (release 40;
   plans/boards.md, P2, P3 and P9; engine/endurance-training.js and
   engine/next-letter.js).

     A. The stamina plan (node only): seven steps from 5 minutes to 60,
        read from the endurance bests; a step is done by a run of its
        length or longer typed to its end; nothing has a date.
     B. Intervals and tempo runs (node only): the blocks fill the run,
        fast and easy in turn, the easy pace four fifths of the target;
        where a run stands after a given typing time; the line under the
        text.
     C. The next-unlock estimate (node only, P9): in lessons, given once
        there are five lessons to go on, from the rise per lesson of the
        open letters' lowest confidence; nothing with no rise.
     D. The readings in the training record (node only, P9): each
        lesson leaves one, the open letters' lowest confidence; a letter
        that opens starts them again; a record without any reads as
        before; they are kept to a dozen.
     E. Stats' Training report (node only, P8): each day with a lesson
        keeps one entry, the confidence of each letter judged; a letter
        that opens keeps them; a record without any reads as before;
        sixty days at most; the report's line, its three letters to
        pick, and its days in a range.

   Node only. The pages that draw these (P1, the Training group on
   /endurance/; P3, a training run's line under the text; P9's line on
   Learn and in the lesson summary) need a built site to be seen.

   Usage: node scripts/check-endurance-training.mjs */

import * as L from "../src/assets/js/engine/letters.js";
import { ESTIMATE_LESSONS, lessonsToNextLetter, nextLetterLine } from "../src/assets/js/engine/next-letter.js";
import { LENGTHS } from "../src/assets/js/pages/endurance-run.js";
import { trainingDays, trainingLine, weakestLetters, rangeFirstDay } from "../src/assets/js/stats/training-view.js";
import { STAMINA_STEPS, longestTyped, staminaPlan, stepHref, planValue, TRAIN_KINDS, TRAIN_SECS, trainKind, paceCharsAt, blocksOf, phaseAt, clockText, phaseLine } from "../src/assets/js/engine/endurance-training.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const MIN = 60000;

console.log("A. The stamina plan");
{
  chk(STAMINA_STEPS.join(",") === "5,10,15,20,30,45,60", "A. seven steps, 5, 10, 15, 20, 30, 45 and 60 minutes", STAMINA_STEPS);
  chk(STAMINA_STEPS.every((m) => LENGTHS.includes(m * 60)), "A. every step is a length an endurance run may have, so its record is kept", STAMINA_STEPS.filter((m) => !LENGTHS.includes(m * 60)));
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
  chk(planValue(none) === "Step 1 of 7" && planValue(p) === "Step 3 of 7" && planValue(staminaPlan({ "t:3600": { wpm: 60 } })) === "All 7 done", "A. where you stand, as the row's value on /endurance/ (P1)", `${planValue(none)} / ${planValue(p)}`);
}

console.log("B. Intervals and tempo runs");
{
  chk(TRAIN_KINDS.join(",") === "intervals,tempo" && trainKind("tempo") === "tempo" && trainKind("sprint") === "" && trainKind(undefined) === "", "B. ?train= is intervals or tempo, and nothing else");
  chk(LENGTHS.includes(TRAIN_SECS) && TRAIN_SECS === 1200, "B. a training run on /endurance/ is 20 minutes, a length a run may have");
  const pv = blocksOf("intervals", 10 * MIN, 60);
  chk(paceCharsAt(pv, 0) === 0 && paceCharsAt(pv, 2 * MIN) === 600 && paceCharsAt(pv, 5 * MIN) === 600 + 720, "B. the pace cursor goes at each block's speed: 300 characters a minute fast, 240 easy", `${paceCharsAt(pv, 2 * MIN)} ${paceCharsAt(pv, 5 * MIN)}`);
  chk(paceCharsAt(pv, 3 * MIN) === 840 && paceCharsAt(pv, 11 * MIN) === paceCharsAt(pv, 10 * MIN) + 240, "B. within a block it moves steadily, and past the last block it keeps that block's speed");
  chk(paceCharsAt(blocksOf("tempo", 20 * MIN, 50), 4 * MIN) === 1000 && paceCharsAt([], 60000) === 0, "B. a tempo run's pace cursor holds one speed");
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
  chk(phaseLine(fastAt) === "Fast block, 1:20 left. Pace 75 wpm.", "B. the line under the text names the block, its time left, and its pace", phaseLine(fastAt));
  chk(phaseLine(phaseAt(tempo, 10 * MIN), (w) => `${w * 5} cpm`) === "Tempo, 20:00 left. Pace 350 cpm.", "B. a tempo run's line, in the person's unit", phaseLine(phaseAt(tempo, 10 * MIN), (w) => `${w * 5} cpm`));
  chk(phaseLine(null) === "", "B. no block, no line");
}

console.log("C. The next-unlock estimate");
{
  chk(ESTIMATE_LESSONS === 5 && lessonsToNextLetter([0.5, 0.6, 0.7, 0.8]) === null, "C. under five lessons, no estimate");
  const est = lessonsToNextLetter([0.3, 0.4, 0.5, 0.6, 0.7]);
  chk(est === 3, "C. a rise of 0.1 a lesson from 0.7 leaves about 3 lessons", est);
  chk(lessonsToNextLetter([0.6, 0.6, 0.6, 0.6, 0.6]) === null && lessonsToNextLetter([0.8, 0.7, 0.6, 0.5, 0.4]) === null, "C. no rise, or a fall, gives no estimate");
  chk(lessonsToNextLetter([0.9, 0.95, 0.97, 0.99, 1]) === 1, "C. full confidence reads as about 1 lesson, never 0");
  chk(lessonsToNextLetter([null, null, 0.2, 0.4, 0.6]) === 3, "C. a letter not yet judged counts from 0 (a rise of 0.16 a lesson from 0.6)", lessonsToNextLetter([null, null, 0.2, 0.4, 0.6]));
  chk(lessonsToNextLetter([0.1, 0.12, 0.11, 0.13, 0.12, 0.14, 0.13, 0.15]) > 10, "C. a slow rise gives a long count, not a short guess", lessonsToNextLetter([0.1, 0.12, 0.11, 0.13, 0.12, 0.14, 0.13, 0.15]));
  chk(nextLetterLine(3) === "Next letter in about 3 lessons." && nextLetterLine(1) === "Next letter in about 1 lesson.", "C. the words, in lessons, one or many", nextLetterLine(3));
  chk(nextLetterLine(null) === "" && nextLetterLine(0) === "" && !/day/.test(nextLetterLine(4)), "C. no estimate, no words; never a day");
}

console.log("D. The readings in the training record");
{
  const NOW = "2026-11-15T01:00:00.000Z";
  const T = { wpm: 35, acc: 95 };
  const order = "etaoinshrdlu".split("");
  const fresh = L.newProgress(order, NOW);
  chk(!("r" in fresh) && !("r" in L.cleanProgress(fresh, order, NOW)), "D. a new record, cleaned, has no readings, as before");
  /* Slow presses (1 s each, 12 wpm): no letter is ready, so none opens. */
  const slow = (n) => fresh.open.split("").flatMap((c) => Array.from({ length: n }, () => ({ ch: c, ok: true, ms: 1000 })));
  let rec = fresh;
  for (let i = 0; i < 6; i++) rec = L.applyRun(rec, slow(10), order, T, NOW).rec;
  chk(Array.isArray(rec.r) && rec.r.length === 6, "D. six lessons leave six readings", JSON.stringify(rec.r));
  chk(rec.r[0] === 0 && rec.r[5] > 0 && rec.r[5] <= 1, "D. a reading is the lowest confidence of the open letters, 0 before they are judged", JSON.stringify(rec.r));
  chk(Math.round(L.lowestConfidence(rec, order, T) * 100) / 100 === rec.r[5], "D. the last reading is the record's lowest confidence now, in hundredths");
  const same = L.applyRun(rec, [], order, T, NOW).rec;
  chk(same.r.length === 6, "D. a lesson with no presses leaves no reading");
  const fast = fresh.open.split("").flatMap((c) => Array.from({ length: 30 }, () => ({ ch: c, ok: true, ms: 300 })));
  const opened = L.applyRun({ ...fresh, r: [0.2, 0.4, 0.6] }, fast, order, T, NOW);
  chk(opened.added === order[6] && !("r" in opened.rec), "D. a letter that opens starts the readings again", JSON.stringify(opened.rec.r));
  const many = L.cleanProgress({ ...fresh, r: Array.from({ length: 30 }, (_, i) => i / 30).concat(["x", 2, -1]) }, order, NOW);
  chk(many.r.length === L.READINGS_KEPT && many.r[many.r.length - 1] === 0 && many.r[many.r.length - 2] === 1, "D. cleaned, at most a dozen readings, each from 0 to 1", JSON.stringify(many.r));
  chk(lessonsToNextLetter(rec.r) === null || Number.isInteger(lessonsToNextLetter(rec.r)), "D. the estimate reads the record's readings", lessonsToNextLetter(rec.r));
}

console.log("E. Stats' Training report");
{
  const order = "etaoinshrd".split("");
  const tgt = { wpm: 35, acc: 95 };
  const fast = []; for (let i = 0; i < 30; i++) for (const c of "etaoin") fast.push({ ch: c, ok: true, ms: 400 });
  const day1 = L.applyRun(L.newProgress(order, "2026-11-10T09:00:00"), fast, order, tgt, "2026-11-10T09:00:00").rec;
  chk(Array.isArray(day1.d) && day1.d.length === 1 && day1.d[0][0] === "2026-11-10" && day1.d[0][1] === "etaoin" && day1.d[0][2].every((v) => v === 86), "E. a lesson keeps the day's entry: its letters judged and their confidence, in hundredths", JSON.stringify(day1.d));
  const again = L.applyRun(day1, fast, order, tgt, "2026-11-10T18:00:00").rec;
  chk(again.d.length === 1, "E. a second lesson the same day replaces the day's entry");
  const day2 = L.applyRun(again, fast, order, tgt, "2026-11-12T09:00:00").rec;
  chk(day2.d.length === 2 && day2.d[1][0] === "2026-11-12", "E. another day adds one, oldest first", day2.d.map((e) => e[0]).join(","));
  chk(!("d" in L.cleanProgress({ open: "etaoin", keys: {} }, order)) && JSON.stringify(L.cleanProgress(day2, order).d) === JSON.stringify(day2.d), "E. a record without days reads as before, and one with them keeps them");
  const many = Array.from({ length: 70 }, (_, i) => [L.dayOf(new Date(2026, 0, 1 + i, 12).toISOString()), "et", [10, 20]]);
  chk(L.cleanDays(many).length === L.DAYS_KEPT && L.DAYS_KEPT === 60 && L.cleanDays([["x", "e", [1]], ["2026-11-01", "et", [1]], "y"]).length === 0, "E. sixty days at most, and a broken entry is left out");
  const ready = []; for (let i = 0; i < 30; i++) for (const c of "etaoin") ready.push({ ch: c, ok: true, ms: 200 });
  const opened = L.applyRun(day2, ready, order, tgt, "2026-11-13T09:00:00");
  chk(opened.added === "s" && opened.rec.d.length === 3 && !("r" in opened.rec), "E. a letter that opens keeps the days (and starts the readings again)", `${opened.added} ${opened.rec.d.length}`);
  const rows = L.letterRows(opened.rec, order, tgt);
  const tl = trainingLine(rows);
  chk(tl.line === "7 of 10 letters unlocked. Focus: s." && tl.preview === "7 of 10 letters", "E. the report's line and its row's figure: letters unlocked, and the focus", tl.line);
  chk(weakestLetters(rows).join("") === "s" + weakestLetters(rows).slice(1).join("") && weakestLetters(rows)[0] === "s" && weakestLetters(rows).length === 3, "E. three letters to pick, the focus first", weakestLetters(rows).join(","));
  const td = trainingDays(opened.rec.d, "2026-11-11");
  chk(td.length === 2 && td[0].day === "2026-11-12" && td[0].avg === 86 && td[0].letters.e === 86, "E. the days in a range, each with its letters' average and each letter's own", JSON.stringify(td[0]));
  chk(rangeFirstDay("7", new Date(2026, 10, 15, 10)) === "2026-11-09" && rangeFirstDay("all") === "", "E. 7 days is today and the six before it; all time has no first day");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
