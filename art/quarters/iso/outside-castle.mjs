/* The Castle keep from outside, in isometric (design batch D21).

   Five steps, each adding to the one before:
     1 Palisade     a ring of sharpened logs with a plank gate, a thatched hut, a fire and a woodpile
     2 Watchtower   + a timber watchtower on four legs, with a ladder, a rail and a roof
     3 Keep         a stone keep with battlements, an arched door with steps, a stair turret and a banner;
                    the palisade shrinks to stakes at the back and sides
     4 Walled keep  + curtain walls with battlements, a gatehouse with a portcullis, four square corner
                    towers, a hall in the courtyard and a well
     5 Castle       + round towers with red cones, a double-towered gatehouse, turrets on the keep, banners,
                    a stable, lit windows and torches at the gate
   World: x east, y south, z up; 12 by 8. The compound stands east of the yard; the gate faces south and the
   tall pieces stand beside it, never in front. The places: sc.places.door, .roof, .yard (4 by 3 on its own
   grid), .flag. By night the lamps, torches and windows glow; in winter the roofs and walls take snow. */

import { box, group, N, V, prism, archPts, fb, windowAt, winL, doorAt, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, render, hash, lathe, WIN, crenel, extrude } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Castle keep";
const CX = 7.7, KY = 1.9;

const wall = (x0, y0, x1, y1, h, id, mat = "stone") => box(x0, y0, 0, x1 - x0, y1 - y0, h, mat, { courses: [0.45, 0.9, 1.35, 1.8, 2.25, 2.7, 3.15, 3.6, 4.05], lineMat: "stone", id });
/* a palisade run: planks with seams and a sawtooth of sharpened tops; axis x runs along x at y = c */
function palisade(axis, a, b, c, h, id) {
  const pts = [[a, h - 0.05]]; for (let t = a; t + 0.3 <= b + 0.001; t += 0.3) pts.push([t + 0.04, h - 0.02], [t + 0.15, h + 0.3], [t + 0.26, h - 0.02]);
  pts.push([b, h - 0.05]);
  const body = axis === "x" ? box(a, c, 0, b - a, 0.24, h, "wood", { boards: 0.3, lineMat: "woodDark", id: id + "b" }) : box(c, a, 0, 0.24, b - a, h, "wood", { boards: 0.3, lineMat: "woodDark", id: id + "b" });
  const saw = axis === "x" ? prism("y", pts.concat([[b, h - 0.12], [a, h - 0.12]].slice(0, 0)), c, 0.24, "wood", { id: id + "s" }) : prism("x", pts, c, 0.24, "wood", { id: id + "s" });
  return group([body, saw, axis === "x" ? box(a, c + 0.24, 0.55, b - a, 0.05, 0.08, "woodDark", { id: id + "r" }) : box(c + 0.24, a, 0.55, 0.05, b - a, 0.08, "woodDark", { id: id + "r" })], { id });
}
function ground(sc) {
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "dirt", { courses: [-0.34, -0.17], lineMat: "dirt", id: "slab" }), box(0, 0, 0, W, D, 0.03, groundTop(sc, "grass"), { id: "turf" }));
}
const seasonRoof = (sc) => sc.o.season === "winter";

