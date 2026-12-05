/* The pets' beds, homes, bowls and ball in the isometric kit, and the drawing of a pet in its place (design batch D14).
   Every solid is the kit's own (box, cyl, revolve, slope, gableRoof) in the kit's material variables; a bed's cloth is
   the variables --bf, --bf-hi and --bf-lo, which a fabric (a solid color, or a print laid over the pad) sets.
   A home with walls (the tank, the terrarium, the pen) is drawn in two layers, the back walls and everything inside, then the
   pet, then the front walls (glass at 30 percent, the pen's boards), so the pet is seen through the glass. */
import { box, cyl, revolve, group, place, render as kitRender, rotVec, rot, P, COS } from "../kit.mjs";
import { leafOf, rotZ, move } from "../hero.mjs";
import { draw, bboxOf, mix, BANDS, K_DOG } from "./lib.mjs";
import { getPose } from "./index.mjs";
import { COATS } from "./coats.mjs";
import { style as coatStyle } from "./lib.mjs";

const V = (n) => `var(--vb-${n})`, tri = (n) => [V(n + "-hi"), V(n), V(n + "-lo")];
export const FAB = ["var(--bf-hi)", "var(--bf)", "var(--bf-lo)"], FAB2 = ["var(--bg-hi)", "var(--bg)", "var(--bg-lo)"];
const INK = "#1d1c1a", PAPER = "#f4f1ea";
/* the fabrics: the twelve solid colors of the bandanas, and the eight prints (a ground and a small pattern) */
export const SOLIDS = BANDS.map(([id, name, c]) => ({ id, name, c }));
export const PRINTS = [
  { id: "woodland", name: "Woodland", c: "#7C8A4E", pat: (c) => `<rect width="10" height="10" fill="${c}"/><path d="M1,2Q4,0 6,3Q3,5 1,2ZM6,7Q8,5 10,7Q8,9 6,7Z" fill="var(--pr-a)"/><path d="M3,8Q5,6 7,9" fill="none" stroke="var(--pr-b)" stroke-width="0.8"/>`, a: "#4F5A2A", b: "#A9B26E" },
  { id: "tiger", name: "Tiger stripes", c: "#D08A2C", pat: (c) => `<rect width="10" height="10" fill="${c}"/><path d="M0,2Q3,3 5,1T10,2M0,7Q3,8 5,6T10,7" fill="none" stroke="var(--pr-a)" stroke-width="1.6"/>`, a: "#2b2a28", b: "#fff" },
  { id: "stars", name: "Star field", c: "#1E3264", pat: (c) => `<rect width="10" height="10" fill="${c}"/><path d="M3,1L3.7,2.6L5.4,2.7L4.1,3.8L4.5,5.4L3,4.5L1.5,5.4L1.9,3.8L0.6,2.7L2.3,2.6ZM8,6L8.4,7L9.4,7.1L8.6,7.8L8.9,8.8L8,8.2L7.1,8.8L7.4,7.8L6.6,7.1L7.6,7Z" fill="var(--pr-a)"/>`, a: "#F0CD4A", b: "#fff" },
  { id: "ticking", name: "Ticking stripes", c: "#EFE6D2", pat: (c) => `<rect width="10" height="10" fill="${c}"/><rect x="1" width="2.4" height="10" fill="var(--pr-a)"/><rect x="6" width="1" height="10" fill="var(--pr-a)"/>`, a: "#2F5C9A", b: "#fff" },
  { id: "gingham", name: "Gingham", c: "#F2EEE4", pat: (c) => `<rect width="10" height="10" fill="${c}"/><rect width="5" height="10" fill="var(--pr-b)"/><rect width="10" height="5" fill="var(--pr-b)"/><rect width="5" height="5" fill="var(--pr-a)"/>`, a: "#1F8585", b: "#8FC2C2" },
  { id: "paws", name: "Paw prints", c: "#E9DCC0", pat: (c) => `<rect width="10" height="10" fill="${c}"/><g fill="var(--pr-a)"><ellipse cx="3" cy="6.4" rx="1.8" ry="1.5"/><circle cx="1.2" cy="4.2" r="0.8"/><circle cx="2.6" cy="3.5" r="0.8"/><circle cx="4.2" cy="3.7" r="0.8"/><circle cx="5" cy="5" r="0.7"/><ellipse cx="8" cy="1.4" rx="1.4" ry="1.1"/></g>`, a: "#7A4E2D", b: "#fff" },
  { id: "bananas", name: "Banana print", c: "#3E8E4F", pat: (c) => `<rect width="10" height="10" fill="${c}"/><path d="M1,2Q3,5 6,3L6.6,3.6Q3.4,7 0.6,3Z M6,7Q7.6,9.6 10,8L10,9Q7.4,11 5.4,8Z" fill="var(--pr-a)"/>`, a: "#F0CD4A", b: "#fff" },
  { id: "keycaps", name: "Keycaps", c: "#2F5C9A", pat: (c) => `<rect width="10" height="10" fill="${c}"/><rect x="0.8" y="0.8" width="3.8" height="3.8" rx="0.8" fill="var(--pr-b)"/><rect x="5.6" y="5.6" width="3.8" height="3.8" rx="0.8" fill="var(--pr-b)"/><rect x="1.4" y="1.3" width="2.6" height="2.4" rx="0.6" fill="var(--pr-a)"/><rect x="6.2" y="6.1" width="2.6" height="2.4" rx="0.6" fill="var(--pr-a)"/>`, a: "#F4EFE2", b: "#D9D1BC" },
];
/* the style that sets a fabric: a solid color or a print's ground (and the pad's lighter cloth) */
export function fabStyle(f) {
  const c = f.c, v = { "bf-hi": mix(c, PAPER, 0.18), bf: c, "bf-lo": mix(c, INK, 0.22), "bg-hi": mix(c, PAPER, 0.5), bg: mix(c, PAPER, 0.34), "bg-lo": mix(c, PAPER, 0.1) };
  if (f.pat) { v["pr-a"] = f.a; v["pr-b"] = f.b; }
  return Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";");
}

