/* The Cave by a waterfall from outside, in isometric (design batch D20).

   Five steps, each adding to the one before (as the other outsides do):
     1 Rock shelter        a shallow hollow under the crag, a hide hung from a pole across its mouth, a fire
     2 Cave                the hollow widens and deepens, a stone lip round the mouth, a lantern, a woodpile
     3 Cave with a door    a plank front fills the mouth: a door, a window, a porch on posts with a roof
     4 Waterfall cave      + a waterfall down the east face into a pool, a stream, a plank bridge, reeds
     5 Hidden headquarters + a lookout cabin on the cliff top, lit windows in the rock, vines over the face,
                             a mast, a stove pipe, stairs up the west end
   World: x east, y south, z up; 12 by 8, the camera turns about (6, 4). The crags stand behind a front
   cliff and never overlap it, so the kit's sort holds in every view. The places: sc.places.door, .roof,
   .yard (a 4 by 3 pad on its own grid) and .flag. Rock ground: stone with moss, snow in winter. */

import { box, cyl, group, N, V, prism, archPts, fb, windowAt, doorAt, pole, WIN, sheet, leafOf, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, flatDrawing, standDrawing, crag, render, hash } from "./outside-20-lib.mjs";
import { snowRoof, stoneStack } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Cave by a waterfall";
const CX = 5.0, FACE = 3.4, CLIFF = 3.0;
const RING = [V("stone-hi"), V("stone-hi"), V("stone")];
const ROCKLO = [V("stone"), V("stone-lo"), V("stone-lo")];

function ground(sc) {
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "stone", { courses: [-0.34, -0.17], lineMat: "stone", id: "slab" }));
  sc.floor.push(box(0, 0, 0, W, D, 0.03, groundTop(sc, "moss"), { id: "turf" }));
}

/* the rock: a front cliff and the crags behind it */
function massif(sc, step) {
  const X0 = 0.8, X1 = 9.4;
  sc.solids.push(group([
    box(X0, 2.0, 0, X1 - X0, FACE - 2.0, CLIFF, "stone", { courses: [0.55, 1.1, 1.65, 2.25, 2.7], lineMat: "stone", id: "cliff" }),
    ...[[X0 - 0.15, 2.0, 0.9, 1.4, 0.6], [X1 - 0.5, 2.6, 1.0, 0.8, 0.5], [3.0, FACE - 0.1, 0.9, 0.6, 0.4]].map(([x, y, w, d, h], i) => box(x, y, 0, w, d, h, "stone", { id: "foot" + i })),
  ], { id: "cliff-g" }));
  // the moss and the snow on the cliff's top
  sc.solids.push(box(X0, 2.0, CLIFF, X1 - X0, FACE - 2.0 + 0.12, 0.1, groundTop(sc, "moss"), { id: "cliff-top" }));
  sc.solids.push(group([crag(sc, 0.8, 0.1, 4.6, 1.9, 4.4, 0.5, 0.55, "crag-a"), crag(sc, 5.0, 0.1, 4.4, 1.9, 5.0, 0.6, 0.5, "crag-b")], { id: "crags" }));
  sc.places.roof = [7.6, 1.05, 5.0];
  // moss mounds on the cliff top, outcrops at its edge, and damp moss at the foot of the face
  const mm = [];
  for (const [x, y, r] of [[1.6, 2.7, 0.55], [3.2, 3.0, 0.45], [6.6, 2.6, 0.5], [8.5, 2.9, 0.6]]) mm.push(box(x - r, y - r * 0.6, CLIFF + 0.1, r * 2, r * 1.2, 0.22, groundTop(sc, "moss"), { id: `mound${x}` }));
  for (const [x, y, w, h] of [[2.3, 3.0, 0.8, 0.35], [7.6, 3.05, 0.7, 0.4]]) mm.push(box(x, y, CLIFF + 0.1, w, 0.35, h, "stone", { id: `out${x}`, courses: [CLIFF + 0.3] }));
  sc.solids.push(group(mm, { id: "tops" }));
  const dm = [];
  for (const [x, w, h] of [[1.0, 0.9, 0.3], [2.6, 0.6, 0.45], [6.9, 0.8, 0.35], [8.4, 0.9, 0.3]]) dm.push(box(x, FACE, 0, w, 0.04, h, "moss", { id: `damp${x}`, shadow: false }));
  sc.solids.push(group(dm, { id: "damp" }));
}

