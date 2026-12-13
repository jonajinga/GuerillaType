// Measures each quarters portrait and writes where it sits in its box
// (art/shop/quarters-fit.mjs): the scale and the offset that bring the
// drawing's long side to 43 of the box's 48 units, centered, with the
// outline's two units inside the 2-unit margin (plans/shop-items.md,
// "The box"). The room's drawings were made for other boxes, a house for a
// scene of 240 by 150, so each is measured as drawn and placed by rule.
//
// Run: GT_CHROMIUM_PATH=... node scripts/shop-art-fit.mjs, after a change to
// a quarters drawing, then node scripts/shop-art.mjs. scripts/check-shop-art.mjs
// holds the result: a portrait that does not fill its box, or leaves its
// margin, fails there.
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "./lib/gate-browser.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "art/shop/quarters-fit.mjs");
const head = `/* Where each quarters portrait sits in its box: [scale, x, y], so the
   drawing's long side fills the box inside its margin. Written by
   scripts/shop-art-fit.mjs, which measures each drawing; do not edit. */\n`;
/* First with no fit at all, so every drawing is measured as the room draws it. */
writeFileSync(OUT, `${head}export const FIT = {};\n`);
const Q = await import(`../art/shop/quarters.mjs?${Date.now()}`);
await Q.loadMark();
const browser = await chromium.launch(process.env.GT_CHROMIUM_PATH ? { executablePath: process.env.GT_CHROMIUM_PATH } : {});
const page = await browser.newPage();
await page.setContent("<!doctype html><title>fit</title>");
const fit = {};
for (const id of Q.QUARTERS_IDS) {
  const a = Q.portrait(id);
  if (!a || !/^<g transform="translate\(0 0\) scale\(1\)">/.test(a.s)) continue; // a rug, a mat and a chip are drawn for the box already
  /* the painted box, read from the picture itself (what a clip hides is not there); the outline is then taken out, since it stays two units whatever the scale */
  /* a house is drawn for a scene of 240 by 150, a thing for a box of 48: each is looked at through a window wide enough to hold it */
  const house = /^(kind|style)-/.test(id), W0 = house ? [-60, 360] : [-24, 96], N = 1080, per = N / W0[1];
  const b = await page.evaluate(async ({ svg, N }) => {
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
    await img.decode();
    const c = document.createElement("canvas");
    c.width = c.height = N;
    const g = c.getContext("2d");
    g.drawImage(img, 0, 0, N, N);
    const d = g.getImageData(0, 0, N, N).data;
    let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (d[(y * N + x) * 4 + 3] > 24) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return [x0, y0, x1 - x0 + 1, y1 - y0 + 1];
  }, { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${W0[0]} ${W0[0]} ${W0[1]} ${W0[1]}" width="${N}" height="${N}">${a.s.split("§").join("m")}</svg>`, N });
  b[0] = b[0] / per + W0[0]; b[1] = b[1] / per + W0[0]; b[2] /= per; b[3] /= per;
  const w = b[2] - 4, h = b[3] - 4;
  if (!(w > 0 && h > 0)) continue;
  const k = Math.round(Math.min(38.4 / w, 38.4 / h) * 1000) / 1000, cx = b[0] + b[2] / 2, cy = b[1] + b[3] / 2;
  fit[id] = [k, Math.round((24 - cx * k) * 100) / 100, Math.round((24 - cy * k) * 100) / 100];
}
await browser.close();
writeFileSync(OUT, `${head}export const FIT = ${JSON.stringify(fit).replace(/\],/g, "],\n  ").replace(/^\{/, "{\n  ").replace(/\}$/, ",\n}")};\n`);
console.log(`shop-art-fit: placed ${Object.keys(fit).length} drawings`);
