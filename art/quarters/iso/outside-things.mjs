/* The fifteen things a person can place outside Field quarters, drawn for the isometric outside (the Tent, the Hut, the
   Bungalow and the Lodge, scene/outside.mjs, steps 1 to 4, and Field headquarters, scene-hq/outside-hq.mjs, step 5). Owner's go-ahead: December 7, 2026.

     Door   door-plank, door-arch, door-beads, door-bell
     Roof   roof-vane, roof-gorilla, roof-solar, roof-dish, roof-birdhouse
     Yard   yard-firering, yard-mailbox, yard-bike, yard-barrel, yard-swing, yard-sign

   Most are the drawings the rooms and the boards already have, set in a new place:
     the plank and arched doors and the bead curtain are hero.mjs's doors, fitted to the outside's doorway;
     the ship's bell is hero.mjs's bell, on the east wall beside the door;
     the arrow vane, the birdhouse and the dish are things-gap.mjs's, on a ridge saddle or a slope foot;
     the six yard things are things-gap.mjs's (the rain barrel's downpipe now runs up to the eave).
   Drawn new here: the ridge saddle and the slope foot they stand on; the solar panel, laid flat on the slope
   (things-gap.mjs draws it on a frame for a flat roof); and the gorilla weather vane's plate, which is the master
   mark's own head cut from iron (../kit.mjs markCut, as the site's flat drawing of this thing does), set in the
   vane's own plane. things-gap.mjs's iron gorilla with its own outline is not used: the vane follows the mark.

   draw(id, o) returns the solid. Placed things are added to an outside by outsideThings(kind, things, ctx): door
   things on the door's leaf or frame, roof things on the main roof's ridge or its south slope, yard things on a
   free cell of the front lawn. Each comes back as a node the outside sorts with the house, the fence and the
   plants. Its faces are drawn at build time with the headquarters' drawer (hq-lib.mjs drawThing: faces that share a
   paint are one path), so the outside's own painter only places it. With no things placed the outsides add
   nothing and draw what they drew before.

   Time and theme: every color is a token, so day, dusk and night, light and dark, come from the scene's tokens and
   classes (the fire ring's glow carries "not-day"). Seasons: in winter the faces that look up carry snow.

   World: x east, y south, z up; one unit a floor square. The main room is x 0..5, y 0..4 at both steps. */

import { box, cyl, group, place, rotVec, P, toneOf, roofWing, render } from "./kit.mjs";
import { markCut, loadMark } from "../kit.mjs";
import { GAP_THINGS, VANE_HEADINGS } from "./things-gap.mjs";
import { HERO } from "./hero.mjs";
import { prismXZ, prismYZ, xf, turnZ, rod, tri, flat } from "./things-lib.mjs";
import { leafFrame } from "./scene-hq/doors.mjs";
import { drawThing as hqDraw } from "./scene-hq/hq-lib.mjs";

export const PLACES = {
  door: ["door-plank", "door-arch", "door-beads", "door-bell"],
  roof: ["roof-vane", "roof-gorilla", "roof-solar", "roof-dish", "roof-birdhouse"],
  yard: ["yard-firering", "yard-mailbox", "yard-bike", "yard-barrel", "yard-swing", "yard-sign"],
};
export const OUTSIDE_THING_IDS = Object.values(PLACES).flat();
export const PLACE_OF = Object.fromEntries(Object.entries(PLACES).flatMap(([p, ids]) => ids.map((id) => [id, p])));
/* The gorilla vane cuts the master mark; in the art the mark loads once (on the site it is already there). */
export const ready = () => loadMark();

/* ---- the anchors ---------------------------------------------------------------------------------------
   Each outside's door, roof and yard places, in the outside's own world.
   roof: the main room's roof wing (room.mjs houseRoofs; roofWing in kit.mjs): eaves at the wall top, 3.03, a
     ridge 1.428 high, 0.12 of roof thickness. Bungalow: the wing spans y -0.55 to 4.55, so the ridge is at y 2.0;
     headquarters: the trophy hall shortens it to y 4.125, so the ridge is at y 1.7875. The top of a slope at
     plan y is zr - k * |y - ridgeY|. Ridge things stand on a saddle at x; slope things on the south slope (the
     one the camera sees), their upper edge at y.
   door: the way in, in the east wall (outer face x 5.25). Bungalow: the opening is y 0.7 to 1.7 (room.mjs); the
     leaf stands near the wall's outer face (q, across the wall), drawn after the house, in front of the dark of
     the doorway. Headquarters: the opening is widened to y 0.5 to 1.75 (hq-lib DOORS "in"); the door thing
     takes the place of the leaf in the six door frames the page shows (outside-hq.mjs doorFrames), so it opens
     as the plain door did. The bell hangs on the wall south of the door, under the porch light.
   yard: a free cell of the front lawn, between the path and the garden bed, or a cell that suits the thing (the
     mailbox by the gate; the barrel against the house, its pipe under the eave: at the Bungalow on the south wall
   (YARD_BUNGALOW), and at headquarters where the main roof and the hall's meet). Each is [x, y] of its footprint's
     middle and r, the quarter turns (kit.mjs place: the front faces +y, -x, -y, +x for r 0 to 3).
   sort: how the outside's painter orders it (kit.mjs order, by boxes): every thing is one node with its own box;
     "house" means the node's box sits inside the house's, so it is drawn after the house (it stands on the house
     and in front of what it stands on); "box" means the boxes alone order it with the fence, the plants and
     the garden. */
const ROOF = { z0: 3.03, h: 1.428, t: 0.12 };
const roofOf = (y0, y1) => { const ridgeY = (y0 + y1) / 2; return { ridgeY, zr: ROOF.z0 + ROOF.h + ROOF.t, k: ROOF.h / ((y1 - y0) / 2), eave: y1 }; };
/* the lawn north of the path, between the bush by the house and the pine by the gate: the one free part of the
   front lawn that no tree hides at the default view (the fruit tree hides the lawn by the garden at the Bungalow,
   the bird feeder at headquarters) */
const YARD_FRONT = {
  "yard-firering": { x: 7.35, y: -0.35, r: 0 },
  "yard-mailbox": { x: 9.05, y: 0.12, r: 0 },
  "yard-bike": { x: 7.3, y: -0.45, r: 0 },
  "yard-swing": { x: 7.0, y: -0.8, r: 0 },
  "yard-sign": { x: 7.6, y: -0.65, r: 0 },
};
/* the roof's places: on the ridge by the east gable, on the south slope west of them. At headquarters the
   chimney (on the north wall) rises behind the roof where x - y is about 1.3 on screen, so the slope things
   move west of it. */
/* Moved where nothing covers them at the default view (the site's quarters-items gate measures it): north of the path the
   tire swing and the signpost stood behind the flag's cloth (its pole is at 9.2, 2.4) and the pine by the gate, and at the
   Bungalow the barrel stood behind the bush at the house's north-east corner. At the Bungalow the swing and the signpost
   stand on the lawn west of the birch, in front of the big tree, and the barrel against the south wall between the
   birch and the bush, its pipe up to the south eave; at headquarters the swing and the signpost stand on the west lawn by
   the stump, clear of the way in, the path and the bell. */
