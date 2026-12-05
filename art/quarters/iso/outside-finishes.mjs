/* The outside's finishes (design batch D26): seven wall finishes, six roof finishes, eight trim colors, eight door colors
   and three porch lights, shown on one small house built from the kit (wave plan, answer 14: "the outside is yours to dress").

   A finish is an SVG <pattern> drawn in the plane's own units (a wall: u across, v down from the eaves, one unit = one floor
   square; a roof slope: u along the ridge, v down the slope, one unit = one square of slope). The pattern for each plane
   carries the unit square to the screen with the kit's projection, so a finish is never flat on the page: it lies on the face
   in every one of the four views, and u always runs to the right on screen. The tone of a face is an overlay (a little
   dark on the shaded side, a little light on the lit one), never another color. Every color is a var(...) token.
   Nothing here edits the kit; it follows finishes.mjs (the inside finishes) in its method. */

import { box, group, revolve, roofShell, P, rotVec, toneOf } from "./kit.mjs";
import { scene, nat, flatDrawing, lampGlow, windowGlow, render as libRender, N, fb, WIN } from "./outside-20-lib.mjs";
import { C } from "../kit.mjs";

/* ---- small writers --------------------------------------------------------------------------------- */
const n3 = (v) => String(Math.round(v * 1000) / 1000).replace(/^(-?)0\./, "$1.");
const R = (x, y, w, h) => `M${n3(x)} ${n3(y)}h${n3(w)}v${n3(h)}h${n3(-w)}z`;
function layers() {
  const a = [];
  const f = (fill, d, op) => { const l = a[a.length - 1]; if (l && l.k === "f" && l.c === fill && l.o === op) l.d += d; else a.push({ k: "f", c: fill, o: op, d }); };
  const s = (col, w, d, op) => { const l = a[a.length - 1]; if (l && l.k === "s" && l.c === col && l.w === w && l.o === op) l.d += d; else a.push({ k: "s", c: col, w, o: op, d }); };
  const out = () => a.map((l) => l.k === "f" ? `<path d="${l.d}" fill="${l.c}"${l.o ? ` fill-opacity="${l.o}"` : ""}/>` : `<path d="${l.d}" fill="none" stroke="${l.c}" stroke-width="${n3(l.w)}"${l.o ? ` stroke-opacity="${l.o}"` : ""}/>`).join("");
  return { f, s, out };
}
const rng = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const pick = (r, list) => list[Math.floor(r() * list.length) % list.length];