/* the mouth of the cave: a lip, the dark, in the cliff's south face */
function mouth(sc, step) {
  const w = step === 1 ? 2.0 : 2.6, z1 = step === 1 ? 1.75 : 2.2, a0 = CX - w / 2, a1 = CX + w / 2;
  const S = sc.solids;
  if (step >= 2) S.push(prism("y", archPts(a0 - 0.3, a1 + 0.3, 0, z1 + 0.3), FACE, 0.1, RING, { id: "lip" }));
  else S.push(prism("y", archPts(a0 - 0.18, a1 + 0.18, 0, z1 + 0.18), FACE, 0.08, RING, { id: "lip" }));
  if (step < 3) S.push(prism("y", archPts(a0, a1, 0, z1), FACE, 0.13, "hole", { id: "hole" }));
  // the floor of the hollow, a step of stone at its foot
  S.push(box(a0 - 0.2, FACE, 0, w + 0.4, 0.4, 0.1, "stone", { id: "sill" }));
  sc.places.door = { face: "S", x: CX, y: FACE, w: 1.1, h: 1.7, z: 0 };
  return { a0, a1, z1, w };
}

/* step 1: a hide on a pole across the mouth, drawn aside, and a fire */
function shelter(sc) {
  const { a0, a1 } = { a0: CX - 1.0, a1: CX + 1.0 }, y = FACE + 0.3, top = 1.9;
  sc.solids.push(group([
    box(a0 - 0.08, y, 0, 0.14, 0.14, top, "wood", { id: "p0" }), box(a1 - 0.06, y, 0, 0.14, 0.14, top, "wood", { id: "p1" }), box(a0 - 0.12, y - 0.02, top, a1 - a0 + 0.26, 0.14, 0.14, "wood", { id: "lint" }),
    prism("y", [[a0, top], [a0 + 0.95, top], [a0 + 0.78, 1.1], [a0 + 0.45, 0.35], [a0 + 0.1, 0.9]], y + 0.02, 0.05, "leather", { id: "hide" }),
    prism("y", [[a1 - 0.5, top], [a1, top], [a1 - 0.05, 0.9], [a1 - 0.3, 0.3]], y + 0.02, 0.05, "leather", { id: "hide2" }),
  ], { id: "hide-g" }));
  nat(sc, N.firePit, CX + 0.2, 5.0, 0.95, { half: 0.4 }, 0.5);
  if (sc.o.night) (sc.lamps ||= []).push({ x: CX + 0.2, y: 5.0, z: 0.45, floorZ: 0, pool: 1.7 });
  // a bedroll and a pack by the fire
  sc.solids.push(group([box(CX - 1.7, 4.4, 0, 1.2, 0.5, 0.16, "cloth", { id: "roll" }), box(CX - 1.7, 4.4, 0.16, 1.2, 0.16, 0.12, "red", { id: "roll2" }), box(CX + 1.7, 4.3, 0, 0.4, 0.3, 0.34, "leather", { id: "pack" })], { id: "camp" }));
}

/* step 2: a lantern on a post, a woodpile, a stump and a worn path */
function cave2(sc) {
  const S = sc.solids;
  S.push(lantern(sc, CX - 1.7, FACE + 0.9, 1.5, { post: true, pool: 1.5 }));
  const wp = [];
  for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < n; i++) wp.push(box(CX + 1.7 + (i + row * 0.5) * 0.24, FACE + 0.15, row * 0.22, 0.22, 1.0, 0.22, i % 2 ? "cork" : "wood", { id: "log" + row + i }));
  S.push(group(wp, { id: "pile" }));
  nat(sc, N.stump, CX + 0.9, 4.6, 1.1, {}, 0.5);
  nat(sc, N.dirtPath, CX, 6.0, 1.0, { axis: "y", len: 4.6, seed: 2 }, 0.04);
}

