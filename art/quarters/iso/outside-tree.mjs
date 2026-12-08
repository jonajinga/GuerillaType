/* The Treehouse village's outside in the isometric kit (design batch D17, approved December 5, 2026).

   Five steps, each adding a volume: the Platform (a deck round a trunk), the Tree hut (a boarded hut with
   a thatch roof), the Treehouse (a bamboo cabin beside the trunk), Two trees (a second tree, a rope bridge
   and a second hut), the Treetop village (a third, taller tree with a two-storey lookout, string lights).
   World frame: x east, y south, z up, one unit a floor square; the main trunk stands at (7.2, 6.4), every
   deck's top is at z = 3. The helpers are in outside-17-lib.mjs, shared with the Houseboat. Nothing here
   edits the kit.

   Night (o.night): the lanterns, the windows and the strings of bulbs are lit, with a pool of light under each lamp.
   Seasons (o.season): the leaves of the three trees, and the snow on the ground and on the thatch in winter.
   Places (the returned places): where the Door, the Roof and the Yard are, and the step's scaffolding.
   Things (o.things): the fifteen things of the Door, the Roof and the Yard, from outside-things.mjs. */

import { rot as camRot } from "./kit.mjs";
import { leafOf } from "./hero.mjs";
import { isoThings } from "./outside-things.mjs";
import { CTX, begin, addMark, doorHole, X, Y, bx, roof, sl, G, lathe, sphere, blob, sheetXZ, sheetYZ, disc, rope, sagPts, bulbs, planked, windowOn, doorOn, lantern, post, barrel, crate, pennant, flagPole, hut, railRun, TZ, DT } from "./outside-17-lib.mjs";


/* ---- the deck, its rails, its ladder --------------------------------------------------------------------- */

function deck(R, hole, id) {
  const [x0, y0, x1, y1] = R, s = [];
  const add = (a, b, c, d, dir) => { if (c - a > 0.01 && d - b > 0.01) s.push(planked(bx(a, b, TZ - DT, c - a, d - b, DT, "wood", { boards: 0.8 }), dir, 1.0)); };
  if (!hole) add(x0, y0, x1, y1, "y");
  else { const [hx0, hy0, hx1, hy1] = hole; add(x0, y0, hx0, y1, "y"); add(hx1, y0, x1, y1, "y"); add(hx0, y0, hx1, hy0, "y"); add(hx0, hy1, hx1, y1, "y"); }
  return s;
}
function rails(R, gaps = {}, hole = null) {
  const [x0, y0, x1, y1] = R, i = 0.1, cx = hole ? [hole[0], hole[2]] : [], cy = hole ? [hole[1], hole[3]] : [];
  return [railRun("x", y0 + i, x0 + i, x1 - i, gaps.N, false, TZ, cx), railRun("x", y1 - i, x0 + i, x1 - i, gaps.S, false, TZ, cx), railRun("y", x0 + i, y0 + i, y1 - i, gaps.W, true, TZ, cy), railRun("y", x1 - i, y0 + i, y1 - i, gaps.E, true, TZ, cy)];
}
/* A rope ladder hanging from the south edge y at x0..x0 + 0.6. */
function ladder(x0, y) {
  const a = (x) => [[x, y + 0.06, TZ - 0.1], [x, y + 0.5, 0.12]], p = [rope(a(x0), 0.07, "rope"), rope(a(x0 + 0.6), 0.07, "rope")];
  for (let z = 0.45; z < TZ - 0.2; z += 1.0) { const u = (TZ - 0.1 - z) / (TZ - 0.22), yy = y + 0.06 + 0.44 * u; p.push(bx(x0 - 0.02, yy - 0.03, z, 0.64, 0.06, 0.06, "wood")); }
  return G(p, "ladder");
}
/* A hammock slung between two posts along x at y, from x0 to x1. */
function hammock(x0, x1, y, zTop, mat = "cloth", trim = "rose") {
  const n = 10, top = [], bot = [], sag = 0.5;
  for (let i = 0; i <= n; i++) { const u = i / n, x = x0 + 0.1 + (x1 - x0 - 0.2) * u, s = Math.sin(Math.PI * u); top.push([x, zTop - 0.1 - sag * s]); bot.push([x, zTop - 0.3 - sag * s - 0.12 * s]); }
  const cloth = sheetXZ([...top, ...bot.reverse()], y, mat), band = sheetXZ([...top.slice(3, 8), ...top.slice(3, 8).reverse().map(([x, z]) => [x, z - 0.09])], y + 0.002, trim);
  return G([post(x0, y, TZ, zTop - TZ + 0.1), post(x1, y, TZ, zTop - TZ + 0.1), cloth, band, rope([[x0, y, zTop], [x0 + 0.1, y, zTop - 0.12]], 0.05), rope([[x1, y, zTop], [x1 - 0.1, y, zTop - 0.12]], 0.05)], "hammock");
}

