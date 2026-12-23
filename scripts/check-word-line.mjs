/* check-word-line: a slip spoils only its own word (plans/slips.md).

   A. The rule, case by case, on the real engine: what each slip counts,
      where the cursor stands, and that one Backspace undoes one key.
   B. The engine and the walk (metrics.js analyseRun) read every run the
      same, over random runs under every setting that changes what a key
      means, and over runs typed by a typist who types on after a slip.
   C. A run without a slip is the same run under both rules.
   D. The mark: a log says which rule it was typed by and is read by that
      rule; a log without a mark is read as it always was; the mark counts
      for nothing.
   E. A race or a duel, which stops at a mistake, is the same run under
      both rules, and is never marked.
   F. The judge refuses a marked log where the rule was not offered.

   Node-only: `node scripts/check-word-line.mjs` (npm run word-line). */

import { readFileSync } from "node:fs";
import { typist, play, noPage, keysOf } from "./lib/typist.mjs";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { analyseRun, mistakeCosts, wordCredit } from "../src/assets/js/engine/metrics.js";
import { errorKinds, KINDS } from "../src/assets/js/engine/error-kinds.js";
import { verifyRun } from "../src/assets/js/engine/verify.js";
import { activeMsOfLog } from "../src/assets/js/engine/active-time.js";
import { rankedText } from "../src/assets/js/engine/ranked.js";
import { furthestCursor, preflight, ruleNote, RANKED_ENGINE } from "../src/assets/js/lb/boards.js";
import { qualifyingBoard } from "../src/assets/js/lb/qualifying.js";
import { encodeLog, decodeLog, fromBase64Url, linesUp, withoutRule, MARK_RULE, MARK_BACKSPACE, VERSION_RULE, VERSION } from "../src/assets/js/share/codec.js";
noPage();
const { TypingEngine } = await import("../src/assets/js/engine/typing-engine.js");

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || extra === "" ? "" : "  -- " + String(extra).slice(0, 500)}`); ok ? pass++ : fail++; };
const near = (a, b, e = 1e-9) => a === b || Math.abs(a - b) <= e;
const run = (text, s, engine = {}, opts = {}) => play(TypingEngine, text, typeof s === "string" ? keysOf(s) : s, { ...opts, engine: { lineUp: true, ...engine } });
/* Where the walk and the engine part, or "". */
const parts = (r, opts = {}) => {
  const a = analyseRun(decodeLog(encodeLog(r.keylog)).entries, r.target, { ms: r.ms, ...opts });
  const out = [];
  if (!near(a.wpm, r.wpm)) out.push(`wpm ${a.wpm} ${r.wpm}`);
  if (!near(a.raw, r.raw)) out.push(`raw ${a.raw} ${r.raw}`);
  if (!near(a.accuracy, r.accuracy)) out.push(`accuracy ${a.accuracy} ${r.accuracy}`);
  if (a.wrongKeys !== r.errors) out.push(`errors ${a.wrongKeys} ${r.errors}`);
  if (a.totalKeys !== r.chars) out.push(`keys ${a.totalKeys} ${r.chars}`);
  if (a.cursor !== r.endCursor) out.push(`cursor ${a.cursor} ${r.endCursor}`);
  if (!near(a.series.wpm.at(-1), r.wpm)) out.push(`last point ${a.series.wpm.at(-1)} ${r.wpm}`);
  if (linesUp(r.keylog)) {
    const x = r.perWordWpm, y = a.wordSpeeds;
    /* The last word of a text typed to its end is one of them. */
    if (x.length !== y.length || x.some((v, i) => !near(v, y[i], 0.001))) out.push(`word speeds ${x.length} ${y.length}`);
    const wrongEvents = a.slips.length;
    if (wrongEvents > a.wrongKeys) out.push(`slips ${wrongEvents} ${a.wrongKeys}`);
  }
  return out.join("; ");
};

console.log("\n## A. The rule, case by case");
{
  const T = "the quick fox can jump over a lazy dog now";
  /* [name, keys, wrong keys, speed-earning characters, chars line] */
  const rows = [
    ["no slip", T, 0, 42, "42/0/0/0"],
    ["an extra letter after a word", T.replace("the", "thee"), 1, 38, "42/0/1/0"],
    ["an extra letter inside a word", T.replace("quick", "quuick"), 4, 36, "39/3/1/0"],
    ["a missed letter", T.replace("quick", "quik"), 2, 36, "40/1/0/1"],
    ["a wrong letter", T.replace("quick", "quivk"), 1, 36, "41/1/0/0"],
    ["two letters swapped", T.replace("quick", "qucik"), 2, 36, "40/2/0/0"],
    ["a missed space", T.replace("the ", "the"), 1, 41, "41/0/0/1"],
    ["a letter struck for a space", T.replace("the ", "theb"), 1, 41, "41/0/1/0"],
    ["a stray space inside a word", T.replace("quick", "qui ck"), 1, 36, "42/0/1/0"],
    ["a space struck for a letter", T.replace("quick", "qu ck"), 1, 36, "41/0/0/1"],
    ["a stray space, the rest longer than the next word", T.replace("quick", "q uick"), 1, 36, "42/0/1/0"],
    ["space twice", T.replace("the ", "the  "), 1, 42, "42/0/1/0"],
    ["the last space missed", T.replace("dog now", "dognow"), 1, 41, "41/0/0/1"],
    ["a missed space and a slip in the next word", T.replace("the quick", "thequivk"), 2, 35, "40/1/0/1"],
    ["a missed letter in the last word, and space", T.replace("now", "no "), 1, 39, "41/0/0/1"],
  ];
  for (const [name, s, wrong, earned, chars] of rows) {
    const r = run(T, s), a = analyseRun(r.keylog, T, { ms: r.ms });
    const c = Object.values(a.chars).join("/");
    chk(r.endCursor === 42 && !r.stopped && r.errors === wrong && r.correctChars === earned && c === chars && !parts(r), `${name}: ${wrong} wrong, ${earned} of 42 earned`, `${r.errors} ${r.correctChars} ${c} ${r.endCursor} ${parts(r)}`);
  }
  /* Option and Space on a Mac types a non-breaking space, and it is a space. */
  { const plain = run(T, T), odd = run(T, T.replace(/ /g, "\u00a0")), thin = run(T, T.replace(/ /g, "\u202f"));
    chk(odd.errors === 0 && thin.errors === 0 && odd.correctChars === 42 && JSON.stringify(odd.keylog) === JSON.stringify(plain.keylog) && JSON.stringify(thin.keylog) === JSON.stringify(plain.keylog), "a non-breaking space is typed as a space, and logged as one", `${odd.errors} ${thin.errors} ${odd.correctChars}`); }
  /* The live count of whole right words is kept from key to key, never
     counted over the text again: the same as a fresh count after every key,
     under both rules, and as quick in a chapter as in a line. */
  {
    const r2 = mulberry32(9), words = "an ox a the then other we see it a b, quick; over.".split(" ");
    let off = "", n = 0;
    for (let k = 0; k < 400 && !off; k++) {
      const text = Array.from({ length: 12 }, () => words[Math.floor(r2() * words.length)]).join(" ");
      const e = run(text, "", { lineUp: k % 2 === 0, skipPunctuation: k % 5 === 0, forgiveErrors: k % 7 === 0 }).engine;
      e.finished = false; e.running = false; e._stopped = false; e.start(text);
      let clock = 5; e.now = () => clock;
      for (let j = 0; j < 70 && !e.finished && !off; j++) {
        clock += 90; const x = r2();
        if (x < 0.1) e.onBackspace(false); else if (x < 0.13) e.onBackspace(true); else e.onChar(x < 0.2 ? "q" : x < 0.24 ? " " : e.targetArr[e.cursor] || " ", clock);
        if (r2() < 0.3) continue;
        const bad = e.wl ? e.wl.spoiled : new Set(), fresh = wordCredit(e.targetArr, (i) => !!e._cred[i] && !bad.has(i)); n++;
        if (e.creditedChars() !== fresh) off = `${e.creditedChars()} for ${fresh} in "${text}"`;
      }
    }
    chk(!off && n > 5000, `the live count of whole words is a fresh count's after each of ${n} keys`, off);
    const long = "the quick brown fox can jump over ".repeat(6000).trim();
    const e = run(long, "").engine; e.finished = false; e.running = false; e._stopped = false; e.start(long);
    let clock = 5; e.now = () => clock; for (let i = 0; i < 50; i++) { clock += 90; e.onChar(long[i], clock); e.creditedChars(); }
    const t0 = performance.now(); for (let i = 50; i < 2050; i++) { clock += 90; e.onChar(long[i], clock); e.creditedChars(); }
    const ms = (performance.now() - t0) / 2000;
    chk(ms < 0.5 && e.cursor === 2050 && e.creditedChars() > 1900, `a key costs the engine no more in ${long.length.toLocaleString("en-US")} characters`, `${ms.toFixed(3)} ms a key, at ${e.cursor}, ${e.creditedChars()} counted`);
    console.log(`        ${ms.toFixed(3)} ms a key`);
  }
  /* One key, one Backspace. After any keys, the state before the last one
     comes back when it is taken back. */
  const rnd = mulberry32(5);
  let odd = 0, first = "";
  const state = (e) => JSON.stringify([e.cursor, e.typed.slice(0, e.cursor).map((x) => x && [x.ch, x.correct]), [...e.wl.extras], [...e.wl.spoiled].sort(), e.creditedChars()]);
  for (let n = 0; n < 1500; n++) {
    const text = "an ox a the then other we see it a b";
    const e = run(text, "").engine;
    e.finished = false; e.running = false; e._stopped = false; e.start(text);
    let clock = 5; e.now = () => clock;
    const keys = Array.from({ length: 1 + Math.floor(rnd() * 22) }, () => (rnd() < 0.62 ? null : " anoxthewsib"[Math.floor(rnd() * 12)]));
    for (const k of keys) { clock += 90; if (e.finished) break; e.onChar(k || e.targetArr[Math.min(e.cursor + (rnd() < 0.2 ? 1 : 0), e.targetArr.length - 1)], clock); }
    if (e.finished) continue;
    const before = state(e), held = e.wl.held().length;
    const k = " anoxthewsib"[Math.floor(rnd() * 12)];
    clock += 90; e.onChar(k, clock);
    if (e.finished || held >= 8) continue;
    clock += 90; e.onBackspace(false);
    if (state(e) !== before) { odd++; first = first || `${JSON.stringify(k)} after ${e.keylog.map((x) => x[0]).join("")}: ${before} now ${state(e)}`; }
  }
  chk(odd === 0, "one Backspace undoes one key, whatever it did, on 1,500 random states", first);
  const w = run(T, [...keysOf("theee"), ["<<", 100], ...keysOf(T)]);
  chk(w.correctChars === 42 && w.errors === 2, "Ctrl+Backspace clears the word and its extras", `${w.correctChars} ${w.errors}`);
  const w2 = run(T, [...keysOf("the quick "), ["<<", 100], ...keysOf(T.slice(4))]);
  chk(w2.correctChars === 42 && w2.errors === 0, "and, at a word's start, the word before");
  const many = run(T, "the" + "z".repeat(30) + "<".repeat(8) + T.slice(3));
  chk(many.correctChars === 42 && many.errors === 30, "a word holds 8 extras; the rest are counted and not held", `${many.correctChars} ${many.errors}`);
}