const YARD_BUNGALOW = {
  "yard-swing": { x: -1.5, y: 6.1, r: 0 },
  "yard-sign": { x: -1.5, y: 6.1, r: 0 },
  "yard-barrel": { x: 2.0, y: 4.72, r: 0, pipe: [1.7, 4.33], elbow: [0, 1], eave: 3.03 },
};
const YARD_HQ = {
  "yard-swing": { x: -6.6, y: 7.9, r: 0 },
  "yard-sign": { x: -6.6, y: 7.9, r: 0 },
};
const ROOF_BUNGALOW = {
  "roof-vane": { at: "ridge", x: 4.1 },
  "roof-gorilla": { at: "ridge", x: 3.7 },
  "roof-birdhouse": { at: "ridge", x: 4.45 },
  "roof-solar": { at: "slope", x: 2.35, y: 2.45, w: 1.3, d: 0.95 },
  "roof-dish": { at: "slope", x: 4.1, y: 2.75 },
};
/* The Tent's roof: its canvas ridge is 3 high at y 2 and its slopes fall 1.5 for each square, so the south slope the
   camera sees is steep. Ridge things stand near the front gable; the solar panel and the dish sit west of the small
   window flap (x 2.4 to 3.3, y 3.0 to 3.4). */
const ROOF_TENT = {
  "roof-vane": { at: "ridge", x: 3.1 },
  "roof-gorilla": { at: "ridge", x: 3.0 },
  "roof-birdhouse": { at: "ridge", x: 3.2 },
  "roof-solar": { at: "slope", x: 0.45, y: 2.35, w: 1.3, d: 0.95 },
  "roof-dish": { at: "slope", x: 1.0, y: 2.5 },
};
/* The Lodge's yard: the swing and the signpost stand on the south lawn, east of the woodpile and in front of the
   birch, and the barrel on the main room's south wall as at the Bungalow. The Tent's: the barrel stands on the lawn south
   of the camp with a short stub of pipe (a tent has no eave), the swing and the signpost beyond it, to the east. */
const YARD_LODGE = {
  "yard-swing": { x: -0.3, y: 8.2, r: 0 },
  "yard-sign": { x: -0.3, y: 8.2, r: 0 },
  "yard-barrel": { x: 2.0, y: 4.72, r: 0, pipe: [1.7, 4.33], elbow: [0, 1], eave: 3.03 },
};
const YARD_TENT = {
  "yard-swing": { x: 7.4, y: 6.2, r: 0 },
  "yard-sign": { x: 7.4, y: 6.2, r: 0 },
  "yard-barrel": { x: 5.8, y: 5.7, r: 0, pipe: [5.6, 5.4], elbow: [0, 1], eave: 1.3 },
};
const ROOF_HQ = {
  "roof-vane": { at: "ridge", x: 4.3 },
  "roof-gorilla": { at: "ridge", x: 4.3 },
  "roof-birdhouse": { at: "ridge", x: 4.6 },
  "roof-solar": { at: "slope", x: 1.55, y: 2.4, w: 1.3, d: 0.95 },
  "roof-dish": { at: "slope", x: 2.35, y: 2.65 },
};
export const ANCHORS = {
  bungalow: {
    roof: { ...roofOf(-0.55, 4.55), things: ROOF_BUNGALOW, sort: "house" },
    door: { opening: { id: "in", x0: 5, x1: 5.25, y0: 0.7, y1: 1.7, into: [-1, 0], hinge: "hi" }, q: -0.09, frames: false, bell: { x: 5.25, y: 1.82, z: 0.62 }, sort: "house" },
    yard: { things: { ...YARD_FRONT, ...YARD_BUNGALOW }, sort: "box" },
  },
  /* the Hut and the Lodge: the Bungalow's main room, door, roof and yard (the main room is the same at all three) */
  hut: {
    roof: { ...roofOf(-0.55, 4.55), things: ROOF_BUNGALOW, sort: "house" },
    door: { opening: { id: "in", x0: 5, x1: 5.25, y0: 0.7, y1: 1.7, into: [-1, 0], hinge: "hi" }, q: -0.09, frames: false, bell: { x: 5.25, y: 1.82, z: 0.62 }, sort: "house" },
    yard: { things: { ...YARD_FRONT, ...YARD_BUNGALOW }, sort: "box" },
  },
  lodge: {
    roof: { ...roofOf(-0.55, 4.55), things: ROOF_BUNGALOW, sort: "house" },
    door: { opening: { id: "in", x0: 5, x1: 5.25, y0: 0.7, y1: 1.7, into: [-1, 0], hinge: "hi" }, q: -0.09, frames: false, bell: { x: 5.25, y: 1.82, z: 0.62 }, sort: "house" },
    yard: { things: { ...YARD_FRONT, ...YARD_LODGE }, sort: "box" },
  },
  /* the Tent: its door is the flap in the east gable (y 1.5 to 2.5, 2 high). The outside draws two door poles and a lintel
     pole round it, and the door things hang between them: the plank door and the arched door stand in the poles, the bead
     curtain hangs from the lintel, and the bell hangs from the south pole's side. The canvas has no eave: the ridge
     is 3 high at y 2, the slope 1.5 per square. */
  tent: {
    roof: { ridgeY: 2, zr: 3, k: 1.5, eave: 4, things: ROOF_TENT, sort: "house" },
    door: { opening: { id: "in", x0: 3.95, x1: 4.2, y0: 1.5, y1: 2.5, into: [-1, 0], hinge: "hi" }, q: -0.05, zTop: 1.95, frames: false, bell: { x: 4.02, y: 2.85, z: 0.85 }, sort: "house" },
    yard: { things: { ...YARD_FRONT, ...YARD_TENT }, sort: "box" },
  },
  hq: {
    roof: { ...roofOf(-0.55, 4.125), things: ROOF_HQ, sort: "house" },
    door: { opening: { id: "in", x0: 5, x1: 5.25, y0: 0.5, y1: 1.75, into: [-1, 0], hinge: "hi" }, q: 0, frames: true, bell: { x: 5.25, y: 1.82, z: 0.62 }, sort: "house" },
    yard: { things: { ...YARD_FRONT, ...YARD_HQ, "yard-barrel": { x: 5.72, y: 4.55, r: 3, pipe: [5.5, 4.2], elbow: [0, -1], eave: 3.03 } }, sort: "box" },
  },
};
const ROOF_THINGS = ROOF_BUNGALOW;
/* where a thing stands alone (the board): a patch of roof, a wall with its doorway, a square of lawn */
const ALONE = {
  roof: { ...roofOf(0, 3), things: Object.fromEntries(Object.entries(ROOF_THINGS).map(([id, a]) => [id, { ...a, x: a.at === "slope" ? 0.35 : 1, y: a.at === "slope" ? 1.55 : undefined }])) },
  door: { opening: { id: "in", x0: 0, x1: 0.25, y0: 0.6, y1: 1.6, into: [-1, 0], hinge: "hi" }, q: -0.09, bell: { x: 0.25, y: 1.72, z: 0.62 } },
};

