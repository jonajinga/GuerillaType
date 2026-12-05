/* The Submarine from outside, in isometric (design batch D22).

   Five steps, each adding to the one before. The setting is a harbor: a grassy quay in front, the open sea behind
   it with the craft afloat (its upper half shows; foam rings the waterline and bubbles break the surface), a timber
   jetty reaching into the sea. The dock building on the quay holds the door at every step.
     1 Diving bell    a copper bell on the jetty under a timber derrick, a pump with its hose, a small dock hut
     2 Little sub     + a little yellow sub moored at the jetty: a tower, a hatch, a periscope, a prop guard
     3 Submarine      the sub grows into a steel boat with a red band, a tall tower, a gun, dive planes; the hut a shed
     4 Deep-sea sub   a longer hull with a glass dome at the bow, lamps, two periscopes, a crane on the quay;
                      at night the bow lamp throws a soft beam over the water
     5 Sea base       + a base on stilts in the sea: a glass dome that glows at night, two pods, a walkway,
                      an antenna with a beacon, pipes to the quay
   World: x east, y south, z up; 12 by 8. The sea is z = -0.55, the quay's top z = 0. The places: sc.places.door,
   .roof, .yard (4 by 3 on its own grid, on the quay), .flag. In winter the quay and roofs take snow. */

import { box, group, N, V, prism, archPts, fb, windowAt, winL, doorAt, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, render, hash, lathe, WIN, ball, beam, spindle, extrude, underwater } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Submarine";
const SEA = -0.55, SHORE = 5.3, CY = 2.7;
const winterOf = (sc) => sc.o.season === "winter";
const hi = [V("water-hi"), V("water-hi"), V("water-hi")];
const ellipse = (cx, cy, rx, ry, n = 22) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });

