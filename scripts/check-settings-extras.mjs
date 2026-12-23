#!/usr/bin/env node
/* check-settings-extras: the test settings and
   the thirty modifiers added on 9 November 2026 do what Settings says,
   and each starts as the site was before it.

     N. Node only. Every new preference has its default in a new profile
        and in Settings' table (util/settings-meta.js), with search words;
        testConfig reads the new choices and turns anything else into the
        default; the burst bar of Flex; Delete on error's five choices;
        the modifiers' new words (case, Morse, rot13, doubled, the
        generated kinds, the mirrored keys); 54 modifiers, two ideas
        left out with their rule; the teasing remarks keep
        the rules they keep (plans/copy.md, the owner's exception); the
        share mask carries Quick end off.
     A. The engine in a real browser: Lock words typed right, Ignore a
        space before a word, Quick end off, the hard Delete on error
        (with its log replayed by a plain engine's rules), and Flex.
     B. The text: Indicate typos Both, Hide extra letters, and the tape by
        word.
     C. The modifiers' keys: underscores, no spaces, arrow keys, mirrored
        keys, no restart, and the motion modifiers standing still with
        reduced motion.
     D. The page: key tips, the out-of-focus warning, Flash the timer, the
        frame-rate limit, live burst by word, the error sound alone.
     E. After a run: a teasing remark, and Results in the console.
     F. Look and privacy: the background's fit, a picture from an address
        (no referrer, https only), and Count my visits, which keeps the
        Umami script from loading at all.
     G. Settings and Search: every new control shows its default and
        writes the profile; the command line's menus.

   Usage: node scripts/check-settings-extras.mjs   (N only)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-settings-extras.mjs
          (npm run settings-extras; an OG_SKIP=1 build is fine) */
import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const ROOT = resolve(".");
const BASE = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });
const mod = (p) => import(pathToFileURL(join(ROOT, p)).href);
const read = (p) => readFileSync(join(ROOT, p), "utf8");
/* The thirty modifiers and the teasing remarks wait for release 16
   (src/_data/held.js): until then, check they are not offered. */
const HELD = (await mod("src/_data/held.js")).default;
const MODS = !!HELD.modifiers, TEASE = !!HELD.teasing;

/* The new preferences, their defaults, and their controls. */
const NEW = {
  lockCorrectWords: [false, "pref-lockCorrectWords", false],
  ignoreLeadSpace: [false, "pref-ignoreLeadSpace", false],
  minBurstMode: ["fixed", "pref-minBurstMode", "fixed"],
  quickEnd: [true, "pref-quickEnd", true],
  hideExtraLetters: [false, "pref-hideExtraLetters", false],
  liveBurst: ["seconds", "pref-liveBurst", "seconds"],
  timerFlash: [false, "pref-timerFlash", false],
  tapeBy: ["letter", "pref-tapeBy", "letter"],
  showKeyTips: [true, "pref-showKeyTips", true],
  focusWarning: [false, "pref-focusWarning", false],
  glarses: [false, "pref-glarses", false],
  fpsLimit: [0, "pref-fpsLimit", "0"],
  errorSoundAlone: [false, "pref-errorSoundAlone", false],
  backgroundFit: ["cover", "pref-backgroundFit", "cover"],
  backgroundUrl: ["", null, null],
  commandList: ["flat", "pref-commandList", "flat"],
  teasing: [false, "pref-teasing", false],
};
if (!TEASE) delete NEW.teasing;

