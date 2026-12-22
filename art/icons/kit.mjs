/* The pen the icon boards are drawn with (plans/icons.md). It paints in
   two values, ink and nothing: ink() lays a shape down, cut() takes one
   away, in order, and the result is one closed outline with real holes.
   So a drawing is one path, takes the color of the words beside it, and
   needs no mask, no id and no stroke. It is drawn with
   fill-rule: evenodd.

   The joining and cutting is done by canvaskit-wasm, which the site does
   not depend on. To draw again, install it outside the repository and
   name it: GT_CANVASKIT=/path/to/node_modules/canvaskit-wasm. */
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
const require = createRequire(import.meta.url);
const dir = process.env.GT_CANVASKIT || dirname(require.resolve("canvaskit-wasm/package.json"));
export const CK = await require(join(dir, "bin/canvaskit.js"))({ locateFile: (f) => join(dir, "bin", f) });
const OP = CK.PathOp;
const EMPTY = new CK.PathBuilder().detach();
const op = (a, b, o) => CK.Path.MakeFromOp(a, b, o);
const clean = (a) => op(a, EMPTY, OP.Union);

const n = (v) => +v.toFixed(3);
/* ---- shapes, as path strings ---- */
export const poly = (pts) => `M${pts.map((p) => p.map(n).join(",")).join("L")}Z`;
export const open = (pts) => `M${pts.map((p) => p.map(n).join(",")).join("L")}`;
/* A polygon with rounded corners: r for all, or a radius for each. */
export function round(pts, r) {
  let d = "";
  pts.forEach((p, i) => {
    const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length];
    const la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    const q = Math.min(Array.isArray(r) ? r[i] : r, la / 2, lb / 2);
    const s = [p[0] + ((a[0] - p[0]) * q) / la, p[1] + ((a[1] - p[1]) * q) / la];
    const e = [p[0] + ((b[0] - p[0]) * q) / lb, p[1] + ((b[1] - p[1]) * q) / lb];
    d += `${i ? "L" : "M"}${s.map(n)}Q${p.map(n)} ${e.map(n)}`;
  });
  return d + "Z";
}
export function rect(x, y, w, h, r = 0) {
  if (!r) return `M${n(x)},${n(y)}H${n(x + w)}V${n(y + h)}H${n(x)}Z`;
  r = Math.min(r, w / 2, h / 2);
  const a = (dx, dy) => `a${n(r)},${n(r)} 0 0 1 ${n(dx)},${n(dy)}`;
  return `M${n(x + r)},${n(y)}h${n(w - 2 * r)}${a(r, r)}v${n(h - 2 * r)}${a(-r, r)}h${n(2 * r - w)}${a(-r, -r)}v${n(2 * r - h)}${a(r, -r)}Z`;
}
/* A plate with its corners cut off, as stamped metal is. */
export const chamfer = (x, y, w, h, c) => poly([[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]]);
export const circ = (cx, cy, r) => `M${n(cx - r)},${n(cy)}a${n(r)},${n(r)} 0 1 1 ${n(2 * r)},0a${n(r)},${n(r)} 0 1 1 ${n(-2 * r)},0Z`;
export function star(cx, cy, R, ratio = 0.46) {
  const pts = [];
  for (let i = 0; i < 10; i++) { const q = i % 2 ? R * ratio : R, a = -Math.PI / 2 + (i * Math.PI) / 5; pts.push([cx + q * Math.cos(a), cy + q * Math.sin(a)]); }
  return poly(pts);
}
/* A bar between two points, square at its ends: a blade, a leg, a pole. */
export function bar(x1, y1, x2, y2, w, w2 = w) {
  const L = Math.hypot(x2 - x1, y2 - y1), ux = (y1 - y2) / L / 2, uy = (x2 - x1) / L / 2;
  return poly([[x1 + ux * w, y1 + uy * w], [x2 + ux * w2, y2 + uy * w2], [x2 - ux * w2, y2 - uy * w2], [x1 - ux * w, y1 - uy * w]]);
}
/* A line with a weight, turned into a shape. */
export const line = (d, w, cap = "butt", join = "miter") => ({ d, w, cap, join });

