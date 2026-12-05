/* Shared helpers for the headquarters scene: the rooms and their finishes, the world-to-screen functions for the
   four views, a thing drawer that treats glass as clear, and the small geometry the page and the checks share.
   The scene's own library (../scene/lib.mjs) supplies the renderer, the tokens and the time model. */

import { ROOMS } from "./room-hq.mjs";
import { P, rot, rotVec, order, rbb, group } from "../kit.mjs";
import { RANK, leaves } from "../scene/lib.mjs";

export const W = 5, D = 4;                      // the main room: the rotation origin of every view
export const S = 56;                            // the scale of the inside view (one floor square is 56 px across)
export const VIEWS = [0, 1, 2, 3];
/* the walkers' bodies: the radius of the circle each keeps clear of walls and furniture, in floor squares */
export const BODY = { gorilla: 0.32, dog: 0.2 };
export const HOUSE_IDS = ["main", "bunk", "study", "workshop", "hall"];     // the rooms with walls and a roof
export const ROOM_IDS = [...HOUSE_IDS, "deck"];                            // every room a button, a switch and a walk reach
export { ROOMS };
/* what each room is called on its button, and its wallpaper and flooring (finishes.mjs) */
export const ROOM_INFO = {
  main: { name: "Main room", wall: "wall-planks", floor: "floor-planks" },
  bunk: { name: "Bunk room", wall: "wall-ticking", floor: "floor-reed" },
  study: { name: "Study", wall: "wall-maps", floor: "floor-herring" },
  workshop: { name: "Workshop", wall: "wall-stone", floor: "floor-flag" },
  hall: { name: "Trophy hall", wall: "wall-whitewash", floor: "floor-check" },
  deck: { name: "Deck", wall: null, floor: null },
};
export const roomAt = (x, y, pad = 0) => ROOM_IDS.find((id) => { const r = ROOMS[id]; return x > r.x0 - pad && x < r.x1 + pad && y > r.y0 - pad && y < r.y1 + pad; }) || null;
export const roomRect = (id) => ROOMS[id];
/* the nearest room to a point (for a wall piece, which stands between rooms) */
export function nearestRoom(x, y) {
  let best = null, bd = Infinity;
  for (const id of HOUSE_IDS) { const r = ROOMS[id], dx = Math.max(r.x0 - x, 0, x - r.x1), dy = Math.max(r.y0 - y, 0, y - r.y1), d = Math.hypot(dx, dy); if (d < bd) { bd = d; best = id; } }
  return best;
}

/* the doorways between rooms (plan rectangles, from room-hq.mjs's openings): where the walking search may cross a wall */
export const DOORS = [
  /* x0..y1: the opening in the wall; a, b: the rooms it joins; into: the unit vector of the room the leaf swings into (x, y);
     hinge: the jamb that carries it, "lo" the low end of the opening along the wall, "hi" the high end */
  { id: "in", x0: 5, x1: 5.25, y0: 0.5, y1: 1.75, a: "main", b: null, into: [-1, 0], hinge: "hi" },
  { id: "main-bunk", x0: -0.25, x1: 0, y0: 1.25, y1: 2.5, a: "main", b: "bunk", into: [-1, 0], hinge: "hi" },
  { id: "bunk-study", x0: -3.5, x1: -3.25, y0: 0.75, y1: 2, a: "bunk", b: "study", into: [-1, 0], hinge: "hi" },
  { id: "study-workshop", x0: -6.25, x1: -5, y0: 3, y1: 3.25, a: "study", b: "workshop", into: [0, 1], hinge: "hi" },
  { id: "main-hall", x0: 1.75, x1: 3, y0: 4, y1: 4.25, a: "main", b: "hall", into: [0, 1], hinge: "hi" },
  /* the glazed door onto the deck: the leaf swings into the hall and stands open at the north jamb */
  { id: "hall-deck", x0: -0.25, x1: 0, y0: 5, y1: 6.25, a: "hall", b: "deck", into: [1, 0], hinge: "lo", glazed: true },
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
/* a face smaller than this (in floor squares across its screen box) takes its material's base tone: three tones on a book or a jar read as noise and cost three paths */
export const SMALL = 0.8;
const GLASS = /var\(--vb-glass/;
/* the screen box of a path made of M L V H A Z (as the renderer writes them); arcs add their radii, so it only errs wide */
function pathBox(d) {
  let x = 0, y = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const add = (px, py, r = 0, ry = r) => { x0 = Math.min(x0, px - r); x1 = Math.max(x1, px + r); y0 = Math.min(y0, py - ry); y1 = Math.max(y1, py + ry); };
  for (const m of d.matchAll(/([MLVHAZ])([^MLVHAZ]*)/g)) {
    const v = m[2].trim().split(/[ ,]+/).filter(Boolean).map(Number);
    if (m[1] === "M" || m[1] === "L") { x = v[0]; y = v[1]; add(x, y); }
    else if (m[1] === "V") { y = v[0]; add(x, y); }
    else if (m[1] === "H") { x = v[0]; add(x, y); }
    else if (m[1] === "A") { add(x, y, v[0], v[1]); x = v[5]; y = v[6]; add(x, y, v[0], v[1]); }
  }
  return [x0, y0, x1, y1];
}
const boxHit = (a, b, pad) => a[0] < b[2] + pad && b[0] < a[2] + pad && a[1] < b[3] + pad && b[1] < a[3] + pad;
/* Merge parts that share a paint (fill, class, rule) into one path, wherever that cannot change what is seen: a part
   moves back to the earliest part it matches only if its box misses every part drawn in between. */
export function mergeParts(parts, pad = -1) {
  const out = [];
  for (const p of parts) {
    if (p.kind === "r") { out.push({ ...p, box: null }); continue; }
    const key = p.kind === "l" ? `l|${p.stroke}|${p.cls}|${p.w || ""}` : `${p.kind}|${p.fill}|${p.cls}|${p.rule || ""}|${p.op ?? ""}`;
    const bx = pathBox(p.d);
    let at = -1;
    for (let j = out.length - 1; j >= 0; j--) {
      const q = out[j];
      if (q.key === key) { at = j; break; }
      if (!q.box || boxHit(q.box, bx, pad)) break;
    }
    if (at >= 0) { const q = out[at]; q.d += p.d; q.box = [Math.min(q.box[0], bx[0]), Math.min(q.box[1], bx[1]), Math.max(q.box[2], bx[2]), Math.max(q.box[3], bx[3])]; }
    else out.push({ ...p, key, box: bx });
  }
  return out;
}
/* like the scene renderer's drawThing, but glass is clear (a translucent flat that casts no outline), faces that share
   a paint are one path, and the parts carry no class unless the thing gave one. R is the scene renderer. */
export function drawThing(R, n, o = {}) {
  const k = R.k, OUT = RANK.out * k, IN = RANK.inner * k, FINE = RANK.fine * k, num = R.num;
  let parts = R.nodeParts(n, o.cls || "");
  for (const p of parts) if (p.kind === "f" && GLASS.test(p.fill || "")) { p.kind = "t"; p.op = p.op ?? 0.3; }
  const raw = parts.length;
  if (o.collapse !== false) for (const p of parts) if (p.kind === "f" && p.fill && /-(hi|lo)\)$/.test(p.fill)) { const b = pathBox(p.d); if ((b[2] - b[0]) * (b[3] - b[1]) < (SMALL * R.S) ** 2) p.fill = p.fill.replace(/-(hi|lo)\)$/, ")"); }
  parts = mergeParts(parts);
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
  return { svg: s, under: [...byCls.values()].flat().join(""), parts: parts.length, rawParts: raw };
}

