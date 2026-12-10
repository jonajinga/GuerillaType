/* The Supply Depot's hall (plans/world-town.md, sections 3 and 9, phase 4): the inside of the Depot on the green, 32 by 20 units
   of planked floor. Along the north wall stand ten shelves of gear, along the west wall five more stands, and in the middle four
   tables of things for your quarters: one stand for each group the site already names (engine/depot-stands.js). A counter by
   the door searches every stand at once. The east half is the showroom: 24 mats, each holding one real baked quarters thing,
   chosen by the page for the day and the season (pages/town-page.js), so the bake keeps only the mats and where to stand.

   A place is data and drawing, and no scene code (plans/world-town.md, section 6). The build bakes it (scripts/world-bake.mjs)
   into places/depot.txt, once by day and once lit, in view 0. Every color is one of the art's tokens.

   The plan: x runs east and y south; view 0 shows north-west at the top of the screen. The back walls (north and west) stand
   full height; the front walls (south and east) are low, so the hall is seen over them, as a room of the quarters is. The door
   to the green is in the south wall, west of the middle.

   Pure: no DOM. Drawn with the isometric kit (quarters/iso/art/kit.js) and the outsides' parts (outside-17-lib.js). Written
   fresh for the site. */

import { box, cyl, group, roofShell } from "../../quarters/iso/art/kit.js";
import { begin, windowOn, lantern, barrel, crate, planked, sheetXZ, sheetYZ } from "../../quarters/iso/art/outside/outside-17-lib.js";
import { STANDS, COUNTER } from "../../engine/depot-stands.js";

export const ID = "depot";
export const NAME = "Supply Depot";
export const W = 32, D = 20;
/* what lies beyond the hall's walls: the page's own ground */
export const GROUND = "var(--bg-1)";
export const ROOMS = [{ id: "hall", name: "Supply Depot", x0: 0, y0: 0, x1: W, y1: D }];
const WALL_H = 3.2, WALL_T = 0.25, FRONT_H = 0.55;
/* the door in the south wall, and where the gorilla stands inside it */
const DOOR = { x0: 7.5, x1: 9.5 };

/* ---- where each stand is: along the north wall, along the west wall, and four tables in the middle ---- */
const NORTH = ["head", "face", "neck", "back", "flags", "looks", "frames", "bandanas", "backgrounds", "nameplates"];
const WEST = ["cursors", "effects", "keyboards", "art", "kinds"];
const TABLES = [["furniture", 4.5, 6], ["walls", 8.5, 6], ["outside", 4.5, 10.5], ["pets", 8.5, 10.5]];
const LEN = 2.4, DEPTH = 0.7, TABLE_D = 1.2;
/* each stand's box [x0, y0, x1, y1], the side it faces, and the square its customer stands on */
export const STAND_AT = Object.fromEntries([
  ...NORTH.map((id, k) => { const x0 = 1.5 + 3 * k; return [id, { R: [x0, WALL_T, x0 + LEN, WALL_T + DEPTH], face: "S", at: [x0 + 1.25, 1.75], kind: "shelf" }]; }),
  ...WEST.map((id, k) => { const y0 = 4 + 3 * k; return [id, { R: [WALL_T, y0, WALL_T + DEPTH, y0 + LEN], face: "E", at: [1.75, y0 + 1.25], kind: "shelf" }]; }),
  ...TABLES.map(([id, x0, y0]) => [id, { R: [x0, y0, x0 + LEN, y0 + TABLE_D], face: "S", at: [x0 + 1.25, y0 + 1.75], kind: "table" }]),
]);
const COUNTER_R = [4.5, 14, 9.5, 14.9];

/* ---- the showroom: six mats across and four deep, each 2.5 by 2 units (5 by 4 squares), and a square to stand on in front of
   each, in the aisle south of it. The page stands a thing on each mat, centered on it. ---- */
