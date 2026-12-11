/* The green (plans/world-town.md, sections 2 and 6): the first place of GuerillaTown outside your quarters, 28 by 25 units of
   grass with paths, lamps, fences, a signpost and trees, and five lots: your quarters' lot, the Supply Depot, Guerilla Central,
   the Cache, and the Trading Post's stall. Your lot lies along the south, beside the lane down the east side (phase 6: your house
   stands there at the green's own scale, baked alone by scripts/world-bake.mjs, and the lot grows to fit it).

   A place is data and drawing, and no scene code (plans/world-town.md, section 6). The build bakes it (scripts/world-bake.mjs)
   into places/green.txt, once by day and once lit, in view 0: the ground and the paths as the shell, each fixture a picture
   drawn in depth with the gorilla, and the grid, the spots and the names. Every color is one of the art's tokens, so the page's
   theme, the hour and the season (the leaves' tokens, as the outsides turn them) repaint it with no new drawing.

   The plan: x runs east and y south; view 0 shows north-west at the top of the screen, so a door on a south or an east face
   is seen. Doors face the paths.

   Pure: no DOM. Drawn with the isometric kit (quarters/iso/art/kit.js), the outsides' parts (outside-17-lib.js) and the
   outsides' own trees and bushes (outside/nature.js). Written fresh for the site. */

import { box, cyl, group, roofShell, slope } from "../../quarters/iso/art/kit.js";
import { begin, windowOn, doorOn, lantern, barrel, crate, pennant, planked } from "../../quarters/iso/art/outside/outside-17-lib.js";
import * as N from "../../quarters/iso/art/outside/nature.js";

export const ID = "green";
export const NAME = "The green";
export const W = 28, D = 25;
/* the color the grass has beyond the drawing (a flat top in the kit's light) */
export const GROUND = "var(--vb-grass-hi)";

/* Your lot (plans/world-town.md, "Decided while building the lot"). BAND is where a house may stand: the five kinds with the
   new outside show their house there at full scale (houses/<kind>-<step>.txt), set against the lane on the east, and the page
   blocks the lot it needs, so the lot grows to fit the house. PLAIN_LOT is the fenced lot with its sign, for every other kind.
   Neither is blocked in the baked grid: the page blocks the one it shows. The widest house (the Treetop village, 24.5 units)
   and the deepest (Field headquarters, 9.4) fit the band. */
export const BAND = { x0: 0, y0: 13.4, x1: 25.2, y1: 24.4 };
export const PLAIN_LOT = { x0: 12.7, y0: 13.4, x1: 25.2, y1: 20.4 };
const LOT = PLAIN_LOT;
/* the rooms of the grid: the green is one */
export const ROOMS = [{ id: "green", name: "The green", x0: 0, y0: 0, x1: W, y1: D }];

/* The places the green leads to, and what stands beside each door. A spot: a name, a square to stand on (its middle, in
   units), the thing it names, and an action: go (a place), or say (words only). Look around lists the spots. */
export const SPOTS = [
  { id: "lot", name: "Your quarters", at: [26.25, 16.75], faces: [25.2, 16.5], action: { go: "quarters" } },
  { id: "central", name: "Guerilla Central", at: [5.25, 6.25], faces: [5, 5.4], action: { go: "central" } },
  { id: "depot", name: "Supply Depot", at: [15.75, 5.75], faces: [15.5, 5], action: { go: "depot" } },
  { id: "cache", name: "The Cache", at: [5.75, 9.75], faces: [4.6, 9.5], action: { go: "cache" } },
  { id: "stall", name: "Trading Post", at: [22.75, 11.25], faces: [22.5, 10.6], action: { go: "trading-post" } },
  { id: "signpost", name: "Signpost", at: [17.75, 8.75], faces: [17.3, 8.2], action: { places: true } },
];

