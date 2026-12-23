/* The twelve masters, second round: one version of each, drawn for 16, 20,
   24, and 48 px, at rest and filled. The rules they set are in STANDARD.md.
   node art/icons/masters.mjs  (writes masters.json) */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Icon, capA, capB, capC } from "./draw.mjs";
import { rect, circ, poly, round, star, bar, line, union, both, less, rim, grow, shift } from "./kit.mjs";
import { N } from "./pen20.mjs";
import { turn, boxPts, ring, F, Jl, one, key } from "./versions.mjs";
export const SIZES = [16, 20, 24, 48];
class M extends Icon {
  constructor(size, on) { super("keycap", size, on); this.z = size === 16 ? 0 : size === 20 ? 1 : 2; if (size === 20) { this.f = 2.5; this.mid = 10; this.g = 1.3; } if (size === 16) this.f = 2.25; }
  /* A value for 16, 20, and 24 px. */
  at(...v) { return v[this.z]; }
  nop() { return this; }
  mark(...s) { return this.on ? this.cut(...s) : this.ink(...s); }
}
const eyes = (t, x, y, d, w, h) => t.mark(rect(x, y, w, h, w / 2), rect(x + d, y, w, h, w / 2));
const knot = (x, y, k) => poly([[0, 0], [6.6, -2.7], [5.2, 1], [7, 4.6], [0, 2.9]].map(([a, b]) => [x + a * k, y + b * k]));

