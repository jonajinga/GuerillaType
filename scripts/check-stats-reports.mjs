#!/usr/bin/env node
/* check-stats-reports: the four reports of release 30 (plans/boards.md,
   "Release 30, Stats", S1 to S9): Errors, Habits, By kind of typing and
   Library (stats/reports-view.js, stats/reports-paint.js), and the wrong
   keys a run now keeps for them (engine/error-kinds.js).

   Node:
     A. Each wrong key is named by its kind, from hand-typed logs: a key
        beside the right one, a letter left out (and the keys it puts one
        place off counted once), a letter added, two swapped, one doubled,
        a wrong capital; with Stop on error, only what the keys say.
     B. What a run keeps: the halves on every run, the counts only with a
        wrong key, at most eight mistakes, characters only; an old run
        without them, or with a field of the wrong shape, is left out.
     C. Errors: kinds summed over the range's runs, most first, shares of
        every wrong key, Other last and only when there is one; early and
        late per 1,000 keys.
     D. Habits: speed by hour and by day, the fastest only with 3 runs and
        another to compare; sittings are runs under 10 minutes apart; the
        sentence follows the points.
     E. By kind of typing: mode, text, language and layout; Language and
        Layout offered only with more than one; a flagged run left out.
     F. Library: typed to the end only (never read), finished in the
        range, paragraphs by their marks, pages read from them (the
        owner's answer of 14 November), the longest book.
     G. The rows' findings.
   Browser (BASE_URL):
     H. A typed run keeps its halves and its kinds; the stats page lists
        thirteen reports in three groups (By work after Library) (Endurance, release 33, after
        Progress; Training, release 40, after it, its row shown from the
        first Training lesson), each new one with its finding; each
        report paints its figures, keeps its own range (Library all
        time), and By kind of typing hides Language and Layout until
        there are two; no chart label under 12 px; no error on the page.

   Usage: node scripts/check-stats-reports.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-reports.mjs */

import { errorKinds, classifySlips, runKinds, KINDS } from "../src/assets/js/engine/error-kinds.js";
import { MARK_BACKSPACE } from "../src/assets/js/share/codec.js";
import { errorsReport, habitsReport, kindsReport, kindViews, libraryReport, reportPreviews, sittingLine, fastestText } from "../src/assets/js/stats/reports-view.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const log = (typed, ms = 100) => Array.from(typed).map((c) => [c === "<" ? MARK_BACKSPACE : c, ms]);
const kindsOf = (target, typed, prefs) => {
  const r = errorKinds(log(typed), target, { prefs });
  return r && r.ek ? KINDS.map((k, i) => (r.ek[i] ? `${k}:${r.ek[i]}` : "")).filter(Boolean).join(" ") : "";
};

console.log("\n## A. The kind of each wrong key");
{
  chk(kindsOf("the cat", "thr<e cat") === "next:1", "r for e, put right: a key beside the right one", kindsOf("the cat", "thr<e cat"));
  chk(kindsOf("the cat", "teh cat") === "swapped:1", "teh for the: two letters swapped, counted once", kindsOf("the cat", "teh cat"));
  chk(kindsOf("the cat", "te cat") === "missed:1", "te for the: a letter left out, and every key it puts one place off counted with it", kindsOf("the cat", "te cat"));
  chk(kindsOf("the cat", "thhe cat") === "doubled:1", "thhe: one letter typed twice", kindsOf("the cat", "thhe cat"));
  chk(kindsOf("the cat", "thxe cat") === "extra:1", "thxe: a letter added, then the right one", kindsOf("the cat", "thxe cat"));
  chk(kindsOf("the cat", "thew cat") === "extra:1", "a letter where the text has a space is an extra key", kindsOf("the cat", "thew cat"));
  chk(kindsOf("the cat", "The cat") === "case:1", "a capital where the text has none is the wrong case", kindsOf("the cat", "The cat"));
  chk(kindsOf("the cat", "Zhe cat") === "other:1", "a key that is none of these is other", kindsOf("the cat", "Zhe cat"));
  chk(kindsOf("the cat", "the cat") === "", "a clean run has no kinds");
  chk(kindsOf("the cat", "thre cat", { stopOnError: true }) === "next:1", "with Stop on error, the right key always follows, so r then e is a key beside it, not an extra one", kindsOf("the cat", "thre cat", { stopOnError: true }));
  const k = classifySlips([{ pos: 1, ch: " ", exp: "h", next: "c" }], "the cat");
  chk(k[0] === KINDS.indexOf("missed"), "space inside a word leaves letters out", JSON.stringify(k));
}

