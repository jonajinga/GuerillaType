/* Field's houses from outside, steps 1 to 4 (the Tent, the Hut, the Bungalow and the Lodge): the house (room.mjs,
   outside mode) on a plot of ground cut like a diorama, with a garden bed, a path to the door, a fence, a flag,
   trees, bushes, rocks and grass from the nature kit, in four seasons and rain. The Bungalow (the default step) has a
   picket fence and a hedge, two porch lights and a chimney with smoke. The others are laid out for their own
   footprint and rank: the Tent is a camp in a clearing (a kettle on a tripod, a log seat, a lantern on a post, no
   fence); the Hut a small yard with a low rail fence and one lantern by the door; the Lodge a fuller yard than the
   Bungalow (a split-rail fence, a woodpile against the workshop, a stone path, a stone chimney). Field headquarters
   (step 5) has its own file, ../scene-hq/outside-hq.mjs.

   World: x east, y south, z up; the camera is view 0, so the east wall (the door, the front window) and the
   south wall face us. The stove pipe of the inside comes out of the south wall near x = 0.8: the chimney is
   there. Nothing here edits the kit: a fix the kit should own is listed in NOTES.md. */

import { box, cyl } from "../kit.mjs";
import { rod } from "../things-lib.mjs";
import { buildRoom } from "../room.mjs";
import * as N from "../nature.mjs";
import { HERO } from "../hero.mjs";
import { renderer, sorted, leaves, bbOf } from "./lib.mjs";
import { outsideThings } from "../outside-things.mjs";

const VIEW = 0, W = 5, D = 4;
export const SEASONS = ["spring", "summer", "autumn", "winter", "rain"];
export const STEPS_OUT = ["tent", "hut", "bungalow", "lodge"];
const GROUND = { x0: -8.9, y0: -1.6, x1: 10.2, y1: 8.2 };
const DOOR = { x: 5.25, y0: 0.7, y1: 1.7 };
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* The windows the camera sees (lit at dusk and night) and the pools of window light on the ground, by wing. The main
   room's front window and the bunk room's and main room's south windows are the same from the Hut to the Lodge; the
   Lodge's workshop adds a south window and an east one. */
const WINS_MAIN = [{ face: "x", c: 5.255, a0: 2.3, a1: 3.5 }, { face: "y", c: 4.255, a0: -2.35, a1: -1.15 }, { face: "y", c: 4.255, a0: 3.3, a1: 4.5 }];
const GLOWS_MAIN = [[6.0, 2.9, 0.9, 0.7], [-1.75, 4.95, 0.8, 0.7]];

/* Each step's plot. Everything that differs from one step to the next is here; the code below reads it. Positions are
   world (x east, y south). The Bungalow's entries are the ones the outside always had, and draw as they always did. */