/* the boards the page letters (scene extras): each a face of a board, its middle, its width and height, and the side it faces */
export const SIGNS = [
  { id: "sign-central", words: "central", at: [5, 5.46, 2.65], w: 2.2, h: 0.5, face: "S" },
  { id: "sign-depot", words: "depot", at: [15.5, 5.06, 2.5], w: 2.2, h: 0.46, face: "S" },
  { id: "sign-cache", words: "cache", at: [4.66, 9.5, 2.2], w: 1.5, h: 0.36, face: "E" },
  { id: "sign-stall", words: "stall", at: [22.5, 10.92, 2.86], w: 2.4, h: 0.4, face: "S" },
  { id: "sign-closed", words: "closed", at: [22.5, 10.75, 1.55], w: 1.0, h: 0.34, face: "S", only: "shut" },
  { id: "sign-lot", words: "lot", at: [25.56, 15.4, 1.32], w: 1.3, h: 0.42, face: "E", only: "plain-lot" },
];

/* the street lamps */
const LAMPS = [[2.6, 7.6], [9.2, 7.6], [13.4, 7.6], [19.4, 7.6], [25.4, 7.6], [16.6, 11.0], [24.3, 12.9], [27.1, 14.8], [27.1, 18.8], [27.1, 22.8]];
const sprite = (kind, x, y, size = 1, o = {}) => ({ sprite: N[kind](x, y, size, 0, { scene: { W, D, S: 32 }, seed: o.seed ?? Math.round(x * 7 + y * 13), ...o }) });
const bx = (x, y, z, w, d, h, m, o) => box(x, y, z, w, d, h, m, o);
/* a run of path: a thin slab in the path's material, with its slabs' joints */
const path = (x0, y0, x1, y1, mat = "stone", joint = 0.6) => planked(bx(x0, y0, 0, x1 - x0, y1 - y0, 0.02, mat, { layer: "ground", shadow: false }), x1 - x0 > y1 - y0 ? "y" : "x", joint, mat);

