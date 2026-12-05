/* The doors of the house: a plank leaf hinged at one jamb, standing upright, swung into a room.

   room-hq.mjs builds the frame (two jambs 0.1 wide, a lintel, a threshold); the leaf is built here in world
   coordinates from the doorway's rectangle. DOORS (hq-lib.mjs) says, for each doorway, which room the leaf swings
   into and which jamb carries the hinge. Shut (theta 0) the leaf lies in the middle of the wall, a hair
   (HAIR) clear of both jambs and under the lintel; open (theta 90) it stands square to the wall beside the doorway
   and holds no part of the way through. Each door is a group of four solids (the plank, two ledges, a handle) that sorts as one. */
import { group, rotVec } from "../kit.mjs";
import { leafOf } from "../scene/props.mjs";

export const JAMB = 0.1, HAIR = 0.005, T = 0.25, PIN = 0.035, LEAF_T = 0.06, Z0 = 0.04, Z1 = 2.07;
export const THETA_OPEN = 90;

/* the facts of a doorway: which way the wall runs, the clear opening along it, the wall's middle line */
export function doorway(d) {
  const vertical = d.x1 - d.x0 < d.y1 - d.y0;                     // a wall that runs along y has a doorway thin in x
  const a0 = vertical ? d.y0 : d.x0, a1 = vertical ? d.y1 : d.x1, c0 = vertical ? d.x0 : d.y0;
  return { vertical, a0, a1, c0, mid: c0 + T / 2, clear0: a0 + JAMB, clear1: a1 - JAMB };
}

/* The corners of an oriented box on the leaf: t along the leaf from the hinge pin, q across it, z up. */
export function leafFrame(d, theta) {
  const w = doorway(d), s = d.hinge === "lo" ? 1 : -1, pin = d.hinge === "lo" ? w.clear0 + HAIR + LEAF_T / 2 : w.clear1 - HAIR - LEAF_T / 2;
  const ax = w.vertical ? [0, 1] : [1, 0], nrm = d.into;               // d.into: the unit vector (x, y) of the room the leaf swings into
  const r = (theta * Math.PI) / 180, co = Math.cos(r), si = Math.sin(r);
  const u = [ax[0] * s * co + nrm[0] * si, ax[1] * s * co + nrm[1] * si];   // along the leaf
  const v = [-ax[0] * s * si + nrm[0] * co, -ax[1] * s * si + nrm[1] * co]; // across it
  const o = w.vertical ? [w.mid, pin] : [pin, w.mid];
  const L = w.clear1 - w.clear0 - 2 * HAIR;
  return { w, o, u, v, L, P: (t, q, z) => [o[0] + u[0] * t + v[0] * q, o[1] + u[1] * t + v[1] * q, z] };
}

/* a box on the leaf: t0..t1 along, q0..q1 across, z0..z1 */
function obox(F, t0, t1, q0, q1, z0, z1, mat, o = {}) {
  const P = F.P, n3 = (a) => [a[0], a[1], 0];
  const face = (pts, n, extra = {}) => ({ pts, n, mat, ...extra });
  const polys = [
    face([P(t0, q0, z1), P(t1, q0, z1), P(t1, q1, z1), P(t0, q1, z1)], [0, 0, 1]),
    face([P(t0, q1, z0), P(t1, q1, z0), P(t1, q1, z1), P(t0, q1, z1)], n3(F.v)),
    face([P(t0, q0, z0), P(t1, q0, z0), P(t1, q0, z1), P(t0, q0, z1)], n3(F.v.map((x) => -x))),
    face([P(t1, q0, z0), P(t1, q1, z0), P(t1, q1, z1), P(t1, q0, z1)], n3(F.u)),
    face([P(t0, q0, z0), P(t0, q1, z0), P(t0, q1, z1), P(t0, q0, z1)], n3(F.u.map((x) => -x))),
  ];
  if (o.seams) { const ln = []; for (const t of o.seams) ln.push([P(t, q1 + 0.001, z0 + 0.02), P(t, q1 + 0.001, z1 - 0.02)]); polys[1].lines = ln; polys[1].lineMat = mat; }
  return leafOf(polys, { id: o.id, cls: o.cls });
}