const PLANS = {
  bungalow: {
    ground: GROUND, shade: [[-7.75, -0.25, 5.25, 4.25]], chim: { x: 0.62, y: 4.6, mat: "brick" }, lamps: [0.46, 1.94], wins: WINS_MAIN, glows: GLOWS_MAIN,
    fence: "picket", runs: [[9.7, -1.3, 9.7, 0.55], [9.7, 1.85, 9.7, 7.9], [5.4, 7.9, 9.7, 7.9]], hedge: { x0: -8.4, x1: 4.6, y: 7.75 }, path: "dirt",
    fruit: [7.9, 5.6], broad: [-4.2, 5.9], birch: [1.9, 6.6],
    pines: [[-8.0, -0.6, 2.4, 2, 0.6], [-1.6, -1.0, 2.1, 5, 0.55], [8.9, -0.9, 1.9, 7, 0.5]],
    bushes: [[3.4, 4.85, 1], [-6.8, 4.8, 2], [5.85, -0.4, 3]], flowers: [[-0.9, 4.75, 1, "rose"], [-2.8, 4.75, 2, "marigold"], [5.65, 2.45, 3, "rose"], [8.6, 3.2, 4, "blue"]],
    rocks: [4.3, 6.9], stump: [-6.2, 6.9], grassY: 4.6, leaves: [[7.9, 5.6, 1.7, 60], [-4.2, 5.9, 2.0, 70], [1.9, 6.6, 1.0, 24], [7.2, 1.6, 1.2, 12]],
  },
  /* the Hut: a small yard inside a low rail fence on the east and south, one lantern by the door, no chimney (a stove
     pipe comes with the Bungalow, as on today's flat outside), a meadow to the west with a fourth pine */
  hut: {
    ground: GROUND, shade: [[-3.5, -0.25, 5.25, 4.25]], chim: null, lamps: [1.94], wins: WINS_MAIN, glows: GLOWS_MAIN,
    fence: "rail", runs: [[9.7, -1.3, 9.7, 0.55], [9.7, 1.85, 9.7, 6.4], [5.4, 6.4, 9.7, 6.4]], hedge: null, path: "dirt",
    fruit: [7.9, 5.6], broad: [-4.2, 5.9], birch: [1.9, 6.6],
    pines: [[-8.0, -0.6, 2.4, 2, 0.6], [-5.6, -0.9, 1.9, 11, 0.5], [-1.6, -1.0, 2.1, 5, 0.55], [8.9, -0.9, 1.9, 7, 0.5]],
    bushes: [[3.4, 4.85, 1], [-6.8, 4.8, 2], [5.85, -0.4, 3]], flowers: [[-0.9, 4.75, 1, "rose"], [5.65, 2.45, 3, "rose"], [8.6, 3.2, 4, "blue"]],
    rocks: [4.3, 6.9], stump: [-6.2, 6.9], grassY: 4.6, leaves: [[7.9, 5.6, 1.7, 60], [-4.2, 5.9, 2.0, 70], [1.9, 6.6, 1.0, 24], [7.2, 1.6, 1.2, 12]],
  },
  /* the Lodge: the plot runs further south for the workshop wing; a split-rail fence round the east and south, a hedge,
     a stone path, a woodpile against the workshop's east wall with a chopping block, a stone chimney, a second bush
     by the gate */
  lodge: {
    thin: true, ground: { ...GROUND, y1: 9.6 }, shade: [[-7.75, -0.25, 5.25, 4.25], [-7.75, 4.25, -3.25, 7.5]], chim: { x: 0.62, y: 4.6, mat: "stone" }, lamps: [0.46, 1.94],
    wins: [...WINS_MAIN, { face: "y", c: 7.505, a0: -6.1, a1: -4.9 }, { face: "x", c: -3.245, a0: 5, a1: 6.2 }], glows: [...GLOWS_MAIN, [-5.5, 8.3, 0.8, 0.7], [-2.5, 5.6, 0.6, 0.8]],
    fence: "split", runs: [[9.7, -1.3, 9.7, 0.55], [9.7, 1.85, 9.7, 9.3], [5.4, 9.3, 9.7, 9.3]], hedge: { x0: -8.4, x1: 4.6, y: 9.15 }, path: "stone",
    fruit: [7.9, 5.6], broad: [-8.2, 8.4], birch: [1.9, 6.6], woodpile: [-3.2, 5.3], block: [-2.1, 7.7],
    pines: [[-8.0, -0.6, 2.4, 2, 0.6], [-1.6, -1.0, 2.1, 5, 0.55], [8.9, -0.9, 1.9, 7, 0.5]],
    bushes: [[3.4, 4.85, 1], [5.2, 8.2, 2], [5.85, -0.4, 3]], flowers: [[-0.9, 4.75, 1, "rose"], [-1.9, 4.75, 2, "marigold"], [5.65, 2.45, 3, "rose"], [8.6, 3.2, 4, "blue"]],
    rocks: [4.3, 6.9], stump: [-5.4, 9.0], grassY: 4.6, leaves: [[7.9, 5.6, 1.7, 60], [-8.2, 8.4, 2.0, 70], [1.9, 6.6, 1.0, 24], [7.2, 1.6, 1.2, 12]],
  },
  /* the Tent: a camp in a clearing. The canvas tent is the house; no fence, no hedge, no path (the trodden ground is the
     way in). A kettle on a tripod over the coals (not a fire ring: the Yard place's fire ring is a thing a person
     places), a log seat on two sides, a lantern on a post, a flag on its pole by the clearing's edge; at dusk the tent
     glows from within */
  tent: {
    ground: GROUND, shade: [[0, 0, 4.03, 4]], chim: null, lamps: [], wins: [], glows: [],
    fence: null, runs: [], hedge: null, path: null, camp: true,
    fruit: [3.2, 6.9], broad: [-3.2, 6.2], birch: [-0.6, 6.6],
    pines: [[-8.0, -0.6, 2.4, 2, 0.6], [-4.2, -1.0, 2.2, 12, 0.55], [-1.6, -1.2, 2.1, 5, 0.55], [8.9, -0.9, 1.9, 7, 0.5], [-7.5, 5.4, 2.0, 13, 0.55]],
    bushes: [[2.3, 5.0, 1], [-6.8, 4.8, 2], [5.85, -0.4, 3]], flowers: [[0.2, 4.8, 1, "rose"], [8.6, 4.6, 4, "blue"]],
    rocks: [5.6, 6.6], stump: [-6.2, 6.9], grassY: 4.6, leaves: [[3.2, 6.9, 1.7, 60], [-3.2, 6.2, 2.0, 70], [-0.6, 6.6, 1.0, 24]],
    pole: [8.0, 3.2],
  },
};

/* a picket fence run from (x0, y0) to (x1, y1) (one axis), as short segments so the painter's sort holds */
function fenceRun(x0, y0, x1, y1, mat = "cream") {
  const out = [], ax = x1 !== x0 ? "x" : "y", L = ax === "x" ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(Math.abs(L) / 1));
  for (let i = 0; i < n; i++) {
    const a = (ax === "x" ? x0 : y0) + (L * i) / n, b = (ax === "x" ? x0 : y0) + (L * (i + 1)) / n, lo = Math.min(a, b), hi = Math.max(a, b), it = [];
    const P = (s, w, h, z = 0) => (ax === "x" ? box(s - w / 2, y0 - w / 2, z, w, w, h, mat) : box(x0 - w / 2, s - w / 2, z, w, w, h, mat));
    it.push(P(lo, 0.12, 0.86));
    for (let s = lo + 0.17; s < hi - 0.08; s += 0.17) it.push(ax === "x" ? box(s - 0.04, y0 - 0.02, 0, 0.08, 0.04, 0.72, mat) : box(x0 - 0.02, s - 0.04, 0, 0.04, 0.08, 0.72, mat));
    for (const z of [0.18, 0.5]) it.push(ax === "x" ? box(lo, y0 + 0.02, z, hi - lo, 0.04, 0.08, mat) : box(x0 + 0.02, lo, z, 0.04, hi - lo, 0.08, mat));
    if (i === n - 1) it.push(P(hi, 0.12, 0.86));
    out.push({ id: `fence${ax}${Math.round(lo * 10)}`, items: it, bb: bbOf(it) });
  }
  return out;
}

/* a low rail fence run for the Hut (a post and two rails to a segment) and a split-rail run for the Lodge (a crossed pair
   of posts and three rails, the rails set a little in and out), in segments of about one square (two for the split rail, whose rails are long) like the picket fence */
