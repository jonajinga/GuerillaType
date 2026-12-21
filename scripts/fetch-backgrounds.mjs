#!/usr/bin/env node
/* Fetch and cut the background pictures (src/assets/js/engine/backgrounds.js).

   For each picture: download the museum's own file (the Cleveland
   Museum of Art's print file, the Met's Open Access original, or the
   IIIF image of the National Gallery of Art, Statens Museum for Kunst
   or the Rijksmuseum, 3,000 pixels wide or at full size when smaller;
   see THIRD-PARTY-NOTICES.md, "Background pictures"), trim the paper,
   frame, mount or cloth around the work, crop it to a computer's shape (1920 by
   1200) and a phone's (900 by 1600) around the picture's focus, and
   write:

     src/assets/img/backgrounds/<id>-<v>-wide.avif
     src/assets/img/backgrounds/<id>-<v>-tall.avif
     scripts/lib/background-cells/<id>-<v>.webp        240 by 150, for the picker,
                                                       served in sheets of sixteen
                                                       (scripts/background-sheets.mjs,
                                                       run at the end)

   The pictures sit under a layer of the page color (none at all only
   when a person picks None), so they are encoded for that: a quality
   that keeps the shapes and colors, and a blur of under a pixel that
   takes out the grain of canvas and paper, which costs the most bytes.
   The JPEG is half the size (960 by 600; the first ten pictures, cut
   before this was settled, have one three quarters the size), since
   only the few browsers without AVIF ever ask for it, and the page
   stretches it to fit.

   It also prints each picture's tone, light or dark, from the mean
   lightness of its wide cut, which is what `tone` in backgrounds.js
   holds; the picker's Light and Dark filters read it.

   Usage: node scripts/fetch-backgrounds.mjs              download what is missing
          node scripts/fetch-backgrounds.mjs --from DIR    read DIR/<id>.jpg, or
                                                         DIR/<ref>_print.jpg
          node scripts/fetch-backgrounds.mjs --force       rewrite every file
   A file that already exists is kept unless --force is given, because a
   file at an address must never change (/assets/img/ is cached for a
   year): give the picture the next `v` when it has to be cut again. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BACKGROUNDS, SIZES, THUMB, backgroundFiles, museumImage } from "../src/assets/js/engine/backgrounds.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/img/backgrounds");
const fromIdx = process.argv.indexOf("--from");
const FROM = fromIdx > 0 ? process.argv[fromIdx + 1] : null;
const FORCE = process.argv.includes("--force");
const CELLS = path.join(ROOT, "scripts/lib/background-cells");
fs.mkdirSync(CELLS, { recursive: true });
const cellOf = (b) => path.join(CELLS, `${b.id}-${b.v}.webp`);
sharp.cache(false);

async function source(b) {
  if (FROM) {
    for (const name of [`${b.id}.jpg`, `${b.ref}_print.jpg`]) {
      const p = path.join(FROM, name);
      if (fs.existsSync(p)) return fs.readFileSync(p);
    }
  }
  const url = museumImage(b);
  /* A User-Agent that names the site, which some image servers ask for. */
  const res = await fetch(url, { headers: { "User-Agent": "GuerillaTypeBackgrounds/1.0 (https://guerillatype.com)" } });
  if (!res.ok) throw new Error(`${url} answered ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  /* Keep a copy outside the repository, in case of a second run. */
  const keep = path.join(os.tmpdir(), "gt-backgrounds");
  fs.mkdirSync(keep, { recursive: true });
  fs.writeFileSync(path.join(keep, `${b.id}.jpg`), buf);
  return buf;
}

/* The largest box of the target's shape inside the trimmed picture,
   centered on the focus as far as the edges allow. */
function cropBox(w, h, [tw, th], [fx, fy]) {
  const target = tw / th;
  let cw = w, ch = Math.round(w / target);
  if (ch > h) { ch = h; cw = Math.round(h * target); }
  const left = Math.max(0, Math.min(w - cw, Math.round(fx * w - cw / 2)));
  const top = Math.max(0, Math.min(h - ch, Math.round(fy * h - ch / 2)));
  return { left, top, width: cw, height: ch };
}

const abs = (url) => path.join(ROOT, "src", url);
let total = 0, made = 0;
const tones = [];
for (const b of BACKGROUNDS) {
  const f = backgroundFiles(b);
  const want = [abs(f.wideAvif), abs(f.tallAvif), cellOf(b)];
  const missing = FORCE || want.some((p) => !fs.existsSync(p));
  let wideBuf = null;
  if (missing) {
    const input = await source(b);
    const meta = await sharp(input, { limitInputPixels: false }).metadata();
    const [tt, tr, tb, tl] = b.trim;
    const trimmed = {
      left: Math.round(meta.width * tl), top: Math.round(meta.height * tt),
      width: Math.round(meta.width * (1 - tl - tr)), height: Math.round(meta.height * (1 - tt - tb)),
    };
    const base = await sharp(input, { limitInputPixels: false }).rotate().extract(trimmed).toColorspace("srgb").toBuffer();
    for (const [shape, [tw, th]] of Object.entries(SIZES)) {
      const box = cropBox(trimmed.width, trimmed.height, [tw, th], b.focus);
      const cut = await sharp(base, { limitInputPixels: false }).extract(box).resize(tw, th, { fit: "fill", kernel: "lanczos3" }).blur(0.8).toBuffer();
      const avif = abs(shape === "wide" ? f.wideAvif : f.tallAvif);
      if (FORCE || !fs.existsSync(avif)) { await sharp(cut).avif({ quality: 32, effort: 6, chromaSubsampling: "4:2:0" }).toFile(avif); made++; }
      if (shape === "wide") wideBuf = cut;
    }
    if (FORCE || !fs.existsSync(cellOf(b))) {
      await sharp(wideBuf).resize(THUMB[0], THUMB[1], { kernel: "lanczos3" }).webp({ quality: 48, effort: 6 }).toFile(cellOf(b));
      made++;
    }
  }
  /* The tone, from the wide cut as served. */
  const stats = await sharp(abs(f.wideAvif)).resize(96, 60).greyscale().stats();
  const mean = stats.channels[0].mean / 255;
  const tone = mean >= 0.5 ? "light" : "dark";
  tones.push({ id: b.id, tone, mean });
  const sizes = want.map((p) => (fs.existsSync(p) ? fs.statSync(p).size : 0));
  total += sizes.reduce((a, n) => a + n, 0);
  console.log(`${b.id.padEnd(22)} ${tone.padEnd(5)} ${mean.toFixed(2)}  wide ${(sizes[0] / 1024).toFixed(0)} KB, tall ${(sizes[1] / 1024).toFixed(0)} KB, thumb ${(sizes[2] / 1024).toFixed(1)} KB${tone !== b.tone ? `  (backgrounds.js says ${b.tone})` : ""}`);
}
console.log(`${made} files written; ${BACKGROUNDS.length} pictures, ${(total / 1024 / 1024).toFixed(2)} MB in ${path.relative(ROOT, OUT)}`);
const wrong = tones.filter((t) => t.tone !== BACKGROUNDS.find((b) => b.id === t.id).tone);
if (wrong.length) console.log(`set tone in backgrounds.js: ${wrong.map((t) => `${t.id}=${t.tone}`).join(" ")}`);
/* The picker's sheets, from the cells. */
const { writeSheets } = await import("./background-sheets.mjs");
console.log(`${writeSheets().length} thumbnail sheets written`);
