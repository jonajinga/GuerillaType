/* The Train car from outside, in isometric (design batch D20).

   Five steps, each adding to the one before:
     1 Handcar         a flat car on a short track: a pump lever, a tool locker, a lantern, a buffer stop
     2 Caboose         a red caboose with a cupola, end platforms, a stove pipe, windows and a door
     3 Sleeper car     a long green car with four windows, a door with steps, a vent on the roof
     4 Two cars        + a second car (blue), coupled, a canvas vestibule between them
     5 Field train     + a locomotive with a stack and a headlamp, a water tower, a signal, telegraph poles
   World: x east, y south, z up; 12 by 8. The track runs along x at y 4.1 to 5.1; the cars' door side is
   the south. Rails, sleepers and ballast run off the cut edges. By night the windows, the lanterns and the
   headlamp glow; in winter the roofs and the ground take snow, in autumn the trees turn.
   The places: sc.places.door, .roof, .yard (4 by 3 on its own grid, the platform), .flag. */

import { box, cyl, group, N, V, prism, fb, windowAt, WIN, scene, nat, tree, groundTop, leaves, yardPad, flagPole, lantern, lampGlow, windowGlow, flatDrawing, render, hash, extrude, shadowPlate, lathe, stoneStack } from "./outside-20-lib.mjs";

export { render };
export const W = 12, D = 8, NAME = "Train car";
const Y0 = 3.95, Y1 = 5.3, ZB = 0.62, ZW = 2.0, YM = (Y0 + Y1) / 2;
const RAIL_N = 4.1, RAIL_S = 5.0;

function circle(cx, cz, r, n = 10) { return Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; }); }
function wheel(x, r = 0.26, y = RAIL_S - 0.02, id = "w") {
  return group([prism("y", circle(x, 0.2 + r, r), y, 0.12, "iron", { id: id + "d" }), prism("y", circle(x, 0.2 + r, r * 0.42, 8), y + 0.12, 0.03, "steel", { id: id + "h" })], { id });
}

function ground(sc) {
  const winter = sc.o.season === "winter";
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "dirt", { courses: [-0.3], lineMat: "dirt", id: "slab" }), box(0, 0, 0, W, D, 0.03, groundTop(sc, "grass"), { id: "turf" }));
  // the ballast bed, the sleepers, the two rails: all run off the cut edges
  sc.ground.push(box(0, 3.65, 0.03, W, 2.05, 0.05, winter ? "snow" : "stone", { id: "ballast", shadow: false }));
  const sl = []; for (let x = 0.2; x < W - 0.1; x += 0.55) sl.push(box(x, 3.78, 0.08, 0.2, 1.4, 0.07, "woodDark", { id: "sl" + x.toFixed(2), shadow: false }));
  sc.ground.push(group(sl, { id: "sleepers" }));
  sc.solids.push(group([box(0, RAIL_N, 0.15, W, 0.1, 0.07, "steel", { id: "rn" }), box(0, RAIL_S, 0.15, W, 0.1, 0.07, "steel", { id: "rs" })], { id: "rails" }));
}