function railRun(x0, y0, x1, y1, kind) {
  const out = [], ax = x1 !== x0 ? "x" : "y", L = ax === "x" ? x1 - x0 : y1 - y0, split = kind === "split", n = Math.max(1, Math.round(Math.abs(L) / (split ? 2 : 1)));
  const mat = split ? "woodDark" : "wood", ph = split ? 1.0 : 0.62, zs = split ? [0.26, 0.55, 0.84] : [0.22, 0.46];
  for (let i = 0; i < n; i++) {
    const a = (ax === "x" ? x0 : y0) + (L * i) / n, b = (ax === "x" ? x0 : y0) + (L * (i + 1)) / n, lo = Math.min(a, b), hi = Math.max(a, b), it = [];
    const P = (s, w, h) => (ax === "x" ? box(s - w / 2, y0 - w / 2, 0, w, w, h, mat) : box(x0 - w / 2, s - w / 2, 0, w, w, h, mat));
    if (split) { it.push(P(lo - 0.05, 0.1, ph), P(lo + 0.07, 0.1, ph)); if (i === n - 1) it.push(P(hi - 0.05, 0.1, ph), P(hi + 0.07, 0.1, ph)); } else { it.push(P(lo, 0.11, ph)); if (i === n - 1) it.push(P(hi, 0.11, ph)); }
    zs.forEach((z, j) => { const o = split ? (j % 2 ? 0.05 : -0.05) : 0, a0 = lo + 0.02, a1 = hi - 0.02; it.push(ax === "x" ? box(a0, y0 - 0.04 + o, z, a1 - a0, 0.08, 0.09, mat) : box(x0 - 0.04 + o, a0, z, 0.08, a1 - a0, 0.09, mat)); });
    out.push({ id: `rail${ax}${Math.round(lo * 10)}`, items: it, bb: bbOf(it) });
  }
  return out;
}

/* a lantern on a post for the camp: an iron arm and a lamp box on a wood post; the glass is lit (the porch light's state,
   on from dusk) or dark */
function postLantern(x, y) {
  const it = [cyl(x, y, 0, 0.06, 1.95, "woodDark"), box(x - 0.03, y - 0.03, 1.84, 0.34, 0.06, 0.05, "iron"), box(x + 0.21, y - 0.1, 1.9, 0.2, 0.2, 0.05, "iron"),
    box(x + 0.23, y - 0.08, 1.53, 0.16, 0.16, 0.32, ["var(--sx-bulb-hi)", "var(--sx-bulb)", "var(--sx-warm)"]), box(x + 0.22, y - 0.09, 1.48, 0.18, 0.18, 0.05, "iron")];
  it[3].polys.forEach((p) => (p.cls = "on-porch"));
  const off = box(x + 0.23, y - 0.08, 1.53, 0.16, 0.16, 0.32, ["var(--vb-glass-hi)", "var(--vb-glass)", "var(--vb-glass-lo)"]);
  off.polys.forEach((p) => (p.cls = "off-porch"));
  it.splice(4, 0, off);
  it.forEach((q) => { if (q.cyl) q.bb = [x - 0.06, y - 0.06, 0, x + 0.06, y + 0.06, 1.95]; });
  return { id: "lamppost", items: it, bb: [x - 0.08, y - 0.12, 0, x + 0.45, y + 0.12, 2.0] };
}

/* the camp's kettle on a tripod over the coals: three poles lashed at the top, a chain, an iron kettle with a brass lid and a
   spout, and a bed of coals that glow from dusk (by day they are dark) */
function kettleCamp(x, y) {
  const top = [x, y, 1.45], it = [];
  for (const a of [0.5, 2.6, 4.7]) it.push(rod([x + Math.cos(a) * 0.62, y + Math.sin(a) * 0.62, 0], top, 0.026, "woodDark"));
  it.push(box(x - 0.4, y - 0.4, 0, 0.8, 0.8, 0.03, "iron"));
  const hot = box(x - 0.26, y - 0.26, 0.03, 0.52, 0.52, 0.07, ["var(--sx-fire1)", "var(--sx-fire2)", "var(--sx-fire3)"]), cold = box(x - 0.26, y - 0.26, 0.03, 0.52, 0.52, 0.07, "iron");
  hot.polys.forEach((p) => (p.cls = "not-day")); cold.polys.forEach((p) => (p.cls = "only-day"));
  it.push(hot, cold);
  it.push(rod([x, y, 1.45], [x, y, 1.02], 0.012, "iron"), cyl(x, y, 0.62, 0.17, 0.38, "iron"), cyl(x, y, 1.0, 0.1, 0.05, "brass"), box(x + 0.15, y - 0.03, 0.82, 0.18, 0.06, 0.05, "iron"));
  it.forEach((q) => { if (q.cyl) q.bb = [x - 0.2, y - 0.2, q.cyl.z, x + 0.2, y + 0.2, q.cyl.z + q.cyl.h]; });
  return { id: "kettle", items: it, bb: [x - 0.64, y - 0.64, 0, x + 0.64, y + 0.64, 1.46] };
}

/* a log seat: a fallen log on two stones, its cut ends pale, along x or y */
function logSeat(x, y, len, ax) {
  const w = 0.36, it = [];
  if (ax === "y") {
    it.push(box(x, y, 0.1, w, len, w, "woodDark", { courses: [0.22, 0.34] }), box(x + 0.06, y + 0.12, 0, 0.24, 0.2, 0.12, "stone"), box(x + 0.06, y + len - 0.32, 0, 0.24, 0.2, 0.12, "stone"));
    it.push(box(x + w, y + 0.02, 0.13, 0.015, len - 0.04, w - 0.06, "cork"));
  } else {
    it.push(box(x, y, 0.1, len, w, w, "woodDark", { courses: [0.22, 0.34] }), box(x + 0.12, y + 0.06, 0, 0.2, 0.24, 0.12, "stone"), box(x + len - 0.32, y + 0.06, 0, 0.2, 0.24, 0.12, "stone"));
    it.push(box(x + 0.02, y + w, 0.13, len - 0.04, 0.015, w - 0.06, "cork"));
  }
  return { id: `logseat${ax}${Math.round(x * 10)}`, items: it, bb: bbOf(it) };
}

/* the woodpile: three rows of split logs, their ends toward the camera, under a plank cover; against a wall that faces east */
function woodpile(x, y) {
  const it = [], H = 0.2;
  ["wood", "woodDark", "wood"].forEach((m, r) => it.push(box(x, y, r * H, 0.78, 1.6, H, m, { boards: 0.2, lineMat: "woodDark" })));
  it.push(box(x - 0.02, y - 0.02, 3 * H, 0.84, 1.64, 0.05, "woodDark"));
  return { id: "woodpile", items: it, bb: bbOf(it) };
}

