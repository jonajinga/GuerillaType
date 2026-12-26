#!/usr/bin/env node
/* check-games-sharp: every game is drawn as sharp as the screen
   (plans/games-art.md, "As sharp as the screen"; src/assets/js/games/
   scenery/sharp.js is the rule and the module that keeps it).

   A stage marks each of its canvases with data-sharp:
     near     the player, what is aimed at, words: the screen's own ratio
     ground   the still place: 2 or more
     wide     one sheet as large as the stage, for what fills it, or what is
              far off or grows as it goes: 1.5 or more
     soft     a glow or a shadow with no edge: not held
   A canvas or a picture with no mark is held to 1.5.

   Each game is played on a phone, 393 px wide at three pixels to the point,
   and at 1440 px at two: as the round begins, after its frames have been slow
   for a while, when nothing may be under 1.5, and when they are quick again,
   when all is as it was.

   STILL TO COME are the games whose stage has not taken the rule up. The list
   only shrinks: a game on it that passes must be taken off, and a game that is
   not on it must pass.

   In the build with accounts (GT_ACCOUNTS=1) it plays only what that build
   alone has: Boss raid with four, and Tug of War with two and four a side.

   Usage: BASE_URL=http://127.0.0.1:8765 node scripts/check-games-sharp.mjs
          ONLY=catch,race   those games alone; SHOW=1  print every sheet */
import { readFileSync } from "node:fs";
import { chromium } from "./lib/gate-browser.mjs";
import { GAMES, SHARED, play, read, watch } from "./lib/games-sharp.mjs";

const B = (process.env.BASE_URL || "http://127.0.0.1:8765").replace(/\/$/, ""), only = (process.env.ONLY || "").split(",").filter(Boolean);
const STILL = JSON.parse(readFileSync(new URL("./lib/games-sharp.json", import.meta.url), "utf8")).still;
const VIEWS = [["phone", 3, { viewport: { width: 393, height: 852 }, isMobile: true, hasTouch: true }], ["computer", 2, { viewport: { width: 1440, height: 900 } }]];
let pass = 0, fail = 0; const chk = (ok, n, x = "") => { console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${x && !ok ? "  " + x : ""}`); ok ? pass++ : fail++; };

/* What is under its rule. A sheet the size of a wide screen is held to a
   budget of pixels as well (BUDGET in sharp.js). */
const soft = (r, dots, slow = false) => [...r.sheets, ...r.pictures.filter((q) => q.name.startsWith("IMG "))].filter((s) => {
  if (s.mark === "soft") return false; const fit = Math.sqrt(3.4e6 / Math.max(1, s.area)), want = slow ? 1.5 : s.mark === "near" ? dots * 0.93 : s.mark === "ground" ? 2 : 1.5; return s.r < Math.min(want, fit, dots) - 0.05;
}).map((s) => `${s.name} ${s.at} at ${s.r}`);

const browser = await chromium.launch(), known = new Set(GAMES.map(([id]) => id));
chk(STILL.every((id) => known.has(id)), "the list of games still to come names only games", STILL.join(", "));
for (const [id, url, seats] of process.env.GT_ACCOUNTS === "1" ? SHARED : GAMES) {
  if (only.length && !only.includes(id)) continue; const bad = [], held = [];
  for (const [view, dots, v] of VIEWS) {
    const ctx = await browser.newContext({ ...v, deviceScaleFactor: dots, serviceWorkers: "block" }), p = await ctx.newPage(); p.on("pageerror", (e) => bad.push(`${view}: ${e.message.slice(0, 120)}`));
    await p.addInitScript(watch); await p.route(/^https?:\/\/(?!127\.0\.0\.1|localhost)/, (r) => r.abort());
    await p.goto(B + url, { waitUntil: "load" }); await p.waitForFunction(() => window.__ttGame || window.__ttRaid);
    await p.evaluate(() => { window.DRAG = 0; const f = () => { const end = performance.now() + window.DRAG; while (performance.now() < end) { /* a slow device */ } requestAnimationFrame(f); }; requestAnimationFrame(f); });
    if (seats) { await p.click(`[data-tg-seats="${seats}"]`); await p.click("#tg-go"); await p.waitForFunction(() => { const s = window.__ttRaid.snapshot(); return s.art && (s.pair || s.phase === "fight"); }, null, { timeout: 40000 }); }
    else { await p.click("#game-start"); await p.waitForFunction(() => window.__ttGame.state === "play", null, { timeout: 30000 }); }
    const say = (when, l) => { if (l.length) bad.push(`${view}, ${when}: ${l.slice(0, 4).join("; ")}${l.length > 4 ? `; and ${l.length - 4} more` : ""}`); };
    const settle = async (ms) => { let r, l; for (const end = Date.now() + ms; ; ) { await play(p, 1500, 200); r = await read(p); l = soft(r, dots); if (!l.length || Date.now() > end) return [r, l]; } };
    const [first, l1] = await settle(STILL.includes(id) ? 0 : 20000); say("as the round begins", l1); held.push(...first.sheets.map((s) => s.mark)); if (process.env.SHOW) console.log(id, view, JSON.stringify(first.sheets.map((s) => `${s.name} ${s.mark} ${s.at} ${s.r}`)));
    /* One that fails already is not tried further: it is on the list, or it
       has failed. */
    if (!l1.length) { await p.evaluate(() => { window.DRAG = 45; }); await play(p, 14000, 200); say("in a slow spell", soft(await read(p), dots, true)); await p.evaluate(() => { window.DRAG = 0; }); if (await p.evaluate(() => (window.__ttRaid ? window.__ttRaid.snapshot().state !== "end" : window.__ttGame.state === "play"))) say("when it is quick again", (await settle(24000))[1]); }
    await ctx.close();
  }
  if (!held.includes("near")) bad.push("no canvas is marked near");
  if (STILL.includes(id)) chk(bad.length > 0, `${id} is still to come`, "it passes now: take it off the list in scripts/lib/games-sharp.json"); else chk(!bad.length, `${id} is as sharp as the screen, and never under 1.5`, bad.join(" | "));
}
await browser.close();
console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
