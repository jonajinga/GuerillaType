/* The 16 desk things of the isometric quarters (design batch D4).

   Every thing is built in a local frame that fits the desk's one thing spot (hero.mjs DESK_SPOTS.thing,
   0.24 by 0.30 floor squares): x 0 to 0.24, y 0 to 0.30, z up from the desk top. The front is local +y.
   The specs follow hero.mjs: { id, name, w, d, h, build(o), draw(x, y, rot, o), ... }; show() draws one
   alone. build({ hero }) is the full-detail version (192 px); without hero it is the room-scale version
   (S = 32), which keeps the silhouette and drops the small parts. Round things (the mug, the hourglass)
   are lathe forms from hero.mjs's latheLeaf, built after the turn for the camera view.

   Colors are the kit's materials. Three local materials (plum, pink, teal) are not in the kit yet: they
   are written as var(--vb-plum-hi, var(--vb-night-hi)) and so on, so they read with or without the kit
   knowing them; LOCAL_MATS lists them for the kit's owner to add (and the board defines them). */

import { box, cyl, slope, group, place, rotVec, render as kitRender } from "./kit.mjs";
import { latheLeaf, leafOf, move, DESK_SPOTS } from "./hero.mjs";
import { mix } from "../kit.mjs";
import { DESK_SURFACE } from "./kit.mjs";

/* ---- local materials ------------------------------------------------- */
export const LOCAL_MATS = {
  plum: { light: "#7A4AA8", dark: "#5E3A84", like: "night" },
  pink: { light: "#F3D6DC", dark: "#B79AA2", like: "cream" },
  teal: { light: "#1F8585", dark: "#1B6E70", like: "blue" },
};
export const localVars = (mode) => {
  const v = {};
  for (const [k, m] of Object.entries(LOCAL_MATS)) { const b = m[mode]; v[`vb-${k}-hi`] = mix(b, "#FFFFFF", 0.18); v[`vb-${k}`] = b; v[`vb-${k}-lo`] = mix(b, "#000000", 0.22); }
  return v;
};
const L3 = (k) => { const f = LOCAL_MATS[k].like; return [`var(--vb-${k}-hi,var(--vb-${f}-hi))`, `var(--vb-${k},var(--vb-${f}))`, `var(--vb-${k}-lo,var(--vb-${f}-lo))`]; };
const plum = L3("plum"), pink = L3("pink"), teal = L3("teal");
const V = (n) => `var(--vb-${n})`;
const flat = (n) => { const c = V(n); return [c, c, c]; };
const tri = (n) => [V(n + "-hi"), V(n), V(n + "-lo")];
const lo = (n) => { const c = V(n + "-lo"); return [c, c, c]; };

/* ---- geometry helpers ------------------------------------------------ */
const sub = (a, b) => a.map((v, i) => v - b[i]);
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const crs = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const unit = (v) => { const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const cen = (pts) => pts[0].map((_, i) => pts.reduce((s, p) => s + p[i], 0) / pts.length);
/* a face with its outward normal, away from the interior point `inside` */
function face(pts, mat, inside, extra = {}) {
  let n = [0, 0, 0];
  for (let i = 0; i < pts.length; i++) { const a = pts[i], b = pts[(i + 1) % pts.length]; n = [n[0] + (a[1] - b[1]) * (a[2] + b[2]), n[1] + (a[2] - b[2]) * (a[0] + b[0]), n[2] + (a[0] - b[0]) * (a[1] + b[1])]; }
  n = unit(n);
  if (dot(n, sub(cen(pts), inside)) < 0) n = n.map((v) => -v);
  return { pts, n, mat, ...extra };
}
const ngon = (cx, cy, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i * 2 * Math.PI) / n; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; });
const solid = (polys, o = {}) => leafOf(polys, o);
/* a frustum (a prism when r0 = r1): sides, and a top if r1 > 0, from plan rings of n sides */
function frustum(cx, cy, z0, z1, r0, r1, n, mat, a0 = 0, o = {}) {
  const A = ngon(cx, cy, r0, n, a0), B = ngon(cx, cy, r1, n, a0), ins = [cx, cy, (z0 + z1) / 2], P = [];
  for (let i = 0; i < n; i++) { const j = (i + 1) % n; P.push(face([[...A[i], z0], [...A[j], z0], [...B[j], z1], [...B[i], z1]], mat, ins)); }
  if (r1 > 0) P.push({ pts: B.map(([x, y]) => [x, y, z1]), n: [0, 0, 1], mat });
  return solid(P, o);
}
/* a plan polygon extruded up (convex) */
function prismZ(pts2, z0, h, mat, o = {}) {
  const c = cen(pts2.map(([x, y]) => [x, y, 0])), ins = [c[0], c[1], z0 + h / 2], P = [];
  for (let i = 0; i < pts2.length; i++) { const j = (i + 1) % pts2.length; P.push(face([[...pts2[i], z0], [...pts2[j], z0], [...pts2[j], z0 + h], [...pts2[i], z0 + h]], mat, ins)); }
  P.push({ pts: pts2.map(([x, y]) => [x, y, z0 + h]), n: [0, 0, 1], mat });
  return solid(P, o);
}
/* a polygon in the (x, z) plane thickened along y from y0 to y0 + t (a disc facing the front, a plate) */
function prismY(pts, y0, t, mat, o = {}) {
  const c = cen(pts.map(([x, z]) => [x, 0, z])), ins = [c[0], y0 + t / 2, c[2]], P = [];
  P.push({ pts: pts.map(([x, z]) => [x, y0 + t, z]), n: [0, 1, 0], mat, ...(o.lines ? { lines: o.lines.map((l) => l.map(([x, z]) => [x, y0 + t, z])), lineMat: o.lineMat } : {}) });
  P.push({ pts: pts.map(([x, z]) => [x, y0, z]).reverse(), n: [0, -1, 0], mat });
  for (let i = 0; i < pts.length; i++) { const j = (i + 1) % pts.length; P.push(face([[pts[i][0], y0, pts[i][1]], [pts[j][0], y0, pts[j][1]], [pts[j][0], y0 + t, pts[j][1]], [pts[i][0], y0 + t, pts[i][1]]], mat, ins)); }
  return solid(P, o);
}
/* a flat sheet in a vertical plane: through (cx, cy) with plan normal angle th, polygon in (t, z), lifted a off the plane's origin */
function wallSheet(cx, cy, th, a, pts, mat, o = {}) {
  const nx = Math.cos(th), ny = Math.sin(th), tx = Math.sin(th), ty = -Math.cos(th);
  const P3 = (t, z) => [cx + nx * a + tx * t, cy + ny * a + ty * t, z];
  const p = { pts: pts.map(([t, z]) => P3(t, z)), n: [nx, ny, 0], mat };
  if (o.lines) { p.lines = o.lines.map((l) => l.map(([t, z]) => P3(t, z))); p.lineMat = o.lineMat || mat; }
  return p;
}
const disc2 = (x, z, r, n = 8, a0 = Math.PI / 8) => ngon(x, z, r, n, a0);
/* a thin rod between two points, a square section of half width h; tip: an end taper to a point (length k) */
function rod(p0, p1, h, mat, o = {}) {
  const d = unit(sub(p1, p0)), s = Math.abs(d[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1], u = unit(crs(d, s)), v = unit(crs(d, u));
  const ring = (p, k = 1) => [[1, 1], [1, -1], [-1, -1], [-1, 1]].map(([a, b]) => p.map((c, i) => c + k * h * (a * u[i] + b * v[i])));
  const A = ring(p0), B = ring(p1), mid = cen([p0, p1]), P = [];
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(face([A[i], A[j], B[j], B[i]], mat, mid)); }
  if (o.tip) {
    const ap = p1.map((c, i) => c + d[i] * o.tip);
    for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; P.push(face([B[i], B[j], ap], o.tipMat || mat, mid)); }
  } else P.push(face([B[0], B[1], B[2], B[3]], mat, mid));
  return solid(P);
}
/* a heart in plan (x, z) coordinates */
const heartPts = (cx, cz, k, n = 18) => Array.from({ length: n }, (_, i) => { const t = (i / n) * 2 * Math.PI; return [cx + k * 16 * Math.sin(t) ** 3 * 0.0625, cz + k * (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)) * 0.0625]; });
/* a flame: two crossing teardrop sheets, one flat color, facing every way */
function flame(cx, cy, z, h, w, outer = "marigold", inner = "lit") {
  const tear = (k) => [[0, 0], [0.5 * w * k, 0.22 * h * k], [0.46 * w * k, 0.55 * h * k], [0, h * k], [-0.46 * w * k, 0.55 * h * k], [-0.5 * w * k, 0.22 * h * k]];
  const mk = (k, mat, dz) => {
    const q = tear(k), xz = q.map(([u, v]) => [cx + u, cy, z + dz + v]), yz = q.map(([u, v]) => [cx, cy + u, z + dz + v]);
    return [{ pts: xz, n: [0, 1, 0], mat }, { pts: [...xz].reverse(), n: [0, -1, 0], mat }, { pts: yz, n: [1, 0, 0], mat }, { pts: [...yz].reverse(), n: [-1, 0, 0], mat }];
  };
  return solid([...mk(1, flat(outer), 0), ...mk(0.55, mark(inner), 0.012 * h / 0.05)]);
}
/* a twinkle: an eight-ray star in two crossing planes */
function star(cx, cy, z, R, mat) {
  const pts = Array.from({ length: 16 }, (_, i) => { const a = (i * Math.PI) / 8, r = i % 2 ? R * 0.3 : R; return [Math.cos(a) * r, Math.sin(a) * r]; });
  const xz = pts.map(([u, v]) => [cx + u, cy, z + v]), yz = pts.map(([u, v]) => [cx, cy + u, z + v]);
  return solid([{ pts: xz, n: [0, 1, 0], mat }, { pts: [...xz].reverse(), n: [0, -1, 0], mat }, { pts: yz, n: [1, 0, 0], mat }, { pts: [...yz].reverse(), n: [-1, 0, 0], mat }]);
}

