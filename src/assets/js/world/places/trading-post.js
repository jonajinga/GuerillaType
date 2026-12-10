/* The Trading Post (plans/world-town.md, sections 2 and 9, phase 5b): the small market hall behind the stall on the green, 16
   by 12 units of planked floor. Its counter stands in the middle under a striped awning, with shelves of goods behind it on
   the north wall; tables of goods, crates and barrels stand about the room. The counter opens the Trading Post in the site's
   one sheet (pages/town-page.js). The hall is entered only in the build with accounts: without them the stall on the green
   is shuttered, and its sign says why.

   A place is data and drawing, and no scene code (plans/world-town.md, section 6). The build bakes it (scripts/world-bake.mjs)
   into places/trading-post.txt, once by day and once lit, in view 0. Every color is one of the art's tokens. Nothing baked
   here is a sentence: the boards' words (Trading Post, Counter) are names, true in both builds.

   The plan: x runs east and y south; view 0 shows north-west at the top of the screen. The back walls (north and west) stand
   full height; the front walls (south and east) are low, so the hall is seen over them, as the Depot's hall is. The door to
   the green is in the south wall, west of the middle.

   Pure: no DOM. Drawn with the isometric kit (quarters/iso/art/kit.js) and the outsides' parts (outside-17-lib.js). Written
   fresh for the site. */

import { box, cyl, group, slope } from "../../quarters/iso/art/kit.js";
import { begin, windowOn, lantern, barrel, crate, planked, pennant } from "../../quarters/iso/art/outside/outside-17-lib.js";

export const ID = "trading-post";
export const NAME = "Trading Post";
export const W = 16, D = 12;
/* what lies beyond the hall's walls: the page's own ground */
export const GROUND = "var(--bg-1)";
export const ROOMS = [{ id: "hall", name: "Trading Post", x0: 0, y0: 0, x1: W, y1: D }];
const WALL_H = 3.2, WALL_T = 0.25, FRONT_H = 0.55;
/* the door in the south wall */
const DOOR = { x0: 5, x1: 7 };
/* the counter, the shelves of goods behind it, and the awning's posts at the counter's ends */
const COUNTER = [5, 3.4, 11, 4.3];
const SHELF = [4.4, WALL_T, 11.6, WALL_T + 0.7];

/* The spots: the door first (world-quick reaches every spot from the first door), then the counter, which opens the Trading
   Post's sheet. */
export const SPOTS = [
  { id: "door", name: "Door to the green", at: [6.25, 11.25], faces: [6.5, 12], action: { go: "green" } },
  { id: "counter", name: "Counter", said: "the counter", at: [8, 5.25], faces: [8, COUNTER[3]], action: { panel: "trading" }, fixtures: ["counter", "sign-counter", "sign-post"] },
];

/* The boards the page letters: the hall's name over the shelves, and the counter's front. */
export const SIGNS = [
  { id: "sign-post", text: "Trading Post", at: [8, SHELF[3] + 0.03, 2.4], w: 2.8, h: 0.4, face: "S", dark: true },
  { id: "sign-counter", text: "Counter", at: [8, COUNTER[3] + 0.03, 0.55], w: 1.6, h: 0.32, face: "S", dark: true },
];

const bx = (x, y, z, w, d, h, m, o) => box(x, y, z, w, d, h, m, o);