/* step 3: a plank front in the mouth, a door and a window, a porch with a roof on two posts */
function facade(sc, m) {
  const S = sc.solids, a0 = m.a0, a1 = m.a1, c = FACE + 0.14, lines = [];
  for (let x = a0 + 0.26; x < a1 - 0.1; x += 0.26) lines.push([[x, c, 0], [x, c, 2.0]]);
  S.push(prism("y", archPts(a0, a1, 0, m.z1), FACE, 0.14, "wood", { id: "front", lines, lineMat: "woodDark" }));
  S.push(...doorAt("S", c, CX - 0.85, CX + 0.25, 1.72, { leaf: "red" }), ...windowAt("S", c, CX + 0.55, CX + 1.0, 0.9, 1.38, { shut: "pine", cross: false }));
  windowGlow(sc, CX + 0.8, c + 0.9, 0.7);
  // the porch: a deck, two posts, a roof sloping out from the wall (the front wall's rock lip stays behind it)
  const x0 = CX - 1.9, x1 = CX + 1.9, y1 = FACE + 1.5;
  S.push(group([
    box(x0, c, 0, x1 - x0, y1 - c, 0.16, "woodDark", { boards: 0.3, id: "deck" }),
    box(x0 + 0.05, y1 - 0.18, 0.16, 0.14, 0.14, 2.35, "wood", { id: "post0" }), box(x1 - 0.19, y1 - 0.18, 0.16, 0.14, 0.14, 2.35, "wood", { id: "post1" }),
    box(x0 + 0.05, y1 - 0.2, 0.16, x1 - x0 - 0.1, 0.1, 0.07, "woodDark", { id: "rail-b" }), box(x0 - 0.0, y1 - 0.22, 2.42, x1 - x0, 0.24, 0.12, "wood", { id: "beam" }),
    prism("x", [[c - 0.05, 2.95], [y1 + 0.35, 2.5], [y1 + 0.35, 2.64], [c - 0.05, 3.09]], x0 - 0.3, x1 - x0 + 0.6, "woodDark", { id: "porch-roof" }),
    ...(sc.o.season === "winter" ? [prism("x", [[c, 3.1], [y1 + 0.3, 2.66], [y1 + 0.3, 2.74], [c, 3.18]], x0 - 0.2, x1 - x0 + 0.4, "snow", { id: "porch-snow" })] : []),
  ], { id: "porch" }));
  S.push(lantern(sc, x0 + 0.12, y1 - 0.11, 1.45, { floorZ: 0.16, pool: 1.3 }), lantern(sc, x1 - 0.12, y1 - 0.11, 1.45, { floorZ: 0.16, pool: 1.3 }));
  S.push(pole(x0 + 0.12, y1 - 0.11, 1.35, 0.12, 0.03, "iron"));
}

/* step 4: the waterfall down the east face, a pool, a stream and a bridge */
function falls(sc) {
  const S = sc.solids, xf = 9.4, night = sc.o.night, winter = sc.o.season === "winter";
  const wm = winter ? "snow" : "water", wh = winter ? "snow" : "water";
  // the water comes over the cliff top and falls in four sheets of two tones
  S.push(box(xf - 1.2, 2.5, CLIFF + 0.1, 1.3, 1.0, 0.04, wm, { id: "brook", shadow: false }));
  const sheets = [[2.3, 0.28], [2.58, 0.18], [2.78, 0.3], [3.06, 0.2]];
  const hi = [V("water-hi"), V("water-hi"), V("water")];
  const fall = [box(xf, 2.2, 0.15, 0.07, 1.1, CLIFF - 0.1, wm, { id: "fall" }), ...sheets.map(([y, w], i) => box(xf + 0.07, y + 0.08, 0.35 + (i % 2) * 0.5, 0.03, 0.07, CLIFF - 0.9 - (i % 2) * 0.5, winter ? "cream" : hi, { id: "streak" + i, shadow: false })), box(xf - 0.04, 2.15, CLIFF - 0.05, 0.14, 1.2, 0.08, "stone", { id: "lip" })];
  S.push(group(fall, { id: "fall-g" }));
  // the pool, with a rim of stones, foam at the foot, and the stream going out the front
  sc.ground.push(box(xf + 0.0, 1.5, 0, 2.3, 2.7, 0.05, wm, { id: "pool", shadow: false }), box(10.2, 4.1, 0, 0.8, 4.0, 0.04, wm, { id: "stream", shadow: false }));
  sc.ground.push(box(xf + 0.07, 2.2, 0.05, 0.6, 1.1, 0.02, "cream", { id: "foam", shadow: false }));
  for (const [x, y, s] of [[xf + 2.2, 1.6, 0.34], [xf + 2.3, 2.6, 0.3], [xf + 2.2, 3.7, 0.34], [xf + 0.4, 4.2, 0.3], [11.2, 1.4, 0.3]]) S.push(box(x, y, 0, s, s, 0.16 + hash(x + y) * 0.1, "stone", { id: `rim${x}${y}` }));
  for (const [x, y, s] of [[9.9, 4.6, 0.3], [10.9, 6.4, 0.3], [10.0, 7.1, 0.34]]) S.push(box(x, y, 0, s, s, 0.14, "stone", { id: `bank${x}${y}` }));
  nat(sc, N.reeds, 11.2, 3.5, 1.1, { seed: 3 }, 1.0); nat(sc, N.reeds, 10.0, 4.4, 1.0, { seed: 4 }, 1.0); nat(sc, N.reeds, 11.2, 5.0, 0.9, { seed: 6 }, 1.0);
  // a plank bridge over the stream, on two stone footings, with a rope rail
  S.push(group([
    box(9.7, 5.75, 0.0, 0.45, 0.9, 0.2, "stone", { id: "foot-w" }), box(11.0, 5.75, 0.0, 0.45, 0.9, 0.2, "stone", { id: "foot-e" }),
    box(9.75, 5.8, 0.2, 1.65, 0.8, 0.1, "wood", { boards: 0.28, id: "plank" }),
    box(9.78, 5.78, 0.3, 0.07, 0.07, 0.7, "woodDark", { id: "rp0" }), box(11.3, 5.78, 0.3, 0.07, 0.07, 0.7, "woodDark", { id: "rp1" }), box(9.78, 6.5, 0.3, 0.07, 0.07, 0.7, "woodDark", { id: "rp2" }), box(11.3, 6.5, 0.3, 0.07, 0.07, 0.7, "woodDark", { id: "rp3" }),
    box(9.78, 5.78, 0.9, 1.6, 0.05, 0.05, "rope", { id: "rl0" }), box(9.78, 6.52, 0.9, 1.6, 0.05, 0.05, "rope", { id: "rl1" }),
  ], { id: "bridge" }));
  void night;
}

