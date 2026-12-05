/* The isometric room shell for the five steps (design batch D1).
   Tent 4 by 4 (canvas, sloped walls to a ridge, no ceiling), Hut 5 by 5, Bungalow 7 by 6, Lodge 8 by 7,
   Field headquarters 9 by 8; walls 3 units high (the tent's ridge is 3). World coordinates: x east,
   y south, z up. The window is on the west wall (x = 0) and the doorway on the north wall (y = 0),
   which are the left and right back walls in view 0. Two modes: "inside" (the two walls nearest the
   viewer are cut down to a sill of 0.3, recomputed for each view) and "outside" (four full walls and a
   roof). Things (things.mjs) are placed in the world and keep their places in every view. */

import { box, roofShell, group, place, rotVec, rot } from "./kit.mjs";
import { THINGS, lowBookcase, makeRug } from "./things.mjs";

export const WALL_H = 3, SILL = 0.3, T = 0.25;
/* walls: layers of [z0, z1, material, options]; roof: its material. */
export const STEPS = [
  { id: "tent", name: "Tent", W: 4, D: 4, tent: true, mat: "canvas", roof: "canvas" },
  { id: "hut", name: "Hut", W: 5, D: 5, layers: [[0, 3, "wood", { boards: 0.5, lineMat: "wood" }]], roof: "straw", win: 1.2 },
  { id: "bungalow", name: "Bungalow", W: 7, D: 6, layers: [[0, 3, "wood", { boards: 0.75 }]], roof: "clay", win: 1.6 },
  { id: "lodge", name: "Lodge", W: 8, D: 7, layers: [[0, 3, "woodDark", { courses: [0.5, 1, 1.5, 2, 2.5] }]], roof: "woodDark", win: 1.6 },
  { id: "hq", name: "Field headquarters", W: 9, D: 8, layers: [[0, 0.8, "stone", {}], [0.8, 3, "plaster", {}]], roof: "iron", win: 2.0 },
];
const WIN = ["var(--q-win-hi)", "var(--q-win)", "var(--q-win-lo)"];
/* what shows through a doorway seen from inside: the dark of the room's own door hole */
const DARK = ["var(--vb-hole)", "var(--vb-hole)", "var(--vb-hole)"];
const TRIM = "woodDark", OV = 0.3;

/* a box in a wall's own terms: a0..a1 along it, z0..z1 up it, u0..u1 across it (0 is the inner face,
   negative is outward). */
function sbox(rm, side, a0, a1, z0, z1, u0, u1, mat, o) {
  const { W, D } = rm;
  switch (side) {
    case "W": return box(u0, a0, z0, u1 - u0, a1 - a0, z1 - z0, mat, o);
    case "E": return box(W - u1, a0, z0, u1 - u0, a1 - a0, z1 - z0, mat, o);
    case "N": return box(a0, u0, z0, a1 - a0, u1 - u0, z1 - z0, mat, o);
    default: return box(a0, D - u1, z0, a1 - a0, u1 - u0, z1 - z0, mat, o);
  }
}
const SIDE_N = { W: [-1, 0], E: [1, 0], N: [0, -1], S: [0, 1] };

function wallsFor(rm, st, view, mode, opens) {
  const out = [];
  const { W, D } = rm;
  for (const side of ["W", "E", "N", "S"]) {
    const rn = rotVec(...SIDE_N[side], view), front = rn[0] > 0 || rn[1] > 0;
    const cap = mode === "inside" && front ? SILL : WALL_H;
    const xType = Math.abs(rn[0]) > 0; // runs along y' : owns the corners
    const alongMax = side === "W" || side === "E" ? D : W;
    const [A0, A1] = xType ? [-T, alongMax + T] : [0, alongMax];
    const op = opens[side];
    for (const [l0, l1, mat, o] of st.layers) {
      const zh = Math.min(l1, cap);
      if (l0 >= zh) continue;
      const bo = { ...o, lineMat: o.lineMat || mat };
      if (!op || op.z0 >= zh) { out.push(sbox(rm, side, A0, A1, l0, zh, -T, 0, mat, bo)); continue; }
      const oz1 = Math.min(op.z1, zh);
      if (op.z0 > l0) out.push(sbox(rm, side, A0, A1, l0, Math.min(zh, op.z0), -T, 0, mat, bo));
      if (oz1 < zh) out.push(sbox(rm, side, A0, A1, Math.max(l0, oz1), zh, -T, 0, mat, bo));
      const m0 = Math.max(l0, op.z0), m1 = Math.min(zh, oz1);
      if (m1 > m0) { out.push(sbox(rm, side, A0, op.a0, m0, m1, -T, 0, mat, bo)); out.push(sbox(rm, side, op.a1, A1, m0, m1, -T, 0, mat, bo)); }
    }
    // window and doorway furniture: frame, glass or the dark of the hole, only where the wall stands high enough
    if (op && op.glass && cap > op.z0) {
      const f = 0.09, { a0, a1, z0, z1 } = op, u0 = -T / 2 - 0.06, u1 = -T / 2 + 0.06;
      out.push(sbox(rm, side, a0, a0 + f, z0, z1, u0, u1, TRIM), sbox(rm, side, a1 - f, a1, z0, z1, u0, u1, TRIM));
      out.push(sbox(rm, side, a0 + f, a1 - f, z1 - f, z1, u0, u1, TRIM), sbox(rm, side, a0 + f, a1 - f, z0, z0 + f, -T - 0.06, 0.07, "wood")); // the sill, standing out of the wall
      out.push(sbox(rm, side, (a0 + a1) / 2 - 0.035, (a0 + a1) / 2 + 0.035, z0 + f, z1 - f, u0 + 0.02, u1 - 0.02, TRIM));
      out.push(sbox(rm, side, a0 + f, a1 - f, z0 + f, z1 - f, -T / 2 - 0.02, -T / 2 + 0.02, WIN));
    }
    if (op && op.door) {
      const jw = 0.1, { a0, a1, z1 } = op, hh = Math.min(z1, cap);
      out.push(sbox(rm, side, a0, a0 + jw, 0, hh, -T - 0.03, 0.03, TRIM), sbox(rm, side, a1 - jw, a1, 0, hh, -T - 0.03, 0.03, TRIM));
      if (cap >= z1) out.push(sbox(rm, side, a0 + jw, a1 - jw, z1 - 0.12, z1, -T - 0.03, 0.03, TRIM)); // the lintel
      out.push(sbox(rm, side, a0 + jw, a1 - jw, 0, 0.05, -T, 0.03, TRIM)); // the threshold
      if (!front && cap >= z1) out.push(sbox(rm, side, a0 + jw, a1 - jw, 0.05, z1 - 0.12, -T / 2 - 0.02, -T / 2 + 0.02, DARK)); // dark inside the frame
    }
  }
  return out;
}