console.log("\n## The settings");
{
  const T = "the quick fox can";
  const failed = (s, o) => { const f = run(T, s, o).failed; return f && f.reason; };
  chk(failed("thee quick", { difficulty: "expert" }) === "expert" && failed("the qui fox", { difficulty: "expert" }) === "expert" && failed("thequick fox", { difficulty: "expert" }) === "expert", "Expert fails a word left with an extra, a missed letter, or a missed space");
  chk(failed("thee", { difficulty: "master" }) === "master" && failed(T, { difficulty: "expert" }) === null, "Master fails on the first wrong key, and a clean run passes");
  const word = run(T, "thee < quick fox can", { stopOnError: "word" });
  chk(word.correctChars === 17 && word.errors === 1 && word.chars === 18, "Stop on error, Each word: space is refused while an extra is held", `${word.correctChars} ${word.errors} ${word.chars}`);
  const early = run(T, "the qui ck fox can", { stopOnError: "word" });
  chk(early.correctChars === 17 && early.errors === 0, "and inside a word", `${early.correctChars} ${early.errors}`);
  for (const [name, o] of [["Stop on error, Each letter", { stopOnError: "letter" }], ["Delete on error", { deleteOnError: "letter" }], ["a race or a duel", { fixToFinish: true }], ["the number pad", { enterBreaks: true }]]) {
    const r = run(T, T, o);
    chk(!linesUp(r.keylog) && r.engine.wl === null, `${name}: one place at a time, and no mark`);
  }
  const conf = run(T, "thee< quick fox can", { confidenceMode: "on" });
  chk(conf.correctChars === 17, "Backspace held to the word still takes back an extra", conf.correctChars);
  const conf2 = run(T, "the qui <ck fox can", { confidenceMode: "on" });
  chk(conf2.correctChars < 17, "and does not go back over an early space");
  const lock = run(T, "thee quick< <<<<<<< quick fox can".replace(/ <<<<<<< /, "<<<<<<<< "), { lockCorrectWords: true });
  chk(lock.engine.wl !== null && lock.correctChars > 0, "Lock words typed right: a word with an extra can be gone back into", lock.correctChars);
  const strict = run("the quick fox can", "the q ", { strictSpace: true });
  chk(strict.endCursor === 6 && strict.errors === 1, "Space inside a word is a mistake: the space takes the letter's place and the cursor stays in the word", strict.endCursor);
  const punct = run("Hi, you two.", "Hii you two", { skipPunctuation: true });
  chk(punct.errors === 1 && !parts(punct, { prefs: { skipPunctuation: true } }), "Skip punctuation: an extra letter after a word with a comma is one wrong key", `${punct.errors} ${parts(punct, { prefs: { skipPunctuation: true } })}`);
  const join = run("yes, you may", "yesyou may", { skipPunctuation: true });
  chk(join.errors === 1 && join.endCursor === 12, "and a missed space after one lines up", `${join.errors} ${join.endCursor}`);
  const forgive = run("ab cd ef", "abcd ef", { forgiveErrors: true });
  chk(forgive.errors === 1 && forgive.endCursor === 8 && !parts(forgive, { prefs: { forgiveErrors: true } }), "Forgive errors passes a missed space before the rule does", `${forgive.errors} ${parts(forgive, { prefs: { forgiveErrors: true } })}`);
}

