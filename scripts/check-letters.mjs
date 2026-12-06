#!/usr/bin/env node
/* Letter practice (engine/letters.js; the owner's request of 9 November
   2026): a few letters to start, the next when all are fast enough, the
   focus letter in every word.

   Node, against the engine and the shipped word lists:
     A. The order. Every language with a word list has one: each letter
        of its 1k list once, the first six chosen from the twelve most
        frequent and able to make real words together, every later
        letter in order of frequency weighed by its row, from the home
        row outward. A home-row letter tips a tie, so the layout counts.
     A2. Every language on every layout (release 32): the language a
        layout trains in is one it types (the word list's, or the
        layout's own, from engine/layout-langs.js, which matches the
        data), and every letter of its order has a key on the layout.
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
     J. The stages after the letters (release 32): capitals,
        punctuation, numbers and symbols, each the layout's own keys and
        each switched on at first; they open one at a time after the
        letters by the same rule, a stage switched off is passed over
        and kept, and the focus key is in every word (a mark or a sign
        in every other word, the owner's answer of 14 November 2026), in
        every language and on every layout, through the word filter.

   Browser (BASE_URL), the practice page and Settings:
     F. The mode bar has letters; a run shows the strip, the focus letter
        and the rule under the text, with words a screen reader hears;
        every word holds the focus letter and only unlocked letters.
     G. A finished run is saved as Letters in history, sets no best,
        writes profile.letters under its language and layout, and the
        card shows the letters; another layout and another language keep
        records of their own.
     H. Settings: the target in the person's speed unit, Unlock every
        letter and Reset letter progress, with the note a reset leaves;
        the four stages as switches, labels only.
     K. A run on the Arabic layout with an English list trains in
        Arabic, right to left, and says so; a run past the letters
        has a capital in every word.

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
    const reach = (c) => shares.get(c) * L.reachWeight(c, "qwerty");
    if (rest.some((c, i) => i && reach(c) > reach(rest[i - 1]) + 1e-12)) why.push("later letters out of order of frequency by row");
    if (real.length < 5) why.push(`only ${real.length} real words from the first six`);
    if (why.length) bad.push(`${lang}: ${why.join(", ")}`);
  }
  chk(!bad.length, "each language: every letter once, the first six from the top twelve and in frequency order, the rest in frequency order weighed by row from the home row outward, and real words from the first six", bad.join("; "));
  /* From the home row outward: on QWERTY, h (home row) comes before
     n (bottom row), though English uses n a little more. */
  {
    const plain = L.plainWords(load("en-1k"));
    const sh = L.letterShares(plain);
    const en = L.letterOrder(load("en-1k"), "qwerty");
    const rest = en.slice(L.START);
    chk(rest.indexOf("h") >= 0 && rest.indexOf("n") >= 0 && sh.get("n") > sh.get("h") ? rest.indexOf("h") < rest.indexOf("n") : true, "from the home row outward: a home-row letter comes before a bottom-row letter used a little more", en.join(""));
  }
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

