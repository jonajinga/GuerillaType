/* A copy of ../room.mjs for the headquarters scene: the same house, with its five doorways widened to 1.25 so a gorilla on all fours reads as fitting through them. Nothing else is changed; the want is
   listed in NOTES.md ("For the kit").

   The isometric house for the five steps (design batch D1, round 3: the house grows).
   Each step keeps the rooms of the step before and adds one, so the plan and the outline grow:
     Tent       one canvas room (4 by 4)
     Hut        main room 5 by 4 (desk, window) and a bunk room 3 by 4 through an inner doorway
     Bungalow   + a study 4 by 3 (bookcase, armchair, rug)
     Lodge      + a workshop 4 by 4 (workbench): the plan is an L
     Field HQ   + a trophy hall 5 by 3 (two cabinets): a U round a courtyard
   World coordinates: x east, y south, z up, one unit a floor square. The main room is always at
   x 0..5, y 0..4 (so scene.W, scene.D are the main room's size and the rooms of the other wings lie at
   negative x or beyond y = 4). Walls are 0.25 thick, inner walls as thick as outer ones, built on a
   0.25 grid of cells: a wall cell is any cell touching a floor cell. Walls are 3 high (the tent's ridge
   is 3). Two modes: "inside" (any wall on the camera-near side of a room drops to a sill of 0.3, in
   each of the four views; an inner wall is near-side of one of its two rooms in every view, so inner
   walls are always sills and every room's floor and back walls show) and "outside" (every outer wall
   full height, each wing with its own gabled roof, abutting or meeting its neighbours). Things
   (things.mjs, things-more.mjs) keep their places in every view. */

import { box, roofShell, roofWing, group, place, rotVec, aoFloor } from "../kit.mjs";
import { THINGS, lowBookcase, makeRug } from "../things.mjs";
import { MORE } from "../things-more.mjs";

export const WALL_H = 3, SILL = 0.3, T = 0.25;
const G = 0.25; // the cell
/* The rooms of the house (interior rectangles), each with its floor and the direction of its ridge. */
export const ROOMS = {
  main: { id: "main", name: "Main room", x0: 0, y0: 0, x1: 5, y1: 4, floor: "planks", axis: "x" },
  bunk: { id: "bunk", name: "Bunk room", x0: -3.25, y0: 0, x1: -0.25, y1: 4, floor: "boards", axis: "x" },
  study: { id: "study", name: "Study", x0: -7.5, y0: 0, x1: -3.5, y1: 3, floor: "planks", axis: "x" },
  workshop: { id: "workshop", name: "Workshop", x0: -7.5, y0: 3.25, x1: -3.5, y1: 7.25, floor: "stone", axis: "y" },
  hall: { id: "hall", name: "Trophy hall", x0: 0, y0: 4.25, x1: 5, y1: 7.25, floor: "tile", axis: "x" },
  /* the deck (scene-hq/NOTES.md): an open platform in the courtyard, out past the wings' fronts, down to a lawn patch by steps.
     It has no walls and no roof, so it is not in STEPS.hq.rooms; y1 stops short of the lawn patch's far edge (9.5) so a body stays on it. */
  deck: { id: "deck", name: "Deck", x0: -3.25, y0: 4.25, x1: -0.25, y1: 9.2, floor: "boards", axis: "x", open: true },
};
/* walls: layers of [z0, z1, material, options]; roof: its material; rooms: the rooms it has. W and D
   are the main room's size. */