/* ---- N ---- */
console.log("\nN. without a browser");
{
  const P = await mod("src/assets/js/profiles.js").catch(() => null);
  const meta = await mod("src/assets/js/util/settings-meta.js");
  const prefs = P ? P.defaultPreferences() : null;
  if (prefs) {
    const wrong = Object.entries(NEW).filter(([k, [v]]) => prefs[k] !== v).map(([k]) => `${k}=${JSON.stringify(prefs[k])}`);
    chk(!wrong.length, "N. a new profile holds each new setting as the site was before it", wrong.join(", "));
  } else chk(false, "N. profiles.js loads in Node");
  const noDefault = Object.values(NEW).filter(([, id, d]) => id && meta.DEFAULTS[id] !== d).map(([, id]) => id);
  chk(!noDefault.length, "N. Settings' table has the same default for each control", noDefault.join(", "));
  chk(meta.DEFAULTS["pref-countVisits"] === true, "N. Count my visits is on by default");
  const noWords = [...Object.values(NEW).map(([, id]) => id).filter(Boolean), "pref-backgroundUrl", "pref-countVisits"].filter((id) => !meta.KEYWORDS[id]);
  chk(!noWords.length, "N. each has search words of its own", noWords.join(", "));
  if (P) {
    const tc = P.testConfig({ preferences: { minBurstMode: "flex", deleteOnError: "wordHard", indicateTypos: "both", quickEnd: false, lockCorrectWords: true, ignoreLeadSpace: true } });
    chk(tc.minBurstMode === "flex" && tc.deleteOnError === "wordHard" && tc.indicateTypos === "both" && tc.quickEnd === false && tc.lockCorrectWords && tc.ignoreLeadSpace, "N. testConfig reads the new choices", JSON.stringify(tc));
    const bad = P.testConfig({ preferences: { minBurstMode: "loose", deleteOnError: "page", indicateTypos: "loud", quickEnd: "no", lockCorrectWords: "yes" } });
    chk(bad.minBurstMode === "fixed" && bad.deleteOnError === "off" && bad.indicateTypos === "below" && bad.quickEnd === true && bad.lockCorrectWords === false, "N. a value no control writes reads as the default", JSON.stringify(bad));
    const old = P.testConfig({ preferences: {} });
    chk(old.quickEnd === true && !old.lockCorrectWords && !old.ignoreLeadSpace && old.minBurstMode === "fixed", "N. a profile from before these settings behaves as it did");
  }
  const E = await mod("src/assets/js/engine/typing-engine.js").catch((e) => ({ err: e }));
  if (E.burstFloor) {
    chk(E.burstFloor(60, 4, true) === 60 && E.burstFloor(60, 5, true) === 60 && Math.abs(E.burstFloor(60, 8, true) - 42) < 1e-9 && E.burstFloor(60, 20, true) === 30 && E.burstFloor(60, 12, false) === 60, "N. Flex: 10 percent off per letter past five, down to half; Fixed is the minimum", [4, 5, 8, 20].map((n) => E.burstFloor(60, n, true)).join(" "));
    chk(E.DELETE_ON_ERROR.join() === "off,letter,letterBefore,letterHard,word,wordHard", "N. Delete on error has its six choices");
  } else chk(false, "N. the engine loads in Node", E.err && E.err.message);
  const C = await mod("src/assets/js/share/codec.js");
  chk(C.prefsFromMask(C.prefsMask({ quickEndOff: true })).quickEndOff === true && C.prefsFromMask(C.prefsMask({})).quickEndOff === false, "N. a shared run's mask carries Quick end off, so its replay waits as the run did");

  const M = await mod("src/assets/js/engine/modifiers.js");
  chk(M.ALL_MODIFIERS.length === 54 && M.MODIFIERS.length === (MODS ? 54 : 18), `N. ${M.ALL_MODIFIERS.length} modifiers written, ${M.MODIFIERS.length} offered`);
  if (!MODS) chk(M.cleanOn(["sway", "backward"]).join() === "backward", "N. a held modifier is dropped, so a link or profile that names one types without it");
  const pools = [{ id: "en-1k", words: "the quick brown fox jumps over a lazy dog and then some more words come along here to make up enough of them for a test now".split(" ") }];
  const run = (ids, n = 40) => M.modWords(n, MODS ? M.cleanOn(ids) : ids, { pools, rng: (() => { let s = 7; return () => ((s = (s * 16807) % 2147483647) / 2147483647); })() }).words;
  chk(run(["allCaps"]).every((w) => w === w.toUpperCase()), "N. all capitals", run(["allCaps"], 4).join(" "));
  chk(run(["altCase"]).every((w) => [...w].every((c, i) => (i % 2 ? c === c.toUpperCase() : c === c.toLowerCase()))), "N. alternating case", run(["altCase"], 4).join(" "));
  chk(run(["plain", "moreNumbers"]).every((w) => /^[\p{Ll}\p{N}]+$/u.test(w)), "N. no capitals or marks", run(["plain", "moreNumbers"], 6).join(" "));
  chk(M.doubleLetters("cat") === "ccaatt" && M.doubleLetters("a1") === "aa1", "N. every letter twice");
  chk(M.rot13("Hello") === "Uryyb" && M.rot13(M.rot13("abc")) === "abc", "N. letters shifted by 13");
  chk(M.toMorse("sos") === ".../---/..." && M.toMorse("é1") === "./.----", "N. Morse code, a slash between letters", M.toMorse("sos"));
  const gens = { randomLetters: /^[a-z]{2,8}$/, symbols: /^[^\p{L}\p{N}\s]{1,5}$/u, randomChars: /^[!-~]{2,7}$/, binary: /^[01]{4,8}$/, hex: /^(0x)?[0-9a-f]{2,8}$/, ipv4: /^(\d{1,3}\.){3}\d{1,3}$/, ipv6: /^[0-9a-f:]+$/, arrows: /^[←-↓]{2,6}$/ };
  for (const [k, re] of Object.entries(gens)) {
    const w = run([k], 60);
    chk(w.length === 60 && w.every((x) => re.test(x)), `N. ${k}: 60 words of their kind`, w.slice(0, 6).join(" "));
  }
  chk(run(["ipv4"], 50).every((a) => a.split(".").every((n) => Number(n) <= 255)), "N. IPv4 parts are 0 to 255");
  const zipf = run(["commonFirst"], 400);
  chk(zipf.filter((w) => w === "the").length > zipf.filter((w) => w === "now").length * 4, "N. common words more often: the first word far more often than the last");
  chk(M.MIRROR_CODES.KeyQ === "KeyP" && M.MIRROR_CODES.KeyA === "Semicolon" && M.MIRROR_CODES.Digit1 === "Digit0" && M.MIRROR_CODES.KeyG === "KeyH", "N. mirrored keys swap each key with the one across");
  const src = M.orderedSource(M.textWords("one two\nthree"));
  chk(M.modWords(5, ["poems"], { pools, textSource: src }).words.join(" ") === "one two three one two", "N. a poem's words come in order, round again at the end");
  if (MODS) chk(M.cleanOn(["binary", "hex"]).length === 1 && M.cleanOn(["allCaps", "randomCaps"]).length === 1 && M.cleanOn(["randomCaps", "capitals"]).length === 2, "N. two sources, or two cases, cannot be on together; random capitals and capitals still can");
  const notes = read("notes/modifiers.md");
  const left = notes.split("\n").filter((l) => /^\| [^|]+ \| left out \|/.test(l));
  chk(left.length === 2 && left.some((l) => /crude/.test(l)) && left.some((l) => /license/.test(l)), "N. two left out, each with its house rule (crude; a font with no license to ship)", left.map((l) => l.split("|")[1].trim()).join("; "));

  const T = await mod("src/assets/js/engine/teasing.js");
  const lines = Object.values(T.TEASING).flat();
  const kinds = Object.keys(T.TEASING);
  chk(kinds.length >= 7 && Object.values(T.TEASING).every((l) => l.length >= 8) && lines.length >= 70, `N. ${lines.length} teasing remarks in ${kinds.length} kinds, at least 8 each`);
  const broken = lines.filter((l) => /[–—!]|--/.test(l) || /\b(colour|favourite|behaviour|realise|organise|grey)\b/i.test(l) || /\b(stupid|idiot|dumb|moron|ugly|fat|loser|hell|damn|crap|sucks?)\b/i.test(l) || !/\.$|\?$/.test(l));
  chk(!broken.length, "N. no dash, no exclamation mark, American spelling, nothing cruel or crude, each a sentence", broken.slice(0, 3).join(" | "));
  chk(new Set(lines).size === lines.length, "N. no remark twice");
  chk(T.teasingKind({ failed: true }) === "failed" && T.teasingKind({ newBest: true, wpm: 50, accuracy: 97 }) === "best" && T.teasingKind({ wpm: 120, accuracy: 97 }) === "fast" && T.teasingKind({ wpm: 50, accuracy: 70 }) === "sloppy" && T.teasingKind({ wpm: 15, accuracy: 96 }) === "slow" && T.teasingKind({ wpm: 50, accuracy: 99.5 }) === "clean" && T.teasingKind({ wpm: 50, accuracy: 95 }) === "middle", "N. the remark follows how the run went");
  const a = T.teasingLine({ wpm: 50, accuracy: 95 }), b = T.teasingLine({ wpm: 50, accuracy: 95 }, () => 0);
  chk(a !== b || T.TEASING.middle.length < 2, "N. never the same remark twice in a row");
  chk(/teasing\\?\.js/.test(read("scripts/check-voice.mjs")) && /Teasing remarks/.test(read("plans/copy.md")), "N. the voice gate leaves the remarks out, and plans/copy.md says why");
}