/* the gate in a palisade or a wall: posts, a lintel, a plank leaf, lanterns */
function gate(sc, y, a0, a1, h, arch = false) {
  const S = sc.solids, m = (a0 + a1) / 2;
  if (!arch) {
    S.push(group([box(a0 - 0.22, y - 0.02, 0, 0.3, 0.3, h + 0.5, "woodDark", { id: "gp0" }), box(a1 - 0.08, y - 0.02, 0, 0.3, 0.3, h + 0.5, "woodDark", { id: "gp1" }), box(a0 - 0.26, y - 0.04, h + 0.2, a1 - a0 + 0.52, 0.34, 0.3, "wood", { id: "glin" })], { id: "gateposts" }));
    S.push(...doorAt("S", y + 0.24, a0 + 0.08, a1 - 0.08, h - 0.05, { leaf: "wood", frame: "woodDark" }));
    S.push(lantern(sc, a0 - 0.1, y + 0.4, h + 0.25, { post: true, pool: 1.5 }), lantern(sc, a1 + 0.1, y + 0.4, h + 0.25, { post: true, pool: 1.5 }));
    sc.places.door = { face: "S", x: m, y: y + 0.24, w: a1 - a0 - 0.2, h: h - 0.05, z: 0 };
  }
  void m;
}
function arched(sc, c, a0, a1, z1, id, o = {}) {
  const S = sc.solids, lines = []; for (let x = a0 + 0.2; x < a1 - 0.1; x += 0.2) lines.push([[x, c + 0.1, 0], [x, c + 0.1, z1 - 0.25]]);
  S.push(prism("y", archPts(a0 - 0.25, a1 + 0.25, 0, z1 + 0.25), c, 0.08, "stone", { id: id + "-surr" }));
  S.push(prism("y", archPts(a0, a1, 0, z1), c, 0.12, o.leaf || "wood", { id: id + "-leaf", lines, lineMat: "woodDark" }));
  if (o.bars) { const bars = []; for (let x = a0 + 0.12; x < a1 - 0.05; x += 0.2) bars.push(box(x, c + 0.12, z1 - 1.0, 0.05, 0.05, 0.9, "iron", { id: id + "bar" + bars.length })); bars.push(box(a0 + 0.1, c + 0.12, z1 - 0.55, a1 - a0 - 0.2, 0.05, 0.05, "iron", { id: id + "bh" })); S.push(group(bars, { id: id + "-port" })); }
}
function hut(sc, x0, y0, x1, y1, h, roofH) {
  const S = sc.solids;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, h, "wood", { boards: 0.28, lineMat: "woodDark", id: "hut" }), box(x0 - 0.04, y0 - 0.04, 0, x1 - x0 + 0.08, y1 - y0 + 0.08, 0.1, "stone", { id: "hut-s" })], { id: "hutg" }));
  S.push(snowRoof(x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, h, roofH, { axis: "x", ends: ["open", "open"], ovr: [0.15, 0.15], shrink: [0.15, 0.15], mat: "straw", gable: "wood", fascia: "straw", snow: seasonRoof(sc), id: "hut-roof" }));
  S.push(...doorAt("S", y1, (x0 + x1) / 2 - 0.3, (x0 + x1) / 2 + 0.3, h - 0.15, { leaf: "woodDark" }), ...winL(sc, "S", y1, x0 + 0.22, x0 + 0.52, 0.45, 0.8, { cross: false }));
}
function woodpile(sc, x, y) { const out = []; for (const [row, n] of [[0, 4], [1, 3], [2, 2]]) for (let i = 0; i < n; i++) out.push(box(x + (i + row * 0.5) * 0.24, y, row * 0.22, 0.22, 0.9, 0.22, i % 2 ? "cork" : "wood", { id: `lg${row}${i}` })); sc.solids.push(group(out, { id: "pile" })); }

/* steps 1 and 2: the palisade ring */
function ring(sc, step) {
  const X0 = CX - 3.3, X1 = CX + 3.1, Y0 = 1.3, Y1 = 5.0, S = sc.solids;
  if (step <= 2) {
    S.push(palisade("x", X0, CX - 0.6, Y1, 1.7, "pS0"), palisade("x", CX + 0.6, X1, Y1, 1.7, "pS1"));
  } else if (step === 3) {
    S.push(palisade("x", X0, X0 + 0.9, Y1, 1.5, "pS0"), palisade("x", X1 - 0.9, X1, Y1, 1.5, "pS1"));
  }
  S.push(palisade("x", X0, X1, Y0, 1.7, "pN"), palisade("y", Y0, Y1, X0, 1.7, "pW"), palisade("y", Y0, Y1 + 0.24, X1, 1.7, "pE"));
}