console.log("\n## B. The engine and the walk agree");
{
  const rnd = mulberry32(20261222);
  const pick = (a) => a[Math.floor(rnd() * a.length)];
  const POOL = ["the", "cat", "Dog", "caf\u00e9", "\u00fcber", "I", "it's", "well-known", "end.", "yes,", "a", "to", "and", "Hello,", "\"quote\"", "12", "be", "is", "\u2019tis", "ago\u2014never", "\u0130stanbul"];
  const NAMES = ["forgiveErrors", "ignoreCapitalization", "skipPunctuation", "lazyMode", "strictSpace"];
  let runs = 0, bad = 0, first = "";
  for (let mask = 0; mask < 32; mask++) for (let rep = 0; rep < 40; rep++) {
    const prefs = {}; NAMES.forEach((k, i) => { prefs[k] = !!(mask & (1 << i)); });
    const text = Array.from({ length: 3 + Math.floor(rnd() * 14) }, () => pick(POOL)).join(" ");
    const locale = rnd() < 0.3 ? "tr" : undefined;
    const seconds = rnd() < 0.5 ? 5 + Math.floor(rnd() * 20) : 0;
    const e0 = { ...prefs, locale };
    /* Keys chosen against the cursor as it moves: half meant, half not. */
    const keys = [], live = run(text, "", e0).engine;
    live.finished = false; live.running = false; live._stopped = false; live.start(text);
    let clock = 5; live.now = () => clock;
    for (let q = 0; q < 160 && !live.finished; q++) {
      const r = rnd(), at = live.cursor, arr = live.targetArr;
      const k = r < 0.72 ? arr[at] || "z" : r < 0.78 ? arr[at + 1] || "z" : r < 0.84 ? " " : r < 0.9 ? pick("etaoinshr".split("")) : r < 0.97 ? "<" : "<<";
      const g = 30 + Math.floor(rnd() * 300);
      keys.push([k, g]); clock += g;
      if (k === "<") live.onBackspace(false); else if (k === "<<") live.onBackspace(true); else live.onChar(k, clock);
    }
    const r = run(text, keys, e0, { seconds });
    runs++;
    const d = parts(r, { prefs, locale, mode: r.mode, deadline: seconds * 1000 });
    if (d) { bad++; first = first || `${JSON.stringify({ prefs, seconds, text })} ${keys.map((k) => k[0]).join("")}: ${d}`; }
  }
  chk(bad === 0, `${runs} random runs under every setting that changes what a key means`, `${bad} part: ${first}`);
}
/* A phrase the keyboard has no keys for is passed whole, its spaces with
   it, and a slip beside it still spoils one word. */
