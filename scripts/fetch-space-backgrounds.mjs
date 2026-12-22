#!/usr/bin/env node
/* Fetch and cut the Space pictures (src/assets/js/engine/space-backgrounds.js;
   the owner's request of 8 November 2026: "Add NASA and James Webb
   telescope images as background image options").

   For each picture: download the file its source publishes (ESA/Webb's
   and ESA/Hubble's "publication JPEG", about 4,000 pixels wide, or the
   NASA Image and Video Library's original, or its large copy when the
   original is not a JPEG), crop it around `focus` (fractions across and
   down) to a computer's shape and a phone's, and write:

     src/assets/img/space/<id>-<v>-wide.avif    SIZES.wide
     src/assets/img/space/<id>-<v>-tall.avif    SIZES.tall

   and one thumbnail sheet per forty pictures, for the picker:

     src/assets/img/space/sheets/space-<n>-<hash>.webp

   There is no JPEG: like the covers, a Space picture is AVIF only, and a
   browser without AVIF shows the page color, as with no picture. The
   pictures sit under a layer of the page color, so they are encoded for
   that: a quality that keeps the shapes and colors, and a blur of half a
   pixel that softens the grain of the sky without losing the stars. A
   cut over its budget (BUDGET) is written again at a lower quality.

   A sheet's name carries a hash of the pictures in it, so a sheet that
   changes has a new address (/assets/img/ is cached for a year). The
   script writes the sheet names into SPACE_SHEETS, between the
   sheets:start and sheets:end marks, and each picture's measured tone
   (light or dark, from the mean lightness of its wide cut) into its row.

   It also writes the Space section of THIRD-PARTY-NOTICES.md, between
   the space-pictures:start and space-pictures:end marks, from the same
   list, so the notices always match the pictures.

   Requests are polite: one at a time, three seconds apart, with a
   User-Agent that names this site and its contact page. A downloaded
   file is read from --cache (default: the system's temp folder) when it
   is there, and deleted once its picture is cut, unless --keep is
   given; the small thumbnail cells stay there for the sheets.

   Usage: node scripts/fetch-space-backgrounds.mjs            fetch what is missing
          node scripts/fetch-space-backgrounds.mjs --cache DIR
          node scripts/fetch-space-backgrounds.mjs --notices  only rewrite the notices
   A picture file that already exists is kept: give the picture the next
   `v` when it has to be cut again. */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import sharp from "sharp";
import { SPACE_BACKGROUNDS, SPACE_SOURCES, SPACE_SIZES, SPACE_CELL, SPACE_PER_SHEET, SPACE_COLS, spaceFiles, spacePage, spaceSheetPlan } from "../src/assets/js/engine/space-backgrounds.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const OUT = path.join(ROOT, "src/assets/img/space");
const MODULE = path.join(ROOT, "src/assets/js/engine/space-backgrounds.js");
const NOTICES = path.join(ROOT, "THIRD-PARTY-NOTICES.md");
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const CACHE = arg("--cache") || path.join(os.tmpdir(), "gt-space");
const ONLY_NOTICES = process.argv.includes("--notices");
const KEEP = process.argv.includes("--keep");
const UA = "GuerillaType backgrounds (https://guerillatype.com/contact/)";
const QUALITY = 34;
/* The most a cut may weigh, in KB (check-sounds-backgrounds holds it). */
const BUDGET = { wide: 400, tall: 200 };
fs.mkdirSync(path.join(OUT, "sheets"), { recursive: true });
fs.mkdirSync(CACHE, { recursive: true });
sharp.cache(false);

