/* The twenty things of today's catalog that had no isometric drawing (design batches D7, D8 and D10):
   the library's bookends, ladder and globe; the roof's weather vane, gorilla vane, solar panel, dish and birdhouse;
   the yard's fire ring, mailbox, bicycle, rain barrel, tire swing and signpost; and the six lights (hurricane
   lantern, string lights, oil lamp, candles, firefly jar, paper lantern).

   Specs come from things-lib.mjs mkThing. A light has states ["off", "on"]: `on` lights its flame or bulbs,
   throws a halo, and lays the kit's warm pool on what it stands or hangs on. A thing that can be switched has
   a drawn switch, knob, button or pull (a leaf with part: "switch"). The gorilla weather vane has three frames:
   it turns with the wind. Lights that hang (the lantern, the paper lantern, string lights) hang on the wall's
   own bracket, hook or nails, so each has a wall to cast its pool on. */

import { box, cyl, revolve, slope, group, V, tri, flat, fl, hi, GLOW, leaf, face, facing, two, ngon, rect, prismPlan, frust, prismXZ, prismYZ, rod, annulusXZ, ball, xf, turnZ, tipX, shift, pool, wallPool, halo, flame, G, mkThing } from "./things-lib.mjs";
import { gableRoof } from "./kit.mjs";

const B = (x0, y0, z0, x1, y1, z1, mat, o) => box(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, mat, o);
const sw = (s) => ({ ...s, part: "switch" });
const rev = (cx, cy, z, prof, mat, o = {}) => revolve(cx, cy, z, prof, mat, { n: 12, ...o });
/* lines across a quad, nu by nv */
function quadGrid(pts, nu, nv) {
  const L = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), out = [];
  for (let i = 1; i < nu; i++) out.push([L(pts[0], pts[1], i / nu), L(pts[3], pts[2], i / nu)]);
  for (let j = 1; j < nv; j++) out.push([L(pts[0], pts[3], j / nv), L(pts[1], pts[2], j / nv)]);
  return out;
}

/* ======================================================================
   THE LIBRARY. */

/* Stone bookends (standard, desk): two stone L-plates and a row of books between them, one lying on top. */
function bookends(o) {
  const p = [], spines = [["red", 0.2], ["blue", 0.24], ["pine", 0.21], ["gold", 0.25], ["leather", 0.22]];
  p.push(B(0.03, 0.08, 0, 0.14, 0.32, 0.03, "stone"), B(0.03, 0.08, 0.03, 0.06, 0.32, 0.26, "stone"));
  p.push(B(0.31, 0.08, 0, 0.42, 0.32, 0.03, "stone"), B(0.39, 0.08, 0.03, 0.42, 0.32, 0.26, "stone"));
  let x = 0.06;
  spines.forEach(([m, h], i) => {
    const w = 0.044 + (i % 2) * 0.012;
    p.push(B(x, 0.1, 0.03, x + w, 0.3, 0.03 + h, m));
    if (o.hero) p.push(B(x, 0.298, 0.03 + h * 0.62, x + w, 0.302, 0.03 + h * 0.7, "gold"));
    x += w + 0.002;
  });
  p.push(B(0.1, 0.13, 0.27, 0.27, 0.28, 0.295, "cream"), B(0.1, 0.278, 0.278, 0.27, 0.282, 0.288, "red"));
  return G(p, "lib-bookends");
}

/* The library ladder (rare): two slanted wood rails, six rungs, a brass rail at the top and iron wheels. */
function ladder(o) {
  const p = [], y0 = 0.52, y1 = 0.15, H = 1.62, xs = [0.17, 0.63];
  for (const x of xs) p.push(rod([x, y0, 0.04], [x, y1, H], 0.024, "wood"));
  for (let i = 0; i < 6; i++) { const t = (0.14 + i * 0.15) / H * 1.0, z = 0.06 + t * H * 0.97, y = y0 + (y1 - y0) * (z / H); p.push(B(xs[0], y - 0.022, z - 0.018, xs[1], y + 0.022, z + 0.018, "woodDark")); }
  p.push(B(0.02, 0.08, 1.58, 0.78, 0.13, 1.64, "brass"));
  for (const x of xs) { p.push(B(x - 0.03, y1 - 0.045, 1.5, x + 0.03, y1 + 0.01, 1.62, "brass"), cyl(x, y0 + 0.02, 0, 0.045, 0.06, "iron"), cyl(x, y0 + 0.02, 0.06, 0.02, 0.02, "brass")); }
  if (o.hero) p.push(B(xs[0] + 0.02, 0.5, 0.03, xs[1] - 0.02, 0.54, 0.07, "woodDark"));
  return G(p, "lib-ladder");
}

