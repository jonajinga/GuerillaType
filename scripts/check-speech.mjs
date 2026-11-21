#!/usr/bin/env node
/* Spoken words (a11y/speech.js), after the owner's request of 9
   November 2026: "spoken words through the browser's built in speech".

     A. What is said, in node: the levels and what "in lessons and
        drills" means; every key of every layout is said with the finger
        the finger stats give it ("f, left index"); capitals, space and
        punctuation are said in words; a text's words and sentences are
        found where the cursor is, and a word list is read twelve words
        at a time; a text's alphabet names its language.
     B. In a browser, with speechSynthesis stubbed (each utterance is
        recorded with its voice, rate and volume; the stub offers an
        English and a French voice on the device and one English voice
        on a server):
        - off by default: a run says nothing;
        - each word: the first word once a key is pressed, the next as
          the cursor reaches it, in the device's English voice (never
          the server's), at the chosen rate and volume;
        - one channel: with it on, the screen reader's live region says
          no word during the run, and a mistake ("every mistake") comes
          from the voice, not the live region; with it off, the live
          region says the words as before;
        - lessons and drills: each key and its finger in lesson 1, and
          words in a timed test;
        - sentences: the first sentence of a quote before it is typed;
        - Pause, the end of a test and leaving the page cancel it;
        - a language with no voice (German here) is said in words, and
          nothing is spoken;
     C. Settings: the group under Accessibility with its four controls
        and their defaults, found by search; the voice list holds the
        device's voices for the word list's language only, and a choice
        is kept for that language; rate and volume are saved; Hear a
        sample speaks. With no speech in the browser at all, the page
        says so.

   Usage: BASE_URL=http://127.0.0.1:PORT node scripts/check-speech.mjs
          (npm run speech; needs _site served, an OG_SKIP=1 build is
          fine; without BASE_URL only the node half runs) */

/* Since the quiet redesign (plans/quiet.md, decision 3) a row of Settings
   is a name and a value: what it said under the name is kept in
   util/settings-copy.js, where Search reads it, and the guide explains
   the setting. A check of those words reads them there. */
