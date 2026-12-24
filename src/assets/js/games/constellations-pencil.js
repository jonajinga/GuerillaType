/* What the drawings of Star by Star share: feathers, curls, claws, a head, a
   fist, a hoof (constellations-draw.js holds the pen itself). Lengths are
   hundredths of a figure's circle, y down. */
import { T, P, E } from "./constellations-draw.js";

export const at = (L, t) => { const n = L.length - 1, i = Math.min(n - 1, Math.floor(t * n)), f = t * n - i; return L[i].map((v, j) => v + (L[i + 1][j] - v) * f); };
/* Feathers from a line of roots to a line of tips, the last laid first. */
export const feathers = (roots, tips, n, r = 3) => Array.from({ length: n }, (_, i) => { const t = i / (n - 1), [a, b] = at(roots, t), [c, d] = at(tips, t), m = [(a + c) / 2 + (d - b) * 0.05, (b + d) / 2 - (c - a) * 0.05]; return T([[a, b, r * 0.8], [m[0], m[1], r], [c, d, r * 0.4]]); });
/* Curls of hair or wool about a line. */
export const curls = (line, n, r) => Array.from({ length: n }, (_, i) => { const [x, y] = at(line, i / (n - 1)), s = i % 2 ? 1 : -1; return Array.from({ length: 9 }, (_, q) => { const a = (q / 8) * 5.2 * s + i, l = r * (1 - q / 11); return [x + Math.cos(a) * l, y + Math.sin(a) * l]; }); });
export const claws = (x, y, d, n = 3) => Array.from({ length: n }, (_, i) => [[x + d * i * 0.6, y - 4 + i * 3.4], [x + d * (4 + i * 0.4), y - 3 + i * 3.4], [x + d * 6.5, y - 0.6 + i * 3.4]]);
/* A hand of its own place, size and turn, so that a figure can be drawn
   upright and laid where its stars stand. `flip` turns it to face left. */
export function within(k, x, y, s = 1, deg = 0, flip = false) {
  const a = (deg / 180) * Math.PI, c = Math.cos(a) * s, d = Math.sin(a) * s, f = flip ? -1 : 1, go = ([u, v]) => [x + u * f * c - v * d, y + u * f * d + v * c];
  const str = (t) => t.trim().split(/\s+/).map((p) => go(p.replace("!", "").split(",").map(Number)));
  return {
    map: (pts) => pts.map(go),
    T: (t) => T(t).map(go), P: (t) => P(t).map(go), E: (...v) => E(...v).map(go),
    solid: (shapes, how = {}) => k.solid(shapes, { ...how, lean: (how.lean ?? 38) * f + deg }),
    ink: (list, how) => k.ink((Array.isArray(list) ? list : [list]).map((t) => (typeof t === "string" ? str(t).map((p) => p.map((v) => v.toFixed(2)).join(",")).join(" ") : t.map(go))), how),
    dot: (u, v, r, al, dark) => { const [p, q] = go([u, v]); k.dot(p, q, r * s, al, dark); },
    in: (u, v, z = 1, t = 0, m = false) => { const [p, q] = go([u, v]); return within(k, p, q, s * z, deg + t * f, flip !== m); },
  };
}
/* A head, 48 high, turned a little to the right. */
export function head(h, { hair = "short", beard = false, cap = false, band = false } = {}) {
  if (hair === "long") h.solid([h.P("-14,-14 -21,-2 -20,14 -25,30 -20,46 -26,60! -12,54 -6,38 -5,22 4,8 6,-10")], { deep: 0.6, lean: 84 });
  h.solid([h.P("-15,1 -19,-9 -15,-20 -5,-25 7,-23 14,-14 14,-4 12,5 9,15 2,20 -5,20 -12,13")], { deep: 0.9, shade: "none" });
  h.solid([h.P("-11,0 -10,-11 -2,-15 8,-12 12,-4 13,1! 11.4,4 11.4,10 8,16 2.6,19 -3.4,16 -8.6,9")], { deep: 0.45, lean: 60 });
  h.ink(["-6,-5.6 -2,-7.4 2,-5.6", "6,-6 9,-7 11.4,-5.4", "5,-5 8,-.4 8.6,2 4.6,2.6", "-4.6,-2.4 -2,-4 1.4,-2.6 -2,-1.6 -4.4,-2.2", "6,-2.8 8.2,-4 10.4,-2.8"], { width: 0.95 }); h.dot(-1.2, -2.8, 1.1); h.dot(8.4, -3, 1);
  if (beard) { h.solid([h.P("-12,3 -6,7 0,6 4,5 10,6 11,12 9,22 2,31 -6,27 -12,16")], { deep: 0.6, lean: 84 }); h.ink([...curls([[-10, 11], [-6, 18], [0, 22], [6, 18], [8, 12]], 7, 2.8), "0,10 4,8.8 7,10"], { width: 0.8 }); } else h.ink(["0,8.4 4,9.6 7.4,8.2", "2,12.4 5,12.8"], { width: 0.95 });
  if (hair === "long") h.ink(["-13,-6 -16,8 -20,26 -18,44", "-10,-16 -16,-2 -14,16 -18,34 -16,50", "-1,-24 -9,-18 -12,-6", "4,-23 10,-16 12,-6"], { width: 0.8 });
  else h.ink(curls([[-13, 2], [-16, -8], [-10, -18], [1, -21], [10, -16], [13, -7]], 9, 3.4), { width: 0.8 });
  if (cap) { h.solid([h.P("-19,-8 -16,-21 -8,-33 0,-38 8,-32 14,-20 16,-8! 6,-13 -6,-13")], { deep: 0.8, lean: 70 }); h.ink(["-14,-14 -10,-26 -2,-35", "10,-14 7,-26 1,-35"], { width: 0.7 }); }
  if (band) { h.solid([h.T("-17,-10,2.2 -6,-15.4,2.4 6,-14.6,2.4 14,-9,2")], { shade: "none", fill: 1.6, deep: 0.2 }); for (const [x, y] of [[-10, -16], [0, -18.6], [9, -16.6]]) h.solid([h.P(`${x - 3},${y + 2} ${x},${y - 7}! ${x + 3},${y + 2}`)], { shade: "none", fill: 1.6, deep: 0.2 }); }
}
/* A closed hand. */
export function fist(k, x, y, deg = 0, s = 1) { const h = k.in ? k.in(x, y, s, deg) : within(k, x, y, s, deg); h.solid([h.E(0, 0, 5.6, 4.8), h.T("-3,-4,1.8 2,-5.6,2")], { deep: 0.3 }); h.ink(["-1,-2.4 4.6,-2", "-1,0.4 5.4,0.6", "-1,3 4.4,3"], { width: 0.7 }); }
/* A horse's hoof and pastern at the end of a leg. */
export const hoof = (h, x, y, deg = 0) => { const f = h.in(x, y, 1, deg); f.solid([f.P("-5,-3 5,-3 8,7! -7,7!")], { deep: 0.4, shade: "none", fill: 0.7 }); f.ink(["-5.4,-1 5.6,-1"], { width: 0.8 }); };
export function hoofAt(k, x, y, deg) { hoof(within(k, x, y), 0, 0, deg); }