console.log("\n## B2. A phrase passed whole");
{
  const T = "he said \u03bc\u1fc6\u03bd\u03b9\u03bd \u1f04\u03b5\u03b9\u03b4\u03b5, \u03b8\u03b5\u03ac and went on to the end of it", greek = (c) => /[\u0370-\u03ff\u1f00-\u1fff]/.test(c);
  const bad = [];
  for (const [name, typed, errors] of [["no slip", "he said  and went on to the end of it", 0], ["a letter too many before it", "he saidd  and went on to the end of it", 1], ["a space early before it", "he sai  and went on to the end of it", 1], ["a letter too few after it", "he said  ad went on to the end of it", 2], ["a letter after it", "he said x and went on to the end of it", 1]]) {
    const r = play(TypingEngine, T, keysOf(typed), { engine: { autoSkip: greek, lineUp: true } }), w = analyseRun(r.keylog, T, { ms: r.ms });
    if (r.errors !== errors || !near(w.wpm, r.wpm) || !near(w.accuracy, r.accuracy)) bad.push(`${name}: ${r.errors} wrong, ${r.wpm} and ${w.wpm} wpm`);
  }
  chk(!bad.length, "a slip beside a phrase with no keys spoils one word, and the walk agrees", bad.join("; "));
}

{
  const rnd = mulberry32(7);
  let runs = 0, bad = 0, first = "", clean = 0, moved = 0, cascOld = 0, cascNew = 0, slipped = 0;
  /* Four words or more in a row with a mistake left in them. */
  const cascade = (r) => {
    let c = 0, m = 0, i = 0;
    for (const w of r.target.split(" ")) {
      const e = i + w.length;
      if (e > r.endCursor) break;
      let ok = true;
      for (let k = i; k < e; k++) if (r.typed[k] !== r.target[k]) ok = false;
      c = ok ? 0 : c + 1; m = Math.max(m, c); i = e + 1;
    }
    return m >= 4;
  };
  for (const [board, seconds, n] of [["words-25", 0, 1200], ["time-15", 15, 400], ["words-25", 0, 1200]]) {
    for (let k = 0; k < n; k++) {
      const text = rankedText(board, Math.floor(rnd() * 2 ** 32));
      const isClean = runs < 1200;
      const { keys } = typist(text, { wpm: 35 + rnd() * 75, rate: isClean ? 0 : 0.02, fix: 0.7, maxMs: seconds ? seconds * 1000 : Infinity, rnd });
      const a = run(text, keys, {}, { seconds }), b = run(text, keys, { lineUp: false }, { seconds });
      runs++;
      const d = parts(a, { deadline: seconds * 1000 }) || parts(b, { deadline: seconds * 1000 });
      if (d) { bad++; first = first || `${text.slice(0, 60)}: ${d}`; }
      if (isClean) { clean++; if (["wpm", "raw", "accuracy", "consistency", "ms", "errors", "correctChars"].some((q) => a[q] !== b[q])) moved++; }
      else { slipped++; if (cascade(a)) cascNew++; if (cascade(b)) cascOld++; }
    }
  }
  chk(bad === 0, `${runs} runs of a typist who types on after a slip, under both rules`, `${bad} part: ${first}`);
  console.log("\n## C. A run without a slip");
  chk(clean === 1200 && moved === 0, `${clean} runs without a slip: the same speed, raw, accuracy, consistency, time, and mistakes under both rules`, moved);
  chk(cascNew * 25 < cascOld && cascNew / slipped < 0.02, `four wrong words in a row: ${cascOld} of ${slipped} runs with slips one place at a time, ${cascNew} lined up`);
}

