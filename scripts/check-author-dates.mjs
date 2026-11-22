#!/usr/bin/env node
/* check-author-dates: the authors' birth and death dates for On this day
   (TODO.md, "Authors' dates for On this day"; src/_data/authorDays.js,
   src/data/author-dates.json, notes/authors-dates.md). The list is a
   draft for the owner's review: an entry marked `review: true` is built
   only with GT_AUTHOR_DATES=1.

   Node:
     A. Every entry is a real date (month and day, and a year), born or
        died, and names an author of the library and one text of theirs
        that has a page here (lib/authors.js), by its own title. No
        author is born or dies twice, and each entry is in
        notes/authors-dates.md.
     B. With the flag on, every day of the year with no speech within
        three days (notes/on-this-day.md: 33 on November 21, 2026) takes
        an author's date (today.js onThisDayPick), and a day with a
        speech near keeps its speech. With it off, only the entries out
        of review are built: none while every entry is under review.
     C. With a build in _site: /data/on-this-day.json holds the speeches
        and exactly the entries the build was given, and each author's
        link is a page of that build. A build without the flag is the
        speeches alone, as before.
   Browser (BASE_URL), with the clock set to a day with no speech near:
     D. A build with the flag shows "Born on this day in <year>, <name>"
        (or "Died", or "this week" when the date is near), the text's
        title on the line under it, and the row opens the text. A build
        without it says no speech in the library was given this week.

   Usage: node scripts/check-author-dates.mjs
          BASE_URL=http://127.0.0.1:8845 node scripts/check-author-dates.mjs */

import fs from "node:fs";
import path from "node:path";
import otd from "../src/_data/onThisDay.js";
import { readAuthorDates, FLAG } from "../lib/author-dates.js";
import { onThisDayPick, authorDayLine } from "../src/assets/js/today.js";
import { buildAuthorIndex } from "../lib/authors.js";

const SITE = path.resolve("_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
let fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "ok  " : "FAIL"} ${n}${!ok && x ? `\n       ${x}` : ""}`);
  if (!ok) fail++;
};

const RAW = JSON.parse(fs.readFileSync(path.resolve("src/data/author-dates.json"), "utf8"));
const ON = readAuthorDates(true);
const OFF = readAuthorDates(false);
const DAYS_IN = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
const mdOf = (d) => `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
/* Every day of a leap year, as the reader's own date (2028 is a leap
   year, so its year turns each day's choice as any year would). */
const YEAR = [];
for (let d = new Date(2028, 0, 1); d.getFullYear() === 2028; d.setDate(d.getDate() + 1)) YEAR.push(new Date(d));

console.log("## A. The entries");
{
  const x = buildAuthorIndex();
  const byName = new Map(x.authors.map((a) => [a.name, a]));
  const bad = RAW.filter((r) => {
    const m = /^(\d\d)-(\d\d)$/.exec(r.md || "");
    return !m || +m[1] < 1 || +m[1] > 12 || +m[2] < 1 || +m[2] > DAYS_IN[+m[1] - 1] || !Number.isInteger(r.year) || r.year < 1 || r.year > 2026 || !["born", "died"].includes(r.ev);
  });
  chk(RAW.length > 0 && bad.length === 0, `every entry is a real month and day, a year, and born or died (${RAW.length})`, bad.map((r) => JSON.stringify(r)).join(" | "));
  const noText = RAW.filter((r) => {
    const a = byName.get(r.author);
    return !a || !Object.values(a.listed || {}).some((l) => l.some(([title, href]) => title === r.title && href === r.href));
  });
  chk(noText.length === 0, "each names an author of the library and a text of theirs with a page here, by its title", noText.map((r) => `${r.author}: ${r.title} ${r.href}`).join(" | "));
  const twice = RAW.filter((r, i) => RAW.findIndex((s) => s.author === r.author && s.ev === r.ev) !== i);
  chk(twice.length === 0, "no author is born or dies twice", twice.map((r) => `${r.author} ${r.ev}`).join(" | "));
  chk(RAW.every((r) => typeof r.review === "boolean"), "each says whether it waits for the owner's review");
  const notes = fs.readFileSync(path.resolve("notes/authors-dates.md"), "utf8");
  const unlisted = RAW.filter((r) => !notes.includes(r.author) || !notes.includes(r.title));
  chk(unlisted.length === 0, "each is in notes/authors-dates.md, with its text", unlisted.map((r) => r.author).join(", "));
  const dash = RAW.filter((r) => /[–—]/.test(authorDayLine({ ...r, exact: true })));
  chk(dash.length === 0, "no line has an em or en dash");
}

