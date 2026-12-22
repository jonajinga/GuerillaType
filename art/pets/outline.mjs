/* Lettering as outlines: a pet's name and a tag's initial, set in the
   site's own fonts and written into an SVG file as paths, so the file
   reads the same everywhere, with or without the site's fonts.

   A small TrueType reader for the site's link-preview fonts
   (src/assets/fonts/og, plain sfnt with glyf outlines): cmap format 4,
   hmtx, loca and glyf, simple and composite glyphs. No kerning: a name
   is a word of a few letters, and each font's spacing is good alone.

   The outline is cleaned for the size it is shown at: a point closer
   than a quarter unit of the 96 grid to the last one kept is dropped
   (art/check.mjs, points), which at a name's size changes nothing the
   eye can see. */

import { readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = join(dirname(fileURLToPath(import.meta.url)), "../../src/assets/fonts/og");
const FILES = { plain: "inter-600.ttf", typed: "jetbrains-mono-500.ttf", book: "eb-garamond-600.ttf" };
export const fontKeyOf = (family) => (/JetBrains/.test(family) ? "typed" : /Garamond/.test(family) ? "book" : "plain");

const cache = {};
function load(key) {
  if (cache[key]) return cache[key];
  const b = readFileSync(join(DIR, FILES[key])), u16 = (o) => b.readUInt16BE(o), i16 = (o) => b.readInt16BE(o), u32 = (o) => b.readUInt32BE(o);
  const T = {}; for (let i = 0, n = u16(4); i < n; i++) { const o = 12 + 16 * i; T[b.toString("latin1", o, o + 4)] = u32(o + 8); }
  const upm = u16(T.head + 18), locFmt = i16(T.head + 50), nH = u16(T.hhea + 34), nG = u16(T.maxp + 4);
  const adv = (g) => u16(T.hmtx + 4 * Math.min(g, nH - 1));
  const loca = (g) => (locFmt ? u32(T.loca + 4 * g) : u16(T.loca + 2 * g) * 2);
  // cmap: the Windows Unicode BMP table, format 4
  let sub = 0; for (let i = 0, n = u16(T.cmap + 2); i < n; i++) { const o = T.cmap + 4 + 8 * i; if (u16(o) === 3 && u16(o + 2) === 1) sub = T.cmap + u32(o + 4); }
  const segX2 = u16(sub + 6), ends = sub + 14, starts = ends + segX2 + 2, deltas = starts + segX2, ranges = deltas + segX2;
  const glyphOf = (c) => {
    for (let i = 0; i < segX2 / 2; i++) {
      if (u16(ends + 2 * i) < c) continue;
      if (u16(starts + 2 * i) > c) return 0;
      const ro = u16(ranges + 2 * i);
      if (!ro) return (c + i16(deltas + 2 * i)) & 0xffff;
      const g = u16(ranges + 2 * i + ro + 2 * (c - u16(starts + 2 * i)));
      return g ? (g + i16(deltas + 2 * i)) & 0xffff : 0;
    }
    return 0;
  };
  // a glyph's contours: lists of [x, y, on]
  const contours = (g, dx = 0, dy = 0) => {
    if (g >= nG) return [];
    const o = T.glyf + loca(g); if (loca(g + 1) === loca(g)) return [];
    const nc = i16(o);
    if (nc < 0) {
      let p = o + 10, out = [], more = true;
      while (more) {
        const fl = u16(p), gi = u16(p + 2); p += 4;
        let ax, ay; if (fl & 1) { ax = i16(p); ay = i16(p + 2); p += 4; } else { ax = b.readInt8(p); ay = b.readInt8(p + 1); p += 2; }
        if (fl & 8) p += 2; else if (fl & 0x40) p += 4; else if (fl & 0x80) p += 8;
        out = out.concat(contours(gi, dx + ax, dy + ay));
        more = !!(fl & 0x20);
      }
      return out;
    }
    const endPts = []; for (let i = 0; i < nc; i++) endPts.push(u16(o + 10 + 2 * i));
    const n = endPts[nc - 1] + 1; let p = o + 10 + 2 * nc; p += 2 + u16(p);
    const flags = []; while (flags.length < n) { const f = b[p++]; flags.push(f); if (f & 8) { let r = b[p++]; while (r--) flags.push(f); } }
    const xs = [], ys = []; let v = 0;
    for (const f of flags) { if (f & 2) { const d = b[p++]; v += f & 16 ? d : -d; } else if (!(f & 16)) { v += i16(p); p += 2; } xs.push(v); }
    v = 0;
    for (const f of flags) { if (f & 4) { const d = b[p++]; v += f & 32 ? d : -d; } else if (!(f & 32)) { v += i16(p); p += 2; } ys.push(v); }
    const out = []; let s = 0;
    for (const e of endPts) { const c = []; for (let i = s; i <= e; i++) c.push([xs[i] + dx, ys[i] + dy, flags[i] & 1]); out.push(c); s = e + 1; }
    return out;
  };
  return (cache[key] = { upm, adv, glyphOf, contours });
}

/* The advance width of a word, in the units of its size. */
export function measure(text, key, size) {
  const F = load(key); let w = 0;
  for (const ch of text) w += F.adv(F.glyphOf(ch.codePointAt(0)));
  return (w * size) / F.upm;
}

const r2 = (v) => Math.round(v * 100) / 100;
/* The word as one path: x, y the baseline's anchor point; anchor
   "middle" centers it on x. min: the least spacing between points kept. */
export function outline(text, key, size, x, y, anchor = "middle", min = 0.13) {
  const F = load(key), k = size / F.upm;
  let pen = anchor === "middle" ? x - measure(text, key, size) / 2 : x, d = "";
  for (const ch of text) {
    const g = F.glyphOf(ch.codePointAt(0));
    for (const c of F.contours(g)) {
      // to the drawing's units, then drop points closer than min
      let pts = c.map(([px, py, on]) => [pen + px * k, y - py * k, on]);
      const kept = [];
      for (const q of pts) { const l = kept[kept.length - 1]; if (!l || Math.hypot(q[0] - l[0], q[1] - l[1]) >= min) kept.push(q); }
      while (kept.length > 2 && Math.hypot(kept[0][0] - kept[kept.length - 1][0], kept[0][1] - kept[kept.length - 1][1]) < min) kept.pop();
      if (kept.length < 3) continue;
      // start on an on-curve point (or the midpoint of two off-curve ones)
      let i0 = kept.findIndex((q) => q[2]);
      let start;
      if (i0 < 0) { start = [(kept[0][0] + kept[1][0]) / 2, (kept[0][1] + kept[1][1]) / 2]; i0 = 1; } else { start = kept[i0]; i0 += 1; }
      // written relative, from the rounded points, so it is short and exact
      const R = (q) => [r2(q[0]), r2(q[1])];
      let at0 = R(start), seg = `M${at0[0]},${at0[1]}`, last = start, ctrl = null, pos = at0;
      const rel = (q) => { const a = R(q); return `${r2(a[0] - pos[0])},${r2(a[1] - pos[1])}`; };
      const emit = (c, end) => { if (Math.hypot(end[0] - last[0], end[1] - last[1]) < min) return; if (c) seg += `q${rel(c)} ${rel(end)}`; else { const a = R(end), dx = r2(a[0] - pos[0]), dy = r2(a[1] - pos[1]); seg += dx === 0 ? `v${dy}` : dy === 0 ? `h${dx}` : `l${dx},${dy}`; } last = end; pos = R(end); };
      for (let j = 0; j < kept.length; j++) {
        const q = kept[(i0 + j) % kept.length];
        if (q[2]) { emit(ctrl, q); ctrl = null; }
        else { if (ctrl) emit(ctrl, [(ctrl[0] + q[0]) / 2, (ctrl[1] + q[1]) / 2]); ctrl = q; }
      }
      if (ctrl) emit(ctrl, start);
      d += seg + "Z";
    }
    pen += F.adv(g) * k;
  }
  return d;
}

/* Every <text> in an SVG, as a path in its own fill. */
export function outlineAll(svg) {
  return svg.replace(/<text\b([^>]*)>([^<]*)<\/text>/g, (m, a, t) => {
    const at = (n) => (a.match(new RegExp(` ${n}="([^"]*)"`)) || [])[1];
    const d = outline(t, fontKeyOf(at("font-family") || ""), parseFloat(at("font-size")), parseFloat(at("x")), parseFloat(at("y")), at("text-anchor") === "middle" ? "middle" : "start");
    return d ? `<path d="${d}" fill="${at("fill")}"/>` : "";
  });
}
