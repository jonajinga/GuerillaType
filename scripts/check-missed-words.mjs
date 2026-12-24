#!/usr/bin/env node
/* check-missed-words: release 53, words everyone misses (plans/social.md,
   section 6; plans/boards.md, "Release 53"; engine/missed-words.js,
   engine/site-totals.js, the Worker's src/totals, pages/practice-boot.js,
   pages/drills-boot.js, today.js). The account service's side is also
   tested in workers/api/test/totals.test.ts.

   Node:
     A. The record: a finished timed or word test may name one word, and
        nothing else gains a field; the service takes it only there.
     B. The run's word: the word of the text with the most wrong keys,
        the earlier on a tie, only a word of the run's list.
     C. No word outside the site's lists enters the counts: the service's
        check against the real lists (engine/ranked-words) and the real
        word filter, a book's word, a code list and a quote refused, and
        no word the filter blocks ever counted, in any language.
     D. From a word's first miss (the owner, 22 November 2026): a word
        missed once or twice is in the drill and can be the word of the
        day; under 20 missed words, no drill and no word.
     E. The page asks once, without credentials or referrer, takes only
        a whole answer, and asks nothing without the service.
     F. The rules in the code.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     G. Accounts off: no row on Drills or Today, nothing asked, and a run
        with a mistake sends nothing.
     H. Accounts on: with an answer, Drills shows the row in English and
        counts it, Today shows the word and says which day, and the drill
        types the week's words; with no answer neither row shows, the
        count is as before, and the drill says why and types common
        words; a word test with one mistake sends the word, a word of
        the list.

   Usage: node scripts/check-missed-words.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-missed-words.mjs */

import { readFileSync } from "node:fs";
import { makeRecord, recordRows } from "../src/assets/js/engine/site-totals.js";
import {
  MIN_MISSES, DRILL_WORDS, isMissWord, listLanguage, runMissedWord, wordIndex, missedWordOf,
  weekStart, drillDays, everyoneOf, readAnswer, everyoneWords, hardestLine, personLanguage,
} from "../src/assets/js/engine/missed-words.js";
import { isBlocked } from "../src/assets/js/engine/wordfilter.js";
import { BLOCKED_BY_LANG } from "../src/assets/js/engine/wordfilter-langs.js";
import ALL_WORDS from "../src/assets/js/engine/ranked-words/all.js";
import { RANKED_WORDS } from "../src/assets/js/engine/ranked-words.js";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");

/* The service's lists and filter, built as workers/api/src/totals/lists.ts
   builds them. */
const LISTS = new Map([["en", wordIndex(RANKED_WORDS)], ...Object.entries(ALL_WORDS).map(([l, w]) => [l, wordIndex(w)])]);
const blocked = (w, lang) => (lang === "en" ? isBlocked(w) : isBlocked(w, BLOCKED_BY_LANG[lang] || new Set()));

const RUN = { outcome: "done", mode: "words", lang: "en-1k", layout: "qwerty", chars: 312, keys: 330, seconds: 61.4, wpm: 61.2, acc: 97.4 };

console.log("\n## A. The record names one word, and only on a timed or word test");
{
  const rec = makeRecord({ ...RUN, miss: "because" });
  chk(rec.v === "because" && JSON.stringify(Object.keys(rec).sort()) === JSON.stringify(["a", "c", "k", "l", "m", "o", "s", "v", "w", "x"]), "a word test adds v and nothing else", JSON.stringify(rec));
  chk(makeRecord({ ...RUN, mode: "time", miss: "because" }).v === "because", "so does a timed test");
  chk(!("v" in makeRecord(RUN)) && !("v" in makeRecord({ ...RUN, miss: null })), "a run with no missed word has none");
  chk(!("v" in makeRecord({ ...RUN, mode: "quote", miss: "because" })) && !("v" in makeRecord({ ...RUN, mode: "drill", miss: "because" })), "a quote or a drill names no word");
  chk(!("v" in makeRecord({ ...RUN, outcome: "early", miss: "because" })) && JSON.stringify(makeRecord({ outcome: "restart", miss: "because" })) === '{"o":"restart"}', "a run ended early, or a restart, names no word");
  chk(!("v" in makeRecord({ ...RUN, miss: "two words" })) && !("v" in makeRecord({ ...RUN, miss: "a" })) && !("v" in makeRecord({ ...RUN, miss: "x".repeat(33) })) && !("v" in makeRecord({ ...RUN, miss: { w: "because" } })),
    "only one word of 2 to 32 letters");
  const rows = recordRows(rec);
  chk(Array.isArray(rows) && rows.length === 10 && JSON.stringify(rows) === JSON.stringify(recordRows(makeRecord(RUN))), "the record with a word is taken, and the day's counters are the same nine and time typed (release 311)", JSON.stringify(rows));
  chk(recordRows({ ...rec, m: "quote" }) === null && recordRows({ ...rec, o: "early" }) === null && recordRows({ ...rec, v: "two words" }) === null && recordRows({ ...rec, v: 7 }) === null, "the service refuses a word on any other run, or one that is not a word");
}