/* ---- the seven wall finishes (u across, v down, floor squares) ------------------------------------------ */
export const WALLS = [
  { id: "plank", name: "Plank", line: "Boards laid in rows, each lapping the one below.", tw: 2, th: 0.8, draw(L) {
    L.f(C("wood", 1), R(0, 0, 2, 0.8));
    const r = rng(3);
    for (let i = 0; i < 4; i++) {
      const y = i * 0.2, j = (r() * 1.4 + 0.3) % 2;
      if (i % 2) L.f(C("wood", 0), R(0, y, 2, 0.2), 0.35);
      L.f(C("wood", 0), R(0, y, 2, 0.022)); L.f(C("wood", 2), R(0, y + 0.155, 2, 0.045));
      L.f(C("woodDark", 2), R(j, y + 0.022, 0.018, 0.133), 0.8);
      L.s(C("wood", 2), 0.012, `M${n3(r() * 1.5)} ${n3(y + 0.08)}h${n3(0.4 + r() * 0.3)}`, 0.6);
    }
  } },
  { id: "shingle", name: "Shingle", line: "Small cedar shingles in staggered rows.", tw: 1.2, th: 0.72, draw(L) {
    L.f(C("woodDark", 1), R(0, 0, 1.2, 0.72));
    const r = rng(5), cols = [C("cork", 1), C("wood", 1), C("cork", 2), C("wood", 0)];
    for (let row = 0; row < 4; row++) {
      const y = row * 0.18, off = row % 2 ? 0.1 : 0;
      for (let i = -1; i < 6; i++) {
        const x = i * 0.2 + off, c = pick(r, cols), w = 0.19;
        L.f(c, R(x, y, w, 0.18)); L.f(C("woodDark", 2), R(x, y + 0.14, w, 0.04), 0.7); L.f(C("snow", 0), R(x, y, w, 0.015), 0.25);
      }
    }
  } },
  { id: "stone", name: "Stone", line: "Fieldstone in rough courses, mortared.", tw: 2.4, th: 1.1, draw(L) {
    L.f(C("stone", 2), R(0, 0, 2.4, 1.1));
    const r = rng(11), rows = [[0, 0.4], [0.4, 0.3], [0.7, 0.4]], tones = [C("stone", 1), C("stone", 0), C("stone", 1), C("cork", 2)];
    for (const [y, h] of rows) { let x = 0; while (x < 2.4 - 1e-6) { const w = Math.min(2.4 - x, 0.5 + r() * 0.5), c = pick(r, tones), g = 0.03; L.f(c, R(x + g, y + g, w - 2 * g, h - 2 * g)); L.f(C("stone", 0), R(x + g, y + g, w - 2 * g, 0.04), 0.7); L.f(C("stone", 2), R(x + g, y + h - g - 0.05, w - 2 * g, 0.05), 0.7); x += w; } }
  } },
  { id: "brick", name: "Brick", line: "Red brick in running bond.", tw: 0.64, th: 0.52, draw(L) {
    L.f(C("stone", 0), R(0, 0, 0.64, 0.52));
    const r = rng(7), cols = [C("brick", 1), C("brick", 1), C("brick", 0), C("brick", 2), C("clay", 1)];
    for (let row = 0; row < 4; row++) {
      const y = row * 0.13, off = row % 2 ? 0.16 : 0;
      for (let i = -1; i < 3; i++) { const x = i * 0.32 + off, c = pick(r, cols), g = 0.022; L.f(c, R(x + g / 2, y + g / 2, 0.32 - g, 0.13 - g)); L.f(C("brick", 2), R(x + g / 2, y + 0.095, 0.32 - g, 0.035), 0.6); }
    }
  } },
  { id: "stucco", name: "Stucco", line: "Smooth plaster, troweled by hand.", tw: 2, th: 1.6, draw(L) {
    L.f(C("plaster", 1), R(0, 0, 2, 1.6));
    const r = rng(13); let a = "", b = "";
    for (let i = 0; i < 26; i++) { const x = r() * 2, y = r() * 1.6, w = 0.14 + r() * 0.3; const q = R(x, y, w, 0.03 + r() * 0.03); if (i % 2) a += q; else b += q; }
    L.f(C("plaster", 0), a, 0.55); L.f(C("plaster", 2), b, 0.4);
    let s = ""; for (let i = 0; i < 4; i++) { const x = r() * 1.4, y = 0.2 + r() * 1.2; s += `M${n3(x)} ${n3(y)}q.22 -.1 .44 0`; }
    L.s(C("plaster", 2), 0.014, s, 0.6);
  } },
  { id: "log", name: "Log", line: "Round logs stacked, with the grain showing.", tw: 1.6, th: 0.6, draw(L) {
    L.f(C("woodDark", 2), R(0, 0, 1.6, 0.6));
    const r = rng(17);
    for (let i = 0; i < 2; i++) {
      const y = i * 0.3 + 0.015, h = 0.27;
      L.f(C("wood", 1), R(0, y, 1.6, h)); L.f(C("wood", 0), R(0, y + 0.02, 1.6, 0.07)); L.f(C("wood", 2), R(0, y + 0.18, 1.6, 0.09));
      let g = ""; for (let k = 0; k < 6; k++) g += `M${n3(r() * 1.3)} ${n3(y + 0.06 + r() * 0.15)}h${n3(0.25 + r() * 0.3)}`;
      L.s(C("woodDark", 1), 0.012, g, 0.7);
    }
  } },
  { id: "batten", name: "Board and batten", line: "Wide painted boards with narrow strips over the joints.", tw: 0.96, th: 1, draw(L) {
    L.f(C("olive", 1), R(0, 0, 0.96, 1));
    for (let i = 0; i < 3; i++) { const x = i * 0.32; L.f(C("olive", 0), R(x + 0.02, 0, 0.04, 1), 0.7); L.f(C("olive", 2), R(x + 0.26, 0, 0.04, 1), 0.7); L.f(C("olive", 0), R(x + 0.13, 0, 0.06, 1)); L.f(C("olive", 2), R(x + 0.185, 0, 0.012, 1)); }
  } },
];

