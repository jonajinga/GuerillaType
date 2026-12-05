/* The Jungle ruin from outside, in isometric (design batch D21).

   Five steps, each adding to the one before:
     1 Fallen stones   a broken wall with a stone doorway and a plank door, a toppled column, rubble, a camp fire
     2 Stone stair     the wall's doorway now stands at the head of a wide stair up to a mossy platform with an altar
     3 Old shrine     a small stone shrine on the platform: a pitched roof, a door at the head of the stair, columns
     4 Vine-clad ruin  two tiers, vines hanging from every edge, a row of columns half standing, a bigger shrine
     5 Ruin headquarters  three tiers like a stepped pyramid with a temple on top, braziers lit at night, a camp
                         with lanterns at the foot and a banner
   World: x east, y south, z up; 12 by 8. The stair climbs the south face, so the door is at the head of it
   and the tall trees stand at the back and the sides. The places: sc.places.door (its z is the stair's top),
   .roof, .yard (4 by 3 on its own grid), .flag. Moss on every top, snow in winter, leaf color in autumn. */

import { box, group, N, V, prism, archPts, fb, windowAt, winL, scene, nat, tree, groundTop, snowOn, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, render, hash, lathe, WIN, ball } from "./outside-20-lib.mjs";
import { snowRoof } from "./outside-mountain.mjs";

export { render };
export const W = 12, D = 8, NAME = "Jungle ruin";
const winterOf = (sc) => sc.o.season === "winter";
const CHX0 = 6.5, CHX1 = 7.5;

function ground(sc) {
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "dirt", { courses: [-0.34, -0.17], lineMat: "dirt", id: "slab" }), box(0, 0, 0, W, D, 0.03, groundTop(sc, "grass"), { id: "turf" }));
}
const cap = (sc, x, y, z, w, d, id) => box(x + 0.22, y + 0.22, z, w - 0.44, d - 0.44, 0.06, winterOf(sc) ? "snow" : "moss", { id, shadow: false });
const blk = (x, y, z, w, d, h, id, o = {}) => box(x, y, z, w, d, h, o.mat || "stone", { courses: o.courses || [], lineMat: "stone", id });
function vineStrip(sc, x, y, ztop, len, id, face = "S") {
  const m = sc.o.season === "autumn" ? "pumpkin" : sc.o.season === "winter" ? "pine" : "leaf", m2 = sc.o.season === "autumn" ? "marigold" : "moss";
  return group([box(x, y, ztop - len, 0.1, 0.05, len, m, { id: id + "a", shadow: false }), box(x - 0.09, y, ztop - len - 0.1, 0.28, 0.06, 0.2, m2, { id: id + "b", shadow: false })], { id });
}
/* a door at height z on the south face: frame, leaf, step */
function doorTop(sc, c, a0, a1, z0, h, leaf) {
  const j = 0.09, out = [];
  out.push(fb("S", c, a0 - j, a0, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a1, a1 + j, z0, z0 + h + j, 0, 0.1, "woodDark"), fb("S", c, a0 - j, a1 + j, z0 + h, z0 + h + j, 0, 0.1, "woodDark"));
  out.push(fb("S", c, a0, a1, z0, z0 + h, 0, 0.05, leaf || "woodDark", { boards: 0.17, lineMat: leaf || "woodDark" }), fb("S", c, a1 - 0.2, a1 - 0.13, z0 + h * 0.45, z0 + h * 0.45 + 0.07, 0.05, 0.1, "brass"));
  return out;
}
function column(sc, view, x, y, h, id, broken = false) {
  const hh = broken ? h * 0.55 : h, z = arguments[7] || 0;
  return group([lathe(x, y, z, view, W, D, [[0.2, hh], [0.22, 0.2], [0.3, 0.0]], "stone", { id: id + "s" }), ...(broken ? [] : [box(x - 0.3, y - 0.3, z + hh, 0.6, 0.6, 0.14, "stone", { id: id + "cap" })])], { id });
}
const columnAt = (sc, view, x, y, h, id, broken, z) => { const hh = broken ? h * 0.55 : h; return group([lathe(x, y, z, view, W, D, [[0.2, hh], [0.22, 0.2], [0.3, 0.0]], "stone", { id: id + "s" }), ...(broken ? [] : [box(x - 0.3, y - 0.3, z + hh, 0.6, 0.6, 0.14, "stone", { id: id + "cap" })])], { id }); };