if (!BASE) {
  console.log("\nBASE_URL is not set: the browser half (A to G) is skipped.");
  console.log(`\n${pass} passed, ${fail} failed`);
  process.exit(fail ? 1 : 0);
}

/* Through the gates' own browser, which lays out every group of Settings (lib/gate-browser.mjs). */
const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
async function newPage(opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, ...opts });
  /* Nothing leaves for another site while the gate runs. */
  await ctx.route((url) => !url.href.startsWith(BASE), (r) => r.abort());
  const page = await ctx.newPage();
  page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
  return page;
}
const page = await newPage();
async function fresh(p = page) {
  await p.goto(BASE + "/privacy/");
  await p.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs = {}, p = page) {
  if (!p.url().startsWith(BASE)) await p.goto(BASE + "/privacy/");
  await p.evaluate(async (pr) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { Object.assign(prof.preferences, pr); return prof; });
  }, prefs);
}
async function openPractice(url = "/practice/?mode=words&words=10", p = page) {
  await p.goto(BASE + url);
  await p.waitForSelector('#tt-stage[data-state="ready"]');
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.waitForTimeout(150);
}
async function useText(text, p = page) {
  await p.evaluate((t) => window.__tt.start(t), text);
  await p.click("#tt-stage").catch(() => {});
  await p.waitForTimeout(50);
}
const state = (p = page) => p.evaluate(() => {
  const e = window.__tt;
  return {
    cursor: e.cursor, errors: e.errors, keys: e.totalKeystrokes,
    typed: e.typed.map((t) => (t ? t.ch + (t.correct ? "" : "!") : "_")).join(""),
    /* Without the mark that says the run lines up (plans/slips.md), which is no key. */
    log: e.keylog.filter((k) => k[0].charCodeAt(0) !== 6).map((k) => (k[0].length === 1 && k[0].charCodeAt(0) < 32 ? "<" + k[0].charCodeAt(0) + ">" : k[0])).join(""),
    done: e.finished, failed: e.failed && e.failed.reason, wait: e.host.dataset.fixLast === "true",
  };
});
const replayed = (p = page) => p.evaluate(async () => {
  const m = await import("/assets/js/engine/metrics.js");
  const e = window.__tt;
  const a = m.analyseRun(e.keylog, e.target, { prefs: {} });
  return { cursor: a.cursor, engine: e.cursor, correct: a.correctKeys, eng: e.correctChars };
});

