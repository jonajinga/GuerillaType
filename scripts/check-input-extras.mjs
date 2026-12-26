#!/usr/bin/env node
/* check-input-extras: the four input extras of plans/options.md, sections
   6 and 12 (the owner's decisions of 1 and 2 November 2026), each off by
   default, do what Settings and Test rules say they do.

     N. Node only. The rule level (engine/test-rules.js): Opposite-hand
        Shift makes a test "strict", under an assist it is assisted and
        under expert or master it keeps that level; Delete on error and
        British spelling change no level, British spelling is part of the
        setup ("b" in the extras, own bests). The British map
        (src/data/spelling/en-gb.json): the pairs asked for are there,
        the words spelled by their meaning are not, every word is plain
        lower case and none is one the word filter blocks. Ranked runs
        turn both rules off. The sync merge settles each extra by its
        own stamp, presets carry them, and none stays on one device.
     A. Opposite-hand Shift in a real browser: a capital typed with the
        Shift on the other hand counts, with the Shift on the same hand
        or with Caps Lock it is a wrong key, painted and logged as its
        small letter; both Shifts count; the card says how many capitals
        used the wrong Shift; under emulation the emulated layout's hand
        decides; Ignore capitalization turns it off; Stop on error,
        Letter waits for the right Shift; master fails on a wrong one;
        the rules word says strict, from the first paint too.
     B. Delete on error: the letter, or the word so far, erases itself
        and is counted; with Stop on error (Letter, Word), Forgive errors
        and lining up; expert passes a word put right this way
        and master still fails; the log replays to the same screen; the
        rule level does not change.
     C. British spelling: an English word test draws British spellings
        (all of English 1k in a 1,000-word test), the first paint draws
        them too, a Spanish list and a lesson are left alone, the card
        and the saved run carry the setup, and off is American again.
     D. Highlight: off, the current word, and the next one, two, or three
        words, drawn on the band with no letter moving and no layout
        shift; the first paint has it; an old profile's true is the
        current word.
     E. Settings and Test rules: each control has its default, writes
        the profile, comes back after a reload, counts as changed and
        resets; search finds each by other words; Test rules writes the
        same fields; the settings file carries them.
     F. Typing stays as fast with every extra on: the keydown handler's
        p50 and p95 against the same page with all of them off.

   Usage: node scripts/check-input-extras.mjs   (N only)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-input-extras.mjs
          (npm run input-extras; needs _site served, an OG_SKIP=1 build is fine) */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { findsSetting } from "./lib/settings-pages.mjs";
import { holdScript } from "./lib/hold-script.mjs";

const ROOT = resolve(".");
const BASE = process.env.BASE_URL || "";
const P99_BUDGET_MS = Number(process.env.TYPING_P99_BUDGET || 4);
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });
const mod = (p) => import(pathToFileURL(join(ROOT, p)).href);
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

