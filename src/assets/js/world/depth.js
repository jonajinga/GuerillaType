/* The order a room is drawn in (plans/world.md, phase 2): what stands behind first. Two boxes whose pictures meet are ordered
   by a plane that has one wholly behind the other (kit.js sep). A plane of the floor (x or y) is the squares a thing stands on;
   the plane of height alone (a thing lower than another) is weaker. The kit's order takes every such relation, and where
   they run in a circle (a desk against a low wall, a lamp on it, a picture above) it breaks the circle at whichever box comes
   first by its key, which can draw a thing over one that stands in front of it on the floor. Here the floor's relations are
   kept whole, and a relation by height alone is kept only where it closes no circle. With no circle the order is the kit's.

   Pure, and shared: scene.js and any other painter of the world's rooms order with it. Written fresh for the site. */

import { rbb, sep, screenOverlap } from "../quarters/iso/art/kit.js";

const E = 1e-6;
/* a lies wholly behind b by a plane of the floor */
const planBehind = (a, b) => a[3] <= b[0] + E || a[4] <= b[1] + E;

/* items: [{ bb: [x0, y0, z0, x1, y1, z1] }, ...] in world units; returns their indexes, the first drawn first */
export function depthOrder(items, view, W, D) {
  const n = items.length, bb = items.map((s) => rbb(s, view, W, D));
  const out = Array.from({ length: n }, () => []), indeg = new Array(n).fill(0), weak = [];
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) {
    if (!screenOverlap(bb[i], bb[j])) continue;
    const ab = sep(bb[i], bb[j]), ba = sep(bb[j], bb[i]);
    if (ab === ba) continue;
    const [p, q] = ab ? [i, j] : [j, i];
    if (planBehind(bb[p], bb[q])) { out[p].push(q); indeg[q]++; } else weak.push([p, q]);
  }
  /* a relation by height alone, kept when q does not already lead back to p */
  const leads = (from, to) => {
    const seen = new Uint8Array(n), todo = [from];
    while (todo.length) { const v = todo.pop(); if (v === to) return true; if (seen[v]) continue; seen[v] = 1; for (const w of out[v]) if (!seen[w]) todo.push(w); }
    return false;
  };
  for (const [p, q] of weak) if (!leads(q, p)) { out[p].push(q); indeg[q]++; }
  /* the kit's order: among what nothing stands behind, the box nearest the back first */
  const key = (i) => [bb[i][0] + bb[i][1], bb[i][2], i];
  const less = (a, b) => { const ka = key(a), kb = key(b); for (let k = 0; k < 3; k++) if (Math.abs(ka[k] - kb[k]) > E) return ka[k] < kb[k]; return false; };
  const done = new Array(n).fill(false), res = [];
  while (res.length < n) {
    let best = -1;
    for (let i = 0; i < n; i++) if (!done[i] && indeg[i] === 0 && (best < 0 || less(i, best))) best = i;
    if (best < 0) for (let i = 0; i < n; i++) if (!done[i] && (best < 0 || less(i, best))) best = i; // a circle of the floor's own: break it
    done[best] = true; res.push(best);
    for (const j of out[best]) indeg[j]--;
  }
  return res;
}
