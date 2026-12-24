#!/usr/bin/env node
/* A page for each text (plans/your-texts.md, release 5; findings 17 and
   18). /texts/text/#<id> holds Continue, the numbers, Speed by chapter,
   the contents, Save as lesson and More; the list's rows are links; runs
   carry the text's id (engine/text-stats.js).

     A. The page fills from the hash and follows hashchange; no id, and an
        id this browser does not have, say so in a sentence with a way back.
     B. A text never typed: Start, "None yet" in three numbers, Left, a
        bar at 0 and "Chapter 1/4 · 0%", the contents (every chapter, a
        link to its first page, "2 pages"), no chart.
     C. The list: a row is one link to the page and holds no button; Where
        you left off links the title; the old hashes #chapters-<id> and
        #pick-<id> go on to the page.
     D. Typed for real: the numbers equal the runs in the profile; Continue
        is the place; the bar, the line and the list's fact agree; the
        totals are on this device and out of what sync sends (toBlob).
     E. Speed by chapter appears with two chapters typed, with its table;
        the contents mark a typed chapter (check, speed, accuracy), a part
        typed chapter (a bar), a new one (its pages), and the current one.
     F. Left falls as pages are typed, at the speed of this text, and its
        tooltip says whose speed.
     G. A text of one chapter lists pages; a text of over 60 pages shows 60
        rows and Show 60 more, and enough rows to hold the place.
     H. Save as lesson is a switch that survives a reload and lists the
        text under Lessons.
     I. More: Start over keeps the numbers and clears the place; Rename;
        Export downloads a file; Remove goes back to the list and keeps
        the totals, which only Delete for good takes.
     J. Runs from before: sessions with a link and no mark are folded in
        once; a word test is not counted; a flagged run is not counted.
     K. 390 px: nothing sideways, no title or chapter name cut.
     L. With accounts, a text the account keeps on this device only says so.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-text-page.mjs
   (GT_ACCOUNTS=1 with the accounts build for section L.) */
import { readFile } from "node:fs/promises";
import { chromium } from "./lib/gate-browser.mjs";
import { openTexts, openText, clearTexts, seedTexts, pressItem, typingTarget } from "./lib/texts-pages.mjs";
import { confirmOk } from "./lib/confirm-ok.mjs";