/* ---- N. Without a browser ---- */
console.log("N. Rule levels, the British map, ranked runs, sync and presets");
{
  const R = await mod("src/assets/js/engine/test-rules.js");
  chk(R.ruleWord({ oppositeShift: true }) === "strict", "N. Opposite-hand Shift alone makes a test strict");
  chk(R.ruleWord({ oppositeShift: true, forgiveErrors: true }) === "assisted", "N. with an assist on it is assisted");
  chk(R.ruleWord({ oppositeShift: true, difficulty: "expert" }) === "expert" && R.ruleWord({ oppositeShift: true, difficulty: "master" }) === "master", "N. under expert or master it keeps that level");
  chk(R.ruleWord({ oppositeShift: true, ignoreCapitalization: true }) === "assisted", "N. with Ignore capitalization it judges no Shift, and the test is assisted");
  chk(R.ruleWord({ deleteOnError: "word" }) === "standard" && R.ruleWord({ deleteOnError: "letter", stopOnError: "letter" }) === "standard", "N. Delete on error leaves the level standard");
  chk(R.RULE_WORDS.includes("strict"), "N. strict is a rule level, recorded with a run");
  const k1 = R.testKey({ mode: "time", length: 60, list: "en-1k", extras: "", rule: "strict", layout: "qwerty" });
  const k2 = R.testKey({ mode: "time", length: 60, list: "en-1k", extras: "", rule: "standard", layout: "qwerty" });
  chk(k1 === "time:60|en-1k|-|strict|qwerty" && k1 !== k2, "N. a strict test keeps bests of its own", k1);
  chk(R.quoteBestKey({ id: "q-a", rule: "strict", layout: "qwerty" }) === "qid:q-a|strict|qwerty" && !!R.parseQuoteKey("qid:q-a|strict|qwerty"), "N. and a quote's own best under strict is kept apart and read back");
  chk(R.extrasCode({ british: true }) === "b" && R.extrasCode({ punctuation: true, numbers: true, british: true }) === "pnb", "N. British spelling is in the extras code", R.extrasCode({ punctuation: true, numbers: true, british: true }));
  const kb = R.testKey({ mode: "words", length: 25, list: "en-5k", extras: "b", rule: "standard", layout: "qwerty" });
  chk(kb === "words:25|en-5k|b|standard|qwerty" && same(R.parseTestKey(kb).extras, "b"), "N. so a British test keeps bests of its own", kb);
  chk(R.setupWords({ mode: "time", length: 60, list: "en-1k", extras: "pb", rule: "strict" }) === "60 seconds · en-1k · British spelling · punctuation · strict", "N. and its setup is said in words", R.setupWords({ mode: "time", length: 60, list: "en-1k", extras: "pb", rule: "strict" }));
  chk(R.setupNote({ rule: "standard", extras: "b" }) === "British spelling", "N. a stored run's setup note names it", R.setupNote({ rule: "standard", extras: "b" }));

  const file = JSON.parse(readFileSync(join(ROOT, "src/data/spelling/en-gb.json"), "utf8"));
  const map = file.words || {};
  const want = { color: "colour", organize: "organise", center: "centre", traveled: "travelled", favorite: "favourite", gray: "grey", neighbor: "neighbour", theater: "theatre", analyze: "analyse", defense: "defence" };
  const missing = Object.entries(want).filter(([a, b]) => map[a] !== b).map(([a]) => a);
  chk(!missing.length, "N. the map has colour, organise, centre, travelled and the like", missing.join(", "));
  const kept = ["practice", "check", "program", "draft", "tire", "story", "meter", "license", "among", "learned"].filter((w) => w in map);
  chk(!kept.length, "N. a word spelled by its meaning, or spelled either way in Britain, is not mapped (practice, check, program, among)", kept.join(", "));
  const F = await mod("src/assets/js/engine/wordfilter.js");
  const bad = Object.entries(map).filter(([a, b]) => !/^[a-z]+$/.test(a) || !/^[a-z]+$/.test(b) || a === b || F.isBlocked(a) || F.isBlocked(b)).map(([a, b]) => `${a}>${b}`);
  chk(Object.keys(map).length > 500 && !bad.length, `N. ${Object.keys(map).length} pairs, all plain lower case, none the word filter blocks`, bad.slice(0, 8).join(" "));
  const lists = ["en-1k", "en-5k", "en-10k", "en-20k", "en-50k", "en-advanced"].map((id) => JSON.parse(readFileSync(join(ROOT, "src/data/words", `${id}.json`), "utf8"))).map((j) => (Array.isArray(j) ? j : j.words));
  const inLists = new Set(lists.flat());
  chk(Object.keys(map).every((w) => inLists.has(w)), "N. every word it maps is in an English list");
  chk(/VarCon/.test(file.source || "") && /Atkinson/.test(file.attribution || ""), "N. the file names its source and its authors");
  const notices = readFileSync(join(ROOT, "THIRD-PARTY-NOTICES.md"), "utf8");
  const license = readFileSync(join(ROOT, "src/license.md"), "utf8");
  for (const [name, text] of [["THIRD-PARTY-NOTICES.md", notices], ["/license/", license]]) {
    chk(/VarCon/.test(text) && /Kevin Atkinson/.test(text) && /Benjamin Titze/.test(text) && /Geoff Kuenning/.test(text) && /Permission to use, copy, modify, distribute and sell this array/.test(text), `N. ${name} credits VarCon with its notices`);
  }

  const B = await mod("src/assets/js/lb/boards.js");
  chk(B.RANKED_ENGINE.oppositeShift === false && B.RANKED_ENGINE.deleteOnError === "off", "N. a ranked run turns Opposite-hand Shift and Delete on error off");

  const P = await mod("src/assets/js/profiles.js");
  const d = P.defaultPreferences();
  chk(d.oppositeShift === false && d.deleteOnError === "off" && d.britishSpelling === false && d.highlightWord === "off", "N. each extra is off in a new profile", JSON.stringify({ o: d.oppositeShift, del: d.deleteOnError, b: d.britishSpelling, h: d.highlightWord }));
  const tc = P.testConfig({ preferences: { oppositeShift: "yes", deleteOnError: "everything" } });
  chk(tc.oppositeShift === false && tc.deleteOnError === "off", "N. a value no control writes reads as off", JSON.stringify({ o: tc.oppositeShift, d: tc.deleteOnError }));
  const T = await mod("src/assets/js/util/text-look.js");
  chk(T.highlightOf(true) === "current" && T.highlightOf(false) === "off" && T.highlightOf("next3") === "next3" && T.highlightOf("x") === "off", "N. Highlight reads an old switch's true as the current word");
  chk(T.lookTokens({ highlightWord: "next2" }) === "word next-two" && T.lookTokens({ highlightWord: true }) === "word" && T.lookTokens({ highlightWord: "off" }) === "", "N. and puts the band's tokens on the stage", T.lookTokens({ highlightWord: "next2" }));
  chk(T.firstPaintLook({ britishSpelling: true }).g === 1 && !("g" in T.firstPaintLook({})), "N. the first paint is told about British spelling");

  const S = await mod("src/assets/js/engine/social.js");
  const inPreset = ["oppositeShift", "deleteOnError", "britishSpelling", "highlightWord"].filter((k) => !S.PRESET_PREFERENCES.includes(k));
  chk(!inPreset.length, "N. a preset keeps all four", inPreset.join(", "));
  const M = await mod("src/assets/js/sync/merge.js");
  const onDevice = ["oppositeShift", "deleteOnError", "britishSpelling", "highlightWord"].filter((k) => M.DEVICE_PREFERENCES.includes(k));
  chk(!onDevice.length, "N. none stays on one device: they are the person's, and sync", onDevice.join(", "));
  const a = { oppositeShift: true, deleteOnError: "word", britishSpelling: false, highlightWord: "next3" };
  const b = { oppositeShift: false, deleteOnError: "letter", britishSpelling: true, highlightWord: "current" };
  const ta = { oppositeShift: "2026-11-07T10:00:00Z", deleteOnError: "2026-11-07T08:00:00Z", britishSpelling: "2026-11-07T12:00:00Z", highlightWord: "2026-11-07T09:00:00Z" };
  const tb = { oppositeShift: "2026-11-07T09:00:00Z", deleteOnError: "2026-11-07T11:00:00Z", britishSpelling: "2026-11-07T07:00:00Z", highlightWord: "2026-11-07T10:00:00Z" };
  const mv = M.lwwFields(a, b, ta, tb, M.DEVICE_PREFERENCES);
  const v = mv.values || mv;
  chk(v.oppositeShift === true && v.deleteOnError === "letter" && v.britishSpelling === false && v.highlightWord === "current", "N. the sync merge takes the newer of each, field by field", JSON.stringify(v));
}

