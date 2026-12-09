/* Measures the three ways of drawing the world's scene at the window's size (plans/world-town.md, section 2, "Drawing speed"),
   in a browser whose CPU is slowed four times through CDP, as scripts/check-world.mjs does. For each size and each way:
   first paint (median of 5, from openScene to the first frame), three seconds of walking with the camera following (the
   median, the 95th percentile and the count over 50 ms of the time between frames), the bytes of canvas pixels held, and,
   for the layers, a turn's time.

   Serve the repository root after a bake (node scripts/world-bake.mjs), then:
     python3 -m http.server 8881
     node art/quarters/world/spike3a/measure.mjs
   SPIKE_SIZES=1440x900x2,... SPIKE_MODES=layers,direct SPIKE_SHOTS=<folder>. GT_CHROMIUM_PATH names Chromium. */
import { chromium } from "playwright";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const B = (process.env.BASE_URL || "http://127.0.0.1:8881").replace(/\/$/, "");
const SLOW = 4, SAMPLES = 5;
const SIZES = (process.env.SPIKE_SIZES || "390x844x3,844x390x3,1440x900x2,1920x1080x1,2560x1440x1").split(",").map((s) => s.split("x").map(Number));
const MODES = (process.env.SPIKE_MODES || "layers,direct,direct-bmp").split(",");
const SHOTS = process.env.SPIKE_SHOTS || "";
if (SHOTS) mkdirSync(SHOTS, { recursive: true });
const exe = process.env.GT_CHROMIUM_PATH || "/opt/pw-browsers/chromium";
const browser = await chromium.launch({ executablePath: exe });
const r1 = (v) => Math.round(v * 10) / 10;
const sorted = (a) => [...a].sort((x, y) => x - y);
const med = (a) => { const s = sorted(a); return s.length ? s[Math.floor(s.length / 2)] : NaN; };
const pct = (a, p) => { const s = sorted(a); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };
const MB = 1048576;

async function open(ctx, drawing, errors) {
  const page = await ctx.newPage();
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  page.on("console", (c) => { if (c.type() === "error") errors.push(c.text().slice(0, 300)); });
  const cdp = await ctx.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: SLOW });
  await page.goto(`${B}/art/quarters/world/spike3a/?drawing=${drawing}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__spike && (window.__spike.ready || window.__spike.error), null, { timeout: 120000 });
  const err = await page.evaluate(() => window.__spike.error);
  if (err) throw new Error(err);
  return page;
}

const rows = [];
for (const [w, h, dpr] of SIZES) {
  for (const drawing of MODES) {
    const errors = [];
    const ctx = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: dpr, serviceWorkers: "block", colorScheme: "light" });
    /* one load to warm the HTTP cache, then the samples */
    await (await open(ctx, drawing, errors)).close();
    const built = [], fetched = [];
    for (let i = 0; i < SAMPLES; i++) {
      const p = await open(ctx, drawing, errors);
      const t = await p.evaluate(() => ({ built: window.__spike.built, fetched: window.__spike.fetched }));
      built.push(t.built); fetched.push(t.fetched);
      await p.close();
    }
    /* the walk, once everything is drawn */
    const page = await open(ctx, drawing, errors);
    await page.evaluate(() => window.__spike.done);
    await page.waitForTimeout(500);
    const before = await page.evaluate(() => window.__spike.pixels());
    const res = await page.evaluate(() => window.__spike.walk(3000));
    const info = await page.evaluate(() => window.__spike.info());
    const after = await page.evaluate(() => window.__spike.pixels());
    if (SHOTS) await page.screenshot({ path: join(SHOTS, `${drawing}-${w}x${h}.png`) });
    const turn = drawing === "layers" ? await page.evaluate(() => window.__spike.turn()) : null;
    await ctx.close();
    const g = res.gaps;
    const row = {
      size: `${w}x${h}@${dpr}`, drawing, canvas: `${info.w}x${info.h}`, S: info.S, frame: info.frame.slice(2).map(Math.round).join("x"),
      firstPaint: r1(med(built)), firstFiles: r1(med(fetched)), firstSamples: built.map(r1),
      frames: g.length, median: r1(med(g)), p95: r1(pct(g, 0.95)), worst: r1(Math.max(...g)), over50: g.filter((v) => v > 50).length,
      workMedian: r1(med(res.work)), workP95: r1(pct(res.work, 0.95)), workWorst: r1(Math.max(...res.work)),
      moved: res.moved, layerPaints: res.layerPaints, cacheRepaints: res.cacheMs.length, cacheWorst: r1(Math.max(0, ...res.cacheMs)),
      camMoved: Math.abs(res.camTo[0] - res.camFrom[0]) + Math.abs(res.camTo[1] - res.camFrom[1]),
      bytesMB: r1(info.bytes / MB), sheetMB: r1(info.sheetBytes / MB), things: info.things, firstThings: info.firstThings, shellOps: info.shellOps, shellRim: info.shellRim,
      painted: after.shown > 0 && before.sum !== after.sum, turnMs: turn ? r1(turn.ms) : null, turnBuilt: turn ? r1(turn.built) : null, errors,
    };
    rows.push(row);
    console.log(JSON.stringify(row));
  }
}
await browser.close();
console.log("\nsize | drawing | canvas | S | first paint (files) | median | p95 | >50 | worst | work med | MB | sheet MB | turn");
for (const r of rows) console.log(`${r.size} | ${r.drawing} | ${r.canvas} | ${r.S} | ${r.firstPaint} (${r.firstFiles}) | ${r.median} | ${r.p95} | ${r.over50} | ${r.worst} | ${r.workMedian} | ${r.bytesMB} | ${r.sheetMB} | ${r.turnMs ?? "-"}`);
