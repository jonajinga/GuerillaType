/* The whole of Field headquarters, built for one view: the shell (room-hq.mjs, inside mode, near walls cut away),
   a wallpaper and a flooring for each room, and every thing in every room, placed in the WORLD so it keeps its
   place in all four views. Only what the view changes is worked out here per view: the desk's computer and stool
   (the gorilla's hands must meet the keys whichever way the camera looks), the armchair's turn, the lamps'
   switches, which wall things stand on a wall that is standing (a wall cut to a sill has nothing hung on it),
   and which edges the string lights hang from.

   Returns { R, shell, nodes, seat, lights, switches, nav } for paint-hq.mjs, build.mjs and the checks. */

import { buildRoom } from "./room-hq.mjs";
import { finishScene, finisher } from "../finishes.mjs";
import { box, cyl, group, place, DESK_SURFACE, DESK_TOP, TABLE_TOP, SEAT_TOP } from "../kit.mjs";
import { HERO, move } from "../hero.mjs";
import { DESK_THINGS } from "../desk-things.mjs";
import { WALL_THINGS, WINDOW_THINGS } from "../wall-things.mjs";
import { FLOOR_THINGS, resolve } from "../floor-things.mjs";
import { THINGS } from "../things.mjs";
import { MORE } from "../things-more.mjs";
import { PROPS, STOOL, flat } from "../scene/props.mjs";
import { renderer, leaves, bbOf, tag, rotFacing, dirW, unrot } from "../scene/lib.mjs";
import { deskPose, keyContact } from "../scene/figures.mjs";
import { K_MARK, SEAT_DZ, DESK_RAISE } from "../scene/inside.mjs";
import { W, D, S as S0, ROOM_IDS, HOUSE_IDS, ROOM_INFO, ROOMS, roomAt, nearestRoom, FACE_R, DOORS, proj, unproj, rot, rotVec } from "./hq-lib.mjs";
import { DECK, deckChair, telescope, lightPost, potPlant, railRun, platformSlab, POST_TOP, CHAIR } from "./deck.mjs";
import { LAYOUT } from "./layout.mjs";
import { STAIR, HATCH, treadTop } from "./cellar-plan.mjs";
import { STEPS } from "./room-hq.mjs";
import { centerSpec, artSvg, SPOTS as CENTER_SPOTS } from "../centerpiece.mjs";
import { doorLeaf, leafRects, doorway } from "./doors.mjs";
import { lantern, LANTERN, switchPost, POST, JAR_SHELF, PEG_BOARD, SIDE_TABLE, SIDE_TOP, GLOBE, GLOBE_H, pedestal, FLAG_STAND, DISPLAY_CASE, clearGlass, CHALK, CHALKBOARD, WALL_CHALK, BOWLS_SPEC } from "./stand-ins.mjs";

const E = 1e-6;
const bbKey = (s) => s.bb.map((v) => Math.round(v * 100)).join(",");

/* retag every on-/off- class of a node */
export function renameCls(node, from, to) {
  const re = new RegExp(`\\b(on|off)-${from}\\b`, "g");
  for (const s of leaves([node])) { if (s.cls) s.cls = s.cls.replace(re, `$1-${to}`); for (const p of s.polys || []) if (p.cls) p.cls = p.cls.replace(re, `$1-${to}`); }
  return node;
}

/* A wall piece the kit merged along a whole side of the house is cut at every room's edge, so each room's wallpaper
   covers its own wall (a face is papered by the room its middle lies in). */
const XS = [...new Set(HOUSE_IDS.flatMap((id) => [ROOMS[id].x0, ROOMS[id].x1]))].sort((a, b) => a - b);
const YS = [...new Set(HOUSE_IDS.flatMap((id) => [ROOMS[id].y0, ROOMS[id].y1]))].sort((a, b) => a - b);
function splitWalls(solids) {
  const out = [];
  for (const s of solids) {
    const [x0, y0, z0, x1, y1, z1] = s.bb, dx = x1 - x0, dy = y1 - y0;
    const top = s.polys && s.polys.find((p) => p.n[2] === 1 && p.mat);
    if (!top || Math.min(dx, dy) < 0.25 - E || z1 - z0 < 0.1) { out.push(s); continue; }
    const alongX = dx >= dy, a0 = alongX ? x0 : y0, a1 = alongX ? x1 : y1;
    const cuts = (alongX ? XS : YS).filter((v) => v > a0 + 0.02 && v < a1 - 0.02);
    if (!cuts.length) { out.push(s); continue; }
    const edges = [a0, ...cuts, a1];
    for (let i = 0; i < edges.length - 1; i++) out.push(alongX ? box(edges[i], y0, z0, edges[i + 1] - edges[i], dy, z1 - z0, top.mat) : box(x0, edges[i], z0, dx, edges[i + 1] - edges[i], z1 - z0, top.mat));
  }
  return out;
}

/* A thing against a wall that is cut away in this view shows its back to the room. It is cut down like the wall: its
   lower part only (everything above the plane z is dropped, what crosses it ends in a flat top, a cut), so its back is a
   low run of wood and never hides what lies behind it. */