/* ---- small parts ---------------------------------------------------------------------------------------- */
const leavesOf = (s, out = []) => { if (s.items) s.items.forEach((i) => leavesOf(i, out)); else out.push(s); return out; };
const norm = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
/* the faces that look up take snow in winter (not a light, a flame, glass or water) */
const NO_SNOW = /lit|marigold|glass|water|glow|pool|night|hole/;
function snowOn(s) {
  for (const l of leavesOf(s)) for (const p of l.polys || []) {
    const m = Array.isArray(p.mat) ? p.mat.join() : String(p.mat);
    if (p.n[2] > 0.72 && !NO_SNOW.test(m) && !p.glow) { p.mat = "snow"; p.lines = null; }
  }
  return s;
}
const tag = (s, cls) => { for (const l of leavesOf(s)) l.cls = cls; return s; };
/* a quad's grid of lines, nu by nv (the solar cells) */
function quadGrid(pts, nu, nv) {
  const L = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), out = [];
  for (let i = 1; i < nu; i++) out.push([L(pts[0], pts[1], i / nu), L(pts[3], pts[2], i / nu)]);
  for (let j = 1; j < nv; j++) out.push([L(pts[0], pts[3], j / nv), L(pts[1], pts[2], j / nv)]);
  return out;
}

/* The ridge saddle: an iron cap that sits astride the ridge (its underside follows both slopes) with a level top
   for a thing's foot. x0..x1 along the ridge, b each side of it. Returns the solid and the top's height. */
function saddle(R, x0, x1, b) {
  const zt = R.zr + 0.05, zl = R.zr - R.k * b;
  return { s: prismYZ([[R.ridgeY - b, zl], [R.ridgeY, R.zr], [R.ridgeY + b, zl], [R.ridgeY + b, zt], [R.ridgeY - b, zt]], x0, x1 - x0, "iron", { id: "saddle" }), z: zt };
}
/* The slope foot: a wooden block on the south slope, its underside following the slope, its top level with the
   upper edge, y0 (upper) to y1 (lower). */
function slopeFoot(R, x0, x1, y0, y1) {
  const zs = (y) => R.zr - R.k * (y - R.ridgeY), zt = zs(y0) + 0.04;
  return { s: prismYZ([[y0, zs(y0)], [y1, zs(y1)], [y1, zt], [y0, zt]], x0, x1 - x0, "woodDark", { id: "foot" }), z: zt };
}

/* ---- the doors ----------------------------------------------------------------------------------------- */
/* hero.mjs builds a door for a doorway 1.0 wide: the leaf from x 0.07 to 0.93, local y 0.1 to 0.17 across the
   wall (y 0 the outer face), up to z 2.15; the arch's corner pieces fill the wall's thickness. Here every part is
   fitted to the opening by the opening's own leaf frame (doors.mjs leafFrame): t along the leaf from the hinge,
   q across it, z up. The leaf turns by theta; the frame pieces stay. */
const HX = 0.07, HW = 1 - 2 * HX, HZ = 2.14;
function fitDoor(parts, D, theta, q0, zTop) {
  const F = leafFrame(D, theta), sa = F.L / HW, sz = zTop / HZ;
  const sq = (ly) => ly - 0.135;                     // the leaf's middle (0.135) on the opening's line
  const pt = ([lx, ly, z]) => F.P(-0.03 + (lx - HX) * sa, q0 + sq(ly), z * sz);
  const nv = ([nx, ny, nz]) => norm([F.u[0] * nx / sa + F.v[0] * ny, F.u[1] * nx / sa + F.v[1] * ny, nz / sz]);
  return parts.map((s) => xf(s, pt, nv));
}
/* the wall's thickness squashed onto the leaf's own line, for the arch's corner pieces */
const thin = (s) => xf(s, ([x, y, z]) => [x, 0.1 + y * 0.28, z]);
export function doorThing(id, D, theta = 0, o = {}) {
  const q0 = o.q ?? 0, zTop = o.zTop ?? 2.07, out = [];
  if (id === "door-plank") out.push(...fitDoor(HERO.doorPlank.build({ leafOnly: true }).items, D, theta, q0, zTop));
  else if (id === "door-arch") {
    const all = HERO.doorArch.build({}).items;      // two jambs and a lintel (the outside has its own), two corner pieces, the leaf
    out.push(...fitDoor(all.slice(3, 5).map(thin), D, 0, q0, zTop), ...fitDoor(all.slice(5), D, theta, q0, zTop));
  } else if (id === "door-beads") {
    const all = HERO.doorBeads.build({ open: theta >= 45 }).items;  // the rod and six strands; open, tied back
    out.push(...fitDoor(all.slice(3), D, 0, q0, zTop));
  } else return null;
  return group(out, { id });
}

/* ---- the gorilla weather vane ---------------------------------------------------------------------------
   things-gap.mjs's vane (an iron post, the cross of four letters, an arm with a gold tail) with the master mark's
   head on the arm, cut from iron, standing in the vane's plane. The mark is the site's own (../kit.mjs markCut,
   the same paths and the same one-eye rule at small sizes); nothing of the face is redrawn. It turns with the
   wind as the vane in things-gap.mjs does (VANE_HEADINGS, frame 0 into the wind). The plate is a flat drawing
   set in the plane by a matrix, so seen from behind it is the mirror image, as a cut-out plate is. */
const PLATE = 0.5;
function gorillaVane(o, pj) {
  const p = [], c = 0.4, ang = VANE_HEADINGS[o.frame || 0], post = 0.86;
  p.push(box(0.2, 0.2, 0, 0.4, 0.4, 0.04, "iron"), cyl(c, c, 0.04, 0.03, post - 0.04, "iron"), cyl(c, c, 0.5, 0.045, 0.05, "brass"));
  p.push(box(c - 0.22, c - 0.012, 0.52, 0.44, 0.024, 0.02, "iron"), box(c - 0.012, c - 0.22, 0.52, 0.024, 0.44, 0.02, "iron"));
  for (const [x, y, m] of [[c - 0.22, c, "red"], [c + 0.22, c, "gold"], [c, c - 0.22, "gold"], [c, c + 0.22, "gold"]]) p.push(box(x - 0.025, y - 0.025, 0.54, 0.05, 0.05, 0.05, m));
  const arm = [box(c - 0.45, c - 0.012, post + 0.01, 0.81, 0.024, 0.03, "iron"),
    prismXZ([[c - 0.25, post + 0.04 + 0.1], [c - 0.47, post + 0.04 + 0.2], [c - 0.47, post + 0.04 + 0.04], [c - 0.25, post + 0.04 + 0.02]], c - 0.012, 0.024, "gold")];
  for (const f of arm) p.push(turnZ(f, c, c, ang));
  p.push(cyl(c, c, post, 0.04, 0.035, "gold"));
  return { parts: p, plate: { c, ang, z0: post + 0.04 } };
}
/* the plate: the mark's head (a square of PLATE) centered on the post, standing on the arm, in world coordinates
   once the vane is placed. The fill takes the iron's tone for the way the plate faces, by the kit's light. */
