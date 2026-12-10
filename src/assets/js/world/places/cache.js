/* The Cache (plans/world-town.md, sections 2 and 9, phase 5b): the storeroom on the green where what a person owns is kept, 18
   by 13 units of planked floor. One fixture stands for each part of the Cache the site already shows (/you/cache/, its switch
   of You, Keyboards and Quarters): a rack of gear and a shelf of keyboards on the north wall, and shelves of things for the
   quarters on the west wall. The east half is the storeroom floor: six mats, each holding one real baked quarters thing of
   yours that is not placed in your quarters, chosen by the page from the profile (pages/town-page.js), so the bake keeps only
   the mats and where to stand.

   A place is data and drawing, and no scene code (plans/world-town.md, section 6). The build bakes it (scripts/world-bake.mjs)
   into places/cache.txt, once by day and once lit, in view 0. Every color is one of the art's tokens.

   The plan: x runs east and y south; view 0 shows north-west at the top of the screen. The back walls (north and west) stand
   full height; the front walls (south and east) are low, so the room is seen over them, as the Depot's hall is. The door to
   the green is in the south wall, west of the middle.

   Pure: no DOM. Drawn with the isometric kit (quarters/iso/art/kit.js) and the outsides' parts (outside-17-lib.js). Written
   fresh for the site. */

import { box, cyl, group, roofShell } from "../../quarters/iso/art/kit.js";
import { begin, windowOn, lantern, barrel, crate, planked } from "../../quarters/iso/art/outside/outside-17-lib.js";

export const ID = "cache";
export const NAME = "The Cache";
export const W = 18, D = 13;
/* what lies beyond the room's walls: the page's own ground */
export const GROUND = "var(--bg-1)";
export const ROOMS = [{ id: "store", name: "The Cache", x0: 0, y0: 0, x1: W, y1: D }];
const WALL_H = 3.2, WALL_T = 0.25, FRONT_H = 0.55, DEPTH = 0.7, SHELF_H = 2.05;
/* the door in the south wall */
const DOOR = { x0: 3.5, x1: 5.5 };

/* ---- the three parts: each a fixture against a back wall, the side it faces, and the square its visitor stands on ---- */
export const PARTS = {
  gear: { R: [1, WALL_T, 5, WALL_T + DEPTH], face: "S", at: [3, 1.75], part: "you", name: "Gear", said: "the gear rack" },
  keyboards: { R: [6, WALL_T, 9.6, WALL_T + DEPTH], face: "S", at: [7.75, 1.75], part: "keyboards", name: "Keyboards", said: "the keyboard shelf" },
  quarters: { R: [WALL_T, 3.5, WALL_T + DEPTH, 8.3], face: "E", at: [1.75, 5.75], part: "quarters", name: "Quarters", said: "the quarters shelves" },
};

/* ---- the storeroom floor: three mats across and two deep, each 2.5 by 2 units (5 by 4 squares), and a square to stand on in
   front of each, in the aisle south of it. The page stands one of your things on each mat, centered on it. ---- */
export const STORE = { x0: 9.5, y0: 4, cols: 3, rows: 2, pitchX: 2.75, pitchY: 3.5, w: 2.5, d: 2 };
export const SHOWROOM = [];
for (let r = 0; r < STORE.rows; r++) for (let c = 0; c < STORE.cols; c++) {
  const x0 = STORE.x0 + c * STORE.pitchX, y0 = STORE.y0 + r * STORE.pitchY;
  SHOWROOM.push({ id: `kept-${SHOWROOM.length}`, mat: [x0, y0, x0 + STORE.w, y0 + STORE.d], square: [Math.round(x0 * 2), Math.round(y0 * 2)], size: [STORE.w * 2, STORE.d * 2], at: [x0 + 1.25, y0 + STORE.d + 0.25] });
}
/* what the page must not walk through: the mats, which hold the things it stands there */
export const BLOCKS = SHOWROOM.map((s) => s.mat);

/* The spots: the door first (world-quick reaches every spot from the first door), then each part. A part's action names the
   Cache's part; the page opens the Cache in the one sheet on it. A part's sign (a picture the page letters) belongs to its spot. */
export const SPOTS = [
  { id: "door", name: "Door to the green", at: [4.25, 12.25], faces: [4.5, 13], action: { go: "green" } },
  ...Object.entries(PARTS).map(([id, s]) => ({ id, name: s.name, said: s.said, at: s.at, faces: s.face === "S" ? [s.at[0], s.R[3]] : [s.R[2], s.at[1]], action: { panel: "cache", part: s.part }, fixtures: [`part-${id}`, `sign-${id}`] })),
];

