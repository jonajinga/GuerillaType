/* The house for a person (WQ10, plans/wq10-phase3.md): the rooms a step has, joined by doorways, with each place's
   thing at its spot, drawn with the site kit's own render() (iso/art/kit.js) in one of the four views. Pure: no
   DOM, no storage. The caller loads the keyboards and the pets (mods) and hands them in; until then their places
   have only their hit areas. Nothing imports this file yet.

   buildHouse({ kind, step, places, state, view, time, mode, S, focus, art, pet, keyboard, pre }, mods)
     -> { svg, body, defs, viewBox, rooms, hits, things, elements, bytes, vars }

   Written fresh for the site; the cut walls, the hanging of things on standing walls and the time classes follow
   the headquarters scene of the art branch (scene-hq/house.mjs, paint-hq.mjs), ported with their imports changed. */

import { buildRoom, STEPS, ROOMS } from "./art/room.js";
import { box, group, place, render, rbb, sep, screenOverlap, DESK_SURFACE } from "./art/kit.js";
import { finisher, finishScene, planeMatrix } from "./art/finishes.js";
import { KIND_FINISHES } from "./art/kind-insides.js";
import { HERO, DESK_SPOTS, cupSolid, medalSolid, plaqueSolid } from "./art/hero.js";
import { DESK_THINGS } from "./art/desk-things.js";
import { WALL_THINGS, WINDOW_THINGS } from "./art/wall-things.js";
import { FLOOR_THINGS, resolve } from "./art/floor-things.js";
import { GAP_THINGS } from "./art/things-gap.js";
import { SWITCH_THINGS } from "./art/things-switch.js";
import { THINGS, lowBookcase } from "./art/things.js";
import { shiftGroup, leaf } from "./art/things-lib.js";
import { calendarArt, missionArt, bestArt } from "../art/items.js";
import { centerSpec, artSvg, CENTER, A0 } from "./art/centerpiece.js";
import { markAt, sh, rect, VARS } from "../art/kit.js";
import { skyAt, sunTimes } from "../sky.js";
import { project, screenBox, roomsOf, originOf, houseFrame, roomFrames, standingAt, exposed, cutDown, CUT_Z, TENT_ROOM } from "./camera.js";

export { roomsOf };
export const ELEMENT_BUDGET = 1600;
/* the page's stage is 8 by 5 (quarters.css .qscene__stage): a room's frame takes that shape, so the room fills the stage */
export const STAGE_ASPECT = 1.6;
const E = 1e-6;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const r2 = (v) => Math.round(v * 100) / 100;
export const countEls = (s) => (s.match(/<[a-zA-Z]/g) || []).length;

/* ---- what each kind of quarters looks like inside ---------------------------------------------------------------
   Each of the thirteen kinds has its own wall and floor (phase 2, art/quarters/iso/kind-insides.mjs). A person's
   wallpaper and flooring, where chosen, cover them. */
export const KIND_IDS = ["field", "tree", "boat", "cave", "mountain", "desert", "lighthouse", "train", "airship", "sub", "castle", "observatory", "ruin"];
export const KIND_INSIDE = Object.freeze(Object.fromEntries(KIND_IDS.map((k) => [k, Object.freeze({ ...KIND_FINISHES[k] })])));

/* ---- the places, and the step each opens at (art/quarters/room.mjs PLACE_FROM; the Tent opens desk, floor, light, pet, flooring) ---- */
export const PLACE_ORDER = Object.freeze(["shelf", "library", "desk", "keyboard", "wall", "wallpaper", "art", "window", "floor", "flooring", "light", "pet"]);
export const PLACE_FROM = Object.freeze({ shelf: 2, library: 2, desk: 1, keyboard: 3, wall: 2, wallpaper: 2, art: 2, window: 2, floor: 1, flooring: 1, light: 1, pet: 1 });
export const openAt = (place, step) => step >= (PLACE_FROM[place] || 1);

/* ---- where each place stands, by step (world units, x east, y south) ----------------------------------------------
   A thing on a wall has candidates: a side of the room and where it starts along that wall (a0: x on the north and
   south walls, y on the east and west walls; h and v when the two differ), and the height z. It hangs on the first
   side that stands in the view, moved along the wall to the nearest clear span. The main room's north wall is the Art
   place's (the centerpiece, claimed first), so the shelf, the light and the wall things start on the free wall beside it
   (a0 3.6, 4.55 and 0.25), and a wall thing or a light too wide for the wall left beside the frame hangs in the bunk
   room, on its north or west wall. A floor spot is the top left corner
   of the thing's footprint, moved to fit the room. */
export const ANCHORS = Object.freeze({
  desk: [{ from: 1, room: "tent", at: [1.4, 1.4] }, { from: 2, room: "main", at: [1.3, 0.1] }],
  keyboard: [{ from: 3, room: "main", on: "desk", spot: "keyboard" }],
  light: [
    { from: 1, room: "tent", free: [2, 2], z: 2.2, desk: "book", deskRoom: "tent" },
    { from: 2, room: "main", sides: ["N", "S"], a0: 4.55, z: 2.35, desk: "book", deskRoom: "main" },
    { from: 2, room: "bunk", sides: ["N", "W", "S", "E"], a0: { h: -3.0, v: 0.3 }, z: 2.35 },
    { from: 2, room: "hall", sides: ["W", "E", "S", "N"], a0: { h: 1.0, v: 5.5 }, z: 2.35 },
    { from: 2, room: "workshop", sides: ["W", "E"], a0: { v: 6.5 }, z: 2.35 },
    { from: 2, room: "study", sides: ["N", "W", "S", "E"], a0: { h: -6.0, v: 1.0 }, z: 2.35 },
  ],
  shelf: [
    { from: 2, room: "main", sides: ["N", "S"], a0: 3.6, z: 1.5 },
    { from: 5, room: "hall", sides: ["W", "E", "S", "N"], a0: { h: 0.3, v: 5.0 }, z: 1.5 },
    { from: 2, room: "study", sides: ["N", "W", "S", "E"], a0: { h: -6.5, v: 0.3 }, z: 1.5 },
  ],
  wall: [
    { from: 2, room: "main", sides: ["N", "S"], a0: 0.25 },
    { from: 2, room: "bunk", sides: ["N", "W", "S", "E"], a0: { h: -3.0, v: 0.3 } },
    { from: 5, room: "workshop", sides: ["W", "E"], a0: { v: 6.0 } },
    { from: 2, room: "study", sides: ["N", "W", "S", "E"], a0: { h: -6.0, v: 1.0 } },
    { from: 5, room: "hall", sides: ["W", "E", "S", "N"], a0: { h: 1.5, v: 5.5 } },
  ],
  art: [{ from: 2, room: "main", sides: ["N"], a0: A0, z: CENTER.z }],
  window: [{ from: 2, room: "bunk", sides: ["N", "S"], a0: -2.35 }],
  library: [
    { from: 1, room: "tent", at: [0.05, 1.2], back: "W" },
    { from: 2, room: "bunk", at: [-3.25, 1.7], back: "W", thing: [-2.55, 2.5] },
    { from: 3, room: "study", at: [-7.3, 0], back: "N", thing: [-5.0, 0.4] },
  ],
  floor: [{ from: 1, room: "tent", at: [0.6, 2.9] }, { from: 2, room: "main", at: [0.6, 3.0] }],
  pet: [{ from: 1, room: "tent", at: [2.6, 2.9] }, { from: 2, room: "main", at: [4.1, 3.2] }],
});
const anchorOf = (place, step) => { let a = null; for (const e of ANCHORS[place] || []) if (e.from <= step) a = e; return a; };
/* every anchor of a place that this step can use, the newest first and then in the order listed: the first whose wall
   stands in the view and has a free span takes the thing */