/* The globe on a stand (rare): a tripod of wood, a blue sphere with land, a brass meridian. */
function globe(o) {
  const p = [], cx = 0.35, cy = 0.35, cz = 0.92, r = 0.3, feet = [0, 1, 2].map((i) => [cx + Math.cos(i * 2.094 + 0.5) * 0.28, cy + Math.sin(i * 2.094 + 0.5) * 0.28]);
  for (const [fx, fy] of feet) p.push(rod([cx, cy, 0.58], [fx, fy, 0.02], 0.022, "wood"), cyl(fx, fy, 0, 0.034, 0.03, "brass"));
  p.push(cyl(cx, cy, 0.5, 0.05, 0.1, "wood"));
  const prof = [[0, 0], [0.5, 0.134], [0.87, 0.5], [1, 1], [0.87, 1.5], [0.5, 1.866], [0, 2]].map(([a, b]) => [a * r, b * r]);
  p.push(revolve(cx, cy, cz - r, prof, "blue", { n: 12, mats: ["blue", "blue", "blue", "blue", "blue", "blue"] }));
  // land: fans of triangles laid on the sphere
  const land = [[0.3, 0.2, 0.55, "moss"], [2.4, 0.5, 0.5, "sand"], [4.0, -0.3, 0.6, "moss"], [5.4, 0.7, 0.4, "sand"], [1.4, -0.7, 0.4, "moss"], [3.2, 1.0, 0.35, "snow"]];
  const on = (lon, lat, k = 1.012) => [cx + Math.cos(lat) * Math.cos(lon) * r * k, cy + Math.cos(lat) * Math.sin(lon) * r * k, cz + Math.sin(lat) * r * k];
  const P = [];
  for (const [lon, lat, rad, m] of land) {
    const ring = Array.from({ length: 7 }, (_, i) => { const a = (i / 7) * 6.283, w = rad * (0.75 + 0.3 * Math.sin(i * 2.3 + lon)); return on(lon + Math.cos(a) * w / Math.max(0.3, Math.cos(lat)), lat + Math.sin(a) * w); });
    for (let i = 0; i < 7; i++) { const t = [on(lon, lat, 1.02), ring[i], ring[(i + 1) % 7]], c = t[0].map((v, k) => (t[0][k] + t[1][k] + t[2][k]) / 3); P.push(facing(t, tri(m), [c[0] - cx, c[1] - cy, c[2] - cz])); }
  }
  p.push(leaf(P, { id: "land" }));
  const ring = annulusXZ(cx, cz, r + 0.025, r + 0.052, cy - 0.01, 0.02, "brass", 18);
  p.push(turnZ(tipX(ring, cx, cz, -0.4), cx, cy, 0.7));
  p.push(cyl(cx, cy, cz + r + 0.01, 0.025, 0.03, "brass"), cyl(cx, cy, cz - r - 0.04, 0.025, 0.03, "brass"));
  return G(p, "lib-globe");
}

/* ======================================================================
   THE ROOF. */

/* The arrow weather vane (standard): a post, the four letters on a cross, an arrow that points into the wind. */
function arrowVane(o) {
  const p = [], c = 0.25, post = 0.95;
  p.push(B(0.12, 0.12, 0, 0.38, 0.38, 0.04, "iron"), cyl(c, c, 0.04, 0.03, post - 0.04, "iron"));
  p.push(B(c - 0.2, c - 0.012, 0.62, c + 0.2, c + 0.012, 0.64, "iron"), B(c - 0.012, c - 0.2, 0.62, c + 0.012, c + 0.2, 0.64, "iron"));
  for (const [x, y, m] of [[c - 0.2, c, "red"], [c + 0.2, c, "gold"], [c, c - 0.2, "gold"], [c, c + 0.2, "gold"]]) p.push(B(x - 0.03, y - 0.03, 0.64, x + 0.03, y + 0.03, 0.7, m));
  const arrow = [[-0.2, 0.04], [-0.28, 0.1], [-0.3, 0.04], [-0.3, -0.04], [-0.28, -0.1], [-0.2, -0.04], [0.14, -0.04], [0.14, -0.09], [0.3, 0], [0.14, 0.09], [0.14, 0.04]];
  p.push(turnZ(prismXZ(arrow.map(([a, b]) => [c + a * 1.25, 1.0 + b * 1.3]), c - 0.012, 0.024, "gold"), c, c, 0.55));
  p.push(cyl(c, c, post, 0.04, 0.035, "gold"), cyl(c, c, post + 0.035, 0.02, 0.04, "gold"));
  return G(p, "roof-vane");
}

/* The gorilla weather vane (unique): a knuckle-walking gorilla of iron on the arrow's arm, with a red bandana. It turns
   with the wind: frame 0 faces into it, frames 1 and 2 swing it either way. */
