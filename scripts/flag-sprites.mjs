#!/usr/bin/env node
/* The country flags as sprites (December 21, 2026: a file a flag cost
   250 files under the deploy's limit). Each flag of flag-icons 7.6.0
   (MIT; scripts/lib/flag-drawings/, as scripts/vendor-flags.mjs writes
   them) becomes a <symbol> named for its code, its drawing unchanged:
   the flag's own ids already begin with its code, so none meets another.
   The flags under SMALL bytes go in one sprite, which almost every page
   that shows a flag needs (about 40 KB compressed); the large ones (coats
   of arms) in a few more of about LARGE_CAP each, in the list's order,
   each fetched only when one of its flags shows. A
   sprite's name carries a hash of what is in it. The names and the large
   codes are written into lib/og/flags.js, where flagSrc() makes each
   flag's address, sprite.svg#<code>, for a <use>.

   node scripts/flag-sprites.mjs   (scripts/vendor-flags.mjs runs it too) */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";
import { COUNTRIES } from "../src/assets/js/engine/countries.js";
import { FLAG_VERSION } from "../lib/og/flags.js";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const DRAWINGS = path.join(ROOT, "scripts/lib/flag-drawings");
export const SPRITES_OUT = path.join(ROOT, "src/assets/vendor", `flags-${FLAG_VERSION}`);
const MODULE = path.join(ROOT, "lib/og/flags.js");
export const SMALL = 4000;
/* The large flags go in several sprites, in the list's order, each at
   most about LARGE_CAP bytes, since a sprite is read whole: one sprite
   of all of them (1.4 MB) held a slow phone for half a second when the
   Depot's list first showed one. */
export const LARGE_CAP = 200 * 1024;

/* A flag's file as a symbol: the root's attributes but its namespace
   and size, its drawing as it is. */
export function symbolOf(cc, svg) {
  const m = /^<svg\b([^>]*)>([\s\S]*)<\/svg>\s*$/.exec(svg.trim());
  if (!m) throw new Error(`${cc}: not one <svg> element`);
  const attrs = m[1].replace(/\s(?:xmlns(?::\w+)?|width|height|id)="[^"]*"/g, "");
  return `<symbol id="${cc}"${attrs} preserveAspectRatio="none">${m[2]}</symbol>`;
}

export function writeSprites() {
  const small = [], large = [[]];
  let room = LARGE_CAP;
  for (const [cc] of COUNTRIES) {
    const svg = fs.readFileSync(path.join(DRAWINGS, `${cc}.svg`), "utf8");
    const n = Buffer.byteLength(svg);
    if (n <= SMALL) { small.push([cc, svg]); continue; }
    if (n > room && large[large.length - 1].length) { large.push([]); room = LARGE_CAP; }
    large[large.length - 1].push([cc, svg]);
    room -= n;
  }
  const groups = { s: small, ...Object.fromEntries(large.map((l, i) => [`l${i}`, l])) };
  const names = {}, sizes = {};
  for (const [k, list] of Object.entries(groups)) {
    const body = list.map(([cc, svg]) => symbolOf(cc, svg)).join("");
    const ids = [...body.matchAll(/\sid="([^"]+)"/g)].map((x) => x[1]);
    const dup = ids.filter((id, i) => ids.indexOf(id) !== i);
    if (dup.length) throw new Error(`ids met twice in the ${k} sprite: ${dup.join(", ")}`);
    const text = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink">${body}</svg>\n`;
    const name = `flags-${k}-${crypto.createHash("sha1").update(text).digest("hex").slice(0, 10)}`;
    fs.writeFileSync(path.join(SPRITES_OUT, `${name}.svg`), text);
    names[k] = name;
    sizes[k] = Buffer.byteLength(text);
  }
  for (const f of fs.readdirSync(SPRITES_OUT)) {
    if (f.endsWith(".svg") && !Object.values(names).includes(f.slice(0, -4))) fs.rmSync(path.join(SPRITES_OUT, f));
  }
  /* FLAG_SPRITES: the small sprite, then the large ones in order;
     FLAG_LARGE: " <code><n>" for each large flag, n its large sprite. */
  const spriteList = [names.s, ...large.map((l, i) => names[`l${i}`])];
  const largeCodes = large.flatMap((l, i) => l.map(([cc]) => ` ${cc}${i + 1}`)).join("");
  const src = fs.readFileSync(MODULE, "utf8");
  const next = src.replace(/(\/\* sprites:start \*\/)[\s\S]*?(\/\* sprites:end \*\/)/,
    `$1\nexport const FLAG_SPRITES = ${JSON.stringify(spriteList)};\nexport const FLAG_LARGE = ${JSON.stringify(largeCodes)};\n$2`);
  if (next === src && !src.includes(JSON.stringify(spriteList))) throw new Error("lib/og/flags.js has no sprites:start and sprites:end marks");
  if (next !== src) fs.writeFileSync(MODULE, next);
  return { names, sizes, small: small.length, large: large.flat().length, sprites: spriteList.length };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const r = writeSprites();
  for (const [k, n] of Object.entries(r.names)) console.log(`${n}.svg ${(r.sizes[k] / 1024).toFixed(0)} KB`);
  console.log(`${r.small} small flags and ${r.large} large in ${r.sprites} sprites`);
}
