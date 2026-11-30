#!/usr/bin/env node
/* check-breaks: break reminders (release 40; plans/boards.md, P4 to P7;
   engine/breaks.js, pages/break-screen.js).

     A. The count (node only): a reminder falls due when the typing time
        reaches the rhythm, and not before; five minutes away starts the
        count again; a reminder passed over comes back after another
        full rhythm, not after the next run; off keeps nothing.
     B. Settings: the Breaks group sits inside While you type, with one
        list that starts on Off (P4, P5).
     C. Off, a finished run keeps no count and the card has no row.
     D. On, the reminder waits for the run's end and shows as one row of
        the results card (P6); Take a break puts the stretch screen in
        the card's place (P7): five stretches, each in words beside a
        line drawing in the theme's ink (currentColor, no fill, no color
        of its own), nothing wider than a 390 px screen; the count starts
        again; Done brings the card back without the row; the next run
        shows no row.
     E. Auto-advance on: a run with no reminder due still counts toward
        the next break while the card is skipped, and a reminder that
        falls due keeps the card, with its row (the owner, 14 November
        2026, evening).

   Usage: node scripts/check-breaks.mjs            A only
          BASE_URL=http://127.0.0.1:8765 node scripts/check-breaks.mjs */

import { addRun, breakRhythm, AWAY_MS } from "../src/assets/js/engine/breaks.js";