/* ---- the six roof finishes (u along the ridge, v down the slope) ----------------------------------------- */
export const ROOFS = [
  { id: "shingle", name: "Shingle", line: "Shingles in staggered rows, dark and weathered.", tw: 1.2, th: 0.72, fascia: "woodDark", draw(L) {
    L.f(C("woodDark", 2), R(0, 0, 1.2, 0.72));
    const r = rng(21), cols = [C("woodDark", 1), C("woodDark", 0), C("woodDark", 1), C("leather", 1)];
    for (let row = 0; row < 4; row++) { const y = row * 0.18, off = row % 2 ? 0.1 : 0; for (let i = -1; i < 6; i++) { const x = i * 0.2 + off; L.f(pick(r, cols), R(x, y, 0.19, 0.17)); L.f(C("woodDark", 2), R(x, y + 0.13, 0.19, 0.04), 0.8); L.f(C("woodDark", 0), R(x, y, 0.19, 0.014), 0.6); } }
  } },
  { id: "slate", name: "Slate", line: "Cut slate in a running bond, blue-gray.", tw: 1.04, th: 0.8, fascia: "iron", draw(L) {
    L.f(C("iron", 2), R(0, 0, 1.04, 0.8));
    const r = rng(23), cols = [C("steel", 2), C("iron", 0), C("steel", 2), C("iron", 1)];
    for (let row = 0; row < 4; row++) { const y = row * 0.2, off = row % 2 ? 0.13 : 0; for (let i = -1; i < 5; i++) { const x = i * 0.26 + off; L.f(pick(r, cols), R(x + 0.01, y + 0.01, 0.24, 0.185)); L.f(C("steel", 0), R(x + 0.01, y + 0.01, 0.24, 0.018), 0.55); L.f(C("iron", 2), R(x + 0.01, y + 0.15, 0.24, 0.045), 0.7); } }
  } },
  { id: "tin", name: "Tin", line: "Standing seams of bright metal, running down the slope.", tw: 0.6, th: 1, fascia: "steel", draw(L) {
    L.f(C("steel", 1), R(0, 0, 0.6, 1));
    for (let i = 0; i < 2; i++) { const x = i * 0.3; L.f(C("steel", 0), R(x + 0.04, 0, 0.1, 1), 0.7); L.f(C("steel", 2), R(x + 0.2, 0, 0.1, 1), 0.55); L.f(C("steel", 2), R(x, 0, 0.035, 1)); L.f(C("steel", 0), R(x + 0.035, 0, 0.015, 1)); }
    L.f(C("steel", 2), R(0, 0.5, 0.6, 0.012), 0.5);
  } },
  { id: "thatch", name: "Thatch", line: "Thick bundled straw, trimmed at the eaves.", tw: 1.2, th: 0.9, fascia: "straw", draw(L) {
    L.f(C("straw", 1), R(0, 0, 1.2, 0.9));
    const r = rng(29);
    for (let row = 0; row < 3; row++) { const y = row * 0.3; L.f(C("straw", 2), R(0, y + 0.22, 1.2, 0.08), 0.55); L.f(C("straw", 0), R(0, y, 1.2, 0.05), 0.5); }
    let a = "", b = ""; for (let i = 0; i < 70; i++) { const x = r() * 1.2, y = r() * 0.9, l = 0.1 + r() * 0.16, t = (r() - 0.5) * 0.04; const q = `M${n3(x)} ${n3(y)}l${n3(t)} ${n3(l)}`; if (i % 3) a += q; else b += q; }
    L.s(C("straw", 2), 0.013, a, 0.8); L.s(C("straw", 0), 0.013, b, 0.9);
  } },
  { id: "tile", name: "Clay tile", line: "Curved clay tiles in rows, warm red.", tw: 1.2, th: 0.8, fascia: "clay", draw(L) {
    L.f(C("clay", 2), R(0, 0, 1.2, 0.8));
    const r = rng(31), cols = [C("clay", 1), C("clay", 1), C("copper", 1), C("clay", 0)];
    for (let row = 0; row < 3; row++) { const y = row * 0.27, off = row % 2 ? 0.15 : 0; for (let i = -1; i < 5; i++) { const x = i * 0.3 + off, w = 0.28, c = pick(r, cols); L.f(c, `M${n3(x + 0.01)} ${n3(y)}h${n3(w)}v${n3(0.2)}a${n3(w / 2)} .07 0 0 1 ${n3(-w)} 0z`); L.f(C("clay", 2), `M${n3(x + 0.01)} ${n3(y + 0.2)}a${n3(w / 2)} .07 0 0 0 ${n3(w)} 0v.03a${n3(w / 2)} .09 0 0 1 ${n3(-w)} 0z`, 0.9); L.f(C("clay", 0), R(x + 0.02, y, 0.05, 0.2), 0.6); } }
  } },
  { id: "sod", name: "Sod", line: "Turf and moss with a few small flowers.", tw: 1.2, th: 0.9, fascia: "woodDark", draw(L) {
    L.f(C("moss", 1), R(0, 0, 1.2, 0.9));
    const r = rng(37); let a = "", b = "", c = "";
    for (let i = 0; i < 60; i++) { const x = r() * 1.2, y = r() * 0.9, h = 0.05 + r() * 0.07; const q = `M${n3(x)} ${n3(y)}l${n3((r() - 0.5) * 0.04)} ${n3(-h)}`; if (i % 3 === 0) a += q; else if (i % 3 === 1) b += q; else c += q; }
    L.s(C("moss", 0), 0.014, a, 0.9); L.s(C("moss", 2), 0.014, b, 0.9); L.s(C("leaf", 0), 0.014, c, 0.8);
    let d = ""; for (let i = 0; i < 6; i++) d += `M${n3(r() * 1.2)} ${n3(r() * 0.9)}h.001`; L.s(C("marigold", 1), 0.045, d); L.f(C("moss", 2), R(0, 0.84, 1.2, 0.06), 0.35);
  } },
];

