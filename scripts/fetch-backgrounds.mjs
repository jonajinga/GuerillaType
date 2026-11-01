#!/usr/bin/env node
/* Fetch and cut the background pictures (src/assets/js/engine/backgrounds.js).

   For each picture: download the museum's own print file (CC0, see
   THIRD-PARTY-NOTICES.md, "Background pictures"), trim the paper or
   cloth around the work, crop it to a computer's shape (1920 by 1200)
   and a phone's (900 by 1600) around the picture's focus, and write
   each as AVIF and, three quarters the size, as JPEG for a browser
   without AVIF:

     src/assets/img/backgrounds/<id>-<v>-wide.avif   -wide.jpg
     src/assets/img/backgrounds/<id>-<v>-tall.avif   -tall.jpg

   The pictures sit under a layer of the page color (at least 82
   percent of it), so they are encoded for that: a quality that keeps
   the shapes and colors and drops the fine grain nobody can see
   through the layer.

   Usage: node scripts/fetch-backgrounds.mjs            download from the museum
          node scripts/fetch-backgrounds.mjs --from DIR  use DIR/<accession>_print.jpg
   Files that already exist are rewritten. Change `v` on a picture
   when its files change, since /assets/img/ is cached for a year. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { BACKGROUNDS, SIZES, backgroundFiles, museumImage } from "../src/assets/js/engine/backgrounds.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/img/backgrounds");
const fromIdx = process.argv.indexOf("--from");
const FROM = fromIdx > 0 ? process.argv[fromIdx + 1] : null;
fs.mkdirSync(OUT, { recursive: true });

async function source(b) {
  if (FROM) return fs.readFileSync(path.join(FROM, `${b.accession}_print.jpg`));
  const res = await fetch(museumImage(b));
  if (!res.ok) throw new Error(`${museumImage(b)} answered ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  /* Keep a copy outside the repository, in case of a second run. */
  const keep = path.join(os.tmpdir(), "gt-backgrounds");
  fs.mkdirSync(keep, { recursive: true });
  fs.writeFileSync(path.join(keep, `${b.accession}_print.jpg`), buf);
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

let total = 0;
for (const b of BACKGROUNDS) {
  const input = await source(b);
  const meta = await sharp(input).metadata();
  const [tt, tr, tb, tl] = b.trim;
  const trimmed = {
    left: Math.round(meta.width * tl), top: Math.round(meta.height * tt),
    width: Math.round(meta.width * (1 - tl - tr)), height: Math.round(meta.height * (1 - tt - tb)),
  };
  const base = await sharp(input).rotate().extract(trimmed).toColorspace("srgb").toBuffer();
  const files = backgroundFiles(b);
  for (const [shape, [tw, th]] of Object.entries(SIZES)) {
    const box = cropBox(trimmed.width, trimmed.height, [tw, th], b.focus);
    /* A blur of under a pixel takes out the grain of canvas and paper,
       which nobody sees through the layer and which costs the most
       bytes. The JPEG is only for a browser without AVIF, so it is
       smaller still; the page stretches it to fit either way. */
    const cut = sharp(base).extract(box).resize(tw, th, { fit: "fill", kernel: "lanczos3" }).blur(0.8);
    const avifPath = path.join(ROOT, "src", files[shape + "Avif"]);
    const jpgPath = path.join(ROOT, "src", files[shape + "Jpg"]);
    await cut.clone().avif({ quality: 32, effort: 6, chromaSubsampling: "4:2:0" }).toFile(avifPath);
    await cut.clone().resize(Math.round(tw * 0.75), Math.round(th * 0.75)).jpeg({ quality: 50, mozjpeg: true, progressive: true }).toFile(jpgPath);
    const a = fs.statSync(avifPath).size, j = fs.statSync(jpgPath).size;
    total += a + j;
    console.log(`${b.id} ${shape}: avif ${(a / 1024).toFixed(0)} KB, jpeg ${(j / 1024).toFixed(0)} KB`);
  }
}
console.log(`total ${(total / 1024).toFixed(0)} KB in ${path.relative(ROOT, OUT)}`);
