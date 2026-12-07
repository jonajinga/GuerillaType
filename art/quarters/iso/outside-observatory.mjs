/* The Observatory from outside, in isometric (design batch D21).

   Five steps, each adding to the one before:
     1 Telescope    a stone pier with a brass telescope, a star-chart table, a bench, a lamp, and a little plank hut
     2 Star hut     a plank hut with a flat deck roof, a rail, a ladder and the telescope up on the deck
     3 Dome         a round white drum under a steel dome, a telescope poking out of it, a porch with the door
     4 Twin domes   + a smaller dome beside it, a low hall between them with the door, a lamp each side
     5 Observatory  + a grand dome on a hall with a portico, two side domes, a radio dish, a weather vane;
                    at night a soft beam of light climbs from the great dome
   World: x east, y south, z up; 12 by 8. The domes stand toward the back and the low hall and porch toward
   the front, so the door and the yard are clear in every view. The places: sc.places.door, .roof, .yard
   (4 by 3 on its own grid), .flag. By night the lamps and windows glow; in winter the roofs take snow. */

import { box, group, N, V, prism, archPts, fb, windowAt, winL, doorAt, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, render, hash, lathe, WIN, ball, beam, slit } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Observatory";
const winterOf = (sc) => sc.o.season === "winter";

function ground(sc) {
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "dirt", { courses: [-0.34, -0.17], lineMat: "dirt", id: "slab" }), box(0, 0, 0, W, D, 0.03, groundTop(sc, "grass"), { id: "turf" }));
}
/* a telescope tube pointing toward -y and up, from (x, y0, z0): length len, thickness t, angle a (radians above level) */
function tube(x, y0, z0, len, t, a, id, mat = "steel") {
  const c = Math.cos(a), s = Math.sin(a), ux = -c, uz = s, nx = s, nz = c, hw = t / 2;
  const q = (u, w) => [y0 + ux * u + nx * w * -1, z0 + uz * u + nz * w];
  const body = prism("x", [q(0, -hw), q(len, -hw * 0.8), q(len, hw * 0.8), q(0, hw)].map(([a2, b]) => [a2, b]), x - 0.14, 0.28, mat, { id });
  const ring = (u, i) => prism("x", [q(u, -hw * 1.04), q(u + 0.06, -hw * 1.04), q(u + 0.06, hw * 1.04), q(u, hw * 1.04)], x - 0.15, 0.3, "iron", { id: id + "r" + i });
  const dew = prism("x", [q(len, -hw * 0.95), q(len + 0.22, -hw * 1.0), q(len + 0.22, hw * 1.0), q(len, hw * 0.95)], x - 0.15, 0.3, "iron", { id: id + "d" });
  return group([body, ring(len * 0.3, 0), ring(len * 0.65, 1), dew], { id: id + "g" });
}
/* the same tube pointing east and up, from (x0, y, z0) */
function tubeE(x0, y, z0, len, t, a, id, mat = "steel") {
  const c = Math.cos(a), s = Math.sin(a), nx = -s, nz = c, hw = t / 2;
  const q = (u, w) => [x0 + c * u + nx * w, z0 + s * u + nz * w];
  const body = prism("y", [q(0, -hw), q(len, -hw * 0.8), q(len, hw * 0.8), q(0, hw)], y - 0.14, 0.28, mat, { id });
  const ring = (u, i) => prism("y", [q(u, -hw * 1.04), q(u + 0.06, -hw * 1.04), q(u + 0.06, hw * 1.04), q(u, hw * 1.04)], y - 0.15, 0.3, "iron", { id: id + "r" + i });
  const dew = prism("y", [q(len, -hw * 0.95), q(len + 0.22, -hw), q(len + 0.22, hw), q(len, hw * 0.95)], y - 0.15, 0.3, "iron", { id: id + "d" });
  return group([body, ring(len * 0.3, 0), ring(len * 0.65, 1), dew], { id: id + "g" });
}
function mount(x, y, z, id) { return group([box(x - 0.2, y - 0.2, z, 0.4, 0.4, 0.18, "brass", { id: id + "m" }), box(x - 0.12, y - 0.12, z + 0.18, 0.24, 0.24, 0.12, "brass", { id: id + "n" })], { id }); }