console.log("\n## B. The year, with the flag on and off");
const speechesOnly = otd.slice();
const empty = YEAR.filter((d) => !onThisDayPick(speechesOnly, d));
console.log(`  (${empty.length} days with no speech within three days)`);
{
  const both = speechesOnly.concat(ON);
  const unfilled = empty.filter((d) => { const p = onThisDayPick(both, d); return !p || !p.ev; });
  chk(empty.length >= 1 && unfilled.length === 0, `with ${FLAG}=1, every one of the ${empty.length} days takes an author's date`, unfilled.map(mdOf).join(" "));
  const exact = empty.filter((d) => onThisDayPick(both, d).exact).length;
  console.log(`       (${exact} on the day itself, ${empty.length - exact} within three days)`);
  const moved = YEAR.filter((d) => { const a = onThisDayPick(speechesOnly, d); return a && JSON.stringify(onThisDayPick(both, d)) !== JSON.stringify(a); });
  chk(moved.length === 0, "a day with a speech near keeps its speech", moved.map(mdOf).join(" "));
  chk(JSON.stringify(OFF) === JSON.stringify(ON.filter((r) => !RAW.find((s) => s.author === r.author && s.ev === r.ev).review)), "without the flag, only the entries out of review are built");
  chk(RAW.every((r) => r.review) ? OFF.length === 0 : true, `while every entry waits for review, the build without the flag has none (${OFF.length})`);
  /* Eleventy takes a data file's named exports as its data, so the
     file the build reads has a default export alone. */
  const mod = await import("../src/_data/authorDays.js");
  chk(Object.keys(mod).join() === "default" && JSON.stringify(mod.default) === JSON.stringify(process.env[FLAG] === "1" ? ON : OFF), "the build reads the list from a default export alone, by the flag of this run");
  const env = process.env[FLAG];
  console.log(`       (this run: ${FLAG}=${env === undefined ? "(unset)" : env})`);
}

console.log("\n## C. The built file");
const builtFile = path.join(SITE, "data/on-this-day.json");
let built = null;
if (fs.existsSync(builtFile)) {
  built = JSON.parse(fs.readFileSync(builtFile, "utf8"));
  const sp = built.filter((x) => !x.ev), au = built.filter((x) => x.ev);
  chk(JSON.stringify(sp) === JSON.stringify(speechesOnly), "/data/on-this-day.json holds the speeches, as before");
  const flagOn = au.length > 0;
  chk(JSON.stringify(au) === JSON.stringify(flagOn ? ON : OFF), flagOn ? `and the ${au.length} authors' dates of a build with ${FLAG}=1` : "and no author's date: a build without the flag is the speeches alone");
  const missing = au.filter((r) => !fs.existsSync(path.join(SITE, r.href, "index.html")));
  chk(missing.length === 0, `each author's link is a page of the build (${au.length})`, missing.map((r) => r.href).join(" "));
} else {
  console.log("  (no build in _site: C is skipped)");
}

if (B) {
  console.log("\n## D. /today/");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const served = await (await fetch(B + "/data/on-this-day.json")).json();
  const flagOn = served.some((x) => x.ev);
  const browser = await chromium.launch();
  const errors = [];
  /* An exact date and a near one: December 16 and March 27 in 2026. */
  for (const when of [new Date(2026, 11, 16, 12), new Date(2026, 2, 27, 12)]) {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
    await p.clock.setFixedTime(when);
    await p.goto(B + "/today/", { waitUntil: "load" });
    await p.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
    const row = await p.evaluate(() => {
      const a = document.getElementById("today-onthisday");
      return { href: a.getAttribute("href"), line: a.querySelector("[data-today-pick]").textContent, sub: a.querySelector("[data-today-length]").textContent };
    });
    const want = onThisDayPick(served, when);
    if (flagOn) {
      chk(want && want.ev && row.line === authorDayLine(want) && row.sub === want.title && row.href === want.href,
        `${mdOf(when)}: "${row.line}", "${row.sub}", opening ${row.href}`, JSON.stringify({ row, want }));
      const res = await fetch(B + row.href);
      await res.arrayBuffer();
      chk(res.ok, `${mdOf(when)}: the text it opens is there (${res.status})`);
    } else {
      chk(!want && row.line === "No speech in the library was given this week." && row.href === "/speeches/", `${mdOf(when)}: without the flag, the row says no speech was given this week, as before`, JSON.stringify(row));
    }
    await ctx.close();
  }
  await browser.close();
  chk(errors.length === 0, "no page errors", errors.join("\n"));
} else {
  console.log("\n  (no BASE_URL: D is skipped)");
}

console.log(fail ? `\ncheck-author-dates: ${fail} failed` : "\ncheck-author-dates: all passed");
process.exit(fail ? 1 : 0);