/* ---- the one spot ----------------------------------------------------- */
/* The footprint is the desk's thing spot (0.45 by 0.40). Each builder draws in the old 0.24 by 0.30 frame
   (CX, CY its centre); a spec's scale grows it to its true size against the desk, and it is centred. */
export const W = 0.45, D = 0.40, CX = 0.12, CY = 0.15;
export const DESK_Z = DESK_SURFACE; // the desk top, as hero.mjs sets its things (kit.mjs DESK_TOP)

/* A builder returns { parts: [solids], lathes: [[cx, cy, z, prof, mat]] }. */
const wrap = (id, inner, ex = {}) => (o = {}) => {
  const { parts, lathes = [] } = inner({ hero: !!o.hero, ...o });
  const items = parts.flat().filter(Boolean);
  if (!o.noLathe && o.view !== undefined) for (const l of lathes) items.push(lathe(l, o.view, o.W ?? W, o.D ?? D, 0, 0, 0, 0));
  return group(items, { id, shadow: true });
};
/* a lathe leaf at a thing's local position, mapped into the world by (x, y, rot, z) */
function lathe([cx, cy, z, prof, mat], view, WW, DD, x, y, rot, dz) {
  const [fw, fd] = rot & 1 ? [D, W] : [W, D], [rx, ry] = rotVec(cx - W / 2, cy - D / 2, rot);
  const l = latheLeaf(x + fw / 2 + rx, y + fd / 2 + ry, z + dz, view, WW, DD, prof);
  l.polys.pop(); // the bell's dark mouth is not a mug's
  l.polys[0].mat = tri(mat);
  l.polys[1].mat = flat2(mat, "hi"); l.polys[2].mat = flat2(mat, "lo");
  return l;
}
const mark = (n) => { const c = `var(--vb-${n},var(--vb-${n}))`; return [c, c, c]; };
const flat2 = (mat, k) => { const c = `var(--vb-${mat}-${k},var(--vb-${mat}-${k}))`; return [c, c, c]; };