console.log("\n## B. The run's word");
{
  const t = "the cat sat. on the mat";
  const at = (w, k = 0) => t.indexOf(w) + k;
  chk(runMissedWord(t, [at("sat"), at("sat", 1), at("mat")]) === "sat", "the word with the most wrong keys");
  chk(runMissedWord(t, [at("cat"), at("mat")]) === "cat", "on a tie, the earlier word");
  chk(runMissedWord(t, [at("sat", 3)]) === "sat", "a wrong key on its period is the word's, the period gone");
  chk(runMissedWord(t, [at("cat", 3)]) === "cat", "a wrong key on the space after a word is that word's");
  chk(runMissedWord(t, [at("cat"), at("cat", 1), at("mat")], (w) => w !== "cat") === "mat", "a word the list does not hold is passed over");
  chk(runMissedWord(t, []) === null && runMissedWord("", [0]) === null && runMissedWord(t, [999, -1, "x"]) === null, "nothing missed, nothing named");
  chk(runMissedWord("I am here", [0]) === null, "a word of one letter is not named");
  chk(listLanguage("en-1k") === "en" && listLanguage("de-10k") === "de" && listLanguage("en-advanced") === null && listLanguage("code-js") === null && listLanguage("missed") === null && listLanguage("own-abc") === null,
    "only the site's frequency lists have a language");
  chk(personLanguage({ language: "fr-1k" }) === "fr" && personLanguage({}) === "en" && personLanguage(null) === "en" && personLanguage({ language: "code-py" }) === null, "the person's language is their word list's, English 1k by default");
}

console.log("\n## C. No word outside the site's lists enters the counts");
{
  const rec = (v, o = {}) => makeRecord({ ...RUN, miss: v, ...o });
  chk(JSON.stringify(missedWordOf(rec("because"), LISTS, blocked)) === '["en","because"]', "a word of the English list counts, for English");
  chk(missedWordOf(rec("Because"), LISTS, blocked)?.[1] === "because", "in the list's own form");
  chk(missedWordOf(rec("Pinocchio"), LISTS, blocked) === null && missedWordOf(rec("Gepetto"), LISTS, blocked) === null, "a word of a book is not counted");
  chk(missedWordOf(rec("because", { lang: "code-js" }), LISTS, blocked) === null && missedWordOf(rec("because", { lang: "english" }), LISTS, blocked) === null && missedWordOf(rec("because", { lang: "xx-1k" }), LISTS, blocked) === null,
    "a list of no language, or of a language the site has no list for, counts nothing");
  chk(missedWordOf({ ...rec("because"), m: "quote" }, LISTS, blocked) === null && missedWordOf({ ...rec("because"), o: "early" }, LISTS, blocked) === null, "a quote, or a run ended early, counts nothing");
  const de = [...LISTS.get("de").values()].find((w) => w.length > 3);
  chk(de && JSON.stringify(missedWordOf(rec(de, { lang: "de-1k" }), LISTS, blocked)) === JSON.stringify(["de", de]) && missedWordOf(rec(de, { lang: "en-1k" }), LISTS, blocked)?.[0] !== "de",
    "each language by its own list", de);
  /* The filter: a list that held a blocked word would still not count it. */
  const fake = new Map([["en", wordIndex(["shit", "table"])], ["es", wordIndex(["mierda", "mesa"])]]);
  chk(missedWordOf(rec("shit"), fake, blocked) === null && missedWordOf(rec("table"), fake, blocked)?.[1] === "table", "the word filter applies, in English");
  chk(missedWordOf(rec("mierda", { lang: "es-1k" }), fake, blocked) === null && missedWordOf(rec("mesa", { lang: "es-1k" }), fake, blocked)?.[1] === "mesa", "and in another language, by its own list");
  chk(missedWordOf(rec("table"), fake, null) === null, "with no filter, nothing counts");
  /* Every word of every list: what counts is a word of that list that
     the filter lets through. */
  const leak = [];
  let counted = 0;
  for (const [lang, idx] of LISTS) {
    for (const w of idx.values()) {
      const got = missedWordOf(rec(w, { lang: `${lang}-1k` }), LISTS, blocked);
      if (got) counted++;
      if (got && (blocked(w, lang) || got[0] !== lang || got[1] !== w)) leak.push(`${lang}:${w}`);
    }
  }
  chk(LISTS.size >= 30 && counted > 30000 && !leak.length, `every word of the ${LISTS.size} lists: only the list's own, filtered words count (${counted.toLocaleString("en-US")})`, leak.slice(0, 5).join(" "));
}