function ground(sc) {
  sc.floor.push(box(0, 0, -1.2, W, D, 0.65, "water", { courses: [-0.9], lineMat: "water", id: "sea" }));
  // the quay: stone below, turf on top, its north edge a coping of stone
  sc.floor.push(box(0, SHORE, -1.2, W, D - SHORE, 1.2, "stone", { courses: [-0.8, -0.4], lineMat: "stone", id: "quay" }), box(0, SHORE, 0, W, D - SHORE, 0.03, groundTop(sc, "grass"), { id: "turf" }));
  sc.ground.push(box(0, SHORE - 0.02, 0.02, W, 0.26, 0.06, winterOf(sc) ? "snow" : "stone", { id: "coping", shadow: false }));
  for (const [x, y, w, i] of [[0.8, 0.8, 0.9, 1], [3.0, 3.6, 0.8, 2], [10.2, 0.5, 0.9, 3], [9.8, 4.4, 0.7, 4], [1.6, 3.0, 0.7, 5], [7.8, 0.6, 0.7, 6], [11.0, 4.6, 0.6, 7], [4.2, 4.6, 0.8, 8], [2.0, 4.2, 0.9, 9], [6.0, 4.4, 0.7, 10], [5.2, 0.9, 0.8, 11], [3.4, 1.2, 0.7, 12], [11.0, 0.9, 0.6, 13], [0.6, 2.2, 0.6, 14], [9.2, 4.8, 0.6, 15]]) sc.ground.push(box(x, y, SEA, w, 0.07, 0.02, hi, { id: "crest" + i, shadow: false }));
}
const foam = (sc, cx, cy, rx, ry, id) => { const l = extrude(ellipse(cx, cy, rx, ry), SEA, SEA + 0.025, "cream", { id, layer: "ground" }); sc.ground.push(l); };
function bubbles(sc, pts, id) {
  const bs = pts.map(([x, y, r], i) => ball(x, y, SEA, r, "glass", { half: true, steps: 3, n: 8, id: id + i }));
  sc.solids.push(group(bs, { id }));
  for (let i = 0; i < pts.length; i++) sc.ground.push(extrude(ellipse(pts[i][0], pts[i][1], pts[i][2] * 2.2, pts[i][2] * 1.6, 10), SEA, SEA + 0.02, "cream", { id: id + "r" + i, layer: "ground" }));
}
/* life in the sea: a striped buoy with a lamp, and three stones with foam at their feet */
function seaLife(sc) {
  const S = sc.solids, bx = 6.0, by = 1.1, lampMat = sc.o.night ? "lit" : "glass";
  sc.ground.push(extrude(ellipse(bx, by, 0.45, 0.32, 14), SEA, SEA + 0.025, "cream", { id: "buoyfoam", layer: "ground" }));
  S.push(group([ball(bx, by, SEA, 0.26, "red", { half: true, steps: 2, n: 8, mats: ["red", "cream"], id: "bu" }), box(bx - 0.03, by - 0.03, SEA + 0.24, 0.06, 0.06, 0.4, "iron", { id: "bupole" }), box(bx - 0.07, by - 0.07, SEA + 0.62, 0.14, 0.14, 0.14, lampMat, { id: "bulamp" })], { id: "buoy" }));
  if (sc.o.night) (sc.lamps ||= []).push({ x: bx, y: by, z: SEA + 0.7, floorZ: SEA, pool: 1.0 });
  for (const [x, y, w, h, i] of [[1.2, 0.7, 0.6, 0.4, 0], [1.9, 1.15, 0.36, 0.28, 1], [9.7, 0.45, 0.5, 0.34, 2]]) {
    sc.ground.push(extrude(ellipse(x + w / 2, y + w / 2, w * 0.95, w * 0.7, 12), SEA, SEA + 0.025, "cream", { id: "rockfoam" + i, layer: "ground" }));
    S.push(box(x, y, SEA, w, w * 0.8, h, "stone", { id: "seastone" + i }));
  }
}
function jetty(sc, x0, x1, y0, y1) {
  const S = sc.solids, posts = [];
  for (let x = x0 + 0.05; x < x1; x += x1 - x0 - 0.25) for (let y = y0 + 0.05; y < y1 - 0.2; y += 1.2) posts.push(box(x, y, SEA - 0.4, 0.12, 0.12, 0.45 - SEA, "woodDark", { id: `pi${x.toFixed(2)}${y.toFixed(2)}`, shadow: false }));
  S.push(group([...posts, box(x0, y0, 0.0, x1 - x0, y1 - y0 + 0.05, 0.1, "wood", { boards: 0.6, id: "deck" }), box(x1 - 0.14, y0 - 0.02, 0.1, 0.12, 0.12, 0.3, "woodDark", { id: "bo0" }), box(x0, y0 - 0.02, 0.1, 0.12, 0.12, 0.3, "woodDark", { id: "bo1" })], { id: "jetty" }));
  S.push(lantern(sc, x1 - 0.12, y1 - 0.5, 0.1, { post: true, floorZ: 0.1, pool: 1.0 }));
}
function doorAtZ(sc, c, a0, a1, z0, h, leaf = "woodDark") {
  const j = 0.08, out = [];
  out.push(fb("S", c, a0 - j, a0, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a1, a1 + j, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a0 - j, a1 + j, z0 + h, z0 + h + j, 0, 0.1, "woodDark"));
  out.push(fb("S", c, a0, a1, z0, z0 + h, 0, 0.05, leaf, { boards: 0.17, lineMat: leaf }), fb("S", c, a1 - 0.17, a1 - 0.11, z0 + h * 0.45, z0 + h * 0.45 + 0.06, 0.05, 0.1, "brass"), fb("S", c, a0 - 0.15, a1 + 0.15, z0, z0 + 0.07, 0, 0.4, "stone"));
  sc.places.door = { face: "S", x: (a0 + a1) / 2, y: c, w: a1 - a0, h, z: z0 };
  return out;
}
/* the dock building: a hut, then a shed, then a bigger boathouse; roofed with snow in winter */
function dock(sc, step) {
  const S = sc.solids, x0 = step >= 4 ? 8.0 : 8.4, x1 = 10.9, y0 = 5.7, y1 = step >= 3 ? 7.0 : 6.7, h = step >= 4 ? 1.7 : step >= 3 ? 1.5 : 1.2, m = step >= 3 ? 9.5 : 9.4;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, h, step >= 3 ? "plaster" : "wood", { boards: step >= 3 ? 0 : 0.3, lineMat: "woodDark", id: "dk" }), box(x0 - 0.05, y0 - 0.05, 0, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.14, "stone", { id: "dk-p" })], { id: "dkg" }));
  S.push(snowRoof(x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, h, step >= 3 ? 0.9 : 0.65, { axis: "x", ends: ["open", "open"], ovr: [0.12, 0.12], shrink: [0.12, 0.12], mat: step >= 3 ? "red" : "woodDark", gable: step >= 3 ? "plaster" : "wood", fascia: step >= 3 ? "cream" : "woodDark", snow: winterOf(sc), id: "dk-roof" }));
  S.push(...doorAtZ(sc, y1, m - 0.3, m + 0.3, 0, h - 0.3, step >= 3 ? "blue" : "red"));
  const wn = [x0 + 0.35, x1 - 0.7].concat(step >= 4 ? [x0 + 1.3] : []); for (const a of wn) { if (Math.abs(a + 0.17 - m) < 0.6) continue; S.push(...winL(sc, "S", y1, a, a + 0.34, 0.55, h - 0.35, { cross: false })); windowGlow(sc, a + 0.17, y1 + 0.6, 0.8); }
  S.push(lantern(sc, m - 0.7, y1 + 0.1, h - 0.6, { floorZ: 0, pool: 1.3 }), lantern(sc, m + 0.7, y1 + 0.1, h - 0.6, { floorZ: 0, pool: 1.3 }));
  if (step >= 3) S.push(box(x1 + 0.4, y0 + 0.4, 0, 0.36, 0.36, h + 1.0, "stone", { courses: [0.5, 1.0, 1.5, 2.0], lineMat: "stone", id: "dkpipe" }), box(x1 + 0.36, y0 + 0.36, h + 1.0, 0.44, 0.44, 0.1, "stone", { id: "dkcap" }));
  sc.places.roof = [(x0 + x1) / 2, (y0 + y1) / 2, h + (step >= 3 ? 0.9 : 0.65) + 0.12];
}
function bell(sc, view, x, y) {
  const S = sc.solids;
  S.push(group([box(x - 0.55, y - 0.55, 0.1, 1.1, 1.1, 0.14, "woodDark", { id: "bcr" }), ball(x, y, 0.24, 0.6, "copper", { steps: 8, n: 14, mats: ["copper", "copper", "brass", "copper", "copper", "brass", "copper", "copper"], id: "bellb" }), lathe(x, y, 0.24 + 1.2, view, 12, 8, [[0.1, 0.18], [0.22, 0]], "brass", { id: "bcap" })], { id: "bell" }));
  const rl = []; for (const [dx, i] of [[-1.0, 0], [1.0, 1]]) rl.push(box(x + dx - 0.07, y - 0.07, 0.1, 0.14, 0.14, 2.3, "wood", { id: "dl" + i }));
  rl.push(box(x - 1.12, y - 0.1, 2.4, 2.24, 0.2, 0.14, "wood", { id: "dtop" }), box(x - 0.025, y - 0.025, 1.65, 0.05, 0.05, 0.75, "rope", { id: "dro", shadow: false }));
  S.push(group(rl, { id: "derrick" }));
}
function pump(sc, x, y) {
  const S = sc.solids;
  S.push(group([box(x, y, 0.1, 0.6, 0.4, 0.4, "iron", { id: "pb" }), box(x + 0.1, y + 0.4, 0.1, 0.4, 0.06, 0.4, "steel", { id: "pw" }), box(x + 0.5, y + 0.12, 0.5, 0.08, 0.08, 0.3, "brass", { id: "pv" })], { id: "pump" }));
  S.push(box(x + 0.5, y + 0.1, 0.78, 0.12, 0.12, 0.12, "brass", { id: "pk" }));
}
function hullFinish(sc, cx, cz, L, r, tower, id, o = {}) {
  const S = sc.solids, tx = cx - L * 0.1, tz = cz + r * 0.92;
  S.push(box(tx - tower.w / 2, CY - tower.d / 2, tz - 0.12, tower.w, tower.d, tower.h + 0.12, o.towerMat || "steel", { id: id + "tw" }));
  S.push(box(tx - tower.w / 2 - 0.04, CY - tower.d / 2 - 0.04, tz + tower.h - 0.04, tower.w + 0.08, tower.d + 0.08, 0.08, "iron", { id: id + "tc" }));
  S.push(...winL(sc, "S", CY + tower.d / 2, tx - tower.w / 4 - 0.06, tx - tower.w / 4 + 0.06, tz + tower.h * 0.3, tz + tower.h * 0.7, { cross: false, sill: "iron" }).slice(0, 3));
  S.push(box(tx + 0.05, CY - 0.03, tz + tower.h + 0.04, 0.05, 0.05, 0.5, "steel", { id: id + "pe" }), box(tx + 0.05, CY - 0.03, tz + tower.h + 0.5, 0.18, 0.05, 0.05, "steel", { id: id + "pe2" }));
  void o;
}
function fins(sc, cx, cz, L, r, id) {
  const x = cx + L * 0.78, S = sc.solids;
  S.push(prism("y", [[x - 0.5, cz + r * 0.2], [x + 0.2, cz + r * 0.2], [x + 0.15, cz + r * 1.35], [x - 0.3, cz + r * 1.35]], CY - 0.03, 0.06, "red", { id: id + "v" }));
  S.push(extrude([[x - 0.5, CY - r * 0.1], [x + 0.2, CY - r * 0.1], [x + 0.15, CY - r * 1.35], [x - 0.3, CY - r * 1.35]], cz - 0.02, cz + 0.02, "steel", { id: id + "hs" }), extrude([[x - 0.5, CY + r * 0.1], [x + 0.2, CY + r * 0.1], [x + 0.15, CY + r * 1.35], [x - 0.3, CY + r * 1.35]], cz - 0.02, cz + 0.02, "steel", { id: id + "hn" }));
}