console.log("\n## D. The mark");
{
  const T = "the quick fox can jump";
  const S = "thee quick fox can jump";
  const a = run(T, S), b = run(T, S, { lineUp: false });
  chk(linesUp(a.keylog) && a.keylog[0][0] === MARK_RULE && a.keylog[0][1] === 0 && !linesUp(b.keylog), "a run that lines up says so first in its log; the other has no mark");
  const bytes = encodeLog(a.keylog), back = decodeLog(bytes);
  chk(bytes[0] === VERSION_RULE && JSON.stringify(back.entries) === JSON.stringify(a.keylog), "it is written as version 3 and comes back whole");
  chk(encodeLog(b.keylog)[0] === VERSION, "a log without it is written as version 1, as ever");
  const throws = (f) => { try { f(); return false; } catch { return true; } };
  const moved = [...a.keylog.slice(1, 4), a.keylog[0], ...a.keylog.slice(4)];
  chk(throws(() => decodeLog(encodeLog(moved))), "a mark anywhere but first is no log");
  const v3 = Uint8Array.from(encodeLog(b.keylog)); v3[0] = VERSION_RULE;
  chk(throws(() => decodeLog(v3)), "and neither is a version 3 log without one");
  /* The same keys by each rule: the log decides, not the page. */
  const ra = analyseRun(a.keylog, T, { ms: a.ms }), rb = analyseRun(b.keylog, T, { ms: b.ms }), rl = analyseRun(withoutRule(a.keylog), T, { ms: a.ms, lines: true });
  chk(near(ra.wpm, a.wpm) && near(rb.wpm, b.wpm) && ra.wpm > rb.wpm + 5 && near(rl.wpm, ra.wpm), "a run is read by the rule in its log", `${ra.wpm} ${rb.wpm} ${rl.wpm}`);
  chk(activeMsOfLog(a.keylog) === activeMsOfLog(withoutRule(a.keylog)), "the mark is no time typed");
  chk(furthestCursor(a.keylog, T) === 22 && furthestCursor(run(T, "the qui fox").keylog, T) === 13, "a board's link knows how far such a run reached", `${furthestCursor(a.keylog, T)} ${furthestCursor(run(T, "the qui fox").keylog, T)}`);
  const fresh = run(T, "").engine; fresh.start(T);
  chk(fresh.keylog.length === 0, "a run nobody has typed in has an empty log");
}

console.log("\n## E. Races and duels");
{
  const rnd = mulberry32(99);
  let done = 0, slips = 0, moved = 0, marked = 0;
  for (let n = 0; n < 1000; n++) {
    const T = rankedText("words-25", n + 5);
    const e = run(T, "", { fixToFinish: true, quickEnd: false }).engine;
    let clock = 1000, res = null;
    e.finished = false; e.running = false; e._stopped = false; e.onFinish = (r) => { res = r; }; e.now = () => clock; e.start(T);
    for (let g = 0; g < 4000 && !e.finished; g++) {
      clock += 60 + Math.floor(rnd() * 200);
      if (e._heldAtError()) { if (rnd() < 0.3) e.onChar("e", clock); else e.onBackspace(rnd() < 0.1); continue; }
      const x = e.targetArr[e.cursor];
      if (rnd() < 0.03) { slips++; e.onChar(x === " " ? "n" : rnd() < 0.4 ? " " : x === "q" ? "w" : "q", clock); } else e.onChar(x, clock);
    }
    if (!res) continue;
    done++;
    if (linesUp(res.keylog)) marked++;
    const o = analyseRun(res.keylog, T, { ms: res.ms }), l = analyseRun(res.keylog, T, { ms: res.ms, lines: true });
    if (["wpm", "raw", "accuracy", "ms", "cursor", "wrongKeys"].some((q) => o[q] !== l[q])) moved++;
  }
  chk(done === 1000 && slips > 3000 && moved === 0, `${done} whole races with ${slips} slips read the same by both rules`, `${done} ${slips} ${moved}`);
  chk(marked === 0, "and none carries a mark");
}

