#!/usr/bin/env node
/* check-periodic: the month's goal, the year's ladders and the text of
   the year (engine/periodic.js; plans/challenges-drills.md, "Monthly and
   yearly challenges"; release 18).

   Node:
     A. The month's goal and the year's text are picked by the date
        alone, the same for everyone; the month and the year turn over at
        the visitor's own midnight in every time zone, and the countdown
        says the last day.
     B. Progress counts every kind of typing once: runs and game rounds,
        words as five characters, a day practiced as a day with a run or
        a round; days of other months and years are left out.
     C. The pinned table: every year from 2026 to 2040 names a passage on
        the site (400 characters or more), none twice; /data/year-texts.json
        names the same.
     D. The achievements for the month and the year earn on the right
        totals; a merge keeps the faster best of each year's text.
   Browser (BASE_URL):
     E. /challenges/ shows the month, the year's ladders and the text of
        the year, filled from a seeded profile, with no layout shift at
        390 and 1280 px; Earlier years appears for a past year.
     F. /stats/ shows the same numbers under This year.
     G. Typing the year's text through its link keeps the year's best.

   Usage: node scripts/check-periodic.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-periodic.mjs */

import { spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import * as P from "../src/assets/js/engine/periodic.js";
import { ACHIEVEMENTS } from "../src/assets/js/engine/achievements.js";
import { mergeRemote, toBlob } from "../src/assets/js/sync/merge.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

console.log("\n## A. Picked by the date alone, turning over at local midnight");
{
  chk(JSON.stringify(P.monthlyGoal("2026-11")) === JSON.stringify(P.monthlyGoal("2026-11")), "the same month gives the same goal");
  const kinds = new Set(Array.from({ length: 36 }, (_, i) => P.monthlyGoal(`${2026 + Math.floor(i / 12)}-${String(i % 12 + 1).padStart(2, "0")}`).kind));
  chk(kinds.size >= 2, "over three years the goal is not always the same kind", [...kinds].join(", "));
  /* In each time zone, a second before and at the local midnight that
     starts December: the month key, the year key and the countdown. */
  const probe = `
    const P = await import(${JSON.stringify(new URL("../src/assets/js/engine/periodic.js", import.meta.url).href)});
    const before = new Date(2026, 11, 31, 23, 59, 30), after = new Date(2027, 0, 1, 0, 0, 0);
    const m1 = new Date(2026, 10, 30, 23, 59, 30), m2 = new Date(2026, 11, 1, 0, 0, 0);
    console.log(JSON.stringify({ a: P.monthKey(m1), b: P.monthKey(m2), y1: P.yearKey(before), y2: P.yearKey(after),
      last: P.endsText(P.monthEnd(m1), m1), early: P.endsText(P.monthEnd(new Date(2026, 10, 13, 9)), new Date(2026, 10, 13, 9)) }));`;
  for (const tz of ["UTC", "America/Los_Angeles", "Asia/Kolkata", "Pacific/Kiritimati", "Pacific/Pago_Pago", "Europe/London"]) {
    const r = spawnSync(process.execPath, ["--input-type=module", "-e", probe], { env: { ...process.env, TZ: tz }, encoding: "utf8" });
    let o = {};
    try { o = JSON.parse(r.stdout.trim()); } catch {}
    chk(o.a === "2026-11" && o.b === "2026-12" && o.y1 === "2026" && o.y2 === "2027", `${tz}: the month and the year turn over at its own midnight`, r.stdout + r.stderr);
    chk(o.last === "Last day: ends in 1 min." && o.early === "18 days left, through November 30.", `${tz}: the countdown counts today and names the last day`, `${o.last} | ${o.early}`);
  }
}

console.log("\n## B. Every kind of typing counts once");
const PROFILE = {
  daily: {
    "2025-12-31": { sessions: 4, timeMs: 3600000, chars: 50000 },
    "2026-01-02": { sessions: 2, timeMs: 1800000, chars: 10000, games: 1, gameMs: 600000, gameChars: 2500 },
    "2026-11-01": { sessions: 1, timeMs: 600000, chars: 5000 },
    "2026-11-02": { sessions: 0, timeMs: 0, chars: 0, games: 2, gameMs: 120000, gameChars: 500 },
    "2026-11-03": { sessions: 0, timeMs: 0, chars: 0 },
  },
};
{
  const y = P.totalsFor(PROFILE, "2026");
  chk(y.words === (10000 + 2500 + 5000 + 500) / 5, "the year's words are its runs' and rounds' characters over five", String(y.words));
  chk(Math.abs(y.hours - (1800000 + 600000 + 600000 + 120000) / 3600000) < 1e-9, "the year's hours add runs and rounds", String(y.hours));
  chk(y.days === 2, "a day with only a game round is not a day practiced (release 243), and an empty bucket is not", String(y.days));
  const m = P.totalsFor(PROFILE, "2026-11");
  chk(m.words === 1100 && m.days === 1, "a month counts only its own days", JSON.stringify(m));
  chk(P.totalsFor(PROFILE, "2025").words === 10000, "a day of the year before is left out of this year");
  const yp = P.yearProgress(PROFILE, "2025");
  chk(yp.ladders.find((l) => l.kind === "words").next === 100000, "a ladder names its next tier");
  chk(JSON.stringify(P.yearsPracticed(PROFILE)) === '["2026","2025"]', "the years practiced, newest first", JSON.stringify(P.yearsPracticed(PROFILE)));
}

console.log("\n## C. The pinned text of each year");
const quotes = JSON.parse(readFileSync(new URL("../src/data/quotes.json", import.meta.url), "utf8"));
const qList = Array.isArray(quotes) ? quotes : quotes.quotes;
const byId = new Map(qList.map((q) => [q.id, q]));
const pinned = JSON.parse(readFileSync(new URL("../src/_data/yearTexts.json", import.meta.url), "utf8"));
/* A year is a quote's id, or from 2027 a passage of a book (release 275;
   scripts/lib/year-texts.mjs). */
const YT = await import("./lib/year-texts.mjs");
const pinIdOf = (pin) => YT.pinId(pin);
{
  const years = Object.keys(pinned);
  chk(years[0] === "2026" && years.length >= 15 && years.every((y, i) => Number(y) === 2026 + i), "every year from 2026 on has a text", years.join(" "));
  const bad = Object.entries(pinned).filter(([, pin]) => { const p = YT.yearPassage(pin); return !p || p.paragraphs.join(" ").length < 400; });
  chk(!bad.length, "each is a passage on the site, of 400 characters or more", JSON.stringify(bad));
  chk(new Set(Object.values(pinned).map(pinIdOf)).size === years.length, "no passage is the text of two years");
  chk(pinned["2026"] === "p-mille-there-are-many-other-crimes-all-of-w", "the text of 2026 stays what it was when the year began");
}

console.log("\n## C2. The longer texts of the year, from 2027 (release 275)");
{
  const { YEAR_TEXTS } = await import("../src/assets/js/engine/ranked-year-texts.js");
  const { createHash } = await import("node:crypto");
  /* 2026's board replays stored runs against its words: not one
     character of it may change. */
  const t26 = YEAR_TEXTS["2026"];
  chk(!!t26 && Object.keys(t26).join() === "id,text" && t26.id === "p-mille-there-are-many-other-crimes-all-of-w" && t26.text.length === 676
    && createHash("sha256").update(t26.text).digest("hex") === "e9e7727e9da27ab616c8c2863e9b6ed8bfc3bf30b97c298ecf5a0169f0e769a0", "2026's frozen text is unchanged, byte for byte");
  /* The owner's eight, in the owner's order (December 1, 2026). */
  const WANT = {
    2027: ["alice-in-wonderland", 6, "p0", "p19"],
    2028: ["sherlock-holmes", 3, "p15", "p27"],
    2029: ["tom-sawyer", 1, "p47", "p53"],
    2030: ["the-time-machine", 0, "p61", "p69"],
    2031: ["a-christmas-carol", 0, "p0", "p6"],
    2032: ["just-so-stories", 4, "p0", "p8"],
    2033: ["three-men-in-boat", 2, "p4", "p11"],
    2034: ["short-stories-poe", 39, "p0", "p5"],
  };
  const bad = [];
  for (const [y, [book, chapter, from, to]] of Object.entries(WANT)) {
    const pin = pinned[y];
    if (!YT.isBookPin(pin) || pin.book !== book || pin.chapter !== chapter || pin.from !== from || pin.to !== to) { bad.push(`${y}: pinned to ${JSON.stringify(pin)}`); continue; }
    const got = YT.bookParagraphs(pin);
    const frozen = YEAR_TEXTS[y];
    if (!got || !frozen || frozen.id !== pin.id) { bad.push(`${y}: not frozen`); continue; }
    /* Every paragraph from the first to the last, nothing skipped, each
       exactly the book's words with its spaces collapsed, one paragraph
       a line. */
    const want = got.paragraphs.map((p) => p.replace(/\s+/g, " ").trim()).join("\n");
    if (frozen.text !== want) bad.push(`${y}: not the book's text`);
    const n = Number(from.slice(1));
    if (got.paragraphs.length !== Number(to.slice(1)) - n + 1) bad.push(`${y}: paragraphs skipped`);
    const words = frozen.text.split(/\s+/).length;
    if (words < 380 || words > 480) bad.push(`${y}: ${words} words`);
    if (frozen.text.split("\n").length !== got.paragraphs.length) bad.push(`${y}: paragraph breaks lost`);
    if (!frozen.author || !frozen.source) bad.push(`${y}: no author or source`);
  }
  chk(!bad.length, "2027 to 2034 are the owner's eight passages, each exactly its book's paragraphs, kept as paragraphs, 380 to 480 words", bad.join(" | "));
  const later = Object.keys(pinned).filter((y) => y > "2034");
  chk(later.every((y) => typeof pinned[y] === "string" && YEAR_TEXTS[y] && YEAR_TEXTS[y].id === pinned[y] && Object.keys(YEAR_TEXTS[y]).join() === "id,text"), "2035 on are still their quotes, as written before");
  const R = await import("../src/assets/js/engine/ranked.js");
  const typed = R.rankedText("year", 2027);
  const paras = R.yearParagraphs(2027);
  chk(!/\n/.test(typed) && paras.length === 20 && paras.join(" ") === typed && R.rankedText("year", 2026) === t26.text, "a year's run types each break as one space, and its paragraphs joined by a space are that text exactly; 2026's run types 2026's text");
  chk(R.boardSpec("year").ttlMin >= 45, "a ticket for the year's board lasts as long as one for 500 words", R.boardSpec("year").ttlMin);
  const q = readFileSync(new URL("../src/assets/js/engine/quotes.js", import.meta.url), "utf8");
  chk(/if \(YEAR_BOOK_RE\.test\(id\)\) return yearPassageById\(id\);/.test(q) && /import\("\.\/ranked-year-texts\.js"\)/.test(q), "a book passage's id is typed by the quote address, from its frozen copy");
  const rr = readFileSync(new URL("../src/assets/js/pages/ranked-run.js", import.meta.url), "utf8");
  chk(/yearParagraphs\(t\.seed\)/.test(rr) && /paras\.join\(" "\) === text/.test(rr), "the ranked run draws the year's passage as its paragraphs, only when they are its text");
}

console.log("\n## D. Achievements and the merge");
{
  const a = (id) => ACHIEVEMENTS.find((x) => x.id === id);
  const ids = ["monthly-1", "monthly-6", "monthly-12", "year-words-100k", "year-words-500k", "year-words-1m", "year-hours-25", "year-hours-100", "year-hours-250", "year-days-100", "year-days-200", "year-days-300"];
  chk(ids.every((id) => a(id)), "an achievement for the month's goal and for each tier of the year", ids.filter((id) => !a(id)).join(" "));
  /* 100 days in 2026 of 1,000 words and 40 minutes each: 100,000 words,
     66.7 hours, 100 days. */
  const daily = {};
  for (let i = 0; i < 100; i++) {
    const d = new Date(Date.UTC(2026, 0, 1 + i));
    daily[d.toISOString().slice(0, 10)] = { sessions: 1, timeMs: 2400000, chars: 5000 };
  }
  const p = { daily };
  chk(a("year-words-100k").test(p) && !a("year-words-500k").test(p), "100,000 words in a year earns the first words tier, not the second");
  chk(a("year-hours-25").test(p) && !a("year-hours-100").test(p), "66 hours earns the first hours tier");
  chk(a("year-days-100").test(p) && !a("year-days-200").test(p), "100 days earns the first days tier");
  const split = { daily: Object.fromEntries(Object.entries(daily).map(([k, v], i) => [i < 50 ? k.replace("2026", "2025") : k, v])) };
  chk(!a("year-days-100").test(split), "days in two different years do not add up to one year's tier");
  const met = P.allMonthsMet(p);
  chk(a("monthly-1").test(p) === met >= 1, "the month's goal achievement follows the months met", String(met));
  const L = { yearText: { "2026": { id: "x", wpm: 60, acc: 97, at: "2026-03-01T00:00:00Z" } } };
  const R = { yearText: { "2026": { id: "x", wpm: 72, acc: 95, at: "2026-04-01T00:00:00Z" }, "2027": { id: "y", wpm: 50, acc: 99, at: "2027-01-03T00:00:00Z" } } };
  let merged = null;
  try { merged = mergeRemote(L, [toBlob(R, "devB", "2027-01-04T00:00:00Z")], { deviceId: "devA" }); } catch (e) { merged = { error: String(e) }; }
  chk(merged && merged.yearText && merged.yearText["2026"].wpm === 72 && merged.yearText["2027"].wpm === 50, "a merge keeps the faster best of each year's text", JSON.stringify(merged && (merged.yearText || merged.error)));
}

console.log("\n## D2. The year's board (release 22)");
{
  const { rankedText, yearText } = await import("../src/assets/js/engine/ranked.js");
  const { verifyRun } = await import("../src/assets/js/engine/verify.js");
  const bad = [];
  for (const [y, id] of Object.entries(pinned)) {
    const t = rankedText("year", Number(y));
    const want = YT.yearPassage(id);
    if (!yearText(y) || yearText(y).id !== pinIdOf(id) || !want || t !== want.paragraphs.join(" ")) { bad.push(`${y}: not its pinned passage`); continue; }
    /* Typed with plain keys: straight quotes and a hyphen for a dash, at
       an uneven human pace. */
    const plain = t.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/[\u2014\u2013]/g, "-");
    let s = 7; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    const v = verifyRun({ target: t, log: [...plain].map((c, i) => [c, i ? 90 + Math.floor(r() * 140) : 0]), board: "year" });
    if (v.flags.length || v.acc !== 100) bad.push(`${y}: ${v.flags.join(",")} ${v.acc}`);
  }
  chk(!bad.length, "each year's board text is its pinned passage, and a run of it typed with plain keys replays clean", bad.join(" | "));
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const errors = [];
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
  const lastYear = `${now.getFullYear() - 1}-06-01`;
  const seedDaily = { [today]: { sessions: 3, timeMs: 5400000, chars: 60000 }, [lastYear]: { sessions: 2, timeMs: 1200000, chars: 7500 } };
  const expected = P.yearProgress({ daily: seedDaily });
  const expectMonth = P.monthProgress({ daily: seedDaily });

  async function seeded(ctx, path) {
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await p.goto(B + path, { waitUntil: "domcontentloaded" });
    await p.evaluate(async (daily) => {
      localStorage.clear();
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((x) => { x.daily = daily; return x; });
    }, seedDaily);
    return p;
  }

  console.log("\n## E. The challenges page");
  for (const w of [390, 1280]) {
    const ctx = await b.newContext({ viewport: { width: w, height: 900 }, serviceWorkers: "block" });
    await ctx.addInitScript(() => {
      window.__ls = 0;
      try { new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__ls += e.value; }).observe({ type: "layout-shift", buffered: true }); } catch {}
    });
    const p = await seeded(ctx, "/challenges/");
    await p.reload({ waitUntil: "load" });
    await p.waitForFunction(() => document.querySelector("[data-ladder=words] [data-ladder-done]").textContent !== "0 of 100,000 words", null, { timeout: 8000 }).catch(() => {});
    await p.waitForTimeout(1200);
    const got = await p.evaluate(() => ({
      month: document.querySelector("[data-month-goal]").textContent.trim(),
      monthDone: document.querySelector("[data-month-done]").textContent.trim(),
      ends: document.querySelector("[data-year-ends]").textContent.trim(),
      words: document.querySelector("[data-ladder=words] [data-ladder-done]").textContent.trim(),
      wordsTiers: document.querySelector("[data-ladder=words] [data-ladder-tiers]").textContent.trim(),
      hours: document.querySelector("[data-ladder=hours] [data-ladder-done]").textContent.trim(),
      days: document.querySelector("[data-ladder=days] [data-ladder-done]").textContent.trim(),
      link: document.querySelector("[data-year-text-link]").getAttribute("href"),
      past: document.querySelector("[data-past]").hidden ? "" : document.querySelector("[data-past-list]").textContent.trim(),
      shift: window.__ls,
      cut: [...document.querySelectorAll(".ch-period .ch-daily__item")].filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.textContent.trim().slice(0, 40)),
    }));
    const wl = expected.ladders.find((l) => l.kind === "words");
    chk(got.month === P.goalText(expectMonth.goal), `${w}px: this month's goal is the month's pick`, got.month);
    chk(got.monthDone.includes(expectMonth.met ? "Met" : P.doneText(expectMonth.goal.kind, expectMonth.done, expectMonth.goal.amount)), `${w}px: the month's progress is the seeded days'`, got.monthDone);
    chk(got.words === P.doneText("words", wl.done, wl.next) && got.wordsTiers.startsWith(`${wl.reached} of 3`), `${w}px: words this year and the tiers reached`, `${got.words} | ${got.wordsTiers}`);
    chk(got.hours === P.doneText("hours", expected.ladders[1].done, expected.ladders[1].next) && got.days === P.doneText("days", 1, 100), `${w}px: hours and days this year`, `${got.hours} | ${got.days}`);
    chk(/^\d+ days left, through December 31\.$|^Last day: /.test(got.ends), `${w}px: the year says how long it has left`, got.ends);
    chk(got.link === `/practice/?mode=quote&quote=id&qid=${pinned[String(now.getFullYear())]}`, `${w}px: the text of the year links to this year's passage`, got.link);
    chk(got.past.startsWith(`${now.getFullYear() - 1}: 1,500 words, 0 hours, 1 day practiced`), `${w}px: Earlier years shows last year`, got.past);
    chk(got.shift < 0.01, `${w}px: no layout shift as the lines fill`, got.shift.toFixed(4));
    chk(!got.cut.length, `${w}px: no line is cut off`, got.cut.join(" | "));
    await ctx.close();
  }

  console.log("\n## F. Stats, This year");
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await seeded(ctx, "/stats/");
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForTimeout(800);
    const got = await p.evaluate(() => Object.fromEntries([...document.querySelectorAll("#this-year [data-year]")].map((e) => [e.dataset.year, e.textContent.trim()])));
    chk(got.words === "12,000" && got.days === "1" && got.hours === "1.5", "words, hours and days this year are the seeded day's", JSON.stringify(got));
    chk(got.wordsSub === "Next tier: 100,000 words. 0 of 3 reached.", "each names its next tier", got.wordsSub);
    chk(/^This month: /.test(got.monthGoal) && got.monthSub.endsWith("."), "the month's goal and its countdown", `${got.monthGoal} | ${got.monthSub}`);
    await ctx.close();
  }

  console.log("\n## G. Typing the year's text keeps the year's best");
  {
    const ctx = await b.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    const id = pinned[String(now.getFullYear())];
    await p.goto(`${B}/practice/?mode=quote&quote=id&qid=${id}`, { waitUntil: "load" });
    await p.waitForFunction(() => window.__tt && window.__tt.target && window.__tt.target.length > 300, null, { timeout: 15000 }).catch(() => {});
    const target = await p.evaluate(() => window.__tt && window.__tt.target);
    chk(typeof target === "string" && byId.has(id) && target.replace(/\s+/g, " ") === byId.get(id).text.replace(/\s+/g, " "), "the link opens the year's passage", String(target).slice(0, 40));
    await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
    await p.keyboard.type(target, { delay: 60 });
    await p.waitForFunction(() => { const r = document.getElementById("tt-results"); return r && !r.hidden; }, null, { timeout: 30000 }).catch(() => {});
    const rec = await p.evaluate(async (y) => { const prof = await import("/assets/js/profiles.js"); return ((prof.getActive() || {}).yearText || {})[y] || null; }, String(now.getFullYear()));
    chk(rec && rec.id === id && rec.wpm > 0 && rec.acc === 100, "the run is kept as this year's best of its text", JSON.stringify(rec));
    await p.goto(B + "/challenges/", { waitUntil: "load" });
    await p.waitForTimeout(1200);
    const line = await p.evaluate(() => document.querySelector("[data-year-best]").textContent.trim());
    chk(/^Your best this year: \d+\.\d\d wpm at 100% accuracy\.$/.test(line), "the challenges page shows it", line);
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await b.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks E to G are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