export const MASTERS = {
  /* Written on the 24 grid with the family's pen (pen20.mjs), as the rest of the family is. */
  practice: { name: "Practice", idea: "The keyboard, its rows and its space bar", pen20: true, draw(t) {
    const keys = (xs, y, w, r) => xs.map((x) => rect(x, y, w, w, r));
    t.form(rect(0.7, 3.4, 22.6, 17.4, 3.2), { marks: t.z ? [...keys([3.9, 7.45, 11, 14.55, 18.1], 7.1, 2.05, t.big ? 0.35 : 0), ...keys([5.65, 9.2, 12.75, 16.3], 10.6, 2.05, t.big ? 0.35 : 0), t.b(7.2, 14.2, 9.6, 2.05, 0.5)] : [...keys([4.4, 8.9, 13.4, 17.9], 7.2, 2.3, 0), t.b(6.4, 11.4, 11.2, 2.2, 0.4)] });
  } },
  compete: { name: "Compete", idea: "A cup made from a key", draw(t) {
    t.ink(line(t.at("M5,3H1.2V4.5C1.2,6.8 2.6,7.9 5,8M11,3H14.8V4.5C14.8,6.8 13.4,7.9 11,8", "M6.4,4.1H1.9V6C1.9,8.7 3.6,10 6.4,10.1M13.6,4.1H18.1V6C18.1,8.7 16.4,10 13.6,10.1", "M7.6,4.9H2.2V7.2C2.2,10.5 4.3,12.1 7.6,12.2M16.4,4.9H21.8V7.2C21.8,10.5 19.7,12.1 16.4,12.2"), t.big ? 1.3 : 1.6));
    const b = t.at([[3.9, 0.7], [12.1, 0.7], [11.5, 10], [4.5, 10]], [[4.8, 1.2], [15.2, 1.2], [14.4, 12.6], [5.6, 12.6]], [[5.6, 1.4], [18.4, 1.4], [17.4, 15], [6.6, 15]]);
    const bowl = round(b, t.at([1.4, 1.4, 2, 2], [1.8, 1.8, 2.5, 2.5], [2.2, 2.2, 3, 3])), base = t.at(10, 12.6, 15);
    /* The bowl narrows, so its seam is kept to the bottom, or it would run up the sides. */
    if (t.on) t.ink(bowl).cut(both(less(shift(bowl, 0, -t.f), shift(bowl, 0, -t.f - 1)), rect(0, base - t.f - t.at(1.7, 2.1, 2.5), 30, 20)));
    t[t.on ? "cut" : "nop"](...(t.z ? [t.at(0, star(10, 6, 3.05, 0.5), star(12, 7.1, 3.65, 0.5))] : []));
    if (!t.on) t.form(bowl, { marks: t.z ? [t.at(0, star(10, 6, 3.05, 0.5), star(12, 7.1, 3.65, 0.5))] : [] });
    t.ink(t.at(rect(7.2, 9.5, 1.6, 3.6), rect(9.1, 12, 1.8, 4), rect(10.9, 14.5, 2.2, 4.5)), t.at(rect(4.1, 12.7, 7.8, 2.6, 1), rect(5.2, 15.7, 9.6, 3, 1.1), rect(6.2, 18.8, 11.6, 3.5, 1.3)));
  } },
  library: { name: "Library", idea: "An open book", draw(t) {
    /* The owner's choice, December 22, 2026, in place of the crate, which read as a filing drawer. */
    const [x0, x1, c, y, top, bot, dip, mk] = t.at([0.4, 15.6, 8, 2.2, 3.8, 13.8, 1.5, [2.9, 5.6, 2.7, 1.3, 2.6]], [0.6, 19.4, 10, 2.7, 4.7, 17.2, 1.8, [3.5, 6.6, 3.7, 1.45, 3.2]], [0.8, 23.2, 12, 3.3, 5.6, 20.7, 2.1, [4.1, 7.9, 4.6, 1.65, 3.8]]);
    const m = (c - x0) * 0.42, half = (s) => { const X = (v) => (s < 0 ? c - v : c + v), w = c - x0; return `M${X(0)},${top}C${X(w * 0.24)},${y + 0.2} ${X(w - m * 0.9)},${y - 0.4} ${X(w)},${y + 0.3}V${bot - dip}C${X(w - m * 0.9)},${bot - dip - 0.7} ${X(w * 0.24)},${bot - dip - 0.1} ${X(0)},${bot}Z`; };
    const gut = t.at(1.4, 1.45, t.big ? 1.2 : 1.5), [lx, ly, lw, lh, st] = mk, line2 = t.z ? [0, 1] : [0];
    const words = line2.flatMap((i) => [rect(lx, ly + i * st, lw, lh, lh / 2), rect(2 * c - lx - lw, ly + i * st, lw, lh, lh / 2)]);
    t.form(union(half(-1), half(1)), { marks: [rect(c - gut / 2, top - (t.on ? 3 : 0), gut, bot - top - t.f * 0.4 + (t.on ? 3 : 0)), ...words] });
  } },
  learn: { name: "Learn", idea: "The scholar's cap, its board a keycap", draw(t) {
    const [cx, top, half, rise, th] = t.at([8, 1.1, 7.7, 3.9, 1.6], [10, 1.4, 9.6, 4.9, 2], [12, 1.6, 11.6, 5.9, 2.3]);
    t.form(t.at("M3.7,7.6H12.3V11.6C11.1,13.3 9.9,14.2 8,14.2C6.1,14.2 4.9,13.3 3.7,11.6Z", "M4.7,9.6H15.3V14.6C13.9,16.6 12.3,17.7 10,17.7C7.7,17.7 6.1,16.6 4.7,14.6Z", "M5.5,11.5H18.5V17.5C16.9,19.9 14.8,21.2 12,21.2C9.2,21.2 7.1,19.9 5.5,17.5Z"), { foot: true });
    const d = round([[cx, top], [cx + half, top + rise], [cx, top + 2 * rise], [cx - half, top + rise]], t.at(0.9, 1.1, 1.4));
    const T = t.on ? th + 0.7 : th; let all = d; for (let i = 0.4; i < T; i += 0.4) all = union(all, shift(d, 0, i)); all = union(all, shift(d, 0, T));
    t.cut(grow(all, t.at(1, 1.05, 1.1))).ink(all);
    t.on ? t.cut(less(shift(d, 0, t.at(0.8, 0.9, 1)), d)) : t.cut(less(d, rim(d, t.at(1.35, 1.4, t.w))));
    t.ink(t.at(rect(13.5, 6.6, 1.5, 6.4, 0.75), rect(17, 8.2, 1.5, 6), rect(20.6, 9.8, 1.6, 7)));
    if (t.z) t.ink(t.at(0, rect(16.4, 13.2, 2.7, 4, 1), rect(19.9, 16, 3, 4.7, 1.2)));
  } },
  you: { name: "You", idea: "A key in the bandana", draw(t) {
    const k = t.at(rect(0.7, 2, 11.4, 12.9, 2.9), rect(1.1, 2.7, 14, 15.7, 3.5), rect(1.3, 3.3, 16.6, 18.8, 4.1));
    if (t.on) t.form(k, { marks: [line(t.at("M0,6.7C4.2,7.6 8.6,7.4 13,6", "M0,8.1C5,9.2 10.4,8.9 16,7.2", "M0,9.6C6,10.8 12.4,10.6 19,8.6"), t.at(1.1, 1.2, 1.3))] });
    else { t.form(k, {}); t.ink(both(k, t.at("M0,0H16V5.8C11.4,7.3 5.4,7.4 0,6.5Z", "M0,0H20V7C14.2,8.9 6.6,9 0,7.9Z", "M0,0H24V8.4C17,10.6 8,10.8 0,9.4Z"))); }
    if (t.big) t.cut(...[[4.6, 6.6], [7.6, 5.4], [7.6, 8.1], [10.8, 6.6], [13.9, 5.4], [13.9, 7.9]].map(([x, y]) => circ(x, y, 0.55)));
    eyes(t, ...t.at([3.4, 8.7, 4.4, 1.5, 2.2], [4.5, 10.4, 5, 1.7, 2.6], [5.4, 12.4, 6, 1.9, 3]));
    t.ink(knot(...t.at([11.2, 3.5, 0.68], [14, 4.5, 0.84], [16.7, 5.4, 1])));
  } },
  bests: { name: "Personal bests", idea: "Your flag on the summit", draw(t) {
    const m = t.at([[0.3, 15.2], [6.4, 5.9], [8.8, 9.1], [10.6, 7.5], [15.7, 15.2]], [[0.5, 18.7], [8, 7.1], [11, 11], [13.1, 9.1], [19.5, 18.7]], [[0.6, 22.3], [9.6, 8.4], [13.1, 13], [15.7, 10.7], [23.4, 22.3]]);
    t.form(round(m, t.at([0.8, 0.6, 0.1, 0.6, 0.8], [1, 0.7, 0.1, 0.7, 1], [1.2, 0.9, 0.2, 0.9, 1.2])), {});
    t.ink(t.at(rect(5.7, 0.4, 1.4, 6.6, 0.4), rect(7.3, 0.6, 1.4, 8, 0.4), rect(8.8, 0.8, 1.6, 9, 0.4)), t.at(poly([[6.6, 0.5], [12.8, 2.6], [6.6, 4.7]]), poly([[8.2, 0.7], [15.6, 3.2], [8.2, 5.7]]), poly([[9.8, 0.9], [18.4, 3.8], [9.8, 6.7]])));
  } },
  missions: { name: "Missions", idea: "The map, with the objective ringed", draw(t) {
    const [a, b, c, d, hi, lo, H] = t.at([0.6, 5.5, 10.5, 15.4, 0.9, 2.7, 11.9], [0.8, 7, 13, 19.2, 1.4, 3.7, 14.8], [1, 8.4, 15.6, 23, 1.6, 4.4, 17.8]);
    const map = round([[a, lo], [b, hi], [c, lo], [d, hi], [d, hi + H], [c, lo + H], [b, hi + H], [a, lo + H]], t.at(0.5, 0.6, 0.8));
    t.form(map, { foot: true });
    const fw = t.at(1.2, 1.25, t.big ? 1.1 : 1.4), fold = rect(b - fw / 2, 0, fw, 24);
    t.on ? t.cut(fold) : t.ink(both(map, fold));
    const o = t.at([10.5, 7.4], [12.9, 9.2], [15.5, 11]), [r1, r2, r3, gap] = t.at([2.9, 1.5, 0, 3.8], [3.5, 2.2, 1, 4.4], [4.2, 2.8, 1.25, 5.2]);
    t.cut(both(circ(...o, gap), inset2(map, t.w)));
    if (t.on) t.ink(both(circ(...o, gap), map)).cut(ring(...o, r1, r2)).cut(...(r3 ? [] : [])); else t.ink(ring(...o, r1, r2), ...(r3 ? [circ(...o, r3)] : []));
    if (t.z) t.mark(...t.at(0, [[3.8, 12.9]], [[4.6, 12.2], [4.6, 15.8]]).map(([x, y]) => circ(x, y, t.at(0, 0.95, 1))));
  } },
  today: { name: "Today's mission", idea: "Today's leaf, with the ring from the map", draw(t) {
    const L = t.at([0.8, 2.1, 14.4, 13.3, 2.1], [1.3, 2.7, 17.4, 16.4, 2.4], [1.7, 3.3, 20.6, 19.3, 2.8]);
    t.form(rect(...L), {});
    t.on ? t.cut(t.at(rect(0, 5.4, 16, 1.1), rect(0, 6.4, 20, 1.2), rect(0, 7.6, 24, 1.3))) : t.ink(rect(L[0], t.at(3.5, 4.3, 5.3), L[2], t.at(1.9, 2.2, 2.7)));
    const [x1, x2, w, h, g] = t.at([3.9, 10.7, 1.4, 3.6, 0.8], [5.1, 13.4, 1.5, 4, 0.85], [6.2, 16, 1.8, 4.6, 0.95]);
    for (const x of [x1, x2]) t.cut(rect(x - g, 0, w + 2 * g, h + 0.6)).ink(rect(x, t.at(0.4, 0.6, 0.7), w, h, w / 2));
    const c = t.at([8, 9.5], [10, 11.9], [12, 14.1]); if (t.on) c[1] += t.at(0.2, 0.2, 0.3);
    t.mark(ring(...c, ...t.at([2.75, 1.35], [3.5, 2.2], [4.3, 2.9])), ...(t.z ? [circ(...c, t.at(0, 1, 1.3))] : []));
  } },
  leaderboards: { name: "Leaderboards", idea: "Three keys, first place highest", draw(t) {
    const [w, a, b, c, foot] = t.at([4.6, [0.2, 9.4], [5.7, 6.2], [11.2, 11], 15.4], [5.7, [0.6, 11.6], [7.15, 7.7], [13.7, 13.6], 19], [6.9, [0.7, 13.8], [8.55, 9.2], [16.4, 16.2], 22.7]);
    key(t, a[0], a[1], w, foot - a[1], { r: t.at(1.3, 1.6, 2) }); key(t, c[0], c[1], w, foot - c[1], { r: t.at(1.3, 1.6, 2) });
    key(t, b[0], b[1], w, foot - b[1], { r: t.at(1.3, 1.6, 2), marks: t.z ? [t.at(0, one(8.75, 10, 4.7, 1.05), one(10.4, 11.7, 5.8, t.big ? 1.2 : 1.3))] : [] });
    t.ink(t.at(star(8, 2.9, 2.85, 0.5), star(10, 3.6, 3.4, 0.49), star(12, 4.2, 4.1, 0.48)));
  } },
  wordlists: { name: "Word lists", idea: "Words down a page, from A to C", draw(t) {
    /* At rest the words stand alone; filled, they are cut out of the page they are on. */
    if (t.on) {
      const c = t.at(rect(0.4, 0.4, 15.2, 15.2, 2.2), rect(0.7, 0.7, 18.6, 18.6, 2.6), rect(0.9, 0.9, 22.2, 22.2, 3));
      if (!t.z) return t.ink(c).cut(capA(2.2, 2.6, 4.9, 4.7, 1.15), capB(2.6, 8.7, 4.2, 4.7, 1.1), rect(8.6, 4.2, 4.9, 1.6, 0.8), rect(8.6, 10.3, 3.2, 1.6, 0.8));
      const [y, H, q, x, h, k] = t.at(0, [[2.9, 7.9, 12.9], 4.2, 1.1, 9, 1.5, 0.83], [[3.4, 9.5, 15.6], 5, t.big ? 1.05 : 1.25, 10.8, 1.7, 1]);
      t.ink(c).cut(capA(3.2 * k, y[0], 5.5 * k, H, q), capB(3.7 * k, y[1], 4.5 * k, H, q), capC(3.4 * k, y[2], 5 * k, H, q));
      return [9.4, 6, 7.8].forEach((w, i) => t.cut(rect(x, y[i] + H / 2 - h / 2, w * k, h, 0.8)));
    }
    if (!t.z) { t.ink(capA(0.4, 1, 6.2, 6.1, 1.45), capB(0.9, 9.1, 5.2, 6.1, 1.35)); return t.ink(rect(8.4, 3.55, 7.2, 1.8, 0.8), rect(8.4, 11.3, 4.8, 1.8, 0.8)); }
    const [y, H, q, x, h] = t.at(0, [[0.8, 7.4, 14], 5.2, 1.35, 8.8, 1.7], [[1.1, 9, 16.9], 6.1, t.big ? 1.25 : 1.5, 10.4, t.big ? 1.6 : 1.9]), s = t.at(0, 0.84, 1);
    t.ink(capA(0.7 * s, y[0], 6.7 * s, H, q), capB(1.4 * s, y[1], 5.4 * s, H, q * 0.95), capC(1.1 * s, y[2], 6 * s, H, q));
    [12.6, 8, 10.4].forEach((w, i) => t.ink(rect(x, y[i] + H / 2 - h / 2 + (i ? 0 : 0.25), w * s, h, 0.8)));
  } },
  lessons: { name: "All lessons", idea: "The lesson cards, the first on top", draw(t) {
    if (!t.z) t.ink(rect(4.6, 0.6, 6.8, 1.3, 0.65), rect(2.7, 2.9, 10.6, 1.3, 0.65)); else t.ink(...t.at(0, [rect(5.8, 0.9, 8.4, 1.5, 0.75), rect(3.7, 3.6, 12.6, 1.5, 0.75)], [rect(6.9, 1.1, 10.2, 1.7, 0.85), rect(4.4, 4.4, 15.2, 1.7, 0.85)]));
    t.form(t.at(rect(0.5, 5.2, 15, 10.3, 2.2), rect(1.3, 6.4, 17.4, 12.7, 2.4), rect(1.6, 7.7, 20.8, 15, 2.8)), { marks: [t.at(capA(5.5, 7.35, 5, 4.9, 1.3), capA(6.9, 8.6, 6.2, 6, 1.55), capA(8.3, 10.3, 7.4, 7.1, t.big ? 1.5 : 1.8))] });
  } },
  shop: { name: "Shop", idea: "The stall, its awning striped", draw(t) {
    const [W, x0, y0, xt, yb, R, body, door] = t.at([16, 0.5, 0.8, 2.5, 5.9, 1.875, [1.7, 6, 12.6, 9.4, 1.5], [5.4, 10, 5.2]], [20, 0.8, 1.2, 3.4, 7.3, 2.3, [2.4, 7, 15.2, 11.9, 1.6], [6.9, 12, 6.2]], [24, 1, 1.6, 4.2, 8.8, 2.75, [2.9, 8, 18.2, 14.6, 2], [8.3, 14.4, 7.4]]);
    const X = (i) => x0 + 2 * R * i, T = (i) => xt + ((W - 2 * xt) * i) / 4, a = `A${R},${R} 0 0 1`;
    const aw = `M${xt},${y0}H${W - xt}L${X(4)},${yb}${a} ${X(3)},${yb}${a} ${X(2)},${yb}${a} ${X(1)},${yb}${a} ${X(0)},${yb}Z`;
    const [dx, dy, dw] = door, bot = body[1] + body[3];
    if (t.on) t.ink(rect(...body)).cut(rect(dx + 0.5, dy + 0.6, dw - 1, 20, 0.9)); else { t.form(rect(...body), {}); if (t.z) { const o = rect(dx, dy, dw, 20, 1.2); t.ink(both(rim(o, t.big ? 1.2 : 1.45), rect(0, 0, 30, bot - t.f + 0.2))); } }
    t.cut(grow(aw, t.on ? t.at(0.95, 1.05, 1.15) : 0));
    if (t.on) return t.ink(aw).cut(...[1, 2, 3].map((i) => both(line(`M${T(i)},0L${T(i)},${y0}L${X(i)},${yb - 0.4}V${yb + 5}`, t.at(0.95, 1.05, t.big ? 1 : 1.2)), aw)));
    t.ink(rim(aw, t.w), ...[1, 3].map((i) => both(aw, poly([[T(i), 0], [T(i + 1), 0], [T(i + 1), y0], [X(i + 1), yb], [X(i + 1), 20], [X(i), 20], [X(i), yb], [T(i), y0]]))));
  } },
};
/* Drawings that have been replaced, kept as they were. F and J stood for Practice until the
   owner asked for a keyboard (December 23, 2026). */
