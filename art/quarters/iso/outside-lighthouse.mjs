/* The Lighthouse from outside, in isometric (design batch D20).

   Five steps, each adding to the one before:
     1 Beacon fire    a stone cairn with a fire on it, a woodpile, a small stone store with a door
     2 Day mark       a short tower banded red and cream, a pennant on its top, the store still beside it
     3 Harbor light   the tower rises, gets a gallery and a lantern room with a lamp, a jetty and a rowboat
     4 Lighthouse     the tower rises again; the keeper's cottage (cream walls, red roof, chimney, porch)
     5 Light station  + a boathouse with a ramp to the sea, a radio mast, a fence, steps down to the jetty
   World: x east, y south, z up; 12 by 8. The island's top is z = 0, the sea's surface z = -0.55. By night
   the lantern lights and throws a beam, the porch lamps and windows glow. In winter the roofs, rocks and
   the island's top take snow. The places: sc.places.door, .roof, .yard (4 by 3 on its own grid), .flag. */

import { box, group, N, V, prism, fb, windowAt, doorAt, scene, nat, tree, groundTop, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, flatDrawing, standDrawing, render, hash, extrude, shadowPlate, lathe, WIN, stoneStack } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";
import { revolve } from "./kit.mjs";

export { render };
export const W = 12, D = 8, NAME = "Lighthouse";
const T = [4.4, 2.5], SEA = -0.55;
const COT = { x0: 0.8, y0: 3.6, x1: 3.5, y1: 5.7 };

function seaAndIsland(sc, step) {
  const winter = sc.o.season === "winter";
  sc.floor.push(box(0, 0, -1.2, W, D, 0.65, "water", { courses: [-0.9], lineMat: "water", id: "sea" }));
  // the island: two shelves of rock and a top of turf, cut like a diorama; a spur of rock into the sea
  sc.floor.push(extrude([[0.4, 0.3], [8.8, 0.3], [8.8, 5.2], [8.4, 6.7], [0.4, 6.7]], -1.2, 0, "stone", { top: groundTop(sc, "grass"), id: "island" }));
  sc.floor.push(box(0.4, 6.7, -1.2, 5.6, 0.7, 0.9, "stone", { id: "shelf" }), box(8.8, 0.9, -1.2, 0.5, 2.0, 0.8, "stone", { id: "spur" }));
  // strata lines on the island's two faces
  for (const [x, y, w, d, h, i] of [[8.8, 5.2, 0.4, 0.4, 0.55, 0], [9.0, 5.8, 0.5, 0.5, 0.35, 1], [6.4, 7.4, 0.5, 0.4, 0.3, 2]]) sc.floor.push(box(x, y, SEA, w, d, h + 0.1, "stone", { id: "reef" + i }));
  // foam along the shore, and a few crests on the water
  const hi = [V("water-hi"), V("water-hi"), V("water-hi")];
  for (let i = 0; i < 7; i++) sc.ground.push(box(8.84, 0.5 + i * 0.7 + (i % 2) * 0.1, SEA, 0.2, 0.42, 0.02, hi, { id: "foamE" + i, shadow: false }));
  for (let i = 0; i < 7; i++) sc.ground.push(box(0.6 + i * 0.85 + (i % 2) * 0.1, 6.74, SEA, 0.5, 0.18, 0.02, hi, { id: "foamS" + i, shadow: false }));
  for (const [x, y, w, i] of [[10.2, 1.6, 0.9, 1], [11.0, 6.0, 0.8, 2], [9.8, 7.3, 0.9, 3], [10.4, 3.0, 0.7, 4], [7.8, 7.5, 0.6, 5], [11.2, 2.2, 0.6, 6]]) sc.ground.push(box(x, y, SEA, w, 0.08, 0.02, hi, { id: "crest" + i, shadow: false }));
  void winter;
}

