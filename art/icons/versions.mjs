/* The twelve masters, first round: three new versions of each in the Keycap style,
   at 24 px (and 48, with more in it), beside the board's first drawing.
   node art/icons/versions.mjs  (writes versions.json) */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { Icon, capA } from "./draw.mjs";
import { rect, circ, poly, open, round, star, bar, line, union, both, less, rim, grow } from "./kit.mjs";

export const turn = (pts, a, cx, cy) => pts.map(([x, y]) => { const r = (a * Math.PI) / 180, c = Math.cos(r), s = Math.sin(r); return [cx + (x - cx) * c - (y - cy) * s, cy + (x - cx) * s + (y - cy) * c]; });
export const boxPts = (x, y, w, h) => [[x, y], [x + w, y], [x + w, y + h], [x, y + h]];
export const ring = (cx, cy, a, b) => less(circ(cx, cy, a), circ(cx, cy, b));
/* Letters and figures for the caps, all from one pen. */
export const F = (x, y, h, t, w = h * 0.68) => { const m = Math.max(h * 0.42, t + 0.85); return union(rect(x, y, t, h), rect(x, y, w, t), rect(x, y + m, w * 0.84, t)); };
export const Jl = (x, y, h, t, w = h * 0.62) => { const r = w / 2, c = y + h - r; return union(rect(x + w - t, y, t, h - r + 0.01), less(circ(x + r, c, r), circ(x + r, c, Math.max(r - t, 0.01)), rect(x - 1, y - 1, h + 3, c - y + 1))); };
export const one = (x, y, h, t) => poly([[x, y + t * 1.5], [x + t * 1.3, y], [x + t * 2.3, y], [x + t * 2.3, y + h], [x + t * 1.2, y + h], [x + t * 1.2, y + t * 1.6], [x, y + t * 2.7]]);
const eyes = (t, x, y, d, w, h) => { const e = [rect(x, y, w, h, w / 2), rect(x + d, y, w, h, w / 2)]; t.on ? t.cut(...e) : t.ink(...e); };
const knot = (x, y) => poly([[x, y], [x + 6.6, y - 2.7], [x + 5.2, y + 1], [x + 7, y + 4.6], [x, y + 2.9]]);
/* A key: the family's one building block. */
export const key = (t, x, y, w, h, o = {}) => t.form(rect(x, y, w, h, o.r || Math.min(2.5, w * 0.28)), o);