export const STEPS = [
  { id: "tent", name: "Tent", W: 4, D: 4, tent: true, mat: "canvas", roof: "canvas", rooms: [] },
  { id: "hut", name: "Hut", W: 5, D: 4, layers: [[0, 3, "wood", { boards: 0.5, lineMat: "wood" }]], roof: "straw", rooms: ["main", "bunk"] },
  { id: "bungalow", name: "Bungalow", W: 5, D: 4, layers: [[0, 3, "wood", { boards: 0.75 }]], roof: "clay", rooms: ["main", "bunk", "study"] },
  { id: "lodge", name: "Lodge", W: 5, D: 4, layers: [[0, 3, "woodDark", { courses: [0.5, 1, 1.5, 2, 2.5] }]], roof: "woodDark", rooms: ["main", "bunk", "study", "workshop"] },
  { id: "hq", name: "Field headquarters", W: 5, D: 4, layers: [[0, 0.8, "stone", {}], [0.8, 3, "plaster", {}]], roof: "iron", rooms: ["main", "bunk", "study", "workshop", "hall"] },
];
const WIN = ["var(--q-win-hi)", "var(--q-win)", "var(--q-win-lo)"], PANE = ["var(--q-pane-hi)", "var(--q-pane)", "var(--q-pane-lo)"];
/* what shows through a doorway seen from inside: the dark of the room's own door hole */
const DARK = ["var(--vb-hole)", "var(--vb-hole)", "var(--vb-hole)"];
const TRIM = "woodDark", OV = 0.3;
const FLOOR_MAT = { planks: "floor", boards: "wood", stone: "stone", tile: "clay" };

/* Openings: plan rectangles in the wall (one cell thick), z0..z1, from the step that first has them.
   A doorway between two rooms is an inner doorway; the east door of the main room is the way in. */
const WINZ = [1.0, 2.2], DOORZ = [0, 2.2];
const W_ = (x0, x1, y0, y1, from = 1) => ({ x0, x1, y0, y1, z0: WINZ[0], z1: WINZ[1], kind: "win", from });
const D_ = (x0, x1, y0, y1, from = 1, extra = {}) => ({ x0, x1, y0, y1, z0: DOORZ[0], z1: DOORZ[1], kind: "door", from, ...extra });
const OPENINGS = [
  D_(5, 5.25, 0.5, 1.75), W_(5, 5.25, 2.3, 3.5), W_(1.9, 3.1, -0.25, 0), // the main room: the way in, a front window, a back window
  D_(-0.25, 0, 1.25, 2.5), W_(-2.35, -1.15, -0.25, 0), W_(-2.35, -1.15, 4, 4.25), // bunk room: doorway from the main room, two windows
  D_(-3.5, -3.25, 0.75, 2, 2), W_(-5, -3.8, -0.25, 0, 2), W_(-7.75, -7.5, 1.4, 2.6, 2), // study
  D_(-6.25, -5, 3, 3.25, 3), W_(-7.75, -7.5, 4.6, 5.8, 3), W_(-6.1, -4.9, 7.25, 7.5, 3), W_(-3.5, -3.25, 5, 6.2, 3), // workshop
  D_(1.75, 3, 4, 4.25, 4), W_(5, 5.25, 5.1, 6.3, 4), W_(1.9, 3.1, 7.25, 7.5, 4), // trophy hall
  D_(-0.25, 0, 5, 6.25, 4, { glazed: true }), // the glazed door from the trophy hall onto the deck
];
/* The centerpiece (../centerpiece.mjs): the art on the main room's north wall is centered over the desk, where the
   back window was. With it the back window leaves the north wall: from the Hut to the Lodge it moves to the south
   wall, over the dog's bed; at headquarters the south wall is the trophy hall's, so the main room keeps its east
   window only. Without the option the openings are as they were. */
export const BACK_WINDOW = 2, SOUTH_WINDOW = W_(3.3, 4.5, 4, 4.25);
export function openingsFor(st, { centerpiece = false } = {}) {
  if (!centerpiece) return OPENINGS;
  const out = OPENINGS.filter((o, k) => k !== BACK_WINDOW);
  if (st.id !== "hq") out.splice(BACK_WINDOW, 0, SOUTH_WINDOW);
  return out;
}

/* ---- floors ---------------------------------------------------------- */
const floorMat = (k) => FLOOR_MAT[k];
/* the room's own surfaces take the room tones (../kit.mjs: the same by day; by night the walls a step up,
   the floor a step under them); their lines keep the material's own */