/* a tower: bands of red and cream, a frustum each */
function tower(sc, view, h, r0, r1, id) {
  const [x, y] = T, n = Math.max(3, Math.round(h / 1.0)), parts = [];
  const rad = (z) => r0 + (r1 - r0) * (z / h);
  for (let i = 0; i < n; i++) {
    const z0 = (h * i) / n, z1 = (h * (i + 1)) / n;
    parts.push(lathe(x, y, z0, view, W, D, [[rad(z1), z1 - z0], [rad(z0), 0]], i % 2 ? "cream" : "red", { id: `${id}b${i}` }));
  }
  parts.push(lathe(x, y, 0, view, W, D, [[r0 + 0.1, 0.3], [r0 + 0.15, 0]], "stone", { id: id + "foot" }));
  return parts;
}
/* the gallery, the lantern room and its cap, on a tower of height h and top radius r */
function lantern_(sc, view, h, r) {
  const [x, y] = T, parts = [], gl = sc.o.night ? "lit" : "glass";
  parts.push(lathe(x, y, h, view, W, D, [[r + 0.32, 0.1], [r + 0.32, 0]], "iron", { id: "gal" }));
  for (let i = 0; i < 12; i++) { const a = (i / 12) * Math.PI * 2; parts.push(box(x + Math.cos(a) * (r + 0.28) - 0.025, y + Math.sin(a) * (r + 0.28) - 0.025, h + 0.1, 0.05, 0.05, 0.42, "iron", { id: "rail" + i })); }
  const lr = r * 0.72;
  parts.push(lathe(x, y, h + 0.1, view, W, D, [[lr, 0.78], [lr * 1.04, 0]], gl, { id: "lant", top: false }));
  for (let i = 0; i < 4; i++) { const a = (i / 4) * Math.PI * 2 + Math.PI / 4; parts.push(box(x + Math.cos(a) * lr - 0.03, y + Math.sin(a) * lr - 0.03, h + 0.1, 0.06, 0.06, 0.78, "iron", { id: "mul" + i })); }
  parts.push(lathe(x, y, h + 0.88, view, W, D, [[0.0, 0.5], [lr + 0.2, 0.0]], "red", { id: "cap" }), lathe(x, y, h + 0.86, view, W, D, [[lr + 0.22, 0.05], [lr + 0.22, 0]], "iron", { id: "capr" }));
  parts.push(box(x - 0.03, y - 0.03, h + 1.38, 0.06, 0.06, 0.3, "iron", { id: "vane" }));
  const top = h + 1.68;
  if (sc.o.night) {
    const lz = h + 0.5;
    sc.overlay.push(({ pj, S }) => {
      const [cx, cy] = pj(x, y, lz), L = 5.5 * S;
      const wedge = (k, op) => `<path d="M${cx.toFixed(1)} ${(cy - 0.1 * S).toFixed(1)}L${(cx + L).toFixed(1)} ${(cy - 1.2 * S * k + 0.8 * S).toFixed(1)}V${(cy + 1.6 * S * k + 0.8 * S).toFixed(1)}L${cx.toFixed(1)} ${(cy + 0.1 * S).toFixed(1)}Z" fill="var(--vb-lit)" fill-opacity="${op}"/>`;
      const wl = (k, op) => `<path d="M${cx.toFixed(1)} ${(cy - 0.1 * S).toFixed(1)}L${(cx - L * 0.75).toFixed(1)} ${(cy - 1.0 * S * k + 0.5 * S).toFixed(1)}V${(cy + 1.3 * S * k + 0.5 * S).toFixed(1)}L${cx.toFixed(1)} ${(cy + 0.1 * S).toFixed(1)}Z" fill="var(--vb-lit)" fill-opacity="${op}"/>`;
      return { svg: wedge(1, 0.09) + wedge(0.5, 0.11) + wl(1, 0.06) + wl(0.5, 0.08) + `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.9 * S).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".14"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.45 * S).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".3"/>`, bbox: [cx - L * 0.75, cy - 1.4 * S, cx + L, cy + 2.4 * S] };
    });
  }
  return { parts, top };
}

