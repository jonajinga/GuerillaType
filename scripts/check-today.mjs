#!/usr/bin/env node
/* check-today: today's picks are short enough to type at one sitting,
   and /today/ shows their length truly (src/_data/dailyPicks.js,
   src/today.njk, assets/js/today.js; the owner's decisions of 14
   November 2026).

   Node:
     A. Every day of the year has its four picks, and each is within the
        cap (dailyPicks' maxWords): at most that many words, as
        util/time-text.js counts them, and at most that many typing
        words of five characters, so at most ten minutes at 40 wpm.
     B. Each pick's words and characters are what its text holds,
        counted again here from the source: the book's paragraph in the
        book's own file (a whole paragraph, in a chapter that has it),
        the passage, the fact, and the whole speech, its paragraphs
        joined by a space.
     C. With a build in _site: /data/daily/<MM>.json holds exactly these
        picks, so the page shows the counted length.
   Browser (BASE_URL):
     D. /today/ shows each pick's length as "<words> words" and its
        typing time at 40 wpm, the book's row types its paragraph and the
        row under it opens the whole book, and the footnote says the
        times are at 40 wpm.

   Usage: node scripts/check-today.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-today.mjs */

import fs from "node:fs";
import path from "node:path";
import picks from "../src/_data/dailyPicks.js";
import quotes from "../src/_data/quotes.js";
import facts from "../src/_data/facts.js";
import speeches from "../src/_data/speeches.js";
import { countWords, typeMinutes, typeTime } from "../src/assets/js/util/time-text.js";
import { monthFile } from "../src/assets/js/today.js";

const B = process.env.BASE_URL || "";
const SITE = path.resolve("_site");
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 600)}`);
  ok ? pass++ : fail++;
};

const CAP = picks.maxWords;
const days = picks.flatMap((m) => m.days);
const kinds = ["book", "passage", "fact", "speech"];

console.log("## A. Every pick within the cap");
chk(CAP === 400, "the cap is 400 words, ten minutes at 40 wpm", CAP);
chk(days.length === 366 && days.every((d) => kinds.every((k) => d[k])), "a day for every day of the year, each with its four picks", days.length);
const over = [];
for (const [i, d] of days.entries()) for (const k of kinds) {
  const p = d[k];
  if (!(p.words > 0 && p.words <= CAP && p.chars > 0 && p.chars <= CAP * 5 && typeMinutes(p.chars, 40) <= 10)) over.push(`day ${i + 1} ${k}: ${p.words} words, ${p.chars} characters`);
}
chk(over.length === 0, "every pick is at most 400 words and ten minutes at 40 wpm", over.slice(0, 5).join(" | "));

console.log("\n## B. The length is what the text holds");
const byQuote = new Map(quotes.map((q) => [q.id, q]));
const byFact = new Map(facts.list.map((f) => [f.id, f]));
const bySpeech = new Map(speeches.map((s) => [s.slug, s]));
const bookCache = new Map();
const bookFile = (slug) => {
  if (!bookCache.has(slug)) bookCache.set(slug, JSON.parse(fs.readFileSync(path.resolve("src/data/books", `${slug}.json`), "utf8")));
  return bookCache.get(slug);
};
const wrong = [];
for (const [i, d] of days.entries()) {
  const para = (bookFile(d.book.slug).chapters[d.book.ch]?.paragraphs || []).find((p) => p.id === d.book.p);
  if (!para || countWords(para.text) !== d.book.words || para.text.length !== d.book.chars) wrong.push(`day ${i + 1} book ${d.book.slug} ${d.book.ch}/${d.book.p}`);
  else if (!/[.!?…]["'”’)\]]*$/.test(para.text)) wrong.push(`day ${i + 1} book ends mid-sentence`);
  const q = byQuote.get(d.passage.id);
  if (!q || countWords(q.text) !== d.passage.words || q.text.length !== d.passage.chars) wrong.push(`day ${i + 1} passage ${d.passage.id}`);
  const f = byFact.get(d.fact.id);
  if (!f || countWords(f.text) !== d.fact.words || f.text.length !== d.fact.chars) wrong.push(`day ${i + 1} fact ${d.fact.id}`);
  const s = bySpeech.get(d.speech.slug);
  const sParas = s ? s.chapters.flatMap((c) => c.paragraphs || []) : [];
  if (!s || sParas.reduce((n, p) => n + countWords(p.text), 0) !== d.speech.words || sParas.map((p) => p.text).join(" ").length !== d.speech.chars) wrong.push(`day ${i + 1} speech ${d.speech.slug}`);
}
chk(wrong.length === 0, "each pick's words and characters, counted again from its text", wrong.slice(0, 5).join(" | "));
const speechCount = new Set(days.map((d) => d.speech.slug)).size;
console.log(`  (${speechCount} speeches fit the cap; ${new Set(days.map((d) => d.book.slug)).size} books, no book twice)`);

console.log("\n## C. The built files");
if (fs.existsSync(path.join(SITE, "data/daily/01.json"))) {
  const built = picks.map((m) => JSON.parse(fs.readFileSync(path.join(SITE, `data/daily/${m.month}.json`), "utf8")));
  chk(JSON.stringify(built) === JSON.stringify(picks.map((m) => m.days)), "/data/daily/<MM>.json holds exactly the counted picks");
} else {
  console.log("  (no build in _site: C is skipped)");
}

if (B) {
  console.log("\n## D. /today/");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
  await p.goto(B + "/today/", { waitUntil: "load" });
  await p.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
  await p.waitForTimeout(300);
  const now = new Date();
  const want = JSON.parse(fs.readFileSync(path.join(SITE, monthFile(now)), "utf8"))[now.getUTCDate() - 1];
  const got = await p.evaluate((ks) => ks.map((k) => document.querySelector(`#today-${k} [data-today-length]`)?.textContent || ""), kinds);
  const expect = kinds.map((k) => `${want[k].words} words · ${typeTime(want[k].chars, 40)}`);
  chk(JSON.stringify(got) === JSON.stringify(expect), "each row shows the pick's words and its typing time at 40 wpm", JSON.stringify({ got, expect }));
  const links = await p.evaluate(() => [document.getElementById("today-book").getAttribute("href"), document.getElementById("today-book-whole").getAttribute("href")]);
  chk(links[0] === `/practice/?book=${want.book.slug}&ch=${want.book.ch}&p=${want.book.p}` && links[1] === `/library/${want.book.slug}/`, "the book's row types its paragraph, and the row under it opens the whole book", JSON.stringify(links));
  const foot = await p.evaluate(() => document.querySelector("#today .glist__footnote").textContent.replace(/\s+/g, " ").trim());
  chk(/Typing times at 40 wpm\.$/.test(foot), "the footnote says the times are at 40 wpm for a visitor with no runs", foot);
  await p.goto(B + links[0], { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
  const target = await p.evaluate(() => (window.__tt && window.__tt.target) || "");
  const para = bookFile(want.book.slug).chapters[want.book.ch].paragraphs.find((x) => x.id === want.book.p).text;
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  chk(target && norm(target).slice(0, 40) === norm(para).slice(0, 40), "the book's paragraph opens ready to type", norm(target).slice(0, 60));
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks D are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