/* steps 2 to 5: stacked tiers, each with its own short stair up its front in the channel, standing on the tier below */
function pyramid(sc, tiers) {
  const S = sc.solids;
  tiers.forEach((t, i) => {
    const z0 = i ? tiers[i - 1].z : 0, dz = t.z - z0, n = Math.max(2, Math.round(dz / 0.2)), run = 0.2, h = dz / n;
    const cs = []; for (let z = z0 + 0.4; z < t.z - 0.05; z += 0.4) cs.push(z);
    S.push(blk(t.x0, t.y0, z0, t.x1 - t.x0, t.y1 - t.y0, dz, "tier" + i, { courses: cs }));
    S.push(cap(sc, t.x0, t.y0, t.z, t.x1 - t.x0, t.y1 - t.y0, "cap" + i));
    const st = [];
    for (let j = 0; j < n; j++) st.push(box(CHX0, t.y1 + (n - 1 - j) * run, z0, CHX1 - CHX0, run, (j + 1) * h, "stone", { id: `stp${i}_${j}` }));
    S.push(group(st, { id: "stair" + i }));
  });
}
function rubble(sc, list) { list.forEach(([x, y, w, d, h], i) => sc.solids.push(blk(x, y, 0, w, d, h, "rb" + i))); }

function step1(sc, view) {
  const S = sc.solids, y0 = 2.4, y1 = 2.9, gx0 = 6.6, gx1 = 7.6;
  S.push(group([blk(4.4, y0, 0, gx0 - 4.4 - 0.1, y1 - y0, 1.8, "wl", { courses: [0.4, 0.8, 1.2, 1.6] }), blk(gx1 + 0.1, y0, 0, 8.7 - gx1 - 0.1, y1 - y0, 1.8, "wr", { courses: [0.4, 0.8, 1.2, 1.6] }), blk(gx0 - 0.1, y0, 1.8, gx1 - gx0 + 0.2, y1 - y0, 0.34, "lintel")], { id: "portal" }));
    S.push(blk(8.0, y0, 1.8, 0.7, y1 - y0, 0.25, "bk2"));
  S.push(cap(sc, 4.4, y0, 1.8, gx0 - 4.5, y1 - y0, "mc0"), cap(sc, gx1 + 0.1, y0, 1.8, 8.7 - gx1 - 0.1, y1 - y0, "mc1"));
  S.push(blk(4.1, y0 + 0.1, 0, 0.3, 0.4, 0.9, "ab1"), blk(8.7, y0 + 0.1, 0, 0.5, 0.4, 1.0, "ab2"));
  S.push(...doorTop(sc, y1, gx0 + 0.05, gx1 - 0.05, 0, 1.55, "woodDark"));
  S.push(lantern(sc, gx0 - 0.25, y1 + 0.09, 1.15, { floorZ: 0, pool: 1.5 }), lantern(sc, gx1 + 0.25, y1 + 0.09, 1.15, { floorZ: 0, pool: 1.5 }));
  sc.places.door = { face: "S", x: 7.1, y: y1, w: 0.9, h: 1.55, z: 0 };
  sc.places.roof = [5.4, 4.25, 2.05 + 0.12];
  // a toppled column with its drums, rubble, a fire and a bedroll behind the wall
  const drums = []; for (let i = 0; i < 5; i++) drums.push(box(3.0 + i * 0.36, 4.4 + (i % 2) * 0.05, 0, 0.34, 0.5, 0.5, "stone", { id: "dr" + i }));
  S.push(group(drums, { id: "toppled" }));
  S.push(blk(4.8, 3.3, 0, 0.5, 0.45, 0.3, "r1"), blk(5.5, 3.6, 0, 0.35, 0.35, 0.22, "r2"), blk(8.6, 3.6, 0, 0.6, 0.5, 0.4, "r3"), blk(9.4, 3.2, 0, 0.35, 0.4, 0.22, "r4"));
  S.push(blk(6.0, 0.9, 0, 1.6, 0.8, 0.18, "slab0", { courses: [] }));
  nat(sc, N.firePit, 5.6, 4.9, 0.9, { half: 0.4 }, 0.5);
  if (sc.o.night) (sc.lamps ||= []).push({ x: 5.6, y: 4.9, z: 0.45, floorZ: 0, pool: 1.9 });
  S.push(group([box(8.5, 4.4, 0, 1.1, 0.5, 0.16, "cloth", { id: "roll" }), box(8.5, 4.4, 0.16, 1.1, 0.16, 0.12, "red", { id: "roll2" }), box(9.7, 5.2, 0, 0.4, 0.3, 0.34, "leather", { id: "pack" })], { id: "camp" }));
}