const B = process.env.BASE_URL;
if (!B) { console.log("text-page: needs BASE_URL (a built site, served); skipped"); process.exit(0); }
const ACCOUNTS = process.env.GT_ACCOUNTS === "1";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x ? "  " + x : ""}`); ok ? pass++ : fail++; };
const eq = (a, b, n) => chk(JSON.stringify(a) === JSON.stringify(b), n, JSON.stringify(a) === JSON.stringify(b) ? "" : `got ${JSON.stringify(a)}, wanted ${JSON.stringify(b)}`);
process.on("unhandledRejection", (err) => {
  console.log(`  FAIL  unhandled rejection: ${err?.message ?? err}`);
  console.log("\nRUN ABORTED: the counts below are partial.");
  process.exit(1);
});

const b = await chromium.launch();
const open = async (width = 1366) => {
  const ctx = await b.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", acceptDownloads: true });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => console.log("  PAGEERROR:", String(e).slice(0, 200)));
  await p.goto(B + "/texts/", { waitUntil: "domcontentloaded" });
  await clearTexts(p);
  await p.reload({ waitUntil: "domcontentloaded" });
  return { ctx, p };
};

/* Short paragraphs, so a page is typed in a few seconds. */
const paras = (tag, n) => Array.from({ length: n }, (_, i) => `${tag} one two three ${i}.`);
const LONG = "Supercalifragilisticexpialidocious".repeat(2);
const BOOK = {
  id: "c_book", title: "The Gate Book",
  chapters: [
    { title: "Chapter One", paragraphs: paras("Alpha", 7) },
    { title: "Chapter Two", paragraphs: paras("Beta", 7) },
    { title: "Chapter Three", paragraphs: paras("Gamma", 7) },
    { title: `Chapter Four ${LONG}`, paragraphs: paras("Delta", 7) },
  ],
};
const ONE = { id: "c_one", title: "One Chapter", chapters: [{ title: "Full text", paragraphs: paras("Solo", 14) }] };
const BIG = { id: "c_big", title: "A Long One", chapters: [{ title: "Full text", paragraphs: paras("Long", 800) }] };
const WIDE = { id: "c_wide", title: LONG + "Title", chapters: [{ title: `Chapter ${LONG}`, paragraphs: paras("W", 6) }, { title: "Next", paragraphs: paras("X", 6) }] };

const profile = (p) => p.evaluate(async () => {
  const { getActive } = await import("/assets/js/profiles.js");
  return JSON.parse(JSON.stringify(getActive()));
});
const textRuns = (p, id) => p.evaluate(async (id) => {
  const { getActive } = await import("/assets/js/profiles.js");
  return (getActive().sessions || []).filter((s) => s.link && s.link.bookSlug === "custom:" + id).map((s) => ({ wpm: s.wpm, acc: s.acc, ch: s.link.bookCh, tx: s.tx, suspect: !!s.suspect }));
}, id);
const numbers = (p) => p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#tp-typing .work-typing__card")].map((c) => [c.querySelector("dt").textContent.trim(), { value: c.querySelector(".work-typing__value").textContent.replace(/\s+/g, " ").trim(), tip: c.getAttribute("data-tip") || "", sub: c.querySelector(".work-typing__sub").textContent.trim() }])));
/* What is seen: the words a screen reader alone hears (a short count's twin) are left out. */
const text = (p, sel) => p.evaluate((s) => {
  const el = document.querySelector(s);
  if (!el) return "";
  const c = el.cloneNode(true);
  c.querySelectorAll(".visually-hidden").forEach((x) => x.remove());
  return c.textContent.replace(/\s+/g, " ").trim();
}, sel);
const hours = (s) => { const m = /([\d.,]+)\s*(min|hr)/.exec(s || ""); return m ? Number(m[1].replace(/,/g, "")) * (m[2] === "hr" ? 60 : 1) : NaN; };
const sideways = (p) => p.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

/* Type the page the address opens, for real, and wait for the run to be saved. */
async function typePage(p, id, ch, page) {
  const n0 = (await textRuns(p, id)).length;
  await p.goto(`${B}/practice/?book=${encodeURIComponent("custom:" + id)}&ch=${ch}&page=${page}`, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
  await p.click("#tt-stage").catch(() => {});
  await p.focus("#tt-input").catch(() => {});
  const target = await typingTarget(p);
  /* About 170 wpm: a run over the flag line is not counted. */
  await p.keyboard.type(target, { delay: 70 });
  await p.waitForFunction(async ([id, n]) => {
    const { getActive } = await import("/assets/js/profiles.js");
    return (getActive().sessions || []).filter((s) => s.link && s.link.bookSlug === "custom:" + id).length > n;
  }, [id, n0], { timeout: 30000 });
  /* The marks are written a moment after the run. */
  await p.waitForTimeout(400);
}
const seedPlace = (p, id, marks, extra = {}) => p.evaluate(async ([id, marks, extra]) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const at = "2026-12-10T09:00:00.000Z";
  updateActive((pr) => {
    const typed = {};
    for (const k of marks) typed[k] = { wpm: 40, acc: 99, at };
    pr.bookProgress = { ...(pr.bookProgress || {}), ["custom:" + id]: { typed, lastChapter: 0, lastPage: 0, ...extra } };
    return pr;
  });
}, [id, marks, extra]);

// ══ A: the page fills from the hash ══════════════════════════════
console.log("\n## A. The page fills from the hash");
let { ctx, p } = await open();
await seedTexts(p, [BOOK, ONE]);
await openText(p, B, BOOK.id);
eq(await text(p, "#tp-title"), "The Gate Book", "A. the title is the heading");
eq(await p.title(), (await p.title()).replace(/The Gate Book/g, "X"), "A. the document's title does not carry the text's title");
chk(/^Your text/.test(await p.title()), "A. the document's title is generic", await p.title());
eq(await p.evaluate(() => document.querySelector(".page-title__back").getAttribute("href")), "/texts/", "A. a way back to Your texts");
chk(await p.evaluate(() => !document.querySelector("#tp-more-wrap").hidden), "A. More is there");
await p.evaluate((id) => { location.hash = "#" + id; }, ONE.id);
await p.waitForFunction(() => document.querySelector("#tp-title").textContent === "One Chapter", null, { timeout: 10000 }).catch(() => {});
eq(await text(p, "#tp-title"), "One Chapter", "A. hashchange draws the other text");
await p.evaluate(() => { location.hash = "#c_nothere"; });
await p.waitForSelector("#tp-missing:not([hidden])", { timeout: 10000 }).catch(() => {});
chk(await p.evaluate(() => !document.querySelector("#tp-missing").hidden && document.querySelector("#tp-body").hidden), "A. an id this browser does not have says so, and shows no text");
eq(await text(p, "#tp-missing"), "That text is not in this browser. Your texts lists the ones that are.", "A. …in one plain sentence");
eq(await p.evaluate(() => document.querySelector("#tp-missing a").getAttribute("href")), "/texts/", "A. …with a link back to Your texts");
chk(await p.evaluate(() => document.querySelector("#tp-more-wrap").hidden), "A. …and no More");
await p.goto(B + "/texts/text/", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#tp-missing:not([hidden])", { timeout: 15000 });
chk(true, "A. no id says so too");
await p.evaluate((id) => { location.hash = "#" + id; }, BOOK.id);
await p.waitForFunction(() => document.querySelector("#tp-title").textContent === "The Gate Book", null, { timeout: 10000 }).catch(() => {});
eq(await text(p, "#tp-title"), "The Gate Book", "A. …and a text comes back when the hash names one");

// ══ B: a text never typed ════════════════════════════════════════
console.log("\n## B. A text never typed");
await openText(p, B, BOOK.id);
const go0 = await p.evaluate(() => ({ t: document.querySelector("#tp-continue").textContent.trim(), h: document.querySelector("#tp-continue").getAttribute("href") }));
eq(go0.t, "Start", "B. the button reads Start");
eq(go0.h, `/practice/?book=custom%3A${BOOK.id}&ch=0&page=0`, "B. …and opens the first page");
eq(await text(p, "#tp-line"), "Chapter 1/4 · 0%", "B. one line: Chapter 1/4 · 0%");
eq(await p.evaluate(() => document.querySelector("#tp-line").textContent.replace(/\s+/g, " ").trim()).then((t) => /Chapter 1\/4.*1 of 4/.test(t)), true, "B. …and a screen reader hears 1 of 4");
eq(await p.evaluate(() => ({ role: document.querySelector("#tp-bar").getAttribute("role"), now: document.querySelector("#tp-bar").getAttribute("aria-valuenow") })), { role: "progressbar", now: "0" }, "B. a progress bar at 0");
const n0 = await numbers(p);
eq(Object.keys(n0), ["Speed", "Accuracy", "Typed", "Left"], "B. four numbers: Speed, Accuracy, Typed, Left");
eq([n0.Speed.value, n0.Accuracy.value, n0.Typed.value], ["None yet", "None yet", "None yet"], "B. None yet before any run (never 0 or NaN)");
chk(/^\d|^under/i.test(n0.Left.value) && !/NaN/.test(n0.Left.value), "B. Left is a time", n0.Left.value);
chk(/recent speed/.test(n0.Left.tip), "B. Left's tooltip says it is at the recent speed", n0.Left.tip);
chk(Object.values(n0).every((x) => x.tip.length > 10), "B. each number has a tooltip");
const rows0 = await p.$$eval("#tp-rows a.tp-row", (as) => as.map((a) => ({ name: a.querySelector(".tp-row__name").textContent.trim(), href: a.getAttribute("href"), side: a.querySelector(".tp-row__side").textContent.trim(), cur: a.getAttribute("aria-current") })));
eq(rows0.map((r) => r.name).slice(0, 3), ["Chapter One", "Chapter Two", "Chapter Three"], "B. Contents lists every chapter, in order");
eq(rows0.length, 4, "B. …four of them");
eq(rows0.map((r) => r.href)[1], `/practice/?book=custom%3A${BOOK.id}&ch=1&page=0`, "B. …each links to its first page");
eq(rows0.map((r) => r.side), ["2 pages", "2 pages", "2 pages", "2 pages"], "B. …each says how long it is");
chk(rows0.every((r) => r.cur === null), "B. no chapter is marked while nothing is typed");
chk(await p.evaluate(() => document.querySelector("#tp-typing [data-wt-chart]").hidden), "B. no Speed by chapter");
eq(await sideways(p), 0, "B. nothing sideways at 1366");

// ══ C: the list ══════════════════════════════════════════════════
console.log("\n## C. The list's rows are links");
await openTexts(p, B);
const listInfo = await p.evaluate(() => [...document.querySelectorAll(".saved-item")].map((r) => ({ id: r.id, links: r.querySelectorAll("a").length, buttons: r.querySelectorAll("button, input, select").length, href: r.querySelector("a.saved-item__link")?.getAttribute("href"), fact: r.querySelector(".saved-item__fact")?.textContent.trim() })));
chk(listInfo.length === 2 && listInfo.every((r) => r.links === 1 && r.buttons === 0), "C. a row is one link and holds no button", JSON.stringify(listInfo));
eq(listInfo.find((r) => r.id === "text-" + BOOK.id).href, `/texts/text/#${BOOK.id}`, "C. …to the text's page");
eq(listInfo.find((r) => r.id === "text-" + BOOK.id).fact, "New", "C. …with one fact, New");
await p.click(`#text-${BOOK.id} a.saved-item__link`);
await p.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 });
eq(await text(p, "#tp-title"), "The Gate Book", "C. pressing the row opens the page");
for (const hash of [`#chapters-${BOOK.id}`, `#pick-${BOOK.id}`]) {
  await p.goto(B + "/texts/" + hash, { waitUntil: "domcontentloaded" });
  await p.waitForSelector("#tp-body:not([hidden])", { timeout: 20000 }).catch(() => {});
  eq(await p.evaluate(() => location.pathname + location.hash), `/texts/text/#${BOOK.id}`, `C. /texts/${hash} goes on to the text's page`);
}
await p.goto(B + "/texts/#word-lists", { waitUntil: "domcontentloaded" });
await p.waitForSelector("#word-lists:not([hidden])", { timeout: 20000 });
chk(true, "C. #word-lists still opens the word lists");
await ctx.close();