export const CUT_Z = 0.46;
export function cutDown(node, zc = CUT_Z) {
  const clampPts = (pts) => pts.map((q) => [q[0], q[1], Math.min(q[2], zc)]);
  const walk = (n) => {
    if (n.items) { const items = n.items.map(walk).filter(Boolean); if (!items.length) return null; return { ...group(items, { id: n.id }), layer: n.layer, shadow: n.shadow, ...(n.mount ? { mount: n.mount } : {}) }; }
    if (n.raw) return n;
    if (n.bb[2] >= zc - 1e-6) return null;
    if (n.cyl) { const c = n.cyl, h = Math.min(c.h, zc - c.z); return { ...n, cyl: { ...c, h }, bb: [n.bb[0], n.bb[1], n.bb[2], n.bb[3], n.bb[4], c.z + h] }; }
    const polys = [];
    for (const p of n.polys) {
      const pts = clampPts(p.pts), flat = p.n[2] !== 0, zs = pts.map((q) => q[2]);
      if (!flat && Math.min(...zs) >= zc - 1e-6) continue;                       // a standing face wholly above the cut
      if (flat && p.pts[0][2] > zc + 1e-6 && p.n[2] === 1) { polys.push({ ...p, pts, lines: p.lines && [] }); continue; }
      const q = { ...p, pts };
      if (p.lines) { q.lines = p.lines.map((l) => l.map((v) => [v[0], v[1], Math.min(v[2], zc)])).filter((l) => !(l[0][2] >= zc - 1e-6 && l[1][2] >= zc - 1e-6)); if (!q.lines.length) delete q.lines; }
      polys.push(q);
    }
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
    return polys.length ? { ...n, polys, bb: b } : null;
  };
  return walk(node);
}
/* the dark backdrop of a doorway (the yard seen through it) is no wall */
export const isHole = (q) => !!q.hole;
const BACK_N = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };

export const SWITCH_IDS = ["main", "bunk", "study", "workshop", "hall", "deck", "cellar"];
export const SWITCH_NAMES = { main: "Main lamp", bunk: "Bunk lantern", study: "Study lamp", workshop: "Workshop lantern", hall: "Hall lights", deck: "Deck lights", cellar: "Cellar lantern" };

/* Options for the centerpiece design (../centerpiece.mjs; the owner, December 7, 2026), all off by default so the scene
   is as it was: step, the house at an earlier step (its rooms only, the main room furnished as at headquarters);
   centerpiece, the art as the main room's centerpiece; art, its frame and pieces ({ frame, pieces: [{ id, href }] }). */