/* ---- trees ---------------------------------------------------------------------------------------------- */
function tree(tx, ty, top, o = {}) {
  const p = [], R = 0.8;
  const lower = lathe(tx, ty, 0, [[0.8, 0], [0.72, 0.35], [0.62, 0.9], [0.57, 1.6], [0.56, TZ - DT]], "wood");
  lower.shadow = [X(tx) - 1.0, Y(ty) - 0.9, X(tx) + 1.1, Y(ty) + 1.0];
  p.push(lower);
  p.push(lathe(tx, ty, TZ - DT, [[0.56, 0], [0.54, 2.2], [0.5, top - TZ + DT + 0.4]], "wood", { zt: top - TZ + DT }));
  // roots: four wedges against the foot
  p.push(sl(tx - 0.35, ty + R, 0, 0.7, 1.1, 0.4, "wood", "S"), sl(tx + R, ty - 0.3, 0, 1.0, 0.65, 0.38, "wood", "E"));
  if (!o.noMush) p.push(sl(tx - 0.35, ty - R - 1.0, 0, 0.7, 1.0, 0.36, "wood", "N"), sl(tx - R - 1.1, ty - 0.35, 0, 1.1, 0.7, 0.4, "wood", "W"));
  // moss on the root, a mushroom pair
  p.push(bx(tx + R + 0.15, ty - 0.1, 0.38, 0.4, 0.3, 0.05, "moss"));
  if (!o.noMush) { p.push(G([lathe(tx - 1.4, ty + 1.4, 0, [[0.05, 0], [0.04, 0.2]], "cream", { flat: true }), lathe(tx - 1.4, ty + 1.4, 0.16, sphere(0.2, 0.5, 4), "red", { flat: true })], "mush")); p.push(G([lathe(tx - 1.15, ty + 1.65, 0, [[0.04, 0], [0.035, 0.13]], "cream", { flat: true }), lathe(tx - 1.15, ty + 1.65, 0.1, sphere(0.14, 0.5, 4), "red", { flat: true })], "mush2")); }
  return p;
}
/* the three leaf masses of a tree, by season: summer's greens; spring's with a mass in blossom; autumn's turned;
   winter's dark green under snow */
const LEAVES = { spring: ["leaf", "moss", "rose"], summer: ["leaf", "moss", "pine"], autumn: ["pumpkin", "marigold", "red"], winter: ["pine", "snow", "pine"] };
const leavesOf = () => LEAVES[CTX.season] || LEAVES.summer;
function canopy(tx, ty, bottom, R, o = {}) {
  const m = leavesOf(), p = [blob(tx, ty - 0.2, bottom, R, m[0]), blob(tx + R * 0.85, ty - R * 0.5, bottom - 0.55, R * 0.72, m[1])];
  if (!o.noLeft) p.push(blob(tx - R * 0.85, ty - R * 0.6, bottom - 0.7, R * 0.68, m[2]));
  return p;
}
/* the ground's cover and the thatch: snow in winter */
const snowy = () => CTX.season === "winter";
const thatch = () => (snowy() ? "snow" : "straw");
const fern = (x, y, R, mat = "leaf") => lathe(x, y, 0, sphere(R, 0.55, 4), snowy() ? "snow" : CTX.season === "autumn" ? "pumpkin" : mat, { flat: true });