export const WAS = {
  practice: { name: "Practice", idea: "F and J, the two keys the hands come home to", draw(t) {
    const [y, w, h, x1, x2] = t.at([2, 7, 12, 0.5, 8.5], [2.8, 8.5, 14.6, 1, 10.5], [3.5, 10.4, 17.5, 1, 12.6]);
    const [fx, jx, fy, fh, k, by, bw, bh] = t.at([2.75, 10.75, 4.4, 4.3, 1.15, 9.65, 2.5, 1.1], [3.5, 13, 5.1, 5.6, 1.45, 11.8, 3.6, 1.35], [4.15, 15.7, 6.3, 6.5, t.big ? 1.4 : 1.65, 14.3, 4.1, 1.45]);
    key(t, x1, y, w, h, { marks: [F(fx, fy, fh, k, t.at(2.5, 3.7, 4.4)), rect(fx, by, bw, bh, bh / 2)] });
    key(t, x2, y, w, h, { marks: [Jl(jx, fy, fh, k, t.at(2.5, 3.6, 4.2)), rect(jx, by, bw, bh, bh / 2)] });
  } },
};
function inset2(d, w) { return less(d, rim(d, w)); }
export function drawMaster(id, size, on = false) { if (MASTERS[id].pen20) { const t = new N(size, on); MASTERS[id].draw(t); return t.out(); } const t = new M(size, on); MASTERS[id].draw(t); return t.out(size === 48 ? 2 : 1); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = {};
  for (const id of Object.keys(MASTERS)) { out[id] = {}; for (const s of SIZES) { out[id][s] = drawMaster(id, s); out[id][s + "on"] = drawMaster(id, s, true); } }
  writeFileSync(new URL("./masters.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
}