function pier(sc, x, y, h, id) {
  return group([box(x - 0.42, y - 0.42, 0, 0.84, 0.84, 0.22, "stone", { id: id + "f" }), box(x - 0.3, y - 0.3, 0.22, 0.6, 0.6, h - 0.22, "stone", { courses: [0.5, 0.8], lineMat: "stone", id: id + "s" }), box(x - 0.36, y - 0.36, h, 0.72, 0.72, 0.1, "stone", { id: id + "c" })], { id });
}
function bench(sc, x, y) { sc.solids.push(group([box(x, y, 0.28, 1.0, 0.34, 0.07, "wood", { id: "bs" }), box(x + 0.05, y + 0.04, 0, 0.08, 0.26, 0.28, "woodDark", { id: "bl0" }), box(x + 0.87, y + 0.04, 0, 0.08, 0.26, 0.28, "woodDark", { id: "bl1" }), box(x, y - 0.02, 0.4, 1.0, 0.06, 0.3, "wood", { id: "bb" })], { id: "bench" })); }
function table(sc, x, y) { sc.solids.push(group([box(x, y, 0.55, 0.8, 0.55, 0.07, "wood", { id: "tt" }), box(x + 0.06, y + 0.06, 0, 0.08, 0.08, 0.55, "woodDark", { id: "t0" }), box(x + 0.66, y + 0.06, 0, 0.08, 0.08, 0.55, "woodDark", { id: "t1" }), box(x + 0.06, y + 0.4, 0, 0.08, 0.08, 0.55, "woodDark", { id: "t2" }), box(x + 0.66, y + 0.4, 0, 0.08, 0.08, 0.55, "woodDark", { id: "t3" }), box(x + 0.12, y + 0.1, 0.62, 0.5, 0.34, 0.025, "cream", { id: "chart" })], { id: "table" })); }

