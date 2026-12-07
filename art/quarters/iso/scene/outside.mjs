/* The Bungalow from outside, for the Field kind: the house (room.mjs, outside mode) on a plot of ground cut
   like a diorama, with a garden bed, a path to the door, a picket fence and a hedge, two porch lights, a
   flag, a chimney with smoke, trees, bushes, rocks and grass from the nature kit, in four seasons and rain.

   World: x east, y south, z up; the camera is view 0, so the east wall (the door, the front window) and the
   south wall face us. The stove pipe of the inside comes out of the south wall near x = 0.8: the chimney is
   there. Nothing here edits the kit: a fix the kit should own is listed in NOTES.md. */

import { box, cyl } from "../kit.mjs";
import { buildRoom } from "../room.mjs";
import * as N from "../nature.mjs";
import { HERO } from "../hero.mjs";
import { renderer, sorted, leaves, bbOf } from "./lib.mjs";
import { outsideThings } from "../outside-things.mjs";

const VIEW = 0, W = 5, D = 4;
export const SEASONS = ["spring", "summer", "autumn", "winter", "rain"];
const GROUND = { x0: -8.9, y0: -1.6, x1: 10.2, y1: 8.2 };
const DOOR = { x: 5.25, y0: 0.7, y1: 1.7 }, CHIM = { x: 0.62, y: 4.6 };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* a picket fence run from (x0, y0) to (x1, y1) (one axis), as short segments so the painter's sort holds */
function fenceRun(x0, y0, x1, y1, mat = "cream") {
  const out = [], ax = x1 !== x0 ? "x" : "y", L = ax === "x" ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(Math.abs(L) / 1));
  for (let i = 0; i < n; i++) {
    const a = (ax === "x" ? x0 : y0) + (L * i) / n, b = (ax === "x" ? x0 : y0) + (L * (i + 1)) / n, lo = Math.min(a, b), hi = Math.max(a, b), it = [];
    const P = (s, w, h, z = 0) => (ax === "x" ? box(s - w / 2, y0 - w / 2, z, w, w, h, mat) : box(x0 - w / 2, s - w / 2, z, w, w, h, mat));
    it.push(P(lo, 0.12, 0.86));
    for (let s = lo + 0.17; s < hi - 0.08; s += 0.17) it.push(ax === "x" ? box(s - 0.04, y0 - 0.02, 0, 0.08, 0.04, 0.72, mat) : box(x0 - 0.02, s - 0.04, 0, 0.04, 0.08, 0.72, mat));
    for (const z of [0.18, 0.5]) it.push(ax === "x" ? box(lo, y0 + 0.02, z, hi - lo, 0.04, 0.08, mat) : box(x0 + 0.02, lo, z, 0.04, hi - lo, 0.08, mat));
    if (i === n - 1) it.push(P(hi, 0.12, 0.86));
    out.push({ id: `fence${ax}${Math.round(lo * 10)}`, items: it, bb: bbOf(it) });
  }
  return out;
}

/* a porch light: an iron bracket and a lamp box on the east wall; the glass is lit (porch on) or dark */
function porchLight(y) {
  const z = 1.72, x = DOOR.x;
  const it = [box(x, y - 0.03, z + 0.34, 0.16, 0.06, 0.05, "iron"), box(x + 0.06, y - 0.1, z + 0.38, 0.2, 0.2, 0.06, "iron"),
    box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--sx-bulb-hi)", "var(--sx-bulb)", "var(--sx-warm)"]),
    box(x + 0.07, y - 0.09, z, 0.18, 0.18, 0.06, "iron")];
  it[2].polys.forEach((p) => (p.cls = "on-porch"));
  const off = box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--vb-glass-hi)", "var(--vb-glass)", "var(--vb-glass-lo)"]);
  off.polys.forEach((p) => (p.cls = "off-porch"));
  it.splice(3, 0, off);
  return { id: "porch" + Math.round(y * 10), items: it, bb: bbOf(it), wall: true };
}

