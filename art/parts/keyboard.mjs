/* The keyboard the gorilla carries, the mark's G: today's case (its top
   right corner the G's curve), the notch where the body shows through
   (the G's bar), and the ten keys in four rows. Redrawn from
   mark-points.mjs, flat in two tones like the whole mark.

   keycap() is the part a larger drawing uses (the parts sheet, a
   character's keyboard): still two tones, but a made thing and not a
   block. The cap is ink; a paper hairline marks where the top face meets
   the skirt, set up and to the left as the light is; the legend is a
   shape in paper. Corners: 2 units on its own 24 grid (hard object). */

import { path, rect, f } from "./geom.mjs";
import { LAYERS, KEYS } from "./mark-points.mjs";

export const CASE = LAYERS.keyboard.subs[0];
export const NOTCH = LAYERS.keys.subs[0];
export { KEYS };

/* keys: today's ten keys, or the same layout moved to whole pixels for
   a small size (phase0/small.mjs). */
export function keyboard(ctx, t, { keys = null } = {}) {
  let s = `<path d="${path(CASE)}" fill="${t.paper}"/>`;
  s += `<path d="${path(NOTCH)}" fill="${t.ink}"/>`;
  s += `<path d="${(keys || KEYS).map(([x, y, w, h]) => rect(x, y, w, h, keys ? 0 : 0.67)).join(" ")}" fill="${t.ink}"/>`;
  return s;
}

/* The letter G as a shape, centered in a box: an open ring and its bar. */
export function glyphG(cx, cy, R, fill) {
  const t = R * 0.36, a0 = -0.22 * Math.PI, a1 = 0.02 * Math.PI;
  const P = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const o0 = P(a0, R), i0 = P(a0, R - t);
  return `<path d="M${f(o0[0])},${f(o0[1])} A${f(R)},${f(R)} 0 1 0 ${f(cx + R)},${f(cy + R * 0.12)} H${f(cx + R * 0.06)} V${f(cy - t * 0.62)} H${f(cx + R - t)} V${f(cy + R * 0.12 - 0.001)} A${f(R - t)},${f(R - t)} 0 1 1 ${f(i0[0])},${f(i0[1])} Z" fill="${fill}"/>`;
}

