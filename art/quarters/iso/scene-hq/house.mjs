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
import { W, D, S as S0, ROOM_IDS, ROOM_INFO, ROOMS, roomAt, nearestRoom, FACE_R, DOORS, proj, unproj, rot, rotVec } from "./hq-lib.mjs";
import { lantern, LANTERN, switchPost, POST, PEG_RACK, JAR_SHELF, SIDE_TABLE, SIDE_TOP, GLOBE, GLOBE_H, pedestal, FLAG_STAND, DISPLAY_CASE, clearGlass } from "./stand-ins.mjs";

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
const XS = [...new Set(ROOM_IDS.flatMap((id) => [ROOMS[id].x0, ROOMS[id].x1]))].sort((a, b) => a - b);
const YS = [...new Set(ROOM_IDS.flatMap((id) => [ROOMS[id].y0, ROOMS[id].y1]))].sort((a, b) => a - b);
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

export const SWITCH_IDS = ["main", "bunk", "study", "workshop", "hall"];
export const SWITCH_NAMES = { main: "Main lamp", bunk: "Bunk lantern", study: "Study lamp", workshop: "Workshop lantern", hall: "Hall lights" };

export function buildHouse({ view = 0, S = S0, pre = "h" } = {}) {
  const R = renderer({ view, S, W, D, pre }), pj = proj(view, S);
  const ctx = { view, W, D };
  const sc = buildRoom("hq", { view, mode: "inside", things: false });
  sc.solids = splitWalls(sc.solids);

  /* ---- the shell: finishes, panes, doorway ---- */
  const wallLeaf = (s) => s.polys && s.polys.length && Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) >= 0.25 - E && s.bb[5] - s.bb[2] >= 0.25 && s.bb[5] > 0.81;
  const wallKeys = new Set(sc.solids.filter(wallLeaf).map(bbKey));
  const defs = [];
  for (const id of ROOM_IDS) {
    const r = ROOMS[id];
    defs.push(finishScene(sc, { view, S, wall: ROOM_INFO[id].wall, pre: `${pre}${id[0]}${id[1]}`, wallKeys, interior: (x, y) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1, roomAt: () => r }));
  }
  // the floors: each room's own flooring, laid on its floor slab
  const fl = finisher({ view, S, W, D, pre: `${pre}fl` });
  const floors = [];
  for (const s of sc.floor) {
    if (!s.polys || !s.polys.length || !s.polys.some((p) => p.n[2] === 1 && p.mat != null)) continue;
    const cx = (s.bb[0] + s.bb[3]) / 2, cy = (s.bb[1] + s.bb[4]) / 2, rid = roomAt(cx, cy);
    for (const p of s.polys) if (p.n[2] === 1 && typeof p.mat !== "undefined" && p.mat !== "grass" && rid) { const u = fl.fill(ROOM_INFO[rid].floor, "f", false, [s.bb[0], s.bb[1]]); p.mat = [u, u, u]; delete p.lines; delete p.lineMat; }
    floors.push({ leaf: s, room: rid || "yard" });
  }
  defs.push(fl.defs());
  const panes = [], holes = [];
  for (const s of sc.solids) for (const p of s.polys || []) {
    if (Array.isArray(p.mat) && p.mat[1] === "var(--q-pane)" && p.n[2] === 0) { p.mat = [`url(#${pre}sky)`, `url(#${pre}sky)`, `url(#${pre}sky)`]; panes.push(p); }
    if (Array.isArray(p.mat) && p.mat[1] === "var(--vb-hole)") { p.mat = [`url(#${pre}yard)`, `url(#${pre}yard)`, `url(#${pre}yard)`]; holes.push(p); }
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
  const block = (id, node, pad = 0) => { const b = node.bb; if (b[5] - b[2] < 0.12 && b[5] < 0.12) return; obstacles.push({ id, x0: +(b[0] - pad).toFixed(3), y0: +(b[1] - pad).toFixed(3), x1: +(b[3] + pad).toFixed(3), y1: +(b[4] + pad).toFixed(3) }); };
  const solid = (id, node, o = {}) => { add(id, node, o); if (!o.noBlock) block(id, node); return node; };

  const lights = {}, targets = {}, extras = { spots: {} };

  /* ===== main room ===== */
  const MR = ROOMS.main;
  // the desk, freestanding in the middle: its computer and stool are placed below for this view
  const deskSpec = HERO.desk, dxy = [1.4, 1.45];
  const desk = dr(deskSpec, dxy[0], dxy[1], 0, { keyboard: false, lamp: false, thing: false });
  solid("desk", desk, { shadow: "floor" });
  const rug = putC(PROPS.rug, 2.6, 2.1, "S");
  add("rug", rug, { shadow: null, ground: true });
  add("mug", dr(DESK_THINGS.mug, 3.25, 1.62, 0, { z: DESK_SURFACE }), { shadow: "top", round: true });
  add("pencils", dr(DESK_THINGS.pencils, 1.55, 1.58, 0, { z: DESK_SURFACE }), { shadow: "top", round: true });

  // the bookcase on the north wall, the radio on it
  solid("bookcase", dr(HERO.library, 0.3, 0.02, 0), {});
  add("radio", dr(PROPS.radio, 0.62, 0.1, 0, { z: 1.2 }), { shadow: "top" });
  // the stove in the north-east corner, its pipe on up to the roof line
  const stove = floorThing("floor-stove", 4.45, 0.42, "S");
  tag(stove, "on-main flame", (p) => p && Array.isArray(p.mat) && /var\(--vb-(marigold|pumpkin|lit)\)/.test(p.mat[0]));
  for (const s of leaves([stove])) for (const p of s.polys || []) if (p.cls && p.cls.includes("on-main")) { const m = p.mat[0]; p.mat = flat(m.includes("lit") ? "sx-fire1" : m.includes("marigold") ? "sx-fire2" : "sx-fire3"); }
  solid("stove", stove, {});
  const pipeLeaf = leaves([stove]).find((s) => s.axis);
  if (pipeLeaf) { const [px, py] = pipeLeaf.axis; add("pipe", group([cyl(px, py, 1.92, 0.068, 1.08, "iron"), cyl(px, py, 2.3, 0.082, 0.05, "brass"), cyl(px, py, 2.9, 0.11, 0.05, "steel")], { id: "pipe" }), { shadow: null, room: "main" }); }
  // the dog's bed with its cushion
  const dogBed = putC(HERO.petDog, 4.2, 3.22, "S");
  for (const s of leaves([dogBed])) for (const p of s.polys) { if (p.mat === "brick") p.mat = "olive"; else if (Array.isArray(p.mat) && /brick/.test(p.mat[0])) p.mat = flat("olive-lo"); }
  { const bb = dogBed.bb; const cush = group([box(bb[0] + 0.17, bb[1] + 0.17, 0.05, bb[3] - bb[0] - 0.34, bb[4] - bb[1] - 0.34, 0.15, "cloth"), box(bb[0] + 0.21, bb[1] + 0.21, 0.2, bb[3] - bb[0] - 0.42, bb[4] - bb[1] - 0.42, 0.02, "cream")]); solid("dogbed", group([...dogBed.items, cush], { id: "bed" }), {}); extras.dogBed = [(bb[0] + bb[3]) / 2, (bb[1] + bb[4]) / 2]; }
  // the main lamp against the north wall under the window, clear of the doorways: its rocker faces +u in this view
  const lampC = [3.4, 0.45];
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
  add("picture", hang(PROPS.picture, MR, "N", 0.55, 1.75, { z: 1.75 }), { shadow: "wall" });
  add("clock", hang(WALL_THINGS.clock, MR, "N", 3.45, 1.7), { shadow: "wall" });
  add("curtains-main", hang(WINDOW_THINGS.curtains, MR, "E", 2.3, 0), { shadow: "wall" });
  add("curtains-main-n", hang(WINDOW_THINGS.curtains, MR, "N", 1.9, 0), { shadow: "wall" });

  /* ===== bunk room ===== */
  const BR = ROOMS.bunk;
  const bedStatic = dr(MORE.bed, -3.2, 0.06, 0);
  solid("bed", bedStatic, {});
  extras.bed = { x0: -3.2, y0: 0.06, w: 2, d: 1.1 };
  add("mat-bunk", floorThing("floor-mat", -2.2, 2.55, "S"), { shadow: null, ground: true });
  solid("locker", floorThing("floor-locker", -1.85, 3.54, "N"), {});
  const lb = lantern("bunk");
  const lanternB = putC(lb, -1.85, 3.54, "S", { z: 0.52 });
  add("lantern-bunk", lanternB, { shadow: "top" });
  targets.bunk = { kind: "mid", pos: [-1.85, 3.54 + 0.07, 0.52 + LANTERN.base + 0.1], e: 195, t: 0.42 };
  lights.bunk = { at: [-1.85, 3.54, 0.52 + 0.4], kind: "lantern" };
  add("curtains-bunk", hang(WINDOW_THINGS.curtains, BR, "N", -2.35, 0), { shadow: "wall" });
  add("shelf-bunk", hang(HERO.shelfBamboo, BR, "S", -3.0, 1.5), { shadow: "wall" });

  /* ===== study ===== */
  const ST = ROOMS.study;
  solid("bookcase-a", dr(THINGS.bookcase, -7.4, 0.02, 0), {});
  solid("bookcase-b", dr(HERO.library, -4.95, 2.43, 2), {});
  add("rug-study", floorThing("floor-rug-blue", -5.9, 1.5, "S"), { shadow: null, ground: true });
  // the armchair turns to face +u, so the reader sits with its back to the chair back and its face to the right
  const chairC = [-6.45, 1.35], chairR = rotFacing(1, 0, view);
  const chair = putC(MORE.armchair, chairC[0], chairC[1], chairR);
  solid("armchair", chair, {});
  const slamp = putC(PROPS.floorLamp, -7.1, 2.42, rotFacing(1, 0, view));
  renameCls(slamp, "lamp", "study");
  solid("lamp-study", slamp, { round: true });
  { const o = dirW(0.13, 0, view); targets.study = { kind: "low", pos: [-7.1 + o[0], 2.42 + o[1], 0.09], e: 0, t: 0.35 }; lights.study = { at: [-7.1, 2.42, 1.4], kind: "lamp" }; }
  const table = putC(SIDE_TABLE, -5.55, 0.98, "S");
  solid("side-table", table, { round: true });
  add("globe", putC(GLOBE, -5.55, 0.98, "S", { z: SIDE_TOP }), { shadow: "top", round: true });
  add("map", hang(WALL_THINGS.map, ST, "W", 0.02, 1.25), { shadow: "wall" });
  add("curtains-study", hang(WINDOW_THINGS.curtains, ST, "N", -5, 0), { shadow: "wall" });
  extras.chair = { x: chairC[0], y: chairC[1], r: chairR };

  /* ===== workshop ===== */
  const WS = ROOMS.workshop;
  const benchX = -6.7, benchY = 6.43;
  solid("workbench", dr(MORE.workbench, benchX, benchY, 2), {});
  solid("stool-bench", putC(PROPS.stool, -6.5, 5.55, "S"), { round: true });
  solid("peg-rack", dr(PEG_RACK, -4.95, 3.27, 0), {});
  solid("jar-shelf", dr(JAR_SHELF, -7.48, 3.4, 3), {});
  const chestN = floorThing("floor-chest", -3.87, 5.8, "W");
  solid("chest", chestN, {});
  add("lantern-workshop", putC(lantern("workshop"), -3.87, 5.8, "S", { z: TABLE_TOP }), { shadow: "top" });
  targets.workshop = { kind: "mid", pos: [-3.87, 5.8 + 0.07, TABLE_TOP + LANTERN.base + 0.1], e: 195, t: 0.42 };
  lights.workshop = { at: [-3.87, 5.8, TABLE_TOP + 0.4], kind: "lantern" };
  add("curtains-workshop", hang(WINDOW_THINGS.curtains, WS, "W", 4.6, 0), { shadow: "wall" });

  /* ===== trophy hall ===== */
  const HL = ROOMS.hall;
  solid("case-a", putC(DISPLAY_CASE, 0.78, 5.0, "W"), {});
  solid("case-b", putC(DISPLAY_CASE, 0.78, 6.45, "W"), {});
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
  // the courtyard: a plant, so the grass is not bare
  solid("plant", floorThing("floor-plant", -1.8, 6.1, "S"), { round: true, room: "yard", foot: 0.5 });

  // glass is clear: trophies show through
  for (const q of nodes) clearGlass(q.node);

  /* ---- the figures' static places: the seated gorilla at the desk and the dog in its bed ---- */
  extras.seat = seat;
  const nav = { obstacles };
  /* where a room's task is done (world), and the spot the dog lies down */
  return { view, S, R, pj, ctx, pre, sc, shell: { defs, floors, standing, low, panes, holes, wallBoxes }, nodes, seat, lights, targets, extras, nav, standingAt };

  /* ---- the desk's computer and stool for this view ----
     The seated pose puts the fingertips on the keys with the hip a fixed screen distance to the left of the keyboard
     (or to the right, mirrored), so in the world the seat lies diagonally out from the keyboard. The computer is slid
     along the desk until that seat falls just outside the desk's edge, clear of everything else, and turned to face it. */
  function solveSeat(view, S) {
    const f = S / K_MARK, pose = deskPose(SEAT_DZ, DESK_RAISE), c = keyContact(pose), hip = pose.hip, pjv = proj(view, S);
    const dk = { x0: dxy[0], y0: dxy[1], x1: dxy[0] + 2.4, y1: dxy[1] + 1.2 };
    const others = obstacles.filter((o) => o.id !== "desk");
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