/* a porch light: an iron bracket and a lamp box on the east wall; the glass is lit (porch on) or dark */
function porchLight(y) {
  const z = 1.72, x = DOOR.x;
  const it = [box(x, y - 0.03, z + 0.34, 0.16, 0.06, 0.05, "iron"), box(x + 0.06, y - 0.1, z + 0.38, 0.2, 0.2, 0.06, "iron"),
    box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--sx-bulb-hi)", "var(--sx-bulb)", "var(--sx-warm)"]),
    box(x + 0.07, y - 0.09, z, 0.18, 0.18, 0.06, "iron")];
  it[2].polys.forEach((p) => (p.cls = "on-porch"));
  const off = box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--vb-glass-hi)", "var(--vb-glass)", "var(--vb-glass-lo)"]);
  off.polys.forEach((p) => (p.cls = "off-porch"));
  it.splice(3, 0, off);
  return { id: "porch" + Math.round(y * 10), items: it, bb: bbOf(it), wall: true };
}

/* a bare tree for winter, drawn as strokes from its ground point (screen), with snow along the upper sides */
function bareTree(ax, ay, k, seed) {
  let s = "", snow = "";
  const br = (x, y, len, ang, w, d) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    s += `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + x2) / 2 + Math.sin(ang) * len * 0.12).toFixed(1)} ${((y + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d < 3 && Math.cos(ang) !== 0) snow += `M${(x + (x2 - x) * 0.2).toFixed(1)} ${(y + (y2 - y) * 0.2 - w * 0.5).toFixed(1)}L${(x + (x2 - x) * 0.8).toFixed(1)} ${(y + (y2 - y) * 0.8 - w * 0.45).toFixed(1)}`;
    if (d >= 4) return;
    const n = d === 0 ? 3 : 2;
    for (let i = 0; i < n; i++) { const r = hash(seed + d * 7 + i * 13 + len); br(x2, y2, len * (0.62 + r * 0.12), ang + (i - (n - 1) / 2) * (0.62 + r * 0.25), w * 0.62, d + 1); }
  };
  br(ax, ay, 30 * k, -Math.PI / 2, 7 * k, 0);
  return `<path d="${s}" fill="none" stroke="var(--vb-line)" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round"/><path d="${s}" fill="none" stroke="var(--vb-wood-lo)" stroke-width="${(3.2 * k).toFixed(1)}" stroke-linecap="round"/><path d="${snow}" fill="none" stroke="var(--vb-snow-hi)" stroke-width="${(2.2 * k).toFixed(1)}" stroke-linecap="round"/>`;
}