export function buildHouse({ view = 0, S = S0, pre = "h", step = "hq", centerpiece = false, art = null } = {}) {
  const R = renderer({ view, S, W, D, pre }), pj = proj(view, S);
  const ctx = { view, W, D };
  const ST_ = STEPS.find((q) => q.id === step), roomIds = step === "hq" ? ROOM_IDS : ST_.rooms.slice();
  const sc = buildRoom(step, { view, mode: "inside", things: false, centerpiece });
  sc.solids = splitWalls(sc.solids);

  /* ---- the shell: finishes, panes, doorway ---- */
  const wallLeaf = (s) => s.polys && s.polys.length && Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - E && s.bb[5] - s.bb[2] >= 0.25 && s.bb[5] > 0.81;
  const wallKeys = new Set(sc.solids.filter(wallLeaf).map(bbKey));
  const defs = [];
  for (const id of HOUSE_IDS) {
    if (!roomIds.includes(id)) continue;
    const r = ROOMS[id];
    defs.push(finishScene(sc, { view, S, wall: ROOM_INFO[id].wall, pre: `${pre}${id[0]}${id[1]}`, wallKeys, interior: (x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1, roomAt: () => r }));
  }
  // the floors: each room's own flooring, laid on its floor slab
  const fl = finisher({ view, S, W, D, pre: `${pre}fl` });
  const floors = [];
  // the deck: a platform flush with the house floor (boards and a darker skirt) and a lawn patch below its steps
  const deckTone = ["var(--q-floor-wood-hi)", "var(--q-floor-wood)", "var(--q-floor-wood-lo)"];
  if (roomIds.includes("deck")) sc.floor.push(box(DECK.x0, DECK.y0, -0.65, DECK.x1 - DECK.x0, DECK.y1 - DECK.y0 - 0.0, 0.45, "woodDark"), platformSlab(deckTone), box(DECK.x0, DECK.lawn.y0, -0.65, DECK.x1 - DECK.x0, DECK.lawn.y1 - DECK.lawn.y0, 0.2, "grass"));
  for (const s of sc.floor) {
    if (!s.polys || !s.polys.length || !s.polys.some((p) => p.n[2] === 1 && p.mat != null)) continue;
    const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2, rid = roomAt(cx, cy);
    for (const p of s.polys) if (p.n[2] === 1 && typeof p.mat !== "undefined" && p.mat !== "grass" && rid && ROOM_INFO[rid].floor) { const u = fl.fill(ROOM_INFO[rid].floor, "f", false, [s.bb[0], s.bb[1]]); p.mat = [u, u, u]; delete p.lines; delete p.lineMat; }
    floors.push({ leaf: s, room: rid || "yard" });
  }
  defs.push(fl.defs());
  const panes = [], holes = [];
  for (const s of sc.solids) for (const p of s.polys || []) {
    if (Array.isArray(p.mat) && p.mat[1] === "var(--q-pane)" && p.n[2] === 0) { p.mat = [`url(#${pre}sky)`, `url(#${pre}sky)`, `url(#${pre}sky)`]; panes.push(p); }
    if (Array.isArray(p.mat) && p.mat[1] === "var(--vb-hole)") { p.mat = [`url(#${pre}yard)`, `url(#${pre}yard)`, `url(#${pre}yard)`]; holes.push(p); s.hole = true; }
  }
  // standing walls and what hangs in their frames, against low sills and trim
  const standing = [], low = [];
  for (const s of sc.solids) (s.bb[5] > 0.31 ? standing : low).push(s);
  const wallBoxes = sc.solids.filter((s) => Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - E && s.bb[5] - s.bb[2] > 0.1);
  /* is there a wall standing at this point of the plan, at this height? (a thing hangs only on a standing wall) */
  const standingAt = (x, y, z) => wallBoxes.some((s) => x >= s.bb[0] - 0.02 && x <= s.bb[3] + 0.02 && y >= s.bb[1] - 0.02 && y <= s.bb[4] + 0.02 && z >= s.bb[2] - E && z <= s.bb[5] + E);

  /* ---- the things ---- */
  const nodes = [];
  const add = (id, node, o = {}) => { if (!node) return null; const b = node.bb; nodes.push({ id, node, room: o.room || roomAt((b[0] + b[3]) / 2, (b[1] + b[4]) / 2) || nearestRoom((b[0] + b[3]) / 2, (b[1] + b[4]) / 2), shadow: o.shadow === undefined ? "floor" : o.shadow, ...o }); return node; };
  const dr = (spec, x, y, r, o = {}) => spec.draw(x, y, r, { ...ctx, ...o });
  const footR = (spec, r) => (r & 1 ? [spec.d, spec.w] : [spec.w, spec.d]);
  /* a thing by its centre and the way it faces (S: toward +y, W: -x, N: -y, E: +x) */
  const putC = (spec, cx, cy, face, o = {}) => { const r = typeof face === "number" ? face : FACE_R[face], [fw, fd] = footR(spec, r); return dr(spec, cx - fw / 2, cy - fd / 2, r, o); };
  const floorThing = (key, cx, cy, face, o = {}) => resolve(putC(FLOOR_THINGS[key], cx, cy, face, o), view, W, D);
  /* a thing on a wall: side of the room's wall (N, S, E, W), where it starts along the wall, its height; null if the wall is not standing */
  const hang = (spec, rm, side, a0, z, o = {}) => {
    const w = spec.w, d = spec.d;
    let x, y, r, px, py;
    if (side === "N") { x = a0; y = rm.y0; r = 0; px = a0 + w / 2; py = rm.y0 - 0.1; }
    else if (side === "S") { x = a0; y = rm.y1 - d; r = 2; px = a0 + w / 2; py = rm.y1 + 0.1; }
    else if (side === "W") { x = rm.x0; y = a0; r = 3; px = rm.x0 - 0.1; py = a0 + w / 2; }
    else { x = rm.x1 - d; y = a0; r = 1; px = rm.x1 + 0.1; py = a0 + w / 2; }
    const zz = o.z ?? spec.hang ?? z;
    if (!standingAt(px, py, spec.window ? 1.6 : zz + 0.2)) return null;
    return spec.window ? dr(spec, x, y, r, { ...o, z: undefined }) : dr(spec, x, y, r, { ...o, z: zz });
  };
  const obstacles = [];
  /* the walls and the door frames are obstacles too: every solid of the shell that stands on the floor and is tall enough to stop a body */
  sc.solids.forEach((q, i) => { if (q.bb[2] < 0.6 && q.bb[5] > 0.25 && q.polys && q.polys.length && !isHole(q)) obstacles.push({ id: `wall-${i}`, x0: +q.bb[0].toFixed(3), y0: +q.bb[1].toFixed(3), x1: +q.bb[3].toFixed(3), y1: +q.bb[4].toFixed(3) }); });
  const block = (id, node, pad = 0) => { const b = node.bb; if (b[5] - b[2] < 0.12 && b[5] < 0.12) return; obstacles.push({ id, x0: +(b[0] - pad).toFixed(3), y0: +(b[1] - pad).toFixed(3), x1: +(b[3] + pad).toFixed(3), y1: +(b[4] + pad).toFixed(3) }); };
  /* an open leaf is in the way only where it is drawn: a door whose wall is cut in this view has no leaf at all (a doorway, a clean gap) */
  const doorStands = (D) => { const w = doorway(D), mid = w.vertical ? [w.mid, (w.a0 + w.a1) / 2] : [(w.a0 + w.a1) / 2, w.mid]; return standingAt(mid[0], mid[1], 2.5); };
  for (const D of DOORS) if (doorStands(D)) for (const r of leafRects(D, 90)) obstacles.push(r);
  /* a thing that stands with its back to a wall: when that wall is cut in this view, the back is cut down with it */
  const exposed = (back) => { if (!back) return false; const [a, b] = rotVec(BACK_N[back][0], BACK_N[back][1], view); return a + b > 1e-6; };
  const cutBack = (node, back) => (node.bb[5] > CUT_Z + 0.25 && exposed(back) ? cutDown(node) : node);
  const solid = (id, node, o = {}) => { if (!o.noBlock) block(id, node); const shown = o.back ? cutBack(node, o.back) : node; if (shown !== node) cutIds.add(id); add(id, shown, o); return shown; };
  const cutIds = new Set();

  const lights = {}, targets = {}, extras = { spots: {} };

  /* ===== main room ===== */
  const MR = ROOMS.main;
  // the desk, freestanding in the middle: its computer and stool are placed below for this view
  const deskSpec = HERO.desk, dxy = [0.85, 0.95];
  const desk = dr(deskSpec, dxy[0], dxy[1], 0, { keyboard: false, lamp: false, thing: false });
  solid("desk", desk, { shadow: "floor" });
  const rug = putC(PROPS.rug, 2.05, 1.6, "S");
  add("rug", rug, { shadow: null, ground: true });
  add("mug", dr(DESK_THINGS.mug, 2.7, 1.12, 0, { z: DESK_SURFACE }), { shadow: "top", round: true });
  add("pencils", dr(DESK_THINGS.pencils, 1.0, 1.08, 0, { z: DESK_SURFACE }), { shadow: "top", round: true });

  // the bookcase on the north wall, the radio on it
  const bcShown = solid("bookcase", dr(HERO.library, 0.3, 0.02, 0), { back: "N" });
  // with the centerpiece the radio stands at the bookcase's west end, clear of the frame's foot
  if (!cutIds.has("bookcase")) add("radio", dr(PROPS.radio, centerpiece ? 0.32 : 0.62, 0.1, 0, { z: 1.2 }), { shadow: "top" });
  // the stove in the north-east corner, its pipe on up to the roof line
  const stove = floorThing("floor-stove", LAYOUT.stove.x, LAYOUT.stove.y, "S");
  tag(stove, "on-main flame", (p) => p && Array.isArray(p.mat) && /var\(--vb-(marigold|pumpkin|lit)\)/.test(p.mat[0]));
  for (const s of leaves([stove])) for (const p of s.polys || []) if (p.cls && p.cls.includes("on-main")) { const m = p.mat[0]; p.mat = flat(m.includes("lit") ? "sx-fire1" : m.includes("marigold") ? "sx-fire2" : "sx-fire3"); }
  solid("stove", stove, { back: "N" });
  const pipeLeaf = leaves([stove]).find((s) => s.axis);
  if (pipeLeaf && !cutIds.has("stove")) { const [px, py] = pipeLeaf.axis; add("pipe", group([cyl(px, py, 1.92, 0.068, 1.08, "iron"), cyl(px, py, 2.3, 0.082, 0.05, "brass"), cyl(px, py, 2.9, 0.11, 0.05, "steel")], { id: "pipe" }), { shadow: null, room: "main" }); }
  // the dog's bed with its cushion
  const dogBed = putC(HERO.petDog, 4.5, 3.35, "W");
  for (const s of leaves([dogBed])) for (const p of s.polys) { if (p.mat === "brick") p.mat = "olive"; else if (Array.isArray(p.mat) && /brick/.test(p.mat[0])) p.mat = flat("olive-lo"); }
  { const bb = dogBed.bb; const cush = group([box(bb[0] + 0.17, bb[1] + 0.17, 0.05, bb[3] - bb[0] - 0.34, bb[4] - bb[1] - 0.34, 0.15, "cloth"), box(bb[0] + 0.21, bb[1] + 0.21, 0.2, bb[3] - bb[0] - 0.42, bb[4] - bb[1] - 0.42, 0.02, "cream")]); solid("dogbed", group([...dogBed.items, cush], { id: "bed" }), {}); extras.dogBed = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2]; }
  // the chalkboard stands on the floor, written on both faces, so it reads from every view; the dog's bowls by its bed
  { const C = LAYOUT.chalk, bd = putC(CHALKBOARD, C.x, C.y, C.face); solid("chalkboard", bd, {});
    const sl = leaves([bd]).find((q) => q.polys && q.polys.some((p) => p.mat === "iron")).bb, thinX = sl[3] - sl[0] < sl[4] - sl[1];
    extras.chalk = { along: thinX ? "y" : "x", a0: thinX ? sl[1] : sl[0], a1: thinX ? sl[4] : sl[3], p0: thinX ? sl[0] : sl[1], p1: thinX ? sl[3] : sl[4], z0: sl[2], z1: sl[5], at: [C.x, C.y] };
    const B = LAYOUT.bowls; { const bw = putC(BOWLS_SPEC, B.x, B.y, "S"); solid("bowls", bw, {}); const q = bw.bb; if (!obstacles.some((o) => o.id === "bowls")) obstacles.push({ id: "bowls", x0: +q[0].toFixed(3), y0: +q[1].toFixed(3), x1: +q[3].toFixed(3), y1: +q[4].toFixed(3) }); } extras.bowls = [B.x, B.y]; }
  // the main lamp against the north wall under the window, clear of the doorways: its rocker faces +u in this view
  const lampC = [LAYOUT.lampMain.x, LAYOUT.lampMain.y];
  const lamp = putC(PROPS.floorLamp, lampC[0], lampC[1], rotFacing(1, 0, view));
  renameCls(lamp, "lamp", "main");
  solid("lamp-main", lamp, { round: true });
  { const o = dirW(0.13, 0, view); targets.main = { kind: "low", pos: [lampC[0] + o[0], lampC[1] + o[1], 0.09], e: 0, t: 0.35 }; lights.main = { at: [lampC[0], lampC[1], 1.4], kind: "lamp" }; }
  // the computer: it faces the stool, which is solved so that the fingertips land on the keyboard
  const seat = solveSeat(view, S);
  add("computer", seat.computer, { shadow: "top", id: "computer" });
  const stoolNode = putC(PROPS.stool, seat.x, seat.y, "S");
  solid("stool", stoolNode, { round: true });
  seat.stool = stoolNode;
  // on the walls: a picture over the bookcase, a clock, curtains at the window
  const spot = centerpiece && CENTER_SPOTS[step];
  if (!spot) add("picture", hang(PROPS.picture, MR, "N", 0.55, 1.75, { z: 1.75 }), { shadow: "wall" });
  else {
    // the centerpiece over the desk, where the picture and the back window were; the art laid on the wall behind the frame, the light's wash over it
    const cs = centerSpec(art && art.frame), node = hang(cs, MR, spot.side, spot.a0, spot.z);
    if (node) add("centerpiece", node, { shadow: "wall", frame: cs.frame, ...artSvg({ pj, pre, num: R.num, frame: cs.frame, a0: spot.a0, z: spot.z, y0: MR.y0, pieces: (art && art.pieces) || [] }) });
  }
  if (LAYOUT.chalkTry) { const T = LAYOUT.chalkTry; add("chalkwall", hang(WALL_CHALK, MR, T.side, T.a0, T.z ?? 1.45), { shadow: "wall" }); }
  add("clock", hang(WALL_THINGS.clock, MR, "N", 3.45, 1.7), { shadow: "wall" });
  add("curtains-main", hang(WINDOW_THINGS.curtains, MR, "E", 2.3, 0), { shadow: "wall" });
  // the back window's curtains go with it: to the south wall from the Hut to the Lodge, and away at headquarters (room-hq.mjs openingsFor)
  if (!centerpiece) add("curtains-main-n", hang(WINDOW_THINGS.curtains, MR, "N", 1.9, 0), { shadow: "wall" });
  else if (step !== "hq") add("curtains-main-s", hang(WINDOW_THINGS.curtains, MR, "S", 3.3, 0), { shadow: "wall" });

  /* ===== bunk room ===== */
  const BR = ROOMS.bunk;
  const BD = LAYOUT.bed, bedStatic = dr(MORE.bed, BD.x, BD.y, BD.r);
  solid("bed", bedStatic, {});
  extras.bed = { x0: BD.x, y0: BD.y, w: BD.r & 1 ? 1.1 : 2, d: BD.r & 1 ? 2 : 1.1 };
  add("mat-bunk", floorThing("floor-mat", -2.2, 2.55, "S"), { shadow: null, ground: true });
  const LK = LAYOUT.locker;
  solid("locker", floorThing("floor-locker", LK.x, LK.y, LK.face), {});
  const lb = lantern("bunk");
  const lanternB = putC(lb, LK.x, LK.y, "S", { z: 0.52 });
  add("lantern-bunk", lanternB, { shadow: "top" });
  targets.bunk = { kind: "mid", pos: [LK.x, LK.y + 0.07, 0.52 + LANTERN.base + 0.1], e: 195, t: 0.42 };
  lights.bunk = { at: [LK.x, LK.y, 0.52 + 0.4], kind: "lantern" };
  add("curtains-bunk", hang(WINDOW_THINGS.curtains, BR, "N", -2.35, 0), { shadow: "wall" });
  add("shelf-bunk", hang(HERO.shelfBamboo, BR, "S", -1.0, 1.5), { shadow: "wall" });

  /* ===== study ===== */
  const ST = ROOMS.study;
  solid("bookcase-a", dr(THINGS.bookcase, -7.4, 0.02, 0), { back: "N" });
  const BB = LAYOUT.bookcaseB;
  solid("bookcase-b", dr(HERO.library, BB.x, BB.y, BB.r), { back: "S" });
  add("rug-study", floorThing("floor-rug-blue", -5.9, 1.5, "S"), { shadow: null, ground: true });
  // the armchair turns to face +u, so the reader sits with its back to the chair back and its face to the right
  const chairC = [LAYOUT.armchair.x, LAYOUT.armchair.y], chairR = rotFacing(1, 0, view);
  const chair = putC(MORE.armchair, chairC[0], chairC[1], chairR);
  solid("armchair", chair, {});
  const SL = LAYOUT.lampStudy, slamp = putC(PROPS.floorLamp, SL.x, SL.y, rotFacing(1, 0, view));
  renameCls(slamp, "lamp", "study");
  solid("lamp-study", slamp, { round: true });
  { const o = dirW(0.13, 0, view); targets.study = { kind: "low", pos: [SL.x + o[0], SL.y + o[1], 0.09], e: 0, t: 0.35 }; lights.study = { at: [SL.x, SL.y, 1.4], kind: "lamp" }; }
  const STB = LAYOUT.sideTable, table = putC(SIDE_TABLE, STB.x, STB.y, "S");
  solid("side-table", table, { round: true });
  add("globe", putC(GLOBE, STB.x, STB.y, "S", { z: SIDE_TOP }), { shadow: "top", round: true });
  add("map", hang(WALL_THINGS.map, ST, "W", 0.02, 1.25), { shadow: "wall" });
  add("curtains-study", hang(WINDOW_THINGS.curtains, ST, "N", -5, 0), { shadow: "wall" });
  extras.chair = { x: chairC[0], y: chairC[1], r: chairR };

  /* ===== workshop ===== */
  const WS = ROOMS.workshop;
  const benchX = -6.9, benchY = 6.43;
  solid("workbench", dr(MORE.workbench, benchX, benchY, 2), {});
  solid("stool-bench", putC(PROPS.stool, -6.5, 5.55, "S"), { round: true });
  // a pegboard hangs on the workshop's west wall or its east wall, whichever stands in this view
  add("peg-board-w", hang(PEG_BOARD, WS, "W", 5.88, 0.95), { shadow: "wall" });
  add("peg-board-e", hang(PEG_BOARD, WS, "E", 3.45, 0.95), { shadow: "wall" });
  solid("jar-shelf", dr(JAR_SHELF, -7.48, 3.4, 3), { back: "W" });
  const chestN = floorThing("floor-chest", -3.87, 6.75, "W");
  solid("chest", chestN, {});
  add("lantern-workshop", putC(lantern("workshop"), -3.87, 6.75, "S", { z: TABLE_TOP }), { shadow: "top" });
  targets.workshop = { kind: "mid", pos: [-3.87, 6.75 + 0.07, TABLE_TOP + LANTERN.base + 0.1], e: 195, t: 0.42 };
  lights.workshop = { at: [-3.87, 6.75, TABLE_TOP + 0.4], kind: "lantern" };
  /* the hatch to the cellar: a dark opening in the floor, a low frame of boards on three sides, and the first treads going down into it;
     the south end is open, and a walker stands on its lip (cellar-plan.mjs) */
  {
    const hole = box(HATCH.x0, HATCH.y0, 0.003, HATCH.x1 - HATCH.x0, HATCH.y1 - HATCH.y0, 0.01, "iron");
    for (const p of hole.polys) p.mat = flat("sx-ao");
    add("hatch-hole", hole, { shadow: null, ground: true });
    const trd = [0, 1, 2].map((i) => box(STAIR.x0, STAIR.top - STAIR.run * (i + 1), treadTop(i) - 0.14, STAIR.x1 - STAIR.x0, STAIR.run, 0.14, "wood"));
    const fr = [box(HATCH.x0 - 0.08, HATCH.y0 - 0.08, 0, HATCH.x1 - HATCH.x0 + 0.08, 0.08, 0.1, "woodDark"), box(HATCH.x0 - 0.08, HATCH.y0, 0, 0.08, HATCH.y1 - HATCH.y0, 0.1, "woodDark")];
    const frame = group([...fr, ...trd], { id: "hatch" });
    solid("hatch", frame, { shadow: "floor" });
    const o = obstacles.find((q) => q.id === "hatch"); if (o) o.y1 = +(STAIR.top + 0.1).toFixed(3);
  }
  add("curtains-workshop", hang(WINDOW_THINGS.curtains, WS, "W", 4.6, 0), { shadow: "wall" });

  /* ===== trophy hall ===== */
  const HL = ROOMS.hall;
  solid("case-a", putC(DISPLAY_CASE, LAYOUT.caseA.x, LAYOUT.caseA.y, "W"), {});
  solid("case-b", putC(DISPLAY_CASE, 2.2, 6.75, "W"), {});
  solid("case-c", putC(DISPLAY_CASE, 3.9, 6.68, "S"), {});
  solid("pedestal-1", putC(pedestal(false), 1.6, 6.5, "S"), {});
  solid("pedestal-2", putC(pedestal(true), 4.35, 5.7, "S"), {});
  solid("flag-stand", dr(FLAG_STAND, 4.2, 4.42, 0), {});
  const post = putC(switchPost("hall"), 1.2, 4.55, "S");
  solid("post-hall", post, {});
  targets.hall = { kind: "mid", pos: [1.2, 4.55 + 0.08, 0.84], e: 195, t: 0.42 };
  lights.hall = { kind: "strings" };
  add("pennants", hang(WALL_THINGS.pennants, HL, "E", 4.3, 1.9), { shadow: "wall" });
  add("curtains-hall", hang(WINDOW_THINGS.curtains, HL, "E", 5.1, 0), { shadow: "wall" });
  /* ===== the deck: in the courtyard, through the glazed door in the hall's west wall ===== */
  const DK = ROOMS.deck, near = (nx, ny) => { const r = rotVec(nx, ny, view); return r[0] + r[1] > 1e-6; };       // is the side whose outward normal is (nx, ny) on the camera's near side?
  // the rail runs on the open sides: the south edge either side of the steps, and the west and east edges beyond the wings' fronts; a near run is cut to a low sill, as a wall is
  const RY = DECK.y1 - 0.06, STP = DECK.steps;
  solid("rail-sw", railRun("rail-sw", "x", DECK.x0 + 0.04, STP.x0 - 0.08, RY, near(0, 1)), { round: false });
  solid("rail-se", railRun("rail-se", "x", STP.x1 + 0.08, DECK.x1 - 0.04, RY, near(0, 1)), {});
  solid("rail-w", railRun("rail-w", "y", 7.45, RY - 0.04, DECK.x0 + 0.05, near(-1, 0)), {});
  solid("rail-e", railRun("rail-e", "y", 7.45, RY - 0.04, DECK.x1 - 0.05, near(1, 0)), {});
  // two steps down to the lawn, with a cheek of boards at each side
  // the steps and their two cheek boards are one thing, so the walkers on them sort against one box
  solid("step-a", group([box(STP.x0, STP.y0, -DECK.drop, STP.x1 - STP.x0, STP.tread, 0.3, "woodDark"), box(STP.x0, STP.y0 + STP.tread, -DECK.drop, STP.x1 - STP.x0, STP.tread, 0.15, "woodDark"),
    box(STP.x0 - 0.08, STP.y0, -DECK.drop, 0.08, STP.y1 - STP.y0, DECK.drop, "woodDark"), box(STP.x1, STP.y0, -DECK.drop, 0.08, STP.y1 - STP.y0, DECK.drop, "woodDark")], { id: "step-a" }), { sz: -DECK.drop, noBlock: true });
  obstacles.push({ id: "cheek-w", x0: +(STP.x0 - 0.08).toFixed(3), y0: STP.y0, x1: STP.x0, y1: +STP.y1.toFixed(3) }, { id: "cheek-e", x0: STP.x1, y0: STP.y0, x1: +(STP.x1 + 0.08).toFixed(3), y1: +STP.y1.toFixed(3) });
  // the lights: two tall posts at the south corners, a string between them; the east post carries the switch
  const PW = [DECK.x0 + 0.2, 7.8], PE = [DECK.x1 - 0.2, 7.8];
  solid("post-deck-w", putC(lightPost("deck-w", false), PW[0], PW[1], "S"), {});
  const postE = putC(lightPost("deck", true), PE[0], PE[1], "S");
  solid("post-deck", postE, {});
  targets.deck = { kind: "mid", pos: [PE[0], PE[1] + 0.08, 0.84], e: 195, t: 0.42 };
  lights.deck = { kind: "strings" };
  extras.deckStrings = { a: [PW[0], PW[1], POST_TOP], b: [PE[0], PE[1], POST_TOP] };
  // a seat for each of two: the chairs turn to face +u (screen right), where the gorilla looks when it sits; a round table with a mug between them
  const chairR2 = rotFacing(1, 0, view), CA = [-2.75, 4.8], CB = [-2.75, 6.4];
  solid("deck-chair-a", putC(deckChair("deck-chair-a"), CA[0], CA[1], chairR2), {});
  solid("deck-chair-b", putC(deckChair("deck-chair-b"), CB[0], CB[1], chairR2), {});
  const TB = [-2.75, 5.62];
  solid("deck-table", putC(SIDE_TABLE, TB[0], TB[1], "S"), { round: true });
  extras.deckChair = { x: CA[0], y: CA[1], r: chairR2 }; extras.deckChairB = { x: CB[0], y: CB[1], r: chairR2 };
  solid("telescope", putC(telescope, -2.45, 7.2, "S"), {});
  extras.telescope = { x: -2.45, y: 7.2 - 0.28, z: 0.95 };
  solid("plant", putC(potPlant("plant", 1.25), -0.6, 7.3, "S"), { round: true });
  solid("pot-deck-a", putC(potPlant("pot-deck-a", 0.95), -3.0, 6.95, "S"), { round: true });
  solid("pot-deck-b", putC(potPlant("pot-deck-b", 0.7, "pine"), -0.55, 7.35, "S"), { round: true });

  /* ===== the doors: a leaf hinged at one jamb, open, standing square to the wall in the room it swings into ===== */
  const doorInfo = {};
  for (const D of DOORS) {
    if (!roomIds.includes(D.a) || (D.b && !roomIds.includes(D.b))) continue;
    const w = doorway(D), mid = w.vertical ? [w.mid, (w.a0 + w.a1) / 2] : [(w.a0 + w.a1) / 2, w.mid];
    const stands = doorStands(D), into = roomAt(mid[0] + D.into[0] * 0.6, mid[1] + D.into[1] * 0.6) || "main";
    /* where the wall is cut the leaf is not drawn at all: the gap in the low wall, the stone sill flat in it and the two jamb
       stubs cut like the wall are the doorway (a leaf cut to the same height read as a slab lying on the floor) */
    if (stands) add(`door-${D.id}`, doorLeaf(D, 90), { shadow: "floor", room: into, noBlock: true });
    doorInfo[D.id] = { stands, room: into };
  }

  // glass is clear: trophies show through
  for (const q of nodes) clearGlass(q.node);
  // an earlier step has only its own rooms: what stands in the others, and their lights, go
  if (step !== "hq") {
    for (let i = nodes.length - 1; i >= 0; i--) if (!roomIds.includes(nodes[i].room)) nodes.splice(i, 1);
    for (const k of Object.keys(lights)) if (!roomIds.includes(k)) delete lights[k];
  }

  /* ---- the figures' static places: the seated gorilla at the desk and the dog in its bed ---- */
  extras.seat = seat;
  const nav = { obstacles };
  /* where a room's task is done (world), and the spot the dog lies down */
  return { view, S, R, pj, ctx, pre, sc, step, roomIds, doorInfo, cutIds, shell: { defs, floors, standing, low, panes, holes, wallBoxes }, nodes, seat, lights, targets, extras, nav, standingAt };

  /* ---- the desk's computer and stool for this view ----
     The seated pose puts the fingertips on the keys with the hip a fixed screen distance to the left of the keyboard
     (or to the right, mirrored), so in the world the seat lies diagonally out from the keyboard. The computer is slid
     along the desk until that seat falls just outside the desk's edge, clear of everything else, and turned to face it. */
  function solveSeat(view, S) {
    const f = S / K_MARK, pose = deskPose(SEAT_DZ, DESK_RAISE), c = keyContact(pose), hip = pose.hip, pjv = proj(view, S);
    const dk = { x0: dxy[0], y0: dxy[1], x1: dxy[0] + 2.4, y1: dxy[1] + 1.2 };
    const others = obstacles.filter((o) => o.id !== "desk");
    // and the aprons in front of the main room's doorways stay clear, so no walk is shut off
    others.push({ x0: 0, y0: 1.25, x1: 1.0, y1: 2.5 }, { x0: 1.75, y0: 3.25, x1: 3.0, y1: 4.0 }, { x0: 4.0, y0: 0.5, x1: 5.0, y1: 1.75 }, { x0: 3.25, y0: 0.95, x1: 5.0, y1: 3.0 });
    const rectDist = (x, y, r) => Math.hypot(Math.max(r.x0 - x, 0, x - r.x1), Math.max(r.y0 - y, 0, y - r.y1));
    let best = null;
    for (let rc = 0; rc < 4; rc++) {
      const comp = HERO.desktop.build({ screen: "lit" });
      const placed = place(comp, rc, HERO.desktop.w, HERO.desktop.d, 0, 0);
      const kbLeaf = leaves([placed]).find((s) => s.polys.some((p) => p.mat === "cloth" && p.lines));
      const [fw, fd] = rc & 1 ? [HERO.desktop.d, HERO.desktop.w] : [HERO.desktop.w, HERO.desktop.d];
      const kc0 = [(kbLeaf.bb[0] + kbLeaf.bb[3]) / 2, (kbLeaf.bb[1] + kbLeaf.bb[4]) / 2], kz = kbLeaf.bb[5] + DESK_SURFACE;
      const fv = [[0, 1], [-1, 0], [0, -1], [1, 0]][rc];
      for (const mir of [false, true]) for (let kx = dk.x0 + 0.3; kx <= dk.x1 - 0.3 + 1e-6; kx += 0.1) for (let ky = dk.y0 + 0.3; ky <= dk.y1 - 0.3 + 1e-6; ky += 0.1) {
        const off = [kx - kc0[0], ky - kc0[1]];
        if (off[0] < dk.x0 + 0.04 || off[1] < dk.y0 + 0.04 || off[0] + fw > dk.x1 - 0.04 || off[1] + fd > dk.y1 - 0.04) continue;
        const K = pjv(kx, ky, kz);
        const hipS = [K[0] - (mir ? -1 : 1) * f * (c[0] - hip[0]), K[1] - f * (c[1] - hip[1])];
        const [sx, sy] = unproj(view, hipS[0], hipS[1], SEAT_TOP, S);
        if (!(sx > 0.45 && sx < 4.55 && sy > 0.45 && sy < 3.55)) continue;
        if (sy < dk.y0 + 0.25) continue;                          // not behind the desk: the corridor there is too narrow to walk out of
        const dd = rectDist(sx, sy, dk);
        if (dd < 0.1 || dd > 0.5) continue;
        if (others.some((o) => rectDist(sx, sy, o) < 0.42)) continue;
        const toS = [sx - kx, sy - ky], facing = (toS[0] * fv[0] + toS[1] * fv[1]) / Math.hypot(...toS);
        if (facing < 0.5) continue;
        const cost = Math.abs(dd - 0.24) * 2 + (1 - facing) + (mir ? 0.1 : 0) + Math.hypot(sx - 2.4, sy - 3.0) * 0.05;
        if (!best || cost < best.cost) best = { cost, rc, mir, x: sx, y: sy, hipS, K, kb: [kx, ky, kz], off, placed, pose, f };
      }
    }
    if (!best) throw new Error(`no seat at the desk in view ${view}`);
    const final = move(best.placed, best.off[0], best.off[1], DESK_SURFACE);
    for (const s of leaves([final])) for (const p of s.polys) if (Array.isArray(p.mat) && p.mat[0] === "var(--vb-sky)") { p.mat = flat("sx-screen"); p.lineMat = flat("sx-screen-ink"); p.cls = "screen"; }
    best.computer = final; delete best.placed;
    return best;
  }
}