console.log("\n## D. From a word's first miss");
{
  chk(MIN_MISSES === 1 && DRILL_WORDS === 20, "a word counts from one miss, and a drill is 20 words");
  const words = (n, misses = 1) => Array.from({ length: n }, (_, i) => ({ word: `word${String.fromCharCode(97 + (i % 26))}${String.fromCharCode(97 + Math.floor(i / 26))}`, n: misses + n - i }));
  chk(everyoneOf({ week: words(19) }).words === null, "19 missed words: no drill");
  const twenty = everyoneOf({ week: words(20), today: [{ word: "because", n: 1 }] });
  chk(twenty.words && twenty.words.length === 20 && twenty.words[0] === words(20)[0].word && twenty.hardest === "because" && twenty.when === "today", "20 words: the drill, most missed first, and today's word", JSON.stringify(twenty));
  const ones = everyoneOf({ week: [...words(19, 5), { word: "under", n: 1 }] });
  chk(ones.words && ones.words.length === 20 && ones.words[19] === "under", "a word missed once is one of the 20", JSON.stringify(ones.words));
  const twos = everyoneOf({ week: words(20).map((r, i) => ({ ...r, n: i < 10 ? 2 : 1 })) });
  chk(twos.words && twos.words.length === 20, "20 words missed once or twice: the drill");
  chk(everyoneOf({ week: [...words(19), { word: "under", n: 0 }] }).words === null, "a word missed in no run is not one");
  const none = everyoneOf({ week: words(19), today: [{ word: "because", n: 50 }] });
  chk(none.words === null && none.hardest === null, "no drill, no word of the day (53.4)");
  const early = everyoneOf({ week: words(20), today: [], yesterday: [{ word: "people", n: 1 }] });
  chk(early.hardest === "people" && early.when === "yesterday", "early in the day, yesterday's word, and the answer says so (53.5)", JSON.stringify(early));
  chk(everyoneOf({ week: words(20), today: [], yesterday: [] }).hardest === null, "no word missed on either day: none");
  const filtered = everyoneOf({ week: [...words(20), { word: "zzz", n: 999 }], today: [{ word: "zzz", n: 999 }] }, (w) => w !== "zzz");
  chk(!filtered.words.includes("zzz") && filtered.hardest === null, "the filter and the list apply to the drill and the word");
  /* Weeks start on Monday, UTC; the drill is last week's. */
  chk(weekStart("2026-11-16") === "2026-11-16" && weekStart("2026-11-22") === "2026-11-16" && weekStart("2026-11-15") === "2026-11-09", "weeks start on Monday");
  const d = drillDays("2026-11-18");
  chk(d.week === "2026-11-16" && d.from === "2026-11-09" && d.to === "2026-11-15", "this week's drill is made of last week, Monday to Sunday", JSON.stringify(d));
  chk(JSON.stringify(drillDays("2026-01-01")) === JSON.stringify({ week: "2025-12-29", from: "2025-12-22", to: "2025-12-28" }), "across a year");
}