const roomT = (role, m) => [`var(--q-${role}-${m}-hi)`, `var(--q-${role}-${m})`, `var(--q-${role}-${m}-lo)`];
function roomFloor(rm) {
  const w = rm.x1 - rm.x0, d = rm.y1 - rm.y0, f = box(rm.x0, rm.y0, -0.2, w, d, 0.2, roomT("floor", floorMat(rm.floor)));
  const ln = [], X = (x) => rm.x0 + x, Y = (y) => rm.y0 + y;
  if (rm.floor === "planks") { // planks along x, 0.5 wide, joints staggered
    for (let k = 1; k < d * 2; k++) ln.push([[X(0), Y(k * 0.5), 0], [X(w), Y(k * 0.5), 0]]);
    for (let k = 0; k < d * 2; k++) for (let jx = ((k * 0.7) % 1.8) + 0.3; jx < w - 0.2; jx += 1.8) ln.push([[X(jx), Y(k * 0.5), 0], [X(jx), Y(k * 0.5 + 0.5), 0]]);
  } else if (rm.floor === "boards") { // boards along y, 0.4 wide
    for (let k = 1; k < w / 0.4 - 0.01; k++) ln.push([[X(k * 0.4), Y(0), 0], [X(k * 0.4), Y(d), 0]]);
    for (let k = 0; k < w / 0.4; k++) for (let jy = ((k * 0.9) % 2) + 0.4; jy < d - 0.2; jy += 2) ln.push([[X(k * 0.4), Y(jy), 0], [X(k * 0.4 + 0.4), Y(jy), 0]]);
  } else { // flagstones or tiles: a grid
    const s = rm.floor === "stone" ? 1.3 : 1;
    for (let x = s; x < w - 0.05; x += s) ln.push([[X(x), Y(0), 0], [X(x), Y(d), 0]]);
    for (let y = s; y < d - 0.05; y += s) ln.push([[X(0), Y(y), 0], [X(w), Y(y), 0]]);
  }
  f.polys[0].lines = ln; f.polys[0].lineMat = roomT("floor", floorMat(rm.floor));
  return f;
}
/* the tent's floor: planks along x */
function floorSlab(x0, y0, x1, y1, W, D) {
  const f = box(x0, y0, -0.2, x1 - x0, y1 - y0, 0.2, roomT("floor", "floor"));
  const ln = [];
  for (let k = 1; k < D * 2; k++) ln.push([[0, k * 0.5, 0], [W, k * 0.5, 0]]);
  for (let k = 0; k < D * 2; k++) for (let jx = ((k * 0.7) % 1.8) + 0.3; jx < W - 0.2; jx += 1.8) ln.push([[jx, k * 0.5, 0], [jx, k * 0.5 + 0.5, 0]]);
  f.polys[0].lines = ln; f.polys[0].lineMat = roomT("floor", "floor");
  return f;
}

/* ---- the plan: cells, walls, openings --------------------------------- */
function plan(st) {
  const rooms = st.rooms.map((id) => ROOMS[id]);
  const minX = Math.min(...rooms.map((r) => r.x0)) - 2 * T, minY = Math.min(...rooms.map((r) => r.y0)) - 2 * T;
  const maxX = Math.max(...rooms.map((r) => r.x1)) + 2 * T, maxY = Math.max(...rooms.map((r) => r.y1)) + 2 * T;
  const nx = Math.round((maxX - minX) / G), ny = Math.round((maxY - minY) / G);
  const cell = new Array(nx * ny).fill(-1);
  const ci = (x) => Math.round((x - minX) / G), cj = (y) => Math.round((y - minY) / G), at = (i, j) => (i < 0 || j < 0 || i >= nx || j >= ny ? -1 : cell[i + j * nx]);
  rooms.forEach((r, k) => { for (let j = cj(r.y0); j < cj(r.y1); j++) for (let i = ci(r.x0); i < ci(r.x1); i++) cell[i + j * nx] = k; });
  return { rooms, minX, minY, nx, ny, cell, at, ci, cj, G };
}
const NB4 = [[1, 0], [-1, 0], [0, 1], [0, -1]], NB8 = [[1, 1], [1, -1], [-1, 1], [-1, -1]];
/* Is a wall cell on the camera-near side of one of its rooms (for this view)? An inner wall always is. */
function nearCell(p, i, j, view) {
  const near4 = NB4.some(([dx, dy]) => { if (p.at(i + dx, j + dy) < 0) return false; const r = rotVec(-dx, -dy, view); return r[0] > 0 || r[1] > 0; });
  if (near4) return true;
  // a floor met only at a corner (the cells beside it are not floor): corners belong to the walls that run along y'
  return NB8.some(([dx, dy]) => p.at(i + dx, j + dy) >= 0 && p.at(i + dx, j) < 0 && p.at(i, j + dy) < 0 && rotVec(-dx, -dy, view)[0] > 0);
}
const isInner = (p, i, j) => (p.at(i + 1, j) >= 0 && p.at(i - 1, j) >= 0) || (p.at(i, j + 1) >= 0 && p.at(i, j - 1) >= 0);