/* ---- the five steps ---------------------------------------------------------------------------------------- */
/* Where the places are, in the scene (x, y, z), chosen so that at the narrowest screen no two spots' 44 px touch areas meet: the way in
   (a rope ladder's foot, or the second hut's door at Two trees), the Door place (the gate at the head of the ladder at the Platform,
   the hut's door after it, the lookout's door at the Treetop village), the Roof place (the post at the Platform, the hut's thatch ridge
   after it), the Yard (the ground south of the huts) and the flag (the pennant on the deck). */
function placesOf(step) {
  const at = (x, y, z) => [X(x), Y(y), z];
  const P = [
    { enter: at(8.9, 8.9, 0.6), door: at(9.4, 8.5, 4.0), roof: at(4.2, 5.8, 5.0), yard: at(3.4, 9.8, 0.3) },
    { enter: at(8.9, 8.9, 0.6), door: at(3.9, 6.2, TZ), roof: at(2.95, 5.0, 6.8), yard: at(2.6, 10.6, 0.3) },
    { enter: at(8.9, 9.3, 0.6), door: at(3.3, 6.2, TZ), roof: at(2.95, 5.0, 6.8), yard: at(3.4, 10.6, 0.3) },
    { enter: at(17.5, 9.2, 0.6), door: at(3.9, 6.2, TZ), roof: at(2.95, 5.0, 6.8), yard: at(7.2, 9.8, 0.3) },
    { enter: at(8.9, 9.3, 0.6), door: at(-3.6, 7.65, TZ), roof: at(2.95, 5.0, 6.8), yard: at(3.0, 10.6, 0.3) },
  ][step - 1];
  return { ...P, flag: CTX.flagSpot, flagAt: CTX.flagAt };
}
export const TREE_STEPS = ["Platform", "Tree hut", "Treehouse", "Two trees", "Treetop village"];
const GX = [[3.0, 11.2], [0.6, 11.6], [0.2, 12.4], [0.2, 20.4], [-6.4, 20.4]], GY = [1.4, 11.4], GY1 = 3.2; // the Platform's plot is smaller (the deck is small in it), so it fills the stage more
const hole = (tx, ty) => [tx - 0.56, ty - 0.56, tx + 0.56, ty + 0.56];

