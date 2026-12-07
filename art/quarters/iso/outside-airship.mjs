/* The Airship from outside, in isometric (design batch D22).

   Five steps, each adding to the one before. The setting is a small sky island of grass and rock above a bank
   of cloud, with a mooring mast; the craft is held at the island by its gondola on a cradle and by a rope to the
   mast, so nothing floats in the drawing.
     1 Kite balloon    a long kite balloon with tail fins over a wicker basket (a small door), a winch, sandbags
     2 Basket balloon  a round balloon in red and cream bands over a bigger basket, a burner, a mooring post
     3 Blimp           a long envelope over a gondola with windows, a door and steps, tail fins, a mooring mast
     4 Airship         a longer envelope in bands, a two-deck gondola, engine pods with propellers, cross fins
     5 Sky station     + a mooring tower with a lamp, a dish and a deck, a crane with crates;
                       at night the tower lamp throws a soft beam
   World: x east, y south, z up; 12 by 8. The craft lies along x at y 3.4; the gondola's door faces south.
   The places: sc.places.door (its z is the gondola's floor), .roof, .yard (4 by 3 on its own grid), .flag. */

import { box, group, N, V, prism, archPts, fb, windowAt, winL, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, render, hash, lathe, WIN, ball, puff, beam, spindle, extrude } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Airship";
const winterOf = (sc) => sc.o.season === "winter";
const CY = 3.4, SEA = -0.55;

function ground(sc) {
  sc.floor.push(box(0, 0, -1.2, W, D, 0.65, "cream", { courses: [-0.95], lineMat: "cream", id: "bank" }));
  sc.floor.push(box(1.0, 1.0, -1.2, 10, 6, 1.2, "stone", { courses: [-0.8, -0.4], lineMat: "stone", id: "isle" }), box(1.0, 1.0, 0, 10, 6, 0.03, groundTop(sc, "grass"), { id: "turf" }));
  // billows of cloud standing on the bank round the island's foot, and a few blue gaps of sky
  const pf = [];
  for (let x = 0.9; x < 11.2; x += 1.4) { pf.push([x, 7.45, 0.9 + (pf.length % 3) * 0.05]); if (pf.length % 2) pf.push([x + 0.7, 0.55, 0.9]); }
  for (let y = 1.6; y < 7.0; y += 1.8) { pf.push([11.4, y, 0.9]); pf.push([0.62, y, 0.9]); }
  pf.forEach(([x, y, s], i) => sc.solids.push(puff(x, y, SEA, s, "pf" + i)));
}
function doorAtZ(sc, c, a0, a1, z0, h, leaf = "woodDark", id = "door") {
  const j = 0.07, out = [];
  out.push(fb("S", c, a0 - j, a0, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a1, a1 + j, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a0 - j, a1 + j, z0 + h, z0 + h + j, 0, 0.1, "woodDark"));
  out.push(fb("S", c, a0, a1, z0, z0 + h, 0, 0.05, leaf, { boards: 0.17, lineMat: leaf }), fb("S", c, a1 - 0.17, a1 - 0.11, z0 + h * 0.45, z0 + h * 0.45 + 0.06, 0.05, 0.1, "brass"));
  sc.places.door = { face: "S", x: (a0 + a1) / 2, y: c, w: a1 - a0, h, z: z0 };
  return out;
}
const rope = (x, y, z0, z1, id) => box(x - 0.025, y - 0.025, z0, 0.05, 0.05, z1 - z0, "rope", { id, shadow: false });
function sandbags(sc, pts) { sc.solids.push(group(pts.map(([x, y], i) => box(x, y, 0, 0.34, 0.2, 0.16, "cloth", { id: "sb" + i })), { id: "sandbags" })); }