/* a car: body, roof, windows, a door with steps, wheels, an underframe and its shadow. o: roof material, wins (x offsets), door (x offset) */
function car(sc, x0, len, mat, o = {}) {
  const S = sc.solids, id = o.id || "car" + Math.round(x0 * 10), x1 = x0 + len, roofM = o.roof || "woodDark", winter = sc.o.season === "winter";
  const lines = [], gk = [];
  S.push(group([
    prism("x", [[Y0, ZB], [Y1, ZB], [Y1, ZW], [Y0, ZW]], x0, len, mat, { id: id + "b" }),
    prism("x", [[Y0 - 0.05, ZW], [Y1 + 0.05, ZW], [Y1 - 0.13, ZW + 0.3], [YM + 0.3, ZW + 0.42], [YM - 0.3, ZW + 0.42], [Y0 + 0.13, ZW + 0.3]], x0 - 0.1, len + 0.2, roofM, { id: id + "r" }),
    ...(winter ? [prism("x", [[Y0 - 0.02, ZW + 0.02], [Y1 + 0.02, ZW + 0.02], [Y1 - 0.14, ZW + 0.33], [YM + 0.3, ZW + 0.46], [YM - 0.3, ZW + 0.46], [Y0 + 0.14, ZW + 0.33]].map(([a, b], i) => [a, b + (i > 1 ? 0.06 : 0.0)]), x0 - 0.06, len + 0.12, "snow", { id: id + "sn" })] : []),
    box(x0 + 0.15, Y0 + 0.1, 0.42, len - 0.3, Y1 - Y0 - 0.2, ZB - 0.42, "iron", { id: id + "u" }),
    box(x0 - 0.02, Y1 - 0.02, ZB + 0.55, len + 0.04, 0.06, 0.07, "woodDark", { id: id + "belt" }),
  ], { id: id + "-body" }));
  for (const wx of o.wins || []) { S.push(...windowAt("S", Y1, x0 + wx, x0 + wx + 0.6, 1.05, 1.65, { frame: "woodDark", sill: "woodDark", cross: false })); windowGlow(sc, x0 + wx + 0.3, Y1 + 0.7, 0.8); }
  // end windows and the far end's door light
  S.push(...windowAt("E", x1, YM - 0.25, YM + 0.25, 1.05, 1.6, { frame: "woodDark", sill: "woodDark", cross: false }));
  for (const wx of [0.5, o.len - 0.5].slice(0, 0)) gk.push(wx);
  const wl = [x0 + 0.55, x0 + 1.05, x1 - 1.05, x1 - 0.55]; if (len < 3.4) wl.splice(1, 2);
  wl.forEach((x, i) => S.push(wheel(x, 0.26, RAIL_S - 0.02, id + "w" + i)));
  sc.ground.push(shadowPlate([[x0 + 0.2, Y0 + 0.2], [x1 + 0.2, Y0 + 0.2], [x1 + 0.55, Y1 + 0.5], [x0 + 0.45, Y1 + 0.5]], 0.15, id + "sh"));
  if (!sc.places.roof) sc.places.roof = [x0 + len / 2, YM, ZW + 0.5];
  if (o.door != null) door(sc, x0 + o.door, o.leaf || "woodDark");
  void lines;
}
/* a door in the south side at a: frame, leaf, a lamp and two steps down */
function door(sc, a, leaf) {
  const S = sc.solids, w = 0.7;
  S.push(group([fb("S", Y1, a, a + w, ZB, ZB + 1.35, 0, 0.05, leaf, { boards: 0.17, lineMat: leaf }), fb("S", Y1, a - 0.08, a, ZB, ZB + 1.43, 0, 0.1, "woodDark"), fb("S", Y1, a + w, a + w + 0.08, ZB, ZB + 1.43, 0, 0.1, "woodDark"), fb("S", Y1, a - 0.08, a + w + 0.08, ZB + 1.35, ZB + 1.43, 0, 0.1, "woodDark"),
    box(a - 0.1, Y1, 0, w + 0.2, 0.62, 0.3, "woodDark", { id: "stp1" }), box(a - 0.1, Y1, 0.3, w + 0.2, 0.3, 0.32, "wood", { id: "stp2" }), box(a - 0.12, Y1 + 0.5, 0.0, 0.05, 0.05, 0.9, "iron", { id: "hr0" }), box(a + w + 0.07, Y1 + 0.5, 0.0, 0.05, 0.05, 0.9, "iron", { id: "hr1" })], { id: "door" + Math.round(a * 10) }));
  S.push(lantern(sc, a + w + 0.3, Y1 + 0.06, ZB + 1.0, { floorZ: 0.02, pool: 1.2 }));
  sc.places.door = { face: "S", x: a + w / 2, y: Y1, w, h: 1.35, z: ZB };
}