// ══ D to F: typed for real ═══════════════════════════════════════
console.log("\n## D. Typed for real");
({ ctx, p } = await open());
await seedTexts(p, [BOOK, ONE, BIG, WIDE]);
await openText(p, B, BOOK.id);
const left0 = hours((await numbers(p)).Left.value);
await p.click("#tp-continue");
await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
await typePage(p, BOOK.id, 0, 0);
await openText(p, B, BOOK.id);
const runs1 = await textRuns(p, BOOK.id);
eq(runs1.length, 1, "D. one run is in the profile, with the text's id in its link");
chk(runs1[0] && runs1[0].tx === 2 && !runs1[0].suspect, "D. …marked as counted live", JSON.stringify(runs1));
const prof1 = await profile(p);
eq(prof1.textStats[BOOK.id].n, 1, "D. p.textStats has the text with one run");
chk(!!prof1.textCh[`${BOOK.id}#0`], "D. …and the chapter");
chk(!prof1.works || !Object.keys(prof1.works).some((k) => /custom/.test(k)), "D. the text is not a work in p.works");
const n1 = await numbers(p);
const nearly = (txt, want, tol) => Math.abs(parseFloat(txt.replace(/,/g, "")) - want) <= tol;
chk(nearly(n1.Speed.value, runs1[0].wpm, 0.06), "D. Speed is the run's speed", `${n1.Speed.value} vs ${runs1[0].wpm}`);
chk(nearly(n1.Accuracy.value, runs1[0].acc, 0.5), "D. Accuracy is the run's accuracy", `${n1.Accuracy.value} vs ${runs1[0].acc}`);
chk(/min|Under/.test(n1.Typed.value), "D. Typed is a time", n1.Typed.value);
chk(/1 run\b/.test(n1.Speed.tip) && /keys you typed correctly/.test(n1.Accuracy.tip), "D. the tooltip of Speed names the count of runs, and that of Accuracy says what it is", `${n1.Speed.tip} | ${n1.Accuracy.tip}`);
chk(/your speed in this text/.test(n1.Left.tip), "D. Left is now at the speed of this text", n1.Left.tip);
const oneLine = await p.evaluate(() => [...document.querySelectorAll("#tp-typing .work-typing__card")].filter((c) => c.querySelector("dt").textContent !== "Typed").map((c) => c.querySelector(".work-typing__value")).every((v) => v.getBoundingClientRect().height <= parseFloat(getComputedStyle(v).fontSize) * 1.5));
chk(oneLine, "D. at 1366, a speed and its unit, an accuracy and a time left are one line, in four cards across (Typed may say \"Under a minute\" on two)");
const left1 = hours(n1.Left.value);
chk(Number.isFinite(left0) && Number.isFinite(left1) && left1 <= left0, "D/F. Left does not grow as a page is typed", `${left0} -> ${left1}`);
const cont = await p.evaluate(() => ({ t: document.querySelector("#tp-continue").textContent.trim(), h: document.querySelector("#tp-continue").getAttribute("href") }));
eq(cont, { t: "Continue", h: `/practice/?book=custom%3A${BOOK.id}` }, "D. Continue is the place");
const line1 = await text(p, "#tp-line");
const bar1 = await p.evaluate(() => document.querySelector("#tp-bar").getAttribute("aria-valuenow"));
eq(line1, `Chapter 1/4 · ${bar1}%`, "D. the line and the bar agree");
await openTexts(p, B);
eq(await text(p, `#text-${BOOK.id} .saved-item__fact`), `${bar1}%`, "D. …and agree with the list's fact");
chk(await p.evaluate((id) => document.querySelector("#left-off-title-link")?.getAttribute("href") === "/texts/text/#" + id, BOOK.id), "D. Where you left off links the title to the page");
chk(await p.evaluate(() => !!document.querySelector("#left-off-go")), "D. …and keeps its Continue");
/* Out of what sync sends. */
const sent = await p.evaluate(async () => {
  const { getActive } = await import("/assets/js/profiles.js");
  const m = await import("/assets/js/sync/merge.js");
  const prof = getActive();
  const blob = m.toBlob(prof, "gate-device");
  const dump = JSON.stringify(blob);
  return { has: !!(prof.textStats && prof.textCh), leaks: /textStatsAt/.test(dump), own: !!(blob.own && blob.own.textStats), cmp: /textStatsAt/.test(JSON.stringify(m.comparable(prof))) };
});
eq(sent, { has: true, leaks: false, own: true, cmp: false }, "D. the totals are in the profile and in what sync sends as this device's part (release 493), and the time the past was taken is not");