function markPlate(plate, pj, view, R) {
  const { cx, cy, ang, z0 } = plate, u = [Math.cos(ang), Math.sin(ang)];
  const o = pj(cx - u[0] * PLATE / 2, cy - u[1] * PLATE / 2, z0 + PLATE), ax = pj(cx + u[0] * PLATE / 2, cy + u[1] * PLATE / 2, z0 + PLATE), az = pj(cx - u[0] * PLATE / 2, cy - u[1] * PLATE / 2, z0);
  // the mark is drawn at its size on screen (its keyline is then the kit's width), then set in the plane
  const shown = Math.max(8, Math.hypot(az[0] - o[0], az[1] - o[1])), px = shown;
  const a = (ax[0] - o[0]) / px, b = (ax[1] - o[1]) / px, c = (az[0] - o[0]) / px, d = (az[1] - o[1]) / px;
  if (R) for (const q of [o, ax, az, pj(cx + u[0] * PLATE / 2, cy + u[1] * PLATE / 2, z0)]) R.path([q]);
  // the side of the plate the camera sees takes its tone from the kit's light
  let [nx, ny] = rotVec(-u[1], u[0], view); if (nx + ny < 0) { nx = -nx; ny = -ny; }
  const toneV = ["var(--vb-iron-hi)", "var(--vb-iron)", "var(--vb-iron-lo)"][toneOf([nx, ny, 0])];
  let cut = markCut(0, 0, px, "iron", Math.max(16, shown * 2)).replace('fill="var(--vb-iron)"', `fill="${toneV}"`);
  // the keyline, shown: the mark's own outlines in the scene's edge color, under the iron, so the plate reads on
  // both pages; the face stays pierced (the keyline is a line, not a fill)
  cut = cut.replace(/<g data-keyonly="1" display="none">/, '<g data-keyonly="1" fill="none" stroke="var(--sx-edge)" stroke-linejoin="round">');
  const r = (v) => Math.round(v * 1000) / 1000;
  return `<g class="mark-plate" transform="matrix(${[a, b, c, d, o[0], o[1]].map(r).join(" ")})">${cut}</g>`;
}

/* ---- every thing's solid --------------------------------------------------------------------------------
   draw(id, o): o.view (0 to 3), o.season, o.frame (a thing's motion frame), o.R (the scene's renderer: its
   projection, for the parts drawn flat in a plane, and its W and D for the bell's lathe), o.at (an anchor table,
   ANCHORS[kind] or the board's own), o.time and o.mode (not used for the shape: the tokens and the time classes
   draw them). Returns a kit group in world coordinates, with { place, bb, solid, sortbb } for the outside. */
export function draw(id, o = {}) {
  const view = o.view || 0, A = o.at || ALONE, R = o.R, W = R ? R.W : o.W ?? 5, D = R ? R.D : o.D ?? 4, S = R ? R.S : o.S ?? 40;
  const pj = R ? R.pj : (x, y, z) => P(x, y, z, view, S, { W, D, ox: 0, oy: 0 });
  const place_ = PLACE_OF[id];
  if (!place_) throw new Error(`outside-things: no thing ${id}`);
  let g, extra = {};
  if (place_ === "door") {
    const d = A.door;
    if (id === "door-bell") { const b = d.bell; g = HERO.bell.draw(b.x, b.y, b.r ?? 3, { z: b.z, view, W, D }); g.id = id; }
    else g = doorThing(id, d.opening, o.theta || 0, { q: d.q, zTop: d.zTop });
    extra = { solid: null };
  } else if (place_ === "roof") {
    const a = A.roof.things[id], r = a.roof || A.roof;
    if (a.at === "ridge") {
      const spec = id === "roof-gorilla" ? { w: 0.8, d: 0.8 } : GAP_THINGS[id], foot = id === "roof-gorilla" ? 0.2 : id === "roof-vane" ? 0.13 : 0.145;
      const sd = saddle(r, a.x - foot - 0.03, a.x + foot + 0.03, foot + 0.03), x = a.x - spec.w / 2, y = r.ridgeY - spec.d / 2;
      if (id === "roof-gorilla") {
        const v = gorillaVane(o, pj), parts = v.parts.map((s) => xf2(s, x, y, sd.z));
        const pl = { cx: x + v.plate.c, cy: y + v.plate.c, ang: v.plate.ang, z0: v.plate.z0 + sd.z };
        const u = [Math.cos(pl.ang), Math.sin(pl.ang)], h = PLATE / 2;
        const plate = { id: "mark-plate", raw: markPlate(pl, pj, view, R), bb: [Math.min(pl.cx - u[0] * h, pl.cx + u[0] * h) - 0.01, Math.min(pl.cy - u[1] * h, pl.cy + u[1] * h) - 0.01, pl.z0, Math.max(pl.cx - u[0] * h, pl.cx + u[0] * h) + 0.01, Math.max(pl.cy - u[1] * h, pl.cy + u[1] * h) + 0.01, pl.z0 + PLATE] };
        g = o.sprite ? Object.assign(group([sd.s, ...parts], { id }), { plateRaw: plate.raw, plateBB: plate.bb }) : group([sd.s, ...parts, plate], { id });
      } else g = group([sd.s, GAP_THINGS[id].draw(x, y, 0, { z: sd.z })], { id });
    } else if (id === "roof-solar") g = solarOnSlope(r, a);
    else {
      const spec = GAP_THINGS[id], ft = slopeFoot(r, a.x, a.x + spec.w, a.y, a.y + spec.d);
      g = group([ft.s, spec.draw(a.x, a.y, 0, { z: ft.z })], { id });
    }
    extra = { solid: null };
  } else {
    const a = (A.yard && A.yard.things[id]) || { x: 0.5 + (GAP_THINGS[id].w / 2), y: 0.5 + (GAP_THINGS[id].d / 2), r: 0 };
    g = yardThing(id, a, o);
    const b = g.bb, fp = [b[0] + 0.05, b[1] + 0.05, 0, b[3] - 0.05, b[4] - 0.05, b[5]];
    // what the walkers go round: the footprint (the barrel's, without the downpipe on the wall above it)
    extra = { solid: id === "yard-barrel" ? [a.x - 0.36, a.y - 0.36, 0, a.x + 0.36, a.y + 0.36, 0.95] : fp };
  }
  if (o.season === "winter" && place_ !== "door") snowOn(g);
  return Object.assign(g, { place: place_ }, extra);
}
/* a group of solids built at the origin, moved to (x, y, z) (cylinders too) */
function xf2(s, dx, dy, dz) {
  if (s.items) return group(s.items.map((i) => xf2(i, dx, dy, dz)), { id: s.id });
  if (s.cyl) { const c = { ...s.cyl, cx: s.cyl.cx + dx, cy: s.cyl.cy + dy, z: s.cyl.z + dz }; return { ...s, cyl: c, bb: [c.cx - c.r, c.cy - c.r, c.z, c.cx + c.r, c.cy + c.r, c.z + c.h] }; }
  return xf(s, ([x, y, z]) => [x + dx, y + dy, z + dz]);
}

/* The solar panel, laid on the south slope: two rails on short brackets and the panel on them, a steel frame
   and dark blue cells in a grid (things-gap.mjs's materials). Built flat, then tipped to the roof's pitch about
   the panel's upper edge, which stands 0.07 above the roof at y. */