function step1(sc, view) { jetty(sc, 7.8, 8.7, 1.8, 5.3); bell(sc, view, 8.25, 3.45); pump(sc, 6.2, 5.7); sc.places.roof = [8.25, 3.45, 2.55]; }
function littleSub(sc) {
  const cx = 5.4, L = 1.8, r = 0.6, cz = SEA + 0.12;
  underwater(sc, cx, CY, cz, L, r, SEA, "uw"); foam(sc, cx, CY, L * 1.08, r * 1.5, "foam");
  sc.solids.push(spindle(cx, CY, cz, L, r, "marigold", { half: true, steps: 8, n: 12, id: "hull" }));
  hullFinish(sc, cx, cz, L, r, { w: 0.55, d: 0.45, h: 0.5 }, "ls", { towerMat: "marigold" });
  sc.solids.push(box(cx - 0.12, CY + 0.18, cz + r * 0.92 + 0.4, 0.24, 0.05, 0.22, "iron", { id: "hatch", shadow: false }));
  sc.solids.push(group([box(cx + L * 0.95, CY - 0.2, cz - 0.04, 0.08, 0.4, 0.1, "iron", { id: "pg" }), box(cx + L * 0.95, CY - 0.04, cz - 0.24, 0.08, 0.08, 0.5, "iron", { id: "pg2" })], { id: "guard" }));
  bubbles(sc, [[cx - L - 0.4, CY + 0.2, 0.1], [cx - L - 0.7, CY - 0.1, 0.07], [cx - L - 0.2, CY - 0.5, 0.08]], "bb");
  sc.solids.push(box(6.9, CY + 0.3, SEA + 0.0, 0.9, 0.04, 0.04, "rope", { id: "tie", shadow: false }));
  sc.places.roof = [cx - L * 0.1, CY, cz + r * 0.92 + 0.5 + 0.5 + 0.12];
}
function bigSub(sc, cx, L, r, o = {}) {
  const cz = SEA + 0.18;
  underwater(sc, cx, CY, cz, L, r, SEA, "uw"); foam(sc, cx, CY, L * 1.06, r * 1.45, "foam");
  sc.solids.push(spindle(cx, CY, cz, L, r, "steel", { half: true, steps: 12, n: 14, mats: o.deep ? ["steel", "steel", "steel", "red", "steel", "steel", "steel", "steel", "red", "steel", "steel", "steel"] : ["steel", "steel", "steel", "steel", "red", "steel", "steel", "steel", "steel", "steel"], id: "hull" }));
  hullFinish(sc, cx, cz, L, r, { w: o.deep ? 1.0 : 0.8, d: 0.6, h: o.deep ? 0.9 : 0.8 }, "bs", { towerMat: "steel" });
  fins(sc, cx, cz, L, r, "fn");
  // a deck gun forward of the tower, and a rail
  sc.solids.push(group([box(cx - L * 0.5, CY - 0.1, cz + r * 0.82, 0.3, 0.2, 0.12, "iron", { id: "gu0" }), box(cx - L * 0.5 - 0.5, CY - 0.04, cz + r * 0.92, 0.55, 0.08, 0.08, "iron", { id: "gu1" })], { id: "gun" }));
  if (o.deep) {
    sc.solids.push(group([ball(cx - L + 0.22, CY, cz, r * 0.55, sc.o.night ? "lit" : "glass", { half: true, steps: 5, n: 10, id: "dome" }), box(cx - L + 0.1, CY - 0.04, cz + r * 0.5, 0.05, 0.05, 0.4, "iron", { id: "dr" })], { id: "bow" }));
    const px = cx - L * 0.1 - 0.2;
    sc.solids.push(box(px, CY - 0.03, cz + r * 0.92 + 0.9, 0.05, 0.05, 0.6, "steel", { id: "pe3" }), box(px, CY - 0.03, cz + r * 0.92 + 1.5, 0.18, 0.05, 0.05, "steel", { id: "pe4" }));
    sc.solids.push(lantern(sc, cx - L * 0.55, CY + 0.2, cz + r * 0.9, { floorZ: cz + r * 0.9, pool: 0.4, post: false }));
    beam(sc, cx - L + 0.2, CY, cz + 0.4, cx - L - 4.0, CY + 1.4, cz + 0.1, 0.1, 0.8, 0.034);
  }
  bubbles(sc, [[Math.max(0.6, cx - L - 0.4), CY + 0.2, 0.12], [Math.max(0.5, cx - L - 0.7), CY - 0.3, 0.08], [Math.max(0.7, cx - L - 0.2), CY - 0.7, 0.09], [cx + L + 0.5, CY + 0.5, 0.08]], "bb");
  sc.solids.push(box(cx + L * 0.55, CY + r + 0.05, SEA, 1.4, 0.04, 0.04, "rope", { id: "tie", shadow: false }));
  sc.places.roof = [cx - L * 0.1, CY, cz + r * 0.92 + (o.deep ? 1.5 : 0.8) + 0.12];
}
function crane(sc) {
  const S = sc.solids;
  S.push(group([box(4.4, 5.7, 0, 0.8, 0.5, 0.2, "stone", { id: "cb" }), box(4.7, 5.8, 0.2, 0.2, 0.2, 1.6, "woodDark", { id: "cm" }), box(4.0, 5.86, 1.8, 1.7, 0.14, 0.14, "woodDark", { id: "ca" }), box(4.1, 5.9, 1.2, 0.05, 0.05, 0.6, "rope", { id: "cr", shadow: false }), box(4.02, 5.84, 1.0, 0.2, 0.2, 0.2, "brass", { id: "ch" })], { id: "crane" }));
}
function base(sc, view) {
  const S = sc.solids, x0 = 9.1, x1 = 11.7, y0 = 1.0, y1 = 3.9, st = [];
  for (const x of [x0 + 0.1, x1 - 0.3]) for (const y of [y0 + 0.1, y1 - 0.3]) st.push(box(x, y, -1.15, 0.2, 0.2, 1.2, "steel", { id: `sl${x.toFixed(1)}${y.toFixed(1)}`, shadow: false }));
  S.push(group([...st, box(x0, y0, 0, x1 - x0, y1 - y0, 0.18, "iron", { id: "bd" })], { id: "basedeck" }));
  S.push(group([ball(10.4, 2.4, 0.18, 0.95, sc.o.night ? "lit" : "glass", { half: true, steps: 4, n: 12, id: "bdome" }), lathe(10.4, 2.4, 0.18, view, W, D, [[1.0, 0.12], [1.02, 0]], "iron", { id: "bring" })], { id: "bdomeg" }));
  for (const [x, y, r, i] of [[9.6, 1.5, 0.34, 0], [11.3, 1.5, 0.34, 1]]) S.push(group([lathe(x, y, 0.18, view, W, D, [[r, 0.55], [r, 0]], "steel", { id: "pod" + i }), ball(x, y, 0.73, r, "steel", { half: true, steps: 2, n: 8, id: "podc" + i })], { id: "podg" + i }));
  S.push(group([box(11.35, 3.4, 0.18, 0.1, 0.1, 1.9, "steel", { id: "an" }), box(11.35, 3.4, 2.08, 0.1, 0.1, 0.1, sc.o.night ? "red" : "iron", { id: "bc" })], { id: "ant" }));
  if (sc.o.night) (sc.lamps ||= []).push({ x: 10.4, y: 2.4, z: 1.2, floorZ: 0.18, pool: 2.4 });
  S.push(box(8.7, 3.6, 0.0, 0.41, 0.5, 0.1, "wood", { boards: 0.3, id: "walk" }));
  S.push(group([box(9.15, 3.7, 0.18, 0.2, 0.2, 0.2, "steel", { id: "pi0" })], { id: "pipe" }));
}
function plants(sc, step) {
  const winter = winterOf(sc);
  tree(sc, "palm", 0.8, 5.9, 1.4, { seed: 3 }); tree(sc, "palm", 2.6, 7.5, 1.3, { seed: 5 }); nat(sc, N.bush, 6.3, 7.3, 1.1, { seed: 5 }, 0.5); tree(sc, "broadleaf", 0.9, 7.5, 1.1, { seed: 9 });
  nat(sc, N.boulder, 4.4, 7.2, 1.1, { seed: 7, moss: !winter, snow: winter }, 0.9); nat(sc, N.rocks, 6.4, 5.4, 1.0, { seed: 6, snow: winter }, 0.5); nat(sc, N.rocks, 0.8, 5.35, 1.1, { seed: 2, snow: winter }, 0.5);
  nat(sc, N.dirtPath, 6.4, 7.5, 1.0, { axis: "x", len: 2.0, seed: 2 }, 0.04);
  if (!winter) { nat(sc, N.reeds, 6.0, 5.42, 1.0, { seed: 4 }, 1.0); nat(sc, N.reeds, 3.4, 5.42, 1.0, { seed: 6 }, 1.0); for (const [x, y, i] of [[5.0, 6.6, 1], [7.0, 7.4, 2], [1.4, 5.6, 3], [10.8, 5.8, 4]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 5.4, 6.6, 1.1, { seed: 1, color: "rose" }, 0.3); nat(sc, N.bush, 11.0, 5.5, 1.1, { seed: 2 }, 0.5); nat(sc, N.bush, 1.4, 7.5, 1.0, { seed: 3 }, 0.5); } else { nat(sc, N.snowDrift, 5.6, 6.5, 1.1, { seed: 1 }, 0.4); nat(sc, N.snowDrift, 7.0, 7.4, 1.0, { seed: 2 }, 0.4); nat(sc, N.reeds, 6.0, 5.42, 1.0, { seed: 4 }, 1.0); }
  leaves(sc, 1.6, 7.2, 1.0, 5); leaves(sc, 9.4, 7.2, 1.6, 6);
}
export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc);
  dock(sc, step); seaLife(sc);
  if (step === 1) step1(sc, view);
  else {
    jetty(sc, 7.8, 8.7, 1.8, 5.3); bell(sc, view, 8.25, 3.45); pump(sc, 6.2, 5.7);
    if (step === 2) littleSub(sc);
    if (step === 3) bigSub(sc, 4.4, 2.7, 0.9);
    if (step >= 4) { bigSub(sc, 4.1, 3.4, 1.05, { deep: true }); crane(sc); }
    if (step >= 5) base(sc, view);
  }
  yardPad(sc, 0.8, 5.4, 4, 3, { cell: 0.8, mat: "stone" });
  sc.solids.push(flagPole(sc, 4.9, 7.5, 3.2));
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Diving bell", "Little sub", "Submarine", "Deep-sea sub", "Sea base"].map((name, i) => ({ id: "sub" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
