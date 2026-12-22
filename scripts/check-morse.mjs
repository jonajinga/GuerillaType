#!/usr/bin/env node
/* check-morse: Morse code (release 117; puzzles/morse.js,
   pages/puzzle-run.js, its row on /modes/ (release 185 took the form
   from it), and, since release 184, its choices in the test bar:
   puzzles/puzzle-bar.js, shell/test-bar.njk and practice-boot.js's
   syncPuzzleBar).

   Node:
     A. The code is the International Morse Code's letters and digits,
        every code distinct; a word's tones keep the standard's timing
        (a dot one unit, a dash three, gaps of one, three and seven); a
        round is five words of English 1k (or eight letters), each in its
        place in the typed text, the same for the same seed.
   Browser (BASE_URL; Web Audio is replaced by a stand-in that records
   each tone, since a gate hears nothing):
     A2. The bar's address: only the choices that differ from the start,
        in the names the form sends (morse, how, speed); the shell has the
        choices.
     B. /modes/ has no form: its row opens the mode, an address with the
        choices opens them (release 185), and the guide says
        how the mode works.
     C. Shown: the code is drawn as dots and dashes, labeled for a screen
        reader, over the hidden letters; typed, the card lists each word
        with its code; the run is kept as Morse code, assisted, with a
        best for its choice.
     D. Played: the first word waits for a key, which is not typed; each
        word then plays as the cursor reaches it, at the speed chosen;
        Shift Enter plays it again. Played only, no code is drawn.
     E. A wrong key is counted.
     F. At a phone's width (390 px) nothing is wider than the screen.
     G. In the test bar on the practice page: the first button names the
        mode (and Proverbs, Riddles, Numbers and dates and Fill in the
        blank, in place of Back to more modes); what the code is for and
        how it is shown or played are in the bar, the speed under Options;
        each choice rewrites the address in place with only what differs
        from the start, to the address the form sends; the run goes on
        with them, and keeps its best under them.
     H. On a phone (390 px): the choices are in the test's sheet, and one
        closes it.

   Usage: node scripts/check-morse.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-morse.mjs */

import fs from "node:fs";
import { CODE, encodeWord, schedule, dotMs, morseRound, MORSE_WORDS, MORSE_LETTERS, saidCode } from "../src/assets/js/puzzles/morse.js";
import { seeded } from "../src/assets/js/puzzles/numbers.js";
import { morseAddress, morseFromParams } from "../src/assets/js/puzzles/puzzle-bar.js";
import { pageSource } from "./lib/page-source.mjs";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";
import { GUIDE_ALL } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "";
const { chk, done } = counter();
const EN = JSON.parse(fs.readFileSync("src/data/words/en-1k.json", "utf8"));

console.log("\n## A. The code and its timing");
{
  const letters = Object.keys(CODE).filter((k) => /[a-z]/.test(k));
  chk(letters.length === 26 && Object.keys(CODE).length === 36 && new Set(Object.values(CODE)).size === 36, "26 letters and 10 digits, every code its own");
  chk(CODE.a === ".-" && CODE.e === "." && CODE.q === "--.-" && CODE.s === "..." && CODE.o === "---" && CODE[0] === "-----" && CODE[9] === "----.", "spot checks against the International Morse Code");
  chk(encodeWord("SOS").join(" ") === "... --- ..." && saidCode(".-") === "dot dash", "a word's code, and how a screen reader is told it");
  const u = dotMs(20);
  const s = schedule("ab", 20);
  chk(u === 60 && JSON.stringify(s) === JSON.stringify([[u, u], [3 * u, 3 * u], [3 * u, u], [u, u], [u, u], [u, 7 * u]]), "at 20 words a minute a dot is 60 ms; a dash three dots; gaps of one, three and seven", JSON.stringify(s));
  const a = morseRound("words", EN, seeded(9), 9), b = morseRound("words", EN, seeded(9), 9);
  const t = Array.from(a.text);
  chk(JSON.stringify(a) === JSON.stringify(b) && a.items.length === MORSE_WORDS && a.items.every((it) => EN.includes(it.word) && /^[a-z]{2,6}$/.test(it.word) && t.slice(it.start, it.start + it.word.length).join("") === it.word), "five words of English 1k, each in its place, the same for the same seed", a.text);
  const l = morseRound("letters", [], seeded(3), 3);
  chk(l.items.length === MORSE_LETTERS && l.items.every((it) => it.word.length === 1), "or eight letters", l.text);
}

