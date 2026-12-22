#!/usr/bin/env node
/* Writes lib/og/gear-reach.js: how far each Supply Depot item a picture
   wears reaches outside the picture's disc (release 220; the owner,
   November 29, 2026: under a picture wearing the dog tags, the name line
   was covered by the gear that hangs below the disc).

   For every frame and piece of gear (and one country flag, since every
   flag is drawn on the same pole), on every head it is drawn on, the
   picture is drawn as lib/og/outfit.js draws it, once large (the wide
   box, from LARGE_PX up) and, for what shows on a small picture, once
   small (the ring's box). Chromium paints each into a canvas, and the
   box of every painted pixel, in the mark's 512 units, is the item's
   box: the largest over the heads. Painted pixels count the paper halo
   and the strokes, and what the picture's own box cuts off never shows,
   so the box is what a person sees.

   social/person.js reads the boxes to give a picture the room its gear
   can reach (lib/og/gear-reach.js, gearRoom), before the drawings load.
   Run this again whenever scripts/depot-art.mjs changes a drawing, or
   lib/og/outfit-core.js moves one; npm run gear-room fails while the
   file is out of date.

   Run: node scripts/gear-reach.mjs          (writes the file)
        node scripts/gear-reach.mjs --check  (exits 1 if it would change) */

import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "lib/og/gear-reach.js");

export async function measureReach() {
  const { DEPOT_ART, ANCHORS } = await import(join(ROOT, "lib/og/depot-art.js"));
  const { outfitSvg, LARGE_PX } = await import(join(ROOT, "lib/og/outfit.js"));
  const { flagItemId } = await import(join(ROOT, "lib/og/flags.js"));
  const WHO = Object.keys(ANCHORS);
  const ids = Object.keys(DEPOT_ART).filter((id) => ["gear", "frame"].includes(DEPOT_ART[id].kind)).sort();
  const FLAG = flagItemId("fr");
  const { chromium } = await import(join(ROOT, "scripts/lib/gate-browser.mjs"));
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.setContent("<!doctype html><body></body>");

  /* The painted box of one picture, in the mark's units: [x0, y0, x1, y1]. */
  const paint = (svgs) => page.evaluate(async (svgs) => {
    const out = [];
    for (const svg of svgs) {
      const vb = /viewBox="([^"]+)"/.exec(svg)[1].split(" ").map(Number);
      const PX = 4; /* canvas pixels per unit */
      const w = Math.round(vb[2] * PX), h = Math.round(vb[3] * PX);
      const s = svg.replace(/ width="\d+" height="\d+"/, ` width="${w}" height="${h}"`);
      const img = new Image();
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s);
      await img.decode();
      const c = document.createElement("canvas");
      c.width = w; c.height = h;
      const g = c.getContext("2d");
      g.drawImage(img, 0, 0, w, h);
      const d = g.getImageData(0, 0, w, h).data;
      let x0 = w, y0 = h, x1 = -1, y1 = -1;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        if (d[(y * w + x) * 4 + 3] < 24) continue;
        if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      out.push(x1 < 0 ? null : [vb[0] + x0 / PX, vb[1] + y0 / PX, vb[0] + (x1 + 1) / PX, vb[1] + (y1 + 1) / PX]);
    }
    return out;
  }, svgs);

  const draw = (id, who, size) => outfitSvg({ cut: "head", who, worn: [id], size, ink: "#111", paper: "#fff", seed: "r" });
  const grow = (a, b) => (!b ? a : !a ? b : [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]);
  const round = (b) => b && [Math.floor(b[0]), Math.floor(b[1]), Math.ceil(b[2]), Math.ceil(b[3])];
  const boxes = {};
  for (const id of [...ids, FLAG]) {
    const a = DEPOT_ART[id];
    const frame = a ? a.kind === "frame" : false;
    const small = frame || (a ? !!a.small : false);
    let large = null, little = null;
    const big = await paint(WHO.map((who) => draw(id, who, LARGE_PX * 2)));
    for (const b of big) large = grow(large, b);
    if (small) for (const b of await paint(WHO.map((who) => draw(id, who, 64)))) little = grow(little, b);
    const key = id === FLAG ? "flag" : id;
    boxes[key] = { l: round(large), ...(small ? { s: round(little) } : {}), ...(frame ? { f: 1 } : {}) };
  }
  await browser.close();
  return boxes;
}

export function fileText(boxes) {
  const rows = Object.entries(boxes).map(([id, b]) => `  ${JSON.stringify(id)}: ${JSON.stringify(b)},`).join("\n");
  return readFileSync(OUT, "utf8").replace(/(\/\* BOXES \*\/\n)[\s\S]*?(\n\/\* END \*\/)/, `$1export const GEAR_BOXES = Object.freeze({\n${rows}\n});$2`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const text = fileText(await measureReach());
  if (process.argv.includes("--check")) {
    if (text !== readFileSync(OUT, "utf8")) { console.error("lib/og/gear-reach.js is out of date: run node scripts/gear-reach.mjs"); process.exit(1); }
    console.log("lib/og/gear-reach.js is up to date");
  } else {
    writeFileSync(OUT, text);
    console.log("wrote lib/og/gear-reach.js");
  }
}