console.log("\n## F. The judge");
{
  const board = "words-25", rnd = mulberry32(3), T = rankedText(board, 77);
  const { keys } = typist(T, { rate: 0, rnd });
  const slip = keys.slice(); slip.splice(5, 0, ["e", 140]);
  const r = run(T, slip), old = run(T, slip, { lineUp: false });
  const offered = verifyRun({ target: T, log: r.keylog, board, lines: true });
  chk(offered.flags.length === 0 && near(offered.wpm, r.wpm) && near(offered.acc, r.accuracy) && near(offered.consistency, r.consistency) && offered.chars === r.chars, "a run that lines up is judged by its own rule, with the engine's figures", JSON.stringify(offered));
  chk(JSON.stringify(verifyRun({ target: T, log: r.keylog, board }).flags) === '["rule"]', "and refused where the rule was not offered");
  chk(JSON.stringify(verifyRun({ target: T, log: r.keylog, board, lines: true, fix: true }).flags) === '["rule"]', "and in a race or a duel, always");
  const o = verifyRun({ target: T, log: old.keylog, board, lines: true });
  chk(near(o.wpm, old.wpm) && near(o.acc, old.accuracy), "a log with no mark is judged one place at a time, even where the rule is offered");
  const plain = run(T, keys), v1 = verifyRun({ target: T, log: plain.keylog, board, lines: true }), v2 = verifyRun({ target: T, log: withoutRule(plain.keylog), board });
  chk(v1.flags.length === 0 && JSON.stringify(v1) === JSON.stringify(v2), "a clean run is judged the same by both", `${JSON.stringify(v1)} ${JSON.stringify(v2)}`);
  chk(verifyRun({ target: T, log: [...plain.keylog.slice(1, 9), [MARK_RULE, 0], ...plain.keylog.slice(9)], board, lines: true }).flags.includes("bad_log"), "a mark in the middle is refused");
}

console.log("\n## F2. What the page sends (lb/boards.js preflight)");
{
  const board = "words-50", T = rankedText(board, 11), rnd = mulberry32(8);
  const { keys } = typist(T, { rate: 0, rnd });
  const fixed = keys.slice(); fixed.splice(9, 0, ["e", 140], ["<", 260]);
  const left = keys.slice(); left.splice(T.indexOf(" "), 0, ["e", 140]);
  const go = (r, lines) => preflight({ board, text: T, result: r, lines });
  const lined = run(T, left), strict = run(T, left, { lineUp: false }), mended = run(T, fixed), mendedOld = run(T, fixed, { lineUp: false });
  const a = go(lined, true);
  chk(a.ok && linesUp(decodeLog(fromBase64Url(a.log)).entries) && near(a.claimed.wpm, lined.wpm), "a ticket that names the rule: the run goes with its mark and the card's figures", JSON.stringify(a.reason || a.claimed));
  chk(go(strict, true).reason === "settings", "and a run typed with Strict matching is another test, and is not sent");
  const b = go(mended, false);
  chk(b.ok && !linesUp(decodeLog(fromBase64Url(b.log)).entries) && near(b.claimed.wpm, mended.wpm) && near(b.claimed.acc, mended.accuracy), "a ticket that does not: a practice run goes without its mark, and one with its slips fixed claims what its card says", JSON.stringify(b.reason || b.claimed));
  chk(!go(lined, false).ok, "and one with a slip typed past is not a run that board takes, as ever", go(lined, false).reason);
  chk(go(mendedOld, false).ok, "a run typed one place at a time goes as it always did");
  const words = T.split(" ").slice(0, 25).join(" "), k25 = typist(words, { rate: 0, rnd }).keys, m25 = k25.slice(); m25.splice(9, 0, ["e", 140], ["<", 260]);
  const l25 = k25.slice(); l25.splice(words.indexOf(" "), 0, ["e", 140]);
  const d1 = run(words, m25), d2 = run(words, l25);
  /* social/duel-sheet.js duelRunOf, as it asks: without the mark, by the
     rule of a duel. */
  const asDuel = (r) => verifyRun({ target: words, log: withoutRule(r.keylog), board: "words-25", fix: true });
  const v1 = asDuel(d1), v2 = asDuel(d2);
  chk(!v1.flags.some((f) => f !== "accuracy") && near(v1.wpm, d1.wpm), "a run just typed, its slips fixed as they came, can still be a duel, at the speed on its card", `${v1.flags} ${v1.wpm} ${d1.wpm}`);
  chk(v2.flags.includes("held"), "one with a slip typed past cannot", String(v2.flags));
  /* A ranked run is checked twice, once for what it earns and once for its
     card, and each check needs the ticket's own rule. */
  const calls = ["ranked-run", "qualifying-run"].flatMap((f) => [...readFileSync(new URL(`../src/assets/js/pages/${f}.js`, import.meta.url), "utf8").matchAll(/\bpreflight\(\{[^}]*\}\)/g)].map((m) => m[0]));
  chk(calls.length >= 3 && calls.every((c) => /lines: !!(?:c\.)?ticket\.lines/.test(c)), "every check of a ranked run is told the ticket's rule", calls.filter((c) => !/ticket\.lines/.test(c)).join(" | "));
  const sheet = readFileSync(new URL("../src/assets/js/social/duel-sheet.js", import.meta.url), "utf8");
  chk(/const keylog = withoutRule\(typed\);/.test(sheet) && /"held"\]/.test(sheet), "and Duel sends such a run without its mark");
}