function shrine(sc, x0, x1, y0, y1, z, h, wins) {
  const S = sc.solids, m = (x0 + x1) / 2;
  S.push(group([blk(x0, y0, z, x1 - x0, y1 - y0, h, "sh", { courses: Array.from({ length: 6 }, (_, i) => z + 0.4 + i * 0.4).filter((q) => q < z + h - 0.1) }), box(x0 - 0.06, y0 - 0.06, z, x1 - x0 + 0.12, y1 - y0 + 0.12, 0.14, "stone", { id: "sh-p" })], { id: "shg" }));
  S.push(snowRoof(x0 - 0.3, y0 - 0.3, x1 + 0.3, y1 + 0.3, z + h, 0.85, { axis: "x", ends: ["open", "open"], ovr: [0.12, 0.12], shrink: [0.12, 0.12], mat: "stone", gable: "stone", fascia: "stone", snow: winterOf(sc), id: "sh-roof" }));
  S.push(...doorTop(sc, y1, m - 0.3, m + 0.3, z, h - 0.3, "woodDark"));
  for (const a of wins) { S.push(...winL(sc, "S", y1, a, a + 0.28, z + 0.55, z + h - 0.4, { cross: false, sill: "stone" })); windowGlow(sc, a + 0.14, y1 + 0.7, 0.7, z); }
  sc.places.door = { face: "S", x: m, y: y1, w: 0.6, h: h - 0.3, z };
  sc.places.roof = [m, (y0 + y1) / 2, z + h + 0.85 + 0.12];
  S.push(lantern(sc, m - 0.7, y1 + 0.12, z + 0.9, { floorZ: z, pool: 1.2 }), lantern(sc, m + 0.7, y1 + 0.12, z + 0.9, { floorZ: z, pool: 1.2 }));
}