/* ---- the pen ---- */
const CAP = { butt: CK.StrokeCap.Butt, round: CK.StrokeCap.Round, square: CK.StrokeCap.Square };
const JOIN = { miter: CK.StrokeJoin.Miter, round: CK.StrokeJoin.Round, bevel: CK.StrokeJoin.Bevel };
export function toPath(s) {
  if (typeof s !== "string" && !s.d) return s;                       // already a path
  if (typeof s === "string") return clean(CK.Path.MakeFromSVGString(s));
  return clean(CK.Path.MakeFromSVGString(s.d).makeStroked({ width: s.w, cap: CAP[s.cap], join: JOIN[s.join], miter_limit: 6 }));
}
export const union = (...a) => a.map(toPath).reduce((p, q) => op(p, q, OP.Union));
export const both = (a, b) => op(toPath(a), toPath(b), OP.Intersect);
export const less = (a, ...b) => b.reduce((p, q) => op(p, toPath(q), OP.Difference), toPath(a));
export const xor = (a, b) => op(toPath(a), toPath(b), OP.XOR);
const edge = (d, w, join = "miter") => clean(toPath(d).makeStroked({ width: 2 * w, cap: CAP.butt, join: JOIN[join], miter_limit: 4 }));
export const grow = (d, w) => (w ? union(d, edge(d, w, "round")) : toPath(d));
export const inset = (d, w) => less(d, edge(d, w));
/* The rim of a shape, drawn inside its edge. */
export const rim = (d, w) => both(d, edge(d, w));
export function shift(d, dx, dy) { const p = new CK.PathBuilder().addPath(toPath(d), [1, 0, dx, 0, 1, dy, 0, 0, 1]).detach(); p.setFillType(CK.FillType.EvenOdd); return p; }

export class Pen {
  constructor() { this.p = EMPTY; }
  ink(...s) { for (const q of s) this.p = op(this.p, toPath(q), OP.Union); return this; }
  cut(...s) { for (const q of s) this.p = op(this.p, toPath(q), OP.Difference); return this; }
  /* One path string, in the box it is shown in, with two decimals. */
  out(scale = 1) {
    const cmds = clean(this.p).toCmds();
    const V = ["M", "L", "Q", "K", "C", "Z"], SZ = [2, 2, 4, 5, 6, 0];
    let d = "", i = 0, last = "", cx = 0, cy = 0;
    const f = (v) => { const t = String(+(v * scale).toFixed(2)); return t.replace(/^(-?)0\./, "$1."); };
    const join = (a) => a.map(f).reduce((s, v) => s + (s && v[0] !== "-" ? " " : "") + v, "");
    while (i < cmds.length) {
      const k = cmds[i++], a = Array.from(cmds.slice(i, i + SZ[k])); i += SZ[k];
      let v = V[k];
      if (v === "K") { // a conic from a circle: near enough as a cubic
        const [x1, y1, x2, y2, w] = a, t = (4 / 3) * (w / (1 + w));
        d += "C" + join([cx + (x1 - cx) * t, cy + (y1 - cy) * t, x2 + (x1 - x2) * t, y2 + (y1 - y2) * t, x2, y2]); cx = x2; cy = y2; last = "C"; continue;
      }
      if (v === "Z") { d += "Z"; last = "Z"; continue; }
      const nx = a[a.length - 2], ny = a[a.length - 1];
      if (v === "L" && f(nx) === f(cx) && f(ny) === f(cy)) continue;
      if (v === "L" && f(ny) === f(cy)) { d += "H" + f(nx); last = "H"; }
      else if (v === "L" && f(nx) === f(cx)) { d += "V" + f(ny); last = "V"; }
      else { const s = join(a); d += v === last && v !== "M" ? (s[0] === "-" ? s : " " + s) : v + s; last = v; }
      cx = nx; cy = ny;
    }
    return d;
  }
}
/* The same shape at another size, about a point: for a drawing cut out of a filled page. */
export function resize(d, k, cx, cy, dx = 0, dy = 0) { const p = new CK.PathBuilder().addPath(toPath(d), [k, 0, cx - k * cx + dx, 0, k, cy - k * cy + dy, 0, 0, 1]).detach(); p.setFillType(CK.FillType.EvenOdd); return p; }