if (!BASE) {
  console.log("\nBASE_URL is not set: the browser half (A to F) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* Through the gates' own browser, which lays out every group of Settings (lib/gate-browser.mjs). */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  return page;
}
const page = await newPage();
async function fresh(p = page) {
  await p.goto(BASE + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, settings = {}, p = page) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
  await p.evaluate(async ([pr, s]) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { Object.assign(prof.preferences, pr); Object.assign(prof.settings, s); return prof; });
  }, [prefs, settings]);
}
const profile = (p = page) => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());
async function openPractice(url = "/practice/?mode=words&words=10", p = page) {
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.waitForTimeout(150);
}
/* A text of the gate's own, typed on the page's engine as it stands. */
async function useText(text, p = page) {
  await p.evaluate((t) => window.__tt.start(t), text);
  await p.click("#tt-stage").catch(() => {});
  await p.waitForTimeout(50);
}
const state = (p = page) => p.evaluate(() => {
  const e = window.__tt;
  return {
    cursor: e.cursor, errors: e.errors, keys: e.totalKeystrokes, wrongShift: e.wrongShift, judged: e.shiftJudged,
    typed: e.typed.map((t) => (t ? t.ch + (t.correct ? "" : "!") : "_")).join(""),
    log: e.keylog.map((k) => (k[0].length === 1 && k[0].charCodeAt(0) < 32 ? "<" + k[0].charCodeAt(0) + ">" : k[0])).join(""),
    red: [...document.querySelectorAll("#tt-text .tt-char--incorrect")].length,
    done: e.finished, failed: e.failed && e.failed.reason,
  };
});
/* A capital with a chosen Shift: "ShiftLeft", "ShiftRight", "both", or
   null for none (Caps Lock: the capital arrives with no Shift held). */
async function cap(code, shift, p = page) {
  if (!shift) { await p.keyboard.press(code.replace(/^Key/, "")); return; }
  const keys = shift === "both" ? ["ShiftLeft", "ShiftRight"] : [shift];
  for (const k of keys) await p.keyboard.down(k);
  await p.keyboard.press(code);
  for (const k of keys.reverse()) await p.keyboard.up(k);
}
const card = async (p = page) => {
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 });
  return p.evaluate(() => ({
    shift: (document.getElementById("tt-wrong-shift") || {}).textContent || "",
    setup: (document.getElementById("tt-setup-line") || {}).textContent || "",
    failed: (document.getElementById("tt-failed") || { dataset: {} }).dataset.reason || "",
  }));
};
const ruleWordShown = (p = page) => p.evaluate(() => document.getElementById("tt-rules-word").textContent);