/* step 1: a cairn with a fire */
function beacon(sc) {
  const [x, y] = T, S = sc.solids, st = [];
  const rows = [[1.5, 0.45, 0], [1.2, 0.4, 0.45], [0.9, 0.38, 0.85]];
  for (const [w, h, z] of rows) { const n = Math.round(w / 0.4); for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) st.push(box(x - w / 2 + i * (w / n), y - w / 2 + j * (w / n), z, w / n - 0.02, w / n - 0.02, h, (i + j) % 2 ? "stone" : "cork", { id: `c${z}${i}${j}` })); }
  S.push(group(st, { id: "cairn" }));
  S.push(box(x - 0.42, y - 0.42, 1.23, 0.84, 0.84, 0.1, "iron", { id: "pan" }));
  const night = sc.o.night;
  S.push(group([revolve(x, y, 1.33, [[0, 1.05], [0.2, 0.5], [0.34, 0.12], [0.3, 0]], "red", { n: 8, id: "fl1" }), revolve(x, y, 1.33, [[0, 0.78], [0.14, 0.38], [0.22, 0.08], [0.2, 0]], "pumpkin", { n: 8, id: "fl2" }), revolve(x, y, 1.33, [[0, 0.46], [0.08, 0.2], [0.12, 0.02], [0.1, 0]], "lit", { n: 8, id: "fl3" })], { id: "flame" }));
  if (night) sc.overlay.push(({ pj, S: s }) => { const [cx, cy] = pj(x, y, 1.9); return { svg: `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(1.5 * s).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".1"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.9 * s).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".14"/>`, bbox: [cx - 1.5 * s, cy - 1.5 * s, cx + 1.5 * s, cy + 1.5 * s] }; });
  if (night) flatDrawing(sc, ({ pj, S: s }) => { const [cx, cy] = pj(x, y, 0); const e = (m, op) => `<ellipse cx="${cx.toFixed(1)}" cy="${(cy + 0.1 * s).toFixed(1)}" rx="${(1.2247 * 2.2 * s * m).toFixed(1)}" ry="${(0.7071 * 2.2 * s * m).toFixed(1)}" fill="var(--vb-lit)" fill-opacity="${op}"/>`; return { svg: e(1, 0.08) + e(0.6, 0.1), bbox: [cx - 3.1 * s, cy - 1.7 * s, cx + 3.1 * s, cy + 1.7 * s] }; }, x, y);
  sc.places.roof = [x, y, 2.4];
}
function woodpile(sc, x, y) {
  const out = []; for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < n; i++) out.push(box(x + (i + row * 0.5) * 0.24, y, row * 0.22, 0.22, 0.9, 0.22, i % 2 ? "cork" : "wood", { id: `lg${row}${i}` }));
  sc.solids.push(group(out, { id: "pile" }));
}
/* the stone store, steps 1 to 3 */
function store(sc) {
  const x0 = 1.0, x1 = 2.9, y0 = 4.3, y1 = 5.6, S = sc.solids;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, 1.15, "stone", { courses: [0.3, 0.6, 0.9], lineMat: "stone", id: "store" })], { id: "store-g" }));
  S.push(snowRoof(x0 - 0.2, y0 - 0.25, x1 + 0.2, y1 + 0.25, 1.15, 0.7, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "woodDark", snow: sc.o.season === "winter", id: "store-roof" }));
  S.push(...doorAt("S", y1, 1.35, 2.0, 0.95, { leaf: "woodDark" }), lantern(sc, 2.3, y1 + 0.1, 0.85, { floorZ: 0, pool: 1.0 }));
  sc.places.door = { face: "S", x: 1.7, y: y1, w: 0.65, h: 0.95, z: 0 };
}