function houseWalls(st, p, view, mode, opts = {}) {
  const out = [], open = openingsFor(st, opts).map((o, k) => ({ ...o, id: k })).filter((o) => o.from <= STEPS.indexOf(st));
  const key = new Array(p.nx * p.ny).fill(null), meta = new Map();
  const oAt = (i, j) => open.find((o) => { const x = p.minX + (i + 0.5) * G, y = p.minY + (j + 0.5) * G; return x > o.x0 && x < o.x1 && y > o.y0 && y < o.y1; });
  for (let j = 0; j < p.ny; j++) for (let i = 0; i < p.nx; i++) {
    if (p.at(i, j) >= 0) continue;
    if (![...NB4, ...NB8].some(([dx, dy]) => p.at(i + dx, j + dy) >= 0)) continue;
    const inner = isInner(p, i, j);
    if (inner && mode === "outside") continue;
    const near = inner || nearCell(p, i, j, view), cap = mode === "inside" && near ? SILL : WALL_H, o = oAt(i, j);
    key[i + j * p.nx] = `${cap}|${o ? o.id : "-"}`;
    if (o && !meta.has(o.id)) meta.set(o.id, { o, cap, near, inner });
  }
  const used = new Array(p.nx * p.ny).fill(false), rects = [];
  for (let j = 0; j < p.ny; j++) for (let i = 0; i < p.nx; i++) {
    const k = key[i + j * p.nx];
    if (k == null || used[i + j * p.nx]) continue;
    let i1 = i; while (i1 + 1 < p.nx && key[i1 + 1 + j * p.nx] === k && !used[i1 + 1 + j * p.nx]) i1++;
    let j1 = j;
    for (;;) { let ok = j1 + 1 < p.ny; for (let q = i; ok && q <= i1; q++) ok = key[q + (j1 + 1) * p.nx] === k && !used[q + (j1 + 1) * p.nx]; if (!ok) break; j1++; }
    for (let b = j; b <= j1; b++) for (let a = i; a <= i1; a++) used[a + b * p.nx] = true;
    rects.push({ x0: p.minX + i * G, x1: p.minX + (i1 + 1) * G, y0: p.minY + j * G, y1: p.minY + (j1 + 1) * G, cap: +k.split("|")[0], oid: k.split("|")[1] });
  }
  for (const r of rects) {
    const o = r.oid === "-" ? null : open[open.findIndex((q) => String(q.id) === r.oid)];
    const w = r.x1 - r.x0, d = r.y1 - r.y0;
    for (const [l0, l1, m0, lo] of st.layers) {
      const mat = roomT("wall", m0), zh = Math.min(l1, r.cap), zl = l0 === 0 ? -0.2 : l0, bo = { ...lo, lineMat: lo.lineMat || m0 };
      if (zh <= l0) continue;
      if (!o) { out.push(box(r.x0, r.y0, zl, w, d, zh - zl, mat, bo)); continue; }
      if (o.z0 > l0 && o.z0 > 0) { const t = Math.min(zh, o.z0); if (t > l0) out.push(box(r.x0, r.y0, zl, w, d, t - zl, mat, bo)); }
      const z1 = Math.max(l0, o.z1); if (z1 < zh) out.push(box(r.x0, r.y0, z1, w, d, zh - z1, mat, bo));
    }
  }
  // window and doorway furniture
  for (const { o, cap, near, inner } of meta.values()) {
    if (mode === "outside" && inner) continue;
    const ax = o.x1 - o.x0 > o.y1 - o.y0, a0 = ax ? o.x0 : o.y0, a1 = ax ? o.x1 : o.y1, c0 = ax ? o.y0 : o.x0;
    const ob = (aa0, aa1, z0, z1, u0, u1, mat) => (ax ? box(aa0, c0 + u0, z0, aa1 - aa0, u1 - u0, z1 - z0, mat) : box(c0 + u0, aa0, z0, u1 - u0, aa1 - aa0, z1 - z0, mat));
    const mid = T / 2;
    if (o.kind === "win" && cap > o.z0) {
      const f = 0.09, { z0, z1 } = o;
      out.push(ob(a0, a0 + f, z0, z1, mid - 0.06, mid + 0.06, TRIM), ob(a1 - f, a1, z0, z1, mid - 0.06, mid + 0.06, TRIM));
      out.push(ob(a0 + f, a1 - f, z1 - f, z1, mid - 0.06, mid + 0.06, TRIM), ob(a0 + f, a1 - f, z0, z0 + f, -0.07, T + 0.07, "wood")); // the sill, standing out of the wall
      out.push(ob((a0 + a1) / 2 - 0.035, (a0 + a1) / 2 + 0.035, z0 + f, z1 - f, mid - 0.04, mid + 0.04, TRIM));
      out.push(ob(a0 + f, a1 - f, z0 + f, z1 - f, mid - 0.02, mid + 0.02, mode === "outside" ? WIN : PANE));
      if (mode !== "outside") { // the sky's glow at the head of the pane, seen from either side
        const pn = out[out.length - 1], A = (a, u, z) => (ax ? [a, c0 + u, z] : [c0 + u, a, z]);
        for (const sg of [-1, 1]) { const u = mid + sg * 0.021, n = ax ? [0, sg, 0] : [sg, 0, 0];
          pn.polys.push({ pts: [A(a0 + f, u, z1 - f), A(a1 - f, u, z1 - f), A(a1 - f, u, z0 + f), A(a0 + f, u, z0 + f)], n, ao: { from: A(a0 + f, u, z1 - f), to: A(a0 + f, u, z0 + f), color: "q-pane-glow" } }); }
      }
    }
    if (o.kind === "door") {
      const jw = 0.1, { z1 } = o, hh = Math.min(z1, cap);
      out.push(ob(a0, a0 + jw, -0.2, hh, -0.03, T + 0.03, TRIM), ob(a1 - jw, a1, -0.2, hh, -0.03, T + 0.03, TRIM));
      if (cap >= z1) out.push(ob(a0 + jw, a1 - jw, z1 - 0.12, z1, -0.03, T + 0.03, TRIM)); // the lintel
      out.push(ob(a0 + jw, a1 - jw, -0.2, 0.03, 0, T, "stone")); // the threshold: a stone step the width of the wall, a thin one so it never reads as a slab on the floor
      if (!near && !inner && !o.glazed && cap >= z1) out.push(ob(a0 + jw, a1 - jw, 0.05, z1 - 0.12, mid - 0.02, mid + 0.02, DARK)); // dark inside the frame (not where the door is glazed: the deck shows through)
    }
  }
  return out;
}