const GORILLA = [[0.5, 0.31], [0.47, 0.34], [0.42, 0.36], [0.38, 0.335], [0.3, 0.34], [0.18, 0.31], [0.07, 0.245], [0.02, 0.17], [0.04, 0.07], [0.06, 0.0], [0.2, 0.0], [0.2, 0.04], [0.24, 0.1], [0.3, 0.12], [0.36, 0.13], [0.36, 0.09], [0.4, 0.0], [0.5, 0.0], [0.5, 0.06], [0.47, 0.16], [0.52, 0.2], [0.55, 0.245], [0.58, 0.27], [0.57, 0.295], [0.53, 0.305]];
export const VANE_HEADINGS = [-0.45, 0.2, 1.9];
function gorillaVane(o) {
  const p = [], c = 0.4, ang = VANE_HEADINGS[o.frame || 0], post = 0.86;
  p.push(B(0.2, 0.2, 0, 0.6, 0.6, 0.04, "iron"), cyl(c, c, 0.04, 0.03, post - 0.04, "iron"), cyl(c, c, 0.5, 0.045, 0.05, "brass"));
  p.push(B(c - 0.22, c - 0.012, 0.52, c + 0.22, c + 0.012, 0.54, "iron"), B(c - 0.012, c - 0.22, 0.52, c + 0.012, c + 0.22, 0.54, "iron"));
  for (const [x, y, m] of [[c - 0.22, c, "red"], [c + 0.22, c, "gold"], [c, c - 0.22, "gold"], [c, c + 0.22, "gold"]]) p.push(B(x - 0.025, y - 0.025, 0.54, x + 0.025, y + 0.025, 0.59, m));
  const X = (a) => c - 0.28 + a * 0.98;
  const figure = [prismXZ(GORILLA.map(([a, b]) => [X(a), post + 0.04 + b * 0.98]), c - 0.018, 0.036, "iron"),
    prismXZ([[X(0.37), post + 0.04 + 0.27 * 0.98], [X(0.45), post + 0.04 + 0.3 * 0.98], [X(0.45), post + 0.04 + 0.26 * 0.98], [X(0.37), post + 0.04 + 0.22 * 0.98]], c - 0.024, 0.048, "red"),
    prismXZ([[X(0.04), post + 0.04 + 0.1 * 0.98], [X(-0.2), post + 0.04 + 0.2 * 0.98], [X(-0.2), post + 0.04 + 0.04 * 0.98], [X(0.04), post + 0.04 + 0.02 * 0.98]], c - 0.012, 0.024, "gold"),
    B(c - 0.45, c - 0.012, post + 0.01, c + 0.36, c + 0.012, post + 0.04, "iron")];
  for (const f of figure) p.push(turnZ(f, c, c, ang));
  p.push(cyl(c, c, post, 0.04, 0.035, "gold"));
  return G(p, "roof-gorilla");
}

/* The solar panel (standard): a steel frame, dark blue cells in a grid, two struts, tilted toward the sun. */
function solar(o) {
  const p = [], x0 = 0.05, x1 = 0.85, yb = 0.62, yt = 0.12, zb = 0.1, zt = 0.46;
  p.push(B(x0 + 0.04, 0.5, 0, x0 + 0.1, 0.6, zb, "steel"), B(x1 - 0.1, 0.5, 0, x1 - 0.04, 0.6, zb, "steel"), B(x0 + 0.04, 0.12, 0, x0 + 0.1, 0.2, zt - 0.1, "steel"), B(x1 - 0.1, 0.12, 0, x1 - 0.04, 0.2, zt - 0.1, "steel"));
  p.push(B(x0, 0.5, 0, x1, 0.6, 0.03, "iron"));
  const wedge = slope(x0, yt, zb, x1 - x0, yb - yt, zt - zb, "steel", "S");
  p.push(wedge);
  const f = 0.04, inner = slope(x0 + f, yt + f, zb + 0.014, x1 - x0 - 2 * f, yb - yt - 2 * f, zt - zb - 0.01, "night", "S");
  const top = inner.polys.find((q) => q.n[2] > 0.3);
  if (top) { top.lines = quadGrid(top.pts, o.hero ? 8 : 5, o.hero ? 4 : 3); top.lineMat = tri("steel"); top.lineRank = "fine"; }
  p.push(inner);
  return G(p, "roof-solar");
}

/* The satellite dish (rare): a round dish tipped up toward the front, on an arm and a pole, with a feed horn on a bar. */
function dish(o) {
  const p = [], c = 0.35;
  p.push(B(0.1, 0.1, 0, 0.6, 0.6, 0.04, "iron"), cyl(c, c, 0.04, 0.035, 0.36, "iron"), cyl(c, c, 0.4, 0.05, 0.04, "steel"));
  const prof = [[0.32, 0.1], [0.24, 0.04], [0.1, 0.005], [0, 0], [0, 0.03], [0.1, 0.035], [0.24, 0.075], [0.32, 0.14]];
  const bowl = revolve(0, 0, 0, prof, "steel", { n: 14 });
  const tip = tipX(bowl, 0, 0, 0.0);
  p.push(xf(tip, ([x, y, z]) => { const a = -0.95, ca = Math.cos(a), sa = Math.sin(a); return [c + 0.02 + x * ca - z * sa, c - 0.04 + y * 1 - 0.0, 0.58 + x * sa + z * ca]; }, ([x, y, z]) => { const a = -0.95, ca = Math.cos(a), sa = Math.sin(a); return [x * ca - z * sa, y, x * sa + z * ca]; }));
  p.push(rod([c, c, 0.44], [c + 0.02, c - 0.04, 0.58], 0.02, "iron"));
  p.push(rod([c + 0.19, c - 0.04, 0.65], [c + 0.3, c - 0.04, 0.92], 0.012, "iron"), B(c + 0.275, c - 0.065, 0.91, c + 0.325, c - 0.015, 0.97, "brass"));
  return G(p, "roof-dish");
}

/* The birdhouse (standard): a cream box on a post, a blue roof, a round door with a perch. */
function birdhouse(o) {
  const p = [], c = 0.225;
  p.push(B(c - 0.025, c - 0.025, 0, c + 0.025, c + 0.025, 0.42, "wood"), B(0.08, 0.08, 0, 0.37, 0.37, 0.03, "woodDark"));
  p.push(B(0.095, 0.095, 0.4, 0.355, 0.355, 0.68, "cream", { boards: 0.09, lineMat: "cream" }));
  p.push(gableRoof(0.045, 0.045, 0.66, 0.36, 0.36, 0.17, "blue", "x"));
  p.push(prismXZ(ngon(c, 0.54, 0.045, 10).map(([x, z]) => [x, z]), 0.355, 0.006, "hole"));
  p.push(B(c - 0.012, 0.355, 0.47, c + 0.012, 0.42, 0.485, "wood"));
  return G(p, "roof-birdhouse");
}