console.log("\n## B. What a run keeps");
{
  const r = errorKinds(log("teh cat"), "the cat", {});
  chk(Array.isArray(r.eh) && r.eh.length === 4 && r.eh[0] + r.eh[2] === 7, "the halves count every key of the run", JSON.stringify(r.eh));
  chk(r.ek.length === 7 && r.ex.length === 1 && r.ex[0].every((x, i) => (i ? typeof x === "string" && x.length <= 1 : Number.isInteger(x))), "the counts, and each mistake as its kind and two characters", JSON.stringify(r));
  const clean = errorKinds(log("the cat"), "the cat", {});
  chk(clean.eh && !clean.ek && !clean.ex, "a clean run keeps its halves and nothing else", JSON.stringify(clean));
  const many = errorKinds(log("Zhe Zat Zhe Zat Zhe Zat"), "the cat the cat the cat", {});
  chk(many.ex === undefined || many.ex.length <= 8, "at most eight mistakes are kept");
  chk(errorKinds([], "the cat", {}) === null, "a run with no key keeps nothing");
  chk(runKinds({ id: "old", wpm: 50 }) === null, "a run from before release 30 has no kinds and is left out");
  chk(runKinds({ eh: [1, 2, 3] }) === null && runKinds({ eh: ["a", 0, 0, 0] }) === null, "a field of the wrong shape is left out");
  const kept = runKinds({ eh: [10, 1, 10, 2], ek: [1, 0, 0, 0, 0, 0, 0], ex: [[0, "e", "r"], [9, "x", "y"], "bad"] });
  chk(kept && kept.ex.length === 1 && kept.ek[0] === 1, "a mistake of an unknown kind is dropped, the rest kept", JSON.stringify(kept));
}

/* A profile on 13 November 2026, 12:00 local time. */
const NOW = new Date(2026, 10, 13, 12);
const at = (daysAgo, h, m = 0) => new Date(2026, 10, 13 - daysAgo, h, m).toISOString();
const run = (id, a, wpm, extra = {}) => ({ id, at: a, mode: "time", duration: 30, wpm, acc: 96, chars: 200, correctChars: 190, errors: 4, lang: "en-1k", layout: "qwerty", ms: 30000, ...extra });

console.log("\n## C. Errors");
{
  const P = { sessions: [
    run("e1", at(1, 9), 50, { eh: [300, 6, 300, 12], ek: [4, 2, 0, 1, 0, 0, 0], ex: [[0, "e", "r"], [0, "e", "r"], [1, "h", "e"]] }),
    run("e2", at(2, 9), 52, { eh: [200, 2, 200, 4], ek: [1, 3, 1, 0, 0, 1, 2], ex: [[0, "o", "i"]] }),
    run("e3", at(3, 9), 52, { suspect: true, eh: [200, 50, 200, 50], ek: [50, 0, 0, 0, 0, 0, 0] }),
    run("e4", at(40, 9), 52, { eh: [200, 0, 200, 0], ek: [0, 9, 0, 0, 0, 0, 0] }),
    run("old", at(1, 10), 55),
  ] };
  const e = errorsReport(P, "30", NOW);
  chk(e.runs === 2 && e.total === 15, "two runs in 30 days kept their wrong keys; a flagged run, an older one and one from before are left out", JSON.stringify({ runs: e.runs, total: e.total }));
  chk(e.kinds.map((k) => `${k.key}:${k.n}`).join(" ") === "next:5 missed:5 extra:1 swapped:1 case:1 doubled:0 other:2", "the six kinds, most first (a tie in the list's order), then Other", e.kinds.map((k) => `${k.key}:${k.n}`).join(" "));
  chk(Math.abs(e.kinds[0].share - 5 / 15) < 1e-9, "a share is out of every wrong key counted", String(e.kinds[0].share));
  chk(e.kinds[0].pairs[0].a === "e" && e.kinds[0].pairs[0].b === "r" && e.kinds[0].pairs[0].n === 2, "a kind's mistakes, the commonest first", JSON.stringify(e.kinds[0].pairs));
  chk(e.halves && Math.abs(e.halves.early - 8 / 500 * 1000) < 1e-9 && Math.abs(e.halves.late - 16 / 500 * 1000) < 1e-9, "early and late are errors per 1,000 keys in each half", JSON.stringify(e.halves));
  chk(e.top === "next", "the finding is the commonest kind");
  const all = errorsReport(P, "all", NOW);
  chk(all.runs === 3 && all.kinds.find((k) => k.key === "missed").n === 14, "All time takes in the older run");
  const none = errorsReport({ sessions: [run("o", at(1, 9), 50)] }, "30", NOW);
  chk(none.runs === 0 && none.total === 0 && !none.top && none.kinds.length === 6, "with no run that kept them, nothing is counted and Other is not listed");
  chk(errorsReport({ sessions: [run("s", at(1, 9), 50, { eh: [50, 1, 50, 1], ek: [1, 0, 0, 0, 0, 0, 0] })] }, "30", NOW).halves === null, "early and late need 200 keys in each half");
}

