/* Three styles for one family of icons, the same 24 in each
   (plans/icons.md). Every line here was drawn for the site.

   stamp  Solid shapes with cut corners and stencil gaps, near the rank
          marks. The page you are on: the drawing reversed out of a tile.
   keycap A line whose foot is heavy, as a key's front edge is, with a
          keycap's corners. The page you are on: the cap filled in.
   lamp   One lamp: each thing is half in the light and half in the dark,
          in ink and paper alone, as the mark is. The page you are on:
          the whole thing in ink.

   Each drawing has its own coordinates at 16 px and at 24 px. The 48 px
   drawing keeps the bones of the 24 with a finer line and more in it.

   Run: GT_CANVASKIT=... node art/icons/draw.mjs  (writes icons.json) */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Pen, rect, chamfer, circ, poly, open, round, star, bar, line, union, both, less, xor, grow, rim, shift } from "./kit.mjs";

export const STYLES = ["stamp", "keycap", "lamp"];
export const SIZES = [16, 24, 48];

export class Icon extends Pen {
  constructor(style, size, on) {
    super();
    Object.assign(this, { style, size, on, s: size === 16, big: size === 48, A: style === "stamp", B: style === "keycap", C: style === "lamp" });
    this.w = size === 48 ? 1.2 : 1.5;                       // the line, in the drawing's own units
    this.g = size === 48 ? 1.1 : size === 24 ? 1.4 : 1.25;  // the gap where one thing passes another
    this.f = size === 48 ? 2.6 : size === 24 ? 2.75 : 2.5;  // keycap: the foot
    this.mid = this.s ? 8 : 12;
  }
  /* A box with the style's own corners. */
  box(x, y, w, h, k = 1) {
    if (this.A) return chamfer(x, y, w, h, (this.s ? 1.25 : 1.75) * k);
    return rect(x, y, w, h, (this.B ? (this.s ? 2 : 2.75) : (this.s ? 0.75 : 1)) * k);
  }
  /* A thing: its shape, what is marked on it, and how the lamp falls. */
  form(d, { marks = [], axis = this.mid, side = "split", foot = true, over = false } = {}) {
    if (over) this.cut(grow(d, this.g));
    if (this.A || (this.on && !this.B)) return this.ink(d).cut(...marks);
    if (this.B) {
      const f = this.f;
      const sole = foot && less(d, shift(d, 0, -f));
      if (this.on) {
        this.ink(d).cut(...marks);
        if (foot) this.cut(less(less(d, shift(d, 0, -f - (this.s ? 1 : 1))), sole));
        return this;
      }
      this.cut(d).ink(rim(d, this.w));
      if (foot) this.ink(sole);
      return this.ink(...marks);
    }
    this.cut(d).ink(rim(d, this.w));
    const dark = side === "edge" ? less(d, shift(d, this.s ? -2 : -3, this.s ? -1.1 : -1.6)) : side === "dark" ? d : side === "light" ? null : typeof side === "string" && side !== "split" ? both(d, side) : both(d, rect(axis, -5, 60, 60));
    if (dark) this.ink(dark);
    for (const m of marks) dark ? this.ink(less(m, dark)).cut(both(m, dark)) : this.ink(m);
    return this;
  }
}

/* The letters A and a, drawn for the family. */
export const capA = (x, y, w, h, t) => {
  const m = x + w / 2;
  return union(poly([[x, y + h], [m - t * 0.55, y], [m + t * 0.55, y], [x + w, y + h], [x + w - t * 1.12, y + h], [m, y + t * 1.25], [x + t * 1.12, y + h]]), rect(x + w * 0.24, y + h * 0.58, w * 0.52, t * 0.85));
};
export const capB = (x, y, w, h, t) => less(union(rect(x, y, w * 0.6, h), rect(x + w * 0.2, y, w * 0.72, h * 0.55, h * 0.275), rect(x + w * 0.2, y + h * 0.45, w * 0.8, h * 0.55, h * 0.275)),
  rect(x + t, y + t * 0.85, w * 0.92 - 2 * t, h * 0.5 - t * 1.25, 0.5), rect(x + t, y + h * 0.5 + t * 0.4, w - 2 * t, h * 0.5 - t * 1.25, 0.5));
export const capC = (x, y, w, h, t) => less(rect(x, y, w, h, w / 2), rect(x + t, y + t * 0.9, w - 2 * t, h - 1.8 * t, w / 2), rect(x + w * 0.62, y + h * 0.34, w, h * 0.32));
const lowA = (x, y, r, t) => union(less(circ(x + r, y + r, r), circ(x + r, y + r, r - t)), rect(x + 2 * r - t, y, t, 2 * r));
const one = (x, y, h, t) => poly([[x + t, y], [x + 2 * t, y], [x + 2 * t, y + h], [x + t, y + h], [x + t, y + t * 1.5], [x, y + t * 2], [x, y + t * 0.9]]);