console.log("\n## E. Speed by chapter, and the contents marks");
await openText(p, B, BOOK.id);
chk(await p.evaluate(() => document.querySelector("#tp-typing [data-wt-chart]").hidden), "E. one chapter typed: no Speed by chapter");
await typePage(p, BOOK.id, 0, 1);   // the last paragraph of chapter one
await typePage(p, BOOK.id, 1, 0);   // six of seven in chapter two
await openText(p, B, BOOK.id);
const chart = await p.evaluate(() => { const c = document.querySelector("#tp-typing [data-wt-chart]"); return { hidden: c.hidden, bars: c.querySelectorAll("rect.bc-bar").length, rows: c.querySelectorAll("tbody tr").length, title: c.querySelector("[data-wt-chart-title]").textContent }; });
eq(chart, { hidden: false, bars: 2, rows: 2, title: "Speed by chapter" }, "E. two chapters typed: two bars, and a table for a screen reader");
const rows2 = await p.$$eval("#tp-rows a.tp-row", (as) => as.map((a) => ({ name: a.querySelector(".tp-row__name").textContent.trim(), side: a.querySelector(".tp-row__side").textContent.replace(/\s+/g, " ").trim(), done: !!a.querySelector(".tp-row__done"), bar: a.querySelector(".tp-row__bar")?.getAttribute("aria-valuenow") || null, cur: a.getAttribute("aria-current") })));
chk(rows2[0].done && /\d.* · \d+%/.test(rows2[0].side), "E. a chapter all typed has a check with its speed and accuracy", JSON.stringify(rows2[0]));
chk(!rows2[1].done && Number(rows2[1].bar) > 0, "E. a chapter part typed has a small bar", JSON.stringify(rows2[1]));
eq(rows2[2].side, "2 pages", "E. a chapter not begun says its pages");
eq(rows2.map((r) => r.cur), [null, "true", null, null], "E. the chapter the place is in is marked");
const runs3 = await textRuns(p, BOOK.id);
eq(runs3.length, 3, "E. three runs in all");
const prof3 = await profile(p);
eq(prof3.textStats[BOOK.id].n, 3, "E. the totals count three");
const n3 = await numbers(p);
const avg = runs3.reduce((s, r) => s + r.wpm, 0) / 3;
chk(nearly(n3.Speed.value, avg, 0.1), "E. Speed is the average of the runs", `${n3.Speed.value} vs ${avg}`);
const left3 = hours(n3.Left.value);
chk(left3 <= left1, "F. Left falls as pages are typed", `${left1} -> ${left3}`);
chk(/3 runs/.test(n3.Speed.tip), "E. the tooltip counts 3 runs", n3.Speed.tip);
/* Typed time equals the runs' time. */
const typedMs = prof3.textStats[BOOK.id].ms;
chk(typedMs > 0, "E. the time typed is kept", String(typedMs));