/* ======================================================================
   THE YARD. */

/* The fire ring (standard): ten stones round an ash bed, three logs leaning together, a flame. frame 0 to 2: the flame's height flickers. */
function fireRing(o) {
  const p = [], c = 0.5, R = 0.36, n = 10, on = !!o.on;
  p.push(cyl(c, c, 0, 0.34, 0.025, "iron"));
  for (let i = 0; i < n; i++) {
    const a = (i / n) * 6.283, x = c + Math.cos(a) * R, y = c + Math.sin(a) * R, u = [Math.cos(a), Math.sin(a)], t = [-u[1], u[0]], hw = 0.085, hd = 0.065, h = 0.12 + (i % 3) * 0.02;
    p.push(prismPlan([[x - u[0] * hd + t[0] * hw, y - u[1] * hd + t[1] * hw], [x + u[0] * hd + t[0] * hw, y + u[1] * hd + t[1] * hw], [x + u[0] * hd - t[0] * hw, y + u[1] * hd - t[1] * hw], [x - u[0] * hd - t[0] * hw, y - u[1] * hd - t[1] * hw]], 0, h, "stone"));
  }
  const tips = [[c - 0.02, c + 0.02, 0.36], [c + 0.03, c, 0.34], [c, c - 0.03, 0.35]], feet = [[c - 0.2, c + 0.17], [c + 0.2, c + 0.12], [c + 0.03, c - 0.22]];
  feet.forEach(([x, y], i) => p.push(rod([x, y, 0.03], tips[i], 0.04, i === 1 ? "woodDark" : "wood")));
  if (on) {
    const hh = [0.3, 0.38, 0.25][o.frame || 0];
    p.push(flame(c, c + 0.02, 0.3, hh, 0.2), flame(c + 0.07, c - 0.05, 0.28, hh * 0.7, 0.14, "pumpkin", "marigold"));
    p.push(pool(c, c, 0, 0.54, 0.44));
    p.push(...halo(c, 0.3 + hh * 0.5, c + 0.03, c, c + 0.03, 0.19));
  }
  return G(p, "yard-firering");
}

/* The mailbox (standard): a post, an arched blue box with a door and a latch, the red flag. frame: the flag down or up. */
function mailbox(o) {
  const p = [], c = 0.25;
  const half = (w, h, r, x0, z0) => { const pts = [[x0, z0], [x0 + w, z0], [x0 + w, z0 + h - r]]; for (let i = 1; i < 8; i++) { const a = (i / 8) * Math.PI; pts.push([x0 + w / 2 + (w / 2) * Math.cos(a), z0 + h - r + r * Math.sin(a)]); } pts.push([x0, z0 + h - r]); return pts; };
  p.push(B(c - 0.03, c - 0.03, 0, c + 0.03, c + 0.03, 0.78, "wood"), B(c - 0.07, c - 0.04, 0.7, c + 0.07, c + 0.12, 0.76, "wood"), B(0.12, 0.28, 0, 0.38, 0.34, 0.03, "woodDark"));
  p.push(prismXZ(half(0.26, 0.22, 0.13, c - 0.13, 0.76), 0.05, 0.4, "blue"));
  p.push(prismXZ(half(0.22, 0.18, 0.11, c - 0.11, 0.78), 0.449, 0.012, "lacquer"));
  p.push(B(c - 0.015, 0.455, 0.87, c + 0.015, 0.49, 0.9, "gold"));
  const up = o.frame === 1;
  p.push(B(c + 0.13, 0.2, 0.8, c + 0.15, 0.22, up ? 1.02 : 0.88, "steel"), up ? B(c + 0.13, 0.2, 0.94, c + 0.27, 0.22, 1.04, "red") : B(c + 0.13, 0.2, 0.84, c + 0.17, 0.3, 0.88, "red"));
  return G(p, "yard-mailbox");
}