const abs = (url) => path.join(ROOT, "src", url);
/* A file cut short by a failed run counts as missing. */
const have = (p) => fs.existsSync(p) && fs.statSync(p).size > 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let lastFetch = 0;
async function source(b) {
  const keep = path.join(CACHE, `${b.id}.jpg`);
  if (fs.existsSync(keep)) return fs.readFileSync(keep);
  const wait = lastFetch + 3000 - Date.now();
  if (wait > 0) await sleep(wait);
  lastFetch = Date.now();
  const res = await fetch(b.img, { headers: { "User-Agent": UA } });
  if (!res.ok) throw new Error(`${b.img} answered ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.writeFileSync(keep, buf);
  return buf;
}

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

let made = 0, total = 0;
const tones = new Map();
const cells = new Map();
if (!ONLY_NOTICES) {
  for (const b of SPACE_BACKGROUNDS) {
    const f = spaceFiles(b);
    const want = [f.wideAvif, f.tallAvif].map(abs);
    let input = null;
    const cellPath = path.join(CACHE, `${b.id}-${b.v}-cell.png`);
    if (want.some((p) => !have(p))) {
      input = await source(b);
      const base = await sharp(input, { limitInputPixels: false }).rotate().toColorspace("srgb").removeAlpha().raw().toBuffer({ resolveWithObject: true });
      for (const [shape, [tw, th]] of Object.entries(SPACE_SIZES)) {
        const box = cropBox(base.info.width, base.info.height, [tw, th], b.focus);
        const out = abs(shape === "wide" ? f.wideAvif : f.tallAvif);
        if (have(out)) continue;
        const cut = sharp(base.data, { raw: base.info, limitInputPixels: false }).extract(box).resize(tw, th, { fit: "fill", kernel: "lanczos3" }).blur(0.5);
        /* A busy picture (a field of stars, a dense nebula) costs more
           bytes: its quality steps down until it fits the budget. */
        let buf = null;
        for (const q of [QUALITY, 30, 26, 22]) {
          buf = await cut.clone().avif({ quality: q, effort: 4, chromaSubsampling: "4:2:0" }).toBuffer();
          if (buf.length <= BUDGET[shape] * 1024) break;
        }
        fs.writeFileSync(out, buf);
        made++;
      }
      if (!KEEP) fs.rmSync(path.join(CACHE, `${b.id}.jpg`), { force: true });
    }
    /* The thumbnail, from the wide cut as served. */
    if (!have(cellPath)) await sharp(abs(f.wideAvif)).resize(SPACE_CELL[0], SPACE_CELL[1], { kernel: "lanczos3" }).png().toFile(cellPath);
    cells.set(b.id, cellPath);
    const stats = await sharp(abs(f.wideAvif)).resize(96, 60).greyscale().stats();
    const mean = stats.channels[0].mean / 255;
    tones.set(b.id, mean >= 0.5 ? "light" : "dark");
    const sizes = want.map((p) => fs.statSync(p).size);
    total += sizes[0] + sizes[1];
    console.log(`${b.id.padEnd(34)} ${tones.get(b.id).padEnd(5)} ${mean.toFixed(2)}  wide ${(sizes[0] / 1024).toFixed(0)} KB, tall ${(sizes[1] / 1024).toFixed(0)} KB`);
  }

  /* The sheets: forty cells each, ten to a row, named by a hash of what
     is in them. */
  const plan = spaceSheetPlan(SPACE_BACKGROUNDS.length);
  const names = [];
  for (const [n, { first, count, cols, rows }] of plan.entries()) {
    const members = SPACE_BACKGROUNDS.slice(first, first + count);
    const sig = JSON.stringify({ cell: SPACE_CELL, q: 60, members: members.map((b) => [b.id, b.v, b.focus]) });
    const name = `space-${n + 1}-${crypto.createHash("sha1").update(sig).digest("hex").slice(0, 10)}`;
    names.push(name);
    const file = path.join(OUT, "sheets", `${name}.webp`);
    if (!fs.existsSync(file)) {
      const [cw, ch] = SPACE_CELL;
      const composite = members.map((b, i) => ({ input: cells.get(b.id), left: (i % SPACE_COLS) * cw, top: Math.floor(i / SPACE_COLS) * ch }));
      await sharp({ create: { width: cols * cw, height: rows * ch, channels: 3, background: "#000" } }).composite(composite).webp({ quality: 60, effort: 6 }).toFile(file);
      made++;
    }
    total += fs.statSync(file).size;
    console.log(`sheet ${name}: ${count} pictures, ${(fs.statSync(file).size / 1024).toFixed(0)} KB`);
  }
  /* Old sheets and files no picture names any more go. */
  const keepFiles = new Set(SPACE_BACKGROUNDS.flatMap((b) => Object.values(spaceFiles(b)).map((u) => path.basename(u))));
  for (const f of fs.readdirSync(OUT)) if (f !== "sheets" && !keepFiles.has(f)) { fs.unlinkSync(path.join(OUT, f)); console.log(`removed ${f}`); }
  for (const f of fs.readdirSync(path.join(OUT, "sheets"))) if (!names.includes(f.replace(/\.webp$/, ""))) { fs.unlinkSync(path.join(OUT, "sheets", f)); console.log(`removed sheets/${f}`); }

  /* The sheet names and the tones, into the module. */
  let src = fs.readFileSync(MODULE, "utf8");
  src = src.replace(/(\/\* sheets:start \*\/)[\s\S]*?(\/\* sheets:end \*\/)/, `$1\nexport const SPACE_SHEETS = ${JSON.stringify(names)};\n$2`);
  for (const [id, tone] of tones) src = src.replace(new RegExp(`(\\{ id: "${id}",[^\\n]*?tone: ")(light|dark)(")`), `$1${tone}$3`);
  fs.writeFileSync(MODULE, src);
  console.log(`${made} files written; ${SPACE_BACKGROUNDS.length} pictures, ${plan.length} sheets, ${(total / 1024 / 1024).toFixed(2)} MB in ${path.relative(ROOT, OUT)}`);
}

/* ---------- THIRD-PARTY-NOTICES.md ---------- */
const by = (s) => SPACE_BACKGROUNDS.filter((b) => b.source === s);
const cell = (t) => String(t).replace(/\|/g, "\\|");
const lines = [];
lines.push(`<!-- space-pictures:start (written by scripts/fetch-space-backgrounds.mjs from src/assets/js/engine/space-backgrounds.js; do not edit by hand) -->`);
lines.push("");
lines.push(`${SPACE_BACKGROUNDS.length} pictures: ${Object.keys(SPACE_SOURCES).map((s) => `${by(s).length} from ${SPACE_SOURCES[s].name}`).join(", ")}.`);
lines.push("");
lines.push("| Picture (as the site names it) | Title on the source page | Files (`src/assets/img/space/`) | Credit, exactly as the source gives it | Source page | License | Fetched |");
lines.push("| --- | --- | --- | --- | --- | --- | --- |");
for (const b of SPACE_BACKGROUNDS) {
  const s = SPACE_SOURCES[b.source];
  const lic = s.licenseUrl ? `${s.license} (${s.licenseUrl})` : s.license;
  lines.push(`| ${cell(b.title)} | ${cell(b.sourceTitle)} | \`${b.id}-${b.v}-*\` | ${cell(b.credit)} | ${spacePage(b)} | ${lic} | ${b.fetched} |`);
}
lines.push("");
lines.push("<!-- space-pictures:end -->");
const notices = fs.readFileSync(NOTICES, "utf8");
const re = /<!-- space-pictures:start[\s\S]*?<!-- space-pictures:end -->/;
if (!re.test(notices)) throw new Error("THIRD-PARTY-NOTICES.md has no space-pictures marks");
fs.writeFileSync(NOTICES, notices.replace(re, lines.join("\n")));
console.log(`THIRD-PARTY-NOTICES.md: ${SPACE_BACKGROUNDS.length} pictures listed`);
