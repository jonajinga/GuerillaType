#!/usr/bin/env node
/* check-author-dates: the authors' birth and death dates for On this day
   (TODO.md, "Authors' dates for On this day"; lib/author-dates.js,
   src/data/author-dates.json, notes/authors-dates.md). Since the day's
   set (plans/todays-picks.md) they are no longer a row of their own:
   an author's text takes its slot of the set on the author's day. The list is a
   draft for the owner's review: an entry marked `review: true` is built
   only with GT_AUTHOR_DATES=1.

   Node:
     A. Every entry is a real date (month and day, and a year), born or
        died, and names an author of the library and one text of theirs
        that has a page here (lib/authors.js), by its own title. No
        author is born or dies twice, and each entry is in
        notes/authors-dates.md.
     B. In the day's set (src/_data/dailyPicks.js; plans/todays-picks.md,
        "The date comes first"), a text of an author takes its slot on
        the day they were born or died, with "Born on this day in
        <year>" or "Died on this day in <year>" as its reason: a book or
        a story the prose, a poem the verse, a speech the speech. Where
        two authors share a day and a slot, they take the years in
        turn. Only the entries out of review are built, unless the build
        is given GT_AUTHOR_DATES=1.
     C. With a build in _site: each author's link is a page of that
        build, and the built month holds the pick.
   Browser (BASE_URL), with the clock set to an author's day:
     D. /today/ shows the author's text in its row, with the reason
        under it, and the row opens the text ready to type.

   Usage: node scripts/check-author-dates.mjs
          BASE_URL=http://127.0.0.1:8845 node scripts/check-author-dates.mjs */

import fs from "node:fs";
import path from "node:path";
import picks from "../src/_data/dailyPicks.js";
import { readAuthorDates, FLAG } from "../lib/author-dates.js";
import { monthFile, pickOf } from "../src/assets/js/today.js";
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
const reasonOf = (r) => `${r.ev === "born" ? "Born" : "Died"} on this day in ${r.year}`;
const mdOf = (d) => `${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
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
  const dash = RAW.filter((r) => /[–—]/.test(reasonOf(r)));
  chk(dash.length === 0, "no line has an em or en dash");
}

console.log("\n## B. The day's set");
/* Every built day, with its date. */
const DAYS = [];
for (const m of picks) m.days.forEach((d, i) => DAYS.push({ key: `${m.month}-${String(i + 1).padStart(2, "0")}`, p: d.p }));
const BUILT = process.env[FLAG] === "1" ? ON : OFF;
const SLOT_OF = (href) => (/^\/library\/|^\/stories\//.test(href) ? "prose" : /^\/poetry\//.test(href) ? "verse" : "speech");
const idOf = (href) => href.split("/").filter(Boolean).pop();
{
  chk(JSON.stringify(OFF) === JSON.stringify(ON.filter((r) => !RAW.find((s) => s.author === r.author && s.ev === r.ev).review)), "without the flag, only the entries out of review are built");
  const onDay = (key) => BUILT.filter((r) => r.md === key.slice(5));
  const days = DAYS.filter((d) => onDay(d.key).length);
  /* A day's author is in the set unless their text gives nothing to
     type (a play, a book of verse with no paragraph that stands alone)
     or another pick of the date holds the slot. */
  const held = [], lost = [];
  for (const d of days) for (const r of onDay(d.key)) {
    const p = d.p.find((x) => x.s === SLOT_OF(r.href));
    if (p.id === idOf(r.href) && p.why === reasonOf(r)) held.push(`${d.key} ${r.author}`);
    else lost.push({ day: d.key, r, p });
  }
  const unexplained = lost.filter(({ p }) => !/^(Given|Born|Died) on this day in \d+$/.test(p.why));
  const noText = unexplained.filter(({ r }) => SLOT_OF(r.href) === "prose" && !picks.some((m) => m.days.some((d) => d.p.some((x) => x.id === idOf(r.href)))));
  console.log(`       (${days.length} days of ${DAYS.length} are an author's; ${held.length} picks held, ${lost.length} not: ${lost.length - unexplained.length} gave way to another pick of the date, ${noText.length} have no paragraph that stands alone)`);
  chk(held.length > 0 && unexplained.length === noText.length, "on the day an author was born or died, a text of theirs takes its slot with that reason, unless another pick of the date holds it or the text gives no paragraph", unexplained.filter((x) => !noText.includes(x)).map(({ day, r }) => `${day} ${r.author}`).join(" | "));
  const wrong = DAYS.flatMap((d) => d.p.filter((p) => /^(Born|Died) on this day/.test(p.why)).filter((p) => !onDay(d.key).some((r) => idOf(r.href) === p.id && reasonOf(r) === p.why)).map((p) => `${d.key} ${p.id}`));
  chk(wrong.length === 0, "and no pick says an author was born or died on a day the list does not give", wrong.slice(0, 4).join(" | "));
  const shared = days.filter((d) => onDay(d.key).filter((r) => SLOT_OF(r.href) === "prose").length > 1).map((d) => d.key.slice(5));
  const turns = [...new Set(shared)].filter((md) => new Set(DAYS.filter((d) => d.key.slice(5) === md).map((d) => d.p[3].id)).size > 1);
  console.log(`       (${new Set(shared).size} dates are shared by two authors of prose; ${turns.length} built for two years, where they take turns)`);
  const env = process.env[FLAG];
  console.log(`       (this run: ${FLAG}=${env === undefined ? "(unset)" : env})`);
}