console.log("\n## A2. The bar's address, and the shell");
{
  const q = (u) => new URL(u, "http://x").search;
  chk(morseAddress({ morse: "words", how: "see", speed: 10 }) === "/practice/?mode=morse" && morseAddress({}) === "/practice/?mode=morse", "the start carries no choice: words, shown, 10 words a minute");
  chk(q(morseAddress({ morse: "letters", how: "both", speed: 15 })) === "?mode=morse&morse=letters&how=both&speed=15", "the choices that differ are the form's own, so an old link opens the same run");
  chk(q(morseAddress({ morse: "words", how: "hear", speed: 10 })) === "?mode=morse&how=hear" && q(morseAddress({ morse: "words", how: "see", speed: 20 })) === "?mode=morse&speed=20", "and only those");
  chk(JSON.stringify(morseFromParams(new URLSearchParams("mode=morse&morse=nope&how=hear&speed=7"))) === JSON.stringify({ morse: "words", how: "hear", speed: 10 }), "an address is read back to the choices, and what is not one is the start's");
  const shell = pageSource("src/_includes/partials/practice/typing-shell.njk");
  chk(/data-morse-what=/.test(shell) && /data-morse-how=/.test(shell) && /id="tt-morse-speed"/.test(shell) && /for v in puzzleBar\.morse\.speeds/.test(shell) && /data-group="morse-options"[^>]*data-for="puzzle"/.test(shell), "the shell has what the code is for and how it is shown or played in the bar, and the speed under Options");
  chk(/data-group="pick" data-for="[^"]*seq quiz puzzle"/.test(shell), "the mode button is there for the mode");
}