function solarOnSlope(R, a) {
  const th = Math.atan(R.k), c = Math.cos(th), s = Math.sin(th), y0 = a.y, z0 = R.zr - R.k * (a.y - R.ridgeY);
  const T = (sol) => xf(sol, ([x, y, z]) => [a.x + x, y0 + y * c + z * s, z0 - y * s + z * c], ([nx, ny, nz]) => norm([nx, ny * c + nz * s, -ny * s + nz * c]));
  const W = a.w, L = a.d / c, f = 0.05, p = [];
  for (const yy of [0.15, L - 0.25]) { p.push(T(box(0.12, yy, 0.0, 0.08, 0.1, 0.07, "steel")), T(box(W - 0.2, yy, 0.0, 0.08, 0.1, 0.07, "steel"))); p.push(T(box(0.05, yy, 0.07, W - 0.1, 0.1, 0.025, "iron"))); }
  p.push(T(box(0, 0, 0.095, W, L, 0.04, "steel")));
  const cells = box(f, f, 0.096, W - 2 * f, L - 2 * f, 0.046, "night"), top = cells.polys.find((q) => q.n[2] > 0.5);
  if (top) { top.lines = quadGrid(top.pts, 6, 3); top.lineMat = tri("steel"); top.lineRank = "fine"; }
  p.push(T(cells));
  return group(p, { id: "roof-solar" });
}

/* The yard things: things-gap.mjs's, standing on the lawn. The fire ring burns (its flame shows by day too, as
   the site's flicker does); its halo shows from dusk, and its glow on the grass is drawn by the outside (flats).
   The barrel's downpipe runs up the wall to the eave's corner. */
function yardThing(id, a, o) {
  const spec = GAP_THINGS[id], [fw, fd] = spec.fp(a.r || 0), x = a.x - fw / 2, y = a.y - fd / 2;
  if (id === "yard-firering") {
    const g = spec.draw(x, y, a.r || 0, { on: true, frame: o.frame ?? 2 });
    const keep = g.items.filter((s) => s.id !== "pool");
    for (const s of keep) if (/^halo/.test(s.id)) tag(s, "not-day");
    return group(keep, { id });
  }
  if (id === "yard-barrel") {
    // things-gap.mjs's barrel without its short pipe (the pieces right of x 0.45 and above z 0.45, in its own frame)
    const local = spec.build({}), body = group(local.items.filter((s) => !(s.bb[0] > 0.45 && s.bb[2] >= 0.45)), { id: "barrel" });
    const placed = place(body, a.r || 0, spec.w, spec.d, x, y);
    // the downpipe: up the wall from above the lid to the eave's corner, an elbow at the top, a shoe down into the barrel
    const [px, py] = a.pipe || [x + 0.1, y + 0.1], top = a.eave || 1.3, w = 0.06, sx = px + (a.x - px) * 0.55, sy = py + (a.y - py) * 0.55;
    const pipe = [box(px - w / 2, py - w / 2, 1.08, w, w, top - 1.08 - 0.02, "steel"), elbow(px, py, top, w, a.elbow || [0, -1]), rod([px, py, 1.1], [sx, sy, 0.95], 0.03, "steel")];
    return group([placed, ...pipe], { id });
  }
  return group([spec.draw(x, y, a.r || 0, { frame: o.frame || 0 })], { id });
}

/* the elbow at the top of the downpipe: a short arm toward the gutter, along e */
const elbow = (px, py, top, w, e) => box(px - w / 2 + Math.min(0, e[0]) * 0.16, py - w / 2 + Math.min(0, e[1]) * 0.16, top - 0.08, w + Math.abs(e[0]) * 0.16, w + Math.abs(e[1]) * 0.16, 0.06, "steel");

/* ---- placing them on an outside ------------------------------------------------------------------------
   things: the ids placed (any order; the last one of a place wins, as one thing fills a place). kind: "tent",
   "hut", "bungalow", "lodge" or "hq". ctx: { R, season, pre }. Returns { nodes: [{ node, opt }] for the outside's add(), flats: svg laid on
   the ground, door: for headquarters, the frames' leaf builder (theta) or null, placed: the ids drawn }. */
export function outsideThings(kind, things, ctx) {
  const A = ANCHORS[kind], { R, season, pre = "o" } = ctx, view = R.view, chosen = {};
  for (const id of things || []) { const p = PLACE_OF[id]; if (p) chosen[p] = id; }
  const nodes = [], flats = [];
  let door = null;
  const node = (id, g, shadow) => {
    const d = hqDraw(R, g, {});
    nodes.push({ node: { id: "out-" + id, raw: d.svg, bb: g.bb, sortbb: g.bb, solid: g.solid === undefined ? g.bb : g.solid, thing: id, place: g.place }, opt: { shadow } });
  };
  if (chosen.door) {
    const id = chosen.door;
    if (id === "door-bell") node(id, draw(id, { R, view, season, at: A }), null);
    else if (A.door.frames) door = { id, leafAt: (theta) => doorThing(id, A.door.opening, theta, { q: A.door.q }) };
    else node(id, draw(id, { R, view, season, at: A }), null);
  }
  if (chosen.roof) node(chosen.roof, draw(chosen.roof, { R, view, season, at: A }), null);
  if (chosen.yard) {
    const id = chosen.yard, g = draw(id, { R, view, season, at: A });
    node(id, g, id === "yard-firering" || id === "yard-barrel" ? "round" : "foot");
    if (id === "yard-firering") {
      const m = R.planeMatrix("floor", 0), b = g.bb, cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2;
      flats.push(`<ellipse class="not-day pool" transform="matrix(${m.join(" ")})" cx="${R.num(cx)}" cy="${R.num(cy)}" rx="1.3" ry="1.1" fill="url(#${pre}gw)"/>`);
    }
  }
  return { nodes, flats, door, placed: Object.values(chosen) };
}

/* ---- one thing alone, for the board --------------------------------------------------------------------
   A patch of what it stands on: two roof slopes and a ridge, a wall with its doorway, or a square of lawn. */