function steps2to5(sc, view, step) {
  const S = sc.solids;
  if (step <= 3) {
    const z = 1.2, t = { x0: 4.8, x1: 9.2, y0: 1.2, y1: 4.6, z };
    pyramid(sc, [t]);
    if (step === 2) {
      // the doorway at the head of the stair, a broken column pair, an altar
      S.push(group([blk(6.2, 2.3, z, 0.4, 0.4, 1.7, "pp0"), blk(7.4, 2.3, z, 0.4, 0.4, 1.7, "pp1"), blk(6.1, 2.3, z + 1.7, 1.8, 0.4, 0.3, "plin")], { id: "gateway" }));
      S.push(blk(5.0, 2.0, z, 0.7, 0.7, 0.45, "alt0"), blk(5.1, 2.1, z + 0.45, 0.5, 0.5, 0.2, "alt1"), columnAt(sc, view, 8.5, 3.6, 1.3, "bc", true, z), columnAt(sc, view, 5.5, 3.8, 1.3, "bc2", true, z));
      S.push(lantern(sc, 6.35, 3.4, z + 0.0, { post: true, pool: 1.3, floorZ: z }));
      S.push(lantern(sc, 7.65, 3.4, z + 0.0, { post: true, pool: 1.3, floorZ: z }));
      sc.places.door = { face: "S", x: 7.0, y: 2.7, w: 0.9, h: 1.7, z };
      sc.places.roof = [7.0, 2.5, z + 2.0 + 0.12];
    } else {
      shrine(sc, 5.9, 8.1, 1.7, 3.5, z, 1.6, [6.2, 7.6]);
      S.push(columnAt(sc, view, 5.3, 4.3, 1.4, "c0", false, z), columnAt(sc, view, 8.7, 4.3, 1.4, "c1", false, z), columnAt(sc, view, 8.7, 2.2, 1.4, "c2", true, z));
    }
    const vs = [[4.9, 1.2], [5.5, 0.8], [8.4, 1.0], [8.9, 0.7]]; S.push(group(vs.map(([x, l], i) => vineStrip(sc, x, 4.6, z, l, "v" + i)), { id: "vines" }));
    if (step === 3) { rubble(sc, [[3.8, 3.4, 0.5, 0.5, 0.3], [9.4, 3.0, 0.6, 0.5, 0.35], [4.6, 5.0, 0.4, 0.4, 0.25]]); }
    if (step === 2) { rubble(sc, [[3.8, 3.4, 0.5, 0.5, 0.3], [9.6, 3.0, 0.6, 0.5, 0.35], [9.4, 5.3, 0.4, 0.4, 0.25], [4.2, 5.2, 0.5, 0.4, 0.3]]); }
    return;
  }
  if (step === 4) {
    const t0 = { x0: 4.4, x1: 9.6, y0: 1.0, y1: 5.0, z: 0.8 }, t1 = { x0: 5.2, x1: 8.8, y0: 1.4, y1: 4.0, z: 1.6 };
    pyramid(sc, [t0, t1]);
    shrine(sc, 5.8, 8.2, 1.7, 3.4, 1.6, 1.7, [6.1, 7.7]);
    S.push(columnAt(sc, view, 5.55, 3.65, 1.5, "c0", false, 1.6), columnAt(sc, view, 8.45, 3.65, 1.5, "c1", false, 1.6), columnAt(sc, view, 5.5, 2.3, 1.5, "c2", true, 1.6), columnAt(sc, view, 8.5, 2.3, 1.5, "c3", true, 1.6));
    const vs = [[4.6, 0.8], [5.0, 0.6], [5.5, 0.8], [8.1, 0.5], [9.0, 0.8], [9.4, 0.6]]; S.push(group(vs.map(([x, l], i) => vineStrip(sc, x, 5.0, 0.8, l, "va" + i)), { id: "vines0" }));
    const vs2 = [[5.3, 0.7], [5.9, 1.0], [8.4, 0.9], [8.6, 0.6]]; S.push(group(vs2.map(([x, l], i) => vineStrip(sc, x, 4.0, 1.6, l, "vb" + i)), { id: "vines1" }));
    S.push(group([blk(3.9, 0.5, 0, 0.5, 4.9, 1.1, "pw0", { courses: [0.4, 0.8] }), blk(3.9, 0.5, 0, 6.5, 0.5, 1.1, "pw1", { courses: [0.4, 0.8] }), blk(9.9, 0.5, 0, 0.5, 4.9, 0.8, "pw2", { courses: [0.4] })], { id: "precinct" }));
    rubble(sc, [[3.9, 5.7, 0.5, 0.5, 0.3], [10.6, 5.6, 0.5, 0.4, 0.28]]);
    return;
  }
  // step 5: a tall stepped pyramid, a temple on top, braziers, a camp
  const t0 = { x0: 3.9, x1: 10.1, y0: 0.6, y1: 5.6, z: 0.8 }, t1 = { x0: 4.4, x1: 9.6, y0: 1.0, y1: 4.9, z: 1.6 }, t2 = { x0: 4.9, x1: 9.1, y0: 1.4, y1: 4.2, z: 2.4 }, t3 = { x0: 5.4, x1: 8.6, y0: 1.8, y1: 3.5, z: 3.2 };
  pyramid(sc, [t0, t1, t2, t3]);
  shrine(sc, 6.1, 7.9, 2.0, 3.0, 3.2, 1.4, [6.35, 7.35]);
  for (const [x, y, z, i] of [[4.3, 5.2, 0.8, 0], [9.7, 5.2, 0.8, 1], [4.8, 4.5, 1.6, 2], [9.2, 4.5, 1.6, 3], [5.3, 3.8, 2.4, 4], [8.7, 3.8, 2.4, 5]]) S.push(group([box(x - 0.17, y - 0.17, z, 0.34, 0.34, 0.5, "stone", { id: "bs" + i }), box(x - 0.25, y - 0.25, z + 0.5, 0.5, 0.5, 0.12, "iron", { id: "bb" + i }), box(x - 0.17, y - 0.17, z + 0.62, 0.34, 0.34, 0.12, sc.o.night ? "lit" : "red", { id: "bf" + i })], { id: "brazier" + i }));
  if (sc.o.night) for (const [x, y, z] of [[4.3, 5.2, 0.8], [9.7, 5.2, 0.8], [4.8, 4.5, 1.6], [9.2, 4.5, 1.6]]) (sc.lamps ||= []).push({ x, y, z: z + 0.7, floorZ: z, pool: 1.6 });
  const vs = [[4.1, 0.8], [4.5, 0.5], [4.8, 0.7], [9.6, 0.6], [9.9, 0.8]]; S.push(group(vs.map(([x, l], i) => vineStrip(sc, x, 5.6, 0.8, l, "va" + i)), { id: "vines0" }));
  const vs2 = [[4.6, 0.7], [5.0, 0.9], [9.0, 0.7], [9.3, 0.5]]; S.push(group(vs2.map(([x, l], i) => vineStrip(sc, x, 4.9, 1.6, l, "vb" + i)), { id: "vines1" }));
  // the camp at the foot, west of the stair: a lean-to, a cot and a lantern, and a banner on the top
  S.push(group([box(4.2, 5.9, 0, 0.1, 0.1, 1.3, "woodDark", { id: "lp0" }), box(5.8, 5.9, 0, 0.1, 0.1, 1.3, "woodDark", { id: "lp1" })], { id: "leanposts" }));
  S.push(group([box(4.1, 5.9, 1.3, 1.9, 0.8, 0.1, "olive", { id: "lt" })], { id: "lean" }));
  S.push(box(4.4, 6.2, 0, 1.3, 0.3, 0.18, "cloth", { id: "cot" }), lantern(sc, 5.0, 6.9, 0.0, { post: true, pool: 1.2 }));
  S.push(group([box(8.4, 2.0, 3.2, 0.07, 0.07, 1.2, "woodDark", { id: "bp" }), prism("y", [[8.47, 3.4], [8.9, 3.4], [8.9, 2.9], [8.7, 3.05], [8.47, 2.9]], 2.02, 0.04, "red", { id: "banner" })], { id: "bannerg" }));
  rubble(sc, [[2.8, 3.0, 0.5, 0.5, 0.3], [11.0, 3.2, 0.5, 0.5, 0.35]]);
}