/* The boards the page letters with each part's name: along the top of each fixture, facing the aisle. */
export const SIGNS = Object.entries(PARTS).map(([id, s]) => {
  const [x0, y0, x1, y1] = s.R;
  return s.face === "S" ? { id: `sign-${id}`, text: s.name, at: [(x0 + x1) / 2, y1 + 0.03, 2.2], w: 2.2, h: 0.34, face: "S", dark: true }
    : { id: `sign-${id}`, text: s.name, at: [x1 + 0.03, (y0 + y1) / 2, 2.2], w: 2.2, h: 0.34, face: "E", dark: true };
});

const bx = (x, y, z, w, d, h, m, o) => box(x, y, z, w, d, h, m, o);

/* ---- the fixtures. Each is drawn along its wall: `pos(a, c)` is the point a along it and c into the room from the wall, and
   `part(...)` a box laid the same way, so one drawing serves a north wall and a west wall. ---- */
function along({ R, face }) {
  const [x0, y0] = R;
  const pos = (a, c) => (face === "S" ? [x0 + a, y0 + c] : [x0 + c, y0 + a]);
  const part = (a, c, w, d, z, h, m, o) => { const [x, y] = pos(a, c); return face === "S" ? bx(x, y, z, w, d, h, m, o) : bx(x, y, z, d, w, h, m, o); };
  const len = face === "S" ? R[2] - R[0] : R[3] - R[1];
  return { pos, part, len };
}
/* the sign's board over a fixture, lettered by the page */
function signBoard(s, part, len) { return part(len / 2 - 1.12, DEPTH, 2.24, 0.03, 2.02, 0.36, "woodDark"); }
/* a shelf's frame: a back, two sides, and boards at the given heights */
function frame(part, len, levels) {
  const p = [part(0, 0, len, 0.05, 0, SHELF_H, "woodDark", { boards: 0.3 }), part(0, 0, 0.07, DEPTH, 0, SHELF_H, "wood"), part(len - 0.07, 0, 0.07, DEPTH, 0, SHELF_H, "wood")];
  for (const z of levels) p.push(part(0.07, 0.05, len - 0.14, DEPTH - 0.05, z - 0.05, 0.05, "wood"));
  return p;
}

