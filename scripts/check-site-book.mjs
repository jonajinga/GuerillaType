#!/usr/bin/env node
/* check-site-book: release 64, a site-wide book (plans/social.md,
   section 6, 64; plans/boards.md, "Release 64, a site-wide book";
   engine/site-book.js, engine/site-book-season.js, engine/site-totals.js,
   the Worker's src/totals, src/site-book.njk, pages/site-book-boot.js,
   pages/practice-boot.js). The account service's side is also tested in
   workers/api/test/site-book.test.ts.

   The rule the plan names: only runs of that book count, and the total
   is computed from the records.

   Node:
     A. The setting: one book of the library, not held back, its chapter
        sizes the book's own, for a season written as a quarter.
     B. The record: only a run of the season's book names it, as
        "slug:chapter"; the service takes the field on a book run,
        finished or ended early, and on nothing else, and it adds no
        counter of the site totals.
     C. Only runs of that book count: another book, another chapter, a
        chapter not yet open, another mode or a restart adds nothing; a
        run of the open chapter adds its correct characters, at most the
        chapter's.
     D. The total is computed from the records: a season played through
        record by record, the progress the sum of what each added, each
        chapter up to its size, the next chapter opening when the open
        one is typed once over (64.2 A), the true figures from the first
        run (a run of one, and of two, shows them), and the book done when
        every chapter is.
     E. What the page and the card say (64.4 A), and an answer about
        another season or book not shown.
     F. The rules in the code: the service counts only through
        bookCount and answers only through progressOf; the page exists
        with accounts only; Library's row; the guide and privacy page.
   Browser (BASE_URL; the service is answered by the gate itself, in
   whichever build was made, read from the page's gt-api tag):
     G. Accounts off: no /site-book/, no link on Library's page, and a run
        of the book sends nothing.
     H. Accounts on: the page with an answer (the progress, the open
        chapter, the chapters, the button), a null answer from a service
        from before 22 November 2026, a finished
        book, an answer about another book, an older service; a run of
        the book sends its chapter and the card shows what was added; a
        run of another book names no book.

   Usage: node scripts/check-site-book.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-site-book.mjs */

