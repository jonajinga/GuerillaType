/* The kit's render() (src/assets/js/quarters/iso/art/kit.js), ported to paint a scene straight onto a 2D canvas: the same
   faces in the same order, the same tones, merges, stroke weights and shades, with the outline and rim filters done by
   compositing layers. No SVG text is made and no image is decoded. A prototype for the world's canvas spike
   (plans/world.md, "Phase 1 in detail"); render() stays the reference, and the shading helpers below are copied from it
   unchanged, since the kit does not export them. */

import { tones } from "/src/assets/js/quarters/art/kit.js";
import { P, rot, rotVec, toneOf, order, familyOf, matName, QM, GLASS_OPACITY, lineWeights, area2, r1 } from "/src/assets/js/quarters/iso/art/kit.js";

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
    if (Math.min(side(0, 1), side(1, 2)) < 12) return;
    const pairs = side(0, 1) >= side(1, 2) ? [[0, 1], [3, 2]] : [[1, 2], [0, 3]];
    const mid = ([i, j]) => (q[i][0] + q[j][0] + q[i][1] + q[j][1]) / 2;
    const [e, f] = mid(pairs[0]) <= mid(pairs[1]) ? pairs : [pairs[1], pairs[0]];
    const L = (g, h) => [q[e[0]][0] + (q[e[1]][0] - q[e[0]][0]) * g + (q[f[0]][0] - q[e[0]][0] + (q[f[1]][0] - q[f[0]][0] - q[e[1]][0] + q[e[0]][0]) * g) * h,
      q[e[0]][1] + (q[e[1]][1] - q[e[0]][1]) * g + (q[f[0]][1] - q[e[0]][1] + (q[f[1]][1] - q[f[0]][1] - q[e[1]][1] + q[e[0]][1]) * g) * h];
    const pts = slant ? [L(0.18, 0.04), L(0.3, 0.04), L(0.12, 0.96), L(0.0 + 0.02, 0.96)] : [L(0.12, 0.12), L(0.88, 0.12), L(0.88, 0.12 + wd), L(0.12, 0.12 + wd)];
    push({ subs: [sub(pts, true)], fill, kind: "s" });
    if (slant) push({ subs: [sub([L(0.36, 0.04), L(0.4, 0.04), L(0.3, 0.96), L(0.26, 0.96)], true)], fill, kind: "s" });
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
    if ((fam === "metal" || fam === "glass") && S >= 40 && rx >= 10 && yb - yt >= 8) {
      const a = r1(x0 - rx * 0.62), b = r1(x0 - rx * (fam === "glass" ? 0.5 : 0.42)), k = (x) => r1(ry * Math.sqrt(Math.max(0, 1 - ((x - x0) / rx) ** 2)));
      push({ subs: [{ d: `M${a} ${r1(yt + k(a) + 1)}H${b}V${r1(yb + k(b) - 1)}H${a}Z` }], fill: fam === "glass" ? "var(--q-glass-streak)" : QM[matName(c.mat)].shine === "warm" ? "var(--q-shine-warm)" : "var(--q-shine-cool)", kind: "s" });
    }
  };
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
    if (cand.length && S >= 40) { const ar = (p) => { const q = p.pts.map((v) => pj(...v)); return area2(q); }; cand.sort((a, b) => ar(b[0]) - ar(a[0])); streak(...cand[0]); }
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
    if (last && (e.kind === "f" || e.kind === "s") && last.kind === e.kind && e.fill === last.fill && e.stroke === last.stroke && e.op === last.op) last.subs = last.subs.concat(e.subs);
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
/* color(s) turns a paint (var(), a color) into a CSS color; it returns null for what it cannot read */
/* into: { canvas, dx, dy } paints onto a shared sheet at that place (device pixels), with the stroke ring only */
export function paint(b, { dpr = 1, color, ring = { k: 2, dirs: 8, mode: "stroke" }, soft = true, into = null }) {
  const pw = Math.max(1, Math.ceil(b.w * dpr)), ph = Math.max(1, Math.ceil(b.h * dpr));
  const odx = into ? into.dx : 0, ody = into ? into.dy : 0;
  /* a canvas in memory (willReadFrequently keeps it off the GPU): making it a bitmap then costs no flush of the GPU, which
     for one canvas a picture cost more than painting it */
  const target = into ? into.canvas : new OffscreenCanvas(pw, ph), tx = into ? into.x : target.getContext("2d", { willReadFrequently: soft });
  const line = color("var(--vb-line)"), rimColor = color("var(--q-rim)");
  const rimShows = rimColor && !/,\s*0\)\s*$/.test(rimColor.replace(/\s/g, "")) && rimColor !== "transparent";
  const stack = [{ c: target, x: tx, rim: false }];
  /* k: the picture's points are in units k times smaller than CSS pixels (a baked list, drawn at S = 32, painted at another
     zoom); the line weights stay in CSS pixels, as render()'s do */
  const k = b.k || 1;
  const setT = (x) => { x.setTransform(dpr * k, 0, 0, dpr * k, -b.vx * dpr + odx, -b.vy * dpr + ody); x.lineJoin = "round"; };
  setT(tx);
  let unknown = 0;
  const paintOf = (s, e = null) => {
    const m = /^url\(#([^)]+)\)$/.exec(s);
    if (m) {
      if (b.patterns && b.patterns.has(m[1])) return b.patterns.get(m[1]);
      if (b.bbox && b.bbox.has(m[1]) && e) { // a gradient over the path's own box (objectBoundingBox), top to bottom
        let y0 = Infinity, y1 = -Infinity; for (const q of e.subs) for (const pt of q.pts || []) { y0 = Math.min(y0, pt[1]); y1 = Math.max(y1, pt[1]); }
        const [c0, c1] = b.bbox.get(m[1]), g = tx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, c0); g.addColorStop(1, c1); return g;
      }
      const g = b.grads.get(m[1]);
      if (!g) { unknown++; return "transparent"; }
      const key = `${b.gns || ""}${m[1]}|${dpr}`;
      let cg = gradCache.get(key);
      if (!cg) { const c = color(`var(--${g.color})`); cg = tx.createLinearGradient(g.x1, g.y1, g.x2, g.y2); cg.addColorStop(0, c); cg.addColorStop(1, transparentOf(c)); gradCache.set(key, cg); }
      return cg;
    }
    const c = color(s);
    if (c == null) { unknown++; return "transparent"; }
    return c;
  };
  const pathOf = (subs) => {
    const p = new Path2D();
    for (const s of subs) {
      if (s.d) { p.addPath(new Path2D(s.d), s.m); continue; }
      const q = s.pts; p.moveTo(q[0][0], q[0][1]);
      for (let i = 1; i < q.length; i++) p.lineTo(q[i][0], q[i][1]);
      if (s.close) p.closePath();
    }
    return p;
  };
  /* feMorphology dilates by a square: dirs 0 takes the eight neighbors of a square, the others a circle of that many points */
  const W8 = ring.dirs ? Array.from({ length: ring.dirs }, (_, i) => [Math.cos((i / ring.dirs) * 2 * Math.PI), Math.sin((i / ring.dirs) * 2 * Math.PI)])
    : [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  /* ring "stroke": no layers. The outline filter grows a group's shape (and the outlines of the groups inside it) by the
     ring's width; here each opaque path of the group is drawn first in the line's color, widened by the ring once for this
     group and once more for each group it sits in below this one, under the group's own drawing. Translucent paints (the
     casts, the glass) are left out, as the filter's alpha cut leaves them out. */
  const strokeRing = ring.mode === "stroke" || !!into;
  if (strokeRing) {
    const opaque = (c) => typeof c === "string" && c !== "transparent" && !/^rgba\([^)]*,\s*(0?\.\d+|0)\s*\)$/.test(c) && !/^url/.test(c);
    const solidUrl = (c) => { const m = /^url\(#([^)]+)\)$/.exec(c || ""); return !!m && (!!(b.patterns && b.patterns.has(m[1])) || !!(b.bbox && b.bbox.has(m[1]))); };
    const depth = []; let d = 0;
    for (const e of b.out) { if (e.kind === "open") d++; depth.push(d); if (e.kind === "close") d--; }
    for (let i = 0; i < b.out.length; i++) {
      const e = b.out[i];
      if (e.kind !== "open") continue;
      if (e.rim && rimShows) unknown++; // the rim needs a layer: such a picture is drawn as SVG
      const g = depth[i], pre = [];
      for (let j = i + 1; j < b.out.length && depth[j] >= g; j++) {
        const f = b.out[j];
        if (f.kind === "close" && depth[j] === g) break;
        if (f.kind === "open" || f.kind === "close") continue;
        const k = depth[j] - g + 1, grow = 2 * ring.k * b.weights.ring * k;
        if (f.kind === "l") { if (f.rank === "fine" && !b.weights.fine) continue; pre.push([f, null, (f.rank === "fine" ? b.weights.fine : b.weights.inner) + grow]); continue; }
        const fc = color(f.fill), st = f.kind === "f" ? (f.stroke === undefined ? "line" : f.stroke) : "none";
        const fillOpaque = !f.op && (opaque(fc) || solidUrl(f.fill)), strokeW = st !== "none" && (st === "line" || opaque(color(st))) ? b.weights.inner : 0;
        if (fillOpaque) pre.push([f, true, strokeW + grow]); else if (strokeW) pre.push([f, null, strokeW + grow]);
      }
      e.pre = pre;
    }
  }
  const pathCache = new Map();
  const pathOfE = (e) => { let p = pathCache.get(e); if (!p) { p = pathOf(e.subs); pathCache.set(e, p); } return p; };
  for (const e of b.out) {
    const top = stack[stack.length - 1], x = top.x;
    if (strokeRing && (e.kind === "open" || e.kind === "close")) {
      if (e.kind === "open" && e.pre && e.pre.length) {
        x.fillStyle = line; x.strokeStyle = line;
        for (const [f, fill, wdt] of e.pre) { const p = pathOfE(f); if (fill) x.fill(p); x.lineWidth = wdt / k; x.stroke(p); }
      }
      continue;
    }
    if (e.kind === "open") {
      const c = layerAt(stack.length * 2, pw, ph);
      c.x.setTransform(1, 0, 0, 1, 0, 0); c.x.clearRect(0, 0, pw, ph); setT(c.x);
      stack.push({ c, x: c.x, rim: !!e.rim });
      continue;
    }
    if (e.kind === "close") {
      const lay = stack.pop(), parent = stack[stack.length - 1];
      lay.x.setTransform(1, 0, 0, 1, 0, 0);
      if (lay.rim && rimShows) { // the qrim filter: the top-left edge inside the shape, in the rim's color, over the shape
        const r = layerAt(stack.length * 2 + 3, pw, ph), rx = r.x, d = b.weights.rim * dpr;
        rx.setTransform(1, 0, 0, 1, 0, 0); rx.clearRect(0, 0, pw, ph); rx.globalCompositeOperation = "source-over";
        rx.drawImage(lay.c, 0, 0, pw, ph, 0, 0, pw, ph); rx.globalCompositeOperation = "destination-out"; rx.drawImage(lay.c, 0, 0, pw, ph, d, d, pw, ph);
        rx.globalCompositeOperation = "source-in"; rx.fillStyle = rimColor; rx.fillRect(0, 0, pw, ph); rx.globalCompositeOperation = "source-over";
        lay.x.drawImage(r, 0, 0, pw, ph, 0, 0, pw, ph);
      }
      /* the qol filter: the group's shape grown by the ring's width in the line's color, under the group */
      const o2 = layerAt(stack.length * 2 + 1, pw, ph), ox = o2.x, rr = ring.k * b.weights.ring * dpr;
      ox.setTransform(1, 0, 0, 1, 0, 0); ox.clearRect(0, 0, pw, ph); ox.globalCompositeOperation = "source-over";
      if (rr > 0) for (const [cx, cy] of W8) ox.drawImage(lay.c, 0, 0, pw, ph, cx * rr, cy * rr, pw, ph);
      else ox.drawImage(lay.c, 0, 0, pw, ph, 0, 0, pw, ph);
      ox.globalCompositeOperation = "source-in"; ox.fillStyle = line; ox.fillRect(0, 0, pw, ph);
      ox.globalCompositeOperation = "source-over"; ox.drawImage(lay.c, 0, 0, pw, ph, 0, 0, pw, ph);
      const px = parent.x; px.save(); px.setTransform(1, 0, 0, 1, 0, 0); px.drawImage(o2, 0, 0, pw, ph, 0, 0, pw, ph); px.restore();
      continue;
    }
    const p = pathOfE(e);
    if (e.kind === "f") {
      x.fillStyle = paintOf(e.fill, e); if (e.op) x.globalAlpha = e.op; x.fill(p); x.globalAlpha = 1;
      const st = e.stroke === undefined ? line : e.stroke;
      if (st !== "none") { x.strokeStyle = paintOf(st); x.lineWidth = b.weights.inner / k; x.stroke(p); }
    } else if (e.kind === "s") { x.fillStyle = paintOf(e.fill, e); x.fill(p); }
    else if (e.kind === "l") {
      if (e.rank === "fine" && !b.weights.fine) continue;
      x.strokeStyle = paintOf(e.stroke); x.lineWidth = (e.rank === "fine" ? b.weights.fine : b.weights.inner) / k; x.stroke(p);
    }
  }
  return { canvas: target, unknown };
}
function transparentOf(c) {
  const m = /^rgba?\(([^)]+)\)$/.exec(c);
  if (m) { const v = m[1].split(",").map((s) => s.trim()); return `rgba(${v[0]},${v[1]},${v[2]},0)`; }
  const h = /^#([0-9a-f]{3,8})$/i.exec(c);
  if (h) { let s = h[1]; if (s.length <= 4) s = [...s].map((k) => k + k).join(""); return `rgba(${parseInt(s.slice(0, 2), 16)},${parseInt(s.slice(2, 4), 16)},${parseInt(s.slice(4, 6), 16)},0)`; }
  return "rgba(0,0,0,0)";
}