/* ---- A ---- */
console.log("\nA. the engine");
{
  await fresh();
  await openPractice();
  await useText("ab cd ef");
  await page.keyboard.type("ab ");
  await page.keyboard.press("Backspace");
  let s = await state();
  chk(s.cursor === 2, "A. off by default, Backspace goes back into a word typed right", JSON.stringify(s));

  await setPrefs({ lockCorrectWords: true });
  await openPractice();
  await useText("ab cd ef");
  await page.keyboard.type("ab ");
  await page.keyboard.press("Backspace");
  s = await state();
  chk(s.cursor === 3 && !/<8>/.test(s.log), "A. Lock words typed right: Backspace stops at the start of the word, and logs nothing", JSON.stringify(s));
  await page.keyboard.type("cx ");
  await page.keyboard.press("Backspace");
  s = await state();
  chk(s.cursor === 5, "A. but a word with a mistake can be gone back into", JSON.stringify(s));

  await setPrefs({ lockCorrectWords: false, ignoreLeadSpace: true });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type(" ab  cd");
  s = await state();
  chk(s.done && s.errors === 0 && s.log === "ab cd", "A. Ignore a space before a word: a space before a word's first letter does nothing, and is not logged", JSON.stringify(s));
  await setPrefs({ ignoreLeadSpace: true, strictSpace: true });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type(" ");
  s = await state();
  chk(s.errors === 1, "A. strict space overrides it", JSON.stringify(s));

  await setPrefs({ ignoreLeadSpace: false, strictSpace: false, quickEnd: false });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("ab cx");
  s = await state();
  chk(!s.done && s.wait && s.cursor === 5, "A. Quick end off: a wrong last letter does not end the run, the cursor waits at the end", JSON.stringify(s));
  await page.keyboard.type("z");
  s = await state();
  chk(!s.done && s.keys === 5, "A. a key there does nothing", JSON.stringify(s));
  await page.keyboard.press("Backspace");
  await page.keyboard.type("d");
  s = await state();
  chk(s.done && !s.failed, "A. put right, the run ends", JSON.stringify(s));
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("ab cx ");
  s = await state();
  chk(s.done && s.errors === 1 && s.log === "ab cx", "A. or a space ends it as it is, and the space is not logged", JSON.stringify(s));
  await setPrefs({ quickEnd: true });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("ab cx");
  s = await state();
  chk(s.done, "A. Quick end on (the default): the run ends on its last letter, right or wrong", JSON.stringify(s));

  await setPrefs({ deleteOnError: "letter" });
  await openPractice();
  await useText("abc def");
  await page.keyboard.type("abx");
  s = await state();
  chk(s.cursor === 2 && s.typed === "ab", "A. Letter: only the wrong letter goes, as before (the owner's decision of 12 November 2026)", JSON.stringify(s));
  await setPrefs({ deleteOnError: "letterBefore" });
  await openPractice();
  await useText("abc def");
  await page.keyboard.type("abx");
  s = await state();
  chk(s.cursor === 1 && s.typed === "a", "A. Letter and the one before: the wrong letter and the one before it go", JSON.stringify(s));
  await setPrefs({ deleteOnError: "letterHard" });
  await openPractice();
  await useText("ab cd ef");
  await page.keyboard.type("ab x");
  s = await state();
  chk(s.cursor === 2 && s.errors === 1 && s.typed === "ab", "A. Letter, hard: a wrong first letter jumps back to the end of the word before", JSON.stringify(s));
  let r = await replayed();
  chk(r.cursor === r.engine, "A. and the log, read back by a plain engine's rules, lands in the same place", JSON.stringify(r));
  await page.keyboard.type(" cx");
  s = await state();
  /* " c" puts the cursor on d (4); x there takes back x and the c before. */
  chk(s.cursor === 3 && s.typed === "ab ", "A. a wrong letter later in the word takes the one before it", JSON.stringify(s));

  await setPrefs({ deleteOnError: "wordHard" });
  await openPractice();
  await useText("ab cd ef");
  await page.keyboard.type("ab cx");
  s = await state();
  chk(s.cursor === 3 && s.typed === "ab ", "A. Word, hard: a wrong letter later in the word takes the word so far", JSON.stringify(s));
  await page.keyboard.type("x");
  s = await state();
  chk(s.cursor === 2 && s.typed === "ab", "A. and a wrong first letter jumps back to the end of the word before", JSON.stringify(s));
  r = await replayed();
  chk(r.cursor === r.engine, "A. and its log reads back to the same place", JSON.stringify(r));
  await setPrefs({ deleteOnError: "wordHard", confidenceMode: "on" });
  await openPractice();
  await useText("ab cd ef");
  await page.keyboard.type("ab x");
  s = await state();
  chk(s.cursor === 3, "A. confidence mode keeps the word before", JSON.stringify(s));

  await setPrefs({ deleteOnError: "off", confidenceMode: "off", minBurst: 300, minBurstMode: "flex" });
  await openPractice();
  const eng = await page.evaluate(() => ({ flex: window.__tt.minBurstFlex, min: window.__tt.minBurst }));
  chk(eng.flex === true && eng.min === 300, "A. Flex reaches the engine", JSON.stringify(eng));
  await setPrefs({ minBurst: 0, minBurstMode: "fixed" });
}