// Start with a slow history, to see Left fall by hours.
await seedPlace(p, ONE.id, []);
await p.evaluate(async (id) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const { addTextRun } = await import("/assets/js/engine/text-stats.js");
  updateActive((pr) => {
    const entry = { wpm: 10, acc: 90, chars: 200, errors: 20, ms: 240000 };
    addTextRun(pr, entry, { bookSlug: "custom:" + id, bookCh: 0 });
    pr.sessions = [{ ...entry, at: new Date().toISOString(), link: { v: 1, bookSlug: "custom:" + id, bookCh: 0 } }, ...(pr.sessions || [])];
    pr.sessions[0].tx = 2;
    return pr;
  });
}, ONE.id);
await openText(p, B, ONE.id);
const slow0 = await numbers(p);
chk(nearly(slow0.Speed.value, 10, 0.06) && nearly(slow0.Accuracy.value, 90, 0.5), "F. Speed and Accuracy are those of the run", `${slow0.Speed.value} ${slow0.Accuracy.value}`);
const leftA = hours(slow0.Left.value);
await seedPlace(p, ONE.id, Array.from({ length: 12 }, (_, i) => `0:p${i}`));
await openText(p, B, ONE.id);
const leftB = hours((await numbers(p)).Left.value);
chk(leftA > leftB && leftB > 0, "F. Left falls when pages are typed, at the speed of this text", `${leftA} min -> ${leftB} min`);