/* the keeper's cottage, steps 4 and 5 */
function cottage(sc) {
  const { x0, y0, x1, y1 } = COT, S = sc.solids, h = 1.6;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, h, "plaster", { id: "cot" }), box(x0 - 0.05, y0 - 0.05, 0, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.18, "stone", { id: "cot-plinth" })], { id: "cottage" }));
  S.push(snowRoof(x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, h, 1.0, { axis: "x", ends: ["open", "open"], ovr: [0.15, 0.15], shrink: [0.15, 0.15], mat: "red", gable: "plaster", fascia: "cream", snow: sc.o.season === "winter", id: "cot-roof" }));
  S.push(...doorAt("S", y1, 1.45, 2.15, 1.35, { leaf: "blue" }), ...windowAt("S", y1, 2.55, 3.2, 0.7, 1.3, { shut: "blue", sill: "stone" }), ...windowAt("S", y1, 0.95, 1.2, 0.8, 1.25, { cross: false }));
  S.push(...windowAt("E", x1, 4.2, 4.9, 0.7, 1.3, { shut: "blue", sill: "stone" }));
  S.push(group(stoneStack(1.0, 3.75, 0.4, 0.4, h, h + 1.5, { base: 0.5, snow: sc.o.season === "winter" }), { id: "cot-pipe" }));
  nat(sc, N.smoke, 1.2, 3.95, 1.0, {}, 0.1);
  // a porch step and a lantern either side of the door
  S.push(box(1.35, y1, 0, 0.9, 0.4, 0.12, "stone", { id: "step" }));
  S.push(lantern(sc, 1.28, y1 + 0.1, 1.15, { floorZ: 0, pool: 1.2 }), lantern(sc, 2.32, y1 + 0.1, 1.15, { floorZ: 0, pool: 1.2 }));
  windowGlow(sc, 2.9, y1 + 0.5, 0.8); windowGlow(sc, x1 + 0.5, 4.5, 0.8);
  sc.places.door = { face: "S", x: 1.8, y: y1, w: 0.7, h: 1.35, z: 0 };
}

/* the jetty and the boat, step 3 on */
function jetty(sc, step) {
  const S = sc.solids, y0 = 3.9, y1 = 4.7, x0 = 8.8, x1 = step >= 5 ? 11.7 : 11.2;
  const posts = []; for (const x of [9.2, 10.0, 10.8, 11.5].filter((x) => x < x1)) for (const y of [y0 + 0.05, y1 - 0.15]) posts.push(box(x, y, SEA - 0.4, 0.12, 0.12, 0.45 - SEA, "woodDark", { id: `pi${x}${y}` }));
  S.push(group([...posts, box(x0, y0, 0.0, x1 - x0, y1 - y0, 0.1, "wood", { boards: 0.3, id: "deck" }), box(x1 - 0.12, y0 - 0.05, 0.1, 0.12, 0.12, 0.35, "woodDark", { id: "bol0" }), box(x1 - 0.12, y1 - 0.07, 0.1, 0.12, 0.12, 0.35, "woodDark", { id: "bol1" })], { id: "jetty" }));
  sc.ground.push(shadowPlate([[x0, y1], [x1 + 0.1, y1], [x1 + 0.5, y1 + 0.45], [x0 + 0.3, y1 + 0.45]], SEA, "jshadow"));
  S.push(lantern(sc, x1 - 0.3, y0 + 0.2, 0.6, { post: true, floorZ: 0.1, pool: 1.0 }));
  // the rowboat, moored at the jetty's side: a hull in plan, a dark inside, two thwarts, an oar
  const bx = 9.6, by = 5.0, hull = [[bx, by], [bx + 1.5, by], [bx + 1.95, by + 0.28], [bx + 1.5, by + 0.56], [bx, by + 0.56], [bx - 0.1, by + 0.28]];
  sc.ground.push(shadowPlate(hull.map(([x, y]) => [x + 0.14, y + 0.16]), SEA, "bshadow"));
  S.push(group([extrude(hull, SEA, 0.1, "red", { id: "hull", top: "woodDark" }), box(bx + 0.5, by + 0.06, 0.1, 0.12, 0.44, 0.04, "wood", { id: "th1" }), box(bx + 1.1, by + 0.06, 0.1, 0.12, 0.44, 0.04, "wood", { id: "th2" }), box(bx + 0.1, by + 0.5, 0.1, 1.3, 0.05, 0.05, "cream", { id: "strake" })], { id: "boat" }));
  S.push(box(bx + 1.0, by + 0.22, 0.14, 0.9, 0.04, 0.04, "wood", { id: "oar" }));
}