/* ---- B ---- */
console.log("\nB. the text");
{
  await setPrefs({ indicateTypos: "both" });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("x");
  let v = await page.evaluate(() => {
    const c = document.querySelector("#tt-text .tt-char--incorrect");
    return { typos: document.getElementById("tt-text").dataset.typos, glyph: c && c.textContent, target: c && c.dataset.target, below: c && getComputedStyle(c, "::after").content };
  });
  chk(v.typos === "both" && v.glyph === "x" && v.target === "a" && v.below === '"a"', "B. Both: the typed key in the letter's place, the letter under it", JSON.stringify(v));
  await setPrefs({ indicateTypos: "below", hideExtraLetters: true });
  await openPractice();
  await useText("ab cd");
  await page.keyboard.type("abx");
  v = await page.evaluate(() => {
    /* It is held after the word, in no place of the text (plans/slips.md);
       hidden, the word's space takes the color of a mistake instead. */
    return { attr: document.getElementById("tt-text").dataset.hideExtra, held: window.__tt.errors, drawn: document.querySelectorAll("#tt-text .tt-char--extra").length };
  });
  chk(v.attr === "true" && v.held === 1 && v.drawn === 0, "B. Hide extra letters: a letter too many is a mistake, and is not drawn", JSON.stringify(v));
  await setPrefs({ hideExtraLetters: false, tapeBy: "word" });
  await openPractice("/practice/?mode=time&duration=30&tape=1");
  const tw = await page.evaluate(() => window.__tt.renderer.tapeWord);
  chk(tw === true, "B. the tape by word reaches the renderer");
  await setPrefs({ tapeBy: "letter" });
}

