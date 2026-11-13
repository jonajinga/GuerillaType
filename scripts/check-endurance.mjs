#!/usr/bin/env node
/* check-endurance: Endurance mode, phase 1 (pages/endurance-run.js,
   src/endurance.njk; plans/endurance.md; release 25).

   Node:
     A. A split is a minute's speed and accuracy from the counters; a
        negative split is a faster second half; a resumed part and what
        came before add up to one run.
   Browser (BASE_URL; the minute is shortened to three seconds for the
   gate, window.__gtSplitMs):
     B. /endurance/ lists the lengths, each opening a run, and says how a
        record is set.
     C. A run shows a split line under the text, its room kept from the
        first paint, and saves itself as it goes.
     D. A reload offers Resume; Resume goes on from the same character,
        and the card counts the whole run, with each minute.
     E. Hiding the tab pauses the run.

   Usage: node scripts/check-endurance.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-endurance.mjs */

import { splitOf, negativeSplit, combine, lengthName, spanName, LENGTHS } from "../src/assets/js/pages/endurance-run.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

console.log("\n## A. Splits and the whole run");
{
  const s = splitOf({ ms: 60000, correct: 250, keys: 260 }, { ms: 120000, correct: 550, keys: 565 });
  chk(s.wpm === 60 && s.acc === 98.4, "a minute of 300 right characters out of 305 keys is 60 wpm at 98.4%", JSON.stringify(s));
  chk(negativeSplit([{ wpm: 50 }, { wpm: 52 }, { wpm: 55 }, { wpm: 58 }]) && !negativeSplit([{ wpm: 60 }, { wpm: 55 }]) && !negativeSplit([{ wpm: 60 }]), "a negative split is a faster second half, and needs two minutes");
  const all = combine({ ms: 600000, correct: 3000, keys: 3100, errors: 40 }, { ms: 300000, correct: 1500, keys: 1520, errors: 10 });
  chk(all.ms === 900000 && all.correct === 4500 && Math.abs(all.wpm - 60) < 1e-9 && Math.abs(all.accuracy - (4500 / 4620) * 100) < 1e-9 && all.errors === 50, "a resumed part and what came before make one run", JSON.stringify(all));
  chk(LENGTHS.join(" ") === "300 600 1200 1800 2700 3600 7200 14400 28800 43200 86400" && lengthName(86400) === "24 hours" && lengthName(1800) === "30 minutes" && lengthName(0) === "until you stop", "the lengths: 5 minutes to 24 hours, and until you stop");
  chk(spanName(3900000) === "1 h 5 min" && spanName(720000) === "12 min" && spanName(20000) === "under a minute", "a break's time in words");
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  await ctx.addInitScript(() => { window.__gtSplitMs = 3000; });
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e.stack || e).slice(0, 700)));

  console.log("\n## B. The endurance page");
  await p.goto(B + "/endurance/", { waitUntil: "load" });
  const pg = await p.evaluate(() => ({ links: [...document.querySelectorAll(".endurance__lengths a")].map((a) => a.getAttribute("href")), about: document.querySelector(".endurance a.info-btn").getAttribute("href") }));
  /* The page is its list of lengths (plans/quiet.md, decision 3); how a
     long run works is the guide's section, which the information button opens. */
  pg.text = await p.request.get(B + "/guide/").then((r) => r.text());
  chk(pg.links.length === 12 && pg.links[3] === "/practice/?mode=time&duration=1800&endurance=1" && pg.links[10] === "/practice/?mode=time&duration=86400&endurance=1" && pg.links[11] === "/practice/?mode=zen&endurance=1", "twelve lengths, up to a day, each opening a run", pg.links.join(" "));
  chk(/for as long as you like/.test(pg.text) && /within seven days/.test(pg.text) && /breaks and all/.test(pg.text), "the guide says breaks are welcome, a run waits seven days, and breaks never block a record");
  chk(pg.about === "/guide/#endurance", "and the page's information button opens that section", pg.about);

  console.log("\n## C. A run, its splits, and its saving");
  const typeFor = async (secs, from = 0) => {
    const t = await p.evaluate(() => window.__tt.target);
    let i = from;
    const end = Date.now() + secs * 1000;
    while (Date.now() < end && i < t.length) { await p.keyboard.type(t[i], { delay: 0 }); i++; await p.waitForTimeout(110 + (i % 7) * 10); }
    return i;
  };
  await p.goto(B + "/practice/?mode=time&duration=300&endurance=1", { waitUntil: "load" });
  await p.waitForFunction(() => window.__tt && window.__tt.target && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
  const room = await p.evaluate(() => { const n = document.getElementById("tt-endurance-note"); return { h: n.getBoundingClientRect().height, attr: document.documentElement.hasAttribute("data-endurance") }; });
  chk(room.attr && room.h > 10, "the split line keeps its room from the first paint", JSON.stringify(room));
  await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  const typed = await typeFor(8);
  await p.waitForTimeout(1500);
  const noteText = await p.textContent("#tt-endurance-note");
  chk(/^Minute \d+: \d+ wpm at [\d.]+%, (faster|slower) than the minute before\.$|^Minute \d+: \d+ wpm at [\d.]+%, the same as the minute before\.$/.test(noteText.trim()), "a split line, against the minute before", noteText);
  const savedRun = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:endurance") || "null"));
  chk(savedRun && savedRun.total === 300 && savedRun.splits.length >= 2 && savedRun.ms > 5000 && typeof savedRun.rest === "string" && savedRun.rest.length > 50, "the run is saved as it goes, with its splits and the text to come", JSON.stringify(savedRun && { ms: savedRun.ms, splits: savedRun.splits.length }));

  console.log("\n## D. Reload, Resume, and the card");
  const target = await p.evaluate(() => window.__tt.target);
  await p.reload({ waitUntil: "load" });
  /* What the page saved as it went away (a hidden page saves at once). */
  const lastRun = await p.evaluate(() => JSON.parse(localStorage.getItem("tt:endurance") || "null"));
  await p.waitForSelector(".endurance-resume [data-end=resume]", { timeout: 15000 });
  const offer = await p.textContent(".endurance-resume p");
  chk(/^Your 5 minutes run stopped after 0 minutes of typing\.$/.test(offer) || /^Your 5 minutes run stopped after \d+ minutes? of typing\.$/.test(offer), "a reload offers to resume the run", offer);
  await p.click(".endurance-resume [data-end=resume]");
  await p.waitForFunction(() => window.__tt && document.getElementById("tt-stage").dataset.state === "ready", null, { timeout: 15000 });
  const again = await p.evaluate(() => window.__tt.target);
  const savedRest = lastRun.rest;
  chk(again.startsWith(savedRest.slice(0, 40)), "Resume goes on from the same character", `${again.slice(0, 40)} | ${savedRest.slice(0, 40)}`);
  chk(target.includes(savedRest.slice(0, 40)), "the text that came is the text the run had next");
  await p.click("#tt-text", { position: { x: 12, y: 12 } }).catch(() => {});
  await typeFor(4);
  /* A pause is refused within half a second of a key (a tap that hit
     Pause by mistake), so the gate waits as a person putting the tab
     away would. */
  await p.waitForTimeout(700);
  /* E: a hidden tab pauses the run. */
  console.log("\n## E. A hidden tab pauses the run");
  await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await p.waitForTimeout(400);
  chk(await p.evaluate(() => !!window.__tt._pauseAt), "hiding the tab pauses it");
  await p.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); });
  /* Back at the tab: a key ends the pause, then Esc ends the run. */
  const at = await p.evaluate(() => window.__tt.cursor);
  await p.keyboard.type((await p.evaluate(() => window.__tt.target))[at]);
  await p.waitForTimeout(700);
  await p.keyboard.press("Escape");
  await p.waitForSelector("#tt-endurance-card", { timeout: 15000 });
  const card = await p.evaluate(() => ({
    title: document.getElementById("tt-endurance-title").textContent,
    bars: document.querySelectorAll(".endurance-bars__bar").length,
    rows: document.querySelectorAll("#tt-endurance-card tbody tr").length,
    notes: [...document.querySelectorAll("#tt-endurance-card .results__note")].map((x) => x.textContent),
  }));
  chk(card.title === "Endurance, 5 minutes" && card.bars >= 3 && card.rows === card.bars, "the card shows each minute of the whole run, the resumed part included", JSON.stringify(card));
  chk(card.notes.some((n) => /^Ended before its time, so it sets no endurance record\.$/.test(n)), "a run ended early sets no record, and says so", card.notes.join(" | "));
  chk(card.notes.some((n) => /^Typed for (under a minute|\d+ min), with [23] breaks of .+ in all, which do not count\.$/.test(n)), "the card says how long was typed and counts the breaks: the closed page and the hidden tab", card.notes.join(" | "));
  const rec = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { sp: (a.sessions[0] || {}).sp, saved: localStorage.getItem("tt:endurance"), best: a.enduranceBests }; });
  chk(Array.isArray(rec.sp) && rec.sp.length >= 3 && rec.saved === null && !Object.keys(rec.best || {}).length, "the run keeps its splits, the saved run is cleared, and no best is set", JSON.stringify({ sp: rec.sp && rec.sp.length, saved: rec.saved, best: rec.best }));

  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
