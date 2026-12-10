/* The kit's render() walked once, in node, for the world's baked drawings (plans/world.md, "Geometry in the build").

   build(scene, cam) walks a scene exactly as render() does (src/assets/js/quarters/iso/art/kit.js): the same faces in the same
   order, the same tones, merges, stroke weights, shades and cast shadows, and the outline groups render() wraps in its filters.
   It keeps each path as its points, rounded to a tenth as render's path data is, and makes no SVG. encode() packs the result
   into the compact list the page paints (src/assets/js/world/paint.js says the format and decodes it).

   The shading helpers below are copied from render(), since the kit does not export them; render() stays the reference, and
   scripts/check-quarters-quick.mjs holds a drawing's bounds here to render's own. Written fresh for the site. */

import { tones } from "../../src/assets/js/quarters/art/kit.js";
import { P, rot, rotVec, toneOf, order, familyOf, matName, QM, GLASS_OPACITY, lineWeights, area2, r1 } from "../../src/assets/js/quarters/iso/art/kit.js";

/* the least zoom at which the kit draws its streaks */
export const STREAK_S = 40;

const E = 1e-6;
const dnorm = (n) => { const l = Math.hypot(...n) || 1; return n.map((v) => v / l); };
const CAST = [0.3, 0.05]; // the cast, per unit of height, in the camera frame: lower right on screen
const CAST_CAP = 1.8, CONTACT_M = 0.035;
function unrot(x, y, view, W, D) { switch (view & 3) { case 0: return [x, y]; case 1: return [y, D - x]; case 2: return [W - x, D - y]; default: return [W - y, x]; } }
const hull2 = (pts) => {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p;
  const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const lo = [], up = [];
  for (const q of p) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], q) <= 1e-9) lo.pop(); lo.push(q); }
  for (let i = p.length - 1; i >= 0; i--) { const q = p[i]; while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], q) <= 1e-9) up.pop(); up.push(q); }
  return lo.slice(0, -1).concat(up.slice(0, -1));
};
const thin = (h, n = 8) => {
  h = [...h];
  while (h.length > n) {
    let k = 0, best = Infinity;
    for (let i = 0; i < h.length; i++) { const a = h[(i + h.length - 1) % h.length], b = h[i], c = h[(i + 1) % h.length], t = Math.abs((b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])); if (t < best) { best = t; k = i; } }
    h.splice(k, 1);
  }
  return h;
};