const anchorsOf = (place, step) => (ANCHORS[place] || []).map((e, i) => [e, i]).filter(([e]) => e.from <= step && (e.room === "tent" ? step === 1 : step > 1)).sort((a, b) => b[0].from - a[0].from || a[1] - b[1]).map(([e]) => e).filter((e) => !e.room || roomIdsOf(step).includes(e.room));
const roomIdsOf = (step) => roomsOf(step).map((r) => r.id);
const roomRect = (id) => (id === "tent" ? TENT_ROOM : ROOMS[id]);
/* the windows of the bunk room, on its north and south walls (art/quarters/iso/room.mjs OPENINGS); the panes themselves
   are checked in the test, so a change there is found */
const WINDOWS = { bunk: { N: -2.35, S: -2.35 } };
const WIN_W = 1.2, WIN_Z = [1.0, 2.2];

/* ---- the drawings, by catalog id ----------------------------------------------------------------------------------- */
const by = (o) => Object.fromEntries(Object.values(o).map((s) => [s.id, s]));
const HERO_BY = { "shelf-bamboo": HERO.shelfBamboo, "shelf-crate": HERO.shelfCrate, "shelf-brass": HERO.shelfBrass, "shelf-glass": HERO.shelfGlass, "lib-crate": HERO.library, "pet-dog": HERO.petDog, "pet-cat": HERO.petCat, "pet-parrot": HERO.petParrot, "pet-bowl": HERO.petBowl };
const SPECS = { ...by(DESK_THINGS), ...by(WALL_THINGS), ...by(WINDOW_THINGS), ...FLOOR_THINGS, ...GAP_THINGS, ...HERO_BY, ...SWITCH_THINGS };
/* the family of a thing says how it is placed */
export function familyOf(id, place) {
  if (place === "shelf" || place === "pet") return place;
  const s = SPECS[id];
  if (!s) return null;
  if (place === "light") return s.kind === "wall" ? "hung" : "desk";
  if (place === "desk") return "desk";
  if (place === "wall") return "wall";
  if (place === "window") return "window";
  if (place === "library") return id === "lib-crate" ? "floor" : s.kind === "desk" ? "desk" : "floor";
  return "floor";
}

/* ---- time: day, dusk or night, and the sky behind the panes ------------------------------------------------------------ */
const nameTime = (t) => (t instanceof Date ? ({ dawn: "day", day: "day", dusk: "dusk", night: "night" })[skyAt(t).phase] : t === "dusk" || t === "night" ? t : "day");
function dateOf(time) {
  if (time instanceof Date) return time;
  const d = new Date(2026, 5, 21, 12, 0);
  if (time === "dusk") { const { set } = sunTimes(d); d.setHours(0, Math.round(set) - 10, 0, 0); } else if (time === "night") d.setHours(23, 30, 0, 0);
  return d;
}
/* the light pools are hidden by day; a part of a time carries only-day, only-dusk or only-night */
export const STATE_CSS = [
  ".hs.t-day .pool{display:none}.hs.t-dusk .pool{opacity:.75}",
  ".hs:not(.t-day) .only-day,.hs:not(.t-dusk) .only-dusk,.hs:not(.t-night) .only-night,.hs.t-day .not-day,.hs.t-night .not-night{display:none}",
].join("");
/* the focus option: a room not in focus is much dimmer and drawn plainly (the page groups its rooms; see the kit's roomOf).
   It fades toward the page itself, so every theme's stage shows it in its own paper; the art scene's color matrix mixed toward
   one fixed cream, which shows as a tint on a gray or a dark stage. */
export const FOCUS_CSS = [
  ".hs.focus .rm:not(.on){opacity:.3}",
  ".hs.focus .rm:not(.on) path[stroke-opacity]{stroke:none}",
  ".hs.focus .rm:not(.on) path[fill=none],.hs.focus .rm.shd:not(.on){display:none}",
].join("");

/* ---- night by the clock, under either theme ----------------------------------------------------------------------------
   The theme says which tokens a page wears, not what time it is. At dusk and night the room's own surfaces sink to the
   night tones the kit computes (art/quarters/kit.mjs: WALL_NIGHT and FLOOR_NIGHT, in the dark mode's --q-wall-* and
   --q-floor-*) even under a light theme: the house sets those tokens on its own svg, and the wallpaper and flooring
   (whose patterns use the palette's own tokens) wear the dark values in a group of their own, so nothing else changes. Dusk
   goes half way. A dark theme already wears the night tones, so it sets nothing. */
const hex6 = (c) => (/^#[0-9a-f]{6}$/i.test(c) ? [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)) : null);
const mixTone = (a, b, t) => { const x = hex6(a), y = hex6(b); return x && y ? `#${x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, "0")).join("")}` : b; };
const ROOM_TOKEN = /^q-(wall|floor)-/;
export const sinkVars = (names, time, mode) => {
  if (mode === "dark" || (time !== "dusk" && time !== "night")) return "";
  const t = time === "night" ? 1 : 0.5;
  return [...new Set(names)].filter((n) => VARS.light[n] != null && VARS.dark[n] != null && VARS.light[n] !== VARS.dark[n]).sort().map((n) => `--${n}:${mixTone(VARS.light[n], VARS.dark[n], t)}`).join(";");
};
export const ROOM_TOKENS = Object.keys(VARS.light).filter((n) => ROOM_TOKEN.test(n));
const palette = (svg) => [...svg.matchAll(/var\(--((?:vb|q)-[a-zA-Z0-9-]+)\)/g)].map((m) => m[1]).filter((n) => !ROOM_TOKEN.test(n));

/* ---- the trophies a shelf holds: three on its own boards, the rest on a plank beside it ----------------------------- */
const TROPHY = { cup: cupSolid, medal: medalSolid, plaque: plaqueSolid };
const KINDS_ROW = ["cup", "plaque", "medal", "cup", "medal", "plaque", "cup", "medal"];
const plankSpec = (n) => {
  const len = Math.round((0.3 * n + 0.16) * 100) / 100, d = 0.24;
  return {
    id: "plank", w: len, d, h: 0.5, hung: true,
    draw(x, y, rt, o = {}) {
      const parts = [box(0, 0, 0, len, d, 0.05, "woodDark")];
      for (let i = 0; i < n; i++) parts.push(TROPHY[KINDS_ROW[3 + i] || "cup"](0.23 + 0.3 * i, d / 2, 0.05, 0.85, {}));
      const g = group(parts, { id: "plank" }); g.mount = [0, 1];
      const placed = place(g, rt, len, d, x, y);
      return o.z ? shiftGroup(placed, o.z) : placed;
    },
  };
};

/* ---- 2D drawings laid on a wall: a pattern of the drawing on a flat quad, so the kit paints it in the wall's order ---- */
const HEX = { "#fff": "var(--q-paper)", "#ffffff": "var(--q-paper)", "#000": "var(--q-ink)", "#111111": "var(--q-ink)" };
const noHex = (s) => s.replace(/(fill|stroke)="(#[0-9a-fA-F]{3,8})"/g, (m, a, c) => `${a}="${HEX[c.toLowerCase()] || "var(--q-ink)"}"`);
const TILE = 48, TILE_W = 0.7;                // the items' own drawings are 48 units square; on the wall they are 0.7 across

/* ---- the house ---------------------------------------------------------------------------------------------------------- */
const r1 = (v) => Math.round(v * 10) / 10;
const WALL2D = [["main", ["N", "S"]], ["bunk", ["N", "S"]], ["study", ["N", "S"]], ["workshop", ["E", "W"]], ["hall", ["W", "E"]]];
const BEST_CAP = { 1: 1, 2: 3, 3: 4, 4: 6, 5: 8 };
const hull = (pts) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop(); lo.push(q); }
  for (const q of [...p].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], q) <= 0) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};

