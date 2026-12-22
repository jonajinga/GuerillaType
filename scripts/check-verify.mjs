/* check-verify: the ranked-run verifier (engine/verify.js) and the
   ranked text (engine/ranked.js), in node, with no DOM.

   The API Worker replays every leaderboard submission with verifyRun
   and refuses it when the numbers the browser claimed differ from what
   the replay finds. So the replay must agree with the real typing
   engine on honest runs, or honest people get refused. This drives the
   REAL engine (typing-engine.js with capture off, a virtual clock and a
   renderer that paints nothing, as check-metrics.mjs does) over random
   ranked runs on every board, with ranked settings, and requires
   verifyRun to read back the same wpm, raw, accuracy, keystrokes and
   time, and to raise no flag.

   It also holds ranked.js to being deterministic per seed (the server
   and the browser must build the same text), pins the frozen word list,
   and times a 600-key replay against the Worker's CPU budget.

   Node-only: `node scripts/check-verify.mjs` (npm run verify). */

import { readFile } from "node:fs/promises";
import { createHash } from "node:crypto";
import { verifyRun, timingFlags, VERIFY_LIMITS } from "../src/assets/js/engine/verify.js";
import { BOARDS, BOARD_IDS, RANKED_PREFS, rankedText, rankedWords, dailySeed, weeklySeed, periodFor, periodsFor, isSeed, boardSpec, isQuoteBoard, boardPlainLetters, useRankedWords, useRankedQuotes, useRankedPassages, useRankedDialogue, useRankedSongs, useRankedFacts } from "../src/assets/js/engine/ranked.js";
import ALL_RANKED from "../src/assets/js/engine/ranked-words/all.js";
import CODE_WORDS from "../src/assets/js/engine/ranked-words/code-all.js";
import RANKED_PASSAGES from "../src/assets/js/engine/ranked-passages.js";
import RANKED_QUOTES from "../src/assets/js/engine/ranked-quotes.js";
import RANKED_DIALOGUE from "../src/assets/js/engine/ranked-dialogue.js";
import RANKED_SONGS from "../src/assets/js/engine/ranked-songs.js";
import RANKED_FACTS from "../src/assets/js/engine/ranked-facts/all.js";
/* Every language's boards (release 22 and 31), the code board and the
   quote boards, as the account service has them. */
for (const [lang, list] of Object.entries(ALL_RANKED)) useRankedWords(lang, list);
for (const [list, words] of Object.entries(CODE_WORDS)) useRankedWords(list, words);
useRankedPassages(RANKED_PASSAGES);
useRankedQuotes(RANKED_QUOTES);
useRankedDialogue(RANKED_DIALOGUE);
useRankedSongs(RANKED_SONGS);
for (const [batch, list] of Object.entries(RANKED_FACTS)) useRankedFacts(batch, list);
import { RANKED_WORDS } from "../src/assets/js/engine/ranked-words.js";
import { MARK_BACKSPACE, MARK_WORD_BACKSPACE, MARK_PAUSE, MARK_END, encodeLog, decodeLog, toBase64Url, fromBase64Url, prefsMask } from "../src/assets/js/share/codec.js";