export const V = {
  practice: { name: "Practice", v: [
    ["Three keys, one going down", (t) => { t.ink(rect(1, 20.5, 22, 1.9, 0.95)); key(t, 1, 6, 6.7, 12.5); key(t, 16.3, 6, 6.7, 12.5); key(t, 8.65, 10.2, 6.7, 10.3); t.ink(poly([[9.4, 4], [14.6, 4], [12, 7.8]]), rect(11.1, 1.2, 1.8, 3.4)); }],
    ["F and J, where the hands rest", (t) => { const h = 6.4, k = t.big ? 1.35 : 1.6, u = (x) => rect(x, 14.4, 4, 1.4, 0.7); key(t, 1, 3.5, 10.4, 17.5, { marks: [F(4.2, 6.4, h, k), u(4.2)] }); key(t, 12.6, 3.5, 10.4, 17.5, { marks: [Jl(15.6, 6.4, h, k), u(15.8)] }); }],
    ["A finger on a key", (t) => { key(t, 2.5, 13.5, 19, 9); const f = round(turn(boxPts(8.6, -2, 7, 16.4), 14, 12, 8), [0, 0, 3.4, 3.4]); t.cut(grow(f, 1.2)); const clip = rect(0, 1, 24, 30); t.ink(both(t.on ? f : rim(f, t.w), clip)); const n = round(turn(boxPts(10, 8.6, 4.2, 3.6), 14, 12, 8), 1.4); t.on ? t.cut(n) : t.ink(n); }],
  ] },
  compete: { name: "Compete", v: [
    ["A cup made from a key", (t) => { t.ink(line("M7.6,5H2.4V7.2C2.4,10.4 4.4,12 7.6,12.2M16.4,5H21.6V7.2C21.6,10.4 19.6,12 16.4,12.2", 1.6)); t.form(round([[5.6, 1.5], [18.4, 1.5], [17.4, 15], [6.6, 15]], [2.2, 2.2, 3, 3]), { marks: [t.big ? star(12, 7.2, 3.5, 0.48) : star(12, 7.1, 3.7, 0.5)] }); t.ink(rect(10.9, 14.5, 2.2, 4.5), rect(6.2, 18.8, 11.6, 3.4, 1.3)); }],
    ["Two keys, head to head", (t) => { const L = round(turn(boxPts(0.6, 7, 9.4, 12), 12, 5, 13), 2.4), R = round(turn(boxPts(14, 7, 9.4, 12), -12, 19, 13), 2.4); t.form(L, {}); t.form(R, {}); t.ink(bar(12, 0.8, 12, 5, 1.7), bar(7.4, 2.2, 9.2, 5.6, 1.7), bar(16.6, 2.2, 14.8, 5.6, 1.7)); }],
    ["First place in a laurel", (t) => { key(t, 7.2, 4.6, 9.6, 13, { marks: [one(10.4, 6.9, 5.8, 1.45)] }); const leaf = (x, y, a) => { const p = turn([[x, y - 3], [x + 1.6, y], [x, y + 3], [x - 1.6, y]], a, x, y); return [round(p, 0.8), round(p.map(([u, v]) => [24 - u, v]), 0.8)]; }; for (const [x, y, a] of [[4.2, 5.2, 14], [2.4, 10.8, -10], [4, 16.4, -36], [8.6, 20.6, -66]]) t.ink(...leaf(x, y, a)); }],
  ] },
  library: { name: "Library", v: [
    ["A field crate of books", (t) => { t.form(rect(3.6, 3.4, 4.8, 12, 1), { foot: false }); t.form(rect(8.4, 1.4, 4.8, 14, 1), { foot: false, marks: [rect(8.4, 4.2, 4.8, 1.5)] }); const l = poly(turn(boxPts(14.6, 3.2, 4.6, 14), 13, 17, 10)); t.form(l, { foot: false }); const c = rect(1, 11.4, 22, 11.1, 1.5); t.cut(grow(c, t.on ? 1.1 : 0)); t.form(c, { marks: [rect(8.4, 14.2, 7.2, 1.9, 0.95)] }); }],
    ["An open book, being typed", (t) => { t.form("M12,5.4C9.4,3.4 5.6,3 1,3.6V19.6C5.6,19 9.4,19.4 12,21.4C14.6,19.4 18.4,19 23,19.6V3.6C18.4,3 14.6,3.4 12,5.4Z", { marks: [rect(11.25, 5.4, 1.5, 13.8), rect(4, 7.4, 4.6, 1.6), rect(4, 11, 4.6, 1.6), rect(15.4, 7.2, 1.8, 6.2)] }); }],
    ["Books on a shelf, drawn again", (t) => { t.ink(rect(1, 20.2, 22, 2.6, 1.1)); t.form(round(turn(boxPts(2.8, 5.8, 4.8, 13.4), -16, 5, 12), 0.8), { foot: false }); const b = (x, y, w, m) => t.form(rect(x, y, w, 20.9 - y, 1), { foot: false, marks: m }); b(10.4, 2, 6, [rect(10.4, 5.2, 6, 1.5), rect(10.4, 15.2, 6, 1.5)]); b(17.2 - (t.on ? 0 : 0.8), 6.4, 5.8, [circ(t.on ? 20.1 : 19.3, 11, 1.25)]); if (t.on) t.cut(rect(16.3, 0, 0.95, 20.2)); t.on && t.cut(rect(0, 19.4, 24, 0.9)); }],
  ] },
  learn: { name: "Learn", v: [
    ["The scholar's cap, its board a keycap", (t) => { t.form("M5.6,11.5H18.4V17.4C16.8,19.8 14.8,21 12,21C9.2,21 7.2,19.8 5.6,17.4Z", { foot: true }); const top = round([[12, 1.6], [23.4, 7.4], [12, 13.2], [0.6, 7.4]], [1.4, 1.8, 1.4, 1.8]); const all = union(top, round([[12, 3.6], [23.4, 9.4], [12, 15.2], [0.6, 9.4]], [1.4, 1.8, 1.4, 1.8]), poly([[0.9, 7.4], [23.1, 7.4], [23.1, 9.4], [0.9, 9.4]])); t.cut(grow(all, 1.1)); if (t.on) t.ink(all).cut(line("M0.8,8.9L12,14.6L23.2,8.9", 0.01)); else { t.ink(all).cut(less(top, rim(top, t.w))); } t.ink(rect(20.6, 9.6, 1.6, 7), rect(19.9, 16, 3, 4.6, 1.2)); }],
    ["The drill sergeant's hat", (t) => { const crown = "M6.4,14.6C6.4,8 7,3.4 9.4,3.4C10.8,3.4 11.2,4.6 12,4.6C12.8,4.6 13.2,3.4 14.6,3.4C17,3.4 17.6,8 17.6,14.6Z", brim = "M0.8,15.4C0.8,13.4 5,13 12,13C19,13 23.2,13.4 23.2,15.4C23.2,18.2 18.4,20.4 12,20.4C5.6,20.4 0.8,18.2 0.8,15.4Z"; t.form(crown, { foot: false }); t.cut(grow(brim, t.on ? 1.1 : 0)); t.form(brim, {}); if (!t.on) t.ink(both(crown, rect(0, 10.4, 24, 2.8))); }],
    ["A field manual with its stripes", (t) => { t.form(rect(3, 1.5, 18, 21, 2.4), { marks: [rect(6.2, 1.5, 1.5, 21), ...[6, 10].map((y) => poly([[9.6, y + 3.4], [14, y], [18.4, y + 3.4], [18.4, y + 5.6], [14, y + 2.2], [9.6, y + 5.6]]))] }); }],
  ] },
  you: { name: "You", v: [
    ["The bandana, drawn again", (t) => { t.form("M1.6,22.8C1.8,18.2 5.6,16 11.4,16C17.2,16 21,18.2 21.2,22.8Z", { foot: true }); const h = circ(10.6, 8, 6.9); t.cut(grow(h, 1.2)); const brow = "M0,0H24V5.6C18,8 8,8.4 0,6.4Z"; if (t.on) t.ink(h).cut(line("M2,7.1C8,8.6 14,8.2 18.4,6.4", 1.3)); else t.ink(rim(h, t.w), both(h, brow)); if (t.big) t.cut(...[[6, 4.9], [8.8, 3], [8.8, 5.6], [11.6, 4.2], [14.2, 3.2], [14, 5.5]].map(([x, y]) => circ(x, y, 0.55))); eyes(t, 6.9, 9.6, 4.7, 1.6, 2.3); t.ink(knot(16.5, 4.2)); }],
    ["A key in the bandana", (t) => { const k = rect(1.4, 3.4, 16.4, 18.4, 4); if (t.on) t.form(k, { marks: [line("M0,9.6C6,10.8 12,10.6 19,8.6", 1.3)] }); else { t.form(k, {}); t.ink(both(k, "M0,0H24V8.4C17,10.6 8,10.8 0,9.4Z")); } if (t.big) t.cut(...[[4.6, 6.6], [7.6, 5.4], [7.6, 8.1], [10.8, 6.6], [13.8, 5.4], [13.8, 7.9]].map(([x, y]) => circ(x, y, 0.55))); eyes(t, 5.6, 12.2, 5.8, 1.8, 2.8); t.ink(knot(16.6, 5.4)); }],
    ["A name tag on its chain", (t) => { t.ink(line("M4.6,1C5,4.6 8.4,6.4 12,6.4C15.6,6.4 19,4.6 19.4,1", 1.5)); t.cut(circ(12, 6.4, 2.2)); t.form(rect(3.6, 5, 16.8, 17.6, 5), { marks: [circ(12, 7.6, 1.1), circ(12, 11.9, 2.2), "M7.8,18.6C7.8,16 9.4,14.9 12,14.9C14.6,14.9 16.2,16 16.2,18.6Z"] }); }],
  ] },
  bests: { name: "Personal bests", v: [
    ["Your flag on the highest key", (t) => { key(t, 1, 15.4, 6.8, 7); key(t, 16.2, 15.4, 6.8, 7); key(t, 8.6, 11, 6.8, 11.4); t.ink(rect(11.2, 0.8, 1.6, 9.4, 0.4), poly([[12.2, 0.8], [20.6, 3.8], [12.2, 6.8]])); }],
    ["A flag on the summit", (t) => { t.form(round([[0.8, 22], [9.6, 8.4], [13, 13], [15.6, 10.6], [23.2, 22]], [1.2, 0.9, 0.2, 0.9, 1.2]), {}); t.ink(rect(8.8, 0.8, 1.6, 9), poly([[9.8, 0.8], [18, 3.6], [9.8, 6.4]])); }],
    ["A star over its last mark", (t) => { t.ink(star(12, 6.6, 6.2, 0.48)); t.ink(poly([[12, 12.6], [21, 18], [21, 22], [12, 16.6], [3, 22], [3, 18]])); }],
  ] },
  missions: { name: "Missions", v: [
    ["The map, with the objective ringed", (t) => { const f = [poly([[1, 4.6], [8.4, 1.8], [8.4, 19.4], [1, 22.2]]), poly([[8.4, 1.8], [15.6, 4.6], [15.6, 22.2], [8.4, 19.4]]), poly([[15.6, 4.6], [23, 1.8], [23, 19.4], [15.6, 22.2]])]; const all = union(...f); t.form(all, { foot: true }); const c = [15, 9.6]; t.on ? t.cut(rect(7.7, 0, 1.3, 24)) : t.ink(both(all, rect(7.7, 0, 1.4, 24))); t.cut(circ(...c, 5.6)); t.ink(ring(...c, 4.7, 3.1), circ(...c, 1.4)); const d = [[4.6, 16.2], [6.6, 13.2]].map(([x, y]) => circ(x, y, 1.05)).concat([circ(10.6, 15.4, 0.01)]); t.on ? t.cut(...d) : t.ink(...d); }],
    ["Orders on a clipboard", (t) => { t.form(rect(3, 3, 18, 19.6, 2.6), {}); const c = rect(7.8, 0.8, 8.4, 4.6, 1.4); t.cut(grow(c, 1)).ink(c); const r = [ring(8.3, 10, 2.1, 0.85), rect(12, 9.2, 5.6, 1.6), circ(8.3, 15.4, 1.3), rect(12, 14.6, 5.6, 1.6)]; t.on ? t.cut(...r) : t.ink(...r); }],
    ["The target, drawn again", (t) => { t.form(circ(10.8, 13.2, 10), {}); const m = [ring(10.8, 12.8, 5.6, 4.1)]; t.on ? t.cut(...m) : t.ink(...m); if (!t.on) t.ink(circ(10.8, 12.8, 1.7)); const s = bar(10.8, 12.8, 19.4, 4.2, 1.7); t.cut(both(grow(s, 1.1), poly([[12.6, 11], [30, -10], [30, 20]]))); t.ink(s, poly([[16.4, 7.6], [16.4, 4], [20.2, 0.2], [20.6, 3.4], [23.8, 3.8], [20, 7.6]])); }],
  ] },
  today: { name: "Today's mission", v: [
    ["Today's leaf, with the ring from the map", (t) => { t.form(rect(1.8, 3.4, 20.4, 19, 2.6), {}); t.on ? t.cut(rect(0, 7.6, 24, 1.3)) : t.ink(rect(1.8, 6, 20.4, 2)); for (const x of [6.4, 15.8]) t.cut(rect(x - 0.9, 0, 3.6, 5)).ink(rect(x, 0.8, 1.8, 4.6, 0.9)); const c = [12, t.on ? 14.4 : 13.9], m = [ring(...c, 4.4, 2.9), circ(...c, 1.3)]; t.on ? t.cut(...m) : t.ink(...m); }],
    ["A pad with today on top", (t) => { t.form(round([[3, 3], [21, 3], [21, 16.6], [15.4, 22.4], [3, 22.4]], [2.6, 2.6, 0.6, 0.6, 2.6]), { foot: false }); t.ink(rect(3, 3, 18, 4.4, 1.6)); t.cut(poly([[14.6, 23], [14.6, 15.8], [22, 15.8], [22, 23]])).ink(poly([[14.6, 15.8], [21, 15.8], [14.6, 22.4]])); const m = [ring(9.6, 13.4, 3.8, 2.3)]; t.on ? t.cut(...m, rect(0, 7.6, 24, 1.1)) : t.ink(...m); }],
    ["The sun coming up on the target", (t) => { const c = [12, 16]; t.ink(both(ring(...c, 7.2, 5.6), rect(0, 0, 24, 16.4)), both(circ(...c, t.on ? 7.2 : 2.9), rect(0, 0, 24, 16.4))); if (t.on) t.cut(both(ring(...c, 5, 3.6), rect(0, 0, 24, 16.4))); for (const a of [-160, -125, -90, -55, -20]) { const r = (a * Math.PI) / 180; t.ink(bar(12 + 9.4 * Math.cos(r), 16 + 9.4 * Math.sin(r), 12 + 13 * Math.cos(r), 16 + 13 * Math.sin(r), 1.7)); } t.ink(rect(1, 18.6, 22, 2.8, 1.2)); }],
  ] },
  leaderboards: { name: "Leaderboards", v: [
    ["Three keys, first place highest", (t) => { const q = 7.0; key(t, 1, 13.6, q, 8.9); key(t, 16, 16, q, 6.5); key(t, 8.5, 9, q, 13.5, { marks: [one(10.6, 11.2, 5.4, 1.35)] }); t.ink(star(12, 4, 3.9, 0.48)); }],
    ["The board itself, the first line starred", (t) => { t.ink(star(4.6, 5.2, 4.2, 0.48), rect(10.4, 3.8, 12.6, 2.9, 1), circ(4.6, 13, 1.9), rect(10.4, 11.9, 9.6, 2.2, 0.8), circ(4.6, 19.8, 1.9), rect(10.4, 18.7, 6.6, 2.2, 0.8)); }],
    ["Keys marked 1, 2, 3", (t) => { [[1, 13], [8.7, 9.6], [16.4, 6.6]].forEach(([y, w], i) => { key(t, 1, y, 6.8, 6.6, {}); t.ink(rect(10.4, y + 2.1, w, i ? 2 : 2.6, 0.8)); const m = i === 0 ? star(4.4, y + 2.9, 1.9, 0.5) : null; if (m) t.on ? t.cut(m) : t.ink(m); }); }],
  ] },
  wordlists: { name: "Word lists", v: [
    ["Three lettered keys, and their words", (t) => { [0.8, 8.6, 16.4].forEach((y, i) => { const k = [capA(2.7, y + 1.5, 3.7, 3.5, 0.9), union(circ(4.5, y + 3, 1.2)), circ(4.5, y + 3, 1.2)][i]; key(t, 1, y, 7, 6.8, { marks: i ? [] : [] }); t.ink(rect(10.6, y + 2.2, [12.4, 8, 10.4][i], 2.1, 0.8)); }); }],
    ["A notebook page, A to C", (t) => { t.form(rect(3, 2.6, 18.6, 20, 2.4), { marks: [rect(9.6, 6.8, 8.6, 1.6), rect(9.6, 11, 5.6, 1.6), rect(9.6, 15.2, 7, 1.6)] }); [5.4, 10, 14.6].forEach((y) => { const r = rect(0.8, y, 5.2, 1.8, 0.9); t.cut(grow(r, 0.8)).ink(r); }); }],
    ["Tiles spelling a word, over its list", (t) => { key(t, 1, 1.5, 10.5, 11, { marks: [capA(3.4, 3.3, 5.7, 5.2, 1.35)] }); key(t, 12.5, 1.5, 10.5, 11, { marks: [less(circ(17.4, 6, 2.6), circ(17.4, 6, 1.35)), rect(18.8, 3.4, 1.3, 5.2)] }); t.ink(rect(1, 15.2, 22, 2, 0.8), rect(1, 19.8, 14, 2, 0.8)); }],
  ] },
  lessons: { name: "All lessons", v: [
    ["Steps of keys, 1 and onward", (t) => { key(t, 1, 14.4, 7, 8); key(t, 8.5, 9.4, 7, 13); key(t, 16, 4.4, 7, 18); t.ink(line("M3,9.8L10.6,2.2", 1.7), poly([[7.4, 1], [12.4, 0.8], [12.2, 5.8]])); }],
    ["Lesson cards, the first on top", (t) => { t.ink(rect(6.8, 1.2, 10.4, 1.7, 0.85), rect(4.4, 4.5, 15.2, 1.7, 0.85)); t.form(rect(1.8, 7.8, 20.4, 14.8, 2.6), { marks: [capA(8.6, 10.2, 6.8, 6.8, 1.7)] }); }],
    ["The blackboard, drawn again", (t) => { t.ink(bar(8, 16, 5, 23, 1.7), bar(16, 16, 19, 23, 1.7)); t.cut(rect(0, 16.4, 24, 1.4)); t.form(rect(1, 2, 22, 14.6, 2.6), { marks: [capA(5, 4.6, 7, 6.8, 1.6), rect(14.4, 5.4, 4.8, 1.6), rect(14.4, 9, 3.2, 1.6)] }); }],
  ] },
  shop: { name: "Shop", v: [
    ["A depot crate with its price tag", (t) => { t.form(rect(1, 7.4, 17.4, 15, 1.8), { marks: [rect(1, 11, 17.4, 1.5)] }); const g = round([[12.4, 5.4], [16, 1.4], [22.8, 1.4], [22.8, 12.8], [12.4, 12.8]], [0.8, 0.8, 1.6, 1.6, 1.6]); t.cut(grow(g, 1.2)); t.on ? t.ink(g).cut(circ(18.2, 5.4, 1.4)) : t.ink(rim(g, t.w), circ(18.2, 5.6, 1.4)); }],
    ["The stall, with an awning of keys", (t) => { t.form(rect(3, 9, 18, 13.5, 1.6), { marks: [t.on ? rect(9, 14.4, 6, 8.2) : less(rect(8.4, 13.6, 7.2, 7), rect(9.9, 15.1, 4.2, 7))] }); const a = [1, 8.5, 16].map((x) => rect(x, 1.8, 7, 9.6, 2.2)); t.cut(grow(union(...a), t.on ? 1 : 0)); a.forEach((d, i) => (i === 1 && !t.on ? t.cut(d).ink(d) : t.form(d, {}))); }],
    ["A tag with a key on it", (t) => { const p = turn([[4, 8.6], [12, 1.4], [20, 8.6], [20, 22.6], [4, 22.6]], 0, 12, 12); t.form(round(p, [2, 1.6, 2, 2.4, 2.4]), { marks: [circ(12, 6.6, 1.5), less(rect(7.8, 10.8, 8.4, 7.2, 1.8), rect(9.2, 12.2, 5.6, 3.2, 0.7))] }); }],
  ] },
};
export function draw(f, size, on) { const t = new Icon("keycap", size, on); f(t); return t.out(size === 48 ? 2 : 1); }
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const out = {};
  for (const [id, { v }] of Object.entries(V)) out[id] = v.map(([idea, f]) => ({ idea, 48: draw(f, 48), 24: draw(f, 24), "24on": draw(f, 24, true) }));
  writeFileSync(new URL("./versions.json", import.meta.url), JSON.stringify(out, null, 1) + "\n");
}