export function buildTree(step, view = 0, o = {}) {
  const gx = GX[step - 1];
  const gy0 = step === 1 ? GY1 : GY[0];
  begin({ sx: -gx[0], sy: -gy0, W: gx[1] - gx[0], D: GY[1] - gy0, view, night: !!o.night, season: o.season || "summer", flag: !!o.flag });
  const things = isoThings("tree" + step, o.things || [], { season: CTX.season, view, sx: -gx[0], sy: -gy0, W: CTX.W, D: CTX.D }), has = things.has;
  const solids = [], ground = [], floor = [];
  floor.push(bx(gx[0], gy0, -0.52, CTX.W, CTX.D, 0.34, "dirt"), bx(gx[0], gy0, -0.18, CTX.W, CTX.D, 0.18, snowy() ? "snow" : "grass"));
  const T1 = [7.2, 6.4], T2 = [16.2, 6.4], T3 = [-1.4, 6.4];
  const D = step === 1 ? [5.0, 4.2, 9.4, 8.6] : step === 2 ? [2.4, 3.4, 9.8, 8.6] : [2.0, 3.2, 11.0, 9.0];
  const yS = D[3];
  // the main tree and its deck
  const th1 = step === 1 ? 7.74 : 8.9; // taller once a hut stands beside it, so the thatch is not under the leaves
  solids.push(...tree(...T1, th1), ...canopy(T1[0], T1[1], th1, 2.1));
  solids.push(...deck(D, hole(...T1)));
  const gaps = { S: [[8.5, 9.3]] };
  if (step >= 4) gaps.E = [[5.8, 7.0]];
  if (step >= 5) gaps.W = [[5.8, 7.0]];
  solids.push(...rails(D, gaps, hole(...T1)).flat(), ladder(8.6, yS));
  ground.push(bx(8.1, yS + 0.3, 0, 1.6, 2.2, 0.04, "dirt", { layer: "ground" }));
  // life on the first deck: a lantern, a crate, a barrel, a pennant, a coil of rope
  solids.push(G([...lantern(9.2, 4.5, TZ + 1.05 - 0.02, TZ), post(9.2, 4.5, TZ, 1.05, "woodDark", 0.14)], "lamp1"));
  solids.push(crate(8.6, 7.3, TZ, 0.5), barrel(9.0, 7.9, TZ, 0.9));
  /* the pennant (and the Country flag on the same pole) stands at the deck's north-west side until the cabin is built there, then at its south-east corner, and at the Treetop village the Country flag flies from the lookout's roof */
  solids.push(G(step >= 5 ? pennant(10.5, 7.6, TZ, 2.4, "red") : step >= 3 ? flagPole(10.5, 7.6, TZ, 2.4, "red") : flagPole(6.2, 4.4, TZ, 2.4, "red"), "pen1"));
  if (step >= 2) {
    solids.push(G([...hut([2.8, 3.8, 6.2, 6.2], { z: TZ, wall: "wood", roof: thatch(), axis: "x", h: 2.0, roofH: 1.1, boards: 0.34 }),
      ...(has.door && step < 5 ? doorHole("S", [2.8, 3.8, 6.2, 6.2], 3.6, 1.0, 1.75, TZ) : doorOn("S", [2.8, 3.8, 6.2, 6.2], 3.6, 0.85, 1.75, TZ)),
      ...windowOn("S", [2.8, 3.8, 6.2, 6.2], 5.3, TZ + 0.85, 0.7, 0.7, { shutters: "pine", flowers: ["rose", "marigold"] }),
      ...windowOn("E", [2.8, 3.8, 6.2, 6.2], 5.0, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...windowOn("N", [2.8, 3.8, 6.2, 6.2], 4.6, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...windowOn("W", [2.8, 3.8, 6.2, 6.2], 5.0, TZ + 0.85, 0.7, 0.7, { lite: true }),
      ...lantern(2.62, 6.38, TZ + 1.75, TZ)], "hut1"));
    solids.push(hammock(3.0, 6.0, 7.7, TZ + 1.25));
  }
  if (step >= 3) {
    const C = [8.3, 3.6, 10.6, 6.2];
    solids.push(G([...hut(C, { z: TZ, wall: "bamboo", roof: thatch(), axis: "y", h: 2.1, roofH: 1.25, boards: 0.3, plinth: "woodDark" }),
      ...doorOn("S", C, 9.45, 0.85, 1.8, TZ, { mat: "leather" }),
      ...windowOn("E", C, 4.9, TZ + 0.95, 0.7, 0.7, { lite: true, lit: true, shutters: "red" }),
      ...windowOn("N", C, 9.45, TZ + 0.95, 0.7, 0.7, { lite: true }),
      ...windowOn("W", C, 5.0, TZ + 0.95, 0.7, 0.7, { lite: true }),
      disc("S", 9.45, TZ + 3.35, 0.26, "glass", C[3] + 0.31), disc("S", 9.45, TZ + 3.35, 0.36, "woodDark", C[3] + 0.3)], "cabin"));
    // a stone chimney on the hut's roof
    solids.push(G([bx(3.3, 4.55, TZ + 2.0, 0.5, 0.5, 1.2, "stone", { courses: [TZ + 2.4, TZ + 2.8] })], "chimney"));
  }
  if (step >= 4) {
    const D4 = [12.8, 3.4, 19.0, 8.6];
    solids.push(...tree(...T2, 7.74, { noMush: true }), ...canopy(T2[0], T2[1], 7.74, 2.1, { small: true }));
    solids.push(...deck(D4, hole(...T2)), ...rails(D4, { W: [[5.8, 7.0]], S: [[17.1, 17.9]] }, hole(...T2)).flat(), ladder(17.2, D4[3]));
    ground.push(bx(16.7, D4[3] + 0.3, 0, 1.6, 2.0, 0.04, "dirt", { layer: "ground" }));
    const H2 = [13.2, 3.8, 15.4, 6.2];
    solids.push(G([...hut(H2, { z: TZ, wall: "bamboo", roof: thatch(), axis: "y", h: 2.0, roofH: 1.15, lite: true }),
      ...doorOn("S", H2, 14.3, 0.85, 1.75, TZ, { lite: true }),
      ...windowOn("E", H2, 5.0, TZ + 0.9, 0.7, 0.7, { shutters: "pine", lite: true }), ...windowOn("N", H2, 14.3, TZ + 0.9, 0.7, 0.7, { lite: true }), ...windowOn("W", H2, 5.0, TZ + 0.9, 0.7, 0.7, { lite: true, lit: true }),
      ...lantern(13.0, 6.4, TZ + 1.7, TZ)], "hut2"));
    solids.push(G(pennant(18.3, 4.2, TZ, 2.6, "marigold"), "pen2"), barrel(17.6, 7.5, TZ, 1.0), crate(18.0, 4.8, TZ, 0.5));
    // the rope bridge between the two decks
    const bz = TZ - 0.08;
    solids.push(G([planked(bx(11.0, 5.9, bz - 0.06, 1.8, 1.0, 0.1, "wood"), "y", 0.3), rope([[11.0, 5.9, bz - 0.05], [12.8, 5.9, bz - 0.05]], 0.07), rope([[11.0, 6.9, bz - 0.05], [12.8, 6.9, bz - 0.05]], 0.07),
      ...[11.1, 12.7].flatMap((x) => [sheetYZ([[5.8, bz], [5.9, bz], [5.9, bz + 0.95], [5.8, bz + 0.95]], x, "woodDark"), sheetYZ([[6.9, bz], [7.0, bz], [7.0, bz + 0.95], [6.9, bz + 0.95]], x, "woodDark")]),
      rope([[11.1, 5.85, bz + 0.9], [11.9, 5.85, bz + 0.8], [12.7, 5.85, bz + 0.9]], 0.06), rope([[11.1, 6.95, bz + 0.9], [11.9, 6.95, bz + 0.8], [12.7, 6.95, bz + 0.9]], 0.06)], "bridge1"));
  }
  if (step >= 5) {
    const D5 = [-5.0, 3.4, 1.0, 8.6];
    solids.push(...tree(...T3, 9.3, { noMush: true }), ...canopy(T3[0], T3[1] - 0.6, 9.3, 2.3, { noLeft: true }));
    solids.push(...deck(D5, hole(...T3)), ...rails(D5, { E: [[5.8, 7.0]], S: [[-2.7, -1.9]] }, hole(...T3)).flat(), ladder(-2.6, D5[3]));
    ground.push(bx(-3.1, D5[3] + 0.3, 0, 1.6, 2.0, 0.04, "dirt", { layer: "ground" }));
    // the lookout: a boarded lower room, a ledge round its front, a smaller bamboo room above, a gabled roof, a flag
    const L = [-4.7, 5.0, -2.5, 7.6], U = [-4.4, 5.3, -2.8, 7.3], BZ = TZ + 2.0;
    solids.push(G([bx(L[0], L[1], TZ, 2.2, 2.6, 2.0, "wood", { boards: 0.5 }), bx(L[0] - 0.06, L[1] - 0.06, BZ - 0.14, 2.32, 2.72, 0.14, "woodDark"),
      ...(has.door ? doorHole("S", L, -3.3, 0.8, 1.75, TZ) : doorOn("S", L, -3.3, 0.85, 1.75, TZ, { lite: true })), ...windowOn("E", L, 6.3, TZ + 0.9, 0.7, 0.7, { shutters: "pine", lit: true }), ...windowOn("N", L, -3.6, TZ + 0.9, 0.7, 0.7, { lite: true }), ...windowOn("W", L, 6.3, TZ + 0.9, 0.7, 0.7, { lite: true })], "tower1"));
    solids.push(G([bx(-4.85, 4.9, BZ, 2.55, 3.0, 0.1, "wood"), ...railRun("x", 7.85, -4.8, -2.35).map((s) => move(s, BZ + 0.1 - TZ)), ...railRun("y", -2.35, 4.95, 7.85, [], true).map((s) => move(s, BZ + 0.1 - TZ))], "balcony"));
    solids.push(G([...hut(U, { z: BZ + 0.1, wall: "bamboo", roof: thatch(), axis: "x", h: 1.5, roofH: 1.1, lite: true, ov: 0.35 }),
      ...doorOn("S", U, -3.6, 0.8, 1.35, BZ + 0.1, { mat: "leather", lite: true }), ...windowOn("E", U, 6.3, BZ + 0.7, 0.6, 0.6, { shutters: "red", lit: true, lite: true }), ...windowOn("W", U, 6.3, BZ + 0.7, 0.6, 0.6, { lite: true }), ...windowOn("N", U, -3.6, BZ + 0.7, 0.6, 0.6, { lite: true })], "tower2"));
    solids.push(G(flagPole(-3.6, 6.3, BZ + 0.1 + 1.5 + 1.1 + 0.2, 0.9, "red"), "flag3"));
    solids.push(barrel(-1.0, 8.0, TZ, 0.9), G([...lantern(0.3, 7.8, TZ + 0.85, TZ), post(0.3, 7.8, TZ, 0.85, "woodDark", 0.1)], "lamp3"));
    // the second bridge, and strings of lights from hut to hut
    const bz = TZ - 0.08;
    solids.push(G([planked(bx(1.0, 5.9, bz - 0.06, 1.0, 1.0, 0.1, "wood"), "y", 0.3), rope([[1.0, 5.9, bz - 0.05], [2.0, 5.9, bz - 0.05]], 0.07), rope([[1.0, 6.9, bz - 0.05], [2.0, 6.9, bz - 0.05]], 0.07),
      rope([[1.1, 5.85, bz + 0.9], [1.5, 5.85, bz + 0.8], [1.9, 5.85, bz + 0.9]], 0.06), rope([[1.1, 6.95, bz + 0.9], [1.5, 6.95, bz + 0.8], [1.9, 6.95, bz + 0.9]], 0.06)], "bridge2"));
    const s1 = sagPts([10.6, 6.3, TZ + 2.0], [13.0, 6.3, TZ + 2.0], 0.35, 4);
    solids.push(G([rope(s1, 0.04, "iron"), ...bulbs(s1, 1)], "lights1"));
    const s2 = sagPts([2.6, 6.4, TZ + 1.9], [-2.3, 7.6, TZ + 3.0], 0.5, 5);
    solids.push(G([rope(s2, 0.04, "iron"), ...bulbs(s2, 1)], "lights2"));
  }
  /* the Platform has no hut: a door thing stands in a gate at the head of the ladder, and the roof things on a post */
  if (step === 1 && has.door) solids.push(G([post(8.4, 8.5, TZ, 2.1, "woodDark", 0.14), post(9.4, 8.5, TZ, 2.1, "woodDark", 0.14), bx(8.33, 8.43, TZ + 2.05, 1.14, 0.14, 0.12, "woodDark")], "gate"));
  if (step === 1 && has.roof) solids.push(post(4.2, 5.8, TZ, 1.3, "wood", 0.16));
  for (const s of things.sprites) solids.push(addMark(s.bb, s.make));
  // the jungle floor: ferns, a rock or two
  const decor = [[T1[0] - 3.4, 9.4, 0.6], [T1[0] + 3.0, 9.6, 0.5, "moss"], [gx[0] + 0.9, gy0 + 1.2, 0.7, "pine"], [gx[1] - 0.8, gy0 + 1.0, 0.6], [gx[1] - 0.9, 10.4, 0.6, "pine"]];
  if (step >= 4) decor.push([T2[0] - 3.0, 9.8, 0.55, "moss"], [T2[0] + 1.4, 10.0, 0.6]);
  if (step >= 5) decor.push([T3[0] - 3.0, 9.6, 0.6, "pine"], [T3[0] + 1.4, 2.6, 0.6, "moss"]);
  for (const [x, y, r, m] of decor) solids.push(fern(x, y, r, m));
  return { name: TREE_STEPS[step - 1], W: CTX.W, D: CTX.D, floor, back: [], ground, solids, autoGround: true, lamps: CTX.lamps, wins: CTX.wins, marks: CTX.marks, places: placesOf(step), things };
}
/* shift a built solid up (the balcony's rails, built at the deck's height) */
function move(s, dz) {
  const m = { ...s, polys: s.polys.map((p) => ({ ...p, pts: p.pts.map(([x, y, z]) => [x, y, z + dz]), lines: p.lines && p.lines.map((l) => l.map(([x, y, z]) => [x, y, z + dz])) })) };
  m.bb = [s.bb[0], s.bb[1], s.bb[2] + dz, s.bb[3], s.bb[4], s.bb[5] + dz];
  return m;
}