/* step 5: the lookout cabin on the cliff top, lit windows in the rock, vines, a mast, stairs */
function hq(sc, m) {
  const S = sc.solids, top = CLIFF + 0.1;
  // the lookout cabin on the cliff, board and batten, a snow-capped roof, a lit window and a lantern
  const x0 = 5.9, x1 = 8.2, y0 = 2.15, y1 = 3.25;
  S.push(group([box(x0, y0, top, x1 - x0, y1 - y0, 1.3, "wood", { boards: 0.3, lineMat: "woodDark", id: "cab" }), box(x0 - 0.1, y0 - 0.05, top - 0.02, x1 - x0 + 0.2, y1 - y0 + 0.15, 0.12, "woodDark", { id: "cab-sill" })], { id: "cabin" }));
  S.push(snowRoof(x0 - 0.15, y0 - 0.3, x1 + 0.15, y1 + 0.35, top + 1.3, 0.8, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "woodDark", snow: sc.o.season === "winter", id: "cab-roof" }));
  S.push(...windowAt("S", y1, 6.2, 7.1, top + 0.55, top + 1.1, { shut: "pine" }), fb("S", y1, 7.4, 8.0, top, top + 1.0, 0, 0.05, "red", { boards: 0.2, lineMat: "red" }), fb("S", y1, 7.3, 8.1, top + 1.0, top + 1.08, 0, 0.1, "woodDark"), fb("S", y1, 7.3, 7.4, top, top + 1.0, 0, 0.1, "woodDark"), fb("S", y1, 8.0, 8.1, top, top + 1.0, 0, 0.1, "woodDark"));
  S.push(group(stoneStack(5.95, 2.3, 0.45, 0.45, top, top + 2.1, { base: 0.5, snow: sc.o.season === "winter" }), { id: "pipe" }));
  nat(sc, N.smoke, 6.17, 2.52, 1.0, {}, 0.1);
  S.push(lantern(sc, 8.3, y1 + 0.1, top + 0.95, { floorZ: top, pool: 1.0 }));
  windowGlow(sc, 6.65, y1 + 0.5, 0.8, top);
  // lit arch windows in the rock face, hidden behind the vines
  for (const [a, z] of [[7.0, 1.2], [8.1, 1.45]]) { S.push(prism("y", archPts(a, a + 0.55, z, z + 0.95, 5), FACE, 0.05, WIN, { id: `rw${a}` })); S.push(prism("y", archPts(a - 0.1, a + 0.65, z - 0.1, z + 1.1, 5), FACE - 0.01, 0.03, ROCKLO, { id: `rf${a}` })); windowGlow(sc, a + 0.28, FACE + 0.9, 0.7); }
  // vines: strips hanging from the cliff top over the face, with leaf clumps at their ends
  const vines = [];
  for (const [x, len] of [[1.4, 1.5], [1.7, 1.0], [2.3, 1.8], [3.7, 1.2], [4.1, 1.6], [4.35, 0.9], [6.1, 0.9], [8.6, 1.5], [8.9, 1.1], [9.1, 1.7]]) {
    vines.push(box(x, FACE, CLIFF - len, 0.11, 0.05, len + 0.05, sc.o.season === "autumn" ? "pumpkin" : sc.o.season === "winter" ? "pine" : "leaf", { id: `vine${x}`, shadow: false }));
    vines.push(box(x - 0.1, FACE, CLIFF - len - 0.12, 0.31, 0.07, 0.22, sc.o.season === "autumn" ? "marigold" : "moss", { id: `vc${x}`, shadow: false }));
  }
  S.push(group(vines, { id: "vines" }));
  // the mast on the right crag's peak: a steel pole, two crossbars and a red lamp
  const [px, py, pz] = [7.64, 1.05, 5.0];
  S.push(group([box(px - 0.05, py - 0.05, pz - 0.1, 0.1, 0.1, 1.7, "steel", { id: "mast" }), box(px - 0.35, py - 0.03, pz + 0.7, 0.7, 0.06, 0.05, "steel", { id: "bar1" }), box(px - 0.22, py - 0.03, pz + 1.1, 0.44, 0.06, 0.05, "steel", { id: "bar2" }), box(px - 0.07, py - 0.07, pz + 1.6, 0.14, 0.14, 0.14, sc.o.night ? "red" : "iron", { id: "beacon" })], { id: "mast-g" }));
  sc.places.roof = [px, py, pz + 1.74];
  // stairs up the west end of the face: six steps of stone to the cliff top
  const st = []; for (let i = 0; i < 6; i++) st.push(box(0.85 + i * 0.48, FACE, 0, 0.5, 0.75, 0.5 * (i + 1) * 0.98, "stone", { id: "st" + i, courses: [] }));
  S.push(group(st, { id: "stairs" }));
  S.push(lantern(sc, 1.1, FACE + 0.4, 0.49, { floorZ: 0.49, pool: 0.9 }));
}