/* a bare tree for winter, drawn as strokes from its ground point (screen), with snow along the upper sides */
function bareTree(ax, ay, k, seed) {
  let s = "", snow = "";
  const br = (x, y, len, ang, w, d) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    s += `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + x2) / 2 + Math.sin(ang) * len * 0.12).toFixed(1)} ${((y + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d < 3 && Math.cos(ang) !== 0) snow += `M${(x + (x2 - x) * 0.2).toFixed(1)} ${(y + (y2 - y) * 0.2 - w * 0.5).toFixed(1)}L${(x + (x2 - x) * 0.8).toFixed(1)} ${(y + (y2 - y) * 0.8 - w * 0.45).toFixed(1)}`;
    if (d >= 4) return;
    const n = d === 0 ? 3 : 2;
    for (let i = 0; i < n; i++) { const r = hash(seed + d * 7 + i * 13 + len); br(x2, y2, len * (0.62 + r * 0.12), ang + (i - (n - 1) / 2) * (0.62 + r * 0.25), w * 0.62, d + 1); }
  };
  br(ax, ay, 30 * k, -Math.PI / 2, 7 * k, 0);
  return `<path d="${s}" fill="none" stroke="var(--vb-line)" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round"/><path d="${s}" fill="none" stroke="var(--vb-wood-lo)" stroke-width="${(3.2 * k).toFixed(1)}" stroke-linecap="round"/><path d="${snow}" fill="none" stroke="var(--vb-snow-hi)" stroke-width="${(2.2 * k).toFixed(1)}" stroke-linecap="round"/>`;
}