function plants(sc, step) {
  const winter = winterOf(sc);
  tree(sc, "broadleaf", 0.8, 1.2, 1.7, { seed: 3 }); tree(sc, "broadleaf", 2.4, 0.8, 1.5, { seed: 4 }); tree(sc, "palm", 11.2, 0.8, 1.5, { seed: 9 }); tree(sc, "broadleaf", step === 5 ? 11.3 : 10.6, step === 5 ? 2.4 : 1.5, 1.6, { seed: 2 });
  tree(sc, "palm", 0.7, 2.4, 1.3, { seed: 5 }); tree(sc, "broadleaf", 11.2, 6.9, 1.2, { seed: 8 }); tree(sc, "palm", 11.3, 4.0, 1.3, { seed: 6 });
  if (step < 4) tree(sc, "broadleaf", 3.4, 0.6, 1.3, { seed: 7 });
  nat(sc, N.boulder, step === 5 ? 9.0 : 4.0, step === 5 ? 7.4 : 7.0, 1.2, { seed: 7, moss: !winter, snow: winter }, 0.9); nat(sc, N.rocks, 9.6, 7.4, 1.1, { seed: 6, snow: winter }, 0.5);
  nat(sc, N.dirtPath, 7.0, 7.0, 1.0, { axis: "y", len: 2.4, seed: 2 }, 0.04);
  if (!winter) { for (const [x, y, i] of [[2.0, 4.4, 1], [10.0, 6.0, 2], [5.6, 7.2, 3], [8.8, 7.5, 4], [1.0, 6.4, 5]]) nat(sc, N.fern, x, y, 1.2, { seed: i }, 0.5); nat(sc, N.flowers, 3.6, 4.7, 1.1, { seed: 1, color: "rose" }, 0.3); nat(sc, N.bush, 10.6, 5.2, 1.1, { seed: 2 }, 0.5); nat(sc, N.bush, 1.2, 7.4, 1.0, { seed: 3 }, 0.5); } else { nat(sc, N.snowDrift, 3.6, 4.7, 1.1, { seed: 1 }, 0.4); nat(sc, N.snowDrift, 5.6, 7.2, 1.0, { seed: 2 }, 0.4); nat(sc, N.fern, 2.0, 4.4, 1.2, { seed: 1 }, 0.5); }
  leaves(sc, 1.6, 4.3, 1.4, 12); leaves(sc, 10.0, 6.8, 1.6, 12);
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc);
  if (step === 1) step1(sc, view); else steps2to5(sc, view, step);
  yardPad(sc, 0.6, 5.0, 4, 3, { cell: 0.8, mat: "stone" });
  sc.solids.push(flagPole(sc, 0.9, 4.3, 3.2));
  plants(sc, step);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean);
  return sc;
}
export const STEPS = ["Fallen stones", "Stone stair", "Old shrine", "Vine-clad ruin", "Ruin headquarters"].map((name, i) => ({ id: "ruin" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
