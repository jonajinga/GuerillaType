/* Writes art/keyboards/glyphs.json: the keycap legends as outlines from the
   site's own type (Inter, semibold, src/assets/fonts/og/inter-600.ttf, the
   face the site sets its labels in; OFL-1.1, see src/assets/fonts/licenses).
   Each glyph is a path on a 1000-unit em (y down, baseline at 0) with its
   advance, so the drawings need no font parser at all.

   Run once after changing the set: node art/keyboards/glyphs-build.mjs
   (it reads the font with the opentype parser that satori brings in,
   node_modules/@shuding/opentype.js; GT_ROOT names a checkout whose
   node_modules has it, when this one has none). */

import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

const HERE = fileURLToPath(new URL(".", import.meta.url));
const ROOT = fileURLToPath(new URL("../../", import.meta.url));
const req = createRequire(process.env.GT_ROOT ? `${process.env.GT_ROOT}/package.json` : `${ROOT}package.json`);
const opentype = req("@shuding/opentype.js");

const { ALL_REGISTRY } = await import("../../src/assets/js/engine/layout-registry.js");
export const LAYOUT_IDS = ["qwerty", "dvorak", "colemak", "colemak-dh", "workman", "azerty", "qwertz"];
const chars = new Set();
for (const id of LAYOUT_IDS) {
  const l = ALL_REGISTRY.find((x) => x.id === id);
  for (const layer of [l.base, l.shift]) for (const r of layer) for (const c of r) chars.add(c);
  if (l.intl) for (const c of l.intl) chars.add(c);
}
// the modifiers' words, the function keys, and the makers' marks
for (const c of "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789 &-.'") chars.add(c);

const buf = readFileSync(`${ROOT}src/assets/fonts/og/inter-600.ttf`);
const font = opentype.parse(buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
const scale = 1000 / font.unitsPerEm;
const out = { font: "Inter 600", em: 1000, ascender: Math.round(font.ascender * scale), capHeight: Math.round((font.tables.os2.sCapHeight || 727) * scale), xHeight: Math.round((font.tables.os2.sxHeight || 547) * scale), glyphs: {} };
const r = (v) => Math.round(v);
for (const ch of [...chars].sort()) {
  const g = font.charToGlyph(ch);
  if (!g || (g.index === 0 && ch !== " ")) continue;
  const p = g.getPath(0, 0, 1000);
  const d = p.commands.map((c) => c.type === "M" ? `M${r(c.x)} ${r(c.y)}` : c.type === "L" ? `L${r(c.x)} ${r(c.y)}` : c.type === "Q" ? `Q${r(c.x1)} ${r(c.y1)} ${r(c.x)} ${r(c.y)}` : c.type === "C" ? `C${r(c.x1)} ${r(c.y1)} ${r(c.x2)} ${r(c.y2)} ${r(c.x)} ${r(c.y)}` : "Z").join("");
  out.glyphs[ch] = { a: r(g.advanceWidth * scale), d };
}
writeFileSync(`${HERE}glyphs.json`, JSON.stringify(out));
console.log(`glyphs.json: ${Object.keys(out.glyphs).length} glyphs, ${(JSON.stringify(out).length / 1024).toFixed(1)} KB`);
