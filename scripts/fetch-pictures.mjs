#!/usr/bin/env node
/* Fetch and cut the picture library: the photographs and paintings the
   background chooser offers beyond the museum and Space pictures
   (plans/background-pictures.md; the owner, December 23, 2026).

   The list is scripts/lib/pictures-source.json: one row a picture, with
   its maker, title, date, holder, the page its rights were read on, those
   rights as the page gives them, and the file to read. This script reads
   each file from its holder, crops it to a computer's shape and a
   phone's, and writes, outside the repository:

     .cache/pictures/assets/img/pictures/<id>-<v>-wide.avif    1920 by 1200
     .cache/pictures/assets/img/pictures/<id>-<v>-tall.avif    900 by 1600
     .cache/pictures/assets/img/pictures/sheets/<group>-<n>-<hash>.webp
                                       forty thumbnails, 240 by 150, 8 across

   and src/data/held/pictures.json, the catalog the chooser reads: everything a
   card, a search and a credit need, and the names of the sheets. The
   picture files go to the data host with scripts/pictures-sync.mjs and
   never into git or the site's own files.

   A cut over its budget is written again at a lower quality. A file that
   exists is kept, since a file at an address must never change: give a
   picture the next `v` when it is cut again.

   Requests go one at a time to each host, WAIT apart. A host that refuses
   (403) or asks for fewer (429) is left alone for the rest of the run. One
   that fails (504) is given fifteen seconds more after each failure in a
   row, and left after twelve.

   Usage: node scripts/fetch-pictures.mjs                 fetch and cut what is missing
          node scripts/fetch-pictures.mjs --limit 50      at most fifty new ones a host
          node scripts/fetch-pictures.mjs --catalog       only the sheets and the catalog
   Options: --out DIR (default .cache/pictures), --wait MS (default 2000),
   --skip HOST,HOST (hosts to leave alone). */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const OUT = path.resolve(ROOT, arg("--out") || ".cache/pictures");
const DIR = path.join(OUT, "assets/img/pictures");
const SOURCE = path.join(ROOT, "scripts/lib/pictures-source.json");
const CATALOG = path.join(ROOT, "src/data/held/pictures.json");
const MEASURED = path.join(OUT, "measured.json");
const WAIT = Number(arg("--wait")) || 2000;
const LIMIT = Number(arg("--limit")) || Infinity;
const SKIP = (arg("--skip") || "").split(",");
const ONLY_CATALOG = process.argv.includes("--catalog");
const UA = "background-picture-catalog/1.0";
export const SHAPES = { wide: [1920, 1200], tall: [900, 1600] };
export const CELL = [240, 150], COLS = 8, PER_SHEET = 40;
/* The most a cut may weigh, in KB, and the qualities tried in turn. */
const BUDGET = { wide: 240, tall: 160 };
const QUALITIES = [36, 31, 26, 22];
/* The smallest file worth cutting: a wide cut is drawn at most a tenth
   larger than its source. */
const LEAST = SHAPES.wide[0] / 1.1;

sharp.cache(false);
fs.mkdirSync(path.join(DIR, "sheets"), { recursive: true });
fs.mkdirSync(path.join(OUT, "cells"), { recursive: true });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const src = JSON.parse(fs.readFileSync(SOURCE, "utf8"));
const measured = fs.existsSync(MEASURED) ? JSON.parse(fs.readFileSync(MEASURED, "utf8")) : {};
const keyOf = (p) => `${p.id}-${p.v}`;
const fileOf = (p, shape) => path.join(DIR, `${keyOf(p)}-${shape}.avif`);
const cellOf = (p) => path.join(OUT, "cells", `${keyOf(p)}.png`);
const have = (f) => fs.existsSync(f) && fs.statSync(f).size > 0;
const done = (p) => have(fileOf(p, "wide")) && have(fileOf(p, "tall")) && have(cellOf(p)) && !!measured[keyOf(p)];

/* The largest box of the target's shape inside the picture, centered on
   the focus as far as the edges allow. */