function clipRect(poly, r) {
  let out = poly;
  const edges = [[(p) => p[0] - r[0], 0, r[0]], [(p) => r[2] - p[0], 0, r[2]], [(p) => p[1] - r[1], 1, r[1]], [(p) => r[3] - p[1], 1, r[3]]];
  for (const [f, ax, v] of edges) {
    const inp = out; out = [];
    for (let i = 0; i < inp.length; i++) {
      const a = inp[i], b = inp[(i + 1) % inp.length], fa = f(a), fb = f(b);
      if (fa >= 0) out.push(a);
      if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb), q = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; q[ax] = v; out.push(q); }
    }
    if (!out.length) return out;
  }
  return out;
}
const leavesOf = (n, out = []) => { if (n.items) n.items.forEach((i) => leavesOf(i, out)); else if (!n.shade && !n.ao) out.push(n); return out; };
function vertsOf(n) {
  const out = [];
  for (const l of leavesOf(n)) {
    if (l.cyl) { const c = l.cyl; for (let k = 0; k < 12; k++) { const a = (k * Math.PI) / 6, x = c.cx + Math.cos(a) * c.r, y = c.cy + Math.sin(a) * c.r; out.push([x, y, c.z], [x, y, c.z + c.h]); } }
    for (const p of l.polys || []) if (!p.glow) for (const q of p.pts) out.push(q); // light (a lamp's pool) casts nothing
  }
  return out;
}
function surfaceUnder(scene, self, x, y, z) {
  let best = null;
  const consider = (l, tol, floor = false) => {
    if (l === self || !l.polys || l.shade || l.ao) return;
    const b = l.bb;
    if ((floor ? (b[5] < z - tol || b[5] > z + 0.35) : Math.abs(b[5] - z) > tol) || x < b[0] - 1e-6 || x > b[3] + 1e-6 || y < b[1] - 1e-6 || y > b[4] + 1e-6) return;
    if (!l.polys.some((p) => p.n[2] > 0 && p.n[0] === 0 && p.n[1] === 0) && !l.cyl) return; // it has a flat top
    const tp = l.polys.find((p) => p.n[2] > 0 && p.n[0] === 0 && p.n[1] === 0);
    if (!best || b[5] > best.top) best = { rect: [b[0], b[1], b[3], b[4]], top: b[5], floor, mat: tp ? tp.mat : l.cyl ? l.cyl.mat : null };
  };
  for (const f of scene.floor || []) for (const l of leavesOf(f)) consider(l, 0.03, true);
  if (z > 0.03) {
    const mine = new Set(leavesOf(self));
    for (const list of [scene.ground || [], scene.solids || []]) for (const t of list) for (const l of leavesOf(t)) if (!mine.has(l)) consider(l, 0.03);
  }
  return best;
}
function shadesOf(n, scene, view) {
  const { W, D } = scene, R = (x, y) => rot(x, y, view, W, D);
  const V = vertsOf(n);
  if (!V.length) return [];
  if (n.mount) return wallShades(n, V, scene, view);
  const z0 = Math.min(...V.map((v) => v[2]));
  const base = V.filter((v) => v[2] <= z0 + 0.03);
  const bx = base.reduce((a, v) => a + v[0], 0) / base.length, by = base.reduce((a, v) => a + v[1], 0) / base.length;
  let sf = surfaceUnder(scene, n, bx, by, z0), aloft = false;
  if (!sf && n.aloft) { // held up off the ground outside (a platform, a hut on stilts): it casts onto the floor below, with no contact
    for (const f of scene.floor || []) for (const l of leavesOf(f)) { const b = l.bb; if (l.polys && b[5] <= z0 && bx >= b[0] && bx <= b[3] && by >= b[1] && by <= b[4] && (!sf || b[5] > sf.top)) sf = { rect: [b[0], b[1], b[3], b[4]], top: b[5], floor: true, mat: (l.polys.find((p) => p.n[2] > 0) || {}).mat }; }
    if (!sf) return [];
    aloft = true;
  }
  const zs = sf ? sf.top : z0;
  let cp = hull2(base.map((v) => R(v[0], v[1])));
  { // a base that is only a line (a lathe's outline, built facing the camera) is a round foot: give it as much depth as width
    let L0 = 0, A = cp[0], B = cp[0]; for (const a of cp) for (const b of cp) { const l = Math.hypot(a[0] - b[0], a[1] - b[1]); if (l > L0) { L0 = l; A = a; B = b; } }
    if (L0 > 0.02 && (cp.length < 3 || area2(cp) < 0.05 * L0 * L0)) {
      const mx = (A[0] + B[0]) / 2, my = (A[1] + B[1]) / 2, ux = (B[0] - A[0]) / L0, uy = (B[1] - A[1]) / L0, h = L0 / 2;
      cp = Array.from({ length: 8 }, (_, i) => { const t = (i * Math.PI) / 4, c = Math.cos(t) * h, d = Math.sin(t) * h; return [mx + ux * c - uy * d, my + uy * c + ux * d]; });
    }
  }
  { // each corner pushed out from the middle by the margin (as many points as the base's hull)
    const mx = cp.reduce((a, p) => a + p[0], 0) / cp.length, my = cp.reduce((a, p) => a + p[1], 0) / cp.length;
    cp = cp.map(([x, y]) => { const l = Math.hypot(x - mx, y - my) || 1; return [x + ((x - mx) / l) * CONTACT_M * 1.4, y + ((y - my) / l) * CONTACT_M * 1.4]; });
    if (cp.length < 3) cp = cp.flatMap(([x, y]) => [[x - CONTACT_M, y], [x + CONTACT_M, y], [x, y - CONTACT_M], [x, y + CONTACT_M]]);
  }
  let ch = hull2(cp);
  let L = 0; for (const a of ch) for (const b of ch) L = Math.max(L, Math.hypot(a[0] - b[0], a[1] - b[1]));
  if (area2(ch) < 0.12 * L * L) {
    const cx = ch.reduce((a, p) => a + p[0], 0) / ch.length, cy = ch.reduce((a, p) => a + p[1], 0) / ch.length;
    const k = L * 0.3;
    cp.push([cx + k, cy + k], [cx - k, cy - k]); ch = hull2(cp);
  }
  const proj = (vs) => vs.map((v) => { const [x, y] = R(v[0], v[1]), h = Math.max(0, Math.min(v[2] - zs, CAST_CAP)); return [x + CAST[0] * h, y + CAST[1] * h]; });
  const cast = hull2([...(aloft ? [] : ch), ...proj(V)]);
  let parts = null;
  if (n.items && n.items.length > 1 && n.items.length <= 12) {
    const ph = n.items.map((it) => vertsOf(it)).filter((vs) => vs.length).map((vs) => hull2(proj(vs))).filter((h) => h.length >= 3);
    if (ph.reduce((a, h) => a + area2(h), 0) < 0.7 * area2(cast)) parts = [...(aloft ? [] : [ch]), ...ph];
  }
  let rr = null;
  if (sf) { const a = R(sf.rect[0], sf.rect[1]), b = R(sf.rect[2], sf.rect[3]); rr = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1])]; }
  const fit = (p) => (rr ? clipRect(p, rr) : p);
  const castC = fit(thin(cast)), contC = fit(thin(ch));
  if (castC.length < 3) return [];
  const toW = (p) => { const [x, y] = unrot(p[0], p[1], view, W, D); return [x, y, zs]; };
  const cw = castC.map(toW), kw = contC.length >= 3 && !aloft ? contC.map(toW) : null;
  const pw = parts ? parts.map((h) => fit(thin(h, 6))).filter((h) => h.length >= 3).map((h) => h.map(toW)) : null;
  const xs = cw.map((p) => p[0]), ys = cw.map((p) => p[1]);
  return [{ id: `${n.id}~sh`, polys: [], shade: [pw ? { multi: pw, fill: "var(--q-cast)" } : { pts: cw, fill: "var(--q-cast)" }, ...(kw ? [{ pts: kw, fill: "var(--q-contact)" }] : [])], ground: { of: n.id, kind: "floor", base: base.map((v) => R(v[0], v[1])), contact: contC, surface: sf, zs },
    bb: [Math.min(...xs), Math.min(...ys), zs, Math.max(...xs), Math.max(...ys), zs], layer: "solid", shadow: null }];
}
function wallShades(n, V, scene, view) {
  const { W, D } = scene, [mx, my] = n.mount, [rx, ry] = rotVec(mx, my, view);
  if (rx < -0.5 || ry < -0.5) return []; // the wall faces away: the thing is not drawn against it
  const ax = Math.abs(mx) > 0.5 ? 0 : 1, sg = ax === 0 ? Math.sign(mx) : Math.sign(my);
  const c = sg > 0 ? Math.min(...V.map((v) => v[ax])) : Math.max(...V.map((v) => v[ax]));
  const t0 = Math.min(...V.map((v) => v[1 - ax])), t1 = Math.max(...V.map((v) => v[1 - ax])), z0 = Math.min(...V.map((v) => v[2])), z1 = Math.max(...V.map((v) => v[2]));
  const mine = new Set(leavesOf(n));
  let wall = false;
  for (const t of scene.solids || []) for (const l of leavesOf(t)) {
    if (mine.has(l) || !l.polys) continue;
    const b = l.bb, face = sg > 0 ? b[3 + ax] : b[ax];
    if (Math.abs(face - c) < 0.06 && b[1 - ax] < t1 && b[4 - ax] > t0 && b[2] < z1 && b[5] > z0) { const fp = l.polys.find((p) => p.n[ax] * sg > 0.7 && p.n[2] === 0); wall = { mat: fp ? fp.mat : l.polys[0].mat, n: fp ? fp.n : [mx, my, 0] }; break; }
  }
  if (!wall) return [];
  const along = (() => { const u = ax === 0 ? [0, 1] : [1, 0], r = rotVec(u[0], u[1], view), sx = r[0] - r[1]; return sx >= 0 ? u : [-u[0], -u[1]]; })();
  const ru = rotVec(along[0], along[1], view), steep = ru[0] + ru[1] < 0; // the along direction climbs on screen: drop further
  const front = [];
  for (const l of leavesOf(n)) for (const p of l.polys || []) if (p.n[ax] * sg > 0.7 * Math.hypot(...p.n)) front.push(p.pts);
  if (!front.length) front.push([[t0, z0], [t1, z0], [t1, z1], [t0, z1]].map(([t, z]) => (ax === 0 ? [c, t, z] : [t, c, z])));
  const dep = Math.max(...V.map((v) => Math.abs(v[ax] - c))), ka = 0.04 + 0.35 * dep, kz = (steep ? 0.08 : 0.05) + 0.45 * dep;
  const lay = (k) => front.map((pts) => pts.map((q) => { const o = [...q]; o[ax] = c; o[0] += along[0] * ka * k; o[1] += along[1] * ka * k; o[2] -= kz * k; return o; }));
  const cast = lay(1), cont = lay(0.4);
  const all = cast.flat();
  const bb = [Math.min(...all.map((p) => p[0])), Math.min(...all.map((p) => p[1])), Math.min(...all.map((p) => p[2])), Math.max(...all.map((p) => p[0])), Math.max(...all.map((p) => p[1])), Math.max(...all.map((p) => p[2]))];
  bb[ax] = bb[ax + 3] = c;
  return [{ id: `${n.id}~wsh`, polys: [], shade: [{ multi: cast, fill: "var(--q-cast)" }, { multi: cont, fill: "var(--q-contact)" }], ground: { of: n.id, kind: "wall", c, ax, surface: wall, front: front.length }, bb, layer: "solid", shadow: null }];
}
function withShades(list, scene, view, top = false) {
  const out = [];
  for (const n of list) {
    let m = n;
    if (n.items) { const items = withShades(n.items, scene, view); if (items.length !== n.items.length) m = { ...n, items }; }
    out.push(m);
    const auto = top && scene.autoGround && n.shadow !== false && n.layer !== "ground" && !n.shade && !n.ao;
    const up = auto && !n.shadow && n.bb[2] > 0.05, big = (n.bb[3] - n.bb[0]) * (n.bb[4] - n.bb[1]) >= 0.8 && Math.min(n.bb[3] - n.bb[0], n.bb[4] - n.bb[1]) >= 0.5;
    if (n.shadow || n.mount || (auto && (!up || big))) out.push(...shadesOf(up ? { ...n, aloft: true } : n, scene, view));
  }
  return out;
}
const hash1 = (a) => { let h = 2166136261; for (const v of a) h = Math.imul(h ^ Math.round(v * 1000), 16777619); return ((h >>> 0) % 10007) / 10007; };