function handcar(sc) {
  const S = sc.solids, x0 = 4.6, x1 = 6.9, id = "hand";
  S.push(group([box(x0, Y0 + 0.2, 0.5, x1 - x0, Y1 - Y0 - 0.4, 0.14, "wood", { boards: 0.3, id: "deck" }), box(x0 - 0.1, Y0 + 0.15, 0.4, x1 - x0 + 0.2, 0.1, 0.1, "woodDark", { id: "fr0" }), box(x0 - 0.1, Y1 - 0.25, 0.4, x1 - x0 + 0.2, 0.1, 0.1, "woodDark", { id: "fr1" }), box(x0 + 0.1, Y0 + 0.3, 0.3, x1 - x0 - 0.2, Y1 - Y0 - 0.6, 0.1, "iron", { id: "under" })], { id: id }));
  for (const [i, x] of [x0 + 0.4, x1 - 0.4].entries()) S.push(wheel(x, 0.26, RAIL_S - 0.02, "hw" + i));
  sc.ground.push(shadowPlate([[x0 + 0.1, Y0 + 0.3], [x1 + 0.2, Y0 + 0.3], [x1 + 0.5, Y1 + 0.4], [x0 + 0.4, Y1 + 0.4]], 0.15, "hsh"));
  // the pump: an A-frame and a see-saw beam with two grips
  S.push(group([box(x0 + 0.9, YM - 0.12, 0.64, 0.1, 0.1, 0.6, "woodDark", { id: "af0" }), box(x0 + 0.9, YM + 0.06, 0.64, 0.1, 0.1, 0.6, "woodDark", { id: "af1" }), box(x0 + 0.1, YM - 0.04, 1.2, 1.9, 0.1, 0.1, "wood", { id: "beam" }), box(x0 + 0.1, YM - 0.1, 1.0, 0.06, 0.22, 0.3, "iron", { id: "g0" }), box(x0 + 1.95, YM - 0.1, 1.0, 0.06, 0.22, 0.3, "iron", { id: "g1" })], { id: "pump" }));
  // the tool locker at the east end, with a door and a pennant
  S.push(group([box(x1 - 0.7, Y0 + 0.3, 0.64, 0.6, Y1 - Y0 - 0.6, 0.85, "woodDark", { boards: 0.2, id: "lock" }), box(x1 - 0.75, Y0 + 0.25, 1.49, 0.7, Y1 - Y0 - 0.5, 0.08, "wood", { id: "lock-r" })], { id: "locker" }));
  S.push(fb("S", Y1 - 0.3, x1 - 0.55, x1 - 0.2, 0.7, 1.4, 0, 0.04, "wood", { id: "ldoor" }));
  S.push(lantern(sc, x0 + 0.25, Y1 - 0.3, 0.64, { floorZ: 0.64, pool: 1.0 }));
  S.push(box(x1 - 0.5, Y0 + 0.45, 1.57, 0.04, 0.04, 0.8, "iron", { id: "pp" }), prism("y", [[x1 - 0.46, 2.32], [x1 + 0.2, 2.2], [x1 - 0.46, 2.08]], Y0 + 0.455, 0.024, "red", { id: "pen" }));
  // the buffer stop at the west end of the track: two posts and a beam
  S.push(group([box(1.4, RAIL_N - 0.2, 0.15, 0.2, 0.2, 0.7, "red", { id: "bs0" }), box(1.4, RAIL_S + 0.1, 0.15, 0.2, 0.2, 0.7, "red", { id: "bs1" }), box(1.35, RAIL_N - 0.15, 0.7, 0.3, 1.1, 0.18, "woodDark", { id: "bs2" })], { id: "buffer" }));
  sc.places.door = { face: "S", x: x1 - 0.38, y: Y1 - 0.3, w: 0.35, h: 0.7, z: 0.7 };
  sc.places.roof = [x1 - 0.5, Y0 + 0.45, 2.4];
}

