#!/usr/bin/env node
/* check-morse: Morse code (release 117; puzzles/morse.js,
   pages/puzzle-run.js, the Morse form on /modes/).

   Node:
     A. The code is the International Morse Code's letters and digits,
        every code distinct; a word's tones keep the standard's timing
        (a dot one unit, a dash three, gaps of one, three and seven); a
        round is five words of English 1k (or eight letters), each in its
        place in the typed text, the same for the same seed.
   Browser (BASE_URL; Web Audio is replaced by a stand-in that records
   each tone, since a gate hears nothing):
     B. The form on /modes/ opens the run it asks for, and the guide says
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

   Usage: node scripts/check-morse.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-morse.mjs */

import fs from "node:fs";
import { CODE, encodeWord, schedule, dotMs, morseRound, MORSE_WORDS, MORSE_LETTERS, saidCode } from "../src/assets/js/puzzles/morse.js";
import { seeded } from "../src/assets/js/puzzles/numbers.js";
import { counter, openBrowser, ready, typeRun, card, session, overflow } from "./lib/puzzle-gate.mjs";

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

  console.log("\n## B. The form and the guide");
  {
    const { ctx, p } = await page();
    await p.goto(B + "/modes/", { waitUntil: "load" });
    await p.selectOption("#modes-morse-what", "letters");
    await p.selectOption("#modes-morse-how", "both");
    await p.selectOption("#modes-morse-speed", "15");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#modes-morse button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=morse&morse=letters&how=both&speed=15", "the form opens eight letters, shown and played at 15 words a minute", p.url());
    const guide = await (await p.goto(B + "/guide/")).text();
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
    chk(!o3.scroll && !o3.wide.length, "and the Morse form", JSON.stringify(o3));
    await ctx.close();
  }

  chk(!errors.length, "no page errors and no console errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to F are skipped)");
}
done();