/* The bicycle (rare): two spoked wheels, a diamond frame of steel, a leather seat, bars with a wicker basket. */
function bike(o) {
  const p = [], y = 0.2, rw = 0.29, A = [0.3, 0.3], F = [1.0, 0.3], Bb = [0.62, 0.24], S = [0.5, 0.66], H = [0.95, 0.66], Hb = [0.97, 0.58];
  for (const [cx] of [A, F]) {
    p.push(annulusXZ(cx, 0.3, rw - 0.035, rw, y - 0.02, 0.04, "iron", 16, { noInner: false }));
    const sp = [];
    for (let k = 0; k < 3; k++) { const a = (k * Math.PI) / 3 + 0.2, ca = Math.cos(a) * (rw - 0.03), sa = Math.sin(a) * (rw - 0.03); const q = [[cx - ca, 0.3 - sa], [cx + ca, 0.3 + sa]], nx = -sa / (rw - 0.03) * 0.006, nz = ca / (rw - 0.03) * 0.006; sp.push(...two([[q[0][0] + nx, y, q[0][1] + nz], [q[1][0] + nx, y, q[1][1] + nz], [q[1][0] - nx, y, q[1][1] - nz], [q[0][0] - nx, y, q[0][1] - nz]], tri("steel"), [0, 1, 0])); }
    p.push(leaf(sp, { id: "spokes" }), B(cx - 0.02, y - 0.03, 0.28, cx + 0.02, y + 0.03, 0.32, "brass"));
  }
  const T = (a, b, h = 0.014, m = "steel") => rod([a[0], y, a[1]], [b[0], y, b[1]], h, m);
  p.push(T(A, Bb), T(Bb, S), T(A, S, 0.011), T(S, H), T(Bb, Hb), T(Hb, F), T(H, Hb, 0.016));
  p.push(B(0.38, y - 0.05, 0.665, 0.62, y + 0.05, 0.705, "leather"), rod([S[0], y, S[1]], [S[0] - 0.02, y, 0.67], 0.012, "iron"));
  p.push(rod([H[0], y, H[1]], [H[0] - 0.03, y, 0.74], 0.014, "iron"), B(H[0] - 0.05, y - 0.15, 0.735, H[0] - 0.01, y + 0.15, 0.755, "iron"), B(H[0] - 0.06, y - 0.19, 0.725, H[0], y - 0.14, 0.765, "red"), B(H[0] - 0.06, y + 0.14, 0.725, H[0], y + 0.19, 0.765, "red"));
  p.push(B(Bb[0] - 0.015, y - 0.1, Bb[1] - 0.015, Bb[0] + 0.015, y + 0.1, Bb[1] + 0.015, "iron"), B(Bb[0] - 0.05, y + 0.1, Bb[1] - 0.025, Bb[0] + 0.05, y + 0.135, Bb[1] + 0.01, "iron"));
  p.push(B(1.03, y - 0.1, 0.76, 1.23, y + 0.1, 0.88 - 0.0, "straw"), B(1.03, y + 0.098, 0.76, 1.23, y + 0.102, 0.88, "rope"));
  p.push(B(0.94, y - 0.02, 0.73, 1.05, y + 0.02, 0.78, "iron"));
  return G(p, "yard-bike");
}

/* The rain barrel (standard): a stave barrel with iron hoops, water at the top, a brass tap, a downpipe. */
function barrel(o) {
  const p = [], c = 0.38, prof = [[0.27, 0.9], [0.3, 0.84], [0.33, 0.7], [0.35, 0.5], [0.33, 0.28], [0.3, 0.1], [0.27, 0.0]];
  p.push(revolve(c, c, 0, prof, "wood", { n: 12, mats: ["woodDark", "iron", "wood", "wood", "iron", "woodDark"] }));
  p.push(cyl(c, c, 0.88, 0.285, 0.03, "woodDark"), cyl(c, c, 0.9, 0.245, 0.012, "water"));
  p.push(B(c - 0.03, c + 0.33, 0.14, c + 0.03, c + 0.43, 0.2, "brass"), B(c - 0.045, c + 0.33, 0.1, c + 0.045, c + 0.36, 0.2, "brass"));
  p.push(B(0.66, 0.1, 0.5, 0.72, 0.16, 1.3, "steel"), rod([0.69, 0.13, 0.5], [0.52, 0.3, 0.86], 0.03, "steel"));
  if (o.hero) p.push(B(0.64, 0.08, 1.2, 0.74, 0.18, 1.3, "iron"));
  return G(p, "yard-barrel");
}

/* The tire swing (standard): an A-frame at each end of a beam, two ropes, a black tire turned on its side. */
function swing(o) {
  const p = [], cz = 1.5;
  for (const x of [0.1, 1.1]) p.push(rod([x, 0.5, cz], [x, 0.14, 0.0], 0.035, "wood"), rod([x, 0.5, cz], [x, 0.86, 0.0], 0.035, "wood"));
  p.push(B(0.04, 0.46, cz - 0.05, 1.16, 0.54, cz + 0.04, "woodDark"));
  const R0 = 0.2, t = 0.07;
  // a torus: the outer wall down and the inner wall back up
  p.push(revolve(0.6, 0.5, 0.2, [[R0, 2 * t], [R0 + t * 0.7, 1.7 * t], [R0 + t, t], [R0 + t * 0.7, 0.3 * t], [R0, 0], [R0 - t * 0.7, 0.3 * t], [R0 - t, t], [R0 - t * 0.7, 1.7 * t], [R0, 2 * t]], "iron", { n: 14 }));
  p.push(rod([0.5, 0.5, cz], [0.52, 0.5, 0.34 + 0.0], 0.012, "rope"), rod([0.7, 0.5, cz], [0.68, 0.5, 0.34], 0.012, "rope"), rod([0.6, 0.5, cz], [0.6, 0.5, 0.34], 0.012, "rope"));
  return G(p, "yard-swing");
}

/* The signpost (rare): a post with three pointed boards, each turned its own way, with marks of paint. */
function sign(o) {
  const p = [], c = 0.4;
  p.push(B(c - 0.04, c - 0.04, 0, c + 0.04, c + 0.04, 1.58, "wood"), B(c - 0.055, c - 0.055, 1.58, c + 0.055, c + 0.055, 1.62, "woodDark"));
  const boards = [[1.38, 0.55, "lacquer", 0.1], [1.2, -0.5, "wood", -0.4], [1.02, 0.3, "woodDark", 0.0]];
  boards.forEach(([z, ang, m], i) => {
    const L = 0.34, pt = [[0, 0], [L, 0], [L + 0.09, 0.075], [L, 0.15], [0, 0.15]].map(([a, b]) => [c + 0.03 + a, z + b - 0.075]);
    const lines = [[[c + 0.1, z - 0.02], [c + 0.3, z - 0.02]], [[c + 0.1, z + 0.03], [c + 0.24, z + 0.03]]];
    p.push(turnZ(prismXZ(pt, c + 0.04, 0.03, m, { lines, lineMat: tri("cream") }), c, c, ang * (i === 1 ? -1 : 1)));
  });
  p.push(B(c - 0.12, c - 0.12, 0, c + 0.12, c + 0.12, 0.05, "stone"));
  return G(p, "yard-sign");
}

