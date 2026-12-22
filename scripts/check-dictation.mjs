#!/usr/bin/env node
/* check-dictation: Dictation (pages/dictation-run.js, src/dictation.njk;
   plans/content-modes.md, section 3; release 26).

   Node:
     A. A text is cut into parts, a sentence, a few words or one word at
        a time (release 227);
        the card counts each word reached as clean, missed or shown.
   Browser (BASE_URL; the browser's speech is replaced by a stand-in
   that records what it is asked to say, since a gate has no voices):
     B. /dictation/ names the voice and opens the run the form asks for;
        Read's three choices fit at 320 px, each whole, none cut.
     C. The text is never shown before the end: hidden from the first
        paint, a right letter shows as it is typed, a wrong one shows no
        letter, and no key hint gives the next letter away. The parts
        are said as the cursor reaches them; Say it again repeats one;
        Show the word shows one word and the card counts it.
     D. The card shows the text, with the missed and shown words marked,
        and its counts; the run is assisted and kept as a dictation.
     E. "I type them" leaves punctuation and capitals to the person.
     F. A browser that cannot speak, or has no voice for the language,
        says so and shows the text.
     G. Where the browser will not speak before a key, the first key
        starts the voice and is not typed.
     H. Your texts (release 505): what is read of a text of yours, a few
        sentences of prose or a few lines of verse or a list, from the
        first paragraph not yet typed, with no chapter title and no line
        break said or typed; typing it ends the run with no mistake; the
        place and the typed marks are as they were; the run is kept as a
        dictation and counts toward none of the text's numbers or its
        Hard words; no request carries a word of the text; a text that is
        gone, code, or in a language with no voice says so; a right to
        left text is drawn right to left. Node half: the lines and the
        cut in section A2.

   Usage: node scripts/check-dictation.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-dictation.mjs */

import { parts, partAt, wordsOf, wordAt, report, WORDS_AT_A_TIME, SENTENCE_WORDS } from "../src/assets/js/pages/dictation-run.js";
import { dictationText } from "../src/assets/js/engine/custom-text.js";
import { DICTATION_CHARS } from "../src/assets/js/engine/limits.js";
import { seedTexts, clearTexts } from "./lib/texts-pages.mjs";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

console.log("\n## A2. What is read of a text of yours (release 505)");
{
  const para = (t) => ({ id: "p", text: t });
  const one = (texts) => [{ title: "Meridian Prelude", paragraphs: texts.map(para) }];
  const prose = Array.from({ length: 9 }, (_, i) => `Quokka ${i} sat on a flat rock by the sea. It watched the tide turn ${i} times.`);
  const got = dictationText(one(prose), 2, "prose", DICTATION_CHARS);
  chk(typeof got === "string" && got.startsWith("Quokka 2 sat") && got.endsWith("turn 6 times.") && got.length <= DICTATION_CHARS && !got.includes("\n"), "prose: whole paragraphs from the one asked for, up to the length of a long quote, in one string", String(got).slice(-40));
  chk(!String(got).includes("Meridian"), "a chapter's title is not read");
  chk(dictationText(one(prose), 0, "prose", DICTATION_CHARS).startsWith("Quokka 0 sat"), "from the start, the start");
  chk(dictationText(one(["one\ntwo three"]), 0, "prose", 400) === "one two three", "prose: a line break inside a paragraph is a space, not a break");
  const verse = dictationText(one(["  a one\nb two", "c three\n\n  d four"]), 0, "verse", DICTATION_CHARS);
  chk(JSON.stringify(verse) === JSON.stringify(["a one", "b two", "c three", "d four"]), "verse: each line its own piece, trimmed, with no break in any", JSON.stringify(verse));
  chk(JSON.stringify(dictationText(one(["x1", "x2", "x3"]), 1, "list", 400)) === JSON.stringify(["x2", "x3"]), "a list: each line, from the paragraph asked for");
  const lots = dictationText(one(Array.from({ length: 30 }, (_, i) => `line number ${i} here`)), 0, "list", 100);
  chk(Array.isArray(lots) && lots.length > 1 && lots.join(" ").length <= 100, "lines are bounded by the same length, whole", String(lots && lots.length));
  chk(dictationText(one(["a very long line ".repeat(40)]), 0, "verse", 100).length === 1, "a first line longer than the bound is still read, whole");
  chk(dictationText(one(["let a = 1;"]), 0, "code", 400) === null, "code is not read");
  chk(dictationText([], 0, "prose", 400) === null && dictationText(one(["a"]), 5, "prose", 400) === null, "nothing from there on is nothing");
  /* Lines are parts: a sentence at a time is a line at a time. */
  const t = "Ember one is bright. Then dark and long and sad and grey and cold and wet and so on and on\nShort\nThird line";
  const arr = Array.from(t.replace(/\n/g, " "));
  const ends = new Set(); let at = 0; for (const l of t.split("\n").slice(0, -1)) { at += Array.from(l).length; ends.add(at); at++; }
  const cut = (by, e) => parts(arr, by, e).map(([s, f]) => arr.slice(s, f).join("").trim());
  chk(JSON.stringify(cut("sentence", ends)) === JSON.stringify(["Ember one is bright. Then dark and long and sad and grey and cold and wet and so on and on", "Short", "Third line"]), "lines: a sentence at a time is one line, whole, whatever its stops and length", JSON.stringify(cut("sentence", ends)));
  chk(cut("words", ends).every((x) => x.split(" ").length <= 5) && cut("words", ends).includes("Short") && cut("word", ends).length === arr.join("").split(" ").length, "…a few words or one word at a time still never run past a line");
  chk(JSON.stringify(cut("sentence", null)) === JSON.stringify(parts(arr, "sentence").map(([s, f]) => arr.slice(s, f).join("").trim())), "no lines, no change");
}