console.log("\n## D. Habits");
{
  const S = [];
  /* Three days of three runs at 9 pm, 6 minutes apart (sittings of three);
     three runs at 8 am, a day apart; one run at noon. */
  for (let d = 1; d <= 3; d++) for (let k = 0; k < 3; k++) S.push(run(`n${d}${k}`, at(d, 21, k * 6), 60 + k * 4));
  for (let d = 4; d <= 6; d++) S.push(run(`m${d}`, at(d, 8), 50));
  S.push(run("x", at(2, 12), 99, { suspect: true }));
  S.push(run("y", at(7, 12), 55));
  const h = habitsReport({ sessions: S }, "30", NOW);
  chk(h.runs === 13, "every counted run of the range, the flagged one left out", String(h.runs));
  chk(h.hours[21].runs === 9 && Math.abs(h.hours[21].wpm - 64) < 1e-9 && h.hours[8].runs === 3, "runs and speed by the hour of the device's clock", JSON.stringify(h.hours[21]));
  /* Release 242: an hour needs 10 runs, and a lead of 1 wpm over the
     next such hour, to be named. */
  chk(h.fastestHour === null, "9 runs at an hour name no fastest hour", JSON.stringify(h.fastestHour));
  const S2 = [...S, run("n40", at(4, 21), 64), ...[7, 8, 9, 10, 11, 12, 13].map((d) => run(`m${d}`, at(d, 8), 50))];
  const h2 = habitsReport({ sessions: S2 }, "30", NOW);
  chk(h2.fastestHour && h2.fastestHour.i === 21, "the fastest hour has 10 runs or more and another such hour to beat by 1 wpm", JSON.stringify(h2.fastestHour));
  chk(habitsReport({ sessions: S.filter((s) => s.id[0] === "n") }, "30", NOW).fastestHour === null, "one hour alone is no one's fastest");
  const dow = (iso) => (new Date(iso).getDay() + 6) % 7;
  chk(h.days[dow(at(1, 21))].runs === 3, "and by the day of the week, from Monday");
  chk(h.sitting.sittings === 3 && h.sitting.points.length === 3 && Math.abs(h.sitting.points[2].wpm - 68) < 1e-9, "a sitting is runs under 10 minutes apart; each point is the average of the sittings that reached it", JSON.stringify(h.sitting));
  chk(h.sitting.line === "Your speed rises through a sitting, to your third run.", "the sentence says what the points say", h.sitting.line);
  chk(sittingLine([{ wpm: 60 }, { wpm: 66 }, { wpm: 65 }]) === "Your speed rises over your first two runs, then holds.", "a rise, then a hold", sittingLine([{ wpm: 60 }, { wpm: 66 }, { wpm: 65 }]));
  chk(sittingLine([{ wpm: 60 }, { wpm: 66 }, { wpm: 62 }]) === "Your speed rises over your first two runs, then falls.", "a rise, then a fall");
  chk(sittingLine([{ wpm: 60 }, { wpm: 60.5 }]) === "Your speed holds steady through a sitting." && sittingLine([{ wpm: 60 }]) === null, "a level line, and nothing from one point");
}

