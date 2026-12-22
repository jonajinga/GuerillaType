/* check-metrics: engine/metrics.js reads a run back out of its
   keystroke log, in node, with no DOM. Builds small logs by hand and
   checks the per-second series, the four character counts and the
   word strip against what the engine would have done with the same
   keys. Node-only: `node scripts/check-metrics.mjs`. */

import { analyseRun, mistakeCosts, perSecondSeries, charStats, wordHistory, smoothSeries, consistency, wordCredit, makeWordCredit } from "../src/assets/js/engine/metrics.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END } from "../src/assets/js/share/codec.js";
import { plainKey } from "../src/assets/js/engine/plain-keys.js";
import { buildRows, applyFilter, sortRows, toCsv, histogram, applyPresetChange } from "../src/assets/js/stats/history.js";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "  -- " + extra}`);
  ok ? pass++ : fail++;
};
const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;

/* keys("abc", 100) -> three entries 100 ms apart, the first at 0. */
function keys(text, gap, first = 0) {
  return Array.from(text).map((ch, i) => [ch, i === 0 ? first : gap]);
}

console.log("\n## A clean run");
{
  const target = "the quick brown fox";
  const log = keys(target, 120);
  const r = analyseRun(log, target, { ms: 2400 });
  chk(r.correctKeys === 19 && r.totalKeys === 19 && r.wrongKeys === 0, "every key counted correct");
  chk(near(r.wpm, 95) && near(r.accuracy, 100), "net wpm and accuracy as the engine defines them", `${r.wpm} ${r.accuracy}`);
  chk(JSON.stringify(r.chars) === JSON.stringify({ correct: 19, incorrect: 0, extra: 0, missed: 0 }), "19 correct, nothing else");
  chk(r.series.seconds === 2 && r.series.ends[1] === 2400, "2.4 s is two buckets, the last running to 2400 ms", JSON.stringify(r.series.ends));
  chk(near(r.series.wpm[r.series.seconds - 1], r.wpm), "the last wpm point is the figure on the card");
  chk(r.series.errors.every((e) => e === 0), "no error marks");
  chk(r.words.length === 4 && !r.words[3].partial && near(r.words[3].burst, 100, 0.5), "four words, and the last one, typed to the end of the text, is finished with its own burst", JSON.stringify(r.words[3]));
  const cut = analyseRun(keys("the quick bro", 120), target, { ms: 2400 });
  chk(cut.words.length === 3 && cut.words[2].partial && cut.words[2].burst === null, "a run that ends inside a word leaves that word unfinished, with no burst", JSON.stringify(cut.words[2]));
  chk(r.words[1].word === "quick" && near(r.words[1].burst, 100, 0.5), "a word burst is chars-plus-space over the time since the last space", String(r.words[1].burst));
  chk(r.words.every((w) => w.clean && w.errors === 0), "every word clean");
}

console.log("\n## Errors, backspace, and the final state of the text");
{
  const target = "ab cd";
  // a, X (wrong for b), backspace, b, space, c, d
  const log = [["a", 0], ["X", 100], [MARK_BACKSPACE, 100], ["b", 100], [" ", 100], ["c", 100], ["d", 100]];
  const r = analyseRun(log, target, { ms: 1000 });
  chk(r.totalKeys === 6 && r.correctKeys === 5 && r.wrongKeys === 1, "backspace is not a keystroke; the wrong key still counts against accuracy", `${r.totalKeys} ${r.correctKeys} ${r.wrongKeys}`);
  chk(r.chars.correct === 5 && r.chars.incorrect === 0, "a corrected letter is correct in the final state", JSON.stringify(r.chars));
  chk(r.words[0].errors === 1 && r.words[0].clean === true && r.words[0].typed === "ab", "the word remembers the wrong key but reads clean");
  chk(r.series.errors.reduce((a, b) => a + b, 0) === 1, "one error mark in the series");

  const r2 = analyseRun([["a", 0], ["X", 100], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000 });
  chk(r2.chars.incorrect === 1 && r2.chars.correct === 4, "an uncorrected wrong letter is incorrect", JSON.stringify(r2.chars));
  chk(r2.words[0].clean === false && r2.words[0].typed === "aX", "and the word shows what was typed");

  // a, b, x (letter where the space should be), space (now wrong for c) ...
  const r3 = analyseRun([["a", 0], ["b", 100], ["x", 100], ["c", 100], ["d", 100]], target, { ms: 1000 });
  chk(r3.chars.extra === 1, "a letter typed where the word should have ended is extra", JSON.stringify(r3.chars));

  // a, space (word left early: b missed), c, d
  const r4 = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], "ab cd", { ms: 1000 });
  chk(r4.chars.missed === 1, "a space struck inside a word leaves a missed letter", JSON.stringify(r4.chars));
}

console.log("\n## Settings that change what a key means");
{
  const target = "ab cd";
  const stop = analyseRun([["a", 0], ["X", 100], ["b", 100], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { stopOnError: "letter" } });
  chk(stop.cursor === 5 && stop.chars.correct === 5 && stop.chars.incorrect === 0, "stop on error: a wrong key does not move the caret", JSON.stringify(stop.chars));
  chk(stop.wrongKeys === 1 && near(stop.accuracy, 500 / 6), "but it still costs accuracy", String(stop.accuracy));

  /* Skip punctuation clears marks with no key pressed: they count
     toward speed, never accuracy, which cannot pass 100% (the owner,
     22 November 2026: a dictation run showed 103%). */
  const skipP = analyseRun([["H", 0], ["i", 100], [" ", 100], ["y", 100], ["o", 100], ["u", 100]], "Hi, you.", { ms: 1000, prefs: { skipPunctuation: true } });
  chk(skipP.correctKeys === 7 && skipP.totalKeys === 6 && near(skipP.accuracy, 100), "skip punctuation: the marks cleared for you count toward speed, and accuracy stays at 100%", `${skipP.correctKeys} ${skipP.totalKeys} ${skipP.accuracy}`);

  const forgive = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { forgiveErrors: true } });
  chk(forgive.chars.missed === 1 && forgive.chars.correct === 4 && forgive.cursor === 5, "forgive errors: a dropped letter is missed and the run carries on", JSON.stringify(forgive.chars));

  const skip = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { spaceSkipsWords: true } });
  chk(skip.chars.missed === 1 && skip.cursor === 5 && skip.words.length === 2, "space skips words: the hole is missed, the next word is reached", JSON.stringify(skip.chars));

  const strict = analyseRun([["a", 0], [" ", 100], ["c", 100], ["d", 100]], target, { ms: 1000, prefs: { spaceSkipsWords: true, strictSpace: true } });
  chk(strict.cursor === 4 && strict.chars.missed === 1 && strict.chars.extra === 1 && strict.chars.incorrect === 1, "strict space outranks the skip: the space lands on b, and c and d fall one place late", `${strict.cursor} ${JSON.stringify(strict.chars)}`);

  const caps = analyseRun(keys("ab cd", 100), "Ab Cd", { ms: 1000, prefs: { ignoreCapitalization: true } });
  chk(caps.chars.correct === 5 && caps.wrongKeys === 0, "ignore capitalization folds case");
  const lazy = analyseRun(keys("cafe", 100), "café", { ms: 1000, prefs: { lazyMode: true } });
  chk(lazy.chars.correct === 4, "lazy mode folds accents");
  const punct = analyseRun([["a", 0], ["b", 100], [" ", 100], ["c", 100]], "ab, c", { ms: 1000, prefs: { skipPunctuation: true } });
  chk(punct.chars.correct === 5 && punct.wrongKeys === 0, "skip punctuation clears the comma for free", JSON.stringify(punct.chars));
}

console.log("\n## Markers and time");
{
  const target = "ab cd ef";
  const log = [["a", 0], ["b", 100], [" ", 100], [MARK_PAUSE, 300], ["c", 100], ["d", 100], [" ", 100], ["e", 100], [MARK_END, 50], ["f", 100]];
  const r = analyseRun(log, target, { ms: 1200 });
  chk(r.stoppedEarly === true && r.totalKeys === 7, "the end marker stops the walk; keys after it are not read");
  chk(r.lastKeyAt === 950, "the pause delta is active time and counts, and so is the time up to the stop", String(r.lastKeyAt));
  const wb = analyseRun([["a", 0], ["b", 100], [" ", 100], ["c", 100], [MARK_WORD_BACKSPACE, 100], ["c", 100], ["d", 100]], "ab cd", { ms: 800 });
  chk(wb.cursor === 5 && wb.chars.correct === 5 && wb.words.length === 2, "word backspace walks back to the start of the word", `${wb.cursor} ${wb.words.length}`);
  const timed = analyseRun(keys("abc", 100), "abc def", { ms: 30000 });
  chk(timed.series.seconds === 30 && near(timed.series.wpm[29], timed.wpm), "a timed run runs to the bell even when the keys stopped early", String(timed.series.seconds));
  chk(timed.series.raw.slice(1).every((v) => v === 0) === false || timed.series.burst[0] > 0, "the first second carries the keys");
  const sliver = analyseRun(keys("abcdef", 200), "abcdef", { ms: 1040 });
  chk(sliver.series.seconds === 1 && sliver.series.ends[0] === 1040, "a 40 ms sliver folds into the previous second", JSON.stringify(sliver.series.ends));
}

console.log("\n## The word strip after corrections");
{
  // "teh " then three backspaces and "he ": the commonest fix there is.
  const log = [["t", 0], ["e", 100], ["h", 100], [" ", 100], [MARK_BACKSPACE, 100], [MARK_BACKSPACE, 100], [MARK_BACKSPACE, 100], ["h", 100], ["e", 100], [" ", 100], ["c", 100], ["a", 100], ["t", 100]];
  const r = analyseRun(log, "the cat", { ms: 1300 });
  chk(r.words.map((w) => w.word).join("|") === "the|cat", "a word whose closing space was taken back is listed once, not twice", r.words.map((w) => w.word).join("|"));
  chk(near(r.words[0].burst, 4 / 5 / (900 / 60000), 0.5), "and it is timed from its first letter, not from the space it lost", String(r.words[0].burst));
  const sp = analyseRun([["a", 0], ["b", 100], [" ", 100], [MARK_BACKSPACE, 100], [" ", 100], ["c", 100], ["d", 100]], "ab cd", { ms: 700 });
  chk(sp.words.map((w) => w.word).join("|") === "ab|cd", "taking back only the space and typing it again lists the word once", sp.words.map((w) => w.word).join("|"));
  // Forgive errors, and the space between two words forgotten.
  const fg = analyseRun(keys("abcd ef", 100), "ab cd ef", { ms: 800, prefs: { forgiveErrors: true } });
  chk(fg.words.map((w) => w.word).join("|") === "ab|cd|ef", "a forgiven missing space still ends a word", fg.words.map((w) => w.word + ":" + w.typed).join("|"));
  const fg2 = analyseRun(keys("abcd", 100), "ab cd", { ms: 400, prefs: { forgiveErrors: true } });
  chk(fg2.words.map((w) => w.word).join("|") === "ab|cd", "and the word after it is not lost when the run ends there", fg2.words.map((w) => w.word).join("|"));
}

console.log("\n## The chart's last point is the card's number, whatever a key credited");
{
  const cases = [
    ["forgive errors", keys("ac def", 150), "abc def", { forgiveErrors: true }],
    ["space skips words", keys("a def", 150), "abc def", { spaceSkipsWords: true }],
    ["skip punctuation", keys("abcd ef", 150), "ab,cd ef", { skipPunctuation: true }],
    ["skip punctuation over a quote", keys("dont stop", 150), "don't stop", { skipPunctuation: true }],
  ];
  for (const [name, log, target, prefs] of cases) {
    const r = analyseRun(log, target, { prefs });
    chk(near(r.series.wpm[r.series.wpm.length - 1], r.wpm), `${name}: the last point is net wpm`, `${r.series.wpm.at(-1)} vs ${r.wpm}`);
  }
  const past = analyseRun([...keys("ab", 100), ["x", 100], ["y", 100]], "ab", { ms: 1000 });
  chk(near(past.series.wpm.at(-1), past.wpm), "keys typed past the end of the text credit nothing on the chart either", `${past.series.wpm.at(-1)} vs ${past.wpm}`);
  const one = analyseRun([["a", 0]], "a", { ms: 0 });
  chk(one.series.wpm.at(-1) === 0 && one.series.burst[0] === 0 && one.wpm === 0, "a run of no measurable length is 0 everywhere, as on the card", JSON.stringify(one.series));
}

console.log("\n## Wrappers and helpers");
{
  const target = "the quick brown fox";
  const log = keys(target, 120);
  chk(perSecondSeries(log, target, { ms: 2400 }).seconds === 2, "perSecondSeries returns the series");
  chk(charStats(log, target, { ms: 2400 }).correct === 19, "charStats returns the four counts");
  chk(wordHistory(log, target, { ms: 2400 }).length === 4, "wordHistory returns the words");
  chk(JSON.stringify(smoothSeries([0, 10, 20, 30], 3)) === JSON.stringify([5, 10, 20, 25]), "smoothSeries averages a centred window, edges over what is there");
  chk(JSON.stringify(smoothSeries([1, 2, 3], 1)) === JSON.stringify([1, 2, 3]), "smoothSeries with width 1 is the identity");
  chk(consistency([50, 50, 50]) === 100 && consistency([]) === null && consistency([80]) === null, "consistency is 100 for a steady run, and none (null) with fewer than two finished words");
  const e = analyseRun([], "abc", { ms: 0 });
  chk(e.series.seconds === 1 && e.chars.correct === 0 && e.words.length === 0, "an empty log is a quiet run, not a crash");
  const g = analyseRun(null, null, {});
  chk(g.totalKeys === 0, "nulls are tolerated");
}

/* ── The real engine against the walk ─────────────────────────────

   analyseRun is a re-telling of TypingEngine.onChar, and a re-telling
   drifts: a review found the two disagreeing on skip punctuation, on
   the chart's last point, and on keys typed during a pause, while every
   hand-built case above passed, because the cases encoded the walk's
   answer rather than the engine's. So this section drives the REAL
   engine (typing-engine.js, with no DOM: capture off, a virtual clock,
   a renderer that only records what it would paint) over random runs
   under every combination of the seven settings that change what a key
   means, reads each run back with analyseRun, and requires the same
   numbers: wpm, raw, accuracy, wrong keys, keystrokes, the caret, the
   four character counts against what the engine painted, and the
   chart's last point against the card's wpm. A fixed seed, so a failure
   is the same failure on every machine. */
console.log("\n## The real engine and analyseRun agree on random runs (every settings mask)");
{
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

  let seed = 20261008;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const POOL = ["the", "cat", "Dog", "café", "naïve", "über", "I", "it's", "well-known", "end.", "yes,", "why?", "go!", "İstanbul", "kız", "niño", "a", "to", "and", "Hello,", "x;", "say:", "\"quote\"", "12", "ok", "Ama", "Été", "no", "be", "Is",
    /* Literature's own characters, each typed with its plain key
       (engine/plain-keys.js): the walk must judge them as the engine does. */
    "ago\u2014never", "1939\u20131945", "it\u2019s", "\u201Cyes,\u201D", "\u2018no\u2019", "D\u2E3A"];
  const PUNCT = /[.,;:'"!?\-]/;
  const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
  const strip = (c) => c.normalize("NFD").replace(/[̀-ͯ]/g, "");
  const NAMES = ["stopOnError", "spaceSkipsWords", "forgiveErrors", "ignoreCapitalization", "skipPunctuation", "lazyMode", "strictSpace"];

  function drive(prefs, locale, mode) {
    const n = 4 + Math.floor(rnd() * 18);
    const target = Array.from({ length: n }, () => pick(POOL)).join(" ");
    let clock = 50000;
    let result = null;
    const painted = [];
    const eng = new TypingEngine({
      host: fakeEl(), inputEl: null, textEl: fakeEl(), capture: false, mode, durationSec: 5 + Math.floor(rnd() * 30),
      now: () => clock, freedom: !prefs.stopOnError, stopOnError: prefs.stopOnError ? "letter" : "off",
      spaceSkipsWords: prefs.spaceSkipsWords, forgiveErrors: prefs.forgiveErrors, ignoreCapitalization: prefs.ignoreCapitalization,
      skipPunctuation: prefs.skipPunctuation, lazyMode: prefs.lazyMode, strictSpace: prefs.strictSpace, locale,
      onFinish: (r) => { result = r; },
    });
    eng.renderer = {
      setText() { painted.length = 0; }, appendText() {}, moveCaretTo() {},
      setCorrect(i) { painted[i] = { ok: true }; },
      setIncorrect(i, ch) { painted[i] = { ok: false, ch }; },
      setUntyped(i) { delete painted[i]; },
    };
    eng.start(target);
    const timed = mode === "time";
    let pausedUntil = 0;
    for (let step = 0; step < 260 && !eng.finished; step++) {
      clock += rnd() < 0.03 ? 1500 + Math.floor(rnd() * 4000) : 30 + Math.floor(rnd() * 320);
      if (pausedUntil && clock >= pausedUntil) { eng._userPaused = false; eng.resumeTimer(); pausedUntil = 0; }
      /* Most pauses are sat out; some are typed through, which must
         end the pause (typing-engine.js _resumeOnKey). */
      if (pausedUntil && rnd() < 0.85) continue;
      if (pausedUntil) pausedUntil = 0;
      if (timed && eng.running && !eng._pauseAt && clock - eng.startTs >= eng.duration) { clock = eng.startTs + eng.duration + Math.floor(rnd() * 16); eng.finish(); break; }
      /* Pause, half a second after the last key (the engine refuses a
         pause inside 450 ms of one), and never past a timed run's
         bell: in the page the frame loop ends the run at the bell, so
         nobody can pause after it. */
      if (eng.running && rnd() < 0.01 && (!timed || clock + 500 - eng.startTs < eng.duration)) {
        clock += 500;
        eng.pauseTimer("user-pause");
        if (eng._pauseAt) { eng._userPaused = true; pausedUntil = clock + 2000 + Math.floor(rnd() * 20000); continue; }
      }
      if (rnd() < 0.004) break;
      const arr = eng.targetArr, cur = eng.cursor, exp = arr[cur];
      if (exp === undefined && !timed) break;
      const r = rnd();
      let k;
      if (r < 0.70) {
        k = exp === undefined ? pick(LETTERS) : exp;
        if (exp !== undefined && plainKey(exp) !== exp && rnd() < 0.7) k = plainKey(exp);
        if (exp !== undefined && PUNCT.test(exp) && rnd() < 0.6) { let j = cur; while (j < arr.length && PUNCT.test(arr[j])) j++; k = arr[j] === undefined ? " " : arr[j]; }
        if (rnd() < 0.25) k = rnd() < 0.5 ? k.toLowerCase() : k.toUpperCase();
        if (rnd() < 0.4) k = strip(k);
        k = Array.from(k)[0] || "a";
      } else if (r < 0.76) k = pick(LETTERS);
      else if (r < 0.80) k = arr[cur + 1] === undefined ? "z" : arr[cur + 1];
      else if (r < 0.84) k = " ";
      else if (r < 0.90) { eng.onBackspace(false); continue; }
      else if (r < 0.92) { eng.onBackspace(true); continue; }
      else k = exp === undefined ? "q" : exp;
      eng.onChar(k, clock);
    }
    if (!eng.finished) {
      if (eng._pauseAt) { clock += 10; eng._userPaused = false; eng.resumeTimer(); }
      if (timed && eng.running) { clock = Math.max(clock, eng.startTs + eng.duration); eng.finish(); }
      else { if (eng.startTs === 0) eng.startTs = clock; eng._stopped = true; eng.finish(); }
    }
    return { result, painted, target };
  }
  function paintedClasses(target, painted, cursor) {
    const arr = Array.from(target);
    const out = { correct: 0, incorrect: 0, extra: 0, missed: 0 };
    for (let i = 0; i < Math.min(cursor, arr.length); i++) {
      const s = painted[i];
      if (!s) { out.missed++; continue; }
      if (s.ok) { out.correct++; continue; }
      if (s.ch === "·") { out.missed++; continue; }
      if (arr[i] === " ") { out.extra++; continue; }
      if (s.ch === " ") { out.missed++; continue; }
      out.incorrect++;
    }
    return out;
  }

  const PER_MASK = 4;
  const tally = {};
  let runs = 0, bad = 0, first = null;
  for (let mask = 0; mask < 128; mask++) {
    const prefs = {};
    NAMES.forEach((k, i) => { prefs[k] = !!(mask & (1 << i)); });
    for (let rep = 0; rep < PER_MASK; rep++) {
      const locale = rnd() < 0.3 ? "tr" : undefined;
      const mode = rnd() < 0.5 ? "quote" : "time";
      const d = drive(prefs, locale, mode);
      if (!d.result) continue;
      runs++;
      const r = d.result;
      const a = analyseRun(r.keylog, r.target, { ms: r.ms, prefs: { ...prefs, stopOnError: prefs.stopOnError ? "letter" : "off" }, locale, mode });
      const diffs = [];
      const close = (x, y) => Math.abs(x - y) <= 0.05;
      if (!close(a.wpm, r.wpm)) diffs.push("wpm");
      if (!close(a.raw, r.raw)) diffs.push("raw");
      if (!close(a.accuracy, r.accuracy)) diffs.push("accuracy");
      if (a.totalKeys !== r.chars) diffs.push("keystrokes");
      if (a.wrongKeys !== r.errors) diffs.push("wrongKeys");
      if (a.cursor !== r.endCursor) diffs.push("caret");
      if (JSON.stringify(a.chars) !== JSON.stringify(paintedClasses(r.target, d.painted, r.endCursor))) diffs.push("chars");
      if (!close(a.series.wpm[a.series.wpm.length - 1], r.wpm)) diffs.push("seriesLast");
      if (diffs.length) {
        bad++;
        for (const k of diffs) tally[k] = (tally[k] || 0) + 1;
        if (!first) first = { mask, mode, locale, diffs, target: d.target, ms: r.ms, readMs: a.ms, wpm: r.wpm, readWpm: a.wpm, keys: r.keylog.map((e) => e[0]).join("") };
      }
    }
  }
  chk(runs >= 400, `${runs} random runs were driven through the real engine`, runs);
  chk(bad === 0, "the engine and analyseRun agree on every one of them", bad ? `${bad} disagree: ${JSON.stringify(tally)}; first ${JSON.stringify(first).slice(0, 400)}` : "");
}

/* The engine's own verdicts on the cases the review raised, so that a
   change to either side shows up by name and not only as a fuzz count. */
console.log("\n## The engine on the reviewed cases");
{
  const { TypingEngine } = await import("../src/assets/js/engine/typing-engine.js");
  const fakeHost = () => ({ dataset: {}, style: {}, innerHTML: "", appendChild() {}, setAttribute() {}, removeAttribute() {}, querySelector() { return null; }, classList: { add() {}, remove() {}, toggle() {} } });
  const run = (target, typed, opts = {}) => {
    let clock = 1000, result = null;
    const eng = new TypingEngine({ host: fakeHost(), inputEl: null, textEl: fakeHost(), capture: false, mode: "quote", now: () => clock, freedom: true, onFinish: (r) => { result = r; }, ...opts });
    eng.renderer = { setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {} };
    eng.start(target);
    for (const step of typed) {
      if (step === "PAUSE") { clock += 500; eng.pauseTimer("user-pause"); continue; }
      clock += step.wait || 150;
      eng.onChar(step.k || step);
    }
    if (!eng.finished) { eng._stopped = true; eng.finish(); }
    return { eng, result };
  };
  const sp = run("ab, c", ["a", "b", " ", "c"], { skipPunctuation: true });
  chk(sp.result.errors === 0 && sp.result.correctChars === 5, "skip punctuation: the space typed where the comma stood is not a slip", `${sp.result.errors} errors, ${sp.result.correctChars} correct`);
  /* One key for one character (plans/copy.md, Typography): the plain
     key types a dash and a curly quote everywhere, and an accented
     letter in library texts; "--" for a dash sets the second hyphen
     aside, unlogged; a third is an ordinary wrong key. */
  const dash = run("a\u2014b \u201Cc\u2019d\u201D", ["a", "-", "b", " ", "\"", "c", "'", "d", "\""]);
  chk(dash.result.errors === 0 && dash.result.correctChars === 9, "a hyphen types an em dash, and ' and \" type curly quotes", `${dash.result.errors} errors, ${dash.result.correctChars} correct`);
  const two = run("a\u2014b", ["a", "-", "-", "b"]);
  chk(two.result.errors === 0 && two.result.keylog.length === 3, "\"--\" types an em dash: the second hyphen is set aside and not logged", `${two.result.errors} errors, ${two.result.keylog.length} keys logged`);
  const three = run("a\u2014b", ["a", "-", "-", "-", "b"]);
  chk(three.result.errors === 1, "a third hyphen is an ordinary wrong key", `${three.result.errors} errors`);
  const en = run("1\u20132", ["1", "-", "2"]);
  chk(en.result.errors === 0, "a hyphen types an en dash", `${en.result.errors} errors`);
  const acc = run("caf\u00E9", ["c", "a", "f", "e"]);
  chk(acc.result.errors === 0, "in a library text (a quote) a plain e types \u00E9", `${acc.result.errors} errors`);
  const accKey = run("caf\u00E9", ["c", "a", "f", "\u00E9"]);
  chk(accKey.result.errors === 0, "...and the accented key types it too", `${accKey.result.errors} errors`);
  const words = run("caf\u00E9", ["c", "a", "f", "e"], { mode: "words" });
  chk(words.result.errors === 1, "in a word test (a French list) the accent is still asked for", `${words.result.errors} errors`);
  const back2 = analyseRun(two.result.keylog, two.result.target, { ms: two.result.ms, mode: "quote" });
  chk(back2.cursor === 3 && near(back2.wpm, two.result.wpm, 0.05), "the run read back from its log agrees", `${back2.cursor}, ${back2.wpm} vs ${two.result.wpm}`);
  const pz = run("abcd ef", ["a", "b", "c", "PAUSE", { k: "d", wait: 2000 }, " ", "e", "f"]);
  const back = analyseRun(pz.result.keylog, pz.result.target, { ms: pz.result.ms });
  chk(!pz.eng._pauseAt && near(back.wpm, pz.result.wpm, 0.05), "a key typed while paused ends the pause, and the log and the card agree on the time", `${back.wpm} vs ${pz.result.wpm}`);
}

console.log("\n## History rows, filters, CSV, histogram (node side)");
{
  const sessions = [
    { id: "a", at: "2026-03-01T10:00:00.000Z", mode: "time", duration: 30, wpm: 60, raw: 65, acc: 97, cons: 70, chars: 300, correctChars: 290, errors: 10, lang: "en-1k", rule: "standard", cs: [290, 5, 2, 3], link: { dur: 30 } },
    { id: "b", at: "2026-03-02T10:00:00.000Z", mode: "time", duration: 30, wpm: 70, raw: 75, acc: 98, cons: 72, chars: 350, correctChars: 340, errors: 10, lang: "en-1k", rule: "standard" },
    { id: "c", at: "2026-03-03T10:00:00.000Z", mode: "words", wpm: 50, raw: 55, acc: 95, cons: 60, chars: 250, correctChars: 240, errors: 10, lang: "de-1k", rule: "standard", link: { words: 50 } },
    { id: "d", at: "2026-03-04T10:00:00.000Z", mode: "time", duration: 60, wpm: 300, raw: 310, acc: 99, cons: 90, chars: 1500, correctChars: 1490, errors: 10, lang: "en-1k", rule: "standard", suspect: true },
    { id: "e", at: "2026-03-05T10:00:00.000Z", mode: "quote", wpm: 55, raw: 60, acc: 96, cons: 65, chars: 120, correctChars: 115, errors: 5, lang: "en", rule: "standard", len: "q:short" },
  ];
  const rows = buildRows(sessions);
  chk(rows.length === 5, "one row per session");
  chk(rows.find((r) => r.id === "b").pb && !rows.find((r) => r.id === "a").pb, "the faster 30 s run is the best, the slower is not");
  chk(rows.find((r) => r.id === "c").pb && rows.find((r) => r.id === "e").pb, "a different mode or length is its own record");
  chk(!rows.find((r) => r.id === "d").pb, "a flagged run never holds a best");
  chk(rows.find((r) => r.id === "a").len === "d:30" && rows.find((r) => r.id === "c").len === "w:50" && rows.find((r) => r.id === "e").len === "q:short", "length keys: seconds, words, or a quote's length");
  chk(rows.find((r) => r.id === "b").cs === null, "a session without cs is carried, not dropped");
  chk(applyFilter(rows, { mode: "time" }).length === 3, "filter by mode");
  chk(applyFilter(rows, { lang: "de-1k" }).length === 1, "filter by list");
  chk(applyFilter(rows, { len: "d:30" }).length === 2, "filter by length");
  chk(applyFilter(rows, { from: "2026-03-02", to: "2026-03-04" }).length === 3, "filter by date range, inclusive");
  chk(applyFilter(rows, { pb: true }).length === 3, "personal bests only");
  const byWpm = sortRows(rows, "wpm", "desc");
  chk(byWpm[0].id === "d" && byWpm[4].id === "c", "sort by wpm descending");
  const byMode = sortRows(rows, "mode", "asc");
  chk(byMode[0].mode === "quote" && byMode[4].mode === "words", "sort by a string column");
  const csv = toCsv(applyFilter(rows, { mode: "time" }));
  const lines = csv.trim().split("\r\n");
  chk(lines.length === 4 && lines[0].startsWith("id,at,day,mode,list"), "CSV has a header and one line per row", lines[0].slice(0, 40));
  chk(lines.some((l) => l.includes(",290,5,2,3,")), "CSV carries the four character counts", lines[1]);
  chk(toCsv([{ ...rows[0], lang: "a,\"b\"" }]).includes("\"a,\"\"b\"\"\""), "CSV quotes a field with a comma or a quote");
  const h = histogram(rows);
  chk(h.bins.reduce((s, b) => s + b.n, 0) === 4 && h.flagged === 1, "every clean row lands in a bin, and the flagged one is counted apart", JSON.stringify([h.bins.reduce((s, b) => s + b.n, 0), h.flagged]));
  chk(histogram([]).bins.length === 0, "no rows, no bins");
  chk(histogram(rows.filter((r) => r.wpm < 100)).width === 5 || histogram(rows.filter((r) => r.wpm < 100)).width === 10, "a narrow spread gets narrow bars");
  const wide = histogram(buildRows([{ at: "2026-01-01T00:00:00Z", wpm: 10 }, { at: "2026-01-02T00:00:00Z", wpm: 400 }]));
  chk(wide.bins.length <= 15 && wide.bins.length >= 6, "a wide spread is drawn in six to fifteen bars, not forty", `${wide.bins.length} bars of ${wide.width}`);
}

console.log("\n## History: the reviewed cases");
{
  const S = (id, at, over) => ({ id, at, mode: "time", duration: 30, wpm: 60, raw: 62, acc: 97, cons: 70, chars: 300, correctChars: 290, errors: 10, lang: "en-1k", rule: "standard", ...over });
  // Length sorts by number, seconds before words, and rows with no length go last both ways.
  const lens = buildRows([
    S("a", "2026-03-01T00:00:00Z", { duration: 120, link: { dur: 120 } }),
    S("b", "2026-03-02T00:00:00Z", { duration: 15, link: { dur: 15 } }),
    S("c", "2026-03-03T00:00:00Z", { duration: 60, link: { dur: 60 } }),
    S("d", "2026-03-04T00:00:00Z", { mode: "words", duration: null, link: { words: 100 } }),
    S("e", "2026-03-05T00:00:00Z", { mode: "words", duration: null, link: { words: 25 } }),
    S("f", "2026-03-06T00:00:00Z", { mode: "quote", duration: null }),
  ]);
  const asc = sortRows(lens, "len", "asc").map((r) => r.lenLabel || "none").join(" ");
  const desc = sortRows(lens, "len", "desc").map((r) => r.lenLabel || "none").join(" ");
  chk(asc === "15s 60s 120s 25 words 100 words none", "Length sorts by number, ascending", asc);
  chk(desc === "100 words 25 words 120s 60s 15s none", "and descending, with a row of no length last either way", desc);
  // Old runs without counts go last when sorting by mistakes, both ways.
  const cs = buildRows([S("x", "2026-03-01T00:00:00Z", {}), S("y", "2026-03-02T00:00:00Z", { cs: [290, 0, 0, 0] }), S("z", "2026-03-03T00:00:00Z", { cs: [280, 3, 1, 1] })]);
  chk(sortRows(cs, "cs", "asc").map((r) => r.id).join("") === "yzx" && sortRows(cs, "cs", "desc").map((r) => r.id).join("") === "zyx", "runs recorded before the counts sort last, not first", sortRows(cs, "cs", "asc").map((r) => r.id).join(""));
  // A tie goes to the earlier run (rows arrive newest first).
  const tie = buildRows([S("new", "2026-05-01T00:00:00Z", { wpm: 84.4 }), S("old", "2026-03-01T00:00:00Z", { wpm: 84.4 })]);
  chk(tie.find((r) => r.id === "old").pb && !tie.find((r) => r.id === "new").pb, "a tie for a best goes to the earlier run, as on the results card");
  // The word list is part of a best only where the text came from it.
  const q = buildRows([
    S("q1", "2026-03-01T00:00:00Z", { mode: "quote", duration: null, wpm: 90, lang: "en-1k", len: "q:short" }),
    S("q2", "2026-03-02T00:00:00Z", { mode: "quote", duration: null, wpm: 60, lang: "de-1k", len: "q:short" }),
    S("t1", "2026-03-03T00:00:00Z", { wpm: 90, lang: "en-1k" }),
    S("t2", "2026-03-04T00:00:00Z", { wpm: 60, lang: "de-1k" }),
  ]);
  chk(q.find((r) => r.id === "q1").pb && !q.find((r) => r.id === "q2").pb, "two quotes typed under different lists are one kind of run: one best");
  chk(q.find((r) => r.id === "t1").pb && q.find((r) => r.id === "t2").pb, "two timed tests under different lists are two kinds: two bests");
  /* The rest of the setup splits a best too, on the Personal bests
     panel's own key (engine/test-rules.js); a run that set no best, or
     one recorded before setups were kept, holds none. */
  const split = buildRows([
    S("s1", "2026-03-01T00:00:00Z", { wpm: 80 }),
    S("s2", "2026-03-02T00:00:00Z", { wpm: 70, extras: "p" }),
    S("s3", "2026-03-03T00:00:00Z", { wpm: 75, rule: "assisted" }),
    S("s4", "2026-03-04T00:00:00Z", { wpm: 72, layout: "dvorak" }),
    S("s5", "2026-03-05T00:00:00Z", { wpm: 90, noBest: "early" }),
    S("s6", "2026-03-06T00:00:00Z", { wpm: 95, rule: undefined }),
    S("s7", "2026-03-07T00:00:00Z", { mode: "zen", duration: null, wpm: 99 }),
  ]);
  const pbOf = (id) => split.find((r) => r.id === id).pb;
  chk(["s1", "s2", "s3", "s4"].every(pbOf), "extras, the rule level and the keyboard layout each keep a best of their own", split.filter((r) => r.pb).map((r) => r.id).join());
  chk(!pbOf("s5") && !pbOf("s6") && !pbOf("s7"), "a run that set no best, a run from before setups were kept, and practice hold none", JSON.stringify(split.map((r) => [r.id, r.pb])));
  // Spreadsheet formulas are neutralised; numbers are not touched.
  const evil = toCsv([{ ...cs[0], mode: "-1-1", lang: "=HYPERLINK(\"https://x.invalid/?\"&A2,\"x\")", layout: "@SUM(1+1)", id: "+cmd", wpm: -3 }]).split("\r\n")[1];
  chk(evil.startsWith("'+cmd,") && evil.includes(",'-1-1,") && evil.includes("\"'=HYPERLINK(") && evil.includes(",'@SUM(1+1),") && evil.includes(",-3,"), "CSV text that a spreadsheet would run as a formula starts with an apostrophe; a negative number stays a number", evil.slice(0, 160));
  // Preset changes apply to the stored list, by name.
  const stored = [{ name: "Quotes", f: { mode: "quote" } }, { name: "Timed", f: { mode: "time" } }];
  const saved = applyPresetChange(stored, { type: "save", name: "German", f: { lang: "de-1k" } });
  chk(saved.map((p) => p.name).join() === "Quotes,Timed,German", "saving a preset adds to the list as stored, keeping one saved elsewhere", saved.map((p) => p.name).join());
  chk(applyPresetChange(saved, { type: "delete", name: "Quotes" }).map((p) => p.name).join() === "Timed,German", "deleting removes by name, not by position");
  chk(applyPresetChange(stored, { type: "save", name: "Timed", f: { mode: "time", len: "d:60" } })[1].f.len === "d:60", "saving under an existing name replaces it");
}

console.log("\n## Whole-word credit (release 561)");
{
  const wc = (text, mask) => wordCredit(Array.from(text), (i) => mask[i] === "1");
  chk(wc("the cat", "1111111") === 7, "a run with every word right counts every character, spaces included");
  chk(wc("the cat", "1011111") === 3, "a word with a mistake left in counts for nothing, nor does the space after it");
  chk(wc("the cat", "1111110") === 4 && wc("the cat", "1111000") === 4, "a word the time cut off counts for nothing");
  chk(wc("the  cat", "11111111") === 8 && wc(" ab", "111") === 3, "every space after a right word counts, and a space before the first word");
  /* The one-step counter agrees with the count from scratch on every order of changes. */
  let agree = true;
  const text = Array.from("one two  three four");
  for (let seed = 1; seed < 400 && agree; seed++) {
    const c = makeWordCredit(text), on = new Array(text.length).fill(false);
    let x = seed;
    for (let k = 0; k < 60; k++) {
      x = (x * 1103515245 + 12345) % 2147483648;
      const i = x % text.length, v = (x >> 8) % 3 !== 0;
      c.set(i, v); on[i] = v;
      if (c.total !== wordCredit(text, (j) => on[j])) { agree = false; break; }
    }
  }
  chk(agree, "the one-step counter agrees with the count from scratch after every change");
  /* The replay: a word left wrong costs its whole length, and its fix gives it back. */
  const log = (s) => Array.from(s).map((ch, i) => [ch === "<" ? MARK_BACKSPACE : ch, i ? 200 : 0]);
  const left = analyseRun(log("thw cat"), "the cat", { ms: 60000 });
  const fixed = analyseRun(log("thw<e cat"), "the cat", { ms: 60000 });
  chk(left.netChars === 3 && left.charsNet === 6, "analyseRun: the wrong word earns nothing (3), where the old rule gave 6", `${left.netChars} ${left.charsNet}`);
  chk(fixed.netChars === 7, "analyseRun: fixed before the end, the word counts again", String(fixed.netChars));
  const last = left.series && left.series.length ? left.series[left.series.length - 1] : null;
  chk(Math.abs(left.wpm - (3 / 5)) < 1e-9 && Math.abs(left.charsWpm - (6 / 5)) < 1e-9, "analyseRun: speed is whole words, with the old speed beside it for the account service", `${left.wpm} ${left.charsWpm}`);
  /* The longest stretch without a mistake (S1): right keys in a row; a
     wrong key ends it, and a backspace neither adds nor ends. */
  chk(analyseRun(log("the cat"), "the cat", { ms: 60000 }).cleanStretch === 7, "analyseRun: a clean run's stretch is every key", String(analyseRun(log("the cat"), "the cat", { ms: 60000 }).cleanStretch));
  chk(fixed.cleanStretch === 5, "analyseRun: the stretch starts again after a wrong key, and the backspace adds nothing (thw<e cat: 5)", String(fixed.cleanStretch));
  chk(analyseRun(log("x"), "the cat", { ms: 60000 }).cleanStretch === 0, "analyseRun: a run of one wrong key has no stretch");
}

console.log("\n## What each mistake cost (S2)");
{
  const log = (s) => Array.from(s).map((ch, i) => [ch === "<" ? MARK_BACKSPACE : ch, i ? 200 : 0]);
  const one = mistakeCosts(log("thw<e cat"), "the cat", { ms: 60000 });
  const m = one.list[0];
  chk(one.list.length === 1, "mistakeCosts: one fixed mistake gives one entry", String(one.list.length));
  /* w typed at 400 ms, Backspace at 600, e at 800: 200 to notice, 200 to fix. */
  chk(m && m.notice === 200 && m.fix === 200 && m.word === "the" && m.k === 2, "mistakeCosts: notice, fix, word and k are right", JSON.stringify(m));
  chk(m && m.cost > 0 && one.total > 0 && one.notice === 200 && one.fix === 200, "mistakeCosts: the cost is above 0 and the sums add up", JSON.stringify(one));
  chk(mistakeCosts(log("thw cat"), "the cat", { ms: 60000 }).list.length === 0, "mistakeCosts: a mistake left in gives none");
  const two = mistakeCosts(log("thw<e cax<t"), "the cat", { ms: 60000 });
  const slow = mistakeCosts([["t", 0], ["x", 200], [MARK_BACKSPACE, 1000], ["h", 200], ["e", 200], [" ", 200], ["c", 200], ["a", 200], ["z", 200], [MARK_BACKSPACE, 200], ["t", 200]], "the cat", { ms: 60000 });
  chk(slow.list.length === 2 && slow.list[0].cost >= slow.list[1].cost && slow.list[0].word === "the" && slow.list[1].word === "cat", "mistakeCosts: two mistakes come out worst first", JSON.stringify(slow.list));
  chk(two.list.length === 2, "mistakeCosts: two separate mistakes make two entries", String(two.list.length));
  /* A mistake left in, then a later one fixed: the later one still counts. */
  const after = mistakeCosts(log("thw cax<t"), "the cat", { ms: 60000 });
  chk(after.list.length === 1 && after.list[0].word === "cat", "mistakeCosts: a mistake left in does not hide a later one that was fixed", JSON.stringify(after.list));
  const clean = mistakeCosts(log("the cat"), "the cat", { ms: 60000 });
  chk(clean.list.length === 0 && clean.total === 0, "mistakeCosts: a clean run gives an empty list and a total of 0");
}

/* One run, one speed (release 612c). A browser's clock has fractions of a
   millisecond, and the log holds whole ones. Rounded gap by gap, the log
   added up to another length than the card's time, so the card and the
   replay, the board or a duel's other side showed two speeds for one run.
   Here the clock has fractions, as the page's does, and the card and the
   run read back from its log must give the very same numbers. */
console.log("\n## One run, one speed: a clock with fractions");
{
  const { TypingEngine } = await import("../src/assets/js/engine/typing-engine.js");
  const { encodeLog, decodeLog, QUANTA } = await import("../src/assets/js/share/codec.js");
  const { netWpm } = await import("../src/assets/js/engine/metrics.js");
  const fakeHost = () => ({ dataset: {}, style: {}, innerHTML: "", appendChild() {}, setAttribute() {}, removeAttribute() {}, querySelector() { return null; }, classList: { add() {}, remove() {}, toggle() {} } });
  let s = 612;
  const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
  const TEXT = "the quick brown fox jumps over the lazy dog and runs on past the river to the old mill by the road ".repeat(3).trim();
  const drive = (end, opts = {}) => {
    let clock = 1000 + rnd() * 50, result = null, gaps = 0, before = null;
    const eng = new TypingEngine({ host: fakeHost(), inputEl: null, textEl: fakeHost(), capture: false, mode: "quote", now: () => clock, freedom: true, onFinish: (r) => { result = r; }, ...opts });
    eng.renderer = { setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {}, setSkipped() {} };
    eng.start(TEXT);
    const stopAt = end === "typed" ? Infinity : 40 + Math.floor(rnd() * 200);
    for (let i = 0; !eng.finished && i < 2000; i++) {
      clock += 45 + rnd() * 140;
      if (i === 25 && end === "paused") { clock += 500; eng.pauseTimer("user-pause"); clock += 3000 + rnd() * 9000; eng.resumeTimer(); clock += 80 + rnd() * 40; }
      if (i >= stopAt && end === "stopped") { eng._stopped = true; eng.finish(); break; }
      if (i >= stopAt && end === "skipped") { eng.skip(TEXT.length); break; }
      if (rnd() < 0.03 && eng.cursor > 0) eng.onBackspace(rnd() < 0.3);
      else eng.onChar(rnd() < 0.03 ? "z" : eng.targetArr[eng.cursor]);
      if (before !== null) gaps += Math.round(clock - before);
      before = clock;
    }
    return { r: result, gaps, sum: result.keylog.reduce((n, e) => n + e[1], 0) };
  };
  for (const end of ["typed", "stopped", "paused", "skipped"]) {
    let bad = "", oldWay = 0;
    for (let i = 0; i < 300; i++) {
      const { r, sum, gaps } = drive(end);
      const a = analyseRun(r.keylog, r.target, { mode: "quote", ms: sum });
      if (gaps !== r.ms) oldWay++;
      if (!Number.isInteger(r.ms) || sum !== r.ms || a.wpm !== r.wpm || a.raw !== r.raw || a.accuracy !== r.accuracy) bad = bad || JSON.stringify({ ms: r.ms, sum, card: r.wpm, replay: a.wpm });
      if (!r.keylog.every((e) => Number.isInteger(e[1]) && e[1] >= 0)) bad = bad || "a gap that is no whole number";
    }
    chk(!bad, `300 runs, ${end}: the log adds up to the card's time, and speed, raw and accuracy are the same numbers`, bad);
    if (end === "typed") chk(oldWay > 200, "the clock is one that gaps rounded one by one got wrong", `${oldWay} of 300`);
  }
  {
    /* The ladder's coarser clocks: the whole within half a quantum, so a
       long run in a link keeps its speed. */
    let bad = "";
    for (let i = 0; i < 60; i++) {
      const { r } = drive("typed");
      for (const quantum of QUANTA) {
        const back = decodeLog(encodeLog(r.keylog, { quantum })).entries;
        const sum = back.reduce((n, e) => n + e[1], 0);
        if (back.length !== r.keylog.length || Math.abs(sum - r.ms) > quantum / 2) bad = bad || `quantum ${quantum}: ${sum} for ${r.ms}`;
        if (quantum === 1 && JSON.stringify(back) !== JSON.stringify(r.keylog)) bad = bad || "quantum 1 changed the log";
      }
    }
    chk(!bad, "through the link's wire format at 1, 2, 4 and 8 ms, the whole is within half a step", bad);
  }
  chk(netWpm(250, 24000) === 125, "250 characters in 24 seconds is 125 wpm");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