export const SHOW = { x0: 13.5, y0: 4.5, cols: 6, rows: 4, pitchX: 3, pitchY: 3, w: 2.5, d: 2 };
export const SHOWROOM = [];
for (let r = 0; r < SHOW.rows; r++) for (let c = 0; c < SHOW.cols; c++) {
  const x0 = SHOW.x0 + c * SHOW.pitchX, y0 = SHOW.y0 + r * SHOW.pitchY;
  SHOWROOM.push({ id: `show-${SHOWROOM.length}`, mat: [x0, y0, x0 + SHOW.w, y0 + SHOW.d], square: [Math.round(x0 * 2), Math.round(y0 * 2)], size: [SHOW.w * 2, SHOW.d * 2], at: [x0 + 1.25, y0 + SHOW.d + 0.25] });
}
/* what the page must not walk through: the mats, which hold the things it stands there */
export const BLOCKS = SHOWROOM.map((s) => s.mat);

/* The spots: the door first (world-quick reaches every spot from the first door), the counter, then each stand. A stand's action
   names it; the page opens the stock sheet for it. A stand's sign (a picture the page letters) belongs to its spot. */
const named = new Map(STANDS.map((s) => [s.id, s.name]));
export const SPOTS = [
  { id: "door", name: "Door to the green", at: [8.25, 19.25], faces: [8.5, 20], action: { go: "green" } },
  { id: COUNTER.id, name: COUNTER.name, at: [7.25, 15.75], faces: [7, 14.9], action: { stand: "all" }, fixtures: ["counter", "sign-counter"] },
  ...Object.entries(STAND_AT).map(([id, s]) => ({ id, name: named.get(id), said: `the ${named.get(id)} stand`, at: s.at, faces: s.face === "S" ? [s.at[0], s.R[3]] : [s.R[2], s.at[1]], action: { stand: id }, fixtures: [`stand-${id}`, `sign-${id}`] })),
];

/* The boards the page letters with each stand's name: a face of a board, its middle, its width and height, and the side it
   faces. A shelf's board runs along its top; a table's stands on two posts at its back edge. */
export const SIGNS = [
  ...Object.entries(STAND_AT).map(([id, s]) => {
    const [x0, y0, x1, y1] = s.R;
    if (s.kind === "table") return { id: `sign-${id}`, text: named.get(id), at: [(x0 + x1) / 2, y0 + 0.06, 1.62], w: 2.1, h: 0.34, face: "S", dark: true };
    return s.face === "S" ? { id: `sign-${id}`, text: named.get(id), at: [(x0 + x1) / 2, y1 + 0.03, 2.2], w: 2.2, h: 0.34, face: "S", dark: true }
      : { id: `sign-${id}`, text: named.get(id), at: [x1 + 0.03, (y0 + y1) / 2, 2.2], w: 2.2, h: 0.34, face: "E", dark: true };
  }),
  { id: "sign-counter", text: COUNTER.name, at: [7, 14.95, 0.5], w: 1.8, h: 0.34, face: "S", dark: true },
];

const bx = (x, y, z, w, d, h, m, o) => box(x, y, z, w, d, h, m, o);

/* ---- goods: a few small things on each stand, drawn plainly in the art's colors, to say what is sold there. Each is drawn at a
   point (a along the stand, at depth c into it, at height z); `side` is the stand's face, so a flat thing faces the aisle. ---- */