let pass = 0, fail = 0;
const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x !== "" ? "  " + String(x).slice(0, 300) : ""}`); ok ? pass++ : fail++; };
const done = () => { console.log(`\n${pass} passed, ${fail} failed`); process.exit(fail ? 1 : 0); };

/* ---- A. The count ---- */
console.log("A. The count");
{
  const MIN = 60000;
  const t0 = Date.UTC(2026, 10, 14, 12);
  chk(breakRhythm({}) === 25 && breakRhythm({ breakReminder: "off" }) === 0, "A. no preference means every 25 minutes (on by default since release 247); Off means none");
  chk(breakRhythm({ breakReminder: "10" }) === 10 && breakRhythm({ breakReminder: "25" }) === 25 && breakRhythm({ breakReminder: "7" }) === 0, "A. the rhythms are 10 and 25 minutes, and nothing else");
  /* Minute-long runs a second apart. */
  let s = null, first = 0, second = 0;
  for (let i = 1; i <= 60; i++) {
    const o = addRun(s, MIN, t0 + i * (MIN + 1000), 25);
    s = o.state;
    if (o.due && !first) first = i; else if (o.due && !second) second = i;
  }
  chk(first === 25, "A. the reminder falls due at the run that reaches 25 minutes of typing", first);
  chk(second === 50, "A. passed over, it comes back after another 25 minutes, not at the next run", second);
  const away = addRun(s, MIN, s.at + AWAY_MS + MIN, 25);
  chk(away.state.typed === MIN && !away.due, "A. five minutes away starts the count again", away.state.typed / MIN);
  const near = addRun(s, MIN, s.at + AWAY_MS - 1000 + MIN, 25);
  chk(near.state.typed === s.typed + MIN, "A. under five minutes away keeps the count");
  const ten = addRun({ typed: 9 * MIN, next: 25 * MIN, at: t0 }, MIN, t0 + MIN, 10);
  chk(ten.due, "A. a rhythm changed to 10 minutes applies at once, not after the old 25");
  chk(!addRun(null, 0, t0, 25).due && addRun({ typed: "x" }, MIN, t0, 25).state.typed === MIN, "A. a run of no time is not due, and a broken count starts again");
}

const BASE = process.env.BASE_URL;
if (!BASE) { console.log("\nB to E skipped: no BASE_URL (build and serve the site to run them)."); done(); }

const { chromium } = await import("./lib/gate-browser.mjs");
const browser = await chromium.launch();
const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
const page = await ctx.newPage();
page.on("pageerror", (e) => chk(false, "no uncaught error on the page", e.message));
process.on("unhandledRejection", async (err) => { chk(false, "unhandled rejection", err?.stack ?? err); await browser.close().catch(() => {}); done(); });

async function fresh() {
  await page.goto(BASE + "/privacy/");
  await page.evaluate(() => { localStorage.clear(); sessionStorage.clear(); });
}
async function setPrefs(prefs) {
  await page.evaluate(async (p) => {
    const m = await import("/assets/js/profiles.js");
    m.updateActive((prof) => { prof.preferences = { ...(prof.preferences || {}), ...p }; return prof; });
  }, prefs);
}
async function openPractice(url = "/practice/?mode=words&words=5") {
  await page.goto(BASE + url);
  await page.waitForSelector('#tt-stage[data-state="ready"]');
  await page.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
}
async function typeAll() {
  const t = await page.evaluate(() => window.__tt.target);
  await page.keyboard.type(t, { delay: 40 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-repeat", { timeout: 15000 });
}
const stored = () => page.evaluate(() => { try { return JSON.parse(localStorage.getItem("tt:breaks") || "null"); } catch { return "broken"; } });

/* ---- B. Settings ---- */
console.log("B. Settings");
{
  await fresh();
  await page.goto(BASE + "/settings/");
  await page.waitForSelector("#pref-breakReminder", { state: "attached" });
  const b = await page.evaluate(() => {
    const el = document.getElementById("pref-breakReminder");
    return {
      inside: !!el.closest("#while-you-type"),
      value: el.value,
      options: [...el.options].map((o) => o.value).join(","),
      group: (el.closest("[data-group], .glist, section") || {}).id || "",
    };
  });
  chk(b.inside, "B. the Breaks settings sit inside While you type");
  chk(b.value === "25", "B. reminders start on, every 25 minutes", b.value);
  chk(b.options === "off,10,25", "B. the choices are Off, every 10 and every 25 minutes", b.options);
}

/* ---- C. Off ---- */
console.log("C. Off");
{
  await fresh();
  await setPrefs({ breakReminder: "off" });
  await openPractice();
  await typeAll();
  chk(!(await page.$("#tt-break-note")), "C. off, the card has no break row");
  chk((await stored()) === null, "C. off, no count is kept");
}

/* ---- D. On ---- */
console.log("D. On");
{
  await fresh();
  await setPrefs({ breakReminder: "25" });
  /* One second short of 25 minutes of typing, the last run just now. */
  await page.evaluate(() => localStorage.setItem("tt:breaks", JSON.stringify({ typed: 25 * 60000 - 1000, next: 25 * 60000, at: Date.now() })));
  await openPractice();
  const t = await page.evaluate(() => window.__tt.target);
  await page.keyboard.type(t.slice(0, 4), { delay: 300 });
  chk(!(await page.$("#tt-break-note")) && !(await page.$("#tt-break-screen")), "D. nothing shows during the run");
  await page.keyboard.type(t.slice(4), { delay: 40 });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-repeat", { timeout: 15000 });
  const row = await page.evaluate(() => {
    const el = document.getElementById("tt-break-note");
    return el ? { text: el.textContent.replace(/\s+/g, " ").trim(), minutes: el.dataset.minutes, n: document.querySelectorAll("#tt-break-note").length } : null;
  });
  chk(!!row && row.n === 1, "D. the reminder waits for the run's end, as one row of the card");
  chk(!!row && row.text === "You have typed for 25 minutes. Time for a short break. Take a break", "D. the row says how long, from the count", row && row.text);
  await page.click("#tt-break-open");
  await page.waitForSelector("#tt-break-screen");
  const scr = await page.evaluate(() => {
    const s = document.getElementById("tt-break-screen");
    const items = [...s.querySelectorAll(".break-screen__item")];
    const svgs = [...s.querySelectorAll("svg")];
    const own = svgs.flatMap((g) => [g, ...g.querySelectorAll("*")]).filter((el) => {
      const f = el.getAttribute("fill"), k = el.getAttribute("stroke");
      return (f && f !== "none") || (k && k !== "currentColor") || el.hasAttribute("style");
    }).length;
    const shown = [...document.getElementById("tt-results").children].filter((el) => el !== s && !el.hidden).length;
    return {
      items: items.length,
      words: items.every((li) => li.querySelector("h3") && li.querySelector("p") && li.querySelector("p").textContent.trim().length > 20),
      pictures: items.every((li) => li.querySelector("svg[aria-hidden='true']")),
      own,
      ink: svgs.every((g) => getComputedStyle(g).color === getComputedStyle(s.querySelector(".break-screen__name")).color),
      shown,
      focus: document.activeElement === s,
      wide: document.documentElement.scrollWidth - window.innerWidth,
      typing: document.getElementById("tt-stage").dataset.state,
    };
  });
  chk(scr.items === 5 && scr.words, "D. the stretch screen has five stretches, each with a name and its words", scr.items);
  chk(scr.pictures && scr.own === 0, "D. each has a line drawing in the theme's ink, with no fill or color of its own", scr.own);
  chk(scr.ink, "D. the drawings take the color of the words");
  chk(scr.shown === 0 && scr.typing !== "running", "D. it takes the card's place between runs, not over the test", JSON.stringify([scr.shown, scr.typing]));
  chk(scr.focus, "D. focus moves to the stretch screen");
  chk(scr.wide <= 0, "D. nothing scrolls sideways at 390 px", scr.wide);
  const after = await stored();
  chk(after && after.typed === 0, "D. taking the break starts the count again", JSON.stringify(after));
  await page.click("#tt-break-done");
  const back = await page.evaluate(() => ({
    screen: !!document.getElementById("tt-break-screen"),
    row: !!document.getElementById("tt-break-note"),
    repeat: !!document.getElementById("tt-repeat") && document.getElementById("tt-repeat").offsetParent !== null,
  }));
  chk(!back.screen && !back.row && back.repeat, "D. Done brings the card back, without the row", JSON.stringify(back));
  await page.click("#tt-repeat");
  await page.waitForFunction(() => document.getElementById("tt-stage").dataset.state === "ready" && window.__tt && !window.__tt.finished);
  await typeAll();
  chk(!(await page.$("#tt-break-note")), "D. the next run shows no row");
}

/* ---- E. Auto-advance ---- */
console.log("E. Auto-advance");
{
  /* Typed at 60 ms a key, 200 wpm at most. The engine flags a run over
     285 wpm as faster than a person types (engine/typing-engine.js), and
     a flagged run never skips the card (pages/practice-boot.js). At
     40 ms a key, as the sections above type, a run on an idle machine
     comes out near 290 wpm and is flagged; it passed only when a busy
     machine slowed the keys. */
  const PERSON_DELAY = 60;
  const lastFlagged = () => page.evaluate(async () => {
    const m = await import("/assets/js/profiles.js");
    const s = ((m.getActive() || {}).sessions || [])[0];
    return s ? { suspect: !!s.suspect, wpm: s.wpm } : null;
  });
  await fresh();
  await setPrefs({ breakReminder: "25", autoAdvance: { words: true } });
  await openPractice();
  let t = await page.evaluate(() => window.__tt.target);
  await page.keyboard.type(t, { delay: PERSON_DELAY });
  /* Waited for without throwing, so a run that kept its card says
     whether it was flagged. */
  const advanced = await page.waitForFunction((old) => window.__tt && window.__tt.target !== old && document.getElementById("tt-stage").dataset.state === "ready", t, { timeout: 15000 }).then(() => true, () => false);
  const skipped = advanced && await page.evaluate(() => document.getElementById("tt-results").hidden && !document.getElementById("tt-break-note"));
  chk(skipped, "E. with nothing due, Auto-advance skips the card and the next run waits", advanced ? "" : `the card stayed; last run ${JSON.stringify(await lastFlagged())}`);
  const count = await stored();
  chk(count && count.typed > 0, "E. the skipped card's run still counts toward the next break", JSON.stringify(count));
  await page.evaluate(() => localStorage.setItem("tt:breaks", JSON.stringify({ typed: 25 * 60000 - 1000, next: 25 * 60000, at: Date.now() })));
  await openPractice();
  t = await page.evaluate(() => window.__tt.target);
  await page.keyboard.type(t, { delay: PERSON_DELAY });
  await page.waitForSelector("#tt-results:not([hidden]):not([data-guard]) #tt-repeat", { timeout: 15000 });
  const flag = await lastFlagged();
  chk(flag && flag.suspect === false, "E. the run is not flagged, so the reminder, not the flag, keeps the card", JSON.stringify(flag));
  const row = await page.evaluate(() => {
    const el = document.getElementById("tt-break-note");
    return el ? el.textContent.replace(/\s+/g, " ").trim() : null;
  });
  chk(row === "You have typed for 25 minutes. Time for a short break. Take a break", "E. a reminder that falls due keeps the card, with its row", row);
}

await browser.close();
done();