export const ICONS = {
  /* ── The bottom bar ── */
  practice: { name: "Practice", idea: "The keyboard", draw(t) {
    const rest = !t.on, keys = (xs, y, q) => xs.map((x) => rect(x, y, q, q, t.big ? 0.35 : 0));
    if (t.s) {
      const d = t.box(0.5, 2.25, 15, 11.5);
      if (t.C && rest) return t.form(d, { side: "edge", marks: [...keys([2.75, 5.5, 8.25, 11], 4.9, 1.5), rect(4.2, 8.6, 6.8, 1.75)] });
      if (t.B && rest) return t.form(d, { marks: [...keys([2.9, 5.8, 8.7, 11.6], 5, 1.5), rect(4.4, 8, 7.2, 1.5)] });
      if (t.B) return t.form(d, { marks: [...keys([2.7, 5.73, 8.77, 11.8], 4.3, 1.5), rect(4.25, 7.2, 7.5, 1.5)] });
      return t.form(d, { marks: [...keys([2.5, 5.67, 8.83, 12], 4.6, 1.5), ...keys([4.1, 7.25, 10.4], 7.2, 1.5), rect(4.25, 9.8, 7.5, 1.5)] });
    }
    const d = t.box(1, 4, 22, 16);
    if (t.C && rest) {
      if (t.big) return t.form(d, { side: "edge", marks: [...keys([3.5, 6.3, 9.1, 11.9, 14.7, 17.5], 6.6, 1.8), ...keys([4.9, 7.7, 10.5, 13.3, 16.1], 9.5, 1.8), ...keys([3.5, 17.5], 12.4, 1.8), rect(6.5, 12.4, 9.8, 1.8, 0.35), rect(6.5, 15.4, 9.8, 1.6, 0.35)] });
      return t.form(d, { side: "edge", marks: [...keys([3.9, 7.3, 10.7, 14.1, 17.5], 7, 1.8), ...keys([5.6, 9, 12.4, 15.8], 10.2, 1.8), rect(6.5, 13.5, 9, 1.9)] });
    }
    const up = t.B ? 0.5 : 0;
    if (t.big) return t.form(d, { marks: [...keys([3.8, 6.7, 9.6, 12.5, 15.4, 18.3], 6.6 - up / 2, 1.9), ...keys([5.2, 8.1, 11.05, 14, 16.9], 9.5 - up / 2, 1.9), ...keys([3.8, 18.3], 12.4 - up / 2, 1.9), rect(6.9, 12.4 - up / 2, 10.2, 1.9, 0.35)].concat(t.B ? [] : [rect(3.8, 15.4, 4.4, 1.7, 0.35), rect(9.4, 15.4, 5.2, 1.7, 0.35), rect(15.8, 15.4, 4.4, 1.7, 0.35)]) });
    return t.form(d, { marks: [...keys([3.75, 7.35, 10.95, 14.65, 18.25], 6.75 + (t.B ? 0.1 : 0), t.B ? 1.8 : 2), ...keys([5.5, 9.1, 12.9, 16.5], t.B ? 9.9 : 10.4, t.B ? 1.8 : 2), rect(7, t.B ? 13 : 14.2, 10, 1.9)] });
  } },
  compete: { name: "Compete", idea: "The cup", draw(t) {
    if (t.s) {
      t.ink(line("M5,2.6H1.25V4.4C1.25,6.9 2.8,8.3 5.4,8.4M11,2.6H14.75V4.4C14.75,6.9 13.2,8.3 10.6,8.4", 1.5));
      t.ink(rect(7, 9, 2, 4));
      t.form("M4.1,1H11.9V6C11.9,8.8 10.4,10.5 8,10.5C5.6,10.5 4.1,8.8 4.1,6Z", { foot: false, over: false });
      return t.ink(t.A ? poly([[5, 12.5], [11, 12.5], [12.5, 15], [3.5, 15]]) : rect(3.75, 12.5, 8.5, 2.5, t.B ? 0.9 : 0));
    }
    t.ink(line("M7,4.25H1.9V6.75C1.9,10.3 4.2,12.3 8,12.5M17,4.25H22.1V6.75C22.1,10.3 19.8,12.3 16,12.5", t.big ? 1.3 : 1.75));
    t.ink(rect(10.75, 14, 2.5, 5));
    const m = t.big ? [star(12, 8, 3, 0.45)] : [];
    t.form(t.A ? poly([[6, 1.75], [18, 1.75], [18, 9.75], [14.75, 15.25], [9.25, 15.25], [6, 9.75]]) : "M6,1.75H18V9C18,13 15.6,15.5 12,15.5C8.4,15.5 6,13 6,9Z", { marks: m, foot: false });
    if (t.A) return t.cut(rect(4, 16.1, 16, 9)).ink(poly([[8, 17.4], [16, 17.4], [18.5, 22], [5.5, 22]]));
    return t.ink(rect(6, 18.25, 12, 3.75, t.B ? 1.4 : 0.5));
  } },
  library: { name: "Library", idea: "Books on a shelf, one leaning on the rest", draw(t) {
    const w = t.w;
    if (t.s) {
      const lean = poly([[0.75, 4.1], [3.6, 3.2], [6.3, 12], [3.4, 12.9]]);
      t.ink(rect(0.5, 13.75, 15, 1.5));
      t.ink(lean);
      t.form(rect(7, 1, 4.25, 11.75, t.B ? 1 : 0), { side: "light", foot: false, marks: [rect(t.A || t.on ? 7 : 8.5, 3.75, t.A || t.on ? 4.25 : 1.25, 1.25)] });
      return t.form(rect(t.A || t.on ? 12.25 : 11.25, 3.5, t.A || t.on ? 3 : 4.25, 9.25, t.B ? 1 : 0), { side: "dark", foot: false });
    }
    t.ink(rect(1, t.big ? 21 : 20.75, 22, t.B ? 2.25 : 1.75));
    const lean = poly([[1.2, 6.6], [5.2, 5.2], [9.2, 17.8], [5, 19.2]]);
    const gap = t.A || t.on ? 0.7 : 0, r = t.B ? 1.25 : 0;
    t.form(lean, { side: "light", foot: false, marks: t.big ? [line("M3.1,9.3L6,8.3M6.4,15.6L8.4,14.9", 0.9)] : [] });
    const band = (x, y, ww, h) => rect(t.A || t.on ? x : x + w, y, t.A || t.on ? ww : ww - 2 * w, h);
    t.form(rect(10, 2, 6 - gap, 17.5, r), { side: "light", foot: false, marks: [band(10, 5, 6 - gap, 1.5), ...(t.big ? [band(10, 7.6, 6 - gap, 0.9), band(10, 15.4, 6 - gap, 0.9)] : [])] });
    return t.form(rect(16 + gap, 5.5, 6.5 - gap, 14, r), { side: "dark", foot: false, marks: t.C || t.big ? [rect(18 + gap / 2, 8.5, 2.75, t.big ? 3.6 : 3)] : [band(16 + gap, 14.5, 6.5 - gap, 1.5)] });
  } },
  learn: { name: "Learn", idea: "The scholar's cap", draw(t) {
    if (t.s) {
      t.form("M3.5,7.5H12.5V11.5C11.5,13.2 10,14 8,14C6,14 4.5,13.2 3.5,11.5Z", { foot: true });
      t.form(poly([[8, 1.5], [15.75, 5.5], [8, 9.5], [0.25, 5.5]]), { over: true, foot: false });
      return t.ink(rect(14, 5.5, 1.5, 6.5));
    }
    t.form("M5.5,11H18.5V17C17,19.6 14.8,21 12,21C9.2,21 7,19.6 5.5,17Z", { foot: true });
    t.form(poly([[12, 2.5], [23.5, 8.25], [12, 14], [0.5, 8.25]]), { over: true, foot: false, marks: t.big ? [rect(11.2, 7.6, 1.6, 1.3, 0.5)] : [] });
    t.ink(rect(21, 8.25, t.big ? 1.3 : 1.75, 7));
    return t.ink(t.A ? poly([[20.3, 16.4], [23.4, 16.4], [23.4, 20], [20.3, 20]].map(([x, y]) => [x, y])) : rect(20.4, 15.2, t.big ? 2.5 : 3, 4.2, 1));
  } },
  you: { name: "You", idea: "A person in the bandana", draw(t) {
    const flat = t.A || t.on;
    if (t.s) {
      const body = t.A ? poly([[1.25, 15.5], [1.25, 13.2], [4.25, 10.9], [11.75, 10.9], [14.75, 13.2], [14.75, 15.5]]) : "M1.25,15.5C1.25,12.4 4,10.8 8,10.8C12,10.8 14.75,12.4 14.75,15.5Z", head = circ(7, 5, 4.75);
      t.cut(grow(head, 1)).form(body, { side: "dark", foot: false });
      if (t.B && !t.on) t.cut(body).ink(rim(body, 1.5));
      if (flat) t.ink(head).cut(rect(0, 4.4, 12.2, 1.1)); else t.ink(rim(head, 1.4), both(head, rect(0, 0, 16, 4.6)));
      const eyes = [4.4, 7.6].map((x) => rect(x, 6.2, 1.3, 1.7, 0.6));
      flat ? t.cut(...eyes) : t.ink(...eyes);
      return t.ink(poly([[11, 2.4], [15.6, 0.7], [14.6, 3.3], [15.8, 5.9], [11, 4.6]]));
    }
    const body = t.A ? poly([[2, 22.75], [2, 19.6], [6.25, 16.2], [17.75, 16.2], [22, 19.6], [22, 22.75]]) : "M2,22.75C2,18.4 6,16.2 12,16.2C18,16.2 22,18.4 22,22.75Z";
    const head = circ(10.75, 7.75, 6.75), brow = t.big ? 6.9 : 6.7;
    t.form(body, { foot: true, side: "dark", marks: t.big && !t.B ? [poly([[9.4, 16], [14.6, 16], [12, 19.4]])] : [] });
    const dots = t.big ? [[5.9, 5.2], [8.3, 3.2], [8.3, 5.4], [10.75, 4.3], [13.2, 3.2], [13.2, 5.4], [15.6, 5.2]].map(([x, y]) => circ(x, y, 0.55)) : [];
    if (flat) t.ink(head).cut(rect(0, brow, 17.6, t.big ? 1 : 1.4), ...dots);
    else t.ink(rim(head, t.w), both(head, rect(0, 0, 24, brow + 0.2))).cut(...dots);
    const eyes = [7, 11.6].map((x) => rect(x, t.big ? 8.9 : 9.1, t.big ? 1.35 : 1.6, t.big ? 2.1 : 2.2, 0.7));
    flat ? t.cut(...eyes) : t.ink(...eyes);
    return t.ink(poly([[16.4, 4.1], [23.2, 1.4], [21.8, 5.1], [23.6, 8.8], [16.4, brow + 0.2]]));
  } },

  /* ── Places ── */
  missions: { name: "Missions", idea: "A target, hit in the middle", draw(t) {
    if (t.s) {
      t.form(circ(7.25, 8.75, 6.75), { axis: 7.25, foot: true });
      if (t.A || t.on) t.cut(less(circ(7.25, 8.75, 4.6), circ(7.25, 8.75, 2.4)));
      else if (t.B) t.ink(circ(7.25, 8.25, 2.1)); else t.ink(both(circ(7.25, 8.75, 2.75), rect(0, 0, 7.25, 16))).cut(both(circ(7.25, 8.75, 2.75), rect(7.25, 0, 9, 16)));
      const shaft = bar(7.25, 8.75, 13, 3, 1.5);
      t.cut(both(grow(shaft, 1.1), poly([[8.6, 7.4], [20, -6], [20, 14]])));
      return t.ink(shaft, poly([[11.2, 4.8], [11.2, 2.6], [13.6, 0.2], [13.8, 2.2], [15.8, 2.4], [13.4, 4.8]]));
    }
    t.form(circ(11, 13, 10), { axis: 11, foot: true });
    const ring = (a, b) => less(circ(11, 13, a), circ(11, 13, b));
    if (t.A || t.on) t.cut(t.big ? ring(8, 6.8) : ring(7.4, 5.6), t.big ? ring(4.9, 3.7) : "M0,0Z", ...(t.big ? [] : [ring(2.9, 1.5)]));
    else if (t.B) t.ink(t.big ? ring(5.8, 4.6) : ring(5, 3.5), circ(11, 13, t.big ? 1.6 : 0.1));
    else { const m = t.big ? union(ring(7, 5.8), ring(3.8, 0)) : ring(5.6, 3.7), L = rect(0, 0, 11, 30), R = rect(11, 0, 20, 30); t.ink(both(m, L)).cut(both(m, R)); if (!t.big) t.ink(both(circ(11, 13, 1.7), L)); }
    const shaft = bar(11, 13, 19.5, 4.5, t.big ? 1.4 : 1.75);
    t.cut(both(grow(shaft, t.big ? 0.9 : 1.2), poly([[12.4, 11.6], [30, -9], [30, 20]])));
    return t.ink(shaft, poly([[16.6, 7.4], [16.6, 4], [20.4, 0.2], [20.7, 3.3], [23.8, 3.6], [20, 7.4]]));
  } },
  today: { name: "Today's mission", idea: "Today's leaf of the calendar, with the target on it", draw(t) {
    if (t.s) {
      const d = t.box(1, 2, 14, 13.5);
      if (t.A || t.on) { t.ink(d).cut(rect(1, 5, 14, 1.25), less(circ(8, 10.4, 3.2), circ(8, 10.4, 1.5))); if (t.B) t.cut(rect(1, 0, 0, 0)); }
      else { t.form(d, { side: t.C ? rect(8, 6.4, 20, 20) : "light", foot: t.B }); t.ink(rect(1, 3.5, 14, 2)); const c = circ(8, t.B ? 9.6 : 10.4, t.B ? 1.9 : 2.3); t.C ? t.ink(both(c, rect(0, 0, 8, 20))).cut(both(c, rect(8, 0, 8, 20))) : t.ink(c); }
      return t.cut(rect(3.6, 0, 3, 3.4), rect(9.4, 0, 3, 3.4)).ink(rect(4.35, 0.5, 1.5, 2.9), rect(10.15, 0.5, 1.5, 2.9));
    }
    const d = t.box(2, 3.5, 20, 19), cy = t.B && !t.on ? 14.2 : 15.4;
    const ring = (a, b) => less(circ(12, cy, a), circ(12, cy, b));
    if (t.A || t.on) t.ink(d).cut(rect(2, 8, 20, t.big ? 1 : 1.4), ...(t.big ? [ring(5.2, 4.1), ring(2.7, 0)] : [ring(4.4, 2)]));
    else {
      t.form(d, { side: t.C ? rect(12, 9.5, 20, 20) : "light", foot: t.B });
      t.ink(rect(2, 6, 20, 2.6));
      const m = t.B ? (t.big ? union(ring(4.1, 3), circ(12, cy, 1.4)) : union(ring(4, 2.5), circ(12, cy, 0.9))) : t.big ? union(ring(4.8, 3.6), circ(12, cy, 1.7)) : union(ring(4.6, 3), circ(12, cy, 1.4));
      t.C ? t.ink(both(m, rect(0, 0, 12, 30))).cut(both(m, rect(12, 0, 12, 30))) : t.ink(m);
    }
    const p = t.big ? 1.5 : 1.75;
    return t.cut(rect(6.5 - p / 2 - 0.9, 0, p + 1.8, 5.9), rect(17.5 - p / 2 - 0.9, 0, p + 1.8, 5.9)).ink(rect(6.5 - p / 2, 1.25, p, 4.2), rect(17.5 - p / 2, 1.25, p, 4.2));
  } },
  leaderboards: { name: "Leaderboards", idea: "Three steps, the first place highest, and a star over it", draw(t) {
    if (t.s) {
      t.ink(star(8, 3, 3, 0.48));
      if (t.A || t.on) return t.ink(rect(0.5, 9.5, 4.3, 6), rect(5.85, 7, 4.3, 8.5), rect(11.2, 11.5, 4.3, 4));
      t.form(rect(0.5, 9.5, 6, 6, t.B ? 1 : 0), { side: "light" });
      t.form(rect(9.5, 11.5, 6, 4, t.B ? 1 : 0), { side: "dark" });
      return t.form(rect(5, 7, 6, 8.5, t.B ? 1 : 0), {});
    }
    t.ink(star(12, 4.4, 4, 0.48));
    const u = t.big ? [one(10.7, 12, 5.4, 1.1)] : [one(10.4, 12.2, 5, 1.4)];
    const lo = t.big ? [rect(3.4, 16.7, 2.6, 0.9), rect(3.4, 18.5, 2.6, 0.9)] : [];
    if (t.A || t.on) {
      const q = t.big ? 0.8 : 0.7;
      return t.ink(rect(1, 13.5, 7.35 - q, 9), rect(8.35, 9.75, 7.3, 12.75), rect(15.65 + q, 16.5, 7.35 - q, 6)).cut(...u, ...lo);
    }
    t.form(rect(1, 13.5, 8.5, 9, t.B ? 1.5 : 0), { side: "light" });
    t.form(rect(14.5, 16.5, 8.5, 6, t.B ? 1.5 : 0), { side: "dark" });
    return t.form(rect(7.75, 9.75, 8.5, 12.75, t.B ? 1.5 : 0), { marks: u, side: "light" });
  } },
  wordlists: { name: "Word lists", idea: "Words down a page, from A to C", draw(t) {
    const heavy = t.A || t.on, k = heavy ? 1.25 : 1;
    if (t.s) {
      const h = heavy ? 2.25 : 1.75;
      t.ink(capA(0.5, 0.75, 6.2, 6.25, 1.5 * k), capB(1, 9, 5.2, 6.25, 1.4 * k));
      return t.ink(rect(8.5, 3 - h / 2 + 1.2, 7, h), rect(8.5, 12.3 - h / 2, t.B ? 7 : 5, t.B && !t.on ? 2.5 : h));
    }
    const q = t.big ? 1.2 * k : 1.45 * k, h = (t.big ? 1.6 : 1.9) * (heavy ? 1.3 : 1), y = [1.25, 9, 16.75], H = 6;
    t.ink(capA(1, y[0], 6.4, H, q * 1.05), capB(1.6, y[1], 5.2, H, q), capC(1.3, y[2], 5.8, H, q));
    [[13, 0], [8.5, 1], [11, 2]].forEach(([w, i]) => t.ink(t.big ? union(rect(10, y[i] + 0.9, w, h), rect(10, y[i] + 3.7, w * 0.62, h)) : rect(10, y[i] + H / 2 - h / 2 + (i === 2 && t.B && !t.on ? -0.2 : 0), w, i === 2 && t.B && !t.on ? 3 : h)));
    return t;
  } },
  lessons: { name: "All lessons", idea: "The blackboard on its easel", draw(t) {
    if (t.s) {
      t.ink(bar(5, 11, 2.75, 15.75, 1.75), bar(11, 11, 13.25, 15.75, 1.75));
      return t.form(t.box(0.5, 1, 15, 10.75), { over: t.B || t.C, side: "edge", marks: [t.C ? capA(5.2, 3.2, 5.6, 6, 1.5) : capA(5.2, t.B ? 2.9 : 3.4, 5.6, t.B ? 5 : 6, 1.4)] });
    }
    const w = t.big ? 1.5 : 2;
    t.ink(bar(8, 16, 4.75, 23, w), bar(16, 16, 19.25, 23, w));
    if (t.big) t.ink(rect(7, 19, 10, 1));
    const m = t.big ? [capA(4.4, 5.2, 6.4, 7.4, 1.25), lowA(13, 8.2, 2.25, 1.15), rect(18.4, 5.6, 1, 7), t.B ? "M0,0Z" : rect(4.4, 13.7, t.C && !t.on ? 12 : 15.2, 0.9)] : [capA(8, t.B ? 4.8 : 5.4, 8, t.B ? 7.6 : 8.2, 1.8)];
    t.form(t.box(1, 2.5, 22, 14.5), { over: true, side: "edge", marks: t.big ? m.filter((_, i) => i !== 2) : m });
    return t.ink(rect(10.9, 0.75, 2.2, 2.5));
  } },
  bests: { name: "Personal bests", idea: "The stopwatch, with a star for its best time", draw(t) {
    if (t.s) {
      t.ink(rect(5.75, 0.25, 4.5, 1.75), rect(7.25, 1, 1.5, 2.5), bar(12.2, 4.6, 13.9, 2.9, 1.75));
      return t.form(circ(8, 9.25, 6.5), { marks: [star(8, t.B && !t.on ? 8.9 : 9.2, t.A || t.on ? 4 : 3.7, 0.47)], foot: t.B, side: "edge" });
    }
    t.ink(rect(8.75, 0.75, 6.5, 2.25), rect(11, 1.5, 2, 3.5), bar(18.2, 7, 20.9, 4.3, t.big ? 1.8 : 2.25));
    const ticks = t.big ? [0, 90, 180, 270].map((a) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return bar(12 + c * 7.9, 13.75 + s * 7.9, 12 + c * 6.3, 13.75 + s * 6.3, 1); }) : [];
    return t.form(circ(12, 13.75, 9.25), { marks: [star(12, t.B && !t.on ? 13.3 : 13.9, t.big ? 5 : 5.6, 0.47), ...(t.B || (t.C && !t.on) ? ticks.filter((_, i) => i !== 1 && !(t.C && i === 0)) : ticks)], side: "edge" });
  } },
  shop: { name: "Shop", idea: "A stall under its striped awning", draw(t) {
    if (t.s) {
      const solid = t.A || t.on;
      if (solid) t.ink(rect(2, 8.5, 12, 7)).cut(rect(5.75, 10.75, 4.5, 4.75));
      else t.form(rect(2, 6, 12, 9.5, t.B ? 1.25 : 0), { marks: t.B ? [] : [rect(5.75, 10.25, 4.5, 5.25)], side: "split" });
      const aw = "M2.5,1H13.5L15.5,6V6.6A1.88,1.88 0 0 1 11.75,6.6A1.88,1.88 0 0 1 8,6.6A1.88,1.88 0 0 1 4.25,6.6A1.88,1.88 0 0 1 .5,6.6V6Z";
      t.cut(grow(aw, solid ? 1 : 0));
      const str = union(poly([[5.4, 0], [8, 0], [8, 9], [4.25, 9], [4.25, 5]]), poly([[10.6, 0], [15, 0], [16, 9], [11.75, 9], [11.75, 5]]));
      if (solid) return t.ink(aw).cut(both(line("M5.4,1L4.25,5.6V9M8,1V9M10.6,1L11.75,5.6V9", 1), aw));
      return t.ink(rim(aw, t.w), both(aw, str));
    }
    const solid = t.A || t.on, aw = "M4,2H20L23,9V9.9A2.75,2.75 0 0 1 17.5,9.9A2.75,2.75 0 0 1 12,9.9A2.75,2.75 0 0 1 6.5,9.9A2.75,2.75 0 0 1 1,9.9V9Z";
    const door = t.big ? [rect(13.6, 15, 3.9, 7.5), rect(6, 15, 5, 3.6)] : [rect(8.5, 15.5, 7, 7)];
    if (solid) t.ink(rect(3, 12, 18, 10.5)).cut(...door);
    else t.form(rect(3, 8, 18, 14.5, t.B ? 1.75 : 0), { marks: t.B ? (t.big ? [rim(rect(6.4, 14.4, 5, 3.4), 1), rect(14, 14.4, 1.1, 6), rect(17, 14.4, 1.1, 6), rect(14, 14.4, 4, 1.1)] : [rect(8.5, 14.5, 1.5, 6), rect(14, 14.5, 1.5, 6), rect(8.5, 14.5, 7, 1.5)]) : door });
    t.cut(grow(aw, solid ? t.g : 0));
    const cutl = line("M8.2,2L6.5,8.5V13M12,2V13M15.8,2L17.5,8.5V13", t.big ? 0.9 : 1.2);
    if (solid) return t.ink(aw).cut(both(cutl, aw));
    const str = union(poly([[8.2, 0], [12, 0], [12, 14], [6.5, 14], [6.5, 8.5]]), poly([[15.8, 0], [24, 0], [24, 14], [17.5, 14], [17.5, 8.5]]));
    return t.ink(rim(aw, t.w), both(aw, str));
  } },
  trades: { name: "Trades", idea: "Two boxes changing hands", draw(t) {
    if (t.s) {
      const go = (x0, y, dir) => { const X = (x) => (dir > 0 ? x0 + x : x0 - x); return [poly([[X(5.5), y - 0.85], [X(10.3), y - 0.85], [X(10.3), y + 0.85], [X(5.5), y + 0.85]]), poly([[X(10), y - 3.4], [X(15), y], [X(10), y + 3.4]])]; };
      const [a, b] = [go(0.5, 4, 1), go(15.5, 12, -1)];
      t.ink(...a, ...b);
      t.form(rect(0.5, 1.75, 4.5, 4.5, t.B ? 1 : 0), { side: "light", foot: false });
      return t.form(rect(11, 9.75, 4.5, 4.5, t.B ? 1 : 0), { side: "dark", foot: false });
    }
    const h = t.big ? 0.8 : 1.05;
    const go = (x0, y, dir) => { const X = (x) => (dir > 0 ? x0 + x : x0 - x); return [poly([[X(8.75), y - h], [X(15.2), y - h], [X(15.2), y + h], [X(8.75), y + h]]), t.A || t.C ? poly([[X(15), y - 4.75], [X(22), y], [X(15), y + 4.75]]) : poly([[X(15), y - 4.5], [X(22), y], [X(15), y + 4.5]])]; };
    t.ink(...go(1, 6.25, 1), ...go(23, 17.75, -1));
    const m = (x, y) => (t.big ? [rect(x + 2.7, y + (t.B ? 0 : 0), 1.6, 2.8)] : []);
    t.form(rect(1, 2.75, 7, 7, t.B ? 1.75 : t.C ? 0.5 : 0), { side: "light", marks: m(1, 2.75), foot: t.B });
    return t.form(rect(16, 14.25, 7, 7, t.B ? 1.75 : t.C ? 0.5 : 0), { side: "dark", marks: m(16, 14.25), foot: t.B });
  } },
  duels: { name: "Duels", idea: "Crossed swords", draw(t) {
    const mir = (pts, W) => pts.map(([x, y]) => [W - x, y]);
    const S = t.s ? 16 : 24, k = t.s ? 1 : 1.5, sw = [];
    /* One sword, on the 16 grid: the blade from its point to the guard. */
    const bw = t.s ? 1.55 : t.big ? 1.45 : 1.5;
    const blade = [[15.3, 0.7], [15.1, 0.7 + bw * 1.9], [6.35 - 0.0 + bw * 0.35, 11.65 + bw * 0.35 - 1], [5.35 - bw * 0.35, 9.65 - bw * 0.35 + 0], [15.3 - bw * 1.9, 0.9]];
    const guard = [[2.6, 8.2], [3.8, 7], [9, 12.2], [7.8, 13.4]];
    const grip = [[4.4, 10.4], [5.6, 11.6], [2.6, 14.6], [1.4, 13.4]];
    const pom = [[1.5, 12.4], [3.6, 14.5], [2.4, 15.7], [0.3, 13.6]];
    const sc = (p) => p.map(([x, y]) => [x * k, y * k]);
    const one = (m, side) => {
      const q = (p) => poly(m ? mir(sc(p), S) : sc(p));
      const b = q(blade);
      t.cut(grow(union(b, q(guard)), t.g));
      if (t.C && side === "light" && !t.on) t.form(b, { side: "light" }); else if (t.B && !t.on) t.form(b, { side: "light", foot: false }); else t.ink(b);
      if (t.big && (t.A || t.on || (t.C && side === "dark"))) { const c = q([[14, 2], [14.25, 2.3], [7, 10.3], [6.5, 9.8]]); t.cut(c); }
      t.ink(q(grip), t.A ? q(pom) : (() => { const c = [1.9 * k, 14.1 * k]; return circ(m ? S - c[0] : c[0], c[1], (t.s ? 1.55 : 1.5) * k); })());
      const g = q(guard); t.cut(grow(g, 0)).ink(g);
    };
    one(true, "light"); one(false, "dark");
    return t;
  } },
  races: { name: "Races", idea: "The checkered flag", draw(t) {
    if (t.s) {
      t.ink(rect(1, 0.5, 1.75, 15.25, t.A ? 0 : 0.5));
      const c = "M3.75,1.5C6,0.4 7.6,0.6 9.4,1.5S13,2.5 15.25,1.4V9.6C13,10.7 11.2,10.6 9.4,9.7S6,8.6 3.75,9.7Z";
      const cell = (x, y) => rect(3.75 + x * 3.83, 0.2 + y * 3.55, 3.83, 3.55);
      const chk = union(cell(0, 0), cell(2, 0), cell(1, 1), cell(0, 2), cell(2, 2));
      return t.on || t.A ? t.ink(c).cut(both(less(c, chk), t.A || t.on ? grow(union(cell(1, 0), cell(0, 1), cell(2, 1), cell(1, 2)), -0) : c)).ink(t.on ? rim(c, 1.1) : "M0,0Z") : t.ink(rim(c, 1.1), both(c, chk));
    }
    t.ink(rect(2, 1, t.big ? 1.6 : 2, 22, t.A ? 0 : 0.6));
    const c = "M5,3C8.2,1.3 11,1.7 13.8,3S19.6,4.4 22.6,2.8V14.6C19.6,16.2 16.6,16 13.8,14.8S8.2,13.1 5,14.8Z";
    const nx = t.big && !t.A ? 6 : 4, ny = t.big && !t.A ? 4 : 3, cw = 17.6 / nx, ch = 14.4 / ny, cells = [];
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) if ((i + j) % 2 === 0) {
      const o = (x) => 1.0 * Math.sin(((x - 5) / 17.6) * Math.PI * 2) * -0.8 + 0;
      const x = 5 + i * cw, y = 1.4 + j * ch;
      cells.push(poly([[x, y + o(x)], [x + cw, y + o(x + cw)], [x + cw, y + ch + o(x + cw)], [x, y + ch + o(x)]]));
    }
    const chk = both(c, union(...cells));
    if (t.A) return t.ink(chk);
    return t.ink(rim(c, t.on ? 1.6 : t.big ? 1 : 1.25), chk, ...(t.on ? [] : []));
  } },
  texts: { name: "Your texts", idea: "A page of your own, with the pen still on it", draw(t) {
    if (t.s) {
      const pg = t.A ? poly([[1, 0.5], [9, 0.5], [13, 4.5], [13, 15.5], [1, 15.5]]) : round([[1, 0.5], [9, 0.5], [13, 4.5], [13, 15.5], [1, 15.5]], t.B ? [2, 0.5, 0.5, 2, 2] : 0);
      t.form(pg, { side: "light", marks: [rect(3.75, 5, 4.5, 1.5), rect(3.75, 8, t.B ? 3.5 : 3, 1.5)] });
      const pen = poly([[5.6, 14.2], [6.2, 11.4], [12.9, 4.7], [15.1, 6.9], [8.4, 13.6]]);
      return t.cut(grow(pen, 1.1)).ink(pen);
    }
    const pts = [[2, 1.5], [13, 1.5], [19, 7.5], [19, 22.5], [2, 22.5]];
    const pg = t.A ? poly(pts) : round(pts, t.B ? [2.75, 1, 1, 2.75, 2.75] : [1, 0, 0, 1, 1]);
    const L = t.big ? [rect(5, 6, 5.5, 1.2), rect(5, 9, 9, 1.2), rect(5, 12, 6, 1.2), rect(5, 15, 3.5, 1.2)] : [rect(5.5, 7.5, 6, 1.75), rect(5.5, 11.5, 5, 1.75)];
    t.form(pg, { side: "light", marks: L });
    if (t.C && !t.on) t.ink(poly([[13, 1.5], [19, 7.5], [13, 7.5]]));
    if (t.big) t.C && !t.on ? t : t.A || t.on ? t.cut(line("M12.6,1.5V7.9H19", 0.9)) : t.ink(line("M12.6,1.5V7.9H19", 1.1));
    const body = poly([[9.9, 17.2], [18.9, 8.2], [22, 11.3], [13, 20.3]]), tip = poly([[9, 21.3], [9.7, 17.9], [12.4, 20.6]]);
    t.cut(grow(union(body, tip), t.g));
    if (t.A || t.on || !t.B) t.ink(union(body, tip), poly([[9, 21.3], [9.9, 17.2], [13, 20.3]]));
    if (t.B && !t.on) t.ink(rim(body, t.w), poly([[9, 21.3], [9.9, 17.2], [13, 20.3]]));
    if (t.big) t.cut(line("M16.6,9.6L20.6,13.6", 0.8));
    return t;
  } },
  stats: { name: "Stats", idea: "Columns stacked out of keys", draw(t) {
    if (t.s) {
      const cols = [[0.5, 1], [5.75, 2], [11, 3]];
      cols.forEach(([x, n], i) => { for (let j = 0; j < n; j++) t.form(rect(x, 10.75 - j * 5.15, 4.5, 4.5, t.B ? 1.1 : t.A ? 0 : 0.4), { side: i === 0 ? "light" : i === 1 ? "split" : "dark", axis: x + 2.25, foot: false }); });
      return t;
    }
    [[1, 1], [8.75, 2], [16.5, 3]].forEach(([x, n], i) => {
      for (let j = 0; j < n; j++) {
        const y = 16 - j * 7.35, d = t.A ? chamfer(x, y, 6.5, 6.5, 1) : rect(x, y, 6.5, 6.5, t.B ? 1.75 : 0.6);
        const m = t.big && t.A ? [rim(rect(x + 1, y + 0.8, 4.5, 4, 0.7), 0.7)] : [];
        t.form(d, { side: i === 0 ? "light" : i === 1 ? "split" : "dark", axis: x + 3.25, marks: m, foot: t.B });
      }
    });
    return t;
  } },
  settings: { name: "Settings", idea: "The gear", draw(t) {
    const c = t.mid, n = 8, R = t.s ? 7.75 : 11.25, r = t.s ? 5.6 : 8.2, tw = t.s ? 1.75 : 2.5, h = t.s ? 2.4 : 3.4;
    let d = circ(c, c, r);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI) / 4 + (t.C || t.A ? 0 : 0), ux = Math.cos(a), uy = Math.sin(a), b0 = r - 1.5, W = tw, W2 = t.A ? tw * 0.86 : tw * 0.72;
      d = union(d, poly([[c + ux * b0 - uy * W, c + uy * b0 + ux * W], [c + ux * R - uy * W2, c + uy * R + ux * W2], [c + ux * R + uy * W2, c + uy * R - ux * W2], [c + ux * b0 + uy * W, c + uy * b0 - ux * W]]));
    }
    if (t.A) return t.ink(d).cut(circ(c, c, h), ...(t.big ? [less(circ(c, c, 6.4), circ(c, c, 5.5))] : []));
    if (t.on) return t.ink(d).cut(circ(c, c, h));
    if (t.B && t.s) return t.form(d, { foot: true });
    if (t.B) { t.form(d, { foot: true }); return t.ink(less(circ(c, c - 0.3, h), circ(c, c - 0.3, h - t.w))); }
    return t.form(less(d, circ(c, c, t.s ? 2 : 3)), {});
  } },

  /* ── Signs ── */
  check: { name: "Check", sign: true, idea: "Done", draw(t) {
    if (t.A) return t.ink(t.s ? poly([[1.5, 7], [6, 10.6], [14.5, 2.4], [14.5, 6.6], [6, 14.6], [1.5, 11]]) : poly([[2.5, 10.8], [9, 16], [21.5, 4], [21.5, t.big ? 8.6 : 9.4], [9, t.big ? 20.9 : 21.4], [2.5, t.big ? 15.6 : 16.2]]));
    const o = t.on ? 0.9 : 0;
    if (t.B) return t.ink(line(t.s ? "M2,8.6L6.2,12.6L14.2,3.6" : "M3,12.8L9.2,18.8L21.2,5.4", (t.s ? 2 : t.big ? 2 : 2.4) + o, "butt", "round"));
    return t.ink(t.s ? poly([[1.6, 9], [2.7, 8], [6, 10.6], [13.4, 2], [15, 3.2], [6.4, 14.4]]) : poly([[2.4, 13.4], [3.8, 12.1], [9, 16], [20.2, 3.2], [22.4, 4.9], [9.6, 21.2]]));
  } },
  close: { name: "Close", sign: true, idea: "Shut", draw(t) {
    const [a, b] = t.s ? [2.75, 13.25] : [4, 20];
    if (t.A) { const w = t.s ? 3 : t.big ? 3.5 : 4; t.ink(bar(a, a, b, b, w), bar(b, a, a, b, w)); return t.big ? t.cut() : t; }
    if (t.B) return t.ink(bar(a, a, b, b, t.s ? 2 : t.big ? 2 : 2.4), bar(b, a, a, b, t.s ? 2 : t.big ? 2 : 2.4));
    return t.ink(bar(b, a, a, b, t.s ? 1.4 : t.big ? 1.4 : 1.7), bar(a, a, b, b, t.s ? 2.9 : t.big ? 3.4 : 3.8));
  } },
  chevron: { name: "Chevron", sign: true, idea: "Onward", draw(t) {
    if (t.A) return t.ink(t.s ? poly([[4, 2], [7.6, 2], [12.8, 8], [7.6, 14], [4, 14], [9.2, 8]]) : poly([[6, 3], [t.big ? 10.4 : 11.2, 3], [18.8, 12], [t.big ? 10.4 : 11.2, 21], [6, 21], [t.big ? 14.2 : 13.6, 12]]));
    if (t.B) return t.ink(line(t.s ? "M5.5,2.5L11,8L5.5,13.5" : "M8.5,4L16.5,12L8.5,20", t.s ? 2 : t.big ? 2 : 2.4, "butt", "round"));
    return t.ink(t.s ? poly([[4.8, 2.9], [5.8, 1.9], [12.2, 8], [6.4, 14.4], [4.3, 12.3], [9.4, 8]]) : poly([[7.4, 4.3], [8.6, 3.1], [18.3, 12], [9.4, 21.6], [6.6, 18.8], [14.4, 12]]));
  } },
  search: { name: "Search", sign: true, idea: "The glass", draw(t) {
    const [cx, r] = t.s ? [6.5, 5.75] : [10, 8.5], e = t.s ? 15 : 22.25, q = cx + r * 0.7071;
    const ring = less(circ(cx, cx, r), circ(cx, cx, r - (t.A ? (t.s ? 2.1 : t.big ? 2.4 : 2.9) : t.s ? 1.5 : t.big ? 1.5 : 1.75)));
    if (t.A) { const o = t.s ? 0.75 : 1; return t.ink(ring, bar(q + o, q + o, e, e, t.s ? 3 : 4.2)); }
    if (t.B) { t.ink(ring, bar(q - 0.4, q - 0.4, q + 1.5, q + 1.5, t.w)); return t.ink(line(open([[q + 1.2, q + 1.2], [e - 0.8, e - 0.8]]), t.s ? 2.75 : t.big ? 3.2 : 3.6, "round")); }
    const o = t.s ? 0.45 : 0.6; t.ink(less(circ(cx, cx, r), circ(cx - o, cx - o, r - (t.s ? 1.9 : t.big ? 1.9 : 2.2))));
    return t.ink(bar(q - 0.4, q - 0.4, e, e, t.s ? 2.6 : t.big ? 3 : 3.4));
  } },
  play: { name: "Play", sign: true, idea: "Start", draw(t) {
    const p = t.s ? [[3.5, 1.5], [14.5, 8], [3.5, 14.5]] : [[5, 2.25], [21.5, 12], [5, 21.75]];
    if (t.A) return t.ink(t.s ? poly([[3.5, 1.5], [5.2, 1.5], [14.5, 7.2], [14.5, 8.8], [5.2, 14.5], [3.5, 14.5]]) : poly([[5, 2.5], [7.4, 2.5], [21, 10.7], [21, 13.3], [7.4, 21.5], [5, 21.5]]));
    if (t.B) return t.form(round(p, t.s ? 1.75 : 2.5), { foot: true });
    return t.form(poly(p), { side: rect(-5, t.mid, 60, 60) });
  } },
  info: { name: "Info", sign: true, idea: "More about this", draw(t) {
    const c = t.mid, r = t.s ? 7 : 10.5, w = t.s ? 2 : t.big ? 2.2 : 2.5;
    const y = t.B && !t.on ? -0.6 : 0;
    const i = t.s ? union(rect(c - w / 2, 3.75 + y, w, 2), rect(c - w / 2, 7 + y, w, 5)) : union(rect(c - w / 2, 5.6 + y, w, 2.7), rect(c - w / 2, 10.2 + y, w, 7.6));
    if (t.A && !t.s) return t.form(poly([0, 1, 2, 3, 4, 5, 6, 7].map((k) => { const a = ((k + 0.5) * Math.PI) / 4; return [c + (r + 0.6) * Math.cos(a), c + (r + 0.6) * Math.sin(a)]; })), { marks: [i] });
    return t.form(circ(c, c, r), { marks: [i], side: "edge" });
  } },
};
export const IDS = Object.keys(ICONS);

export function drawIcon(id, style, size, on = false) {
  /* The stamp has one drawing for each size; the tile behind it is the
     page's own (board.css). */
  const t = new Icon(style, size, style === "stamp" ? false : on);
  ICONS[id].draw(t);
  return t.out(size === 48 ? 2 : 1);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = {};
  for (const st of STYLES) { out[st] = {}; for (const id of IDS) { out[st][id] = {}; for (const s of SIZES) { out[st][id][s] = drawIcon(id, st, s); if (st !== "stamp") out[st][id][s + "on"] = drawIcon(id, st, s, true); } } }
  writeFileSync(new URL("./icons.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
  for (const st of STYLES) { const k = (f) => (Object.values(out[st]).reduce((n, o) => n + Object.entries(o).filter(([q]) => f(q)).reduce((m, [, d]) => m + d.length, 0), 0) / 1024).toFixed(1); console.log(st, "KB: all", k(() => true), " 24 rest", k((q) => q === "24"), " 16", k((q) => q === "16")); }
}