/* ---- trim and door colors: each a set of three tones from the kit's tokens, every one drawn on both pages ---- */
export const TRIMS = [
  { id: "cream", name: "Cream", mat: "cream" }, { id: "white", name: "White", mat: "snow" }, { id: "charcoal", name: "Charcoal", mat: "lacquer" },
  { id: "pine", name: "Pine green", mat: "pine" }, { id: "blue", name: "Blue", mat: "blue" }, { id: "red", name: "Barn red", mat: "red" },
  { id: "gold", name: "Gold", mat: "gold" }, { id: "olive", name: "Olive", mat: "olive" },
];
export const DOORS = [
  { id: "red", name: "Red", mat: "red" }, { id: "blue", name: "Blue", mat: "blue" }, { id: "green", name: "Green", mat: "pine" }, { id: "yellow", name: "Yellow", mat: "marigold" },
  { id: "black", name: "Black", mat: "lacquer" }, { id: "rose", name: "Rose", mat: "rose" }, { id: "teal", name: "Teal", mat: "water" }, { id: "orange", name: "Orange", mat: "pumpkin" },
];
export const PORCH_LIGHTS = [
  { id: "lantern", name: "Hanging lantern", line: "A cage of iron and glass on a short arm." },
  { id: "sconce", name: "Wall sconce", line: "A small glass lamp close to the wall." },
  { id: "globe", name: "Barn light", line: "A bulb under a round iron shade on a neck." },
];