console.log("\n## E. By kind of typing");
{
  const S = [
    run("a", at(1, 9), 60), run("b", at(1, 10), 70, { mode: "quote" }), run("c", at(1, 11), 40, { mode: "book" }),
    run("d", at(2, 9), 50, { lang: "es-1k" }), run("e", at(2, 9), 80, { lang: "code-js" }), run("f", at(2, 9), 45, { mode: "lesson" }),
    run("g", at(2, 9), 99, { mode: "quote", suspect: true }), run("h", at(2, 9), 52, { mode: "words", dict: "s" }),
    run("i", at(3, 9), 58, { sp: [[58, 96]] }),
  ];
  const names = { langs: { "en-1k": "en", "es-1k": "es" }, layouts: { qwerty: "QWERTY (US)" }, language: (c) => ({ en: "English", es: "Spanish" })[c] };
  const text = kindsReport({ sessions: S }, "30", "text", names, NOW);
  chk(text.runs === 8 && text.rows.map((r) => `${r.label}:${r.runs}`).join(" ") === "Word lists:4 Code:1 Quotes:1 Lessons:1 Books and stories:1", "by text: word lists, code apart, quotes, books; most runs first, then the faster; a flagged run left out", text.rows.map((r) => `${r.label}:${r.runs}`).join(" "));
  /* A text of your own is read as a book, so its runs say mode "book"; the
     text in the link files them under Your texts (release 487). */
  const own = kindsReport({ sessions: [...S, { id: "s_own", at: S[0].at, mode: "book", wpm: 40, acc: 96, chars: 100, errors: 4, ms: 30000, layout: "qwerty", link: { v: 1, bookSlug: "custom:c_x" } }] }, "30", "text", names, NOW);
  chk(own.rows.some((r) => r.label === "Your texts" && r.runs === 1) && own.rows.find((r) => r.label === "Books and stories").runs === 1, "by text: a run of one of your own texts is under Your texts, and a library book's stays under Books and stories", own.rows.map((r) => `${r.label}:${r.runs}`).join(" "));
  const whole = text.rows.reduce((a, r) => a + r.wpm * r.runs, 0) / text.rows.reduce((a, r) => a + r.runs, 0);
  chk(Math.abs(text.wpm - whole) < 1e-9, "the average over the kinds is that of all their runs", `${text.wpm} ${whole}`);
  const mode = kindsReport({ sessions: S }, "30", "mode", names, NOW);
  chk(mode.rows.some((r) => r.label === "Dictation") && mode.rows.some((r) => r.label === "Endurance") && mode.rows.find((r) => r.label === "Time").runs === 3, "by mode, dictation and endurance by their own names", mode.rows.map((r) => `${r.label}:${r.runs}`).join(" "));
  const lang = kindsReport({ sessions: S }, "30", "language", names, NOW);
  chk(lang.rows.map((r) => `${r.label}:${r.runs}`).join(" ") === "English:3 Spanish:1", "by language: only runs from a word list with a language", lang.rows.map((r) => `${r.label}:${r.runs}`).join(" "));
  chk(kindViews({ sessions: S }, names).join() === "mode,text,language", "Language is offered with two languages; Layout not with one layout", kindViews({ sessions: S }, names).join());
  chk(kindViews({ sessions: [...S, run("j", at(1, 9), 50, { layout: "dvorak" })] }, names).join() === "mode,text,language,layout", "and Layout with two");
  chk(Math.abs(text.rows[0].wpm - (60 + 50 + 52 + 58) / 4) < 1e-9 && text.rows[0].acc === 96, "each row's average speed and accuracy");
}