/* a striped awning along x from x0 to x1, sloping down to the south from its back edge at y and height z */
function awning(x0, x1, y, z, out, stripes) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.3)), w = (x1 - x0) / n, p = [];
  for (let i = 0; i < n; i++) p.push(slope(x0 + i * w, y, z - 0.4, w, out, 0.4, stripes[i % 2], "S"));
  return p;
}
/* the counter: a planked front, a top, a till, a pair of scales, a stack of goods, and its awning on two posts */
function counter() {
  const [x0, y0, x1, y1] = COUNTER, p = [];
  p.push(bx(x0, y0, 0, x1 - x0, y1 - y0, 0.95, "wood", { boards: 0.3 }), bx(x0 - 0.05, y0 - 0.05, 0.95, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.07, "woodDark"));
  /* the till */
  p.push(bx(x0 + 0.5, y0 + 0.2, 1.02, 0.6, 0.45, 0.3, "iron"), bx(x0 + 0.55, y0 + 0.22, 1.32, 0.5, 0.2, 0.08, "cream"));
  /* the scales: a post, a beam, and two pans */
  const sx = x0 + 2.4, sy = y0 + 0.45;
  p.push(cyl(sx, sy, 1.02, 0.12, 0.04, "brass"), cyl(sx, sy, 1.06, 0.03, 0.5, "brass"), bx(sx - 0.45, sy - 0.02, 1.54, 0.9, 0.04, 0.03, "brass"));
  p.push(cyl(sx - 0.4, sy, 1.26, 0.14, 0.03, "brass"), cyl(sx + 0.4, sy, 1.26, 0.14, 0.03, "brass"));
  for (const d of [-0.4, 0.4]) p.push(bx(sx + d - 0.01, sy - 0.01, 1.29, 0.02, 0.02, 0.25, "iron"));
  /* goods to trade: folded cloths and a crate */
  p.push(bx(x0 + 3.6, y0 + 0.2, 1.02, 0.6, 0.4, 0.1, "red"), bx(x0 + 3.65, y0 + 0.22, 1.12, 0.5, 0.36, 0.1, "blue"), bx(x0 + 3.7, y0 + 0.25, 1.22, 0.4, 0.3, 0.08, "marigold"));
  p.push(crate(x0 + 4.7, y0 + 0.15, 1.02, 0.45));
  /* the awning: two posts at the back corners and the stripes sloping out over the counter */
  for (const x of [x0 - 0.1, x1]) p.push(bx(x, y0 - 0.55, 0, 0.1, 0.1, 2.75, "woodDark"));
  p.push(...awning(x0 - 0.15, x1 + 0.15, y0 - 0.55, 2.8, 1.3, ["blue", "cream"]));
  /* the counter's board on its front, lettered by the page */
  p.push(bx(7.2, y1, 0.38, 1.6, 0.03, 0.34, "woodDark"));
  return group(p.flat(), { id: "counter" });
}
/* the shelves of goods behind the counter: three boards of pots, packs and cloths, and the hall's board over them */
function shelves() {
  const [x0, y0, x1] = SHELF, len = x1 - x0, DEP = 0.7, H = 2.05, p = [];
  p.push(bx(x0, y0, 0, len, 0.05, H, "woodDark", { boards: 0.3 }), bx(x0, y0, 0, 0.07, DEP, H, "wood"), bx(x1 - 0.07, y0, 0, 0.07, DEP, H, "wood"));
  const levels = [0.12, 0.82, 1.5], mats = ["clay", "copper", "red", "olive", "blue", "sand", "marigold", "leather", "rose"];
  for (const [n, z] of levels.entries()) {
    p.push(bx(x0 + 0.07, y0 + 0.05, z - 0.05, len - 0.14, DEP - 0.05, 0.05, "wood"));
    for (let i = 0; i < 9; i++) {
      const x = x0 + 0.45 + i * ((len - 0.9) / 8), y = y0 + DEP / 2 + 0.05, m = mats[(i + n * 3) % mats.length];
      if (n === 0) p.push(bx(x - 0.16, y - 0.12, z, 0.32, 0.26, 0.28, m));
      else if (n === 1) p.push(cyl(x, y, z, 0.1, 0.2 + (i % 3) * 0.05, m), cyl(x, y, z + 0.2 + (i % 3) * 0.05, 0.06, 0.03, "iron"));
      else p.push(bx(x - 0.15, y - 0.12, z, 0.3, 0.24, 0.08, m), bx(x - 0.13, y - 0.1, z + 0.08, 0.26, 0.2, 0.08, mats[(i + 4) % mats.length]));
    }
  }
  p.push(bx(6.6, y0 + DEP, 2.2, 2.8, 0.03, 0.4, "woodDark"));
  return group(p.flat(), { id: "shelves" });
}
/* a table of goods in the room: four legs, a top, and small things on it */
function table(x0, y0, w, d, goods, id) {
  const z = 0.78, p = [];
  for (const [x, y] of [[x0 + 0.08, y0 + 0.08], [x0 + w - 0.16, y0 + 0.08], [x0 + 0.08, y0 + d - 0.16], [x0 + w - 0.16, y0 + d - 0.16]]) p.push(bx(x, y, 0, 0.08, 0.08, z, "woodDark"));
  p.push(bx(x0, y0, z, w, d, 0.07, "wood", { boards: 0.3 }));
  goods.forEach((m, i) => {
    const x = x0 + 0.35 + (i % 3) * ((w - 0.7) / 2), y = y0 + 0.3 + Math.floor(i / 3) * (d - 0.6);
    p.push(i % 2 ? cyl(x, y, z + 0.07, 0.12, 0.22, m) : bx(x - 0.18, y - 0.14, z + 0.07, 0.36, 0.28, 0.14, m));
  });
  return group(p.flat(), { id });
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

/* Everything the hall draws, by day (night false) or lit (night true). Returns { ground, flat, fixtures }, as the Depot's build. */
export function build({ night = false } = {}) {
  begin({ sx: 0, sy: 0, W, D, view: 0, night, season: "summer" });
  const ground = [], flat = [];
  /* the floor, planked east to west; a rug before the counter, and the doormat */
  ground.push(planked(bx(0, 0, 0, W, D, 0.02, "wood", { layer: "ground", shadow: false }), "x", 0.5, "woodDark"));
  ground.push(bx(5.5, 4.6, 0.02, 5, 2.4, 0.01, "red", { layer: "ground", shadow: false }));
  ground.push(bx(DOOR.x0, D - 1.25, 0.02, DOOR.x1 - DOOR.x0, 1.0, 0.01, "straw", { layer: "ground", shadow: false }));

  const fixtures = [];
  const add = (id, name, node, block) => fixtures.push({ id, name, node, block });
  /* the back walls, with windows where nothing stands. The north wall's middle stretch is exactly as wide as the shelves before
     it (4.4 to 11.6), so the shelves and the board over them stand in front of one stretch, and no stretch draws over them. */
  const NWIN = { 0: 2.1, [SHELF[2]]: 13.8 }, WWIN = { 4: 6, 8: 10 };
  for (const [a0, a1] of [[0, SHELF[0]], [SHELF[0], SHELF[2]], [SHELF[2], W]]) add(`wall-N-${a0}`, "", backWall("N", a0, a1, NWIN[a0] ?? null), [[a0, 0, a1, WALL_T]]);
  for (const [a0, a1] of [[WALL_T, 4], [4, 8], [8, D]]) add(`wall-W-${a0}`, "", backWall("W", a0, a1, WWIN[a0] ?? null), [[0, a0, WALL_T, a1]]);
  /* the low front walls, the door's gap left open, and the door's posts with a lantern on each */
  for (const [a0, a1] of [[0, DOOR.x0], [DOOR.x1, 11], [11, W]]) add(`low-S-${a0}`, "", lowWall("S", a0, a1), [[a0, D - WALL_T, a1, D]]);
  for (let a = 0; a < D - WALL_T; a += 4) add(`low-E-${a}`, "", lowWall("E", a, Math.min(D - WALL_T, a + 4)), [[W - WALL_T, a, W, Math.min(D - WALL_T, a + 4)]]);
  for (const x of [DOOR.x0 - 0.18, DOOR.x1]) add(`door-post-${x}`, "", group([bx(x, D - WALL_T, 0, 0.18, WALL_T, 2.3, "woodDark"), ...lantern(x + 0.09, D - WALL_T - 0.12, 2.0, 0, 1.2)].flat(), { id: `door-post-${x}` }), [[x, D - WALL_T, x + 0.18, D]]);

  /* the counter and the shelves behind it */
  add("counter", "Counter", counter(), [COUNTER, [COUNTER[0] - 0.15, COUNTER[1] - 0.6, COUNTER[0], COUNTER[1] - 0.4], [COUNTER[2], COUNTER[1] - 0.6, COUNTER[2] + 0.15, COUNTER[1] - 0.4]]);
  add("shelves", "", shelves(), [SHELF]);
  /* tables of goods, crates, barrels, and a pennant on a pole in the corner */
  add("table-w", "", table(0.8, 6.5, 2.2, 1.2, ["clay", "red", "copper", "olive", "sand", "blue"], "table-w"), [[0.8, 6.5, 3.0, 7.7]]);
  add("table-e", "", table(12.6, 6.5, 2.2, 1.2, ["blue", "marigold", "leather", "rose", "olive", "red"], "table-e"), [[12.6, 6.5, 14.8, 7.7]]);
  add("crates-1", "", group([crate(0.6, 0.6, 0, 0.7), crate(1.4, 0.6, 0, 0.6, "woodDark"), crate(0.65, 0.65, 0.7, 0.55, "woodDark"), barrel(0.9, 1.9, 0, 0.85)], { id: "crates-1" }), [[0.55, 0.55, 2.0, 2.3]]);
  add("barrels-1", "", group([barrel(13.6, 10.6, 0, 0.9), barrel(14.4, 10.7, 0, 0.8, "woodDark"), crate(14.6, 9.4, 0, 0.6)], { id: "barrels-1" }), [[13.2, 9.4, 15.2, 11.1]]);
  add("flag", "", group([cyl(14.6, 1.0, 0, 0.2, 0.08, "iron"), ...pennant(14.6, 1.0, 0.08, 2.4, "blue")].flat(), { id: "flag" }), [[14.4, 0.8, 15.6, 1.2]]);
  /* from dusk, a lamp hangs over the counter and each table; by day it is unlit */
  for (const [x, y] of [[8, 6.2], [1.9, 8.6], [13.7, 8.6]]) add(`lamp-${x}-${y}`, "", group([bx(x - 0.02, y - 0.02, 2.6, 0.04, 0.04, 0.6, "iron"), ...lantern(x, y, 2.4, 0, 1.6)].flat(), { id: `lamp-${x}-${y}` }), []);
  return { ground, flat, fixtures };
}