if (B) {
  /* The stand-in for Web Audio: each oscillator's start and stop, and
     the gain's schedule, in seconds of its own clock. */
  const fakeAudio = () => {
    window.__tones = [];
    class Param { constructor() { this.calls = []; this.value = 0; } setValueAtTime(v, t) { this.calls.push(["set", v, t]); } linearRampToValueAtTime(v, t) { this.calls.push(["ramp", v, t]); } }
    class Node { connect(n) { return n; } }
    window.AudioContext = class {
      constructor() { this.currentTime = 0; this.state = "running"; this.destination = new Node(); }
      createGain() { const g = new Node(); g.gain = new Param(); this._g = g; return g; }
      createOscillator() { const ctx = this; const o = new Node(); o.frequency = { value: 0 }; o.start = () => { o._start = true; }; o.stop = (t) => { if (t === undefined) return; window.__tones.push({ hz: o.frequency.value, end: t, gain: ctx._g.gain.calls.slice() }); }; return o; }
      resume() {}
    };
  };
  const { browser, errors, page } = await openBrowser();

  console.log("\n## B. The row and the guide");
  {
    const { ctx, p } = await page();
    /* Release 185 (art/more-modes/plan.md, decision 4): the form left
       /modes/; its row opens Morse code in the typing test at once, and
       the choices live beside the test. An address with the choices
       still opens them. */
    await p.goto(B + "/modes/", { waitUntil: "load" });
    chk((await p.locator("main form, main select").count()) === 0 && (await p.getAttribute("a#modes-morse", "href")) === "/practice/?mode=morse", "More modes has no form, and its Morse code row opens the mode in the typing test");
    await p.evaluate(() => { document.getElementById("modes-morse").closest("details").open = true; }); /* the groups are folded (release 185) */
    await Promise.all([p.waitForURL(/\/practice\//), p.click("a#modes-morse")]);
    chk(new URL(p.url()).search === "?mode=morse", "a press on the row opens it", p.url());
    await p.goto(B + "/practice/?mode=morse&morse=letters&how=both&speed=15", { waitUntil: "load" });
    await ready(p);
    chk(await p.evaluate(() => document.querySelectorAll("#tt-puzzle-prompt .tt-puzzle__item").length) === MORSE_LETTERS, "an address with the choices opens eight letters");
    const guide = await (await p.goto(B + GUIDE_ALL)).text();
    chk(/id="?morse-mode/.test(guide) && /PARIS/.test(guide) && /assisted/.test(guide), "the guide's section tells how the mode works");
    await ctx.close();
  }

  console.log("\n## C. The code shown");
  const { ctx, p } = await page(undefined, fakeAudio);
  await p.goto(B + "/practice/?mode=morse&morse=words&how=see&speed=10&pz=99", { waitUntil: "load" });
  await ready(p);
  const want = morseRound("words", EN, seeded(99), 99);
  const st = await p.evaluate(() => ({
    target: window.__tt.target,
    items: [...document.querySelectorAll("#tt-puzzle-prompt .tt-puzzle__item")].map((n) => ({ label: n.getAttribute("aria-label"), dots: n.querySelectorAll(".morse-dot").length, dashes: n.querySelectorAll(".morse-dash").length })),
    hidden: document.getElementById("tt-text").getAttribute("aria-hidden"),
    again: document.getElementById("tt-puzzle-again").hidden,
    caps: window.__tt.ignoreCapitalization,
  }));
  const count = (w, c) => encodeWord(w).join("").split("").filter((x) => x === c).length;
  chk(st.target === want.text && st.items.length === MORSE_WORDS && st.items.every((it, i) => it.dots === count(want.items[i].word, ".") && it.dashes === count(want.items[i].word, "-")), "each word's code is drawn as its dots and dashes, over the hidden letters", JSON.stringify(st.items));
  chk(st.items.every((it, i) => it.label === encodeWord(want.items[i].word).map(saidCode).join(", ")), "and labeled for a screen reader as dots and dashes", st.items[0].label);
  chk(st.hidden === "true" && st.again === true && st.caps === true, "the letters are hidden, nothing plays, and capitals do not count");
  await typeRun(p, { pace: 90 });
  const c = await card(p);
  chk(c.kind === "morse" && want.items.every((it) => c.notes.includes(`${it.word}: ${encodeWord(it.word).join(" ")}`)), "the card lists each word with its code", c.notes.join(" | "));
  const s1 = await session(p);
  chk(s1.mode === "morse" && s1.rule === "assisted" && s1.bests["morse:words-10-see:assisted"], "the run is kept as Morse code, assisted, with a best for its choice", JSON.stringify(s1));
  chk((await p.evaluate(() => window.__tones.length)) === 0, "shown only, nothing was played");
  await ctx.close();

  console.log("\n## D. The code played");
  {
    const { ctx, p } = await page(undefined, `(${fakeAudio})(); (() => {
      const ua = { hasBeenActive: false, isActive: false };
      Object.defineProperty(navigator, "userActivation", { configurable: true, value: ua });
      addEventListener("keydown", () => { ua.hasBeenActive = true; }, true);
    })();`);
    await p.goto(B + "/practice/?mode=morse&morse=words&how=hear&speed=20&pz=99", { waitUntil: "load" });
    await ready(p);
    const w = await p.evaluate(() => ({ status: document.getElementById("tt-puzzle-status").textContent, tones: window.__tones.length, dots: document.querySelectorAll("#tt-puzzle-prompt .morse-dot").length, again: document.getElementById("tt-puzzle-again").hidden }));
    chk(w.status === "Press any key, or tap the text, to hear the first word." && w.tones === 0, "the first word waits for a key", JSON.stringify(w));
    chk(w.dots === 0 && w.again === false, "played only, no code is drawn, and Play it again is offered");
    await p.keyboard.press("q");
    await p.waitForFunction(() => window.__tones.length === 1, null, { timeout: 5000 });
    const k = await p.evaluate(() => ({ cursor: window.__tt.cursor, tone: window.__tones[0] }));
    const u = dotMs(20) / 1000;
    const first = schedule(want.items[0].word, 20);
    const total = first.reduce((t, [a, b]) => t + a + b, 0) / 1000;
    chk(k.cursor === 0 && k.tone.hz === 600 && Math.abs(k.tone.end - (0.05 + total)) < 1e-6 && Math.abs(k.tone.gain[3][2] - (0.05 + first[0][0] / 1000)) < 1e-6, "that key plays the first word at 20 words a minute and is not typed", JSON.stringify({ cursor: k.cursor, end: k.tone.end, want: 0.05 + total, u }));
    await p.keyboard.press("Shift+Enter");
    await p.waitForFunction(() => window.__tones.length === 2, null, { timeout: 5000 });
    chk((await p.textContent("#tt-puzzle-status")) === "Type the letters of the word you hear.", "Shift Enter plays it again, and the line says what to do");
    await typeRun(p, { pace: 40 });
    await card(p);
    chk((await p.evaluate(() => window.__tones.length)) === 2 + MORSE_WORDS - 1, "each word played as the cursor reached it", String(await p.evaluate(() => window.__tones.length)));
    await ctx.close();
  }

  console.log("\n## E. A wrong key");
  {
    const { ctx, p } = await page(undefined, fakeAudio);
    await p.goto(B + "/practice/?mode=morse&morse=letters", { waitUntil: "load" });
    await ready(p);
    await typeRun(p, { wrong: true, fix: false, pace: 40 });
    await card(p);
    const s = await session(p);
    chk(s.errors >= 1 && s.mode === "morse", "a wrong key is counted", JSON.stringify(s));
    await ctx.close();
  }

  console.log("\n## F. A phone's width");
  {
    const { ctx, p } = await page({ width: 390, height: 844 }, fakeAudio);
    await p.goto(B + "/practice/?mode=morse&morse=words&how=both&pz=12345", { waitUntil: "load" });
    await ready(p);
    const o1 = await overflow(p);
    chk(!o1.scroll && !o1.wide.length, "the code fits at 390 px", JSON.stringify(o1));
    await typeRun(p);
    await card(p);
    const o2 = await overflow(p);
    chk(!o2.scroll && !o2.wide.length, "and so does its card", JSON.stringify(o2));
    await p.goto(B + "/modes/", { waitUntil: "load" });
    const o3 = await overflow(p);
    chk(!o3.scroll && !o3.wide.length, "and More modes", JSON.stringify(o3));
    await ctx.close();
  }

  const search = (p) => new URL(p.url()).search;
  const settle = async (p, want) => {
    await p.waitForFunction((w) => location.search === w, want, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(250);
    await ready(p);
  };
  const press = async (p, sel, want) => { await p.click(sel); await settle(p, want); };
  const options = async (p) => { if ((await p.getAttribute("#tt-options", "aria-expanded")) !== "true") await p.click("#tt-options"); };
  const shown = (p, sel) => p.evaluate((q) => { const n = document.querySelector(q); return !!(n && n.getClientRects().length && getComputedStyle(n).visibility !== "hidden"); }, sel);
  const bar = (p) => p.evaluate(() => ({
    name: (document.getElementById("tt-mode-pick-name") || {}).textContent || "",
    what: [...document.querySelectorAll('[data-morse-what][aria-checked="true"]')].map((b) => b.dataset.morseWhat),
    how: [...document.querySelectorAll('[data-morse-how][aria-checked="true"]')].map((b) => b.dataset.morseHow),
    speed: document.getElementById("tt-morse-speed").value,
    back: (() => { const a = document.getElementById("tt-back-link"); return !!(a && !a.hidden); })(),
    again: document.getElementById("tt-puzzle-again").hidden,
    target: window.__tt.target,
  }));

  console.log("\n## G. The choices in the test bar");
  {
    const { ctx, p } = await page(undefined, fakeAudio);
    await p.goto(B + "/practice/?mode=morse", { waitUntil: "load" });
    await ready(p);
    let b = await bar(p);
    chk(b.name === "Morse code" && !b.back && (await shown(p, "#tt-mode-pick")), "the first button names the mode, and Back to more modes is gone", JSON.stringify({ ...b, target: "" }));
    chk(b.what.join() === "words" && b.how.join() === "see" && b.speed === "10" && (await shown(p, '[data-morse-what="letters"]')) && (await shown(p, '[data-morse-how="hear"]')) && !(await shown(p, "#tt-morse-speed")) && search(p) === "?mode=morse", "what the code is for and how it is shown or played are in the bar, at the start; the speed is under Options", JSON.stringify({ ...b, target: "" }));
    await press(p, '[data-morse-what="letters"]', "?mode=morse&morse=letters");
    b = await bar(p);
    chk(b.what.join() === "letters" && b.target.split(" ").length === 8, "letters start eight letters", b.target);
    await press(p, '[data-morse-how="both"]', "?mode=morse&morse=letters&how=both");
    await options(p);
    chk(await shown(p, "#tt-morse-speed"), "the speed is under Options");
    await p.selectOption("#tt-morse-speed", "15");
    await settle(p, "?mode=morse&morse=letters&how=both&speed=15");
    chk(search(p) === "?mode=morse&morse=letters&how=both&speed=15", "each choice rewrote the address, to the one the form sends", search(p));
    b = await bar(p);
    chk(b.what.join() === "letters" && b.how.join() === "both" && b.speed === "15" && b.again === false, "and the bar shows them, with Play it again offered", JSON.stringify({ ...b, target: "" }));
    await press(p, '[data-morse-how="hear"]', "?mode=morse&morse=letters&how=hear&speed=15");
    await press(p, '[data-morse-how="see"]', "?mode=morse&morse=letters&speed=15");
    chk((await bar(p)).again === true && (await p.evaluate(() => document.querySelectorAll("#tt-puzzle-prompt .morse-dot").length)) > 0, "shown again, the code is drawn and nothing is offered to play");
    await typeRun(p, { pace: 90 });
    const c = await card(p);
    const s = await session(p);
    chk(c.kind === "morse" && s.mode === "morse" && s.bests["morse:letters-15-see:assisted"], "the run goes on with the choices and keeps its best under them", JSON.stringify(s.bests));
    await press(p, '[data-morse-what="words"]', "?mode=morse&speed=15").catch(() => {});
    chk(search(p) === "?mode=morse&speed=15", "Words again leaves only the speed in the address", search(p));
    await ctx.close();
  }
  {
    /* The other modes of this kind name their mode, in place of the way back. */
    const { ctx, p } = await page();
    const seen = {};
    for (const [id, name] of [["proverb", "Proverbs"], ["riddle", "Riddles"], ["numbers", "Numbers and dates"], ["blank", "Fill in the blank"]]) {
      await p.goto(B + `/practice/?mode=${id}`, { waitUntil: "load" });
      await ready(p);
      seen[id] = await p.evaluate(() => ({ name: (document.getElementById("tt-mode-pick-name") || {}).textContent || "", back: (() => { const a = document.getElementById("tt-back-link"); return !!(a && !a.hidden); })(), options: (() => { const n = document.getElementById("tt-options"); return !!(n && n.getClientRects().length); })() }));
      seen[id].want = name;
    }
    chk(Object.values(seen).every((x) => x.name === x.want && !x.back && !x.options), "Proverbs, Riddles, Numbers and dates and Fill in the blank: the first button names the mode, the way back is gone, and there is no Options to open", JSON.stringify(seen));
    await p.goto(B + "/practice/?mode=riddle", { waitUntil: "load" });
    await ready(p);
    await p.click("#tt-mode-pick");
    chk(await p.evaluate(() => { const a = document.querySelector('#tt-mode-panel [data-mode-row="riddle"]'); return !!a && a.getAttribute("aria-current") === "true" && !!document.querySelector('#tt-mode-panel [data-mode-row="morse"]'); }), "its panel lists every mode, and marks this one");
    await ctx.close();
  }

  console.log("\n## H. The test's sheet on a phone");
  {
    const { ctx, p } = await page({ width: 390, height: 844 }, fakeAudio);
    await p.goto(B + "/practice/?mode=morse", { waitUntil: "load" });
    await ready(p);
    chk((await p.textContent("#tt-mode-summary-text")) === "Morse code", "the phone's button names the mode");
    await p.click("#tt-mode-summary");
    await p.waitForSelector("#tt-mode-sheet[open]");
    const vis = {};
    for (const [k, sel] of [["mode", "#tt-mode-sheet #tt-mode-pick"], ["what", '#tt-mode-sheet [data-morse-what="letters"]'], ["how", '#tt-mode-sheet [data-morse-how="both"]'], ["speed", "#tt-mode-sheet #tt-morse-speed"]]) vis[k] = await shown(p, sel);
    chk(Object.values(vis).every(Boolean), "the sheet holds the mode, what the code is for, how it is shown or played, and the speed", JSON.stringify(vis));
    await p.click('#tt-mode-sheet [data-morse-what="letters"]');
    await p.waitForFunction(() => !document.getElementById("tt-mode-sheet").open, null, { timeout: 5000 });
    await settle(p, "?mode=morse&morse=letters");
    chk(search(p) === "?mode=morse&morse=letters", "a choice closes it, and the address says it", search(p));
    const o = await overflow(p);
    chk(!o.scroll && !o.wide.length, "nothing is wider than the screen", JSON.stringify(o));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to F are skipped)");
}
done();