/* fins at a spindle's tail: a vertical fin and a horizontal pair */
function fins(sc, x, cy, cz, r, len, id) {
  const S = sc.solids;
  S.push(prism("y", [[x - len, cz + r * 0.4], [x + 0.1, cz + r * 0.4], [x + 0.08, cz + r * 1.55], [x - len * 0.55, cz + r * 1.55]].map(([a, z]) => [a, z]), cy - 0.03, 0.06, "red", { id: id + "v" }));
  S.push(prism("y", [[x - len, cz - r * 0.4], [x + 0.1, cz - r * 0.4], [x + 0.08, cz - r * 1.5], [x - len * 0.55, cz - r * 1.5]], cy - 0.03, 0.06, "red", { id: id + "d" }));
  S.push(extrude([[x - len, cy - r * 0.2], [x + 0.1, cy - r * 0.2], [x + 0.08, cy - r * 1.6], [x - len * 0.55, cy - r * 1.6]], cz - 0.03, cz + 0.03, "cream", { id: id + "hs" }), extrude([[x - len, cy + r * 0.2], [x + 0.1, cy + r * 0.2], [x + 0.08, cy + r * 1.6], [x - len * 0.55, cy + r * 1.6]], cz - 0.03, cz + 0.03, "cream", { id: id + "hn" }));
}
function gondola(sc, x0, x1, z0, h, decks, id) {
  const S = sc.solids, y0 = CY - 0.5, y1 = CY + 0.5;
  S.push(box(x0, y0, z0, x1 - x0, y1 - y0, h + 0.12, "wood", { boards: 0.3, lineMat: "woodDark", id: id + "b" }));
  if (decks > 1) S.push(box(x0 + 0.3, y0 + 0.08, z0 + h + 0.1, x1 - x0 - 0.9, y1 - y0 - 0.16, 0.7, "plaster", { id: id + "u" }), box(x0 + 0.24, y0 + 0.02, z0 + h + 0.78, x1 - x0 - 0.78, y1 - y0 - 0.04, 0.1, "woodDark", { id: id + "ur" }));
  if (winterOf(sc)) S.push(box(x0 - 0.06, y0 - 0.06, z0 + h + 0.1 + (decks > 1 ? 0.78 : 0) + (decks > 1 ? 0.1 : 0), x1 - x0 + 0.12 - (decks > 1 ? 0.6 : 0), y1 - y0 + 0.12 - (decks > 1 ? 0.1 : 0), 0.06, "snow", { id: id + "sn" }));
  return { top: z0 + h + 0.1 + (decks > 1 ? 0.88 : 0.02), y0, y1 };
}
function windows(sc, a0, a1, z, h, n, y1, skip) {
  const gap = (a1 - a0) / n;
  for (let i = 0; i < n; i++) { const m = a0 + gap * (i + 0.5); if (skip && Math.abs(m - skip) < 0.55) continue; sc.solids.push(...winL(sc, "S", y1, m - 0.15, m + 0.15, z, z + h, { cross: false, sill: "woodDark", frame: "woodDark" })); windowGlow(sc, m, y1 + 0.7, 0.7, 0.2); }
}
function steps(sc, a0, a1, y1, z0, id) {
  const n = Math.round(z0 / 0.18), st = [], run = 0.3;
  for (let i = 0; i < n; i++) st.push(box(a0, y1 + i * 0 + (n - 1 - i) * run, 0, a1 - a0, run, z0 - 0.02 - (n - 1 - i) * 0 - ((n - 1 - i) * (z0 / n)) * 1.0 + 0.0, "stone", { id: id + i }));
  sc.solids.push(group(st, { id }));
}
const cradle = (sc, x0, x1, z, id) => sc.solids.push(group([box(x0, CY - 0.5, 0, 0.3, 1.0, z, "woodDark", { id: id + "a" }), box(x1 - 0.3, CY - 0.5, 0, 0.3, 1.0, z, "woodDark", { id: id + "b" })], { id }));

function kite(sc, bx, by, k, id, door = true) {
  const S = sc.solids, w = 1.0 * k;
  S.push(box(bx - w / 2 - 0.15, by - w / 2 - 0.15, 0, w + 0.3, w + 0.3, 0.12, "stone", { id: id + "pad" }));
  S.push(group([box(bx - w / 2, by - w / 2, 0.12, w, w, 0.55 * k, "straw", { boards: 0.2, lineMat: "woodDark", id: id + "bk" }), box(bx - w / 2 - 0.04, by - w / 2 - 0.04, 0.12 + 0.5 * k, w + 0.08, w + 0.08, 0.07, "woodDark", { id: id + "br" })], { id: id + "bg" }));
  if (door) S.push(...doorAtZ(sc, by + w / 2, bx - 0.2 * k, bx + 0.2 * k, 0.12, 0.42 * k, "woodDark"));
  const zb = 2.3 * k, cz = zb + 0.75 * k;
  for (const [dx, dy, i] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]]) S.push(rope(bx + dx * (w / 2 - 0.07), by + dy * (w / 2 - 0.07), 0.12 + 0.55 * k, zb + 0.15, id + "rp" + i));
  S.push(spindle(bx, by, cz, 1.3 * k, 0.75 * k, "cream", { mats: ["cream", "cream", "red", "cream", "cream", "red", "cream", "cream", "red", "cream"], id: id + "env", steps: 10 }));
  fins(sc, bx + 1.3 * k * 0.92, by, cz, 0.75 * k * 0.55, 0.55 * k, id + "f");
  return cz + 0.75 * k;
}