/* ---- A. Opposite-hand Shift ---- */
console.log("\nA. Opposite-hand Shift");
{
  await fresh();
  await openPractice();
  await useText("Fa Ja");
  await cap("KeyF", "ShiftLeft");
  let s = await state();
  chk(s.errors === 0 && s.typed === "F", "A. off by default: a capital typed with either Shift counts", JSON.stringify(s));

  await setPrefs({ oppositeShift: true });
  await openPractice();
  chk(await ruleWordShown() === "strict", "A. on, the rules word says strict", await ruleWordShown());
  await useText("Fa Ja Fa Ja Fa");
  await cap("KeyF", "ShiftRight"); await page.keyboard.type("a ");
  await cap("KeyJ", "ShiftLeft"); await page.keyboard.type("a ");
  s = await state();
  chk(s.errors === 0 && s.judged === 2 && s.wrongShift === 0, "A. F with the right Shift and J with the left Shift count", JSON.stringify(s));
  await cap("KeyF", "ShiftLeft"); await page.keyboard.type("a ");
  s = await state();
  chk(s.errors === 1 && s.wrongShift === 1 && /f!a $/.test(s.typed) && /fa $/.test(s.log), "A. F with the left Shift, on its own hand, is a wrong key, painted and logged as f", JSON.stringify(s));
  await cap("KeyJ", null); await page.keyboard.type("a ");
  s = await state();
  chk(s.errors === 2 && s.wrongShift === 2, "A. J with no Shift held (Caps Lock) is a wrong key too", JSON.stringify(s));
  await cap("KeyF", "both"); await page.keyboard.type("a");
  s = await state();
  chk(s.errors === 2 && s.judged === 5 && s.done, "A. both Shifts held count as the one on the other hand", JSON.stringify(s));
  const c = await card();
  chk(c.shift === "2 of 5 capitals used the wrong Shift.", "A. the card says how many capitals used the wrong Shift", c.shift);
  chk(/· strict\b/.test(c.setup), "A. and the run's setup names its rules: strict", c.setup);
  const run = await page.evaluate(async () => { const p = (await import("/assets/js/profiles.js")).getActive(); return p.sessions[p.sessions.length - 1]; });
  chk(run && run.rule === "strict", "A. the saved run is recorded as strict", run && run.rule);
  const replay = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/metrics.js");
    const e = window.__tt;
    const a = m.analyseRun(e.keylog, e.target, { prefs: {} });
    /* Two counts, each held to its own: the right keys, which accuracy
       reads, and the characters of whole right words, which speed reads
       (release 561). A word with a wrong Shift in it counts in the first. */
    return { wrong: a.wrongKeys, correct: a.correctKeys, engine: e.correctKeys, whole: a.netChars, engineWhole: e.correctChars, chars: a.chars };
  });
  chk(replay.wrong === 2 && replay.correct === 12 && replay.correct === replay.engine && replay.whole === replay.engineWhole, "A. the keystroke log read back with no setting finds the same two wrong keys", JSON.stringify(replay));

  /* The layout's finger map: with Dvorak emulated, O is on the left
     hand (the S key), so it takes the right Shift. */
  await setPrefs({ oppositeShift: true, layoutEmulate: true }, { layout: "dvorak" });
  await openPractice();
  await useText("Oa Oa");
  await cap("KeyS", "ShiftRight"); await cap("KeyA", null).catch(() => {});
  s = await state();
  chk(s.typed.startsWith("O") && !s.typed.startsWith("O!"), "A. with Dvorak emulated, O (the S key, left hand) takes the right Shift", JSON.stringify(s));
  await page.keyboard.press("Space");
  await cap("KeyS", "ShiftLeft");
  s = await state();
  chk(s.wrongShift === 1 && /o!$/.test(s.typed), "A. and the left Shift there is wrong, as the emulated layout says, not QWERTY", JSON.stringify(s));
  await setPrefs({ layoutEmulate: false }, { layout: "qwerty" });

  await setPrefs({ oppositeShift: true, ignoreCapitalization: true });
  await openPractice();
  chk(await ruleWordShown() === "assisted", "A. with Ignore capitalization on the test is assisted", await ruleWordShown());
  await useText("Fa");
  await cap("KeyF", "ShiftLeft");
  s = await state();
  chk(s.errors === 0 && s.judged === 0, "A. and no Shift is judged", JSON.stringify(s));

  await setPrefs({ ignoreCapitalization: false, stopOnError: "letter" });
  await openPractice();
  await useText("Fa");
  await cap("KeyF", "ShiftLeft");
  s = await state();
  chk(s.cursor === 0 && s.errors === 1, "A. with Stop on error, Letter, the cursor waits on a capital with the wrong Shift", JSON.stringify(s));
  await cap("KeyF", "ShiftRight");
  s = await state();
  chk(s.cursor === 1 && s.typed === "F", "A. and moves on with the right one", JSON.stringify(s));

  await setPrefs({ stopOnError: "off", difficulty: "master" });
  await openPractice();
  chk(await ruleWordShown() === "master", "A. under master the rules word says master", await ruleWordShown());
  await useText("Fa Ja");
  await cap("KeyF", "ShiftLeft");
  const m = await card();
  chk(m.failed === "master", "A. and a wrong Shift fails the test like any wrong key", m.failed);

  /* The first paint names the level before any module runs. */
  await setPrefs({ difficulty: "normal" });
  await openPractice();
  const u = await page.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}").u);
  const early = await newPage();
  await early.context().addInitScript(([k, v]) => { try { localStorage.setItem(k, v); } catch {} }, ["tt:first-test", JSON.stringify({ u: "strict" })]);
  /* Held, not failed: a script of ours that fails sets the page's recovery off, which loads the page again (lib/hold-script.mjs). */
  await holdScript(early, /practice-boot\.js/);
  await early.goto(BASE + "/practice/?mode=time&duration=30");
  await early.waitForTimeout(400);
  const word = await early.evaluate(() => document.getElementById("tt-rules-word").textContent);
  chk(u === "strict" && word === "strict", "A. the first paint says strict, from tt:first-test", JSON.stringify({ u, word }));
  await early.context().close();

  /* Test rules writes the same field: Strict, of its five levels, is
     Opposite-hand Shift (plans/quiet.md, S7). */
  await setPrefs({ oppositeShift: false });
  await openPractice();
  await page.evaluate(() => document.getElementById("tt-rules").click());
  await page.waitForSelector("#tt-rules-dialog[open]");
  await page.evaluate(() => document.querySelector('#tt-rules-form input[name="level"][value="strict"]').click());
  const dlg = await page.evaluate(() => (document.querySelector('#tt-rules-form input[name="level"]:checked') || {}).value);
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  const pr = await profile();
  chk(pr.preferences.oppositeShift === true && dlg === "strict" && await ruleWordShown() === "strict", "A. Test rules turns it on, as the level Strict", JSON.stringify({ on: pr.preferences.oppositeShift, dlg }));
}

