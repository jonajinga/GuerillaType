#!/usr/bin/env node
/* The games and D3.

   Catch the Word, Typing Race and Boss Battle used to draw with D3, and
   could not start until it loaded; when it did not, each said so and
   Start tried again (1 November 2026). The rebuilt games
   (notes/games-review.md) draw with the page itself, so they need no
   D3 at all, and nothing about starting one can wait on it:

     A. No game page asks for D3.
     B. With D3 blocked anyway, every game starts at once, and no dialog
        or error message appears.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-game-d3.mjs */
import { chromium } from "./lib/gate-browser.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, "");
let pass = 0, fail = 0;
const chk = (ok, name, detail = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${detail ? "  " + detail : ""}`); ok ? pass++ : fail++; };

const browser = await chromium.launch();
for (const [name, path] of [["Catch the Word", "/practice/game/"], ["Typing Race", "/practice/race/"], ["Boss Battle", "/practice/boss/"], ["Punctuation Storm", "/practice/storm/"]]) {
  console.log(`\n${name} (${path})`);
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: "block" });
  const page = await ctx.newPage();
  const asked = [];
  await page.route("**/assets/vendor/d3*/**", (r) => { asked.push(r.request().url()); r.abort(); });
  const dialogs = [];
  page.on("dialog", async (d) => { dialogs.push(d.message()); await d.dismiss(); });
  await page.goto(B + path, { waitUntil: "load" });
  await page.waitForTimeout(300);
  await page.click("#game-start");
  const started = await page.waitForFunction(() => window.__ttGame && ["count", "play"].includes(window.__ttGame.state) && document.body.hasAttribute("data-running"), null, { timeout: 5000 }).then(() => true).catch(() => false);
  const msg = await page.evaluate(() => { const t = document.getElementById("toast"); return t && !t.hidden ? t.textContent : ""; });
  chk(asked.length === 0, "A. the page asks for no D3", asked.join(" "));
  chk(started && dialogs.length === 0 && !/could not load/.test(msg), "B. with D3 blocked, the game starts at once, with no dialog and no error", JSON.stringify({ started, dialogs, msg }));
  await ctx.close();
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