/* ---- render(), as a list of paint operations ----------------------------------------------------------------------------
   build() walks the scene exactly as render() does and keeps each path as its points (rounded to a tenth, as render's path
   data is), so the merges and the bounds come out the same; paint() lays the list onto a canvas. */
export function build(scene, cam, o = {}) {
  const { view = 0, S = 32 } = cam, { W, D } = scene;
  /* the streaks (a shine on metal, a glint on glass) show only at a zoom of STREAK_S or more. With o.streaks a drawing made
     below that zoom keeps them anyway, marked, sized as they would be at STREAK_S, so the painter can show them when it
     paints the drawing large enough. */
  const showStreaks = S >= STREAK_S, keepStreaks = showStreaks || !!o.streaks, sz = showStreaks ? 1 : S / STREAK_S;
  const origin = { W, D, ox: 0, oy: 0 };
  const pj = (x, y, z) => P(x, y, z, view, S, origin);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  const num = (v) => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, "$1.");
  const sub = (pts, close) => {
    const q = pts.map((p) => [r1(p[0]), r1(p[1])]);
    for (const p of q) { minX = Math.min(minX, p[0]); maxX = Math.max(maxX, p[0]); minY = Math.min(minY, p[1]); maxY = Math.max(maxY, p[1]); }
    return { pts: q, close };
  };
  const poly = (pts) => sub(pts.map((p) => pj(...p)), true);
  const els = [];
  const push = (e) => els.push(e);
  const bases = new Map();
  const face = (p) => {
    const [nx, ny] = rotVec(p.n[0], p.n[1], view), nz = p.n[2];
    const m = dnorm([nx, ny, nz]);
    if (m[0] + m[1] + m[2] <= 1e-6) return;
    if (p.ao) return drawAo(p);
    const t = p.tone ?? toneOf([nx, ny, nz]), fam = familyOf(p.mat), T3 = tones(p.mat);
    if (p.glow) return push({ subs: [poly(p.pts)], fill: T3[t], kind: "s" });
    push({ subs: [poly(p.pts)], fill: T3[t], kind: "f", ...(fam === "glass" ? { op: GLASS_OPACITY, ...(p.soft ? { stroke: "none" } : {}) } : p.soft ? { stroke: T3[t] } : fam === "cloth" ? { stroke: T3[2] } : {}) });
    if (p.lines) push({ subs: p.lines.map((l) => sub(l.map((q) => pj(...q)), false)), stroke: tones(p.lineMat || p.mat)[2], kind: "l", rank: fam === "cloth" ? "fine" : p.lineRank || "inner" });
    if (p.pts.length === 4 && !p.tone && !p.soft) {
      if (fam === "wood" && !p.lines) woodGrain(p);
      else if (fam === "metal" && t < 2) cand.push([p, QM[matName(p.mat)].shine === "warm" ? "var(--q-shine-warm)" : "var(--q-shine-cool)", 0.2, false]);
      else if (fam === "glass") cand.push([p, "var(--q-glass-streak)", 0.16, true]);
    }
  };
  const woodGrain = (p) => {
    const [a, b, , d] = p.pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    const lu = Math.hypot(...u), lv = Math.hypot(...v), [L, Sd] = lu >= lv ? [u, v] : [v, u], ls = Math.min(lu, lv);
    if (ls < 0.06 || Math.max(lu, lv) < 0.2) return;
    const n = Math.max(1, Math.min(5, Math.round(ls / 0.09))), seed = hash1(a.concat(b)), ln = [];
    for (let i = 0; i < n; i++) {
      const f = (i + 0.5) / n, s0 = 0.06 + hash1([seed, i]) * 0.3, s1 = Math.min(0.96, s0 + 0.3 + hash1([i, seed]) * 0.4);
      const Pt = (g) => [a[0] + L[0] * g + Sd[0] * f, a[1] + L[1] * g + Sd[1] * f, a[2] + L[2] * g + Sd[2] * f];
      ln.push(sub([pj(...Pt(s0)), pj(...Pt(s1))], false));
    }
    push({ subs: ln, stroke: tones(p.mat)[2], kind: "l", rank: "fine" });
  };
  const streak = (p, fill, wd, slant = false) => {
    const q = p.pts.map((v) => pj(...v));
    const side = (i, j) => Math.hypot(q[j][0] - q[i][0], q[j][1] - q[i][1]);
    if (Math.min(side(0, 1), side(1, 2)) < 12 * sz) return;
    const pairs = side(0, 1) >= side(1, 2) ? [[0, 1], [3, 2]] : [[1, 2], [0, 3]];
    const mid = ([i, j]) => (q[i][0] + q[j][0] + q[i][1] + q[j][1]) / 2;
    const [e, f] = mid(pairs[0]) <= mid(pairs[1]) ? pairs : [pairs[1], pairs[0]];
    const L = (g, h) => [q[e[0]][0] + (q[e[1]][0] - q[e[0]][0]) * g + (q[f[0]][0] - q[e[0]][0] + (q[f[1]][0] - q[f[0]][0] - q[e[1]][0] + q[e[0]][0]) * g) * h,
      q[e[0]][1] + (q[e[1]][1] - q[e[0]][1]) * g + (q[f[0]][1] - q[e[0]][1] + (q[f[1]][1] - q[f[0]][1] - q[e[1]][1] + q[e[0]][1]) * g) * h];
    const pts = slant ? [L(0.18, 0.04), L(0.3, 0.04), L(0.12, 0.96), L(0.0 + 0.02, 0.96)] : [L(0.12, 0.12), L(0.88, 0.12), L(0.88, 0.12 + wd), L(0.12, 0.12 + wd)];
    push({ subs: [sub(pts, true)], fill, kind: "s", ...mark });
    if (slant) push({ subs: [sub([L(0.36, 0.04), L(0.4, 0.04), L(0.3, 0.96), L(0.26, 0.96)], true)], fill, kind: "s", ...mark });
  };
  const drawCyl = (c) => {
    const [cx, cy] = pj(c.cx, c.cy, c.z), [, ty] = pj(c.cx, c.cy, c.z + c.h);
    const rx = r1(1.2247 * c.r * S), ry = r1(0.7071 * c.r * S), t = tones(c.mat), fam = familyOf(c.mat);
    const x0 = r1(cx), yb = r1(cy), yt = r1(ty);
    for (const q of [[x0 - rx, yb], [x0 + rx, yb], [x0, yb + ry], [x0, yt - ry]]) { minX = Math.min(minX, q[0]); maxX = Math.max(maxX, q[0]); minY = Math.min(minY, q[1]); maxY = Math.max(maxY, q[1]); }
    const xl = num(r1(x0 - rx)), xr = num(r1(x0 + rx)), xc = num(x0), Y = num(yt), A = `A${num(rx)} ${num(ry)} 0`;
    push({ subs: [{ d: `M${xl} ${Y}V${num(yb)}${A} 0 0 ${xc} ${num(r1(yb + ry))}V${num(r1(yt + ry))}${A} 0 1 ${xl} ${Y}Z` }], fill: t[1], kind: "f" });
    push({ subs: [{ d: `M${xr} ${Y}V${num(yb)}${A} 0 1 ${xc} ${num(r1(yb + ry))}V${num(r1(yt + ry))}${A} 0 0 ${xr} ${Y}Z` }], fill: t[2], kind: "f" });
    push({ subs: [{ d: `M${xl} ${Y}${A} 1 1 ${xr} ${Y}${A} 1 1 ${xl} ${Y}Z` }], fill: t[0], kind: "f" });
    if (fam === "glass") for (const e of els.slice(-3)) e.op = GLASS_OPACITY;
    if ((fam === "metal" || fam === "glass") && keepStreaks && rx >= 10 * sz && yb - yt >= 8 * sz) {
      const a = r1(x0 - rx * 0.62), b = r1(x0 - rx * (fam === "glass" ? 0.5 : 0.42)), k = (x) => r1(ry * Math.sqrt(Math.max(0, 1 - ((x - x0) / rx) ** 2)));
      push({ subs: [{ d: `M${a} ${r1(yt + k(a) + sz)}H${b}V${r1(yb + k(b) - sz)}H${a}Z` }], fill: fam === "glass" ? "var(--q-glass-streak)" : QM[matName(c.mat)].shine === "warm" ? "var(--q-shine-warm)" : "var(--q-shine-cool)", kind: "s", ...mark });
    }
  };
  const mark = showStreaks ? {} : { streak: true };
  const defs = new Map(), grads = new Map();
  let cand = [];
  const shSubs = (sh) => (sh.multi ? sh.multi.map((pts) => poly(pts)) : [poly(sh.pts)]);
  const drawShade = (s) => { for (const sh of s.shade) push({ subs: shSubs(sh), fill: sh.fill, kind: "s" }); };
  const drawAo = (s) => {
    const pts = s.ao.pts || s.pts, a = pj(...s.ao.from), b = pj(...s.ao.to), e0 = pj(...pts[0]), e1 = pj(...pts[1]);
    let ex = e1[0] - e0[0], ey = e1[1] - e0[1]; const el = Math.hypot(ex, ey) || 1; ex /= el; ey /= el;
    const vx = b[0] - a[0], vy = b[1] - a[1], t = vx * ex + vy * ey, px = vx - t * ex, py = vy - t * ey;
    const ta = a[0] * ex + a[1] * ey, ox = a[0] - ta * ex, oy = a[1] - ta * ey;
    const base = s.ao.color ? "qg" + s.ao.color.replace(/^q-/, "") : "qao"; if (s.ao.color) bases.set(base, s.ao.color);
    const g = `href="#${base}" x1="${r1(ox)}" y1="${r1(oy)}" x2="${r1(ox + px)}" y2="${r1(oy + py)}"`;
    let id = defs.get(g);
    if (!id) {
      let h = 0; for (const ch of g) h = (h * 31 + ch.charCodeAt(0)) >>> 0; id = "qao" + h.toString(36); defs.set(g, id);
      grads.set(id, { color: s.ao.color || "q-ao", x1: r1(ox), y1: r1(oy), x2: r1(ox + px), y2: r1(oy + py) });
    }
    push({ subs: [poly(pts)], fill: `url(#${id})`, kind: "s" });
  };
  const drawLeaf = (s) => {
    if (s.shade) return drawShade(s);
    if (s.ao) return drawAo(s);
    if (s.cyl) drawCyl(s.cyl);
    cand = []; for (const p of s.polys) face(p);
    if (cand.length && keepStreaks) { const ar = (p) => { const q = p.pts.map((v) => pj(...v)); return area2(q); }; cand.sort((a, b) => ar(b[0]) - ar(a[0])); streak(...cand[0]); }
  };
  let run = false;
  const open = (rim = false) => { push({ kind: "open", ...(rim ? { rim } : {}) }); };
  const area3 = (Q) => { let x = 0, y = 0, z = 0; for (let i = 1; i + 1 < Q.length; i++) { const a = Q[0], b = Q[i], c = Q[i + 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]]; x += u[1] * v[2] - u[2] * v[1]; y += u[2] * v[0] - u[0] * v[2]; z += u[0] * v[1] - u[1] * v[0]; } return Math.hypot(x, y, z) / 2; };
  const RIMMED = new Set(["iron", "steel", "lacquer"]);
  const dark = (s) => { const b = s.bb; if (b && b[5] - b[2] < 0.3 * Math.max(b[3] - b[0], b[4] - b[1])) return false;
    let n = 0, k = 0; for (const l of leavesOf(s)) for (const p of l.polys || []) { const a = area3(p.pts); n += a; if (RIMMED.has(matName(p.mat))) k += a; } return n > 0 && k / n > 0.5; };
  const close = () => { push({ kind: "close" }); };
  const isThing = (s) => !!(s.shadow || s.mount);
  const drawNode = (s, top = false) => {
    if (s.shade || s.ao) { if (run) { close(); run = false; } return drawLeaf(s); }
    const plain = !s.items && !isThing(s);
    if (top && plain) { if (!run) { open(); run = true; } return drawLeaf(s); }
    if (run) { close(); run = false; }
    const wrap = top || isThing(s);
    if (wrap) open(isThing(s) && dark(s));
    if (s.items) {
      const flat = s.items.filter((i) => i.shade && i.ground && i.ground.kind === "floor"), done = new Set();
      for (const i of order(s.items, view, W, D)) {
        const it = s.items[i], shs = flat.includes(it) ? flat.filter((q) => Math.abs(q.ground.zs - it.ground.zs) < 1e-6) : [];
        if (shs.length > 1) {
          if (done.has(it.ground.zs)) continue; done.add(it.ground.zs);
          for (const k of [0, 1]) for (const q of shs) if (q.shade[k]) push({ subs: shSubs(q.shade[k]), fill: q.shade[k].fill, kind: "s" });
          continue;
        }
        drawNode(it);
      }
    } else drawLeaf(s);
    if (wrap) close();
  };
  const drawList = (list) => { for (const i of order(list, view, W, D)) drawNode(list[i], true); if (run) { close(); run = false; } };
  for (const s of scene.floor || []) drawNode(s, true);
  for (const s of scene.back || []) drawNode(s, true);
  if (run) { close(); run = false; }
  drawList(scene.ground || []);
  const all = withShades(scene.solids || [], scene, view, true), low = all.filter((s) => s.shade && s.ground.kind === "floor" && (s.ground.surface ? s.ground.surface.floor : s.bb[5] <= 1e-3));
  for (const k of [0, 1]) for (const s of low) if (s.shade[k]) push({ subs: shSubs(s.shade[k]), fill: s.shade[k].fill, kind: "s" });
  drawList(all.filter((s) => !low.includes(s)));
  /* the merges of render(): an empty group goes, and a path of the same paint as the one before joins it */
  const out = []; let last = null;
  for (const e of els) {
    if (e.kind === "close" && last && last.kind === "open") { out.pop(); last = out[out.length - 1] || null; continue; }
    if (last && (e.kind === "f" || e.kind === "s") && last.kind === e.kind && e.fill === last.fill && e.stroke === last.stroke && e.op === last.op && e.streak === last.streak) last.subs = last.subs.concat(e.subs);
    else { last = { ...e }; out.push(last); }
  }
  const pad = 3;
  const w = Math.ceil(maxX - minX + 2 * pad), h = Math.ceil(maxY - minY + 2 * pad), vx = r1(minX - pad), vy = r1(minY - pad);
  const L = lineWeights(o.sw ?? 1, (o.minShow ?? h) / h), lw = (v) => Number(String(Math.round(v * 100) / 100));
  return { out, w, h, vx, vy, grads, bounds: [minX, minY, maxX, maxY], weights: { inner: lw(L.inner), fine: L.fine ? lw(L.fine) : 0, ring: lw(L.ring), rim: lw(Math.max(1, L.inner * 1.2)) } };
}