function scl(s, k) {
  if (s.items) { const g = group(s.items.map((i) => scl(i, k)), { id: s.id }); g.layer = s.layer; g.shadow = null; g.spot = s.spot; return g; }
  const polys = s.polys.map((p) => ({ ...p, pts: p.pts.map((q) => q.map((v) => v * k)), ...(p.lines ? { lines: p.lines.map((l) => l.map((q) => q.map((v) => v * k))) } : {}) }));
  const m = { ...s, polys };
  if (s.cyl) { const c = { ...s.cyl, cx: s.cyl.cx * k, cy: s.cyl.cy * k, z: s.cyl.z * k, r: s.cyl.r * k, h: s.cyl.h * k }; m.cyl = c; m.bb = [c.cx - c.r, c.cy - c.r, c.z, c.cx + c.r, c.cy + c.r, c.z + c.h]; } else {
    const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
    m.bb = b;
  }
  return m;
}
/* grow a builder by k and centre it in the spot */
const scaled = (inner, k) => (o) => {
  const r = inner(o), parts = r.parts.flat().filter(Boolean).map((p) => scl(p, k));
  const lathes = (r.lathes || []).map(([cx, cy, z, prof, m]) => [cx * k, cy * k, z * k, prof.map(([a, b]) => [a * k, b * k]), m]);
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  const walkb = (s) => { if (s.items) s.items.forEach(walkb); else { x0 = Math.min(x0, s.bb[0]); y0 = Math.min(y0, s.bb[1]); x1 = Math.max(x1, s.bb[3]); y1 = Math.max(y1, s.bb[4]); } };
  parts.forEach(walkb);
  for (const [cx, cy, , prof] of lathes) { const R = Math.max(...prof.map((q) => q[0])); x0 = Math.min(x0, cx - R); x1 = Math.max(x1, cx + R); y0 = Math.min(y0, cy - R); y1 = Math.max(y1, cy + R); }
  const dx = W / 2 - (x0 + x1) / 2, dy = D / 2 - (y0 + y1) / 2;
  return { parts: parts.map((p) => move(p, dx, dy, 0)), lathes: lathes.map(([cx, cy, z, prof, m]) => [cx + dx, cy + dy, z, prof, m]) };
};
const mkSpec = (id, name, grade, h0, inner0, ex = {}) => {
  const k = ex.scale ?? 1, inner = scaled(inner0, k), h = Math.round(h0 * k * 100) / 100;
  const build = wrap(id, inner, ex);
  const lathes = ex.lathes;
  return {
    id, name, grade, w: W, d: D, h, build, ...ex, scale: k, anchor: ex.motion ? [W / 2, D / 2, h] : undefined, spot: "thing",
    fp: (rot = 0) => (rot & 1 ? [D, W] : [W, D]),
    draw: (x, y, rot = 0, o = {}) => {
      const g = place(build({ ...o, noLathe: true }), rot, W, D, x, y), items = [...g.items];
      if (lathes && o.view !== undefined) for (const l of inner({ hero: !!o.hero, ...o }).lathes) items.push(lathe(l, o.view, o.W, o.D, x, y, rot, 0));
      const s = group(items, { id, shadow: true });
      return o.z ? move(s, 0, 0, o.z) : s;
    },
  };
};

/* ======================================================================
   1. THE TIN MUG (standard). A steel lathe body with a lip, a handle at the right, dark coffee. */
function mug(o) {
  const H = o.hero, cx = 0.1, cy = 0.15, p = [];
  p.push(cyl(cx, cy, 0.158, 0.09, 0.004, "steel"));
  p.push(cyl(cx, cy, 0.162, 0.074, 0.003, H ? "leather" : "hole"));
  if (H) p.push(cyl(cx, cy, 0.165, 0.052, 0.002, "hole"));
  p.push(box(0.19, cy - 0.012, 0.115, 0.045, 0.024, 0.024, "steel"), box(0.19, cy - 0.012, 0.03, 0.045, 0.024, 0.024, "steel"), box(0.213, cy - 0.012, 0.03, 0.022, 0.024, 0.109, "steel"));
  if (H) p.push(box(0.221, cy + 0.008, 0.07, 0.006, 0.004, 0.05, "steel"));
  return { parts: p, lathes: [[cx, cy, 0, [[0.09, 0.16], [0.091, 0.152], [0.085, 0.13], [0.081, 0.0]], "steel"]] };
}

/* ======================================================================
   2. THE TYPEWRITER (rare). Iron body, cream keys on a slope, a paper in the carriage, brass trim. */
function typewriter(o) {
  const H = o.hero, p = [];
  p.push(box(0.01, 0.06, 0, 0.22, 0.22, 0.045, "iron"));
  p.push(box(0.02, 0.07, 0.045, 0.2, 0.09, 0.065, "iron"));
  p.push(slope(0.02, 0.16, 0.045, 0.2, 0.11, 0.065, "iron", "S"));
  // the key bank: rows of cream keys climbing the slope
  const rows = H ? 3 : 2, per = H ? 6 : 4;
  const keys = [];
  for (let r = 0; r < rows; r++) for (let i = 0; i < per; i++) {
    const kx = 0.035 + (i + (r % 2) * 0.5) * (0.17 / per), ky = 0.18 + r * (H ? 0.032 : 0.04), kz = 0.045 + 0.065 * (1 - (ky - 0.16) / 0.11);
    keys.push(box(kx, ky, kz, H ? 0.018 : 0.02, H ? 0.018 : 0.022, 0.012, "cream"));
  }
  p.push(...keys);
  p.push(box(0.06, 0.255, 0.04, 0.12, 0.014, 0.01, "steel")); // the space bar
  // the carriage with brass knobs and the paper
  p.push(box(0.03, 0.07, 0.11, 0.18, 0.075, 0.035, "iron"));
  p.push(box(0.0, 0.092, 0.115, 0.03, 0.03, 0.02, "brass"), box(0.21, 0.092, 0.12, 0.03, 0.03, 0.02, "brass"));
  p.push(box(0.06, 0.075, 0.145, 0.12, 0.01, H ? 0.1 : 0.09, "page"));
  if (H) {
    const pg = p[p.length - 1];
    pg.polys[1].lines = [0.17, 0.2, 0.23, 0.26, 0.285].map((z, i) => [[0.075, 0.085, z], [0.075 + (i === 4 ? 0.04 : 0.09), 0.085, z]]); pg.polys[1].lineMat = tri("iron");
  }
  // rare: a brass rail along the front, a brass bar on the carriage and screw heads
  p.push(box(0.02, 0.272, 0.028, 0.2, 0.012, 0.014, "brass"));
  p.push(box(0.035, 0.1, 0.145, 0.17, 0.024, 0.008, "brass"));
  if (H) p.push(cyl(0.05, 0.1, 0.145, 0.012, 0.012, "brass"), cyl(0.19, 0.1, 0.145, 0.012, 0.012, "brass"), box(0.12, 0.275, 0.042, 0.012, 0.012, 0.012, "brass"));
  return { parts: p };
}

/* ======================================================================
   3. THE HOURGLASS (standard). Wood caps and four posts, a glass lathe with sand in both bulbs. */