/* ---- the buildings ---- */
function walls(R, z, h, mat, o = {}) {
  const [x0, y0, x1, y1] = R;
  return [
    bx(x0 - 0.06, y0 - 0.06, z, x1 - x0 + 0.12, y1 - y0 + 0.12, 0.22, o.plinth || "stone"),
    bx(x0, y0, z + 0.22, x1 - x0, y1 - y0, h - 0.22, mat, { boards: o.boards, courses: o.courses }),
  ];
}
function central() {
  const R = [1, 1, 9, 5.4], H = 3.5, p = [];
  p.push(...walls(R, 0, H, "plaster", { courses: [1.75] }));
  p.push(bx(0.94, 0.94, H - 0.18, 8.12, 4.52, 0.18, "woodDark"));
  p.push(roofShell(0.7, 0.7, H, 8.6, 5.0, 1.6, "brick", { axis: "x", ov: 0.3, gableMat: "plaster", fascia: "woodDark", t: 0.12, course: 0.5 }));
  p.push(doorOn("S", R, 5, 1.3, 2.1, 0.22, { mat: "olive" }));
  for (const a of [2.1, 3.4, 6.6, 7.9]) p.push(windowOn("S", R, a, 0.95, 0.75, 0.85, { shutters: "olive" }));
  for (const a of [1.9, 3.1, 6.9, 8.1]) p.push(windowOn("S", R, a, 2.35, 0.6, 0.7));
  for (const a of [2.2, 4.2]) { p.push(windowOn("E", R, a, 0.95, 0.75, 0.85, { shutters: "olive" })); p.push(windowOn("E", R, a, 2.35, 0.6, 0.7)); }
  /* the board over the door, lettered by the page */
  p.push(bx(3.85, 5.4, 2.38, 2.3, 0.06, 0.56, "woodDark"));
  /* the flag on the ridge */
  p.push(...pennant(8.2, 3.2, H + 1.4, 1.5, "olive"));
  return group(p.flat(), { id: "central" });
}
function awning(x0, x1, yWall, z, out, stripes = ["red", "cream"]) {
  const n = Math.max(2, Math.round((x1 - x0) / 0.3)), w = (x1 - x0) / n, p = [];
  for (let i = 0; i < n; i++) p.push(slope(x0 + i * w, yWall, z - 0.4, w, out, 0.4, stripes[i % 2], "S"));
  return p;
}
function depot() {
  const R = [11.5, 1, 19, 5], H = 3.0, p = [];
  p.push(...walls(R, 0, H, "wood", { boards: 0.35 }));
  p.push(bx(11.44, 0.94, H - 0.16, 7.62, 4.12, 0.16, "woodDark"));
  p.push(roofShell(11.2, 0.7, H, 8.1, 4.6, 1.4, "olive", { axis: "x", ov: 0.3, gableMat: "wood", fascia: "woodDark", t: 0.12, course: 0.45 }));
  p.push(doorOn("S", R, 15.5, 1.2, 2.1, 0.22, { mat: "red" }));
  p.push(windowOn("S", R, 13.1, 0.8, 1.7, 1.1, { lite: false }));
  p.push(windowOn("S", R, 17.9, 0.8, 1.5, 1.1));
  p.push(windowOn("E", R, 3, 0.9, 1.2, 1.0));
  p.push(...awning(12.1, 14.1, 5, 2.25, 0.8), ...awning(17.0, 18.8, 5, 2.25, 0.8));
  p.push(bx(14.35, 5, 2.24, 2.3, 0.06, 0.52, "woodDark"));
  p.push(crate(11.6, 5.2, 0, 0.5), crate(11.65, 5.25, 0.5, 0.4, "woodDark"), barrel(18.75, 5.45, 0, 0.9));
  return group(p.flat(), { id: "depot" });
}
function cache() {
  const R = [1, 8, 4.6, 11], H = 2.6, p = [];
  p.push(...walls(R, 0, H, "woodDark", { boards: 0.3, plinth: "stone" }));
  p.push(roofShell(0.75, 7.75, H, 4.1, 3.5, 1.1, "steel", { axis: "y", ov: 0.25, gableMat: "woodDark", fascia: "iron", t: 0.1, course: 0.3 }));
  p.push(doorOn("E", R, 9.5, 1.5, 1.9, 0.22, { mat: "wood" }));
  p.push(windowOn("S", R, 2.8, 1.1, 0.7, 0.6));
  p.push(bx(4.6, 8.75, 1.98, 0.06, 1.5, 0.42, "wood"));
  p.push(crate(4.75, 10.45, 0, 0.5), crate(4.8, 10.5, 0.5, 0.42, "woodDark"));
  return group(p.flat(), { id: "cache" });
}
/* the Trading Post's stall: open with goods on its counter, or shuttered */
function stall(shut) {
  const x0 = 20.5, x1 = 24.5, y0 = 9.2, y1 = 10.6, p = [];
  for (const [x, y] of [[x0, y0], [x1 - 0.12, y0], [x0, y1 - 0.12], [x1 - 0.12, y1 - 0.12]]) p.push(bx(x, y, 0, 0.12, 0.12, y === y0 ? 2.75 : 2.3, "woodDark"));
  p.push(bx(x0 + 0.12, y0, 0, x1 - x0 - 0.24, 0.08, 2.4, "wood", { boards: 0.3 }));
  p.push(bx(x0, y1 - 0.55, 0, x1 - x0, 0.55, 0.95, "wood", { boards: 0.3 }), bx(x0 - 0.05, y1 - 0.6, 0.95, x1 - x0 + 0.1, 0.65, 0.07, "woodDark"));
  p.push(...awning(x0 - 0.1, x1 + 0.1, y0 - 0.15, 2.85, y1 - y0 + 0.75, ["blue", "cream"]));
  p.push(bx(21.3, 10.82, 2.62, 2.4, 0.06, 0.48, "woodDark"));
  if (shut) {
    p.push(bx(x0 + 0.12, y1 - 0.08, 1.02, x1 - x0 - 0.24, 0.06, 1.25, "woodDark", { boards: 0.28 }));
    p.push(bx(21.98, y1 - 0.02, 1.36, 1.04, 0.04, 0.38, "cream"));
  } else {
    p.push(crate(20.75, 10.15, 1.02, 0.38), crate(21.3, 10.2, 1.02, 0.32, "woodDark"));
    p.push(bx(22.0, 10.15, 1.02, 0.6, 0.35, 0.12, "red"), bx(22.05, 10.18, 1.14, 0.5, 0.3, 0.1, "blue"), bx(22.1, 10.2, 1.24, 0.4, 0.25, 0.08, "marigold"));
    p.push(cyl(23.0, 10.3, 1.02, 0.12, 0.26, "clay"), cyl(23.35, 10.32, 1.02, 0.1, 0.32, "copper"), cyl(23.75, 10.3, 1.02, 0.13, 0.22, "clay"));
  }
  return group(p.flat(), { id: shut ? "stall-shut" : "stall-open" });
}
/* a street lamp: a post and a lantern lit from dusk (its pool of light lies on the ground, with the paths) */
function lamp(x, y) {
  const p = [bx(x - 0.07, y - 0.07, 0, 0.14, 0.14, 1.95, "iron"), bx(x - 0.13, y - 0.13, 0, 0.26, 0.26, 0.18, "iron")];
  p.push(...lantern(x, y, 1.95, 0, 1.3), bx(x - 0.04, y - 0.04, 2.18, 0.08, 0.08, 0.08, "iron"));
  return group(p.flat(), { id: `lamp-${x}-${y}` });
}
/* a lamp's pool of light on the ground: a flat ellipse the painter fills as a glow */
function pool(x, y, r) {
  const pts = [];
  for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; pts.push([x + Math.cos(a) * r, y + Math.sin(a) * r, 0.03]); }
  const s = bx(x - r, y - r, 0.02, 2 * r, 2 * r, 0.01, "lit", { layer: "ground", shadow: false });
  s.polys = [{ pts, n: [0, 0, 1], mat: ["var(--q-lamp-pool)", "var(--q-lamp-pool)", "var(--q-lamp-pool)"] }];
  return s;
}
function signpost(x, y) {
  const p = [bx(x - 0.07, y - 0.07, 0, 0.14, 0.14, 2.1, "woodDark")];
  p.push(bx(x - 0.9, y - 0.03, 1.75, 0.82, 0.06, 0.22, "cream"), bx(x + 0.08, y - 0.03, 1.45, 0.82, 0.06, 0.22, "wood"));
  p.push(bx(x - 0.03, y + 0.08, 1.15, 0.06, 0.82, 0.22, "cream"), bx(x - 0.03, y - 0.9, 1.15, 0.06, 0.82, 0.22, "wood"));
  return group(p, { id: "signpost" });
}
/* a picket fence along x or y from a0 to a1 at c */
function fence(axis, c, a0, a1, id) {
  const p = [], h = 0.7;
  for (let a = a0; a <= a1 + 1e-6; a += 1) p.push(axis === "x" ? bx(Math.min(a, a1) - 0.05, c - 0.05, 0, 0.1, 0.1, h + 0.1, "woodDark") : bx(c - 0.05, Math.min(a, a1) - 0.05, 0, 0.1, 0.1, h + 0.1, "woodDark"));
  for (const z of [0.2, 0.52]) p.push(axis === "x" ? bx(a0, c - 0.025, z, a1 - a0, 0.05, 0.07, "cream") : bx(c - 0.025, a0, z, 0.05, a1 - a0, 0.07, "cream"));
  for (let a = a0 + 0.25; a < a1 - 0.1; a += 0.25) p.push(axis === "x" ? bx(a - 0.03, c + 0.025, 0.06, 0.06, 0.03, h - 0.06, "cream") : bx(c + 0.025, a - 0.03, 0.06, 0.03, 0.06, h - 0.06, "cream"));
  return group(p, { id });
}