/* ---- B. Delete on error ---- */
console.log("\nB. Delete on error");
{
  await fresh();
  await setPrefs({ deleteOnError: "letter" });
  await openPractice();
  chk(await ruleWordShown() === "standard", "B. the rules word stays standard", await ruleWordShown());
  await useText("abc def");
  await page.keyboard.type("ax");
  let s = await state();
  chk(s.cursor === 1 && s.errors === 1 && s.red === 0 && s.typed === "a", "B. Letter: the wrong key is counted and erased, and the cursor stays", JSON.stringify(s));
  chk(/^ax<\d+>$/.test(s.log), "B. and the erase is in the log as a backspace", s.log);
  await page.keyboard.type("bc def");
  s = await state();
  chk(s.done && s.typed === "abc def" && s.errors === 1, "B. the text is then typed right", JSON.stringify(s));
  const rp = await page.evaluate(async () => {
    const m = await import("/assets/js/engine/metrics.js");
    const e = window.__tt;
    const a = m.analyseRun(e.keylog, e.target, { prefs: {} });
    return { chars: a.chars, wrong: a.wrongKeys, cursor: a.cursor, len: e.targetArr.length, correct: a.correctKeys, engine: e.correctChars };
  });
  chk(rp.cursor === rp.len && rp.chars.correct === rp.len && !rp.chars.incorrect && rp.wrong === 1 && rp.correct === rp.engine, "B. read back through a plain engine's rules, the log types the same screen, with its one mistake", JSON.stringify(rp));

  await setPrefs({ deleteOnError: "word" });
  await openPractice();
  await useText("abc def");
  await page.keyboard.type("abx");
  s = await state();
  chk(s.cursor === 0 && s.errors === 1 && s.typed === "" && s.red === 0, "B. Word: the word typed so far is erased, back to its first letter", JSON.stringify(s));
  await page.keyboard.type("abc dx");
  s = await state();
  chk(s.cursor === 4 && s.typed === "abc ", "B. in the second word it goes back to that word's start, not further", JSON.stringify(s));
  await page.keyboard.type("x");
  s = await state();
  chk(s.cursor === 4 && s.errors === 3, "B. a wrong first letter is erased where it stands", JSON.stringify(s));

  await setPrefs({ deleteOnError: "letter", stopOnError: "letter" });
  await openPractice();
  await useText("abc");
  await page.keyboard.type("x");
  s = await state();
  chk(s.cursor === 0 && s.red === 0 && s.errors === 1 && s.log === "x", "B. with Stop on error, Letter: the cursor waits, the wrong letter does not stay, and nothing is taken back from the log", JSON.stringify(s));
  await setPrefs({ deleteOnError: "word", stopOnError: "letter" });
  await openPractice();
  await useText("abc");
  await page.keyboard.type("abx");
  s = await state();
  chk(s.cursor === 0 && s.typed === "", "B. with Stop on error, Letter, and Word: the word so far goes", JSON.stringify(s));

  await setPrefs({ deleteOnError: "letter", stopOnError: "word" });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("axb cd");
  s = await state();
  chk(s.done && s.errors === 1, "B. with Stop on error, Word: no mistake stays, so the space is never held back", JSON.stringify(s));

  /* A phone's keyboard sends text and no keys, and writes two presses of
     Space as ". " (input-capture.js). */
  await setPrefs({ deleteOnError: "off", stopOnError: "off", forgiveErrors: false });
  await openPractice();
  await useText("ab cd ef");
  for (const t of ["a", "b", " ", ". ", "c"]) { await page.keyboard.insertText(t); await page.waitForTimeout(70); }
  s = await state();
  chk(s.cursor === 4 && s.errors === 1, "B. a phone's period for two spaces is one space too many, and passes over no word", JSON.stringify(s));
  await useText("ab. cd");
  for (const t of ["a", "b", ".", " ", "c"]) { await page.keyboard.insertText(t); await page.waitForTimeout(70); }
  s = await state();
  chk(s.cursor === 5 && s.errors === 0, "B. and a period of the text is a period", JSON.stringify(s));

  await setPrefs({ deleteOnError: "letter", stopOnError: "off", forgiveErrors: true });
  await openPractice();
  chk(await ruleWordShown() === "assisted", "B. assists switched on still make the test assisted", await ruleWordShown());
  const eng = await page.evaluate(() => ({ f: window.__tt.forgiveErrors, s: window.__tt.wl }));
  chk(!eng.f && !eng.s, "B. but Forgive errors does nothing while it is on, and there is nothing to line up", JSON.stringify(eng));
  await useText("abc def");
  await page.keyboard.type("ac");
  s = await state();
  chk(s.cursor === 1 && s.errors === 1, "B. a dropped letter is not forgiven: the wrong key is erased", JSON.stringify(s));
  await page.keyboard.type(" ");
  s = await state();
  chk(s.cursor === 1 && s.errors === 2, "B. and a space in a word does not jump to the next word", JSON.stringify(s));

  await setPrefs({ forgiveErrors: false, spaceSkipsWords: false, difficulty: "expert" });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("axb cd");
  s = await state();
  chk(s.done && !s.failed, "B. expert passes a word whose mistake was erased and typed again", JSON.stringify(s));
  await setPrefs({ difficulty: "master" });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("ax");
  const m = await card();
  chk(m.failed === "master", "B. master still fails on the first wrong key", m.failed);
  await setPrefs({ difficulty: "normal" });

  /* It has one home, Settings: Test rules holds the five levels, and
     Delete on error changes no level. */
  await setPrefs({ deleteOnError: "word" });
  await openPractice();
  await page.evaluate(() => document.getElementById("tt-rules").click());
  await page.waitForSelector("#tt-rules-dialog[open]");
  const rules = await page.evaluate(() => ({ here: !!document.querySelector('#tt-rules-form [name="deleteOnError"]'), level: (document.querySelector('#tt-rules-form input[name="level"]:checked') || {}).value }));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(400);
  chk(!rules.here && rules.level === "standard", "B. Test rules does not hold it, and a test with it is still standard", JSON.stringify(rules));
}