/* the plank hut of steps 1 and 2: flat deck roof from step 2 */
function hut(sc, step) {
  const S = sc.solids, x0 = step === 1 ? 7.6 : 6.4, x1 = step === 1 ? 9.4 : 9.0, y0 = step === 1 ? 2.8 : 2.2, y1 = step === 1 ? 4.2 : 4.4, h = step === 1 ? 1.2 : 1.7;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, h, "wood", { boards: 0.3, lineMat: "woodDark", id: "hut" }), box(x0 - 0.04, y0 - 0.04, 0, x1 - x0 + 0.08, y1 - y0 + 0.08, 0.12, "stone", { id: "hut-s" })], { id: "hutg" }));
  const m = (x0 + x1) / 2;
  if (step === 1) {
    S.push(snowRoof(x0 - 0.25, y0 - 0.25, x1 + 0.25, y1 + 0.25, h, 0.55, { axis: "x", ends: ["open", "open"], ovr: [0.12, 0.12], shrink: [0.12, 0.12], mat: "woodDark", gable: "wood", fascia: "woodDark", snow: winterOf(sc), id: "hut-roof" }));
  } else {
    S.push(group([box(x0 - 0.15, y0 - 0.15, h, x1 - x0 + 0.3, y1 - y0 + 0.3, 0.14, "woodDark", { id: "deck" })], { id: "deckg" }));
    if (winterOf(sc)) S.push(box(x0 - 0.15, y0 - 0.15, h + 0.14, x1 - x0 + 0.3, y1 - y0 + 0.3, 0.07, "snow", { id: "deck-snow" }));
    const rl = [];
    for (let x = x0 - 0.1; x <= x1 + 0.05; x += 0.55) { rl.push(box(x, y1 + 0.08, h + 0.14, 0.07, 0.07, 0.5, "woodDark", { id: "rp" + rl.length })); }
    rl.push(box(x0 - 0.1, y1 + 0.08, h + 0.6, x1 - x0 + 0.25, 0.06, 0.06, "woodDark", { id: "rh" }));
    for (let y = y0 + 0.1; y < y1; y += 0.55) { rl.push(box(x1 + 0.08, y, h + 0.14, 0.07, 0.07, 0.5, "woodDark", { id: "re" + rl.length })); }
    rl.push(box(x1 + 0.08, y0, h + 0.6, 0.06, y1 - y0 + 0.1, 0.06, "woodDark", { id: "reh" }));
    S.push(group(rl, { id: "rail" }));
    S.push(pier(sc, x0 + 0.9, y0 + 0.9, 0.0001, "none"));
    S.pop();
    // the telescope up on the deck, on a short brass mount
    S.push(mount(x0 + 0.9, y0 + 1.0, h + 0.14, "dm"));
    S.push(tube(x0 + 0.9, y0 + 1.0, h + 0.14 + 0.3, 1.5, 0.28, 0.9, "dt"));
    S.push(box(x1 + 0.05, y0 + 0.2, 0, 0.4, 0.07, h + 0.14, "wood", { courses: Array.from({ length: 6 }, (_, i) => 0.25 + i * 0.28), lineMat: "woodDark", id: "ladder" }));
    sc.places.roof = [x0 + 0.9, y0 + 1.0, h + 1.9];
  }
  S.push(...doorAt("S", y1, m - 0.3, m + 0.3, h - 0.25, { leaf: "red" }), ...winL(sc, "S", y1, x0 + 0.25, x0 + 0.6, 0.55, h - 0.35, { cross: false }), ...(x1 - x0 > 2 ? winL(sc, "S", y1, x1 - 0.65, x1 - 0.3, 0.55, h - 0.35, { cross: false }) : []));
  windowGlow(sc, x0 + 0.42, y1 + 0.6, 0.8);
  S.push(lantern(sc, m + 0.7, y1 + 0.12, h - 0.55, { floorZ: 0, pool: 1.3 }));
  sc.places.door = { face: "S", x: m, y: y1, w: 0.6, h: h - 0.25, z: 0 };
  if (step === 1) sc.places.roof = [m, (y0 + y1) / 2, h + 0.55 + 0.12];
}

/* a round white drum with a steel dome. o.tube: a telescope poking from the dome */
function dome(sc, view, x, y, r, hd, id, o = {}) {
  const S = sc.solids, gl = sc.o.night ? "lit" : "glass";
  S.push(group([lathe(x, y, 0, view, W, D, [[r + 0.02, hd], [r + 0.02, 0.35], [r + 0.12, 0.0]], "plaster", { id: id + "d" }), lathe(x, y, hd - 0.02, view, W, D, [[r + 0.14, 0.12], [r + 0.14, 0]], "stone", { id: id + "ring" })], { id: id + "dg" }));
  const zc = hd + 0.1, R = r * 1.02, parts = [ball(x, y, zc, R, "steel", { half: true, steps: 7, n: 16, id: id + "dm" }), lathe(x, y, zc + R, view, W, D, [[0.04, 0.34], [0.05, 0]], "brass", { id: id + "fin" }), slit(x, y, zc, R, 0.06, 1.25, Math.max(0.22, r * 0.2), id + "slit")];
  if (o.tube !== false) parts.push(tubeE(x + R * Math.sin(0.62) - 0.1, y, zc + R * Math.cos(0.62) - 0.1, r * 1.2, r * 0.3, 0.75, id + "t"));
  S.push(group(parts, { id: id + "domeg" }));
  void gl;
}