let pass = 0, fail = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${ok || !extra ? "" : "  -- " + extra}`);
  ok ? pass++ : fail++;
};

/* The frozen list. Changing it changes the text behind every stored
   proof (see scripts/build-ranked-words.mjs), so its checksum is pinned
   here and a change has to be made on purpose, in both places. */
const FROZEN_SHA256 = "d87502a30d7a99591ffa65b45aa73531e620877ceb7e511dcc5b6c71afdd68f9";

console.log("\n## The frozen word list");
{
  const sha = createHash("sha256").update(JSON.stringify(RANKED_WORDS)).digest("hex");
  chk(sha === FROZEN_SHA256, "ranked-words.js is the frozen list (checksum pinned)", sha);
  chk(RANKED_WORDS.length >= 400 && new Set(RANKED_WORDS).size === RANKED_WORDS.length, "it has at least 400 distinct words", String(RANKED_WORDS.length));
  chk(RANKED_WORDS.every((w) => /^[a-z]+$/.test(w)), "every word is plain lowercase a-z, so no ranked setting can change what a key means");
  const en1k = JSON.parse(await readFile(new URL("../src/data/words/en-1k.json", import.meta.url), "utf8"));
  if (JSON.stringify(en1k) !== JSON.stringify(RANKED_WORDS)) {
    console.log("  NOTE  src/data/words/en-1k.json has changed since ranked-words.js was frozen. Ranked boards keep the frozen list; that is intended.");
  } else {
    chk(true, "and it is still the same as src/data/words/en-1k.json");
  }
}

console.log("\n## ranked.js is deterministic per seed");
{
  /* The year's board's seed is its year (release 22), checked below. */
  for (const board of BOARD_IDS.filter((b) => !boardSpec(b).yearly)) {
    const a = rankedText(board, 123456789);
    const b = rankedText(board, 123456789);
    const c = rankedText(board, 123456790);
    const spec = BOARDS[board];
    const n = spec.words;
    chk(a === b, `${board}: the same seed builds the same text`);
    chk(a !== c, `${board}: a different seed builds a different text`);
    if (spec.list === "quote") {
      chk(RANKED_QUOTES[spec.bucket].some((q) => q.text === a), `${board}: a frozen quote of its length`);
    } else if (spec.list === "dialogue") {
      chk(RANKED_DIALOGUE[spec.bucket].some((q) => q.text === a), `${board}: a frozen dialogue passage of its length`);
    } else if (spec.list === "fact") {
      chk(RANKED_FACTS[spec.batch].some((q) => q.text === a), `${board}: a frozen long fact of its batch`);
    } else if (spec.list === "song") {
      chk(RANKED_SONGS.some((q) => q.text === a), `${board}: a frozen stanza of a song`);
    } else if (spec.list === "passage") {
      const n = a.split(" ").length;
      chk(RANKED_PASSAGES.some((q) => q.text === a) && n >= 100 && n <= 150 && /^[\x20-\x7e]+$/.test(a), `${board}: a frozen passage from a book, 100 to 150 words, plain keys`, String(n));
    } else if (spec.decor) {
      chk(a.split(" ").length === n && /[.?!]$/.test(a) && /\d/.test(rankedText(board, 1) + rankedText(board, 2)), `${board}: ${n} words with punctuation and numbers`, a.slice(0, 60));
    } else {
      /* No repeats inside one pass of the list. */
      const list = spec.list === "code" ? CODE_WORDS[`code-${spec.code}`] : spec.lang ? ALL_RANKED[spec.lang] : RANKED_WORDS;
      const pass = a.split(" ").slice(0, Math.min(n, list.length));
      chk(a.split(" ").length === n && new Set(pass).size === pass.length, `${board}: ${n} words, no repeats in a pass of the list`, String(a.split(" ").length));
    }
  }
  chk(weeklySeed("2026-W46") !== weeklySeed("2026-W47") && weeklySeed("2026-W46") !== dailySeed("2026-W46"), "the weekly seed differs by week, and from a daily seed");
  /* Fixed outputs, so a change to mulberry32, the shuffle or the list
     shows up by name, not only as a mismatch between two sides that
     changed together. */
  chk(rankedText("words-50", 1).startsWith("solve thank search so war week heard has gray believe"), "seed 1 on words-50 starts with the words it has always started with", rankedText("words-50", 1).slice(0, 60));
  chk(dailySeed("2026-10-08") === 2932452859, "the daily seed for 2026-10-08 is fixed", String(dailySeed("2026-10-08")));
  chk(dailySeed("2026-10-08") !== dailySeed("2026-10-09"), "and differs by date");
  chk(periodFor("daily", Date.UTC(2026, 9, 8, 23, 59)) === "2026-10-08" && periodFor("time-60", 0) === "all", "periods: the UTC date for daily, 'all' otherwise");
  chk(isSeed(0) && isSeed(0xffffffff) && !isSeed(-1) && !isSeed(2 ** 32) && !isSeed(1.5) && !isSeed("1"), "seeds are integers in [0, 2^32)");
  chk(boardSpec("nope") === null && boardSpec("__proto__") === null, "unknown boards are null, prototype keys included");
  chk(prefsMask(RANKED_PREFS) === 0, "ranked settings are share mask 0");
}

/* ── The real engine against verifyRun ─────────────────────────────── */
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
const LETTERS = "abcdefghijklmnopqrstuvwxyz".split("");
const pick = (a) => a[Math.floor(rnd() * a.length)];

/* One honest ranked run: human gaps (40 to 400 ms, now and then a
   hesitation), a few slips, some fixed with backspace. */
function drive(board, textSeed, errRate) {
  const spec = boardSpec(board);
  const target = rankedText(board, textSeed);
  let clock = 100000;
  let result = null;
  const eng = new TypingEngine({
    host: fakeEl(), inputEl: null, textEl: fakeEl(), capture: false,
    mode: spec.mode === "time" ? "time" : "words", durationSec: spec.duration || 30,
    /* The board's rule for accented letters, as pages/ranked-run.js
       hands it to the page's engine. */
    plainLetters: boardPlainLetters(board),
    now: () => clock, freedom: true, ...RANKED_PREFS, stopOnError: "off",
    onFinish: (r) => { result = r; },
  });
  eng.renderer = { setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {} };
  eng.start(target);
  const timed = spec.mode === "time";
  for (let step = 0; step < 20000 && !eng.finished; step++) {
    /* With fractions of a millisecond, as a browser's clock has them
       (release 612c): whole ones hid a log that did not add up. */
    clock += (rnd() < 0.02 ? 400 + Math.floor(rnd() * 900) : 40 + Math.floor(rnd() * 360)) + ((step * 37) % 100) / 100;
    if (timed && eng.running && clock - eng.startTs >= eng.duration) { clock = eng.startTs + eng.duration; eng.finish(); break; }
    const arr = eng.targetArr, cur = eng.cursor, exp = arr[cur];
    if (exp === undefined) break;
    const r = rnd();
    if (r < errRate) eng.onChar(pick(LETTERS), clock);
    else if (r < errRate * 1.6 && cur > 0) eng.onBackspace(rnd() < 0.2);
    else eng.onChar(exp, clock);
  }
  if (!eng.finished) {
    if (timed) { clock = Math.max(clock, eng.startTs + eng.duration); eng.finish(); }
  }
  return result;
}

console.log("\n## The real engine and verifyRun agree on honest ranked runs");
{
  const PER_BOARD = 40;
  let runs = 0, bad = 0, flagged = 0, first = null, firstFlag = null, consMax = 0;
  /* The year's board's seed is its year; of the forty language boards,
     Polish stands for all (they differ only in their words). */
  const DRIVEN = BOARD_IDS.filter((b) => !boardSpec(b).yearly && (!boardSpec(b).lang || b === "daily-pl"));
  for (const board of DRIVEN) {
    for (let i = 0; i < PER_BOARD; i++) {
      const textSeed = Math.floor(rnd() * 2 ** 32);
      const r = drive(board, textSeed, 0.002 + rnd() * 0.012);
      if (!r) continue;
      runs++;
      /* Through the wire format, as the Worker receives it. */
      const wire = toBase64Url(encodeLog(r.keylog, { quantum: 1 }));
      const log = decodeLog(fromBase64Url(wire)).entries;
      const v = verifyRun({ target: rankedText(board, textSeed), log, board });
      const close = (x, y) => Math.abs(x - y) <= 1e-9;
      const diffs = [];
      if (!close(v.wpm, r.wpm)) diffs.push("wpm");
      if (!close(v.raw, r.raw)) diffs.push("raw");
      if (!close(v.acc, r.accuracy)) diffs.push("acc");
      if (v.chars !== r.chars) diffs.push("chars");
      if (Math.abs(v.ms - r.ms) > 0) diffs.push("ms");
      consMax = Math.max(consMax, Math.abs(v.consistency - r.consistency));
      if (diffs.length) { bad++; if (!first) first = { board, diffs, v, r: { wpm: r.wpm, raw: r.raw, acc: r.accuracy, ms: r.ms, chars: r.chars } }; }
      /* An honest run is flagged for nothing but accuracy, and for that
         exactly when the engine's own accuracy is under the floor. */
      const want = r.accuracy < VERIFY_LIMITS.minAcc ? ["accuracy"] : [];
      if (JSON.stringify(v.flags) !== JSON.stringify(want)) { flagged++; if (!firstFlag) firstFlag = { board, flags: v.flags, acc: r.accuracy }; }
    }
  }
  chk(runs === PER_BOARD * DRIVEN.length, `${runs} honest runs driven through the real engine`);
  chk(bad === 0, "verifyRun reads back the engine's wpm, raw, accuracy, keystrokes and time on every one", first ? JSON.stringify(first).slice(0, 400) : "");
  chk(flagged === 0, "and flags none of them, but for accuracy under 95% exactly when the engine's accuracy is", firstFlag ? JSON.stringify(firstFlag) : "");
  chk(consMax <= 1e-9, "consistency matches the engine's too", `largest difference ${consMax.toFixed(3)}`);
}

/* Release 37 (plans/boards.md, Q1 to Q3): every quote of the frozen
   list has a board of its own, named by its id, kept for all time, its
   text the frozen quote; and honest runs of them verify as a test's do. */
console.log("\n## A board for every quote");
{
  const all = Object.values(RANKED_QUOTES).flat();
  const wrong = all.filter((q) => {
    const spec = boardSpec(q.id);
    return !spec || spec.test !== "quote" || spec.mode !== "words" || rankedText(q.id, 0) !== q.text
      || rankedText(q.id, 12345) !== q.text || JSON.stringify(periodsFor(q.id, Date.now())) !== '["all"]';
  });
  chk(all.length > 1000 && wrong.length === 0, `each of the ${all.length} frozen quotes has a board of its own, all time only, whose text is the quote whatever the seed`, wrong.slice(0, 3).map((q) => q.id).join(", "));
  chk(!BOARD_IDS.some((b) => isQuoteBoard(b)) && ["q-no-such-quote", "quote", "q-", "Q-ANTHONY-FAILURE", "time-60"].every((b) => !isQuoteBoard(b)), "no test's board and no other id is a quote's board");
  let runs = 0, bad = 0, first = null;
  for (let i = 0; i < 60; i++) {
    const q = all[Math.floor(rnd() * all.length)];
    const r = drive(q.id, 0, 0.002 + rnd() * 0.012);
    if (!r) continue;
    runs++;
    const log = decodeLog(fromBase64Url(toBase64Url(encodeLog(r.keylog, { quantum: 1 })))).entries;
    const v = verifyRun({ target: rankedText(q.id, 0), log, board: q.id });
    const want = r.accuracy < VERIFY_LIMITS.minAcc ? ["accuracy"] : [];
    if (Math.abs(v.wpm - r.wpm) > 0.05 || Math.abs(v.acc - r.accuracy) > 0.05 || JSON.stringify(v.flags) !== JSON.stringify(want)) {
      bad++; if (!first) first = { id: q.id, flags: v.flags, v: [v.wpm, v.acc], r: [r.wpm, r.accuracy] };
    }
  }
  chk(runs === 60 && bad === 0, `${runs} honest runs of quote boards verify, with the engine's numbers`, first ? JSON.stringify(first) : "");
}