/* ---- roofs ------------------------------------------------------------- */
const RIDGE_H = (r) => ((r.axis === "x" ? r.y1 - r.y0 : r.x1 - r.x0) + 2 * T + 2 * OV) * 0.28;
function houseRoofs(st, p) {
  const out = [], gm = st.layers[st.layers.length - 1][2], LIFT = 0.03;
  const rooms = p.rooms;
  /* a deck over every room at the wall tops, in the roof's own material: where two roofs meet and a slit
     is left, the deck shows (a gutter), never the wall or the room below */
  for (const r of rooms) out.push(box(r.x0 - T, r.y0 - T, WALL_H, r.x1 - r.x0 + 2 * T, r.y1 - r.y0 + 2 * T, LIFT, st.roof));
  /* the room across the wall on a side (the one it shares most of that side with) */
  const across = (r, side) => {
    let best = null, bestN = 0;
    rooms.forEach((q, k) => {
      if (q === r) return;
      let n = 0;
      if (side === "w" || side === "e") { const x = side === "w" ? r.x0 - T - G / 2 : r.x1 + T + G / 2; if (x > q.x0 && x < q.x1) for (let y = r.y0 + G / 2; y < r.y1; y += G) if (y > q.y0 && y < q.y1) n++; }
      else { const y = side === "n" ? r.y0 - T - G / 2 : r.y1 + T + G / 2; if (y > q.y0 && y < q.y1) for (let x = r.x0 + G / 2; x < r.x1; x += G) if (x > q.x0 && x < q.x1) n++; }
      if (n > bestN) { best = q; bestN = n; }
    });
    return best;
  };
  for (const r of rooms) {
    const nb = { w: across(r, "w"), e: across(r, "e"), n: across(r, "n"), s: across(r, "s") };
    const ext = (s) => (nb[s] ? T / 2 : T + OV);
    const x0 = r.x0 - ext("w"), x1 = r.x1 + ext("e"), y0 = r.y0 - ext("n"), y1 = r.y1 + ext("s");
    const h = RIDGE_H(r), ax = r.axis;
    const endMode = (side) => {
      const q = nb[side]; if (!q) return "open";
      if (q.axis !== r.axis) return "low"; // the neighbour meets this end with its eave: the gable shows above it
      return RIDGE_H(q) < h - 1e-6 ? "low" : "flat";
    };
    const [sMin, sMax] = ax === "x" ? ["w", "e"] : ["n", "s"], [aMin, aMax] = ax === "x" ? ["n", "s"] : ["w", "e"];
    out.push(roofWing(x0, y0, x1, y1, WALL_H + LIFT, h, st.roof, {
      axis: ax, ends: [endMode(sMin), endMode(sMax)], ovr: [nb[sMin] ? 0 : OV, nb[sMax] ? 0 : OV], shrink: [nb[aMin] ? 0 : OV, nb[aMax] ? 0 : OV], gableMat: gm, fascia: TRIM,
    }));
  }
  return out;
}