console.log("\n## E. The page asks once, and takes only a whole answer");
{
  const W20 = [...LISTS.get("en").values()].filter((w) => w.length > 2).slice(0, 20);
  const fake = (answer, o = {}) => {
    const sent = [];
    return {
      sent,
      document: { querySelector: () => (o.noApi ? null : { getAttribute: () => o.api || "https://api.example" }) },
      fetch: (url, init) => {
        sent.push({ url, init });
        if (answer === "fail") return Promise.reject(new Error("offline"));
        return Promise.resolve({ ok: answer !== 500, json: () => Promise.resolve(answer) });
      },
    };
  };
  const w = fake({ lang: "en", words: W20, hardest: "because", when: "today" });
  const got = await everyoneWords("en", { win: w });
  chk(got && got.words.length === 20 && got.hardest === "because", "a whole answer is taken", JSON.stringify(got));
  chk(w.sent[0].url === "https://api.example/totals/words/en" && w.sent[0].init.credentials === "omit" && w.sent[0].init.referrerPolicy === "no-referrer", "asked by the language alone, without credentials or referrer", JSON.stringify(w.sent[0]));
  await everyoneWords("en", { win: w });
  chk(w.sent.length === 1, "once a language for each page visit");
  chk(await everyoneWords("en", { win: fake({ words: W20.slice(0, 19) }, { api: "https://b.example" }) }) === null, "19 words is no answer");
  chk(await everyoneWords("en", { win: fake({ words: [...W20.slice(0, 19), "two words"] }, { api: "https://c.example" }) }) === null, "a word that is not one spoils the answer");
  chk(await everyoneWords("en", { win: fake({ words: null, hardest: null }, { api: "https://d.example" }) }) === null, "no drill, nothing");
  chk(await everyoneWords("en", { win: fake("fail", { api: "https://e.example" }) }) === null && await everyoneWords("en", { win: fake(500, { api: "https://f.example" }) }) === null, "no answer, or an error, gives nothing and no error");
  const off = fake({ words: W20 }, { noApi: true });
  chk(await everyoneWords("en", { win: off }) === null && off.sent.length === 0, "a build without accounts asks nothing");
  const none = fake({ words: W20 }, { api: "https://g.example" });
  chk(await everyoneWords(null, { win: none }) === null && none.sent.length === 0, "a word list of no language asks nothing");
  chk(readAnswer({ words: W20, hardest: "because", when: "tomorrow" }).hardest === null && readAnswer({ words: W20, hardest: "two words", when: "today" }).hardest === null, "a word of the day without its day, or not a word, is left out");
  chk(readAnswer({ words: [...W20.slice(0, 19), W20[0]] }) === null, "the same word twice is no answer");
  chk(JSON.stringify(hardestLine({ hardest: "because", when: "today" })) === '["Hardest word today","because"]' && JSON.stringify(hardestLine({ hardest: "people", when: "yesterday" })) === '["Hardest word yesterday","people"]' && hardestLine({ hardest: null }) === null && hardestLine(null) === null,
    "Today says which day the word is of");
  chk(isMissWord("don't") && isMissWord("Straße") && !isMissWord("-ab") && !isMissWord("ab1"), "a word is letters, with an apostrophe or hyphen inside");
}