function palisadeSteps(sc, step) {
  const S = sc.solids;
  gate(sc, 5.0, CX - 0.6, CX + 0.6, 1.55);
  hut(sc, CX - 2.5, 2.1, CX - 0.9, 3.4, 1.0, 0.7);
  nat(sc, N.firePit, CX + 0.4, 3.9, 0.9, { half: 0.4 }, 0.5);
  if (sc.o.night) (sc.lamps ||= []).push({ x: CX + 0.4, y: 3.9, z: 0.45, floorZ: 0, pool: 1.8 });
  woodpile(sc, CX - 0.5, 1.7);
  S.push(group([box(CX + 1.9, 2.0, 0, 0.5, 0.5, 0.45, "wood", { id: "crate1", boards: 0.25 }), box(CX + 2.1, 2.6, 0, 0.4, 0.4, 0.34, "cork", { id: "crate2" })], { id: "crates" }));
  sc.places.roof = [CX - 1.7, 2.75, 1.0 + 0.7];
  if (step === 1) sc.places.roof = [CX - 1.7, 2.75, 1.7];
}
function watchtower(sc) {
  const S = sc.solids, x0 = CX + 1.5, y0 = 1.7, s = 1.1, z = 3.0, parts = [];
  for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) parts.push(box(x0 + dx * (s - 0.16), y0 + dy * (s - 0.16), 0, 0.16, 0.16, z, "woodDark", { id: "leg" + dx + dy }));
  parts.push(box(x0 + 0.02, y0 + 0.02, 1.4, s - 0.04, 0.06, 0.07, "wood", { id: "br1" }), box(x0 + 0.02, y0 + s - 0.08, 1.4, s - 0.04, 0.06, 0.07, "wood", { id: "br2" }));
  S.push(group(parts, { id: "wtlegs" }));
  S.push(group([box(x0 - 0.15, y0 - 0.15, z, s + 0.3, s + 0.3, 0.14, "wood", { boards: 0.28, id: "plat" }), ...[0, 1].flatMap((i) => [box(x0 - 0.12 + i * (s + 0.12), y0 - 0.12, z + 0.14, 0.06, s + 0.24, 0.55, "woodDark", { id: "rl" + i }), box(x0 - 0.12, y0 - 0.12 + i * (s + 0.12), z + 0.14, s + 0.24, 0.06, 0.55, "woodDark", { id: "rw" + i })])], { id: "plat-g" }));
  S.push(group([box(x0 + 0.05, y0 + 0.05, z + 0.14, 0.09, 0.09, 1.0, "woodDark", { id: "rp0" }), box(x0 + s - 0.14, y0 + 0.05, z + 0.14, 0.09, 0.09, 1.0, "woodDark", { id: "rp1" }), box(x0 + 0.05, y0 + s - 0.14, z + 0.14, 0.09, 0.09, 1.0, "woodDark", { id: "rp2" }), box(x0 + s - 0.14, y0 + s - 0.14, z + 0.14, 0.09, 0.09, 1.0, "woodDark", { id: "rp3" })], { id: "rposts" }));
  S.push(snowRoof(x0 - 0.3, y0 - 0.3, x1_(x0, s), y0 + s + 0.3, z + 1.14, 0.7, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "straw", gable: "wood", fascia: "straw", snow: seasonRoof(sc), id: "wt-roof" }));
  S.push(box(x0 + 0.2, y0 + s, 0.0, 0.4, 0.07, z, "wood", { courses: Array.from({ length: 11 }, (_, i) => 0.25 + i * 0.26), lineMat: "woodDark", id: "ladder" }));
  S.push(lantern(sc, x0 + s + 0.2, y0 + s - 0.1, z + 0.3, { floorZ: z + 0.14, pool: 1.4, post: false }));
  sc.places.roof = [x0 + s / 2, y0 + s / 2, z + 1.14 + 0.7 + 0.12];
}
const x1_ = (x0, s) => x0 + s + 0.3;