console.log("\n## A2. Every language on every layout");
{
  const { buildLayoutLangs, layoutLangsSource } = await import("./build-layout-langs.mjs");
  const built = buildLayoutLangs();
  chk(fs.readFileSync("src/assets/js/engine/layout-langs.js", "utf8") === layoutLangsSource(built), "engine/layout-langs.js matches the word lists and the layouts (node scripts/build-layout-langs.mjs)");
  const own = Object.fromEntries(Object.entries(built.layouts).map(([k, v]) => [k, v.lang]));
  chk(own.arabic === "ar" && own.persian === "fa" && own.urdu === "ur" && own.hebrew === "he" && own.greek === "el" && own.russian === "ru" && own.ukrainian === "uk" && own.bulgarian === "bg" && own.serbian === "sr" && own.macedonian === "mk" && own.qwerty === "en" && own.dvorak === "en", "each layout's own language, from the data: Arabic, Persian, Urdu, Hebrew, Greek, Russian, Ukrainian, Bulgarian, Serbian, Macedonian, and English on QWERTY and Dvorak", JSON.stringify(own));
  const t1 = L.trainingList("en-1k", "arabic"), t2 = L.trainingList("ru-5k", "qwerty"), t3 = L.trainingList("en-10k", "dvorak"), t4 = L.trainingList("code-js", "qwerty"), t5 = L.trainingList("he-1k", "hebrew"), t6 = L.trainingList("fr-1k", "numpad");
  chk(t1.list === "ar-1k" && t1.switched && t1.from === "en" && t2.list === "en-1k" && t2.switched && t3.list === "en-10k" && !t3.switched && t4.list === "en-1k" && t4.fellBack && t5.list === "he-1k" && !t5.switched && t6.list === "fr-1k" && !t6.switched,
    "a list the layout types is kept; one in another script gives way to the layout's language; a list that is not a language is English", JSON.stringify([t1, t2, t3, t4, t5, t6].map((t) => t.list)));
  const { LAYOUT_LIST, keyCellFor } = await import("../src/assets/js/engine/layouts.js");
  const bad = [];
  const seen = new Map();
  let pairs = 0;
  for (const lay of LAYOUT_LIST) {
    for (const lang of LANGS) {
      const t = L.trainingList(`${lang}-1k`, lay.id);
      const k = `${t.lang}|${lay.id}`;
      pairs++;
      if (seen.has(k)) continue;
      const order = L.letterOrder(load(L.orderListFor(t.lang)), lay.id);
      seen.set(k, order);
      const kb = L.trainingLayout(lay.id);
      const off = order.filter((c) => !keyCellFor(c, kb));
      if (order.length < 15 || off.length) bad.push(`${lang} on ${lay.id} (${t.lang}): ${order.length} letters, ${off.join("")} without a key`);
    }
  }
  chk(!bad.length, `every language on every layout trains in letters the layout types (${pairs} pairs, ${seen.size} orders)`, bad.slice(0, 6).join("; "));
  const ar = seen.get("ar|arabic"), he = seen.get("he|hebrew"), el = seen.get("el|greek");
  chk(/^\p{Script=Arabic}+$/u.test(ar.join("")) && /^\p{Script=Hebrew}+$/u.test(he.join("")) && /^\p{Script=Greek}+$/u.test(el.join("")), "Arabic, Hebrew and Greek layouts train in their own letters", `${ar.slice(0, 8).join("")} ${he.slice(0, 8).join("")} ${el.slice(0, 8).join("")}`);
  const eo = seen.get("en|esperanto");
  chk(eo && !eo.some((c) => "qwxy".includes(c)), "a letter the layout has no key for is left out (English on the Esperanto layout has no q, w, x or y)", eo && eo.join(""));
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
  /* Release 247: only the newest open letter must reach the target
     speed; the others need the accuracy alone. */
  const slow = allAt(fresh, (c) => (c === order[5] ? at(30, 99) : at(40, 99)));
  chk(L.unlockStep(slow, order, T, NOW).added === null, "the newest letter at 30 wpm holds the next letter back");
  const slowOld = allAt(fresh, (c) => (c === order[2] ? at(30, 99) : at(40, 99)));
  chk(L.unlockStep(slowOld, order, T, NOW).added === order[6], "an older letter at 30 wpm does not: its accuracy is enough");
  {
    /* The hold: a letter that was ready stays so at 90% confidence. */
    const dip = allAt(fresh, (c) => (c === order[5] ? at(32, 99) : at(40, 99)));
    chk(L.unlockStep(dip, order, T, NOW).added === null, "the newest letter at 32 of 35 wpm, never ready, holds it back");
    chk(L.unlockStep({ ...dip, ok: dip.open }, order, T, NOW).added === order[6], `but once ready it stays so at ${L.READY_HOLD * 100}% confidence (32 of 35 wpm)`);
    const fell = allAt(fresh, (c) => (c === order[5] ? at(30, 99) : at(40, 99)));
    chk(L.unlockStep({ ...fell, ok: fell.open }, order, T, NOW).added === null, "and falls back under it (30 of 35 wpm)");
  }
  chk(L.focusLetter(slowOld, T) === order[2], "the slow older letter is still the focus letter", L.focusLetter(slowOld, T));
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

console.log("\n## J. The stages after the letters (release 32)");
{
  const { keyCellFor } = await import("../src/assets/js/engine/layouts.js");
  const en = L.letterOrder(load("en-1k"), "qwerty");
  const k = L.stageKeys(en, "qwerty", "en");
  chk(k.capitals.join("") === en.join("").toUpperCase() && k.punctuation.slice(0, 4).join("") === ",.'?" && k.numbers.length === 10 && k.numbers[0] === "4" && k.symbols.includes("@") && k.symbols.includes("#") && !k.symbols.some((c) => /[\p{L}\p{Nd}]/u.test(c) || L.PUNCT.includes(c)),
    "QWERTY: the capitals in the letters' order, the marks the most used first, the digits from the index finger outward, then the other signs", JSON.stringify(k));
  const ar = L.stageKeys(L.letterOrder(load("ar-1k"), "arabic"), "arabic", "ar");
  const fa = L.stageKeys(L.letterOrder(load("fa-1k"), "persian"), "persian", "fa");
  const he = L.stageKeys(L.letterOrder(load("he-1k"), "hebrew"), "hebrew", "he");
  const fr = L.stageKeys(L.letterOrder(load("fr-1k"), "azerty"), "azerty", "fr");
  chk(!ar.capitals.length && !he.capitals.length && ar.punctuation.includes("،") && ar.punctuation.includes("؟") && !ar.punctuation.includes(",") && !ar.punctuation.includes("?") && fa.numbers.join("").length === 10 && /^[۰-۹]+$/.test(fa.numbers.join("")),
    "Arabic and Hebrew have no capitals; the Arabic layout's comma and question mark stand for the Latin ones; the Persian layout's digits are its own", JSON.stringify({ ar: ar.punctuation, fa: fa.numbers }));
  chk(!fr.capitals.includes("É") && fr.capitals.includes("E"), "only a capital the layout has a key for (É on AZERTY needs Caps Lock)", fr.capitals.join(""));
  chk(L.stagesOn({}).join(" ") === "capitals punctuation numbers symbols" && L.stagesOn({ lettersPunctuation: false, lettersSymbols: false }).join(" ") === "capitals numbers", "every stage starts on, and each switches off on its own");
  /* Every key of every stage has a key on its layout, for each
     layout's training language. */
  const { LAYOUT_LIST } = await import("../src/assets/js/engine/layouts.js");
  const off = [];
  for (const lay of LAYOUT_LIST) {
    const t = L.trainingList("en-1k", lay.id);
    const lets = L.letterOrder(load(L.orderListFor(t.lang)), lay.id);
    const ks = L.stageKeys(lets, lay.id, t.lang);
    const kb = L.trainingLayout(lay.id);
    for (const s of L.STAGES) for (const c of ks[s]) if (!keyCellFor(c, kb) || L.keyStage(c) !== s) off.push(`${lay.id} ${s} ${c}`);
    /* (The Lithuanian layout's digits are on AltGr, which the tables
       leave out, so its numbers stage has no keys and is passed over.) */
    if (!ks.punctuation.length) off.push(`${lay.id}: no marks`);
  }
  chk(!off.length, `on all ${LAYOUT_LIST.length} layouts, every stage's keys are on the layout and of that stage`, off.slice(0, 8).join("; "));
  /* The unlock rule goes on into the stages, a stage switched off is
     passed over and kept. */
  const full = L.trainingOrder(en, k);
  const noCaps = L.trainingOrder(en, k, ["punctuation", "numbers", "symbols"]);
  const allLetters = { open: en.join(""), keys: Object.fromEntries(en.map((c) => [c, at(40, 99)])), at: NOW };
  chk(L.unlockStep(allLetters, full, T, NOW).added === "E" && L.unlockStep(allLetters, noCaps, T, NOW).added === ",", "with every letter ready, the first capital unlocks, or with capitals off the first mark");
  chk(L.unlockStep(allLetters, en, T, NOW).added === null, "with every stage off, nothing opens past the letters");
  const withCaps = { ...allLetters, open: en.join("") + "ET", keys: { ...allLetters.keys, E: at(10, 99) } };
  const kept = L.cleanProgress(withCaps, noCaps, NOW, full);
  chk(kept.open.endsWith("ET") && L.focusLetter(kept, T, noCaps) !== "E" && L.unlockStep({ ...kept }, noCaps, T, NOW).added === ",", "a stage switched off keeps its open keys, but its slow capital neither holds back the next key nor is the focus", JSON.stringify({ open: kept.open.slice(-4), focus: L.focusLetter(kept, T, noCaps) }));
  chk(L.cleanProgress(withCaps, noCaps, NOW).open.endsWith("ET") === false, "(without the whole order, a record would lose them: the pages pass it)");
  const run = L.applyRun({ ...allLetters, open: en.join("") + "E" }, Array.from({ length: 30 }, () => ({ ch: "E", ok: true, ms: 300 })), full, T, NOW);
  chk(run.rec.keys.E && run.rec.keys.E[0] === 30 && (!run.rec.keys.e || run.rec.keys.e[0] === allLetters.keys.e[0]), "a capital's presses count for the capital once it is a key of its own");
  /* The focus key is in every word, at every stage, in every language
     with capitals, marks and digits, through the word filter. */
  const bad = [];
  let words = 0;
  const cases = [["en", "qwerty"], ["de", "qwertz"], ["fr", "azerty"], ["es", "spanish"], ["tr", "turkish-f"], ["ru", "russian"], ["el", "greek"], ["ar", "arabic"], ["fa", "persian"], ["ur", "urdu"], ["he", "hebrew"], ["en", "dvorak"], ["pl", "polish"]];
  for (const [lang, lay] of cases) {
    const list = load(L.orderListFor(lang));
    const lets = L.letterOrder(list, lay);
    const ks = L.stageKeys(lets, lay, lang);
    const order = L.trainingOrder(lets, ks);
    const model = L.wordModel(list);
    const set = lang === "en" ? null : BLOCKED_BY_LANG[lang];
    const blocked = (w) => isBlocked(w, set);
    const rng = mulberry32(lang.charCodeAt(0) * 7 + lay.length);
    for (const s of L.STAGES) {
      const keys = ks[s];
      for (const focus of [keys[0], keys[Math.floor(keys.length / 2)], keys[keys.length - 1]].filter(Boolean)) {
        const open = order.slice(0, order.indexOf(focus) + 1);
        const openSet = new Set(open);
        const out = L.makeWords(model, open.join(""), focus, 30, { rng, blocked, lang });
        words += out.length;
        /* A mark or a sign is on every other word, the first, the third
           and so on (the owner's answer of 14 November 2026); any other
           focus key on every word. */
        const half = s === "punctuation" || s === "symbols";
        const miss = out.filter((w, i) => (!half || i % 2 === 0) && !w.includes(focus));
        const few = half && out.filter((w) => w.includes(focus)).length < out.length / 2;
        const locked = out.filter((w) => [...w].some((c) => !openSet.has(c)));
        const capOff = s === "capitals" ? out.filter((w) => !w.startsWith(focus)) : [];
        const dirty = out.filter((w) => w.split(/[^\p{L}]+/u).some((p) => p && blocked(p.toLocaleLowerCase(lang))));
        if (out.length !== 30 || miss.length || few || locked.length || capOff.length || dirty.length) bad.push(`${lang} ${lay} ${focus}: ${miss.length} without, ${locked.length} locked (${locked.slice(0, 2).join(" ")}), ${capOff.length} not starting with it, ${dirty.length} filtered`);
      }
    }
  }
  chk(!bad.length, `in thirteen languages and layouts, at each stage, every word holds the focus key (a mark or a sign every other word, at least half of them), no word a locked key, a capital starts its word, and nothing the filter removes (${words} words)`, bad.slice(0, 5).join("; "));
  const sample = L.makeWords(L.wordModel(load("en-1k")), full.slice(0, full.indexOf("(") + 1).join(""), "(", 12, { rng: mulberry32(4), lang: "en" });
  chk(sample.every((w, i) => i % 2 || w.startsWith("(")), "a mark that opens a pair opens every other word (its partner closes it once unlocked)", sample.join(" "));
  const again = L.makeWords(L.wordModel(load("en-1k")), full.slice(0, full.indexOf("(") + 1).join(""), "(", 12, { rng: mulberry32(4), lang: "en" });
  chk(again.join(" ") === sample.join(" "), "the same run is drawn the same way again");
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
    const b = document.getElementById("tt-mode-pick");
    return { checked: !document.querySelector('#tt-mode-bar [data-mode="letters"]') && b && b.offsetParent && document.getElementById("tt-mode-pick-name").textContent === "Letter practice" ? "true" : "false", list: !document.getElementById("tt-wordlist-pick").hidden, summary: document.getElementById("tt-mode-summary-text").textContent };
  });
  /* The mode bar's choices are names without tips since the quiet
     redesign (plans/quiet.md, decision 3); that letters is chosen from Learn
     (release 192) is said in the guide. */
  bar.guide = await p.evaluate(async () => /Letter practice<\/a> and <a [^>]*>Adaptive practice<\/a> are chosen from Learn/.test(await (await fetch("/guide/")).text()));
  chk(bar.checked === "true" && bar.guide && bar.list && bar.summary === "Letters", "the mode button names Letter practice (no Letters button in the bar), with the word list beside it, and the guide says it is chosen from Learn", JSON.stringify(bar));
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
  chk(cap.hidden === "true" && /^Unlocked letters: .+\. Focus letter: .+\. \d+ letters still locked\.$/.test(cap.said) && /newest unlocked letter reaches 25 wpm and every unlocked letter 95% accuracy/.test(cap.rule), "the strip is drawn for the eye, said in words for a screen reader, with the rule", `${cap.said} | ${cap.rule}`);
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
    /* Release 201 (the owner's approval of 28 November 2026): the block is a title, the letters and one short line; what the "Each letter" toggle held, and the old lines, are the Letters row of More about this run. */
    const row = document.getElementById("results-letters-row");
    return s && row ? { line: row.querySelector("#tt-letters-next").textContent, short: s.querySelector("#tt-letters-line").textContent, title: s.querySelector("#tt-letters-title").textContent, cols: getComputedStyle(s.querySelector(".letter-strip")).gridTemplateColumns.split(" ").length, summary: (row.querySelector("#tt-letters-summary") || {}).textContent || "", next: ((document.querySelector(".results__actions .btn--primary .results__btn-label") || {}).textContent || "").trim(), keys: s.querySelectorAll(".letter-strip__key").length, rows: row.querySelectorAll("tbody tr").length, link: !!row.querySelector('a[href="/settings/#letters"]'), toggle: !!s.querySelector("details"), centered: getComputedStyle(s).alignItems === "center" } : null;
  });
  chk(!!card && /^(Gained confidence: .+\.|No letter gained confidence this time\.)( \d+ letters? (is|are) still under the target before . unlocks\.( Next letter in about \d+ lessons?\.)?| Every unlocked letter is at the target: . unlocks next\.)?$/.test(card.summary), "the card sums up the lesson: what gained, how many letters stand before the next, and, after five lessons, about how many lessons away it is (release 40, P9)", card && card.summary);
  chk(!!card && card.next === "Next lesson", "and its first button is Next lesson", card && card.next);
  chk(!!card && card.keys === 26 && card.cols === 13 && /^(Your letters|New letter: .)$/.test(card.title) && /^. is in every (other )?word until it catches up\.$/.test(card.short) && !card.toggle && card.centered, "the block: its title, all 26 letters in two rows of 13, one short line, no Each letter toggle", JSON.stringify(card));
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
  const unlocked = await p.evaluate(() => { const s = document.getElementById("tt-letters-card"); return s && { added: s.dataset.added, line: document.querySelector("#results-letters-row #tt-letters-next").textContent, title: s.querySelector("#tt-letters-title").textContent }; });
  pr = await prof();
  chk(unlocked && unlocked.added && /^New letter unlocked: /.test(unlocked.line) && unlocked.title === `New letter: ${unlocked.added}` && [...pr.letters["en:qwerty"].open].length === 7, "with every letter at target, the run unlocks the seventh and the card says so", JSON.stringify(unlocked));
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
    chk(/^7 of \d+ letters unlocked; the focus letter is .\. . unlocks when the newest unlocked letter reaches 25\.00 wpm and every unlocked letter 95% accuracy\. A lesson lasts about 45 seconds\.$/.test(v.status) && v.start === "/practice/?mode=letters", "it says where the letters stand and how long a lesson lasts, and Start training opens one", v.status);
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
  chk(st.wpm === "25" && st.acc === "95" && /English on QWERTY \(US\): 7 of \d+ letters unlocked/.test(st.status), "Settings shows the target and the progress for the list and layout", JSON.stringify(st));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.preferences.speedUnit = "cpm"; return x; }); });
  await p.reload({ waitUntil: "domcontentloaded" });
  await p.waitForFunction(() => document.getElementById("pref-lettersWpm").value === "125", null, { timeout: 15000 }).catch(() => {});
  const cpm = await p.evaluate(() => document.getElementById("pref-lettersWpm").value);
  await p.fill("#pref-lettersWpm", "200");
  await p.dispatchEvent("#pref-lettersWpm", "change");
  await p.selectOption("#pref-lettersAcc", "98");
  pr = await prof();
  chk(cpm === "125" && pr.preferences.lettersWpm === 40 && pr.preferences.lettersAcc === 98, "the target is typed in the speed unit (125 cpm is 25 wpm) and kept in wpm", JSON.stringify({ cpm, wpm: pr.preferences.lettersWpm, acc: pr.preferences.lettersAcc }));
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
  /* The stages after the letters: one grouped list of four switches,
     labels only, each on at first. */
  const stages = await p.evaluate(() => {
    const g = document.getElementById("letters-stages");
    return g && {
      title: (g.querySelector(".glist__title") || {}).textContent || "",
      labels: [...g.querySelectorAll(".glist__label")].map((e) => e.textContent.trim()),
      on: [...g.querySelectorAll("input[type=checkbox]")].map((e) => e.checked),
      hints: g.querySelectorAll(".glist__hint, .settings__hint, .field__hint").length,
    };
  });
  chk(!!stages && stages.title === "After the letters" && stages.labels.join(" ") === "Capitals Punctuation Numbers Symbols" && stages.on.every(Boolean) && stages.on.length === 4 && !stages.hints, "After the letters: four switches, labels only, each on", JSON.stringify(stages));
  await p.evaluate(() => { const b = document.getElementById("pref-lettersPunctuation"); b.closest("label").click(); });
  await p.waitForTimeout(300);
  pr = await prof();
  chk(pr.preferences.lettersPunctuation === false && pr.preferences.lettersCapitals !== false, "a stage switched off is kept in the preferences, alone", JSON.stringify({ c: pr.preferences.lettersCapitals, p: pr.preferences.lettersPunctuation }));
  await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { delete x.preferences.lettersPunctuation; return x; }); });

  console.log("\n## K. Every layout, and the stages (release 32)");
  {
    /* The Arabic layout with an English list: Arabic letters, right to
       left, and the line says why. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.settings.layout = "arabic"; return x; }); });
    await p.goto(B + "/practice/?mode=letters&lang=en-1k", { waitUntil: "domcontentloaded" });
    await ready();
    const ar = await p.evaluate(() => ({ dir: document.getElementById("tt-text").getAttribute("dir"), note: (document.querySelector("#tt-caption .tt-letters-list") || {}).textContent || "", strip: (document.querySelector("#tt-caption .letter-strip") || {}).getAttribute && document.querySelector("#tt-caption .letter-strip").getAttribute("dir") }));
    const arText = await textNow();
    chk(/^[\p{Script=Arabic} ]+$/u.test(arText.trim()) && ar.dir === "rtl" && ar.strip === "rtl" && ar.note === "This layout does not type English, so this run is in Arabic.", "the Arabic layout with an English list trains in Arabic, right to left, and says so", JSON.stringify({ ...ar, text: arText.slice(0, 40) }));
    await typeAll();
    pr = await prof();
    chk(!!(pr.letters && pr.letters["ar:arabic"]) && [...pr.letters["ar:arabic"].open].every((c) => /\p{Script=Arabic}/u.test(c)), "and keeps its progress as Arabic on the Arabic layout", Object.keys(pr.letters || {}).join(" "));
    await p.goto(B + "/lessons/?view=training", { waitUntil: "load" });
    await p.waitForFunction(() => /unlocked/.test(document.getElementById("train-status").textContent), null, { timeout: 10000 }).catch(() => {});
    const lst = await p.evaluate(() => ({ status: document.getElementById("train-status").textContent, keys: [...document.querySelectorAll("#train-map .train-key--open .train-key__ch, #train-map .train-key--focus .train-key__ch")].map((e) => e.textContent).join("") }));
    chk(/This layout does not type English, so Training is in Arabic\.$/.test(lst.status) && /^\p{Script=Arabic}{6,}$/u.test(lst.keys), "Training's page draws the Arabic letters and says why", JSON.stringify(lst));
    /* Past the letters: every letter open and ready, the first capital
       open and the focus; every word starts with it. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((x) => { x.settings.layout = "qwerty"; return x; }); });
    const enOrder = L.letterOrder(load("en-1k"), "qwerty");
    const cap = enOrder[0].toUpperCase();
    await p.evaluate(async ({ open, ready }) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((x) => { x.letters = { ...(x.letters || {}), "en:qwerty": { open, keys: Object.fromEntries([...ready].map((c) => [c, [60, 0, 60, 60 * 200]])), at: new Date().toISOString() } }; return x; });
    }, { open: enOrder.join("") + cap, ready: enOrder.join("") });
    await p.goto(B + "/practice/?mode=letters&lang=en-1k", { waitUntil: "domcontentloaded" });
    await ready();
    const capText = (await textNow()).trim().split(/\s+/);
    const capCap = await p.evaluate(() => ({ keys: [...document.querySelectorAll("#tt-caption .letter-strip__key")].map((k) => k.textContent), said: (document.querySelector("#tt-caption .sr-only") || {}).textContent || "" }));
    chk(capText.length >= 10 && capText.every((w) => w.startsWith(cap)) && capCap.keys.length === 26 && capCap.keys[0] === cap && /^Unlocked capitals: .+\. Focus capital: .+\. 25 capitals still locked\.$/.test(capCap.said), `past the letters, the capitals: every word starts with ${cap}, and the strip shows the capitals`, JSON.stringify({ words: capText.slice(0, 8), ...capCap }));
    await typeAll();
    const capCard = await p.evaluate(() => { const s = document.getElementById("tt-letters-card"); return s && { title: s.querySelector("#tt-letters-title").textContent, line: document.querySelector("#results-letters-row #tt-letters-next").textContent }; });
    pr = await prof();
    chk(!!capCard && ((capCard.title === "Your capitals" && /^Next key: [A-Z]\./.test(capCard.line)) || (/^New key: [A-Z]$/.test(capCard.title) && /^New key unlocked: [A-Z]\. It is the focus key/.test(capCard.line))) && pr.letters["en:qwerty"].keys[cap] && pr.letters["en:qwerty"].keys[cap][0] >= 10, "the card speaks of capitals, and the capital's presses are its own", JSON.stringify(capCard));
  }
  chk(!errs.length, "no page errors", errs.join(" | "));
  await browser.close();
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
