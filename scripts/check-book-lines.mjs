#!/usr/bin/env node
/* check-book-lines: the first and last lines of the books and today's
   picks (scripts/lib/book-lines.mjs, src/book-lines.njk,
   src/_data/dailyPicks.js, assets/js/today.js; release 27).

   Node:
     A. A paragraph is cut into sentences: an abbreviation or an initial
        ends none, and a sentence that stops inside a quotation goes on
        to its close. A play, a book of verse, a preface, "The End" and a
        closing date give no line.
     B. The built lists (_site), over every page of each: every row's
        line is the start (or the end) of the paragraph its Type link
        opens, in the book's own file; the list's count is the number of
        rows; no book is listed twice; the pager reaches every page; and
        the file the first page goes on from holds the same rows.
     C. The built picks (the day's set; check-today holds what they
        are): a file for each month of the calendar, a day for each of
        its dates, five picks a day, and the leap day by the reader's
        own date.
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
    /* A hundred and fifty rows to a page, and a pager to the rest. */
    const linked = [...new Set([...html.matchAll(new RegExp(`href="?(/${which}-lines/page/\\d+/)`, "g"))].map((m) => m[1]))];
    const built = fs.existsSync(path.join(SITE, `${which}-lines/page`)) ? fs.readdirSync(path.join(SITE, `${which}-lines/page`)).map(Number).sort((a, b) => a - b) : [];
    chk(built.length > 5 && built.every((n, i) => n === i + 2 && linked.includes(`/${which}-lines/page/${n}/`)) && linked.length === built.length, `${which} lines: the first page's pager reaches every page`, `${linked.length} linked, ${built.length} built`);
    const pages = [html, ...built.map((n) => fs.readFileSync(path.join(SITE, `${which}-lines/page/${n}/index.html`), "utf8"))];
    /* Minified: attributes may have lost their quotes, and </li> may be
       left out, so the rows are cut at each <li. */
    for (const part of pages.flatMap((x) => x.slice(x.indexOf("lines-list"), x.indexOf("data-lc-empty")).split(/<li[\s>]/).slice(1))) {
      const id = /data-id="?([a-z0-9-]+)/.exec(part);
      if (!id) continue;
      const text = /lib-item__title[^>]*>([\s\S]*?)<\/a>/.exec(part);
      const type = /href="?\/practice\/\?book=([a-z0-9-]+)&(?:amp;)?ch=(\d+)&(?:amp;)?p=([a-z0-9-]+)/.exec(part);
      const at = (k) => (new RegExp(`data-${k}="?([^"\\s>]+)`).exec(part) || [])[1];
      rows.push({ slug: id[1], text: text ? unescape(text[1]) : "", type, genre: at("f-genre"), words: Number(at("s-length")), year: Number(at("s-year")), more: unescape((/data-more="([^"]*)"|data-more=([^\s>]+)/.exec(part) || []).slice(1).find(Boolean) || "") });
    }
    /* One page for both since 14 November 2026 (plans/quiet.md, section
       7, row D): the count is the list's own, beside its search. */
    const said = /id="?lines-count"?[^>]*>([\d,]+) lines[<,]/.exec(html);
    chk(rows.length > 1000 && said && Number(said[1].replace(/,/g, "")) === rows.length, `${which} lines: the list's count is the number of rows`, `${rows.length} rows, count ${said && said[1]}`);
    chk(new Set(rows.map((r) => r.slug)).size === rows.length, `${which} lines: no book twice`);
    const filed = JSON.parse(fs.readFileSync(path.join(SITE, `data/${which}-lines.json`), "utf8")).rows;
    const other = rows.filter((r, i) => { const [slug, text, title, author, year, genre, words, ch, p] = filed[i] || []; return !(slug === r.slug && text === r.text && `${title} ${author}` === r.more && year === r.year && genre === r.genre && words === r.words && r.type && String(ch) === r.type[2] && p === r.type[3]); });
    chk(filed.length === rows.length && !other.length, `${which} lines: /data/${which}-lines.json holds the same rows, in the same order`, `${filed.length} of ${rows.length}; ${other.slice(0, 4).map((r) => r.slug).join(", ")}`);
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
  /* The day's set (plans/todays-picks.md): a file for each month of the
     calendar, a day for each of its dates, and five picks a day, each
     with an address to type and a name. What the picks are, and that
     each is a text of the Library, is check-today's. */
  const dir = path.join(SITE, "data/daily");
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d{4}-\d{2}\.json$/.test(f)).sort() : [];
  const short = [], wrong = [];
  for (const f of files) {
    const [y, m] = f.slice(0, 7).split("-").map(Number);
    const list = JSON.parse(fs.readFileSync(path.join(dir, f), "utf8"));
    if (list.length !== new Date(y, m, 0).getDate()) short.push(`${f}: ${list.length} days`);
    for (const d of list) if (!Array.isArray(d.p) || d.p.length !== 5 || d.p.some((x) => !x || !/^\/practice\/\?/.test(x.href) || !Array.isArray(x.t) || !x.t.length || !x.why)) wrong.push(`${f}: ${JSON.stringify(d).slice(0, 120)}`);
  }
  chk(files.length >= 13 && short.length === 0, `a file for each month of the calendar, and a day for each of its dates (${files.length} months)`, short.join(" | "));
  chk(wrong.length === 0, "every day has five picks, each with an address to type, a name and a reason", wrong.slice(0, 3).join(" | "));
  const feb = JSON.parse(fs.readFileSync(path.join(dir, "2028-02.json"), "utf8"));
  chk(feb.length === 29 && monthFile(new Date(2028, 1, 29, 23, 59)) === "/data/daily/2028-02.json" && pickOf(feb, new Date(2028, 1, 29, 23, 59)) === feb[28] && pickOf(feb, new Date(2028, 1, 1, 0, 0)) === feb[0], "the leap day has its set, and the day is the reader's own date");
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
  await p.waitForSelector("[data-lc-ready]", { state: "attached" });
  const all = await p.evaluate(() => Number((/^[\d,]+/.exec(document.getElementById("lines-count").textContent.trim()) || ["0"])[0].replace(/,/g, "")));
  await p.fill("#lines-search", "Ishmael");
  await p.waitForFunction(() => / of /.test(document.getElementById("lines-count").textContent), null, { timeout: 8000 }).catch(() => {});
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
  const want = pickOf(JSON.parse(fs.readFileSync(path.join(SITE, monthFile(now)), "utf8")), now).p;
  const t = await p.evaluate(() => ({ h: document.querySelector("#today .glist").getBoundingClientRect().height, links: ["short", "passage", "verse", "prose", "speech"].map((k) => { const a = document.getElementById("today-" + k); return [a.getAttribute("href"), a.querySelector("[data-today-pick]").textContent, !!a.querySelector(".glist__chevron")]; }) }));
  chk(t.links.length === 5 && t.links.every((l) => l[2]), "a row for each pick of the day's set, with a chevron", JSON.stringify(t.links));
  chk(want.every((w, i) => t.links[i][0].startsWith(`${w.href}&pick=`) && t.links[i][1] === w.t.map((x) => (typeof x === "string" ? x : x.title)).join(", ")), "Today names the day's picks (something short, a quote, verse, prose and a speech), each a link that opens it to type", JSON.stringify(t.links));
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
