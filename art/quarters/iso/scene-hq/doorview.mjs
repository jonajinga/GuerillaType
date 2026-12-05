/* Is a doorway hidden? For a built view and each doorway: the opening (between the jambs, from the threshold up to the lintel, or up to the
   cut for a wall that is cut in this view) is projected to the screen; every thing that stands in front of it by the painter's test is
   projected as the hull of its box, and the part of the opening it covers is worked out as a fraction of the opening. */
import { DOORS, proj, rot } from "./hq-lib.mjs";
import { doorway, Z0, Z1 } from "./doors.mjs";

const clip = (subject, clipper) => { let out = subject; for (let i = 0; i < clipper.length && out.length; i++) { const a = clipper[i], b = clipper[(i + 1) % clipper.length], inp = out; out = []; const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); for (let j = 0; j < inp.length; j++) { const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q); if (sp >= 0) out.push(p); if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } } return out; };
const area = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return Math.abs(s) / 2; };
const hull = (pts) => { const P2 = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), lo = [], up = []; for (const p of P2) { while (lo.length > 1 && cr(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); } for (const p of [...P2].reverse()) { while (up.length > 1 && cr(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop(); up.push(p); } return [...lo.slice(0, -1), ...up.slice(0, -1)]; };
const orient = (p) => { let s = 0; for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length]; s += a[0] * b[1] - b[0] * a[1]; } return s < 0 ? [...p].reverse() : p; };

export function hiddenDoorways(h, v, S) {
  const pj = proj(v, S), out = [];
  const rb = (b) => { const a = rot(b[0], b[1], v, 5, 4), c = rot(b[3], b[4], v, 5, 4); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), b[2], Math.max(a[0], c[0]), Math.max(a[1], c[1]), b[5]]; };
  const behindB = (a, b) => a[3] <= b[0] + 1e-6 || a[4] <= b[1] + 1e-6 || a[5] <= b[2] + 1e-6;
  for (const D of DOORS) {
    const w = doorway(D), zTop = h.doorInfo[D.id].stands ? Z1 : 0.3, A = (a, z) => (w.vertical ? pj(w.mid, a, z) : pj(a, w.mid, z));
    const quad = orient([A(w.clear0, Z0), A(w.clear1, Z0), A(w.clear1, zTop), A(w.clear0, zTop)]), qa = area(quad);
    const box = w.vertical ? [w.mid - 0.03, w.clear0, 0, w.mid + 0.03, w.clear1, zTop] : [w.clear0, w.mid - 0.03, 0, w.clear1, w.mid + 0.03, zTop], dbox = rb(box);
    for (const q of h.nodes) {
      if (q.ground || q.id === "door-" + D.id) continue;
      const b = q.node.bb, qb = rb(b);
      if (!(behindB(dbox, qb) && !behindB(qb, dbox))) continue;           // only what stands in front of the doorway can cover it
      const pts = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const z of [b[2], b[5]]) pts.push(pj(x, y, z));
      const inter = clip(orient(hull(pts)), quad), frac = inter.length > 2 ? area(inter) / qa : 0;
      if (frac > 0) out.push({ door: D.id, id: q.id, frac });
    }
  }
  return out;
}

/* The same test for a patch of floor (the cellar hatch): the rectangle [x0, y0, x1, y1] at height z, and every thing of the view that stands in
   front of it by the painter's test, but not those named in `skip`. Returns the things that cover it, each with the fraction covered. */
export function hiddenRect(h, v, S, rect, z, skip = []) {
  const pj = proj(v, S), out = [];
  const rb = (b) => { const a = rot(b[0], b[1], v, 5, 4), c = rot(b[3], b[4], v, 5, 4); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), b[2], Math.max(a[0], c[0]), Math.max(a[1], c[1]), b[5]]; };
  const behindB = (a, b) => a[3] <= b[0] + 1e-6 || a[4] <= b[1] + 1e-6 || a[5] <= b[2] + 1e-6;
  const quad = orient([[rect[0], rect[1]], [rect[2], rect[1]], [rect[2], rect[3]], [rect[0], rect[3]]].map(([x, y]) => pj(x, y, z))), qa = area(quad), rbox = rb([rect[0], rect[1], z - 0.02, rect[2], rect[3], z + 0.02]);
  for (const q of h.nodes) {
    if (q.ground || skip.includes(q.id)) continue;
    const b = q.node.bb, qb = rb(b);
    if (!(behindB(rbox, qb) && !behindB(qb, rbox))) continue;
    const pts = []; for (const x of [b[0], b[3]]) for (const y of [b[1], b[4]]) for (const zz of [b[2], b[5]]) pts.push(pj(x, y, zz));
    const inter = clip(orient(hull(pts)), quad), frac = inter.length > 2 ? area(inter) / qa : 0;
    if (frac > 0) out.push({ id: q.id, frac });
  }
  return out;
}