function caboose(sc) {
  const x0 = 4.2, len = 3.2;
  car(sc, x0, len, "red", { id: "cab", roof: "woodDark", wins: [0.4, 1.9], door: 1.15, leaf: "woodDark" });
  const S = sc.solids;
  // the cupola: a small raised room with windows on its sides, a roof
  S.push(group([box(x0 + 1.0, YM - 0.45, ZW + 0.34, 1.0, 0.9, 0.5, "red", { id: "cup" })], { id: "cupola" }));
  S.push(...windowAt("S", YM + 0.45, x0 + 1.2, x0 + 1.8, ZW + 0.48, ZW + 0.75, { frame: "woodDark", sill: "woodDark", cross: false }));
  S.push(prism("x", [[YM - 0.55, ZW + 0.84], [YM + 0.55, ZW + 0.84], [YM + 0.45, ZW + 0.95], [YM - 0.45, ZW + 0.95]], x0 + 0.9, 1.2, "woodDark", { id: "cup-r" }));
  windowGlow(sc, x0 + 1.5, YM + 0.9, 0.7);
  // a stove pipe on the roof and its smoke
  S.push(box(x0 + 2.55, YM + 0.05, ZW + 0.36, 0.14, 0.14, 0.5, "iron", { id: "pipe" }), box(x0 + 2.5, YM, ZW + 0.86, 0.24, 0.24, 0.07, "iron", { id: "pcap" }));
  nat(sc, N.smoke, x0 + 2.62, YM + 0.12, 1.0, {}, 0.1);
  // an end platform at each end: a floor, two posts and a rail
  for (const [xa, id] of [[x0 - 0.55, "pa"], [x0 + len, "pb"]]) S.push(group([box(xa, Y0 + 0.1, ZB - 0.08, 0.55, Y1 - Y0 - 0.2, 0.08, "woodDark", { id: id + "f" }), box(xa + (id === "pa" ? 0 : 0.45), Y0 + 0.1, ZB, 0.06, 0.06, 0.65, "iron", { id: id + "1" }), box(xa + (id === "pa" ? 0 : 0.45), Y1 - 0.16, ZB, 0.06, 0.06, 0.65, "iron", { id: id + "2" }), box(xa + (id === "pa" ? 0 : 0.45), Y0 + 0.1, ZB + 0.6, 0.06, Y1 - Y0 - 0.2, 0.06, "iron", { id: id + "3" })], { id }));
  sc.places.roof = [x0 + 1.5, YM, ZW + 1.0];
}

/* a vestibule of canvas between two cars */
function link(sc, xa, xb) {
  sc.solids.push(group([box(xa, YM - 0.5, ZB + 0.1, xb - xa, 1.0, 1.35, "canvas", { id: "ves" }), box(xa - 0.1, YM - 0.08, 0.2, xb - xa + 0.2, 0.16, 0.2, "iron", { id: "coupl" })], { id: "link" + xa }));
}

/* the locomotive, facing east: boiler, stack, cab, cowcatcher, headlamp, big wheels */
function loco(sc, view, x0) {
  const S = sc.solids, x1 = x0 + 3.1, bz = 1.15, r = 0.52, id = "loc";
  S.push(group([
    box(x0 + 0.1, Y0 + 0.15, 0.42, x1 - x0 - 0.2, Y1 - Y0 - 0.3, 0.3, "iron", { id: id + "fr" }),
    prism("x", circle(YM, bz + 0.2, r, 14).map(([y, z]) => [y, z]), x0 + 1.0, x1 - x0 - 1.0, "night", { id: id + "boil" }),
    box(x0 + 0.0, Y0 + 0.1, 0.62, 1.15, Y1 - Y0 - 0.2, 1.55, "red", { id: id + "cab", boards: 0.3, lineMat: "red" }),
    box(x0 - 0.15, Y0 + 0.0, 2.17, 1.45, Y1 - Y0, 0.12, "woodDark", { id: id + "roof" }),
  ], { id: id }));
  S.push(...windowAt("S", Y1 - 0.1, x0 + 0.3, x0 + 0.85, 1.2, 1.8, { frame: "woodDark", sill: "woodDark", cross: false }));
  windowGlow(sc, x0 + 0.58, Y1 + 0.5, 0.7);
  S.push(lathe(x1 - 0.55, YM, bz + 0.5, view, W, D, [[0.2, 0.7], [0.12, 0.45], [0.12, 0]], "iron", { id: id + "stack", top: true }));
  S.push(lathe(x1 - 1.4, YM, bz + 0.6, view, W, D, [[0.2, 0.2], [0.26, 0.0]], "brass", { id: id + "dome" }));
  nat(sc, N.smoke, x1 - 0.55, YM, 1.4, {}, 0.1);
  for (const [i, x] of [x0 + 1.3, x0 + 1.95, x0 + 2.6].entries()) S.push(wheel(x, i === 0 ? 0.3 : 0.26, RAIL_S - 0.02, "lw" + i));
  S.push(box(x1 - 0.1, YM - 0.4, 0.5, 0.1, 0.8, 0.12, "iron", { id: id + "bump" }));
  // the cowcatcher: a wedge at the front
  S.push(prism("y", [[x1 - 0.1, 0.62], [x1 + 0.55, 0.22], [x1 + 0.55, 0.3], [x1 - 0.1, 0.78]], Y0 + 0.2, Y1 - Y0 - 0.4, "iron", { id: id + "cow" }));
  // the headlamp on the boiler's front, lit by night
  S.push(box(x1 - 0.12, YM - 0.12, bz + 0.52, 0.24, 0.24, 0.22, sc.o.night ? "lit" : "glass", { id: id + "lamp" }));
  sc.ground.push(shadowPlate([[x0 + 0.2, Y0 + 0.2], [x1 + 0.4, Y0 + 0.2], [x1 + 0.8, Y1 + 0.5], [x0 + 0.5, Y1 + 0.5]], 0.15, id + "sh"));
  if (sc.o.night) sc.overlay.push(({ pj, S: s }) => { const [cx, cy] = pj(x1 + 0.1, YM, bz + 0.65), L = 3.2 * s; return { svg: `<path d="M${cx.toFixed(1)} ${cy.toFixed(1)}L${(cx + L).toFixed(1)} ${(cy + 0.3 * s).toFixed(1)}V${(cy + 1.6 * s).toFixed(1)}Z" fill="var(--vb-lit)" fill-opacity=".1"/><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${(0.5 * s).toFixed(1)}" fill="var(--vb-lit)" fill-opacity=".2"/>`, bbox: [cx - 0.5 * s, cy - 0.5 * s, cx + L, cy + 1.7 * s] }; });
  sc.places.roof = [x0 + 0.6, YM, 2.4];
}