/* ---- beds ------------------------------------------------------------------------------------- */
const circ = (cx, cy, r, z, n = 14, sx = 1, sy = 1) => Array.from({ length: n }, (_, i) => [cx + Math.cos((i / n) * Math.PI * 2) * r * sx, cy + Math.sin((i / n) * Math.PI * 2) * r * sy, z]);
/* the pad's top, a flat polygon the print is laid on (a print's mat is its pattern's url) */
const padTop = (pts, mat) => ({ pts, n: [0, 0, 1], mat, soft: true });
function roundBed(o = {}) {
  const c = [0.65, 0.5], n = 12, O = { n, sx: 1.0, sy: 0.78 };
  const inner = [[0.3, 0.04], [0.31, 0.11], [0.34, 0.18], [0.39, 0.225], [0.46, 0.24]];
  const outer = [[0.46, 0.24], [0.56, 0.225], [0.625, 0.17], [0.645, 0.1], [0.625, 0.035], [0.59, 0.0]];
  const pad = [[0, 0.115], [0.12, 0.112], [0.24, 0.1], [0.32, 0.075], [0.345, 0.04]];
  const a = revolve(c[0], c[1], 0, inner, FAB, O), b = revolve(c[0], c[1], 0, pad, FAB2, O), d = revolve(c[0], c[1], 0, outer, FAB, O);
  const polys = [...a.polys, ...b.polys, ...d.polys];
  if (o.print) polys.push(padTop(circ(c[0], c[1], 0.3, 0.1155, 14, 1.0, 0.78), o.print));
  return group([leafOf(polys)], { id: "bed-round", shadow: [0, 0, 1.3, 1.0] });
}
function basketBed(o = {}) {
  const c = 0.5, n = 14;
  const inner = [[0.33, 0.04], [0.37, 0.2], [0.43, 0.32], [0.46, 0.335]];
  const outer = [[0.46, 0.335], [0.52, 0.295], [0.45, 0.25], [0.43, 0.15], [0.385, 0.06], [0.36, 0.0]];
  const pad = [[0, 0.3], [0.2, 0.285], [0.35, 0.2], [0.37, 0.14]];
  const rim = revolve(c, c, 0, inner, "straw", { n });
  const mats = [tri("straw"), tri("rope"), tri("straw"), tri("rope")];
  const body = revolve(c, c, 0, outer, "straw", { n, mats: [tri("straw"), tri("straw"), ...mats] });
  const cush = revolve(c, c, 0, pad, FAB, { n });
  const polys = [...rim.polys, ...cush.polys, ...body.polys];
  if (o.print) polys.push(padTop(circ(c, c, 0.2, 0.2866, 12), o.print));
  return group([leafOf(polys)], { id: "bed-basket", shadow: [0.04, 0.04, 0.96, 0.96] });
}
function crateBed(o = {}) {
  const w = 1.3, d = 0.95, h = 0.3, t = 0.06, p = [];
  p.push(box(0, 0, 0, w, d, 0.04, "woodDark"));
  p.push(box(t, t, 0.04, w - 2 * t, d - 2 * t, 0.12, FAB));
  const top = box(t + 0.03, t + 0.03, 0.16, w - 2 * t - 0.06, d - 2 * t - 0.06, 0.05, FAB2);
  p.push(top);
  if (o.print) p.push(leafOf([padTop([[t + 0.03, t + 0.03, 0.2105], [w - t - 0.03, t + 0.03, 0.2105], [w - t - 0.03, d - t - 0.03, 0.2105], [t + 0.03, d - t - 0.03, 0.2105]], o.print)]));
  p.push(box(0, 0, 0.04, w, t, h - 0.04, "wood", { courses: [0.14, 0.22] }), box(0, d - t, 0.04, w, t, h - 0.04, "wood", { courses: [0.14, 0.22] }));
  p.push(box(0, t, 0.04, t, d - 2 * t, h - 0.04, "wood", { courses: [0.14, 0.22] }), box(w - t, t, 0.04, t, d - 2 * t, h - 0.04, "wood", { courses: [0.14, 0.22] }));
  return group(p, { id: "bed-crate", shadow: [0, 0, w, d] });
}
function cotBed(o = {}) {
  const w = 1.3, d = 0.8, p = [];
  for (const [x, y] of [[0.02, 0.02], [w - 0.1, 0.02], [0.02, d - 0.1], [w - 0.1, d - 0.1]]) p.push(box(x, y, 0, 0.08, 0.08, 0.17, "wood"));
  p.push(box(0, 0.04, 0.15, w, 0.05, 0.05, "wood"), box(0, d - 0.09, 0.15, w, 0.05, 0.05, "wood"));
  p.push(box(0.03, 0.09, 0.17, w - 0.06, d - 0.18, 0.045, FAB));
  if (o.print) p.push(leafOf([padTop([[0.03, 0.09, 0.215], [w - 0.03, 0.09, 0.215], [w - 0.03, d - 0.09, 0.215], [0.03, d - 0.09, 0.215]], o.print)]));
  return group(p, { id: "bed-cot", shadow: [0, 0, w, d] });
}
function doghouse() {
  const w = 1.2, d = 1.0, o = 0.1, p = [];
  p.push(box(o, o, 0, w, d, 0.62, "wood", { boards: 0.3, lineMat: "woodDark" }));
  p.push(box(o + 0.35, o + d, 0, 0.5, 0.012, 0.46, "hole"));
  p.push(box(o + 0.3, o + d, 0.46, 0.6, 0.02, 0.04, "woodDark"), box(o + 0.3, o + d, 0, 0.05, 0.02, 0.5, "woodDark"), box(o + 0.85, o + d, 0, 0.05, 0.02, 0.5, "woodDark"));
  p.push(box(o - 0.08, o - 0.1, 0.62, w + 0.16, 0.06, 0.04, "woodDark"));
  for (let i = 0; i < 6; i++) p.push(box(o - 0.1, o - 0.1 + i * 0.19, 0.64 + (i < 3 ? i : 5 - i) * 0.12, w + 0.2, 0.21, 0.04, "clay"));
  return group(p, { id: "home-doghouse", shadow: [0.0, 0.0, w + 0.2, d + 0.2] });
}