export function buildOutside({ S = 40, season = "summer", pre = "o", things = [], step = "bungalow" } = {}) {
  const PL = PLANS[step];
  if (!PL) throw new Error(`outside: no outside for step ${step}`);
  const tent = !!PL.camp, R = renderer({ view: VIEW, S, W, D, pre }), sc = { W, D, S, ox: 0, oy: 0 }, nodes = [], flats = [];
  const winter = season === "winter", rain = season === "rain";
  GROW = (x, y) => R.path([[x, y]], false);
  const add = (node, o = {}) => { nodes.push({ node, ...o }); return node; };

  /* the house */
  const room = buildRoom(step, { view: VIEW, mode: "outside" });
  const houseItems = [...room.solids];
  const roofMat = { tent: "canvas", hut: "straw", bungalow: "clay", lodge: "woodDark" }[step];
  /* snow lies on the roof's slopes (a tent's canvas keeps its door and window flaps, which carry no seam lines) */
  if (winter) for (const s of leaves(houseItems)) for (const p of s.polys || []) if (p.mat === roofMat && p.n[2] > 0.2 && (!tent || p.lines)) { p.mat = "snow"; p.lines = null; }
  // the chimney: a stack against the south wall, through the eave, with a cap (brick at the Bungalow, stone at the Lodge)
  const CHIM = PL.chim;
  if (CHIM) {
    const ch = [box(CHIM.x - 0.3, CHIM.y, 0, 0.6, 0.46, 4.55, CHIM.mat, { courses: [0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2] }), box(CHIM.x - 0.36, CHIM.y - 0.06, 4.55, 0.72, 0.58, 0.12, "stone"), box(CHIM.x - 0.12, 4.25, 2.0, 0.24, 0.36, 0.24, "iron")];
    if (winter) ch.push(box(CHIM.x - 0.34, CHIM.y - 0.04, 4.67, 0.68, 0.54, 0.05, "snow"));
    houseItems.push(...ch);
  }
  if (PL.lamps.length) houseItems.push(...PL.lamps.map((y) => porchLight(y)));
  /* the tent's front: two door poles and a lintel pole round the flap, where the door things hang, and its guy ropes' pegs */
  if (tent) houseItems.push(cyl(4.12, 1.4, 0, 0.045, 2.15, "woodDark"), cyl(4.12, 2.6, 0, 0.045, 2.15, "woodDark"), box(4.07, 1.36, 2.1, 0.1, 1.28, 0.07, "woodDark"));
  if (tent) houseItems.forEach((q) => { if (q.cyl) q.bb = [q.cyl.cx - 0.05, q.cyl.cy - 0.05, 0, q.cyl.cx + 0.05, q.cyl.cy + 0.05, 2.15]; });
  const house = { id: "house", items: houseItems, bb: bbOf(houseItems) };
  add(house, { shadow: "house" });
  const wins = PL.wins;

  /* the ground: grass (or snow) over a band of soil, cut square */
  const g = PL.ground, gm = winter ? "snow" : "grass";
  const ground = { id: "ground", items: [box(g.x0, g.y0, -0.62, g.x1 - g.x0, g.y1 - g.y0, 0.46, "dirt", { courses: [0.3] }), box(g.x0, g.y0, -0.16, g.x1 - g.x0, g.y1 - g.y0, 0.16, gm)], bb: [g.x0, g.y0, -0.62, g.x1, g.y1, 0] };

  /* the path from the gate to the door, and the stepping stones by the garden */
  const N_ = (fn, x, y, size, o = {}) => fn(x, y, size, VIEW, { scene: sc, noShadow: true, ...o });
  if (PL.path === "dirt") {
    if (!winter) flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg);
    else flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg.replace(/var\(--vb-dirt(-hi|-lo)?\)/g, (m, t) => `var(--vb-snow${t === "-hi" ? "" : "-lo"})`));
  } else if (PL.path === "stone") flats.push(N_(N.steppingStones, 7.6, 1.2, 1.25, { axis: "x", n: 8, len: 3.8, seed: 5 }).svg);
  if (!tent) flats.push(N_(N.steppingStones, 6.2, 3.1, 0.9, { axis: "y", n: 3, len: 1.4, seed: 2 }).svg);
  /* the camp's trodden ground: three ellipses of packed earth in front of the flap (snow-trampled in winter) */
  if (tent) {
    const mF0 = R.planeMatrix("floor", 0), tr = (c) => `var(--vb-${winter ? "snow" : "dirt"}${c})`;
    flats.push(`<g transform="matrix(${mF0.join(" ")})"><ellipse cx="5.7" cy="2.3" rx="2.9" ry="2.4" fill="${tr(winter ? "-lo" : "-lo")}" fill-opacity=".45"/><ellipse cx="5.7" cy="2.3" rx="2.5" ry="2.05" fill="${tr(winter ? "-lo" : "")}"/><ellipse cx="5.4" cy="2.0" rx="1.4" ry="1.05" fill="${tr(winter ? "" : "-hi")}" fill-opacity=".55"/></g>`);
  }
  // a doormat and a step
  if (!tent) add(box(5.25, 0.76, 0, 0.42, 0.88, 0.14, "stone"), { shadow: "foot" });

  /* the garden bed, south of the path, by the door */
  const stage = { spring: 1, summer: 3, autumn: 3, winter: 4, rain: 3 }[season];
  if (!tent) add(HERO.garden.draw(6.5, 3.9, 0, { stage, view: VIEW, W, D }), { shadow: "foot" });

  /* the camp: a kettle on a tripod over the coals, a log seat east of it and one south, a lantern on a post by the flap */
  if (tent) {
    add(kettleCamp(5.5, 2.1), { shadow: "round", pad: 0.1 });
    add(logSeat(6.9, 0.9, 1.5, "y"), { shadow: "foot" });
    add(logSeat(4.6, 4.0, 1.5, "x"), { shadow: "foot" });
    add(postLantern(4.7, 0.5), { shadow: "round", pad: 0.05 });
  }

  /* the fence (east, with a gap for the path) and the hedge (south) */
  const runs = PL.fence === "picket" ? fenceRun : (x0, y0, x1, y1) => railRun(x0, y0, x1, y1, PL.fence);
  for (const r of PL.runs) for (const f of runs(...r)) add(f, { shadow: "foot" });
  if (PL.hedge) for (let x = PL.hedge.x0; x < PL.hedge.x1; x += 2.05) add(raw(N_(N.hedge, x + 1, PL.hedge.y, 1, { axis: "x", len: 2, seed: Math.round(x * 3) })), { shadow: "round", pad: 0.1 });
  /* the Lodge's woodpile against the workshop's east wall, and a chopping block (a stump) by it */
  if (PL.woodpile) { add(woodpile(...PL.woodpile), { shadow: "foot" }); add(raw(N_(N.stump, ...PL.block, 1.3, { snow: winter, seed: 4 })), { shadow: "round", pad: 0.05 }); }

  /* trees and plants by season */
  const tree = (fn, x, y, size, o = {}, shadowR = 0.8) => add(raw(N_(fn, x, y, size, o)), { shadow: "tree", r: shadowR });
  const [fx0, fy0] = PL.fruit, [bx0, by0] = PL.broad;
  if (season === "winter") {
    for (const [x, y, sd, k] of [[fx0, fy0, 4, 1.7], [bx0, by0, 9, 2]]) { const [ax, ay] = R.pj(x, y, 0); add({ id: "bare" + sd, bb: [x - 0.3, y - 0.3, 0, x + 0.3, y + 0.3, 2.6], raw: bareTree(ax, ay, k * S / 32, sd) }, { shadow: "tree", r: 0.5 }); }
  } else if (season === "autumn") {
    tree(N.broadleaf, fx0, fy0, 2.0, { autumn: true, seed: 4 }, 1.2);
    tree(N.broadleaf, bx0, by0, 2.3, { autumn: true, seed: 9 }, 1.5);
  } else {
    tree(N.fruitTree, fx0, fy0, 2.0, { seed: 4, fruit: season === "spring" ? "rose" : "red" }, 1.2);
    tree(N.broadleaf, bx0, by0, 2.3, { seed: 9 }, 1.5);
  }
  for (const [x, y, size, sd, r] of PL.pines) tree(N.pine, x, y, size, { snow: winter, seed: sd }, r);
  if (!winter) {
    const [bx, by] = PL.birch;
    if (season === "autumn") tree(N.broadleaf, bx, by, 1.3, { seed: 3, autumn: true }, 0.8); else tree(N.birch, bx, by, 1.7, { seed: 3 }, 0.7);
    for (const [x, y, sd] of PL.bushes) add(raw(N_(N.bush, x, y, 1.6, { seed: sd, autumn: season === "autumn" })), { shadow: "round", pad: 0.05 });
    for (const [x, y, sd, c] of PL.flowers) add(raw(N_(N.flowers, x, y, 1.4, { seed: sd, color: season === "autumn" ? "pumpkin" : c })), { shadow: "small" });
  } else {
    for (const [x, y, sd] of PL.bushes.slice(0, 2)) add(raw(N_(N.snowDrift, x, y, 1.1, { seed: sd })), { shadow: "none" });
    const [x3, y3] = PL.bushes[2];
    add(raw(N_(N.snowDrift, x3, y3, 1.2, { seed: 5, kind: "rock" })), { shadow: "round", pad: 0.05 });
  }
  add(raw(N_(N.rocks, PL.rocks[0], PL.rocks[1], 1.5, { seed: 6, snow: winter })), { shadow: "round", pad: 0.05 });
  add(raw(N_(N.stump, PL.stump[0], PL.stump[1], 1.7, { snow: winter, seed: 1 })), { shadow: "round", pad: 0.05 });
  if (!winter) for (let i = 0; i < 9; i++) { const x = g.x0 + 0.6 + hash(i * 3.1) * (g.x1 - g.x0 - 1.2), y = PL.grassY + hash(i * 5.7) * (g.y1 - PL.grassY - 0.3); if (x > 5 && x < 9.4 && y < 4.8) continue; flats.push(N_(N.grass, x, y, 1.1, { seed: i }).svg); }

  /* the flag on its pole, by the gate (by the clearing's edge at the Tent) */
  const FP = tent ? { x: PL.pole[0], y: PL.pole[1] } : { x: 9.2, y: 2.4 };
  const pole = { id: "pole", items: [cyl(FP.x, FP.y, 0, 0.05, 3.4, "woodDark"), cyl(FP.x, FP.y, 3.4, 0.08, 0.08, "brass")], bb: [FP.x - 0.08, FP.y - 0.08, 0, FP.x + 0.08, FP.y + 0.08, 3.48] };
  pole.items.forEach((q) => (q.bb = [FP.x - 0.08, FP.y - 0.08, q.cyl ? q.cyl.z : 0, FP.x + 0.08, FP.y + 0.08, 3.48]));
  add(pole, { shadow: "round", pad: 0.06 });
  const [fx, fy] = R.pj(FP.x, FP.y, 3.3);

  /* the things a person placed at the Door, the Roof and the Yard (outside-things.mjs); with none, nothing is added */
  const ot = things.length ? outsideThings(step, things, { R, season, pre }) : null;
  if (ot) { for (const q of ot.nodes) add(q.node, q.opt); flats.push(...ot.flats); }
  /* with any of them placed, spring's petals and autumn's fallen leaves are thinned (paintOutside), so the outside stays
     within the page's budget of 1,600 elements */
  const thin = !!(ot && ot.placed.length);

  return { R, nodes, flats, ground, house, wins, season, S, pre, step, plan: PL, flag: [fx, fy], chimTop: CHIM ? R.pj(CHIM.x, CHIM.y + 0.23, 4.67) : null, porch: PL.lamps.map((y) => R.pj(DOOR.x, y, 1.9)), ...(thin ? { thin } : {}) };
}
let GROW = null;
function raw(r) {
  if (GROW) { GROW(r.bbox[0], r.bbox[1]); GROW(r.bbox[2], r.bbox[3]); }
  const cx = (r.bb[0] + r.bb[3]) / 2, cy = (r.bb[1] + r.bb[4]) / 2, hx = Math.min(0.22, (r.bb[3] - r.bb[0]) / 2), hy = Math.min(0.22, (r.bb[4] - r.bb[1]) / 2);
  return { id: r.id + Math.round(r.anchor[0]), sbox: r.bbox, bb: [cx - hx, cy - hy, r.bb[2], cx + hx, cy + hy, r.bb[5]], raw: r.body, sprite: true, wide: r.bb };
}