/* step 5's scenery: a water tower, a signal, telegraph poles with wires */
function lineside(sc) {
  const S = sc.solids, winter = sc.o.season === "winter", tx = 1.3, ty = 1.6;
  S.push(group([...[[0, 0], [1.1, 0], [0, 1.1], [1.1, 1.1]].map(([a, b], i) => box(tx - 0.05 + a, ty - 0.05 + b, 0, 0.12, 0.12, 1.5, "woodDark", { id: "tl" + i })), box(tx - 0.1, ty - 0.1, 0.6, 1.3, 0.06, 0.06, "wood", { id: "br1" }),
    cyl(tx + 0.55, ty + 0.55, 1.5, 0.85, 1.0, "wood", { id: "tank" }), cyl(tx + 0.55, ty + 0.55, 2.5, 0.9, 0.08, "woodDark", { id: "tank-r" }), cyl(tx + 0.55, ty + 0.55, 2.58, 0.5, 0.18, "woodDark", { id: "tank-r2" }), cyl(tx + 0.55, ty + 0.55, 2.76, 0.22, 0.12, "woodDark", { id: "tank-r3" })], { id: "tower" }));
  S.push(box(tx + 1.5, ty + 0.6, 0.0, 0.08, 0.08, 1.4, "iron", { id: "spout" }), box(tx + 1.0, ty + 0.6, 1.35, 0.55, 0.08, 0.08, "iron", { id: "spout2" }));
  // the signal: a post with an arm, red by day, a lamp at night, east of the cars, south of the track
  const sx = 10.6, sy = 6.2;
  S.push(group([box(sx, sy, 0, 0.1, 0.1, 2.2, "steel", { id: "sg0" }), prism("y", [[sx + 0.1, 2.0], [sx + 0.95, 2.0], [sx + 0.95, 2.2], [sx + 0.1, 2.2]], sy + 0.02, 0.05, "red", { id: "arm" }), box(sx - 0.05, sy - 0.04, 2.2, 0.2, 0.18, 0.2, sc.o.night ? "lit" : "glass", { id: "sglamp" })], { id: "signal" }));
  if (sc.o.night) sc.lamps ||= [], sc.lamps.push({ x: sx, y: sy, z: 2.3, floorZ: 0, pool: 0.9 });
  // telegraph poles behind the track and the wires between them
  const poles = [1.4, 5.4, 9.4], wire = [];
  for (const x of poles) S.push(group([box(x, 3.15, 0, 0.12, 0.12, 2.8, "woodDark", { id: "tp" + x }), box(x - 0.35, 3.14, 2.5, 0.82, 0.08, 0.08, "wood", { id: "tc" + x })], { id: "pole" + x }));
  for (const dy of [-0.3, 0.45]) wire.push(box(poles[0] + 0.05, 3.18 + (dy > 0 ? 0 : 0), 2.54, poles[2] - poles[0], 0.015, 0.015, "iron", { id: "wire" + dy, shadow: false }));
  S.push(group(wire, { id: "wires" }));
  void winter;
}