function hourglass(o) {
  const H = o.hero, p = [], c = [CX, CY];
  p.push(box(0.03, 0.06, 0, 0.18, 0.18, 0.025, "woodDark"), box(0.03, 0.06, 0.265, 0.18, 0.18, 0.025, "woodDark"));
  for (const [x, y] of [[0.04, 0.07], [0.18, 0.07], [0.04, 0.21], [0.18, 0.21]]) p.push(box(x, y, 0.025, 0.02, 0.02, 0.24, "wood"));
  if (H) p.push(box(0.025, 0.055, 0.025, 0.19, 0.19, 0.008, "brass"), box(0.025, 0.055, 0.257, 0.19, 0.19, 0.008, "brass"));
  const glass = [[0.057, 0.265], [0.059, 0.245], [0.05, 0.21], [0.026, 0.17], [0.011, 0.15], [0.026, 0.13], [0.05, 0.09], [0.059, 0.055], [0.057, 0.025]];
  const top = [[0.046, 0.243], [0.047, 0.228], [0.032, 0.19], [0.013, 0.166], [0, 0.158]];
  const bot = [[0, 0.08], [0.02, 0.074], [0.04, 0.06], [0.05, 0.04], [0.05, 0.028]];
  return { parts: p, lathes: [[c[0], c[1], 0, glass, "glass"], [c[0], c[1], 0, top, "sand"], [c[0], c[1], 0.0, bot, "sand"], ...(H ? [[c[0], c[1], 0, [[0.003, 0.162], [0.003, 0.082]], "sand"]] : [])] };
}

/* ======================================================================
   4. THE PENCIL CUP (standard). A leather cup, four pencils leaning out, sharpened tips. */
function pencils(o) {
  const H = o.hero, p = [], cx = CX, cy = CY, z = 0.11;
  p.push(cyl(cx, cy, 0, 0.075, z, "leather"));
  if (H) p.push(cyl(cx, cy, 0.03, 0.078, 0.008, lo("leather")), cyl(cx, cy, 0.08, 0.078, 0.008, lo("leather")));
  p.push(cyl(cx, cy, z, 0.07, 0.003, "hole"));
  const list = [[-0.035, 0.02, -0.05, -0.02, 0.23, "red"], [0.0, -0.03, 0.01, -0.06, 0.25, "gold"], [0.035, 0.015, 0.06, 0.02, 0.22, "blue"], [0.005, 0.04, -0.01, 0.07, 0.235, "pine"]];
  if (!H) { // room scale: a cup and three colored strokes
    for (const [a, b, dx, dy, top, m] of list.slice(0, 3)) p.push(rod([cx + a, cy + b, z], [cx + a + dx * 0.6, cy + b + dy * 0.6, top + 0.04], 0.024, mark(m)));
    return { parts: p };
  }
  for (const [a, b, dx, dy, top, m] of list) {
    const p0 = [cx + a, cy + b, z], p1 = [cx + a + dx * 0.75, cy + b + dy * 0.75, top];
    p.push(rod(p0, p1, 0.012, m));
    const d = unit(sub(p1, p0));
    const s1 = p1.map((c, i) => c + d[i] * 0.0006), l0 = p1.map((c, i) => c + d[i] * 0.034);
    p.push(rod(p1, s1, 0.012, "cream", { tip: 0.045 }));
    p.push(rod(l0, l0.map((c, i) => c + d[i] * 0.0006), 0.0034, "iron", { tip: 0.012 }));
  }
  return { parts: p };
}

/* ======================================================================
   5. THE FIELD TELEPHONE (rare). An olive box with a leather strap, an iron handset, a crank and brass. */
function phone(o) {
  const H = o.hero, p = [];
  p.push(box(0.02, 0.1, 0, 0.2, 0.17, 0.1, "olive"));
  p.push(box(0.02, 0.1, 0.1, 0.2, 0.17, 0.006, lo("olive")));
  p.push(box(0.03, 0.155, 0.106, 0.045, 0.05, 0.05, "iron"), box(0.165, 0.155, 0.106, 0.045, 0.05, 0.05, "iron"), box(0.075, 0.167, 0.12, 0.09, 0.026, 0.024, "iron"));
  p.push(box(0.045, 0.172, 0.106, 0.02, 0.02, 0.014, "olive"), box(0.175, 0.172, 0.106, 0.02, 0.02, 0.014, "olive"));
  p.push(cyl(0.07, 0.125, 0.106, 0.014, 0.026, "brass"), cyl(0.12, 0.125, 0.106, 0.014, 0.026, "brass"));
  if (H) p.push(cyl(0.07, 0.125, 0.132, 0.008, 0.008, "steel"), cyl(0.12, 0.125, 0.132, 0.008, 0.008, "steel"));
  // the strap
  p.push(box(0.085, 0.1, 0.106, 0.03, 0.17, 0.004, "leather"));
  // the dial plate and a brass name plate on the front
  p.push(prismY(disc2(0.07, 0.05, 0.037, 8), 0.27, 0.006, "brass"));
  p.push(prismY(disc2(0.07, 0.05, 0.029, 8), 0.276, 0.006, "iron"));
  p.push(prismY(disc2(0.07, 0.05, 0.01, 8), 0.282, H ? 0.005 : 0.002, "olive"));
  p.push(prismY([[0.128, 0.04], [0.205, 0.04], [0.205, 0.075], [0.128, 0.075]], 0.27, 0.005, "brass"));
  // the crank on the right
  p.push(box(0.22, 0.17, 0.045, 0.012, 0.02, 0.02, "brass"), box(0.226, 0.17, 0.035, 0.012, 0.02, 0.05, "brass"));
  if (H) p.push(cyl(0.232, 0.18, 0.082, 0.007, 0.012, "iron"));
  return { parts: p };
}

/* ======================================================================
   6. THE BRASS COMPASS (standard). A round brass case, the lid standing open behind, a red and iron needle. */
