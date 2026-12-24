/* The built games, measured as the trial was (measure.cjs):
     BASE_URL=... node art/word/page/measure-site.cjs speed|flash <path>
   WIDE: the page's width. GAP: ms between keys. DARK, BIG: as they say. */
const { chromium } = require("playwright"), path = require("path"), [, , what, url] = process.argv, SECS = what === "speed" ? 13 : 24;
(async () => {
  const S = await import(path.resolve(process.cwd(), "scripts/lib/stage-flash.mjs"));
  const b = await chromium.launch(), big = process.env.BIG, c = await b.newContext({ viewport: process.env.WIDE ? { width: +process.env.WIDE, height: { 390: 844, 768: 1024, 1280: 800 }[process.env.WIDE] || 900 } : big ? { width: 1440, height: 900 } : { width: 390, height: 844 }, deviceScaleFactor: what === "speed" ? 2 : 1, colorScheme: process.env.DARK ? "dark" : "light", serviceWorkers: "block" });
  await c.route(/bunny|umami/, (r) => r.fulfill({ body: "" })); const p = await c.newPage(); if (what === "flash") await S.full(p); p.setDefaultTimeout(20000);
  await p.goto(process.env.BASE_URL + url); await p.waitForFunction(() => window.__ttGame);
  if (what === "speed") { const d = await c.newCDPSession(p); await d.send("Emulation.setCPUThrottlingRate", { rate: 4 }); }
  await p.click("#game-start"); await p.waitForFunction(() => __ttGame.state === "play");
  if (what === "speed") await p.evaluate(() => { window.K = []; window.F = []; let last = 0; const f = (t) => { if (last) F.push(t - last); last = t; requestAnimationFrame(f); }; requestAnimationFrame(f); addEventListener("keydown", (e) => { const t = e.timeStamp; requestAnimationFrame(() => { const m = new MessageChannel(); m.port1.onmessage = () => K.push(performance.now() - t); m.port2.postMessage(0); }); }, true); });
  else await S.watch(p);
  await S.type(p, SECS, +process.env.GAP || 110);
  console.log(what, url, process.env.WIDE || (big ? 1440 : 390), `gap ${process.env.GAP || 110}`, process.env.DARK ? "dark" : "light", JSON.stringify(what === "flash" ? await S.flashes(p) : await p.evaluate(() => { const q = (a, x) => { a = a.slice().sort((m, n) => m - n); return +a[Math.floor((a.length - 1) * x)].toFixed(1); }; return { keys: K.length, first: +K[0].toFixed(0), longest: +Math.max(...K).toFixed(0), median: q(K, 0.5), p95: q(K, 0.95), frame: q(F, 0.5), frameP95: q(F, 0.95) }; })));
  await b.close();
})();