/* One keycap on its 24 grid: x, y, w, h of the whole cap. */
export function keycap(t, { x = 2, y = 3, w = 20, h = 18, legend = "G", pressed = 0 } = {}) {
  const p = pressed ? 1.2 : 0;
  let s = `<path d="${rect(x, y + p, w, h - p, 2)}" fill="${t.ink}"/>`;
  // the top face: inset more at the bottom and right, where the skirt shows
  const tx = x + 1.6, ty = y + 1.2 + p, tw = w - 4.4, th = h - 5.2 - p * 0.4;
  s += `<path d="${rect(tx, ty, tw, th, 1.6)}" fill="none" stroke="${t.paper}" stroke-width=".9"/>`;
  if (legend === "G") s += glyphG(tx + tw * 0.5, ty + th * 0.5, Math.min(tw, th) * 0.27, t.paper);
  // the home bump, a short paper bar near the front edge (F and J)
  if (legend === "F") s += `<path d="M${f(tx + tw * 0.32)},${f(ty + th * 0.36)} V${f(ty + th * 0.7)} M${f(tx + tw * 0.32)},${f(ty + th * 0.36)} H${f(tx + tw * 0.62)} M${f(tx + tw * 0.32)},${f(ty + th * 0.53)} H${f(tx + tw * 0.56)}" stroke="${t.paper}" stroke-width="${f(th * 0.1)}" stroke-linecap="round" fill="none"/><path d="${rect(tx + tw * 0.38, ty + th - 1.6, tw * 0.24, 0.8, 0.4)}" fill="${t.paper}"/>`;
  return s;
}
export const keycapSvg = (t, size, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${keycap(t, o)}</svg>`;

/* ===================================================================
   The mechanical keyboard (the owner, November 28, 2026: "It has to be
   so good we can offer customizable keyboards on the logo/user profile
   pics"). Still the mark's G: the case is today's outline, its top
   right corner the G's curve, and the notch where the fur shows through
   is the G's bar. Inside, a real keyboard: a plate, rows of sculpted
   keycaps with the stagger of a real layout (Tab, Caps and Shift step the
   rows), wide modifiers that end each row against the G's edge as a real
   board's Backspace, Enter and Shift do, a wide spacebar, legends as
   shapes from 192 px.

   mech(options) returns a drawing function (ctx, theme, ppu) for
   markBody. Options:
     layout    "60" or "75" (the 75 adds the function row)
     colorway  a COLORWAYS id (tokens.mjs) or { case, alphas, mods,
               accent, legend }; "ink" or none is the logo's own: the
               theme's ink keys on its paper case, two values
     legends   true or false; legendColor overrides the colorway's
     artisan   null, "gorilla" or "banana": the escape key as a little
               drawing
     stand     0 to 12 degrees: how far the board is tipped toward us
               (the keycaps' front walls and the case's front lip deepen)

   What the size carries (ppu, pixels a unit, the ladder of section 4):
     under 0.4   the case and the rows (16 to 32 px whole mark)
     0.4 to 0.8  every key, flat, on whole pixels (48 px)
     0.8 to 1.6  every key with its front wall (96 px)
     1.6 and up  sculpted keycaps; legends from 2 (192 px and up)
   =================================================================== */

import { flatten, rightAt, ell as ellipse, compactSvg } from "./geom.mjs";
import { legendParts } from "./legends.mjs";
import { COLORWAYS, ARTISAN, fixedTones, contrast } from "../tokens.mjs";
import { hand } from "./hand.mjs";
import { artisan as gArtisan } from "./qwerty.mjs";

/* The layouts. The G is narrow (about four keys where the notch comes
   in), so a row shows the left of a real board: its leading key (Esc,
   Tab, Caps, Shift) and then as many keys as fit; the leading key takes
   up the slack, as a real row's stagger does, so every row ends flush at
   the G's edge. The bottom row: Ctrl, Win and Alt, then the spacebar to
   the edge. lead: [legend, least width in keys, kind]; kind a an alpha,
   m a modifier, x an accent. */
export const LAYOUTS = {
  60: {
    name: "60 percent", pitch: 6.4, top: 36.5,
    rows: [
      { lead: ["esc", 1, "x"], keys: ["1", "2", "3", "4", "5", "6", "7"] },
      { lead: ["tab", 1.5, "m"], keys: ["Q", "W", "E", "R", "T", "Y"] },
      { lead: ["caps", 1.75, "m"], keys: ["A", "S", "D", "F", "G", "H"] },
      { lead: ["shift", 2.25, "m"], keys: ["Z", "X", "C", "V", "B", "N"], end: ["enter", "x"] },
      { space: true, keys: [["ctrl", 1.25, "m"], ["win", 1.25, "m"], ["alt", 1.25, "m"]] },
    ],
  },
  75: {
    name: "75 percent", pitch: 5.3, top: 34.0, fgap: 0.7,
    frow: ["F1", "F2", "F3", "F4", "F5", "F6", "F7"],
    rows: [
      { lead: ["tilde", 1, "m"], keys: ["1", "2", "3", "4", "5", "6", "7", "8"] },
      { lead: ["tab", 1.5, "m"], keys: ["Q", "W", "E", "R", "T", "Y", "U"] },
      { lead: ["caps", 1.75, "m"], keys: ["A", "S", "D", "F", "G", "H", "J"] },
      { lead: ["shift", 2.25, "m"], keys: ["Z", "X", "C", "V", "B", "N", "M"], end: ["enter", "x"] },
      { space: true, keys: [["ctrl", 1.25, "m"], ["win", 1.25, "m"], ["alt", 1.25, "m"]] },
    ],
  },
};

const CASE_POLY = flatten(path(CASE));
const NOTCH_Y = [46.4, 55.3], NOTCH_X = 49.7;
const PLATE = { left: 25.75, inset: 1.45 };

/* Where the keys go: each key { x, y, w, h, legend, kind, row }. */
export function layoutKeys(id = "60") {
  const L = LAYOUTS[id], P = L.pitch, g = P * 0.12, h = P - g;
  const keys = [];
  const right = (y0, y1) => {
    let r = rightAt(CASE_POLY, y0 - 0.2, y1 + 0.2) - PLATE.inset;
    if (y1 > NOTCH_Y[0] - 0.4 && y0 < NOTCH_Y[1] + 0.4) r = Math.min(r, NOTCH_X - 0.9);
    return r;
  };
  let y = L.top, row = 0;
  if (L.frow) {
    // the function row: escape, a gap that takes up the slack, the F keys
    const W = right(y, y + h) - PLATE.left;
    const n = Math.min(L.frow.length, Math.floor(W / P - 1.4));
    const gap = W - (n + 1) * P;
    keys.push({ x: PLATE.left, y, w: P - g, h, legend: "esc", kind: "x", row });
    for (let i = 0; i < n; i++) keys.push({ x: PLATE.left + P + gap + i * P, y, w: P - g, h, legend: L.frow[i], kind: "m", row });
    y += P + L.fgap; row++;
  }
  for (const R of L.rows) {
    const W = right(y, y + h) - PLATE.left;
    let x = PLATE.left;
    const put = (lg, wu, kind = "a") => { keys.push({ x, y, w: wu * P - g, h, legend: lg, kind, row }); x += wu * P; };
    if (R.space) {
      let left = R.keys;
      const sum = (ks) => ks.reduce((a, k) => a + k[1], 0);
      if (W / P - sum(left) < 2.6) left = left.filter((k) => k[0] !== "win");
      for (const [lg, wu, kind] of left) put(lg, wu, kind);
      put("", W / P - sum(left), "s");
    } else {
      // the end key (on the wide bottom rows) takes a key and a half
      const endW = R.end && W / P > 7 ? 1.75 : 0;
      const room = W / P - endW;
      const n = Math.max(0, Math.min(R.keys.length, Math.floor(room - R.lead[1] + 1e-6)));
      put(R.lead[0], room - n, R.lead[2]);
      for (const lg of R.keys.slice(0, n)) put(lg, 1);
      if (endW) put(R.end[0], endW, R.end[1]);
    }
    y += P; row++;
  }
  return keys;
}

/* A colorway's fills: [hi, base, lo] for the case, the plate and each
   kind of key, and the legend colors. The logo's own (no colors) is the
   theme's ink and paper, two values. */
function fills(cw, t) {
  let c = typeof cw === "string" ? (COLORWAYS[cw] || COLORWAYS.ink).colors : cw;
  if (!c) {
    const I = [t.ink, t.ink, t.ink], Pp = [t.paper, t.paper, t.paper];
    return { two: true, case: Pp, plate: t.paper, a: I, m: I, x: I, s: I, legend: { a: t.paper, m: t.paper, x: t.paper, s: t.paper } };
  }
  const T = (col) => fixedTones(col);
  // a legend always reads: where its color is under 3 to 1 on its key (a
  // person's own colors), it takes ink or paper, whichever reads better
  const readable = (want, bg) => (want && contrast(want, bg) >= 3 ? want : contrast("#161616", bg) >= contrast("#FAFAF7", bg) ? "#161616" : "#FAFAF7");
  c = { ...c, legend: readable(c.legend, c.alphas), modLegend: readable(c.modLegend || c.legend, c.mods), accentLegend: readable(c.accentLegend || c.legend, c.accent) };
  return {
    two: false, case: T(c.case), plate: T(c.case)[2],
    a: T(c.alphas), m: T(c.mods), x: T(c.accent), s: T(c.space || c.mods),
    legend: { a: c.legend, m: c.modLegend || c.legend, x: c.accentLegend || c.legend, s: c.legend },
  };
}

/* The artisan key: a little drawing on the escape key's cap. */
function artisan(kind, k, t) {
  const cx = k.x + k.w / 2, cy = k.y + k.h * 0.42, r = Math.min(k.w, k.h) * 0.36;
  if (kind === "banana") {
    const [y1, y2] = ARTISAN.banana;
    return `<path d="M${f(cx - r)},${f(cy - r * 0.2)} C${f(cx - r * 0.5)},${f(cy + r * 0.9)} ${f(cx + r * 0.7)},${f(cy + r * 0.8)} ${f(cx + r)},${f(cy - r * 0.6)} C${f(cx + r * 0.5)},${f(cy + r * 0.25)} ${f(cx - r * 0.4)},${f(cy + r * 0.3)} ${f(cx - r)},${f(cy - r * 0.2)} Z" fill="${y1}" stroke="${y2}" stroke-width="${f(r * 0.08)}" stroke-linejoin="round"/>`
      + `<path d="M${f(cx + r * 0.92)},${f(cy - r * 0.55)} L${f(cx + r * 1.12)},${f(cy - r * 0.9)}" stroke="${y2}" stroke-width="${f(r * 0.16)}" stroke-linecap="round"/>`;
  }
  // the mark's own head in miniature, cast in the key: its outline, the
  // band and its line, the brow and the muzzle, scaled into the key's top
  const sc = Math.min(k.w, k.h) * 0.9 / 45, ox = cx - (40.6 + 22.5) * sc, oy = k.y + k.h * 0.05 - 3.4 * sc;
  const P2 = (id) => path(LAYERS[id].subs[0]);
  // at a few pixels across, every other smooth point holds the outline
  const thin = (pts) => pts.filter((p, i) => p[2] !== undefined || i % 2 === 0);
  const head = path(thin([...LAYERS.body.subs[0].slice(2, 20), [64.4, 47.4], [57.6, 46.6], [51.4, 43.2], [46.8, 37.8], [44.8, 32.4], [45.6, 27.6]]));
  return `<g transform="translate(${f(ox)} ${f(oy)}) scale(${sc.toFixed(4)})"><path d="${head} ${P2("tail-upper")} ${P2("tail-lower")}" fill="${t.ink}"/><path d="${P2("band-line")} ${path(thin(LAYERS.muzzle.subs[0]))}" fill="${t.paper}"/></g>`;
}

/* The keycaps' layers, gathered by color so a board is a few paths, not
   hundreds: the skirts, the top faces, the top faces' hairline (two
   values), the lit edges, the legends. Keys never overlap, so drawing
   every skirt before every top is the same picture. */
class Layers {
  constructor() { this.order = ["skirt", "top", "line", "lit", "legend"]; this.m = Object.fromEntries(this.order.map((k) => [k, new Map()])); this.extra = ""; }
  add(layer, key, d) { const m = this.m[layer]; if (!m.has(key)) m.set(key, []); m.get(key).push(d); }
  /* a rounded rectangle as a <rect>, half the bytes of its path */
  box(layer, color, x, y, w, h, r) { this.add(layer, `rect|${color}`, `<rect x="${t1(x)}" y="${t1(y)}" width="${t1(w)}" height="${t1(h)}"${r ? ` rx="${t1(r)}"` : ""}/>`); }
  svg() {
    let s = "";
    for (const L of this.order) for (const [key, ds] of this.m[L]) {
      const [kind, color, width] = key.split("|");
      if (kind === "glyph") { s += `<g fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round">${ds.join("")}</g>`; continue; }
      s += kind === "rect" ? (L === "line" ? `<g fill="none" stroke="${color}" stroke-width="${f(this.lineW || 0.3)}">${ds.join("")}</g>` : `<g fill="${color}">${ds.join("")}</g>`) : kind === "fill" ? `<path d="${ds.join(" ")}" fill="${color}"/>` : `<path d="${ds.join(" ")}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
    return s + this.extra;
  }
}

/* One keycap at the size's tier, into the layers. */
const t1 = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
function cap(k, F, o, t, ppu, Ls) {
  Ls.lineW = Math.max(0.7 / ppu, o.P * 0.045);
  const T = F[k.kind] || F.a;
  const P = o.P, stand = o.stand || 0;
  if (ppu < 0.8) return Ls.box("top", T[1], k.x, k.y, k.w, k.h, 0);
  const r = Math.min(k.w, k.h) * 0.16;
  if (ppu < 1.6) {
    // the cap and its front wall
    Ls.box("skirt", F.two ? T[1] : T[2], k.x, k.y, k.w, k.h, r);
    if (!F.two) Ls.box("top", T[1], k.x, k.y, k.w, k.h * (0.82 - stand * 0.02), r);
    return;
  }
  // sculpted: the skirt (side and front walls), the top face set up and to
  // the left with its lit edge, and the legend on the top face
  const front = k.h * (0.18 + stand * 0.02), side = k.w > k.h * 1.6 ? k.h * 0.12 : k.w * 0.12;
  const tx = k.x + side * 0.45, ty = k.y + k.h * 0.06, tw = k.w - side * 1.35, th = k.h - front - k.h * 0.06;
  Ls.box("skirt", T[2], k.x, k.y, k.w, k.h, r);
  Ls.box("top", T[1], tx, ty, tw, th, r * 0.8);
  if (F.two) Ls.box("line", t.paper, tx, ty, tw, th, r * 0.8);
  else {
    const e = Math.max(0.35, P * 0.06), rr = Math.max(0, r * 0.8 - e / 2), x = tx + e / 2, y = ty + e / 2;
    Ls.add("lit", `stroke|${T[0]}|${f(e)}`, `M${t1(x)} ${t1(ty + th - r)}V${t1(y + rr)}a${t1(rr)} ${t1(rr)} 0 0 1 ${t1(rr)} ${t1(-rr)}H${t1(tx + tw - r)}`);
  }
  if (o.artisan && k.legend === "esc") { Ls.extra += artisan(o.artisan, { x: tx, y: ty, w: tw, h: th }, t); return; }
  if (o.legends && ppu >= 2 && k.legend) {
    const sym = k.legend.length > 2 || ["tab", "fn", "alt", "win"].includes(k.legend);
    const lh = (/^F\d/.test(k.legend) ? 0.24 : k.legend === "esc" ? 0.2 : sym ? 0.3 : 0.34) * P;
    const col = o.legendColor || F.legend[k.kind] || F.legend.a;
    const L = legendParts(k.legend, tx + Math.min(tw, P * 0.88) / 2, ty + th * 0.48, lh, 0.12);
    if (L) Ls.add("legend", `glyph|${col}|${L.width}`, `<path d="${L.d}" transform="${L.transform}"/>`);
  }
}

/* The rows alone (under 0.4 px a unit): each row one bar on whole
   pixels. rowBars gives them as [x, y, w, h], for the drawing and for the
   checks. */
export function rowBars(keys, ppu) {
  const byRow = {};
  for (const k of keys) (byRow[k.row] ||= []).push(k);
  const rows = Object.values(byRow).sort((p, q) => p[0].y - q[0].y);
  const top = Math.round(rows[0][0].y * ppu), bot = Math.round((rows[rows.length - 1][0].y + rows[rows.length - 1][0].h) * ppu);
  const avail = bot - top;
  // as many rows as fit with a pixel of bar and a pixel of gap each, the
  // top, the bottom and those between spread evenly
  const n = Math.max(2, Math.min(rows.length, Math.floor((avail + 1) / 2)));
  const pick = Array.from({ length: n }, (_, i) => rows[Math.round((i * (rows.length - 1)) / (n - 1))]);
  const step = (avail + 1) / n, hpx = Math.max(1, Math.floor(step - 1));
  return pick.map((ks, i) => {
    const y = top + Math.floor(i * step);
    const x0 = Math.round(ks[0].x * ppu), x1 = Math.round((ks[ks.length - 1].x + ks[ks.length - 1].w) * ppu);
    return [x0 / ppu, y / ppu, (x1 - x0) / ppu, hpx / ppu];
  });
}
const rowsOnly = (keys, F, ppu) => rowBars(keys, ppu).map(([x, y, w, h]) => `<path d="${rect(x, y, w, h, 0)}" fill="${F.a[1]}"/>`).join("");
/* Every key on whole pixels (0.4 to 0.8 px a unit). */
export function snapKeys(keys, ppu) {
  // each edge to a whole pixel, then every gap opened to a pixel at least
  const byRow = {};
  for (const k of keys) (byRow[k.row] ||= []).push(k);
  const rows = Object.values(byRow).sort((p, q) => p[0].y - q[0].y);
  const out = [];
  let lastBottom = -Infinity;
  for (const ks of rows) {
    let y0 = Math.max(Math.round(ks[0].y * ppu), lastBottom + 1);
    const y1 = Math.max(y0 + 1, Math.round((ks[0].y + ks[0].h) * ppu));
    let lastRight = -Infinity;
    const row = [];
    for (const k of ks) {
      const x0 = Math.max(Math.round(k.x * ppu), lastRight + 1);
      const x1 = Math.max(x0 + 1, Math.round((k.x + k.w) * ppu));
      row.push({ ...k, x: x0 / ppu, y: y0 / ppu, w: (x1 - x0) / ppu, h: (y1 - y0) / ppu });
      lastRight = x1;
    }
    out.push(...row);
    lastBottom = y1;
  }
  return out;
}

export { fills };
export function mech(opts = {}) {
  const o = { layout: "60", colorway: "ink", legends: true, artisan: null, stand: 4, ...opts };
  return (ctx, t, ppu) => {
    const F = fills(o.colorway, t);
    const keys = layoutKeys(o.layout);
    const P = LAYOUTS[o.layout].pitch;
    const caseD = path(CASE), notchD = path(NOTCH);
    // the case is kept once and used where it is needed
    const cid = ctx.id();
    ctx.defs.push(`<path id="${cid}" d="${caseD}"/>`);
    const use = (attrs) => `<use href="#${cid}" ${attrs}/>`;
    const clip = (inner) => { const id = ctx.id(); ctx.defs.push(`<clipPath id="${id}">${inner}</clipPath>`); return (body) => `<g clip-path="url(#${id})">${body}</g>`; };
    // inBody: all but the gap under the chin, where the case's top right
    // corner meets the edge of the body
    const inCase = clip(use("")), inBody = clip(`<path d="M0,0 H69.3 V47.4 H96 V96 H0 Z"/>`);
    let s = "";
    // a hair of the theme's paper parts the case from the fur when the
    // case's own color would merge with it
    if (!F.two) s += inBody(use(`fill="none" stroke="${t.paper}" stroke-width="${f(Math.max(1.1 / ppu, 0.9))}" stroke-linejoin="round"`));
    // the case: its body, and drawn with color its lit lip and its front lip
    s += use(`fill="${F.case[1]}"`);
    if (!F.two && ppu >= 0.8) {
      // the lit lip at the top and left, the body, the front lip that deepens
      // with the stand angle
      s += inCase(`${use(`fill="${F.case[0]}"`)}${use(`fill="${F.case[1]}" transform="translate(0.9 0.9)"`)}<path d="M0,${f(73.56 - 0.9 - (o.stand || 0) * 0.17)} H96 V96 H0 Z" fill="${F.case[2]}"/>`);
      // the plate: a recess under the keys, in the case's shade
      const rowsOf = {};
      for (const k of keys) (rowsOf[k.row] ||= []).push(k);
      s += `<g fill="${F.plate}">${Object.values(rowsOf).map((r) => { const a = r[0], z = r[r.length - 1]; return `<rect x="${t1(a.x - 0.6)}" y="${t1(a.y - 0.6)}" width="${t1(z.x + z.w - a.x + 1.2)}" height="${t1(a.h + 1.2)}" rx=".6"/>`; }).join("")}</g>`;
    }
    // the G's bar: the fur showing through
    // (its hair of paper only where it crosses the case, so the bar runs on
    // into the fur as the G's bar does)
    s += (!F.two ? inCase(`<path d="${notchD}" fill="none" stroke="${t.paper}" stroke-width="${f(Math.max(1.1 / ppu, 0.9))}"/>`) : "") + `<path d="${notchD}" fill="${t.ink}"/>`;
    if (ppu < 0.4) return s + rowsOnly(keys, F, ppu);
    const handsSvg = () => (o.hands === false ? "" : hands(ctx, t, ppu, inCase));
    let ks = keys;
    if (ppu < 0.8) ks = snapKeys(keys, ppu);
    const co = { P, stand: o.stand, legends: o.legends, legendColor: o.legendColor, artisan: o.artisan };
    const Ls = new Layers();
    for (const k of ks) cap(k, F, co, t, ppu, Ls);
    return s + Ls.svg() + handsSvg();
  };
}

/* The hands on the keys (hand.mjs): the left comes in from the left side
   onto Shift and Ctrl, the right from the right onto the bottom row; each
   wrist runs off the case into the fur. The paper keyline that parts a
   hand from the keys is kept inside the case, so it never cuts the arm
   from the body. */
export const HAND_PLACES = {
  left: { at: [31.2, 63.4], turn: -62, scale: 0.54 },
  right: { at: [64.4, 64.2], turn: 66, scale: 0.54 },
};
export function hands(ctx, t, ppu, inCase = (b) => ctx.inside(path(CASE), b)) {
  const scale = HAND_PLACES.left.scale, hp = ppu * scale;
  const sid = ctx.id(), did = ctx.id();
  const shapes = hand(t, { ppu: hp, keys: false, wrist: 18, keyline: "shapes", creases: false });
  const details = hand(t, { ppu: hp, keys: false, wrist: 18, keyline: "details", creases: false });
  const key = hp < 1.6 ? 1.1 / hp : 0.8;
  ctx.defs.push(`<g id="${sid}">${shapes}</g><g id="${did}">${details}</g>`);
  const line = `<use href="#${sid}" fill="${t.paper}" stroke="${t.paper}" stroke-width="${f(key * 2)}" stroke-linejoin="round"/>`;
  const body = `<use href="#${sid}" fill="${t.ink}"/><use href="#${did}"/>`;
  // the hands stay above the gap between the legs
  const cl = ctx.id();
  ctx.defs.push(`<clipPath id="${cl}"><path d="M0,0 H96 V76.4 H0 Z"/></clipPath>`);
  let s = "";
  for (const side of ["left", "right"]) {
    const { at, turn } = HAND_PLACES[side];
    const flip = side === "right" ? " scale(-1 1)" : "";
    const g = `translate(${at[0]} ${at[1]}) rotate(${turn})${flip} scale(${scale}) translate(-11.5 -10)`;
    s += inCase(`<g transform="${g}">${line}</g>`) + `<g transform="${g}">${body}</g>`;
  }
  return `<g clip-path="url(#${cl})">${s}</g>`;
}

/* ===================================================================
   The G board (the owner, November 28, 2026: "keep today's G board but
   improve it so it looks better (same shape though)"). Today's G exactly:
   the same case outline, the same notch and bar, the same ten keys in
   the same four rows (four keys; a wide key and one; a wide key and one;
   one key and the long bar). Only the drawing improves:

   - every key moved to an even grid (one pitch, one gap, the long keys'
     ends on the grid), so the gaps are even and the corners crisp;
   - each keycap a made thing: in the logo's two values, an ink cap with a
     paper hairline where its top face meets its skirt, the face set up
     and to the left (the light's side); with a colorway, the skirt, the
     face and its lit edge in the colorway's tones;
   - legends (a person's picture only, from 192 px) and an artisan key on
     the top left key;
   - the reduction: at 48 px and below every key is flat, on whole pixels,
     a pixel apart where the size allows, as today.

   gboard(options) returns a drawing function (ctx, theme, ppu). Options:
   colorway (a COLORWAYS id or colors; "ink", the default, is the logo),
   legends (false by default: the logo has none), artisan, stand. */

/* Today's keys on an even grid: the columns at 30.33 + n * 7.78 (today's
   35 px pitch), rows at 38.67 + n * 7.78, keys 5.33 square (today's
   24 px), long keys ending on the grid. */
const GP = 7.78, GK = 5.33, GX = 30.33, GY = 38.67;
const cellX = (c) => GX + c * GP;
export const G_KEYS = [
  { c: 0, r: 0, span: 1, legend: "esc", kind: "x" }, { c: 1, r: 0, span: 1, legend: "1" }, { c: 2, r: 0, span: 1, legend: "2" }, { c: 3, r: 0, span: 1, legend: "3" },
  { c: 0, r: 1, w: 8.44, legend: "tab", kind: "m" }, { c: 1.43, r: 1, span: 1, legend: "Q" },
  { c: 0, r: 2, w: 12.67, legend: "shift", kind: "m" }, { c: 2, r: 2, w: 7.11, legend: "Z" },
  { c: 0, r: 3, span: 1, legend: "ctrl", kind: "m" }, { c: 1, r: 3, w: 26.44, legend: "", kind: "s" },
].map((k) => ({ x: +cellX(k.c).toFixed(2), y: +(GY + k.r * GP).toFixed(2), w: k.w || GK, h: GK, legend: k.legend, kind: k.kind || "a", row: k.r }));

export function gboard(opts = {}) {
  const o = { colorway: "ink", legends: false, artisan: null, stand: 4, ...opts };
  return (ctx, t, ppu) => {
    const F = fills(o.colorway, t);
    const caseD = path(CASE), notchD = path(NOTCH);
    let s = "";
    // a hair of paper parts a colored case from the fur, kept inside the
    // body (not in the gap under the chin)
    if (!F.two) s += ctx.inside("M0,0 H69.3 V47.4 H96 V96 H0 Z", `<path d="${caseD}" fill="none" stroke="${t.paper}" stroke-width="${f(Math.max(0.9, 1.4 / ppu))}" stroke-linejoin="round"/>`);
    s += `<path d="${caseD}" fill="${F.case[1]}"/>`;
    if (!F.two && ppu >= 0.8) s += ctx.inside(caseD, `<path d="M0,${f(73.56 - 0.9 - o.stand * 0.17)} H96 V96 H0 Z" fill="${F.case[2]}"/>`);
    s += `<path d="${notchD}" fill="${t.ink}"/>`;
    const T = (k) => F[k.kind] || F.a;
    if (ppu < 0.4) {
      // the rows, as many as fit with a pixel between (32 px and below)
      return s + rowBars(G_KEYS, ppu).map(([x, y, w, h]) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${F.a[1]}"/>`).join("");
    }
    if (ppu < 0.8) {
      // flat, on whole pixels, a pixel apart
      const snap = (v) => Math.round(v * ppu) / ppu, one = 1 / ppu;
      for (const k of G_KEYS) {
        const x0 = snap(k.x), y0 = snap(k.y), x1 = Math.max(x0 + one, snap(k.x + k.w)), y1 = Math.max(y0 + one, snap(k.y + k.h));
        s += `<rect x="${f(x0)}" y="${f(y0)}" width="${f(x1 - x0)}" height="${f(y1 - y0)}" fill="${T(k)[1]}"/>`;
      }
      return s;
    }
    const r = 0.67, edge = Math.max(0.28, 0.75 / ppu);
    for (const k of G_KEYS) {
      const [hi, base, lo] = T(k);
      const front = k.h * (0.16 + o.stand * 0.012), side = Math.min(k.w, k.h) * 0.1;
      const tx = k.x + side * 0.5, ty = k.y + k.h * 0.05, tw = k.w - side * 1.5, th = k.h - front - k.h * 0.05;
      if (F.two) {
        // two values: the ink cap, and a paper hairline round its top face
        s += `<rect x="${f(k.x)}" y="${f(k.y)}" width="${f(k.w)}" height="${f(k.h)}" rx="${r}" fill="${base}"/>`;
        if (ppu >= 1.6) s += `<rect x="${f(tx)}" y="${f(ty)}" width="${f(tw)}" height="${f(th)}" rx="${f(r * 0.8)}" fill="none" stroke="${t.paper}" stroke-width="${f(edge)}"/>`;
      } else {
        s += `<rect x="${f(k.x)}" y="${f(k.y)}" width="${f(k.w)}" height="${f(k.h)}" rx="${r}" fill="${lo}"/><rect x="${f(tx)}" y="${f(ty)}" width="${f(tw)}" height="${f(th)}" rx="${f(r * 0.8)}" fill="${base}"/>`;
        if (ppu >= 1.6) s += `<path d="M${f(tx + 0.25)},${f(ty + th - r)} V${f(ty + r)} A${f(r - 0.25)},${f(r - 0.25)} 0 0 1 ${f(tx + r)},${f(ty + 0.25)} H${f(tx + tw - r)}" fill="none" stroke="${hi}" stroke-width=".4" stroke-linecap="round"/>`;
      }
      if (o.artisan && k.legend === "esc" && ppu >= 1.6) s += gArtisan(o.artisan, { x: tx, y: ty, w: tw, h: th }, t);
      else if (o.legends && ppu >= 2 && k.legend) {
        const L = legendParts(k.legend, tx + Math.min(tw, GK) / 2, ty + th * 0.5, (k.legend.length > 1 ? 0.34 : 0.42) * GK, 0.12);
        const col = F.legend[k.kind] || F.legend.a;
        if (L) s += `<path d="${L.d}" transform="${L.transform}" fill="none" stroke="${col}" stroke-width="${L.width}" stroke-linecap="round" stroke-linejoin="round"/>`;
      }
    }
    return s;
  };
}