console.log("\n## A. Parts and the count");
{
  const t = "It was a bright cold day in April, and the clocks struck. Winston went home.";
  const arr = Array.from(t);
  const cut = (by) => parts(arr, by).map(([s, e]) => t.slice(s, e).trim());
  chk(JSON.stringify(cut("sentence")) === JSON.stringify(["It was a bright cold day in April, and the clocks struck.", "Winston went home."]), "a sentence at a time", JSON.stringify(cut("sentence")));
  chk(JSON.stringify(cut("words")) === JSON.stringify(["It was a bright cold", "day in April,", "and the clocks struck.", "Winston went home."]), "a few words at a time: five at most, and a comma or a full stop ends a part", JSON.stringify(cut("words")));
  chk(JSON.stringify(cut("word")) === JSON.stringify(t.split(" ")), "one word at a time: each word is a part, with its punctuation", JSON.stringify(cut("word")));
  const list = Array.from("one two three four five six seven eight nine ten eleven twelve thirteen");
  chk(parts(list, "sentence").length === 2 && parts(list, "words").length === 3 && WORDS_AT_A_TIME === 5 && SENTENCE_WORDS === 12, "a list with no sentences is cut every 12 words, or every 5");
  const sp = parts(arr, "sentence");
  chk(partAt(sp, 0) === 0 && partAt(sp, t.indexOf("struck")) === 0 && partAt(sp, t.indexOf("Winston")) === 1 && partAt(sp, t.length) === -1, "the part the cursor is in");
  chk(wordsOf(arr).length === 15 && wordAt(arr, 2).join() === "3,6" && wordAt(arr, 0).join() === "0,2", "the word the cursor is in, or the next one from a space");
  const r = report(arr, 16, new Set([4, 9]), new Set([9]));
  chk(r.total === 4 && r.clean === 2 && r.missed === 1 && r.shown === 1 && r.words.map((w) => w.state).join() === "clean,missed,clean,shown", "words reached: clean, missed (a wrong key, corrected or not) or shown", JSON.stringify(r));
  chk(report(arr, 0, new Set(), new Set()).total === 0, "no word is counted before it is reached");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  /* The stand-in voice. `mode` is "voice", "none" (speech, no voices)
     or "mute" (no speech at all). */
  const context = async (mode) => {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    await ctx.addInitScript((m) => {
      window.__said = [];
      if (m === "mute") { Object.defineProperty(window, "speechSynthesis", { configurable: true, value: undefined }); return; }
      window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
      const voice = { name: "Gate Voice", lang: "en-US", localService: true, default: true, voiceURI: "gate" };
      const hebrew = { name: "Gate Hebrew", lang: "he-IL", localService: true, default: false, voiceURI: "gate-he" };
      Object.defineProperty(window, "speechSynthesis", { configurable: true, value: {
        getVoices: () => (m === "none" ? [] : m === "he" ? [voice, hebrew] : [voice]),
        /* A silent line (volume 0) wakes the engine before the first
           (release 105): kept apart, so __said holds what is heard. */
        speak: (u) => { if (u.volume === 0) { (window.__woke = window.__woke || []).push(window.__said.length); return; } window.__said.push(u.text); (window.__voiced = window.__voiced || []).push(u.voice ? u.voice.name : ""); },
        cancel() { window.__cancels = (window.__cancels || 0) + 1; }, addEventListener() {}, removeEventListener() {},
      } });
    }, mode);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    return { ctx, p };
  };
  const ready = (p) => p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
  /* Every letter that can be read on the screen now, with its place. */
  const seen = (p) => p.evaluate(() => {
    const eng = window.__tt;
    const out = [];
    eng.renderer.chars.forEach((c, i) => {
      if (!c || !c.el || c.isSpace) return;
      const cs = getComputedStyle(c.el);
      const clear = /rgba\(\d+, \d+, \d+, 0\)|transparent/.test(cs.color);
      if (cs.visibility !== "hidden" && !clear) out.push(i);
    });
    return out;
  });

  console.log("\n## B. The dictation page");
  {
    const { ctx, p } = await context("voice");
    await p.goto(B + "/dictation/", { waitUntil: "load" });
    await p.waitForFunction(() => document.getElementById("dictation-voice").textContent.length > 0, null, { timeout: 10000 });
    chk((await p.textContent("#dictation-voice")) === "The English voice on this device is Gate Voice.", "it names the voice that will read", await p.textContent("#dictation-voice"));
    await p.click("#dictation-sample");
    chk((await p.evaluate(() => window.__said.join("|"))) === "This is the voice that will read to you.", "Hear the voice says a line");
    await p.selectOption("select[name=text]", "quote:long");
    await p.click("label.seg__opt:has(input[name=by][value=words])");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#dictation-form button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=quote&quote=long&dictation=1&by=words", "a long quote, a few words at a time", p.url());
    await p.goto(B + "/dictation/", { waitUntil: "load" });
    await p.click("label.seg__opt:has(input[name=by][value=word])");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#dictation-form button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=quote&quote=short&dictation=1&by=word", "a short quote, one word at a time", p.url());
    await p.goto(B + "/dictation/", { waitUntil: "load" });
    await p.selectOption("select[name=text]", "words:25");
    await p.click("label.seg__opt:has(input[name=by][value=word])");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#dictation-form button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=words&words=25&dictation=1&by=word", "a word list, one word at a time", p.url());
    await p.goto(B + "/dictation/", { waitUntil: "load" });
    await p.selectOption("select[name=text]", "words:25");
    await p.click("label.glist__row:has(input[name=marks])");
    await Promise.all([p.waitForURL(/\/practice\//), p.click("#dictation-form button[type=submit]")]);
    chk(new URL(p.url()).search === "?mode=words&words=25&dictation=1&by=words&marks=1", "a word list is read a few words at a time, and marks can be typed", p.url());
    /* The page is its controls (plans/quiet.md, decision 3); how dictation
       works is the guide's section, which the information button opens. */
    for (const width of [320, 390]) {
      await p.setViewportSize({ width, height: 800 });
      await p.goto(B + "/dictation/", { waitUntil: "load" });
      const fit = await p.evaluate(() => {
        const row = document.querySelector(".glist__row[role=radiogroup]");
        const seg = row.querySelector(".seg");
        const rr = row.getBoundingClientRect(), sr = seg.getBoundingClientRect();
        const opts = [...seg.querySelectorAll(".seg__opt")].map((o) => { const s = o.querySelector("span"); const r = o.getBoundingClientRect(); return { text: s.textContent, left: r.left, right: r.right, cut: s.scrollWidth > o.clientWidth + 1 || o.scrollWidth > o.clientWidth + 1 }; });
        return { n: opts.length, labels: opts.map((o) => o.text), inside: sr.left >= rr.left - 0.5 && sr.right <= rr.right + 0.5, scroll: seg.scrollWidth - seg.clientWidth, cut: opts.filter((o) => o.cut).map((o) => o.text), page: document.documentElement.scrollWidth - innerWidth };
      });
      chk(fit.n === 3 && fit.labels.join("|") === "A sentence|A few words|One word" && fit.inside && fit.scroll <= 1 && !fit.cut.length && fit.page <= 0, `at ${width} px Read's three choices fit in their row, none cut and none scrolled`, JSON.stringify(fit));
    }
    await p.setViewportSize({ width: 1280, height: 900 });
    const about = await p.goto(B + "/dictation/", { waitUntil: "load" }).then(() => p.getAttribute("a.info-btn", "href"));
    const text = await (await ctx.newPage()).goto(B + GUIDE_ALL).then((r) => r.text());
    chk(about === await guideHrefAt("dictation", B) && /stays hidden until the end/.test(text) && /never leaves it/.test(text) && /counts as assisted/.test(text), "the page opens the guide's section, which says the text is hidden, stays on the device, and that such a run is assisted", about);
    await ctx.close();
  }

  console.log("\n## C. The text is never shown before the end");
  const { ctx, p } = await context("voice");
  let shownEarly = [];
  await p.goto(B + "/practice/?mode=quote&quote=short&dictation=1", { waitUntil: "load" });
  await ready(p);
  const first = await p.evaluate(() => ({ attr: document.documentElement.getAttribute("data-dictation"), room: document.getElementById("tt-dictation").getBoundingClientRect().height, status: document.getElementById("tt-dictation-status").textContent, said: window.__said.length, read: getComputedStyle(document.getElementById("tt-read-btn")).display }));
  chk(first.attr === "" && first.room > 30, "the text is hidden from the first paint and the buttons keep their room", JSON.stringify(first));
  chk((await seen(p)).length === 0, "no letter of the text can be read before a key is pressed");
  chk(first.read === "none", "Read is put away");
  const target = await p.evaluate(() => window.__tt.target);
  const arr = Array.from(target);
  const spans = parts(arr, "sentence");
  const partText = (i) => target.slice(spans[i][0], spans[i][1]).trim();
  await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  await p.waitForFunction(() => window.__said.length === 1, null, { timeout: 5000 });
  const atStart = await p.evaluate(() => ({ said: window.__said.slice(), cursor: window.__tt.cursor, status: document.getElementById("tt-dictation-status").textContent }));
  chk(atStart.said[0] === partText(0) && atStart.cursor === 0, "the first sentence is said before a key is typed", JSON.stringify(atStart));
  /* The owner's report of 21 November 2026: the first word was not
     heard. The engine is woken by a silent line before the first, and
     nothing is cancelled when nothing is speaking. */
  const wake = await p.evaluate(() => ({ woke: window.__woke || [], cancels: window.__cancels || 0 }));
  chk(wake.woke.length >= 1 && wake.cancels === 0, "the first line is not clipped: a silent line wakes the voice first, and nothing is cancelled when nothing is speaking", JSON.stringify(wake));
  chk(atStart.status === "Type the sentence you hear.", "the line says what to do", atStart.status);

  /* A place is a letter (not punctuation, which is passed over). */
  const isLetter = (c) => /\p{L}/u.test(c);
  const typeTo = async (to, check = true) => {
    let i = await p.evaluate(() => window.__tt.cursor);
    while (i < to) {
      const ch = arr[i];
      await p.keyboard.type(isLetter(ch) ? ch.toLowerCase() : ch, { delay: 0 });
      await p.waitForTimeout(25);
      i = await p.evaluate(() => window.__tt.cursor);
      if (check) { const vis = await seen(p); const bad = vis.filter((k) => k >= i && !(toldWord && k >= toldWord[0] && k < toldWord[1])); if (bad.length) shownEarly.push(...bad); }
    }
  };
  let toldWord = null;
  const words = wordsOf(arr);
  /* A wrong key at the first letter of the first word. */
  const wrong = arr[0].toLowerCase() === "z" ? "x" : "z";
  await p.keyboard.type(wrong);
  const bad = await p.evaluate(() => { const c = window.__tt.renderer.chars[0].el; const cs = getComputedStyle(c); return { cls: c.className, color: cs.color, vis: cs.visibility, after: getComputedStyle(c, "::after").content, text: c.textContent }; });
  chk(/tt-char--incorrect/.test(bad.cls) && /, 0\)|transparent/.test(bad.color) && bad.vis === "visible" && !bad.after.includes(arr[0]), "a wrong letter is at once a mark with no letter of the text in it", JSON.stringify(bad));
  await p.keyboard.press("Backspace");
  const hint = await p.evaluate(() => document.querySelectorAll(".is-next").length);
  chk(hint === 0, "no key hint shows the next letter");
  await typeTo(words[1][1]);
  chk((await seen(p)).every((k) => k < words[1][1]), "only the letters typed can be read");
  /* Show the word: the third word. */
  await p.keyboard.type(" ");
  await p.keyboard.press("Control+Enter");
  toldWord = words[2];
  await p.waitForTimeout(60);
  const told = await seen(p);
  chk(told.includes(words[2][0]) && told.every((k) => k < words[2][1]), "Show the word shows the word the cursor is on, and no more");
  chk((await p.textContent("#tt-dictation-status")) === "The word is shown. The card will count it.", "and says the card will count it");
  /* Say it again. */
  const before = await p.evaluate(() => window.__said.length);
  await p.keyboard.press("Shift+Enter");
  await p.waitForTimeout(60);
  const againSaid = await p.evaluate(() => window.__said.slice());
  chk(againSaid.length === before + 1 && againSaid[againSaid.length - 1] === partText(partAt(spans, words[2][0])), "Shift Enter says the part again");
  await p.click("#tt-dictation-again");
  await p.waitForTimeout(60);
  chk((await p.evaluate(() => window.__said.length)) === before + 2 && (await p.evaluate(() => document.activeElement && document.activeElement.id !== "tt-dictation-again")), "so does the button, which leaves the typing box its focus");
  await typeTo(arr.length);
  chk(shownEarly.length === 0, "at no key was a letter shown before it was typed", `places ${shownEarly.slice(0, 8).join(",")}`);
  const heard = await p.evaluate(() => window.__said.slice());
  const want = spans.map((_, i) => partText(i));
  chk(want.every((t) => heard.includes(t)), "every sentence was said as the cursor reached it", JSON.stringify({ want: want.length, heard: heard.length }));

  console.log("\n## D. The card");
  await p.waitForSelector("#tt-dictation-card", { timeout: 15000 });
  const card = await p.evaluate(() => ({
    attr: document.documentElement.getAttribute("data-dictation"),
    notes: [...document.querySelectorAll("#tt-dictation-card .results__note")].map((x) => x.textContent),
    text: document.getElementById("tt-dictation-text").textContent,
    miss: [...document.querySelectorAll("#tt-dictation-text .dictation-miss")].map((x) => x.textContent),
    told: [...document.querySelectorAll("#tt-dictation-text .dictation-told")].map((x) => x.textContent),
  }));
  const n = words.length;
  chk(card.attr === "shown" && card.text === words.map(([s, e]) => target.slice(s, e)).join(" "), "the whole text is shown at the end", card.text.slice(0, 80));
  chk(card.miss.join() === target.slice(words[0][0], words[0][1]) && card.told.join() === target.slice(words[2][0], words[2][1]), "the word with a mistake is underlined and the word shown is in italics", JSON.stringify([card.miss, card.told]));
  chk(card.notes[0] === `${n - 2} of ${n} words typed with no mistake.` && card.notes[1] === "1 word was shown to you." && card.notes[2] === "You asked to hear a part again twice.", "the counts are the run's own", card.notes.join(" | "));
  chk(card.notes.some((t) => t === "The clock started at your first key, so the time you spent listening before it does not count. Punctuation was passed over for you and capitals did not count, so this run is assisted."), "it says the clock starts at the first key and that the run is assisted", card.notes.join(" | "));
  const rec = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const s = m.getActive().sessions[0] || {}; return { dict: s.dict, rule: s.rule, mode: s.mode }; });
  chk(rec.dict === "s" && rec.rule === "assisted", "the run is kept as a dictation, assisted", JSON.stringify(rec));
  await ctx.close();

  console.log("\n## E. Punctuation and capitals typed");
  {
    const { ctx, p } = await context("voice");
    await p.goto(B + "/practice/?mode=quote&quote=short&dictation=1&marks=1&by=words", { waitUntil: "load" });
    await ready(p);
    const cfg = await p.evaluate(() => ({ skip: window.__tt.skipPunctuation, caps: window.__tt.ignoreCapitalization }));
    chk(cfg.skip === false && cfg.caps === false, "nothing is passed over", JSON.stringify(cfg));
    const t = await p.evaluate(() => window.__tt.target);
    await p.waitForFunction(() => window.__said.length === 1, null, { timeout: 5000 });
    const sp = parts(Array.from(t), "words");
    chk((await p.evaluate(() => window.__said[0])) === t.slice(sp[0][0], sp[0][1]).trim() && t.slice(sp[0][0], sp[0][1]).trim().split(/\s+/).length <= 5, "a few words at a time: the first part is five words at most");
    await ctx.close();
  }

  console.log("\n## E2. One word at a time (release 227)");
  {
    const { ctx, p } = await context("voice");
    await p.goto(B + "/practice/?mode=quote&quote=short&dictation=1&marks=1&by=word", { waitUntil: "load" });
    await ready(p);
    const t = await p.evaluate(() => window.__tt.target);
    await p.waitForFunction(() => window.__said.length === 1, null, { timeout: 5000 });
    const first = t.split(/\s+/)[0];
    const said = await p.evaluate(() => ({ said: window.__said[0], status: document.getElementById("tt-dictation-status").textContent }));
    chk(said.said === first && said.status === "Type the word you hear.", "the first part is the first word alone, and the line asks for the word", JSON.stringify({ ...said, first }));
    await p.keyboard.type(first + " ", { delay: 30 });
    await p.waitForFunction(() => window.__said.length === 2, null, { timeout: 5000 }).catch(() => {});
    const second = await p.evaluate(() => window.__said[1] || "");
    chk(second === t.split(/\s+/)[1], "past the first word's space, the next word is said, alone", JSON.stringify({ second, want: t.split(/\s+/)[1] }));
    await ctx.close();
  }

  console.log("\n## G. A page the browser will not let speak yet");
  {
    /* Chrome speaks only after a key or a tap. The stand-in says no key
       has come until one does. */
    const { ctx, p } = await context("voice");
    await ctx.addInitScript(() => {
      const ua = { hasBeenActive: false, isActive: false };
      Object.defineProperty(navigator, "userActivation", { configurable: true, value: ua });
      addEventListener("keydown", () => { ua.hasBeenActive = true; }, true);
    });
    await p.goto(B + "/practice/?mode=quote&quote=short&dictation=1", { waitUntil: "load" });
    await ready(p);
    await p.waitForFunction(() => document.getElementById("tt-dictation-status").textContent.length > 0, null, { timeout: 8000 });
    const w = await p.evaluate(() => ({ status: document.getElementById("tt-dictation-status").textContent, said: window.__said.length }));
    chk(w.status === "Press any key, or tap the text, to hear the first part." && w.said === 0, "it asks for a key", JSON.stringify(w));
    await p.keyboard.press("q");
    await p.waitForFunction(() => window.__said.length === 1, null, { timeout: 5000 });
    const k = await p.evaluate(() => ({ cursor: window.__tt.cursor, running: !!window.__tt.startTs, status: document.getElementById("tt-dictation-status").textContent, errors: window.__tt.errors }));
    chk(k.cursor === 0 && !k.running && k.errors === 0 && k.status === "Type the sentence you hear.", "that key starts the voice and is not typed", JSON.stringify(k));
    await ctx.close();
  }

  console.log("\n## F. No speech, or no voice");
  for (const [mode, re] of [["mute", /^This browser cannot speak, so there is no dictation here\. The text is shown instead\.$/], ["none", /^Your browser has no voice for English on this device, so there is no dictation for this text\. It is shown instead\.$/]]) {
    const { ctx, p } = await context(mode);
    await p.goto(B + "/practice/?mode=quote&quote=short&dictation=1", { waitUntil: "load" });
    await ready(p);
    await p.waitForFunction(() => document.documentElement.getAttribute("data-dictation") === "shown", null, { timeout: 8000 }).catch(() => {});
    const s = await p.evaluate(() => ({ attr: document.documentElement.getAttribute("data-dictation"), status: document.getElementById("tt-dictation-status").textContent, off: document.getElementById("tt-dictation-again").disabled }));
    chk(s.attr === "shown" && re.test(s.status) && s.off && (await seen(p)).length > 5, mode === "mute" ? "a browser that cannot speak says so and shows the text" : "a browser with no voice for the language says so and shows the text", JSON.stringify(s));
    if (mode === "mute") {
      await p.goto(B + "/dictation/", { waitUntil: "load" });
      chk((await p.textContent("#dictation-voice")) === "This browser cannot speak, so there is no dictation here.", "the dictation page says so too");
    }
    await ctx.close();
  }

  console.log("\n## H. Your texts (release 505)");
  {
    const para = (i) => `Quokka ${i} sat on a flat rock by the sea. It watched the tide turn ${i} times.`;
    const PROSE = { id: "c_prose", title: "Quokka Prose", chapters: [{ title: "Meridian Prelude", paragraphs: Array.from({ length: 9 }, (_, i) => para(i)) }] };
    const stanza = (s) => [`Marmot ${s} line one glows in the grate`, `  Marmot ${s} line two. Then ash, and then the long dark one with a very great many words in it all`, `Marmot ${s} line three ends`].join("\n");
    const VERSE = { id: "c_verse", kind: "verse", title: "Marmot Verse", chapters: [{ title: "Meridian Verse", paragraphs: Array.from({ length: 5 }, (_, i) => stanza(i)) }] };
    const LIST = { id: "c_list", kind: "list", title: "Yarrow List", chapters: [{ title: "Full text", paragraphs: Array.from({ length: 10 }, (_, i) => `Yarrow item ${i}: salt and flour`) }] };
    const CODE = { id: "c_code", kind: "code", title: "Marmot Code", chapters: [{ title: "Full text", paragraphs: ["let marmot = 1;\nlet yarrow = 2;"] }] };
    const HEB = { id: "c_heb", title: "Hebrew", chapters: [{ title: "Full text", paragraphs: ["שלום עולם. זה משפט שני.", "זהו משפט שלישי כאן."] }] };
    const mine = /quokka|meridian|marmot|yarrow|שלום/i;
    const sentencesOf = (paras) => paras.flatMap((t) => t.split(/(?<=\.)\s+/));
    const open = async (mode, texts, { marks = [], url }) => {
      const { ctx, p } = await context(mode);
      const sent = [];
      p.on("request", (r) => sent.push({ url: r.url(), body: r.postData() || "" }));
      await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
      await clearTexts(p);
      await p.reload({ waitUntil: "domcontentloaded" });
      await seedTexts(p, texts);
      for (const [id, keys] of marks) {
        await p.evaluate(async ([id, keys]) => {
          const { updateActive } = await import("/assets/js/profiles.js");
          const { bookStructureSig } = await import("/assets/js/engine/book-structure.js");
          const { getChapters } = await import("/assets/js/engine/custom-text.js");
          const sig = bookStructureSig(await getChapters(id));
          updateActive((pr) => {
            const typed = {};
            for (const k of keys) typed[k] = { wpm: 40, acc: 99, at: "2026-12-10T09:00:00.000Z" };
            pr.bookProgress = { ...(pr.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: 0, lastPage: 0, sig } };
            return pr;
          });
        }, [id, keys]);
      }
      sent.length = 0;
      await p.goto(B + url, { waitUntil: "load" });
      if (!/^\/dictation\//.test(url)) await ready(p);
      return { ctx, p, sent };
    };
    const keep = (p, id) => p.evaluate(async (id) => {
      const { getActive } = await import("/assets/js/profiles.js");
      const pr = getActive();
      return JSON.stringify({ progress: (pr.bookProgress || {})["custom:" + id] || null, resume: pr.resume || null, stats: (pr.textStats || {})[id] || null, ch: Object.keys(pr.textCh || {}).filter((k) => k.startsWith(id + "#")), missed: (pr.textMissed || {})[id] || null, saved: JSON.parse(localStorage.getItem("tt:custom-texts") || "[]").find((x) => x.id === id) });
    }, id);
    /* Type everything of the run, a letter at a time, and wait for the card. */
    const typeRun = async (p, { wrongFirst = false } = {}) => {
      const target = await p.evaluate(() => window.__tt.target);
      const arr = Array.from(target);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.focus("#tt-input").catch(() => {});
      if (wrongFirst) { await p.keyboard.type(arr[0].toLowerCase() === "z" ? "x" : "z"); await p.keyboard.press("Backspace"); }
      for (const ch of arr) await p.keyboard.type(/\p{L}/u.test(ch) ? ch.toLowerCase() : ch, { delay: 0 });
      await p.waitForSelector("#tt-dictation-card", { timeout: 20000 });
      return target;
    };

    /* Prose: from the first untyped paragraph (the third), whole sentences. */
    {
      const { ctx, p, sent } = await open("voice", [PROSE], { marks: [["c_prose", ["0:p0", "0:p1"]]], url: "/practice/?mode=custom&custom=c_prose&cm=d&dictation=1" });
      const before = await keep(p, "c_prose");
      const target = await p.evaluate(() => window.__tt.target);
      const want = sentencesOf([2, 3, 4, 5, 6].map(para));
      chk(target === [2, 3, 4, 5, 6].map(para).join(" ") && target.length <= DICTATION_CHARS && !target.includes("Meridian") && !target.includes("\n"), "prose: the run holds whole paragraphs from the first one not typed, up to the length of a long quote, with no chapter title and no line break", target.slice(0, 60));
      const first = await p.evaluate(() => ({ attr: document.documentElement.getAttribute("data-dictation"), caption: document.querySelector(".tt-book-page") ? document.querySelector(".tt-book-page").textContent : "", head: document.title }));
      chk(first.attr === "" && (await seen(p)).length === 0, "prose: the text is hidden from the first paint", JSON.stringify(first));
      chk(/^Dictation\. Your place stays\.$/.test(first.caption.trim()) && !/quokka/i.test(first.head), "prose: the caption says what it is and the tab's title holds no word of the text", JSON.stringify(first));
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.waitForFunction(() => window.__said.length >= 1, null, { timeout: 5000 });
      await typeRun(p, { wrongFirst: true });
      const heard = await p.evaluate(() => ({ said: window.__said.slice(), voiced: window.__voiced.slice() }));
      chk(JSON.stringify(heard.said) === JSON.stringify(want), "prose: the sentences are said in order, one at a time, each as the cursor reaches it", JSON.stringify({ said: heard.said.length, want: want.length, first: heard.said[0] }));
      chk(heard.said.every((x) => !/\n/.test(x) && !/Meridian/.test(x)), "prose: no line break and no chapter title is said");
      const done = await p.evaluate(() => ({ errors: window.__tt.errors, cursor: window.__tt.cursor, len: window.__tt.targetArr.length, notes: [...document.querySelectorAll("#tt-dictation-card .results__note")].map((x) => x.textContent), dir: getComputedStyle(document.getElementById("tt-dictation-text")).direction }));
      chk(done.cursor === done.len, "prose: typing the words ends the run", JSON.stringify(done));
      chk(/^\d+ of \d+ words typed with no mistake\.$/.test(done.notes[0]), "prose: the card counts the words", done.notes[0]);
      const rec = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const s = m.getActive().sessions[0] || {}; const l = s.link || {}; return { dict: s.dict, rule: s.rule, mode: s.mode, customId: l.customId, via: l.via || null, bookSlug: l.bookSlug || null, tx: s.tx || null, n: m.getActive().sessions.length }; });
      chk(rec.dict === "s" && rec.rule === "assisted" && rec.mode === "custom" && rec.customId === "c_prose" && !rec.via && !rec.bookSlug && !rec.tx && rec.n === 1, "prose: the run is kept as an assisted dictation, as a dictation of a quote is, with the text's id", JSON.stringify(rec));
      const after = await keep(p, "c_prose");
      const b0 = JSON.parse(before), a0 = JSON.parse(after);
      chk(JSON.stringify(a0.progress) === JSON.stringify(b0.progress) && JSON.stringify(a0.resume) === JSON.stringify(b0.resume) && Object.keys(a0.progress.typed).join() === "0:p0,0:p1", "prose: the place and the typed marks are as they were", after.slice(0, 200));
      chk(a0.stats === null && a0.ch.length === 0 && a0.missed === null, "prose: it counts toward none of the text's numbers (speed, accuracy, time), no chapter, and no word of Hard words, though a key was missed", JSON.stringify({ stats: a0.stats, ch: a0.ch, missed: a0.missed }));
      chk(JSON.stringify({ ...a0.saved, typedAt: 0 }) === JSON.stringify({ ...b0.saved, typedAt: 0 }), "prose: the text's own record is as it was");
      const leaks = sent.filter((r) => mine.test(decodeURIComponent(r.url)) || mine.test(r.body));
      chk(leaks.length === 0, "prose: no request and no analytics event carries a word of the text or its title", leaks.map((r) => r.url.slice(0, 90)).join(" | "));
      const urls = sent.map((r) => r.url).filter((u) => /\/practice\//.test(u));
      chk(urls.every((u) => !/quokka|meridian/i.test(decodeURIComponent(u))), "prose: the address holds the text's id and the way, never its words", urls.join(" | ").slice(0, 160));
      /* The text's own page: its numbers say none yet. */
      await p.goto(B + "/texts/text/#c_prose", { waitUntil: "domcontentloaded" });
      await p.waitForSelector("#tp-body:not([hidden]) .work-typing__cards", { timeout: 15000 });
      const cards = await p.evaluate(() => [...document.querySelectorAll("[data-wt-cards] > *")].map((e) => e.textContent.replace(/\s+/g, " ").trim()).join(" | "));
      chk(/Speed\s*None yet/.test(cards) && /Typed\s*None yet/.test(cards), "prose: the text's page still says None yet for Speed and Typed", cards);
      await ctx.close();
    }

    /* Verse: a line at a time, from the first stanza not typed. */
    {
      const { ctx, p } = await open("voice", [VERSE], { marks: [["c_verse", ["0:p0"]]], url: "/practice/?mode=custom&custom=c_verse&cm=d&dictation=1" });
      const target = await p.evaluate(() => window.__tt.target);
      const lines = [1, 2, 3, 4].flatMap((i) => stanza(i).split("\n").map((l) => l.trim()));
      const wantLines = []; let n = 0;
      for (const l of lines) { if (wantLines.length && n + 1 + l.length > DICTATION_CHARS) break; wantLines.push(l); n += (wantLines.length > 1 ? 1 : 0) + l.length; }
      chk(target === wantLines.join(" ") && !target.includes("\n") && !/Meridian/.test(target), "verse: the run is the lines from the first stanza not typed, with their break typed as nothing and no indentation", target.slice(0, 80));
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.waitForFunction(() => window.__said.length >= 1, null, { timeout: 5000 });
      chk((await p.evaluate(() => document.getElementById("tt-dictation-status").textContent)) === "Type the line you hear.", "verse: the line asks for the line");
      await typeRun(p);
      const said = await p.evaluate(() => window.__said.slice());
      chk(JSON.stringify(said) === JSON.stringify(wantLines) && said.some((x) => x.split(" ").length > 12), "verse: each line is its own spoken piece, in order, whole (a line of more than 12 words is not cut, nor one with a full stop in it), with no line break said", JSON.stringify({ said: said.length, want: wantLines.length }));
      chk((await p.evaluate(() => window.__tt.errors)) === 0, "verse: typing the lines ends the run with no mistake");
      await ctx.close();
    }
    {
      const { ctx, p } = await open("voice", [VERSE], { url: "/practice/?mode=custom&custom=c_verse&cm=d&dictation=1&by=words" });
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.waitForFunction(() => window.__said.length >= 1, null, { timeout: 5000 });
      await p.keyboard.press("Escape");
      const t = await p.evaluate(() => window.__tt.target);
      const first = await p.evaluate(() => window.__said[0]);
      chk(first.split(" ").length <= 5 && t.startsWith(first), "verse: a few words at a time still reads from the line's start", first);
      await ctx.close();
    }

    /* A list. */
    {
      const { ctx, p } = await open("voice", [LIST], { marks: [["c_list", ["0:p0", "0:p1", "0:p2"]]], url: "/practice/?mode=custom&custom=c_list&cm=d&dictation=1" });
      const want = Array.from({ length: 7 }, (_, i) => `Yarrow item ${i + 3}: salt and flour`);
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.waitForFunction(() => window.__said.length >= 1, null, { timeout: 5000 });
      await typeRun(p);
      const said = await p.evaluate(() => window.__said.slice());
      chk(JSON.stringify(said) === JSON.stringify(want), "a list: each item is said as a line, from the first not typed, in order", JSON.stringify(said.slice(0, 2)));
      await ctx.close();
    }
    {
      /* Every paragraph typed: the start. */
      const { ctx, p } = await open("voice", [PROSE], { marks: [["c_prose", Array.from({ length: 9 }, (_, i) => `0:p${i}`)]], url: "/practice/?mode=custom&custom=c_prose&cm=d&dictation=1" });
      chk((await p.evaluate(() => window.__tt.target)).startsWith("Quokka 0 sat"), "with every paragraph typed, the dictation starts at the start");
      await ctx.close();
    }

    /* Code, a text that is gone, a language with no voice. */
    {
      const { ctx, p } = await open("voice", [CODE], { url: "/practice/?mode=custom&custom=c_code&cm=d&dictation=1" });
      const c = await p.evaluate(() => ({ target: window.__tt.target, attr: document.documentElement.getAttribute("data-dictation"), said: window.__said.length }));
      chk(c.target === "A voice cannot say code, so there is no dictation for this text." && c.attr === null && c.said === 0, "code: a voice cannot say code, and says so; nothing is read", JSON.stringify(c));
      await p.goto(B + "/practice/?mode=custom&custom=c_gone&cm=d&dictation=1", { waitUntil: "load" });
      await ready(p);
      const g = await p.evaluate(() => ({ target: window.__tt.target, attr: document.documentElement.getAttribute("data-dictation"), said: window.__said.length }));
      chk(g.target === "That text is not in this browser. Your texts lists the ones that are." && g.attr === null && g.said === 0, "a text that is not here says so in a sentence; nothing is read", JSON.stringify(g));
      await ctx.close();
    }
    {
      const { ctx, p } = await open("voice", [HEB], { url: "/practice/?mode=custom&custom=c_heb&cm=d&dictation=1" });
      await p.waitForFunction(() => document.documentElement.getAttribute("data-dictation") === "shown", null, { timeout: 8000 }).catch(() => {});
      const s = await p.evaluate(() => ({ attr: document.documentElement.getAttribute("data-dictation"), status: document.getElementById("tt-dictation-status").textContent, said: window.__said.length }));
      chk(s.attr === "shown" && s.status === "Your browser has no voice for Hebrew on this device, so there is no dictation for this text. It is shown instead." && s.said === 0, "a text in a language with no voice says so and is shown", JSON.stringify(s));
      await ctx.close();
      const t2 = await open("voice", [HEB], { url: "/dictation/#text-c_heb" });
      await t2.p.goto(B + "/dictation/#text-c_heb", { waitUntil: "load" });
      await t2.p.reload({ waitUntil: "load" });
      await t2.p.waitForFunction(() => /Hebrew/.test(document.getElementById("dictation-voice").textContent), null, { timeout: 10000 });
      const v = await t2.p.evaluate(() => ({ line: document.getElementById("dictation-voice").textContent, off: document.getElementById("dictation-start").disabled }));
      chk(v.line === "Your browser has no Hebrew voice on this device, so it cannot read this text. Add one in your device's speech settings, then open this page again." && v.off, "the dictation page says so, with what to do, and Start waits", JSON.stringify(v));
      await t2.ctx.close();
    }

    /* A right-to-left text, with a Hebrew voice: read in it, drawn and shown right to left. */
    {
      const { ctx, p, sent } = await open("he", [HEB], { url: "/practice/?mode=custom&custom=c_heb&cm=d&dictation=1" });
      await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
      await p.waitForFunction(() => window.__said.length >= 1, null, { timeout: 5000 });
      const first = await p.evaluate(() => ({ said: window.__said[0], voice: window.__voiced[0], rtl: [...document.querySelectorAll("#tt-text [dir]")].some((e) => getComputedStyle(e).direction === "rtl") || getComputedStyle(document.getElementById("tt-text")).direction === "rtl" }));
      chk(first.said === "שלום עולם." && first.voice === "Gate Hebrew", "a Hebrew text is read by the Hebrew voice, a sentence at a time", JSON.stringify(first));
      chk(first.rtl, "…and is drawn right to left");
      await p.keyboard.press("Control+Enter");
      await p.waitForTimeout(80);
      const told = await p.evaluate(() => ({ status: document.getElementById("tt-dictation-status").textContent, el: document.querySelector(".tt-char--told") ? getComputedStyle(document.querySelector(".tt-char--told").closest("[dir]") || document.getElementById("tt-text")).direction : null }));
      chk(told.status === "The word is shown. The card will count it." && told.el === "rtl", "…and Show the word shows the word right to left", JSON.stringify(told));
      /* Keys as the typing box takes them (a gate has no Hebrew keyboard). */
      await p.evaluate((keys) => { const input = document.getElementById("tt-input"); for (const k of keys) input.dispatchEvent(new KeyboardEvent("keydown", { key: k, bubbles: true, cancelable: true })); }, Array.from(await p.evaluate(() => window.__tt.target)));
      await p.waitForSelector("#tt-dictation-card", { timeout: 20000 }).catch(() => {});
      const card = await p.evaluate(() => { const e = document.getElementById("tt-dictation-text"); return e ? { dir: getComputedStyle(e).direction, attr: e.getAttribute("dir") } : null; });
      chk(card && card.dir === "rtl" && card.attr === "auto", "…and the card shows the typed words right to left", JSON.stringify(card));
      chk(sent.filter((r) => mine.test(decodeURIComponent(r.url)) || mine.test(r.body)).length === 0, "nothing of it is sent anywhere");
      await ctx.close();
    }

    /* 390: nothing overflows while a dictation of a text runs. */
    {
      const { ctx, p } = await open("voice", [{ ...PROSE, title: "Supercalifragilisticexpialidocious".repeat(2) + " Quokka Title" }], { url: "/practice/?mode=custom&custom=c_prose&cm=d&dictation=1" });
      await p.setViewportSize({ width: 390, height: 800 });
      await p.waitForTimeout(300);
      const w = await p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      chk(w <= 0, "at 390 px the run does not scroll sideways, with a long title", String(w));
      await ctx.close();
    }
  }

  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to H are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