/* ---- the perch, the roost, the books, the hammock ------------------------------------------------ */
function perch(mat = "wood") {
  const c = 0.3, p = [];
  p.push(cyl(c, c, 0, 0.26, 0.05, "woodDark"), cyl(c, c, 0.05, 0.2, 0.035, "woodDark"));
  p.push(box(c - 0.03, c - 0.03, 0.085, 0.06, 0.06, 0.95, mat));
  p.push(box(c - 0.34, c - 0.035, 1.0, 0.68, 0.07, 0.05, mat));
  p.push(box(c - 0.34, c - 0.04, 1.0, 0.03, 0.08, 0.06, "woodDark"), box(c + 0.31, c - 0.04, 1.0, 0.03, 0.08, 0.06, "woodDark"));
  p.push(cyl(c + 0.3, c, 0.84, 0.06, 0.07, "clay"));
  return group(p, { id: "home-perch", shadow: [0.04, 0.04, 0.56, 0.56] });
}
function roost() {
  const w = 1.1, o = 0.06, p = [];
  p.push(box(o, 0.08, 0, 0.1, 0.1, 1.1, "wood"), box(o + w - 0.1, 0.08, 0, 0.1, 0.1, 1.1, "wood"), box(o, 0.32, 0, 0.1, 0.1, 1.1, "wood"), box(o + w - 0.1, 0.32, 0, 0.1, 0.1, 1.1, "wood"));
  p.push(box(o + 0.1, 0.2, 0.86, w - 0.2, 0.1, 0.07, "bamboo"));
  p.push(box(o - 0.06, 0.0, 1.1, w + 0.12, 0.5, 0.05, "woodDark"));
  p.push(box(o, 0.04, 1.15, w, 0.42, 0.05, "wood"));
  p.push(box(o, 0.08, 0.0, w, 0.02, 0.03, "woodDark"));
  return group(p, { id: "home-roost", shadow: [o, 0.06, o + w, 0.46] });
}
function books() {
  const p = [], spec = [["red", 0.9, 0.62, 0.15, 0.0], ["olive", 0.82, 0.58, 0.13, 0.05], ["leather", 0.78, 0.55, 0.14, -0.04], ["blue", 0.7, 0.5, 0.12, 0.08]];
  let z = 0;
  for (const [m, w, d, h, off] of spec) { const b = box(0.5 - w / 2 + off, 0.4 - d / 2, z, w, d, h, m); p.push(rotZ(group([b]), off * 0.7, 0.5 + off, 0.4)); p.push(box(0.5 - w / 2 + off + 0.02, 0.4 - d / 2 + d, z + 0.02, w - 0.04, 0.004, h - 0.04, "cream")); z += h; }
  return group(p.map((s) => (s.items ? s : s)), { id: "home-books", shadow: [0.05, -0.05, 0.95, 0.85], });
}
const BOOKS_TOP = 0.54;
function hammock(o = {}) {
  const w = 1.5, d = 0.6, p = [], z0 = 0.5, sag = 0.16, y0 = 0.1, y1 = 0.5, N = 8;
  p.push(box(0, 0.12, 0, 0.1, 0.1, 0.62, "wood"), box(0, 0.38, 0, 0.1, 0.1, 0.62, "wood"), box(w - 0.1, 0.12, 0, 0.1, 0.1, 0.62, "wood"), box(w - 0.1, 0.38, 0, 0.1, 0.1, 0.62, "wood"));
  p.push(box(0, 0.12, 0.62, 0.1, 0.36, 0.04, "woodDark"), box(w - 0.1, 0.12, 0.62, 0.1, 0.36, 0.04, "woodDark"));
  const zAt = (x) => z0 + 0.1 - sag * Math.sin(((x - 0.1) / (w - 0.2)) * Math.PI), polys = [], th = 0.035;
  for (let i = 0; i < N; i++) {
    const xa = 0.1 + (w - 0.2) * i / N, xb = 0.1 + (w - 0.2) * (i + 1) / N, za = zAt(xa), zb = zAt(xb), sl = (za - zb) / (xb - xa);
    polys.push({ pts: [[xa, y0, za], [xb, y0, zb], [xb, y1, zb], [xa, y1, za]], n: [sl, 0, 1], mat: FAB, soft: true });
    polys.push({ pts: [[xa, y1, za - th], [xb, y1, zb - th], [xb, y1, zb], [xa, y1, za]], n: [0, 1, 0], mat: FAB });
    polys.push({ pts: [[xa, y0, za - th], [xb, y0, zb - th], [xb, y0, zb], [xa, y0, za]], n: [0, -1, 0], mat: FAB });
  }
  polys.push({ pts: [[0.1, y0, zAt(0.1) - th], [0.1, y1, zAt(0.1) - th], [0.1, y1, zAt(0.1)], [0.1, y0, zAt(0.1)]], n: [-1, 0, 0], mat: FAB });
  polys.push({ pts: [[w - 0.1, y0, zAt(w - 0.1) - th], [w - 0.1, y1, zAt(w - 0.1) - th], [w - 0.1, y1, zAt(w - 0.1)], [w - 0.1, y0, zAt(w - 0.1)]], n: [1, 0, 0], mat: FAB });
  if (o.print) { const m = []; for (let i = 0; i < N; i++) { const xa = 0.1 + (w - 0.2) * i / N, xb = 0.1 + (w - 0.2) * (i + 1) / N; m.push({ pts: [[xa, y0 + 0.02, zAt(xa) + 0.001], [xb, y0 + 0.02, zAt(xb) + 0.001], [xb, y1 - 0.02, zAt(xb) + 0.001], [xa, y1 - 0.02, zAt(xa) + 0.001]], n: [(zAt(xa) - zAt(xb)) / (xb - xa), 0, 1], mat: o.print, soft: true }); } polys.push(...m); }
  p.push(leafOf(polys));
  for (const x of [0.1, w - 0.1]) { p.push(box(x - 0.012, 0.2, zAt(x), 0.024, 0.2, 0.62 - zAt(x), "rope")); }
  return group(p, { id: "home-hammock", shadow: [0, 0.1, w, 0.4] });
}
const HAMMOCK_Z = 0.5 + 0.1 - 0.16 + 0.0;