export function aloneScene(id, { view = 0, season = "summer", renderer, S = 48, frame = 0 } = {}) {
  const pl = PLACE_OF[id], W = pl === "yard" ? 2 : pl === "door" ? 1.4 : 2.2, D = pl === "door" ? 2.3 : 3;
  const R = renderer({ view, S, W, D, pre: "a" + id.replace(/\W/g, "") + view });
  const ground = [], solids = [];
  if (pl === "roof") {
    const r = ALONE.roof;
    solids.push(roofWing(-0.1, 0, W + 0.1, 3, r.zr - ROOF.h - ROOF.t, ROOF.h, season === "winter" ? "snow" : "clay", { axis: "x", ends: ["open", "open"], fascia: "woodDark", gableMat: "wood" }));
  } else if (pl === "door") {
    const o = ALONE.door.opening, wm = { boards: 0.75, lineMat: "wood" };
    solids.push(box(0, -0.2, 0, 0.25, o.y0 + 0.2, 2.5, "wood", wm), box(0, o.y1, 0, 0.25, D - o.y1, 2.5, "wood", wm), box(0, o.y0, 2.2, 0.25, o.y1 - o.y0, 0.3, "wood", wm));
    solids.push(box(-0.03, o.y0, 0, 0.31, 0.1, 2.2, "woodDark"), box(-0.03, o.y1 - 0.1, 0, 0.31, 0.1, 2.2, "woodDark"), box(-0.03, o.y0 + 0.1, 2.08, 0.31, o.y1 - o.y0 - 0.2, 0.12, "woodDark"));
    solids.push(box(0.105, o.y0 + 0.1, 0.05, 0.04, o.y1 - o.y0 - 0.2, 2.03, flat("var(--vb-hole)")));
    ground.push(box(-0.6, -0.2, -0.12, 2, D + 0.2, 0.12, season === "winter" ? "snow" : "grass"));
  } else ground.push(box(0, 0, -0.12, W, D, 0.12, season === "winter" ? "snow" : "grass"));
  const at = pl === "yard" ? { yard: { things: { [id]: { x: W / 2, y: D / 2, r: 0, pipe: [W / 2 - 0.25, D / 2 - 0.3], eave: 1.6 } } } } : ALONE;
  const g = draw(id, { R, view, season, at, frame });
  solids.push(g);
  return { R, ground, solids, thing: g, W, D };
}

/* ---- the Treehouse village and the Houseboat (design batch D17) ----------------------------------------
   Their outsides are drawn by outside-tree.mjs and outside-boat.mjs in the kit's own renderer, which paints a
   scene in one pass. A placed thing is built here as a solid group, drawn alone by the kit at the camera's own
   scale (the same projection, so it lands where it belongs) and set into the outside as a drawn mark: the outside
   sorts a box of the thing's size with the rest, and the thing's drawing replaces the box. Each is wrapped in a
   group that names the thing and its place, as the Field outsides do.

   Anchors, in the outside's own frame (the build's: x east, y south, z up, before the frame is moved into the
   scene; isoThings moves them). Each kind and step has a roof, a door and a yard.
   roof: a hut's gable roof (ridgeY, zr the ridge's top, k the fall per square, as for Field), or flat: [x, y, z],
     one level place that every roof thing stands on (a post on the deck at the Platform, the cabin's flat roof).
   door: the opening in the wall (as Field's), z the floor it stands on, zTop the door's height, and the bell.
   yard: where each thing stands and the surface under it, z (the ground, or a pier's top).
   pier: the short pier a boat's yard things stand on, drawn when one is placed: [x0, y0, x1, y1]. */
const P0 = 0.07;
const doorAt = (a, wall, face, z, zTop, into, bell) => {
  /* the leaf stands P0 in front of the wall's face; the opening's own width is 1.0 */
  const t = 0.25, o = wall === "S" ? { x0: a - 0.5, x1: a + 0.5, y0: face + P0 - t / 2, y1: face + P0 + t / 2 } : { x0: face + P0 - t / 2, x1: face + P0 + t / 2, y0: a - 0.5, y1: a + 0.5 };
  return { opening: { id: "in", ...o, into, hinge: "hi" }, q: 0, z, zTop, bell, sort: "house" };
};
const flatRoof = (x, y, z) => ({ flat: [x, y, z], things: {} });
/* the yard things round a centre (cx, cy): the fire ring, the bicycle and the barrel on it, the mailbox beside it, the swing and the sign behind */
const TREE_YARD = (cx, cy) => ({ "yard-firering": { x: cx, y: cy, r: 0 }, "yard-mailbox": { x: cx + 1.2, y: cy - 0.2, r: 0 }, "yard-bike": { x: cx, y: cy, r: 0 }, "yard-barrel": { x: cx, y: cy, r: 0, pipe: [cx - 0.2, cy - 0.25], elbow: [0, 1], eave: 1.4 }, "yard-swing": { x: cx - 0.8, y: cy, r: 0 }, "yard-sign": { x: cx - 0.8, y: cy, r: 0 } });
const TREE_HUT = (yx, yy) => ({
  roof: { ridgeY: 5.0, zr: 6.26, k: 1.1 / 1.5, eave: 6.5, things: {
    "roof-vane": { at: "ridge", x: 2.95 }, "roof-gorilla": { at: "ridge", x: 2.9 }, "roof-birdhouse": { at: "ridge", x: 3.0 },
    "roof-solar": { at: "slope", x: 3.6, y: 5.35, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 5.0, y: 5.55 } }, sort: "house" },
  door: doorAt(3.6, "S", 6.2, 3, 1.75, [0, -1], { x: 4.45, y: 6.2, z: 3.9, r: 0 }),
  yard: { things: TREE_YARD(yx, yy), z: 0, sort: "box" },
});
/* the yard things round a centre (x, y) on the pier: the swing and the sign stand west of it, kept on the pier's boards (px0 is the pier's west edge) */
const BOAT_YARD = (x, y, px0) => ({ "yard-firering": { x, y, r: 0 }, "yard-mailbox": { x: x + 0.8, y, r: 0 }, "yard-bike": { x, y, r: 0 }, "yard-barrel": { x, y, r: 0, pipe: [x - 0.2, y - 0.25], elbow: [0, 1], eave: 1.4 }, "yard-swing": { x: Math.max(x - 0.8, px0 + 0.7), y, r: 0 }, "yard-sign": { x: Math.max(x - 0.8, px0 + 0.5), y, r: 0 } });
const boatYard = (x, y, pier) => ({ things: BOAT_YARD(x, y, pier[0]), z: 0.3, pier, sort: "box" });
/* the Mountain cabin and the Desert outpost (the third release of outsides; the scene is the drawing's own, x east, y south). The yard
   things stand on the ground round one place, as the tree's do. */
const MTN_ROOF = { ridgeY: 4.1, zr: 3.22, k: 1.15 / 1.8, eave: 5.9, things: { "roof-vane": { at: "ridge", x: 5.0 }, "roof-gorilla": { at: "ridge", x: 5.0 }, "roof-birdhouse": { at: "ridge", x: 5.2 },
  "roof-solar": { at: "slope", x: 5.0, y: 4.6, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 7.0, y: 4.8 } }, sort: "house" };
const mtnHut = (yx, yy) => ({ roof: MTN_ROOF, door: doorAt(5.6, "S", 5.6, 0, 1.6, [0, -1], { x: 6.5, y: 5.6, z: 1.35, r: 0 }), yard: { things: TREE_YARD(yx, yy), z: 0, sort: "box" } });
/* from the Log cabin on, the porch's roof hides the hut's door, so the door things hang in the woodshed's gate (the Lean-to's way in) */
const MTN_GATE = doorAt(9.05, "S", 5.3, 0, 1.6, [0, -1], { x: 10.35, y: 5.3, z: 1.3, r: 0 });
const mtnShed = (yx, yy) => ({ ...mtnHut(yx, yy), door: MTN_GATE });
/* a door of its own width: the opening is narrower than the 1.0 of the others */
const narrow = (d, w) => { const o = d.opening, c = (o.x0 + o.x1) / 2, m = (o.y0 + o.y1) / 2; return { ...d, opening: o.x1 - o.x0 > o.y1 - o.y0 ? { ...o, x0: c - w / 2, x1: c + w / 2 } : { ...o, y0: m - w / 2, y1: m + w / 2 } }; };
const DS_TENT_ROOF = { ridgeY: 5.1, zr: 1.85, k: 1.1, eave: 6.1, things: { "roof-vane": { at: "ridge", x: 7.0 }, "roof-gorilla": { at: "ridge", x: 7.0 }, "roof-birdhouse": { at: "ridge", x: 7.3 },
  "roof-solar": { at: "slope", x: 6.6, y: 5.2, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 7.3, y: 5.4 } }, sort: "house" };