const GOODS = {
  head: ["hat", ["olive", "red", "sand", "blue", "leather", "pine"]],
  face: ["pot", ["red", "marigold", "blue", "cream", "olive", "rose"]],
  neck: ["cloth", ["red", "marigold", "olive", "blue", "cream", "rose"]],
  back: ["pack", ["olive", "leather", "sand", "red", "blue", "pine"]],
  flags: ["flag", ["red", "blue", "marigold", "olive", "cream", "pine"]],
  looks: ["pot", ["sand", "rose", "leather", "cream", "olive", "pumpkin"]],
  frames: ["frame", ["brass", "wood", "iron", "red", "olive", "cream"]],
  bandanas: ["cloth", ["red", "blue", "olive", "pumpkin", "rose", "pine"]],
  backgrounds: ["frame", ["sky", "olive", "sand", "pine", "rose", "blue"]],
  nameplates: ["plate", ["brass", "wood", "iron", "cream", "copper", "olive"]],
  cursors: ["pot", ["ink", "red", "blue", "marigold", "olive", "cream"]],
  effects: ["star", ["marigold", "red", "blue", "rose", "olive", "lit"]],
  keyboards: ["board", ["iron", "cream", "olive", "wood", "blue", "red"]],
  art: ["frame", ["wood", "brass", "iron", "red", "olive", "pine"]],
  kinds: ["house", ["wood", "stone", "plaster", "bamboo", "brick", "sand"]],
  furniture: ["chair", ["wood", "red", "olive", "leather"]],
  walls: ["roll", ["red", "olive", "blue", "sand", "pine", "cream"]],
  outside: ["house", ["olive", "red", "wood", "blue"]],
  pets: ["pet", ["red", "blue", "olive", "marigold"]],
};
function good(shape, mat, side, a, c, z, pos) {
  const [x, y] = pos(a, c), p = [];
  const flatOn = (w, h, z0, m) => (side === "S" ? sheetXZ([[x - w / 2, z0], [x + w / 2, z0], [x + w / 2, z0 + h], [x - w / 2, z0 + h]], y, m) : sheetYZ([[y - w / 2, z0], [y + w / 2, z0], [y + w / 2, z0 + h], [y - w / 2, z0 + h]], x, m));
  const slab = (w, d, h, z0, m) => (side === "S" ? bx(x - w / 2, y - d / 2, z0, w, d, h, m) : bx(x - d / 2, y - w / 2, z0, d, w, h, m));
  if (shape === "hat") p.push(cyl(x, y, z, 0.17, 0.05, mat), cyl(x, y, z + 0.05, 0.11, 0.15, mat));
  else if (shape === "pot") p.push(cyl(x, y, z, 0.08, 0.14, mat), cyl(x, y, z + 0.14, 0.085, 0.03, "iron"));
  else if (shape === "pack") p.push(slab(0.3, 0.2, 0.3, z, mat), slab(0.22, 0.22, 0.08, z + 0.3, mat));
  else if (shape === "cloth") p.push(slab(0.26, 0.04, 0.42, z - 0.42, mat));
  else if (shape === "flag") { const [fx, fy] = pos(a + 0.17, c); p.push(slab(0.04, 0.04, 0.6, z, "woodDark"), side === "S" ? bx(fx - 0.15, fy - 0.015, z + 0.34, 0.3, 0.03, 0.22, mat) : bx(fx - 0.015, fy - 0.15, z + 0.34, 0.03, 0.3, 0.22, mat)); }
  else if (shape === "frame") p.push(slab(0.36, 0.05, 0.36, z, mat), flatOn(0.22, 0.22, z + 0.07, mat === "sky" ? "cream" : "paper"));
  else if (shape === "plate") p.push(slab(0.42, 0.05, 0.16, z, mat));
  else if (shape === "star") p.push(slab(0.12, 0.12, 0.12, z, mat), slab(0.24, 0.04, 0.04, z + 0.04, mat), slab(0.04, 0.24, 0.04, z + 0.04, mat));
  else if (shape === "board") p.push(slab(0.5, 0.2, 0.05, z, mat), slab(0.42, 0.13, 0.02, z + 0.05, mat === "cream" ? "iron" : "cream"));
  else if (shape === "house") p.push(slab(0.26, 0.26, 0.18, z, mat), roofShell(x - 0.17, y - 0.17, z + 0.18, 0.34, 0.34, 0.14, mat === "brick" ? "olive" : "red", { axis: side === "S" ? "x" : "y", ov: 0.03, t: 0.02, course: 0.1 }));
  else if (shape === "roll") p.push(cyl(x, y, z, 0.08, 0.42, mat), cyl(x, y, z + 0.42, 0.05, 0.02, "cream"));
  else if (shape === "chair") p.push(slab(0.3, 0.3, 0.2, z, mat), side === "S" ? bx(x - 0.15, y - 0.15, z + 0.2, 0.3, 0.05, 0.22, mat) : bx(x - 0.15, y - 0.15, z + 0.2, 0.05, 0.3, 0.22, mat));
  else if (shape === "pet") p.push(cyl(x, y, z, 0.18, 0.06, mat), cyl(x + 0.02, y, z + 0.06, 0.1, 0.03, "cream"));
  return p;
}