/* ---- the glass homes and the pen ------------------------------------------------------------------ */
/* a glass home: layers(view) gives { back, front } lists of solids */
const wallsOf = (w, d, h, t, z0, mat, o = {}) => [
  { n: [0, -1], s: box(0, 0, z0, w, t, h, mat, o) }, { n: [-1, 0], s: box(0, t, z0, t, d - 2 * t, h, mat, o) },
  { n: [0, 1], s: box(0, d - t, z0, w, t, h, mat, o) }, { n: [1, 0], s: box(w - t, t, z0, t, d - 2 * t, h, mat, o) },
];
const isFront = (n, view) => { const r = rotVec(n[0], n[1], view); return r[0] > 0 || r[1] > 0; };
function tankLayers(view) {
  const w = 1.3, d = 0.8, h = 0.78, back = [], front = [], t = 0.025;
  back.push(group([box(0, 0, 0, w, d, 0.06, "woodDark"), box(0.03, 0.03, 0.06, w - 0.06, d - 0.06, 0.07, "sand")], { id: "tank-base", shadow: [0, 0, w, d] }));
  back.push(box(0.04, 0.04, 0.13, w - 0.08, d - 0.08, 0.5, "water", { courses: [] }));
  back.push(box(0.8, 0.38, 0.13, 0.22, 0.2, 0.14, "stone"), box(0.86, 0.42, 0.27, 0.12, 0.12, 0.07, "stone"));
  for (const [x, y, hh] of [[0.2, 0.18, 0.34], [0.26, 0.24, 0.26], [0.14, 0.26, 0.22]]) back.push(box(x, y, 0.13, 0.03, 0.03, hh, "leaf"), box(x - 0.045, y - 0.01, 0.13 + hh * 0.6, 0.1, 0.012, hh * 0.35, "leaf"));
  back.push(box(0, 0, 0.63, w, d, 0.05, "woodDark", {}).bb ? box(0, 0, 0.7, w, 0.05, 0.08, "woodDark") : null);
  for (const wl of wallsOf(w, d, 0.6, t, 0.06, "glass")) (isFront(wl.n, view) ? front : back).push(wl.s);
  front.push(box(0, 0, 0.66, w, 0.035, 0.035, "woodDark"));
  return { back: back.filter(Boolean), front, w, d };
}
function terrariumLayers(view) {
  const w = 1.2, d = 0.9, back = [], front = [], t = 0.025;
  back.push(group([box(0, 0, 0, w, d, 0.05, "woodDark"), box(0.03, 0.03, 0.05, w - 0.06, d - 0.06, 0.08, "sand")], { id: "terr-base", shadow: [0, 0, w, d] }));
  back.push(box(0.12, 0.45, 0.13, 0.32, 0.26, 0.12, "stone"), box(0.18, 0.5, 0.25, 0.2, 0.16, 0.07, "stone"));
  back.push(box(0.62, 0.12, 0.13, 0.4, 0.18, 0.18, "cork"), box(0.62, 0.12, 0.31, 0.4, 0.18, 0.03, "woodDark"));
  back.push(box(0.5, 0.5, 0.13, 0.05, 0.05, 0.28, "wood"), box(0.5, 0.5, 0.41, 0.34, 0.05, 0.05, "wood"), box(0.82, 0.5, 0.41, 0.05, 0.05, 0.12, "wood"));
  back.push(box(0.9, 0.62, 0.13, 0.03, 0.03, 0.22, "leaf"), box(0.85, 0.6, 0.27, 0.12, 0.012, 0.12, "leaf"));
  for (const wl of wallsOf(w, d, 0.5, t, 0.05, "glass")) (isFront(wl.n, view) ? front : back).push(wl.s);
  front.push(box(0, 0, 0.55, w, 0.035, 0.035, "woodDark"));
  return { back, front, w, d };
}
function penLayers(view) {
  const w = 1.6, d = 1.2, back = [], front = [], t = 0.06, hh = 0.2;
  back.push(group([box(0, 0, 0, w, d, 0.025, "straw", { boards: 0.3, lineMat: "rope" })], { id: "pen-floor", shadow: [0, 0, w, d] }));
  back.push(box(1.05, 0.5, 0.025, 0.28, 0.22, 0.12, "stone"), box(1.12, 0.55, 0.14, 0.14, 0.12, 0.05, "stone"));
  back.push(box(0.25, 0.35, 0.025, 0.2, 0.16, 0.02, "leaf"), box(0.3, 0.4, 0.04, 0.16, 0.12, 0.02, "leaf"));
  for (const wl of wallsOf(w, d, hh, t, 0.0, "wood", { boards: 0.26, lineMat: "woodDark" })) (isFront(wl.n, view) ? front : back).push(wl.s);
  for (const [x, y] of [[0, 0], [w - t - 0.02, 0], [0, d - t - 0.02], [w - t - 0.02, d - t - 0.02]]) (isFront([x ? 1 : -1, y ? 1 : -1].map((v, i) => (i === 0 ? (x ? 1 : -1) : (y ? 1 : -1))), view) ? front : back).push(box(x, y, 0, t + 0.02, t + 0.02, hh + 0.08, "woodDark"));
  return { back, front, w, d };
}