console.log("\n## F3. A practice run on a board that reads one place at a time (lb/boards.js)");
{
  const board = "words-50", T = rankedText(board, 11), sp = T.indexOf(" ", 60);
  const { keys } = typist(T, { rate: 0, rnd: mulberry32(8) });
  const go = (r) => preflight({ board, text: T, result: r });
  const note = (c) => ruleNote(c, (n) => `${n.toFixed(2)} wpm`, (n) => String(Math.floor(n)));
  const clean = go(run(T, keys));
  chk(clean.ok && !clean.ruled && note(clean) === "", "no slip: it is posted, and the card says nothing of a rule");
  const early = keys.slice(); early.splice(sp, 0, ["e", 140]);
  const er = run(T, early), e = go(er);
  chk(er.accuracy >= 95 && !e.ok && e.ruled && note(e).startsWith("Not posted. Until January 1, 2027"), "a slip the board would refuse the run for: the card says it was not posted, and why", JSON.stringify([er.accuracy, e.ok, e.reason, e.ruled]));
  /* A time test, stopped by its clock: the slip is in its last words. */
  const TT = rankedText("time-60", 11), tk = typist(TT, { rate: 0, rnd: mulberry32(8) }).keys;
  let ms = 0, end = 0; while (end < tk.length && ms + tk[end][1] < 60000) ms += tk[end++][1];
  const slip = TT.lastIndexOf(" ", end - 3), late = tk.slice(0, end - 1); late.splice(slip, 0, ["e", 1]);
  const lr = run(TT, late, {}, { seconds: 60 }), l = preflight({ board: "time-60", text: TT, result: lr });
  const lb = verifyRun({ target: TT, log: withoutRule(lr.keylog), board: "time-60" });
  chk(l.ok && l.ruled && near(l.claimed.wpm, lb.wpm) && note(l).includes(`${lb.wpm.toFixed(2)} wpm at `), "a slip the board takes the run with: the card says the board's own speed", JSON.stringify([lr.wpm, lb.wpm, lb.flags, l.ok, l.reason, l.claimed]));
  const low = keys.map(([k, ms], i) => (i % 9 === 4 ? ["#", ms] : [k, ms])), w = go(run(T, low));
  chk(!w.ok && !w.ruled, "a run neither rule would take is practice, and nothing is said of it", w.reason);
  const old = go(run(T, early, { lineUp: false }));
  chk(!old.ruled, "nor of one typed with Strict matching");
  const plain = { plain: true, mode: "words", words: 50, language: "en-1k", layout: "qwerty", engine: { ...RANKED_ENGINE, lineUp: true } };
  chk(qualifyingBoard(plain) === "words-50" && qualifyingBoard({ ...plain, engine: { ...RANKED_ENGINE } }) === "words-50", "a test that lines up still has its board, and posts itself as before");
}

console.log("\n## G. What a run says of its words and its mistakes");
{
  const T = "the quick fox can jump over a lazy dog now";
  const at = (s) => { const r = run(T, s); return { r, a: analyseRun(r.keylog, T, { ms: r.ms }) }; };
  const say = (a) => a.words.filter((w) => w.how || !w.clean || w.errors).map((w) => `${w.word}:${w.typed}:${w.errors}:${w.how || ""}`).join(" ");
  const rows = [
    ["an extra", "the", "thee", "the:thee:1:", "extra", "the"],
    ["an extra inside", "quick", "quuick", "quick:quuick:4:", "doubled", "quick"],
    ["a missed letter", "quick", "quik", "quick:quik:2:early", "missed", "quick"],
    ["a word left early", "quick", "qu", "quick:qu:1:early", "missed", "quick"],
    ["a stray space", "quick", "qui ck", "quick:qui ck:1:stray", "extra", "quick"],
    ["a space for a letter", "quick", "qu ck", "quick:qu ck:1:stray", "missed", "quick"],
    ["a missed space", "the ", "the", "the:the:0:joined quick:quick:0:after", "missed", ""],
    ["space twice", "the ", "the  ", "", "extra", ""],
    ["a wrong letter", "quick", "quivk", "quick:quivk:1:", "next", "quick"],
  ];
  const wordsOf = (r) => [...new Set(r.erroredCursors.map((c) => { let i = c, j = c; while (i > 0 && T[i - 1] !== " ") i--; while (j < T.length && T[j] !== " ") j++; return T.slice(i, j); }))].join(" ");
  for (const [name, w, typed, want, kind, missed] of rows) {
    const { r, a } = at(T.replace(w, typed)), ek = errorKinds(r.keylog, T, { ms: r.ms }), kinds = KINDS.filter((_, i) => ek.ek && ek.ek[i]);
    chk(say(a) === want && kinds.join() === kind && ek.ek.reduce((x, y) => x + y, 0) === 1, `${name}: its word, and one mistake of the kind "${kind}"`, `${say(a)} | ${kinds.join()}`);
    chk(wordsOf(r) === missed, `  and the word to practice is ${missed ? `"${missed}"` : "none"}`, wordsOf(r));
  }
  const cost = mistakeCosts(run(T, "thee< quick fox can jump over a lazy dog now").keylog, T);
  chk(cost.list.length === 1 && cost.list[0].word === "the" && cost.notice === 150 && cost.fix === 150, "a fixed extra letter is one mistake with its cost", JSON.stringify(cost));
}

