/* Shared helpers for the headquarters scene: the rooms and their finishes, the world-to-screen functions for the
   four views, a thing drawer that treats glass as clear, and the small geometry the page and the checks share.
   The scene's own library (../scene/lib.mjs) supplies the renderer, the tokens and the time model. */

import { ROOMS } from "./room-hq.mjs";
import { P, rot, rotVec, order, rbb } from "../kit.mjs";
import { RANK } from "../scene/lib.mjs";

export const W = 5, D = 4;                      // the main room: the rotation origin of every view
export const S = 56;                            // the scale of the inside view (one floor square is 56 px across)
export const VIEWS = [0, 1, 2, 3];
export const ROOM_IDS = ["main", "bunk", "study", "workshop", "hall"];
export { ROOMS };
/* what each room is called on its button, and its wallpaper and flooring (finishes.mjs) */
export const ROOM_INFO = {
  main: { name: "Main room", wall: "wall-planks", floor: "floor-planks" },
  bunk: { name: "Bunk room", wall: "wall-ticking", floor: "floor-reed" },
  study: { name: "Study", wall: "wall-maps", floor: "floor-herring" },
  workshop: { name: "Workshop", wall: "wall-stone", floor: "floor-flag" },
  hall: { name: "Trophy hall", wall: "wall-whitewash", floor: "floor-check" },
};
export const roomAt = (x, y, pad = 0) => ROOM_IDS.find((id) => { const r = ROOMS[id]; return x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad; }) || null;
export const roomRect = (id) => ROOMS[id];
/* the nearest room to a point (for a wall piece, which stands between rooms) */
export function nearestRoom(x, y) {
  let best = null, bd = Infinity;
  for (const id of ROOM_IDS) { const r = ROOMS[id], dx = Math.max(r.x0 - x, 0, x - r.x1), dy = Math.max(r.y0 - y, 0, y - r.y1), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = id; } }
  return best;
}

/* the doorways between rooms (plan rectangles, from room-hq.mjs's openings): where the walking search may cross a wall */
export const DOORS = [
  { id: "in", x0: 5, x1: 5.25, y0: 0.5, y1: 1.75, a: "main", b: null },
  { id: "main-bunk", x0: -0.25, x1: 0, y0: 1.25, y1: 2.5, a: "main", b: "bunk" },
  { id: "bunk-study", x0: -3.5, x1: -3.25, y0: 0.75, y1: 2, a: "bunk", b: "study" },
  { id: "study-workshop", x0: -6.25, x1: -5, y0: 3, y1: 3.25, a: "study", b: "workshop" },
  { id: "main-hall", x0: 1.75, x1: 3, y0: 4, y1: 4.25, a: "main", b: "hall" },
];

/* world to screen for a view, at scale s */
export const proj = (view, s = S) => (x, y, z = 0) => P(x, y, z, view, s, { W, D, ox: 0, oy: 0 });
/* screen to the world point at height z */
export function unproj(view, X, Y, z = 0, s = S) {
  const COS = 0.8660254037844386, A = X / (s * COS), B = (2 * (Y + z * s)) / s, rx = (A + B) / 2, ry = (B - A) / 2;
  switch (view & 3) { case 0: return [rx, ry]; case 1: return [ry, D - rx]; case 2: return [W - rx, D - ry]; default: return [W - ry, rx]; }
}
/* a world direction as the camera sees it: rotVec */
export { rot, rotVec, order, rbb };
/* which way a rotated thing faces: rot 0..3 faces +y, -x, -y, +x */
export const FACE_R = { S: 0, W: 1, N: 2, E: 3 };
export const FACE_VEC = [[0, 1], [-1, 0], [0, -1], [1, 0]];

/* ---- drawing one top-level thing ------------------------------------------------------------------------ */
const GLASS = /var\(--vb-glass/;
/* like the scene renderer's drawThing, but glass is clear (a translucent flat that casts no outline), and the
   parts carry no class unless the thing gave one. R is the scene renderer. */
export function drawThing(R, n, o = {}) {
  const k = R.k, OUT = RANK.out * k, IN = RANK.inner * k, FINE = RANK.fine * k, num = R.num;
  const parts = R.nodeParts(n, o.cls || "");
  for (const p of parts) if (p.kind === "f" && GLASS.test(p.fill || "")) { p.kind = "t"; p.op = p.op ?? 0.3; }
  const attr = (c) => (c ? ` class="${c}"` : "");
  const byCls = new Map();
  for (const p of parts) if (p.kind === "f") { if (!byCls.has(p.cls)) byCls.set(p.cls, []); byCls.get(p.cls).push(p.d); }
  let s = "";
  const edge = o.edge || "var(--sx-edge)";
  if (o.under !== false) for (const [c, ds] of byCls) s += `<path${attr(c)} d="${ds.join("")}" fill="${edge}" stroke="${edge}" stroke-width="${num(OUT * 2)}" stroke-linejoin="round"/>`;
  for (const p of parts) {
    if (p.kind === "r") s += p.cls ? `<g${attr(p.cls)}>${p.raw}</g>` : p.raw;
    else if (p.kind === "f") s += `<path${attr(p.cls)} d="${p.d}" fill="${p.fill}" stroke="var(--sx-edge)" stroke-opacity="${RANK.innerOpacity}" stroke-width="${num(IN)}" stroke-linejoin="round"${p.rule ? ` fill-rule="${p.rule}"` : ""}/>`;
    else if (p.kind === "t") s += `<path${attr(p.cls)} d="${p.d}" fill="${p.fill}"${p.op ? ` fill-opacity="${p.op}"` : ""}${p.rule ? ` fill-rule="${p.rule}"` : ""}/>`;
    else s += `<path${attr(p.cls)} d="${p.d}" fill="none" stroke="${p.stroke}" stroke-width="${num(p.w ? p.w * k : FINE)}" stroke-linecap="round"/>`;
  }
  return { svg: s, under: [...byCls.values()].flat().join(""), parts: parts.length };
}

/* a box a thing fills on the floor (world), from its solid */
export const footOf = (node) => [node.bb[0], node.bb[1], node.bb[3], node.bb[4]];

/* the count of elements in an SVG string */
export const countEls = (s) => (s.match(/<[a-zA-Z]/g) || []).length;
export const r2 = (v) => Math.round(v * 100) / 100;
export const r1 = (v) => Math.round(v * 10) / 10;