/* ---- bowls and the ball ---------------------------------------------------------------------------- */
function bowl(kind, fill) {
  const c = 0.2, mat = kind === "steel" ? "steel" : kind === "clay" ? "clay" : FAB_ENAMEL;
  const outer = [[0.19, 0.12], [0.2, 0.1], [0.17, 0.04], [0.12, 0.0]], inner = [[0.12, 0.0], [0.15, 0.04], [0.175, 0.1], [0.185, 0.115]];
  const p = [revolve(c, c, 0, outer, mat, { n: 14 }), revolve(c, c, 0, inner, kind === "steel" ? "iron" : kind === "clay" ? "clay" : "cream", { n: 14 })];
  if (kind === "enamel") p.push(revolve(c, c, 0.1, [[0.2, 0.0], [0.198, 0.02]], "iron", { n: 14 }));
  if (fill === "food") p.push(revolve(c, c, 0.0, [[0.0, 0.17], [0.07, 0.15], [0.13, 0.1], [0.16, 0.05], [0.15, 0.03]], "leather", { n: 12 }));
  if (fill === "water") p.push(revolve(c, c, 0.0, [[0, 0.095], [0.168, 0.095], [0.172, 0.085]], "water", { n: 14 }));
  return group([leafOf(p.flatMap((s) => s.polys))], { id: `bowl-${kind}-${fill}`, shadow: [0.02, 0.02, 0.38, 0.38] });
}
const FAB_ENAMEL = tri("cream");
function ball() {
  const c = 0.1, n = 12, r = 0.085, prof = Array.from({ length: 9 }, (_, i) => { const a = (i / 8) * Math.PI; return [Math.sin(a) * r, r - Math.cos(a) * r]; });
  const mats = [tri("red"), tri("red"), tri("cream"), tri("cream"), tri("cream"), tri("cream"), tri("red"), tri("red")];
  const s = revolve(c, c, 0, prof, "red", { n, mats });
  return group([s], { id: "ball", shadow: [0.03, 0.03, 0.17, 0.17] });
}