export function buildOutside({ S = 40, season = "summer", pre = "o", things = [] } = {}) {
  const R = renderer({ view: VIEW, S, W, D, pre }), sc = { W, D, S, ox: 0, oy: 0 }, nodes = [], flats = [];
  const winter = season === "winter", rain = season === "rain";
  GROW = (x, y) => R.path([[x, y]], false);
  const add = (node, o = {}) => { nodes.push({ node, ...o }); return node; };

  /* the house */
  const room = buildRoom("bungalow", { view: VIEW, mode: "outside" });
  const houseItems = [...room.solids];
  if (winter) for (const s of leaves(houseItems)) for (const p of s.polys || []) if (p.mat === "clay" && p.n[2] > 0.2) { p.mat = "snow"; p.lines = null; }
  // the chimney: a brick stack against the south wall, through the eave, with a cap
  const ch = [box(CHIM.x - 0.3, CHIM.y, 0, 0.6, 0.46, 4.55, "brick", { courses: [0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2] }), box(CHIM.x - 0.36, CHIM.y - 0.06, 4.55, 0.72, 0.58, 0.12, "stone"), box(CHIM.x - 0.12, 4.25, 2.0, 0.24, 0.36, 0.24, "iron")];
  if (winter) ch.push(box(CHIM.x - 0.34, CHIM.y - 0.04, 4.67, 0.68, 0.54, 0.05, "snow"));
  houseItems.push(...ch, porchLight(DOOR.y0 - 0.24), porchLight(DOOR.y1 + 0.24));
  // lit windows at dusk and night: a warm room seen through the glass (a gradient, the sash, a curtain edge)
  const wins = [{ face: "x", c: 5.255, a0: 2.3, a1: 3.5 }, { face: "y", c: 4.255, a0: -2.35, a1: -1.15 }, { face: "y", c: 4.255, a0: 3.3, a1: 4.5 }];
  const house = { id: "house", items: houseItems, bb: bbOf(houseItems) };
  add(house, { shadow: "house" });

  /* the ground: grass (or snow) over a band of soil, cut square */
  const g = GROUND, gm = winter ? "snow" : "grass";
  const ground = { id: "ground", items: [box(g.x0, g.y0, -0.62, g.x1 - g.x0, g.y1 - g.y0, 0.46, "dirt", { courses: [0.3] }), box(g.x0, g.y0, -0.16, g.x1 - g.x0, g.y1 - g.y0, 0.16, gm)], bb: [g.x0, g.y0, -0.62, g.x1, g.y1, 0] };

  /* the path from the gate to the door, and the stepping stones by the garden */
  const N_ = (fn, x, y, size, o = {}) => fn(x, y, size, VIEW, { scene: sc, noShadow: true, ...o });
  if (!winter) flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg);
  else flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg.replace(/var\(--vb-dirt(-hi|-lo)?\)/g, (m, t) => `var(--vb-snow${t === "-hi" ? "" : "-lo"})`));
  flats.push(N_(N.steppingStones, 6.2, 3.1, 0.9, { axis: "y", n: 3, len: 1.4, seed: 2 }).svg);
  // a doormat and a step
  add(box(5.25, 0.76, 0, 0.42, 0.88, 0.14, "stone"), { shadow: "foot" });

  /* the garden bed, south of the path, by the door */
  const stage = { spring: 1, summer: 3, autumn: 3, winter: 4, rain: 3 }[season];
  add(HERO.garden.draw(6.5, 3.9, 0, { stage, view: VIEW, W, D }), { shadow: "foot" });

  /* the fence (east, with a gap for the path) and the hedge (south) */
  for (const f of [...fenceRun(9.7, -1.3, 9.7, 0.55), ...fenceRun(9.7, 1.85, 9.7, 7.9), ...fenceRun(5.4, 7.9, 9.7, 7.9)]) add(f, { shadow: "foot" });
  for (let x = -8.4; x < 4.6; x += 2.05) add(raw(N_(N.hedge, x + 1, 7.75, 1, { axis: "x", len: 2, seed: Math.round(x * 3) })), { shadow: "round", pad: 0.1 });

  /* trees and plants by season */
  const tree = (fn, x, y, size, o = {}, shadowR = 0.8) => add(raw(N_(fn, x, y, size, o)), { shadow: "tree", r: shadowR });
  if (season === "winter") {
    for (const [x, y, sd, k] of [[7.9, 5.6, 4, 1.7], [-4.2, 5.9, 9, 2]]) { const [ax, ay] = R.pj(x, y, 0); add({ id: "bare" + sd, bb: [x - 0.3, y - 0.3, 0, x + 0.3, y + 0.3, 2.6], raw: bareTree(ax, ay, k * S / 32, sd) }, { shadow: "tree", r: 0.5 }); }
  } else if (season === "autumn") {
    tree(N.broadleaf, 7.9, 5.6, 2.0, { autumn: true, seed: 4 }, 1.2);
    tree(N.broadleaf, -4.2, 5.9, 2.3, { autumn: true, seed: 9 }, 1.5);
  } else {
    tree(N.fruitTree, 7.9, 5.6, 2.0, { seed: 4, fruit: season === "spring" ? "rose" : "red" }, 1.2);
    tree(N.broadleaf, -4.2, 5.9, 2.3, { seed: 9 }, 1.5);
  }
  tree(N.pine, -8.0, -0.6, 2.4, { snow: winter, seed: 2 }, 0.6);
  tree(N.pine, -1.6, -1.0, 2.1, { snow: winter, seed: 5 }, 0.55);
  tree(N.pine, 8.9, -0.9, 1.9, { snow: winter, seed: 7 }, 0.5);
  if (!winter) {
    if (season === "autumn") tree(N.broadleaf, 1.9, 6.6, 1.3, { seed: 3, autumn: true }, 0.8); else tree(N.birch, 1.9, 6.6, 1.7, { seed: 3 }, 0.7);
    for (const [x, y, sd] of [[3.4, 4.85, 1], [-6.8, 4.8, 2], [5.85, -0.4, 3]]) add(raw(N_(N.bush, x, y, 1.6, { seed: sd, autumn: season === "autumn" })), { shadow: "round", pad: 0.05 });
    for (const [x, y, sd, c] of [[-0.9, 4.75, 1, "rose"], [-2.8, 4.75, 2, "marigold"], [5.65, 2.45, 3, "rose"], [8.6, 3.2, 4, "blue"]]) add(raw(N_(N.flowers, x, y, 1.4, { seed: sd, color: season === "autumn" ? "pumpkin" : c })), { shadow: "small" });
  } else {
    for (const [x, y, sd] of [[3.4, 4.85, 1], [-6.8, 4.8, 2]]) add(raw(N_(N.snowDrift, x, y, 1.1, { seed: sd })), { shadow: "none" });
    add(raw(N_(N.snowDrift, 5.85, -0.4, 1.2, { seed: 5, kind: "rock" })), { shadow: "round", pad: 0.05 });
  }
  add(raw(N_(N.rocks, 4.3, 6.9, 1.5, { seed: 6, snow: winter })), { shadow: "round", pad: 0.05 });
  add(raw(N_(N.stump, -6.2, 6.9, 1.7, { snow: winter, seed: 1 })), { shadow: "round", pad: 0.05 });
  if (!winter) for (let i = 0; i < 9; i++) { const x = g.x0 + 0.6 + hash(i * 3.1) * (g.x1 - g.x0 - 1.2), y = 4.6 + hash(i * 5.7) * (g.y1 - 4.9); if (x > 5 && x < 9.4 && y < 4.8) continue; flats.push(N_(N.grass, x, y, 1.1, { seed: i }).svg); }

  /* the flag on its pole, by the gate */
  const FP = { x: 9.2, y: 2.4 };
  const pole = { id: "pole", items: [cyl(FP.x, FP.y, 0, 0.05, 3.4, "woodDark"), cyl(FP.x, FP.y, 3.4, 0.08, 0.08, "brass")], bb: [FP.x - 0.08, FP.y - 0.08, 0, FP.x + 0.08, FP.y + 0.08, 3.48] };
  pole.items.forEach((q) => (q.bb = [FP.x - 0.08, FP.y - 0.08, q.cyl ? q.cyl.z : 0, FP.x + 0.08, FP.y + 0.08, 3.48]));
  add(pole, { shadow: "round", pad: 0.06 });
  const [fx, fy] = R.pj(FP.x, FP.y, 3.3);

  /* the things a person placed at the Door, the Roof and the Yard (outside-things.mjs); with none, nothing is added */
  const ot = things.length ? outsideThings("bungalow", things, { R, season, pre }) : null;
  if (ot) { for (const q of ot.nodes) add(q.node, q.opt); flats.push(...ot.flats); }
  /* with any of them placed, spring's petals and autumn's fallen leaves are thinned (paintOutside), so the outside stays
     within the page's budget of 1,600 elements */
  const thin = !!(ot && ot.placed.length);

  return { R, nodes, flats, ground, house, wins, season, S, pre, flag: [fx, fy], chimTop: R.pj(CHIM.x, CHIM.y + 0.23, 4.67), porch: [R.pj(DOOR.x, DOOR.y0 - 0.24, 1.9), R.pj(DOOR.x, DOOR.y1 + 0.24, 1.9)], ...(thin ? { thin } : {}) };
}
let GROW = null;
function raw(r) {
  if (GROW) { GROW(r.bbox[0], r.bbox[1]); GROW(r.bbox[2], r.bbox[3]); }
  const cx = (r.bb[0] + r.bb[3]) / 2, cy = (r.bb[1] + r.bb[4]) / 2, hx = Math.min(0.22, (r.bb[3] - r.bb[0]) / 2), hy = Math.min(0.22, (r.bb[4] - r.bb[1]) / 2);
  return { id: r.id + Math.round(r.anchor[0]), sbox: r.bbox, bb: [cx - hx, cy - hy, r.bb[2], cx + hx, cy + hy, r.bb[5]], raw: r.body, sprite: true, wide: r.bb };
}