/* ======================================================================
   THE LIGHTS. Each: off and on. */

/* The hurricane lantern (standard): on an iron wall bracket, a glass globe in a brass cage; a brass wick knob turns the flame. */
function lantern(o) {
  const on = !!o.on, p = [], c = 0.2, y = 0.27;
  p.push(B(c - 0.1, 0, 0.74, c + 0.1, 0.04, 0.94, "iron"), rod([c, 0.03, 0.9], [c, y, 0.9], 0.012, "iron"), rod([c, y, 0.9], [c, y, 0.78], 0.01, "iron"));
  p.push(cyl(c, y, 0.7, 0.045, 0.06, "brass"), revolve(c, y, 0.6, [[0.08, 0.1], [0.045, 0.1], [0.04, 0.0]], "brass", { n: 12 }));
  p.push(revolve(c, y, 0.32, [[0.075, 0.28], [0.1, 0.22], [0.115, 0.14], [0.1, 0.05], [0.075, 0.0]], "glass", { n: 12 }));
  p.push(cyl(c, y, 0.26, 0.095, 0.06, "brass"), cyl(c, y, 0.22, 0.11, 0.04, "brass"));
  for (const [dx, dy] of [[-0.09, 0], [0.09, 0], [0, 0.09], [0, -0.09]]) p.push(rod([c + dx * 0.9, y + dy * 0.9, 0.32], [c + dx * 0.55, y + dy * 0.55, 0.68], 0.006, "iron"));
  p.push(cyl(c, y, 0.2, 0.01, 0.07, on ? "marigold" : "iron"));
  p.push(sw(B(c + 0.09, y - 0.012, 0.225, c + 0.145, y + 0.012, 0.25, "gold")));
  p.push(sw(cyl(c + 0.15, y, 0.215, 0.022, 0.04, "brass")));
  if (on) {
    p.push(flame(c, y, 0.34, 0.14, 0.07), cyl(c, y, 0.31, 0.03, 0.03, "lit"));
    p.push(...halo(c, 0.42, y + 0.02, y, c + 0.02, 0.14));
    p.push(wallPool(c, 0.4, 0, 0.55, 0.5));
  }
  return G(p, "light-lantern", { mount: true });
}

/* String lights (standard): a wire sagging between two nails, eight bulbs, and a switch box with a red button on the cord. */
function stringLights(o) {
  const on = !!o.on, p = [], x0 = 0.1, x1 = 1.5, zt = 0.46, sag = 0.18, n = 7, cols = ["marigold", "rose", "blue", "pine"];
  const at = (u) => [x0 + (x1 - x0) * u, zt - sag * 4 * u * (1 - u)];
  p.push(B(x0 - 0.02, 0, zt - 0.02, x0 + 0.02, 0.06, zt + 0.02, "iron"), B(x1 - 0.02, 0, zt - 0.02, x1 + 0.02, 0.06, zt + 0.02, "iron"));
  const wire = [];
  for (let i = 0; i < 8; i++) { const a = at(i / 8), b = at((i + 1) / 8), dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz), nx = (-dz / l) * 0.008, nz = (dx / l) * 0.008; wire.push(facing([[a[0] + nx, 0.05, a[1] + nz], [b[0] + nx, 0.05, b[1] + nz], [b[0] - nx, 0.05, b[1] - nz], [a[0] - nx, 0.05, a[1] - nz]], fl("iron"), [0, 1, 0])); }
  p.push(leaf(wire, { id: "wire" }));
  for (let i = 0; i < n; i++) {
    const u = (i + 0.5) / n, [x, z] = at(u), m = cols[i % 4];
    p.push(cyl(x, 0.05, z - 0.045, 0.014, 0.04, "iron", { n: 6 }), revolve(x, 0.05, z - 0.109, [[0.0, 0.0], [0.034, 0.03], [0.03, 0.058], [0, 0.07]], on ? hi(m) : tri("glass"), { n: 5 }));
    if (on) p.push(leaf(two(ngon(x, z - 0.075, 0.09, 8).map(([a, b]) => [a, 0.075, b]), GLOW, [0, 1, 0]).slice(0, 1).map((q) => ({ ...q, glow: true })), { id: "halo", glow: true }));
  }
  // the switch: a small box on the cord near the left nail, with a red button
  const [bx, bz] = at(0.04);
  p.push(B(bx - 0.045, 0.03, bz - 0.2, bx + 0.045, 0.075, bz - 0.09, "cream"), sw(B(bx - 0.016, 0.075, bz - 0.17, bx + 0.016, 0.092, bz - 0.14, on ? "gold" : "red")));
  p.push(rod([bx, 0.05, bz], [bx, 0.05, bz - 0.09], 0.006, "iron"));
  if (on) p.push(wallPool(0.8, 0.14, 0, 0.9, 0.34));
  return G(p, "light-string", { mount: true });
}