function step1(sc) {
  const S = sc.solids, top = kite(sc, 6.4, CY, 1.0, "k1");
  S.push(group([box(8.5, 2.9, 0, 0.9, 0.7, 0.5, "wood", { boards: 0.3, id: "wn" }), box(8.65, 3.0, 0.5, 0.6, 0.5, 0.3, "iron", { id: "wd" }), box(8.5, 2.9, 0.5, 0.06, 0.7, 0.4, "woodDark", { id: "wl" })], { id: "winch" }));
  sandbags(sc, [[5.3, 3.9], [5.7, 4.2], [7.4, 4.1], [7.0, 4.4]]);
  S.push(lantern(sc, 5.2, 3.3, 0.9, { post: true, pool: 1.5 }));
  sc.places.roof = [6.4, CY, top + 0.12];
}
function step2(sc) {
  const S = sc.solids, bx = 6.4, w = 1.3, zb = 2.9;
  S.push(box(bx - 0.85, CY - 0.85, 0, 1.7, 1.7, 0.12, "stone", { id: "pad" }));
  S.push(group([box(bx - w / 2, CY - w / 2, 0.12, w, w, 0.8, "straw", { boards: 0.2, lineMat: "woodDark", id: "bk" }), box(bx - w / 2 - 0.05, CY - w / 2 - 0.05, 0.12 + 0.72, w + 0.1, w + 0.1, 0.08, "woodDark", { id: "br" })], { id: "bg" }));
  S.push(...doorAtZ(sc, CY + w / 2, bx - 0.28, bx + 0.28, 0.12, 0.6));
  S.push(...winL(sc, "S", CY + w / 2, bx + 0.42, bx + 0.58, 0.45, 0.75, { cross: false }).slice(0, 0));
  S.push(group([box(bx - 0.14, CY - 0.14, 0.92, 0.28, 0.28, 0.2, "iron", { id: "bn" }), box(bx - 0.08, CY - 0.08, 1.12, 0.16, 0.16, 0.14, sc.o.night ? "lit" : "pumpkin", { id: "fl" })], { id: "burner" }));
  if (sc.o.night) (sc.lamps ||= []).push({ x: bx, y: CY, z: 1.2, floorZ: 0.12, pool: 1.6, quiet: false });
  for (const [dx, dy, i] of [[-1, -1, 0], [1, -1, 1], [-1, 1, 2], [1, 1, 3]]) S.push(rope(bx + dx * (w / 2 - 0.07), CY + dy * (w / 2 - 0.07), 0.2 + 0.72, zb + 0.5, "rp" + i));
  S.push(ball(bx, CY, zb - 0.1 + 0.0, 1.3, "red", { steps: 8, n: 16, mats: ["red", "cream", "red", "cream", "red", "cream", "red", "cream"], id: "env" }));
  S.push(group([box(8.6, 2.9, 0, 0.16, 0.16, 0.9, "woodDark", { id: "mp" }), box(8.5, 2.85, 0.9, 0.36, 0.26, 0.1, "iron", { id: "mpc" }), box(bx + w / 2, CY - 0.03, 0.5, 8.6 - bx - w / 2, 0.06, 0.06, "rope", { id: "mr", shadow: false })], { id: "moor" }));
  sandbags(sc, [[4.9, 4.3], [5.3, 4.6], [7.6, 4.3], [7.2, 4.6], [5.0, 2.4]]);
  S.push(lantern(sc, 5.0, 3.6, 0.9, { post: true, pool: 1.5 }));
  sc.places.roof = [bx, CY, zb - 0.1 + 2.6 + 0.12];
}
function mast(sc, x, h, nose, id) {
  const S = sc.solids;
  S.push(group([box(x - 0.14, CY - 0.14, 0, 0.28, 0.28, h, "steel", { id: id + "p" }), box(x - 0.3, CY - 0.3, 0, 0.6, 0.6, 0.25, "stone", { id: id + "f" }), box(x - 0.2, CY - 0.2, h, 0.4, 0.4, 0.14, "iron", { id: id + "c" }), box(x - 0.34, CY - 0.03, h * 0.55, 0.68, 0.06, 0.05, "steel", { id: id + "x" })], { id: id + "g" }));
  S.push(box(x, CY - 0.025, h + 0.04, nose - x + 0.06, 0.05, 0.05, "rope", { id: id + "rope", shadow: false }));
  S.push(lantern(sc, x - 0.02, CY, h + 0.14, { floorZ: 0, pool: 1.2 }));
}
function step3(sc) {
  const S = sc.solids, cx = 6.9, L = 2.4, r = 0.95, zg = 0.55, x0 = 5.7, x1 = 8.0;
  cradle(sc, x0, x1, zg, "cr");
  const g = gondola(sc, x0, x1, zg, 0.8, 1, "gd");
  windows(sc, x0 + 0.1, x1 - 0.1, zg + 0.38, 0.32, 3, g.y1, 6.6);
  S.push(...doorAtZ(sc, g.y1, 6.45, 6.9, zg, 0.62, "red"));
  steps(sc, 6.35, 7.0, g.y1, zg, "st");
  S.push(lantern(sc, 7.4, g.y1 + 0.08, zg + 0.45, { floorZ: zg, pool: 1.2 }));
  const cz = g.top + 0.75 + r;
  for (const x of [x0 + 0.2, x0 + 1.1, x1 - 1.1, x1 - 0.2]) for (const y of [CY - 0.52, CY + 0.52]) S.push(rope(x, y, zg + 0.88, cz - r + 0.2, "rg" + x.toFixed(1) + y.toFixed(1)));
  S.push(spindle(cx, CY, cz, L, r, "cloth", { mats: ["cream", "cream", "cream", "blue", "cream", "cream", "cream", "cream", "blue", "cream"], id: "env", steps: 10 }));
  fins(sc, cx + L * 0.9, CY, cz, r * 0.5, 0.9, "fn");
  mast(sc, 3.4, 3.0, cx - L - 0.05, "ms");
  sc.places.roof = [cx, CY, cz + r + 0.12];
  nat(sc, N.grass, 5.0, 5.0, 1.0, { seed: 3 }, 0.3);
}
function engine(sc, x, id, y = CY + 0.7) {
  const S = sc.solids;
  S.push(group([box(x - 0.2, y - 0.15, 0.5, 0.5, 0.3, 0.34, "steel", { id: id + "p" }), box(x - 0.04, y - 0.04, 0, 0.08, 0.08, 0.5, "iron", { id: id + "s" })], { id: id + "g" }));
  const pr = []; for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + 0.35, c = Math.cos(a), s = Math.sin(a); pr.push([[0.0 + s * 0.04, 0 - c * 0.04], [c * 0.3 + s * 0.04, s * 0.3 - c * 0.04], [c * 0.3 - s * 0.04, s * 0.3 + c * 0.04], [0 - s * 0.04, 0 + c * 0.04]]); }
  const pts = pr.map((q) => q.map(([dy, dz]) => [y + dy, 0.67 + dz]));
  S.push(group(pts.map((q, i) => prism("x", q, x + 0.3, 0.04, "iron", { id: id + "b" + i })), { id: id + "prop" }));
  S.push(box(x + 0.26, y - 0.07, 0.6, 0.12, 0.14, 0.14, "brass", { id: id + "hub" }));
}
function step4(sc, cxx = 7.0, withMast = true) {
  const S = sc.solids, cx = cxx, L = 3.3, r = 1.1, zg = 0.55, x0 = cx - 1.9, x1 = cx + 1.9;
  cradle(sc, x0, x1, zg, "cr");
  const g = gondola(sc, x0, x1, zg, 0.85, 2, "gd");
  windows(sc, x0 + 0.1, x1 - 0.1, zg + 0.42, 0.32, 5, g.y1, cx - 0.3);
  S.push(...doorAtZ(sc, g.y1, cx - 0.55, cx - 0.05, zg, 0.68, "red"));
  steps(sc, cx - 0.65, cx + 0.05, g.y1, zg, "st");
  for (const x of [x0 + 0.5, cx + 0.9]) { S.push(...winL(sc, "S", g.y1 - 0.08, x, x + 0.3, zg + 1.0, zg + 1.38, { cross: false, sill: "woodDark" }).slice(0, 0)); }
  S.push(lantern(sc, cx + 0.5, g.y1 + 0.08, zg + 0.5, { floorZ: zg, pool: 1.2 }));
  engine(sc, x0 - 0.7, "e0", CY - 0.8); engine(sc, x1 + 0.4, "e1");
  const cz = g.top + 0.7 + r;
  for (const x of [x0 + 0.2, cx - 0.6, cx + 0.6, x1 - 0.2]) for (const y of [CY - 0.52, CY + 0.52]) S.push(rope(x, y, zg + 0.96, cz - r + 0.25, "rg" + x.toFixed(1) + y.toFixed(1)));
  S.push(spindle(cx, CY, cz, L, r, "cloth", { mats: ["cream", "cream", "red", "cream", "cream", "cream", "red", "cream", "cream", "cream", "red", "cream"], id: "env", steps: 12, n: 12 }));
  fins(sc, cx + L * 0.88, CY, cz, r * 0.55, 1.1, "fn");
  S.push(box(cx - 0.5, CY - 0.2, cz + r - 0.02, 1.0, 0.4, 0.1, "steel", { id: "hatch" }));
  if (withMast) mast(sc, cx - L - 0.9, 3.1, cx - L - 0.05, "ms");
  sc.places.roof = [cx, CY, cz + r + 0.12];
}
function step5(sc) {
  const S = sc.solids;
  step4(sc, 6.2);
  // the mooring tower, its deck, a lamp, a dish
  const tx = 9.9, ty = 1.9;
  S.push(group([box(tx - 0.5, ty - 0.5, 0, 1.0, 1.0, 3.0, "stone", { courses: [0.5, 1.0, 1.5, 2.0, 2.5], lineMat: "stone", id: "tw" }), box(tx - 0.8, ty - 0.8, 3.0, 1.6, 1.6, 0.16, "woodDark", { id: "td" })], { id: "tower" }));
  S.push(...winL(sc, "S", ty + 0.5, tx - 0.15, tx + 0.15, 1.5, 2.1, { cross: false, sill: "stone" }));
  const rl = []; for (const [x, y] of [[tx - 0.78, ty - 0.78], [tx + 0.7, ty - 0.78], [tx - 0.78, ty + 0.7], [tx + 0.7, ty + 0.7]]) rl.push(box(x, y, 3.16, 0.08, 0.08, 0.5, "woodDark", { id: "tr" + rl.length }));
  rl.push(box(tx - 0.78, ty + 0.7, 3.62, 1.56, 0.05, 0.05, "woodDark", { id: "trh" }));
  S.push(group(rl, { id: "trail" }));
  S.push(group([box(tx - 0.05, ty - 0.05, 3.16, 0.1, 0.1, 1.1, "steel", { id: "tm" }), ball(tx, ty, 4.1, 0.28, sc.o.night ? "lit" : "glass", { steps: 3, n: 8, id: "tl" })], { id: "tmast" }));
  S.push(group([box(tx - 0.5, ty - 0.45, 3.16, 0.1, 0.1, 0.5, "steel", { id: "dp" }), ball(tx - 0.46, ty - 0.4, 3.62, 0.3, "steel", { half: true, steps: 2, n: 8, id: "dish" })], { id: "dishg" }));
  if (sc.o.night) (sc.lamps ||= []).push({ x: tx, y: ty + 0.6, z: 4.2, floorZ: 0, pool: 1.0, quiet: false });
  beam(sc, tx, ty, 4.2, tx + 1.0, ty - 5.0, 8.0, 0.1, 0.9, 0.028);
  // a crane and crates by the gangway side
  S.push(group([box(9.4, 5.2, 0, 0.7, 0.7, 0.15, "stone", { id: "cb" }), box(9.65, 5.45, 0.15, 0.2, 0.2, 2.0, "iron", { id: "cm" }), box(8.4, 5.5, 2.1, 1.4, 0.18, 0.18, "iron", { id: "ca" }), box(8.45, 5.53, 1.3, 0.05, 0.05, 0.8, "rope", { id: "cr" })], { id: "crane" }));
  S.push(group([box(8.3, 5.4, 0.0, 0.5, 0.5, 0.5, "wood", { boards: 0.25, id: "cr1" }), box(8.4, 5.9, 0.0, 0.4, 0.4, 0.35, "cork", { id: "cr2" })], { id: "crates" }));
  S.push(lantern(sc, 5.2, 4.9, 0.9, { post: true, pool: 1.5 }));
  const k2x = 6.3, k2y = 6.3;
  S.push(box(k2x - 0.25, k2y - 0.25, 0, 0.5, 0.5, 0.3, "straw", { id: "k2bk" }), rope(k2x - 0.2, k2y, 0.3, 1.0, "k2r0"), rope(k2x + 0.2, k2y, 0.3, 1.0, "k2r1"));
  S.push(spindle(k2x, k2y, 1.5, 0.7, 0.4, "cream", { mats: ["cream", "red", "cream", "red", "cream"], id: "k2env", steps: 5, n: 8 }));
  S.push(group([box(4.5, 6.4, 0, 0.08, 0.08, 1.7, "woodDark", { id: "wsp" }), box(4.58, 6.37, 1.45, 0.7, 0.14, 0.2, "red", { id: "wsa" }), box(5.28, 6.38, 1.47, 0.35, 0.1, 0.14, "cream", { id: "wsb" })], { id: "wsock" }));
  sc.places.roof = sc.places.roof;
}

