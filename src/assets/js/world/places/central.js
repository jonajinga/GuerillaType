/* Guerilla Central (plans/world-town.md, sections 4 and 9, phase 5a): the headquarters on the green, 24 by 16 units of planked
   floor. The west part is the briefing room: the mission board on the north wall, with benches facing it, a flag, filing
   cabinets, a radio desk and a duty desk. Beside the board, a rail holds a pennant for each day of the week's campaign done:
   the rail is baked, and each pennant is a picture the page sets from the profile (pages/town-page.js), so the bake keeps only
   where each one hangs. The east part, behind a low wall with an opening, is the map room: a map table, a map on the wall, a
   globe and a chest of map drawers.

   A place is data and drawing, and no scene code (plans/world-town.md, section 6). The build bakes it (scripts/world-bake.mjs)
   into places/central.txt, once by day and once lit, in view 0. Every color is one of the art's tokens.

   The plan: x runs east and y south; view 0 shows north-west at the top of the screen. The back walls (north and west) stand
   full height; the front walls (south and east) are low, so the room is seen over them, as the Depot's hall is. The door to
   the green is in the south wall, west of the middle.

   Pure: no DOM. Drawn with the isometric kit (quarters/iso/art/kit.js) and the outsides' parts (outside-17-lib.js). Written
   fresh for the site. */

import { box, cyl, group } from "../../quarters/iso/art/kit.js";
import { begin, windowOn, lantern, crate, barrel, planked, pennant, blob, sheetXZ } from "../../quarters/iso/art/outside/outside-17-lib.js";

export const ID = "central";
export const NAME = "Guerilla Central";
export const W = 24, D = 16;
/* what lies beyond the room's walls: the page's own ground */
export const GROUND = "var(--bg-1)";
export const ROOMS = [{ id: "hq", name: "Guerilla Central", x0: 0, y0: 0, x1: W, y1: D }];
const WALL_H = 3.2, WALL_T = 0.25, FRONT_H = 0.55;
/* the door in the south wall */
const DOOR = { x0: 5.5, x1: 7.5 };
/* the mission board on the north wall, the pennants' rail beside it, and the low wall that sets off the map room */
/* each hangs within one stretch of the north wall (four units), so the wall behind never draws over it */
const BOARD = { x0: 4.2, x1: 7.8, z0: 0.85, z1: 2.25 };
const RAIL = { x0: 8.3, x1: 11.9, z: 2.62 };
const PART = { x: 15, gap0: 5, gap1: 9, h: 1.1 };
const TABLE = [17.5, 6, 21, 8.2];
const MAP = { x0: 16.3, x1: 19.7, z0: 1.0, z1: 2.4 };

/* The spots: the door first (world-quick reaches every spot from the first door), then the mission board and the map room. A
   spot's action names the sheet it opens; the page fills it (the Missions panel, and the campaign with the challenges). */
export const SPOTS = [
  { id: "door", name: "Door to the green", at: [6.25, 15.25], faces: [6.5, 16], action: { go: "green" } },
  { id: "board", name: "Mission board", said: "the mission board", at: [6, 1.75], faces: [6, WALL_T + 0.08], action: { panel: "missions" }, fixtures: ["board", "sign-board"] },
  { id: "map", name: "Map room", said: "the map room", at: [19.25, 9.25], faces: [19.25, TABLE[3]], action: { panel: "map" }, fixtures: ["map-table", "wall-map", "sign-map"] },
];

/* The boards the page letters: a face of a board, its middle, its width and height, and the side it faces. */
export const SIGNS = [
  { id: "sign-board", text: "Missions", at: [6, WALL_T + 0.1, 2.5], w: 2.2, h: 0.34, face: "S", dark: true },
  { id: "sign-rail", text: "Campaign", at: [(RAIL.x0 + RAIL.x1) / 2, WALL_T + 0.06, 1.64], w: 1.8, h: 0.32, face: "S", dark: true },
  { id: "sign-map", text: "Map room", at: [PART.x + 0.13, (PART.gap0 + PART.gap1) / 2, 2.48], w: 2.6, h: 0.34, face: "E", dark: true },
];

/* Where each day's pennant hangs on the rail, Monday first: the middle of its face, its width and drop. The page draws one for
   each day of the week's campaign done, and nothing for the others. */
export const PENNANTS = Array.from({ length: 7 }, (_, k) => ({ id: `pennant-${k}`, day: k, at: [8.6 + k * 0.5, WALL_T + 0.1, RAIL.z - 0.31], w: 0.42, h: 0.58, face: "S" }));