/* Gear: a rail of hanging cloths and packs on the left, and a shelf of hats and pots on the right */
function gearRack() {
  const s = PARTS.gear, { pos, part, len } = along(s), p = [];
  const split = 2.2;
  /* the rail: two posts, a bar, and what hangs from it */
  p.push(part(0.05, DEPTH / 2 - 0.04, 0.08, 0.08, 0, 1.9, "iron"), part(split - 0.13, DEPTH / 2 - 0.04, 0.08, 0.08, 0, 1.9, "iron"));
  p.push(part(0.05, DEPTH / 2 - 0.02, split - 0.1, 0.04, 1.86, 0.04, "iron"));
  const hung = ["red", "olive", "blue", "sand", "rose", "pine"];
  for (let i = 0; i < hung.length; i++) {
    const a = 0.3 + i * ((split - 0.55) / (hung.length - 1)), long = i % 2 ? 0.9 : 1.15;
    p.push(part(a - 0.13, DEPTH / 2 - 0.03, 0.26, 0.06, 1.86 - long, long, hung[i]));
  }
  /* the shelf: three boards, hats on the top, pots and folded cloths below */
  const s0 = split + 0.05, w = len - s0;
  p.push(part(s0, 0, w, 0.05, 0, SHELF_H, "woodDark", { boards: 0.3 }), part(s0, 0, 0.07, DEPTH, 0, SHELF_H, "wood"), part(len - 0.07, 0, 0.07, DEPTH, 0, SHELF_H, "wood"));
  const levels = [0.12, 0.82, 1.5];
  for (const z of levels) p.push(part(s0 + 0.07, 0.05, w - 0.14, DEPTH - 0.05, z - 0.05, 0.05, "wood"));
  const mats = ["olive", "red", "sand", "blue", "leather", "pine"];
  for (let i = 0; i < 3; i++) {
    const a = s0 + 0.35 + i * ((w - 0.7) / 2), [x, y] = pos(a, DEPTH / 2 + 0.05);
    p.push(cyl(x, y, levels[2], 0.17, 0.05, mats[i]), cyl(x, y, levels[2] + 0.05, 0.11, 0.15, mats[i]));
    p.push(cyl(x, y, levels[1], 0.08, 0.14, mats[i + 3]), cyl(x, y, levels[1] + 0.14, 0.085, 0.03, "iron"));
    p.push(part(a - 0.16, DEPTH / 2 - 0.1, 0.32, 0.26, levels[0], 0.1 + (i % 2) * 0.06, mats[(i + 2) % mats.length]));
  }
  p.push(signBoard(s, part, len));
  return group(p.flat(), { id: "part-gear" });
}
/* Keyboards: a shelf of three boards, each holding keyboards laid flat, their keys pale */
function keyboardShelf() {
  const s = PARTS.keyboards, { part, len } = along(s), p = [];
  const levels = [0.12, 0.82, 1.5];
  p.push(...frame(part, len, levels));
  const bodies = ["iron", "cream", "olive", "wood", "blue", "red", "woodDark", "sand", "iron"];
  for (const [n, z] of levels.entries()) for (let i = 0; i < 3; i++) {
    const a = 0.25 + i * ((len - 0.5) / 3), m = bodies[n * 3 + i];
    p.push(part(a + 0.05, DEPTH / 2 - 0.12, 0.9, 0.3, z, 0.06, m), part(a + 0.12, DEPTH / 2 - 0.07, 0.76, 0.2, z + 0.06, 0.02, m === "cream" ? "iron" : "cream"));
  }
  p.push(signBoard(s, part, len));
  return group(p.flat(), { id: "part-keyboards" });
}
/* Quarters: a long shelf of small furniture, little houses for the kinds, and rolls of wallpaper */
function quartersShelves() {
  const s = PARTS.quarters, { pos, part, len } = along(s), p = [];
  const levels = [0.12, 0.82, 1.5];
  p.push(...frame(part, len, levels));
  const mats = ["wood", "red", "olive", "leather", "blue", "sand"];
  for (let i = 0; i < 5; i++) {
    const a = 0.45 + i * ((len - 0.9) / 4), m = mats[i % mats.length];
    /* the top: little houses, one for each kind */
    { const [x, y] = pos(a, DEPTH / 2 + 0.02); p.push(part(a - 0.13, DEPTH / 2 - 0.11, 0.26, 0.26, levels[2], 0.18, ["wood", "stone", "plaster", "brick", "sand"][i]), roofShell(x - 0.17, y - 0.17, levels[2] + 0.18, 0.34, 0.34, 0.14, i === 3 ? "olive" : "red", { axis: "y", ov: 0.03, t: 0.02, course: 0.1 })); }
    /* the middle: a chair, its back to the wall */
    p.push(part(a - 0.15, DEPTH / 2 - 0.12, 0.3, 0.3, levels[1], 0.2, m), part(a - 0.15, DEPTH / 2 - 0.17, 0.3, 0.05, levels[1] + 0.2, 0.22, m));
    /* the bottom: a roll of wallpaper standing */
    { const [x, y] = pos(a, DEPTH / 2 + 0.05); p.push(cyl(x, y, levels[0], 0.08, 0.42, mats[(i + 3) % mats.length]), cyl(x, y, levels[0] + 0.42, 0.05, 0.02, "cream")); }
  }
  p.push(signBoard(s, part, len));
  return group(p.flat(), { id: "part-quarters" });
}
/* a stretch of the back wall, with a window at its middle where there is one */
function backWall(side, a0, a1, win) {
  const p = [], R = side === "N" ? [a0, 0, a1, WALL_T] : [0, a0, WALL_T, a1];
  p.push(bx(R[0], R[1], 0, R[2] - R[0], R[3] - R[1], WALL_H, "plaster", { courses: [1.0] }));
  p.push(side === "N" ? bx(a0, WALL_T, 0, a1 - a0, 0.04, 0.16, "woodDark") : bx(WALL_T, a0, 0, 0.04, a1 - a0, 0.16, "woodDark"));
  if (win != null) p.push(...windowOn(side === "N" ? "S" : "E", R, win, 2.35, 1.2, 0.6));
  return group(p.flat(), { id: `wall-${side}-${a0}` });
}
/* a stretch of a low front wall */
function lowWall(side, a0, a1) {
  const R = side === "S" ? [a0, D - WALL_T, a1, D] : [W - WALL_T, a0, W, a1];
  return group([bx(R[0], R[1], 0, R[2] - R[0], R[3] - R[1], FRONT_H, "plaster"), bx(R[0] - 0.02, R[1] - 0.02, FRONT_H, R[2] - R[0] + 0.04, R[3] - R[1] + 0.04, 0.06, "woodDark")], { id: `low-${side}-${a0}` });
}