/* ---- C ---- */
console.log("\nC. the modifiers' keys");
if (!MODS) {
  await openPractice("/practice/?mode=words&words=10&mods=underscores.sway");
  const ids = await page.evaluate(() => [...document.querySelectorAll("#tt-mods-form input")].map((i) => i.value || i.name || i.id).join(" "));
  chk(!/underscores|sway|morse/i.test(ids), "C. the held modifiers are not offered", ids.slice(0, 200));
  const anim = await page.evaluate(() => getComputedStyle(document.getElementById("tt-text")).animationName);
  chk(anim === "none", "C. and a link that names one types without it", anim);
} else {
  const withMods = (code) => openPractice(`/practice/?mode=words&words=10&mods=${code}`);
  await withMods("underscores");
  await useText("ab cd");
  await page.keyboard.type("ab_cd");
  let s = await state();
  chk(s.done && s.errors === 0, "C. underscores: the underscore key types the space between words", JSON.stringify(s));
  await withMods("underscores");
  await useText("ab cd");
  await page.keyboard.type("ab ");
  s = await state();
  chk(s.errors === 1, "C. and a space there is a wrong key", JSON.stringify(s));
  await withMods("noSpace");
  await useText("ab cd");
  await page.keyboard.type("abcd");
  s = await state();
  chk(s.done && s.errors === 0, "C. no spaces: the space is passed for you", JSON.stringify(s));
  await withMods("arrows");
  await useText("←↑ →↓");
  for (const k of ["ArrowLeft", "ArrowUp", "Space", "ArrowRight", "ArrowDown"]) await page.keyboard.press(k);
  s = await state();
  chk(s.done && s.errors === 0, "C. arrow keys type their arrows", JSON.stringify(s));
  await withMods("mirrorKeys");
  await useText("pa");
  await page.keyboard.press("KeyQ");
  await page.keyboard.press("Semicolon");
  s = await state();
  chk(s.done && s.errors === 0, "C. mirrored keys: q types p, and the key under the right little finger types a", JSON.stringify(s));
  await withMods("noRestart");
  await useText("abc def ghi");
  await page.keyboard.type("ab");
  await page.evaluate(() => window.ttRestart());
  s = await state();
  chk(s.cursor === 2 && !s.done, "C. no restart: Restart does nothing during a run", JSON.stringify(s));
  await page.keyboard.press("Escape");
  await page.waitForTimeout(200);
  s = await state();
  chk(s.done, "C. and Esc still ends it", JSON.stringify(s));

  const rm = await newPage({ reducedMotion: "reduce" });
  await rm.goto(BASE + "/practice/?mode=words&words=10&mods=spin");
  await rm.waitForSelector('#tt-stage[data-state="ready"]');
  const still = await rm.evaluate(() => getComputedStyle(document.getElementById("tt-text")).animationName);
  chk(still === "none", "C. turning text stands still while the device asks for reduced motion", still);
  await rm.context().close();
  await page.goto(BASE + "/practice/?mode=words&words=10&mods=spin");
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  const moving = await page.evaluate(() => getComputedStyle(document.getElementById("tt-text")).animationName);
  chk(moving === "gt-mod-spin", "C. and turns otherwise", moving);
  /* The picker's Motion group keeps its warning as its one footnote
     (plans/quiet.md, S6). */
  const dlg = await page.evaluate(() => [...document.querySelectorAll("#tt-mods-form .mods__title")].map((l) => l.textContent.trim()));
  chk(dlg.includes("Motion") && /^Warning/.test(await page.evaluate(() => (document.querySelector('#tt-mods-form [data-mods-group="motion"] .mods__footnote') || {}).textContent || "")), "C. the dialog puts the motion modifiers under a warning", dlg.join(", "));
}