/* ---- patterns on planes ---------------------------------------------------------------------------------- */
const HI = "var(--vb-snow-hi)", LO = "var(--vb-hole)";
function registry(view, S, W, D) {
  const origin = { W, D, ox: 0, oy: 0 }, pj = (p) => P(p[0], p[1], p[2], view, S, origin), content = new Map(), pats = new Map();
  const m = (p0, u, v) => { const o = pj(p0), a = pj([p0[0] + u[0], p0[1] + u[1], p0[2] + u[2]]), b = pj([p0[0] + v[0], p0[1] + v[1], p0[2] + v[2]]); return [a[0] - o[0], a[1] - o[1], b[0] - o[0], b[1] - o[1], o[0], o[1]]; };
  /* the three fills of a plane: kind "wall" or "roof", the finish, the plane's origin and unit vectors in the world */
  function fills(kind, fin, p0, u, v) {
    let mx = m(p0, u, v); if (mx[0] < 0) mx = m(p0, u.map((q) => -q), v);
    const key = `${kind}${fin.id}`, id = `${kind[0]}${fin.id.slice(0, 3)}`, out = [];
    if (!content.has(key)) { const L = layers(); fin.draw(L); content.set(key, { id, fin, body: L.out() }); }
    [0, 1, 2].forEach((t) => {
      const pid = `${id}${t}_${mx.map((q) => Math.round(q * 10)).join("_")}`.replace(/-/g, "m");
      if (!pats.has(pid)) pats.set(pid, { pid, key, t, mx });
      out.push(`url(#${pid})`);
    });
    return out;
  }
  function defs() {
    let s = ""; for (const c of content.values()) s += `<g id="${c.id}">${c.body}</g>`;
    for (const p of pats.values()) { const c = content.get(p.key), F = c.fin; s += `<pattern id="${p.pid}" width="${n3(F.tw)}" height="${n3(F.th)}" patternUnits="userSpaceOnUse" patternTransform="matrix(${p.mx.map(n3).join(" ")})"><use href="#${c.id}"/>${p.t === 2 ? `<rect width="${n3(F.tw)}" height="${n3(F.th)}" fill="${LO}" fill-opacity=".22"/>` : p.t === 0 ? `<rect width="${n3(F.tw)}" height="${n3(F.th)}" fill="${HI}" fill-opacity=".14"/>` : ""}</pattern>`; }
    return `<defs>${s}</defs>`;
  }
  return { fills, defs };
}
const leavesOf = (s, out = []) => { if (s.items) s.items.forEach((i) => leavesOf(i, out)); else out.push(s); return out; };
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], norm = (a) => { const l = Math.hypot(...a) || 1; return a.map((q) => q / l); };
const WALL_TOP = 1.9;
/* lay the finishes on a built scene: every leaf tagged fin "wall" (sides), "roof" (slopes and triangles) */
function dress(sc, view, S, wall, roof) {
  const reg = registry(view, S, sc.W, sc.D);
  for (const l of sc.solids.flatMap((s) => leavesOf(s))) {
    if (!l.fin || !l.polys) continue;
    for (const p of l.polys) {
      if (l.fin === "wall" && p.n[2] === 0 || (l.fin === "roof" && p.pts.length === 3 && p.n[2] === 0)) {
        const nm = norm(p.n), u = norm(cross([0, 0, 1], nm)), pu = p.pts.map((q) => q[0] * u[0] + q[1] * u[1]), i0 = pu.indexOf(Math.min(...pu)), o = [p.pts[i0][0], p.pts[i0][1], WALL_TOP];
        p.mat = reg.fills("wall", wall, o, u, [0, 0, -1]); delete p.lines; delete p.lineMat;
      } else if (l.fin === "roof" && p.n[2] > 0.2 && p.pts.length === 4) {
        const nm = norm(p.n); let e = null;
        for (let i = 0; i < 4; i++) { const a = p.pts[i], b = p.pts[(i + 1) % 4]; if (Math.abs(a[2] - b[2]) < 1e-6 && Math.hypot(a[0] - b[0], a[1] - b[1]) > 0.2) { e = norm(sub(b, a)); break; } }
        if (!e) continue;
        let v = norm(cross(nm, e)); if (v[2] > 0) v = v.map((q) => -q);
        const hi = p.pts.reduce((a, q) => (q[2] > a[2] ? q : a), p.pts[0]), pe = p.pts.map((q) => q[0] * e[0] + q[1] * e[1]), o = p.pts.filter((q) => Math.abs(q[2] - hi[2]) < 1e-6).reduce((a, q) => (q[0] * e[0] + q[1] * e[1] < a[0] * e[0] + a[1] * e[1] ? q : a));
        void pe; p.mat = reg.fills("roof", roof, o, e, v); delete p.lines; delete p.lineMat;
      }
    }
  }
  return reg.defs();
}
const tag = (leaf, fin) => { leaf.fin = fin; return leaf; };