console.log("\n## G. One chapter lists pages; a long text pages its rows");
await seedPlace(p, ONE.id, Array.from({ length: 6 }, (_, i) => `0:p${i}`));
await openText(p, B, ONE.id);
const pg = await p.$$eval("#tp-rows a.tp-row", (as) => as.map((a) => ({ name: a.querySelector(".tp-row__name").textContent.trim(), href: a.getAttribute("href"), done: !!a.querySelector(".tp-row__done"), cur: a.getAttribute("aria-current") })));
eq(pg.map((r) => r.name), ["Page 1", "Page 2", "Page 3"], "G. a text of one chapter lists its pages");
eq(pg[2].href, `/practice/?book=custom%3A${ONE.id}&ch=0&page=2`, "G. …each links to its address");
eq(pg.map((r) => r.done), [true, false, false], "G. …a check where every paragraph of the page is typed");
eq(pg.map((r) => r.cur), [null, "true", null], "G. …and the page the place is in is marked");
eq(await text(p, "#tp-line"), "Page 2/3 · 42%", "G. the line says Page 2/3");
await seedPlace(p, BIG.id, []);
await openText(p, B, BIG.id);
eq(await p.$$eval("#tp-rows a.tp-row", (a) => a.length), 60, "G. 134 pages: 60 rows at first");
eq(await text(p, "#tp-show-more"), "Show 60 more", "G. …and a button that says how many more");
await p.click("#tp-show-more");
eq(await p.$$eval("#tp-rows a.tp-row", (a) => a.length), 120, "G. …a press adds 60");
eq(await p.evaluate(() => document.activeElement && document.activeElement.classList.contains("tp-row") && document.activeElement.querySelector(".tp-row__name").textContent), "Page 61", "G. …focus goes to the first row added");
eq(await text(p, "#tp-show-more"), "Show 14 more", "G. …the last press says what is left");
await p.click("#tp-show-more");
eq(await p.$$eval("#tp-rows a.tp-row", (a) => a.length), 134, "G. …and shows it all");
chk(await p.evaluate(() => document.querySelector("#tp-more-rows").hidden), "G. …with no button after it");
await seedPlace(p, BIG.id, ["0:p500"]);
await openText(p, B, BIG.id);
const farRows = await p.$$eval("#tp-rows a.tp-row", (a) => a.length);
chk(farRows >= 84 && farRows < 134 && await p.evaluate(() => document.querySelector('#tp-rows a[aria-current="true"]')?.textContent.includes("Page 84")), "G. a place past the first 60 is shown, marked", `rows ${farRows}`);
await ctx.close();

// ══ H: Save as lesson ════════════════════════════════════════════
console.log("\n## H. Save as lesson");
({ ctx, p } = await open());
await seedTexts(p, [BOOK, ONE]);
await openText(p, B, BOOK.id);
eq(await p.evaluate(() => ({ role: document.querySelector("#tp-lesson").getAttribute("role"), on: document.querySelector("#tp-lesson").getAttribute("aria-checked"), name: document.querySelector("#tp-lesson .glist__label").firstChild.textContent.trim(), sub: document.querySelector("#tp-lesson-sub").textContent.trim() })), { role: "switch", on: "false", name: "Save as lesson", sub: "Lists this text under Lessons." }, "H. a switch, off, with one line under it");
await p.click("#tp-lesson");
eq(await p.getAttribute("#tp-lesson", "aria-checked"), "true", "H. pressing turns it on");
chk(await p.evaluate((id) => JSON.parse(localStorage.getItem("tt:custom-texts")).find((x) => x.id === id).forLesson === true, BOOK.id), "H. …and the text is saved as a lesson");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForSelector("#tp-body:not([hidden])");
eq(await p.getAttribute("#tp-lesson", "aria-checked"), "true", "H. it survives a reload");
await p.goto(B + "/lessons/", { waitUntil: "domcontentloaded" });
await p.waitForFunction((t) => document.body.textContent.includes(t), "The Gate Book", { timeout: 15000 }).catch(() => {});
chk(await p.evaluate(() => document.body.textContent.includes("The Gate Book")), "H. /lessons/ lists the text");
await openText(p, B, BOOK.id);
await p.click("#tp-lesson");
eq(await p.getAttribute("#tp-lesson", "aria-checked"), "false", "H. pressing again turns it off");
await p.goto(B + "/lessons/", { waitUntil: "domcontentloaded" });
await p.waitForTimeout(1500);
chk(await p.evaluate(() => !document.body.textContent.includes("The Gate Book")), "H. …and /lessons/ no longer lists it");
await pressItem(p, BOOK.id, "pin", { base: B });
eq(await p.getAttribute("#tp-lesson", "aria-checked"), "true", "H. (the gates' helper presses the same switch)");
await pressItem(p, BOOK.id, "pin", { base: B });

