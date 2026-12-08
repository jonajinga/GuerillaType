/* Measures the canvas spike (plans/world.md, "Phase 1 in detail") in a browser whose CPU is slowed four times, as the
   house's own speed gate does (scripts/check-quarters-perf.mjs): a cold load in a new context, the time from the start of
   the navigation to the first full draw, then three seconds of walking with every frame's time counted.

   Serve the repository root, then:
     python3 -m http.server 8890 -d .
     BASE_URL=http://127.0.0.1:8890 node art/quarters/world/spike/measure.mjs
   GT_CHROMIUM_PATH names the Chromium to use when it is not Playwright's own (as the gates read it). */

import { chromium } from "playwright";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const B = (process.env.BASE_URL || "http://127.0.0.1:8890").replace(/\/$/, "");
const HERE = dirname(fileURLToPath(import.meta.url));
const SLOW = 4;
const exe = process.env.GT_CHROMIUM_PATH;
const browser = await chromium.launch(exe ? { executablePath: exe } : {});
const round = (v) => Math.round(v * 10) / 10;
const pct = (a, p) => { const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(p * s.length))]; };

const EXTRA = process.env.SPIKE_QS ? `&${process.env.SPIKE_QS}` : "";
async function run({ n, width, height, slow = SLOW, shot = null, walk = true }) {
  const ctx = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, serviceWorkers: "block", colorScheme: "light" });
  const page = await ctx.newPage();
  const errors = [];
  page.on("pageerror", (e) => errors.push(String(e).slice(0, 300)));
  page.on("console", (c) => { if (c.type() === "error") errors.push(c.text().slice(0, 300)); });
  const cdp = await ctx.newCDPSession(page);
  if (slow > 1) await cdp.send("Emulation.setCPUThrottlingRate", { rate: slow });
  await page.goto(`${B}/art/quarters/world/spike/?n=${n}&seed=1&check=1${EXTRA}`, { waitUntil: "load" });
  await page.waitForFunction(() => window.__spike && (window.__spike.ready || window.__spike.error), null, { timeout: 120000 });
  const load = await page.evaluate(() => ({ ...window.__spike.t, depth: window.__spike.depthCheck, missing: [...window.__spike.missing], error: window.__spike.error }));
  if (shot) await page.screenshot({ path: join(HERE, shot) });
  let walkRes = null;
  if (walk) {
    await page.evaluate(() => { window.__spike.record(true); window.__spike.walk(3000); });
    await page.waitForTimeout(3200);
    walkRes = await page.evaluate(() => { const s = window.__spike; s.record(false); return { frames: s.rec.frames, work: s.rec.work, rebuildMs: s.rec.rebuildMs, dist: s.rec.dist, rebuilds: s.rebuilds, fallbacks: s.fallbacks }; });
    /* a press on the middle of a few things, to see the hit test answer */
    const items = await page.evaluate(() => window.__spike.items().filter((i) => !i.id.startsWith("wall")).slice(0, 5));
    const box = await page.locator("canvas").boundingBox();
    walkRes.presses = [];
    for (const it of items) {
      await page.mouse.click(box.x + it.sx + it.w / 2, box.y + it.sy + it.h * 0.6);
      walkRes.presses.push({ aimed: it.id, got: await page.evaluate(() => window.__spike.hits.at(-1)) });
    }
  }
  await ctx.close();
  return { n, width, slow, load, walk: walkRes, errors };
}

const report = (r) => {
  const L = r.load;
  console.log(`\n${r.n} things asked, ${L.things} laid, ${r.width} px, CPU slowed ${r.slow} times`);
  if (L.error) { console.log("  ERROR", L.error); return; }
  console.log(`  first full draw ${round(L.painted)} ms from navigation (page and modules loaded at ${round(L.moduleStart)}, build ${round(L.built)})`);
  console.log(`    shell svg ${round(L.shellSvg)}${L.atlasSize ? `, atlas svg ${round(L.atlasSvg)} raster ${round(L.atlasRaster)} cut ${round(L.atlasCut)} (sheet ${L.atlasSize.join(" by ")})` : ""}, wall svgs ${round(L.wallSvg || 0)} (${L.walls} walls), thing svgs ${round(L.spriteSvg || 0)}, layout ${round(L.layout)}, raster wait ${round(L.rasterWait)}, kit order ${round(L.kitOrder)}, composite ${round(L.composite)}`);
  console.log(`    ${L.cacheEntries} pictures, ${round(L.bitmapBytes / 1048576)} MB of bitmaps; shell ${L.shellElements} elements, things ${L.spriteElements} elements`);
  console.log(`  depth: far-corner sort wrong pairs ${L.depth.farWrong.length}${L.depth.farWrong.length ? " " + JSON.stringify(L.depth.farWrong.slice(0, 4)) : ""}; kit order wrong pairs ${L.depth.kitWrong.length}; far-corner with the walls ${L.depth.farWithWallsWrong.length}`);
  console.log(`    pixels that differ from the kit's order: far-corner sort of things and walls ${L.depth.pixelsFarAll}, of the things alone ${L.depth.pixelsFarThings}`);
  if (L.missing.length) console.log(`  tokens not found: ${L.missing.join(", ")}`);
  if (r.walk) {
    const f = r.walk.frames, w = r.walk.work;
    console.log(`  walking 3 s (${round(r.walk.dist)} units walked): ${f.length} frames, over 16.7 ms ${f.filter((d) => d > 16.7 + 0.5).length}, over 50 ms ${f.filter((d) => d > 50).length}, worst ${round(Math.max(...f))} ms, p95 ${round(pct(f, 0.95))} ms`);
    console.log(`    work in a frame: median ${round(pct(w, 0.5))} ms, worst ${round(Math.max(...w))} ms; layer redraws ${r.walk.rebuildMs.length} (worst ${round(Math.max(0, ...r.walk.rebuildMs))} ms), full reorders ${r.walk.fallbacks}`);
    for (const p of r.walk.presses) console.log(`    press aimed at ${p.aimed}: ${JSON.stringify(p.got)}`);
  }
  if (r.errors.length) console.log(`  errors: ${r.errors.join(" | ")}`);
};

const ONLY = process.env.SPIKE_ONLY; // e.g. "60-1280": one run, no screenshots
const runs = [];
if (ONLY) { const [n, w] = ONLY.split("-").map(Number); runs.push(await run({ n, width: w, height: w < 768 ? 844 : 800 })); runs.forEach(report); await browser.close(); process.exit(0); }
runs.push(await run({ n: 60, width: 1280, height: 800, shot: "spike-60-1280.png" }));
runs.push(await run({ n: 60, width: 390, height: 844, shot: "spike-60-390.png" }));
runs.push(await run({ n: 150, width: 1280, height: 800, shot: "spike-150-1280.png" }));
runs.push(await run({ n: 150, width: 390, height: 844 }));
for (const r of runs) report(r);
await browser.close();