/* ---- paint -------------------------------------------------------------------------------------------- */
export function paintOutside(o) {
  const { R, nodes, flats, ground, wins, season, S, pre, flag, chimTop, porch } = o, n = R.num;
  const defs = [R.filters()];
  const stop = (of, c, a) => `<stop offset="${of}" style="stop-color:var(--${c});stop-opacity:${a}"/>`;
  defs.push(`<radialGradient id="${pre}gw">${stop(0, "sx-warm", 0.7)}${stop(0.45, "sx-warm", 0.3)}${stop(1, "sx-warm", 0)}</radialGradient>`);
  defs.push(`<linearGradient id="${pre}glass" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  defs.push(`<linearGradient id="${pre}win" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-fire3", 1)}${stop(0.55, "sx-fire2", 1)}${stop(1, "sx-bulb", 1)}</linearGradient>`);

  const gd = R.drawThing(ground, { edge: "var(--vb-line)" });
  let shadows = "";
  for (const q of nodes) {
    const b = q.node.wide || bbOf([q.node]);
    if (q.shadow === "tree") { const r = q.r || 0.7, cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2; shadows += R.footShadow([cx - 0.16, cy - 0.16, 0, cx + 0.16, cy + 0.16, 0], 0, { round: true, cast: 0.02, contactOp: 0.5, castOp: 0 }) + R.footShadow([cx - r, cy - r * 0.8, 0, cx + r, cy + r * 0.8, 0], 0, { round: true, cast: 0.55, contactOp: 0, castOp: 0.22 }); }
    else if (q.shadow === "round") shadows += R.footShadow(b, 0, { round: true, pad: q.pad ?? 0.05 });
    else if (q.shadow === "small") shadows += R.footShadow([b[0] + 0.1, b[1] + 0.1, 0, b[3] - 0.1, b[4] - 0.1, 0], 0, { round: true, cast: 0.08 });
    else if (q.shadow === "foot") shadows += R.footShadow(b, 0, { cast: 0.14 });
    else if (q.shadow === "house") {
      // the house's cast shadow: its footprint pushed away from the light, plus a tight contact band along the walls
      const hb = [-7.75, -0.25, 0, 5.25, 4.25, 0];
      shadows += R.footShadow(hb, 0, { cast: 0.5, castOp: 0.3, contactOp: 0.5, pad: 0.02 });
    }
  }
  // the porch's warm pools on the wall and the ground, at dusk and night or when switched on
  const mL = R.planeMatrix("L", 5.26), mF = R.planeMatrix("floor", 0);
  let pools = "", wallPools = "";
  for (const y of [0.46, 1.94]) wallPools += `<ellipse class="on-porch pool" transform="matrix(${mL.join(" ")})" cx="${y}" cy="1.7" rx="0.9" ry="0.95" fill="url(#${pre}gw)"/>`;
  pools += `<ellipse class="on-porch pool" transform="matrix(${mF.join(" ")})" cx="6.1" cy="1.2" rx="1.5" ry="1.3" fill="url(#${pre}gw)"/>`;
  // lit windows (dusk and night)
  let lit = "";
  for (const w of wins) {
    const z0 = 1.04, z1 = 2.16, i = 0.05, a0 = w.a0 + i, a1 = w.a1 - i;
    const pt = (a, z) => (w.face === "x" ? R.pj(w.c, a, z) : R.pj(a, w.c, z));
    const q = [pt(a0, z1), pt(a1, z1), pt(a1, z0), pt(a0, z0)], d = R.path(q, true, false);
    const am = (a0 + a1) / 2, zm = (z0 + z1) / 2;
    const bars = R.path([pt(am, z0), pt(am, z1)], false, false) + R.path([pt(a0, zm), pt(a1, zm)], false, false);
    const cur = R.path([pt(a0, z1), pt(a0 + 0.22, z1), pt(a0 + 0.12, z0), pt(a0, z0)], true, false);
    const sk = R.path([pt(a0 + (a1 - a0) * 0.25, z1), pt(a0 + (a1 - a0) * 0.55, z1), pt(a0 + (a1 - a0) * 0.2, z0), pt(a0 - (a1 - a0) * 0.1, z0)].map(([x, y]) => [x, y]), true, false);
    lit += `<g class="only-day"><path d="${d}" fill="url(#${pre}glass)"/><path d="${sk}" fill="var(--sx-sheen)" clip-path="url(#${pre}wc${wins.indexOf(w)})"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/></g>`;
    defs.push(`<clipPath id="${pre}wc${wins.indexOf(w)}"><path d="${d}"/></clipPath>`);
    lit += `<g class="not-day"><path d="${d}" fill="url(#${pre}win)"/><path d="${cur}" fill="var(--sx-fire3)" fill-opacity=".8"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/><path d="${d}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.03 * S)}"/></g>`;
  }
  // a window's glow onto the ground in front of it
  lit += `<ellipse class="only-night pool" transform="matrix(${mF.join(" ")})" cx="6.0" cy="2.9" rx="0.9" ry="0.7" fill="url(#${pre}gw)"/><ellipse class="only-night pool" transform="matrix(${mF.join(" ")})" cx="-1.75" cy="4.95" rx="0.8" ry="0.7" fill="url(#${pre}gw)"/>`;

  /* autumn's fallen leaves, on the ground under the trees */
  /* thinned when things are placed outside: one leaf or petal in three is drawn */
  const keep = (i) => !o.thin || i % 3 === 0;
  let fallen = "";
  if (season === "autumn") {
    const cols = ["sx-leafA", "sx-leafB", "sx-leafC"];
    for (const [cx, cy, rr, m] of [[7.9, 5.6, 1.7, 60], [-4.2, 5.9, 2.0, 70], [1.9, 6.6, 1.0, 24], [7.2, 1.6, 1.2, 12]]) for (let i = 0; i < m; i++) {
      if (!keep(i)) continue;
      const a = hash(i * 2.3 + cx) * 6.283, r = Math.sqrt(hash(i * 4.1 + cy)) * rr, [x, y] = R.pj(cx + Math.cos(a) * r + 0.3, cy + Math.sin(a) * r * 0.8, 0), rot = Math.round(hash(i) * 180);
      fallen += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.1 * S)}" ry="${n(0.05 * S)}" transform="rotate(${rot} ${n(x)} ${n(y)})" fill="var(--${cols[i % 3]})" stroke="var(--sx-edge)" stroke-opacity=".5" stroke-width=".6"/>`;
    }
  }
  /* spring's blossom: extra petals on the fruit tree and a few on the grass */
  let petals = "";
  if (season === "spring") {
    const t = nodes.find((q) => q.node.id && q.node.id.startsWith("fruitTree"));
    if (t) { const bx = t.node.sbox, cx = (bx[0] + bx[2]) / 2, cy = bx[1] + (bx[3] - bx[1]) * 0.32, rx = (bx[2] - bx[0]) * 0.4, ry = (bx[3] - bx[1]) * 0.26; for (let i = 0; i < 90; i++) { if (!keep(i)) continue; const a = hash(i * 1.7) * 6.283, r = Math.sqrt(hash(i * 3.3)); const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry; petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.075 * S)}" fill="var(--sx-blossom)" stroke="var(--sx-edge)" stroke-opacity=".45" stroke-width=".6"/><circle cx="${n(x - 0.015 * S)}" cy="${n(y - 0.015 * S)}" r="${n(0.028 * S)}" fill="var(--sx-blossom-hi)"/>`; } }
    for (let i = 0; i < 24; i++) { if (!keep(i)) continue; const [x, y] = R.pj(7.9 + (hash(i * 9.1) - 0.3) * 2.4, 5.6 + (hash(i * 7.7) - 0.5) * 2, 0); petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.03 * S)}" fill="var(--sx-blossom)"/>`; }
  }

  /* things in the painter's order */
  const order = sorted(nodes.map((q) => q.node), R.view, R.W, R.D);
  let things = "";
  for (const node of order) {
    const q = nodes.find((x) => x.node === node);
    const d = R.drawThing(node, { under: !node.sprite && !node.raw, edge: node.id === "house" ? "var(--vb-line)" : undefined });
    let extra = "";
    if (node.id === "house") extra = lit + wallPools + (season === "rain" ? wet(R, node, pre, defs) : "");
    if (node.id === "fruitTree" + Math.round(R.pj(7.9, 5.6, 0)[0])) extra = petals;
    things += `<g data-id="${node.id}">${d.svg}${extra}</g>`;
  }
  /* weather over everything: rain streaks and a wet sheen; snow flakes in winter */
  let weather = "";
  const B = R.B, pad = 0.25 * S;
  const vb = [B.x0 - pad, B.y0 - pad - 1.6 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 1.6 * S].map((v) => Math.round(v));
  defs.push(`<radialGradient id="${pre}rm"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${pre}rmask"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#${pre}rm)"/></mask>`);
  if (season === "rain") {
    let st = "";
    for (let i = 0; i < 320; i++) { const x = vb[0] + hash(i * 1.37) * vb[2], y = vb[1] + hash(i * 2.71) * vb[3], l = (0.35 + hash(i * 5.1) * 0.35) * S; st += `M${n(x)} ${n(y)}l${n(-l * 0.22)} ${n(l)}`; }
    weather += `<g class="rain" mask="url(#${pre}rmask)"><path d="${st}" stroke="var(--sx-rain)" stroke-width="${n(0.035 * S)}" stroke-linecap="round" opacity=".75"/></g>`;
    // puddles on the path and the wet sheen along it
    let pud = "";
    for (const [x, y, r] of [[6.4, 1.3, 0.34], [7.9, 1.05, 0.26], [8.9, 1.35, 0.3]]) pud += `<ellipse transform="matrix(${mF.join(" ")})" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="var(--vb-water)" stroke="var(--vb-water-lo)" stroke-width=".02"/><ellipse transform="matrix(${mF.join(" ")})" cx="${x - r * 0.25}" cy="${y - r * 0.18}" rx="${r * 0.45}" ry="${r * 0.12}" fill="var(--sx-sheen)"/>`;
    flats.push(pud);
  }
  if (season === "winter") {
    let fl = ""; for (let i = 0; i < 70; i++) { const x = vb[0] + hash(i * 3.7) * vb[2], y = vb[1] + hash(i * 6.1) * vb[3] * 0.85; fl += `<circle cx="${n(x)}" cy="${n(y)}" r="${n((0.03 + hash(i) * 0.03) * S)}"/>`; }
    weather += `<g class="snowfall" mask="url(#${pre}rmask)" fill="var(--vb-snow-hi)" stroke="var(--vb-line)" stroke-width=".5">${fl}</g>`;
  }
  const smoke = N.smoke(chimTop[0], chimTop[1] - 2, 1.3, VIEW, { S, seed: 3, puffs: 5, noShadow: true });
  const flagSvg = flagAt(flag[0], flag[1], S);
  const body = `<defs>${defs.join("")}</defs><g class="l-ground">${gd.svg}</g><g class="l-flat">${fallen}${flats.join("")}</g><g class="l-pools">${pools}</g><g class="l-shadows">${shadows}</g>`
    + `<g class="l-things">${things}</g><g class="smoke" data-at="${n(chimTop[0])} ${n(chimTop[1])}">${smoke.body}</g><g class="flag" data-at="${n(flag[0])} ${n(flag[1])}">${flagSvg}</g><g class="l-weather">${weather}</g>`;
  return { body, vb };
}
/* rain on the roof: a wet sheen in long diagonal glints over every roof slope that faces up */
function wet(R, house, pre, defs) {
  const w = Math.round(R.S * 0.7);
  defs.push(`<pattern id="${pre}wet" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="${w}" height="${Math.max(1.5, w * 0.08)}" style="fill:var(--sx-wet)" fill-opacity=".42"/><rect y="${w * 0.5}" width="${w * 0.6}" height="${Math.max(1, w * 0.04)}" style="fill:var(--sx-wet)" fill-opacity=".3"/></pattern>`);
  let d = "";
  for (const s of leaves([house])) for (const p of s.polys || []) { const l = Math.hypot(...p.n), z = p.n[2] / l; if (z > 0.2 && z < 0.99 && (p.n[0] + p.n[1] + p.n[2]) > 0) d += R.wpath(p.pts); }
  return `<path class="wet" d="${d}" fill="url(#${pre}wet)"/>`;
}
/* the flag: the red of the bandana, two tones, flying to the right of the pole top */
export function flagAt(x, y, S, ph = 0) {
  const L = 0.95 * S, H = 0.55 * S, w = (t) => Math.sin(t * 3.2 + ph) * 0.07 * S * t;
  const top = [], bot = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; top.push([x + L * t, y - H + w(t) + t * 0.06 * S]); bot.push([x + L * t * 0.97, y + w(t) + t * 0.02 * S]); }
  const d = `M${[...top, ...bot.reverse()].map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;
  const band = `M${top.slice(0, 9).map((p) => [p[0], p[1] + H * 0.36].map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  return `<path class="flag-cloth" d="${d}" fill="var(--sx-flag)" stroke="var(--sx-edge)" stroke-width="${(0.04 * S).toFixed(1)}" stroke-linejoin="round"/><path class="flag-band" d="${band}" fill="none" stroke="var(--sx-flag-lo)" stroke-width="${(0.09 * S).toFixed(1)}"/>`;
}