/* Everything the green draws, by day (night false) or lit (night true). Returns { ground, fixtures }: ground is what lies flat
   (the kit's nodes and the outsides' flat sprites), each fixture { id, name, node or sprite, block: [[x0, y0, x1, y1]], only }.
   only names when the page shows it: "plain-lot" (your lot with no outside drawn), "open" or "shut" (the stall by the build). */
export function build({ night = false } = {}) {
  begin({ sx: 0, sy: 0, W, D, view: 0, night, season: "summer" });
  const ground = [];
  /* the paths: the street before Guerilla Central and the Depot, the avenue south to the stall's lane, the lane east past the
     stall, the lane down the east side beside your lot, and a way to each door */
  ground.push(path(0, 6, W, 7.2), path(15, 7.2, 16.2, 12.6), path(16.2, 11.6, 25.6, 12.6), path(23.1, 10.6, 23.9, 11.6), path(25.6, 11.6, 26.8, D - 0.4));
  ground.push(path(4.4, 5.4, 5.6, 6, "stone", 0.3), path(14.9, 5, 16.1, 6, "stone", 0.3), path(4.6, 9, 15, 10, "dirt", 0.5));
  ground.push(path(14.2, 5.6, 17.6, 7.8, "stone", 0.4));
  /* from dusk, each lamp's pool of light on the ground */
  if (night) for (const [x, y] of LAMPS) ground.push(pool(x, y, 1.6));
  /* the flowers and grass in the verges */
  const flat = [];
  for (const [x, y, s] of [[10.6, 7.8, 1], [12.4, 10.6, 0.9], [19.0, 13.0, 1], [27.1, 13.3, 0.8], [27.1, 21.0, 1], [26.2, 10.8, 0.9], [9.8, 11.2, 1], [2.2, 6.6, 0.8], [20.8, 6.6, 0.9]]) flat.push(sprite("grass", x, y, s));
  for (const [x, y, s] of [[11.2, 11.3, 0.9], [8.0, 12.9, 1], [27.1, 24.0, 0.9], [7.4, 7.7, 0.8], [26.8, 6.6, 1], [12.8, 8.2, 0.8]]) flat.push(sprite("flowers", x, y, s));

  const fixtures = [];
  const add = (id, name, node, block, only) => fixtures.push({ id, name, node, block, ...(only ? { only } : {}) });
  add("central", "Guerilla Central", central(), [[0.94, 0.94, 9.06, 5.46]]);
  add("depot", "Supply Depot", depot(), [[11.44, 0.94, 19.06, 5.06], [11.6, 5.06, 12.1, 5.7], [18.4, 5.06, 19.1, 5.8]]);
  add("cache", "The Cache", cache(), [[0.94, 7.94, 4.66, 11.06], [4.66, 10.4, 5.3, 11]]);
  add("stall-open", "Trading Post", stall(false), [[20.4, 9.1, 24.6, 10.7]], "open");
  add("stall-shut", "Trading Post", stall(true), [[20.4, 9.1, 24.6, 10.7]], "shut");
  add("signpost", "Signpost", signpost(17.3, 8.2), [[17.1, 8.0, 17.5, 8.4]]);
  /* your lot as a fenced plot, with its gate on the path and the sign naming the kind */
  add("lot-fence-n", "", fence("x", LOT.y0, LOT.x0, LOT.x1, "lot-fence-n"), [[LOT.x0, LOT.y0 - 0.1, LOT.x1, LOT.y0 + 0.1]], "plain-lot");
  add("lot-fence-w", "", fence("y", LOT.x0, LOT.y0, LOT.y1, "lot-fence-w"), [[LOT.x0 - 0.1, LOT.y0, LOT.x0 + 0.1, LOT.y1]], "plain-lot");
  add("lot-fence-e1", "", fence("y", LOT.x1, LOT.y0, 15.9, "lot-fence-e1"), [[LOT.x1 - 0.1, LOT.y0, LOT.x1 + 0.1, 15.9]], "plain-lot");
  add("lot-fence-e2", "", fence("y", LOT.x1, 17.1, LOT.y1, "lot-fence-e2"), [[LOT.x1 - 0.1, 17.1, LOT.x1 + 0.1, LOT.y1]], "plain-lot");
  add("lot-fence-s", "", fence("x", LOT.y1, LOT.x0, LOT.x1, "lot-fence-s"), [[LOT.x0, LOT.y1 - 0.1, LOT.x1, LOT.y1 + 0.1]], "plain-lot");
  add("lot-sign", "", group([bx(25.46, 15.36, 0, 0.1, 0.1, 1.6, "woodDark"), bx(25.52, 14.75, 1.1, 0.05, 1.3, 0.44, "cream")], { id: "lot-sign" }), [[25.3, 15.2, 25.65, 15.55]], "plain-lot");
  /* the lamps along the paths */
  for (const [x, y] of LAMPS) add(`lamp-${x}-${y}`, "", lamp(x, y), [[x - 0.13, y - 0.13, x + 0.13, y + 0.13]]);
  /* the fence along the east and south edges */
  /* in runs of at most 6 units, each its own picture: a frame draws from the runs it shows, and a long fence whole was a picture
     of nearly 7 MB, mostly empty, which pushed a frame beside your lot past what the canvas draws without painting at once */
  const runs = (axis, c, a0, a1, id) => {
    const n = Math.ceil((a1 - a0) / 6 - 1e-6), len = (a1 - a0) / n;
    for (let i = 0; i < n; i++) { const b0 = a0 + i * len, b1 = b0 + len; add(`${id}-${i}`, "", fence(axis, c, b0, b1, `${id}-${i}`), [axis === "x" ? [b0, c - 0.1, b1, c + 0.1] : [c - 0.1, b0, c + 0.1, b1]]); }
  };
  runs("y", 27.6, 7.6, D - 0.4, "fence-e");
  runs("x", D - 0.4, 0.4, 27.6, "fence-s");
  /* the trees and bushes: the outsides' own */
  const tree = (kind, x, y, s, o = {}) => { const sp = sprite(kind, x, y, s, o); add(`${kind}-${x}-${y}`, "", null, [[x - 0.25, y - 0.25, x + 0.25, y + 0.25]]); fixtures[fixtures.length - 1].sprite = sp.sprite; };
  /* behind the buildings, along the north and west edges */
  for (const [k, x, y, s] of [["pine", -0.6, 0.4, 1.7], ["broadleaf", 3.2, -0.4, 1.8], ["pine", 7.6, -0.5, 1.6], ["broadleaf", 10.3, 0.5, 1.7], ["pine", 12.6, -0.4, 1.5], ["birch", 16.4, -0.3, 1.6],
    ["broadleaf", 20.5, 0.4, 1.8], ["pine", 23.0, -0.3, 1.7], ["broadleaf", 25.6, 0.8, 1.7], ["pine", 27.6, 2.4, 1.6], ["pine", -0.5, 4.0, 1.6], ["broadleaf", -0.6, 7.2, 1.7],
    ["pine", -0.5, 11.5, 1.6], ["broadleaf", -0.7, 14.8, 1.6], ["pine", -0.6, 18.2, 1.5], ["broadleaf", -0.7, 21.4, 1.6], ["pine", -0.6, 24.4, 1.5]]) tree(k, x, y, s);
  /* on the green and along the east edge */
  tree("birch", 11.0, 8.1, 1.4); tree("broadleaf", 19.4, 13.0, 1.4, { fruit: "red" }); tree("pine", 27.3, 5.6, 1.4);
  for (const [x, y, s] of [[27.2, 24.3, 1.1], [27.1, 9.2, 1.1], [27.1, 12.2, 1.2], [9.6, 4.6, 1], [19.6, 4.6, 1], [1.4, 11.9, 0.9], [12.6, 11.9, 1]]) tree("bush", x, y, s);
  return { ground, flat, fixtures };
}
