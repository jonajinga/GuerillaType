#!/usr/bin/env node
/* The large pictures of Coming to Light: one of 1,600 by 1,000 for each story,
   cut from the photograph's own file in the same crop as the library's, for a
   screen that draws more points than the game's small one has. The library's
   own wide cut is larger but soft, since it is made to lie behind a page.

   They go beside the library's (.cache/pictures, scripts/fetch-pictures.mjs),
   as <picture>-sharp.avif, and to the data host with it (scripts/r2-sync.mjs);
   never into git or the site's own files. A picture is never scaled up: one
   whose crop is narrower than 1,600 is left out and named, and the game then
   shows the library's. A cut over the budget is written again at a lower
   quality. A file that exists is kept, since a file at an address must never
   change.

   Requests go one at a time, two seconds apart, and a host that answers 403 or
   429 is left alone for the rest of the run.

   Usage: node scripts/light-large.mjs
          node scripts/light-large.mjs --originals DIR   read DIR/<story> where it is there
          node scripts/light-large.mjs --out DIR         default .cache/pictures */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { cropBox, pixelsOf } from "./lib/picture-cut.mjs";
import { STORIES } from "../src/assets/js/games/light-stories.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const DIR = path.join(path.resolve(ROOT, arg("--out") || ".cache/pictures"), "assets/img/pictures"), HERE = arg("--originals");
const SIZE = [1600, 1000], BUDGET = 250 * 1024, QUALITIES = [60, 55, 50, 45];
const list = new Map(JSON.parse(fs.readFileSync(path.join(ROOT, "scripts/lib/pictures-source.json"), "utf8")).pictures.map((p) => [`${p.id}-${p.v}`, p]));
const refused = new Set();
sharp.cache(false);
fs.mkdirSync(DIR, { recursive: true });

async function fetched(url) {
  const { host } = new URL(url); if (refused.has(host)) throw new Error(`${host} is left alone for this run`);
  await new Promise((r) => setTimeout(r, 2000));
  const res = await fetch(url, { headers: { "User-Agent": "background-picture-catalog/1.0" }, signal: AbortSignal.timeout(180000) });
  if (res.status === 403 || res.status === 429) refused.add(host);
  if (!res.ok) throw new Error(`${host} answered ${res.status}`);
  return Buffer.from(await res.arrayBuffer());
}
/* The crop and its points, or null when it is narrower than the cut. */
async function large(p, input) {
  const { data, raw, area } = await pixelsOf(p, input), box = cropBox(area.width, area.height, SIZE, p.focus || [0.5, 0.5]);
  if (box.width < SIZE[0]) return null;
  box.left += area.left; box.top += area.top;
  return sharp(data, { raw, limitInputPixels: false }).extract(box).resize(...SIZE, { fit: "fill", kernel: "lanczos3" }).png({ compressionLevel: 1 }).toBuffer();
}

const sizes = [], out = [];
for (const s of STORIES) {
  const p = list.get(s.pic), to = path.join(DIR, `${s.pic}-sharp.avif`);
  try {
    if (!fs.existsSync(to)) {
      const own = HERE && path.join(HERE, s.id);
      let png = own && fs.existsSync(own) ? await large(p, own) : null;
      /* `img` first; `full`, the original, when that copy is too small. */
      for (const url of [p.img, p.full]) if (!png && url) png = await large(p, await fetched(url));
      if (!png) { out.push(`${s.id}: narrower than ${SIZE[0]}`); continue; }
      let buf; for (const quality of QUALITIES) { buf = await sharp(png).avif({ quality, effort: 6 }).toBuffer(); if (buf.length <= BUDGET) break; }
      fs.writeFileSync(to, buf);
    }
    sizes.push([fs.statSync(to).size, s.id]);
  } catch (e) { out.push(`${s.id}: ${e.message}`); process.exitCode = 1; }
}
sizes.sort((a, b) => a[0] - b[0]);
const kb = (n) => `${Math.round(n / 1024)} KB`, all = sizes.reduce((a, [n]) => a + n, 0);
for (const [n, id] of sizes) console.log(`${id}: ${kb(n)}`);
if (sizes.length) console.log(`light-large: ${sizes.length} of ${STORIES.length} pictures, ${all} bytes in all; middle ${kb(sizes[sizes.length >> 1][0])}, largest ${kb(sizes.at(-1)[0])}`);
if (out.length) console.log(`Left out:\n${out.join("\n")}`);