const bx = (x, y, z, w, d, h, m, o) => box(x, y, z, w, d, h, m, o);
/* a flat sheet on a south face at y, from (x0, z0) to (x1, z1) */
const face = (x0, x1, z0, z1, y, m) => sheetXZ([[x0, z0], [x1, z0], [x1, z1], [x0, z1]], y, m);

/* the mission board: a cork board in a dark frame, cards pinned on it, a ledge under it, and the sign's board over it */
function board() {
  const { x0, x1, z0, z1 } = BOARD, y = WALL_T, p = [];
  p.push(bx(x0, y, z0, x1 - x0, 0.06, z1 - z0, "cork"));
  p.push(bx(x0 - 0.08, y, z0 - 0.08, x1 - x0 + 0.16, 0.1, 0.08, "woodDark"), bx(x0 - 0.08, y, z1, x1 - x0 + 0.16, 0.1, 0.08, "woodDark"));
  p.push(bx(x0 - 0.08, y, z0, 0.08, 0.1, z1 - z0, "woodDark"), bx(x1, y, z0, 0.08, 0.1, z1 - z0, "woodDark"));
  p.push(bx(x0, y, z0 - 0.2, x1 - x0, 0.22, 0.05, "wood"));
  /* the cards: today's large in the middle, the rest in two rows */
  const fy = y + 0.065;
  p.push(face(5.25, 6.75, 1.25, 2.05, fy, "paper"), bx(5.97, fy, 1.96, 0.06, 0.03, 0.06, "red"));
  for (const [cx, cz, m] of [[4.65, 1.75, "cream"], [7.35, 1.75, "paper"], [4.65, 1.12, "paper"], [7.35, 1.12, "cream"]]) {
    p.push(face(cx - 0.26, cx + 0.26, cz - 0.24, cz + 0.24, fy, m), bx(cx - 0.03, fy, cz + 0.16, 0.06, 0.03, 0.06, m === "cream" ? "blue" : "red"));
  }
  /* the sign's board, lettered by the page */
  p.push(bx(4.85, y, 2.32, 2.3, 0.08, 0.36, "woodDark"));
  return group(p.flat(), { id: "board" });
}
/* the pennants' rail: an iron rod on two brackets, seven hooks, and the plaque under it, lettered by the page */
function rail() {
  const y = WALL_T, p = [];
  p.push(bx(RAIL.x0, y + 0.06, RAIL.z, RAIL.x1 - RAIL.x0, 0.04, 0.04, "iron"));
  for (const x of [RAIL.x0, RAIL.x1 - 0.06]) p.push(bx(x, y, RAIL.z - 0.06, 0.06, 0.1, 0.12, "iron"));
  for (const pn of PENNANTS) p.push(bx(pn.at[0] - 0.02, y + 0.06, RAIL.z - 0.04, 0.04, 0.04, 0.05, "brass"));
  p.push(bx((RAIL.x0 + RAIL.x1) / 2 - 0.95, y, 1.46, 1.9, 0.05, 0.36, "woodDark"));
  return group(p.flat(), { id: "rail" });
}
/* a bench facing north: a seat on two legs and a low back */
function bench(x0, y0, len, id) {
  const p = [];
  for (const x of [x0 + 0.15, x0 + len - 0.25]) p.push(bx(x, y0 + 0.05, 0, 0.1, 0.35, 0.4, "woodDark"));
  p.push(bx(x0, y0, 0.4, len, 0.45, 0.07, "wood", { boards: 0.3 }));
  p.push(bx(x0, y0 + 0.38, 0.47, len, 0.07, 0.35, "wood"));
  return group(p.flat(), { id });
}
/* filing cabinets against the west wall */
function cabinets(y0, n) {
  const p = [];
  for (let k = 0; k < n; k++) {
    const y = y0 + k * 0.75;
    p.push(bx(WALL_T, y, 0, 0.65, 0.7, 1.3, "olive", { courses: [0.44, 0.87] }));
    for (const z of [0.25, 0.68, 1.1]) p.push(bx(WALL_T + 0.65, y + 0.28, z, 0.03, 0.14, 0.04, "brass"));
  }
  return group(p.flat(), { id: "cabinets" });
}
/* a desk on four legs, its top at z */
function desk(x0, y0, w, d, z, id, on) {
  const p = [];
  for (const [x, y] of [[x0 + 0.06, y0 + 0.06], [x0 + w - 0.14, y0 + 0.06], [x0 + 0.06, y0 + d - 0.14], [x0 + w - 0.14, y0 + d - 0.14]]) p.push(bx(x, y, 0, 0.08, 0.08, z, "woodDark"));
  p.push(bx(x0, y0, z, w, d, 0.06, "wood", { boards: 0.3 }));
  p.push(...on(z + 0.06));
  return group(p.flat(), { id });
}
/* a chair facing north */
function chair(x, y, id) {
  const p = [];
  for (const [a, b] of [[0, 0], [0.36, 0], [0, 0.36], [0.36, 0.36]]) p.push(bx(x + a, y + b, 0, 0.06, 0.06, 0.42, "woodDark"));
  p.push(bx(x, y, 0.42, 0.42, 0.42, 0.05, "leather"), bx(x, y + 0.36, 0.47, 0.42, 0.06, 0.42, "leather"));
  return group(p.flat(), { id });
}
/* the low wall that sets off the map room, its opening framed by two posts and a lintel with the sign's board */
function partition() {
  const { x, gap0, gap1, h } = PART, p = [];
  for (const [a0, a1] of [[WALL_T, gap0], [gap1, D - WALL_T]]) {
    p.push(bx(x - 0.1, a0, 0, 0.2, a1 - a0, h, "plaster"), bx(x - 0.12, a0, h, 0.24, a1 - a0, 0.06, "woodDark"));
  }
  for (const a of [gap0, gap1 - 0.16]) p.push(bx(x - 0.1, a, 0, 0.2, 0.16, 2.7, "woodDark"));
  p.push(bx(x - 0.1, gap0, 2.28, 0.2, gap1 - gap0, 0.4, "woodDark"));
  return group(p.flat(), { id: "partition" });
}
/* the map on the north wall: a dark frame, a pale sheet, land, a river and the sea, and pins */
function wallMap() {
  const { x0, x1, z0, z1 } = MAP, y = WALL_T, fy = y + 0.07, p = [];
  p.push(bx(x0 - 0.08, y, z0 - 0.08, x1 - x0 + 0.16, 0.06, z1 - z0 + 0.16, "woodDark"));
  p.push(face(x0, x1, z0, z1, fy - 0.005, "cream"));
  p.push(face(x0 + 0.15, x0 + 1.4, z0 + 0.2, z1 - 0.15, fy, "olive"), face(x0 + 1.4, x0 + 2.2, z0 + 0.45, z1 - 0.3, fy, "sand"), face(x0 + 2.2, x1 - 0.15, z0 + 0.15, z0 + 0.8, fy, "moss"));
  p.push(face(x0 + 2.2, x1 - 0.15, z0 + 0.8, z1 - 0.15, fy, "water"), face(x0 + 1.3, x0 + 1.42, z0 + 0.1, z1 - 0.1, fy + 0.003, "water"));
  for (const [px, pz, m] of [[x0 + 0.5, z0 + 0.9, "red"], [x0 + 1.0, z0 + 0.5, "red"], [x0 + 1.8, z0 + 0.95, "marigold"], [x0 + 2.7, z0 + 0.45, "blue"]]) p.push(bx(px - 0.04, fy, pz - 0.04, 0.08, 0.04, 0.08, m));
  return group(p.flat(), { id: "wall-map" });
}
/* the map table: four legs, a top, and the map spread on it with pins and two small flags */
function mapTable() {
  const [x0, y0, x1, y1] = TABLE, z = 0.85, p = [];
  for (const [x, y] of [[x0 + 0.1, y0 + 0.1], [x1 - 0.2, y0 + 0.1], [x0 + 0.1, y1 - 0.2], [x1 - 0.2, y1 - 0.2]]) p.push(bx(x, y, 0, 0.1, 0.1, z, "woodDark"));
  p.push(bx(x0, y0, z, x1 - x0, y1 - y0, 0.07, "wood", { boards: 0.35 }));
  const t = z + 0.07, sheet = (a0, b0, a1, b1, m, dz = 0) => bx(a0, b0, t + dz, a1 - a0, b1 - b0, 0.01, m, { shadow: false });
  p.push(sheet(x0 + 0.2, y0 + 0.18, x1 - 0.2, y1 - 0.18, "cream"));
  p.push(sheet(x0 + 0.3, y0 + 0.28, x0 + 1.7, y1 - 0.3, "olive", 0.01), sheet(x0 + 1.7, y0 + 0.28, x0 + 2.4, y0 + 1.2, "sand", 0.01), sheet(x0 + 2.4, y0 + 0.28, x1 - 0.3, y1 - 0.3, "water", 0.01));
  p.push(sheet(x0 + 1.7, y0 + 1.2, x0 + 2.4, y1 - 0.3, "moss", 0.01));
  for (const [px, py, m] of [[x0 + 0.8, y0 + 0.7, "red"], [x0 + 1.3, y0 + 1.4, "red"], [x0 + 2.0, y0 + 0.7, "marigold"], [x0 + 2.9, y0 + 1.5, "blue"]]) p.push(cyl(px, py, t + 0.02, 0.04, 0.12, m));
  p.push(...pennant(x0 + 0.6, y0 + 1.6, t + 0.02, 0.45, "red"), ...pennant(x0 + 2.0, y0 + 1.6, t + 0.02, 0.4, "olive"));
  return group(p.flat(), { id: "map-table" });
}
/* a stretch of the back wall, with a window at a where there is one */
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

