/* The inside of each of the thirteen kinds of quarters (WQ10, phase 2): one wall finish and one floor
   finish for each kind, drawn the way finishes.mjs draws the eight wallpapers and six floorings, and
   registered in the same FINISH table, so finisher(), finishScene() and drawFinished() lay them with
   no change. Import this module and use KIND_FINISHES[kind] = { wall, floor } (finish ids).

   Every pattern is in plane units (one unit is one floor square; a wall's v runs down from its top at
   z = 3), and every color is a var() token. The ground of each is a room token (--q-wall-* for a wall,
   --q-floor-* for a floor), which kit.mjs already brings to the night bands (WALL_NIGHT, FLOOR_NIGHT);
   what lies on the ground is a tone of the same token or a thin tint of a material, so a pattern keeps
   its band at night. Every pattern is quiet: its tones sit close to the ground, its marks are wider
   than one pixel at the smallest size the room is drawn, and no mark is a lone speck. Seams: a shape
   that crosses a tile's edge is drawn again on the far side (each()). */

import { FINISH, n, R, ELL, LOL, HIL, layers, each } from "./finishes.mjs";

const W = (k, t = "") => `var(--q-wall-${k}${t})`, F = (k, t = "") => `var(--q-floor-${k}${t})`, A = (m, t = "") => `var(--vb-${m}${t})`;
const HOLE = A("hole"), SNOW = A("snow");
/* a steady stand-in for chance: the same (i, j, seed) always gives the same number from 0 to 1 */
const h = (i, j = 0, s = 0) => { let x = (Math.imul(i + 1, 374761393) + Math.imul(j + 7, 668265263) + Math.imul(s + 3, 2246822519)) >>> 0; x = Math.imul(x ^ (x >>> 13), 1274126177) >>> 0; return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
/* a wavering line that ends at the height it starts, so it runs on across a seam */
const wave = (y, tw, amp, k = 4) => { let d = `M0 ${n(y)}`; const w = tw / k; for (let i = 0; i < k; i++) d += `q${n(w / 2)} ${n(i % 2 ? amp : -amp)} ${n(w)} 0`; return d; };
/* an ellipse that is drawn again across any edge of the tile it reaches over */
const blob = (tw, th, cx, cy, rx, ry) => each(tw, th, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry));
const dots = (d, w, color, op, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${n(w)}" stroke-linecap="round" stroke-dasharray="0 ${extra}"${op ? ` stroke-opacity="${op}"` : ""}/>`;

/* courses of blocks: rows of { h, ws, off }, the widths of a row adding up to tw. o.base is the block, o.mortar the ground. */
function masonry(L, o) {
  const { tw, th, rows, ins = 0.035, bv = 0.045 } = o, body = [], hiT = [], loT = [], bh = [], bl = [], blocks = [];
  L.f(o.mortar, R(0, 0, tw, th));
  let y = 0;
  rows.forEach((row, r) => {
    let x = row.off || 0;
    row.ws.forEach((w, i) => {
      blocks.push({ x, y, w, h: row.h, r, i });
      const t = h(r * 13 + i, 1, o.seed || 0);
      each(tw, th, x, y, w, row.h, (dx, dy) => {
        const bx = x + dx + ins, by = y + dy + ins, bw = w - 2 * ins, bhh = row.h - 2 * ins, d = R(bx, by, bw, bhh);
        body.push(d); if (t < (o.pHi ?? 0.3)) hiT.push(d); else if (t > 1 - (o.pLo ?? 0.25)) loT.push(d);
        bh.push(HIL(bx, by, bw, bhh, 0.03)); bl.push(LOL(bx, by, bw, bhh, bv)); return "";
      });
      x += w;
    });
    y += row.h;
  });
  L.f(o.base, body.join("")); L.f(o.hi, hiT.join(""), 0.45); L.f(o.lo, loT.join(""), 0.4);
  L.f(o.lo, bl.join(""), 0.7); if (!o.noHi) L.f(o.hi, bh.join(""), 0.6);
  return blocks;
}

/* floor planks that run along u: o.pw wide, o.nj joints a row, a tone per length, optional nails and knots */
function planks(L, o) {
  const { tw, th, pw } = o, rows = Math.round(th / pw), hiR = [], loR = [], sm = [], hl = [], jt = [], nl = [], gr = [], kn = [];
  L.f(o.ground, R(0, 0, tw, th));
  for (let k = 0; k < rows; k++) {
    const y = k * pw, js = Array.from({ length: o.nj }, (_, j) => 0.2 + h(k * 5 + j, 2, o.seed || 0) * (tw - 0.5)).sort((a, b) => a - b);
    js.forEach((x0, s) => {
      const x1 = s + 1 < js.length ? js[s + 1] : js[0] + tw, t = h(k * 7 + s, 3, o.seed || 0);
      if (t < (o.pHi ?? 0.3)) each(tw, th, x0, y, x1 - x0, pw, (dx, dy) => { hiR.push(R(x0 + dx, y + dy, x1 - x0, pw)); return ""; });
      else if (t > 1 - (o.pLo ?? 0.25)) each(tw, th, x0, y, x1 - x0, pw, (dx, dy) => { loR.push(R(x0 + dx, y + dy, x1 - x0, pw)); return ""; });
      jt.push(R(x0, y, o.sw, pw));
      if (o.nails) nl.push(R(x0 + 0.07, y + pw * 0.3, 0.045, 0.045) + R(x0 + 0.07, y + pw * 0.62, 0.045, 0.045));
      if (o.knots && h(k, s, 9) < o.knots) { const kx = (x0 + (x1 - x0) * (0.3 + 0.4 * h(k, s, 4))) % tw; kn.push(blob(tw, th, kx, y + pw / 2, 0.075, 0.05)); }
      const gx = (x0 + (x1 - x0) * 0.25) % tw, gw = Math.min(0.5, (x1 - x0) * 0.5), gy = y + pw * (0.3 + 0.4 * h(k, s, 5)); gr.push(each(tw, th, gx, gy, gw, 0.02, (dx, dy) => R(gx + dx, gy + dy, gw, 0.02)));
    });
    sm.push(R(0, y, tw, o.sw)); hl.push(R(0, y + o.sw, tw, o.sw * 1.3));
  }
  L.f(o.hi, hiR.join(""), 0.4); L.f(o.lo, loR.join(""), 0.35);
  L.f(o.hi, hl.join(""), 0.55); L.f(o.seam, sm.join("") + jt.join(""), o.seamOp ?? 0.85);
  L.f(o.lo, gr.join(""), 0.5); L.f(o.lo, kn.join(""), 0.6);
  if (o.nails) L.f(HOLE, nl.join(""), 0.5);
}

const KIND = {};

/* ---- field: plaster walls, plank floor (the quarters as they come) ---------------------------- */
KIND["wall-in-field"] = { tw: 3, th: 2, draw(pre, L) {
  L.f(W("plaster"), R(0, 0, 3, 2));
  let a = "", b = "";
  for (let i = 0; i < 8; i++) { const cx = (i * 1.13) % 3, cy = 0.2 + ((i * 0.77) % 1.6), rx = 0.32 + (i % 3) * 0.12; a += each(3, 2, cx - rx, cy - 0.1, 2 * rx, 0.2, (dx, dy) => ELL(cx + dx, cy + dy, rx, 0.09)); }
  for (let i = 0; i < 5; i++) { const cx = (i * 1.7 + 0.6) % 3, cy = (i * 0.61 + 0.4) % 2; b += each(3, 2, cx - 0.3, cy - 0.1, 0.6, 0.2, (dx, dy) => ELL(cx + dx, cy + dy, 0.24, 0.05)); }
  L.f(W("plaster", "-hi"), a, 0.55); L.f(W("plaster", "-lo"), b, 0.4);
} };
KIND["floor-in-field"] = { tw: 1.8, th: 2, draw(pre, L) {
  planks(L, { tw: 1.8, th: 2, pw: 0.5, nj: 1, sw: 0.035, ground: F("floor"), hi: F("floor", "-hi"), lo: F("floor", "-lo"), seam: F("floor", "-lo"), pHi: 0.25, pLo: 0.2, seed: 1 });
} };

/* ---- tree: planks edged with bark, a plank floor with nails ------------------------------------ */
KIND["wall-in-tree"] = { tw: 1.5, th: 3, draw(pre, L) {
  L.f(W("woodDark"), R(0, 0, 1.5, 3));
  let hiB = "", loB = "", bark = "", nub = "", knot = "", ring = "";
  for (let k = 0; k < 3; k++) {
    const x = k * 0.5, t = h(k, 1, 5);
    if (t < 0.5) hiB += R(x, 0, 0.5, 3); else loB += R(x, 0, 0.5, 3);
    bark += R(x, 0, 0.07, 3) + R(x + 0.46, 0, 0.04, 3);
    for (let m = 0; m < 3; m++) { const y = h(k, m, 6) * 2.7; nub += R(x + 0.07, y, 0.06, 0.28) + R(x + 0.36, y + 0.4, 0.1, 0.24); }
    const ky = 0.4 + h(k, 2, 7) * 2.2; knot += ELL(x + 0.27, ky, 0.07, 0.1); ring += ELL(x + 0.27, ky, 0.11, 0.15);
  }
  L.f(W("woodDark", "-hi"), hiB, 0.4); L.f(W("woodDark", "-lo"), loB, 0.3);
  L.f(W("woodDark", "-lo"), ring, 0.3); L.f(W("woodDark", "-lo"), bark, 0.8); L.f(W("woodDark", "-lo"), nub, 0.65); L.f(W("woodDark", "-lo"), knot, 0.7);
} };
KIND["floor-in-tree"] = { tw: 2, th: 2.4, draw(pre, L) {
  planks(L, { tw: 2, th: 2.4, pw: 0.4, nj: 2, sw: 0.035, ground: F("wood"), hi: F("wood", "-hi"), lo: F("wood", "-lo"), seam: F("wood", "-lo"), pHi: 0.3, pLo: 0.3, nails: true, knots: 0.35, seed: 2 });
} };

/* ---- boat: painted tongue-and-groove boards, a pale stripe low on the wall, deck planks with caulk */
KIND["wall-in-boat"] = { tw: 1, th: 3, draw(pre, L) {
  L.f(W("stone"), R(0, 0, 1, 3)); L.f(A("water"), R(0, 0, 1, 3), 0.4);
  let g = "", b = "";
  for (let k = 0; k < 4; k++) { g += R(k * 0.25, 0, 0.03, 3); b += R(k * 0.25 + 0.05, 0, 0.025, 3); }
  L.f(HOLE, g, 0.45); L.f(SNOW, b, 0.3);
  L.f(SNOW, R(0, 2.15, 1, 0.14), 0.5); L.f(HOLE, R(0, 2.29, 1, 0.025), 0.4);
} };
KIND["floor-in-boat"] = { tw: 2.4, th: 2, draw(pre, L) {
  planks(L, { tw: 2.4, th: 2, pw: 0.5, nj: 1, sw: 0.05, ground: F("wood"), hi: F("wood", "-hi"), lo: F("wood", "-lo"), seam: HOLE, seamOp: 0.5, pHi: 0.15, pLo: 0.15, seed: 3 });
} };

/* ---- cave: rough rock in strata, packed earth with pebbles ------------------------------------- */
KIND["wall-in-cave"] = { tw: 3, th: 2.4, draw(pre, L) {
  L.f(W("stone"), R(0, 0, 3, 2.4));
  let hi = "", lo = "";
  for (let i = 0; i < 7; i++) { const cx = h(i, 1, 11) * 3, cy = h(i, 2, 11) * 2.4, rx = 0.3 + h(i, 3, 11) * 0.35, ry = 0.14 + h(i, 4, 11) * 0.14; hi += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  for (let i = 0; i < 6; i++) { const cx = h(i, 5, 11) * 3, cy = h(i, 6, 11) * 2.4, rx = 0.25 + h(i, 7, 11) * 0.3, ry = 0.13 + h(i, 8, 11) * 0.12; lo += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  L.f(W("stone", "-hi"), hi, 0.4); L.f(W("stone", "-lo"), lo, 0.45);
  L.s(W("stone", "-lo"), 0.04, wave(0.55, 3, 0.07) + wave(1.35, 3, 0.09) + wave(2.05, 3, 0.06), 0.55);
  L.s(W("stone", "-hi"), 0.03, wave(0.62, 3, 0.07) + wave(1.42, 3, 0.09) + wave(2.12, 3, 0.06), 0.45);
} };
KIND["floor-in-cave"] = { tw: 3, th: 2.4, draw(pre, L) {
  L.f(F("floor"), R(0, 0, 3, 2.4));
  let hi = "", lo = "", pb = "", pl = "";
  for (let i = 0; i < 4; i++) { const cx = h(i, 1, 12) * 3, cy = h(i, 2, 12) * 2.4, rx = 0.45 + h(i, 3, 12) * 0.4, ry = 0.25 + h(i, 4, 12) * 0.2; hi += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  for (let i = 0; i < 5; i++) { const cx = h(i, 5, 12) * 3, cy = h(i, 6, 12) * 2.4, rx = 0.4 + h(i, 7, 12) * 0.3, ry = 0.2 + h(i, 8, 12) * 0.15; lo += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  for (let i = 0; i < 9; i++) { const cx = h(i, 9, 12) * 3, cy = h(i, 10, 12) * 2.4, r = 0.06 + h(i, 11, 12) * 0.05; pb += each(3, 2.4, cx - r, cy - r, 2 * r, 2 * r, (dx, dy) => ELL(cx + dx, cy + dy, r * 1.3, r)); pl += each(3, 2.4, cx - r, cy - r, 2 * r, 2 * r, (dx, dy) => ELL(cx + dx + r * 0.3, cy + dy + r * 0.5, r * 1.3, r * 0.6)); }
  L.f(F("floor", "-hi"), hi, 0.4); L.f(F("floor", "-lo"), lo, 0.4); L.f(F("stone", "-hi"), pb, 0.55); L.f(F("floor", "-lo"), pl, 0.7);
} };

/* ---- mountain: round logs with chinking, wide boards ---------------------------------------------- */
KIND["wall-in-mountain"] = { tw: 2.5, th: 3, draw(pre, L) {
  L.f(W("plaster", "-lo"), R(0, 0, 2.5, 3));
  let body = "", hi = "", lo = "", tone = "", grain = "";
  for (let k = 0; k < 6; k++) {
    const y = k * 0.5;
    body += R(0, y + 0.04, 2.5, 0.42); hi += R(0, y + 0.07, 2.5, 0.09); lo += R(0, y + 0.34, 2.5, 0.12);
    if (h(k, 1, 13) < 0.4) tone += R(0, y + 0.04, 2.5, 0.42);
    for (let m = 0; m < 2; m++) { const gx = h(k, m, 14) * 2.5; grain += each(2.5, 3, gx, y, 0.6, 0.5, (dx, dy) => R(gx + dx, y + dy + 0.18 + m * 0.1, 0.5, 0.02)); }
  }
  L.f(W("wood"), body); L.f(W("wood", "-hi"), tone, 0.3); L.f(W("wood", "-hi"), hi, 0.65); L.f(W("wood", "-lo"), lo, 0.7); L.f(W("wood", "-lo"), grain, 0.55);
} };
KIND["floor-in-mountain"] = { tw: 3, th: 2, draw(pre, L) {
  planks(L, { tw: 3, th: 2, pw: 1, nj: 1, sw: 0.05, ground: F("floor"), hi: F("floor", "-hi"), lo: F("floor", "-lo"), seam: F("floor", "-lo"), pHi: 0.3, pLo: 0.25, knots: 0.7, seed: 4 });
} };

/* ---- desert: adobe plaster with clay mottling, terracotta tile ------------------------------------- */
KIND["wall-in-desert"] = { tw: 3, th: 2.4, draw(pre, L) {
  L.f(W("plaster"), R(0, 0, 3, 2.4)); L.f(A("clay"), R(0, 0, 3, 2.4), 0.2);
  let hi = "", lo = "";
  for (let i = 0; i < 6; i++) { const cx = h(i, 1, 15) * 3, cy = h(i, 2, 15) * 2.4, rx = 0.45 + h(i, 3, 15) * 0.4, ry = 0.2 + h(i, 4, 15) * 0.15; hi += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  for (let i = 0; i < 6; i++) { const cx = h(i, 5, 15) * 3, cy = h(i, 6, 15) * 2.4, rx = 0.3 + h(i, 7, 15) * 0.3, ry = 0.14 + h(i, 8, 15) * 0.1; lo += each(3, 2.4, cx - rx, cy - ry, 2 * rx, 2 * ry, (dx, dy) => ELL(cx + dx, cy + dy, rx, ry)); }
  L.f(W("plaster", "-hi"), hi, 0.5); L.f(A("clay", "-lo"), lo, 0.2);
  L.s(W("plaster", "-lo"), 0.035, wave(0.9, 3, 0.05) + wave(1.85, 3, 0.05), 0.5);
} };
KIND["floor-in-desert"] = { tw: 2, th: 2, draw(pre, L) {
  L.f(F("clay", "-lo"), R(0, 0, 2, 2));
  let body = "", hi = "", lo = "", bh = "", bl = "";
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const t = h(i, j, 16), d = R(i + 0.03, j + 0.03, 0.94, 0.94);
    body += d; if (t < 0.35) hi += d; else if (t > 0.7) lo += d;
    bh += HIL(i + 0.03, j + 0.03, 0.94, 0.94, 0.03); bl += LOL(i + 0.03, j + 0.03, 0.94, 0.94, 0.04);
  }
  L.f(F("clay"), body); L.f(F("clay", "-hi"), hi, 0.5); L.f(F("clay", "-lo"), lo, 0.4); L.f(F("clay", "-hi"), bh, 0.5); L.f(F("clay", "-lo"), bl, 0.6);
} };

/* ---- lighthouse: whitewashed curved brick, stone flags in two tones --------------------------------- */
KIND["wall-in-lighthouse"] = { tw: 3, th: 3, draw(pre, L) {
  L.f(W("stone"), R(0, 0, 3, 3));
  let mo = "", hi = "", jt = "", drip = "";
  for (let r = 0; r < 10; r++) {
    const y = r * 0.3, off = r % 2 ? 0.375 : 0;
    mo += R(0, y, 3, 0.035); hi += R(0, y + 0.035, 3, 0.04);
    for (let i = 0; i < 4; i++) jt += R(off + i * 0.75, y, 0.035, 0.3);
    if (off) jt += R(2.985 - 0.0, y, 0.015, 0.3) + R(0, y, 0.0, 0);
  }
  for (let i = 0; i < 4; i++) { const x = h(i, 1, 17) * 2.9, y = h(i, 2, 17) * 1.6, l = 0.6 + h(i, 3, 17) * 1.0; drip += R(x, y, 0.07, l); }
  L.f(W("stone", "-lo"), mo + jt, 0.7); L.f(W("stone", "-hi"), hi, 0.5); L.f(SNOW, drip, 0.2);
  // the tower's curve: the wall turns away at both edges of the tile, in two steps
  L.f(HOLE, R(0, 0, 0.45, 3) + R(2.55, 0, 0.45, 3), 0.05); L.f(HOLE, R(0, 0, 0.2, 3) + R(2.8, 0, 0.2, 3), 0.06);
} };
KIND["floor-in-lighthouse"] = { tw: 2, th: 2, draw(pre, L) {
  L.f(F("stone", "-lo"), R(0, 0, 2, 2));
  let a = "", b = "", bh = "", bl = "";
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const d = R(i + 0.03, j + 0.03, 0.94, 0.94); if ((i + j) % 2) b += d; else a += d;
    bh += HIL(i + 0.03, j + 0.03, 0.94, 0.94, 0.03); bl += LOL(i + 0.03, j + 0.03, 0.94, 0.94, 0.04);
  }
  L.f(F("stone"), a + b); L.f(F("stone", "-hi"), b, 0.4); L.f(F("stone", "-hi"), bh, 0.4); L.f(F("stone", "-lo"), bl, 0.6); L.f(HOLE, R(0, 0, 2, 2), 0.25);
} };

/* ---- train: wood paneling with a chair rail, a woven runner ----------------------------------------- */
KIND["wall-in-train"] = { tw: 1.5, th: 3, draw(pre, L) {
  L.f(W("woodDark"), R(0, 0, 1.5, 3));
  const pan = [[0.12, 0.2, 1.26, 1.2], [0.12, 1.85, 1.26, 1.0]];
  let b = "", hi = "", lo = "";
  for (const [x, y, w, hh] of pan) { b += R(x, y, w, hh); hi += HIL(x, y, w, hh, 0.04); lo += LOL(x, y, w, hh, 0.045); }
  L.f(W("woodDark", "-hi"), b, 0.35); L.f(W("woodDark", "-lo"), hi, 0.9); L.f(W("woodDark", "-hi"), lo, 0.7);
  L.f(W("woodDark", "-hi"), R(0, 1.52, 1.5, 0.16) + R(0, 0, 1.5, 0.1), 0.85); L.f(W("woodDark", "-lo"), R(0, 1.68, 1.5, 0.05) + R(0, 1.47, 1.5, 0.05), 0.8);
  L.f(A("brass"), R(0, 1.56, 1.5, 0.03), 0.55);
} };
KIND["floor-in-train"] = { tw: 1, th: 1, draw(pre, L) {
  L.f(F("floor"), R(0, 0, 1, 1));
  L.f(A("red"), "M.5 .05L.95 .5L.5 .95L.05 .5z", 0.3);
  L.f(A("brass"), "M.5 .3L.7 .5L.5 .7L.3 .5z", 0.28);
  L.f(F("floor", "-lo"), R(0, 0, 0.5, 0.02) + R(0.5, 0.98, 0.5, 0.02), 0.6);
} };

/* ---- airship: canvas between brass ribs, a deck of narrow planks with brass bolt lines ----------------- */
KIND["wall-in-airship"] = { tw: 1.5, th: 3, draw(pre, L) {
  L.f(W("canvas"), R(0, 0, 1.5, 3)); L.f(A("steel"), R(0, 0, 1.5, 3), 0.16);
  L.f(W("canvas", "-lo"), R(0, 1.48, 1.5, 0.05), 0.5); L.f(W("canvas", "-hi"), R(0, 1.53, 1.5, 0.04), 0.5);
  L.f(W("canvas", "-lo"), R(0, 0.05, 1.5, 0.04) + R(0, 2.9, 1.5, 0.04), 0.4);
  L.f(A("brass"), R(0, 0, 0.1, 3) + R(1.4, 0, 0.1, 3), 0.7); L.f(A("brass", "-hi"), R(0.02, 0, 0.025, 3) + R(1.42, 0, 0.025, 3), 0.55); L.f(A("brass", "-lo"), R(0.1, 0, 0.03, 3) + R(1.37, 0, 0.03, 3), 0.5);
  L.raw = dots("M.2 0v3M1.3 0v3", 0.06, A("brass", "-hi"), 0.6, "0.3");
} };
KIND["floor-in-airship"] = { tw: 2, th: 2, draw(pre, L) {
  planks(L, { tw: 2, th: 2, pw: 0.25, nj: 1, sw: 0.03, ground: F("wood"), hi: F("wood", "-hi"), lo: F("wood", "-lo"), seam: F("wood", "-lo"), pHi: 0.25, pLo: 0.2, seed: 5 });
  L.f(A("brass"), R(0, 0.98, 2, 0.05), 0.5);
} };

/* ---- sub: riveted steel plate, a grating over the dark ------------------------------------------------ */
KIND["wall-in-sub"] = { tw: 2, th: 3, draw(pre, L) {
  L.f(W("stone"), R(0, 0, 2, 3)); L.f(A("steel"), R(0, 0, 2, 3), 0.25);
  const r = (x, y, w, hh) => each(2, 3, x, y, w, hh, (dx, dy) => R(x + dx, y + dy, w, hh));
  let sm = "", hl = "", sd = "";
  for (const x of [0, 1]) { sm += r(x - 0.015, 0, 0.03, 3); hl += r(x + 0.03, 0, 0.03, 3); sd += r(x - 0.05, 0, 0.035, 3); }
  for (const y of [0, 1.5]) { sm += r(0, y - 0.015, 2, 0.03); hl += r(0, y + 0.03, 2, 0.03); sd += r(0, y - 0.05, 2, 0.035); }
  L.f(W("stone", "-lo"), sd, 0.35); L.f(HOLE, sm, 0.5); L.f(W("stone", "-hi"), hl, 0.6);
  L.f(W("stone", "-hi"), R(1.1, 0.6, 0.6, 0.05) + R(0.2, 2.2, 0.5, 0.05), 0.4);
  L.raw = dots("M.125 .125v2.75M.875 .125v2.75M1.125 .125v2.75M1.875 .125v2.75", 0.07, W("stone", "-hi"), 0.7, "0.25") + dots("M.125 .125h1.75M.125 1.375h1.75M.125 1.625h1.75M.125 2.875h1.75", 0.07, W("stone", "-hi"), 0.7, "0.25");
} };
KIND["floor-in-sub"] = { tw: 1, th: 1, draw(pre, L) {
  L.f(F("stone", "-lo"), R(0, 0, 1, 1));
  L.f(F("stone"), R(0, 0, 0.07, 1) + R(0.5, 0, 0.05, 1) + R(0, 0, 1, 0.07) + R(0, 0.5, 1, 0.05), 0.9);
  L.f(F("stone", "-hi"), R(0.07, 0.07, 0.03, 0.43) + R(0.55, 0.55, 0.03, 0.45), 0.4);
} };

/* ---- castle: large ashlar, big irregular flagstones ------------------------------------------------- */
KIND["wall-in-castle"] = { tw: 3, th: 3, draw(pre, L) {
  masonry(L, { tw: 3, th: 3, rows: [0, 0.75, 0, 0.75].map((off, r) => ({ h: 0.75, off, ws: [1.5, 1.5] })), mortar: W("stone", "-lo"), base: W("stone"), hi: W("stone", "-hi"), lo: W("stone", "-lo"), ins: 0.03, bv: 0.05, seed: 21 });
  L.f(A("sand"), R(0, 0, 3, 3), 0.22);
} };
KIND["floor-in-castle"] = { tw: 3, th: 3, draw(pre, L) {
  masonry(L, { tw: 3, th: 3, rows: [{ h: 0.9, off: 0, ws: [1.1, 0.8, 1.1] }, { h: 0.7, off: 0.5, ws: [0.9, 1.2, 0.9] }, { h: 0.8, off: 0.2, ws: [1.3, 0.8, 0.9] }, { h: 0.6, off: 0.9, ws: [0.8, 1.1, 1.1] }], mortar: F("stone", "-lo"), base: F("stone"), hi: F("stone", "-hi"), lo: F("stone", "-lo"), ins: 0.035, bv: 0.05, seed: 22 });
  L.f(HOLE, R(0, 0, 3, 3), 0.22);
} };

/* ---- observatory: dark panels with a faint star chart, parquet ---------------------------------------- */
KIND["wall-in-observatory"] = { tw: 3, th: 3, draw(pre, L) {
  L.f(W("woodDark"), R(0, 0, 3, 3)); L.f(W("woodDark", "-hi"), R(0, 0, 3, 3), 0.35); L.f(A("night"), R(0, 0, 3, 3), 0.18);
  L.f(HOLE, R(0, 0, 0.04, 3) + R(1.5, 0, 0.04, 3), 0.4); L.f(W("woodDark", "-hi"), R(0.04, 0, 0.03, 3) + R(1.54, 0, 0.03, 3), 0.5);
  const st = [[0.5, 0.5], [1.1, 0.9], [1.7, 0.45], [2.3, 1.0], [2.6, 1.9], [1.9, 2.3], [1.2, 1.9], [0.6, 2.4]];
  L.s(A("cream"), 0.02, "M.5 .5L1.1 .9L1.7 .45L2.3 1L2.6 1.9M1.9 2.3L1.2 1.9L.6 2.4", 0.3);
  L.f(A("cream"), st.map(([x, y]) => ELL(x, y, 0.05, 0.05)).join(""), 0.55);
  L.f(A("brass"), ELL(1.7, 0.45, 0.075, 0.075) + ELL(1.9, 2.3, 0.075, 0.075), 0.5);
  L.s(A("cream"), 0.02, ELL(1.5, 1.5, 0.95, 0.95), 0.2);
} };
KIND["floor-in-observatory"] = { tw: 2, th: 2, draw(pre, L) {
  L.f(F("wood"), R(0, 0, 2, 2));
  let alt = "", sm = "", hl = "";
  for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
    const horiz = (i + j) % 2 === 0;
    for (let s = 0; s < 3; s++) { const x = horiz ? i : i + s / 3, y = horiz ? j + s / 3 : j, w = horiz ? 1 : 1 / 3, hh = horiz ? 1 / 3 : 1; if (s === 1) alt += R(x, y, w, hh); sm += horiz ? R(x, y, w, 0.025) : R(x, y, 0.025, hh); hl += horiz ? R(x, y + 0.025, w, 0.025) : R(x + 0.025, y, 0.025, hh); }
    sm += horiz ? R(i, j + 0.97, 1, 0.03) : R(i + 0.97, j, 0.03, 1);
  }
  L.f(F("wood", "-hi"), alt, 0.3); L.f(F("wood", "-hi"), hl, 0.45); L.f(F("wood", "-lo"), sm, 0.85);
  L.f(F("wood", "-lo"), R(0, 0, 0.03, 2) + R(1, 0, 0.03, 2) + R(0, 0, 2, 0.03) + R(0, 1, 2, 0.03), 0.5);
} };

/* ---- ruin: rubble stone furred with moss, worn flags with earth between them -------------------------- */
KIND["wall-in-ruin"] = { tw: 3, th: 2.4, draw(pre, L) {
  const rows = [{ h: 0.6, off: 0, ws: [0.9, 0.7, 1.4] }, { h: 0.45, off: 0.4, ws: [1.1, 0.6, 0.5, 0.8] }, { h: 0.7, off: 0.1, ws: [0.8, 1.3, 0.9] }, { h: 0.65, off: 0.6, ws: [0.7, 1.0, 0.6, 0.7] }];
  const bl = masonry(L, { tw: 3, th: 2.4, rows, mortar: W("stone", "-lo"), base: W("stone"), hi: W("stone", "-hi"), lo: W("stone", "-lo"), ins: 0.04, bv: 0.05, pHi: 0.25, pLo: 0.3, seed: 31, noHi: true });
  let m = "";
  bl.forEach((b, k) => { if (h(k, 1, 32) < 0.5) { const cx = b.x + b.w * (0.2 + 0.6 * h(k, 2, 32)), rx = Math.min(0.3, b.w * 0.35); m += blob(3, 2.4, cx % 3, b.y + 0.07, rx, 0.08) + blob(3, 2.4, (cx + 0.05) % 3, b.y + 0.2, 0.06, 0.1); } });
  L.f(A("moss"), m, 0.5);
} };
KIND["floor-in-ruin"] = { tw: 3, th: 2.4, draw(pre, L) {
  const rows = [{ h: 0.6, off: 0, ws: [1.0, 0.8, 1.2] }, { h: 0.6, off: 0.6, ws: [0.9, 1.3, 0.8] }, { h: 0.6, off: 0.2, ws: [1.1, 0.9, 1.0] }, { h: 0.6, off: 0.9, ws: [0.8, 1.2, 1.0] }];
  const bl = masonry(L, { tw: 3, th: 2.4, rows, mortar: F("floor", "-lo"), base: F("stone"), hi: F("stone", "-hi"), lo: F("stone", "-lo"), ins: 0.05, bv: 0.04, pHi: 0.2, pLo: 0.25, seed: 41, noHi: true });
  L.f(HOLE, R(0, 0, 3, 2.4), 0.12);
  let m = "", cr = "";
  bl.forEach((b, k) => { if (h(k, 1, 42) < 0.3) m += blob(3, 2.4, (b.x + b.w * 0.5) % 3, b.y + b.h - 0.06, b.w * 0.3, 0.05); if (h(k, 3, 42) < 0.4 && (b.x + b.w * 0.3) % 3 + b.w * 0.25 < 3 && b.y + b.h < 2.4) cr += `M${n((b.x + b.w * 0.3) % 3)} ${n(b.y + 0.1)}l${n(b.w * 0.2)} ${n(b.h * 0.4)}l${n(-b.w * 0.05)} ${n(b.h * 0.3)}`; });
  L.f(A("moss"), m, 0.4); L.s(F("stone", "-lo"), 0.03, cr, 0.6);
} };

Object.assign(FINISH, KIND);

/* Each kind's walls and floor, by finish id. */
export const KIND_FINISHES = {
  field: { wall: "wall-in-field", floor: "floor-in-field" },
  tree: { wall: "wall-in-tree", floor: "floor-in-tree" },
  boat: { wall: "wall-in-boat", floor: "floor-in-boat" },
  cave: { wall: "wall-in-cave", floor: "floor-in-cave" },
  mountain: { wall: "wall-in-mountain", floor: "floor-in-mountain" },
  desert: { wall: "wall-in-desert", floor: "floor-in-desert" },
  lighthouse: { wall: "wall-in-lighthouse", floor: "floor-in-lighthouse" },
  train: { wall: "wall-in-train", floor: "floor-in-train" },
  airship: { wall: "wall-in-airship", floor: "floor-in-airship" },
  sub: { wall: "wall-in-sub", floor: "floor-in-sub" },
  castle: { wall: "wall-in-castle", floor: "floor-in-castle" },
  observatory: { wall: "wall-in-observatory", floor: "floor-in-observatory" },
  ruin: { wall: "wall-in-ruin", floor: "floor-in-ruin" },
};
export const KINDS = Object.keys(KIND_FINISHES);