/* the porch with the door, in front of a drum (step 3) */
function porch(sc, x, y1, w, h, id) {
  const S = sc.solids, x0 = x - w / 2, x1 = x + w / 2;
  S.push(group([box(x0, y1 - 1.0, 0, w, 1.0, h, "plaster", { id: id + "b" }), box(x0 - 0.08, y1 - 1.08, h - 0.02, w + 0.16, 1.16, 0.14, "stone", { id: id + "c" })], { id }));
  if (winterOf(sc)) S.push(box(x0 - 0.08, y1 - 1.08, h + 0.12, w + 0.16, 1.16, 0.07, "snow", { id: id + "sn" }));
  const lines = []; for (let t = x - 0.3; t < x + 0.35; t += 0.2) lines.push([[t, y1 + 0.1, 0], [t, y1 + 0.1, h - 0.45]]);
  S.push(prism("y", archPts(x - 0.38, x + 0.38, 0, h - 0.2), y1, 0.1, "red", { id: id + "dr", lines, lineMat: "woodDark" }));
  S.push(box(x - 0.55, y1, 0, 1.1, 0.5, 0.1, "stone", { id: id + "st" }));
  S.push(lantern(sc, x - w / 2 + 0.12, y1 + 0.1, h - 0.5, { floorZ: 0, pool: 1.2 }), lantern(sc, x + w / 2 - 0.12, y1 + 0.1, h - 0.5, { floorZ: 0, pool: 1.2 }));
  sc.places.door = { face: "S", x, y: y1, w: 0.76, h: h - 0.2, z: 0 };
}

function hall(sc, x0, x1, y0, y1, h, id, wins = 3) {
  const S = sc.solids;
  S.push(group([box(x0, y0, 0, x1 - x0, y1 - y0, h, "plaster", { id }), box(x0 - 0.06, y0 - 0.06, h - 0.02, x1 - x0 + 0.12, y1 - y0 + 0.12, 0.14, "stone", { id: id + "c" }), box(x0 - 0.04, y0 - 0.04, 0, x1 - x0 + 0.08, y1 - y0 + 0.08, 0.14, "stone", { id: id + "p" })], { id: id + "g" }));
  if (winterOf(sc)) S.push(box(x0 - 0.06, y0 - 0.06, h + 0.12, x1 - x0 + 0.12, y1 - y0 + 0.12, 0.07, "snow", { id: id + "sn" }));
  const n = wins, gap = (x1 - x0) / (n + 1);
  for (let i = 1; i <= n; i++) { const m = x0 + gap * i; if (Math.abs(m - (x0 + x1) / 2) < 0.6) continue; S.push(...winL(sc, "S", y1, m - 0.17, m + 0.17, 0.6, h - 0.35, { cross: false })); windowGlow(sc, m, y1 + 0.6, 0.7); }
}