console.log("\n## F. Library");
{
  const marks = (n, daysAgo) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`0:p${i}`, { wpm: 60, acc: 97, at: at(daysAgo, 9) }]));
  const lists = {
    books: new Map([["short-book", { title: "Short Book", author: "A", paras: 5, words: 900 }], ["long-book", { title: "Long Book", author: "B", paras: 8, words: 5000 }], ["half-book", { title: "Half", author: "C", paras: 10, words: 100 }]]),
    stories: new Map([["a-story", { title: "A Story", author: "D", paras: 3, words: 300 }]]),
    poems: new Map([["p-one", { title: "One", author: "E" }]]),
    speeches: new Set(["a-speech"]),
    outlines: new Map([["short-book", [{ n: 5, pages: [0, 3] }]], ["long-book", [{ n: 8, pages: [0, 4] }]], ["half-book", [{ n: 10, pages: [0, 4, 8] }]], ["a-story", [{ n: 3, pages: [0] }]], ["a-speech", [{ n: 2, pages: [0] }]]]),
  };
  const P = {
    bookProgress: { "short-book": { typed: marks(5, 2) }, "long-book": { typed: marks(8, 60) }, "half-book": { typed: marks(4, 1) }, "a-story": { typed: marks(3, 5) }, "a-speech": { typed: marks(2, 4) }, "custom:x": { typed: marks(9, 1) }, "gone-book": { typed: marks(5, 1) } },
    corpusProgress: { poem: { "p-one": { wpm: 50, acc: 95, at: at(3, 9) }, "p-gone": { wpm: 50, acc: 95, at: at(3, 9) } } },
    reading: { "book:half-book": { at: at(1, 9), done: at(1, 9) } },
    sessions: [run("lb", at(2, 9), 50, { mode: "book", ms: 60000 }), run("lp", at(3, 9), 50, { mode: "poem", ms: 20000 }), run("lt", at(3, 9), 50, { ms: 50000 })],
  };
  const all = libraryReport(P, "all", lists, NOW);
  chk(all.books === 2 && all.stories === 1 && all.poems === 1, "typed to the end only: a half-typed book read in the reader does not count, nor a text the lists do not know", JSON.stringify({ b: all.books, s: all.stories, p: all.poems }));
  chk(all.finished.map((x) => x.id).join() === "short-book,p-one,a-story,long-book", "what was finished, newest first", all.finished.map((x) => x.id).join());
  chk(all.longest && all.longest.title === "Long Book" && all.longest.words === 5000, "the longest book finished, by its words", JSON.stringify(all.longest));
  chk(all.paras === 22 && all.ms === 80000, "paragraphs by their marks (a speech's too), time from book, story and poem runs", JSON.stringify({ paras: all.paras, ms: all.ms }));
  chk(all.pages === 7, "a page counts once every paragraph on it is marked: two and two in the whole books, the first of the half-typed one, and a one-page story and speech when whole", String(all.pages));
  chk(!all.finished.some((x) => x.id === "a-speech"), "a speech counts its pages and paragraphs, and is not listed among the books, stories, and poems");
  const month = libraryReport(P, "30", lists, NOW);
  chk(month.books === 1 && month.paras === 14 && month.pages === 5 && !month.finished.some((x) => x.id === "long-book"), "a text and a page count in the range they were finished in", JSON.stringify({ b: month.books, paras: month.paras, pages: month.pages }));
}