const dsHouse = (yx, yy) => ({ roof: { ...flatRoof(5.35, 1.95, 3.27), things: {}, sort: "house" }, door: doorAt(5.9, "S", 3.0, 0, 1.45, [0, -1], { x: 6.75, y: 3.0, z: 1.2, r: 0 }), yard: { things: TREE_YARD(yx, yy), z: 0, sort: "box" } });
/* inside the courtyard's walls (the Oasis and the Fort) the yard is the strip between the dome's porch and the south wall, west of the
   well and the gatehouse: each thing stands where neither the wall, the well, the gatehouse nor the palm hides it */
const dsCourt = { ...dsHouse(2.1, 5.75), yard: { things: { "yard-firering": { x: 1.85, y: 5.6, r: 0 }, "yard-mailbox": { x: 2.4, y: 5.7, r: 0 }, "yard-bike": { x: 2.1, y: 5.7, r: 0 },
  "yard-barrel": { x: 2.2, y: 5.75, r: 0, pipe: [2.0, 5.5], elbow: [0, 1], eave: 1.4 }, "yard-swing": { x: 2.05, y: 5.8, r: 0 }, "yard-sign": { x: 2.2, y: 5.75, r: 0 } }, z: 0, sort: "box" } };
export const ISO_ANCHORS = {
  /* the Platform: the deck round the trunk, with no hut. The way in is the gate at the head of the ladder (two posts and a
     lintel in the south rail's gap); the roof things stand on a post at the deck's south-west corner */
  tree1: { roof: { ...flatRoof(4.2, 5.8, 4.3), pole: [4.2, 5.8, 3, 1.3], things: {}, sort: "house" }, door: { ...doorAt(8.9, "S", 8.5, 3, 1.9, [0, -1], { x: 9.5, y: 8.5, z: 4.1, r: 0 }), gate: [8.4, 9.4, 8.5, 2.05] }, yard: { things: TREE_YARD(3.4, 9.8), z: 0, sort: "box" } },
  tree2: TREE_HUT(2.6, 10.6), tree3: TREE_HUT(3.4, 10.6), tree4: TREE_HUT(7.2, 9.8), /* the Treetop village: the door things hang on the lookout's door, at the west end; the roof things stay on the first hut */
  tree5: { ...TREE_HUT(3.0, 10.6), door: narrow(doorAt(-3.3, "S", 7.6, 3, 1.75, [0, -1], { x: -4.1, y: 7.6, z: 3.9, r: 0 }), 0.8) },
  /* the Raft: the shelter's east gable is the way in (a flap, 0.75 high); the roof things stand on the canvas ridge */
  boat1: {
    roof: { ridgeY: 4.5, zr: 1.7, k: 1.35 / 1.1, eave: 5.6, things: { "roof-vane": { at: "ridge", x: 2.5 }, "roof-gorilla": { at: "ridge", x: 2.5 }, "roof-birdhouse": { at: "ridge", x: 2.6 },
      "roof-solar": { at: "slope", x: 2.5, y: 4.7, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 3.6, y: 4.8 } }, sort: "house" },
    door: { opening: { id: "in", x0: 4.435, x1: 4.685, y0: 3.95, y1: 5.05, into: [-1, 0], hinge: "hi" }, q: 0, z: 0.35, zTop: 0.75, bell: { x: 5.2, y: 4.57, z: 1.5, r: 0 }, sort: "house" },
    yard: boatYard(2.5, 7.1, [1.8, 6.2, 4.4, 7.6]),
  },
  boat2: {
    roof: { ridgeY: 4.15, zr: 3.12, k: 0.95 / 1.6, eave: 5.75, things: { "roof-vane": { at: "ridge", x: 2.4 }, "roof-gorilla": { at: "ridge", x: 2.4 }, "roof-birdhouse": { at: "ridge", x: 2.7 },
      "roof-solar": { at: "slope", x: 2.3, y: 4.5, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 3.6, y: 4.6 } }, sort: "house" },
    door: doorAt(2.9, "S", 5.4, 0.35, 1.45, [0, -1], { x: 3.9, y: 5.4, z: 1.2, r: 0 }),
    yard: boatYard(6.8, 7.4, [5.2, 6.5, 8.4, 7.9]),
  },
  boat3: { roof: { ...flatRoof(5.2, 3.9, 2.67), things: {}, sort: "house" }, door: doorAt(6.3, "S", 5.75, 0.85, 1.35, [0, -1], { x: 5.5, y: 5.75, z: 1.6, r: 0 }), yard: boatYard(3.0, 6.9, [1.8, 6.05, 4.8, 7.6]) },
  boat4: {
    roof: { ridgeY: 4.5, zr: 5.14, k: 0.95 / 1.3, eave: 5.8, things: { "roof-vane": { at: "ridge", x: 7.3 }, "roof-gorilla": { at: "ridge", x: 7.3 }, "roof-birdhouse": { at: "ridge", x: 7.4 },
      "roof-solar": { at: "slope", x: 5.6, y: 4.85, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 6.2, y: 5.0 } }, sort: "house" },
    door: doorAt(7.8, "S", 5.75, 0.85, 1.35, [0, -1], { x: 7.0, y: 5.75, z: 1.6, r: 0 }), yard: boatYard(3.0, 6.9, [1.8, 6.05, 4.8, 7.6]),
  },
  boat5: {
    roof: { ridgeY: 4.5, zr: 5.14, k: 0.95 / 1.3, eave: 5.8, things: { "roof-vane": { at: "ridge", x: 8.8 }, "roof-gorilla": { at: "ridge", x: 8.8 }, "roof-birdhouse": { at: "ridge", x: 8.9 },
      "roof-solar": { at: "slope", x: 7.2, y: 4.85, w: 1.3, d: 0.95 }, "roof-dish": { at: "slope", x: 8.8, y: 5.0 } }, sort: "house" },
    door: doorAt(11.0, "S", 5.75, 0.85, 1.35, [0, -1], { x: 10.2, y: 5.75, z: 1.6, r: 0 }), yard: boatYard(4.8, 6.8, [3.5, 6.15, 6.6, 7.55]),
  },
  /* the Lean-to: the open front is the way in (the Door's gate of two posts and a lintel, drawn when a door thing is placed); the roof things stand on the tarp */
  mountain1: { roof: { ...flatRoof(9.1, 4.1, 1.6), things: {}, sort: "house" }, door: MTN_GATE, yard: { things: TREE_YARD(2.4, 6.8), z: 0, sort: "box" } },
  mountain2: mtnHut(2.8, 7.2), mountain3: mtnShed(2.8, 7.2), mountain4: mtnShed(2.8, 7.2), mountain5: mtnShed(2.8, 7.2),
  /* the Desert tent: its flap in the east gable is the way in (two door poles and a lintel round it when a door thing is placed); the roof things stand on the canvas */
  desert1: { roof: DS_TENT_ROOF, door: doorAt(5.1, "E", 8.6, 0, 1.1, [-1, 0], { x: 8.62, y: 5.75, z: 0.9, r: 0 }), yard: { things: TREE_YARD(2.4, 6.6), z: 0, sort: "box" } },
  /* the Mud hut: the porch's door (a little wider than the arched one) and its flat roof */
  desert2: { roof: { ...flatRoof(2.3, 4.95, 1.64), things: {}, sort: "house" }, door: narrow(doorAt(2.3, "S", 5.3, 0, 1.2, [0, -1], { x: 3.0, y: 5.3, z: 1.0, r: 0 }), 0.8), yard: { things: TREE_YARD(4.9, 7.3), z: 0, sort: "box" } },
  desert3: dsHouse(2.9, 6.5), desert4: dsCourt, desert5: dsCourt,
};
const shiftYards = (m, dx, dy) => Object.fromEntries(Object.entries(m).map(([id, a]) => [id, { ...a, x: a.x + dx, y: a.y + dy, ...(a.pipe ? { pipe: [a.pipe[0] + dx, a.pipe[1] + dy] } : {}) }]));
/* the anchors of a kind and step, moved by (dx, dy) into the scene's frame */
function shifted(A, dx, dy) {
  const r = A.roof, d = A.door, o = d.opening, bl = d.bell;
  const roof = { ...r, ridgeY: r.ridgeY !== undefined ? r.ridgeY + dy : undefined, things: {} };
  if (r.flat) { /* every roof thing stands on one level place */ roof.flat = [r.flat[0] + dx, r.flat[1] + dy, r.flat[2]]; }
  for (const [id, a] of Object.entries(r.things)) roof.things[id] = { ...a, x: a.x + dx, ...(a.y !== undefined ? { y: a.y + dy } : {}) };
  return { roof, door: { ...d, opening: { ...o, x0: o.x0 + dx, x1: o.x1 + dx, y0: o.y0 + dy, y1: o.y1 + dy }, bell: { ...bl, x: bl.x + dx, y: bl.y + dy } }, yard: { ...A.yard, things: shiftYards(A.yard.things, dx, dy) } };
}
/* A flat roof place (a post's top or a cabin's roof): every roof thing stands at its point, as on a ridge that runs along x
   at y with no fall, so the same saddle, foot and panel serve. */