/* A shelf against a wall: two sides, a back, three boards, and goods on each board (or a rail of cloths for what hangs). */
function shelf(id, { R, face }) {
  const [x0, y0, x1, y1] = R, p = [], len = face === "S" ? x1 - x0 : y1 - y0, H = 2.05;
  /* a point a along the shelf and c into it from the back */
  const pos = (a, c) => (face === "S" ? [x0 + a, y0 + c] : [x0 + c, y0 + a]);
  const part = (a, c, w, d, z, h, m, o) => { const [x, y] = pos(a, c); return face === "S" ? bx(x, y, z, w, d, h, m, o) : bx(x, y, z, d, w, h, m, o); };
  p.push(part(0, 0, len, 0.05, 0, H, "woodDark", { boards: 0.3 }));
  p.push(part(0, 0, 0.07, DEPTH, 0, H, "wood"), part(len - 0.07, 0, 0.07, DEPTH, 0, H, "wood"));
  const [shape, mats] = GOODS[id];
  const levels = [0.12, 0.82, 1.5];
  for (const [n, z] of levels.entries()) {
    p.push(part(0.07, 0.05, len - 0.14, DEPTH - 0.05, z - 0.05, 0.05, "wood"));
    const k = shape === "board" ? 3 : 5;
    for (let i = 0; i < k; i++) {
      const a = 0.3 + (i + 0.5) * ((len - 0.6) / k);
      const m = mats[(i + n * 2) % mats.length];
      if (shape === "cloth") { if (n === 0) continue; p.push(...good(shape, m, face, a, DEPTH / 2, z + 0.62, pos)); }
      else p.push(...good(shape, m, face, a, DEPTH / 2 + 0.05, z, pos));
    }
  }
  /* the hanging stands' rails, under the top two boards */
  if (shape === "cloth") for (const z of [1.44, 2.0]) p.push(part(0.07, DEPTH / 2 - 0.02, len - 0.14, 0.04, z - 0.04, 0.04, "iron"));
  /* the sign's board, lettered by the page */
  const [sx, sy] = pos(len / 2 - 1.12, DEPTH);
  p.push(face === "S" ? bx(sx, sy, 2.02, 2.24, 0.03, 0.36, "woodDark") : bx(sx, sy, 2.02, 0.03, 2.24, 0.36, "woodDark"));
  return group(p.flat(), { id: `stand-${id}` });
}
/* A table in the middle of the hall: legs, a top, goods on it, and its sign on two posts at the back. */
function table(id, { R }) {
  const [x0, y0, x1, y1] = R, p = [], z = 0.78;
  for (const [x, y] of [[x0 + 0.08, y0 + 0.08], [x1 - 0.16, y0 + 0.08], [x0 + 0.08, y1 - 0.16], [x1 - 0.16, y1 - 0.16]]) p.push(bx(x, y, 0, 0.08, 0.08, z, "woodDark"));
  p.push(bx(x0, y0, z, x1 - x0, y1 - y0, 0.07, "wood", { boards: 0.3 }), bx(x0 + 0.1, y0 + 0.1, 0.18, x1 - x0 - 0.2, y1 - y0 - 0.2, 0.05, "woodDark"));
  const [shape, mats] = GOODS[id];
  const pos = (a, c) => [x0 + a, y0 + c];
  for (let r = 0; r < 2; r++) for (let i = 0; i < 4; i++) p.push(...good(shape, mats[(i + r) % mats.length], "S", 0.35 + i * 0.56, 0.35 + r * 0.5, z + 0.07, pos));
  const mx = (x0 + x1) / 2;
  p.push(bx(mx - 1.0, y0 + 0.02, z, 0.05, 0.05, 1.04, "iron"), bx(mx + 0.95, y0 + 0.02, z, 0.05, 0.05, 1.04, "iron"));
  p.push(bx(mx - 1.07, y0 + 0.02, 1.44, 2.14, 0.03, 0.36, "woodDark"));
  return group(p.flat(), { id: `stand-${id}` });
}
/* the counter, with the till, a bell and a stack of crates behind it */
function counter() {
  const [x0, y0, x1, y1] = COUNTER_R, p = [];
  p.push(bx(x0, y0, 0, x1 - x0, y1 - y0, 0.95, "wood", { boards: 0.3 }), bx(x0 - 0.05, y0 - 0.05, 0.95, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.07, "woodDark"));
  p.push(bx(x0 + 0.5, y0 + 0.2, 1.02, 0.6, 0.45, 0.3, "iron"), bx(x0 + 0.55, y0 + 0.22, 1.32, 0.5, 0.2, 0.08, "cream"));
  p.push(cyl(x0 + 4.2, y0 + 0.45, 1.02, 0.1, 0.04, "brass"), cyl(x0 + 4.2, y0 + 0.45, 1.06, 0.06, 0.07, "brass"));
  p.push(bx(5.8, y1, 0.3, 2.4, 0.03, 0.4, "woodDark"));
  return group(p.flat(), { id: "counter" });
}
/* a stretch of the back wall, with a window at its middle (the north wall's wide ones; the west wall's) */
function backWall(side, a0, a1, win) {
  const p = [], R = side === "N" ? [a0, 0, a1, WALL_T] : [0, a0, WALL_T, a1];
  p.push(bx(R[0], R[1], 0, R[2] - R[0], R[3] - R[1], WALL_H, "plaster", { courses: [1.0] }));
  p.push(side === "N" ? bx(a0, WALL_T, 0, a1 - a0, 0.04, 0.16, "woodDark") : bx(WALL_T, a0, 0, 0.04, a1 - a0, 0.16, "woodDark"));
  if (win) p.push(...windowOn(side === "N" ? "S" : "E", R, (a0 + a1) / 2, 2.35, 1.2, 0.6));
  return group(p.flat(), { id: `wall-${side}-${a0}` });
}
/* a stretch of a low front wall */
function lowWall(side, a0, a1) {
  const R = side === "S" ? [a0, D - WALL_T, a1, D] : [W - WALL_T, a0, W, a1];
  return group([bx(R[0], R[1], 0, R[2] - R[0], R[3] - R[1], FRONT_H, "plaster"), bx(R[0] - 0.02, R[1] - 0.02, FRONT_H, R[2] - R[0] + 0.04, R[3] - R[1] + 0.04, 0.06, "woodDark")], { id: `low-${side}-${a0}` });
}

