/* A key to its paint, and the time of a frame, on a phone's page with the
   processor slowed four times, both games typed at 90 wpm
   (one pixel to a pixel, as the site's own frame gates measure; pass 2 last
   for a sharp screen):
     node art/course/speed.mjs <the built page> [race|golf] [keys] [1|2]
   PLACE=city names the race's place. The limits are plans/games-art.md: 40 ms at the median and under 100 at
   the slowest twentieth. */
import { createRequire } from "node:module"; import path from "node:path";
const { chromium } = createRequire(import.meta.url)("playwright"), [file, game = "race", keys = 110, dense = 1] = process.argv.slice(2);
const b = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {}), c = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: +dense, isMobile: true, hasTouch: true }), p = await c.newPage(); p.on("pageerror", (e) => console.log(String(e.stack).slice(0, 400)));
await p.route(/^https?:/, (r) => r.abort()); await p.goto("file://" + path.resolve(file)); await p.waitForTimeout(1200);
await p.evaluate(() => { window.__late = []; window.__frames = []; addEventListener("keydown", (e) => { const at = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => __late.push(performance.now() - at); m.port2.postMessage(0); }); }, true); let l = 0; const f = (t) => { if (l) __frames.push(t - l); l = t; requestAnimationFrame(f); }; requestAnimationFrame(f); });
if (game === "race" && process.env.PLACE) { { await p.click('[data-gx-fold="gx-picks"]'); await p.click(`[data-gx-pick="${process.env.PLACE}"]`); } await p.waitForTimeout(900); } const cdp = await c.newCDPSession(p); await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 }); await p.click(`#${game}-start`); if (game === "race") await p.waitForFunction(() => !document.querySelector("#race").dataset.count, null, { timeout: 20000 }); else await p.waitForTimeout(600); await p.evaluate(() => { __late.length = 0; __frames.length = 0; });
const step = 133; let due = Date.now();
for (let i = 0; i < +keys; i++) { const s = await p.evaluate((g) => { const it = window["__" + g]; return g === "race" ? { k: it.over ? null : it.text[it.cursor] } : { k: it.ended ? null : it.text[it.pos], wait: it.between > 0 }; }, game); if (!s.wait) { if (s.k == null) break; const k = i % 21 === 20 ? "#" : ({ " ": "Space", "\u2019": "'" })[s.k] || s.k; await p.keyboard.press(k); if (k === "#" && game === "golf") await p.keyboard.press("Backspace"); } due += step; await p.waitForTimeout(Math.max(1, due - Date.now())); }
const r = await p.evaluate(() => { const q = (a, f) => a.slice().sort((x, y) => x - y)[Math.min(a.length - 1, Math.floor(a.length * f))].toFixed(1); return { keys: __late.length, median: q(__late, 0.5), twentieth: q(__late, 0.95), worst: q(__late, 1), frame: q(__frames, 0.5), slowFrame: q(__frames, 0.95) }; });
console.log(`${game} ${process.env.PLACE || ""}: ${r.keys} keys, median ${r.median} ms, slowest twentieth ${r.twentieth} ms, worst ${r.worst} ms; frame ${r.frame} ms, slowest twentieth ${r.slowFrame} ms`); await b.close(); if (+r.median > 40 || +r.twentieth > 100) process.exitCode = 1;