export function build(step, view = 0, o = {}) {
  const sc = scene(W, D, o);
  ground(sc);
  if (step === 1) handcar(sc);
  if (step === 2) caboose(sc);
  if (step === 3) car(sc, 4.0, 4.0, "olive", { id: "slp", roof: "woodDark", wins: [0.4, 1.3, 2.9], door: 1.95, leaf: "red" });
  if (step === 4) { car(sc, 1.6, 3.6, "olive", { id: "slp", wins: [0.4, 1.2, 2.5], door: 1.6, leaf: "red" }); car(sc, 5.6, 3.6, "blue", { id: "blu", roof: "woodDark", wins: [0.4, 1.2, 2.5], door: 1.65, leaf: "woodDark" }); link(sc, 5.2, 5.6); }
  if (step === 5) { car(sc, 0.7, 3.4, "olive", { id: "slp", wins: [0.4, 1.2, 2.5], door: 1.55, leaf: "red" }); car(sc, 4.4, 3.4, "blue", { id: "blu", wins: [0.4, 1.2, 2.5], door: 1.45, leaf: "woodDark" }); link(sc, 4.1, 4.4); link(sc, 7.8, 8.1); loco(sc, view, 8.1); lineside(sc); }
  sc.places.door ||= null;
  // the platform: the yard's pad, four by three on its own grid, beside the cars' doors
  yardPad(sc, step === 3 ? 4.6 : 3.2, 5.95, 4, 3, { cell: 0.66, mat: "stone" });
  sc.solids.push(flagPole(sc, 0.8, 6.7, 3.2));
  const winter = sc.o.season === "winter";
  if (step < 5) tree(sc, "broadleaf", 1.0, 2.0, 1.3, { seed: 2 }); tree(sc, "pine", 3.8, 1.6, 1.3, { seed: 4 }); tree(sc, "birch", 10.6, 1.7, 1.3, { seed: 3 }); tree(sc, "pine", 7.2, 1.4, 1.2, { seed: 6 });
  nat(sc, N.bush, 9.2, 6.9, 1.2, { seed: 3, autumn: sc.o.season === "autumn" }, 0.5); nat(sc, N.boulder, 11.0, 7.0, 1.1, { seed: 3, snow: winter }, 0.9); nat(sc, N.rocks, 0.9, 4.0, 1.1, { seed: 5, snow: winter }, 0.5);
  if (!winter) { for (const [x, y, i] of [[2.4, 3.2, 1], [6.6, 7.3, 2], [8.9, 3.2, 3], [10.6, 5.9, 4], [2.2, 7.5, 5], [3.4, 2.9, 6]]) nat(sc, N.grass, x, y, 1.1, { seed: i }, 0.3); nat(sc, N.flowers, 7.2, 6.9, 1.2, { seed: 2, color: "marigold" }, 0.3); nat(sc, N.flowers, 11.2, 3.2, 1.1, { seed: 5, color: "blue" }, 0.3); } else nat(sc, N.snowDrift, 6.8, 7.1, 1.3, { seed: 2 }, 0.3);
  leaves(sc, 2.0, 2.2, 1.4, 10); leaves(sc, 10.4, 2.2, 1.4, 10);
  lampGlow(sc);
  sc.solids = sc.solids.filter(Boolean).filter((s) => !(s.id || "").startsWith("mark") || true);
  return sc;
}
export const STEPS = ["Handcar", "Caboose", "Sleeper car", "Two cars", "Field train"].map((name, i) => ({ id: "train" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => build(i + 1, view, o) }));