/* ---- the house ------------------------------------------------------------------------------------------ */
export const W = 8, D = 6.4, NAME = "Cottage";
const HX0 = 1.6, HX1 = 5.6, HY0 = 1.0, HY1 = 3.6, DOORX = 3.6;
const tm = (id) => TRIMS.find((t) => t.id === id) || TRIMS[0], dr = (id) => DOORS.find((t) => t.id === id) || DOORS[0];
function porchLight(sc, style, ax) {
  const gl = sc.o.night ? "lit" : "glass", y = HY1, out = [];
  const K = 1.45, zc = (z) => 1.5 + (z - 1.5) * K, S = (a0, a1, z0, z1, u0, u1, mat, id) => fb("S", y, ax + a0 * K, ax + a1 * K, zc(z0), zc(z1), u0 * K, u1 * K, mat, { id: `pl-${id}` });
  if (style === "lantern") {
    out.push(S(-0.05, 0.05, 1.3, 1.72, 0, 0.03, "iron", "plate"), S(-0.018, 0.018, 1.66, 1.7, 0.03, 0.26, "iron", "arm"), S(-0.012, 0.012, 1.56, 1.66, 0.22, 0.25, "iron", "hang"));
    out.push(S(-0.07, 0.07, 1.5, 1.56, 0.15, 0.3, "iron", "cap"), S(-0.045, 0.045, 1.56, 1.6, 0.18, 0.27, "iron", "pt"), S(-0.055, 0.055, 1.32, 1.5, 0.16, 0.29, gl, "glass"), S(-0.07, 0.07, 1.28, 1.32, 0.15, 0.3, "iron", "base"));
    for (const [a, u] of [[-0.055, 0.16], [0.055, 0.16], [-0.055, 0.29], [0.055, 0.29]]) out.push(S(a - 0.008, a + 0.008, 1.32, 1.5, u - 0.008, u + 0.008, "iron", `bar${a}${u}`));
    (sc.lamps ||= []).push({ x: ax, y: y + 0.23, z: 1.42, floorZ: 0.12, pool: 1.5 });
  } else if (style === "sconce") {
    out.push(S(-0.07, 0.07, 1.3, 1.52, 0, 0.035, "iron", "plate"), S(-0.05, 0.05, 1.34, 1.48, 0.035, 0.15, gl, "glass"), S(-0.065, 0.065, 1.48, 1.53, 0.035, 0.17, "iron", "cap"), S(-0.065, 0.065, 1.29, 1.34, 0.035, 0.17, "iron", "base"));
    (sc.lamps ||= []).push({ x: ax, y: y + 0.14, z: 1.41, floorZ: 0.12, pool: 1.2 });
  } else {
    out.push(S(-0.05, 0.05, 1.45, 1.75, 0, 0.03, "iron", "plate"), S(-0.02, 0.02, 1.48, 1.54, 0.03, 0.3, "iron", "arm"), S(-0.02, 0.02, 1.54, 1.7, 0.03, 0.06, "iron", "neck"));
    const cx = ax, cy = y + 0.3 * K, sp = (pr) => pr.map(([r, h]) => [r * K, h * K]);
    out.push(revolve(cx, cy, zc(1.42), sp([[0, 0.12], [0.07, 0.115], [0.14, 0.07], [0.17, 0.0]]), "iron", { n: 10, id: "pl-shade" }), revolve(cx, cy, zc(1.34), sp([[0.0, 0.0], [0.04, 0.02], [0.06, 0.06], [0.04, 0.1], [0.0, 0.1]]), gl, { n: 8, id: "pl-bulb" }));
    out.push(S(-0.012, 0.012, 1.42, 1.54, 0.28, 0.31, "iron", "stem"));
    (sc.lamps ||= []).push({ x: ax, y: cy + 0.1, z: 1.4, floorZ: 0.12, pool: 1.7 });
  }
  return group(out, { id: "porchlight" });
}
function windowOf(sc, face, c, a0, a1, z0, z1, trim, id) {
  const f = 0.07, out = [], tmat = tm(trim).mat, gl = sc.o.night ? "lit" : WIN, mid = (a0 + a1) / 2;
  out.push(fb(face, c, a0, a1, z0, z1, 0, 0.03, gl, { id: id + "g" }), fb(face, c, a0 - f, a0, z0 - f, z1 + f, 0, 0.07, tmat, { id: id + "l" }), fb(face, c, a1, a1 + f, z0 - f, z1 + f, 0, 0.07, tmat, { id: id + "r" }), fb(face, c, a0, a1, z1, z1 + f, 0, 0.07, tmat, { id: id + "t" }), fb(face, c, a0, a1, z0 - f, z0, 0, 0.07, tmat, { id: id + "b" }), fb(face, c, mid - 0.02, mid + 0.02, z0, z1, 0, 0.06, tmat, { id: id + "m" }), fb(face, c, a0 - 0.1, a1 + f + 0.04, z0 - f - 0.05, z0 - f, 0, 0.16, tmat, { id: id + "s" }));
  return group(out, { id });
}