console.log("\n## G. The rows' findings");
{
  const S = [];
  for (let k = 0; k < 10; k++) { S.push(run(`q${k}`, at(1, 21, k * 5), 70, { mode: "quote", eh: [100, 1, 100, 1], ek: [0, 2, 0, 0, 0, 0, 0] })); S.push(run(`w${k}`, at(2, 8, k * 5), 60)); }
  const pv = reportPreviews({ sessions: S }, { books: 0, stories: 2, poems: 1 }, NOW);
  chk(pv.errors === "Most: missed key" && pv.habits === "Fastest at 9 pm" && pv.kinds === "Fastest: quotes" && pv.library === "2 stories typed", "each new row shows its report's finding", JSON.stringify(pv));
  const few = reportPreviews({ sessions: S.slice(0, 2) }, { books: 0, stories: 0, poems: 0 }, NOW);
  chk(few.habits === "2 of 7 days" && few.kinds === "2 kinds" && few.library === "", "with too few runs to compare, a row still says something true, and Library waits for a text", JSON.stringify(few));
  const one = reportPreviews({ sessions: [run("one", at(1, 9), 60, { eh: [40, 0, 40, 0], ek: [0, 0, 0, 0, 0, 0, 0] })] }, { books: 0, stories: 0, poems: 0, paras: 3 }, NOW);
  chk(one.errors === "0 wrong keys" && one.habits === "1 of 7 days" && one.kinds === "Word lists" && one.library === "3 paragraphs typed", "after one run every row has its figure", JSON.stringify(one));
  const old = reportPreviews({ sessions: [run("old", at(90, 9), 60, { eh: [40, 1, 40, 0], ek: [0, 1, 0, 0, 0, 0, 0] })] }, null, NOW);
  chk(old.errors === "Most: missed key" && old.habits === "1 of 7 days" && old.kinds === "Word lists", "with no run in 30 days the figures are of all time", JSON.stringify(old));
  chk(fastestText({ sessions: S }, "30", NOW) === "Quotes", "the fastest kind of text");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const errors = [];
  console.log("\n## H. The page");
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, isMobile: true, hasTouch: true, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  /* A resource that does not load is not the page's error: with
     accounts on, the account service is not running here. */
  p.on("console", (m) => { if (m.type() === "error" && !/^Failed to load resource/.test(m.text())) errors.push(m.text().slice(0, 200)); });

  /* A real run: one swapped pair, left in. */
  await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
  await p.evaluate(() => localStorage.clear());
  await p.reload({ waitUntil: "networkidle" });
  await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
  await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
  await p.click(".tt-stage").catch(() => {});
  const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
  /* The first two letters of the first word of three letters or more,
     typed in the wrong order. */
  const m = /(?:^| )([a-z])([a-z])[a-z]/.exec(t);
  const at0 = m ? m.index + (m[0][0] === " " ? 1 : 0) : -1;
  const typed = at0 >= 0 && m[1] !== m[2] ? t.slice(0, at0) + m[2] + m[1] + t.slice(at0 + 2) : t;
  await p.keyboard.type(typed, { delay: 70 });
  await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
  const rec = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions[0]);
  chk(Array.isArray(rec.eh) && rec.eh.length === 4 && rec.eh[0] + rec.eh[2] === typed.length, "a typed run keeps the keys in each half of it", JSON.stringify(rec.eh));
  chk(typed === t || (Array.isArray(rec.ek) && rec.ek[KINDS.indexOf("swapped")] === 1 && rec.ek.reduce((a, x) => a + x, 0) === 1), "and its one swapped pair, counted once", JSON.stringify({ ek: rec.ek, ex: rec.ex }));

  /* After that one run: no tile with only its name on it on a phone, no
     early figure in the sidebar, and Library waits for a text (December
     24, 2026). */
  for (const width of [390, 1440]) {
    await p.setViewportSize({ width, height: 900 });
    await p.goto(B + "/stats/", { waitUntil: "networkidle" });
    await p.waitForFunction(() => document.querySelector('[data-preview="achievements"]').textContent, null, { timeout: 15000 }).catch(() => {});
    const seen = await p.evaluate(() => [...document.querySelectorAll("#stats-nav [data-preview]")].filter((e) => e.closest("li").checkVisibility()).map((e) => ({ id: e.dataset.preview, said: e.textContent.trim(), early: !!e.querySelector(".stats-line--early") && e.querySelector(".stats-line--early").checkVisibility() })));
    chk(seen.length >= 8 && seen.every((x) => x.said) && seen.some((x) => x.early) === (width < 1024) && !seen.some((x) => x.id === "library-stats"), `after one run every report shown at ${width} px has its figure`, JSON.stringify(seen));
  }
  await p.setViewportSize({ width: 390, height: 844 });

  /* A seeded profile on today's clock. */
  const seeded = await p.evaluate(async () => {
    const prof = await import("/assets/js/profiles.js");
    const now = Date.now();
    const runs = [];
    for (let d = 0; d < 6; d++) for (let k = 0; k < 3; k++) {
      const t = new Date(now - d * 86400000); t.setHours(21, k * 5, 0, 0);
      if (t.getTime() > now) t.setDate(t.getDate() - 7);
      runs.push({ id: `r${d}${k}`, at: t.toISOString(), mode: k === 1 ? "quote" : "time", duration: 30, wpm: 60 + k * 3, acc: 96, chars: 200, correctChars: 190, errors: 4, lang: "en-1k", layout: "qwerty", ms: 30000, eh: [100, 2, 100, 3], ek: [2, 1, 0, 0, 0, 0, 0], ex: [[0, "e", "r"]] });
    }
    for (let d = 1; d < 11; d++) { const t = new Date(now - d * 86400000); t.setHours(8, 0, 0, 0); runs.push({ id: `m${d}`, at: t.toISOString(), mode: "time", wpm: 50, acc: 95, chars: 200, lang: "en-1k", layout: "qwerty", ms: 30000 }); }
    runs.sort((a, b) => (a.at < b.at ? 1 : -1));
    prof.updateActive((x) => { x.sessions = runs; x.lifetime = { ...(x.lifetime || {}), sessions: runs.length }; x.corpusProgress = { poem: { "p-blake-tyger": { wpm: 50, acc: 97, at: new Date(now - 86400000).toISOString() } } }; x.bookProgress = { allez: { typed: Object.fromEntries(Array.from({ length: 48 }, (_, i) => [`0:p${i}`, { wpm: 60, acc: 97, at: new Date(now - 2 * 86400000).toISOString() }])) } }; return x; });
    return runs.length;
  });
  await p.goto(B + "/stats/", { waitUntil: "networkidle" });
  await p.waitForFunction(() => document.querySelector('[data-preview="library-stats"]') && document.querySelector('[data-preview="library-stats"]').textContent, null, { timeout: 15000 }).catch(() => {});
  const nav = await p.evaluate(() => ({
    groups: [...document.querySelectorAll("#stats-nav .glist__group")].map((g) => g.querySelector(".glist__title").textContent.trim() + ": " + [...g.querySelectorAll(".glist__label")].map((l) => l.textContent.trim()).join(", ")),
    pv: Object.fromEntries([...document.querySelectorAll("#stats-nav [data-preview]")].map((e) => [e.dataset.preview, e.textContent.trim()])),
    accounts: !!document.querySelector('meta[name="gt-api"]'),
  }));
  chk(nav.groups.join(" | ") === `Speed and progress: Progress, Endurance, Training, Habits, By kind of typing${nav.accounts ? ", People like you" : ""} | Keys and errors: Keys and fingers, Errors, Letters and words | Records: Runs and bests, Library, By work, Games, Achievements`, "thirteen reports in three groups, Endurance after Progress (S1; release 33) and Training after it (release 40, P8; its row shows from the first Training lesson); with accounts, People like you last in the first group (release 61); By work after Library (stats per work, 23 November 2026)", nav.groups.join(" | "));
  chk(nav.pv.errors === "Most: next key" && nav.pv.habits === "Fastest at 9 pm" && nav.pv["by-kind"] === "Fastest: quotes" && nav.pv["library-stats"] === "1 story typed", "each new row shows its finding (S2)", JSON.stringify(nav.pv));
  const tiles = async () => p.evaluate(() => [...document.querySelectorAll("#stats-nav [data-preview]")].filter((e) => e.closest("li").checkVisibility()).map((e) => { const d = e.nextElementSibling, drawn = d && d.matches(".stats-draw") && d.checkVisibility(); return { id: e.dataset.preview, drawn: !!drawn, quiet: !d || !d.matches(".stats-draw") || d.getAttribute("aria-hidden") === "true", said: !drawn || !!e.textContent.trim() || ["habits", "by-kind", "progress"].includes(e.dataset.preview), cut: !!drawn && d.scrollWidth > d.clientWidth + 1 }; }));
  const size = p.viewportSize();
  await p.setViewportSize({ width: 390, height: 844 });
  const phone = await tiles();
  await p.setViewportSize({ width: 1440, height: 900 });
  const wide = await tiles();
  await p.setViewportSize(size);
  chk(["errors", "habits", "by-kind"].every((id) => phone.some((t) => t.id === id && t.drawn)) && phone.every((t) => t.quiet && t.said && !t.cut) && wide.every((t) => !t.drawn), "on a phone a report's tile has its drawing, out of a screen reader's sight and whole; the sidebar has none", JSON.stringify({ phone, wide: wide.filter((t) => t.drawn) }));

  const report = async (id) => {
    await p.click(`#stats-nav a[href="#${id}"]`);
    await p.waitForTimeout(500);
    return p.evaluate((id) => {
      const v = document.getElementById(id);
      const range = v.querySelector("[data-report-range] [aria-pressed=true]");
      const tiny = [...v.querySelectorAll("svg text")].filter((t) => t.getBoundingClientRect().height > 0 && parseFloat(getComputedStyle(t).fontSize) * (t.ownerSVGElement.getBoundingClientRect().width / (t.ownerSVGElement.viewBox.baseVal.width || 1)) < 11.9).length;
      return { shown: !v.hasAttribute("data-off"), range: range && range.textContent.trim(), tiny, sideways: document.documentElement.scrollWidth - innerWidth, text: v.innerText + " " + [...v.querySelectorAll("[data-tip]")].map((e) => e.getAttribute("data-tip")).join(" ") };
    }, id);
  };
  let r = await report("errors");
  chk(r.shown && r.range === "30 days" && /Next key\s+A key beside the right one\s+67%/.test(r.text) && /From 18 runs/.test(r.text) && /Runs typed before this report began kept no wrong keys/.test(r.text), "Errors opens on 30 days (the Apple way, phase 4, names the four; release 242 calls them 7 days, 30 days, 12 months and All time, so a rolling 30 days is never a month), the kinds ranked with their shares, and says where it counts from (S3, S9)", r.text.slice(0, 300));
  chk(/Missed key[^]*33%/.test(r.text) && !/Other/.test(r.text) && /First half\s+20\.0\s+Second half\s+30\.0\s+Errors per 1,000 keys/.test(r.text) && /more errors in the second half/.test(r.text), "with early and late in a run beneath", r.text.slice(0, 600));
  await p.click('#errors [data-range="7"]');
  const sevenErrors = await p.evaluate(() => document.querySelector("#errors .page-title__heading").getAttribute("data-tip"));
  chk(/^From 18 runs/.test(sevenErrors) || /^From \d+ runs/.test(sevenErrors), "its range is its own", sevenErrors);
  await p.click("#errors .page-title__back");
  r = await report("habits");
  chk(r.shown && r.range === "30 days" && /Fastest at 9 pm: 63\.00 wpm\./.test(r.text) && /Day of the week/.test(r.text) && /Your speed rises through a sitting, to your third run\./.test(r.text) && r.tiny === 0 && r.sideways <= 0, "Habits: speed by hour, then by day, then through a sitting, labels 12 px or more (S4, S5)", JSON.stringify({ tiny: r.tiny, text: r.text.slice(0, 300) }));
  chk(await p.evaluate(() => document.querySelectorAll("#habits-hours-rows tr").length === 2 && document.querySelectorAll("#habits-sitting-rows tr").length === 3), "each chart is a table for a screen reader");
  await p.click("#habits .page-title__back");
  /* Since release 242 the seed has 10 morning runs at 50 wpm and 95%, so
     the word lists are 22 runs (12 at 60 and 66, 10 at 50): 57.09 wpm, and
     95.5% accuracy shown rounded down (release 241). */
  r = await report("by-kind");
  const seg = await p.evaluate(() => [...document.querySelectorAll("#by-kind-view [data-kind-view]")].filter((b) => !b.hidden).map((b) => b.textContent.trim()).join());
  chk(r.shown && seg === "Mode,Text" && /Word lists\s+22 runs, 95% accuracy\s+57\.09\s+wpm/.test(r.text) && /Quotes\s+6 runs, 96% accuracy\s+63\.\d\d\s+wpm/.test(r.text), "By kind of typing: one choice above one list, Language and Layout hidden with one of each (S6)", seg + " / " + r.text.slice(0, 300));
  await p.click('#by-kind-view [data-kind-view="mode"]');
  chk(/Time\s+22 runs/.test(await p.evaluate(() => document.getElementById("by-kind-list").innerText)), "Mode lists the runs by their mode");
  await p.click("#by-kind .page-title__back");
  r = await report("library-stats");
  const allezPages = await p.evaluate(async () => (await (await fetch("/data/books/allez/index.json")).json()).chapters.reduce((n, c) => n + (c.pages || [0]).length, 0));
  chk(r.shown && r.range === "All time" && new RegExp(`Books\\s+0\\s+Pages\\s+${allezPages}\\s+Paragraphs\\s+48`).test(r.text) && /The Tyger\s+Poem · William Blake/.test(r.text) && /Allez!”\s+Story · Aleksandr I\. Kuprin/.test(r.text), "Library opens on all time, its figures with pages read from the paragraph marks, then what was typed to the end (S7, S8, S9)", allezPages + " / " + r.text.slice(0, 300));
  chk(errors.length === 0, "no error on the page", errors.join(" | "));
  chk(seeded === 28, "the seeded profile (18 evening runs and, since release 242, 10 morning ones)", String(seeded));
  await b.close();
} else {
  console.log("\n(no BASE_URL: the browser half is skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