/* ---- the things in the rooms ------------------------------------------ */
function furnish(st, sc) {
  const has = (id) => st.rooms.includes(id), rug = (x, y, w, d) => sc.ground.push(place(makeRug({ w, d }), 0, w, d, x, y));
  if (has("main")) { sc.solids.push(THINGS.desk.draw(1.3, 0.1, 0)); rug(1, 1.6, 3, 2); }
  if (has("bunk")) sc.solids.push(MORE.bed.draw(-3.05, 0.12, 0));
  if (has("study")) { sc.solids.push(THINGS.bookcase.draw(-7.3, 0, 0), MORE.armchair.draw(-7.3, 1.5, 3)); rug(-6.1, 1, 2, 1.5); }
  if (has("workshop")) sc.solids.push(MORE.workbench.draw(-7.3, 4.4, 3));
  if (has("hall")) sc.solids.push(MORE.cabinet.draw(0.02, 4.4, 3), MORE.cabinet.draw(0.02, 6.0, 3));
}

/* ---- the tent ------------------------------------------------------ */
const off = (pts, n, e) => { const l = Math.hypot(...n); return pts.map((p) => p.map((v, i) => v + (n[i] / l) * e)); };
/* The tent's door flap is on its east gable (the front in view 0) and a small window flap on the south
   slope. Closed they show on the outside; tied back they show on the inside. */