/* Everything Central draws, by day (night false) or lit (night true). Returns { ground, flat, fixtures }, as the hall's build. */
export function build({ night = false } = {}) {
  begin({ sx: 0, sy: 0, W, D, view: 0, night, season: "summer" });
  const ground = [], flat = [];
  /* the floor, planked east to west; an olive rug under the benches, a sand one in the map room, and the doormat */
  ground.push(planked(bx(0, 0, 0, W, D, 0.02, "wood", { layer: "ground", shadow: false }), "x", 0.5, "woodDark"));
  ground.push(bx(1.8, 3.6, 0.02, 8.4, 4.8, 0.01, "olive", { layer: "ground", shadow: false }));
  ground.push(bx(16.5, 4.8, 0.02, 5.5, 5.6, 0.01, "sand", { layer: "ground", shadow: false }));
  ground.push(bx(DOOR.x0, D - 1.25, 0.02, DOOR.x1 - DOOR.x0, 1.0, 0.01, "straw", { layer: "ground", shadow: false }));

  const fixtures = [];
  const add = (id, name, node, block) => fixtures.push({ id, name, node, block });
  /* the back walls, in stretches of four units, with windows where nothing hangs */
  const NWIN = { 12: 15.6, 20: 23 }, WWIN = { 0.25: 2.1, 4: 6, 8: 10 };
  for (let a = 0; a < W; a += 4) add(`wall-N-${a}`, "", backWall("N", a, a + 4, NWIN[a] ?? null), [[a, 0, a + 4, WALL_T]]);
  for (const [a0, a1] of [[WALL_T, 4], [4, 8], [8, 12], [12, D]]) add(`wall-W-${a0}`, "", backWall("W", a0, a1, WWIN[a0] ?? null), [[0, a0, WALL_T, a1]]);
  /* the low front walls, the door's gap left open, and the door's posts with a lantern on each */
  for (const [a0, a1] of [[0, 4], [4, DOOR.x0], [DOOR.x1, 11], [11, 15], [15, 19.5], [19.5, W]]) add(`low-S-${a0}`, "", lowWall("S", a0, a1), [[a0, D - WALL_T, a1, D]]);
  for (let a = 0; a < D - WALL_T; a += 4) add(`low-E-${a}`, "", lowWall("E", a, Math.min(D - WALL_T, a + 4)), [[W - WALL_T, a, W, Math.min(D - WALL_T, a + 4)]]);
  for (const x of [DOOR.x0 - 0.18, DOOR.x1]) add(`door-post-${x}`, "", group([bx(x, D - WALL_T, 0, 0.18, WALL_T, 2.3, "woodDark"), ...lantern(x + 0.09, D - WALL_T - 0.12, 2.0, 0, 1.2)].flat(), { id: `door-post-${x}` }), [[x, D - WALL_T, x + 0.18, D]]);

  /* the briefing room: the board, the pennants' rail, the flag, the benches, the cabinets, the radio desk and the duty desk */
  add("board", "Mission board", board(), [[BOARD.x0 - 0.1, WALL_T, BOARD.x1 + 0.1, WALL_T + 0.25]]);
  add("rail", "", rail(), [[RAIL.x0, WALL_T, RAIL.x1, WALL_T + 0.12]]);
  add("flag", "", group([cyl(2.3, 0.9, 0, 0.2, 0.08, "iron"), ...pennant(2.3, 0.9, 0.08, 2.4, "olive")].flat(), { id: "flag" }), [[2.1, 0.7, 3.3, 1.1]]);
  for (const [k, y] of [4.2, 5.7, 7.2].entries()) {
    add(`bench-w-${k}`, "", bench(2.2, y, 3, `bench-w-${k}`), [[2.2, y, 5.2, y + 0.45]]);
    add(`bench-e-${k}`, "", bench(6.8, y, 3, `bench-e-${k}`), [[6.8, y, 9.8, y + 0.45]]);
  }
  add("cabinets", "", cabinets(9.5, 3), [[WALL_T, 9.5, WALL_T + 0.7, 11.75]]);
  add("radio-desk", "", desk(0.4, 13.2, 2.2, 0.9, 0.75, "radio-desk", (z) => [
    bx(0.6, 13.3, z, 0.9, 0.45, 0.45, "iron"), face(0.7, 1.4, z + 0.1, z + 0.36, 13.755, "cream"),
    cyl(0.9, 13.76, z + 0.2, 0.05, 0.03, "red"), cyl(1.2, 13.76, z + 0.2, 0.05, 0.03, "red"),
    cyl(1.9, 13.6, z, 0.08, 0.04, "iron"), cyl(1.9, 13.6, z + 0.04, 0.02, 0.3, "iron"), cyl(1.9, 13.6, z + 0.34, 0.05, 0.08, "iron"),
  ]), [[0.4, 13.2, 2.6, 14.1]]);
  add("duty-desk", "", desk(10.4, 9.2, 2.4, 1, 0.72, "duty-desk", (z) => [
    bx(10.9, 9.45, z, 0.9, 0.32, 0.04, "iron"), bx(10.95, 9.48, z + 0.04, 0.8, 0.24, 0.02, "cream"),
    bx(12.0, 9.35, z, 0.5, 0.36, 0.03, "paper"), cyl(12.55, 9.4, z, 0.07, 0.4, "brass"), bx(12.45, 9.3, z + 0.4, 0.22, 0.22, 0.1, "olive"),
  ]), [[10.4, 9.2, 12.8, 10.2]]);
  add("duty-chair", "", chair(11.2, 10.45, "duty-chair"), [[11.2, 10.45, 11.62, 10.87]]);
  add("crates-1", "", group([crate(9.2, 14.6, 0, 0.6), crate(9.25, 14.65, 0.6, 0.48, "woodDark"), crate(9.9, 14.8, 0, 0.5)], { id: "crates-1" }), [[9.2, 14.6, 10.4, 15.3]]);

  /* the map room: the low wall and its opening, the map on the wall, the table, the globe and the map drawers */
  add("partition", "", partition(), [[PART.x - 0.12, WALL_T, PART.x + 0.12, PART.gap0 + 0.16], [PART.x - 0.12, PART.gap1 - 0.16, PART.x + 0.12, D - WALL_T]]);
  add("wall-map", "Wall map", wallMap(), [[MAP.x0 - 0.1, WALL_T, MAP.x1 + 0.1, WALL_T + 0.1]]);
  add("map-table", "Map table", mapTable(), [TABLE]);
  add("globe", "", group([cyl(22.8, 2.2, 0, 0.25, 0.06, "woodDark"), cyl(22.8, 2.2, 0.06, 0.04, 0.7, "woodDark"), blob(22.8, 2.2, 0.72, 0.32, "blue")].flat(), { id: "globe" }), [[22.45, 1.85, 23.15, 2.55]]);
  add("map-chest", "", group([bx(17, 13.6, 0, 2.4, 0.9, 0.9, "woodDark", { courses: [0.3, 0.6] }), bx(16.95, 13.55, 0.9, 2.5, 1.0, 0.05, "wood"), ...[0.15, 0.45, 0.75].map((z) => bx(18.05, 14.5, z, 0.3, 0.03, 0.04, "brass")), barrel(20.2, 14.6, 0, 0.8, "woodDark")].flat(), { id: "map-chest" }), [[16.95, 13.55, 20.6, 14.95]]);
  /* from dusk, a lamp hangs over the benches, the duty desk and the map table; by day it is unlit */
  for (const [x, y] of [[6, 6], [11.6, 11.4], [19.25, 7.1]]) add(`lamp-${x}-${y}`, "", group([bx(x - 0.02, y - 0.02, 2.6, 0.04, 0.04, 0.6, "iron"), ...lantern(x, y, 2.4, 0, 1.6)].flat(), { id: `lamp-${x}-${y}` }), []);
  return { ground, flat, fixtures };
}
