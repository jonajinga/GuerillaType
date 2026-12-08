/* The Houseboat's outside in the isometric kit (design batch D17, approved December 5, 2026).

   Five steps, each adding a volume: the Raft (logs, a canvas shelter, a mast), the Shanty raft (a tin-roofed
   shanty on a wider raft), the Riverboat (a real hull and a cabin), the Houseboat (a second storey and a
   roof terrace), the Paddle steamer (a stern wheel, two stacks and a wheelhouse on a red hull). World frame:
   x east (the bow), y south, z up, one unit a floor square; the water is z = 0. The helpers (a lathe for round
   things, prisms, sheets, ribbons) are in outside-17-lib.mjs, shared with the Treehouse village; nothing in
   the kit is edited.

   Night (o.night): the lanterns and the windows are lit, with a pool of light under each lamp. The boat has one
   season, the default: the water, the hull and the cabins look the same all year.
   Things (o.things): the fifteen things of the Door, the Roof and the Yard, from outside-things.mjs. The yard
   things stand on a short pier along the south side of the hull (drawn only when one is placed). */

import { cyl, gableRoof, roofShell } from "./kit.mjs";
import { isoThings } from "./outside-things.mjs";
import { CTX, begin, addMark, doorHole, X, Y, bx, G, lathe, sphere, blob, sheetXZ, sheetYZ, disc, rope, sagPts, prismXY, prismXZ, planked, pn, windowOn, doorOn, lantern, post, barrel, crate, pennant, flagPole, railRun } from "./outside-17-lib.mjs";
import { leafOf } from "./hero.mjs";

/* Where the places are, in the scene (x, y, z), chosen so that at the narrowest screen no two spots' 44 px touch areas meet: the way in
   (the shelter's flap, the shanty's door, the cabin's door), the Door place (the bow, where the boat is made fast), the Roof place (the
   canvas ridge, the shanty's roof, the cabin's roof, the upper house's ridge), the Yard (the pier along the south side) and the flag. */
function placesOf(step) {
  const at = (x, y, z) => [x, y, z];
  const PL = [
    { enter: at(4.51, 4.9, 0.4), door: at(6.2, 3.3, 0.35), roof: at(2.5, 4.5, 1.8), yard: at(2.5, 7.1, 0.4) },
    { enter: at(2.9, 5.4, 0.7), door: at(7.3, 5.0, 0.4), roof: at(2.4, 4.15, 3.0), yard: at(6.8, 7.4, 0.4) },
    { enter: at(6.3, 5.75, 1.2), door: at(8.7, 4.5, 0.9), roof: at(5.2, 3.9, 2.75), yard: at(3.0, 6.9, 0.4) },
    { enter: at(7.8, 5.75, 1.2), door: at(10.8, 4.5, 0.9), roof: at(7.3, 4.5, 5.0), yard: at(3.0, 6.9, 0.4) },
    { enter: at(11.0, 5.75, 1.2), door: at(14.0, 4.5, 0.9), roof: at(8.8, 4.5, 5.0), yard: at(4.6, 7.1, 0.4) },
  ][step - 1];
  return { ...PL, flag: CTX.flagSpot, flagAt: CTX.flagAt };
}
export const BOAT_STEPS = ["Raft", "Shanty raft", "Riverboat", "Houseboat", "Paddle steamer"];
const YC = 4.5, HZ = 0.85, D = 9;
const cylS = (x, y, z, r, h, m) => cyl(X(x), Y(y), z, r, h, m);
const hash = (n) => { const v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };

/* the water: a slab in two blues, a few ripple dashes on top */
function water(W) {
  const top = bx(0, 0, -0.25, W, D, 0.25, "water"), ln = [];
  for (let i = 0; i < 9; i++) { const x = 0.6 + hash(i * 3 + 1) * (W - 2.4), y = 0.5 + hash(i * 3 + 2) * (D - 1.0), l = 0.7 + hash(i * 3 + 3) * 0.9; ln.push([[x, y, 0], [x + l, y, 0]]); }
  top.polys[0].lines = ln; top.polys[0].lineMat = "glass";
  return [bx(0, 0, -0.55, W, D, 0.3, "deep"), top];
}
/* a hull: a convex outline from the stern x0, length L, beam B, a pointed bow */
function hullPoly(x0, L, B, bow = 2.0) { const y0 = YC - B / 2, y1 = YC + B / 2; return [[x0, y0], [x0 + L - bow, y0], [x0 + L, YC], [x0 + L - bow, y1], [x0, y1]]; }
const outset = (poly, e) => { const cx = poly.reduce((a, p) => a + p[0], 0) / poly.length, cy = poly.reduce((a, p) => a + p[1], 0) / poly.length; return poly.map(([x, y]) => { const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy); return [x + dx / l * e, y + dy / l * e]; }); };
function hull(x0, L, B, mat, band) {
  const poly = hullPoly(x0, L, B), lines = []; for (let y = YC - B / 2 + 0.45; y < YC + B / 2 - 0.2; y += 0.45) lines.push([[x0, y], [x0 + L - 2 * (Math.abs(y - YC) / (B / 2) < 1 ? 1 : 1) * 0 - 2 * (1 - 0) * 0, y]]);
  const ln2 = lines.map(([a, b]) => { const y = a[1], k = Math.abs(y - YC) / (B / 2), xe = x0 + L - 2.0 * (1 - 0) * (k) + 0; return [[x0, y], [x0 + L - 2.0 * k, y]]; });
  return [prismXY(poly, 0, HZ, mat, { topLines: ln2, lineMat: "woodDark", courses: [0.3, 0.6] }), wetBand(poly), prismXY(outset(poly, 0.05), HZ - 0.14, HZ, band)];
}
/* A polygon moved out by e on every side (mitred corners), so a ring round a hull has an even width. */
function offset(poly, e) {
  let a2 = 0; for (let i = 0; i < poly.length; i++) { const [x0, y0] = poly[i], [x1, y1] = poly[(i + 1) % poly.length]; a2 += x0 * y1 - x1 * y0; }
  const sg = a2 > 0 ? 1 : -1, nrm = (a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [dy / l * sg, -dx / l * sg]; };
  return poly.map((p, i) => { const a = poly[(i + poly.length - 1) % poly.length], b = poly[(i + 1) % poly.length], n1 = nrm(a, p), n2 = nrm(p, b), m = [n1[0] + n2[0], n1[1] + n2[1]], k = 1 + (n1[0] * n2[0] + n1[1] * n2[1]);
    return [p[0] + m[0] / k * e, p[1] + m[1] / k * e]; });
}
/* The foam where a hull meets the water: a ring of pale, see-through quads lying on the water between the hull's wet line
   and 0.16 out from it (light, so no edge of its own), where there used to be a pale slab under the whole boat that
   showed as a halo round it. */
function foamRing(poly, e0 = 0.02, e1 = 0.24) {
  const A = offset(poly, e0), B = offset(poly, e1), polys = [], m = ["var(--q-glass-streak)", "var(--q-glass-streak)", "var(--q-glass-streak)"];
  for (let i = 0; i < A.length; i++) { const j = (i + 1) % A.length; polys.push({ pts: [A[i], A[j], B[j], B[i]].map(([x, y]) => [X(x), Y(y), 0.03]), n: [0, 0, 1], mat: m, glow: true }); }
  const l = leafOf(polys, { id: "foam" }); l.layer = "ground"; return l;
}
/* the wet line: a darker band round the foot of a hull, where it stands in the water */
const wetBand = (poly, h = 0.16) => prismXY(offset(poly, 0.012), 0, h, "deep", { id: "wet" });
const foam = (x0, L, B) => foamRing(hullPoly(x0, L, B));

