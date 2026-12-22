#!/usr/bin/env node
/* The picker's thumbnail sheets for the museum pictures (engine/
   backgrounds.js, THUMB_SHEETS). Each sheet is an SVG of THUMB_PER_SHEET
   thumbnails in the picker's order, each the cell's own WebP, unchanged,
   as a data address, with a <view> named for the picture, so
   sheet.svg#<id>-<v> shows that one thumbnail at 240 by 150. A sheet's
   name carries a hash of what is in it; sheets no picture needs are
   removed; the names are written into the module.

   node scripts/background-sheets.mjs   (scripts/fetch-backgrounds.mjs
   runs it too, after cutting new pictures) */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { thumbOrder, THUMB, THUMB_PER_SHEET } from "../src/assets/js/engine/backgrounds.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CELLS = path.join(ROOT, "scripts/lib/background-cells");
const OUT = path.join(ROOT, "src/assets/img/backgrounds/sheets");
const MODULE = path.join(ROOT, "src/assets/js/engine/backgrounds.js");
const COLS = 4;
const [W, H] = THUMB;

export function writeSheets() {
  const order = thumbOrder();
  fs.mkdirSync(OUT, { recursive: true });
  const names = [];
  for (let first = 0, n = 1; first < order.length; first += THUMB_PER_SHEET, n++) {
    const pics = order.slice(first, first + THUMB_PER_SHEET);
    const rows = Math.ceil(pics.length / COLS);
    let views = "", images = "";
    const hash = crypto.createHash("sha1");
    pics.forEach((b, i) => {
      const key = `${b.id}-${b.v}`;
      if (!/^[a-z][a-z0-9-]*$/.test(key)) throw new Error(`${key}: not a name a view can have`);
      const buf = fs.readFileSync(path.join(CELLS, `${key}.webp`));
      hash.update(key).update(buf);
      const x = (i % COLS) * W, y = Math.floor(i / COLS) * H;
      views += `<view id="${key}" viewBox="${x} ${y} ${W} ${H}"/>`;
      images += `<image x="${x}" y="${y}" width="${W}" height="${H}" href="data:image/webp;base64,${buf.toString("base64")}"/>`;
    });
    const name = `museum-${n}-${hash.digest("hex").slice(0, 10)}`;
    /* The root shows the first cell at the thumbnail's size, so every
       view has the same size and shape as the file it replaces. */
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" data-cols="${COLS}" data-rows="${rows}">${views}${images}</svg>\n`;
    fs.writeFileSync(path.join(OUT, `${name}.svg`), svg);
    names.push(name);
  }
  for (const f of fs.readdirSync(OUT)) if (!names.includes(f.replace(/\.svg$/, ""))) fs.rmSync(path.join(OUT, f));
  const src = fs.readFileSync(MODULE, "utf8");
  const next = src.replace(/(\/\* thumb-sheets:start \*\/)[\s\S]*?(\/\* thumb-sheets:end \*\/)/, `$1\nexport const THUMB_SHEETS = ${JSON.stringify(names)};\n$2`);
  if (next !== src) fs.writeFileSync(MODULE, next);
  return names.map((n) => ({ name: n, bytes: fs.statSync(path.join(OUT, `${n}.svg`)).size }));
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const out = writeSheets();
  for (const s of out) console.log(`${s.name}.svg ${(s.bytes / 1024).toFixed(0)} KB`);
  console.log(`${out.length} sheets`);
}