console.log("\n## F. The rules in the code");
{
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/miss: whole \? runMissed\(result\) : null,/.test(boot), "the record names a word only for a whole run with no modifiers");
  chk(/function runMissed\(result\) \{\s*if \(state\.mode !== "time" && state\.mode !== "words"\) return null;\s*const id = state\.language;\s*if \(!listLanguage\(id\) \|\| isOwnList\(id\)\) return null;/.test(boot)
    && /return runMissedWord\(result\.target, result\.erroredCursors, \(w\) => words\.has\(w\)\);/.test(boot), "on a timed or word test of a site frequency list, never your own, only a word of that list");
  chk(/recipe\.family === "everyone"/.test(boot) && /await lettersBlocked\(lang\)/.test(boot), "the drill takes the week's words through the word filter in their language");
  const tpl = read("src/_includes/partials/drill-list.njk");
  chk(/data-id="everyone-missed" data-everyone [^>]*hidden>/.test(tpl) && /\{%- if everyone %\}/.test(tpl), "the drill's row is hidden until the answer");
  chk(/dl\.rows\(L, site\.accounts\.enabled\)/.test(read("src/drills.njk")) && !/everyone/.test(read("src/drills-language.njk")), "only on /drills/, and only with accounts");
  const today = read("src/today.njk");
  chk(/\{%- if site\.accounts\.enabled %\}\s*<div class="glist ap-rows today-everyone">[\s\S]*?<li id="today-hardest" hidden>[\s\S]*?\{%- endif %\}/.test(today) && today.split('id="today-hardest"').length === 2, "Today's row is in the build with accounts only, in the group With everyone, hidden until the answer");
  const drills = read("src/assets/js/pages/drills-boot.js");
  chk(/skip: \(r\) => \(r\.el === everyoneRow && !everyone\)/.test(drills), "Drills leaves the row out of the list and its count until the answer");
  const routes = read("workers/api/src/totals/routes.ts");
  chk(/missedWordOf\(rec, siteLists\(\), blocked\)/.test(routes) && /if \(!isLang\(lang\) \|\| !lists\.has\(lang\)\)/.test(routes), "the service counts only through missedWordOf, against its lists");
  const lists = read("workers/api/src/totals/lists.ts");
  chk(/ranked-words\/all\.js/.test(lists) && /ranked-words\.js/.test(lists) && /BLOCKED_BY_LANG/.test(lists), "its lists are the site's own, with the word filter of each language");
  chk(/sweepMisses\(env\)/.test(read("workers/api/src/sweep.ts")), "and it keeps a day's misses for 15 days only");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const W20 = [...LISTS.get("en").values()].filter((w) => w.length > 2).slice(0, 20);
  async function page(answer, init = null) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    if (init) await ctx.addInitScript(init);
    const asked = [], sent = [];
    await ctx.route(/\/totals\/words\/[a-z]+$/, async (route) => {
      asked.push({ url: route.request().url(), cookie: (await route.request().allHeaders()).cookie || "" });
      if (answer === "fail") return route.abort();
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(answer) });
    });
    await ctx.route(/\/totals\/run$/, async (route) => {
      sent.push(route.request().postData());
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"ok":true}' });
    });
    await ctx.route(/\/totals\/pb$/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"pb":null}' }));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, asked, sent };
  }
  const drillsPage = async (p, due = false) => {
    await p.goto(`${B}/drills/`, { waitUntil: "load" });
    await p.waitForSelector("[data-lc][data-lc-ready]", { timeout: 10000 }).catch(() => {});
    await p.waitForTimeout(800);
    if (due) await p.waitForFunction(() => { const r = document.querySelector("[data-everyone]"); return r && r.offsetParent; }, null, { timeout: 8000 }).catch(() => {});
    return p.evaluate(() => {
      const row = document.querySelector("[data-everyone]");
      return { has: !!row, shown: !!(row && row.offsetParent), line: row ? row.querySelector("[data-everyone-line]").textContent : null, count: (document.querySelector("[data-lc-count]") || {}).textContent || "" };
    });
  };
  const todayPage = async (p, due = false) => {
    await p.goto(`${B}/today/`, { waitUntil: "load" });
    await p.waitForTimeout(1200);
    if (due) await p.waitForSelector("#today-hardest:not([hidden])", { timeout: 8000 }).catch(() => {});
    return p.evaluate(() => {
      const row = document.getElementById("today-hardest");
      return { has: !!row, shown: !!(row && !row.hidden && row.offsetParent), label: row ? row.querySelector("[data-hardest-label]").textContent : null, word: row ? row.querySelector("[data-hardest-word]").textContent : null };
    });
  };
  /* A word test of ten words, with one wrong key on the first letter of
     the first word of three letters or more. */
  async function typeWithMistake(p) {
    await p.goto(`${B}/practice/?mode=words&words=10`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    const t = await p.evaluate(() => { const x = window.__tt.target; return Array.isArray(x) ? x.join(" ") : String(x); });
    const words = t.split(" ");
    const k = words.findIndex((w) => /^\p{L}{3,}$/u.test(w));
    const at = words.slice(0, k).join(" ").length + (k > 0 ? 1 : 0);
    const wrong = t[at] === "z" ? "x" : "z";
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p.keyboard.type(t.slice(0, at), { delay: 80 });
    await p.keyboard.type(wrong, { delay: 80 });
    await p.keyboard.type(t.slice(at + 1), { delay: 80 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(900);
    return words[k];
  }
  const records = (sent) => sent.map((s) => { try { return JSON.parse(s); } catch { return {}; } }).filter((r) => r.o === "done");

  const probe = await browser.newPage();
  await probe.goto(`${B}/practice/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);
  const ANSWER = { lang: "en", week: "2026-11-16", words: W20, hardest: "because", when: "today" };

  if (!accounts) {
    console.log("\n## G. Accounts off");
    const { ctx, p, asked, sent } = await page(ANSWER);
    const d = await drillsPage(p);
    const t = await todayPage(p);
    chk(!d.has && !t.has, "no row on Drills or Today", JSON.stringify([d, t]));
    await typeWithMistake(p);
    chk(asked.length === 0 && sent.length === 0, "nothing is asked, and a run with a mistake sends nothing", JSON.stringify([asked.length, sent.length]));
    await ctx.close();
  } else {
    console.log("\n## H. Accounts on");
    let before = null;
    {
      const { ctx, p, asked } = await page("fail");
      const d = await drillsPage(p);
      const t = await todayPage(p);
      before = d.count;
      chk(d.has && !d.shown && t.has && !t.shown, "with no answer, neither row shows", JSON.stringify([d, t]));
      chk(asked.length >= 1 && asked.every((a) => /\/totals\/words\/en$/.test(a.url) && !a.cookie), "asked for English, the default list's language, with no cookie", JSON.stringify(asked));
      await p.goto(`${B}/practice/?mode=words&words=20&drill=everyone-missed`, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 }).catch(() => {});
      const target = await p.evaluate(() => { const x = window.__tt && window.__tt.target; return Array.isArray(x) ? x.join(" ") : String(x || ""); });
      chk(target.split(" ").length >= 20, "the drill without its words still types common words", target.slice(0, 80));
      await ctx.close();
    }
    {
      const { ctx, p } = await page(ANSWER);
      const d = await drillsPage(p, true);
      chk(d.shown && d.line === "This week's most mistyped words, in English.", "with an answer, Drills shows the row, in English", JSON.stringify(d));
      const n = (s) => Number((/^([\d,]+)/.exec(s || "") || [0, "0"])[1].replace(/,/g, ""));
      chk(n(d.count) === n(before) + 1, "and counts it", `${before} -> ${d.count}`);
      const t = await todayPage(p, true);
      chk(t.shown && t.label === "Hardest word today" && t.word === "because", "Today shows the hardest word of the day", JSON.stringify(t));
      await p.goto(`${B}/practice/?mode=words&words=20&drill=everyone-missed`, { waitUntil: "load" });
      await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 }).catch(() => {});
      const target = await p.evaluate(() => { const x = window.__tt && window.__tt.target; return Array.isArray(x) ? x.join(" ") : String(x || ""); });
      const tw = target.split(" ").filter(Boolean);
      chk(tw.length >= 20 && tw.every((w) => W20.includes(w)) && W20.every((w) => tw.includes(w)), "the drill types the week's 20 words, and only them", target.slice(0, 120));
      await ctx.close();
    }
    {
      const { ctx, p } = await page({ ...ANSWER, hardest: "people", when: "yesterday" });
      const t = await todayPage(p, true);
      chk(t.shown && t.label === "Hardest word yesterday" && t.word === "people", "early in the day, Today says the word is yesterday's", JSON.stringify(t));
      await ctx.close();
    }
    {
      const { ctx, p } = await page({ ...ANSWER, words: W20.slice(0, 19), hardest: null, when: null });
      const d = await drillsPage(p);
      const t = await todayPage(p);
      chk(!d.shown && !t.shown, "an answer of 19 words shows neither", JSON.stringify([d, t]));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page(ANSWER);
      const word = await typeWithMistake(p);
      const rec = records(sent)[0] || {};
      const list = await p.evaluate(async () => { const r = await fetch("/data/words/en-1k.json"); const j = await r.json(); return Array.isArray(j) ? j : j.words; });
      chk(rec.v === word && list.includes(rec.v), "a word test with one mistake names that word, a word of the list", JSON.stringify([word, rec]));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page(ANSWER, () => { try { localStorage.setItem("tt:count-visits", "0"); } catch {} });
      await typeWithMistake(p);
      chk(sent.length === 0, "with Count my visits off, nothing is sent", String(sent.length));
      await ctx.close();
    }
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks G and H are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