// ══ I: More ══════════════════════════════════════════════════════
console.log("\n## I. More");
await seedPlace(p, BOOK.id, Array.from({ length: 7 }, (_, i) => `0:p${i}`));
await p.evaluate(async (id) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const { addTextRun } = await import("/assets/js/engine/text-stats.js");
  updateActive((pr) => { addTextRun(pr, { wpm: 50, acc: 95, chars: 300, errors: 15, ms: 72000 }, { bookSlug: "custom:" + id, bookCh: 0 }); return pr; });
}, BOOK.id);
await openText(p, B, BOOK.id);
await p.click("#tp-more");
const items = await p.$$eval("#tp-menu .more-menu__item", (e) => e.map((x) => x.textContent.trim()));
eq(items, ["Start over", "Edit", "Duplicate", "Move to folder", "Rename", "Export", "Send as a file", "Remove"], "I. More holds Start over (begun), Edit, Duplicate, Move to folder, Rename, Export, Send as a file, Remove");
chk(await p.evaluate(() => document.activeElement.closest("#tp-menu") !== null), "I. …focus goes into the menu");
await p.keyboard.press("Escape");
eq(await p.evaluate(() => document.activeElement.id), "tp-more", "I. Escape closes it and focus is back on More");
// Start over
await pressItem(p, BOOK.id, "start-over");
await confirmOk(p);
await p.waitForFunction(() => document.querySelector("#tp-continue").textContent.trim() === "Start", null, { timeout: 10000 });
const after = await profile(p);
chk(!after.bookProgress || !after.bookProgress["custom:" + BOOK.id], "I. Start over clears the place");
chk(after.textStats && after.textStats[BOOK.id] && after.textStats[BOOK.id].n >= 1, "I. …and keeps the numbers", JSON.stringify(after.textStats && after.textStats[BOOK.id]));
chk(!(await numbers(p)).Speed.value.includes("None"), "I. …on the page too");
chk(await p.evaluate(async () => { document.querySelector("#tp-more").click(); return !document.querySelector('#tp-menu [data-action="start-over"]'); }), "I. a text not begun has no Start over");
await p.keyboard.press("Escape");
// Rename
await pressItem(p, BOOK.id, "rename");
eq(await p.evaluate(() => document.activeElement.id), "tp-rename-field", "I. Rename opens a field with focus in it");
await p.fill("#tp-rename-field", "A New Name");
await p.keyboard.press("Enter");
await p.waitForFunction(() => document.querySelector("#tp-title").textContent === "A New Name", null, { timeout: 10000 });
chk(await p.evaluate((id) => JSON.parse(localStorage.getItem("tt:custom-texts")).find((x) => x.id === id).title === "A New Name", BOOK.id), "I. …the title is renamed");
// Export
await pressItem(p, BOOK.id, "export");
eq(await p.evaluate(() => document.activeElement.dataset.action), "export-txt", "I. Export opens the formats with focus in them");
const [dl] = await Promise.all([p.waitForEvent("download", { timeout: 30000 }), p.click('[data-action="export-txt"]')]);
const body = await readFile(await dl.path(), "utf8");
chk(/A New Name/.test(body) && /Alpha one two three 0\./.test(body), "I. Export as plain text downloads the text", dl.suggestedFilename());
eq(await p.evaluate(() => document.activeElement.id), "tp-more", "I. …and focus goes back to More");
// Remove, then Delete for good (release 488)
const kept = await profile(p);
await pressItem(p, BOOK.id, "remove");
await p.waitForURL((u) => new URL(u).pathname === "/texts/", { timeout: 20000 });
const afterRemove = await profile(p);
chk(!(await p.evaluate((id) => JSON.parse(localStorage.getItem("tt:custom-texts")).some((x) => x.id === id), BOOK.id)), "I. Remove goes back to the list, and the text is off it");
eq(afterRemove.textStats && afterRemove.textStats[BOOK.id], kept.textStats && kept.textStats[BOOK.id], "I. …and its totals stay while it is removed");
await p.click("#removed-link");
await p.click(`#removed-${BOOK.id} [data-action="delete-for-good"]`);
await confirmOk(p);
await p.waitForSelector("#removed-empty", { timeout: 20000 });
const gone = await profile(p);
chk(!(gone.textStats && gone.textStats[BOOK.id]) && !Object.keys(gone.textCh || {}).some((k) => k.startsWith(BOOK.id + "#")), "I. Delete for good removes the totals");

