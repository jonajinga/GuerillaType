/* check-engine-math: the statistics a run is scored with (release 241),
   held to the decisions of November 30, 2026, after an audit of the
   engine's math. Each check here failed before that release.

   Node half (no DOM: the real engine with capture off, a virtual clock
   and a renderer that paints nothing, as check-metrics.mjs drives it):

     1. Speed counts the text as it stands at the end: a correct
        character taken back (Backspace, Ctrl+Backspace, Delete on error,
        Restart paragraph) takes its credit back, in the engine, in
        metrics.js analyseRun and in verify.js. Raw still counts every key.
     2. A timed test ends on time: a key after the bell is refused and
        the time is the duration, in the engine and in verify.
     3. A word fixed after a backspace counts once in the per-word
        speeds, in the engine and in verify.
     4. Consistency with fewer than two finished words is null, not 100.
     5. A unit other than wpm is converted before it is rounded.
     6. Accuracy is rounded down wherever a page shows it whole.
     7. A failure or goal message never says "50 under 50".
     8. One speed per word: the word strip's (letters and the space).
     9. Raw is never below speed, for every assist.
    10. The line under the slow keys is the true average, and says so.
    11. Dictation says the clock starts at the first key.
    13. A word timed at 0 ms has no per-word speed.
    14. Exact speeds everywhere (release 277): the speed marks, a
        lesson's pass and best, the bests of drills, challenges,
        endurance and /modes/, a mission's usual speed, the lifetime
        best and sync's choice between two bests judge the exact speed,
        not the tenth kept; a race's board score is its speed to two
        places, from the replay check to migration 0078.

   Browser half (with BASE_URL): a hidden tab pauses a running test and
   the next key resumes it (2); Esc on a paused run takes the pause off
   before it ends (12); a run with no finished word shows a dash for
   consistency, with its reason (4); the slow keys' line (10).

   Usage: node scripts/check-engine-math.mjs            (npm run engine-math)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-engine-math.mjs */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "  -- " + extra}`);
  ok ? pass++ : fail++;
};
const near = (a, b, eps = 1e-6) => Math.abs(a - b) <= eps;

/* No DOM: the engine's few document reads find a stand-in. */
const fakeEl = () => ({
  dataset: {}, style: {}, className: "", innerHTML: "", textContent: "",
  appendChild() {}, removeChild() {}, setAttribute() {}, removeAttribute() {}, after() {},
  querySelector() { return null; }, querySelectorAll() { return []; },
  classList: { add() {}, remove() {}, toggle() {}, contains() { return false; } },
  addEventListener() {}, removeEventListener() {},
  getBoundingClientRect() { return { left: 0, top: 0, width: 0, height: 0 }; },
});
globalThis.document = globalThis.document || { createElement: () => fakeEl(), activeElement: null, contains: () => true, getElementById: () => null };
globalThis.requestAnimationFrame = globalThis.requestAnimationFrame || (() => 1);
globalThis.cancelAnimationFrame = globalThis.cancelAnimationFrame || (() => {});

const { TypingEngine } = await import("../src/assets/js/engine/typing-engine.js");
const { analyseRun, consistency, netWpm, rawWpm } = await import("../src/assets/js/engine/metrics.js");
const { verifyRun, engineWordWpm } = await import("../src/assets/js/engine/verify.js");
const { BOARD_IDS, boardSpec, rankedText, RANKED_PREFS } = await import("../src/assets/js/engine/ranked.js");
const { MARK_BACKSPACE, MARK_WORD_BACKSPACE } = await import("../src/assets/js/share/codec.js");
const { speedValue, speedNumber, speedBelow } = await import("../src/assets/js/util/speed-unit.js");
const { shownAccuracy, wholeAccuracy, belowPair, consistencyHtml, CONSISTENCY_NONE } = await import("../src/assets/js/util/number-look.js");
const { evaluateGoal, drillOutcome } = await import("../src/assets/js/engine/challenge-runner.js");
const { kph } = await import("../src/assets/js/puzzles/numpad.js");

/* A run through the real engine. `steps` are keys ("a", " "), "BS",
   "WBS" (Ctrl+Backspace), or { k, wait } / { op, wait }; the clock moves
   `gap` ms before each step unless the step says otherwise. */
function drive(target, steps, opts = {}, gap = 200) {
  let clock = 10000, result = null;
  const eng = new TypingEngine({ host: fakeEl(), inputEl: null, textEl: fakeEl(), capture: false, mode: "quote", now: () => clock, freedom: true, onFinish: (r) => { result = r; }, ...opts });
  eng.renderer = { setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {}, setSkipped() {} };
  eng.start(target);
  let first = true;
  for (const s0 of steps) {
    const s = typeof s0 === "string" ? { k: s0 } : s0;
    if (s.k === "END") break;
    clock += first ? 0 : (s.wait ?? gap);
    first = false;
    if (s.fn) { s.fn(eng, () => clock); continue; }
    if (s.k === "BS") eng.onBackspace(false);
    else if (s.k === "WBS") eng.onBackspace(true);
    else eng.onChar(s.k);
    if (eng.finished) break;
  }
  if (!eng.finished) { eng._stopped = true; eng.finish(); }
  return { eng, result, clock: () => clock };
}
const keys = (s) => Array.from(s);

console.log("\n## 1. Speed counts the text as it stands at the end");
{
  /* "the", Ctrl+Backspace, "the cat", 200 ms a key: 7 characters stand. */
  const { result: r } = drive("the cat", [...keys("the"), "WBS", ...keys("the cat")]);
  chk(r.correctChars === 7 && near(r.wpm, netWpm(7, r.ms)), "engine: a word typed, erased and typed again counts once", `${r.correctChars} credited, ${r.wpm.toFixed(2)} wpm`);
  chk(r.correctKeys === 10 && r.chars === 10, "engine: accuracy still counts every correct keystroke", `${r.correctKeys} of ${r.chars}`);
  const a = analyseRun(r.keylog, "the cat", { ms: r.ms });
  chk(a.netChars === 7 && near(a.wpm, r.wpm, 1e-9), "analyseRun reads the same speed back from the log", `${a.netChars} ${a.wpm} vs ${r.wpm}`);
  chk(near(a.series.wpm[a.series.wpm.length - 1], a.wpm, 1e-9), "the chart's last point is the card's speed");
  chk(near(r.raw, rawWpm(10, r.ms)), "raw still counts every keystroke");

  /* "the" and Ctrl+Backspace ten times in a 60-second test: nothing stands. */
  const loop = [];
  for (let k = 0; k < 10; k++) loop.push(...keys("the"), "WBS");
  const t = drive("the cat sat on the mat", loop, { mode: "time", durationSec: 60 });
  chk(t.result.correctChars === 0 && t.result.wpm === 0, "engine: a test that never got past its first word reads 0 wpm", `${t.result.wpm}`);
  const l = analyseRun(t.result.keylog, "the cat sat on the mat", { ms: 60000 });
  chk(l.wpm === 0, "analyseRun: the same", String(l.wpm));

  /* Delete on error, Word: the right letters before a wrong one go too,
     and are typed again; they count once. */
  const d = drive("the cat", [...keys("thx"), ...keys("the cat")], { deleteOnError: "word" });
  chk(d.result.correctChars === 7, "Delete on error: letters erased with a wrong key and typed again count once", String(d.result.correctChars));
  const da = analyseRun(d.result.keylog, "the cat", { ms: d.result.ms });
  chk(da.netChars === 7 && near(da.wpm, d.result.wpm, 1e-9), "Delete on error: the log reads back the same", `${da.netChars}`);

  /* Restart paragraph: the paragraph's keys go, and their credit. */
  const p = drive(["ab cd", "ef"], [...keys("ab cd e"), { fn: (e) => e.restartParagraph() }, ...keys("ef")]);
  chk(p.result.correctChars === 8, "Restart paragraph: the paragraph typed again counts once", String(p.result.correctChars));

  /* The number pad's KPH: the right keys that stand. */
  const n = drive("12 34", [...keys("12"), "BS", ...keys("2 34")], { enterBreaks: false });
  chk(kph(n.result.correctChars - (n.result.autoChars || 0), n.result.ms) === kph(5, n.result.ms), "KPH counts the keys as the text stood at the end", String(n.result.correctChars));

  /* verify.js, as the account service runs it: a time board's run with a
     word erased and typed again reads the net speed. */
  const board = BOARD_IDS.find((b) => boardSpec(b).mode === "time" && !boardSpec(b).decor && !boardSpec(b).yearly && boardSpec(b).list !== "quote" && boardSpec(b).list !== "passage");
  const text = rankedText(board, 4242);
  const word = text.split(" ")[0];
  const log = [];
  let first = true;
  const put = (op) => { log.push([op, first ? 0 : 120 + (log.length * 37) % 60]); first = false; };
  for (const c of word) put(c);
  put(MARK_WORD_BACKSPACE);
  for (const c of Array.from(text).slice(0, 50)) put(c);
  const v = verifyRun({ target: text, log, board });
  const want = analyseRun(log, text, { prefs: RANKED_PREFS, ms: boardSpec(board).duration * 1000 });
  chk(v.correctChars === 50 && near(v.wpm, netWpm(50, boardSpec(board).duration * 1000)) && near(v.wpm, want.wpm, 1e-9), "verify: the server's speed is the net speed too", `${v.correctChars} ${v.wpm} want ${netWpm(50, boardSpec(board).duration * 1000)} (${want.netChars})`);
}

console.log("\n## 2. A timed test ends on time");
{
  /* A 2-second test: three keys, then the tab sleeps for ten minutes,
     then a key. The key is refused and the time is 2 seconds. */
  const r = drive("the cat sat", [...keys("the"), { k: " ", wait: 600000 }], { mode: "time", durationSec: 2 });
  chk(r.result.ms === 2000, "engine: the run's time is the test's duration", String(r.result.ms));
  chk(r.result.chars === 3 && r.result.keylog.length === 3, "engine: the key after the bell is refused, not logged", `${r.result.chars} keys, ${r.result.keylog.length} logged`);
  chk(near(r.result.wpm, netWpm(3, 2000)), "engine: speed over the duration, not the time away", r.result.wpm.toFixed(2));
  /* finish() a frame late still reads the duration. */
  const late = drive("the cat sat", [...keys("the"), { fn: (e, c) => {} , wait: 2300 }], { mode: "time", durationSec: 2 });
  chk(late.result.ms === 2000, "engine: an end noticed late is capped at the duration", String(late.result.ms));
  /* verify drops keys logged after the bell, as the engine refuses them. */
  const board = BOARD_IDS.find((b) => boardSpec(b).mode === "time" && !boardSpec(b).decor && !boardSpec(b).yearly && boardSpec(b).list !== "quote" && boardSpec(b).list !== "passage");
  const dur = boardSpec(board).duration * 1000;
  const text = rankedText(board, 77);
  const arr = Array.from(text).slice(0, 60);
  const step = Math.floor(dur / arr.length);
  const log = arr.map((c, i) => [c, i ? step : 0]);
  log.push(["x", dur]);
  const v = verifyRun({ target: text, log, board });
  chk(v.ms === dur && v.chars === arr.length, "verify: a key after the bell is not counted and the time is the duration", `${v.ms} ms, ${v.chars} keys`);
}

console.log("\n## 3. A word fixed after a backspace counts once");
{
  /* "aa bb cc dd ee", every word 300 ms; "bb" is closed, reopened and
     closed again inside its 300 ms. One speed per finished word, and all
     the same: consistency 100. */
  const steps = [
    { k: "a", wait: 0 }, { k: "a", wait: 150 }, { k: " ", wait: 150 },
    { k: "b", wait: 50 }, { k: "b", wait: 50 }, { k: " ", wait: 50 }, { k: "BS", wait: 25 }, { k: "BS", wait: 25 }, { k: "b", wait: 50 }, { k: " ", wait: 50 },
    ...["c", "c", " ", "d", "d", " ", "e", "e"].map((k) => ({ k, wait: 100 })),
  ];
  const { result: r } = drive("aa bb cc dd ee", steps);
  chk(r.perWordWpm.length === 4, "engine: four finished words, four speeds", JSON.stringify(r.perWordWpm.map((x) => +x.toFixed(1))));
  chk(r.consistency !== null && near(r.consistency, 100, 1e-6), "engine: the fixed word is timed from its own start, so consistency is 100", String(r.consistency));
  const log = r.keylog.map(([op, d]) => [op, d]);
  const w = engineWordWpm(log, "aa bb cc dd ee");
  chk(w.length === 4 && near(consistency(w), 100, 1e-6), "verify: the same four speeds", JSON.stringify(w.map((x) => +x.toFixed(1))));
  chk(JSON.stringify(r.perWordAt) === JSON.stringify([2, 5, 8, 11]), "engine: each speed knows its word (the place of its space)", JSON.stringify(r.perWordAt));
}

console.log("\n## 4. Consistency needs two finished words");
{
  chk(consistency([]) === null && consistency([80]) === null && consistency([60, 60]) === 100, "consistency is null under two words, 100 for an even pair");
  const one = drive("hello", keys("hello"));
  chk(one.result.consistency === null, "engine: a one-word run has none", String(one.result.consistency));
  const wrong = drive("ab cd ef", keys("xxxxxxxx"));
  chk(wrong.result.consistency === null && wrong.result.accuracy === 0, "engine: an all-errors run has none, not 100%", String(wrong.result.consistency));
  const html = consistencyHtml(null);
  chk(html.includes(CONSISTENCY_NONE) && CONSISTENCY_NONE === "Needs two finished words" && /aria-hidden="true">–</.test(html), "it shows as a dash, with \"Needs two finished words\" as its tip and for a screen reader", html);
  chk(consistencyHtml(87.4) === "87%", "a consistency shows as before", consistencyHtml(87.4));
  const goal = evaluateGoal({ wpm: 10, consistency: 70 }, { wpm: 50, accuracy: 99, consistency: null }, null, "wpm");
  chk(!goal.passed, "a run with no consistency does not reach a consistency goal", JSON.stringify(goal));
}

console.log("\n## 5. Convert before rounding");
{
  const w = netWpm(271, 59930);
  chk(speedValue(w, "cpm") === "271.32", "271 characters in 59.93 seconds is 271.32 cpm, converted before it is rounded", speedValue(w, "cpm"));
  chk(speedNumber(w, "wph") === Math.round(w * 60 * 100) / 100, "wph from the unrounded speed", String(speedNumber(w, "wph")));
  /* Release 257: rounded once, to two places; never to a tenth first. */
  chk(speedValue(39.47, "wpm") === "39.47" && speedValue(54.449, "wpm") === "54.45" && speedValue(39.47, "wpm", 0) === "39", "a speed is rounded once: 39.47 wpm is 39.47, and 39 whole, never 40");
}

console.log("\n## 6. One accuracy rounding: down");
{
  chk(wholeAccuracy(99.6) === "99" && wholeAccuracy(95) === "95" && shownAccuracy(94.96, true) === "94.9", "99.6% shows as 99%, never 100%");
  /* Every page that shows an accuracy whole goes through wholeAccuracy or
     shownAccuracy: no Math.round of an accuracy before a "%". */
  const files = [];
  const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f); if (statSync(p).isDirectory()) walk(p); else if (p.endsWith(".js")) files.push(p); } };
  walk(join(ROOT, "src/assets/js"));
  const bad = [];
  const re = /Math\.round\((?:[^()]|\([^()]*\))*?\bacc(?:uracy)?\b(?:[^()]|\([^()]*\))*?\)\s*\}?\s*(?:%|percent)/;
  for (const p of files) {
    readFileSync(p, "utf8").split("\n").forEach((line, i) => { if (re.test(line)) bad.push(`${p.slice(ROOT.length + 1)}:${i + 1}`); });
  }
  chk(bad.length === 0, "no page rounds an accuracy to the nearest before showing it", bad.join(", "));
  const live = readFileSync(join(ROOT, "src/assets/js/engine/typing-engine.js"), "utf8");
  chk(/a = wholeAccuracy\(this\.shown\.acc\)/.test(live), "the live bar rounds accuracy down");
}

console.log("\n## 7. Failure and goal messages never contradict themselves");
{
  chk(JSON.stringify(belowPair(49.6, 50)) === JSON.stringify(["49.6", "50"]), "49.6 under 50 shows a decimal", JSON.stringify(belowPair(49.6, 50)));
  chk(JSON.stringify(belowPair(47.8, 50)) === JSON.stringify(["47", "50"]), "47.8 under 50 rounds down to 47", JSON.stringify(belowPair(47.8, 50)));
  chk(JSON.stringify(belowPair(94.96, 95)) === JSON.stringify(["94.9", "95"]), "94.96% under 95% is 94.9%", JSON.stringify(belowPair(94.96, 95)));
  for (const unit of ["wpm", "cpm", "wps", "cps", "wph"]) {
    for (const v of [49.6, 49.96, 49.99, 48.6, 47.2]) {
      const [a, b] = speedBelow(v, 50, unit);
      const num = (t) => Number(t.split(" ")[0].replace(/,/g, ""));
      if (!(num(a) < num(b))) { chk(false, `${unit}: ${v} wpm under 50 reads lower than the limit`, `${a} vs ${b}`); }
    }
  }
  chk(true, "in every unit, a speed under a minimum reads lower than the minimum");
  const g = evaluateGoal({ wpm: 60, acc: 95 }, { wpm: 59.6, accuracy: 94.6 }, null, "wpm");
  chk(g.reasons.includes("59.60 wpm, below the 60 wpm goal") && g.reasons.includes("94.6% accuracy, below 95%"), "a challenge's reasons: \"59.60 wpm, below the 60 wpm goal\"", JSON.stringify(g.reasons));
  /* The exact speed the card shows decides it (release 257): 59.96 wpm, kept as 60.0, does not pass 60. */
  const ge = evaluateGoal({ wpm: 60 }, { wpm: 60, _wpmExact: 59.96, accuracy: 99 }, null, "wpm");
  chk(!ge.passed && ge.reasons[0] === "59.96 wpm, below the 60 wpm goal", "a run shown at 59.96 wpm does not pass a 60 wpm goal", JSON.stringify(ge));
  const gc = evaluateGoal({ wpm: 60 }, { wpm: 59.6, accuracy: 99 }, null, "cpm");
  chk(gc.reasons[0] === "298.00 cpm, below the 300 cpm goal", "and in the person's unit", gc.reasons[0]);
  const dr = drillOutcome({ chars: 40, accuracy: 94.96 });
  chk(dr.reasons[0] === "94.9% accuracy, below 95%", "a drill's reason too", dr.reasons[0]);
  /* The engine hands over the unrounded value. */
  const f = drive("aa bb cc dd ee ff", [...keys("aa bb cc dd ex"), ...keys(" ff")], { minAcc: 95 });
  chk(f.result.failed && f.result.failed.reason === "minAcc" && !Number.isInteger(f.result.failed.value), "engine: a minimum's failure carries the unrounded value", JSON.stringify(f.result.failed));
}

console.log("\n## 8. One speed per word");
{
  const { result: r } = drive("the cat sat", keys("the cat sat"), {}, 100);
  const a = analyseRun(r.keylog, "the cat sat", { ms: r.ms });
  const strip = a.words.filter((x) => x.b < 11).map((x) => x.burst);
  chk(r.perWordWpm.length === 2 && strip.length === 2 && r.perWordWpm.every((x, i) => near(x, strip[i], 1e-6)), "the engine's per-word speeds are the word strip's", `${JSON.stringify(r.perWordWpm)} vs ${JSON.stringify(strip)}`);
  chk(near(r.perWordWpm[1], (4 / 5) / (400 / 60000)), "\"cat \" in 400 ms: four characters, 120 wpm", String(r.perWordWpm[1]));
  /* The burst minimum judges the same figure. */
  const b = drive("the cat sat", keys("the cat sat"), { minBurst: 130 }, 100);
  chk(b.result.failed && b.result.failed.reason === "minBurst" && near(b.result.failed.value, 120), "the burst minimum judges that speed", JSON.stringify(b.result.failed));
}

console.log("\n## 9. Raw is never below speed, for every assist");
{
  const sp = drive("a, b, c, d, e.", keys("a b c d e"), { skipPunctuation: true }, 150);
  chk(sp.result.raw >= sp.result.wpm, "Skip punctuation: raw counts the cleared marks", `${sp.result.wpm.toFixed(1)} vs raw ${sp.result.raw.toFixed(1)}`);
  const asp = analyseRun(sp.result.keylog, "a, b, c, d, e.", { ms: sp.result.ms, prefs: { skipPunctuation: true } });
  chk(asp.raw >= asp.wpm && near(asp.raw, sp.result.raw, 1e-9), "analyseRun: the same", `${asp.wpm} ${asp.raw}`);
  let seed = 241;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const POOL = ["the", "cat,", "dog.", "it's", "well-known", "why?", "go!", "a", "Is", "to"];
  const NAMES = ["stopOnError", "spaceSkipsWords", "forgiveErrors", "ignoreCapitalization", "skipPunctuation", "lazyMode", "strictSpace"];
  let worst = null;
  for (let mask = 0; mask < 128; mask++) {
    const o = {};
    NAMES.forEach((n, i) => { o[n] = !!(mask & (1 << i)); });
    for (let rep = 0; rep < 3; rep++) {
      const target = Array.from({ length: 8 }, () => POOL[Math.floor(rnd() * POOL.length)]).join(" ");
      const st = [];
      const arr = Array.from(target);
      for (let i = 0; i < arr.length; i++) {
        const r = rnd();
        if (r < 0.08) st.push("BS");
        else if (r < 0.12) st.push(" ");
        else if (r < 0.2 && /[.,'?!-]/.test(arr[i])) continue;
        else st.push(r < 0.26 ? "q" : arr[i]);
      }
      const run = drive(target, st, { ...o, freedom: !o.stopOnError, stopOnError: o.stopOnError ? "letter" : "off" }, 90 + Math.floor(rnd() * 80));
      if (!(run.result.raw + 1e-9 >= run.result.wpm)) worst = { mask, target, wpm: run.result.wpm, raw: run.result.raw };
    }
  }
  chk(!worst, "speed is at most raw under every combination of the seven settings", JSON.stringify(worst));
}

console.log("\n## 10 and 11. The words that describe them");
{
  const boot = readFileSync(join(ROOT, "src/assets/js/pages/practice-boot.js"), "utf8");
  chk(boot.includes("Your keys averaged ${slowKeys.meanMs} ms in this run, not counting pauses over ${KEY_PAUSE_MS / 1000} seconds.") && !boot.includes("All your keys averaged"), "the slow keys' line says what it averages");
  chk(/allMs \/ allN/.test(boot), "and averages every keystroke, spaces included");
  const dict = readFileSync(join(ROOT, "src/assets/js/pages/dictation-run.js"), "utf8");
  const guide = readFileSync(join(ROOT, "src/_includes/partials/guide/dictation.md"), "utf8");
  chk(!/counts the time you sp[ea]n[dt] listening\./.test(dict + guide) && dict.includes("The clock started at your first key") && guide.includes("The clock starts at your first key"), "dictation: the clock starts at the first key, on the card and in the guide");
  const pad = readFileSync(join(ROOT, "src/assets/js/pages/puzzle-run.js"), "utf8");
  chk(pad.includes("result.autoChars"), "the number pad's KPH takes off only the cleared marks that stand");
}

console.log("\n## 13. A word timed at 0 ms has no per-word speed");
{
  const { result: r } = drive("ab cd ef gh", [{ k: "a", wait: 0 }, { k: "b", wait: 0 }, { k: " ", wait: 0 }, ...keys("cd ef gh").map((k) => ({ k, wait: 100 }))]);
  chk(r.perWordWpm.length === 2 && r.perWordWpm.every((x) => x > 50), "engine: the word typed in one tick is left out, not scored at a few wpm", JSON.stringify(r.perWordWpm));
  const w = engineWordWpm(r.keylog, "ab cd ef gh");
  chk(w.length === 2, "verify: the same", JSON.stringify(w));
}

console.log("\n## 5b. History works out every unit from the run's characters and time");
{
  /* recordSession in node, with a storage of its own. */
  const store = new Map();
  globalThis.localStorage = { getItem: (k) => (store.has(k) ? store.get(k) : null), setItem: (k, v) => store.set(k, String(v)), removeItem: (k) => store.delete(k), clear: () => store.clear(), key: (i) => [...store.keys()][i] ?? null, get length() { return store.size; } };
  if (!globalThis.window) globalThis.window = globalThis;
  if (!globalThis.addEventListener) globalThis.addEventListener = () => {};
  if (!globalThis.dispatchEvent) globalThis.dispatchEvent = () => {};
  if (!globalThis.CustomEvent) globalThis.CustomEvent = class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } };
  const { recordSession } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/session-recorder.js")).href);
  const P = await import(pathToFileURL(join(ROOT, "src/assets/js/profiles.js")).href);
  const U = await import(pathToFileURL(join(ROOT, "src/assets/js/util/speed-unit.js")).href);
  const H = await import(pathToFileURL(join(ROOT, "src/assets/js/stats/history.js")).href);
  /* 299 characters in 61 seconds: 58.8197 wpm, kept as 58.8, which in
     wph is 3528 where the run's own speed is 3529. */
  const ms = 61000, nc = 299, rk = 310;
  const res = { mode: "time", duration: 60, wpm: nc / 5 / (ms / 60000), raw: rk / 5 / (ms / 60000), accuracy: 97, consistency: 80, chars: 305, correctChars: nc, errors: 2, ms, target: "a b", lang: "english" };
  recordSession(res, null);
  const e = (P.getActive().sessions || []).slice(-1)[0] || {};
  chk(e.nc === nc && e.rk === rk && e.ms === ms && e.wpm === 58.8, "a new run keeps its net and raw characters and its time beside the tenth", JSON.stringify({ nc: e.nc, rk: e.rk, ms: e.ms, wpm: e.wpm }));
  /* Release 257: the practice page hands over the tenths with the exact speeds beside them; the characters still come back. */
  const viaCard = recordSession({ ...res, wpm: 58.8, raw: 61, _wpmExact: res.wpm, _rawExact: res.raw }, null);
  const vc = (P.getActive().sessions || []).find((x) => x.id === viaCard.id) || {};
  chk(vc.nc === nc && vc.rk === rk && vc.wpm === 58.8, "a run from the practice page, its speeds already a tenth, keeps its characters from the exact speeds", JSON.stringify({ nc: vc.nc, rk: vc.rk, wpm: vc.wpm }));
  /* Release 257: its best keeps the characters too, so Stats' best tile and Personal bests show the exact speed the card showed, not the tenth (144.5 kept, 12.04 cps, beside a card's 12.05). */
  const bestRec = Object.values(P.getActive().testBests || {}).find((b) => b && b.id === e.id) || {};
  chk(bestRec.nc === nc && U.speedValue(U.runWpm(bestRec), "cps") === U.speedValue(res.wpm, "cps") && U.speedValue(U.runWpm(bestRec), "wpm") === "58.82", "a personal best keeps its characters, so it shows the card's exact speed", JSON.stringify(bestRec));
  const n0 = (P.getActive().sessions || []).length;
  const back = recordSession({ ...res, wpm: 70, raw: 70 }, null);
  const odd = (P.getActive().sessions || []).find((x) => x.id === back.id) || {};
  chk(back.id && (P.getActive().sessions || []).length > n0, "a second run is recorded", back.id);
  chk(odd.nc === undefined && odd.rk === undefined, "characters that do not give back the run's speed are not kept", JSON.stringify({ nc: odd.nc, rk: odd.rk }));
  const card = U.speedValue(res.wpm, "wph"), cardRaw = U.speedValue(res.raw, "cpm");
  const [row] = H.buildRows([e]);
  chk(U.speedValue(U.runWpm(row, "wph"), "wph") === card && card === "3,529.18", "history's wph is the card's, from the characters", `${U.speedValue(U.runWpm(row, "wph"), "wph")} vs ${card}`);
  chk(U.speedValue(U.runRaw(row, "cpm"), "cpm") === cardRaw, "and raw in cpm", `${U.speedValue(U.runRaw(row, "cpm"), "cpm")} vs ${cardRaw}`);
  chk(U.speedValue(U.runWpm(row, "wpm"), "wpm") === U.speedValue(res.wpm, "wpm") && U.speedValue(res.wpm, "wpm") === "58.82", "wpm too is the run's exact speed, as the card shows it (58.82, not the record's 58.8)", U.speedValue(U.runWpm(row, "wpm"), "wpm"));
  const old = H.buildRows([{ ...e, nc: undefined, rk: undefined }])[0];
  chk(U.speedValue(U.runWpm(old, "wph"), "wph") === "3,528.00" && U.speedValue(U.runWpm(old, "wpm"), "wpm") === "58.80", "a run from before uses the tenth it holds, to two places: 58.80", U.speedValue(U.runWpm(old, "wph"), "wph"));
  const csv = H.toCsv([row], "wph").split("\r\n")[1].split(",");
  chk(Number(csv[8]) === Math.round(res.wpm * 60), "the CSV in wph works it out from the characters too", csv[8]);
  for (const f of ["src/assets/js/stats/history.js", "src/assets/js/stats/viz-trend.js", "src/assets/js/stats/viz-trend-d3.js"]) {
    chk(readFileSync(join(ROOT, f), "utf8").includes("runWpm("), `${f.split("/").pop()} shows a run's speed through runWpm`);
  }
}