/* ===================================================================
   Today's G board, corrected (the owner, November 28, 2026: "I prefer
   the old G board actually, just move the key left a bit so they aren't
   outside of the keyboard itself"). Today's drawing exactly: the paper
   case, the ink notch and bar, today's ten flat ink keys with 3 px
   corners; one change: the keys move left so each sits fully inside the
   case. Measured on today's 512 drawing, key 4 (top right) cleared the
   G's curve by 2.5 px and key 8 (third row, right) ran 5 px into the G's
   bar. The block moves left 17 px, which makes every margin even: 11 px
   from the case's left edge, from key 4 to the curve and to the bar, the
   same as the gap between keys. Key 8 moves 2 px more, so its gap to its
   neighbor is 11 px too, and it clears the bar.
   =================================================================== */
export const G_SHIFT = 17 * 2 / 9, G_SHIFT8 = 2 * 2 / 9;   // in units of the 96 grid
export const FIXED_KEYS = KEYS.map(([x, y, w, h], i) => [+(x - G_SHIFT - (i === 7 ? G_SHIFT8 : 0)).toFixed(2), y, w, h]);
/* At 16 to 32 px, the small sizes' keys on whole pixels (phase0/small.mjs)
   moved left by the same amount, rounded to whole pixels. */
export function fixedSmall(size, snapped) {
  if (!snapped) return null;
  // at 16 px a whole pixel's move would push the left keys over the case's
  // edge: the keys stay, and the one top key that crossed the curve goes
  if (size <= 16) return snapped.filter((_, i) => i !== 2);
  const px = Math.max(1, Math.round(G_SHIFT * size / 96)), unit = 96 / size;
  return snapped.map(([x, y, w, h]) => [x - px * unit, y, w, h]);
}
export function todayG(opts = {}) {
  // bar: "smooth" (the G with its crossbar cut in, rounded) or "today"
  const o = { colorway: "ink", fixed: true, bar: "smooth", ...opts };
  return (ctx, t, ppu) => {
    const F = fills(o.colorway, t);
    const caseD = o.bar === "smooth" ? G_CASE_D : path(CASE);
    let s = "";
    if (!F.two) s += ctx.inside("M0,0 H69.3 V47.4 H96 V96 H0 Z", `<path d="${caseD}" fill="none" stroke="${t.paper}" stroke-width="${f(Math.max(0.9, 1.4 / ppu))}" stroke-linejoin="round"/>`);
    s += `<path d="${caseD}" fill="${F.case[1]}"/>` + (o.bar === "smooth" ? "" : `<path d="${path(NOTCH)}" fill="${t.ink}"/>`);
    const size = Math.round(ppu * 96);
    const small = o.smallKeys ? o.smallKeys(size) : null;
    const keys = small || (o.fixed ? FIXED_KEYS : KEYS);
    const kinds = keys.length === 10 ? ["x", "a", "a", "a", "m", "a", "m", "a", "m", "s"] : keys.map(() => "a");
    keys.forEach(([x, y, w, h], i) => { s += `<path d="${rect(x, y, w, h, small ? 0 : 0.67)}" fill="${(F[kinds[i]] || F.a)[1]}"/>`; });
    return s;
  };
}