/* The oil lamp (standard): a glass bowl of oil on a brass foot, a collar with a wick knob, a tall chimney and a flame. */
function oilLamp(o) {
  const on = !!o.on, p = [], cx = 0.225, cy = 0.2;
  p.push(revolve(cx, cy, 0, [[0.09, 0.0], [0.09, 0.03], [0.07, 0.03], [0.05, 0.06], [0.04, 0.12]], "brass", { n: 12 }));
  p.push(revolve(cx, cy, 0.12, [[0.05, 0.0], [0.115, 0.05], [0.125, 0.1], [0.105, 0.16], [0.04, 0.19]], "glass", { n: 12 }));
  p.push(revolve(cx, cy, 0.125, [[0.04, 0.0], [0.1, 0.045], [0.108, 0.09], [0.092, 0.14]], "marigold", { n: 12 }));
  p.push(cyl(cx, cy, 0.3, 0.05, 0.04, "brass"), cyl(cx, cy, 0.34, 0.035, 0.02, "brass"));
  p.push(revolve(cx, cy, 0.34, [[0.032, 0.2], [0.045, 0.15], [0.05, 0.05], [0.04, 0.0]], "glass", { n: 12 }));
  p.push(cyl(cx, cy, 0.34, 0.012, 0.03, on ? "cream" : "iron"));
  p.push(sw(B(cx + 0.05, cy - 0.012, 0.305, cx + 0.1, cy + 0.012, 0.325, "gold")), sw(cyl(cx + 0.105, cy, 0.298, 0.022, 0.04, "brass")));
  if (on) {
    p.push(flame(cx, cy, 0.365, 0.12, 0.06), ...halo(cx, 0.4, cy + 0.02, cy, cx + 0.02, 0.12), pool(cx, cy, 0, 0.34, 0.26));
  }
  return G(p, "light-oil");
}

/* Candles (standard): a brass dish, three cream candles of three heights, wax runs, and a box of matches (the switch) beside them. */
function candles(o) {
  const on = !!o.on, p = [], hs = [[0.15, 0.2, 0.29], [0.24, 0.17, 0.24], [0.2, 0.25, 0.21]];
  p.push(revolve(0.2, 0.2, 0, [[0.17, 0.035], [0.16, 0.02], [0.12, 0.0]], "brass", { n: 12 }), cyl(0.2, 0.2, 0.03, 0.15, 0.008, "brass"));
  hs.forEach(([x, y, h], i) => {
    p.push(cyl(x + 0.0, y, 0.035, 0.032, h - 0.035, "cream"), cyl(x, y, 0.035 + (h - 0.035) * 0.55, 0.036, 0.012, "cream"));
    p.push(B(x - 0.003, y - 0.003, h, x + 0.003, y + 0.003, h + 0.025, "iron"));
    if (on) p.push(flame(x, y, h + 0.015, 0.075, 0.035), ...halo(x, h + 0.05, y + 0.02, y, x + 0.02, 0.07));
  });
  p.push(sw(B(0.31, 0.27, 0, 0.42, 0.37, 0.035, "red")), B(0.315, 0.3, 0.036, 0.415, 0.34, 0.04, "cream"));
  if (on) p.push(pool(0.2, 0.2, 0, 0.4, 0.32));
  return G(p, "light-candles");
}

/* The firefly jar (rare): a glass jar with a brass lid and a wire bail, grass and a twig, and small lights. Off by day they are dim bodies. */
function fireflies(o) {
  const on = !!o.on, p = [], cx = 0.175, cy = 0.175;
  p.push(revolve(cx, cy, 0, [[0.1, 0.34], [0.12, 0.3], [0.125, 0.15], [0.115, 0.04], [0.09, 0.0]], "glass", { n: 10 }));
  p.push(cyl(cx, cy, 0.34, 0.1, 0.045, "brass"), cyl(cx, cy, 0.385, 0.06, 0.015, "brass"));
  p.push(rod([cx - 0.12, cy, 0.3], [cx, cy, 0.46], 0.008, "iron"), rod([cx + 0.12, cy, 0.3], [cx, cy, 0.46], 0.008, "iron"));
  p.push(rod([cx - 0.04, cy + 0.02, 0.005], [cx + 0.03, cy - 0.02, 0.24], 0.009, "woodDark"));
  for (const [dx, dy, h] of [[-0.06, 0.04, 0.16], [0.05, 0.05, 0.2], [0.0, -0.06, 0.14], [0.07, -0.03, 0.12]]) p.push(rod([cx + dx, cy + dy, 0.005], [cx + dx * 1.5, cy + dy * 1.2, h], 0.005, "leaf"));
  const fl2 = [[-0.05, 0.0, 0.22], [0.06, 0.03, 0.27], [0.01, 0.07, 0.15], [-0.03, -0.06, 0.1], [0.05, -0.05, 0.19]];
  fl2.forEach(([dx, dy, z], i) => {
    p.push(leaf(ball(cx + dx, cy + dy, z, 0.016, on ? hi("lit") : tri("olive"), { n: 5 }).polys, { id: "firefly", free: true }));
    if (on) p.push(leaf(two(ngon(cx + dx, z, 0.07, 10).map(([x, zz]) => [x, cy + 0.14, zz]), GLOW, [0, 1, 0]).slice(0, 1).map((q) => ({ ...q, glow: true })), { id: "halo", glow: true }));
  });
  if (on) p.push(pool(cx, cy, 0, 0.3, 0.24));
  return G(p, "light-fireflies");
}

