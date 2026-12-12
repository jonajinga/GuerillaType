#!/usr/bin/env node
/* check-book-lines: the first and last lines of the books and today's
   picks (scripts/lib/book-lines.mjs, src/book-lines.njk,
   src/_data/dailyPicks.js, assets/js/today.js; release 27).

   Node:
     A. A paragraph is cut into sentences: an abbreviation or an initial
        ends none, and a sentence that stops inside a quotation goes on
        to its close. A play, a book of verse, a preface, "The End" and a
        closing date give no line.
     B. The built lists (_site): every row's line is the start (or the
        end) of the paragraph its Type link opens, in the book's own
        file; the list's count is the number of rows; no book is listed
        twice.
     C. The built picks: twelve files, a day for every day of the year
        (366), each naming a book, a passage, a fact and a speech that
        exist; no book twice in the year.
   Browser (BASE_URL):
     D. The page: the search narrows a list and the count follows; the
        segmented control moves between the two lists; a row opens a run
        whose text begins with the line.
     E. Today, a page of its own since 14 November 2026: its rows fill
        with the day's picks, each a link, and filling them moves
        nothing. The home page has no Today block, and an old link to
        /#today opens /today/.

   Usage: node scripts/check-book-lines.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-book-lines.mjs */

import fs from "node:fs";
import path from "node:path";
import { sentenceEnds, firstLine, lastLine } from "./lib/book-lines.mjs";
import { pickOf, monthFile } from "../src/assets/js/today.js";