/* ---- paint: the operations onto an OffscreenCanvas of the picture's size at the device's pixel ratio ---- */
const pool = [];
const layerAt = (k, pw, ph) => {
  let c = pool[k];
  if (!c || c.width < pw || c.height < ph) { c = pool[k] = new OffscreenCanvas(Math.max(pw, c ? c.width : 0), Math.max(ph, c ? c.height : 0)); c.x = c.getContext("2d"); }
  return c;
};
const gradCache = new Map();

/* ---- the packed list ------------------------------------------------------------------------------------------------------
   encode(b, anchor, tok) packs build()'s result relative to anchor (the screen point of the drawing's origin), every number a
   tenth of a screen unit as an integer, paints and strokes as indexes into the file's table of tokens (tok adds a string to
   it and returns its index). The format is decode()'s, in src/assets/js/world/paint.js. */
const R10 = (v) => Math.round(v * 10);
export function encode(b, anchor, tok) {
  const ax = Math.round(anchor[0] * 10) / 10, ay = Math.round(anchor[1] * 10) / 10;
  const o = [], d = [];
  let cx = 0, cy = 0;
  const subs = (list) => {
    o.push(list.length);
    for (const s of list) {
      if (s.d) { d.push(s.d); o.push(-d.length); continue; }
      o.push((s.pts.length << 1) | (s.close ? 1 : 0));
      for (const [x, y] of s.pts) { const X = R10(x - ax), Y = R10(y - ay); o.push(X - cx, Y - cy); cx = X; cy = Y; }
    }
  };
  for (const e of b.out) {
    if (e.kind === "open") { o.push(e.rim ? 1 : 0); continue; }
    if (e.kind === "close") { o.push(2); continue; }
    if (e.kind === "f") { o.push(3, tok(e.fill), e.stroke === undefined ? -1 : e.stroke === "none" ? -2 : tok(e.stroke), e.op ? 1 : 0); subs(e.subs); continue; }
    if (e.kind === "s") { o.push(e.streak ? 6 : 4, tok(e.fill)); subs(e.subs); continue; }
    if (e.kind === "l") { o.push(5, tok(e.stroke), e.rank === "fine" ? 1 : 0); subs(e.subs); continue; }
    /* a path as an SVG drawing has it (the outsides' trees and bushes, outside/nature.js): its fill and stroke, the stroke's
       width and dashes in drawing units, and its opacity in hundredths */
    if (e.kind === "p") { o.push(7, e.fill ? tok(e.fill) : -2, e.stroke ? tok(e.stroke) : -2, e.stroke ? R10(e.sw ?? 1) : 0, Math.round((e.op ?? 1) * 100), (e.dash || []).length, ...(e.dash || []).map(R10)); subs(e.subs); continue; }
    throw new Error(`unknown paint kind ${e.kind}`);
  }
  const [x0, y0, x1, y1] = b.bounds;
  const g = [...b.grads].map(([id, q]) => [id, tok(`var(--${q.color})`), R10(q.x1 - ax), R10(q.y1 - ay), R10(q.x2 - ax), R10(q.y2 - ay)]);
  const out = { a: [R10(ax), R10(ay)], b: [R10(x0 - ax), R10(y0 - ay), R10(x1 - ax), R10(y1 - ay)], o };
  if (d.length) out.d = d;
  if (g.length) out.g = g;
  return out;
}
/* the paths of a packed list, counted: what the shape count of quarters-quick holds */
export function countPaths(b) { return b.out.filter((e) => e.kind !== "open" && e.kind !== "close").reduce((n, e) => n + e.subs.length, 0); }
