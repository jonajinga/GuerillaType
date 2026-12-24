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
/* A person from the joints, so that shoulders, hips, hands and feet can stand
   on the stars. `sl` and `sr` are the shoulders, `hl` and `hr` the hips, as
   the picture shows them; an arm is [elbow, hand], a leg [knee, ankle, toe].
   `far` names the limbs behind the body, and `neck` is
   where the neck meets the head, when it is not straight up. `dress` is "bare", "tunic" or
   "robe". `s` is the build. The head is drawn by whoever asks. */
export function person(k, { sl, sr, hl, hr, al, ar, ll, lr, far = [], neck = null, dress = "tunic", s = 1, hem = 0.62 }) {
  const mid = (a, b, t = 0.5) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], pt = (p, r) => [p[0], p[1], r * s];
  const arm = (a, [e, h], how) => k.solid([T([pt(a, 8.6), pt(mid(a, e), 7.6), pt(e, 6), pt(mid(e, h, 0.4), 6), pt(h, 3.9)])], { deep: 0.5, ...how });
  const leg = (h, [n, a, t], how) => { k.solid([T([pt(h, 14), pt(mid(h, n), 12.4), pt(n, 8.8), pt(mid(n, a, 0.35), 9.2), pt(a, 4.8)]), T([pt(a, 5), pt(mid(a, t), 4.6), pt(t, 2.6)])], { deep: 0.7, ...how }); const q = (u, v, w) => `${(u[0] + (v[0] - u[0]) * w).toFixed(1)},${(u[1] + (v[1] - u[1]) * w).toFixed(1)}`; k.ink([`${q(n, a, 0.12)} ${q(n, a, 0.45)} ${q(n, a, 0.8)}`], { width: 0.7 }); const d = Math.hypot(a[0] - n[0], a[1] - n[1]) || 1, nx = (-(a[1] - n[1]) / d) * 6 * s, ny = ((a[0] - n[0]) / d) * 6 * s; if (dress !== "bare") for (const w of [0.72, 0.84]) { const c = mid(n, a, w), e = mid(n, a, w + 0.12); k.ink([[[c[0] + nx, c[1] + ny], [e[0], e[1]], [e[0] - nx, e[1] - ny]], [[c[0] - nx, c[1] - ny], [e[0], e[1]], [e[0] + nx, e[1] + ny]]].map((L) => T(L.map(([x, y]) => [x, y, 0.35]))), { width: 0.7 }); } };
  const limbs = { al: () => arm(sl, al), ar: () => arm(sr, ar), ll: () => leg(hl, ll), lr: () => leg(hr, lr) }, has = { al, ar, ll, lr };
  for (const n of far) if (has[n]) (n[0] === "a" ? arm(n === "al" ? sl : sr, has[n], { far: true }) : leg(n === "ll" ? hl : hr, has[n], { far: true }));
  if (dress !== "robe") for (const n of ["ll", "lr"]) if (has[n] && !far.includes(n)) limbs[n]();
  /* The body, on its own two directions: across, and down from the neck. */
  const S = mid(sl, sr), H = mid(hl, hr), w = Math.hypot(sr[0] - sl[0], sr[1] - sl[1]) / 2, dl = Math.hypot(H[0] - S[0], H[1] - S[1]) || 1, D = [(H[0] - S[0]) / dl, (H[1] - S[1]) / dl], A = [D[1], -D[0]], sg = Math.sign((sr[0] - sl[0]) * A[0] + (sr[1] - sl[1]) * A[1]) || 1, on = (u, v) => [S[0] + A[0] * sg * u * w + D[0] * v * dl, S[1] + A[1] * sg * u * w + D[1] * v * dl], txt = (L) => L.map(([u, v, hard]) => { const p = on(u, v); return `${p[0].toFixed(1)},${p[1].toFixed(1)}${hard ? "!" : ""}`; }).join(" "), lean = (Math.atan2(D[1], D[0]) * 180) / Math.PI;
  k.solid([T([[...(neck || on(0, -0.42)), 6.6 * s], [...on(0, 0.02), 8.4 * s]]), P(txt([[-0.3, -0.12], [-1, -0.1], [-1.16, 0.12], [-0.94, 0.36], [-0.72, 0.72], [-0.82, 1.08], [0, 1.2], [0.82, 1.08], [0.72, 0.72], [0.94, 0.36], [1.16, 0.12], [1, -0.1], [0.3, -0.12]]))], { deep: 0.9 });
  if (dress === "bare") k.ink([txt([[-0.86, 0.36], [-0.4, 0.42], [0, 0.32], [0.4, 0.42], [0.86, 0.36]]), txt([[0, 0], [0.02, 0.4], [0, 0.95]]), txt([[-0.4, 0.58], [-0.1, 0.62]]), txt([[0.1, 0.62], [0.4, 0.58]]), txt([[-0.4, 0.78], [-0.1, 0.81]]), txt([[0.1, 0.81], [0.4, 0.78]]), txt([[-0.8, 0], [-0.3, 0.06]]), txt([[0.3, 0.06], [0.8, 0]])], { width: 0.8 });
  else {
    const end = dress === "robe" ? hem : 1 + hem, n = 9, wide = dress === "robe" ? 1.5 : 1.42;
    const edge = Array.from({ length: n }, (_, i) => { const t = 1 - (i / (n - 1)) * 2; return [t * wide, end + (i % 2 ? 0.05 : -0.03) + 0.06 * (1 - t * t), true]; });
    k.solid([P(txt([[-0.34, -0.1], [-1.02, -0.08], [-1.1, 0.22], [-0.9, 0.5], [-0.8, 0.84], [-1.12, 1.16], [-wide, end], ...edge.reverse().slice(1, -1), [wide, end], [1.12, 1.16], [0.8, 0.84], [0.9, 0.5], [1.1, 0.22], [1.02, -0.08], [0.34, -0.1], [0, 0.12, true]]))], { deep: 1.05, lean: lean - 10 });
    k.ink([[-0.72, -0.05, -0.34], [0.72, -0.05, 0.34], [-0.4, 0.04, -0.12], [0.4, 0.04, 0.12]].map(([u, v, q]) => txt([[u, v], [(u + q) / 2, 0.4], [q, 0.84]])), { width: 0.8 });
    k.ink([-0.86, -0.52, -0.2, 0.14, 0.48, 0.82].map((u) => txt([[u * 0.8, 0.9], [u * 1.14, (0.9 + end) / 2], [u * wide, end - 0.05]])), { width: 0.8 });
    k.solid([T([[...on(-0.84, 0.86), 2.7 * s], [...on(0, 0.93), 2.9 * s], [...on(0.84, 0.86), 2.7 * s]])], { shade: "none", fill: 1.5, deep: 0.3 });
  }
  for (const n of ["al", "ar"]) if (has[n] && !far.includes(n)) limbs[n]();
  return { on, lean: lean - 90 };
}
/* A line of small scales along a body, `L` its middle as [x, y, r]. */
export const scales = (L, n) => Array.from({ length: n }, (_, i) => { const t = (i + 0.5) / n, [x, y, r] = at(L, t), [x2, y2] = at(L, Math.min(0.999, t + 0.01)), a = Math.atan2(y2 - y, x2 - x), out = []; for (let q = -2; q <= 2; q++) { const u = (q / 2.6) * r, c = Math.cos(a), s = Math.sin(a), o = (i % 2 ? 0.2 : 0) * r; out.push([x - s * (u + o), y + c * (u + o), a, r * 0.2]); } return out; }).flat().map(([x, y, a, r]) => Array.from({ length: 5 }, (_, i) => { const b = a - 1.4 + (i / 4) * 2.8; return [x + Math.cos(b) * r, y + Math.sin(b) * r]; }));