function steps3(sc, view) {
  dome(sc, view, 7.0, 2.8, 1.35, 2.0, "A");
  porch(sc, 7.0, 4.95, 1.6, 1.5, "pc");
  sc.places.roof = [7.0, 2.7, 2.1 + 1.35 + 0.34 + 0.12];
}
function steps4(sc, view) {
  dome(sc, view, 5.6, 2.6, 1.3, 2.0, "A"); dome(sc, view, 9.3, 3.2, 0.85, 1.4, "B");
  hall(sc, 5.6, 9.3, 3.9, 5.1, 1.2, "hall", 2);
  const x = 7.45, y1 = 5.1;
  const lines = []; for (let t = x - 0.3; t < x + 0.35; t += 0.2) lines.push([[t, y1 + 0.1, 0], [t, y1 + 0.1, 0.95]]);
  sc.solids.push(prism("y", archPts(x - 0.38, x + 0.38, 0, 1.05), y1, 0.1, "red", { id: "hd", lines, lineMat: "woodDark" }), box(x - 0.55, y1, 0, 1.1, 0.45, 0.1, "stone", { id: "hst" }));
  sc.solids.push(lantern(sc, x - 0.75, y1 + 0.1, 0.8, { floorZ: 0, pool: 1.2 }), lantern(sc, x + 0.75, y1 + 0.1, 0.8, { floorZ: 0, pool: 1.2 }));
  sc.places.door = { face: "S", x, y: y1, w: 0.76, h: 1.05, z: 0 };
  sc.places.roof = [5.6, 2.5, 2.1 + 1.3 * 0.55 + 1.3 * 1.25 * 0.78];
  sc.places.roof = [5.6, 2.6, 2.1 + 1.3 + 0.34 + 0.12];
}
function steps5(sc, view) {
  const S = sc.solids;
  dome(sc, view, 7.0, 2.3, 1.55, 2.5, "A");
  dome(sc, view, 3.9, 3.6, 0.8, 1.5, "B"); dome(sc, view, 10.1, 3.6, 0.8, 1.5, "C");
  hall(sc, 4.6, 9.4, 3.6, 5.2, 1.5, "hall", 4);
  hall(sc, 3.3, 4.6, 3.3, 4.5, 0.95, "lk0", 0); hall(sc, 9.4, 10.7, 3.3, 4.5, 0.95, "lk1", 0);
  // the portico: four columns and a pediment in front of the hall's middle
  const x0 = 6.2, x1 = 7.8, y1 = 5.2, py = y1 + 0.75;
  S.push(box(x0 - 0.2, y1, 0, x1 - x0 + 0.4, 0.8, 0.14, "stone", { id: "pf" }));
  for (const [x, i] of [[x0, 0], [x0 + (x1 - x0) / 3, 1], [x0 + 2 * (x1 - x0) / 3, 2], [x1, 3]]) S.push(group([box(x - 0.12, py - 0.2, 0.14, 0.24, 0.24, 1.55, "plaster", { id: "col" + i }), box(x - 0.16, py - 0.24, 0.14, 0.32, 0.32, 0.1, "stone", { id: "cb" + i }), box(x - 0.16, py - 0.24, 1.6, 0.32, 0.32, 0.09, "stone", { id: "cc" + i })], { id: "colg" + i }));
  S.push(box(x0 - 0.22, py - 0.28, 1.69, x1 - x0 + 0.44, 0.4, 0.2, "stone", { id: "arch" }), prism("y", [[x0 - 0.28, 1.89], [x1 + 0.28, 1.89], [(x0 + x1) / 2, 2.35]], py - 0.28, 0.4, "stone", { id: "ped" }));
  S.push(box(x0 + 0.05, y1, 0.14, x1 - x0 - 0.1, 0.1, 1.45, "stone", { id: "pw", shadow: false }));
  S.push(prism("y", archPts(6.72, 7.28, 0.14, 1.35), y1 + 0.1, 0.06, "red", { id: "hd", lines: [[[6.9, y1 + 0.2, 0.14], [6.9, y1 + 0.2, 1.1]], [[7.1, y1 + 0.2, 0.14], [7.1, y1 + 0.2, 1.1]]], lineMat: "woodDark" }));
  S.push(lantern(sc, x0 - 0.45, py + 0.1, 0.9, { floorZ: 0, pool: 1.5, post: true }), lantern(sc, x1 + 0.45, py + 0.1, 0.9, { floorZ: 0, pool: 1.5, post: true }));
  sc.places.door = { face: "S", x: 7.0, y: y1 + 0.1, w: 0.56, h: 1.2, z: 0 };
  // the radio dish and the weather vane on the hall's roof
  S.push(group([box(9.0, 3.8, 1.64, 0.1, 0.1, 0.5, "steel", { id: "dp" }), ball(9.05, 3.85, 2.1, 0.34, "steel", { half: true, steps: 4, n: 10, sx: 1, id: "dish" })], { id: "dishg" }));
  S.push(group([box(4.95, 3.85, 1.64, 0.05, 0.05, 0.9, "iron", { id: "vp" }), box(4.7, 3.86, 2.35, 0.55, 0.03, 0.03, "iron", { id: "va" }), prism("y", [[4.7, 2.34], [4.95, 2.4], [4.7, 2.5]], 3.855, 0.02, "red", { id: "vf" })], { id: "vane" }));
  sc.places.roof = [7.0, 2.2, 2.6 + 1.55 + 0.34 + 0.12];
  beam(sc, 7.0, 2.2, 2.6 + 1.55 * 0.96, 7.0, -3.0, 9.5, 0.12, 1.1, 0.03);
  // a bench and a star-chart table by the hall
  void S;
}