const SAID = (await import(new URL("../src/assets/js/util/settings-copy.js", import.meta.url).href)).controls;
const said = (id) => String((SAID[id] || {}).hint || "").replace(/<[^>]+>/g, "");
const BASE = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/$/, "") : "";
let pass = 0, fail = 0;
function chk(ok, label, detail = "") {
  if (ok) pass++; else fail++;
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${label}${detail !== "" ? "  " + String(detail).slice(0, 400) : ""}`);
  return ok;
}
process.on("unhandledRejection", (err) => { chk(false, "unhandled rejection", err?.stack ?? err); console.log(`\n${pass} passed, ${fail} failed`); process.exit(1); });

const S = await import("../src/assets/js/a11y/speech.js");
const L = await import("../src/assets/js/engine/layouts.js");

/* ---- A. What is said ---- */
console.log("A. What is said");
{
  chk(S.SPEECH.join() === "off,words,lesson-keys,keys,sentences" && S.speechOf(undefined) === "off" && S.speechOf("loud") === "off", "five levels, off by default, odd values read as off");
  chk(S.levelFor("lesson-keys", "lesson") === "keys" && S.levelFor("lesson-keys", "drill") === "keys" && S.levelFor("lesson-keys", "time") === "words" && S.levelFor("keys", "quote") === "keys",
    "keys in lessons and drills means keys there and words elsewhere");
  const sp = S.speechPrefs({ speech: "words", speechRate: 9, speechVolume: -1, speechVoices: [] });
  chk(sp.rate === 1 && sp.volume === 1 && JSON.stringify(sp.voices) === "{}", "a rate or volume out of range, and voices that are not a map, read as the defaults", JSON.stringify(sp));
  const bad = [];
  for (const { id } of L.LAYOUT_LIST) {
    if (id === "numpad") continue;
    const lay = L.getLayout(id);
    for (const k of Object.values(lay.codes)) {
      const ch = k.base;
      if (!/^\p{Ll}$/u.test(ch)) continue;
      const want = `${ch}, ${S.fingerWords(L.fingerForKey(ch, id))}`;
      const got = S.keyPhrase(ch, id);
      if (got !== want || !/, (left|right) (pinky|ring|middle|index)$/.test(got)) bad.push(`${id} ${got}`);
    }
  }
  chk(bad.length === 0, "every letter of every layout is said with the finger the finger stats give it", bad.slice(0, 5).join("; "));
  chk(S.keyPhrase("f", "qwerty") === "f, left index" && S.keyPhrase("o", "dvorak") === "o, left ring" && S.keyPhrase("T", "qwerty") === "capital T, left index"
    && S.keyPhrase(" ", "qwerty") === "space, right thumb" && S.keyPhrase("?", "qwerty") === "question mark, right pinky" && S.keyPhrase("a", "dvorak-l") === "a, left index",
  "f, left index; o on Dvorak, left ring; capital T; space, right thumb; question mark, right pinky",
  [S.keyPhrase("f"), S.keyPhrase("o", "dvorak"), S.keyPhrase("T"), S.keyPhrase(" "), S.keyPhrase("?"), S.keyPhrase("a", "dvorak-l")].join(" | "));
  const prose = "It was late. Was it? He said \"Stop.\" Then he left.\nA new line";
  const parts = S.sentences(prose).map(([a, b]) => prose.slice(a, b).trim());
  chk(JSON.stringify(parts) === JSON.stringify(["It was late.", "Was it?", "He said \"Stop.\"", "Then he left.", "A new line"]), "sentences end at . ? ! (after a closing quote too) and at a line break", JSON.stringify(parts));
  const list = Array.from({ length: 30 }, (_, i) => `w${i}`).join(" ");
  const chunks = S.sentences(list).map(([a, b]) => list.slice(a, b).trim().split(" ").length);
  chk(chunks.join() === `${S.SENTENCE_WORDS},${S.SENTENCE_WORDS},6` && S.SENTENCE_WORDS === 12, "a word list is read twelve words at a time", chunks.join());
  chk(S.sentenceAt(prose, 13).text === "Was it?" && S.sentenceAt(prose, 12).text === "It was late." && S.wordAt("one two", 5).word === "two" && S.wordAt("one two", 3).word === "",
    "the sentence and the word at the cursor");
  chk(S.guessLang("Привет мир") === "ru" && S.guessLang("Їжак") === "uk" && S.guessLang("Καλημέρα") === "el" && S.guessLang("Hello") === null, "a text's alphabet names its language");
}

if (!BASE) {
  console.log(`\n${pass} passed, ${fail} failed (no BASE_URL: the browser half was skipped)`);
  process.exit(fail ? 1 : 0);
}

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const errors = [];
/* The stub: two voices on the device, one on a server; every utterance
   recorded, every cancel counted. */
const STUB = () => {
  window.__spoken = [];
  window.__cancels = 0;
  const voices = [
    { name: "Test English", lang: "en-US", localService: true, default: true, voiceURI: "test-en" },
    { name: "Test French", lang: "fr-FR", localService: true, default: false, voiceURI: "test-fr" },
    { name: "Server English", lang: "en-GB", localService: false, default: false, voiceURI: "server-en" },
  ];
  class Utterance { constructor(t) { this.text = t; this.voice = null; this.lang = ""; this.rate = 1; this.volume = 1; } }
  const synth = {
    speaking: false, pending: false, paused: false,
    getVoices: () => voices,
    /* A silent line (volume 0) wakes the engine before the first one
       (the dictation fix of 21 November 2026): kept apart, so __spoken
       holds what is heard. A line heard keeps the stub speaking until a
       cancel, as a real engine is while it talks; a cancel is counted
       only for what is speaking. */
    speak: (u) => { if (u.volume === 0) return; synth.speaking = true; window.__spoken.push({ text: u.text, voice: u.voice ? u.voice.name : "", rate: u.rate, volume: u.volume }); },
    cancel: () => { window.__cancels++; synth.speaking = false; },
    pause() {}, resume() {}, addEventListener() {}, removeEventListener() {},
  };
  Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  window.SpeechSynthesisUtterance = Utterance;
  /* The toast's lines, kept, since a toast goes away. */
  window.__toasts = [];
  addEventListener("DOMContentLoaded", () => {
    const t = document.getElementById("toast");
    if (t) new MutationObserver(() => { if (t.textContent) window.__toasts.push(t.textContent); }).observe(t, { childList: true, characterData: true, subtree: true });
  });
};
async function newPage(ctx, stub = true) {
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(e.message));
  if (stub) await p.addInitScript(STUB);
  return p;
}
async function setPrefs(p, prefs, settings = {}) {
  if (!/\/practice\/|\/settings\//.test(p.url())) await p.goto(BASE + "/practice/");
  await p.evaluate(async ({ prefs, settings }) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((pr) => { pr.preferences = { ...(pr.preferences || {}), ...prefs }; pr.settings = { ...(pr.settings || {}), ...settings }; return pr; });
  }, { prefs, settings });
}
const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.targetArr && window.__tt.targetArr.length > 0
  && /^(ready|idle)$/.test((document.getElementById("tt-stage") || {}).dataset?.state || ""), null, { timeout: 15000 }).catch(() => {});
const spoken = (p) => p.evaluate(() => window.__spoken.slice());
const text = (p) => p.evaluate(() => window.__tt.targetArr.join(""));
const live = (p) => p.evaluate(() => (document.querySelector("#tt-stage .tt-sr-live") || {}).textContent || "");
const typeNext = async (p, n = 1) => { for (let i = 0; i < n; i++) { const ch = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]); await p.keyboard.type(ch === "\n" ? " " : ch); await p.waitForTimeout(60); } };
const firstWords = (t) => t.split(/\s+/).filter(Boolean);

/* ---- B. On the practice page ---- */
console.log("B. On the practice page");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  let t = await text(p);
  await typeNext(p, firstWords(t)[0].length + 1);
  await p.waitForTimeout(200);
  chk((await spoken(p)).length === 0, "off by default: a run says nothing");

  await setPrefs(p, { speech: "words", speechRate: 1.5, speechVolume: 0.5, readAloud: "words" });
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  t = await text(p);
  const [w1, w2] = firstWords(t);
  await typeNext(p, 1);
  await p.waitForTimeout(200);
  let said = await spoken(p);
  chk(said.length >= 1 && said[0].text === w1, "each word: the first word is said once a key is pressed", JSON.stringify(said));
  chk(said.length >= 1 && said[0].voice === "Test English" && said[0].rate === 1.5 && said[0].volume === 0.5, "in the device's English voice, never the server's, at the chosen rate and volume", JSON.stringify(said[0]));
  await typeNext(p, w1.length);
  await p.waitForTimeout(250);
  said = await spoken(p);
  chk(said.map((s) => s.text).join("|") === `${w1}|${w2}`, "the next word is said as the cursor reaches it, and nothing else", said.map((s) => s.text).join("|"));
  const l1 = await live(p);
  chk(!firstWords(t).includes(l1.trim()), "one voice: the screen reader's live region says no word while Spoken words is on", JSON.stringify(l1));
  /* A mistake, with the screen reader set to every mistake. */
  await setPrefs(p, { speech: "words", readAloud: "words-errors" });
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  const want = await p.evaluate(() => window.__tt.targetArr[0]);
  await p.keyboard.type(want === "q" ? "z" : "q");
  await p.waitForTimeout(300);
  said = await spoken(p);
  const l2 = await live(p);
  chk(said.some((s) => s.text === "Mistake.") && !/Mistake/.test(l2), "a mistake is said by the voice, not by the live region", `${said.map((s) => s.text).join("|")} / ${l2}`);
  /* Control: with it off, the live region says the words as before. */
  await setPrefs(p, { speech: "off", readAloud: "words" });
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  t = await text(p);
  await typeNext(p, firstWords(t)[0].length + 1);
  await p.waitForTimeout(300);
  chk((await live(p)).trim() === firstWords(t)[1] && (await spoken(p)).length === 0, "with it off, the live region says the words and the voice says nothing", await live(p));

  /* Lessons and drills. */
  await setPrefs(p, { speech: "lesson-keys", readAloud: "words" });
  await p.goto(BASE + "/practice/?lesson=1");
  await ready(p);
  await typeNext(p, 3);
  await p.waitForTimeout(250);
  said = await spoken(p);
  const next = await p.evaluate(() => window.__tt.targetArr[window.__tt.cursor]);
  const lastSaid = said.length ? said[said.length - 1].text : "";
  chk(lastSaid === S.keyPhrase(next, "qwerty") && /, (left|right) (pinky|ring|middle|index|thumb)$/.test(lastSaid), "in a lesson, each key is said with its finger", `${JSON.stringify(next)} -> ${lastSaid}`);
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  t = await text(p);
  await typeNext(p, 1);
  await p.waitForTimeout(200);
  said = await spoken(p);
  chk(said.length && said[0].text === firstWords(t)[0], "and in a word test, each word", JSON.stringify(said));

  /* Sentences, on a quote. */
  await setPrefs(p, { speech: "sentences" });
  await p.goto(BASE + "/practice/?mode=quote");
  await ready(p);
  t = await text(p);
  await typeNext(p, 1);
  await p.waitForTimeout(250);
  said = await spoken(p);
  chk(said.length >= 1 && said[0].text === S.sentenceAt(t, 0).text && said[0].text.length > 0, "each sentence: a quote's first sentence is said before it is typed", JSON.stringify(said[0]));

  /* Pause, the end, leaving. */
  await setPrefs(p, { speech: "words" });
  await p.goto(BASE + "/practice/?mode=words&words=25");
  await ready(p);
  await typeNext(p, 3);
  await p.waitForTimeout(600);
  let c0 = await p.evaluate(() => window.__cancels);
  await p.evaluate(() => window.ttPause());
  let c1 = await p.evaluate(() => window.__cancels);
  chk(c1 > c0, "Pause stops the voice", `${c0} -> ${c1}`);
  await p.evaluate(() => window.ttPause());
  c0 = c1;
  /* A word still being said as the test ends (Pause's cancel stopped
     the last one). */
  await p.evaluate(() => { window.speechSynthesis.speaking = true; });
  await p.keyboard.press("Escape");
  await p.waitForTimeout(400);
  c1 = await p.evaluate(() => window.__cancels);
  chk(c1 > c0, "the end of a test stops it", `${c0} -> ${c1}`);
  c0 = c1;
  await p.evaluate(() => dispatchEvent(new PageTransitionEvent("pagehide")));
  c1 = await p.evaluate(() => window.__cancels);
  chk(c1 > c0, "leaving the page stops it", `${c0} -> ${c1}`);

  /* No voice for the language. */
  await setPrefs(p, { speech: "words" }, { language: "de-1k" });
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  await typeNext(p, 2);
  await p.waitForTimeout(400);
  const toasts = await p.evaluate(() => window.__toasts.slice());
  chk(toasts.some((x) => /no voice for German/.test(x)) && (await spoken(p)).length === 0, "a language with no voice is named, and nothing is said", JSON.stringify(toasts));
  /* French has one: a French list is read in the French voice. */
  await setPrefs(p, { speech: "words" }, { language: "fr-1k" });
  await p.goto(BASE + "/practice/?mode=words&words=10");
  await ready(p);
  await typeNext(p, 1);
  await p.waitForTimeout(300);
  said = await spoken(p);
  chk(said.length && said[0].voice === "Test French", "a French list is read in the device's French voice", JSON.stringify(said[0]));
  await setPrefs(p, { speech: "off" }, { language: "en-1k" });
  await ctx.close();
}

/* ---- C. Settings ---- */
console.log("C. Settings");
{
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await newPage(ctx);
  await p.goto(BASE + "/settings/");
  await p.waitForFunction(() => (document.getElementById("settings-changed-count") || {}).textContent !== undefined, null, { timeout: 20000 }).catch(() => {});
  await p.waitForTimeout(800);
  const rows = await p.evaluate(() => {
    const g = document.getElementById("spoken-words");
    const v = (id) => (document.getElementById(id) || {}).value;
    return g ? { section: g.closest(".settings-section").id, speech: v("pref-speech"), voice: v("pref-speechVoice"), rate: v("pref-speechRate"), vol: v("pref-speechVolume"),
      voices: [...document.getElementById("pref-speechVoice").options].map((o) => o.textContent), hint: "" } : null;
  });
  chk(rows && rows.section === "accessibility" && rows.speech === "off" && rows.voice === "" && rows.rate === "100" && rows.vol === "100",
    "Settings > Accessibility > Spoken words: off, the browser's voice, 100% rate and volume", JSON.stringify(rows));
  if (rows) rows.hint = said("pref-speech");
  chk(rows && /one voice at a time/.test(rows.hint) && /nothing you type leaves it/.test(rows.hint), "its hint says how it shares with a screen reader, and that nothing leaves the device");
  chk(rows && rows.voices.some((t) => /^Test English/.test(t)) && !rows.voices.some((t) => /Server|French/.test(t)), "the voice list holds the device's voices for English only", JSON.stringify(rows && rows.voices));
  await p.selectOption("#set-language", "fr-1k");
  await p.waitForTimeout(300);
  const fr = await p.evaluate(() => [...document.getElementById("pref-speechVoice").options].map((o) => o.value));
  chk(fr.includes("Test French") && !fr.includes("Test English"), "a French word list lists the French voices", JSON.stringify(fr));
  await p.selectOption("#pref-speechVoice", "Test French");
  await p.fill("#pref-speechRate", "150");
  await p.dispatchEvent("#pref-speechRate", "input");
  await p.waitForTimeout(200);
  const pr = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); return m.getActive().preferences; });
  chk(pr.speechVoices && pr.speechVoices.fr === "Test French" && !pr.speechVoices.en && pr.speechRate === 1.5, "a voice is kept for its language, and the rate is saved", JSON.stringify([pr.speechVoices, pr.speechRate]));
  await p.selectOption("#pref-speech", "words");
  await p.waitForTimeout(150);
  await p.click("#speech-sample");
  await p.waitForTimeout(300);
  const sample = await spoken(p);
  chk(sample.length && sample[sample.length - 1].voice === "Test French", "Hear a sample speaks in the chosen voice", JSON.stringify(sample));
  await p.selectOption("#set-language", "en-1k");
  await p.fill("#settings-search", "text to speech");
  await p.waitForTimeout(400);
  const found = await p.evaluate(() => { const r = document.getElementById("pref-speech").closest(".settings__row"); return !!r && r.offsetParent !== null; });
  chk(found, "searching for text to speech finds it");
  await ctx.close();

  /* A browser with no speech at all. */
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const p2 = await ctx2.newPage();
  p2.on("pageerror", (e) => errors.push(e.message));
  await p2.addInitScript(() => {
    try { delete window.speechSynthesis; delete Window.prototype.speechSynthesis; } catch {}
    Object.defineProperty(window, "speechSynthesis", { value: undefined, configurable: true });
  });
  await p2.goto(BASE + "/settings/#spoken-words");
  await p2.waitForTimeout(1500);
  const hint = await p2.evaluate(() => document.getElementById("pref-speechVoice-hint").textContent);
  chk(/This browser cannot speak/.test(hint), "with no speech in the browser, Settings says so", hint);
  await ctx2.close();
}

chk(errors.length === 0, "no page errors", errors.slice(0, 3).join(" | "));
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