/* ---- walls that run past a room: cut where one room ends ----------------------------------------------------------------
   The shell joins cells of equal wall into long boxes, so one box may run along a bunk room and the main room at once, and
   cannot be told to belong to one of them. A box that runs the length of two neighboring rooms is cut across, half way
   through the wall between them, into one box for each, so every part of the drawing can be tagged with its room. Only the
   box's faces and lines are cut; its look is the same. A cut is made only across the box's long side. */
const clipPts = (pts, ax, c, keepLow) => {
  const out = [], inside = (v) => (keepLow ? v[ax] <= c + E : v[ax] >= c - E);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[i], b = pts[(i + 1) % pts.length], ia = inside(a), ib = inside(b);
    if (ia) out.push(a);
    if (ia !== ib && Math.abs(b[ax] - a[ax]) > E) { const t = (c - a[ax]) / (b[ax] - a[ax]); out.push(a.map((v, k) => v + (b[k] - v) * t)); }
  }
  return out;
};
const clipSeg = (l, ax, c, keepLow) => {
  const [a, b] = l, ia = keepLow ? a[ax] <= c + E : a[ax] >= c - E, ib = keepLow ? b[ax] <= c + E : b[ax] >= c - E;
  if (ia && ib) return l;
  if (!ia && !ib) return null;
  const t = (c - a[ax]) / (b[ax] - a[ax]), m = a.map((v, k) => v + (b[k] - v) * t);
  return ia ? [a, m] : [m, b];
};
const spanOf = (pts) => pts.reduce((r, q) => [Math.min(r[0], q[0]), Math.min(r[1], q[1]), Math.min(r[2], q[2]), Math.max(r[3], q[0]), Math.max(r[4], q[1]), Math.max(r[5], q[2])], [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]);
function cutLeaf(s, ax, c) {
  const part = (keepLow) => {
    const polys = [];
    for (const p of s.polys) {
      const pts = clipPts(p.pts, ax, c, keepLow);
      if (pts.length < 3) continue;
      const q = { ...p, pts };
      if (p.lines) { q.lines = p.lines.map((l) => clipSeg(l, ax, c, keepLow)).filter((l) => l && Math.hypot(l[1][0] - l[0][0], l[1][1] - l[0][1], l[1][2] - l[0][2]) > E); if (!q.lines.length) delete q.lines; }
      polys.push(q);
    }
    return polys.length ? { ...s, polys, bb: spanOf(polys.flatMap((p) => p.pts)) } : null;
  };
  return [part(true), part(false)].filter(Boolean);
}
export function splitShell(list, rooms) {
  const cuts = [];
  for (const a of rooms) for (const b of rooms) {
    if (b.x0 > a.x1 - E && b.x0 - a.x1 <= 0.6) { const lo = Math.max(a.y0, b.y0), hi = Math.min(a.y1, b.y1); if (hi > lo) cuts.push({ ax: 0, c: (a.x1 + b.x0) / 2, lo: lo - 0.3, hi: hi + 0.3 }); }
    if (b.y0 > a.y1 - E && b.y0 - a.y1 <= 0.6) { const lo = Math.max(a.x0, b.x0), hi = Math.min(a.x1, b.x1); if (hi > lo) cuts.push({ ax: 1, c: (a.y1 + b.y0) / 2, lo: lo - 0.3, hi: hi + 0.3 }); }
  }
  let out = list;
  for (const k of cuts) {
    const next = [];
    for (const s of out) {
      const b = s.bb, long = b && s.polys && !s.items && !s.cyl ? (k.ax === 0 ? (b[3] - b[0]) > 1.5 * (b[4] - b[1]) : (b[4] - b[1]) > 1.5 * (b[3] - b[0])) : false;
      const perp = b ? (k.ax === 0 ? [b[1], b[4]] : [b[0], b[3]]) : [0, 0];
      if (long && b[k.ax] + 0.05 < k.c && b[k.ax + 3] - 0.05 > k.c && perp[1] > k.lo && perp[0] < k.hi) next.push(...cutLeaf(s, k.ax, k.c)); else next.push(s);
    }
    out = next;
  }
  return out;
}