/* step 3: the keep */
function keep(sc, view, step) {
  const S = sc.solids, k0 = CX - 1.45, k1 = CX + 1.45, y0 = step >= 4 ? 1.8 : KY, y1 = step >= 4 ? 4.1 : 4.9, h = step >= 5 ? 4.9 : step === 4 ? 4.4 : 3.6;
  S.push(group([wall(k0, y0, k1, y1, h, "keep"), box(k0 - 0.1, y0 - 0.1, 0, k1 - k0 + 0.2, y1 - y0 + 0.2, 0.3, "stone", { id: "keep-p" }), box(k0 - 0.14, y0 - 0.14, h - 0.12, k1 - k0 + 0.28, y1 - y0 + 0.28, 0.14, "stone", { id: "keep-c" })], { id: "keepg" }));
  S.push(crenel("x", k0 - 0.14, k1 + 0.14, y1 + 0.14 - 0.26, h + 0.02, "stone", "kcS"), crenel("x", k0 - 0.14, k1 + 0.14, y0 - 0.14, h + 0.02, "stone", "kcN"), crenel("y", y0 - 0.14, y1 + 0.14, k1 + 0.14 - 0.26, h + 0.02, "stone", "kcE"), crenel("y", y0 - 0.14, y1 + 0.14, k0 - 0.14, h + 0.02, "stone", "kcW"));
  if (snowOn(sc, 0, 0, 0, 1, 1).length) S.push(box(k0 - 0.1, y0 - 0.1, h + 0.02, k1 - k0 + 0.2, y1 - y0 + 0.2, 0.06, "snow", { id: "keep-snow" }));
  for (const [a, z] of [[CX - 1.05, 2.1], [CX + 0.75, 2.1], [CX - 1.05, 3.1 - (step < 3 ? 0 : 0)], [CX + 0.75, 3.1]].slice(0, step >= 5 ? 4 : 2)) { S.push(...winL(sc, "S", y1, a, a + 0.38, z, z + 0.9, { cross: false, sill: "stone" })); windowGlow(sc, a + 0.19, y1 + 0.8, 0.8); }
  S.push(...winL(sc, "E", k1, y0 + 0.7, y0 + 1.0, 2.1, 2.8, { cross: false, sill: "stone" }), ...winL(sc, "E", k1, y1 - 1.0, y1 - 0.7, 2.1, 2.8, { cross: false, sill: "stone" }));
  // a stair turret at the back corner, a banner on a pole at the front corner
  const tx = k0 - 0.1, ty = y0 + 0.1;
  S.push(group([box(tx - 0.2, ty - 0.2, 0, 0.8, 0.8, h + 0.9, "stone", { courses: Array.from({ length: 14 }, (_, i) => 0.45 + i * 0.45), lineMat: "stone", id: "turret" })], { id: "turretg" }));
  S.push(snowRoof(tx - 0.35, ty - 0.35, tx + 0.75, ty + 0.75, h + 0.9, 0.6, { axis: "x", ends: ["open", "open"], ovr: [0.05, 0.05], shrink: [0.05, 0.05], mat: "red", gable: "stone", fascia: "red", snow: seasonRoof(sc), id: "tur-roof" }));
  if (step >= 5) {
    // two more turrets at the front corners' tops, round, with cones
    for (const [px, py, i] of [[k1 - 0.1, y1 - 0.1, 0], [k1 - 0.1, y0 + 0.1, 1]]) S.push(group([lathe(px, py, h, view, W, D, [[0.4, 1.0], [0.4, 0]], "stone", { id: "tt" + i }), lathe(px, py, h + 1.0, view, W, D, [[0.0, 0.8], [0.56, 0.0]], "red", { id: "tc" + i })], { id: "turr" + i }));
  }
  const pz = h + (step >= 5 ? 0.1 : 0.14), px = k0 + 0.3;
  S.push(group([box(px - 0.04, y1 - 0.4, pz, 0.08, 0.08, 1.3, "woodDark", { id: "bp" }), prism("y", [[px + 0.04, pz + 1.2], [px + 0.8, pz + 1.2], [px + 0.8, pz + 0.55], [px + 0.42, pz + 0.7], [px + 0.04, pz + 0.55]], y1 - 0.42, 0.04, "red", { id: "banner" })], { id: "bannerg" }));
  sc.places.roof = [px, y1 - 0.36, pz + 1.34];
  if (step === 3) {
    arched(sc, y1, CX - 0.45, CX + 0.45, 1.6, "kd", { leaf: "wood" });
    const st = []; for (let i = 0; i < 3; i++) st.push(box(CX - 0.9 - i * 0.0, y1 + 0.0 + i * 0.0, 0, 1.8, 0.3 + (2 - i) * 0.26, 0.12 * (3 - i), "stone", { id: "kst" + i }));
    S.push(group(st, { id: "ksteps" }));
    S.push(lantern(sc, CX - 0.95, y1 + 0.1, 1.2, { floorZ: 0, pool: 1.3 }), lantern(sc, CX + 0.95, y1 + 0.1, 1.2, { floorZ: 0, pool: 1.3 }));
    sc.places.door = { face: "S", x: CX, y: y1 + 0.1, w: 0.9, h: 1.6, z: 0 };
  }
  return { y0, y1, h };
}