console.log("\n## H. What the adaptive model learns");
{
  const T = "the quick fox can jump";
  const learn = (s) => {
    const seen = [];
    const r = run(T, s, { adaptive: { onChar: (p, c, ok, ms, p2) => seen.push([p2, p, c, ok, ms]) } });
    return { r, seen, wrong: seen.filter((x) => !x[3]).map((x) => x[2]).join(""), right: seen.filter((x) => x[3]).length };
  };
  const plain = learn(T);
  chk(plain.right === 22 && plain.wrong === "" && plain.seen.map((x) => x[2]).join("") === T && plain.seen.every((x, i) => x[1] === (T[i - 1] || null) && x[0] === (T[i - 2] || null)), "a clean run teaches every key once, with the two before it");
  const rows = [
    ["quuick", "i", "an extra letter blames the place it was typed at, and no letter after it"],
    ["quik", "c", "a missed letter blames that letter alone"],
    ["quickk", " ", "a letter past the end blames the space"],
    ["quivk", "c", "a wrong letter blames its place"],
    ["qui ck", "c", "a stray space blames the letter it stood on, and nothing in the next word"],
    ["qu", "i", "a word left early blames the first letter missed"],
  ];
  for (const [s, wrong, name] of rows) { const l = learn(T.replace("quick", s)); chk(l.wrong === wrong, name, l.wrong); }
  const joined = learn(T.replace("the ", "the"));
  chk(joined.wrong === " " && joined.right === 20, "a missed space blames the space, and the next word's letters are right", `${JSON.stringify(joined.wrong)} ${joined.right}`);
  const keys = [];
  run(T, T.replace("quick", "quik"), { adaptive: { onChar() {}, onKey: (c, ok) => keys.push(ok) } });
  chk(keys.length === 21, "every key is still heard as it falls", keys.length);
  /* A word is learned straight after the key that closes it, never inside
     that key; and the model is told the same things in the same order as
     when it was, whatever a person does next: a key at once, a letter or a
     word taken back, a part skipped, the run ended. */
  const rnd2 = mulberry32(23), words = "an ox a the then other we see it running a b, quick; over.".split(" ");
  let off = "", inside = 0, later = 0, heard = 0;
  for (let k = 0; k < 600 && !off; k++) {
    const text = Array.from({ length: 10 }, () => words[Math.floor(rnd2() * words.length)]).join(" ");
    const plan = Array.from({ length: 70 }, () => [rnd2(), rnd2()]);
    const type = async (soon) => {
      const seen = [], e = run(text, "", { adaptive: { onChar: (...x) => seen.push(["word", ...x]), onKey: (...x) => seen.push(["key", ...x]) } }).engine;
      e.finished = false; e.running = false; e._stopped = false;
      if (!soon) e._feedSoon = e._feedWord;
      e.start(text); seen.length = 0;
      let clock = 5; e.now = () => clock;
      for (const [x, y] of plan) {
        if (e.finished) break;
        clock += 90;
        const had = seen.filter((v) => v[0] === "word").length;
        if (x < 0.08) e.onBackspace(false); else if (x < 0.1) e.onBackspace(true); else if (x < 0.11) e.skip(3);
        else {
          e.onChar(x < 0.18 ? "q" : x < 0.24 ? " " : e.targetArr[e.cursor] || " ", clock);
          if (soon && e._due) { later++; if (seen.filter((v) => v[0] === "word").length > had && !plan.held) inside++; }
        }
        plan.held = soon && !!e._due && y >= 0.5;
        if (soon && y < 0.5) await new Promise((r) => setTimeout(r, 0));
      }
      if (!e.finished) e.finish();
      return seen;
    };
    const was = await type(false), now = await type(true);
    heard += was.length;
    /* Each kind keeps its own order; a word may now follow a key it came before. */
    for (const kind of ["word", "key"]) if (JSON.stringify(was.filter((v) => v[0] === kind)) !== JSON.stringify(now.filter((v) => v[0] === kind))) off = `${kind} ${JSON.stringify(text)}`;
    if (!off && JSON.stringify(was) !== JSON.stringify(now)) off = `order ${JSON.stringify(text)}`;
  }
  chk(!off && heard > 20000, "over 600 random runs the model is told the same, in the same order, as if each word were learned in its own key", off || heard);
  chk(later > 2000 && !inside, "and never inside the key that closes the word", `${later} words, ${inside} inside`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