/* Everything the Cache draws, by day (night false) or lit (night true). Returns { ground, flat, fixtures }, as the hall's build. */
export function build({ night = false } = {}) {
  begin({ sx: 0, sy: 0, W, D, view: 0, night, season: "summer" });
  const ground = [], flat = [];
  /* the floor, planked east to west; a rug under the storeroom's mats, a mat under each thing, and the doormat */
  ground.push(planked(bx(0, 0, 0, W, D, 0.02, "wood", { layer: "ground", shadow: false }), "x", 0.5, "woodDark"));
  ground.push(bx(STORE.x0 - 0.4, STORE.y0 - 0.4, 0.02, (STORE.cols - 1) * STORE.pitchX + STORE.w + 0.8, (STORE.rows - 1) * STORE.pitchY + STORE.d + 1.3, 0.01, "olive", { layer: "ground", shadow: false }));
  for (const s of SHOWROOM) ground.push(bx(s.mat[0], s.mat[1], 0.03, s.mat[2] - s.mat[0], s.mat[3] - s.mat[1], 0.01, "sand", { layer: "ground", shadow: false }));
  ground.push(bx(DOOR.x0, D - 1.25, 0.02, DOOR.x1 - DOOR.x0, 1.0, 0.01, "straw", { layer: "ground", shadow: false }));

  const fixtures = [];
  const add = (id, name, node, block) => fixtures.push({ id, name, node, block });
  /* the back walls, in stretches of at most four and a half units, with windows where nothing stands. A stretch behind a part
     is exactly as wide as the part, and the west wall's middle stretch as the quarters shelves: a stretch whose middle lies
     past a fixture's would be drawn over it. */
  const NWIN = { 9.6: 11.6, 13.6: 15.8 }, WWIN = { 8.3: 10.6 };
  const G = PARTS.gear.R, K = PARTS.keyboards.R;
  for (const [a0, a1] of [[0, G[0]], [G[0], G[2]], [G[2], K[0]], [K[0], K[2]], [K[2], 13.6], [13.6, W]]) add(`wall-N-${a0}`, "", backWall("N", a0, a1, NWIN[a0] ?? null), [[a0, 0, a1, WALL_T]]);
  for (const [a0, a1] of [[WALL_T, 3.5], [3.5, 8.3], [8.3, D]]) add(`wall-W-${a0}`, "", backWall("W", a0, a1, WWIN[a0] ?? null), [[0, a0, WALL_T, a1]]);
  /* the low front walls, the door's gap left open, and the door's posts with a lantern on each */
  for (const [a0, a1] of [[0, DOOR.x0], [DOOR.x1, 9], [9, 13.5], [13.5, W]]) add(`low-S-${a0}`, "", lowWall("S", a0, a1), [[a0, D - WALL_T, a1, D]]);
  for (let a = 0; a < D - WALL_T; a += 4) add(`low-E-${a}`, "", lowWall("E", a, Math.min(D - WALL_T, a + 4)), [[W - WALL_T, a, W, Math.min(D - WALL_T, a + 4)]]);
  for (const x of [DOOR.x0 - 0.18, DOOR.x1]) add(`door-post-${x}`, "", group([bx(x, D - WALL_T, 0, 0.18, WALL_T, 2.3, "woodDark"), ...lantern(x + 0.09, D - WALL_T - 0.12, 2.0, 0, 1.2)].flat(), { id: `door-post-${x}` }), [[x, D - WALL_T, x + 0.18, D]]);

  /* the three parts */
  add("part-gear", "Gear", gearRack(), [PARTS.gear.R]);
  add("part-keyboards", "Keyboards", keyboardShelf(), [PARTS.keyboards.R]);
  add("part-quarters", "Quarters", quartersShelves(), [PARTS.quarters.R]);
  /* crates and barrels: stacked in the north-east corner, and by the door */
  add("crates-1", "", group([crate(10.6, 0.5, 0, 0.7), crate(11.4, 0.5, 0, 0.7, "woodDark"), crate(10.65, 0.55, 0.7, 0.6, "woodDark"), crate(12.3, 0.6, 0, 0.55)], { id: "crates-1" }), [[10.6, 0.5, 12.85, 1.2]]);
  add("crates-2", "", group([crate(15.2, 0.5, 0, 0.6), crate(16.0, 0.55, 0, 0.75), crate(16.05, 0.6, 0.75, 0.55, "woodDark"), barrel(15.5, 1.75, 0, 0.85)], { id: "crates-2" }), [[15.1, 0.5, 16.8, 2.2]]);
  add("barrels-1", "", group([barrel(1.0, 11.9, 0, 0.9), barrel(1.75, 11.95, 0, 0.8, "woodDark"), crate(0.5, 10.6, 0, 0.6)], { id: "barrels-1" }), [[0.5, 10.6, 2.2, 12.4]]);
  /* from dusk, a lamp hangs over each aisle; by day it is unlit */
  for (const [x, y] of [[5, 4], [12.25, 6.75], [12.25, 10.25]]) add(`lamp-${x}-${y}`, "", group([bx(x - 0.02, y - 0.02, 2.6, 0.04, 0.04, 0.6, "iron"), ...lantern(x, y, 2.4, 0, 1.6)].flat(), { id: `lamp-${x}-${y}` }), []);
  return { ground, flat, fixtures };
}
