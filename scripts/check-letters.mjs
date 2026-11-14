#!/usr/bin/env node
/* Letter practice (engine/letters.js; the owner's request of 9 November
   2026): a few letters to start, the next when all are fast enough, the
   focus letter in every word.

   Node, against the engine and the shipped word lists:
     A. The order. Every language with a word list has one: each letter
        of its 1k list once, the first six chosen from the twelve most
        frequent and able to make real words together, every later
        letter in order of frequency. A home-row letter tips a tie, so
        the layout counts.
     B. The unlock rule. Six letters open at first. The next unlocks only
        when every open letter has its presses behind it and meets the
        target speed and accuracy; one slow letter, one inaccurate
        letter, or too few presses holds it back; one letter at a time;
        a lower target unlocks sooner; Unlock every letter opens all.
     C. The focus letter, the weakest open letter, is in every word, and
        no word uses a locked letter, in every language, at every stage.
     D. The word filter: a word it removes never comes out, in English
        or in another language, made up or real, nor hidden inside a
        made-up word.
     E. Sync: the fold keeps the record with more letters, then the
        later; it is idempotent and does not depend on order; a reset
        drops what came before it.

   Browser (BASE_URL), the practice page and Settings:
     F. The mode bar has letters; a run shows the strip, the focus letter
        and the rule under the text, with words a screen reader hears;
        every word holds the focus letter and only unlocked letters.
     G. A finished run is saved as Letters in history, sets no best,
        writes profile.letters under its language and layout, and the
        card shows the letters; another layout and another language keep
        records of their own.
     H. Settings: the target in the person's speed unit, Unlock every
        letter and Reset letter progress, with the note a reset leaves.

   Usage: node scripts/check-letters.mjs                (A to E)
          BASE_URL=http://127.0.0.1:PORT node scripts/check-letters.mjs   (all) */
