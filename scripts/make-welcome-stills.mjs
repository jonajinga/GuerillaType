#!/usr/bin/env node
/* Draws the welcome's four stills (src/assets/img/welcome/), by day and at
   dusk, wide and narrow: the picture the page shows before the village
   wakes and wherever it does not. They are the live scene's own first frame
   at that hour, painted by the page's own worker
   (src/assets/js/pages/welcome-scene-worker.js), so the one is laid over the
   other with nothing to see. Run it again when the village, its light, or
   welcome-place.js changes, and commit the four files.

   It also says each sky's color, the mean of the upper half of the picture:
   the wide dusk one's is the ground of .welcome-scene on a dark page
   (src/assets/css/partials/pages/welcome.css).

   Usage: node scripts/make-welcome-stills.mjs          (no build is needed)
          GT_CHROMIUM_PATH=... where Chromium is somewhere else */
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const SRC = resolve(dirname(fileURLToPath(import.meta.url)), "..", "src"), MOST = 100 * 1024;
/* The box, in CSS px, the pixels to each, and whether it is dusk. */
const STILLS = [["still-wide", 1600, 440, 1, false], ["still-narrow", 390, 287, 2, false], ["still-wide-dusk", 1600, 440, 1, true], ["still-narrow-dusk", 390, 287, 2, true]];

const server = createServer((req, res) => {
  const path = new URL(req.url, "http://x").pathname;
  if (path === "/") { res.setHeader("content-type", "text/html"); return res.end("<!doctype html><title>Stills</title>"); }
  try { const body = readFileSync(join(SRC, path)); res.setHeader("content-type", "text/javascript"); res.end(body); } catch { res.statusCode = 404; res.end(); }
});
await new Promise((r) => server.listen(0, "127.0.0.1", r));
const browser = await chromium.launch(), page = await browser.newPage();
await page.goto(`http://127.0.0.1:${server.address().port}/`);
for (const [name, w, h, dpr, dark] of STILLS) {
  const { url, sky } = await page.evaluate(async ({ w, h, dpr, dark }) => {
    const [out, fx] = [0, 1].map(() => document.body.appendChild(document.createElement("canvas"))), given = [out, fx].map((c) => c.transferControlToOffscreen());
    const worker = new Worker("/assets/js/pages/welcome-scene-worker.js", { type: "module" });
    const up = new Promise((done, stop) => { worker.onmessage = ({ data }) => (data === "ready" ? done() : stop(new Error("the painter failed"))); worker.onerror = () => stop(new Error("the painter did not load")); });
    worker.postMessage(["init", ...given], given);
    /* Paused, so that it is the first frame and no later one. */
    for (const m of [["pause", true], ["dark", dark], ["size", w, h, dpr]]) worker.postMessage(m);
    await up;
    await new Promise((r) => setTimeout(r, 500));
    const c = Object.assign(document.createElement("canvas"), { width: w * dpr, height: h * dpr }), g = c.getContext("2d");
    g.drawImage(out, 0, 0);
    worker.terminate(); out.remove(); fx.remove();
    const d = g.getImageData(0, 0, c.width, c.height >> 1).data, sum = [0, 0, 0];
    for (let i = 0; i < d.length; i++) if (i % 4 < 3) sum[i % 4] += d[i];
    return { url: c.toDataURL("image/webp", 0.86), sky: "#" + sum.map((v) => Math.round(v / (d.length / 4)).toString(16).padStart(2, "0")).join("").toUpperCase() };
  }, { w, h, dpr, dark });
  const file = join(SRC, "assets/img/welcome", `${name}.webp`), bytes = Buffer.from(url.split(",")[1], "base64");
  if (bytes.length > MOST) throw new Error(`${name} is ${bytes.length} bytes, over ${MOST}`);
  writeFileSync(file, bytes);
  console.log(`${file}  ${w * dpr} by ${h * dpr}, ${Math.round(bytes.length / 1024)} KB, sky ${sky}`);
}
await browser.close();
server.close();