/* planks along x, 0.5 wide, with staggered joints: seams are lines on the floor's top face */
function floorSlab(x0, y0, x1, y1, W, D) {
  const f = box(x0, y0, -0.2, x1 - x0, y1 - y0, 0.2, "floor");
  const ln = [];
  for (let k = 1; k < D * 2; k++) {
    const y = k * 0.5; ln.push([[0, y, 0], [W, y, 0]]);
  }
  for (let k = 0; k < D * 2; k++) {
    const y = k * 0.5, step = 1.8; let jx = ((k * 0.7) % step) + 0.3;
    for (; jx < W - 0.2; jx += step) ln.push([[jx, y, 0], [jx, y + 0.5, 0]]);
  }
  f.polys[0].lines = ln; f.polys[0].lineMat = "floor";
  return f;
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
        out.push({ pts: off(win(wz0, wz1), nn, e), n: panels[1].n.map((v) => -v), mat: WIN, tone: 1 });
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
    if (visI(p.n)) back.push({ id: "tp" + i, polys: [lm({ pts: p.pts, n: p.n.map((v) => -v), mat, lines: p.lines }), ...extra(i, true)], bb: [0, 0, 0, W, D, H], layer: "back", shadow: null });
  });
  // the panels turned away are cut to a low sill
  if (!visI(panels[0].n)) solids.push(box(0, 0, 0, W, 0.2, SILL, mat));
  if (!visI(panels[1].n)) solids.push(box(0, D - 0.2, 0, W, 0.2, SILL, mat));
  if (!visI(panels[2].n)) solids.push(box(0, 0.2, 0, 0.12, D - 0.4, SILL, mat));
  if (!visI(panels[3].n)) solids.push(box(W - 0.12, 0.2, 0, 0.12, cy - 0.5 - 0.2, SILL, mat), box(W - 0.12, cy + 0.5, 0, 0.12, D - 0.2 - cy - 0.5, SILL, mat)); // a gap at the door
  return { back, solids };
}

/* ---- put it together ----------------------------------------------- */
export function buildRoom(stepId, { view = 0, mode = "inside", things = true } = {}) {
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
  /* the window on the west wall (a back wall in view 0), a window on the east wall and the door on the
     south wall (both front walls in view 0): each turns to the back or the front as the camera turns */
  const win = { a0: D / 2 - st.win / 2, a1: D / 2 + st.win / 2, z0: 1.0, z1: 2.2, glass: true };
  const opens = { W: win, E: { ...win }, S: { a0: W * 0.4 - 0.5, a1: W * 0.4 + 0.5, z0: 0, z1: 2.2, door: true } };
  sc.floor.push(floorSlab(-T, -T, W + T, D + T, W, D));
  sc.solids.push(...wallsFor(rm, st, view, mode, opens));
  if (mode === "outside") {
    const span = (W >= D ? D : W) + 2 * T + 2 * OV, gm = st.layers[st.layers.length - 1][2];
    sc.solids.push(roofShell(-T - OV, -T - OV, WALL_H, W + 2 * T + 2 * OV, D + 2 * T + 2 * OV, span * 0.28, st.roof, { axis: W >= D ? "x" : "y", ov: OV, gableMat: gm, fascia: TRIM }));
  } else if (things) {
    const rw = { hut: 3, bungalow: 4, lodge: 4.5, hq: 5 }[st.id] || 3, rd = rw * 0.72;
    const cx = (1.6 + W) / 2;
    sc.ground.push(place(makeRug({ w: rw, d: rd }), 0, rw, rd, cx - rw / 2, D / 2 - rd / 2));
    sc.solids.push(THINGS.desk.draw(0.12, D / 2 - 1.2, 3));
    sc.solids.push(THINGS.bookcase.draw(0.5, 0, 0));
  }
  return sc;
}

import { render } from "./kit.mjs";
/* A room drawn: { svg, elements, bytes, ... } at S = 32 unless said. */
export const drawRoom = (stepId, o = {}) => render(buildRoom(stepId, o), { view: o.view || 0, S: o.S || 32 });