function flatAnchors(A, ids) {
  const [fx, fy, fz] = A.roof.flat, base = { ridgeY: fy, zr: fz, k: 0 }, out = {};
  for (const id of ids) {
    const spec = id === "roof-gorilla" ? { w: 0.8, d: 0.8 } : GAP_THINGS[id] || {};
    out[id] = id === "roof-solar" ? { at: "slope", x: fx - 0.65, y: fy - 0.475, w: 1.3, d: 0.95, roof: base } : id === "roof-dish" ? { at: "slope", x: fx - spec.w / 2, y: fy - spec.d / 2, roof: base } : { at: "ridge", x: fx, roof: base };
  }
  return out;
}
/* The kit's own render of one placed thing, alone, as a mark: its paths (the ring that the outside's pass lays round a
   silhouette is the outside's own) in a group that names the thing. base is the height the thing stands on: it is built there,
   drawn at the floor so its contact shadow lies under it, and set back up by that many pixels. */
function spriteOf(id, g, { view, W, D, S, base, grounded, plate }) {
  const dz = grounded ? base : 0, scene = { W, D, floor: [], back: [], ground: [], solids: [g], autoGround: grounded };
  const r = render(scene, { view, S }), [vx, vy, vw, vh] = r.svg.match(/viewBox="([-\d.]+) ([-\d.]+) ([-\d.]+) ([-\d.]+)"/).slice(1).map(Number);
  /* the ring filters and the definitions go; the mark's box carries the outside's own ring */
  let body = r.body.replace(/<defs>[\s\S]*?<\/defs>/g, "").replace(/<g filter="url\(#[^)]*\)">/g, "<g>");
  const pl = PLACE_OF[id], tag = ` data-q-item="${id}" data-q-place="${pl}"`;
  return { svg: `<g${tag}${dz ? ` transform="translate(0 ${-dz * S})"` : ""}>${body}${plate || ""}</g>`, bbox: [vx, vy - dz * S, vx + vw, vy + vh - dz * S] };
}
/* ids: the things placed (one per place). ctx: { view, season, sx, sy, W, D }. Returns the marks to add to the scene (sprites:
   { id, place, bb, make }), the ids drawn, which places have one, and the anchors in the build's own frame. */
export function isoThings(key, ids, ctx) {
  const A0 = ISO_ANCHORS[key], chosen = {};
  for (const id of ids || []) { const p = PLACE_OF[id]; if (p) chosen[p] = id; }
  const placed = Object.values(chosen), has = { door: !!chosen.door, roof: !!chosen.roof, yard: !!chosen.yard };
  if (!placed.length) return { sprites: [], placed, has, A: A0 };
  const { view = 0, season = "summer", sx, sy, W, D } = ctx, A = shifted(A0, sx, sy);
  if (A.roof.flat) A.roof.things = flatAnchors(A, ROOF_IDS);
  const sprites = [];
  for (const id of placed) {
    const pl = PLACE_OF[id], build = (S) => draw(id, { view, season, at: A, W, D, S, sprite: true });
    let g = build(32), base = pl === "yard" ? A.yard.z : pl === "door" ? A.door.z : 0, grounded = pl === "yard";
    /* a yard thing is built on the floor and set up on its pier or the ground; a door thing stands on its own floor, built at its height */
    if (pl === "door" && base && id !== "door-bell") g = xf2(g, 0, 0, base);
    const bb = g.bb.slice(); if (pl === "yard" && base) { bb[2] += base; bb[5] += base; }
    /* a roof thing's saddle or foot sinks into the roof it stands on, so its box and the roof's would overlap and the painter could
       draw the roof over it: its box starts at the roof's top instead, so the roof always comes first */
    if (pl === "roof") { const a = A.roof.things[id], top = (a.roof || A.roof).zr; bb[2] = Math.max(bb[2], top); bb[5] = Math.max(bb[5], bb[2] + 0.02); }
    if (g.plateBB) for (let i = 0; i < 3; i++) { bb[i] = Math.min(bb[i], g.plateBB[i]); bb[i + 3] = Math.max(bb[i + 3], g.plateBB[i + 3]); }
    const make = ({ view: v, S }) => {
      let gg = build(S);
      if (pl === "door" && base && id !== "door-bell") gg = xf2(gg, 0, 0, base);
      return spriteOf(id, gg, { view: v, W, D, S, base, grounded, plate: gg.plateRaw });
    };
    sprites.push({ id, place: pl, bb, make });
  }
  return { sprites, placed, has, A: A0 };
}
const ROOF_IDS = PLACES.roof;