function compass(o) {
  const H = o.hero, p = [], cx = CX, cy = 0.19;
  p.push(cyl(cx, cy, 0, 0.1, 0.03, "brass"));
  p.push(cyl(cx, cy, 0.03, 0.082, 0.004, "cream"));
  if (H) for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2; p.push(box(cx + Math.cos(a) * 0.068 - 0.003, cy + Math.sin(a) * 0.068 - 0.003, 0.034, 0.006, 0.006, 0.0015, "iron")); }
  // the needle, lying on the dial: a red north half and an iron south half
  const z = 0.0345;
  p.push(solid([{ pts: [[cx, cy - 0.066, z], [cx + 0.014, cy, z], [cx - 0.014, cy, z]], n: [0, 0, 1], mat: flat("red") }, { pts: [[cx, cy + 0.066, z], [cx - 0.014, cy, z], [cx + 0.014, cy, z]], n: [0, 0, 1], mat: flat("iron") }]));
  p.push(cyl(cx, cy, z, 0.008, 0.007, "brass"));
  // the lid stands open behind the case: a brass disc with a cream inner face and a hinge block
  const lid = (r) => ngon(cx, 0.114, r, 14, 0);
  p.push(prismY(lid(0.082), 0.074, 0.012, "brass"));
  p.push(prismY(lid(0.064), 0.086, 0.003, "cream"));
  if (H) p.push(prismY([[cx - 0.004, 0.07], [cx + 0.004, 0.07], [cx + 0.004, 0.16], [cx - 0.004, 0.16]], 0.089, 0.002, "red"));
  p.push(box(cx - 0.035, 0.086, 0.026, 0.07, 0.016, 0.012, "brass"));
  return { parts: p };
}

/* ======================================================================
   7. THE BONSAI (rare). A blue pot with a gold rim, a bent trunk, three pads of pine with moss on top. */
function bonsai(o) {
  const H = o.hero, p = [];
  p.push(box(0.065, 0.1, 0, 0.11, 0.11, 0.015, "blue"));
  p.push(box(0.05, 0.085, 0.015, 0.14, 0.14, 0.025, "blue"));
  p.push(box(0.044, 0.079, 0.04, 0.152, 0.152, 0.012, "gold"));
  p.push(box(0.056, 0.091, 0.052, 0.128, 0.128, 0.006, "moss"));
  if (H) p.push(cyl(0.16, 0.19, 0.058, 0.014, 0.01, "stone"), cyl(0.09, 0.21, 0.058, 0.009, 0.007, "stone"));
  const tr = [[0.115, 0.158, 0.058, 0.014], [0.12, 0.155, 0.1, 0.013], [0.104, 0.15, 0.135, 0.011], [0.118, 0.15, 0.17, 0.009]];
  for (let i = 0; i < 3; i++) p.push(rod(tr[i].slice(0, 3), tr[i + 1].slice(0, 3), tr[i][3], "woodDark"));
  p.push(rod([0.108, 0.15, 0.125], [0.078, 0.15, 0.135], 0.007, "woodDark"), rod([0.12, 0.155, 0.1], [0.172, 0.15, 0.15], 0.007, "woodDark"));
  p.push(cyl(0.07, 0.15, 0.128, 0.055, 0.032, "pine"), cyl(0.175, 0.15, 0.145, 0.05, 0.03, "pine"), cyl(0.115, 0.15, 0.172, 0.06, 0.036, "pine"));
  p.push(cyl(0.115, 0.15, 0.208, 0.04, 0.026, "pine"));
  if (H) p.push(cyl(0.07, 0.15, 0.16, 0.036, 0.008, "moss"), cyl(0.175, 0.15, 0.175, 0.032, 0.008, "moss"), cyl(0.115, 0.15, 0.234, 0.026, 0.008, "moss"));
  return { parts: p };
}

/* ======================================================================
   8. THE INKWELL AND QUILL (standard). A glass well with a brass collar, a cream feather leaning back. */
function quill(o) {
  const H = o.hero, p = [], cx = 0.1, cy = 0.2;
  p.push(cyl(cx, cy, 0, 0.065, 0.075, "glass"));
  p.push(cyl(cx, cy, 0.075, 0.04, 0.02, "brass"));
  p.push(cyl(cx, cy, 0.095, 0.03, 0.004, "night"));
  if (H) p.push(cyl(cx, cy, 0.013, 0.05, 0.034, "night"), cyl(cx, cy, 0.0, 0.07, 0.008, "brass"));
  // the feather: a shaft from the well toward the back right, a vane in the plane of the shaft
  const a = [cx + 0.01, cy - 0.01, 0.1], b = [0.2, 0.08, 0.285], d = unit(sub(b, a)), side = unit([-d[1], d[0], 0]), nrm = unit(crs(d, side));
  p.push(rod(a, b, 0.005, "iron"));
  const at = (t, w) => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t + side[i] * w);
  const vane = [at(0.3, 0.004), at(0.38, 0.03), at(0.62, 0.042), at(0.88, 0.03), at(1.02, 0), at(0.88, -0.03), at(0.62, -0.036), at(0.38, -0.024), at(0.3, -0.004)];
  p.push(solid([{ pts: vane, n: nrm, mat: tri("cream") }, { pts: [...vane].reverse(), n: nrm.map((v) => -v), mat: tri("cream") }]));
  if (H) p.push(solid([{ pts: [at(0.34, 0), at(1.0, 0), at(1.0, 0.004), at(0.34, 0.004)], n: nrm, mat: tri("steel") }]));
  return { parts: p };
}

/* ======================================================================
   9. THE DESK FAN (standard). An iron foot and stem, a round head with a steel ring, three blades. */
function fan(o) {
  const H = o.hero, p = [], cx = CX, zc = 0.185, R = 0.095, y0 = 0.172, t = 0.03;
  p.push(cyl(cx, 0.19, 0, 0.075, 0.02, "iron"));
  p.push(box(cx - 0.012, 0.178, 0.02, 0.024, 0.024, 0.07, "iron"));
  const ring = ngon(cx, zc, R, 16, 0.2);
  p.push(prismY(ring, y0, t, "steel"));
  p.push(prismY(ngon(cx, zc, R * 0.9, 16, 0.2), y0 + t, 0.003, "iron"));
  const bl = [];
  for (let i = 0; i < 3; i++) {
    const a = i * (2 * Math.PI / 3) + 0.35, q = (r, da) => [cx + r * Math.cos(a + da), zc + r * Math.sin(a + da)];
    bl.push(prismY([q(0.012, -0.2), q(0.04, -0.5), q(0.078, -0.28), q(0.082, 0.2), q(0.045, 0.52), q(0.012, 0.3)], y0 + t + 0.003, 0.004, "steel"));
  }
  p.push(...bl);
  if (H) {
    const g = []; for (const r of [0.04, 0.066]) { const l = []; for (let k = 0; k <= 16; k++) { const a = (k * Math.PI) / 8; l.push([cx + r * Math.cos(a), y0 + t + 0.0075, zc + r * Math.sin(a)]); } g.push(l); }
    g.push([[cx - 0.088, y0 + t + 0.0075, zc], [cx + 0.088, y0 + t + 0.0075, zc]], [[cx, y0 + t + 0.0075, zc - 0.088], [cx, y0 + t + 0.0075, zc + 0.088]]);
    p.push(solid([{ pts: [[cx - 0.001, y0 + t + 0.0075, zc - 0.001], [cx + 0.001, y0 + t + 0.0075, zc - 0.001], [cx, y0 + t + 0.0075, zc + 0.001]], n: [0, 1, 0], mat: tri("steel"), lines: g, lineMat: tri("steel") }]));
  }
  p.push(prismY(ngon(cx, zc, 0.016, 8, Math.PI / 8), y0 + t + 0.007, 0.008, "brass"));
  p.push(box(cx - 0.022, 0.138, zc - 0.022, 0.044, 0.034, 0.044, "iron"));
  return { parts: p };
}