/* ---- C. British spelling ---- */
console.log("\nC. British spelling");
{
  const map = JSON.parse(readFileSync(join(ROOT, "src/data/spelling/en-gb.json"), "utf8")).words;
  await fresh();
  await openPractice("/practice/?mode=words&words=1000");
  let t = (await page.evaluate(() => window.__tt.target)).split(" ");
  chk(t.includes("favorite") && !t.includes("favourite"), "C. off: English 1k is American (favorite)");
  await setPrefs({ britishSpelling: true });
  await openPractice("/practice/?mode=words&words=1000");
  t = (await page.evaluate(() => window.__tt.target)).split(" ");
  const american = t.filter((w) => w in map);
  chk(t.includes("favourite") && !american.length, "C. on: every word of English 1k British spelling changes is in it (favourite)", american.join(" "));
  await openPractice("/practice/?mode=words&words=25&lang=en-5k");
  await page.evaluate(() => { localStorage.setItem("tt:probe", "1"); });
  const five = await page.evaluate(async () => {
    const out = new Set();
    for (let i = 0; i < 12; i++) { await window.ttRestart(); await new Promise((r) => setTimeout(r, 120)); for (const w of window.__tt.target.split(" ")) out.add(w); }
    return [...out];
  });
  const fiveAmerican = five.filter((w) => w in map);
  chk(five.length > 150 && !fiveAmerican.length, `C. on: ${five.length} words of English 5k, none in its American spelling`, fiveAmerican.join(" "));
  /* A run keeps the setup. */
  await openPractice("/practice/?mode=words&words=10");
  const target = await page.evaluate(() => window.__tt.target);
  /* At a human pace, so the run is not flagged and can set a best. */
  await page.keyboard.type(target, { delay: 110 });
  const c = await card();
  chk(/English 1k · British spelling/.test(c.setup), "C. the card names the setup: British spelling", c.setup);
  const run = await page.evaluate(async () => { const p = (await import("/assets/js/profiles.js")).getActive(); return p.sessions[p.sessions.length - 1]; });
  chk(run && run.extras === "b", "C. the saved run's extras are b", run && run.extras);
  const keys = Object.keys((await profile()).testBests || {});
  chk(keys.some((k) => k === "words:10|en-1k|b|standard|qwerty"), "C. its best is kept under its own setup", keys.join(" "));

  /* The first paint draws British words, before any module. */
  await page.evaluate(() => localStorage.setItem("tt:first-test", JSON.stringify({ ...JSON.parse(localStorage.getItem("tt:first-test") || "{}"), m: "words", w: 1000 })));
  const early = await newPage();
  const store = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))));
  await early.context().addInitScript((s) => { try { const o = JSON.parse(s); for (const k of Object.keys(o)) localStorage.setItem(k, o[k]); } catch {} }, store);
  /* Held, not failed: a script of ours that fails sets the page's recovery off, which loads the page again (lib/hold-script.mjs). */
  await holdScript(early, /practice-boot\.js/);
  await early.goto(BASE + "/practice/?mode=words&words=1000");
  await early.waitForTimeout(500);
  const firstWords = await early.evaluate(() => [...document.querySelectorAll("#tt-text .tt-word")].map((w) => w.textContent.replace(/ /g, "").trim()));
  chk(firstWords.length >= 1000 && firstWords.includes("favourite") && !firstWords.includes("favorite"), "C. the first paint draws them in British spelling", firstWords.length);
  await early.context().close();

  /* Other lists and other practice keep their own spelling. */
  await openPractice("/practice/?mode=words&words=25&lang=es-1k");
  chk(!(await page.evaluate(() => /colour|favourite/.test(window.__tt.target))), "C. a Spanish list is left alone");
  await openPractice("/practice/?lesson=1");
  const lesson = await page.evaluate(() => window.__tt.target);
  chk(typeof lesson === "string" && lesson.length > 0, "C. a lesson draws its own text (British spelling is for word tests)");
  await setPrefs({ britishSpelling: false });
  await openPractice("/practice/?mode=words&words=1000");
  t = (await page.evaluate(() => window.__tt.target)).split(" ");
  chk(t.includes("favorite") && !t.includes("favourite"), "C. off again: American");
}

/* ---- D. Highlight ---- */
console.log("\nD. Highlight");
{
  const bands = (p = page) => p.evaluate(() => {
    const ws = [...document.querySelectorAll("#tt-text .tt-word")];
    const cur = ws.findIndex((w) => w.classList.contains("tt-word--current"));
    const bg = (w) => getComputedStyle(w).backgroundColor;
    const plain = "rgba(0, 0, 0, 0)";
    return { cur, banded: ws.slice(0, 8).map((w) => bg(w) !== plain), look: document.getElementById("tt-stage").dataset.look || "" };
  });
  const places = (p = page) => p.evaluate(() => [...document.querySelectorAll("#tt-text .tt-char")].slice(0, 80).map((c) => { const r = c.getBoundingClientRect(); return [Math.round(r.left * 10), Math.round(r.top * 10)]; }));
  await fresh();
  await openPractice("/practice/?mode=words&words=20");
  await page.evaluate(() => window.__tt.start("one two three four five six seven eight nine ten"));
  const before = await places();
  const want = { off: [false, false, false, false, false], current: [true, false, false, false, false], next: [true, true, false, false, false], next2: [true, true, true, false, false], next3: [true, true, true, true, false] };
  for (const [hl, row] of Object.entries(want)) {
    await setPrefs({ highlightWord: hl });
    await openPractice("/practice/?mode=words&words=20");
    await page.evaluate(() => window.__tt.start("one two three four five six seven eight nine ten"));
    await page.click("#tt-stage").catch(() => {});
    await page.evaluate(() => { window.__ls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: false }); });
    await page.keyboard.type("one t", { delay: 20 });
    await page.waitForTimeout(100);
    const b = await bands();
    const got = b.cur < 0 ? b.banded.slice(1, 6) : b.banded.slice(b.cur, b.cur + 5);
    const ls = await page.evaluate(() => window.__ls || 0);
    await page.evaluate(() => window.__tt.start("one two three four five six seven eight nine ten"));
    const at = await places();
    chk(same(got, row) && same(at, before) && ls === 0 && (hl === "off" ? !b.banded.some(Boolean) : b.cur === 1), `D. ${hl}: ${row.filter(Boolean).length} word${row.filter(Boolean).length === 1 ? "" : "s"} on the band from the current one, no letter moved, no layout shift`, JSON.stringify({ got, look: b.look, ls, moved: !same(at, before) }));
  }
  /* The first paint has it. */
  await setPrefs({ highlightWord: "next2" });
  await openPractice("/practice/?mode=time&duration=30");
  const early = await newPage();
  const store = await page.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).map((k) => [k, localStorage.getItem(k)]))));
  await early.context().addInitScript((s) => { try { const o = JSON.parse(s); for (const k of Object.keys(o)) localStorage.setItem(k, o[k]); } catch {} }, store);
  /* Held, not failed: a script of ours that fails sets the page's recovery off, which loads the page again (lib/hold-script.mjs). */
  await holdScript(early, /practice-boot\.js/);
  await early.goto(BASE + "/practice/?mode=time&duration=30");
  await early.waitForTimeout(500);
  const e = await bands(early);
  chk(e.cur === 0 && same(e.banded.slice(0, 4), [true, true, true, false]) && /next-two/.test(e.look), "D. the first paint bands the first word and the next two, before any module", JSON.stringify(e));
  await early.context().close();

  /* An old profile's switch. */
  await setPrefs({ highlightWord: true });
  await openPractice();
  const old = await bands();
  chk(old.look === "word", "D. an old profile's true is the current word", old.look);

}