/* a box a thing fills on the floor (world), from its solid */
export const footOf = (node) => [node.bb[0], node.bb[1], node.bb[3], node.bb[4]];

/* the count of elements in an SVG string */
export const countEls = (s) => (s.match(/<[a-zA-Z]/g) || []).length;
export const r2 = (v) => Math.round(v * 100) / 100;
export const r1 = (v) => Math.round(v * 10) / 10;

/* Tight fade boxes for a thing: the boxes of its parts, joined while the join stays snug (the union's volume at most 1.6 times the two together), so a lamp is a base,
   a thin pole and a shade, not one tall box round all three. Returns the clusters, each with its box and its leaves ([] when the thing is one snug box). */
export function fadeClusters(node, sortBox) {
  let cs = leaves([node]).filter((l) => l.bb && l.bb.every(Number.isFinite)).map((l) => ({ box: l.bb.slice(), leaves: [l] }));
  const vol = (b) => Math.max(1e-4, (b[3] - b[0]) * (b[4] - b[1]) * (b[5] - b[2])), uni = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2]), Math.max(a[3], b[3]), Math.max(a[4], b[4]), Math.max(a[5], b[5])];
  const near = (a, b) => a[0] <= b[3] + 0.02 && b[0] <= a[3] + 0.02 && a[1] <= b[4] + 0.02 && b[1] <= a[4] + 0.02 && a[2] <= b[5] + 0.02 && b[2] <= a[5] + 0.02;
  for (let again = true; again;) { again = false;
    for (let i = 0; i < cs.length && !again; i++) for (let j = i + 1; j < cs.length && !again; j++) { const u = uni(cs[i].box, cs[j].box); if (near(cs[i].box, cs[j].box) && vol(u) <= 1.6 * (vol(cs[i].box) + vol(cs[j].box))) { cs[i] = { box: u, leaves: [...cs[i].leaves, ...cs[j].leaves] }; cs.splice(j, 1); again = true; } } }
  if (!cs.length || cs.length > 24) return [];
  const u = cs.reduce((a, c) => uni(a, c.box), cs[0].box); if (cs.length === 1 && vol(u) >= 0.8 * vol(sortBox || u)) return [];
  return cs;
}
export const fadeBoxes = (node, sortBox) => fadeClusters(node, sortBox).map((c) => c.box.map(r2).join(" ")).join(";");

/* Tall thin things (a lamp, a flag stand, a post, a rail, a pipe, a telescope) are drawn in parts, one group each (class fp) in the painter's order of their boxes, so the
   live page can fade the part that covers a figure and leave the rest solid. Returns { svg, fb } or null for a thing drawn whole. */
export const PART_THINGS = /^(lamp-|flag-stand|post-|rail-|pipe|telescope)/;
export function drawParts(R, q, view, W2, D2, o = {}) {
  if (!PART_THINGS.test(q.id || "")) return null;
  const cs = fadeClusters(q.node, q.bb); if (cs.length < 2 || cs.length > 8) return null;
  const idx = order(cs.map((c) => ({ bb: c.box })), view, W2, D2);
  let svg = "";
  for (const i of idx) { const c = cs[i], d = drawThing(R, group(c.leaves, {}), o); svg += `<g class="fp" data-fb="${c.box.map(r2).join(" ")}">${d.svg}</g>`; }
  return { svg, under: q.shadow === "wall" ? drawThing(R, q.node, o).under : "" };
}