/* ======================================================================
   10. THE DESK LAMP (standard). A brass foot and arm, a green cone shade over a lit bulb. */
/* the lamp's measurements, read by the check: the arm runs foot, elbow, cap, and the cap must sit on the shade's top */
export const LAMP = { foot: [0.075, 0.22, 0.02], elbow: [0.095, 0.19, 0.31], cap: [0.15, 0.115, 0.267], shade: { x: 0.15, y: 0.115, z0: 0.175, z1: 0.255, r0: 0.085, r1: 0.03 } };
function lamp(o) {
  const H = o.hero, lit = o.lit !== false, p = [], sx = 0.15, sy = 0.115, el = LAMP.elbow, cap = LAMP.cap;
  p.push(cyl(0.075, 0.22, 0, 0.063, 0.02, "brass"));
  if (H) p.push(cyl(0.075, 0.22, 0.02, 0.04, 0.012, "brass"));
  // the arm: up from the foot to an elbow above the shade, then down to the shade's cap, so it holds the shade
  p.push(rod(LAMP.foot, el, 0.009, "brass"));
  p.push(cyl(el[0], el[1], el[2] - 0.008, 0.017, 0.016, "brass"));
  p.push(rod(el, cap, 0.008, "brass"));
  p.push(cyl(sx, sy, 0.15, 0.028, 0.03, lit ? "lit" : "cream"));
  p.push(frustum(sx, sy, 0.175, 0.255, 0.085, 0.03, 8, "pine", Math.PI / 8));
  p.push(cyl(sx, sy, 0.255, 0.02, 0.012, "brass"));
  if (H) p.push(frustum(sx, sy, 0.172, 0.178, 0.088, 0.088, 8, "brass", Math.PI / 8));
  return { parts: p };
}

/* ======================================================================
   11. THE RADIO (standard). A wood case, a cloth speaker, a cream dial with a red needle, two knobs, an aerial. */
function radio(o) {
  const H = o.hero, p = [], y1 = 0.24;
  p.push(box(0.02, 0.09, 0, 0.2, 0.15, 0.13, "wood"));
  p.push(box(0.03, 0.095, 0.13, 0.18, 0.14, 0.008, "woodDark"));
  const sp = [{ pts: [[0.036, y1 + 0.0005, 0.062], [0.204, y1 + 0.0005, 0.062], [0.204, y1 + 0.0005, 0.118], [0.036, y1 + 0.0005, 0.118]], n: [0, 1, 0], mat: lo("cloth") }];
  const lines = []; for (let i = 0; i < (H ? 7 : 4); i++) { const z = 0.068 + i * (H ? 0.0075 : 0.014); lines.push([[0.042, y1 + 0.0006, z], [0.198, y1 + 0.0006, z]]); }
  sp[0].lines = lines; sp[0].lineMat = flat("cloth"); sp[0].lineRank = "fine";
  p.push(solid(sp));
  p.push(box(0.06, y1 - 0.002, 0.016, 0.12, 0.004, 0.034, "cream"));
  p.push(box(0.113, y1 + 0.001, 0.016, 0.006, 0.003, 0.034, "red"));
  if (H) { const tk = []; for (let i = 0; i < 9; i++) tk.push([[0.058 + i * 0.0155, y1 + 0.0021, 0.04], [0.058 + i * 0.0155, y1 + 0.0021, 0.048]]); p.push(solid([{ pts: [[0.05, y1 + 0.002, 0.036], [0.19, y1 + 0.002, 0.036], [0.19, y1 + 0.002, 0.037], [0.05, y1 + 0.002, 0.037]], n: [0, 1, 0], mat: tri("iron"), lines: tk, lineMat: tri("iron"), lineRank: "fine" }])); }
  p.push(prismY(disc2(0.038, 0.033, 0.015, 8), y1, 0.014, "woodDark"), prismY(disc2(0.202, 0.033, 0.015, 8), y1, 0.014, "woodDark"));
  p.push(rod([0.2, 0.115, 0.138], [0.225, 0.1, 0.285], 0.004, "steel"));
  p.push(cyl(0.2, 0.115, 0.138, 0.012, 0.01, "steel"));
  p.push(cyl(0.226, 0.1, 0.285, 0.008, 0.01, "steel"));
  return { parts: p };
}

/* ======================================================================
   12. SPARKLER JAR (July 4). A glass jar of sand, three wires, three bursts. */
function sparklers(o) {
  const H = o.hero, p = [], cx = CX, cy = 0.17;
  p.push(cyl(cx, cy, 0, 0.082, 0.1, "glass"));
  p.push(cyl(cx, cy, 0.1, 0.07, 0.004, "sand"));
  if (H) p.push(cyl(cx, cy, 0.06, 0.07, 0.03, "sand"), cyl(cx, cy, 0.0, 0.086, 0.01, "steel"));
  if (!H) { // room scale: a stick with a bright star
    p.push(rod([cx, cy, 0.1], [cx + 0.02, cy, 0.25], 0.014, mark("iron")));
    p.push(star(cx + 0.02, cy, 0.26, 0.11, mark("lit")), star(cx + 0.02, cy, 0.26, 0.05, mark("cream")));
    return { parts: p };
  }
  const tops = [[-0.055, -0.04, 0.255, 0.06], [0.0, 0.0, 0.285, 0.068], [0.055, 0.03, 0.245, 0.058]];
  for (const [dx, dy, z, R] of tops) {
    const p0 = [cx + dx * 0.25, cy + dy * 0.25, 0.1], p1 = [cx + dx, cy + dy, z];
    p.push(rod(p0, p1, 0.004, "steel"));
    p.push(star(cx + dx, cy + dy, z + 0.01, R, mark("lit")));
    if (H) p.push(star(cx + dx, cy + dy, z + 0.01, R * 0.5, mark("cream")));
  }
  return { parts: p };
}