function tentShell(rm, view, mode, mat) {
  const { W, D } = rm, H = WALL_H, hs = D / 2, cy = D / 2;
  const slopeY = (z) => D - z * (hs / H); // the south slope's y at height z
  const seam = (a, b) => [[a, b]];
  const panels = [
    { pts: [[0, 0, 0], [W, 0, 0], [W, hs, H], [0, hs, H]], n: [0, -H, hs], lines: seam([W / 2, 0, 0], [W / 2, hs, H]) },
    { pts: [[0, D, 0], [W, D, 0], [W, hs, H], [0, hs, H]], n: [0, H, hs], lines: seam([W / 2, D, 0], [W / 2, hs, H]) },
    { pts: [[0, 0, 0], [0, D, 0], [0, hs, H]], n: [-1, 0, 0], lines: seam([0, cy, 0], [0, cy, H]) },
    { pts: [[W, 0, 0], [W, D, 0], [W, hs, H]], n: [1, 0, 0] },
  ];
  const door = [[W, cy - 0.5, 0], [W, cy + 0.5, 0], [W, cy + 0.5, 2], [W, cy - 0.5, 2]];
  const wx0 = W * 0.6, wx1 = wx0 + 0.9, wz0 = 0.9, wz1 = 1.5;
  const win = (z0, z1) => [[wx0, slopeY(z0), z0], [wx1, slopeY(z0), z0], [wx1, slopeY(z1), z1], [wx0, slopeY(z1), z1]];
  const lm = (p) => ({ ...p, lineMat: mat });
  const extra = (i, inward) => { // polys laid on panel i
    const e = inward ? -0.02 : 0.02, sgn = inward ? -1 : 1, out = [];
    if (i === 3) {
      const n = [sgn, 0, 0];
      if (!inward) out.push({ pts: off(door, [1, 0, 0], 0.02), n, mat, tone: 0, lines: [[[W + 0.02, cy, 0], [W + 0.02, cy, 2]]], lineMat: mat });
      else {
        out.push({ pts: off(door, [1, 0, 0], e), n, mat: DARK, tone: 1 });
        out.push({ pts: off([[W, cy - 0.5, 0], [W, cy - 0.5, 2], [W, cy - 0.2, 0.9]], [1, 0, 0], e * 1.5), n, mat, tone: 2 });
        out.push({ pts: off([[W, cy + 0.5, 0], [W, cy + 0.5, 2], [W, cy + 0.2, 0.9]], [1, 0, 0], e * 1.5), n, mat, tone: 2 });
      }
    }
    if (i === 1) {
      const nn = [0, H, hs];
      if (!inward) out.push({ pts: off(win(wz0, wz1), nn, 0.02), n: nn, mat, tone: 0 });
      else {
        out.push({ pts: off(win(wz0, wz1), nn, e), n: panels[1].n.map((v) => -v), mat: PANE, tone: 1 });
        out.push({ pts: off(win(wz1, wz1 + 0.18), nn, e * 1.5), n: panels[1].n.map((v) => -v), mat, tone: 2 });
      }
    }
    return out;
  };
  if (mode === "outside") {
    const polys = panels.flatMap((p, i) => [lm({ ...p, mat }), ...extra(i, false)]);
    return { back: [], solids: [{ id: "tent", polys, bb: [0, 0, 0, W + 0.02, D, H], layer: "solid", shadow: null }] };
  }
  const back = [], solids = [];
  const visI = (n) => { const r = rotVec(-n[0], -n[1], view); return (r[0] + r[1] - n[2]) > 1e-6; }; // is the inside face turned to us
  panels.forEach((p, i) => {
    if (visI(p.n)) back.push({ id: "tp" + i, polys: [lm({ pts: p.pts, n: p.n.map((v) => -v), mat: roomT("wall", mat), lineMat: mat, lines: p.lines }), ...extra(i, true)], bb: [0, 0, 0, W, D, H], layer: "back", shadow: null });
  });
  // the panels turned away are cut to a low sill
  if (!visI(panels[0].n)) solids.push(box(0, 0, 0, W, 0.2, SILL, mat));
  if (!visI(panels[1].n)) solids.push(box(0, D - 0.2, 0, W, 0.2, SILL, mat));
  if (!visI(panels[2].n)) solids.push(box(0, 0.2, 0, 0.12, D - 0.4, SILL, mat));
  if (!visI(panels[3].n)) solids.push(box(W - 0.12, 0.2, 0, 0.12, cy - 0.5 - 0.2, SILL, mat), box(W - 0.12, cy + 0.5, 0, 0.12, D - 0.2 - cy - 0.5, SILL, mat)); // a gap at the door
  return { back, solids };
}

