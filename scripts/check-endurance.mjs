#!/usr/bin/env node
/* check-endurance: Endurance mode, phase 1 (pages/endurance-run.js,
   src/endurance.njk; plans/endurance.md; release 25).

   Node:
     A. A split is a minute's speed and accuracy from the counters; a
        negative split is a faster second half; a resumed part and what
        came before add up to one run.
   Browser (BASE_URL; the minute is shortened to three seconds for the
   gate, window.__gtSplitMs):
     A2. Release 33 (plans/boards.md, E1 to E9), against runs worked by
        hand: fatigue and its words, the steadiest stretch, the bars of a
        long run, the minutes kept past 240, the keys that tired first,
        and the speed by length from counted runs only.
     B. /endurance/ lists the lengths, each opening a run, and says how a
        record is set.
     C. A run shows a split line under the text, its room kept from the
        first paint, and saves itself as it goes.
     D. A reload offers Resume; Resume goes on from the same character,
        and the card counts the whole run. Its row opens the run in full
        (/long-run/), with each minute and the breaks, read again
        from what was kept with the run.
     E. Hiding the tab pauses the run.

   Usage: node scripts/check-endurance.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-endurance.mjs */

import { splitOf, negativeSplit, combine, lengthName, spanName, LENGTHS } from "../src/assets/js/pages/endurance-run.js";
import { fatigueOf, fatigueWords, steadiestOf, barsOf, packSplits, keyClock, feedKeys, tiredKeys, speedByLength, curvePreview, readSplits } from "../src/assets/js/engine/endurance-analysis.js";
import { GUIDE_ALL, guideHrefAt } from "./lib/guide/addresses.mjs";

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
  chk(LENGTHS.join(" ") === "300 600 900 1200 1800 2700 3600 7200 14400 28800 43200 86400" && lengthName(86400) === "24 hours" && lengthName(1800) === "30 minutes" && lengthName(900) === "15 minutes" && lengthName(0) === "until you stop", "the lengths: 5 minutes to 24 hours, 15 minutes for the stamina plan, and until you stop");
  chk(spanName(3900000) === "1 h 5 min" && spanName(720000) === "12 min" && spanName(20000) === "under a minute", "a break's time in words");
}