function plants(sc, step) {
  const winter = sc.o.season === "winter";
  tree(sc, "pine", 0.5, 6.2, 1.5, { seed: 3 }); tree(sc, "pine", 0.6, 1.4, 1.7, { seed: 5 });
  if (step < 4) { tree(sc, "broadleaf", 11.0, 6.4, 1.1, { seed: 8 }); tree(sc, "pine", 11.3, 1.5, 1.4, { seed: 9 }); nat(sc, N.boulder, 10.3, 3.2, 1.3, { seed: 3, moss: !winter }, 0.9); nat(sc, N.fern, 10.0, 4.6, 1.2, { seed: 4 }, 0.5); }
  else { tree(sc, "broadleaf", 11.3, 7.2, 1.0, { seed: 8 }); tree(sc, "pine", 11.4, 0.9, 1.4, { seed: 9 }); }
  nat(sc, N.boulder, 9.0, 4.4, 1.2, { seed: 7, moss: !winter }, 0.9);
  nat(sc, N.rocks, 5.4, 7.3, 1.3, { seed: 6, snow: winter }, 0.5);
  for (const [x, y, s, i] of [[2.2, 3.9, 1.1, 1], [7.7, 4.2, 1.2, 2], [0.6, 4.4, 1.0, 3], [8.4, 3.8, 1.0, 5]]) nat(sc, winter ? N.snowDrift : N.fern, x, y, s, { seed: i }, 0.5);
  if (!winter) { for (const [x, y, i] of [[6.4, 6.6, 1], [4.7, 7.5, 2], [8.8, 7.2, 3], [3.9, 3.9, 4]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 3.5, 4.2, 1.1, { seed: 1, color: "marigold" }, 0.3); }
  leaves(sc, 1.2, 4.6, 1.2, 12); leaves(sc, 8.8, 6.8, 1.8, 12);
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc); massif(sc, step);
  const m = mouth(sc, step);
  if (step === 1) shelter(sc);
  if (step === 2) cave2(sc);
  if (step >= 3) { cave2(sc); facade(sc, m); }
  if (step >= 4) falls(sc);
  if (step >= 5) hq(sc, m);
  // the yard on its own grid, west of the path and clear of the camp, and the flag clear of both
  yardPad(sc, 0.9, 5.2, 4, 3, { cell: 0.85, mat: "stone" });
  sc.solids.push(flagPole(sc, 8.0, 5.7, 3.2));
  if (step === 1) sc.solids = sc.solids.filter((s) => s.id !== "stump");
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Rock shelter", "Cave", "Cave with a door", "Waterfall cave", "Hidden headquarters"].map((name, i) => ({ id: "cave" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