/* o: { wall, roof, trim, door, light: porch light style, night } */
export function buildHouse(o = {}) {
  const wall = WALLS.find((w) => w.id === (o.wall || "plank")) || WALLS[0], roof = ROOFS.find((r) => r.id === (o.roof || "shingle")) || ROOFS[0];
  const trim = o.trim || "cream", door = dr(o.door || "red"), night = !!o.night, tmat = tm(trim).mat;
  const sc = scene(W, D, { night, season: "summer" });
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, "grass", { id: "lawn" }));
  sc.houseSpec = { wall: wall.id, roof: roof.id, trim, door: door.id, light: o.light || "lantern" };
  const w = HX1 - HX0, d = HY1 - HY0, H = WALL_TOP;
  sc.solids.push(tag(box(HX0, HY0, 0, w, d, H, "plaster", { id: "walls" }), "wall"));
  // the corner boards, and a base course of the stone
  for (const [x, y] of [[HX0 - 0.03, HY0 - 0.03], [HX1 - 0.05, HY0 - 0.03], [HX0 - 0.03, HY1 - 0.05], [HX1 - 0.05, HY1 - 0.05]]) sc.solids.push(box(x, y, 0, 0.08, 0.08, H, tmat, { id: `cb${x}${y}` }));
  sc.solids.push(box(HX0 - 0.03, HY0 - 0.03, 0, w + 0.06, d + 0.06, 0.14, "stone", { id: "plinth" }));
  // the roof: a gable with the ridge along x, an overhang and a fascia in the trim's color
  const ov = 0.34, rf = roofShell(HX0 - ov, HY0 - ov, H, w + 2 * ov, d + 2 * ov, 0.95, "plaster", { axis: "x", ov, t: roof.id === "thatch" ? 0.2 : 0.12, gableMat: "plaster", fascia: roof.id === "thatch" ? "straw" : tmat, id: "roof" });
  rf.id = "roof"; sc.solids.push(tag(rf, "roof"));
  // the chimney, on the back slope, with a stone cap
  sc.solids.push(box(HX1 - 1.0, HY0 + 0.25, H + 0.2, 0.42, 0.42, 1.05, "brick", { courses: [H + 0.5, H + 0.8, H + 1.1], id: "chim" }), box(HX1 - 1.06, HY0 + 0.19, H + 1.25, 0.54, 0.54, 0.08, "stone", { id: "chimcap" }));
  // the door, its frame, a porch with two steps, posts and a roof
  const dw = 0.8, dh = 1.5, dx0 = DOORX - dw / 2, dmat = door.mat;
  sc.solids.push(box(dx0 - 0.08, HY1, 0, 0.08, 0.08, dh + 0.08, tmat, { id: "df-l" }), box(dx0 + dw, HY1, 0, 0.08, 0.08, dh + 0.08, tmat, { id: "df-r" }), box(dx0 - 0.08, HY1, dh, dw + 0.16, 0.08, 0.08, tmat, { id: "df-t" }));
  sc.solids.push(box(dx0, HY1, 0.12, dw, 0.04, dh - 0.12, dmat, { id: "door" }));
  for (const [pz, ph] of [[0.24, 0.5], [0.84, 0.5]]) sc.solids.push(box(dx0 + 0.12, HY1 + 0.04, pz + 0.12, dw - 0.24, 0.02, ph - 0.1, dmat, { id: `dp${pz}` }));
  sc.solids.push(box(dx0 + dw - 0.14, HY1 + 0.04, 0.78, 0.05, 0.05, 0.05, "brass", { id: "knob" }));
  sc.solids.push(box(dx0 - 0.9, HY1, 0, dw + 1.8, 0.9, 0.12, "stone", { id: "porch" }), box(dx0 - 0.1, HY1 + 0.9, 0, dw + 0.2, 0.28, 0.06, "stone", { id: "step1" }));
  // a small hood over the door on two brackets: the porch stays open so the light beside the door shows
  for (const bx of [dx0 - 0.12, dx0 + dw + 0.04]) sc.solids.push(box(bx, HY1, 1.36, 0.08, 0.4, 0.05, "iron", { id: `br${bx}` }));
  const pr = box(dx0 - 0.25, HY1 - 0.02, 1.62, dw + 0.5, 0.55, 0.06, "plaster", { id: "proof" }); tag(pr, "roof"); sc.solids.push(pr);
  // windows: two on the front, one on the east side
  const win = (face, c, a0, a1, id) => windowOf(sc, face, c, a0, a1, 0.78, 1.5, trim, id);
  sc.solids.push(win("S", HY1, 1.75, 2.4, "w1"), win("S", HY1, 4.5, 5.2, "w2"), win("E", HX1, 1.7, 2.4, "w3"));
  for (const [x, y] of [[2.1, HY1 + 0.5], [4.85, HY1 + 0.5]]) windowGlow(sc, x, y, 0.9, 0);
  windowGlow(sc, HX1 + 0.6, 2.05, 0.9, 0);
  // the porch light beside the door
  sc.solids.push(porchLight(sc, o.light || "lantern", dx0 - 0.4));
  if (night) lampGlow(sc);
  // the yard: stepping stones to the door, bushes, flowers, a tree
  nat(sc, N.steppingStones, DOORX, 5.0, 1, { seed: 2, axis: "y", len: 1.5 }, 0.1);
  for (const [x, y, s] of [[1.2, 3.9, 3], [6.3, 3.95, 4]]) nat(sc, N.bush, x, y, 1.15, { seed: s }, 0.7);
  nat(sc, N.flowers, 2.6, 4.3, 1.1, { color: "rose", seed: 5 }, 0.4); nat(sc, N.flowers, 4.9, 4.4, 1.1, { color: "marigold", seed: 6 }, 0.4);
  nat(sc, N.broadleaf, 0.9, 1.3, 1.15, { seed: 3 }, 2.6);
  sc.places.door = { x: DOORX, y: HY1, w: dw, h: dh }; sc.places.roof = [3.6, 2.3, H + 0.95]; sc.places.light = { x: dx0 - 0.4, y: HY1, z: 1.42, style: o.light || "lantern" };
  return sc;
}
/* draw the house: the kit's render with the finishes laid on and their defs put in */
export function renderHouse(sc, view = 0, S = 32) {
  const sp = sc.houseSpec, defs = dress(sc, view, S, WALLS.find((w) => w.id === sp.wall), ROOFS.find((r) => r.id === sp.roof));
  const r = libRender(sc, { view, S });
  const svg = r.svg.replace(/(<svg[^>]*>)/, `$1${defs}`);
  return { ...r, svg, body: svg, bytes: Buffer.byteLength(svg), defs };
}
export const draw = (o = {}, view = 0, S = 32) => { const sc = buildHouse(o); return renderHouse(sc, view, S); };