export function buildHouse(o = {}, mods = {}) {
  const { kind = "field", places = {}, state = {}, mode = "light", S = 32, focus = null, art = null, pre = "h" } = o;
  const step = clamp(Math.round(o.step || 5), 1, 5), view = (o.view || 0) & 3, st = STEPS[step - 1];
  const timeName = nameTime(o.time || "day"), night = timeName !== "day";
  const { W, D } = originOf(step), ctx = { view, W, D }, pj = project(step, view, S);
  const inside = KIND_INSIDE[kind] || KIND_INSIDE.field;
  const sc = buildRoom(st.id, { view, mode: "inside", things: false });
  const roomList = roomsOf(step), roomIds = roomList.map((r) => r.id), inStep = (id) => roomIds.includes(id);
  const defs = [], solids = [], ground = [], things = [], hitsRaw = [];

  /* ---- the walls that stand in this view, and what is clear on them ---- */
  const wallBoxes = sc.solids.filter((s) => s.polys && s.polys.length && s.bb[5] > 0.31 && Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - E).map((s) => s.bb);
  const stands = (x, y, z) => standingAt(wallBoxes, x, y, z);
  const wallPt = (rm, side, a, z) => (side === "N" ? [a, rm.y0 - 0.125, z] : side === "S" ? [a, rm.y1 + 0.125, z] : side === "W" ? [rm.x0 - 0.125, a, z] : [rm.x1 + 0.125, a, z]);
  const along = (rm, side) => (side === "N" || side === "S" ? [rm.x0, rm.x1] : [rm.y0, rm.y1]);
  const prefOf = (a, side) => (typeof a === "number" ? a : (side === "N" || side === "S" ? a.h : a.v) ?? 0);
  const clear = (rm, side, a0, a1, z0, z1) => {
    for (const a of [a0 + 0.02, (a0 + a1) / 2, a1 - 0.02]) for (const z of [z0 + 0.02, (z0 + z1) / 2, z1 - 0.02]) if (!stands(...wallPt(rm, side, a, z))) return false;
    return true;
  };
  /* a span is no good when a tall wall that paints in front of it hides more than a little of it (a wall of a
     neighbor room in this view); the boxes are compared on screen, rounded out, so this errs on the safe side */
  const hiddenBy = (bb) => {
    const tr = rbb({ bb }, view, W, D), pts = [];
    for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) pts.push(pj(x, y, z));
    const ax = pts.map((q) => q[0]), ay = pts.map((q) => q[1]), A = [Math.min(...ax), Math.min(...ay), Math.max(...ax), Math.max(...ay)];
    const area = (A[2] - A[0]) * (A[3] - A[1]) || 1;
    let cov = 0;
    for (const w of wallBoxes) {
      if (w[0] < bb[3] && bb[0] < w[3] && w[1] < bb[4] && bb[1] < w[4]) continue;
      const wr = rbb({ bb: w }, view, W, D);
      if (!screenOverlap(tr, wr) || !(sep(tr, wr) && !sep(wr, tr))) continue;
      const q = [];
      for (const x of [w[0], w[3]]) for (const y of [w[1], w[4]]) for (const z of [w[2], w[5]]) q.push(pj(x, y, z));
      const qx = q.map((t) => t[0]), qy = q.map((t) => t[1]);
      const ix = Math.min(A[2], Math.max(...qx)) - Math.max(A[0], Math.min(...qx)), iy = Math.min(A[3], Math.max(...qy)) - Math.max(A[1], Math.min(...qy));
      if (ix > 0 && iy > 0) cov += ix * iy;
    }
    return cov / area > 0.03;
  };
  const occ = new Map();
  const taken = (key, a0, a1, z0, z1) => (occ.get(key) || []).some((q) => a0 < q[1] + 0.04 && q[0] < a1 + 0.04 && z0 < q[3] + 0.04 && q[2] < z1 + 0.04);
  const claim = (rm, side, a0, a1, z0, z1) => { const k = `${rm.id}${side}`; if (!occ.has(k)) occ.set(k, []); occ.get(k).push([a0, a1, z0, z1]); };
  /* the nearest start to pref where [a0, a0 + w] is whole wall and nothing hangs there yet */
  function fit(rm, side, w, z0, z1, pref) {
    const [lo, hi] = along(rm, side), bot = lo + 0.1, top = hi - 0.1 - w;
    if (top < bot - E) return null;
    const p0 = clamp(pref, bot, top);
    for (let k = 0; k <= Math.round((hi - lo) / 0.05); k++) for (const sg of k ? [1, -1] : [1]) {
      const a0 = p0 + sg * k * 0.05;
      if (a0 < bot - E || a0 > top + E) continue;
      if (clear(rm, side, a0, a0 + w, z0, z1) && !taken(`${rm.id}${side}`, a0, a0 + w, z0, z1) && !hiddenBy(ghostWall(rm, side, a0, w, z0, z1, 0.05))) return a0;
    }
    return null;
  }

  /* ---- drawing helpers ---- */
  const dr = (spec, x, y, r, extra = {}) => spec.draw(x, y, r, { ...ctx, ...extra });
  const fp = (spec, r) => (r & 1 ? [spec.d, spec.w] : [spec.w, spec.d]);
  const FACE_FOR_BACK = { N: 0, S: 2, W: 3, E: 1 };
  const bbr = (b) => b.map(r2);

  /* a thing on the floor of a room: its footprint kept inside the room; a tall one comes to rest with its back to a wall it touches,
     and where that wall is cut in this view the back is cut down with it */
  function onFloor(spec, roomId, at, { back = null, z = 0, asGround = false } = {}) {
    const rm = roomRect(roomId), m = 0.06;
    const fitAt = (rr) => { const [fw, fd] = fp(spec, rr); return [clamp(at[0], rm.x0 + m, rm.x1 - m - fw), clamp(at[1], rm.y0 + m, rm.y1 - m - fd)]; };
    let r = back ? FACE_FOR_BACK[back] : 0, [x, y] = fitAt(r), side = back;
    if (!side && spec.h > 0.7) {
      const [fw, fd] = fp(spec, 0);
      const gaps = [["N", y - rm.y0], ["S", rm.y1 - (y + fd)], ["W", x - rm.x0], ["E", rm.x1 - (x + fw)]].filter(([, g]) => g < 0.2).sort((a, b) => a[1] - b[1]);
      side = gaps.length ? gaps[0][0] : null;
      if (side) { r = FACE_FOR_BACK[side]; [x, y] = fitAt(r); }
    }
    if (side) { const [fw, fd] = fp(spec, r); if (side === "N") y = rm.y0 + m; else if (side === "S") y = rm.y1 - m - fd; else if (side === "W") x = rm.x0 + m; else x = rm.x1 - m - fw; }
    let node = dr(spec, x, y, r, z ? { z } : {});
    if (FLOOR_THINGS[spec.id] === spec || spec.id === "floor-stove") node = resolve(node, view, W, D);
    const cut = !!(side && node.bb[5] > CUT_Z + 0.25 && exposed(side, view));
    if (cut) node = cutDown(node, CUT_Z) || node;
    (asGround || node.layer === "ground" ? ground : solids).push(node);
    return { node, side, at: [r2(x), r2(y)], cut };
  }

  /* a thing hung on a wall of a room: on the first side that stands in this view, moved along it to the nearest clear span.
     zBottom is where its lowest part hangs; for a thing hung by its top (lights), zTop is where the hook is. */
  function onWall(spec, roomId, sides, a0pref, { zBottom = null, zTop = null, window: isWin = false, extra = {} } = {}) {
    const rm = roomRect(roomId);
    let zLo, zHi, shift;
    if (isWin) { zLo = WIN_Z[0]; zHi = WIN_Z[1]; } else if (zTop !== null) {
      const top = spec.draw(0, 0, 0, { ...ctx, ...extra }).bb[5];
      shift = zTop - top; zHi = zTop; zLo = zTop - spec.h;
    } else { shift = spec.hang ? spec.hang : zBottom; zLo = shift; zHi = shift + spec.h; }
    for (const side of sides) {
      const w = spec.w, d = spec.d;
      let a0;
      if (isWin) { const wa = (WINDOWS[roomId] || {})[side]; if (wa === undefined || !stands(...wallPt(rm, side, wa + WIN_W / 2, 0.5))) continue; a0 = wa; }
      else { a0 = fit(rm, side, w, zLo, zHi, prefOf(a0pref, side)); if (a0 === null) continue; }
      let x, y, r;
      if (side === "N") { x = a0; y = rm.y0; r = 0; } else if (side === "S") { x = a0; y = rm.y1 - d; r = 2; } else if (side === "W") { x = rm.x0; y = a0; r = 3; } else { x = rm.x1 - d; y = a0; r = 1; }
      const node = dr(spec, x, y, r, { ...extra, ...(isWin ? {} : { z: shift }) });
      if (!isWin) claim(rm, side, a0, a0 + w, zLo, zHi);
      return { node, side, a0, z: zLo };
    }
    return null;
  }
  const ghostWall = (rm, side, a0, w, z0, z1, depth = 0.1) => (side === "N" ? [a0, rm.y0, z0, a0 + w, rm.y0 + depth, z1] : side === "S" ? [a0, rm.y1 - depth, z0, a0 + w, rm.y1, z1]
    : side === "W" ? [rm.x0, a0, z0, rm.x0 + depth, a0 + w, z1] : [rm.x1 - depth, a0, z0, rm.x1, a0 + w, z1]);
  const ghostFloor = (rm, at, w, d, h) => { const x = clamp(at[0], rm.x0 + 0.06, rm.x1 - 0.06 - w), y = clamp(at[1], rm.y0 + 0.06, rm.y1 - 0.06 - d); return [x, y, 0, x + w, y + d, h]; };

  /* a place: its thing drawn (node) or only its hit area (ghost, a world box) */
  function note(place, roomId, id, node, ghost, meta = {}) {
    hitsRaw.push({ place, room: roomId, thing: id || null, bb: node ? node.bb : ghost });
    if (id || node) things.push({ place, id: id || null, role: "thing", room: roomId, bb: bbr(node ? node.bb : ghost), shown: !!node, ...meta });
  }
  const fixed = (place, id, roomId, node, surface, meta = {}) => things.push({ place, id, role: "fixed", room: roomId, bb: bbr(node.bb), shown: true, surface, ...meta });

  /* ---- the shell: the wallpaper, the flooring and the panes' sky ---- */
  const wall = places.wallpaper && step > 1 ? places.wallpaper : inside.wall;
  const floorId = places.flooring || inside.floor;
  const sunk = (svg) => { const v = sinkVars(palette(svg), timeName, mode); return v ? `<g style="${v}">${svg}</g>` : svg; };
  if (wall && !st.tent) defs.push(sunk(finishScene(sc, { view, S, wall, pre: `${pre}w` })));
  if (floorId) {
    const fl = finisher({ view, S, W, D, pre: `${pre}f` });
    for (const s of sc.floor) {
      if (!s.polys || !s.polys.some((p) => p.n[2] === 1 && p.mat != null)) continue;
      const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2;
      if (!roomList.some((r) => cx > r.x0 && cx < r.x1 && cy > r.y0 && cy < r.y1)) continue;
      for (const p of s.polys) if (p.n[2] === 1 && p.mat != null) { const u = fl.fill(floorId, "f", false, [s.bb[0], s.bb[1]]); p.mat = [u, u, u]; delete p.lines; delete p.lineMat; }
    }
    defs.push(sunk(fl.defs()));
  }
  const sky = skyAt(dateOf(o.time || "day"));
  for (const s of [...sc.solids, ...sc.back]) for (const p of s.polys || []) if (Array.isArray(p.mat) && p.mat[1] === "var(--q-pane)" && !p.ao) p.mat = [`url(#${pre}sky)`, `url(#${pre}sky)`, `url(#${pre}sky)`];
  defs.push(`<defs><linearGradient id="${pre}sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" style="stop-color:var(--hs-sky-top)"/><stop offset="1" style="stop-color:var(--hs-sky-bot)"/></linearGradient></defs>`);
  const varList = [`--hs-sky-top:${sky.top};--hs-sky-bot:${sky.low}`, sinkVars(ROOM_TOKENS, timeName, mode)].filter(Boolean);
  /* What a loaded module's drawing may carry besides its solids: vars (a style string for the svg, such as the keyboard's
     colors), defs (markup for the svg's defs) and sprite (a flat picture laid in depth order, see the render below). */
  const sprites = [];
  const adopt = (n) => {
    if (!n) return null;
    /* a drawing may be one solid, or a list of them (the keyboard's mat, glow, board, rest and cable, each ordered with
       the desk on its own, as the art's scene does); the list stands for its box */
    const list = Array.isArray(n) ? n : [n];
    if (!list.length) return null;
    solids.push(...list);
    if (n.vars) varList.push(n.vars);
    if (n.defs) defs.push(n.defs);
    if (n.sprite) sprites.push(n.sprite);
    if (!Array.isArray(n)) return n;
    return { bb: [0, 1, 2].map((i) => Math.min(...list.map((q) => q.bb[i]))).concat([3, 4, 5].map((i) => Math.max(...list.map((q) => q.bb[i])))) };
  };

  /* ---- the desk, its lamp, the practice on it ---- */
  const deskA = anchorOf("desk", step), org = deskA.at, deskRoom = deskA.room, lampOn = night && !!state.lamp;
  const spot = (name) => [org[0] + DESK_SPOTS[name][0], org[1] + DESK_SPOTS[name][1]];
  const lightId = places.light || null, lightFam = lightId ? familyOf(lightId, "light") : null;
  const nTroph = clamp(Math.round(state.trophies || 0), 0, st.trophies ?? 8);
  if (step === 1) {
    const crate = place(THINGS.desk.build({}), 0, 2.4, 1.2, org[0], org[1]);
    solids.push(crate); fixed("desk", null, "tent", crate, "floor");
    if (nTroph > 0) { const cup = cupSolid(org[0] + 1.75, org[1] + 0.95, 0.6, 0.9, {}); cup.shadow = true; solids.push(cup); things.push({ place: "shelf", id: "trophy", role: "practice", room: "tent", bb: bbr(cup.bb), shown: true, surface: "desk" }); }
  } else {
    const desk = dr(HERO.desk, org[0], org[1], 0, { lamp: false, keyboard: false, thing: false, ...(lightFam === "desk" ? { book: false } : {}) });
    solids.push(desk); fixed("desk", null, "main", desk, "floor");
    if (step >= 3) {
      const [lx, ly] = spot("lamp"), lamp = SWITCH_THINGS["desk-lamp"].draw(lx, ly, 0, { ...ctx, on: lampOn, z: DESK_SURFACE });
      solids.push(lamp); fixed(null, "desk-lamp", "main", lamp, "desk"); things.at(-1).lit = lampOn;
    }
  }
  const onDesk = (spec, name, extra = {}) => { const [x, y] = spot(name); return dr(spec, x, y, 0, { z: DESK_SURFACE, ...extra }); };
  {
    const id = places.desk || null, spec = id ? SPECS[id] : null;
    if (spec) { const n = onDesk(spec, "thing"); solids.push(n); note("desk", deskRoom, id, n, null, { surface: "desk", anchor: { room: deskRoom, spot: "thing" } }); }
    else { const [gx, gy] = spot("thing"); note("desk", deskRoom, null, null, [gx, gy, DESK_SURFACE, gx + 0.45, gy + 0.4, DESK_SURFACE + 0.3]); }
  }
  /* the keyboard: only its hit area until the caller hands in the keyboards (mods.keyboards.draw(at) returns a drawing) */
  if (openAt("keyboard", step)) {
    const k = DESK_SPOTS.keyboard, ghost = [org[0] + k[0], org[1] + k[1], DESK_SURFACE, org[0] + k[2], org[1] + k[3], DESK_SURFACE + 0.14];
    let n = null;
    if (mods.keyboards && typeof mods.keyboards.draw === "function") n = adopt(mods.keyboards.draw({ x: ghost[0], y: ghost[1], z: DESK_SURFACE, view, ...ctx, S, mode, time: timeName, keyboard: o.keyboard || places.keyboard || null }));
    note("keyboard", deskRoom, places.keyboard || null, n, ghost, { surface: "desk", anchor: { room: deskRoom, spot: "keyboard" } });
  }

  /* ---- the art: the main room's centerpiece (the owner, December 7, 2026), from the Hut ----------------------------------
     A frame two squares wide and 1.4 tall on the main room's north wall over the desk, with a picture light, drawn in 3D
     (art/quarters/iso/centerpiece.mjs). Its span is claimed first, so the shelf, the light and the rest move to free wall.
     The art itself (an image on the wall's plane, and at dusk and night the shade and the light's wash) is SVG laid in the
     frame's place in the depth order: two empty patches stand for it, one in the box of the wall (before the frame, so the
     frame's lip lies over the picture) and one in front of the frame (the wash), and each becomes its picture below,
     as the pet's does. Where the north wall is the cut near wall (views 1 and 2), nothing is drawn and the place keeps
     its hit area. */
  if (openAt("art", step)) {
    const a = anchorOf("art", step), rm = roomRect(a.room), hasArt = art && Array.isArray(art.pieces) && art.pieces.length;
    const spec = centerSpec(hasArt ? art.frame : undefined), z0 = a.z, z1 = a.z + spec.h;
    const ok = clear(rm, "N", a.a0, a.a0 + spec.w, z0, z1) && !hiddenBy(ghostWall(rm, "N", a.a0, spec.w, z0, z1, 0.05));
    claim(rm, "N", a.a0, a.a0 + spec.w, z0, z1);
    if (ok && hasArt) {
      const node = dr(spec, a.a0, rm.y0, 0, { z: a.z, on: night });
      const cp = artSvg({ pj, pre, frame: spec.frame, a0: a.a0, z: a.z, y0: rm.y0, pieces: art.pieces, night });
      const marker = (id, y, svg, h) => {
        const m = `var(--${id})`, X0 = a.a0, X1 = a.a0 + spec.w, Z0 = a.z, Z1 = a.z + CENTER.h;
        const lf = leaf([{ pts: [[X0, y, Z0], [X1, y, Z0], [X1, y, Z1], [X0, y, Z1]], n: [0, 1, 0], mat: [m, m, m], glow: true }], { id });
        lf.bb = [X0, rm.y0 + h, Z0, X1, rm.y0 + h, Z1];
        solids.push(lf);
        varList.push(`--${id}:rgba(0,0,0,0)`);
        sprites.push({ mark: id, at: [0, 0, 0], svg });
      };
      solids.push(node);
      marker("hs-art-under", rm.y0 + 0.02, () => `<g data-q-item="${spec.frame}" data-q-place="art" data-art-frame="${spec.frame}">${cp.under}</g>`, 0);
      if (cp.over) { marker("hs-art-over", rm.y0 + 0.02, () => cp.over, spec.d); defs.push(`<defs><filter id="${pre}b2" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="${r1(0.07 * S)}"/></filter></defs>`); }
      note("art", a.room, "art", node, null, { surface: "wall", side: "N", anchor: { room: a.room, side: "N", a0: r1(a.a0), z: r1(a.z) } });
    } else note("art", a.room, hasArt ? "art" : null, null, ghostWall(rm, "N", a.a0, spec.w, z0, z0 + CENTER.h, 0.05), { surface: "wall", anchor: { room: a.room, side: "N" } });
  }

  /* ---- light ---- */
  {
    const a = anchorsOf("light", step)[0], spec = lightId ? SPECS[lightId] : null;
    if (spec && lightFam === "desk") { const n = onDesk(spec, "book", { on: night }); solids.push(n); note("light", deskRoom, lightId, n, null, { surface: "desk", anchor: { room: deskRoom, spot: "book" } }); }
    else if (spec && a.free) {
      const top = spec.draw(0, 0, 0, ctx).bb[5], n = dr(spec, a.free[0] - spec.w / 2, a.free[1] - spec.d / 2, 0, { on: night, z: a.z - top });
      solids.push(n); note("light", "tent", lightId, n, null, { surface: "air", anchor: { room: "tent", at: a.free, z: a.z } });
    } else if (spec) {
      let hung = null, ha = a;
      for (const c of anchorsOf("light", step)) if (!hung && c.sides) { hung = onWall(spec, c.room, c.sides, c.a0, { zTop: c.z, extra: { on: night } }); ha = c; }
      if (hung) { solids.push(hung.node); note("light", ha.room, lightId, hung.node, null, { surface: "wall", side: hung.side, anchor: { room: ha.room, side: hung.side, a0: r1(hung.a0), z: r1(hung.z) } }); }
      else note("light", a.room, lightId, null, ghostWall(roomRect(a.room), a.sides[0], prefOf(a.a0, a.sides[0]), spec.w, a.z - spec.h, a.z), { surface: "wall", side: a.sides[0], anchor: { room: a.room, side: a.sides[0] } });
    } else if (a.free) note("light", "tent", null, null, [a.free[0] - 0.25, a.free[1] - 0.25, a.z - 0.5, a.free[0] + 0.25, a.free[1] + 0.25, a.z]);
    else note("light", a.room, null, null, ghostWall(roomRect(a.room), a.sides[0], prefOf(a.a0, a.sides[0]), 0.5, a.z - 0.7, a.z));
  }

  /* ---- shelf and its trophies (from the Hut) ---- */
  if (openAt("shelf", step)) {
    let a = anchorsOf("shelf", step)[0];
    const id = places.shelf || null, spec = id ? SPECS[id] : HERO.shelfBamboo, set = KINDS_ROW.slice(0, Math.min(3, nTroph));
    let hung = null;
    for (const c of anchorsOf("shelf", step)) if (!hung) { hung = onWall(spec, c.room, c.sides, c.a0, { zBottom: c.z, extra: { set } }); if (hung) a = c; }
    const rm = roomRect(a.room);
    if (hung) {
      solids.push(hung.node);
      note("shelf", a.room, id, hung.node, null, { surface: "wall", side: hung.side, anchor: { room: a.room, side: hung.side, a0: r1(hung.a0), z: r1(hung.z) } });
      if (nTroph > 3) {
        const pl = plankSpec(nTroph - 3), p = onWall(pl, a.room, [hung.side, ...a.sides.filter((s) => s !== hung.side)], hung.a0 + spec.w + 0.12, { zBottom: a.z });
        if (p) { solids.push(p.node); things.push({ place: "shelf", id: "plank", role: "practice", room: a.room, bb: bbr(p.node.bb), shown: true, surface: "wall", side: p.side }); }
      }
    } else note("shelf", a.room, id, null, ghostWall(rm, a.sides[0], prefOf(a.a0, a.sides[0]), spec.w, a.z, a.z + spec.h), { surface: "wall", side: a.sides[0], anchor: { room: a.room, side: a.sides[0] } });
  }

  /* ---- wall, window ---- */
  if (openAt("wall", step)) {
    let a = anchorsOf("wall", step)[0];
    const id = places.wall || null, spec = id ? SPECS[id] : null;
    let hung = null;
    if (spec) for (const c of anchorsOf("wall", step)) if (!hung) { hung = onWall(spec, c.room, c.sides, c.a0, {}); if (hung) a = c; }
    const rm = roomRect(a.room);
    if (hung) { solids.push(hung.node); note("wall", a.room, id, hung.node, null, { surface: "wall", side: hung.side, anchor: { room: a.room, side: hung.side, a0: r1(hung.a0), z: r1(hung.z) } }); }
    else note("wall", a.room, id, null, ghostWall(rm, a.sides[0], prefOf(a.a0, a.sides[0]), spec ? spec.w : 1, 1.2, 2.2), { surface: "wall", side: a.sides[0], anchor: { room: a.room, side: a.sides[0] } });
  }
  if (openAt("window", step)) {
    const a = anchorOf("window", step), id = places.window || null, spec = id ? SPECS[id] : null, rm = roomRect(a.room);
    const hung = spec ? onWall(spec, a.room, a.sides, a.a0, { window: true }) : null;
    if (hung) { solids.push(hung.node); note("window", a.room, id, hung.node, null, { surface: "wall", side: hung.side, anchor: { room: a.room, side: hung.side, a0: r1(hung.a0) } }); }
    else {
      const side = a.sides.find((s) => stands(...wallPt(rm, s, WINDOWS[a.room][s] + WIN_W / 2, 0.5))) || a.sides[0];
      note("window", a.room, id, null, ghostWall(rm, side, WINDOWS[a.room][side], WIN_W, WIN_Z[0], WIN_Z[1], 0.16), { surface: "wall", side, anchor: { room: a.room, side } });
    }
  }

  /* ---- the library: the bookcase (as many shelves as the books need) and the place's thing ---- */
  {
    const a = anchorOf("library", step), rm = roomRect(a.room), books = Math.max(0, Math.round(state.books || 0));
    const shelves = clamp(Math.ceil(books / 7), 1, 4);
    let case_;
    if (step === 1) case_ = lowBookcase(a.at[0], a.at[1], 3);
    else case_ = dr(THINGS.bookcase, a.at[0], a.at[1], FACE_FOR_BACK[a.back], { shelves, h: r2(0.22 + 0.62 * shelves) });
    const cut = exposed(a.back, view) && case_.bb[5] > CUT_Z + 0.25;
    if (cut) case_ = cutDown(case_, CUT_Z) || case_;
    solids.push(case_); fixed("library", "bookcase", a.room, case_, "floor", { side: a.back, cut });
    if (openAt("library", step)) {
      const id = places.library || null, spec = id ? SPECS[id] : null, fam = id ? familyOf(id, "library") : null;
      if (spec && fam === "desk") { // bookends and the like stand on top of the bookcase
        const [cx, cy] = [(case_.bb[0] + case_.bb[3]) / 2, (case_.bb[1] + case_.bb[4]) / 2], top = (cut ? CUT_Z : case_.bb[5]);
        const n = dr(spec, cx - spec.w / 2, cy - spec.d / 2, 0, { z: top }); solids.push(n); note("library", a.room, id, n, null, { surface: "bookcase", anchor: { room: a.room, spot: "top" } });
      } else {
        const at = a.thing || [1.0, 0.5], g = spec || HERO.library;
        if (spec) { const r = onFloor(spec, a.room, at, a.thing ? { back: a.back === "N" ? "N" : a.back === "W" ? null : null } : {}); note("library", a.room, id, r.node, null, { surface: "floor", side: r.side, cut: r.cut, anchor: { room: a.room, at: r.at } }); }
        else note("library", a.room, null, null, ghostFloor(rm, at, g.w, g.d, g.h), { surface: "floor" });
      }
    }
  }

  /* ---- floor, pet, and the rug in your band color (from the Bungalow) ---- */
  {
    const a = anchorOf("floor", step), id = places.floor || null, spec = id ? SPECS[id] : null;
    if (spec) { const r = onFloor(spec, a.room, a.at); note("floor", a.room, id, r.node, null, { surface: "floor", side: r.side, cut: r.cut, anchor: { room: a.room, at: r.at } }); }
    else note("floor", a.room, null, null, ghostFloor(roomRect(a.room), a.at, 1.0, 1.0, 0.4));
  }
  {
    const a = anchorOf("pet", step), id = places.pet || null, spec = id ? SPECS[id] : null, rm = roomRect(a.room);
    if (spec) { const r = onFloor(spec, a.room, a.at); note("pet", a.room, id, r.node, null, { surface: "floor", side: r.side, cut: r.cut, anchor: { room: a.room, at: r.at } }); }
    else if (id && mods.pets && typeof mods.pets.draw === "function") {
      const n = adopt(mods.pets.draw({ id, at: a.at, room: rm, view, ...ctx, S, mode, time: timeName, pet: o.pet || null }));
      note("pet", a.room, id, n || null, ghostFloor(rm, a.at, 1.0, 1.0, 0.5), { surface: "floor", anchor: { room: a.room, at: a.at } });
    } else note("pet", a.room, id, null, ghostFloor(rm, a.at, 1.0, 1.0, 0.5), { surface: "floor", anchor: { room: a.room, at: a.at } });
  }
  if (step >= 3) {
    const band = state.band && FLOOR_THINGS[`floor-rug-${state.band}`] ? state.band : "teal", spec = FLOOR_THINGS[`floor-rug-${band}`];
    if (spec) { const r = onFloor(spec, "main", [1.3, 1.55], { asGround: true }); things.push({ place: null, id: spec.id, role: "fixed", room: "main", bb: bbr(r.node.bb), shown: true, surface: "floor" }); }
  }

  /* ---- 2D drawings laid on a wall: the picture, the calendar, the mission card and the bests ---- */
  let nPat = 0;
  function onWall2D(tag, content, tw, th, wdt, pref, roomOrder = WALL2D, zBottom = 1.5) {
    if (!content) return null;
    const hgt = wdt * th / tw;
    for (const [roomId, sides] of roomOrder) {
      if (!inStep(roomId)) continue;
      const rm = roomRect(roomId);
      for (const side of sides) {
        const a0 = fit(rm, side, wdt, zBottom, zBottom + hgt, prefOf(pref, side));
        if (a0 === null) continue;
        claim(rm, side, a0, a0 + wdt, zBottom, zBottom + hgt);
        const axis = side === "N" || side === "S" ? "x" : "y", cw = side === "N" ? rm.y0 + 0.012 : side === "S" ? rm.y1 - 0.012 : side === "W" ? rm.x0 + 0.012 : rm.x1 - 0.012;
        const P0 = axis === "x" ? [a0, cw] : [cw, a0], P1 = axis === "x" ? [a0 + wdt, cw] : [cw, a0 + wdt];
        const left = pj(P0[0], P0[1], 3)[0] <= pj(P1[0], P1[1], 3)[0] ? P0 : P1;
        const M = planeMatrix(axis, view, S, W, D, left), k = wdt / tw, pid = `${pre}p${nPat++}`;
        const mat = [`url(#${pid})`, `url(#${pid})`, `url(#${pid})`];
        defs.push(`<defs><pattern id="${pid}" width="${tw}" height="${th}" patternUnits="userSpaceOnUse" patternTransform="matrix(${[M[0] * k, M[1] * k, 0, S * k, M[4], M[5] + S * (3 - (zBottom + hgt))].map((v) => Math.round(v * 1000) / 1000).join(" ")})"><g>${noHex(content)}</g></pattern></defs>`);
        const z0 = zBottom, z1 = zBottom + hgt;
        const pts = axis === "x" ? [[a0, cw, z0], [a0 + wdt, cw, z0], [a0 + wdt, cw, z1], [a0, cw, z1]] : [[cw, a0, z0], [cw, a0 + wdt, z0], [cw, a0 + wdt, z1], [cw, a0, z1]];
        const n = side === "N" ? [0, 1, 0] : side === "S" ? [0, -1, 0] : side === "W" ? [1, 0, 0] : [-1, 0, 0];
        const lf = leaf([{ pts, n, mat }], { id: tag });
        solids.push(lf);
        things.push({ place: tag === "art" ? "art" : null, id: tag, role: tag === "art" ? "thing" : "practice", room: roomId, bb: bbr(lf.bb), shown: true, surface: "wall", side });
        return { bb: lf.bb, room: roomId, side, a0 };
      }
    }
    return null;
  }
  const frameTile = (inner) => `<g>${sh(rect(0, 0, 42, 46, 2), "woodDark", { lo: [2, 2], hi: [1.2, 1.2] })}<path d="${rect(4.5, 4.5, 33, 37)}" fill="var(--q-paper)"/>${inner}</g>`;
  if (step >= 2) {
    onWall2D("picture", frameTile(`<g transform="translate(-128.5 -62)">${state.picture != null ? state.picture : markAt(133, 66, 32)}</g>`), 42, 46, 0.62, 4.1);
    if (state.calendar) onWall2D("calendar", calendarArt(state.calendar), TILE, TILE, TILE_W, 4.6);
    if (step >= 3 && state.mission) onWall2D("mission", missionArt(state.mission), TILE, TILE, TILE_W, 4.9);
    const free = Math.max(0, (BEST_CAP[step] || 0) - nTroph);
    (state.bests || []).slice(0, free).forEach((b, i) => onWall2D(`best-${i}`, bestArt(b), TILE, TILE, 0.5, 0.2 + i * 0.5));
  }

  /* ---- wallpaper and flooring: a patch of each, for the hit areas, placed where no other hit area has its center ---- */
  const ctr = (bb) => { const [x0, y0, x1, y1] = screenBox(step, view, S, bb); return [(x0 + x1) / 2, (y0 + y1) / 2]; };
  /* a patch also keeps off the Art place's frame, which is large: its hit area would lie under the patch's */
  const artBox = (hitsRaw.find((h) => h.place === "art" && h.thing) || {}).bb;
  const offArt = (bb) => { if (!artBox) return true; const a = screenBox(step, view, S, artBox), b = screenBox(step, view, S, bb); return b[2] <= a[0] || b[0] >= a[2] || b[3] <= a[1] || b[1] >= a[3]; };
  const free = (bb) => { const c = ctr(bb); return offArt(bb) && hitsRaw.every((h) => { const d = ctr(h.bb); return Math.hypot(c[0] - d[0], c[1] - d[1]) >= 12; }); };
  if (openAt("wallpaper", step)) {
    let g = null;
    for (const f of [0.25, 0.5, 0.75, 0.1]) for (const r of roomList) for (const side of ["N", "W", "S", "E"]) {
      if (g) break;
      const [lo, hi] = along(r, side);
      if (hi - lo < 1.5) continue;
      const a0 = lo + (hi - lo) * f, bb = ghostWall(r, side, a0, 0.9, 0.9, 1.9, 0.05);
      if (clear(r, side, a0, a0 + 0.9, 0.9, 1.9) && free(bb)) g = { r, bb };
    }
    if (!g) { const r = roomList[0]; g = { r, bb: ghostWall(r, "N", r.x0 + 1, 0.9, 0.9, 1.9, 0.05) }; }
    hitsRaw.push({ place: "wallpaper", room: g.r.id, thing: places.wallpaper || null, bb: g.bb });
  }
  {
    let g = null;
    for (const r of roomList) for (const fx of [0.1, 0.4, 0.7]) for (const fy of [0.1, 0.5, 0.8]) {
      if (g) break;
      const x = r.x0 + (r.x1 - r.x0) * fx, y = r.y0 + (r.y1 - r.y0) * fy, bb = [x, y, 0, x + 0.8, y + 0.7, 0.02];
      if (free(bb)) g = { r, bb };
    }
    if (!g) { const r = roomList[0]; g = { r, bb: [r.x0 + 0.3, r.y0 + 0.3, 0, r.x0 + 1.1, r.y0 + 1.0, 0.02] }; }
    hitsRaw.push({ place: "flooring", room: g.r.id, thing: places.flooring || null, bb: g.bb });
  }

  /* ---- draw ---- */
  const scene = { W, D, floor: sc.floor, back: sc.back, ground: [...sc.ground, ...ground], solids: [...(st.tent ? sc.solids : splitShell(sc.solids, roomList)), ...solids] };
  /* the room a solid stands in, by the center of its box on the plan; a thing out beyond every room (the courtyard's lawn)
     belongs to none, so the focus never dims it */
  const roomAtBb = (b) => {
    const cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2;
    let best = null, d0 = 0.6;
    for (const r of roomList) { const d = Math.hypot(Math.max(r.x0 - cx, 0, cx - r.x1), Math.max(r.y0 - cy, 0, cy - r.y1)); if (d < d0 - 1e-9) { d0 = d; best = r.id; } }
    return best;
  };
  const rn = render(scene, { view, S }, { roomOf: roomAtBb });
  const wrap = (rn.svg.match(/<g stroke="[^"]*" stroke-width="[^"]*" stroke-linejoin="round">/) || ['<g stroke="var(--vb-line)" stroke-linejoin="round">'])[0];
  let lit = rn.body.replace(/<path d="([^"]*)" fill="var\(--(q-lamp-pool|vb-glow)\)"/g, '<path class="pool" d="$1" fill="var(--$2)"');
  /* A sprite (the pet) is a flat picture, which the kit cannot draw. Its drawing leaves an empty path of its own in the
     solids, so the kit puts it in depth order; here the path becomes the picture. The kit draws a thing inside a group that
     outlines it, so the group closes before the picture and opens again after it, and the picture keeps its own outline. */
  for (const sp of sprites) {
    const mark = new RegExp(`<path d="[^"]*" fill="var\\(--${sp.mark}\\)" stroke="none"/>`);
    const m = mark.exec(lit);
    if (!m) continue;
    const open = lit.slice(0, m.index).match(/(?:<g filter="url\(#qol[^"]*\)">)(?:<g filter="url\(#qrim\)">)?(?![\s\S]*<g filter)/);
    const tag = open && !/<\/g>/.test(lit.slice(open.index + open[0].length, m.index)) ? open[0] : null;
    const [px, py] = pj(...sp.at), flat = sp.svg(px, py);
    lit = lit.slice(0, m.index) + (tag ? `${"</g>".repeat(tag.match(/<g /g).length)}${flat}${tag}` : flat) + lit.slice(m.index + m[0].length);
  }
  /* a group the picture left with nothing in it goes */
  if (sprites.length) lit = lit.replace(/(<g filter="url\(#qol[^"]*\)">)(<g filter="url\(#qrim\)">)?(<\/g>)+/g, (m0) => ((m0.match(/<g /g) || []).length === (m0.match(/<\/g>/g) || []).length ? "" : m0));
  const body = `${defs.join("")}${wrap}${lit}</g>`;
  const viewBox = houseFrame(step, view, S), frames = roomFrames(step, view, S, STAGE_ASPECT);
  const css = `${STATE_CSS}${FOCUS_CSS}`;
  const cls = ["hs", `t-${timeName}`, `m-${mode}`, focus ? "focus" : ""].filter(Boolean).join(" ");
  const vars = varList.join(";");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" class="${cls}" viewBox="${viewBox.join(" ")}" width="${viewBox[2]}" height="${viewBox[3]}" style="${vars}"><style>${css}</style>${body}</svg>`;

  /* ---- hit areas: one for each open place, in reading order ---- */
  const vx = viewBox[0], vy = viewBox[1], vx1 = vx + viewBox[2], vy1 = vy + viewBox[3];
  const order = new Map(roomIds.map((id, i) => [id, i]));
  const hits = hitsRaw.map((h) => {
    const [x0, y0, x1, y1] = screenBox(step, view, S, h.bb);
    const cx0 = clamp(x0, vx, vx1 - 1), cy0 = clamp(y0, vy, vy1 - 1), cx1 = clamp(x1, cx0 + 1, vx1), cy1 = clamp(y1, cy0 + 1, vy1);
    const cs = [];
    for (const x of [h.bb[0], h.bb[3]]) for (const y of [h.bb[1], h.bb[4]]) for (const z of [h.bb[2], h.bb[5]]) cs.push(pj(x, y, z).map((v) => r1(v)));
    return { place: h.place, room: h.room, thing: h.thing, x: r1(cx0), y: r1(cy0), w: r1(cx1 - cx0), h: r1(cy1 - cy0), pts: hull(cs) };
  }).sort((a, b) => (order.get(a.room) - order.get(b.room)) || ((a.y + a.h / 2) - (b.y + b.h / 2)) || ((a.x + a.w / 2) - (b.x + b.w / 2)));

  return {
    svg, body, defs: defs.join(""), viewBox, vars, css,
    rooms: roomList.map((r) => ({ id: r.id, name: r.name, frame: frames[r.id] })),
    hits, things, elements: countEls(body), bytes: svg.length, step, view, time: timeName,
  };
}