/* ======================================================================
   13. HALLOWEEN CANDLE. A tall plum candle with drips on an iron saucer. */
function hcandle(o) {
  const H = o.hero, p = [], cx = CX, cy = CY;
  p.push(cyl(cx, cy, 0, 0.1, 0.012, "iron"));
  if (H) p.push(cyl(cx, cy, 0.012, 0.085, 0.006, "iron"));
  p.push(cyl(cx, cy, 0.012, 0.042, 0.19, plum));
  p.push(cyl(cx, cy, 0.2, 0.043, 0.004, plum));
  p.push(box(cx - 0.003, cy - 0.003, 0.204, 0.006, 0.006, 0.014, "iron"));
  if (H) p.push(box(cx + 0.034, cy - 0.01, 0.12, 0.012, 0.02, 0.08, plum), box(cx - 0.012, cy + 0.036, 0.15, 0.02, 0.012, 0.05, plum), box(cx + 0.034, cy - 0.01, 0.114, 0.012, 0.02, 0.006, "marigold"));
  p.push(flame(cx, cy, 0.218, 0.056, 0.026, "marigold", "lit"));
  return { parts: p };
}

/* ======================================================================
   14. SUGAR SKULL CANDLE (the dead). A cream octagon skull with marigold eye rings, a flame on the crown. */
function skull(o) {
  const H = o.hero, p = [], cx = CX, cy = CY, a0 = Math.PI / 8, apC = 0.088 * Math.cos(Math.PI / 8), apJ = 0.066 * Math.cos(Math.PI / 8);
  p.push(frustum(cx, cy, 0.008, 0.04, 0.066, 0.066, 8, "cream", a0));
  p.push(frustum(cx, cy, 0.04, 0.108, 0.088, 0.088, 8, "cream", a0));
  p.push(frustum(cx, cy, 0.108, 0.126, 0.088, 0.066, 8, "cream", a0));
  p.push(cyl(cx, cy, 0.126, 0.034, 0.024, "marigold"));
  p.push(box(cx - 0.003, cy - 0.003, 0.15, 0.006, 0.006, 0.012, "iron"));
  // the decoration on the four diagonal faces (the viewer sees one head-on in each view)
  const th = Math.PI / 4;
  const front = [
    wallSheet(cx, cy, th, apC + 0.001, disc2(-0.03, 0.076, 0.026), flat("marigold")), wallSheet(cx, cy, th, apC + 0.001, disc2(0.03, 0.076, 0.026), flat("marigold")),
    wallSheet(cx, cy, th, apC + 0.0016, disc2(-0.03, 0.076, 0.017), flat("hole")), wallSheet(cx, cy, th, apC + 0.0016, disc2(0.03, 0.076, 0.017), flat("hole")),
    wallSheet(cx, cy, th, apC + 0.001, [[0, 0.062], [-0.01, 0.044], [0.01, 0.044]], flat("hole")),
    wallSheet(cx, cy, th, apC + 0.001, disc2(0, 0.102, 0.011), flat("rose")),
  ];
  if (H) front.push(wallSheet(cx, cy, th, apC + 0.0016, disc2(0, 0.102, 0.004), flat("marigold")), ...[-1, 1].map((s) => wallSheet(cx, cy, th, apC + 0.001, disc2(s * 0.058, 0.052, 0.008), teal)), ...[-1, 1].map((s) => wallSheet(cx, cy, th, apC + 0.0016, disc2(s * 0.03, 0.076, 0.007), flat("rose"))));
  front.push(wallSheet(cx, cy, th, apJ + 0.001, [[-0.04, 0.016], [0.04, 0.016], [0.04, 0.032], [-0.04, 0.032]], flat("hole")));
  if (H) for (let i = 0; i < 5; i++) front.push(wallSheet(cx, cy, th, apJ + 0.0016, [[-0.037 + i * 0.0155, 0.02], [-0.027 + i * 0.0155, 0.02], [-0.027 + i * 0.0155, 0.032], [-0.037 + i * 0.0155, 0.032]], flat("cream")));
  p.push(solid(front));
  const back = [wallSheet(cx, cy, th + Math.PI, apC + 0.001, disc2(0, 0.08, 0.032, 8, 0), flat("marigold")), wallSheet(cx, cy, th + Math.PI, apC + 0.0016, disc2(0, 0.08, 0.016), flat("rose"))];
  if (H) for (let i = 0; i < 6; i++) { const a = (i * Math.PI) / 3; back.push(wallSheet(cx, cy, th + Math.PI, apC + 0.0016, disc2(Math.cos(a) * 0.05, 0.08 + Math.sin(a) * 0.026, 0.006), teal)); }
  p.push(solid(back));
  p.push(solid([wallSheet(cx, cy, th + Math.PI / 2, apC + 0.001, disc2(0, 0.076, 0.012), flat("rose")), wallSheet(cx, cy, th - Math.PI / 2, apC + 0.001, disc2(0, 0.076, 0.012), flat("rose"))]));
  p.push(flame(cx, cy, 0.162, 0.054, 0.024, "marigold", "lit"));
  return { parts: p };
}

/* ======================================================================
   15. VALENTINE CARD. A card opened to a right angle: cream page with writing, a pink page with a rose heart. */