/* steps 4 and 5: curtain walls, towers and the gatehouse */
function walls(sc, view, step) {
  const S = sc.solids, X0 = CX - 3.5, X1 = CX + 3.3, Y0 = 0.9, Y1 = 5.3, T = 0.4, H = step >= 5 ? 2.2 : 1.9, gx0 = CX - 0.85, gx1 = CX + 0.85;
  const run = (ax, a, b, c, id) => S.push(group([ax === "x" ? wall(a, c, b, c + T, H, id) : wall(c, a, c + T, b, H, id), crenel(ax, a, b, ax === "x" ? c - 0.0 : c, H, "stone", id + "c", { d: T })], { id: id + "g" }));
  run("x", X0 + 0.9, X1 - 0.9, Y0, "wN"); run("y", Y0 + 0.9, Y1 - 0.9, X0, "wW"); run("y", Y0 + 0.9, Y1 - 0.9, X1 - T, "wE");
  run("x", X0 + 0.9, gx0 - 0.95, Y1 - T, "wS0"); run("x", gx1 + 0.95, X1 - 0.9, Y1 - T, "wS1");
  // the corner towers: square at step 4, round with red cones at step 5
  for (const [x, y, i] of [[X0, Y0, 0], [X1, Y0, 1], [X0, Y1, 2], [X1, Y1, 3]]) {
    const th = step >= 5 ? 3.3 : 2.8;
    if (step >= 5) S.push(group([lathe(x, y, 0, view, W, D, [[0.62, th], [0.64, 0.5], [0.72, 0.0]], "stone", { id: "rt" + i }), lathe(x, y, th, view, W, D, [[0.0, 1.1], [0.86, 0.0]], "red", { id: "rc" + i }), lathe(x, y, th - 0.02, view, W, D, [[0.74, 0.1], [0.74, 0]], "stone", { id: "rr" + i })], { id: "rtg" + i }));
    else {
      const a = x - 0.55, b = y - 0.55;
      S.push(group([box(a, b, 0, 1.1, 1.1, th, "stone", { courses: [0.5, 1.0, 1.5, 2.0, 2.5], lineMat: "stone", id: "sq" + i }), box(a - 0.08, b - 0.08, th - 0.1, 1.26, 1.26, 0.12, "stone", { id: "sqc" + i })], { id: "sqg" + i }));
      S.push(crenel("x", a - 0.08, a + 1.18, b - 0.08, th + 0.02, "stone", "sqx" + i + "a"), crenel("x", a - 0.08, a + 1.18, b + 0.92, th + 0.02, "stone", "sqx" + i + "b"));
      S.push(crenel("y", b - 0.08, b + 1.18, a - 0.08, th + 0.02, "stone", "sqy" + i + "a"), crenel("y", b - 0.08, b + 1.18, a + 0.92, th + 0.02, "stone", "sqy" + i + "b"));
    }
  }
  // the gatehouse: a block with an arched passage, a portcullis, a lantern each side
  const gy0 = Y1 - 0.9, gy1 = Y1 + 0.5, gh = step >= 5 ? 3.0 : 2.6;
  if (step >= 5) {
    for (const [x, i] of [[gx0 - 0.3, 0], [gx1 + 0.3, 1]]) S.push(group([lathe(x, gy1 - 0.45, 0, view, W, D, [[0.6, gh + 0.3], [0.62, 0.4], [0.7, 0]], "stone", { id: "gt" + i }), lathe(x, gy1 - 0.45, gh + 0.3, view, W, D, [[0, 1.0], [0.82, 0]], "red", { id: "gc" + i })], { id: "gtg" + i }));
    S.push(group([box(gx0 - 0.1, gy0, 0, gx1 - gx0 + 0.2, gy1 - gy0 - 0.45, gh - 0.3, "stone", { courses: [0.5, 1.0, 1.5, 2.0, 2.5], lineMat: "stone", id: "gh" })], { id: "ghg" }));
    S.push(box(gx0 - 0.1, gy1 - 0.45, 1.9, gx1 - gx0 + 0.2, 0.3, gh - 1.9 - 0.3, "stone", { id: "gh-face" }));
    arched(sc, gy1 - 0.15, CX - 0.55, CX + 0.55, 1.75, "gd", { bars: true, leaf: "woodDark" });
    sc.places.door = { face: "S", x: CX, y: gy1 - 0.15, w: 1.1, h: 1.75, z: 0 };
    S.push(box(gx0 - 0.1, gy1 - 0.15, 1.9, gx1 - gx0 + 0.2, 0.15, 0.08, "stone", { id: "gh-s" }));
    S.push(...winL(sc, "S", gy1 - 0.15, CX - 0.15, CX + 0.15, 2.1, 2.6, { cross: false, sill: "stone" }));
    windowGlow(sc, CX, gy1 + 0.6, 0.8);
  } else {
    S.push(group([wall(gx0 - 0.1, gy0, gx1 + 0.1, gy1, gh, "gh"), box(gx0 - 0.2, gy0 - 0.1, gh - 0.1, gx1 - gx0 + 0.4, gy1 - gy0 + 0.2, 0.12, "stone", { id: "gh-c" })], { id: "ghg" }));
    S.push(crenel("x", gx0 - 0.2, gx1 + 0.2, gy1 + 0.1 - 0.26, gh + 0.02, "stone", "ghcS"), crenel("x", gx0 - 0.2, gx1 + 0.2, gy0 - 0.1, gh + 0.02, "stone", "ghcN"), crenel("y", gy0 - 0.1, gy1 + 0.1, gx0 - 0.2, gh + 0.02, "stone", "ghcW"), crenel("y", gy0 - 0.1, gy1 + 0.1, gx1 + 0.2 - 0.26, gh + 0.02, "stone", "ghcE"));
    arched(sc, gy1, CX - 0.55, CX + 0.55, 1.75, "gd", { bars: true });
    sc.places.door = { face: "S", x: CX, y: gy1, w: 1.1, h: 1.75, z: 0 };
    S.push(...winL(sc, "S", gy1, CX - 0.15, CX + 0.15, 2.0, 2.4, { cross: false, sill: "stone" }));
  }
  S.push(lantern(sc, gx0 - 0.15, gy1 + 0.45, 1.3, { post: true, pool: 1.6 }), lantern(sc, gx1 + 0.15, gy1 + 0.45, 1.3, { post: true, pool: 1.6 }));
  // a paved way from the gate, a flag of the keep, a hall and a well in the courtyard
  S.push(box(CX - 0.7, gy1, 0, 1.4, 1.8, 0.04, "cork", { id: "road", shadow: false, courses: [0.02] }));
  const hx0 = CX + 1.9, hy0 = 2.3;
  S.push(group([box(hx0, hy0, 0, 1.3, 1.6, 1.0, "plaster", { id: "hall" }), box(hx0 - 0.04, hy0 - 0.04, 0, 1.38, 1.68, 0.1, "stone", { id: "hall-p" })], { id: "hallg" }));
  S.push(snowRoof(hx0 - 0.25, hy0 - 0.25, hx0 + 1.55, hy0 + 1.85, 1.0, 0.8, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "red", gable: "plaster", fascia: "cream", snow: seasonRoof(sc), id: "hall-roof" }));
  S.push(...winL(sc, "S", hy0 + 1.6, hx0 + 0.2, hx0 + 0.5, 0.45, 0.85, { cross: false }), ...doorAt("S", hy0 + 1.6, hx0 + 0.8, hx0 + 1.15, 0.75, { leaf: "woodDark" }));
  S.push(group([box(CX - 2.5, 3.1, 0, 0.7, 0.7, 0.55, "stone", { courses: [0.28], lineMat: "stone", id: "well" }), box(CX - 2.5, 3.1, 0.55, 0.06, 0.06, 0.7, "woodDark", { id: "wp0" }), box(CX - 1.86, 3.1, 0.55, 0.06, 0.06, 0.7, "woodDark", { id: "wp1" }), box(CX - 2.52, 3.08, 1.25, 0.76, 0.12, 0.08, "woodDark", { id: "wb" })], { id: "wellg" }));
  if (step >= 5) { S.push(group([box(CX - 3.0, 1.5, 0, 1.4, 0.9, 0.7, "wood", { boards: 0.3, id: "stab" })], { id: "stableg" }), snowRoof(CX - 3.15, 1.3, CX - 1.45, 2.6, 0.7, 0.55, { axis: "x", ends: ["open", "open"], ovr: [0.1, 0.1], shrink: [0.1, 0.1], mat: "straw", gable: "wood", fascia: "straw", snow: seasonRoof(sc), id: "stab-roof" })); }
  void gy0;
}