console.log("\n## C. The built files");
if (fs.existsSync(path.join(SITE, "data/daily"))) {
  const missing = BUILT.filter((r) => !fs.existsSync(path.join(SITE, r.href, "index.html")));
  chk(missing.length === 0, `each author's link is a page of the build (${BUILT.length})`, missing.map((r) => r.href).join(" "));
  const dec16 = JSON.parse(fs.readFileSync(path.join(SITE, "data/daily/2026-12.json"), "utf8"))[15].p[3];
  chk(dec16.id === "pride-and-prejudice" && dec16.why === "Born on this day in 1775", "the built month holds December 16, 2026: Pride and Prejudice, born on this day in 1775", JSON.stringify(dec16));
} else {
  console.log("  (no build in _site: C is skipped)");
}

if (B) {
  console.log("\n## D. /today/");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  /* An author's day: December 16, 2026. */
  const when = new Date(2026, 11, 16, 12);
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));
  await p.clock.setFixedTime(when);
  await p.goto(B + "/today/", { waitUntil: "load" });
  await p.waitForFunction(() => document.getElementById("today").hasAttribute("data-ready"), null, { timeout: 10000 });
  const row = await p.evaluate(() => {
    const a = document.getElementById("today-prose");
    return { href: a.getAttribute("href"), line: a.querySelector("[data-today-pick]").textContent, why: a.querySelector("[data-today-why]").textContent, kind: a.querySelector("[data-today-kind]").textContent };
  });
  const want = pickOf(await (await fetch(B + monthFile(when))).json(), when).p[3];
  chk(row.line === "Pride and Prejudice, Jane Austen" && row.why === "Born on this day in 1775" && row.kind === "Book" && row.href === `${want.href}&pick=2026-12-16.prose`, `${mdOf(when)}: "${row.line}", "${row.why}", opening ${row.href}`, JSON.stringify({ row, want }));
  await p.clock.resume().catch(() => {});
  await p.goto(B + row.href, { waitUntil: "load" });
  const typed = await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 20000 }).then(() => true, () => false);
  chk(typed, `${mdOf(when)}: the text it opens is ready to type`);
  await ctx.close();
  await browser.close();
  chk(errors.length === 0, "no page errors", errors.join("\n"));
} else {
  console.log("\n  (no BASE_URL: D is skipped)");
}

console.log(fail ? `\ncheck-author-dates: ${fail} failed` : "\ncheck-author-dates: all passed");
process.exit(fail ? 1 : 0);