/* ---- E. Settings ---- */
console.log("\nE. Settings");
{
  await fresh();
  const sp = page;
  async function openSettings() {
    await sp.goto(BASE + "/settings/");
    await sp.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 });
  }
  await openSettings();
  const defaults = await sp.evaluate(() => ({
    shift: document.getElementById("pref-oppositeShift").checked,
    del: document.getElementById("pref-deleteOnError").value,
    gb: document.getElementById("pref-britishSpelling").checked,
    hl: document.getElementById("pref-highlightWord").value,
    changed: ["pref-oppositeShift", "pref-deleteOnError", "pref-britishSpelling", "pref-highlightWord"].filter((id) => document.getElementById(id).closest(".settings__row").hasAttribute("data-changed")),
    hints: ["pref-oppositeShift", "pref-deleteOnError", "pref-britishSpelling", "pref-highlightWord"].map((id) => { const g = document.getElementById(id).closest(".settings-section"); return !!document.getElementById(id + "-hint") || !g; }),
  }));
  chk(!defaults.shift && defaults.del === "off" && !defaults.gb && defaults.hl === "off" && !defaults.changed.length, "E. each shows its default, and none is marked changed", JSON.stringify(defaults));
  /* A row is a name and a value (plans/quiet.md, decision 3): the
     explanation is in the guide, which the settings data names. */
  const copy = await import(pathToFileURL(resolve(ROOT, "src/assets/js/util/settings-copy.js")).href);
  const guideOf = (id) => readFileSync(resolve(ROOT, `src/_includes/partials/guide/${copy.controls[id].guide}.md`), "utf8");
  chk(defaults.hints.every((h) => h === false) && ["pref-oppositeShift", "pref-deleteOnError", "pref-britishSpelling", "pref-highlightWord"].every((id) => copy.controls[id].hint === null && copy.controls[id].guide && (guideOf(id).includes(`**${copy.controls[id].label}`) || guideOf(id).includes(`**[${copy.controls[id].label}]`))),
    "E. none has a hint on the page: each is explained in the guide, by name");
  await sp.evaluate(() => document.getElementById("pref-oppositeShift").click());
  await sp.selectOption("#pref-deleteOnError", "word");
  await sp.evaluate(() => document.getElementById("pref-britishSpelling").click());
  await sp.selectOption("#pref-highlightWord", "next3");
  await sp.waitForTimeout(300);
  let pr = await profile();
  chk(pr.preferences.oppositeShift === true && pr.preferences.deleteOnError === "word" && pr.preferences.britishSpelling === true && pr.preferences.highlightWord === "next3", "E. each control writes the profile", JSON.stringify({ o: pr.preferences.oppositeShift, d: pr.preferences.deleteOnError, b: pr.preferences.britishSpelling, h: pr.preferences.highlightWord }));
  const ft = await sp.evaluate(() => JSON.parse(localStorage.getItem("tt:first-test") || "{}"));
  chk(ft.g === 1 && /next-three/.test(ft.v || ""), "E. and the first paint's record follows (British spelling and the band)", JSON.stringify({ g: ft.g, v: ft.v }));
  await openSettings();
  const back = await sp.evaluate(() => ({
    shift: document.getElementById("pref-oppositeShift").checked, del: document.getElementById("pref-deleteOnError").value,
    gb: document.getElementById("pref-britishSpelling").checked, hl: document.getElementById("pref-highlightWord").value,
    changed: ["pref-oppositeShift", "pref-deleteOnError", "pref-britishSpelling", "pref-highlightWord"].filter((id) => document.getElementById(id).closest(".settings__row").hasAttribute("data-changed")).length,
  }));
  chk(back.shift && back.del === "word" && back.gb && back.hl === "next3" && back.changed === 4, "E. after a reload each shows what was chosen, marked changed", JSON.stringify(back));
  for (const id of ["pref-oppositeShift", "pref-deleteOnError", "pref-britishSpelling", "pref-highlightWord"]) {
    await sp.evaluate((i) => { const b = document.getElementById(i).closest(".settings__row").querySelector(".settings-reset, [data-reset], button[class*=reset]"); if (b) b.click(); }, id);
  }
  await sp.waitForTimeout(300);
  pr = await profile();
  chk(pr.preferences.oppositeShift === false && pr.preferences.deleteOnError === "off" && pr.preferences.britishSpelling === false && pr.preferences.highlightWord === "off", "E. each row's Reset puts the default back", JSON.stringify({ o: pr.preferences.oppositeShift, d: pr.preferences.deleteOnError, b: pr.preferences.britishSpelling, h: pr.preferences.highlightWord }));

  /* An old profile's switch shows as the current word. */
  await setPrefs({ highlightWord: true });
  await openSettings();
  chk(await sp.evaluate(() => document.getElementById("pref-highlightWord").value) === "current", "E. an old profile's switch shows as The current word");

  for (const [q, id] of [["opposite shift", "pref-oppositeShift"], ["capitals", "pref-oppositeShift"], ["erase", "pref-deleteOnError"], ["retype", "pref-deleteOnError"], ["british", "pref-britishSpelling"], ["colour", "pref-britishSpelling"], ["next words", "pref-highlightWord"], ["highlight", "pref-highlightWord"]]) {
    /* Find a setting, on /settings/ since release 128. */
    chk(await findsSetting(sp, q, id), `E. searching "${q}" finds ${id.replace("pref-", "")}`);
  }

  /* The settings file and a backup carry them. */
  const fileRound = await sp.evaluate(async () => {
    const P = await import("/assets/js/profiles.js");
    P.updateActive((p) => { Object.assign(p.preferences, { oppositeShift: true, deleteOnError: "letter", britishSpelling: true, highlightWord: "next" }); return p; });
    const f = P.settingsFile();
    P.updateActive((p) => { Object.assign(p.preferences, { oppositeShift: false, deleteOnError: "off", britishSpelling: false, highlightWord: "off" }); return p; });
    await P.importSettings(new File([JSON.stringify(f)], "s.json", { type: "application/json" }));
    const a = P.getActive().preferences;
    return { file: [f.preferences.oppositeShift, f.preferences.deleteOnError, f.preferences.britishSpelling, f.preferences.highlightWord], after: [a.oppositeShift, a.deleteOnError, a.britishSpelling, a.highlightWord] };
  });
  chk(same(fileRound.file, [true, "letter", true, "next"]) && same(fileRound.after, fileRound.file), "E. the settings file carries all four, and loading it brings them back", JSON.stringify(fileRound));
  const preset = await sp.evaluate(async () => {
    const S = await import("/assets/js/engine/social.js");
    const P = await import("/assets/js/profiles.js");
    const c = S.capturePreset(P.getActive(), "time-60", false, new Date().toISOString());
    return c && c.preferences ? [c.preferences.oppositeShift, c.preferences.deleteOnError, c.preferences.britishSpelling, c.preferences.highlightWord] : null;
  });
  chk(same(preset, [true, "letter", true, "next"]), "E. a preset keeps them", JSON.stringify(preset));
  const blob = await sp.evaluate(async () => {
    const M = await import("/assets/js/sync/merge.js");
    const P = await import("/assets/js/profiles.js");
    const b = M.toBlob(P.getActive(), "dev", new Date().toISOString());
    return [b.preferences.oppositeShift, b.preferences.deleteOnError, b.preferences.britishSpelling, b.preferences.highlightWord, !!(b.preferencesAt && b.preferencesAt.oppositeShift)];
  });
  chk(same(blob, [true, "letter", true, "next", true]), "E. what sync uploads holds them, each with its stamp", JSON.stringify(blob));
}

