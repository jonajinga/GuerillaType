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
        the passage, the fact, and the speech: whole, its paragraphs
        joined by a space, or one paragraph of it. A fact carries its
        first sentence, whole, short enough for the room its row keeps. A
        paragraph typed on
        its own (a book's, a long speech's) is 80 to 400 words of whole
        sentences with its quotations closed. No book and no speech
        comes twice in a year.
     C. With a build in _site: /data/daily/<MM>.json holds exactly these
        picks, so the page shows the counted length.
   Browser (BASE_URL):
     D. /today/ shows the reader's date under its title, and the picks
        of that date; each pick's length as "<words> words" and its
        typing time at 40 wpm, the time on one line at 390 px; the fact's
        row shows its first sentence and types the fact, and every
        fact's sentence fits the room its row keeps; the whole book and the
        whole speech sit under their own picks, with On this day after
        them; the book's row types its paragraph and the
        speech's row types the speech (whole, or its paragraph), each
        with a row under it that opens the whole text; the footnote says
        the times are at 40 wpm; a whole speech and a speech's paragraph
        each open ready to type, all of it and no more.

   Usage: node scripts/check-today.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-today.mjs */

import fs from "node:fs";
import path from "node:path";
import picks from "../src/_data/dailyPicks.js";
import quotes from "../src/_data/quotes.js";
import facts from "../src/_data/facts.js";
import speeches from "../src/_data/speeches.js";
import { countWords, typeMinutes, typeTime } from "../src/assets/js/util/time-text.js";
import { monthFile, pickOf, dateLine } from "../src/assets/js/today.js";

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
const wrong = [], excerpts = [];
for (const [i, d] of days.entries()) {
  const para = (bookFile(d.book.slug).chapters[d.book.ch]?.paragraphs || []).find((p) => p.id === d.book.p);
  if (!para || countWords(para.text) !== d.book.words || para.text.length !== d.book.chars) wrong.push(`day ${i + 1} book ${d.book.slug} ${d.book.ch}/${d.book.p}`);
  else if (!/[.!?…]["'”’)\]]*$/.test(para.text)) wrong.push(`day ${i + 1} book ends mid-sentence`);
  const q = byQuote.get(d.passage.id);
  if (!q || countWords(q.text) !== d.passage.words || q.text.length !== d.passage.chars) wrong.push(`day ${i + 1} passage ${d.passage.id}`);
  const f = byFact.get(d.fact.id);
  if (!f || countWords(f.text) !== d.fact.words || f.text.length !== d.fact.chars) wrong.push(`day ${i + 1} fact ${d.fact.id}`);
  else if (!d.fact.first || !f.text.startsWith(d.fact.first) || d.fact.first !== picks.firstSentence(f.text) || !/[.!?]["”’)]*$/.test(d.fact.first) || d.fact.first.length > picks.factLine) wrong.push(`day ${i + 1} fact's first sentence: ${d.fact.first}`);
  const s = bySpeech.get(d.speech.slug);
  const sParas = s ? s.chapters.flatMap((c) => c.paragraphs || []) : [];
  if (!s) wrong.push(`day ${i + 1} speech ${d.speech.slug}`);
  else if (d.speech.whole) {
    if (s.chapters.length !== 1 || sParas.reduce((n, p) => n + countWords(p.text), 0) !== d.speech.words || sParas.map((p) => p.text).join(" ").length !== d.speech.chars) wrong.push(`day ${i + 1} whole speech ${d.speech.slug}`);
  } else {
    const sp = (s.chapters[d.speech.ch]?.paragraphs || []).find((p) => p.id === d.speech.p);
    if (!sp || countWords(sp.text) !== d.speech.words || sp.text.length !== d.speech.chars) wrong.push(`day ${i + 1} speech ${d.speech.slug} ${d.speech.ch}/${d.speech.p}`);
    else excerpts.push([`day ${i + 1} speech`, sp.text]);
  }
  if (para) excerpts.push([`day ${i + 1} book`, para.text]);
}
chk(wrong.length === 0, "each pick's words and characters, counted again from its text", wrong.slice(0, 5).join(" | "));
/* A paragraph typed on its own (a book's, a long speech's): 80 to 400
   words, whole sentences, every quotation it opens closed. */
const bad = excerpts.filter(([, t]) => { const w = countWords(t); return w < 80 || w > CAP || !/^["'“‘(]*\p{Lu}/u.test(t) || !/[.!?…]["'”’)\]]*$/.test(t) || (t.match(/“/g) || []).length !== (t.match(/”/g) || []).length || (t.match(/"/g) || []).length % 2; });
chk(bad.length === 0, "each paragraph typed on its own is 80 to 400 words of whole sentences, its quotations closed", bad.slice(0, 3).map(([w, t]) => `${w}: ${t.slice(0, 80)}`).join(" | "));
const sSlugs = days.map((d) => d.speech.slug);
chk(new Set(sSlugs).size === sSlugs.length && days.some((d) => d.speech.whole) && days.some((d) => !d.speech.whole), "no speech twice in the year, some whole and some as a paragraph", `${new Set(sSlugs).size} speeches`);
chk(new Set(days.map((d) => d.book.slug)).size === days.length, "no book twice in the year");
chk(dateLine(new Date(2026, 11, 12)) === "Saturday, December 12" && dateLine(new Date(2028, 1, 29)) === "Tuesday, February 29", "the date line is the weekday, the month and the day");
{
  /* The reader's own date, not the date in UTC: a clock whose local
     day is the 12th while UTC has reached the 13th still has the 12th. */
  const local = { getDate: () => 12, getMonth: () => 11, getUTCDate: () => 13, getUTCMonth: () => 11 };
  chk(monthFile(local) === "/data/daily/12.json" && pickOf(picks[11].days, local) === picks[11].days[11], "the picks are those of the reader's own date");
}

console.log("\n## O. On this day (release 99)");
{
  const otd = (await import("../src/_data/onThisDay.js")).default;
  const { dayOf } = otd;
  const T = await import("../src/assets/js/today.js");
  const real = otd.every((x) => { const d = dayOf(x.date); return d && d.md === x.md && d.year === x.year; });
  chk(otd.length > 0 && real, `every entry is a real date, read from its speech's own (${otd.length})`);
  chk(otd.every((x) => bySpeech.has(x.slug) && bySpeech.get(x.slug).dateText === x.date), "and every one is a speech of the library, on the date it was given");
  chk(otd.every((x) => x.words > 0 && x.chars > 0 && (x.whole || x.p != null)), "each says what to type: the whole speech, or one paragraph");
  const days = new Set(otd.map((x) => x.md));
  /* Never fewer days than on November 21, 2026 (notes/on-this-day.md). */
  chk(days.size >= 145, `days with a speech given on that date: ${days.size} of 366, never fewer than 145`);
  const L = [{ md: "11-19", year: 1863 }, { md: "06-04", year: 2009 }];
  const a = T.onThisDayPick(L, new Date(2026, 10, 19)), b = T.onThisDayPick(L, new Date(2026, 10, 22)), c = T.onThisDayPick(L, new Date(2026, 0, 15));
  chk(a && a.exact && a.year === 1863 && b && !b.exact && b.year === 1863 && c === null, "the reader's own date, else the nearest within three days, else none");
}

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
  const want = JSON.parse(fs.readFileSync(path.join(SITE, monthFile(now)), "utf8"))[now.getDate() - 1];
  const shown = await p.evaluate(() => ({ date: document.getElementById("today-date").textContent, under: document.getElementById("today-date").getBoundingClientRect().top >= document.getElementById("today-title").getBoundingClientRect().bottom, order: [...document.querySelectorAll("#today .glist__row[id]")].map((a) => a.id.replace("today-", "")) }));
  chk(shown.date === dateLine(now) && shown.under, "the reader's date stands under the title", JSON.stringify(shown));
  chk(shown.order.slice(0, 8).join() === "book,book-whole,passage,fact,speech,speech-whole,onthisday,daily", "the whole book and the whole speech sit under their own picks, and On this day after them", shown.order.join());
  /* The typing time is one line, however the pick beside it wraps: a
     nine-minute pick with a long name, then every row as it stands. */
  const times = await p.evaluate(() => {
    const oneLine = (t) => { const cs = getComputedStyle(t); return t.getBoundingClientRect().height < parseFloat(cs.lineHeight || cs.fontSize) * 1.6 && cs.whiteSpace === "nowrap"; };
    const rows = [...document.querySelectorAll("#today [data-today-time]:not([hidden])")];
    const asIs = rows.every(oneLine);
    const t = document.querySelector("#today-speech [data-today-time]"), line = document.querySelector("#today-speech [data-today-pick]");
    const keep = [t.textContent, line.textContent];
    t.textContent = "10 min"; line.textContent = "On the Necessity of a Long and Wrapping Title for a Speech, A Speaker of Many Names";
    const long = oneLine(t) && t.getBoundingClientRect().right <= document.documentElement.clientWidth;
    t.textContent = keep[0]; line.textContent = keep[1];
    return { n: rows.length, asIs, long };
  });
  chk(times.n >= 4 && times.asIs && times.long, "each typing time sits on one line at 390 px, beside a name that wraps", JSON.stringify(times));
  const factRow = await p.evaluate(() => ({ href: document.getElementById("today-fact").getAttribute("href"), line: document.querySelector("#today-fact [data-today-pick]").textContent }));
  chk(factRow.href === `/practice/?book=fact:${want.fact.id}` && factRow.line === want.fact.first, "the fact's row shows its first sentence and types the fact", JSON.stringify(factRow));
  const firsts = [...new Set(days.map((d) => d.fact.first))];
  const tall = await p.evaluate((list) => {
    const line = document.querySelector("#today-fact [data-today-pick]"), keep = line.textContent, room = parseFloat(getComputedStyle(line).minHeight), out = [];
    for (const s of list) { line.textContent = s; if (line.getBoundingClientRect().height > room + 0.5) out.push(s); }
    line.textContent = keep;
    return out;
  }, firsts);
  chk(firsts.length > 100 && tall.length === 0, `every fact's first sentence fits the room its row keeps at 390 px (${firsts.length})`, tall.slice(0, 3).join(" | "));
  const tip = await p.evaluate(() => document.getElementById("today-daily").getAttribute("data-tip"));
  chk(tip === "The daily text changes at midnight UTC.", "the daily text's row says when it changes", tip);
  const got = await p.evaluate((ks) => ks.map((k) => document.querySelector(`#today-${k} [data-today-length]`)?.textContent || ""), kinds);
  const expect = kinds.map((k) => `${want[k].words} words · ${typeTime(want[k].chars, 40)}`);
  chk(JSON.stringify(got) === JSON.stringify(expect), "each row shows the pick's words and its typing time at 40 wpm", JSON.stringify({ got, expect }));
  const links = await p.evaluate(() => [document.getElementById("today-book").getAttribute("href"), document.getElementById("today-book-whole").getAttribute("href")]);
  chk(links[0] === `/practice/?book=${want.book.slug}&ch=${want.book.ch}&p=${want.book.p}` && links[1] === `/library/${want.book.slug}/`, "the book's row types its paragraph, and the row under it opens the whole book", JSON.stringify(links));
  const sLinks = await p.evaluate(() => [document.getElementById("today-speech").getAttribute("href"), document.getElementById("today-speech-whole").getAttribute("href")]);
  const sUrl = (sp) => `/practice/?book=${sp.slug}&ch=${sp.ch}&${sp.whole ? "page=0" : `p=${sp.p}`}`;
  chk(sLinks[0] === sUrl(want.speech) && sLinks[1] === `/speeches/${want.speech.slug}/`, "the speech's row types it (whole, or its paragraph), and the row under it opens the whole speech", JSON.stringify(sLinks));
  const foot = await p.evaluate(() => ({ note: !!document.querySelector("#today .glist__footnote"), window: [...document.querySelectorAll("#page-about p")].map((x) => x.textContent.replace(/\s+/g, " ").trim()) }));
  chk(!foot.note && foot.window.includes("The same for everyone, and new each day at your own midnight. The daily text changes at midnight UTC.") && foot.window.includes("Typing times use your recent speed, or 40 wpm until you have runs."), "no footnote: the information window says the picks are the same for everyone, when the day changes, and the times use the recent speed, or 40 wpm with no runs", JSON.stringify(foot));
  await p.goto(B + links[0], { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
  const target = await p.evaluate(() => (window.__tt && window.__tt.target) || "");
  const para = bookFile(want.book.slug).chapters[want.book.ch].paragraphs.find((x) => x.id === want.book.p).text;
  const norm = (s) => s.replace(/\s+/g, " ").trim();
  chk(target && norm(target).slice(0, 40) === norm(para).slice(0, 40), "the book's paragraph opens ready to type", norm(target).slice(0, 60));
  /* A whole speech and a speech's paragraph, from the year's picks. */
  for (const sp of [days.find((d) => d.speech.whole).speech, days.find((d) => !d.speech.whole).speech]) {
    await p.goto(B + sUrl(sp), { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).catch(() => {});
    const typed = norm(await p.evaluate(() => (window.__tt && window.__tt.target) || ""));
    const ps = bySpeech.get(sp.slug).chapters[sp.ch].paragraphs;
    const text = norm(sp.whole ? ps.map((x) => x.text).join(" ") : ps.find((x) => x.id === sp.p).text);
    chk(typed && typed.slice(0, 40) === text.slice(0, 40) && Math.abs(typed.length - text.length) <= 2, `${sp.whole ? "a whole speech" : "a speech's paragraph"} opens ready to type, all of it and no more`, `${sp.slug}: ${typed.length} vs ${text.length}`);
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks D are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