import { readFileSync, existsSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { makeRecord, recordRows } from "../src/assets/js/engine/site-totals.js";
import {
  SITE_BOOK, SITE_BOOK_PATH, bookOf, seasonKey, isBookKey, runBookKey, countsOf, openChapter,
  bookCount, progressOf, readProgress, progressLine, cardLine,
} from "../src/assets/js/engine/site-book.js";
import SEASON from "../src/assets/js/engine/site-book-season.js";
import * as SB from "../src/assets/js/engine/site-book.js";
import { chapterSizes } from "./lib/site-book.mjs";

const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(new URL(`../${p}`, import.meta.url), "utf8");
const imp = (f) => import(pathToFileURL(resolve(f)).href).then((m) => m.default);

const book = SITE_BOOK;
const sum = (a) => a.reduce((s, n) => s + n, 0);

console.log("## A. The setting");
{
  chk(!!book && book.season === SEASON.season && book.slug === SEASON.slug, "the season's book is a whole setting (season, slug, chapters)", JSON.stringify(SEASON).slice(0, 120));
  chk(/^\d{4}-Q[1-4]$/.test(book.season), "the season is a calendar quarter", book.season);
  const file = `src/data/books/${book.slug}.json`;
  chk(existsSync(file), "the book is in the library's files", file);
  const drafts = await imp("src/_data/bookDrafts.js");
  chk(!Object.hasOwn(drafts, book.slug), "and is not held back from the library (bookDrafts.js)");
  const own = existsSync(file) ? chapterSizes(JSON.parse(readFileSync(file, "utf8"))) : [];
  chk(JSON.stringify(own) === JSON.stringify(book.chapters), "each chapter's characters are the book's own, as its page counts them (run scripts/site-book-season.mjs after changing the book)", `${JSON.stringify(own)} vs ${JSON.stringify(book.chapters)}`);
  chk(book.slug === "alice-in-wonderland" && book.chapters.length === 12, "the first book is Alice's Adventures in Wonderland, twelve chapters (64.1 A)", `${book.slug}, ${book.chapters.length}`);
  chk(!("MIN_RUNS" in SB), "no floor of runs, as on the site totals");
  chk(seasonKey() === `${book.season}:${book.slug}`, "the counts are kept by season and book, so a new choice starts from nothing", seasonKey());
  chk(bookOf({ ...SEASON, season: "winter" }) === null && bookOf({ ...SEASON, chapters: [] }) === null && bookOf({ ...SEASON, slug: "Bad Slug" }) === null && bookOf({ ...SEASON, chapters: [10, 0] }) === null,
    "a setting that is not one is refused");
}

/* A record as the page makes it, from a run. */
const RUN = (o) => ({ outcome: "done", mode: "book", lang: "english", layout: "qwerty", chars: 900, keys: 950, seconds: 60, wpm: 60, acc: 97, ...o });
const REC = (o) => ({ o: "done", m: "book", l: "english", k: "qwerty", c: 900, x: 950, s: 60, w: "60", a: "97", ...o });
const key = (ch) => `${book.slug}:${ch}`;

console.log("\n## B. The record");
{
  chk(runBookKey(book.slug, 0) === key(0) && runBookKey(book.slug, book.chapters.length - 1) === key(book.chapters.length - 1),
    "a run of the season's book names it and its chapter");
  chk(runBookKey("alice-adams", 0) === null && runBookKey("custom:c_1", 0) === null && runBookKey("wiki:en:123", 0) === null && runBookKey(book.slug, book.chapters.length) === null && runBookKey(book.slug, -1) === null && runBookKey(book.slug, null) === null,
    "another book, your own text, an article or a chapter the book has not names nothing");
  chk(makeRecord(RUN({ book: key(2) })).b === key(2) && makeRecord(RUN({ outcome: "early", book: key(2) })).b === key(2), "the record carries it on a finished run and on one ended early");
  chk(!("b" in makeRecord(RUN({ book: null }))) && !("b" in makeRecord(RUN({ mode: "time", book: key(2) }))) && !("b" in makeRecord(RUN({ book: "Not A Key" }))),
    "and on nothing else");
  chk(JSON.stringify(makeRecord({ outcome: "restart", book: key(2) })) === '{"o":"restart"}', "a restart sends no more than before");
  const plain = recordRows(REC({}));
  const named = recordRows(REC({ b: key(2) }));
  chk(!!named && JSON.stringify(named) === JSON.stringify(plain), "the service takes the field, and it adds no counter of the site totals", JSON.stringify(named));
  chk(!!recordRows(REC({ o: "early", b: key(2) })), "on a run ended early too");
  chk(recordRows(REC({ m: "time", b: key(2) })) === null && recordRows(REC({ b: "Alice:2" })) === null && recordRows(REC({ b: `${book.slug}:x` })) === null && recordRows(REC({ b: 3 })) === null,
    "a key on another mode, or a key that is not one, refuses the record");
  chk(isBookKey(key(0)) && !isBookKey(`${book.slug}:1000`) && !isBookKey(`${book.slug}`), "a key is a slug and a chapter's index");
}

console.log("\n## C. Only runs of that book count");
{
  const zero = book.chapters.map(() => 0);
  chk(JSON.stringify(bookCount(REC({ b: key(0) }), zero)) === JSON.stringify({ ch: 0, add: 900 }), "a run of the open chapter adds its correct characters (64.3 A)");
  chk(bookCount(REC({ o: "early", b: key(0), c: 120 }), zero).add === 120, "a run ended early adds what it typed correctly");
  chk(bookCount(REC({ b: "alice-adams:0" }), zero) === null, "a run of another book adds nothing");
  chk(bookCount(REC({ b: key(1) }), zero) === null && bookCount(REC({ b: key(5) }), zero) === null, "a chapter not yet open adds nothing");
  const one = zero.slice(); one[0] = book.chapters[0];
  chk(bookCount(REC({ b: key(0) }), one) === null && bookCount(REC({ b: key(1) }), one).ch === 1, "a chapter already typed adds nothing; the next one counts");
  chk(bookCount(REC({ m: "time", b: key(0) }), zero) === null && bookCount({ o: "restart" }, zero) === null && bookCount(REC({}), zero) === null && bookCount(REC({ b: key(0), c: 0 }), zero) === null,
    "another mode, a restart, a run without the field or with nothing typed adds nothing");
  chk(bookCount(REC({ b: key(0), c: 50000, s: 2500 }), zero).add === book.chapters[0], "a run adds at most its chapter's characters");
  chk(bookCount(REC({ b: key(0) }), zero, null) === null, "with no book this season nothing counts");
}

console.log("\n## D. The total is computed from the records");
{
  /* A season played through, record by record, as the service keeps it:
     one row a chapter, its characters and its runs. */
  const rows = [];
  let given = 0;
  const send = (rec) => {
    const r = recordRows(rec) ? bookCount(rec, countsOf(rows)) : null;
    if (!r) return 0;
    const row = rows.find((x) => x.ch === r.ch);
    if (row) { row.n += r.add; row.runs += 1; } else rows.push({ ch: r.ch, n: r.add, runs: 1 });
    given += r.add;
    return r.add;
  };
  let p = progressOf(rows);
  chk(p.open === 0 && p.typed === 0 && p.pct === 0 && p.chapterPct === 0 && p.total === sum(book.chapters), "before any run: the open chapter, at 0", JSON.stringify(p));
  send(REC({ b: key(0), c: 100 }));
  p = progressOf(rows);
  chk(p.typed === 100 && p.chapterPct === Math.floor(10000 / book.chapters[0]), "one run: its 100 characters show at once", JSON.stringify(p));
  send(REC({ b: key(0), c: 100 }));
  p = progressOf(rows);
  chk(p.typed === 200 && p.chapterPct === Math.floor(20000 / book.chapters[0]), "two runs: their 200 characters", JSON.stringify(p));
  for (let i = 0; i < 7; i++) send(REC({ b: key(0), c: 100 }));
  send(REC({ b: "alice-adams:0", c: 5000, s: 300 }));
  send(REC({ b: key(4), c: 5000, s: 300 }));
  send(REC({ m: "words", c: 5000, s: 300 }));
  send(REC({ b: key(0), c: 100 }));
  p = progressOf(rows);
  chk(p.typed === 1000 && given === 1000 && p.pct === Math.floor(100000 / sum(book.chapters)) && p.chapterPct === Math.floor(100000 / book.chapters[0]),
    "the figures are the sum of what each run of the open chapter added, and nothing else", JSON.stringify(p));
  /* Type the first chapter through, and more. */
  while (progressOf(rows).open === 0) send(REC({ b: key(0), c: 2000, s: 100 }));
  p = progressOf(rows);
  chk(p.open === 1 && p.typed === book.chapters[0] && p.chapterPct === 0, "the next chapter opens once the open one is typed once over, with no calendar (64.2 A)", JSON.stringify(p));
  chk(countsOf(rows)[0] >= book.chapters[0] && p.typed === sum(countsOf(rows).map((n, k) => Math.min(n, book.chapters[k]))), "each chapter counts up to its size");
  const before = JSON.stringify(rows);
  send(REC({ b: key(0), c: 500 }));
  chk(JSON.stringify(rows) === before, "a run of the closed chapter changes nothing");
  for (let ch = 1; ch < book.chapters.length; ch++) while (progressOf(rows).open === ch) send(REC({ b: key(ch), c: 2400, s: 100 }));
  p = progressOf(rows);
  chk(p.open === null && p.pct === 100 && p.typed === sum(book.chapters) && p.chapterPct === null, "every chapter typed: the book is done, at 100%", JSON.stringify(p));
  chk(send(REC({ b: key(11), c: 500 })) === 0, "and no run counts after it");
  chk(openChapter([], book) === 0 && progressOf([], book).open === 0 && countsOf([{ ch: 99, n: 5 }, { ch: 1, n: -4 }]).every((n) => n === 0), "no rows is the first chapter, and a stray row counts for nothing");
}

console.log("\n## E. What the page and the card say");
{
  const total = sum(book.chapters);
  const ans = { season: book.season, slug: book.slug, open: 2, typed: 38000, total, pct: Math.floor(3800000 / total), chapterPct: 41 };
  const p = readProgress(ans);
  chk(!!p && progressLine(p) === `${p.pct}% of the book. 38,000 of ${total.toLocaleString("en-US")} characters.`, "the percent and \"N of M characters\" (64.4 A)", p && progressLine(p));
  chk(progressLine(readProgress({ ...ans, typed: null, pct: null, chapterPct: null })) === "Too few runs yet to show the progress.", "a null answer, from a service from before 22 November 2026, a line and no number");
  chk(readProgress({ ...ans, slug: "alice-adams" }) === null && readProgress({ ...ans, season: "2027-Q1" }) === null && readProgress({ ...ans, open: 12 }) === null && readProgress({ ...ans, pct: 101 }) === null && readProgress({ ...ans, typed: total + 1 }) === null,
    "an answer about another book or season, or with a number out of its place, is not shown");
  chk(readProgress({ ...ans, open: null, typed: total, pct: 100, chapterPct: null }).open === null, "a finished book is an answer");
  chk(cardLine({ added: 1204, ch: 2, open: 2, pct: 41 }) === "Your run added 1,204 characters to the site’s book. It is 41% typed.", "the card says what the run added, and the book's percent");
  chk(cardLine({ added: 1204, ch: 2, open: 2, pct: null }) === "Your run added 1,204 characters to the site’s book.", "and no percent in a null answer");
  chk(cardLine({ added: 0, ch: 5, open: 2, pct: 41 }) === "Only chapter 3 counts toward the site’s book now.", "a run of another chapter is told which counts");
  chk(cardLine({ added: 0, ch: 11, open: null, pct: 100 }) === "The site has typed the whole of this season’s book.", "a run after the book is done is told so");
  chk(cardLine(null) === null && cardLine({ added: "5" }) === null && cardLine({ added: 0, ch: 2, open: 2 }) === null, "with no answer, or nothing to say, no line");
}

console.log("\n## F. The rules in the code");
{
  const routes = read("workers/api/src/totals/routes.ts");
  chk(/const add = bookCount\(rec, counts\)/.test(routes) && (routes.match(/INSERT INTO site_book/g) || []).length === 1 && /if \(add\) \{\s*await env\.DB\.prepare\(`INSERT INTO site_book/.test(routes),
    "the service adds to the book only through bookCount, in one place");
  chk(/keptAnswer\(request, env, "book:" \+ key, 60, async \(\) => \{[\s\S]{0,300}return progressOf\(rows\);\n  \}\);/.test(routes) && /SELECT ch, n, runs FROM site_book WHERE season = \?/.test(routes), "and answers only with progressOf, from the season's rows");
  chk(/pathname === "\/totals\/book"\) return totals\.book\(/.test(read("workers/api/src/index.ts")), "GET /totals/book is routed");
  chk(existsSync("workers/api/migrations/0036_site_book.sql") && /CREATE TABLE IF NOT EXISTS site_book/.test(read("workers/api/migrations/0036_site_book.sql")), "migration 0036 makes the table, also made on first use");
  const data = read("src/site-book.11tydata.js");
  chk(/permalink: on \? "\/site-book\/" : false/.test(data) && /const on = !!site\.accounts\.enabled/.test(data), "the page is built with accounts only, as /totals/ is");
  const nav = read("src/_data/navigation.js");
  chk(/\.\.\.\(ACCOUNTS \? \[\s*\{ label: "This season's book", href: "\/site-book\/"/.test(nav), "Library's row, This season's book, with accounts only");
  const site = await imp("src/_data/site.js");
  const navData = await imp("src/_data/navigation.js");
  const lib = navData.sections.find((s) => s.id === "library");
  const has = lib.groups[0].items.some((i) => i.href === SITE_BOOK_PATH);
  chk(has === !!site.accounts.enabled && (!has || lib.groups[0].items[2].href === SITE_BOOK_PATH), `in this build (accounts ${site.accounts.enabled ? "on" : "off"}) the row is ${site.accounts.enabled ? "after Today and Shelves" : "not there"}`);
  const { sectionOf } = await import("../src/assets/js/nav-current.js");
  chk(sectionOf("/site-book/") === "library", "the page marks Library current");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/book: siteBookRun\(\) \},\s*\{ onBook:/.test(boot) && /return runBookKey\(state\.bookSlug, state\._bookChIx\);/.test(boot), "the practice page names the chapter only through runBookKey");
  chk(/const line = cardLine\(r\._siteBook\);/.test(boot), "and the card's line only from the service's answer");
  const tpl = read("src/site-book.njk");
  chk(/href="\/menu\/library\/"/.test(tpl) && /data-sb-line role="status"/.test(tpl) && /href="\/guide\/the-sites-book\/"/.test(tpl), "the page goes back to Library, says its progress in a status line, and has its guide link");
  chk(/^<h2 id="the-sites-book">The site's book<\/h2>$/m.test(read("src/_includes/partials/guide/the-sites-book.md")) && /site\.accounts\.enabled %\}\{% include "partials\/guide\/the-sites-book\.md" %\}/.test(read("src/guide.md")) && /slug: "the-sites-book"[^\n]*accounts: true/.test(read("scripts/lib/guide/map/library-and-reading.mjs")), "the guide has The site's book, with accounts only");
  chk(/A run of \[this season's book\]\(\/site-book\/\) also names the book and the chapter; no other book is ever named\./.test(read("src/privacy.md")), "the privacy page says what a run of it sends");
  chk(/"site-book"/.test(read("scripts/release-check.mjs").split("const BOTH_BUILDS")[1].split(";")[0]), "release-check runs this gate in both builds");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const total = sum(book.chapters);
  const ANSWER = { season: book.season, slug: book.slug, open: 2, typed: book.chapters[0] + book.chapters[1] + 4000, total, pct: Math.floor(((book.chapters[0] + book.chapters[1] + 4000) * 100) / total), chapterPct: Math.floor(400000 / book.chapters[2]) };
  async function page(answer, runAnswer = { ok: true, book: { added: 640, ch: 0, open: 0, pct: 3 } }, init = null) {
    const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    if (init) await ctx.addInitScript(init);
    const asked = [], sent = [];
    await ctx.route(/\/totals\/book$/, async (route) => {
      asked.push({ cookie: (await route.request().allHeaders()).cookie || "" });
      if (answer === "fail") return route.abort();
      if (answer === 404) return route.fulfill({ status: 404, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"error":"not_found"}' });
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(answer) });
    });
    await ctx.route(/\/totals\/run$/, async (route) => {
      sent.push(route.request().postData());
      await route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: JSON.stringify(runAnswer) });
    });
    await ctx.route(/\/totals\/(pb|text\/.*|words\/.*)$/, (route) => route.fulfill({ status: 200, contentType: "application/json", headers: { "Access-Control-Allow-Origin": "*" }, body: '{"pb":null,"runs":null,"wpm":null,"words":null}' }));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 160)));
    return { ctx, p, asked, sent };
  }
  const bookPage = async (p) => {
    const res = await p.goto(`${B}${SITE_BOOK_PATH}`, { waitUntil: "load" });
    if (!res || res.status() !== 200) return { status: res ? res.status() : 0 };
    await p.waitForFunction(() => { const l = document.querySelector("[data-sb-line]"); return l && l.textContent !== "Loading the progress."; }, null, { timeout: 8000 }).catch(() => {});
    return p.evaluate(() => {
      const q = (s) => document.querySelector(s);
      const type = q("[data-sb-type]");
      return {
        status: 200,
        h1: q("h1").textContent.trim(),
        line: q("[data-sb-line]").textContent,
        now: !!q("[data-sb-now]"),
        type: type ? type.textContent : null,
        href: type ? type.getAttribute("href") : null,
        states: [...document.querySelectorAll("[data-sb-ch] [data-sb-state]")].map((x) => x.textContent),
        back: (q(".page-title__back") || {}).getAttribute ? q(".page-title__back").getAttribute("href") : null,
      };
    });
  };
  /* Type the start of a page of a book and end the run with Esc: a run
     ended early, which counts what it typed correctly. */
  async function typeSome(p, url) {
    await p.goto(`${B}${url}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target, null, { timeout: 10000 });
    const t = await p.evaluate(() => { const x = window.__tt.target; return Array.isArray(x) ? x.join(" ") : String(x); });
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    /* Slow enough that the run is a person's: the engine marks a run over
       285 wpm as suspect, and a suspect run sends no record. */
    await p.keyboard.type(t.slice(0, 40).replace(/[^\x20-\x7e]/g, " "), { delay: 130 });
    await p.keyboard.press("Escape");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
    await p.waitForTimeout(1200);
  }
  const records = (sent) => sent.map((s) => { try { return JSON.parse(s); } catch { return {}; } }).filter((r) => r.o === "done" || r.o === "early");

  const probe = await browser.newPage();
  await probe.goto(`${B}/practice/`, { waitUntil: "load" });
  const accounts = await probe.evaluate(() => !!document.querySelector('meta[name="gt-api"]'));
  await probe.close();
  console.log(`\n  (a build with accounts ${accounts ? "on" : "off"})`);
  const libraryLinks = async (p) => {
    await p.goto(`${B}/menu/library/all/`, { waitUntil: "load" });
    return p.evaluate(() => [...document.querySelectorAll("main #site a")].map((a) => a.getAttribute("href")));
  };

  if (!accounts) {
    console.log("\n## G. Accounts off");
    const { ctx, p, asked, sent } = await page(ANSWER);
    const b = await bookPage(p);
    chk(b.status === 404, "there is no /site-book/", String(b.status));
    chk(!(await libraryLinks(p)).includes(SITE_BOOK_PATH), "Library's page has no link to it");
    await typeSome(p, `/practice/?book=${book.slug}&ch=0&page=0`);
    chk(asked.length === 0 && sent.length === 0, "a run of the book sends nothing and asks nothing", `${asked.length} ${sent.length}`);
    chk(!(await p.evaluate(() => !!document.getElementById("tt-site-book"))), "and the card has no line about it");
    await ctx.close();
  } else {
    console.log("\n## H. Accounts on");
    {
      const { ctx, p, asked } = await page(ANSWER);
      chk((await libraryLinks(p)).includes(SITE_BOOK_PATH), "Library's page has the link");
      const b = await bookPage(p);
      chk(b.status === 200 && /Alice/.test(b.h1) && b.back === "/menu/library/", "the page has the book's title and goes back to Library", JSON.stringify(b));
      chk(b.line === progressLine(readProgress(ANSWER)), "the progress line is the answer's (64.4 A)", b.line);
      chk(!b.now, "no Now open group: the button names the open chapter and the list marks it", JSON.stringify(b));
      chk(b.type === "Type chapter 3" && b.href === `/practice/?book=${book.slug}&ch=2&page=0`, "one button types it", `${b.type} ${b.href}`);
      chk(b.states.length === 12 && b.states.slice(0, 2).every((s) => s === "Done") && b.states[2] === "Open" && b.states.slice(3).every((s) => s === "Not yet open"), "the chapters are Done, Open and Not yet open", b.states.join(", "));
      chk(asked.length >= 1 && asked.every((a) => !a.cookie), "the page asks without a cookie", JSON.stringify(asked));
      await ctx.close();
    }
    {
      const { ctx, p } = await page({ ...ANSWER, open: 0, typed: null, pct: null, chapterPct: null });
      const b = await bookPage(p);
      chk(b.line === "Too few runs yet to show the progress." && b.states[0] === "Open", "a null answer from an older service: no number, and the open chapter", JSON.stringify(b));
      await ctx.close();
    }
    {
      const { ctx, p } = await page({ ...ANSWER, open: null, typed: total, pct: 100, chapterPct: null });
      const b = await bookPage(p);
      chk(!b.now && b.states.every((s) => s === "Done") && /The site has typed the whole book\.$/.test(b.line), "a finished book: every chapter Done and no button", JSON.stringify(b));
      await ctx.close();
    }
    {
      const { ctx, p } = await page({ ...ANSWER, slug: "alice-adams" });
      const b = await bookPage(p);
      chk(b.line === "The book is changing. Try again in a few minutes." && b.states[0] === "Open", "an answer about another book is not shown", b.line);
      await ctx.close();
    }
    {
      const { ctx, p } = await page(404);
      const b = await bookPage(p);
      chk(b.line === "The site’s book is not ready yet. Try again later.", "an older service: not ready", b.line);
      await ctx.close();
    }
    {
      const { ctx, p } = await page("fail");
      const b = await bookPage(p);
      chk(b.line === "The progress could not be loaded. Try again in a few minutes.", "no answer: says so", b.line);
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page(ANSWER);
      await typeSome(p, `/practice/?book=${book.slug}&ch=0&page=0`);
      const rec = records(sent)[0] || {};
      chk(rec.m === "book" && rec.b === `${book.slug}:0` && Object.keys(rec).every((k) => ["o", "m", "l", "k", "c", "x", "s", "w", "a", "b", "ta"].includes(k)), "a run of the book sends its chapter and its active seconds (release 311), and nothing more", JSON.stringify(rec));
      const line = await p.evaluate(() => { const e = document.getElementById("tt-site-book"); return e ? { text: e.textContent, href: (e.querySelector("a") || {}).getAttribute ? e.querySelector("a").getAttribute("href") : null } : null; });
      chk(!!line && line.text === "Your run added 640 characters to the site’s book. It is 3% typed." && line.href === SITE_BOOK_PATH, "the card says what the service added, with a link to the book", JSON.stringify(line));
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page(ANSWER, { ok: true });
      await typeSome(p, "/practice/?book=walden&ch=0&page=0");
      const rec = records(sent)[0] || {};
      chk(rec.m === "book" && !("b" in rec), "a run of another book names no book", JSON.stringify(rec));
      chk(!(await p.evaluate(() => !!document.getElementById("tt-site-book"))), "and its card has no line about the site's book");
      await ctx.close();
    }
    {
      const { ctx, p, sent } = await page(ANSWER, undefined, () => { try { localStorage.setItem("tt:count-visits", "0"); } catch {} });
      await typeSome(p, `/practice/?book=${book.slug}&ch=0&page=0`);
      chk(sent.length === 0 && !(await p.evaluate(() => !!document.getElementById("tt-site-book"))), "with Count my visits off, nothing is sent and the card says nothing", String(sent.length));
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