function card(o) {
  const H = o.hero, p = [], x0 = 0.03, y0 = 0.07, w = 0.17, h = 0.2, t = 0.012;
  const left = box(x0, y0, 0, w, t, h, "page"), right = box(x0, y0, 0, t, w, h, pink);
  const wr = []; for (let i = 0; i < (H ? 5 : 3); i++) { const z = h - 0.05 - i * (H ? 0.025 : 0.04); wr.push([[x0 + 0.035, y0 + t, z], [x0 + 0.035 + (i === (H ? 4 : 2) ? 0.06 : 0.115), y0 + t, z]]); }
  left.polys[1].lines = wr; left.polys[1].lineMat = tri("iron");
  p.push(left, right);
  const hs = [wallSheet(x0 + t, y0 + w / 2, 0, 0.0005, heartPts(0, 0.105, 0.05), flat("rose"))];
  if (H) hs.push(wallSheet(x0 + t, y0 + w / 2, 0, 0.001, heartPts(-0.012, 0.115, 0.012), flat("pink")));
  hs.push(wallSheet(x0 + w * 0.72, y0 + t, Math.PI / 2, 0.0005, heartPts(0, 0.03, 0.013), flat("rose")));
  hs.push(wallSheet(x0, y0 + w / 2, Math.PI, 0.0005, heartPts(0, 0.1, 0.022), flat("rose")));
  hs.push(wallSheet(x0 + w / 2, y0, -Math.PI / 2, 0.0005, heartPts(0, 0.1, 0.022), flat("rose")));
  for (const q of hs) p.push(solid([q]));
  // a rose edge along the top of each page
  p.push(box(x0, y0, h - 0.008, w, t, 0.008, "rose"), box(x0, y0 + t, h - 0.008, t, w - t, 0.008, "rose"));
  return { parts: p };
}

/* ======================================================================
   16. BIRTHDAY CAKE. A steel plate, two pink layers with cream frosting, cherries and one teal candle. */
function cake(o) {
  const H = o.hero, p = [], cx = CX, cy = CY;
  p.push(cyl(cx, cy, 0, 0.115, 0.01, "steel"));
  if (H) p.push(cyl(cx, cy, 0.01, 0.1, 0.004, "steel"));
  p.push(cyl(cx, cy, 0.01, 0.09, 0.05, pink));
  p.push(cyl(cx, cy, 0.06, 0.096, 0.014, "cream"));
  p.push(cyl(cx, cy, 0.074, 0.066, 0.04, pink));
  p.push(cyl(cx, cy, 0.114, 0.072, 0.014, "cream"));
  if (H) for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; p.push(cyl(cx + Math.cos(a) * 0.075, cy + Math.sin(a) * 0.075, 0.05, 0.008, 0.01, i % 2 ? teal : "red"), cyl(cx + Math.cos(a + 0.4) * 0.045, cy + Math.sin(a + 0.4) * 0.045, 0.128, 0.008, 0.01, i % 2 ? "red" : "marigold")); }
  else for (let i = 0; i < 4; i++) { const a = (i * Math.PI) / 2 + 0.4; p.push(cyl(cx + Math.cos(a) * 0.06, cy + Math.sin(a) * 0.06, 0.128, 0.01, 0.01, i % 2 ? "red" : "marigold")); }
  p.push(cyl(cx, cy, 0.128, 0.012, 0.07, teal));
  if (H) p.push(box(cx - 0.0025, cy - 0.0025, 0.198, 0.005, 0.005, 0.01, "iron"));
  p.push(flame(cx, cy, 0.208, 0.05, 0.022, "marigold", "lit"));
  return { parts: p };
}

/* ======================================================================
   The specs. flat: today's drawing's item id; motion: what the flat one animates. */
const anchor = (x, y, z) => [x, y, z];
export const DESK_THINGS = {
  mug: mkSpec("desk-mug", "Tin mug", "standard", 0.17, mug, { lathes: true, motion: "steam", scale: 1.55 }),
  typewriter: mkSpec("desk-typewriter", "Typewriter", "rare", 0.245, typewriter, { scale: 1.75 }),
  hourglass: mkSpec("desk-hourglass", "Hourglass", "standard", 0.29, hourglass, { lathes: true, scale: 0.8 }),
  pencils: mkSpec("desk-pencils", "Pencil cup", "standard", 0.3, pencils, { scale: 0.85 }),
  phone: mkSpec("desk-phone", "Field telephone", "rare", 0.16, phone, { scale: 1.9 }),
  compass: mkSpec("desk-compass", "Brass compass", "standard", 0.2, compass, { scale: 0.6 }),
  bonsai: mkSpec("desk-bonsai", "Bonsai", "rare", 0.25, bonsai, { scale: 1.2 }),
  quill: mkSpec("desk-quill", "Inkwell and quill", "standard", 0.3, quill, { scale: 0.75 }),
  fan: mkSpec("desk-fan", "Desk fan", "standard", 0.28, fan, { scale: 1.5 }),
  lamp: mkSpec("desk-lamp", "Desk lamp", "standard", 0.32, lamp, { motion: "lamp", scale: 1.3 }),
  radio: mkSpec("desk-radio", "Radio", "standard", 0.29, radio, { scale: 2.0 }),
  sparklers: mkSpec("season-july4-sparklers", "Sparkler jar", "standard", 0.34, sparklers, { motion: "twinkle", scale: 0.9 }),
  halloweenCandle: mkSpec("season-halloween-candle", "A tall candle", "standard", 0.28, hcandle, { motion: "flicker", scale: 0.85 }),
  skull: mkSpec("season-dead-skull", "Sugar skull candle", "standard", 0.22, skull, { motion: "flicker", scale: 0.9 }),
  card: mkSpec("season-valentine-card", "Card on the desk", "standard", 0.2, card, { scale: 1.65 }),
  cake: mkSpec("season-birthday-cake", "A cake with one candle", "standard", 0.26, cake, { motion: "flicker", scale: 1.3 }),
};

/* ---- showing one thing alone (as hero.mjs's show) -------------------------- */
export function render(scene, cam, o) {
  const r = kitRender(scene, cam, o);
  r.svg = r.svg.replace(/(fill="var\((--[\w-]+),var\(\2\)\)")\/>/g, '$1 stroke="none"/>');
  r.body = r.svg; r.bytes = Buffer.byteLength(r.svg);
  return r;
}
export function show(spec, o = {}, view = 0, px = 0) {
  const hero = px > 0;
  const mk = (S, sw) => {
    const sol = spec.draw(0, 0, 0, { ...o, hero, view, W: spec.w, D: spec.d });
    const solids = o.surround === false ? [sol] : [box(-0.04, -0.04, -0.03, spec.w + 0.08, spec.d + 0.08, 0.03, "wood"), sol];
    return render({ W: spec.w, D: spec.d, floor: [], ground: [], solids }, { view, S }, { sw });
  };
  let r = mk(32, hero ? 1 : 0.6);
  if (hero) {
    const k = Math.max(1, px / Math.max(r.w, r.h));
    r = mk(32 * k, 1.3);
    r.bytes = Buffer.byteLength(r.svg);
  }
  return r;
}
export { DESK_SPOTS, place, move };