/* the mooring post, with its ring and a rope to a cleat on the bow */
function mooring(px, py, toX, toY, toZ) {
  const t = sagPts([px, py, 0.95], [toX, toY, toZ], 0.35, 6);
  return [G([lathe(px, py, 0, [[0.22, 0], [0.2, 0.2], [0.17, 0.9], [0.22, 1.0]], "wood", { cap: true }), lathe(px, py, 0.6, [[0.19, 0], [0.19, 0.06]], "iron", { cap: "ring", flat: true })], "moor"), rope(t, 0.07, "rope", "mooring"), lathe(px - 0.9, py + 0.9, 0, sphere(0.2, 0.9, 4), "red", { flat: true })];
}
const cleat = (x, y, z) => bx(x - 0.12, y - 0.05, z, 0.24, 0.1, 0.1, "iron");
/* a life ring on the +y wall of rectangle R */
const lifeRing = (R, a, z, side = "S") => [disc(side, a, z, 0.3, "red", side === "S" ? R[3] + 0.04 : R[1] - 0.04), disc(side, a, z, 0.18, "cream", side === "S" ? R[3] + 0.05 : R[1] - 0.05), disc(side, a, z, 0.09, "plaster", side === "S" ? R[3] + 0.06 : R[1] - 0.06)];
const porthole = (side, R, a, z) => { const off = (side === "S" ? R[3] : R[1]) + (side === "S" ? 0.03 : -0.03); return [disc(side, a, z, 0.24, "woodDark", off, 10), disc(side, a, z, 0.17, "glass", off + (side === "S" ? 0.01 : -0.01), 10)]; };
/* a cabin: cream boards, portholes down both long sides, a door and a window at the ends, a flat tin roof */
function cabin(R, z, h, o = {}) {
  const [x0, y0, x1, y1] = R, w = x1 - x0, p = [bx(x0, y0, z, w, y1 - y0, h, o.wall || "cream", { boards: 0.45 }), bx(x0 - 0.06, y0 - 0.06, z, w + 0.12, y1 - y0 + 0.12, 0.14, "woodDark")];
  if (!o.noRoof) p.push(bx(x0 - 0.22, y0 - 0.22, z + h, w + 0.44, y1 - y0 + 0.44, 0.12, "iron"));
  const n = Math.max(2, Math.floor(w / 1.3));
  for (let i = 0; i < n; i++) { const a = x0 + (w / n) * (i + 0.5); p.push(...porthole("S", R, a, z + h * 0.55), ...porthole("N", R, a, z + h * 0.55)); }
  return p;
}
const flagAt = (x, y, z, h, m) => pennant(x, y, z, h, m);