function cropBox(w, h, [tw, th], [fx, fy]) {
  const target = tw / th;
  let cw = w, ch = Math.round(w / target);
  if (ch > h) { ch = h; cw = Math.round(h * target); }
  const left = Math.max(0, Math.min(w - cw, Math.round(fx * w - cw / 2)));
  const top = Math.max(0, Math.min(h - ch, Math.round(fy * h - ch / 2)));
  return { left, top, width: cw, height: ch };
}

async function cut(p, input) {
  let img = sharp(input, { limitInputPixels: false }).rotate().toColorspace("srgb").removeAlpha();
  let { data, info } = await img.raw().toBuffer({ resolveWithObject: true });
  if (info.channels === 1) ({ data, info } = await sharp(data, { raw: info }).toColorspace("srgb").raw().toBuffer({ resolveWithObject: true }));
  const raw = { width: info.width, height: info.height, channels: info.channels };
  const [t, r, b, l] = p.trim || [0, 0, 0, 0];
  const area = { left: Math.round(raw.width * l), top: Math.round(raw.height * t), width: Math.round(raw.width * (1 - l - r)), height: Math.round(raw.height * (1 - t - b)) };
  if (area.width < LEAST) throw new Error(`only ${area.width} pixels wide`);
  const m = {};
  for (const [shape, size] of Object.entries(SHAPES)) {
    const box = cropBox(area.width, area.height, size, p.focus || [0.5, 0.5]);
    box.left += area.left; box.top += area.top;
    const one = await sharp(data, { raw, limitInputPixels: false }).extract(box).resize(size[0], size[1], { fit: "fill", kernel: "lanczos3" }).blur(0.6).png({ compressionLevel: 1 }).toBuffer();
    let buf = null;
    for (const quality of QUALITIES) {
      buf = await sharp(one).avif({ quality, effort: 4, chromaSubsampling: "4:2:0" }).toBuffer();
      if (buf.length <= BUDGET[shape] * 1024) break;
    }
    fs.writeFileSync(fileOf(p, shape), buf);
    m[shape] = buf.length;
    if (shape === "wide") {
      await sharp(one).resize(CELL[0], CELL[1], { kernel: "lanczos3" }).png().toFile(cellOf(p));
      const s = await sharp(one).resize(96, 60).greyscale().stats();
      m.mean = Math.round((s.channels[0].mean / 255) * 100) / 100;
    }
  }
  measured[keyOf(p)] = m;
  fs.writeFileSync(MEASURED, JSON.stringify(measured));
}

async function host(name, list) {
  let n = 0, misses = 0;
  for (const p of list) {
    if (n >= LIMIT || misses >= 12) break;
    const start = Date.now();
    try {
      /* `img` first; `full`, the original, when that copy is too small. */
      for (const url of [p.img, p.full].filter(Boolean)) {
        const res = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(120000) });
        if (res.status === 403 || res.status === 429) { console.log(`${name} answered ${res.status}: left alone for this run`); return; }
        if (!res.ok) throw new Error(`answered ${res.status}`);
        const file = Buffer.from(await res.arrayBuffer());
        const { width, height, orientation = 1 } = await sharp(file, { limitInputPixels: false }).metadata();
        if ((orientation > 4 ? height : width) < LEAST && url === p.img && p.full) { await sleep(WAIT); continue; }
        await cut(p, file);
        break;
      }
      n++; misses = 0;
      const m = measured[keyOf(p)];
      console.log(`${p.id}: wide ${Math.round(m.wide / 1024)} KB, tall ${Math.round(m.tall / 1024)} KB, ${m.mean}`);
    } catch (e) { misses++; console.log(`${p.id}: ${e.message}`); }
    await sleep(Math.max(0, WAIT - (Date.now() - start)) + misses * Math.max(WAIT, 15000));
  }
}

if (!ONLY_CATALOG) {
  const by = new Map();
  for (const p of src.pictures) if (!done(p)) {
    const h = new URL(p.img).host;
    if (SKIP.includes(h)) continue;
    by.set(h, [...(by.get(h) || []), p]);
  }
  console.log([...by].map(([h, l]) => `${h} ${l.length}`).join(", ") || "nothing to fetch");
  await Promise.all([...by].map(([h, l]) => host(h, l)));
}