function plants(sc, step) {
  const winter = winterOf(sc);
  tree(sc, "pine", 1.6, 1.7, 1.4, { seed: 3 }); tree(sc, "birch", 2.8, 1.5, 1.3, { seed: 5 });
  tree(sc, "birch", 10.3, 6.4, 1.2, { seed: 8 }); tree(sc, "pine", 10.2, 5.3, 1.1, { seed: 9 });
  if (step < 5) { tree(sc, "pine", 10.3, 1.6, 1.4, { seed: 4 }); tree(sc, "broadleaf", 1.5, 3.0, 1.1, { seed: 2 }); }
  if (step >= 5) tree(sc, "broadleaf", 1.5, 3.0, 1.1, { seed: 2 });
  nat(sc, N.boulder, 4.8, 6.6, 1.1, { seed: 7, moss: !winter, snow: winter }, 0.9);
  nat(sc, N.dirtPath, 6.4, 5.9, 1.0, { axis: "y", len: 2.2, seed: 2 }, 0.04);
  if (!winter) { for (const [x, y, i] of [[2.6, 3.6, 1], [8.8, 6.2, 2], [5.4, 5.6, 3], [7.6, 6.6, 4]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 4.4, 4.4, 1.1, { seed: 1, color: "rose" }, 0.3); nat(sc, N.flowers, 9.4, 4.6, 1.0, { seed: 2, color: "marigold" }, 0.3); nat(sc, N.bush, 10.4, 3.6, 1.1, { seed: 2 }, 0.5); nat(sc, N.bush, 1.5, 6.8, 1.0, { seed: 3 }, 0.5); } else { nat(sc, N.snowDrift, 4.4, 4.4, 1.1, { seed: 1 }, 0.4); nat(sc, N.snowDrift, 8.4, 6.4, 1.0, { seed: 2 }, 0.4); }
  leaves(sc, 2.0, 3.4, 1.0, 5); leaves(sc, 9.0, 6.2, 1.4, 6);
}
export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc);
  [step1, step2, step3, step4, step5][step - 1](sc);
  yardPad(sc, 1.2, 4.2, 4, 3, { cell: 0.8, mat: "stone" });
  sc.solids.push(flagPole(sc, 10.5, 4.6, 3.2));
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Kite balloon", "Basket balloon", "Blimp", "Airship", "Sky station"].map((name, i) => ({ id: "airship" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