/* ===================================================================
   The G's bar, smoothed (the owner, November 28, 2026: the bar is "too
   square and doesn't look right, let's smooth that out"). Today the case
   is one shape and the bar a black box laid over it, which leaves a
   squared joint where the G's curve comes down onto the bar and a square
   corner where the case's right edge meets the bar's underside. Now the
   case is one shape with the bar cut into it, as a letter G's crossbar:
   the curve rounds into the bar's top (a 7 px fillet), the bar's inner
   end has round corners like a key's (5 px), and its underside runs into
   the case's right edge round a 10 px corner. Same position and size; the
   fur shows through it as before. Drawn on today's 512 grid, mapped to
   ours.
   =================================================================== */
const G512 = [
  ["M", 149, 202], ["C", 149, 192.6, 156.6, 185, 166, 185], ["H", 250], ["C", 289, 186, 323.5, 215, 323.5, 242],
  ["Q", 323.5, 249, 316.5, 249], ["H", 269], ["A", 5, 0, 0, 264, 254], ["V", 284], ["A", 5, 0, 0, 269, 289],
  ["H", 349], ["A", 10, 0, 1, 359, 299], ["V", 354], ["C", 359, 363.4, 351.4, 371, 342, 371], ["H", 166],
  ["C", 156.6, 371, 149, 363.4, 149, 354], ["Z"],
];
const mx = (x) => +((x - 40.5) * 2 / 9).toFixed(3), my = (y) => +((y - 40) * 2 / 9).toFixed(3), mr = (r) => +(r * 2 / 9).toFixed(3);
export const G_CASE_512 = G512.map(([c, ...v]) => (c === "A" ? `A${v[0]},${v[0]} 0 ${v[1]} ${v[2]} ${v[3]},${v[4]}` : c + v.join(","))).join(" ");
export const G_CASE_D = G512.map(([c, ...v]) => {
  if (c === "H") return `H${mx(v[0])}`;
  if (c === "V") return `V${my(v[0])}`;
  if (c === "A") return `A${mr(v[0])},${mr(v[0])} 0 ${v[1]} ${v[2]} ${mx(v[3])},${my(v[4])}`;
  if (c === "Z") return "Z";
  return c + v.map((n, i) => (i % 2 ? my(n) : mx(n))).join(",");
}).join(" ");
