/* The deck: the geometry that is fixed in the world (the platform, the steps, the lawn patch, the walking height) and the
   things drawn for it on the kit's own boxes, cylinders and solids of revolution, as in stand-ins.mjs (each is a spec
   { id, w, d, h, build, draw } with its front at local +y). NOTES.md lists each as a stand-in for the kit.

     deckChair    a low slatted chair with a blue sling, arms and a leaning back; the seat is the kit's SEAT_TOP
     telescope    a brass tube on a three-legged stand
     lightPost    a tall post with a hook and a brass switch plate (the string lights' switch, on/off classes `on-deck` / `off-deck`)
     potPlant     a clay pot with a shrub
     railRun      a run of low rail on posts (full, or cut to a low sill where it is on the camera's near side)
   World facts (x east, y south, z up; the house floor is z = 0): the platform lies in the courtyard, x -3.25 .. -0.25, from the
   bunk room's south wall (y 4.25) out past the wings' fronts to y 8.1; two steps lead down to a lawn patch 0.45 lower. */
import { box, cyl, revolve, group, place } from "../kit.mjs";
import { leafOf, lift } from "../scene/props.mjs";

export const DECK = {
  x0: -3.25, x1: -0.25, y0: 4.25, y1: 8.1,       // the platform, flush with the house floor
  drop: 0.45,                                    // the lawn patch lies this far below it
  steps: { x0: -1.9, x1: -0.65, y0: 8.1, tread: 0.28, n: 2 },
  lawn: { y0: 8.1, y1: 9.5 },
  door: { x: -0.25, y0: 5.0, y1: 6.25 },
};
DECK.steps.y1 = DECK.steps.y0 + DECK.steps.tread * DECK.steps.n;           // 8.66: the lawn begins
/* the height of the ground a walker stands on at a point of the deck's plan: the platform, then a ramp down the steps, then the lawn.
   The ramp runs from the platform's edge to the foot of the steps, so a walker's feet follow the treads within a few hundredths. */
export function deckLift(x, y) {
  const s = DECK.steps;
  if (x < DECK.x0 - 0.05 || x > DECK.x1 + 0.05 || y <= s.y0 - 0.1) return 0;
  if (x >= s.x0 - 0.02 && x <= s.x1 + 0.02) return -DECK.drop * Math.max(0, Math.min(1, (y - (s.y0 - 0.1)) / (s.y1 - (s.y0 - 0.1))));
  return y > DECK.y1 + 0.02 ? -DECK.drop : 0;
}
export const TREAD_TOPS = [-0.15, -0.3];