/* ---- D ---- */
console.log("\nD. while you type");
{
  await fresh();
  await openPractice();
  let v = await page.evaluate(() => getComputedStyle(document.querySelector(".tt-keys")).display);
  chk(v !== "none", "D. the key tips show by default");
  await setPrefs({ showKeyTips: false });
  await openPractice();
  v = await page.evaluate(() => getComputedStyle(document.querySelector(".tt-keys")).display);
  chk(v === "none", "D. and hide when turned off", v);

  await setPrefs({ showKeyTips: true, focusWarning: true, timerFlash: true, fpsLimit: 30, showLiveBurst: true, liveBurst: "word" });
  await openPractice("/practice/?mode=time&duration=30");
  chk(await page.evaluate(() => window.__tt.fpsLimit) === 30, "D. the frame-rate limit reaches the engine");
  /* The test's own first word, typed right, so a word is finished. */
  await page.keyboard.type((await page.evaluate(() => String(window.__tt.target).split(" ")[0])) + " ", { delay: 40 });
  await page.waitForTimeout(120);
  v = await page.evaluate(() => document.body.dataset.timerFlash);
  chk(v === "show", "D. Flash the timer: the timer shows at the start of a run", v);
  await page.waitForTimeout(1700);
  v = await page.evaluate(() => ({ flash: document.body.dataset.timerFlash, vis: getComputedStyle(document.querySelector(".live-stats__metric--time")).visibility }));
  chk(v.flash === "hide" && v.vis === "hidden", "D. and then hides, keeping its room", JSON.stringify(v));
  const burst = await page.evaluate(() => ({ shown: document.querySelector("[data-live='burst']").textContent, last: window.__tt.perWordWpm.slice(-1)[0] }));
  chk(burst.last > 0 && Math.abs(Number(burst.shown) - burst.last) <= 1, "D. live burst by word shows the last word's speed", JSON.stringify(burst));
  await page.evaluate(() => document.getElementById("tt-input").blur());
  await page.waitForTimeout(300);
  v = await page.evaluate(() => document.getElementById("tt-focus-lost").textContent);
  chk(/Out of focus/.test(v), "D. the out-of-focus warning shows when the text loses the keyboard in a run", v);
  await page.click("#tt-stage");
  await page.waitForTimeout(200);
  v = await page.evaluate(() => document.getElementById("tt-focus-lost").textContent);
  chk(v === "", "D. and goes when it has it back", v);
  await setPrefs({ focusWarning: false, timerFlash: false, fpsLimit: 0, showLiveBurst: false, liveBurst: "seconds" });

  const snd = await page.evaluate(async () => {
    const S = await import("/assets/js/engine/sounds.js");
    return { ids: S.ERROR_SOUNDS.map((x) => x.id), alone: S.soundPrefsOf({ errorSoundAlone: true }).errorAlone, before: S.soundPrefsOf({}).errorAlone };
  });
  chk(snd.ids.length === 5 && snd.ids.includes("drop") && snd.alone === true && snd.before === false, "D. a fourth error sound, and the error sound alone, off unless chosen", JSON.stringify(snd));
}

/* ---- E ---- */
console.log("\nE. after a run");
{
  await fresh();
  await setPrefs({ teasing: true, glarses: true });
  const logs = [];
  page.on("console", (m) => { if (/Results/.test(m.text())) logs.push(m.text()); });
  await openPractice("/practice/?mode=words&words=10");
  await useText("ab cd");
  await page.keyboard.type("ab cd");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 });
  await page.waitForTimeout(400);
  const v = await page.evaluate(() => ({
    tease: (document.getElementById("tt-tease") || {}).textContent || "",
    hidden: !!document.getElementById("tt-tease") && document.getElementById("tt-tease").hidden,
    glarses: document.getElementById("tt-results").dataset.glarses,
    head: getComputedStyle(document.querySelector("#tt-results .results__head")).display,
    actions: getComputedStyle(document.querySelector("#tt-results .results__actions")).display,
    note: (document.getElementById("tt-glarses") || {}).textContent || "",
  }));
  if (TEASE) chk(v.tease.length > 10 && !v.hidden, "E. a teasing remark under the numbers", v.tease);
  else chk(!v.tease, "E. no teasing remark while it is held back, even with the preference set", v.tease);
  chk(v.glarses === "true" && v.head === "none" && v.actions !== "none" && /console/.test(v.note), "E. Results in the console hides the numbers, keeps the actions, and says where they are", JSON.stringify(v));
  chk(logs.length >= 1, "E. and writes them to the console", logs[0] || "");
  await setPrefs({ teasing: false, glarses: false });
  await openPractice("/practice/?mode=words&words=10");
  await useText("ab cd");
  await page.keyboard.type("ab cd");
  await page.waitForSelector("#tt-results:not([hidden])", { timeout: 8000 });
  const off = await page.evaluate(() => ({ tease: !!document.getElementById("tt-tease"), glarses: document.getElementById("tt-results").dataset.glarses || "" }));
  chk(!off.tease && !off.glarses, "E. neither shows when off", JSON.stringify(off));
}