export function buildBoat(step, view = 0, o = {}) {
  const x0 = step === 5 ? 3.4 : 1.8, Ls = [4.6, 6.0, 8.4, 9.6, 11.8], L = Ls[step - 1], W = x0 + L + 3.2;
  begin({ sx: 0, sy: 0, W, D, view, night: !!o.night, flag: !!o.flag });
  const things = isoThings("boat" + step, o.things || [], { view, sx: 0, sy: 0, W, D }), has = things.has;
  const floor = water(W), ground = [], solids = [], bowX = x0 + L;
  if (step <= 2) {
    const rl = L, ry0 = YC - (step === 1 ? 1.7 : 2.0), rw = step === 1 ? 3.4 : 4.0;
    const raft = planked(bx(x0, ry0, -0.15, rl, rw, 0.5, "wood", { boards: 0.5 }), "x", 0.5);
    solids.push(raft, bx(x0 + 0.9, ry0 - 0.03, 0.2, 0.14, rw + 0.06, 0.07, "rope"), bx(x0 + rl - 1.0, ry0 - 0.03, 0.2, 0.14, rw + 0.06, 0.07, "rope"));
    const rp = [[x0, ry0], [x0 + rl, ry0], [x0 + rl, ry0 + rw], [x0, ry0 + rw]];
    ground.push(foamRing(rp, 0.02, 0.26));
    solids.push(wetBand(rp, 0.14));
    const top = 0.35;
    if (step === 1) {
      // a canvas shelter at the stern, a mast with a sail and a pennant, a barrel, a coil, a lantern
      solids.push(G([gableRoof(X(x0 + 0.3), Y(YC - 1.1), top, 2.4, 2.2, 1.35, "cloth", "x"), sheetYZ([[YC - 0.55, top], [YC + 0.55, top], [YC + 0.55, top + 0.75], [YC, top + 1.1], [YC - 0.55, top + 0.75]], x0 + 2.71, "leather"),
        sheetYZ([[YC - 0.5, top], [YC + 0.5, top], [YC + 0.5, top + 0.12], [YC - 0.5, top + 0.12]], x0 + 2.715, "woodDark"),
        sheetYZ([[YC - 0.55, top], [YC - 0.12, top], [YC - 0.55, top + 0.88]], x0 + 2.73, "cloth"),
        bx(x0 + 2.71, YC - 0.58, top + 0.38, 0.05, 0.1, 0.07, "rope"),
        bx(x0 + 2.55, YC - 1.2, top, 0.1, 0.1, 0.1, "woodDark"), bx(x0 + 0.3, YC - 0.05, top + 1.35, 2.4, 0.1, 0.1, "woodDark"), ...lantern(x0 + 2.8, YC - 0.9, top + 0.9, top)], "tent"));
      solids.push(G([post(x0 + 3.4, YC, top, 3.1, "woodDark", 0.13), sheetXZ([[x0 + 3.47, top + 0.9], [x0 + 3.47, top + 2.9], [x0 + 4.45, top + 0.9]], YC, "cloth"), ...flagPole(x0 + 3.4, YC, top + 2.9, 0.35, "red")], "mast"));
      solids.push(barrel(x0 + 3.9, YC + 1.0, top, 0.9), cylS(x0 + 1.0, YC + 1.2, top, 0.32, 0.12, "rope"));
    } else {
      const S = [x0 + 0.4, ry0 + 0.4, x0 + 3.0, ry0 + 2.9];
      solids.push(G([bx(S[0], S[1], top, 2.6, 2.5, 1.7, "wood", { boards: 0.45 }), bx(S[0] - 0.05, S[1] - 0.05, top, 2.7, 2.6, 0.14, "woodDark"),
        roofShell(X(S[0] - 0.35), Y(S[1] - 0.35), top + 1.7, 3.3, 3.2, 0.95, "iron", { axis: "x", ov: 0.35, gableMat: "wood", fascia: "woodDark", course: 0.5 }),
        ...(has.door ? doorHole("S", S, S[0] + 0.7, 1.0, 1.45, top) : doorOn("S", S, S[0] + 0.7, 0.8, 1.45, top, { lite: false })), ...windowOn("S", S, S[0] + 1.9, top + 0.8, 0.6, 0.6, { shutters: "pine", flowers: ["rose", "marigold"] }), ...windowOn("E", S, S[1] + 1.25, top + 0.8, 0.6, 0.6, { lite: true, lit: true }), ...windowOn("N", S, S[0] + 1.3, top + 0.8, 0.6, 0.6, { lite: true }), ...windowOn("W", S, S[1] + 1.25, top + 0.8, 0.6, 0.6, { lite: true }),
        lathe(S[0] + 2.1, S[1] + 0.6, top + 1.9, [[0.14, 0], [0.12, 1.3]], "iron", { cap: true }), ...lantern(S[0] - 0.1, S[3] + 0.1, top + 1.45, top)], "shanty"));
      solids.push(barrel(x0 + 4.2, ry0 + 0.7, top, 0.9), crate(x0 + 4.2, ry0 + 2.2, top, 0.5), crate(x0 + 4.8, ry0 + 2.5, top, 0.4, "cork"), cylS(x0 + 3.7, ry0 + 3.4, top, 0.3, 0.12, "rope"));
      solids.push(G([...flagPole(x0 + rl - 0.3, ry0 + 0.3, top, 2.4, "red"), ...lifeRing(S, S[0] + 2.2, top + 0.8, "S").slice(0, 0)], "flag"));
    }
    solids.push(...mooring(bowX + 1.3, 1.2, bowX - 0.3, YC - 0.8, top + 0.1));
    solids.push(cleat(bowX - 0.35, YC - 0.8, top));
  } else {
    const B = step >= 5 ? 3.3 : 3.1, mat = step === 5 ? "red" : "woodDark", band = step === 5 ? "cream" : "cream";
    ground.push(foam(x0, L, B));
    solids.push(...hull(x0, L, B, mat, band));
    const y0 = YC - B / 2 + 0.3, y1 = YC + B / 2 - 0.3;
    const CH = 1.7, cz = HZ;
    const R1 = step === 3 ? [x0 + 1.0, y0, x0 + 5.3, y1] : step === 4 ? [x0 + 1.0, y0, x0 + 6.8, y1] : [x0 + 1.2, y0, x0 + 8.4, y1];
    solids.push(G([...cabin(R1, cz, CH), ...(has.door ? doorHole("S", R1, R1[2] - 0.8, 1.0, 1.35, cz) : doorOn("S", R1, R1[2] - 0.8, 0.8, 1.35, cz, { lite: true })), ...windowOn("E", R1, YC, cz + 0.7, 0.6, 0.6, { lite: true, lit: true }), ...windowOn("W", R1, YC, cz + 0.7, 0.6, 0.6, { lite: true }),
      ...lifeRing(R1, R1[0] + 0.7, cz + 0.95, "S"), ...lantern(R1[2] + 0.05, y1 + 0.05, cz + 1.35, cz)], "cabin1"));
    const rz = cz + CH + 0.12;
    solids.push(...mooring(bowX + 1.2, 1.2, bowX - 1.0, YC, HZ + 0.1), cleat(bowX - 1.05, YC, HZ));
    solids.push(G(flagPole(x0 + 0.35, YC, HZ, 2.2, "marigold"), "flag"), barrel(R1[2] + 0.8, YC - 0.9, HZ, 0.9), crate(R1[2] + 0.6, YC + 0.6, HZ, 0.45));
    if (step >= 4) {
      const U = step === 4 ? [x0 + 2.2, YC - 1.0, x0 + 5.6, YC + 1.0] : [x0 + 2.4, YC - 1.0, x0 + 6.2, YC + 1.0];
      solids.push(G([bx(U[0], U[1], rz, U[2] - U[0], U[3] - U[1], 1.4, "plaster", { boards: 0.5 }),
        roofShell(X(U[0] - 0.3), Y(U[1] - 0.3), rz + 1.4, U[2] - U[0] + 0.6, U[3] - U[1] + 0.6, 0.95, step === 4 ? "clay" : "red", { axis: "x", ov: 0.3, gableMat: "plaster", fascia: "woodDark", course: 0.6 }),
        ...windowOn("S", U, U[0] + 0.9, rz + 0.55, 0.6, 0.6, { shutters: "pine", flowers: ["rose", "marigold"] }), ...windowOn("S", U, U[2] - 0.9, rz + 0.55, 0.6, 0.6, { lite: true }), ...windowOn("N", U, U[0] + 1.7, rz + 0.55, 0.6, 0.6, { lite: true }),
        ...windowOn("E", U, YC, rz + 0.55, 0.6, 0.6, { lite: true, lit: true }), ...windowOn("W", U, YC, rz + 0.55, 0.6, 0.6, { lite: true }),
        ...doorOn("W", U, YC, 0.7, 1.2, rz, { lite: true })], "house2"));
      // the roof terrace: rails round the cabin roof, pots, a laundry line
      const tx0 = R1[0] - 0.1, tx1 = R1[2] + 0.1, ty0 = R1[1] - 0.1, ty1 = R1[3] + 0.1;
      solids.push(...railRun("x", ty1, tx0, tx1, [], false, rz), ...railRun("x", ty0, tx0, tx1, [], false, rz), ...railRun("y", tx1, ty0, ty1, [], true, rz));
      for (const [px, py] of [[R1[2] - 0.3, ty1 - 0.4], [R1[2] - 0.3, ty0 + 0.4]]) solids.push(G([lathe(px, py, rz, [[0.16, 0], [0.22, 0.28]], "clay", { flat: true }), lathe(px, py, rz + 0.22, sphere(0.26, 0.8, 4), "moss", { flat: true })]));
      const ln = sagPts([U[2] + 0.05, ty0 + 0.4, rz + 1.1], [tx1 - 0.1, ty0 + 0.4, rz + 1.1], 0.2, 5);
      solids.push(G([rope(ln, 0.04, "rope"), sheetXZ([[U[2] + 0.35, rz + 0.55], [U[2] + 0.75, rz + 0.55], [U[2] + 0.75, rz + 1.05], [U[2] + 0.35, rz + 1.05]], ty0 + 0.4, "cloth"), sheetXZ([[U[2] + 0.95, rz + 0.6], [U[2] + 1.3, rz + 0.6], [U[2] + 1.3, rz + 1.05], [U[2] + 0.95, rz + 1.05]], ty0 + 0.4, "rose")], "laundry"));
      solids.push(lathe(U[2] - 0.5, U[1] + 0.2, rz + 2.0, [[0.14, 0], [0.12, 1.1]], "iron", { cap: true }), lathe(U[2] - 0.5, U[1] + 0.2, rz + 3.0, sphere(0.25, 0.9, 4), "snow", { flat: true }));
    }
    if (step === 5) {
      // two stacks with a red band, a wheelhouse on the upper house, the stern wheel
      const U = [x0 + 2.4, YC - 1.0, x0 + 6.2, YC + 1.0], sx = R1[2] + 1.0;
      for (const dy of [-0.7, 0.7]) solids.push(G([lathe(sx, YC + dy, HZ, [[0.3, 0], [0.28, 2.0], [0.34, 2.5]], "iron", { cap: true }), lathe(sx, YC + dy, HZ + 1.9, [[0.3, 0], [0.3, 0.18]], "red", { cap: "ring", flat: true })]));
      solids.push(lathe(sx + 0.1, YC - 0.7, HZ + 3.0, sphere(0.35, 0.9, 4), "snow", { flat: true }), lathe(sx - 0.2, YC + 0.9, HZ + 3.3, sphere(0.28, 0.9, 4), "snow", { flat: true }));
      const WH = [U[2] + 0.2, YC - 0.85, U[2] + 1.6, YC + 0.85], wz = rz + 1.4 + 0.0;
      solids.push(G([bx(WH[0], WH[1], rz, WH[2] - WH[0], WH[3] - WH[1], 1.4, "cream", { boards: 0.5 }), bx(WH[0] - 0.12, WH[1] - 0.12, rz + 1.4, WH[2] - WH[0] + 0.24, WH[3] - WH[1] + 0.24, 0.12, "red"),
        ...windowOn("S", WH, WH[0] + 0.7, rz + 0.55, 0.8, 0.55, { lite: true }), ...windowOn("N", WH, WH[0] + 0.7, rz + 0.55, 0.8, 0.55, { lite: true }), ...windowOn("E", WH, YC, rz + 0.55, 0.9, 0.55, { lite: true, lit: true }), ...windowOn("W", WH, YC, rz + 0.55, 0.9, 0.55, { lite: true }),
        ...flagAt((WH[0] + WH[2]) / 2, YC, rz + 1.52, 0.9, "marigold")], "wheelhouse"));
      // the stern wheel: a semicircular housing, a disc with spokes at each side, two brackets
      const ax = x0 - 1.4, az = 1.05, Rw = 1.25, yA = YC - B / 2 - 0.05, yB = YC + B / 2 + 0.05;
      const half = Array.from({ length: 9 }, (_, i) => [ax + Rw * Math.cos(Math.PI * i / 8), az + Rw * Math.sin(Math.PI * i / 8)]);
      const slats = Array.from({ length: 7 }, (_, i) => { const a = Math.PI * (i + 1) / 8; return [[ax, az], [ax + Rw * Math.cos(a), az + Rw * Math.sin(a)]]; });
      solids.push(prismXZ(half, yA, yB, "red", { lines1: slats, lines0: slats, lineMat: "woodDark" }));
      for (const [yy, sgn] of [[yB + 0.02, 1], [yA - 0.02, -1]]) {
        const rim = Array.from({ length: 9 }, (_, i) => [ax + (Rw - 0.05) * Math.cos(Math.PI * (1 + i / 8)), az + (Rw - 0.05) * Math.sin(Math.PI * (1 + i / 8))]);
        const spokes = Array.from({ length: 7 }, (_, i) => [[ax, az], [ax + (Rw - 0.05) * Math.cos(Math.PI * (1 + i / 6)), az + (Rw - 0.05) * Math.sin(Math.PI * (1 + i / 6))]]);
        const d = leafOf([{ pts: rim.map(([x, z]) => [X(x), Y(yy), z]), n: [0, sgn, 0], mat: "woodDark", lines: spokes.map((l) => l.map(([x, z]) => [X(x), Y(yy), z])), lineMat: "wood" }], { id: "wheel" });
        solids.push(d);
      }
      solids.push(bx(x0 - 1.4, YC - B / 2 + 0.1, 0.5, 1.4, 0.18, 0.18, "woodDark"), bx(x0 - 1.4, YC + B / 2 - 0.28, 0.5, 1.4, 0.18, 0.18, "woodDark"));
    }
  }
  /* the yard things stand on a short pier along the hull's south side, with a gangway to the hull */
  if (has.yard) {
    const [px0, py0, px1, py1] = things.A.yard.pier;
    solids.push(G([planked(bx(px0, py0, -0.08, px1 - px0, py1 - py0, 0.38, "wood", { boards: 0.5 }), "x", 0.5), ...[[px0 + 0.15, py1 - 0.15], [px1 - 0.15, py1 - 0.15]].map(([x, y]) => post(x, y, 0.3, 0.55, "woodDark", 0.16))], "pier"));
    ground.push(foamRing([[px0, py0], [px1, py0], [px1, py1], [px0, py1]], 0.02, 0.24));
  }
  for (const sp of things.sprites) solids.push(addMark(sp.bb, sp.make));
  return { name: BOAT_STEPS[step - 1], W, D, floor, back: [], ground, solids, autoGround: true, lamps: CTX.lamps, wins: CTX.wins, marks: CTX.marks, places: placesOf(step, x0, L), things };
}