/* ---- a prism between two points: a tilted bar or board. sv and tv are the two half-extents across it (vectors) ---- */
function prism(p0, p1, sv, tv, mat) {
  const add = (a, b, k = 1) => a.map((v, i) => v + b[i] * k);
  const corners = (p) => [add(add(p, sv, -1), tv, -1), add(add(p, sv, 1), tv, -1), add(add(p, sv, 1), tv, 1), add(add(p, sv, -1), tv, 1)];
  const a = corners(p0), b = corners(p1), polys = [];
  const nrm = (q0, q1, q2) => { const u = q1.map((v, i) => v - q0[i]), w = q2.map((v, i) => v - q0[i]), n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]], l = Math.hypot(...n) || 1; return n.map((v) => v / l); };
  const cen = [0, 1, 2].map((i) => (p0[i] + p1[i]) / 2);
  const face = (pts) => { let n = nrm(pts[0], pts[1], pts[2]); const c = [0, 1, 2].map((i) => pts.reduce((s, q) => s + q[i], 0) / pts.length); if ((c[0] - cen[0]) * n[0] + (c[1] - cen[1]) * n[1] + (c[2] - cen[2]) * n[2] < 0) n = n.map((v) => -v); polys.push({ pts, n, mat }); };
  for (let i = 0; i < 4; i++) face([a[i], a[(i + 1) % 4], b[(i + 1) % 4], b[i]]);
  face(a.slice().reverse()); face(b);
  return leafOf(polys);
}
/* a round-ish bar of square section, w across, from p0 to p1 */
export function bar(p0, p1, w, mat) {
  const d = [0, 1, 2].map((i) => p1[i] - p0[i]), l = Math.hypot(...d), a = d.map((v) => v / l);
  const seed = Math.abs(a[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1];
  let u = [a[1] * seed[2] - a[2] * seed[1], a[2] * seed[0] - a[0] * seed[2], a[0] * seed[1] - a[1] * seed[0]]; const ul = Math.hypot(...u); u = u.map((v) => (v / ul) * (w / 2));
  let v = [a[1] * u[2] - a[2] * u[1], a[2] * u[0] - a[0] * u[2], a[0] * u[1] - a[1] * u[0]]; const vl = Math.hypot(...v); v = v.map((q) => (q / vl) * (w / 2));
  return prism(p0, p1, u, v, mat);
}
const spec = (id, w, d, h, build) => ({ id, w, d, h, build, draw: (x, y, rot = 0, o = {}) => { const s = place(build(o), rot, w, d, x, y); return o.z ? lift(s, o.z) : s; } });
const cls = (s, c) => { const walk = (n) => { if (n.items) n.items.forEach(walk); else n.cls = c; }; walk(s); return s; };

/* ---- a deck chair ---- */
export const CHAIR = { w: 0.8, d: 0.86, h: 0.92, seat: 0.3 };
export const deckChair = (id = "deck-chair") => spec(id, CHAIR.w, CHAIR.d, CHAIR.h, () => {
  const w = CHAIR.w, p = [];
  for (const [x, y] of [[0.04, 0.12], [w - 0.09, 0.12], [0.04, 0.72], [w - 0.09, 0.72]]) p.push(box(x, y, 0, 0.05, 0.05, 0.26, "woodDark"));
  // the seat sling and the leaning back: a blue panel, a cream stripe, the frame's two uprights
  const seat = box(0.1, 0.14, 0.3, w - 0.2, 0.62, 0.035, "blue");
  p.push(seat);
  const back = prism([w / 2, 0.2, 0.34], [w / 2, 0.04, 0.9], [(w - 0.2) / 2, 0, 0], [0, 0.0175, 0.0055], "blue");
  p.push(back);
  for (const x of [0.08, w - 0.08]) p.push(bar([x, 0.2, 0.3], [x, 0.03, 0.92], 0.05, "woodDark"));
  // the crossbars: two rails across the leaning back and a stretcher between the front legs
  for (const t of [0.45, 0.82]) p.push(bar([0.08, 0.2 - 0.17 * t, 0.3 + 0.62 * t], [w - 0.08, 0.2 - 0.17 * t, 0.3 + 0.62 * t], 0.035, "woodDark"));
  p.push(bar([0.065, 0.74, 0.12], [w - 0.065, 0.74, 0.12], 0.03, "woodDark"));
  // the arms: a board on each side, on a front post
  for (const x of [0, w - 0.07]) p.push(box(x, 0.18, 0.46, 0.07, 0.62, 0.04, "woodDark"), box(x + 0.01, 0.74, 0.26, 0.05, 0.05, 0.2, "woodDark"));
  return group(p, { id, shadow: true });
});

/* ---- a telescope on a stand ---- */
export const TELESCOPE = { w: 1.0, d: 1.0, h: 1.4 };
export const telescope = spec("telescope", TELESCOPE.w, TELESCOPE.d, TELESCOPE.h, () => {
  const c = 0.5, apex = [c, 0.42, 1.0], p = [];
  for (const a of [Math.PI / 2, Math.PI / 2 + 2.094, Math.PI / 2 + 4.189]) p.push(bar(apex, [c + Math.cos(a) * 0.36, 0.42 + Math.sin(a) * 0.36, 0], 0.045, "iron"));
  p.push(cyl(c, 0.42, 0.96, 0.075, 0.1, "iron"));
  p.push(bar([c, 0.3, 1.02], [c, 0.86, 1.4], 0.12, "brass"), bar([c, 0.52, 1.14], [c, 0.6, 1.2], 0.15, "iron"), bar([c, 0.86, 1.4], [c, 0.94, 1.46], 0.17, "iron"));
  p.push(bar([c, 0.3, 1.02], [c, 0.22, 0.95], 0.055, "iron"));
  return group(p, { id: "telescope", shadow: true });
});
/* where the eye goes: the eyepiece (for the look pose) */
export const SCOPE_EYE = [0.5, 0.22, 0.95];

/* ---- a post with a hook and a switch plate (the string lights) ---- */
export const LIGHT_POST = { w: 0.2, d: 0.2, h: 2.3, lever: 0.84 };
export const lightPost = (id, withSwitch) => spec(`post-${id}`, LIGHT_POST.w, LIGHT_POST.d, LIGHT_POST.h, () => {
  const w = LIGHT_POST.w, p = [];
  p.push(box(0.05, 0.05, 0, w - 0.1, w - 0.1, 2.19, "wood"), box(0.03, 0.03, 2.19, w - 0.06, w - 0.06, 0.05, "woodDark"));
  p.push(cyl(w / 2, w / 2, 2.24, 0.045, 0.06, "iron"));
  if (withSwitch) {
    p.push(leafOf([{ pts: [[0.05, w - 0.04, 0.56], [w - 0.05, w - 0.04, 0.56], [w - 0.05, w - 0.04, 0.9], [0.05, w - 0.04, 0.9]], n: [0, 1, 0], mat: "brass" }]));
    p.push(cls(box(w / 2 - 0.025, w - 0.1, LIGHT_POST.lever - 0.02, 0.05, 0.05, 0.2, "lit"), `on-${id}`));
    p.push(cls(box(w / 2 - 0.025, w - 0.18, LIGHT_POST.lever - 0.02, 0.05, 0.16, 0.04, "steel"), `off-${id}`));
  }
  return group(p, { id: `post-${id}`, shadow: true });
});
export const POST_TOP = 2.26;

/* ---- a potted shrub ---- */
export const potPlant = (id, h = 0.8, mat = "moss") => spec(id, 0.46, 0.46, h, () => {
  const c = 0.23, p = [];
  p.push(revolve(c, c, 0, [[0.11, 0], [0.16, 0.2], [0.17, 0.22], [0.14, 0.22], [0.01, 0.2]], "clay", { n: 10 }));
  p.push(cyl(c, c, 0.2, 0.15, 0.025, "dirt"));
  p.push(revolve(c, c, 0.22, [[0.01, 0], [0.18, 0.09], [0.22, 0.26], [0.17, 0.42], [0.08, h - 0.22 - 0.02], [0.01, h - 0.22]], mat, { n: 10 }));
  return group(p, { id, shadow: true });
});

/* ---- a run of rail on posts, along x (axis "x", from a0 to a1 at y = c) or along y: full height, or cut to a low sill ---- */
export const RAIL_H = 0.8, RAIL_LOW = 0.28;
export function railRun(id, axis, a0, a1, c, low) {
  const t = 0.08, H = low ? RAIL_LOW : RAIL_H, items = [], n = Math.max(1, Math.round((a1 - a0) / 0.62));
  const B = (s0, s1, z0, h, th, mat) => (axis === "x" ? box(s0, c - th / 2, z0, s1 - s0, th, h, mat) : box(c - th / 2, s0, z0, th, s1 - s0, h, mat));
  for (let i = 0; i <= n; i++) { const s = a0 + ((a1 - a0) * i) / n; items.push(B(s - t / 2, s + t / 2, 0, H, t, "woodDark")); }
  items.push(B(a0 - t / 2, a1 + t / 2, H - 0.05, 0.06, 0.1, "wood"));
  if (!low) items.push(B(a0, a1, 0.34, 0.04, 0.05, "wood"));
  return group(items, { id, shadow: true });
}

/* ---- the platform's boards: a slab with seams between boards (running along x), and its skirt ---- */
export function platformSlab(mat) {
  const { x0, x1, y0, y1 } = DECK, w = x1 - x0, d = y1 - y0, top = box(x0, y0, -0.2, w, d, 0.2, mat);
  const ln = [];
  for (let k = 1; k < d / 0.32; k++) { const y = y0 + k * 0.32; if (y < y1 - 0.05) ln.push([[x0, y, 0], [x1, y, 0]]); }
  for (let k = 0; k < d / 0.32; k++) for (let jx = x0 + ((k * 0.83) % 1.7) + 0.35; jx < x1 - 0.15; jx += 1.7) ln.push([[jx, y0 + k * 0.32, 0], [jx, Math.min(y1, y0 + k * 0.32 + 0.32), 0]]);
  top.polys[0].lines = ln; top.polys[0].lineMat = mat;
  return top;
}