/* Release 573 (plans/rating-and-competition.md, P1): the plain key.
   On the page one key types a curly quote (' and "), a dash (-) and, in
   a library text, an accented letter (e types é; plain-keys.js). A
   ranked run's board says which rule holds (ranked.js
   boardPlainLetters): a quote, the weekly passage and the year's text
   are library texts; a word board, in any language, is not, since there
   the accent is the thing practised. Before this release verifyRun was
   never told, and read "cafe" for "café" as a slip (89% where the page
   could say 100%). Here the real engine, set up as the page sets it up
   for that board, types such a text with the plain keys, and verifyRun
   must give the page's speed and accuracy to the hundredth. */
console.log("\n## Plain keys on a library board, replayed as the page scored them");
{
  const { keyFor, baseLetter } = await import("../src/assets/js/engine/plain-keys.js");
  const { analyseRun } = await import("../src/assets/js/engine/metrics.js");
  const { RACE_ENGINE } = await import("../src/assets/js/lb/boards.js").catch(() => ({ RACE_ENGINE: null }));
  const r2 = (x) => Math.round(x * 100) / 100;
  /* A made-up quote board for this check alone, beside the frozen ones. */
  const ID = "q-check-verify-plain-keys";
  const TEXT = "\u201CThe caf\u00E9\u2019s fa\u00E7ade \u2014 na\u00EFve, said Zo\u00EB \u2014 is d\u00E9j\u00E0 vu,\u201D wrote Ren\u00E9e; \u2018r\u00F4le\u2019 and \u00C9mile\u2013Ch\u00E2teau, S\u00F8ren.";
  useRankedQuotes({ ...RANKED_QUOTES, short: [...RANKED_QUOTES.short, { id: ID, text: TEXT }] });
  chk(isQuoteBoard(ID) && rankedText(ID, 0) === TEXT, "a quote board can hold accents, curly quotes and dashes");
  chk(["quote-short", "quote-medium", "quote-long", "weekly", "year", ID].every(boardPlainLetters)
    && ["time-15", "time-60", "words-25", "daily", "daily-pl", "time-60-pl", "time-60-pn", "code-js", "hour", "nope"].every((b) => !boardPlainLetters(b)),
    "quote, passage and year boards are library boards; word, time, code and language boards are not");

  /* Types `target` key by key with `keyOf`, through the page's engine as
     it is set up for `board`: slips at the given places, each put right
     with Backspace. `race` adds fix to finish (a race or a duel). */
  const typeIt = (board, target, keyOf, { slipsAt = [], race = false } = {}) => {
    let clock = 500000, result = null, g = 0;
    const eng = new TypingEngine({
      host: fakeEl(), inputEl: null, textEl: fakeEl(), capture: false,
      mode: "words", durationSec: 30, plainLetters: boardPlainLetters(board),
      now: () => clock, freedom: true, ...RANKED_PREFS, stopOnError: "off",
      ...(race ? { fixToFinish: true, quickEnd: false } : {}),
      onFinish: (r) => { result = r; },
    });
    eng.renderer = { setText() {}, appendText() {}, moveCaretTo() {}, setCorrect() {}, setIncorrect() {}, setUntyped() {} };
    eng.start(target);
    const gap = () => { g = (g * 7 + 13) % 23; return 70 + g * 11; };
    const arr = Array.from(target);
    for (let i = 0; i < arr.length && !eng.finished; i++) {
      if (slipsAt.includes(i)) { clock += gap(); eng.onChar("q", clock); clock += gap(); eng.onBackspace(false); }
      clock += gap();
      eng.onChar(keyOf(arr[i]), clock);
    }
    return result;
  };
  const replay = (board, target, r, race = false) => verifyRun({
    target, board, fix: race,
    log: decodeLog(fromBase64Url(toBase64Url(encodeLog(r.keylog, { quantum: 1 })))).entries,
  });
  const plain = (ch) => keyFor(ch, true);
  const typedPlain = Array.from(TEXT).filter((ch) => plain(ch) !== ch).length;
  chk(typedPlain >= 15 && /[\u2018\u2019\u201C\u201D]/.test(TEXT) && /[\u2013\u2014]/.test(TEXT), `the text asks for ${typedPlain} characters that a plain key types: accents, curly quotes, an em and an en dash`);

  const cases = [
    ["a clean run, every one typed with its plain key", { keyOf: plain }],
    ["the same with three slips put right", { keyOf: plain, slipsAt: [3, 40, 90] }],
    ["each character typed with its own key", { keyOf: (ch) => ch }],
    ["a race or a duel (fix to finish), plain keys and two slips", { keyOf: plain, slipsAt: [10, 70], race: true }],
  ];
  for (const [name, o] of cases) {
    const r = typeIt(ID, TEXT, o.keyOf, o);
    const v = r ? replay(ID, TEXT, r, !!o.race) : null;
    const same = r && v && r2(v.wpm) === r2(r.wpm) && r2(v.raw) === r2(r.raw) && r2(v.acc) === r2(r.accuracy) && v.chars === r.chars && v.ms === r.ms;
    const clean = !o.slipsAt;
    chk(!!same && v.flags.length === 0 && (!clean || (r.accuracy === 100 && v.acc === 100)),
      `${name}: the replay gives the page's speed and accuracy to the hundredth${clean ? ", 100%" : ""}`,
      r && v ? `page ${r2(r.wpm)} wpm ${r2(r.accuracy)}%, replay ${r2(v.wpm)} wpm ${r2(v.acc)}% ${JSON.stringify(v.flags)}` : "no result");
  }
  /* What the replay read before this release: the same clean log with no
     rule for accented letters. */
  {
    const r = typeIt(ID, TEXT, plain);
    const old = analyseRun(r.keylog, TEXT, { prefs: RANKED_PREFS });
    chk(old.accuracy < 95 && r.accuracy === 100, "without the board's rule the same clean run would replay under the 95% floor, as it did before", `${r2(old.accuracy)}%`);
  }
  if (RACE_ENGINE) chk(RACE_ENGINE.fixToFinish === true && RACE_ENGINE.quickEnd === false, "a race's settings are the ones driven above");

  /* A word board stays strict: on a Polish daily text an accented letter
     typed plain is a slip on the page and in the replay alike. */
  {
    let s = 1, target = "";
    for (; s < 500; s++) { target = rankedText("daily-pl", s); if (Array.from(target).some((ch) => baseLetter(ch) !== ch)) break; }
    const missed = Array.from(target).filter((ch) => baseLetter(ch) !== ch).length;
    const r = typeIt("daily-pl", target, baseLetter);
    const v = replay("daily-pl", target, r);
    chk(missed > 0 && r.accuracy < 100 && r2(v.acc) === r2(r.accuracy) && r2(v.wpm) === r2(r.wpm),
      "a Polish daily run typed without its accents is marked down the same on the page and in the replay",
      `${missed} letters; page ${r2(r.accuracy)}%, replay ${r2(v.acc)}%`);
  }
  useRankedQuotes(RANKED_QUOTES);
  chk(!isQuoteBoard(ID), "the made-up board is gone again");
}