/* ---- the specs ------------------------------------------------------------------------------------ */
/* w, d, h: the footprint and height; seat: where a pet's ground point sits (x, y, z) in the world; pets: who lives there */
export const BEDS = {
  round: { id: "round", name: "Round bed", w: 1.3, d: 1.0, h: 0.24, kind: "bed", build: roundBed, seat: [0.65, 0.5, 0.11], pets: ["dog", "pup", "panther", "cat"], inner: 0.34 },
  basket: { id: "basket", name: "Straw basket", w: 1.0, d: 1.0, h: 0.34, kind: "bed", build: basketBed, seat: [0.5, 0.5, 0.14], pets: ["cat", "dog", "pup"], inner: 0.3 },
  crate: { id: "crate", name: "Crate bed", w: 1.3, d: 0.95, h: 0.3, kind: "bed", build: crateBed, seat: [0.65, 0.475, 0.21], pets: ["dog", "cat", "tortoise"], inner: 0.4 },
  cot: { id: "cot", name: "Field cot", w: 1.3, d: 0.8, h: 0.22, kind: "bed", build: cotBed, seat: [0.65, 0.4, 0.215], pets: ["panther", "dog", "pup"], inner: 0.4 },
};
export const HOMES = {
  doghouse: { id: "doghouse", name: "Doghouse", w: 1.4, d: 1.2, h: 0.8, kind: "house", build: doghouse, seat: [0.7, 1.45, 0], seats: [[0.7, 1.5, 0], [0.7, -0.3, 0], [-0.3, 0.6, 0], [1.7, 0.6, 0]], pets: ["dog"] },
  perch: { id: "perch", name: "Wooden perch", w: 1.05, d: 0.6, h: 1.05, kind: "perch", build: () => perch("wood"), seat: [0.6, 0.3, 1.05], pets: ["parrot"] },
  bamboo: { id: "bamboo", name: "Bamboo perch", w: 1.05, d: 0.6, h: 1.05, kind: "perch", build: () => perch("bamboo"), seat: [0.6, 0.3, 1.05], pets: ["parrot"] },
  roost: { id: "roost", name: "Bat roost", w: 1.22, d: 0.5, h: 1.2, kind: "perch", build: roost, seat: [0.61, 0.25, 0.9], pets: ["bat"], hang: true },
  books: { id: "books", name: "Stack of books", w: 1.0, d: 0.8, h: BOOKS_TOP, kind: "perch", build: books, seat: [0.5, 0.4, BOOKS_TOP], pets: ["owl"] },
  hammock: { id: "hammock", name: "Hammock", w: 1.5, d: 0.6, h: 0.66, kind: "bed", build: hammock, seat: [0.75, 0.3, HAMMOCK_Z - 0.035 + 0.035 - 0.0], pets: ["monkey"] },
  tank: { id: "tank", name: "Desk tank", w: 1.3, d: 0.8, h: 0.78, kind: "glass", layers: tankLayers, seat: [0.65, 0.4, 0.34], pets: ["fish"], inside: [0.06, 0.06, 0.15, 1.24, 0.74, 0.6] },
  terrarium: { id: "terrarium", name: "Terrarium", w: 1.2, d: 0.9, h: 0.58, kind: "glass", layers: terrariumLayers, seat: [0.6, 0.55, 0.13], pets: ["gecko"], inside: [0.05, 0.05, 0.13, 1.15, 0.85, 0.5] },
  pen: { id: "pen", name: "Tortoise pen", w: 1.6, d: 1.2, h: 0.28, kind: "glass", layers: penLayers, seat: [0.62, 0.6, 0.025], pets: ["tortoise"], inside: [0.07, 0.07, 0.025, 1.53, 1.13, 0.7] },
};
export const PLACES = { ...BEDS, ...HOMES };
export const BOWLS = ["steel", "enamel", "clay"], BOWL_FILLS = ["empty", "food", "water"];
export const ITEMS = {
  ball: { id: "ball", name: "Ball", w: 0.2, d: 0.2, h: 0.17, build: ball },
  ...Object.fromEntries(BOWLS.flatMap((k) => BOWL_FILLS.map((f) => [`bowl-${k}-${f}`, { id: `bowl-${k}-${f}`, name: `${k[0].toUpperCase()}${k.slice(1)} bowl, ${f}`, w: 0.4, d: 0.4, h: 0.17, build: () => bowl(k, f) }]))),
};

