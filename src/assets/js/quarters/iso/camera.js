/* The camera of the isometric inside (WQ10, plans/wq10-phase3.md): where a point of the house falls on the
   screen in each of the four views, which walls stand in a view, how a thing that backs onto a cut wall is cut
   down with it, the frames the page shows (the whole house, one room) and the move between two frames.
   Pure: no DOM except the optional frame timer. Ported from the headquarters scene of the art branch. */

import { P, rotVec, group } from "./art/kit.js";
import { ROOMS, STEPS } from "./art/room.js";

export const COS = 0.8660254037844386;
export const TWEEN_MS = 650;
/* a thing with its back to a wall that is cut away in a view is cut down to this height */
export const CUT_Z = 0.46;
/* the floor of a room, as far down as its slab and as high as its walls reach, for the frames */
const Z_LOW = -0.2, Z_HIGH = 3;

export const TENT_ROOM = Object.freeze({ id: "tent", name: "Tent", x0: 0, y0: 0, x1: 4, y1: 4 });
/* the rooms a step has: the Tent is one room (0..4 by 0..4); the others are the house's own */
export function roomsOf(step) {
  const st = STEPS[Math.max(1, Math.min(5, step | 0)) - 1];
  return st.tent ? [TENT_ROOM] : st.rooms.map((id) => ROOMS[id]);
}
/* the size of the plan whose corner the four views turn about */
export const originOf = (step) => (Math.max(1, step | 0) === 1 ? { W: 4, D: 4 } : { W: 5, D: 4 });

/* the four quarter turns: -1 is left, +1 is right */
export const turn = (view, dir = 1) => (((view | 0) + (dir < 0 ? -1 : 1)) % 4 + 4) % 4;

/* world to screen: project(step, view, S)(x, y, z) is [sx, sy] */
export function project(step, view, S = 32) {
  const o = originOf(step);
  return (x, y, z = 0) => P(x, y, z, view, S, { W: o.W, D: o.D, ox: 0, oy: 0 });
}
/* screen to the world point at height z: unproject(step, view, S)(sx, sy, z) is [x, y] */
export function unproject(step, view, S = 32) {
  const { W, D } = originOf(step);
  return (X, Y, z = 0) => {
    const A = X / (S * COS), B = (2 * (Y + z * S)) / S, rx = (A + B) / 2, ry = (B - A) / 2;
    switch (view & 3) { case 0: return [rx, ry]; case 1: return [ry, D - rx]; case 2: return [W - rx, D - ry]; default: return [W - ry, rx]; }
  };
}

/* the screen box [x0, y0, x1, y1] of a world box [x0, y0, z0, x1, y1, z1] */
export function screenBox(step, view, S, bb) {
  const pj = project(step, view, S);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (const x of [bb[0], bb[3]]) for (const y of [bb[1], bb[4]]) for (const z of [bb[2], bb[5]]) {
    const [sx, sy] = pj(x, y, z); x0 = Math.min(x0, sx); y0 = Math.min(y0, sy); x1 = Math.max(x1, sx); y1 = Math.max(y1, sy);
  }
  return [x0, y0, x1, y1];
}

/* Which side of a room is toward the camera in a view: a wall on it is cut to a sill. back is the side a thing
   stands against ("N", "S", "W", "E"); true when that wall is cut in this view. */
const BACK_N = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
export function exposed(back, view) {
  if (!back) return false;
  const [a, b] = rotVec(BACK_N[back][0], BACK_N[back][1], view);
  return a + b > 1e-6;
}
/* the sides that stand (are not cut) in a view, as the walls of the house see them: 0 keeps N and W, 1 S and W, 2 S and E, 3 N and E */
export const STANDING_SIDES = Object.freeze([["N", "W"], ["S", "W"], ["S", "E"], ["N", "E"]]);

/* Is there a wall standing at this point of the plan, at this height? wallBoxes are the world boxes of the walls
   the view draws (not cut to a sill), as [x0, y0, z0, x1, y1, z1]. A thing hangs only where one does. */
const E = 1e-6;
export const standingAt = (wallBoxes, x, y, z) => wallBoxes.some((b) => x >= b[0] - 0.02 && x <= b[3] + 0.02 && y >= b[1] - 0.02 && y <= b[4] + 0.02 && z >= b[2] - E && z <= b[5] + E);

