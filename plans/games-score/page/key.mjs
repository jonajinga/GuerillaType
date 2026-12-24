/* A key to its paint, at 390 by 500 with the processor slowed four times, with
   the score and without it, changed every twelve keys so that both meet the same
   scenes:
     node plans/games-score/page/key.mjs <the built page, whole path> [fire|boss|race] [blocks] [on|off, which is first] */
import { createRequire } from "node:module"; import { open, type } from "./hand.mjs";
const { chromium } = createRequire(import.meta.url)("playwright"), [file, game = "race", blocks = 24, first = "on"] = process.argv.slice(2);
const { b, p, errors, slow } = await open(chromium, file, { slow: 4 });
await p.click(`[data-game=${game}]`); await p.waitForTimeout(1200); await p.waitForFunction(() => __trial.state === "start");
await p.selectOption("#speed", "60"); await p.waitForTimeout(1200); await p.waitForFunction(() => __trial.state === "start");
await p.evaluate(() => { window.__late = { on: [], off: [], first: [], turned: [] }; let n = 0, was = true; addEventListener("keydown", (e) => { const on = __trial.score.on, at = e.timeStamp, to = !n++ ? "first" : on !== was ? "turned" : on ? "on" : "off"; was = on; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => __late[to].push(performance.now() - at); m.port2.postMessage(0); }); }, true); });
await slow(); await p.click("#start"); await p.waitForFunction(() => __trial.state === "play", null, { timeout: 30000 }); if (game === "boss") await p.waitForTimeout(2600);
let rounds = 1;
for (let i = 0; i < +blocks; i++) {
  await p.evaluate((on) => document.querySelector(`[data-score=${on ? "on" : "off"}]`).click(), (i % 2 === 0) === (first === "on")); await type(p, { wpm: 80, keys: 12 });
  if ((await p.evaluate(() => __trial.state)) === "end") { rounds++; await p.waitForTimeout(1200); await p.click("#again"); await p.waitForFunction(() => __trial.state === "play", null, { timeout: 30000 }); }
}
const r = await p.evaluate(() => { const q = (a, f) => (a.length ? a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))].toFixed(1) : "none"); return Object.fromEntries(Object.entries(__late).map(([k, a]) => [k, `${a.length} keys, median ${q(a, 0.5)}, slowest twentieth ${q(a, 0.95)}, worst ${q(a, 1)}`])); });
console.log(`${game}, ${rounds} round(s)\n  first key ${r.first}\n  with      ${r.on}\n  without   ${r.off}`, errors.length ? errors : ""); await b.close();
