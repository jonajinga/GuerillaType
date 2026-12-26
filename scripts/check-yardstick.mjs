#!/usr/bin/env node
/* The machine's yardstick (scripts/lib/yardstick.mjs), and what release-check
   makes of a gate that was not judged (scripts/lib/gate-outcome.mjs).

     A. Good figures pass at any pace. Poor ones fail on a machine at its pace,
        and are not judged on one below it, whichever kind of work is slow. It
        must be slow on both sides of the timing: one reading that stumbles
        excuses nothing, and neither does one that is no number.
     B. Not judged is never a pass: not in one run, not in two, and not for the
        whole run. A failure stays one, though the second run could not judge.
     C. In a browser, the yardstick answers with two figures over 0.

   Usage: npm run yardstick      (no build needed) */
import { chromium } from "./lib/gate-browser.mjs";
import { OWED, SET, SLACK, judge, judging, say, yardstick } from "./lib/yardstick.mjs";
import { codeOf, outcome, telling } from "./lib/gate-outcome.mjs";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra ? "  " + extra : ""}`); ok ? pass++ : fail++; };
const at = (draw, script = draw) => ({ draw: SET.draw * draw, script: SET.script * script }), quick = at(1), slow = at(SLACK + 0.1);

console.log("## A. A verdict");
chk(judge(true, quick, quick) === "pass" && judge(true, slow, slow) === "pass", "good figures pass at any pace");
chk(judge(false, quick, quick) === "fail" && judge(false, at(0.5), at(0.5)) === "fail", "poor figures fail on a machine at its pace, or quicker");
chk(judge(false, at(SLACK - 0.05), at(SLACK - 0.05)) === "fail", "a machine a little below its pace is still judged");
chk(judge(false, slow, slow) === "not judged", "poor figures on a slow machine are not judged");
chk(judge(false, quick, slow) === "fail" && judge(false, slow, quick) === "fail" && judge(false, at(9, 1), at(1, 9)) === "fail", "slow on one side of the timing alone excuses nothing");
chk(judge(false, at(SLACK + 0.1, 1), at(SLACK + 0.1, 1)) === "not judged" && judge(false, at(1, SLACK + 0.1), at(1, SLACK + 0.1)) === "not judged", "one kind of work slow on both sides is enough");
chk(judge(false) === "fail" && judge(false, at(NaN), quick) === "fail" && judge(false, { draw: 9 }, quick) === "fail", "no reading, or one that is no number, excuses nothing");
chk([SET.draw, SET.script].every((v) => say(slow, quick).includes(String(v))) && say(slow, quick).includes((SET.draw * (SLACK + 0.1)).toFixed(1)), "both figures are said, beside those the limits were set at", say(slow, quick));
{ const heard = [], log = console.log, timed = judging((ok) => heard.push(ok)); console.log = () => {}; try { timed(true, "a", "", [slow, slow]); timed(false, "b", "", [quick, quick]); timed(false, "c", "", [slow, slow]); } finally { console.log = log; }
  chk(heard.join() === "true,false" && timed.owed === 1, "a gate counts what passed, what failed, and what it owes, each once", `${heard.join()}; owed ${timed.owed}`); }

console.log("\n## B. A run");
const r = (code, again) => ({ code, ...(again === undefined ? {} : { retry: { code: again } }) });
for (const [run, is] of [[r(0), "passed"], [r(1), "failed"], [r(1, 0), "flaky"], [r(1, 1), "failed"], [r(null, null), "failed"], [r(OWED), "owed"], [r(OWED, OWED), "owed"], [r(OWED, 0), "late"], [r(OWED, 1), "failed"], [r(1, OWED), "failed"], [r(null, OWED), "failed"]]) chk(outcome(run) === is, `${run.code}${run.retry ? `, then ${run.retry.code}` : ""}: ${is}`);
chk(codeOf([r(0), r(1, 0), r(OWED, 0)]) === 0, "a run where all was judged and passed ends with 0");
chk(codeOf([r(0), r(OWED, OWED)]) === OWED && OWED !== 0, "a run that owes a judgment does not");
chk(codeOf([r(OWED, OWED), r(1, 1)]) === 1 && codeOf([r(1, OWED)]) === 1, "a failure outweighs what is owed");
{ const a = r(1, OWED), b = r(OWED, 1), c = r(1, 1); chk(telling(a) === a && telling(b) === b.retry && telling(c) === c.retry, "the run that failed is the one reported"); }

console.log("\n## C. In a browser");
const browser = await chromium.launch(), rod = await yardstick(browser), got = await rod.read(); await rod.close(); await browser.close();
chk(got.draw > 0 && got.script > 0, "two figures", `drawing ${got.draw.toFixed(1)} ms, script ${got.script.toFixed(1)}`);
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