/* A thing against a wall that is cut away in this view shows its back to the room. It is cut down like the wall:
   its lower part only (everything above the plane zc is dropped, what crosses it ends in a flat top), so its back
   is a low run of wood and never hides what lies behind it. */
export function cutDown(node, zc = CUT_Z) {
  const clampPts = (pts) => pts.map((q) => [q[0], q[1], Math.min(q[2], zc)]);
  const walk = (n) => {
    if (n.items) {
      const items = n.items.map(walk).filter(Boolean);
      if (!items.length) return null;
      const g = group(items, { id: n.id });
      g.layer = n.layer; g.shadow = n.shadow; if (n.mount) g.mount = n.mount;
      return g;
    }
    if (n.shade || n.ao) return null;
    if (n.bb[2] >= zc - 1e-6) return null;
    if (n.cyl) { const c = n.cyl, h = Math.min(c.h, zc - c.z); return { ...n, cyl: { ...c, h }, bb: [n.bb[0], n.bb[1], n.bb[2], n.bb[3], n.bb[4], c.z + h] }; }
    const polys = [];
    for (const p of n.polys || []) {
      const pts = clampPts(p.pts), flat = p.n[2] !== 0, zs = pts.map((q) => q[2]);
      if (!flat && Math.min(...zs) >= zc - 1e-6) continue;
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

const r1 = (v) => Math.round(v * 10) / 10;
/* The frame (a viewBox [x, y, w, h]) for some rooms: the corners of their walls at floor and wall-top height,
   padded. It depends on the step and the view only, so the empty house and the full one frame the same. */
function frameOf(step, view, S, list, pad) {
  const pj = project(step, view, S), t = 0.25;
  const pts = [];
  for (const r of list) for (const [x, y] of [[r.x0 - t, r.y0 - t], [r.x1 + t, r.y0 - t], [r.x1 + t, r.y1 + t], [r.x0 - t, r.y1 + t]]) for (const z of [Z_LOW, Z_HIGH]) pts.push(pj(x, y, z));
  const x0 = Math.min(...pts.map((q) => q[0])) - pad, x1 = Math.max(...pts.map((q) => q[0])) + pad;
  const y0 = Math.min(...pts.map((q) => q[1])) - pad, y1 = Math.max(...pts.map((q) => q[1])) + pad;
  return [x0, y0, x1 - x0, y1 - y0];
}
export function houseFrame(step, view, S = 32) {
  return frameOf(step, view, S, roomsOf(step), 0.3 * S).map(r1);
}
/* One frame for each room, in the whole house's aspect (width over height), so the page keeps its shape. */
export function roomFrames(step, view, S = 32, aspect = null) {
  const whole = houseFrame(step, view, S), asp = aspect || whole[2] / whole[3], out = {};
  for (const r of roomsOf(step)) {
    let [x, y, w, h] = frameOf(step, view, S, [r], 0.3 * S);
    if (w / h < asp) { const nw = h * asp; x -= (nw - w) / 2; w = nw; } else { const nh = w / asp; y -= (nh - h) / 2; h = nh; }
    out[r.id] = [x, y, w, h].map(r1);
  }
  return out;
}

/* The move between two frames: onFrame(frame) is called for each step of 650 ms, with an ease in and out, and
   at once, with the last frame only, when the person asked for reduced motion. Returns { cancel, done }. */
export const lerpFrame = (a, b, t) => a.map((v, i) => r1(v + (b[i] - v) * t));
export function tweenFrame(from, to, onFrame, { ms = TWEEN_MS, reduced = false, raf = null, now = null } = {}) {
  let live = true, cancel = () => { live = false; };
  const done = new Promise((resolve) => {
    if (reduced || from.every((v, i) => v === to[i])) { onFrame(to.slice()); resolve(true); return; }
    const frame = raf || (typeof requestAnimationFrame === "function" ? requestAnimationFrame : (f) => setTimeout(() => f(Date.now()), 16));
    const clock = now || (typeof performance !== "undefined" ? () => performance.now() : () => Date.now());
    const t0 = clock();
    const step = () => {
      if (!live) { resolve(false); return; }
      const k = Math.min(1, (clock() - t0) / ms), e = k * k * (3 - 2 * k);
      onFrame(k >= 1 ? to.slice() : lerpFrame(from, to, e));
      if (k >= 1) resolve(true); else frame(step);
    };
    frame(step);
  });
  return { cancel: () => cancel(), done };
}