/* ---------- the sheets and the catalog ---------- */
const ready = src.pictures.filter(done);
const sheets = [], rows = [], names = new Set();
for (const g of src.groups) {
  const list = ready.filter((p) => p.group === g.id);
  for (let first = 0, n = 1; first < list.length; first += PER_SHEET, n++) {
    const part = list.slice(first, first + PER_SHEET);
    const hash = crypto.createHash("sha1");
    for (const p of part) hash.update(keyOf(p)).update(fs.readFileSync(cellOf(p)));
    const name = `${g.id}-${n}-${hash.digest("hex").slice(0, 10)}`;
    const file = path.join(DIR, "sheets", `${name}.webp`);
    names.add(`${name}.webp`);
    if (!have(file)) {
      const all = part.map((p, i) => ({ input: cellOf(p), left: (i % COLS) * CELL[0], top: Math.floor(i / COLS) * CELL[1] }));
      await sharp({ create: { width: COLS * CELL[0], height: Math.ceil(part.length / COLS) * CELL[1], channels: 3, background: "#808080" } }).composite(all).webp({ quality: 58, effort: 6 }).toFile(file);
    }
    const at = sheets.push(name) - 1;
    part.forEach((p, i) => {
      const row = { id: p.id, v: p.v, g: g.id, t: p.title, by: p.by, d: p.date, h: p.holder, p: p.page, tone: measured[keyOf(p)].mean >= 0.5 ? "light" : "dark", s: [at, i] };
      if (p.words) row.w = p.words;
      /* Nearly black: a person may choose it, but it is no picture of the
         day, since the dimmed page would only turn gray. */
      if (measured[keyOf(p)].mean < 0.2) row.q = 1;
      rows.push(row);
    });
  }
}
for (const f of fs.readdirSync(path.join(DIR, "sheets"))) if (!names.has(f)) fs.rmSync(path.join(DIR, "sheets", f));
/* Files of a picture taken off the list. */
const keep = new Set(src.pictures.flatMap((p) => [path.basename(fileOf(p, "wide")), path.basename(fileOf(p, "tall"))]));
for (const f of fs.readdirSync(DIR)) if (f.endsWith(".avif") && !keep.has(f)) fs.rmSync(path.join(DIR, f));

const holders = Object.fromEntries(Object.entries(src.holders).filter(([id]) => rows.some((r) => r.h === id)));
fs.writeFileSync(CATALOG, `{"cell":${JSON.stringify(CELL)},"cols":${COLS},"groups":${JSON.stringify(src.groups.filter((g) => rows.some((r) => r.g === g.id)))},\n"holders":${JSON.stringify(holders)},\n"sheets":${JSON.stringify(sheets)},\n"pictures":[\n${rows.map((r) => JSON.stringify(r)).join(",\n")}\n]}\n`);

const kb = (n) => (n / 1024).toFixed(0);
const mid = (a) => a.slice().sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
const W = ready.map((p) => fs.statSync(fileOf(p, "wide")).size), T = ready.map((p) => fs.statSync(fileOf(p, "tall")).size);
const S = [...names].map((f) => fs.statSync(path.join(DIR, "sheets", f)).size);
const sum = (a) => a.reduce((x, y) => x + y, 0);
console.log(`${ready.length} of ${src.pictures.length} pictures ready.`);
console.log(`Computer: middle ${kb(mid(W))} KB, largest ${kb(Math.max(0, ...W))} KB. Phone: middle ${kb(mid(T))} KB, largest ${kb(Math.max(0, ...T))} KB.`);
console.log(`Thumbnails: ${S.length} sheets, ${kb(sum(S))} KB, ${(sum(S) / 1024 / (ready.length || 1)).toFixed(1)} KB a picture.`);
console.log(`In all ${W.length + T.length + S.length} files, ${((sum(W) + sum(T) + sum(S)) / 1048576).toFixed(1)} MB. The catalog is ${kb(fs.statSync(CATALOG).size)} KB.`);