/* step 5: the boathouse, the mast, a fence and steps */
function station(sc) {
  const S = sc.solids, x0 = 6.4, x1 = 8.5, y0 = 0.9, y1 = 2.5;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, 1.5, "plaster", { id: "bh" }), box(x0 - 0.05, y0 - 0.05, 0, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.16, "stone", { id: "bh-p" })], { id: "boathouse" }));
  S.push(snowRoof(x0 - 0.25, y0 - 0.3, x1 + 0.25, y1 + 0.3, 1.5, 0.9, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "red", gable: "plaster", fascia: "cream", snow: sc.o.season === "winter", id: "bh-roof" }));
  S.push(fb("S", y1, 6.8, 8.1, 0.0, 1.15, 0, 0.06, "woodDark", { boards: 0.25, lineMat: "woodDark" }), fb("S", y1, 6.7, 8.2, 1.15, 1.25, 0, 0.1, "wood"), fb("S", y1, 6.7, 6.8, 0, 1.15, 0, 0.1, "wood"), fb("S", y1, 8.1, 8.2, 0, 1.15, 0, 0.1, "wood"));
  S.push(...windowAt("S", y1, 6.45, 6.65, 1.15, 1.35, { cross: false }));
  S.push(lantern(sc, 6.55, y1 + 0.1, 1.15, { floorZ: 0, pool: 1.1 }));
  // the radio mast on the keeper's cottage roof, with a red lamp and guy lines
  const mx = 3.0, my = 4.4, mz = 2.55;
  S.push(group([box(mx - 0.04, my - 0.04, mz, 0.08, 0.08, 1.9, "steel", { id: "mast" }), box(mx - 0.3, my - 0.03, mz + 1.0, 0.6, 0.06, 0.05, "steel", { id: "mb1" }), box(mx - 0.2, my - 0.03, mz + 1.4, 0.4, 0.06, 0.05, "steel", { id: "mb2" }), box(mx - 0.07, my - 0.07, mz + 1.9, 0.14, 0.14, 0.14, sc.o.night ? "red" : "iron", { id: "mlamp" })], { id: "mast-g" }));
  // a fence of white pickets along the cottage's front, with a gate, and a bed of flowers
  const fe = [];
  for (let x = 0.6; x < 4.1; x += 0.3) { if (x > 1.2 && x < 2.5) continue; fe.push(box(x, 6.15, 0, 0.1, 0.06, 0.55, "cream", { id: `pk${x.toFixed(1)}` })); }
  fe.push(box(0.55, 6.17, 0.15, 0.6, 0.04, 0.06, "cream", { id: "r1" }), box(2.5, 6.17, 0.15, 1.6, 0.04, 0.06, "cream", { id: "r2" }));
  sc.solids.push(group(fe, { id: "fence" }));
  // steps cut into the rock down to the jetty, from the yard
  const st = []; for (let i = 0; i < 3; i++) st.push(box(8.0 + i * 0.28, 4.0, -0.18 * (i + 1) + 0.0, 0.3, 0.8, 0.18, "stone", { id: "rs" + i }));
  void st;
  sc.places.roof = [mx, my, mz + 2.04];
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  seaAndIsland(sc, step);
  const winter = sc.o.season === "winter";
  if (step === 1) { beacon(sc); woodpile(sc, 5.6, 2.6); }
  if (step <= 3) store(sc);
  if (step >= 2 && step <= 3) {
    const h = step === 2 ? 3.4 : 4.6;
    const parts = tower(sc, view, h, 0.9, step === 2 ? 0.55 : 0.62, "t" + step);
    if (step === 3) { const l = lantern_(sc, view, h, 0.62); parts.push(...l.parts); sc.places.roof = [T[0], T[1], l.top]; }
    sc.solids.push(group(parts, { id: "tower" }));
    sc.solids.push(box(T[0] - 0.3, T[1] + 0.82, 0, 0.6, 0.12, 1.0, "woodDark", { id: "tdoor" }), box(T[0] - 0.36, T[1] + 0.78, 1.0, 0.72, 0.18, 0.1, "stone", { id: "tlint" }));
    if (step === 2) { sc.solids.push(box(T[0] - 0.03, T[1] - 0.03, h, 0.06, 0.06, 1.0, "woodDark", { id: "mastpole" }), prism("y", [[T[0] + 0.03, h + 0.95], [T[0] + 0.75, h + 0.83], [T[0] + 0.03, h + 0.7]], T[1] - 0.012, 0.024, "red", { id: "pen" })); sc.places.roof = [T[0], T[1], h + 1.0]; }
    if (step === 3) sc.places.door = { face: "S", x: T[0], y: T[1] + 0.9, w: 0.6, h: 1.0, z: 0 };
  }
  if (step >= 4) {
    const h = step === 4 ? 5.6 : 5.6;
    const parts = tower(sc, view, h, 0.95, 0.66, "t4"), l = lantern_(sc, view, h, 0.66); parts.push(...l.parts);
    sc.solids.push(group(parts, { id: "tower" }));
    sc.solids.push(box(T[0] - 0.3, T[1] + 0.86, 0, 0.6, 0.12, 1.0, "woodDark", { id: "tdoor" }), box(T[0] - 0.36, T[1] + 0.82, 1.0, 0.72, 0.18, 0.1, "stone", { id: "tlint" }));
    sc.places.roof = [T[0], T[1], l.top];
    cottage(sc);
  }
  if (step >= 3) jetty(sc, step);
  if (step >= 5) station(sc);
  // the yard: four by three on its own grid, on the open turf east of the tower's door
  yardPad(sc, 4.6, 3.8, 4, 3, { cell: 0.8, mat: "stone" });
  sc.solids.push(flagPole(sc, 8.3, 3.0, 3.0));
  // plants of the headland: wind-bent pines, rocks, grass, flowers
  tree(sc, "pine", 0.9, 1.0, 1.3, { seed: 3 }); tree(sc, "pine", 1.9, 1.6, 1.0, { seed: 5 });
  nat(sc, N.boulder, 7.6, 5.9, 1.3, { seed: 7, moss: !winter, snow: winter }, 0.9); nat(sc, N.rocks, 3.6, 6.2, 1.3, { seed: 6, snow: winter }, 0.5); nat(sc, N.boulder, 8.4, 1.3, 1.5, { seed: 2 }, 0.9);
  if (step < 5) nat(sc, N.boulder, 7.4, 1.8, 1.2, { seed: 4, snow: winter }, 0.9);
  if (!winter) { for (const [x, y, i] of [[3.9, 5.6, 1], [5.4, 0.9, 2], [8.0, 6.3, 3], [4.2, 4.4, 4], [2.4, 0.9, 5]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, step >= 4 ? 3.9 : 3.3, 6.1, 1.1, { seed: 1, color: "rose" }, 0.3); nat(sc, N.bush, 0.8, 6.0, 1.1, { seed: 2 }, 0.5); } else nat(sc, N.snowDrift, 3.4, 6.1, 1.2, { seed: 2 }, 0.3);
  leaves(sc, 1.5, 1.5, 1.2, 8);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Beacon fire", "Day mark", "Harbor light", "Lighthouse", "Light station"].map((name, i) => ({ id: "lighthouse" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