console.log("\n## A2. Reading a long run, worked by hand");
{
  const W = (xs) => xs.map((wpm) => ({ wpm, acc: 98 }));
  const val = (w) => String(Math.round(w)), text = (w) => `${Math.round(w)} wpm`;
  const fell = fatigueOf(W([80, 80, 76, 72, 70, 64]));
  chk(fell && fell.first === 80 && fell.last === 64 && fell.pct === 20, "fatigue: the first quarter's speed against the last's, 80 to 64 is 20%", JSON.stringify(fell));
  const fw = fatigueWords(fell, val, text);
  chk(fw.label === "Fatigue" && fw.value === "20%" && fw.line === "Speed fell 20%, from 80 to 64 wpm.", "fatigue in words (E3)", JSON.stringify(fw));
  const rose = fatigueWords(fatigueOf(W([60, 62, 64, 66])), val, text);
  chk(rose.label === "Second wind" && rose.line === "Speed rose 10%, from 60 to 66 wpm.", "a rise is a second wind", JSON.stringify(rose));
  chk(fatigueOf(W([60, 62, 64])) === null, "fatigue needs four minutes");
  /* A run under 10 minutes leaves out a last minute it did not fill
     (the owner's answer of 14 November 2026); a longer run keeps it. */
  const part = fatigueOf(W([80, 80, 76, 72, 70, 20]), 5.5 * 60000);
  chk(part && part.last === 70 && part.pct === 13, "under 10 minutes, a last part minute is left out of fatigue", JSON.stringify(part));
  chk(fatigueOf(W([80, 80, 76, 72, 70, 20]), 6 * 60000).last === 20 && fatigueOf(W(Array(10).fill(80).concat([20])), 10.5 * 60000).last === 50, "a full last minute, or a run of 10 minutes or more, keeps it");
  const st = steadiestOf(W([50, 70, 71, 69, 70, 90]));
  chk(st && st.from === 2 && st.to === 5 && st.minutes === 4, "the steadiest stretch: the longest run of minutes within 5% of the average (70)", JSON.stringify(st));
  const bw = (n) => barsOf(W(Array(n).fill(60))).width;
  chk(bw(60) === 1 && bw(90) === 5 && bw(480) === 15 && bw(1440) === 30 && barsOf(W(Array(1440).fill(60))).bars.length === 48, "bars widen from 1 to 60 minutes, never more than 60 (E5)", [60, 90, 480, 1440].map(bw).join(" "));
  const p300 = packSplits(W(Array(300).fill(60))), p1440 = packSplits(W(Array(1440).fill(60)));
  chk(p300.spm === 5 && p300.sp.length === 60 && p1440.spm === 15 && p1440.sp.length === 96 && packSplits(W([60, 61])).spm === 1, "past 240 minutes, the run keeps 5 or 15 to a split");
  /* Four one-minute windows: a slows from 200 to 300 ms, b from 200 to
     210, c is pressed too few times to count; a long gap moves the
     clock and is no key's time. */
  const log = [];
  const minute = (keys) => { let t = 0; for (const [ch, ms, n] of keys) for (let i = 0; i < n; i++) { log.push([ch, ms]); t += ms; } log.push([" ", 60000 - t]); };
  minute([["a", 200, 10], ["b", 200, 10], ["c", 150, 3]]);
  minute([["a", 200, 10], ["B", 200, 10]]);
  minute([["a", 300, 10], ["b", 210, 10], ["c", 400, 3]]);
  minute([["a", 300, 10], ["b", 210, 10]]);
  const clock = keyClock();
  feedKeys(clock, log, 0, 60000);
  const tk = tiredKeys(clock, 4);
  chk(tk && tk.w === 2 && JSON.stringify(tk.keys) === JSON.stringify([["a", 200, 300], ["b", 200, 210]]), "the keys that tired: each key's time, the first two minutes against the last two, slowed most first", JSON.stringify(tk));
  const long = keyClock();
  feedKeys(long, Array.from({ length: 30 }, () => ["a", 1000]).concat(Array.from({ length: 30 * 59 }, () => ["a", 1000])), 0, 60000);
  chk(Object.keys(long.min).map(Number).every((m) => m < 10 || m >= 30 - 11), "a long run holds only its first ten minutes of keys and its last", Object.keys(long.min).join(" "));
  const at = (d) => new Date(Date.UTC(2026, 10, d, 12)).toISOString();
  const runs = [
    { id: "a", at: at(1), mode: "time", duration: 60, wpm: 80, rule: "standard" },
    { id: "b", at: at(2), mode: "time", duration: 60, wpm: 95, rule: "standard", noBest: "early" },
    { id: "c", at: at(3), mode: "time", duration: 60, wpm: 99, rule: "standard", suspect: true },
    { id: "d", at: at(4), mode: "time", duration: 1800, wpm: 60, noBest: "paused", sp: [60, 62, 70, 84, 66, 60, 60, 60, 60, 60, 60, 58].map((w) => [w, 97]) },
    { id: "e", at: at(5), mode: "time", duration: 300, wpm: 90, rule: "standard", mods: "mirror" },
    { id: "f", at: at(6), mode: "time", duration: 300, wpm: 70, rule: "standard" },
  ];
  const pts = speedByLength(runs);
  const by = Object.fromEntries(pts.map((p) => [p.minutes, p.wpm == null ? null : [p.wpm, p.id]]));
  chk(JSON.stringify(by) === JSON.stringify({ 1: [84, "d"], 5: [70, "f"], 10: [64.2, "d"], 20: null, 30: null, 60: null }), "speed by length: a counted test of its length, or the best stretch of a long run; never an early end, a flagged run or modifiers (E8, E9)", JSON.stringify(by));
  chk(curvePreview(pts, text) === "Best 10 minutes: 64 wpm" && curvePreview(speedByLength([]), text) === "", "the report's row shows its longest record", curvePreview(pts, text));
  chk(readSplits({ sp: [[60, 98]], en: { spm: 5 } }).spm === 5 && readSplits({ sp: [[60, 98]] }).spm === 1, "a run kept before release 33 reads one split a minute");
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
  pg.text = await p.request.get(B + GUIDE_ALL).then((r) => r.text());
  chk(pg.links.length === 12 && pg.links[3] === "/practice/?mode=time&duration=1800&endurance=1" && pg.links[10] === "/practice/?mode=time&duration=86400&endurance=1" && pg.links[11] === "/practice/?mode=zen&endurance=1", "twelve lengths, up to a day, each opening a run", pg.links.join(" "));
  chk(/for as long as you like/.test(pg.text) && /within seven days/.test(pg.text) && /breaks and all/.test(pg.text), "the guide says breaks are welcome, a run waits seven days, and breaks never block a record");
  chk(pg.about === await guideHrefAt("endurance", B), "and the page's information button opens that section", pg.about);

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
  chk(/^Minute \d+: \d+\.\d\d wpm at [\d.]+%, (faster|slower) than the minute before\.$|^Minute \d+: \d+\.\d\d wpm at [\d.]+%, the same as the minute before\.$/.test(noteText.trim()), "a split line, against the minute before", noteText);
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
    open: (document.getElementById("tt-endurance-open") || {}).getAttribute ? document.getElementById("tt-endurance-open").getAttribute("href") : null,
    hero: (document.querySelector(".endurance-hero__label") || {}).textContent || null,
  }));
  chk(card.title === "Endurance, 5 minutes" && card.bars >= 3 && card.open, "the card shows each minute of the whole run as a bar, the resumed part included, and a row for the run in full", JSON.stringify(card));
  chk(card.notes.some((n) => /^Ended before its time, so it sets no endurance record\.$/.test(n)), "a run ended early sets no record, and says so", card.notes.join(" | "));
  chk(card.hero === null || /^(Fatigue|Second wind)$/.test(card.hero), "fatigue, when the run has four minutes, as one figure (E2)", String(card.hero));
  const rec = await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); const a = m.getActive(); return { sp: (a.sessions[0] || {}).sp, saved: localStorage.getItem("tt:endurance"), best: a.enduranceBests }; });
  chk(Array.isArray(rec.sp) && rec.sp.length >= 3 && rec.saved === null && !Object.keys(rec.best || {}).length, "the run keeps its splits, the saved run is cleared, and no best is set", JSON.stringify({ sp: rec.sp && rec.sp.length, saved: rec.saved, best: rec.best }));

  /* The run in full (E1, E6): its page, read again from the profile. */
  const id = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions[0].id);
  chk(card.open === `/long-run/?id=${id}`, "the row opens this run's page", card.open);
  const en = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().sessions[0].en);
  chk(en && en.b >= 2 && en.bm >= 0 && (!en.tk || Array.isArray(en.tk)), "the run keeps its breaks, and its tired keys when there were any (E6)", JSON.stringify(en));
  await p.click("#tt-endurance-open");
  await p.waitForSelector("#long-run-body:not([hidden])", { timeout: 15000 });
  const page = await p.evaluate(() => ({
    title: document.getElementById("long-run-title").textContent,
    when: document.getElementById("long-run-when").textContent,
    rows: document.querySelectorAll("#long-run-minutes tr").length,
    bars: document.querySelectorAll("#long-run-bars .endurance-bars__bar").length,
    back: document.getElementById("long-run-back").textContent.trim(),
    wide: document.documentElement.scrollWidth > document.documentElement.clientWidth,
  }));
  chk(page.title === "Endurance, 5 minutes" && page.rows === card.bars && page.bars === card.bars && page.back === "Back", "the page shows the run with each minute, and Back", JSON.stringify(page));
  chk(/Typed for (under a minute|\d+ min), with [23] breaks of .+ in all, which do not count\.$/.test(page.when), "the page says how long was typed and counts the breaks: the closed page and the hidden tab", page.when);
  await p.click("#long-run-back");
  await p.waitForURL(/\/practice\//, { timeout: 15000 });
  chk(true, "Back returns to the page that opened it");
  await p.goto(B + "/long-run/?id=s_none", { waitUntil: "load" });
  chk(await p.evaluate(() => !document.getElementById("long-run-missing").hidden && document.getElementById("long-run-body").hidden), "a run not kept in this browser says so, and where the kept ones are");
  /* Stats' Endurance report (E7): this run's row opens its page. */
  await p.goto(B + "/stats/#endurance-report", { waitUntil: "load" });
  await p.waitForFunction(() => document.querySelectorAll("#endurance-runs a").length > 0 && document.querySelectorAll("#endurance-curve-rows li").length === 6, null, { timeout: 15000 });
  const rep = await p.evaluate(() => ({ href: document.querySelector("#endurance-runs a").getAttribute("href"), hist: !!document.querySelector(`#history-root a[href^="/long-run/"]`) }));
  chk(rep.href === `/long-run/?id=${id}`, "Stats' Endurance report lists the run and opens its page", JSON.stringify(rep));

  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks B to E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