console.log("\n## What verifyRun refuses");
{
  const target = rankedText("words-50", 99);
  const honest = (gap = () => 90 + Math.floor(rnd() * 160)) => Array.from(target).map((ch, i) => [ch, i ? gap() : 0]);
  const ok = verifyRun({ target, log: honest(), board: "words-50" });
  chk(ok.flags.length === 0 && Math.abs(ok.acc - 100) < 1e-9, "an honest clean run passes", JSON.stringify(ok.flags));
  const cut = verifyRun({ target, log: honest().slice(0, 120), board: "words-50" });
  chk(cut.flags.includes("short"), "a words run that stops before the last word is short", JSON.stringify(cut.flags));
  const over = verifyRun({ target, log: [...honest(), ["x", 120]], board: "words-50" });
  chk(over.flags.includes("overrun"), "keys after the end of a words run are an overrun", JSON.stringify(over.flags));
  const even = verifyRun({ target, log: honest(() => 40), board: "words-50" });
  chk(even.flags.includes("bot_even"), "a metronome at 40 ms is not a person", JSON.stringify(even.flags));
  const fast = verifyRun({ target, log: honest(() => 8 + Math.floor(rnd() * 30)), board: "words-50" });
  chk(fast.flags.includes("bot_median") && fast.flags.includes("speed"), "a median gap under 30 ms is not a person, and over 285 wpm is refused", JSON.stringify(fast.flags));
  /* The flag limit, 285 wpm (engine/limits.js, FLAG_WPM; the owner raised
     it from 250 on November 22, 2026): a clean run just under it passes,
     one just over it is refused for speed alone. */
  const { FLAG_WPM } = await import("../src/assets/js/engine/limits.js");
  /* Four gaps in turn, a hand's spread (release 246, bot_shape). */
  const at = (...g) => verifyRun({ target, log: Array.from(target).map((ch, i) => [ch, i ? g[i % g.length] : 0]), board: "words-50" });
  const under = at(27, 37, 49, 59), above = at(25, 35, 47, 57);
  chk(FLAG_WPM === 285 && VERIFY_LIMITS.maxWpm === FLAG_WPM, "the boards refuse what the run flag flags: 285 wpm, one constant", `${FLAG_WPM} ${VERIFY_LIMITS.maxWpm}`);
  chk(under.wpm > 260 && under.wpm <= 285 && under.flags.length === 0 && above.wpm > 285 && above.flags.join() === "speed", "a clean run at 270 to 285 wpm passes; one just over 285 is refused for speed alone", `${under.wpm.toFixed(1)} ${JSON.stringify(under.flags)} ${above.wpm.toFixed(1)} ${JSON.stringify(above.flags)}`);
  /* Release 246: gaps all inside a narrow band are a script with
     jitter (the audit's 36 to 56 ms bot), and a time run must move
     through its text. */
  const jitter = verifyRun({ target, log: honest(() => 36 + Math.floor(rnd() * 21)), board: "words-50" });
  chk(jitter.flags.includes("bot_shape") && !jitter.flags.includes("bot_even"), "gaps of 36 to 56 ms, jittered, are too alike for a hand", JSON.stringify(jitter.flags));
  {
    const t60 = rankedText("time-60", 5);
    const w = t60.split(" ")[0];
    const loop = [];
    let ms = 0;
    while (ms < 59000) { for (const ch of w) { const g = loop.length ? 60 + Math.floor(rnd() * 200) : 0; ms += g; loop.push([ch, g]); } const g = 60 + Math.floor(rnd() * 200); ms += g; loop.push([MARK_WORD_BACKSPACE, g]); }
    chk(verifyRun({ target: t60, log: loop, board: "time-60" }).flags.includes("cursor"), "a time run that types one word and erases it again and again never moves, and is refused");
  }
  const burstLog = honest();
  for (let i = 100; i < 112; i++) burstLog[i] = [burstLog[i][0], 5];
  chk(verifyRun({ target, log: burstLog, board: "words-50" }).flags.includes("bot_burst"), "eleven gaps under 15 ms in a row is not a person");
  chk(timingFlags([["a", 0], ["b", 100]]).length === 0, "two keys a human gap apart raise nothing");
  const other = rankedText("words-50", 100);
  const wrong = verifyRun({ target, log: Array.from(other).map((ch, i) => [ch, i ? 150 : 0]), board: "words-50" });
  chk(wrong.flags.includes("accuracy"), "a log typed against another text fails accuracy", JSON.stringify(wrong.flags));
  const paused = honest(); paused.splice(50, 0, [MARK_PAUSE, 200]);
  chk(verifyRun({ target, log: paused, board: "words-50" }).flags.includes("paused"), "a paused run is refused");
  const stopped = honest().slice(0, 100); stopped.push([MARK_END, 50]);
  chk(verifyRun({ target, log: stopped, board: "words-50" }).flags.includes("stopped"), "a stopped run is refused");
  const tt = rankedText("time-15", 5);
  const late = Array.from(tt).slice(0, 120).map((ch, i) => [ch, i ? 140 : 0]);
  chk(verifyRun({ target: tt, log: late, board: "time-15" }).flags.includes("overtime"), "keys well past the bell of a time run are overtime");
  chk(verifyRun({ target, log: [], board: "words-50" }).flags.includes("empty"), "an empty log is refused");
  chk(verifyRun({ target, log: [["ab", 0]], board: "words-50" }).flags.includes("bad_log"), "a malformed entry is refused");
  chk(verifyRun({ target, log: honest(), board: "nope" }).flags.includes("board"), "an unknown board is refused");
  chk(verifyRun({ target, log: new Array(VERIFY_LIMITS.maxEntries + 1).fill(["a", 100]), board: "time-60" }).flags.includes("too_long"), "an impossibly long log is refused before it is replayed");
  const withBs = honest(); withBs.splice(30, 0, ["q", 120], [MARK_BACKSPACE, 130]);
  const b = verifyRun({ target, log: withBs, board: "words-50" });
  chk(b.flags.length === 0 && b.chars === Array.from(target).length + 1, "a corrected slip passes and counts as a keystroke", JSON.stringify(b.flags));
}

console.log("\n## CPU budget");
{
  const board = "time-60";
  const target = rankedText(board, 4242);
  const log = Array.from(target).slice(0, 600).map((ch, i) => [ch, i ? 60 + (i * 37) % 120 : 0]);
  for (let i = 0; i < 20; i++) verifyRun({ target, log, board });
  const N = 200;
  const t0 = performance.now();
  for (let i = 0; i < N; i++) verifyRun({ target, log, board });
  const per = (performance.now() - t0) / N;
  chk(per < 5, `a 600-key replay takes ${per.toFixed(3)} ms (budget 5 ms)`);
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