/* Everything the hall draws, by day (night false) or lit (night true). Returns { ground, flat, fixtures }, as the green's build. */
export function build({ night = false } = {}) {
  begin({ sx: 0, sy: 0, W, D, view: 0, night, season: "summer" });
  const ground = [], flat = [];
  /* the floor, planked east to west, and the showroom's rug with a mat under each thing */
  ground.push(planked(bx(0, 0, 0, W, D, 0.02, "wood", { layer: "ground", shadow: false }), "x", 0.5, "woodDark"));
  ground.push(bx(SHOW.x0 - 0.5, SHOW.y0 - 0.5, 0.02, SHOW.cols * SHOW.pitchX, SHOW.rows * SHOW.pitchY, 0.01, "olive", { layer: "ground", shadow: false }));
  for (const s of SHOWROOM) ground.push(bx(s.mat[0], s.mat[1], 0.03, s.mat[2] - s.mat[0], s.mat[3] - s.mat[1], 0.01, "sand", { layer: "ground", shadow: false }));
  /* the doormat inside the door */
  ground.push(bx(DOOR.x0, D - 1.25, 0.02, DOOR.x1 - DOOR.x0, 1.0, 0.01, "straw", { layer: "ground", shadow: false }));

  const fixtures = [];
  const add = (id, name, node, block) => fixtures.push({ id, name, node, block });
  /* the back walls, in stretches of four units (a picture of the whole wall would be larger than a sheet holds) */
  for (let a = 0; a < W; a += 4) add(`wall-N-${a}`, "", backWall("N", a, Math.min(W, a + 4), a > 0 && a < W - 4), [[a, 0, Math.min(W, a + 4), WALL_T]]);
  for (const [a0, a1] of [[WALL_T, 4], [4, 8], [8, 12], [12, 16], [16, D]]) add(`wall-W-${a0}`, "", backWall("W", a0, a1, a0 >= 4 && a1 < D), [[0, a0, WALL_T, a1]]);
  /* the low front walls, the door's gap left open, and the door's posts with a lantern on each */
  for (const [a0, a1] of [[0, 4], [4, DOOR.x0], [DOOR.x1, 13], [13, 17.5], [17.5, 22], [22, 26.5], [26.5, W]]) add(`low-S-${a0}`, "", lowWall("S", a0, a1), [[a0, D - WALL_T, a1, D]]);
  for (let a = 0; a < D - WALL_T; a += 4) add(`low-E-${a}`, "", lowWall("E", a, Math.min(D - WALL_T, a + 4)), [[W - WALL_T, a, W, Math.min(D - WALL_T, a + 4)]]);
  for (const x of [DOOR.x0 - 0.18, DOOR.x1]) add(`door-post-${x}`, "", group([bx(x, D - WALL_T, 0, 0.18, WALL_T, 2.3, "woodDark"), ...lantern(x + 0.09, D - WALL_T - 0.12, 2.0, 0, 1.2)].flat(), { id: `door-post-${x}` }), [[x, D - WALL_T, x + 0.18, D]]);
  /* the stands, the counter, and the crates and barrels by the walls */
  for (const [id, s] of Object.entries(STAND_AT)) add(`stand-${id}`, named.get(id), s.kind === "table" ? table(id, s) : shelf(id, s), [s.R]);
  add("counter", COUNTER.name, counter(), [COUNTER_R]);
  add("crates-1", "", group([crate(1.0, 18.6, 0, 0.6), crate(1.05, 18.65, 0.6, 0.48, "woodDark"), crate(1.7, 18.8, 0, 0.5)], { id: "crates-1" }), [[1.0, 18.6, 2.2, 19.3]]);
  add("barrels-1", "", group([barrel(11.2, 18.9, 0, 0.9), barrel(11.95, 18.95, 0, 0.8, "woodDark")], { id: "barrels-1" }), [[10.85, 18.55, 12.3, 19.3]]);
  /* from dusk, a lamp hangs over each aisle of the showroom and over the counter; by day it is unlit */
  for (const [x, y] of [[17.75, 9.75], [26.75, 9.75], [7, 12.5]]) add(`lamp-${x}-${y}`, "", group([bx(x - 0.02, y - 0.02, 2.6, 0.04, 0.04, 0.6, "iron"), ...lantern(x, y, 2.4, 0, 1.6)].flat(), { id: `lamp-${x}-${y}` }), []);
  return { ground, flat, fixtures };
}