/* The paper lantern (standard): a ribbed red ball on a hook, with a tassel; the pull bead at its foot is the switch. */
function paperLantern(o) {
  const on = !!o.on, p = [], c = 0.3, y = 0.3, m = on ? hi("pumpkin") : tri("red");
  p.push(B(c - 0.1, 0, 0.82, c + 0.1, 0.04, 1.0, "iron"), rod([c, 0.03, 0.96], [c, y, 0.96], 0.01, "iron"), rod([c, y, 0.96], [c, y, 0.88], 0.006, "rope"));
  p.push(cyl(c, y, 0.82, 0.07, 0.05, "woodDark"));
  const pr = [[0.07, 0.32], [0.14, 0.28], [0.2, 0.2], [0.22, 0.12], [0.2, 0.04], [0.14, -0.04], [0.07, -0.08]].map(([a, b]) => [a, b + 0.46]);
  p.push(revolve(c, y, 0.0, pr, m, { n: 12, mats: [m, m, m, m, m, m] }));
  p.push(cyl(c, y, 0.4, 0.07, 0.03, "woodDark"), cyl(c, y, 0.77, 0.07, 0.05, "woodDark"));
  p.push(cyl(c, y, 0.37, 0.07, 0.03, "woodDark"));
  p.push(rod([c, y, 0.4], [c, y, 0.3], 0.006, "rope"), sw(ball(c, y, 0.28, 0.024, "gold")), B(c - 0.02, y - 0.02, 0.14, c + 0.02, y + 0.02, 0.26, "rope"));
  if (on) p.push(...halo(c, 0.62, y + 0.22, y, c + 0.22, 0.26), wallPool(c, 0.5, 0, 0.6, 0.55));
  return G(p, "light-paper", { mount: true });
}

/* ---- the specs ------------------------------------------------------------------------------ */
const ST = ["off", "on"];
const t = (id, name, grade, place, kind, w, d, h, build, ex = {}) => mkThing({ id, name, grade, place, kind, w, d, h, build, ...ex });
export const GAP_THINGS = {
  "lib-bookends": t("lib-bookends", "Stone bookends", "standard", "library", "desk", 0.45, 0.4, 0.3, bookends),
  "lib-ladder": t("lib-ladder", "Library ladder", "rare", "library", "floor", 0.8, 0.6, 1.66, ladder),
  "lib-globe": t("lib-globe", "Globe on a stand", "rare", "library", "floor", 0.7, 0.7, 1.26, globe),
  "roof-vane": t("roof-vane", "Arrow weather vane", "standard", "roof", "roof", 0.5, 0.5, 1.1, arrowVane),
  "roof-gorilla": t("roof-gorilla", "Gorilla weather vane", "unique", "roof", "roof", 0.8, 0.8, 1.45, gorillaVane, { frames: 3, frameNames: ["into the wind", "swung left", "swung right"] }),
  "roof-solar": t("roof-solar", "Solar panel", "standard", "roof", "roof", 0.9, 0.7, 0.5, solar),
  "roof-dish": t("roof-dish", "Satellite dish", "rare", "roof", "roof", 0.7, 0.7, 1.0, dish),
  "roof-birdhouse": t("roof-birdhouse", "Birdhouse", "standard", "roof", "roof", 0.45, 0.45, 0.85, birdhouse),
  "yard-firering": t("yard-firering", "Fire ring", "standard", "yard", "yard", 1.0, 1.0, 0.7, fireRing, { states: ST, frames: 3, lit: true }),
  "yard-mailbox": t("yard-mailbox", "Mailbox", "standard", "yard", "yard", 0.5, 0.5, 1.1, mailbox, { frames: 2, frameNames: ["flag down", "flag up"] }),
  "yard-bike": t("yard-bike", "Bicycle", "rare", "yard", "yard", 1.4, 0.4, 0.9, bike),
  "yard-barrel": t("yard-barrel", "Rain barrel", "standard", "yard", "yard", 0.8, 0.8, 1.3, barrel),
  "yard-swing": t("yard-swing", "Tire swing", "standard", "yard", "yard", 1.2, 1.0, 1.55, swing),
  "yard-sign": t("yard-sign", "Signpost", "rare", "yard", "yard", 0.8, 0.8, 1.62, sign),
  "light-lantern": t("light-lantern", "Hurricane lantern", "standard", "light", "wall", 0.4, 0.4, 1.0, lantern, { states: ST, switchable: true, switchName: "wick knob", hang: 0, lit: true }),
  "light-string": t("light-string", "String lights", "standard", "light", "wall", 1.6, 0.1, 0.5, stringLights, { states: ST, switchable: true, switchName: "button on the cord", hang: 0, lit: true }),
  "light-oil": t("light-oil", "Oil lamp", "standard", "light", "desk", 0.45, 0.4, 0.5, oilLamp, { states: ST, switchable: true, switchName: "wick knob", lit: true }),
  "light-candles": t("light-candles", "Candles", "standard", "light", "desk", 0.45, 0.4, 0.34, candles, { states: ST, switchable: true, switchName: "box of matches", lit: true }),
  "light-fireflies": t("light-fireflies", "Firefly jar", "rare", "light", "desk", 0.35, 0.35, 0.47, fireflies, { states: ST, lit: true }),
  "light-paper": t("light-paper", "Paper lantern", "standard", "light", "wall", 0.6, 0.6, 1.0, paperLantern, { states: ST, switchable: true, switchName: "pull bead", hang: 0, lit: true }),
};
export const GAP_IDS = Object.keys(GAP_THINGS);