const B = process.env.BASE_URL || "";
const SITE = path.resolve("_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
const book = (paras, genre = "fiction", title = "Chapter 1") => ({ genre, chapters: [{ title, paragraphs: paras.map((text, i) => ({ id: "p" + i, text })) }] });
const unescape = (s) => s.replace(/&quot;/g, "\"").replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");

console.log("\n## A. Sentences and lines");
{
  const t = "Mr. Sherlock Holmes, who was usually very late, was seated at the table. I stood upon the rug.";
  chk(sentenceEnds(t).length === 2 && firstLine(book([t])).text === "Mr. Sherlock Holmes, who was usually very late, was seated at the table.", "an abbreviation ends no sentence");
  chk(firstLine(book(["J. R. Smith came in. He sat."])).text === "J. R. Smith came in.", "nor does an initial");
  chk(firstLine(book(["“Coward! Coward! Coward!” The cry rang out."])).text === "“Coward! Coward! Coward!”", "a sentence that stops inside a quotation goes on to its close");
  chk(lastLine(book(["He left.", "“I dunno. ... Pretty far.”"])).text === "“I dunno. ... Pretty far.”", "and a last line goes back to the quotation's opening");
  chk(lastLine(book(["So we beat on. It was over.", "The End"])).text === "It was over." && lastLine(book(["It was done at last.", "Lausanne, June 27, 1787"])).text === "It was done at last.", "\"The End\" and a closing date are passed over");
  chk(firstLine(book(["A line.\nAnother line."])) === null && firstLine(book(["It began."], "play")) === null && firstLine(book(["It began."], "poetry")) === null, "verse, a play and a book of poems give no line");
  const two = { genre: "fiction", chapters: [{ title: "Preface", paragraphs: [{ id: "p0", text: "This book was written in haste." }] }, { title: "Chapter 1", paragraphs: [{ id: "p0", text: "Call me Ishmael. Some years ago I went to sea." }] }] };
  const f = firstLine(two);
  chk(f.text === "Call me Ishmael." && f.ch === 1 && f.p === "p0" && f.words === 3, "a preface is passed over, and the line knows its chapter and paragraph", JSON.stringify(f));
  chk(firstLine(book(["P h y j s l y d d q f d z x g a s."])) === null, "a line of single letters is no sentence");
}

const haveSite = fs.existsSync(path.join(SITE, "first-lines/index.html"));
if (!haveSite) console.log("\n(no built site: B and C are skipped)");
else {
  console.log("\n## B. The built lists");
  const texts = new Map();
  const bookFile = (slug) => { if (!texts.has(slug)) texts.set(slug, JSON.parse(fs.readFileSync(path.resolve("src/data/books", slug + ".json"), "utf8"))); return texts.get(slug); };
  for (const which of ["first", "last"]) {
    const html = fs.readFileSync(path.join(SITE, `${which}-lines/index.html`), "utf8");
    const rows = [];
    /* Minified: attributes may have lost their quotes, and </li> may be
       left out, so the rows are cut at each <li. */
    const listAt = html.indexOf("lines-list");
    for (const part of html.slice(listAt).split(/<li[\s>]/).slice(1)) {
      const id = /data-id="?([a-z0-9-]+)/.exec(part);
      if (!id) continue;
      const text = /lib-item__title[^>]*>([\s\S]*?)<\/a>/.exec(part);
      const type = /href="?\/practice\/\?book=([a-z0-9-]+)&(?:amp;)?ch=(\d+)&(?:amp;)?p=([a-z0-9-]+)/.exec(part);
      rows.push({ slug: id[1], text: text ? unescape(text[1]) : "", type });
    }
    /* One page for both since 14 November 2026 (plans/quiet.md, section
       7, row D): the count is the list's own, beside its search. */
    const said = /id="?lines-count"?[^>]*>([\d,]+) lines</.exec(html);
    chk(rows.length > 1000 && said && Number(said[1].replace(/,/g, "")) === rows.length, `${which} lines: the list's count is the number of rows`, `${rows.length} rows, count ${said && said[1]}`);
    chk(new Set(rows.map((r) => r.slug)).size === rows.length, `${which} lines: no book twice`);
    const bad = [];
    for (const r of rows) {
      if (!r.type || r.type[1] !== r.slug) { bad.push(r.slug + " (link)"); continue; }
      const b = bookFile(r.slug);
      const ch = b.chapters[Number(r.type[2])];
      const p = ch && ch.paragraphs.find((x) => x.id === r.type[3]);
      const t = p ? p.text.trim() : "";
      if (!r.text || !(which === "first" ? t.startsWith(r.text) : t.endsWith(r.text))) bad.push(r.slug);
    }
    chk(bad.length === 0, `${which} lines: every line ${which === "first" ? "begins" : "ends"} the paragraph its row opens`, bad.slice(0, 6).join(", "));
  }

  console.log("\n## C. The built picks");
  const lib = new Set(JSON.parse(fs.readFileSync(path.join(SITE, "data/library.json"), "utf8")).map((b) => b.slug));
  const passages = new Set(Object.keys(JSON.parse(fs.readFileSync(path.join(SITE, "data/quotes-passages.json"), "utf8"))));
  const facts = new Set(JSON.parse(fs.readFileSync(path.join(SITE, "data/facts.json"), "utf8")).map((f) => f.id));
  const speeches = new Set(JSON.parse(fs.readFileSync(path.join(SITE, "data/speeches.json"), "utf8")).map((s) => s.slug));
  let days = 0;
  const wrong = [], booksSeen = [];
  for (let m = 1; m <= 12; m++) {
    const f = path.join(SITE, `data/daily/${String(m).padStart(2, "0")}.json`);
    const list = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, "utf8")) : [];
    days += list.length;
    for (const d of list) {
      if (!lib.has(d.book.slug) || !d.book.title || !passages.has(d.passage.id) || !d.passage.author || !facts.has(d.fact.id) || !d.fact.topic || !speeches.has(d.speech.slug) || !d.speech.title) wrong.push(`${m}: ${JSON.stringify(d).slice(0, 120)}`);
      booksSeen.push(d.book.slug);
    }
  }
  chk(days === 366, "a day for every day of the year, leap day included", String(days));
  chk(wrong.length === 0, "every pick names a book, a passage, a fact and a speech on the site", wrong.slice(0, 3).join(" | "));
  chk(new Set(booksSeen).size === booksSeen.length, "no book comes twice in the year");
  const feb = JSON.parse(fs.readFileSync(path.join(SITE, "data/daily/02.json"), "utf8"));
  chk(monthFile(new Date("2028-02-29T23:59:00Z")) === "/data/daily/02.json" && pickOf(feb, new Date("2028-02-29T23:59:00Z")) === feb[28] && pickOf(feb, new Date("2027-03-01T00:00:00Z")) === feb[0], "the day is the date in UTC");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));

  console.log("\n## D. A list page");
  await p.goto(B + "/first-lines/", { waitUntil: "load" });
  await p.waitForSelector("#lines-search");
  const all = await p.evaluate(() => document.querySelectorAll("#lines-list > li").length);
  await p.fill("#lines-search", "Ishmael");
  await p.waitForFunction(() => /^\d+ lines?$/.test(document.getElementById("lines-count").textContent.trim()) || /of/.test(document.getElementById("lines-count").textContent), null, { timeout: 8000 }).catch(() => {});
  await p.waitForTimeout(600);
  const found = await p.evaluate(() => ({ count: document.getElementById("lines-count").textContent.trim(), shown: [...document.querySelectorAll("#lines-list > li, [data-lc-flat] > li")].filter((li) => li.offsetParent !== null).map((li) => li.querySelector(".lib-item__title").textContent) }));
  chk(all > 1000 && found.shown.length >= 1 && found.shown.length < 20 && found.shown.includes("Call me Ishmael.") && found.count.includes(String(found.shown.length)), "the search narrows the list and the count follows", JSON.stringify({ all, count: found.count, shown: found.shown.length }));
  const sw = await p.evaluate(() => [...document.querySelectorAll(".lines-switch a")].map((a) => `${a.getAttribute("href")}${a.getAttribute("aria-current") ? "*" : ""}`).join(" "));
  chk(sw === "/first-lines/* /last-lines/", "the two lists are a click apart", sw);
  const href = await p.evaluate(() => { const li = [...document.querySelectorAll("#lines-list > li, [data-lc-flat] > li")].find((x) => x.querySelector(".lib-item__title").textContent === "Call me Ishmael."); return li.querySelector(".lib-item__title").getAttribute("href"); });
  await p.goto(B + href, { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 });
  const target = await p.evaluate(() => window.__tt.target);
  chk(target.startsWith("Call me Ishmael."), "a row opens a run that begins with the line", target.slice(0, 60));

  console.log("\n## E. Today, on /today/");
  const shifts = [];
  await p.exposeFunction("__shift", (v) => shifts.push(v));
  await p.addInitScript(() => { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__shift(e.value); }).observe({ type: "layout-shift", buffered: true }); });
  await p.goto(B + "/today/", { waitUntil: "domcontentloaded" });
  const before = await p.evaluate(() => document.querySelector("#today .glist").getBoundingClientRect().height);
  await p.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
  await p.waitForTimeout(500);
  const now = new Date();
  const want = JSON.parse(fs.readFileSync(path.join(SITE, monthFile(now)), "utf8"))[now.getDate() - 1];
  const t = await p.evaluate(() => ({ h: document.querySelector("#today .glist").getBoundingClientRect().height, links: ["book", "passage", "fact", "speech"].map((k) => { const a = document.getElementById("today-" + k); return [a.getAttribute("href"), a.querySelector("[data-today-pick]").textContent, a.querySelector(".glist__label").firstChild.textContent.trim(), !!a.querySelector(".glist__chevron")]; }) }));
  chk(JSON.stringify(t.links.map((l) => l[2])) === JSON.stringify(["Book", "Passage", "Fact", "Speech"]) && t.links.every((l) => l[3]), "a row for each pick, its kind and a chevron", JSON.stringify(t.links.map((l) => l[2])));
  chk(t.links[0][0] === `/practice/?book=${want.book.slug}&ch=${want.book.ch}&p=${want.book.p}` && t.links[0][1] === `${want.book.title}, ${want.book.author}` && t.links[1][0].endsWith(`qid=${want.passage.id}`) && t.links[2][0] === `/practice/?book=fact:${want.fact.id}` && t.links[2][1] === want.fact.first && t.links[3][0] === `/practice/?book=${want.speech.slug}&ch=${want.speech.ch}&${want.speech.whole ? "page=0" : `p=${want.speech.p}`}`, "Today names the day's book (its paragraph to type), passage, fact and speech, each a link", JSON.stringify(t.links));
  chk(before > 150 && Math.abs(t.h - before) < 0.5 && shifts.reduce((a, b) => a + b, 0) < 0.005, "the list keeps its room, and filling it moves nothing", JSON.stringify({ before, after: t.h, shifts }));
  await p.goto(B + "/", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("today") && !document.querySelector('script[src*="/today.js"]')), "the home page has no Today block");
  /* From another page, so the address is loaded and not only scrolled. */
  await p.goto("about:blank");
  await p.goto(B + "/#today", { waitUntil: "load" });
  await p.waitForURL((u) => u.pathname === "/today/", { timeout: 10000 }).catch(() => {});
  chk(new URL(p.url()).pathname === "/today/", "an old link to /#today opens /today/", p.url());
  for (const [href] of [t.links[1], t.links[2]]) {
    const r = await p.goto(B + href, { waitUntil: "load" });
    chk(r.ok(), `the pick's page opens: ${href.slice(0, 50)}`);
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks D and E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