import fs from "node:fs";
import * as L from "../src/assets/js/engine/letters.js";
import { isBlocked, BLOCKED_EN } from "../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../src/assets/js/engine/wordfilter-langs.js";
import { mulberry32 } from "../src/assets/js/util/rng.js";
import { SHOWN_LISTS } from "../lib/wordlist-registry.js";
import { confirmOk } from "./lib/confirm-ok.mjs";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 260) : ""}`);
  ok ? pass++ : fail++;
};
const load = (id) => { const j = JSON.parse(fs.readFileSync(`src/data/words/${id}.json`, "utf8")); return Array.isArray(j) ? j : j.words; };
const NOW = "2026-11-09T12:00:00.000Z";
const T = { wpm: 35, acc: 95 };
/* A letter's window at a speed and an accuracy: n presses, all timed. */
const at = (wpm, acc = 100, n = L.MIN_PRESSES) => [n, Math.round(n * (1 - acc / 100) * 100) / 100, n, Math.round(n * 12000 / wpm)];

/* Every language the site offers a word list for. */
const LANGS = [...new Set(SHOWN_LISTS.map((l) => L.letterLanguage(l.id)).filter(Boolean))].sort();

console.log("\n## A. The order");
{
  chk(LANGS.length >= 35 && LANGS.includes("en") && LANGS.includes("ru") && LANGS.includes("el"), `every language with a word list (${LANGS.length})`, LANGS.join(" "));
  const bad = [];
  for (const lang of LANGS) {
    const words = load(L.orderListFor(lang));
    const plain = L.plainWords(words);
    const order = L.letterOrder(words, "qwerty");
    const letters = new Set(plain.flatMap((w) => [...w]));
    const shares = L.letterShares(plain);
    const byFreq = [...shares.keys()].sort((a, b) => shares.get(b) - shares.get(a) || (a < b ? -1 : 1));
    const first = order.slice(0, L.START);
    const firstSet = new Set(first);
    const real = plain.filter((w) => [...w].every((c) => firstSet.has(c)));
    const why = [];
    if (order.length !== letters.size || new Set(order).size !== order.length) why.push("not each letter once");
    if (!first.every((c) => byFreq.slice(0, 12).includes(c))) why.push("a first letter outside the top 12");
    if (first.some((c, i) => i && shares.get(c) > shares.get(first[i - 1]))) why.push("first six out of frequency order");
    const rest = order.slice(L.START);
    if (rest.some((c, i) => i && shares.get(c) > shares.get(rest[i - 1]))) why.push("later letters out of frequency order");
    if (real.length < 5) why.push(`only ${real.length} real words from the first six`);
    if (why.length) bad.push(`${lang}: ${why.join(", ")}`);
  }
  chk(!bad.length, "each language: every letter once, the first six from the top twelve and in frequency order, the rest in frequency order, and real words from the first six", bad.join("; "));
  const en = L.letterOrder(load("en-1k"), "qwerty");
  chk(en.slice(0, 6).includes("e") && en.slice(0, 6).includes("t"), "English starts with e and t among its six", en.join(""));
  /* The plain top six by frequency makes no more real words than the six
     chosen. */
  {
    const plain = L.plainWords(load("en-1k"));
    const sh = L.letterShares(plain);
    const top6 = new Set([...sh.keys()].sort((a, b) => sh.get(b) - sh.get(a)).slice(0, 6));
    const chosen = new Set(en.slice(0, 6));
    const count = (s) => plain.slice(0, 2000).filter((w) => [...w].every((c) => s.has(c))).length;
    chk(count(chosen) >= count(top6), "the first six make at least as many real words as the six most frequent letters", `${count(chosen)} against ${count(top6)}`);
  }
  /* A home-row letter tips a tie. Two sets cover the same words; the
     one with more letters on the layout's home row wins, and on another
     layout the other one does. */
  {
    const words = ["sad", "fad", "dad", "add", "sea", "tee", "ate", "eat", "see", "fee", "let", "ill", "lie", "tie", "ale", "jet", "kit", "pit", "top", "pop", "rot", "nor"];
    const q = L.letterOrder(words, "qwerty").slice(0, 6).filter((c) => L.onHomeRow(c, "qwerty")).length;
    const d = L.letterOrder(words, "dvorak").slice(0, 6).filter((c) => L.onHomeRow(c, "dvorak")).length;
    const qOnD = L.letterOrder(words, "qwerty").slice(0, 6).filter((c) => L.onHomeRow(c, "dvorak")).length;
    chk(q >= 2 && d >= qOnD, "the home row of the layout counts toward the first six", JSON.stringify({ qwertyHome: q, dvorakHome: d, qwertySetOnDvorak: qOnD }));
  }
  const ru = L.letterOrder(load("ru-1k"), "russian");
  chk(ru.length >= 30 && /\p{Script=Cyrillic}/u.test(ru.join("")), "Russian has an order of its own letters", ru.join(""));
}

console.log("\n## B. The unlock rule");
{
  const order = L.letterOrder(load("en-1k"), "qwerty");
  const fresh = L.newProgress(order, NOW);
  chk([...fresh.open].length === L.START && fresh.open === order.slice(0, L.START).join(""), "a new record has the first six letters unlocked", fresh.open);
  const allAt = (rec, f) => ({ ...rec, keys: Object.fromEntries([...rec.open].map((c) => [c, f(c)])) });
  const ready = allAt(fresh, () => at(40, 99));
  let r = L.unlockStep(ready, order, T, NOW);
  chk(r.added === order[6] && r.rec.open === order.slice(0, 7).join(""), "every letter at 40 wpm and 99%: the seventh letter unlocks", JSON.stringify(r.added));
  const again = L.unlockStep(r.rec, order, T, NOW);
  chk(again.added === null, "the new letter has no presses, so the next does not unlock at once");
  const slow = allAt(fresh, (c) => (c === order[2] ? at(30, 99) : at(40, 99)));
  chk(L.unlockStep(slow, order, T, NOW).added === null, "one letter at 30 wpm holds the next letter back");
  chk(L.focusLetter(slow, T) === order[2], "and is the focus letter", L.focusLetter(slow, T));
  const sloppy = allAt(fresh, (c) => (c === order[4] ? at(50, 90) : at(40, 99)));
  chk(L.unlockStep(sloppy, order, T, NOW).added === null && L.focusLetter(sloppy, T) === order[4], "one letter at 90% accuracy holds it back too, and is the focus");
  const few = allAt(fresh, (c) => (c === order[1] ? at(60, 100, L.MIN_PRESSES - 1) : at(40, 99)));
  chk(L.unlockStep(few, order, T, NOW).added === null && L.focusLetter(few, T) === order[1], `a letter with fewer than ${L.MIN_PRESSES} presses is not judged, and is the focus`);
  chk(L.unlockStep(slow, order, { wpm: 25, acc: 95 }, NOW).added === order[6], "a lower target speed unlocks it");
  const all = L.unlockAll(fresh, order, NOW);
  chk(all.open === order.join("") && L.nextLetter(all, order) === null, "Unlock every letter opens them all");
  /* A run's presses into the windows: at 40 wpm, 30 presses each, the
     next letter unlocks; the window keeps at most LETTER_CAP presses. */
  const presses = [];
  for (let i = 0; i < 30; i++) for (const c of fresh.open) presses.push({ ch: c, ok: true, ms: 300 });
  const run = L.applyRun(fresh, presses, order, T, NOW);
  chk(run.added === order[6], "a run with every letter at 40 wpm unlocks the next letter", run.added);
  let e = null;
  for (let i = 0; i < 500; i++) e = L.addPress(e, i % 10 !== 0, 300);
  const st = L.letterStat(e, T);
  chk(e[0] <= L.LETTER_CAP && Math.abs(st.acc - 90) < 1.5 && Math.abs(st.wpm - 40) < 0.5, `a letter keeps at most ${L.LETTER_CAP} presses and its rates stay true`, JSON.stringify({ e, st }));
  const conf = L.letterStat(at(28, 100), T).conf;
  chk(Math.abs(conf - 0.8) < 0.01, "confidence is the speed's share of the target (28 of 35 wpm is 80%)", conf);
  const t2 = L.lettersTarget({ lettersWpm: 50, lettersAcc: 98 });
  const t3 = L.lettersTarget({ lettersWpm: 5000, lettersAcc: 12 });
  chk(t2.wpm === 50 && t2.acc === 98 && t3.wpm === L.DEFAULT_WPM && t3.acc === L.DEFAULT_ACC, "the target comes from the preferences, and a value out of range is the default");
}

console.log("\n## C. The focus letter in every word");
{
  const bad = [];
  let words = 0;
  for (const lang of LANGS) {
    const list = load(L.orderListFor(lang));
    const order = L.letterOrder(list, "qwerty");
    const model = L.wordModel(list);
    const rng = mulberry32(lang.charCodeAt(0) * 31 + lang.charCodeAt(1));
    for (const stage of [L.START, L.START + 1, L.START + 4, Math.min(order.length, L.START + 12), order.length]) {
      const open = order.slice(0, stage);
      for (const focus of [open[open.length - 1], open[0], open[Math.floor(open.length / 2)]]) {
        const out = L.makeWords(model, open.join(""), focus, 40, { rng });
        words += out.length;
        const openSet = new Set(open);
        const miss = out.filter((w) => !w.includes(focus));
        const locked = out.filter((w) => [...w].some((c) => !openSet.has(c)));
        const twice = out.filter((w, i) => i && w === out[i - 1]);
        if (out.length !== 40 || miss.length || locked.length || twice.length) bad.push(`${lang} ${stage} ${focus}: ${miss.length} without, ${locked.length} locked, ${twice.length} twice`);
      }
    }
  }
  chk(!bad.length, `in every language and at five stages, every word holds the focus letter, no word a locked letter, and none comes twice in a row (${words} words)`, bad.slice(0, 6).join("; "));
  /* Real words join once enough exist. */
  const list = load("en-1k");
  const order = L.letterOrder(list, "qwerty");
  const model = L.wordModel(list);
  const real = new Set(L.plainWords(list));
  const late = L.makeWords(model, order.slice(0, 14).join(""), order[13], 200, { rng: mulberry32(7) });
  const realShare = late.filter((w) => real.has(w)).length / late.length;
  chk(realShare > 0.15, "with fourteen letters, real words are among them", `${Math.round(realShare * 100)}% real`);
  const madeUp = late.filter((w) => !real.has(w));
  chk(madeUp.length > 40 && madeUp.every((w) => [...w].length >= 2 && [...w].length <= 10), "and the made-up ones are two to ten letters", madeUp.slice(0, 12).join(" "));
}

console.log("\n## D. The word filter");
{
  /* A filtered English word the first letters can spell. */
  const order = L.letterOrder(load("en-1k"), "qwerty");
  const blockedWord = [...BLOCKED_EN].find((w) => /^[a-z]{3,6}$/.test(w) && [...w].every((c) => order.slice(0, 12).includes(c)));
  chk(!!blockedWord, "a filtered word the twelve first letters can spell exists to test with");
  if (blockedWord) {
    const list = [...load("en-1k"), ...Array(40).fill(blockedWord)];
    const model = L.wordModel(list);
    const open = [...new Set([...order.slice(0, 12), ...blockedWord])].join("");
    let seen = 0;
    for (let i = 0; i < 40; i++) {
      for (const w of L.makeWords(model, open, blockedWord[0], 50, { rng: mulberry32(100 + i) })) if (isBlocked(w) || w.includes(blockedWord)) seen++;
    }
    chk(seen === 0, "the site's filter: a filtered word never comes out, whole or inside a made-up word, even when the list is full of it", `${seen} seen`);
  }
  /* A filter of our own, so the test does not depend on what the list
     holds: every word with "ta" in it is removed. */
  const model = L.wordModel(load("en-1k"));
  const out = L.makeWords(model, order.slice(0, 8).join(""), "t", 300, { rng: mulberry32(3), blocked: (w) => w.includes("ta") });
  chk(out.length === 300 && !out.some((w) => w.includes("ta")), "every word, real or made up, goes through the filter it is given");
  /* Another language's filter, the way the practice page passes it. */
  const ru = load("ru-1k");
  const set = BLOCKED_BY_LANG.ru;
  chk(!!set && set.size > 0, "Russian has a filter list");
  const ro = L.letterOrder(ru, "russian");
  const rout = L.makeWords(L.wordModel(ru), ro.slice(0, 10).join(""), ro[9], 400, { rng: mulberry32(9), blocked: (w) => isBlocked(w, set) });
  chk(!rout.some((w) => isBlocked(w, set)), "a Russian run passes the Russian filter");
}

console.log("\n## E. Sync");
{
  const a = { "en:qwerty": { open: "etaish", keys: { e: at(30) }, at: "2026-11-01T00:00:00.000Z" }, "fr:azerty": { open: "esatil", keys: {}, at: "2026-11-02T00:00:00.000Z" } };
  const b = { "en:qwerty": { open: "etaisho", keys: { e: at(40) }, at: "2026-10-30T00:00:00.000Z" }, "de:qwertz": { open: "enisad", keys: {}, at: "2026-11-03T00:00:00.000Z" } };
  const ab = L.mergeLetters(a, b), ba = L.mergeLetters(b, a);
  chk(JSON.stringify(ab) === JSON.stringify(ba), "the fold does not depend on the order of its sides");
  chk(JSON.stringify(L.mergeLetters(ab, b)) === JSON.stringify(ab) && JSON.stringify(L.mergeLetters(ab, ab)) === JSON.stringify(ab), "folding the same again changes nothing");
  chk(ab["en:qwerty"].open === "etaisho" && ab["en:qwerty"].keys.e[3] === at(40)[3], "the record with more letters wins, whole");
  chk(!!ab["fr:azerty"] && !!ab["de:qwertz"], "each language and layout is kept");
  const reset = L.mergeLetters(a, b, { "letters:en:qwerty": "2026-11-05T00:00:00.000Z" });
  chk(!reset["en:qwerty"] && !!reset["fr:azerty"], "a reset of one language and layout drops what came before it there, and only there");
  const merge = await import("../src/assets/js/sync/merge.js");
  const base = { id: "p1", settings: {}, preferences: {}, sessions: [], resets: {} };
  const blob = merge.toBlob({ ...base, letters: b }, "dev-b", NOW);
  chk(blob.letters && blob.letters["de:qwertz"], "a device's blob carries its letter progress");
  const folded = merge.mergeRemote({ ...base, letters: a }, [blob], { deviceId: "dev-a" });
  chk(folded.letters && folded.letters["en:qwerty"].open === "etaisho" && folded.letters["de:qwertz"], "the profile fold brings in another device's letters");
  const after = merge.mergeRemote({ ...base, letters: {}, resets: { "letters:en:qwerty": "2026-11-05T00:00:00.000Z" } }, [blob], { deviceId: "dev-a" });
  chk(!after.letters || !after.letters["en:qwerty"], "a reset on this device keeps another device's older record out");
}

/* ── The browser ─────────────────────────────────────────────────── */
console.log("\n## E2. Training's lessons (release 24)");
{
  chk(L.lessonSeconds({}) === 45 && L.lessonSeconds({ lettersSeconds: 90 }) === 90 && L.lessonSeconds({ lettersSeconds: 7 }) === 45, "a lesson is about 45 seconds unless another length is chosen");
  chk(L.lessonWords([], 45) === 15, "before any letter is judged, 45 seconds at 20 wpm is 15 words", String(L.lessonWords([], 45)));
  const fast = [{ state: "open", wpm: 60 }, { state: "focus", wpm: 40 }, { state: "locked", wpm: 200 }];
  chk(L.lessonWords(fast, 60) === 50 && L.lessonWords(fast, 120) === 80 && L.lessonWords([{ state: "open", wpm: 5 }], 30) === 10, "at the open letters' own speed, between 10 and 80 words", `${L.lessonWords(fast, 60)} ${L.lessonWords(fast, 120)}`);
  const g = L.confidenceGains([{ ch: "e", conf: 0.5 }, { ch: "t", conf: null }, { ch: "a", conf: 0.9 }], [{ ch: "e", state: "open", conf: 0.62 }, { ch: "t", state: "focus", conf: 0.3 }, { ch: "a", state: "open", conf: 0.88 }, { ch: "x", state: "locked", conf: null }]);
  chk(JSON.stringify(g) === '[{"ch":"t","points":30},{"ch":"e","points":12}]', "the gains: each letter that rose, in whole points, the most first; a fall is left out", JSON.stringify(g));
}

const B = process.env.BASE_URL;
if (!B) {
  console.log("\n(no BASE_URL: the browser sections F to H are skipped)");
} else {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  const errs = [];
  p.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
  const ready = async () => {
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 20000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && document.querySelector("#tt-caption .letter-strip"), null, { timeout: 20000 });
  };
  const textNow = () => p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  const typeAll = async (wrongAt = -1) => {
    await p.click(".tt-stage").catch(() => {});
    const t = await textNow();
    for (let i = 0; i < t.length; i++) {
      if (i === wrongAt) { await p.keyboard.type(t[i] === "x" ? "q" : "x", { delay: 20 }); await p.keyboard.press("Backspace"); }
      await p.keyboard.type(t[i], { delay: 140 });
    }
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 20000 });
    return t;
  };
  const prof = () => p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive());

  console.log("\n## F. The practice page");
  await p.goto(B + "/practice/?mode=time", { waitUntil: "domcontentloaded" });
  await p.evaluate(() => localStorage.clear());
  await p.goto(B + "/practice/?mode=letters&lang=en-1k", { waitUntil: "domcontentloaded" });
  await ready();
  const bar = await p.evaluate(() => {
    const b = document.querySelector('#tt-mode-bar [data-mode="letters"]');
    return { checked: b && b.getAttribute("aria-checked"), list: !document.getElementById("tt-wordlist-pick").hidden, summary: document.getElementById("tt-mode-summary-text").textContent };
  });
  /* The mode bar's choices are names without tips since the quiet
     redesign (plans/quiet.md, decision 3); that letters is practice and
     sets no test best is said in the guide, beside the mode bar's other
     choices. */
  bar.guide = await p.evaluate(async () => /zen, adaptive and letters, which are practice and set no test best/.test(await (await fetch("/guide/")).text()));
  chk(bar.checked === "true" && bar.guide && bar.list && bar.summary === "Letters", "the mode bar has letters, checked, with the word list beside it, and the guide says it sets no test best", JSON.stringify(bar));
  const cap = await p.evaluate(() => {
    const c = document.getElementById("tt-caption");
    const keys = [...c.querySelectorAll(".letter-strip__key")];
    return {
      shown: !c.hidden,
      open: keys.filter((k) => !k.classList.contains("letter-strip__key--locked")).map((k) => k.textContent).join(""),
      focus: keys.filter((k) => k.classList.contains("letter-strip__key--focus")).map((k) => k.textContent),
      locked: keys.filter((k) => k.classList.contains("letter-strip__key--locked")).length,
      hidden: c.querySelector(".letter-strip").getAttribute("aria-hidden"),
      said: (c.querySelector(".sr-only") || {}).textContent || "",
      rule: (c.querySelector(".tt-letters-rule") || {}).textContent || "",
      described: (document.getElementById("tt-input").getAttribute("aria-describedby") || "").includes("tt-caption"),
    };
  });
  chk(cap.shown && [...cap.open].length === 6 && cap.focus.length === 1 && cap.locked >= 20, "under the text: six unlocked letters, one focus, the rest locked", JSON.stringify(cap));
  chk(cap.hidden === "true" && /^Unlocked letters: .+\. Focus letter: .+\. \d+ letters still locked\.$/.test(cap.said) && /35 wpm at 95% accuracy/.test(cap.rule), "the strip is drawn for the eye, said in words for a screen reader, with the rule", `${cap.said} | ${cap.rule}`);
  const first = await textNow();
  const ws = first.trim().split(/\s+/);
  const focus = cap.focus[0];
  /* A first lesson of about 45 seconds, at 20 wpm before any letter is
     judged (release 24). */
  chk(ws.length === L.lessonWords([], 45) && ws.every((w) => w.includes(focus) && [...w].every((c) => cap.open.includes(c))), `${L.lessonWords([], 45)} words, each with the focus letter "${focus}", none with a locked letter`, ws.slice(0, 10).join(" "));

  console.log("\n## G. A run is saved");
  await typeAll(3);
  const card = await p.evaluate(() => {
    const s = document.getElementById("tt-letters-card");
    return s ? { line: s.querySelector("#tt-letters-line").textContent, summary: (s.querySelector("#tt-letters-summary") || {}).textContent || "", next: ((document.querySelector(".results__actions .btn--primary .results__btn-label") || {}).textContent || "").trim(), keys: s.querySelectorAll(".letter-strip__key").length, rows: s.querySelectorAll("tbody tr").length, link: !!s.querySelector('a[href="/settings/#letters"]') } : null;
  });
  chk(!!card && /^(Gained confidence: .+\.|No letter gained confidence this time\.)( \d+ letters? (is|are) still under the target before . unlocks\.| Every unlocked letter is at the target: . unlocks next\.)?$/.test(card.summary), "the card sums up the lesson: what gained, and how many letters stand before the next", card && card.summary);
  chk(!!card && card.next === "Next lesson", "and its first button is Next lesson", card && card.next);
  chk(!!card && /^(Next letter|New letter unlocked)/.test(card.line) && card.keys >= 26 && card.rows >= 6 && card.link, "the card says what is next and lists the letters, with a link to the target", JSON.stringify(card));
  let pr = await prof();
  const s0 = pr.sessions[0];
  chk(s0 && s0.mode === "letters" && s0.lang === "en-1k" && !s0.noBest && !Object.keys(pr.testBests || {}).length, "the run is saved as letters, from en-1k, and sets no best", JSON.stringify(s0 && { mode: s0.mode, lang: s0.lang }));
  const rec = pr.letters && pr.letters["en:qwerty"];
  chk(!!rec && [...rec.open].length >= 6 && Object.keys(rec.keys).length >= 6 && Object.values(rec.keys).every((e) => e[0] > 0), "profile.letters holds en:qwerty, with each letter's presses", JSON.stringify(rec).slice(0, 200));
  /* Seed every open letter as ready: the next run unlocks the seventh. */
  await p.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((x) => { const r = x.letters["en:qwerty"]; for (const c of [...r.open]) r.keys[c] = [60, 0, 60, 60 * 200]; return x; });
  });
  await p.goto(B + "/practice/?mode=letters&lang=en-1k", { waitUntil: "domcontentloaded" });
  await ready();
  await typeAll();
  const unlocked = await p.evaluate(() => { const s = document.getElementById("tt-letters-card"); return s && { added: s.dataset.added, line: s.querySelector("#tt-letters-line").textContent }; });
  pr = await prof();
  chk(unlocked && unlocked.added && /^New letter unlocked: /.test(unlocked.line) && [...pr.letters["en:qwerty"].open].length === 7, "with every letter at target, the run unlocks the seventh and the card says so", JSON.stringify(unlocked));
  /* Stats names the mode. */
  /* The list of runs is in the Runs and bests report since the quiet
     redesign (plans/quiet.md, phase 6); its address opens that report. */
  await p.goto(B + "/stats/#recent-runs", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => /\bLetters\b/.test(document.querySelector("main").innerText), null, { timeout: 20000 }).catch(() => {});
  const named = await p.evaluate(async () => (await import("/assets/js/stats/mode-names.js")).modeName("letters"));
  const onPage = await p.evaluate(() => /\bLetters\b/.test(document.querySelector("main").innerText));
  chk(named === "Letters" && onPage, "Stats names the runs Letters", JSON.stringify({ named, onPage }));
  /* Another layout and another language keep records of their own. */
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.settings.layout = "dvorak"; return x; }); });
  await p.goto(B + "/practice/?mode=letters&lang=en-1k", { waitUntil: "domcontentloaded" });
  await ready();
  await typeAll();
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.settings.layout = "qwerty"; return x; }); });
  await p.goto(B + "/practice/?mode=letters&lang=fr-1k", { waitUntil: "domcontentloaded" });
  await ready();
  const frText = await textNow();
  await typeAll();
  pr = await prof();
  const keys = Object.keys(pr.letters || {}).sort();
  chk(keys.join(" ") === "en:dvorak en:qwerty fr:qwerty" && [...pr.letters["en:qwerty"].open].length === 7 && [...pr.letters["en:dvorak"].open].length === 6, "a run on Dvorak and a run in French each keep a record of their own", keys.join(" "));
  const frOrder = L.letterOrder(load("fr-1k"), "qwerty");
  chk(frText.trim().split(/\s+/).every((w) => [...w].every((c) => frOrder.slice(0, 6).includes(c))), "the French run used the French letters", frText.slice(0, 80));
  /* A list that is not a language: English, and the caption says why. */
  await p.goto(B + "/practice/?mode=letters&lang=code-js", { waitUntil: "domcontentloaded" });
  await ready();
  const fb = await p.evaluate(() => (document.querySelector("#tt-caption .tt-letters-list") || {}).textContent || "");
  chk(/needs a language's word list, so this run uses English 1k/.test(fb), "a code list falls back to English 1k and says so", fb);

  console.log("\n## I. Training on the Learn page (release 24)");
  {
    await p.goto(B + "/lessons/", { waitUntil: "load" });
    let v = await p.evaluate(() => ({ course: getComputedStyle(document.querySelector('[data-learn-view="course"]')).display !== "none", training: getComputedStyle(document.querySelector('[data-learn-view="training"]')).display !== "none", pressed: document.querySelector('[data-learn][aria-pressed="true"]').textContent }));
    chk(v.course && !v.training && v.pressed === "Course", "the Learn page shows the Course first", JSON.stringify(v));
    await p.click('[data-learn="training"]');
    await p.waitForFunction(() => document.querySelectorAll("#train-map .train-key").length > 30, null, { timeout: 10000 }).catch(() => {});
    v = await p.evaluate(() => ({
      addr: location.search, training: getComputedStyle(document.querySelector('[data-learn-view="training"]')).display !== "none",
      focus: [...document.querySelectorAll("#train-map .train-key--focus .train-key__ch")].map((e) => e.textContent),
      open: document.querySelectorAll("#train-map .train-key--open, #train-map .train-key--focus").length,
      status: document.getElementById("train-status").textContent,
      start: document.getElementById("train-start").getAttribute("href"),
    }));
    chk(v.addr === "?view=training" && v.training && v.focus.length === 1 && v.open === 7, "Training draws the keyboard: one focus letter and the seven unlocked of en:qwerty", JSON.stringify(v));
    chk(/^7 of \d+ letters unlocked; the focus letter is .\. . unlocks when every unlocked letter reaches 35 wpm at 95% accuracy\. A lesson lasts about 45 seconds\.$/.test(v.status) && v.start === "/practice/?mode=letters", "it says where the letters stand and how long a lesson lasts, and Start training opens one", v.status);
    const c390 = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    await c390.addInitScript(() => { window.__ls = 0; try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {} });
    const q = await c390.newPage();
    q.on("pageerror", (e) => errs.push(String(e).slice(0, 200)));
    await q.goto(B + "/lessons/?view=training", { waitUntil: "load" });
    await q.waitForTimeout(1500);
    await q.waitForFunction(() => document.querySelectorAll("#train-map .train-key").length > 30, null, { timeout: 10000 }).catch(() => {});
    const m = await q.evaluate(() => ({ keys: document.querySelectorAll("#train-map .train-key").length, shown: getComputedStyle(document.querySelector('[data-learn-view="training"]')).display !== "none", wide: document.documentElement.scrollWidth > innerWidth + 1, shift: window.__ls }));
    chk(m.shown && m.keys > 30 && !m.wide && m.shift < 0.01, "at 390 px the address opens Training, its map drawn, with no sideways scroll and no layout shift", JSON.stringify(m));
    await c390.close();
  }

  console.log("\n## H. Settings");
  await p.goto(B + "/settings/#letters", { waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => /letters unlocked/.test((document.getElementById("letters-status") || {}).textContent || ""), null, { timeout: 20000 }).catch(() => {});
  const st = await p.evaluate(() => ({ wpm: document.getElementById("pref-lettersWpm").value, acc: document.getElementById("pref-lettersAcc").value, status: document.getElementById("letters-status").textContent }));
  chk(st.wpm === "35" && st.acc === "95" && /English on QWERTY \(US\): 7 of \d+ letters unlocked/.test(st.status), "Settings shows the target and the progress for the list and layout", JSON.stringify(st));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences.speedUnit = "cpm"; return x; }); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => document.getElementById("pref-lettersWpm").value === "175", null, { timeout: 15000 }).catch(() => {});
  const cpm = await p.evaluate(() => document.getElementById("pref-lettersWpm").value);
  await p.fill("#pref-lettersWpm", "200");
  await p.dispatchEvent("#pref-lettersWpm", "change");
  await p.selectOption("#pref-lettersAcc", "98");
  pr = await prof();
  chk(cpm === "175" && pr.preferences.lettersWpm === 40 && pr.preferences.lettersAcc === 98, "the target is typed in the speed unit (175 cpm is 35 wpm) and kept in wpm", JSON.stringify({ cpm, wpm: pr.preferences.lettersWpm, acc: pr.preferences.lettersAcc }));
  await p.click("#letters-unlock-all");
  await p.waitForTimeout(400);
  pr = await prof();
  const order = L.letterOrder(load("en-1k"), "qwerty");
  chk(pr.letters["en:qwerty"].open === order.join(""), "Unlock every letter unlocks them all");
  await p.click("#letters-reset");
  await p.waitForSelector(".info-modal button[data-ok]", { state: "visible", timeout: 5000 });
  await confirmOk(p, ".info-modal button[data-ok]");
  await p.waitForTimeout(400);
  pr = await prof();
  chk(!pr.letters["en:qwerty"] && !!pr.letters["en:dvorak"] && pr.resets && pr.resets["letters:en:qwerty"], "Reset letter progress clears this language and layout only, and leaves a note for sync", JSON.stringify(Object.keys(pr.letters)));
  chk(!errs.length, "no page errors", errs.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