/* ---- F. Typing stays as fast ---- */
console.log("\nF. Typing stays as fast");
{
  async function measure(prefs) {
    const p = await newPage({ viewport: { width: 1366, height: 900 } });
    await fresh(p);
    await setPrefs(prefs, {}, p);
    await p.goto(BASE + "/practice/?mode=words&words=100", { waitUntil: "networkidle" });
    await p.waitForSelector(".tt-char");
    await p.click(".tt-stage").catch(() => {});
    await p.waitForTimeout(300);
    await p.evaluate(() => {
      window.__hs = [];
      new PerformanceObserver((list) => { for (const e of list.getEntries()) if (e.name === "keydown") window.__hs.push([e.startTime, e.processingEnd - e.processingStart]); }).observe({ type: "event", durationThreshold: 0, buffered: true });
    });
    const t = await p.evaluate(() => window.__tt.target);
    for (const ch of t.slice(0, 260)) await p.keyboard.type(ch, { delay: 6 });
    await p.waitForTimeout(300);
    const r = await p.evaluate(() => window.__hs.slice().sort((a, b) => a[0] - b[0]).slice(5).map((x) => x[1]).sort((a, b) => a - b));
    await p.context().close();
    const at = (q) => (r.length ? r[Math.min(r.length - 1, Math.floor(r.length * q))] : 0);
    return { n: r.length, p50: at(0.5), p95: at(0.95), p99: at(0.99) };
  }
  const best = async (prefs) => { const a = await measure(prefs), b = await measure(prefs); return a.p95 <= b.p95 ? a : b; };
  const say = (m) => `p50 ${m.p50.toFixed(2)}, p95 ${m.p95.toFixed(2)}, p99 ${m.p99.toFixed(2)} ms over ${m.n} keys`;
  const base = await best({});
  chk(base.n > 100, `F. all off: keydown ${say(base)} (the machine's own pace)`);
  const all = await best({ oppositeShift: true, deleteOnError: "letter", britishSpelling: true, highlightWord: "next3" });
  const room = Math.max(P99_BUDGET_MS, base.p95 * 1.25 + 1);
  chk(all.n > 100 && all.p95 <= room && all.p50 <= base.p50 + 0.5, `F. all four on: keydown ${say(all)}, against p50 ${base.p50.toFixed(2)} and p95 ${base.p95.toFixed(2)} (p95 allowed ${room.toFixed(2)})`);
}

console.log(`\n${pass} passed, ${fail} failed`);
await browser.close();
process.exit(fail ? 1 : 0);
