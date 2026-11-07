#!/usr/bin/env node
/* The three games drawn with D3 (Catch the word, Race, Boss) when D3
   does not arrive.

   D3 is served from this site (src/assets/vendor/d3-7.9.0, loaded by
   src/assets/js/stats/d3-loader.js), so this is rare: a dropped
   connection, a blocked file. Each game used to answer with alert(), a
   box that stops the page and says "Failed to load D3." It now says
   what happened and what to do next, on the page, and Start tries
   again once the file can be reached (TODO, section 6; 1 November
   2026).

     A. With D3 blocked, Start shows the message and no dialog opens.
     B. With D3 reachable again, Start starts the game on the same page.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-d3.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); ok ? pass++ : fail++; };

const browser = await chromium.launch();
for (const [name, path] of [["Catch the word", "/practice/game/"], ["Race", "/practice/race/"], ["Boss", "/practice/boss/"]]) {
  console.log(`\n${name} (${path})`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  let blocked = true;
  await page.route("**/assets/vendor/d3-7.9.0/d3.js*", (r) => (blocked ? r.abort() : r.continue()));
  const dialogs = [];
  page.on("dialog", async (d) => { dialogs.push(d.message()); await d.dismiss(); });
  await page.goto(B + path, { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.click("#game-start");
  await page.waitForTimeout(400);
  const msg = await page.evaluate(() => { const t = document.getElementById("toast"); return t && !t.hidden ? t.textContent : ""; });
  chk(dialogs.length === 0, "A. no dialog box opens", dialogs.join(" | "));
  chk(/could not load/.test(msg) && /press Start again/.test(msg), "A. the page says what happened and what to do", msg);
  blocked = false;
  await page.waitForTimeout(2600);   // let the message go
  await page.click("#game-start");
  await page.waitForTimeout(800);
  // Every game marks a round in progress with data-running on <body> (util/run-state.js).
  const started = await page.evaluate(() => document.body.hasAttribute("data-running"));
  const msg2 = await page.evaluate(() => { const t = document.getElementById("toast"); return t && !t.hidden ? t.textContent : ""; });
  chk(!/could not load/.test(msg2), "B. Start again, with D3 back, does not repeat the message", msg2);
  chk(started, "B. and the game starts");
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