function plants(sc, step) {
  const winter = sc.o.season === "winter";
  tree(sc, "broadleaf", 0.8, 1.5, 1.4, { seed: 3 }); tree(sc, "pine", 0.6, 3.2, 1.3, { seed: 5 });
  tree(sc, "broadleaf", 11.3, 6.8, 1.2, { seed: 8 }); tree(sc, "pine", 11.4, 0.6, 1.5, { seed: 9 });
  if (step < 4) { tree(sc, "pine", 11.2, 3.4, 1.2, { seed: 4 }); tree(sc, "broadleaf", 3.0, 0.7, 1.1, { seed: 2 }); }
  nat(sc, N.boulder, 4.0, 7.1, 1.2, { seed: 7, moss: !winter, snow: winter }, 0.9); nat(sc, N.rocks, 9.0, 7.4, 1.2, { seed: 6, snow: winter }, 0.5);
  nat(sc, N.dirtPath, CX, 6.7, 1.0, { axis: "y", len: 3.0, seed: 2 }, 0.04);
  if (!winter) { for (const [x, y, i] of [[2.0, 4.4, 1], [10.0, 6.4, 2], [4.4, 6.0, 3], [5.6, 7.5, 4], [0.8, 6.4, 5]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 3.2, 4.8, 1.1, { seed: 1, color: "marigold" }, 0.3); nat(sc, N.bush, 10.6, 5.6, 1.1, { seed: 2 }, 0.5); nat(sc, N.bush, 1.2, 7.4, 1.0, { seed: 3 }, 0.5); } else { nat(sc, N.snowDrift, 3.2, 4.8, 1.1, { seed: 1 }, 0.4); nat(sc, N.snowDrift, 5.6, 7.4, 1.0, { seed: 2 }, 0.4); }
  leaves(sc, 1.6, 4.3, 1.4, 12); leaves(sc, 10.0, 7.0, 1.6, 12);
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc);
  if (step <= 3) ring(sc, step);
  if (step <= 2) palisadeSteps(sc, step);
  if (step === 2) watchtower(sc);
  if (step === 1) { sc.places.flagUsed = true; }
  if (step >= 3) keep(sc, view, step);
  if (step >= 4) walls(sc, view, step);
  if (step === 3) { woodpile(sc, CX + 2.0, 4.0); sc.places.roof = sc.places.roof; }
  yardPad(sc, 0.3, 5.0, 4, 3, { cell: 0.8, mat: "stone" });
  sc.solids.push(flagPole(sc, 0.9, 4.3, 3.2));
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Palisade", "Watchtower", "Keep", "Walled keep", "Castle"].map((name, i) => ({ id: "castle" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