console.log("\n## J. Runs from before are folded in once");
await p.evaluate(async (id) => {
  const { updateActive } = await import("/assets/js/profiles.js");
  const at = new Date().toISOString();
  const mk = (wpm, ch, link, extra = {}) => ({ at, wpm, acc: 96, chars: 100, errors: 4, ms: 24000, link: { v: 1, ...link }, ...extra });
  updateActive((pr) => {
    delete pr.textStats; delete pr.textCh; delete pr.textStatsAt; delete pr.textPast;
    pr.sessions = [
      mk(40, 0, { bookSlug: "custom:" + id, bookCh: 0 }),
      mk(60, 1, { bookSlug: "custom:" + id, bookCh: 1 }),
      mk(70, 0, { mode: "custom", customId: id }),
      mk(300, 0, { bookSlug: "custom:" + id, bookCh: 0 }, { suspect: true }),
      mk(55, 0, { bookSlug: "alice-in-wonderland", bookCh: 0 }),
      ...(pr.sessions || []),
    ];
    return pr;
  });
}, ONE.id);
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForTimeout(800);
const folded = await profile(p);
eq([folded.textPast && folded.textPast[ONE.id] && folded.textPast[ONE.id].n, !!folded.textStatsAt], [2, true], "J. the two runs kept before are taken into the past, on the first load");
chk(!(folded.textStats && folded.textStats[ONE.id]), "J. …and are not in the live totals, which are the account's sums");
chk(folded.sessions.find((s) => s.link && s.link.customId === ONE.id).tx === undefined, "J. a word test is not counted");
chk(folded.sessions.find((s) => s.suspect).tx === undefined, "J. a flagged run is not counted");
await p.reload({ waitUntil: "domcontentloaded" });
await p.waitForTimeout(800);
eq((await profile(p)).textPast[ONE.id].n, 2, "J. …and taken once: a second load adds nothing");
await openText(p, B, ONE.id);
chk(nearly((await numbers(p)).Speed.value, (40 + 60) / 2, 0.1), "J. the page shows them", (await numbers(p)).Speed.value);
// A real word test is not counted.
await p.evaluate(async (id) => {
  const { setPlayConfig } = await import("/assets/js/engine/custom-text.js");
  setPlayConfig(id, { mode: "repeat", limit: { kind: "words", n: 4 }, filter: "" });
}, ONE.id);
const totalOf = async () => (await p.evaluate(async (id) => { const { getActive } = await import("/assets/js/profiles.js"); const { textTotals } = await import("/assets/js/engine/text-stats.js"); const t = textTotals(getActive(), id); return t ? t.runs : 0; }, ONE.id));
const nBefore = await totalOf();
const sBefore = (await profile(p)).sessions.length;
await p.goto(`${B}/practice/?mode=custom&custom=${ONE.id}&cm=1`, { waitUntil: "domcontentloaded" });
await p.waitForSelector("#tt-text .tt-char", { timeout: 30000 });
await p.click("#tt-stage").catch(() => {});
await p.focus("#tt-input").catch(() => {});
await p.keyboard.type(await typingTarget(p), { delay: 70 });
await p.waitForFunction(async (n) => { const { getActive } = await import("/assets/js/profiles.js"); return getActive().sessions.length > n; }, sBefore, { timeout: 30000 });
await p.waitForTimeout(300);
eq(await totalOf(), nBefore, "J. a word test typed for real is not counted");
await ctx.close();

// ══ K: 390 px ════════════════════════════════════════════════════
console.log("\n## K. 390 px");
({ ctx, p } = await open(390));
await seedTexts(p, [WIDE, BOOK]);
await openText(p, B, WIDE.id);
const k1 = await p.evaluate(() => {
  const t = document.querySelector("#tp-title");
  const names = [...document.querySelectorAll(".tp-row__name")];
  return { title: t.scrollWidth <= t.clientWidth, names: names.every((n) => n.scrollWidth <= n.clientWidth), side: document.documentElement.scrollWidth - document.documentElement.clientWidth, noEllipsis: getComputedStyle(t).textOverflow !== "ellipsis" };
});
eq(k1, { title: true, names: true, side: 0, noEllipsis: true }, "K. a long title and a long chapter name wrap, and nothing runs sideways");
await openText(p, B, BOOK.id);
await seedPlace(p, BOOK.id, Array.from({ length: 7 }, (_, i) => `0:p${i}`).concat(["1:p0", "1:p1"]));
await openText(p, B, BOOK.id);
const k2 = await p.evaluate(() => ({ side: document.documentElement.scrollWidth - document.documentElement.clientWidth, cols: new Set([...document.querySelectorAll("#tp-typing .work-typing__card")].map((c) => Math.round(c.getBoundingClientRect().left))).size, names: [...document.querySelectorAll(".tp-row__name")].every((n) => n.scrollWidth <= n.clientWidth), title: document.querySelector("#tp-title").scrollWidth <= document.querySelector("#tp-title").clientWidth }));
eq([k2.side, k2.cols, k2.names, k2.title], [0, 2, true, true], "K. the book at 390: nothing sideways, two cards across, nothing cut");
await openTexts(p, B);
eq(await sideways(p), 0, "K. the list at 390: nothing sideways");
await ctx.close();

// ══ L: accounts ══════════════════════════════════════════════════
console.log("\n## L. On this device only");
({ ctx, p } = await open());
await seedTexts(p, [BOOK]);
await openText(p, B, BOOK.id);
chk(await p.evaluate(() => document.querySelector("#tp-here").hidden), "L. signed out, the line is absent");
if (ACCOUNTS) {
  await p.evaluate((id) => {
    localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "acct1", handle: "x" }, expiresAt: new Date(Date.now() + 86400000).toISOString(), lastVerifiedAt: new Date().toISOString() }));
    localStorage.setItem("tt:sync-keep", JSON.stringify({ v: 1, own: { ["t:" + id]: "acct1" }, gone: {}, texts: {}, away: { acct1: { [id]: "cap" } }, seen: {}, sent: {}, pull: {}, dirty: 0 }));
  }, BOOK.id);
  await openText(p, B, BOOK.id);
  eq(await text(p, "#tp-here"), "On this device only", "L. signed in, a text the account keeps here says so");
  chk(/2,000,000 characters/.test(await p.getAttribute("#tp-here", "data-tip")), "L. …with the reason in a tooltip", await p.getAttribute("#tp-here", "data-tip"));
} else {
  console.log("  (the accounts build is not under test: the signed-in half is skipped)");
}
await ctx.close();

await b.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
