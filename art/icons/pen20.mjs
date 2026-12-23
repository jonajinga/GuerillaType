/* The pen for the rest of the family. A drawing is written once on the 24 grid, but it is not
   made smaller: at 16 and 20 px the line, the foot, and the gaps keep the weights the standard
   gives them, thin parts grow, and a part marked t.big or t.z falls away. */
import { Pen, rect, circ, line, less, rim, shift, grow, both, resize } from "./kit.mjs";
export const THIN = { 16: 1.24, 20: 1.08, 24: 1, 48: 0.84 };
export class N extends Pen {
  constructor(size, on = false) {
    super();
    const k = size === 48 ? 1 : size / 24;
    Object.assign(this, { size, on, k, A: false, C: false, B: true, style: "keycap", s: false, z: size === 16 ? 0 : size === 20 ? 1 : 2, big: size === 48, thin: THIN[size] });
    this.w = (size === 48 ? 1.2 : 1.5) / k; this.f = { 16: 2.25, 20: 2.5, 24: 2.75, 48: 2.6 }[size] / k; this.g = { 16: 1, 20: 1.05, 24: 1.15, 48: 1.1 }[size] / k; this.seam = { 16: 0.95, 20: 1, 24: 1, 48: 1 }[size] / k; this.mid = 12;
  }
  box(x, y, w, h, k = 1) { return rect(x, y, w, h, 2.6 * k); }
  form(d, { marks = [], foot = true, over = false, f = this.f, low = -99 } = {}) {
    if (over) this.cut(grow(d, this.g));
    if (this.on) { this.ink(d).cut(...marks); if (foot) this.cut(both(less(shift(d, 0, -f), shift(d, 0, -f - this.seam)), rect(-5, low, 40, 200))); return this; }
    this.cut(d).ink(rim(d, this.w)); if (foot) this.ink(less(d, shift(d, 0, -f))); return this.ink(...marks);
  }
  at3(a, b, c) { return [a, b, c][this.z]; }
  mark(...s) { return this.on ? this.cut(...s) : this.ink(...s); }
  /* A line, a bar, a dot: thin parts that grow a little where the drawing is small. */
  l(d, w = 1.7, cap = "round") { return line(d, w * this.thin, cap, "round"); }
  b(x, y, w, h, r = 0.8) { const q = h * this.thin; return rect(x, y + (h - q) / 2, w, q, Math.min(r, q / 2)); }
  v(x, y, w, h, r = 0.8) { const q = w * this.thin; return rect(x + (w - q) / 2, y, q, h, Math.min(r, q / 2)); }
  o(x, y, r) { return circ(x, y, r * Math.sqrt(this.thin)); }
  /* A thing with no body: alone at rest, and cut out of a filled page when it is the page you are on. */
  glyph(...s) { return this.cutout(s, 0.74); }
  cutout(s, k) { if (!this.on) return this.ink(...s); this.ink(rect(0.9, 0.9, 22.2, 22.2, 3)); return this.cut(...s.map((d) => resize(d, k, 12, 12))); }
  /* Where filling would change too little to see: the resting drawing, cut out of a filled page. */
  sheet(draw) { if (!this.on) return draw(this); const r = new N(this.size, false); draw(r); return this.cutout([r.p], 0.79); }
  out() { return super.out(this.size === 48 ? 2 : this.k); }
}