/* ---- F ---- */
console.log("\nF. look and privacy");
{
  await fresh();
  await setPrefs({ background: "url", backgroundUrl: "https://example.org/picture.jpg", backgroundFit: "contain" });
  await page.goto(BASE + "/privacy/");
  await page.waitForFunction(() => document.documentElement.dataset.backdrop === "url", null, { timeout: 5000 }).catch(() => {});
  let v = await page.evaluate(() => {
    const img = document.querySelector("body > .backdrop img");
    return { on: document.documentElement.dataset.backdrop, fit: document.documentElement.dataset.backdropFit, src: img && img.getAttribute("src"), ref: img && img.referrerPolicy, objectFit: img && getComputedStyle(img).objectFit };
  });
  chk(v.on === "url" && v.src === "https://example.org/picture.jpg" && v.ref === "no-referrer", "F. a picture from an address, asked for with no referrer", JSON.stringify(v));
  chk(v.fit === "contain" && v.objectFit === "contain", "F. the fit applies", JSON.stringify(v));
  await setPrefs({ backgroundUrl: "http://example.org/picture.jpg" });
  await page.goto(BASE + "/privacy/");
  await page.waitForTimeout(500);
  v = await page.evaluate(() => document.documentElement.dataset.backdrop || "");
  chk(v === "", "F. an address that is not https shows nothing", v);
  await setPrefs({ background: "", backgroundUrl: "", backgroundFit: "cover" });

  await page.goto(BASE + "/privacy/");
  const onBefore = await page.evaluate(() => ({ inert: !!document.getElementById("gt-umami"), real: !!document.querySelector("script[src*='umami']") }));
  await page.evaluate(() => localStorage.setItem("tt:count-visits", "0"));
  await page.goto(BASE + "/privacy/");
  const offNow = await page.evaluate(() => !!document.querySelector("script[src*='umami']"));
  chk(onBefore.inert && onBefore.real === true, "F. Count my visits on: the Umami script is loaded", JSON.stringify(onBefore));
  chk(offNow === false, "F. off: the page never loads it");
  await page.evaluate(() => localStorage.removeItem("tt:count-visits"));
}

/* ---- G ---- */
console.log("\nG. Settings and Search");
{
  await fresh();
  await page.goto(BASE + "/settings/");
  await page.waitForSelector("#pref-quickEnd", { state: "attached" });
  await page.waitForFunction(() => !!document.querySelector("#settings-shell[data-mounted]"), null, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(300);
  const shown = await page.evaluate((ids) => ids.map((id) => {
    const el = document.getElementById(id);
    if (!el) return [id, "missing"];
    const v = el.type === "checkbox" ? el.checked : el.value;
    const row = el.closest(".settings__row");
    return [id, v, row && row.hasAttribute("data-changed")];
  }), [...Object.values(NEW).map(([, id]) => id).filter(Boolean), "pref-countVisits"]);
  const meta = await mod("src/assets/js/util/settings-meta.js");
  const off = shown.filter(([id, v, changed]) => v === "missing" || String(v) !== String(meta.DEFAULTS[id]) || changed);
  chk(!off.length, `G. all ${shown.length} new controls show their default, none marked changed`, JSON.stringify(off));
  /* Since release 222 the note is a line of its page's i box. This page
     holds every group (lib/gate-browser.mjs), but only the first group's
     i box, so the box is read from Profile and data's own page. */
  chk(await page.evaluate(async () => {
    const d = new DOMParser().parseFromString(await (await fetch("/settings/profile-and-data/")).text(), "text/html");
    return !!document.getElementById("privacy") && /Privacy[\s\S]*no ads/.test((d.getElementById("settings-about") || {}).textContent || "");
  }), "G. a Privacy section says what is kept and what is not, in its page's i box");
  await page.selectOption("#pref-deleteOnError", "letterHard");
  await page.selectOption("#pref-indicateTypos", "both");
  await page.selectOption("#pref-commandList", "menus");
  await page.evaluate(() => { for (const id of ["pref-lockCorrectWords", "pref-teasing"]) { const el = document.getElementById(id); if (el) el.click(); } });
  await page.waitForTimeout(200);
  const pr = await page.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences);
  chk(pr.deleteOnError === "letterHard" && pr.indicateTypos === "both" && pr.commandList === "menus" && pr.lockCorrectWords === true && (TEASE ? pr.teasing === true : pr.teasing !== true), "G. the controls write the profile", JSON.stringify({ d: pr.deleteOnError, t: pr.indicateTypos, c: pr.commandList, l: pr.lockCorrectWords, te: pr.teasing }));
  /* Find a setting, on /settings/ since release 128, looks through
     /data/settings.json: every word of "freedom mode" is among those of
     Lock words typed right, as the page's search matches them. */
  const found = await page.evaluate(async () => {
    const d = await (await fetch("/data/settings.json")).json();
    const norm = (x) => String(x).toLowerCase();
    return d.find.some((f) => f.id === "pref-lockCorrectWords" && ["freedom", "mode"].every((w) => norm(f.name + " " + f.where + " " + f.words).includes(w)));
  });
  chk(found, "G. Find a setting finds Lock words typed right by another name for it, freedom mode");

  await page.keyboard.press("Control+k");
  await page.waitForSelector("#site-search-input, .site-search input", { timeout: 5000 }).catch(() => {});
  await page.waitForTimeout(1200);
  const rows = await page.evaluate(() => [...document.querySelectorAll(".site-search__row")].map((r) => r.textContent.trim()));
  chk(rows.length > 2 && rows.some((t) => /Typing test: show its settings/.test(t)), "G. with Menus, the empty command line lists the sections of Settings", rows.join(" | "));
}

await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
