/* Accuracy figures and totals on Stats (src/assets/js/stats/accuracy-view.js).
   Node only: node scripts/check-accuracy.mjs   (npm run accuracy) */
import assert from "node:assert/strict";
import { accuracySummary, totalsOf, isClean, timeText } from "../src/assets/js/stats/accuracy-view.js";
let n = 0;
const t = (name, f) => { f(); n++; console.log("  PASS ", name); };
const run = (i, o = {}) => ({ id: "s" + i, wpm: 50, acc: 96, chars: 100, errors: 4, cs: [96, 4, 0, 0], ...o });

t("no runs, no figures", () => { const a = accuracySummary([]); assert.equal(a.average, null); assert.equal(a.clean, null); });
t("average of the last 30 counted runs; a flagged run is left out", () => {
  const s = [run(0, { acc: 100, suspect: true }), ...Array.from({ length: 40 }, (_, i) => run(i + 1, { acc: i < 30 ? 98 : 90 }))];
  const a = accuracySummary(s);
  assert.equal(a.runs, 30); assert.equal(a.average, 98); assert.equal(Math.round(a.change), 8);
});
t("clean runs read the character counts, or 100% for an old record", () => {
  assert.equal(isClean(run(1, { cs: [100, 0, 0, 0] })), true);
  assert.equal(isClean(run(1, { cs: [98, 1, 1, 0] })), false);
  assert.equal(isClean({ acc: 100 }), true);
  assert.equal(isClean({ acc: 99.9 }), false);
});
t("errors per 1,000 keys, recent and over every run kept", () => {
  const a = accuracySummary(Array.from({ length: 40 }, (_, i) => run(i, { errors: i < 30 ? 2 : 10 })));
  assert.equal(a.errorsRecent, 20); assert.ok(a.errorsAll > 20);
});
t("accuracy at speed splits at the median", () => {
  const s = Array.from({ length: 10 }, (_, i) => run(i, { wpm: 40 + i * 2, acc: i >= 5 ? 94 : 98 }));
  const a = accuracySummary(s);
  assert.equal(a.fast, 94); assert.equal(a.slow, 98);
  assert.equal(accuracySummary(s.slice(0, 4)).fast, null);
});
t("totals: started is never fewer than finished; missing counters read as 0", () => {
  assert.deepEqual(totalsOf({ chars: 500, totalMs: 61000, runsFinished: 3 }), { chars: 500, ms: 61000, started: 3, finished: 3, restarts: 0 });
  assert.equal(totalsOf(null).started, 0);
});
t("time reads in minutes and hours", () => {
  assert.equal(timeText(0), "None yet"); assert.equal(timeText(30000), "Under a minute");
  assert.equal(timeText(22 * 60000), "22 min"); assert.equal(timeText(135 * 60000), "2 h 15 min");
});
console.log(`\n${n} passed, 0 failed`);