function plants(sc, step) {
  const winter = winterOf(sc);
  tree(sc, "pine", 0.8, 1.4, 1.5, { seed: 3 }); tree(sc, "broadleaf", 0.7, 3.0, 1.3, { seed: 5 });
  tree(sc, "pine", 11.3, 0.9, 1.6, { seed: 9 }); tree(sc, "broadleaf", 11.4, 5.0, 1.2, { seed: 8 });
  if (step < 4) { tree(sc, "pine", 4.0, 0.9, 1.3, { seed: 2 }); tree(sc, "broadleaf", 11.1, 2.4, 1.1, { seed: 6 }); }
  nat(sc, N.boulder, 4.6, 7.0, 1.2, { seed: 7, moss: !winter, snow: winter }, 0.9); nat(sc, N.rocks, 9.6, 7.4, 1.1, { seed: 6, snow: winter }, 0.5);
  nat(sc, N.dirtPath, 7.2, 6.7, 1.0, { axis: "y", len: 3.0, seed: 2 }, 0.04);
  if (!winter) { for (const [x, y, i] of [[2.0, 4.4, 1], [10.0, 6.0, 2], [5.6, 6.2, 3], [8.8, 7.5, 4], [1.0, 6.4, 5]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 3.6, 4.7, 1.1, { seed: 1, color: "marigold" }, 0.3); nat(sc, N.flowers, 10.2, 5.2, 1.0, { seed: 2, color: "rose" }, 0.3); nat(sc, N.bush, 10.8, 4.4, 1.1, { seed: 2 }, 0.5); nat(sc, N.bush, 1.2, 7.4, 1.0, { seed: 3 }, 0.5); } else { nat(sc, N.snowDrift, 3.6, 4.7, 1.1, { seed: 1 }, 0.4); nat(sc, N.snowDrift, 5.6, 7.2, 1.0, { seed: 2 }, 0.4); }
  leaves(sc, 1.6, 4.3, 1.4, 12); leaves(sc, 10.0, 6.8, 1.6, 12);
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o), S = sc.solids;
  ground(sc);
  if (step <= 2) hut(sc, step);
  if (step === 1) {
    S.push(group([pier(sc, 5.2, 3.0, 0.95, "pier"), mount(5.2, 3.0, 1.05, "m1"), tube(5.2, 3.0, 1.35, 1.7, 0.3, 0.95, "t1")], { id: "scope" }));
    table(sc, 3.9, 4.0); bench(sc, 6.3, 5.0);
    S.push(lantern(sc, 4.6, 4.6, 0.9, { post: true, pool: 1.5 }));
  }
  if (step === 2) { table(sc, 4.2, 3.6); bench(sc, 4.0, 5.0); S.push(lantern(sc, 5.5, 4.9, 0.9, { post: true, pool: 1.5 })); }
  if (step === 3) { steps3(sc, view); bench(sc, 4.6, 5.3); S.push(lantern(sc, 9.3, 5.3, 1.0, { post: true, pool: 1.5 })); }
  if (step === 4) { steps4(sc, view); S.push(lantern(sc, 10.4, 5.4, 1.0, { post: true, pool: 1.5 })); }
  if (step === 5) { steps5(sc, view); }
  yardPad(sc, 0.6, 5.0, 4, 3, { cell: 0.8, mat: "stone" });
  S.push(flagPole(sc, 10.9, 3.2, 3.2));
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Telescope", "Star hut", "Dome", "Twin domes", "Observatory"].map((name, i) => ({ id: "observatory" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