/* ---- drawing -------------------------------------------------------------------------------------- */
let PID = 0;
const vb = (svg) => { const m = svg.match(/viewBox="(-?[\d.]+) (-?[\d.]+) (\d+) (\d+)"/); return [+m[1], +m[2], +m[3], +m[4]]; };
const inner = (svg) => svg.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
const patternDefs = (pr, view, S, id) => {
  // the print lies flat on the pad: its tile follows the floor's axes in this view
  const o = { W: 1, D: 1, ox: 0, oy: 0 }, a = P(1, 0, 0, view, S, o), b = P(0, 1, 0, view, S, o), z = P(0, 0, 0, view, S, o), k = 0.08;
  const m = [(a[0] - z[0]) * k, (a[1] - z[1]) * k, (b[0] - z[0]) * k, (b[1] - z[1]) * k, 0, 0].map((v) => Math.round(v * 100) / 100);
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="matrix(${m.join(" ")})">${pr.pat(pr.c)}</pattern>`;
};
/* spec: a bed, home, bowl or ball. o: view (0 to 3), S, fab (a solid or print), pet: { id, pose, pview, coat, facing, band, frame }.
   Returns { svg, w, h, home: screen bounds of the solids, pet: screen bounds of the sprite, ... } */
export function drawPlace(spec, o = {}) {
  const view = o.view ?? 0, S = o.S ?? 64, fab = o.fab || SOLIDS[0], pid = `h${++PID}`, W = spec.w, D = spec.d;
  const pr = fab.pat ? fab : null, pat = pr ? `url(#${pid}pr)` : null, mat = pat ? [pat, pat, pat] : null;
  const layers = spec.layers ? spec.layers(view) : { back: [spec.build({ print: mat })], front: [] };
  const R = (list) => kitRender({ W, D, floor: [], ground: [], solids: list }, { view, S }, { sw: Math.max(1, S / 32) });
  const rb = R(layers.back), rf = layers.front.length ? R(layers.front) : null;
  let boxes = [vb(rb.svg)]; if (rf) boxes.push(vb(rf.svg));
  const homeBB = [Math.min(...boxes.map((b) => b[0])), Math.min(...boxes.map((b) => b[1])), Math.max(...boxes.map((b) => b[0] + b[2])), Math.max(...boxes.map((b) => b[1] + b[3]))];
  let petG = "", petBB = null, ground = null;
  if (o.pet) {
    const pt = o.pet, ct = COATS[pt.id][pt.coat ?? 0], pose = getPose(pt.id, pt.pose, (pt.facing ?? 0) >= 2 ? 1 : 0, { frame: pt.frame, coat: ct.id }), mir = (pt.facing ?? 0) % 2 === 1;
    const band = pt.band || "#C8372D", k = S / K_DOG, sd = o.seat || (spec.seats ? [...spec.seats].sort((a, b) => { const d = (q) => { const [rx, ry] = rot(q[0], q[1], view, W, D); return rx + ry; }; return d(b) - d(a); })[0] : spec.seat), [px, py] = P(sd[0] + (pt.dx || 0), sd[1] + (pt.dy || 0), sd[2] + (pt.dz || 0), view, S, { W, D, ox: 0, oy: 0 });
    const bb = bboxOf(pose.shapes), sx = mir ? -k : k;
    petBB = [px + Math.min(bb[0] * sx, bb[2] * sx), py + bb[1] * k, px + Math.max(bb[0] * sx, bb[2] * sx), py + bb[3] * k];
    ground = pose.support.type === "ground" ? `<ellipse cx="${px.toFixed(1)}" cy="${(py - 1).toFixed(1)}" rx="${(Math.max(Math.abs(bb[0]), Math.abs(bb[2])) * k * 0.9).toFixed(1)}" ry="${(Math.max(Math.abs(bb[0]), Math.abs(bb[2])) * k * 0.4).toFixed(1)}" fill="var(--q-contact)"/>` : "";
    petG = `${ground || ""}<g transform="translate(${px.toFixed(1)} ${py.toFixed(1)}) scale(${sx.toFixed(4)} ${k.toFixed(4)})" style="${coatStyle(ct, o.page || "light", band)}">${draw(pose.shapes, { id: `${pid}p` })}</g>`;
  }
  const all = [...boxes.map((b) => [b[0], b[1], b[0] + b[2], b[1] + b[3]]), ...(petBB ? [[petBB[0] - 6, petBB[1] - 6, petBB[2] + 6, petBB[3] + 6]] : [])];
  const x0 = Math.floor(Math.min(...all.map((b) => b[0]))), y0 = Math.floor(Math.min(...all.map((b) => b[1]))), x1 = Math.ceil(Math.max(...all.map((b) => b[2]))), y1 = Math.ceil(Math.max(...all.map((b) => b[3])));
  const nest = (r) => `<svg x="${vb(r.svg)[0]}" y="${vb(r.svg)[1]}" ${r.svg.match(/^<svg[^>]*?(viewBox="[^"]*" width="\d+" height="\d+")/)[1]}>${inner(r.svg)}</svg>`;
  const defs = pr ? `<defs>${patternDefs(pr, view, S, pid + "pr")}</defs>` : "";
  const style = fab.c ? ` style="${fabStyle(fab)}"` : "";
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${x1 - x0} ${y1 - y0}" width="${x1 - x0}" height="${y1 - y0}"${style}>${defs}${nest(rb)}${petG}${rf ? nest(rf) : ""}</svg>`;
  return { svg, w: x1 - x0, h: y1 - y0, home: homeBB, pet: petBB, bytes: Buffer.byteLength(svg), back: rb, front: rf, layers, W, D };
}
export const drawItem = (item, o = {}) => {
  const view = o.view ?? 0, S = o.S ?? 64, W = item.w, D = item.d, r = kitRender({ W, D, floor: [], ground: [], solids: [item.build()] }, { view, S }, { sw: Math.max(1, S / 32) });
  return { ...r, svg: o.fab ? r.svg.replace("<svg ", `<svg style="${fabStyle(o.fab)}" `) : r.svg };
};
export { COS, place, move };
