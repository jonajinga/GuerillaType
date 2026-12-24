/* The first key of a round to its paint, slowed four times, with the score and
   without it in turns:
     node plans/games-score/page/first.mjs <the built page, whole path> [fire|boss|race] [rounds] */
import { createRequire } from "node:module"; import { open, next } from "./hand.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), [file, game = "fire", rounds = 10] = process.argv.slice(2), got = { on: [], off: [] };
const { b, p, slow } = await open(chromium, file, { slow: 4 }); await p.click(`[data-game=${game}]`); await p.waitForTimeout(1500);
await p.evaluate(() => { addEventListener("keydown", (e) => { const at = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => { window.__one ??= performance.now() - at; }; m.port2.postMessage(0); }); }, true); }); await slow();
for (let i = 0; i < +rounds; i++) {
  const on = i % 2 ? "off" : "on"; await p.waitForFunction(() => __trial.state === "start", null, { timeout: 30000 }); await p.evaluate((on) => { document.querySelector(`[data-score=${on}]`).click(); window.__one = undefined; }, on); await p.waitForTimeout(400);
  await p.click("#start"); await p.waitForFunction(next, null, { timeout: 30000, polling: 100 }); await p.waitForTimeout(300); await p.keyboard.press(await p.evaluate(next)); await p.waitForFunction(() => window.__one !== undefined); if (i > 1) got[on].push(await p.evaluate(() => window.__one));
  await p.evaluate(async (g) => { await __trial.choose(g === "race" ? "fire" : "race"); await __trial.choose(g); }, game);
}
const f = (a) => a.sort((x, y) => x - y).map((v) => v.toFixed(0)).join(" "); console.log(`${game}: first key, ms. with ${f(got.on)}  without ${f(got.off)}`); await b.close();