/* the leaf of a door at an angle: plank, two ledges on the room face, a handle. cutZ: a wall cut to a sill cuts its door with it */
export function doorLeaf(d, theta = THETA_OPEN, o = {}) {
  const F = leafFrame(d, theta), zt = o.cutZ ?? Z1, items = [];
  const t0 = -LEAF_T / 2, t1 = F.L - LEAF_T / 2, q = LEAF_T / 2;
  const seams = []; for (let t = 0.26; t < F.L - 0.1; t += 0.26) seams.push(t);
  if (d.glazed) {
    /* a glazed door: two stiles, a kick panel, a top rail, a mid rail and one clear pane (clearGlass makes it a translucent flat) */
    const st = 0.1, kick = 0.34, top = Math.max(zt - 0.1, Z0 + kick + 0.1), pane = (a, b, z0, z1) => obox(F, a, b, -q * 0.45, q * 0.45, z0, z1, "glass");
    items.push(obox(F, t0, t0 + st, -q, q, Z0, zt, "woodDark"), obox(F, t1 - st, t1, -q, q, Z0, zt, "woodDark"));
    items.push(obox(F, t0 + st, t1 - st, -q, q, Z0, Z0 + kick, "woodDark"), obox(F, t0 + st, t1 - st, -q, q, top, zt, "woodDark"));
    if (zt > 1.2 && d.id !== "hall-deck") {
      items.push(obox(F, t0 + st, t1 - st, -q, q, 1.08, 1.14, "woodDark"), obox(F, (t0 + t1) / 2 - 0.02, (t0 + t1) / 2 + 0.02, -q, q, Z0 + kick, top, "woodDark"));
      items.push(pane(t0 + st, (t0 + t1) / 2 - 0.02, Z0 + kick, 1.08), pane((t0 + t1) / 2 + 0.02, t1 - st, Z0 + kick, 1.08), pane(t0 + st, (t0 + t1) / 2 - 0.02, 1.14, top), pane((t0 + t1) / 2 + 0.02, t1 - st, 1.14, top));
    } else items.push(pane(t0 + st, t1 - st, Z0 + kick, top));
    const g = group(items.filter(Boolean), { id: `door-${d.id}` });
    g.leaf = { F, theta };
    return g;
  }
  items.push(obox(F, t0, t1, -q, q, Z0, zt, "wood", { seams }));
  if (zt > 0.5) {
    for (const z of [0.32, 1.62]) items.push(obox(F, t0 + 0.04, t1 - 0.04, q, q + 0.025, z, z + 0.14, "woodDark"));
    if (zt > 1.2) items.push(obox(F, t1 - 0.2, t1 - 0.12, q, q + 0.05, 0.98, 1.1, "brass"));
  }
  const g = group(items.filter(Boolean), { id: `door-${d.id}` });
  g.leaf = { F, theta };
  return g;
}

/* the footprint of an open leaf as plan rectangles (an exact oriented rectangle as a short row of squares when it is not square to the walls) */
export function leafRects(d, theta = THETA_OPEN) {
  const F = leafFrame(d, theta), t0 = -LEAF_T / 2, t1 = F.L - LEAF_T / 2, out = [];
  const sq = Math.abs(Math.sin((theta * Math.PI) / 90)) < 1e-6;
  const pts = [F.P(t0, -LEAF_T / 2, 0), F.P(t1, -LEAF_T / 2, 0), F.P(t1, LEAF_T / 2, 0), F.P(t0, LEAF_T / 2, 0)];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]);
  if (sq) return [{ id: `leaf-${d.id}`, x0: Math.min(...xs), y0: Math.min(...ys), x1: Math.max(...xs), y1: Math.max(...ys) }];
  const n = Math.ceil(F.L / 0.1);
  for (let i = 0; i < n; i++) { const t = t0 + ((i + 0.5) * (t1 - t0)) / n, c = F.P(t, 0, 0), h = (t1 - t0) / n / 2 + LEAF_T / 2; out.push({ id: `leaf-${d.id}`, x0: c[0] - h, y0: c[1] - h, x1: c[0] + h, y1: c[1] + h }); }
  return out;
}
export { rotVec };