/* ---- put it together ----------------------------------------------- */
export function buildRoom(stepId, { view = 0, mode = "inside", things = true, centerpiece = false } = {}) {
  const st = STEPS.find((s) => s.id === stepId), { W, D } = st, rm = { W, D };
  const sc = { W, D, name: st.name, floor: [], back: [], ground: [], solids: [] };
  if (st.tent) {
    sc.floor.push(floorSlab(0, 0, W, D, W, D));
    const t = tentShell(rm, view, mode, st.mat);
    sc.back = t.back; sc.solids.push(...t.solids);
    if (mode === "inside" && things) {
      sc.ground.push(place(makeRug({ w: 3, d: 2 }), 0, 3, 2, 0.8, 1));
      sc.solids.push(lowBookcase(0.05, D / 2 - 0.8, 3));
      sc.solids.push(THINGS.desk.draw(1.4, D / 2 - 0.6, 0));
    }
    return sc;
  }
  const p = plan(st);
  sc.plan = st.rooms.map((id) => ROOMS[id]);
  if (st.id === "hq" && mode === "outside") sc.floor.push(box(-3.25, 4.25, -0.2, 3, 3.25, 0.2, "grass")); // the courtyard (inside, the deck is laid there: house.mjs)
  for (const r of p.rooms) sc.floor.push(roomFloor(r));
  sc.solids.push(...houseWalls(st, p, view, mode, { centerpiece }));
  if (mode === "outside") { sc.solids.push(...houseRoofs(st, p)); sc.autoGround = true; }
  else {
    // the occlusion where a standing (far) wall meets the floor: a band on the floor and one up the wall
    for (const r of p.rooms) for (const [side, out] of [["N", [0, -1]], ["S", [0, 1]], ["W", [-1, 0]], ["E", [1, 0]]]) {
      const rv = rotVec(out[0], out[1], view);
      if (rv[0] < -0.5 || rv[1] < -0.5) sc.floor.push(aoFloor(r, side));
    }
    // and up the foot of every standing wall face that looks into a room (a poly on the wall itself, so it sorts with it)
    const inRoom = (x, y) => p.rooms.some((r) => x > r.x0 && x < r.x1 && y > r.y0 && y < r.y1);
    for (const w of sc.solids) {
      if (!w.polys || w.bb[5] <= SILL + 0.01 || w.bb[2] > 0 || Math.min(w.bb[3] - w.bb[0], w.bb[4] - w.bb[1]) < T - 1e-6) continue; // walls, not the trim
      for (const q of [...w.polys]) {
        if (q.n[2] !== 0) continue;
        const xs = q.pts.map((v) => v[0]), ys = q.pts.map((v) => v[1]);
        const cx = (Math.min(...xs) + Math.max(...xs)) / 2 + q.n[0] * 0.06, cy = (Math.min(...ys) + Math.max(...ys)) / 2 + q.n[1] * 0.06;
        if (!inRoom(cx, cy) || Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)) < 0.3) continue;
        const ht = Math.min(0.45, w.bb[5]), a = [xs[0], ys[0]], b = [q.n[0] ? xs[0] : Math.max(...xs), q.n[1] ? ys[0] : Math.max(...ys)];
        const a0 = [q.n[0] ? xs[0] : Math.min(...xs), q.n[1] ? ys[0] : Math.min(...ys)];
        void a;
        w.polys.push({ pts: [[...a0, 0], [...b, 0], [...b, ht], [...a0, ht]], n: q.n, ao: { from: [...a0, 0], to: [...a0, ht] } });
      }
    }
    if (things) furnish(st, sc);
  }
  return sc;
}

import { render } from "../kit.mjs";
/* A room drawn: { svg, elements, bytes, ... } at S = 32 unless said. */
export const drawRoom = (stepId, o = {}) => render(buildRoom(stepId, o), { view: o.view || 0, S: o.S || 32 });