/* ---- paint -------------------------------------------------------------------------------------------- */
export function paintOutside(o) {
  const { R, nodes, flats, ground, wins, season, S, pre, flag, chimTop, porch, plan } = o, n = R.num;
  /* a number as the drawing has always written it: a whole one with one decimal (6.0) */
  const f1 = (v) => (Number.isInteger(v) ? v.toFixed(1) : String(v));
  const defs = [R.filters()];
  const stop = (of, c, a) => `<stop offset="${of}" style="stop-color:var(--${c});stop-opacity:${a}"/>`;
  defs.push(`<radialGradient id="${pre}gw">${stop(0, "sx-warm", 0.7)}${stop(0.45, "sx-warm", 0.3)}${stop(1, "sx-warm", 0)}</radialGradient>`);
  defs.push(`<linearGradient id="${pre}glass" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  defs.push(`<linearGradient id="${pre}win" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-fire3", 1)}${stop(0.55, "sx-fire2", 1)}${stop(1, "sx-bulb", 1)}</linearGradient>`);

  const gd = R.drawThing(ground, { edge: "var(--vb-line)" });
  let shadows = "";
  for (const q of nodes) {
    const b = q.node.wide || bbOf([q.node]);
    if (q.shadow === "tree") { const r = q.r || 0.7, cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2; shadows += R.footShadow([cx - 0.16, cy - 0.16, 0, cx + 0.16, cy + 0.16, 0], 0, { round: true, cast: 0.02, contactOp: 0.5, castOp: 0 }) + R.footShadow([cx - r, cy - r * 0.8, 0, cx + r, cy + r * 0.8, 0], 0, { round: true, cast: 0.55, contactOp: 0, castOp: 0.22 }); }
    else if (q.shadow === "round") shadows += R.footShadow(b, 0, { round: true, pad: q.pad ?? 0.05 });
    else if (q.shadow === "small") shadows += R.footShadow([b[0] + 0.1, b[1] + 0.1, 0, b[3] - 0.1, b[4] - 0.1, 0], 0, { round: true, cast: 0.08 });
    else if (q.shadow === "foot") shadows += R.footShadow(b, 0, { cast: 0.14 });
    else if (q.shadow === "house") {
      // the house's cast shadow: its footprint pushed away from the light, plus a tight contact band along the walls
      for (const [x0, y0, x1, y1] of plan.shade) shadows += R.footShadow([x0, y0, 0, x1, y1, 0], 0, { cast: 0.5, castOp: 0.3, contactOp: 0.5, pad: 0.02 });
    }
  }
  // the porch's warm pools on the wall and the ground, at dusk and night or when switched on
  const mL = R.planeMatrix("L", 5.26), mF = R.planeMatrix("floor", 0);
  let pools = "", wallPools = "";
  for (const y of plan.lamps) wallPools += `<ellipse class="on-porch pool" transform="matrix(${mL.join(" ")})" cx="${y}" cy="1.7" rx="0.9" ry="0.95" fill="url(#${pre}gw)"/>`;
  if (plan.lamps.length) pools += `<ellipse class="on-porch pool" transform="matrix(${mF.join(" ")})" cx="6.1" cy="1.2" rx="1.5" ry="1.3" fill="url(#${pre}gw)"/>`;
  /* the camp: the lantern post's pool on the trodden ground, and the tent's canvas glowing from a lamp inside, from dusk */
  if (plan.camp) {
    pools += `<ellipse class="on-porch pool" transform="matrix(${mF.join(" ")})" cx="5.2" cy="1.1" rx="1.5" ry="1.3" fill="url(#${pre}gw)"/>`;
    wallPools += `<ellipse class="on-main pool" transform="matrix(${R.planeMatrix("L", 4.03).join(" ")})" cx="2" cy="1.2" rx="1.05" ry="0.75" fill="url(#${pre}gw)"/>`;
  }
  // lit windows (dusk and night)
  let lit = "";
  for (const w of wins) {
    const z0 = 1.04, z1 = 2.16, i = 0.05, a0 = w.a0 + i, a1 = w.a1 - i;
    const pt = (a, z) => (w.face === "x" ? R.pj(w.c, a, z) : R.pj(a, w.c, z));
    const q = [pt(a0, z1), pt(a1, z1), pt(a1, z0), pt(a0, z0)], d = R.path(q, true, false);
    const am = (a0 + a1) / 2, zm = (z0 + z1) / 2;
    const bars = R.path([pt(am, z0), pt(am, z1)], false, false) + R.path([pt(a0, zm), pt(a1, zm)], false, false);
    const cur = R.path([pt(a0, z1), pt(a0 + 0.22, z1), pt(a0 + 0.12, z0), pt(a0, z0)], true, false);
    const sk = R.path([pt(a0 + (a1 - a0) * 0.25, z1), pt(a0 + (a1 - a0) * 0.55, z1), pt(a0 + (a1 - a0) * 0.2, z0), pt(a0 - (a1 - a0) * 0.1, z0)].map(([x, y]) => [x, y]), true, false);
    lit += `<g class="only-day"><path d="${d}" fill="url(#${pre}glass)"/><path d="${sk}" fill="var(--sx-sheen)" clip-path="url(#${pre}wc${wins.indexOf(w)})"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/></g>`;
    defs.push(`<clipPath id="${pre}wc${wins.indexOf(w)}"><path d="${d}"/></clipPath>`);
    lit += `<g class="not-day"><path d="${d}" fill="url(#${pre}win)"/><path d="${cur}" fill="var(--sx-fire3)" fill-opacity=".8"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/><path d="${d}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.03 * S)}"/></g>`;
  }
  // a window's glow onto the ground in front of it
  for (const [cx, cy, rx, ry] of plan.glows) lit += `<ellipse class="only-night pool" transform="matrix(${mF.join(" ")})" cx="${f1(cx)}" cy="${f1(cy)}" rx="${f1(rx)}" ry="${f1(ry)}" fill="url(#${pre}gw)"/>`;

  /* autumn's fallen leaves, on the ground under the trees */
  /* thinned when things are placed outside, and always at the Lodge, whose yard is the fullest: one leaf or petal in three is drawn */
  const keep = (i) => !(o.thin || plan.thin) || i % 3 === 0;
  let fallen = "";
  if (season === "autumn") {
    const cols = ["sx-leafA", "sx-leafB", "sx-leafC"];
    for (const [cx, cy, rr, m] of plan.leaves) for (let i = 0; i < m; i++) {
      if (!keep(i)) continue;
      const a = hash(i * 2.3 + cx) * 6.283, r = Math.sqrt(hash(i * 4.1 + cy)) * rr, [x, y] = R.pj(cx + Math.cos(a) * r + 0.3, cy + Math.sin(a) * r * 0.8, 0), rot = Math.round(hash(i) * 180);
      fallen += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.1 * S)}" ry="${n(0.05 * S)}" transform="rotate(${rot} ${n(x)} ${n(y)})" fill="var(--${cols[i % 3]})" stroke="var(--sx-edge)" stroke-opacity=".5" stroke-width=".6"/>`;
    }
  }
  /* spring's blossom: extra petals on the fruit tree and a few on the grass */
  let petals = "";
  if (season === "spring") {
    const t = nodes.find((q) => q.node.id && q.node.id.startsWith("fruitTree"));
    if (t) { const bx = t.node.sbox, cx = (bx[0] + bx[2]) / 2, cy = bx[1] + (bx[3] - bx[1]) * 0.32, rx = (bx[2] - bx[0]) * 0.4, ry = (bx[3] - bx[1]) * 0.26; for (let i = 0; i < 90; i++) { if (!keep(i)) continue; const a = hash(i * 1.7) * 6.283, r = Math.sqrt(hash(i * 3.3)); const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry; petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.075 * S)}" fill="var(--sx-blossom)" stroke="var(--sx-edge)" stroke-opacity=".45" stroke-width=".6"/><circle cx="${n(x - 0.015 * S)}" cy="${n(y - 0.015 * S)}" r="${n(0.028 * S)}" fill="var(--sx-blossom-hi)"/>`; } }
    for (let i = 0; i < 24; i++) { if (!keep(i)) continue; const [x, y] = R.pj(plan.fruit[0] + (hash(i * 9.1) - 0.3) * 2.4, plan.fruit[1] + (hash(i * 7.7) - 0.5) * 2, 0); petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.03 * S)}" fill="var(--sx-blossom)"/>`; }
  }

  /* things in the painter's order */
  const order = sorted(nodes.map((q) => q.node), R.view, R.W, R.D);
  let things = "";
  for (const node of order) {
    const q = nodes.find((x) => x.node === node);
    const d = R.drawThing(node, { under: !node.sprite && !node.raw, edge: node.id === "house" ? "var(--vb-line)" : undefined });
    let extra = "";
    if (node.id === "house") extra = lit + wallPools + (season === "rain" ? wet(R, node, pre, defs) : "");
    if (node.id === "fruitTree" + Math.round(R.pj(plan.fruit[0], plan.fruit[1], 0)[0])) extra = petals;
    things += `<g data-id="${node.id}">${d.svg}${extra}</g>`;
  }
  /* weather over everything: rain streaks and a wet sheen; snow flakes in winter */
  let weather = "";
  const B = R.B, pad = 0.25 * S;
  const vb = [B.x0 - pad, B.y0 - pad - 1.6 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 1.6 * S].map((v) => Math.round(v));
  defs.push(`<radialGradient id="${pre}rm"><stop offset=".55" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${pre}rmask"><rect x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="url(#${pre}rm)"/></mask>`);
  if (season === "rain") {
    let st = "";
    for (let i = 0; i < 320; i++) { const x = vb[0] + hash(i * 1.37) * vb[2], y = vb[1] + hash(i * 2.71) * vb[3], l = (0.35 + hash(i * 5.1) * 0.35) * S; st += `M${n(x)} ${n(y)}l${n(-l * 0.22)} ${n(l)}`; }
    weather += `<g class="rain" mask="url(#${pre}rmask)"><path d="${st}" stroke="var(--sx-rain)" stroke-width="${n(0.035 * S)}" stroke-linecap="round" opacity=".75"/></g>`;
    // puddles on the path and the wet sheen along it
    let pud = "";
    for (const [x, y, r] of plan.camp ? [[7.0, 3.7, 0.34], [8.5, 4.0, 0.26], [5.0, 5.0, 0.3]] : [[6.4, 1.3, 0.34], [7.9, 1.05, 0.26], [8.9, 1.35, 0.3]]) pud += `<ellipse transform="matrix(${mF.join(" ")})" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="var(--vb-water)" stroke="var(--vb-water-lo)" stroke-width=".02"/><ellipse transform="matrix(${mF.join(" ")})" cx="${x - r * 0.25}" cy="${y - r * 0.18}" rx="${r * 0.45}" ry="${r * 0.12}" fill="var(--sx-sheen)"/>`;
    flats.push(pud);
  }
  if (season === "winter") {
    let fl = ""; for (let i = 0; i < 70; i++) { const x = vb[0] + hash(i * 3.7) * vb[2], y = vb[1] + hash(i * 6.1) * vb[3] * 0.85; fl += `<circle cx="${n(x)}" cy="${n(y)}" r="${n((0.03 + hash(i) * 0.03) * S)}"/>`; }
    weather += `<g class="snowfall" mask="url(#${pre}rmask)" fill="var(--vb-snow-hi)" stroke="var(--vb-line)" stroke-width=".5">${fl}</g>`;
  }
  const smoke = chimTop ? N.smoke(chimTop[0], chimTop[1] - 2, 1.3, VIEW, { S, seed: 3, puffs: 5, noShadow: true }) : null;
  const flagSvg = flagAt(flag[0], flag[1], S);
  const body = `<defs>${defs.join("")}</defs><g class="l-ground">${gd.svg}</g><g class="l-flat">${fallen}${flats.join("")}</g><g class="l-pools">${pools}</g><g class="l-shadows">${shadows}</g>`
    + `<g class="l-things">${things}</g>${smoke ? `<g class="smoke" data-at="${n(chimTop[0])} ${n(chimTop[1])}">${smoke.body}</g>` : ""}<g class="flag" data-at="${n(flag[0])} ${n(flag[1])}">${flagSvg}</g><g class="l-weather">${weather}</g>`;
  return { body, vb };
}
/* rain on the roof: a wet sheen in long diagonal glints over every roof slope that faces up */
function wet(R, house, pre, defs) {
  const w = Math.round(R.S * 0.7);
  defs.push(`<pattern id="${pre}wet" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="${w}" height="${Math.max(1.5, w * 0.08)}" style="fill:var(--sx-wet)" fill-opacity=".42"/><rect y="${w * 0.5}" width="${w * 0.6}" height="${Math.max(1, w * 0.04)}" style="fill:var(--sx-wet)" fill-opacity=".3"/></pattern>`);
  let d = "";
  for (const s of leaves([house])) for (const p of s.polys || []) { const l = Math.hypot(...p.n), z = p.n[2] / l; if (z > 0.2 && z < 0.99 && (p.n[0] + p.n[1] + p.n[2]) > 0) d += R.wpath(p.pts); }
  return `<path class="wet" d="${d}" fill="url(#${pre}wet)"/>`;
}
/* the flag: the red of the bandana, two tones, flying to the right of the pole top */
export function flagAt(x, y, S, ph = 0) {
  const L = 0.95 * S, H = 0.55 * S, w = (t) => Math.sin(t * 3.2 + ph) * 0.07 * S * t;
  const top = [], bot = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; top.push([x + L * t, y - H + w(t) + t * 0.06 * S]); bot.push([x + L * t * 0.97, y + w(t) + t * 0.02 * S]); }
  const d = `M${[...top, ...bot.reverse()].map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;
  const band = `M${top.slice(0, 9).map((p) => [p[0], p[1] + H * 0.36].map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  return `<path class="flag-cloth" d="${d}" fill="var(--sx-flag)" stroke="var(--sx-edge)" stroke-width="${(0.04 * S).toFixed(1)}" stroke-linejoin="round"/><path class="flag-band" d="${band}" fill="none" stroke="var(--sx-flag-lo)" stroke-width="${(0.09 * S).toFixed(1)}"/>`;
}