console.log("\n## 14. Exact speeds everywhere (release 277)");
{
  /* The owner, December 1, 2026: a mark, a lesson's pass, a mission's
     usual speed and sync's choice between two bests judge the exact
     speed, not the tenth a record keeps; and a race's board score is
     its speed to two places. localStorage is the stand-in 5b made. */
  const RS = await import(pathToFileURL(join(ROOT, "src/assets/js/util/run-speed.js")).href);
  const { recordSession } = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/session-recorder.js")).href);
  const P = await import(pathToFileURL(join(ROOT, "src/assets/js/profiles.js")).href);
  const A = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/achievements.js")).href);
  const M = await import(pathToFileURL(join(ROOT, "src/assets/js/sync/merge.js")).href);
  const MI = await import(pathToFileURL(join(ROOT, "src/assets/js/engine/missions.js")).href);
  const { checkRound } = await import(pathToFileURL(join(ROOT, "src/assets/js/games/game-check.js")).href);
  const { gameBoard } = await import(pathToFileURL(join(ROOT, "src/assets/js/games/game-boards.js")).href);
  const { scoreText } = await import(pathToFileURL(join(ROOT, "src/assets/js/lb/game-post.js")).href);
  const src = (f) => readFileSync(join(ROOT, f), "utf8");

  /* 400 characters in 60.023 seconds: 79.9693 wpm, kept as 80.0. */
  const ms = 60023, nc = 400, exact = nc / 5 / (ms / 60000);
  chk(Math.round(exact * 10) / 10 === 80 && exact < 80, "the run: 79.97 wpm exact, 80.0 as its tenth", String(exact));
  const rec = RS.keepChars({ wpm: 80, acc: 99, at: "2026-12-01T10:00:00.000Z" }, { wpm: exact, ms });
  chk(rec.nc === nc && rec.ms === ms && near(RS.runWpm(rec), exact) && RS.runWpm({ wpm: 80 }) === 80, "a best keeps the characters behind its exact speed; one from before keeps its tenth", JSON.stringify(rec));
  chk(RS.keepChars({ wpm: 80 }, { wpm: 80.0123, ms: 60023 }).nc === undefined, "characters that do not give back the speed are not kept");
  chk(RS.resultWpm({ wpm: 80, _wpmExact: exact }) === exact && RS.resultWpm({ wpm: 61.5 }) === 61.5, "a result's exact speed: _wpmExact where the practice page kept it, else wpm");

  /* lifetime.bestTestWpm and the 80 wpm marks. */
  P.updateActive((p) => { p.lifetime = { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null }; p.sessions = []; p.testBests = {}; p.lessonBests = {}; p.achievements = []; return p; });
  const res = { mode: "time", duration: 60, wpm: 80, raw: 80, _wpmExact: exact, _rawExact: exact, accuracy: 99, consistency: 80, chars: 404, correctChars: nc, errors: 1, ms, target: "a b", lang: "english" };
  const out = recordSession(res, null);
  const prof = P.getActive();
  chk(near(prof.lifetime.bestTestWpm, exact), "lifetime.bestTestWpm keeps the exact speed, not the tenth", String(prof.lifetime.bestTestWpm));
  chk(!(prof.achievements || []).includes("wpm-80") && (prof.achievements || []).includes("wpm-75"), "a test shown at 79.97 wpm earns 75 wpm, and not 80", JSON.stringify((out.meta || {}).achievementsEarned));
  const run = prof.sessions[0];
  const fake = (over) => ({ ...run, chars: 2500, acc: 99, cons: 95, noBest: "ranked", ...over });
  const byId = (id) => A.ALL_ACHIEVEMENTS.find((a) => a.id === id);
  for (const id of ["speed-and-acc", "sustain-80-500", "cons-90-80", "ranked-80"]) {
    const a = byId(id);
    chk(!!a && !a.test({ sessions: [fake({})] }) && a.test({ sessions: [fake({ nc: undefined })] }), `${id}: not with a run of 79.97 kept as 80.0; yes with a run from before kept as 80.0`);
  }
  /* A record with only its tenth is judged on it, as before. */
  chk(A.ALL_ACHIEVEMENTS.find((a) => a.id === "wpm-80").test({ lifetime: { bestTestWpm: 80 } }), "a lifetime best kept before as 80.0 still earns 80 wpm");

  /* Lessons: the pass, the best and the lesson marks. */
  const lessonMark = byId("lesson-wpm-80");
  chk(!lessonMark.test({ lessonBests: { 5: rec } }) && lessonMark.test({ lessonBests: { 5: { wpm: 80, acc: 99 } } }), "Clear a lesson at 80 wpm: not with a best of 79.97 kept as 80.0; yes with an old best of 80.0");
  const sr = src("src/assets/js/engine/session-recorder.js");
  chk(/lessonPassed\(runWpm\(entry\)/.test(sr), "the lesson's record says passed on the exact speed");
  const pb = src("src/assets/js/pages/practice-boot.js");
  chk(/exactWpm\(result\) > runWpm\(best\)/.test(pb) && /setLessonBest\(lessonKey, bestOf\(result\)\)/.test(pb) && /p\.drillBests\[state\.drillId\] = bestOf\(result\)/.test(pb) && /p\.challengeBests\[activeChallenge\.id\] = bestOf\(result\)/.test(pb), "a lesson's, drill's and challenge's best is decided on the exact speed and keeps its characters");
  chk(/lessonPassed\(exactW, result\.accuracy/.test(pb), "and the lesson's analytics event agrees with the card");
  for (const f of ["src/assets/js/pages/puzzle-run.js", "src/assets/js/pages/endurance-run.js"]) {
    chk(/resultWpm\(result\) > runWpm\(prevBest\)/.test(src(f)) && /keepChars\(/.test(src(f)), `${f.split("/").pop()}: its best is decided on the exact speed and keeps its characters`);
  }
  const endBest = RS.keepChars({ wpm: 80 }, { wpm: 11998 / 150, ms: 1800000 });
  chk(endBest.nc === 11998 && !byId("endurance-80-30").test({ enduranceBests: { "t:1800": endBest } }) && byId("endurance-80-30").test({ enduranceBests: { "t:1800": { wpm: 80 } } }), "an endurance best of 79.99 kept as 80.0 is not 80 wpm for half an hour; one from before of 80.0 is", JSON.stringify(endBest));

  /* Missions: the usual speed and the runs at it. */
  const day = (d, w, n) => ({ id: `u${d}`, at: `2026-11-${String(d).padStart(2, "0")}T10:00:00.000Z`, mode: "time", acc: 97, wpm: w, chars: 300, ms: 60000, ...(n != null ? { nc: n } : {}) });
  const idx = MI.indexProfile({ sessions: [day(20, 80, 400), day(21, 80, 400), day(22, 80, 400), day(23, 80, 399), day(24, 80, 399)] });
  chk(near(MI.usualSpeed(idx, "2026-11-30"), 80) && idx.sorted.some((s) => near(s.wpm, 79.8)), "a mission's usual speed reads each run's exact speed", JSON.stringify(idx.sorted.map((s) => s.wpm)));

  /* Sync: two bests that keep the same tenth rank by their exact speeds, either way round. */
  const slow = { wpm: 80, acc: 99, at: "2026-11-01T00:00:00.000Z", nc: 400, ms: 60023 }, fast = { wpm: 80, acc: 97, at: "2026-11-02T00:00:00.000Z", nc: 400, ms: 59990 };
  const ab = M.maxByField({ k: slow }, { k: fast }), ba = M.maxByField({ k: fast }, { k: slow });
  chk(ab.k === fast && ba.k === fast, "sync keeps the faster of two bests that round to the same tenth, whichever device it came from", JSON.stringify(ab.k));
  const old1 = { wpm: 80.1, acc: 99, at: "2026-11-01T00:00:00.000Z" };
  chk(M.maxByField({ k: old1 }, { k: fast }).k === old1, "a best from before, with only its tenth, is compared on it");
  chk(M.puzzleRank(fast) === RS.runWpm(fast) && M.puzzleRank({ score: 7, wpm: 99 }) === 7, "a mode's best on /modes/ ranks by its exact speed, a quiz's by its score");
  const blobOf = (best) => M.toBlob({ id: "p1", lifetime: { bestTestWpm: best } }, "d", "2026-12-01T00:00:00.000Z");
  chk(near(blobOf(exact).testBest.wpm, exact), "a device sends its exact lifetime best");

  /* Race boards: the score is the speed to two places. */
  const G = [130, 170, 230, 270];
  let tt = 0;
  const keysAt = (at) => { tt = 0; const base = Array.from({ length: 150 }, (_, i) => (tt += G[i % 4])); return base.map((t, i) => [i === 149 ? at : Math.round((t * at) / tt), "a", "r"]); };
  const logOf = (ev) => { let last = 0; const t = []; for (const [a] of ev) { t.push(a - last); last = a; } return { t, k: ev.map((e) => e[1]).join(""), r: ev.map((e) => e[2]).join("") }; };
  const raceAt = (board, at, claim) => checkRound({ board, log: logOf(keysAt(at)), claimed: { score: claim, ms: at, won: true }, wallMs: 3600000 });
  const r1 = raceAt("race-easy", 29900, 1800000 / 29900);
  chk(r1.ok && r1.score === 60.2, "a race's score is its exact speed to two places (60.20)", JSON.stringify(r1));
  const r2 = raceAt("race-easy", 29900, 60);
  chk(r2.ok && r2.score === 60.2, "a card from before, claiming it whole, is taken, and the score is the exact speed", JSON.stringify(r2));
  const r3 = raceAt("race-medium", 30005, 60);
  chk(!r3.ok && r3.flags.includes("not_won"), "59.99 wpm does not beat a ghost at 60", JSON.stringify(r3.flags));
  chk(gameBoard("race-pro").speed && scoreText("race-pro", 101) === "101.00 wpm" && scoreText("race-pro", 60.2) === "60.20 wpm" && scoreText("catch-sprint", 3000) === "3,000 points", "a race's board shows two places, an old whole entry as 101.00; points stay whole");
  const r120 = byId("race-120"), raced = (hs) => ({ gameStats: { byMode: { "race-pro": { highScore: hs, wins: 1, rounds: 1 } } } });
  chk(!r120.test(raced(119.996)) && r120.test(raced(120)), "A win at 120 wpm: not with a race of 119.996 wpm, which a whole score made 120", JSON.stringify([r120.test(raced(119.996)), r120.test(raced(120))]));
  const race = src("src/assets/js/games/race.js"), shell = src("src/assets/js/games/shell.js");
  chk(/exactScore: true/.test(race) && /score: speed, wpm: speed/.test(race) && /game\.exactScore \?/.test(shell), "the race keeps and posts its exact speed as its score");
  const worker = src("workers/api/src/lb/games.ts");
  chk(/ADD COLUMN exact REAL/.test(worker) && /exact = excluded\.exact/.test(worker) && /ORDER BY \$\{SCORE\} DESC/.test(worker), "the account service stores, orders and reads the two-place score");
  const mig = src("workers/api/migrations/0078_game_scores_exact.sql");
  chk(/ALTER TABLE game_entries ADD COLUMN exact REAL;/.test(mig) && /UPDATE game_entries SET exact = score WHERE exact IS NULL;/.test(mig) && !/\bDROP\b|\bDELETE\b/i.test(mig.replace(/^--.*$/gm, "")), "migration 0078 adds the column and copies each old score, dropping nothing");
}

/* ── the browser half ─────────────────────────────────────────────── */
const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(BASE_URL not set: the browser half is skipped.)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const open = async (url) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    await p.goto(B + url, { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target);
    await p.click(".tt-stage").catch(() => {});
    return { ctx, p };
  };
  const text = (p) => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const hide = (p, hidden) => p.evaluate((h) => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => (h ? "hidden" : "visible") });
    Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
    document.dispatchEvent(new Event("visibilitychange"));
  }, hidden);

  console.log("\n## 2 (browser). A hidden tab pauses a running test");
  try {
    const { ctx, p } = await open("/practice/?mode=time&duration=30");
    const t = await text(p);
    for (const ch of t.slice(0, 8)) { await p.keyboard.type(ch); await p.waitForTimeout(60); }
    await p.waitForTimeout(600);
    await hide(p, true);
    const paused = await p.evaluate(() => ({ at: window.__tt._pauseAt > 0, user: window.__tt._userPaused, btn: [...document.querySelectorAll("[data-tt-pause]")].some((b) => b.dataset.paused === "true") }));
    chk(paused.at && paused.user, "hiding the tab pauses the test, as Pause does", JSON.stringify(paused));
    chk(paused.btn, "and the Pause button offers Resume", JSON.stringify(paused));
    await p.waitForTimeout(1500);
    await hide(p, false);
    const before = await p.evaluate(() => window.__tt.cursor);
    await p.keyboard.type(t[8]);
    const after = await p.evaluate(() => ({ paused: window.__tt._pauseAt, pauses: window.__tt._pauses, cursor: window.__tt.cursor }));
    chk(!after.paused && after.pauses === 1 && after.cursor === before + 1, "the next key resumes it", JSON.stringify(after));
    await ctx.close();
  } catch (e) { chk(false, "hidden tab", String(e && e.message || e)); }

  console.log("\n## 12 (browser). Esc on a paused run takes the pause off first");
  try {
    const { ctx, p } = await open("/practice/?mode=words&words=50");
    const t = await text(p);
    for (const ch of t.slice(0, 30)) { await p.keyboard.type(ch); await p.waitForTimeout(150); }
    await p.waitForTimeout(600);
    await p.evaluate(() => window.ttPause());
    const was = await p.evaluate(() => window.__tt._pauseAt > 0);
    await p.waitForTimeout(2500);
    await p.evaluate(() => { if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); });
    await p.keyboard.press("Escape");
    await p.waitForFunction(() => window.__tt.finished, null, { timeout: 10000 });
    const r = await p.evaluate(async () => {
      const { MARK_PAUSE } = await import("/assets/js/share/codec.js");
      const e = window.__tt;
      return { pauses: e._pauses, pausedMs: e._pausedMs, marked: e.keylog.some((x) => x[0] === MARK_PAUSE) };
    });
    chk(was && r.pauses === 1 && r.pausedMs >= 2000 && r.marked, "the pause is counted as a pause and kept out of the time", JSON.stringify(r));
    await ctx.close();
  } catch (e) { chk(false, "Esc while paused", String(e && e.message || e)); }

  console.log("\n## 4 and 10 (browser). The card");
  try {
    const { ctx, p } = await open("/practice/?mode=words&words=10");
    const t = await text(p);
    /* Every letter right, every space wrong: no word is finished. */
    for (const ch of t) { await p.keyboard.type(ch === " " ? "x" : ch); await p.waitForTimeout(40); }
    if (!(await p.evaluate(() => window.__tt.finished))) await p.keyboard.press("Space");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    const card = await p.evaluate(() => {
      const row = [...document.querySelectorAll("#results-detail .results__metric")].find((m) => /consistency/.test(m.textContent));
      return { html: row ? row.innerHTML : "", seen: row ? row.querySelector(".results__value [aria-hidden]")?.textContent : "" };
    });
    chk(card.seen === "–" && card.html.includes("Needs two finished words"), "a run with no finished word shows a dash for consistency, with its reason", card.html.slice(0, 300));
    await ctx.close();
  } catch (e) { chk(false, "the card's dash", String(e && e.message || e)); }
  try {
    const { ctx, p } = await open("/practice/?mode=words&words=25");
    const t = await text(p);
    for (const ch of t) { await p.waitForTimeout(ch === "o" ? 300 : 70); await p.keyboard.type(ch); }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    const got = await p.evaluate(() => {
      const line = document.querySelector(".results__weakavg")?.textContent.trim() || "";
      /* The true average, from the log: every key's time since the key
         before it, spaces included, leaving out gaps over 2 seconds. */
      const d = window.__tt.keylog.slice(1).map((x) => x[1]).filter((ms) => ms > 0 && ms <= 2000);
      return { line, want: d.length ? Math.round(d.reduce((a, b) => a + b, 0) / d.length) : 0 };
    });
    const m = /^Your keys averaged (\d+) ms in this run, not counting pauses over 2 seconds\.$/.exec(got.line);
    chk(!got.line || (m && Math.abs(Number(m[1]) - got.want) <= 2), "the slow keys' line is the true average of every key, and says so", JSON.stringify(got));
    await ctx.close();
  } catch (e) { chk(false, "the slow keys' line", String(e && e.message || e)); }
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
