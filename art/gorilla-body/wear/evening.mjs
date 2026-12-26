/* Evening clothes: the typist's waistcoat, the dinner jacket, the dress
   shirt, the trousers, and the patent shoes. What the parade and the desk
   families cut the same way (trousers, shoes, an open front) is here too. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, rad, LINE, lo, hi } from "./shared.mjs";

export const IDS = Object.freeze(["waistcoat", "dinnerjacket", "dressshirt", "eveningtrousers", "patentshoes"]);
export const FAMILY = Object.freeze({ id: "evening", name: "Evening", garments: IDS });

/* The front and the side wear the same colors. */
const COLORS = {
  waistcoat: { name: "Blue", c0: "#62809c", c1: "#7b5ea7", c2: "#d1a93c", rim: { light: LINE, dark: "#9db9d2" } },
  dinnerjacket: { name: "Midnight", c0: "#313a5c", c1: "#56628c", c2: "#f3f0e8", rim: { light: LINE, dark: "#8591bd" } },
  dressshirt: { name: "White", c0: "#f3f0e8", c1: "#2a2733", c2: "#b9b2a0", rim: { light: LINE, dark: "#8f887a" } },
  eveningtrousers: { name: "Midnight", c0: "#313a5c", c1: "#1d2238", c2: "#6a76a3", rim: { light: LINE, dark: "#8591bd" } },
  patentshoes: { name: "Black", c0: "#2c2a37", c1: "#121117", c2: "#e8eefc", rim: { light: LINE, dark: "#8d89a3" } },
};
const way = (name, c0, c1, c2) => ({ name, c0, c1, c2 });

/* ---- Cuts the other dressed families share. ---- */

/* Trousers from the front: one outline from the waist, down the outside of one
   bowed leg to `to` of its shin, up to the crotch, and round the other. The
   bare legs come out, so that no knee shows past the cloth: each leaves an
   ankle. waist is where the band lies. */
export function trousersFront(ops, J, C, { to = 0.62, g = 5 } = {}) {
  const { inked, unit, run, shear, fuzz, frame } = F, Fr = frame(J, J.topped), { P } = Fr, B = J.B;
  const waist = J.hc[1] - 26 + Math.min(10, Math.max(0, J.belly) * 0.2), crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.7)];
  const down = (a, b) => { const u = unit(a, b), x = Math.max(-0.4, Math.min(0.4, u[0])); return [x, Math.sqrt(1 - x * x)]; };
  const legs = [[J.Hn, J.Kn, J.Fn, B.thigh * 1.06, B.thigh * 0.9, B.shin * 0.9, -1], [J.Hf, J.Kf, J.Ff, B.thigh, B.thigh * 0.84, B.shin * 0.86, 1]].map(([H, K, Ft, a, b, c, dir]) => {
    const m = mix(K, Ft, to), e = [Ft[0] + Math.max(-7, Math.min(7, m[0] - Ft[0])), Math.min(-24, m[1])], u = down(K, e), re = b + (c - b) * to + g;
    const side = (p, v, r) => [p[0] + Math.abs(v[1]) * r, Math.min(-19, p[1] - v[0] * r * (v[1] < 0 ? -1 : 1))], uk = unit(H, Ft);
    return { H, K, e, u, a: a + g, b: b + g, c: re, dir, out: side(K, uk, dir * (b + g)), inn: side(K, uk, -dir * (b + g) * 0.8), eo: side(e, u, dir * re), ei: side(e, u, -dir * re), hip: [P(dir, J.hc[1] - 6, g)[0], Math.max(J.hc[1] - 6, waist + 12)] };
  });
  const [n, far] = legs, top = [P(-1, waist - 8, g), P(1, waist - 8, g)];
  const d = `M${pt(top[0])}${run([top[0], n.hip, n.out, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 5])} ${pt(n.ei)}${run([n.ei, n.inn, crotch])}${run([crotch, far.inn, far.ei])}Q${pt([(far.eo[0] + far.ei[0]) / 2, (far.eo[1] + far.ei[1]) / 2 + 5])} ${pt(far.eo)}${run([far.eo, far.out, far.hip, top[1]])}Q${pt(P(0, waist + 14))} ${pt(top[0])}Z`;
  shear(ops, "leg-near", (p) => p.part === "tuft" || (p.part === "plane" && !p.clip)); shear(ops, "trunk", fuzz);
  for (const L of legs) { const i = ops.findIndex((p) => p.part === (L.dir < 0 ? "leg-near" : "leg-far")), Ft = L.dir < 0 ? J.Fn : J.Ff, r = B.shin * 0.76;
    if (i >= 0) ops.splice(i, 1, { d: capsule(mix(L.e, [L.e[0], L.K[1]], 0.25), Math.min(r, L.c - 8), [Ft[0], Math.min(Ft[1], -r - 6)], r), fill: "fur", ...(L.dir > 0 ? { tone: "far" } : {}) }); }
  inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
  return { legs, P, waist, crotch };
}
/* The band from the front, a point u of the way along it. */
export const bandAt = (P, waist, u) => { const t = (u + 1) / 2; return [P(u, waist)[0], (1 - t) * (1 - t) * (waist - 8) + 2 * t * (1 - t) * (waist + 14) + t * t * (waist - 8)]; };
export const bandPath = (P, waist, h = 15) => `M${pt(P(-1, waist - 8, 5))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 5))}L${pt(P(1, waist - 8 + h, 6))}Q${pt(P(0, waist + 14 + h))} ${pt(P(-1, waist - 8 + h, 6))}Z`;

/* Trousers from the side. */
function cutLeg(J, L, g) {
  const { unit, go, tube, cap, clamp } = S, t = J.thick, len = Math.hypot(L.F[0] - L.K[0], L.F[1] - L.K[1]), u = unit(L.K, L.F), v = unit(L.H, L.K), e = go(L.K, u, Math.max(len * 0.55, len - 18));
  const ra = t[0] + g, rb = Math.min(t[1] + g - 1, -L.K[1]), rc = t[2] + g + 1;
  return { thigh: cap(L.H, ra, L.K, rb), shin: cap(L.K, rb * 0.94, mix(L.K, e, 0.55), (rb + rc) / 2) + tube(mix(L.K, e, 0.5), (rb + rc) / 2, e, rc), e, u, v, ra, rb, rc, bend: (Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * 180) / Math.PI };
}
function knee(ops, L, t) {
  const { unit, stitch } = S;
  if (t.bend < 35) return;
  const n = unit([0, 0], [-t.v[0] + t.u[0], -t.v[1] + t.u[1]]), c = [-n[1], n[0]], at = (k, side) => [L.K[0] + n[0] * t.rb * k + c[0] * side, L.K[1] + n[1] * t.rb * k + c[1] * side];
  stitch(ops, `M${pt(at(0.95, 0))}Q${pt(at(0.55, 3))} ${pt(at(0.1, -2))}`, LINE, 4.4, 80);
  stitch(ops, `M${pt(at(0.85, 11))}Q${pt(at(0.62, 11))} ${pt(at(0.42, 8))}`, LINE, 3.4, 100);
}
function bareAnkle(ops, part, L, t, J) {
  const { find, ground, cap } = S, i = find(ops, part), r = J.thick[2] * 0.92;
  if (i >= 0) ops[i] = { ...ops[i], d: ground(cap(mix(L.K, t.e, 0.8), Math.min(r, -mix(L.K, t.e, 0.8)[1]), L.F, Math.min(r, -L.F[1])), 0) };
}
/* The far leg, in shade; dress(ops, L, t, C) adds what is on it. */
export function trousersFar(ops, J, C, dress, g = 4) {
  const { inked, shear, fuzz, find } = S;
  shear(ops, find(ops, "leg-far"), fuzz);
  const t = cutLeg(J, J.leg, g), c = lo(C.c0);
  bareAnkle(ops, "leg-far", J.leg, t, J);
  if (t.bend > 35) { inked(ops, t.shin, c, { part: "trouser" }, 7, C.rim); inked(ops, t.thigh, c, { part: "trouser" }, 7, C.rim); }
  else inked(ops, t.thigh + t.shin, c, { part: "trouser" }, 7, C.rim);
  knee(ops, J.leg, t);
  if (dress) dress(ops, J.leg, t, { ...C, c0: c, c1: lo(C.c1), c2: lo(C.c2) });
}
/* The near leg and the seat, then dress(), then the band with band(ops, R, W). */
export function trousersNear(ops, J, T, C, dress, band, g = 4) {
  const { inked, stitch, shear, fuzz, find, frame, run, lift } = S, i = find(ops, "leg-near");
  shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
  const R = frame(T), L = J.leg, t = cutLeg(J, L, g), W = T.tor * 0.3, low = -T.B.thigh * 0.34;
  bareAnkle(ops, "leg-near", L, t, J);
  const body_ = find(ops, "trunk");
  shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
  const seat = curve([R.P(low, 0.12, 3), R.P(0, 0, 3), R.P(W * 0.5, 0, 1), R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 4), R.P(W * 0.5, 1, 4), R.P(0, 1, 3), R.P(low, 0.8, 2)]) + "Z";
  if (t.bend > 35) { inked(ops, t.shin, C.c0, { part: "trouser" }, 7, C.rim); inked(ops, seat + t.thigh, C.c0, { part: "trouser" }, 7, C.rim); }
  else inked(ops, seat + t.thigh + t.shin, C.c0, { part: "trouser" }, 7, C.rim);
  if (dress) dress(ops, L, t, C);
  knee(ops, L, t);
  const top = [R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 6)], bot = [R.P(W - 17, 1, 7), R.P(W - 22, 0.5), R.P(W - 18, 0, 1)];
  inked(ops, `${curve(top)}${run(bot)}Z`, lo(C.c0), { min: 40 }, 5.5, C.rim);
  if (band) band(ops, R, W, C);
  stitch(ops, curve([R.P(W - 21, 0.74), R.P(W - 40, 0.8), R.P(W - 50, 1, 2)]), LINE, 3.6, 90);
  lift(ops);
}

/* Low shoes from the front, in the place of the bare feet. The toes point
   out; the great toe keeps a lobe of its own behind. dress(ops, at) adds the
   shoe's own marks, at = { X, rx, toe, back, tx, dir }. */
export function shoesFront(ops, J, C, dress, heel = 0) {
  const { inked, stitch, shear } = F, body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
  shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
  for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.76; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, [Ft[0], Math.min(Ft[1], -r - 6)], r) }; }
  const long = J.K.long || 1;
  for (const [Ft, x, dir] of [[J.Ff, J.Ff[0] + 4, 1], [J.Fn, J.Fn[0] - 2, -1]]) {
    const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.36, X = (v) => x + v * dir;
    const tx = Ft[0], r = J.B.shin * 0.8 + 3, top = -31;
    const up = `M${pt([tx - r * dir, top])}Q${pt([tx, top + 9])} ${pt([tx + r * dir, top])}C${pt([X(rx * 0.75), -27])} ${pt([X(toe * 1.06), -26])} ${pt([X(toe), -9])}Q${pt([X(toe - 1), -4])} ${pt([X(toe - 9), -4])}L${pt([X(-back + 7), -4])}C${pt([X(-back - 6), -6])} ${pt([X(-back - 4), -21])} ${pt([X(-back + 7), -21])}Q${pt([X(-rx * 0.72), -20])} ${pt([X(-rx * 0.62), -17])}C${pt([X(-rx * 0.7), -27])} ${pt([tx - (r + 4) * dir, -24])} ${pt([tx - r * dir, top])}Z`;
    inked(ops, up, C.c0, { part: "shoe" }, 7, C.rim);
    stitch(ops, `M${pt([X(-rx * 0.62), -18])}Q${pt([X(-rx * 0.5), -13])} ${pt([X(-rx * 0.52), -6])}`, LINE, 4, 70);
    /* A thin sole, and a low heel under the back of it. */
    inked(ops, `M${pt([X(-back + 2), -6])}L${pt([X(toe - 3), -6])}Q${pt([X(toe + 2), 0])} ${pt([X(toe - 9), 0])}L${pt([X(rx * 0.3), 0])}L${pt([X(rx * 0.2), heel ? -3 : 0])}L${pt([X(-rx * 0.2), heel ? -3 : 0])}L${pt([X(-rx * 0.24), 0])}L${pt([X(-back + 7), 0])}Q${pt([X(-back - 2), -1])} ${pt([X(-back + 2), -6])}Z`, C.c1, { part: "sole" }, 5);
    /* The lining at the opening. */
    stitch(ops, `M${pt([tx - (r - 1) * dir, top + 1])}Q${pt([tx, top + 10])} ${pt([tx + (r - 1) * dir, top + 1])}`, lo(C.c0), 4.5, 90);
    if (dress) dress(ops, { X, rx, toe, back, tx, dir, r, top });
  }
}
/* A low shoe in profile. */
export function shoeSide(ops, B, L, r, C, far, dress, heel = 0) {
  const { inked, stitch, poly, turn, add } = S, q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); };
  const c0 = far ? lo(C.c0) : C.c0;
  inked(ops, blob([q(-0.74, 6), q(-0.7, -8), q(-0.42, -13), q(-0.1, -6), q(0.3, -6), q(0.8, -8), q(1.42, -3), q(1.86, 6), q(1.8, 13), q(0.5, 14), q(-0.66, 13)], 0.85), c0, { part: "shoe" }, 7, C.rim);
  inked(ops, poly([q(-0.74, 12), q(1.82, 12), q(1.72, 18), q(0.42, 18), q(0.28, heel ? 14 : 18), q(-0.06, heel ? 14 : 18), q(-0.12, 18), q(-0.72, 18)]), far ? lo(C.c1) : C.c1, { part: "sole" }, 4);
  stitch(ops, `M${pt(q(-0.42, -11))}Q${pt(q(0, -1))} ${pt(q(0.5, -6))}`, far ? C.c1 : lo(C.c0), 4.5, 80);
  if (dress && !far) dress(ops, q, C);
}
/* The bare foot's ops come out, the shoe goes where they were. */
export const shoeHooks = (dress, heel) => ({
  far(ops, J, C) { const i = S.find(ops, "foot"); if (i >= 0) ops.splice(i, 2); shoeSide(ops, J.B, J.leg, J.foot, C, true, dress, heel); },
  leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); shoeSide(ops, J.B, J.leg, J.foot, C, false, dress, heel); },
});

/* An open front from the front view: the coat's outline with a V cut down
   from the neck to vy. */
export function openShell(T, g, y1, vy, wide = 58, dip = 8) {
  const { run, frame, neck, girth, tucked } = F, Fr = frame(T), { P } = Fr, t = tucked(T.trunk), n = neck(T), w = girth(T);
  const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, (T.yc + T.yw) / 2 + 8, T.yw, T.yw + 34].filter((y) => y < y1 - 14);
  const l = [...ys.map((y) => P(-1, y, g)), [P(-1, y1 - 13, g)[0], y1 - 13], [P(-1, y1, g)[0] + 9, y1]], r = [...ys.map((y) => P(1, y, g)), [P(1, y1 - 13, g)[0], y1 - 13], [P(1, y1, g)[0] - 9, y1]];
  const nk = (s) => [n[0] + s * wide * w, n[1] - 30], v = [Fr.mid(vy), vy];
  const edge = (s) => [nk(s), [n[0] + s * wide * 0.66 * w + (v[0] - n[0]) * 0.5, (n[1] + vy) / 2], v];
  const d = `M${pt(l[0])}${run(l)}${run([l[l.length - 1], P(-0.5, y1 + dip * 0.8), P(0, y1 + dip), P(0.5, y1 + dip * 0.8), r[r.length - 1]])}${run([...r].reverse())}${run([r[0], [t[15][0] + g * 0.4, t[15][1] - g], [t[16][0], t[16][1] - g], nk(1)])}Q${pt(edge(1)[1])} ${pt(v)}Q${pt(edge(-1)[1])} ${pt(nk(-1))}${run([nk(-1), [t[1][0] - g * 0.7, t[1][1] - g * 0.7], l[0]])}Z`;
  return { d, Fr, n, w, v, nk, edge };
}
/* The same from the side: the front edge is cut back above vu. */
export function openBody(T, g, h, vu, opts = {}) {
  const { body, run } = S, { at, tor, cd } = T, base = body(T, g, h, opts), { R, bv, fv, hem } = base, top = R.B[R.B.length - 1][0];
  const bl = [at(h, bv), ...R.B.filter((q) => q[0] > h + 22 && q[0] < top + 1).map(([u, v]) => at(u, v - g))], crest = R.uv(T.trunk[7]);
  const neckAt = at(tor * 1.04, cd * 0.3), v = at(vu, R.fore(vu) + g), low = R.F.filter((q) => q[0] > h + 30 && q[0] < vu - 14).reverse().map(([u, w]) => at(u, w + g));
  const d = `${curve([...bl, at(crest[0] + g * 0.4, crest[1]), neckAt])}Q${pt(at((tor + vu) / 2, R.fore(vu) * 0.5 + cd * 0.2))} ${pt(v)}${run([v, ...low, at(h, fv)])}${run(hem)}Z`;
  return { d, R, bv, fv, v, neckAt, mid: at((tor + vu) / 2, R.fore(vu) * 0.5 + cd * 0.2) };
}
/* The base of the neck from the side, in the body's own places, so that what
   is tied there turns with the body. throat is where the chest's edge comes
   out from under the head; up and out are the body's ways there. */
export function neckline(T) {
  const { at, tor, cd, headC, hs } = T, { fore } = S.frame(T);
  let u = tor * 0.98;
  while (u > tor * 0.5 && Math.hypot(at(u, fore(u))[0] - headC[0], at(u, fore(u))[1] - headC[1]) < 84 * hs) u -= 3;
  u -= 4;
  const q = (du, dv) => at(u + du, fore(Math.min(u + du, tor * 0.98)) + dv), o = at(0, 0), a = at(1, 0), b = at(0, 1);
  const up = [a[0] - o[0], a[1] - o[1]], out = [b[0] - o[0], b[1] - o[1]], throat = q(0, 3);
  return { u, q, throat, back: mix(headC, at(tor * 0.96, cd * 0.2), 0.3), up, out, p: (x, y) => [throat[0] + out[0] * x - up[0] * y, throat[1] + out[1] * x - up[1] * y] };
}
/* The collar's band, from behind the neck down to the throat. */
export function collarBand(N, w = 9) {
  const { back, throat, up } = N, m = mix(back, throat, 0.55), sag = [m[0] - up[0] * 6, m[1] - up[1] * 6], by = (p, k) => [p[0] + up[0] * k, p[1] + up[1] * k];
  return `M${pt(by(back, w))}Q${pt(by(sag, w))} ${pt(by(throat, w))}L${pt(by(throat, -w))}Q${pt(by(sag, -w))} ${pt(by(back, -w))}Z`;
}
/* Whether a garment's cloth of this part is on the figure already. */
export const wearing = (ops, part) => ops.some((p) => p.part === part);
/* ---- From the front. ---- */
{
  const { inked, stitch, ball, poly, run, shear, fuzz, tuck, frame, neck, girth } = F;
  Object.assign(WEAR3, {
    waistcoat: { name: "Waistcoat", slot: "over", colors: COLORS.waistcoat, covers: ["trunk"],
      ways: [way("Claret", "#8a3346", "#c9a24b", "#d1a93c"), way("Olive", "#6c7a3e", "#4b3a2a", "#d9c79a"), way("Oat", "#c9b58c", "#6b5232", "#8a6a2c")],
      trunk(ops, T, C) { tuck(ops, T); shear(ops, "trunk", fuzz); const F = frame(T), { P } = F, n = neck(T), low = Math.max(0, T.belly) * 0.22, y1 = T.hc[1] - 10 + low, vy = T.yc + 36, m = (y, dx = 0) => [F.mid(y) + dx, y];
        const nk = (s) => [n[0] + s * 62 * girth(T), n[1] - 30];
        /* A narrow strap at each shoulder, no wider than the body there. */
        const sh = (s) => { const y = nk(s)[1] - 6, x = nk(s)[0] + s * 24; return [s < 0 ? Math.max(x, P(-1, y)[0] + 6) : Math.min(x, P(1, y)[0] - 6), y]; };
        /* Each front: strap, a deep armhole that leaves the shoulder's fur bare, side, a pointed hem, and the V. */
        const front = (s) => { const a = sh(s), pit = P(s * 0.9, T.yc + 36), side = [pit, P(s, T.yc + 58), P(s, T.yw, 2), P(s, y1 - 14, 2)];
          return `M${pt(nk(s))}L${pt(a)}C${pt([a[0] - s * 6, a[1] + 44])} ${pt(P(s * 0.34, T.yc + 6))} ${pt(pit)}${run(side)}Q${pt(P(s * 0.7, y1 - 2))} ${pt(P(s * 0.3, y1 + 20))}L${pt(m(y1 - 1, s * 2))}L${pt(m(vy, s * 2))}Q${pt([n[0] + s * 42, (n[1] + vy) / 2])} ${pt(nk(s))}Z`; };
        for (const s of [-1, 1]) {
          /* The back: its strap over the shoulder, and a thin showing at the side. */
          const a = sh(s), up = [a[0] + s * 7, a[1] - 17];
          stitch(ops, `M${pt(mix(nk(s), a, 0.6))}Q${pt([a[0] + s * 2, a[1] - 14])} ${pt(up)}`, LINE, 13, 80, { clip: "trunk" }); stitch(ops, `M${pt(mix(nk(s), a, 0.6))}Q${pt([a[0] + s * 2, a[1] - 14])} ${pt(up)}`, C.c1, 7, 80, { clip: "trunk" });
          inked(ops, `M${pt(P(s * 0.8, T.yc + 44))}${run([P(s * 0.8, T.yc + 44), P(s, T.yc + 56, 6), P(s, T.yw, 7), P(s, y1 - 12, 6)])}L${pt(P(s * 0.6, y1))}Z`, C.c1, { part: "back" }, 5);
        }
        for (const s of [-1, 1]) { inked(ops, front(s), s > 0 ? lo(C.c0) : C.c0, { part: "coat" }, 7, C.rim);
          /* The V's own edge: a band of the cloth, a tone darker. */
          const v = `M${pt(nk(s))}Q${pt([n[0] + s * 42, (n[1] + vy) / 2])} ${pt(m(vy, s * 2))}`; stitch(ops, v, LINE, 14, 90); stitch(ops, v, s > 0 ? lo(lo(C.c0)) : lo(C.c0), 8, 90);
          const py = vy + (y1 - vy) * 0.56; inked(ops, poly([P(s * 0.16, py + 2), P(s * 0.52, py - 4), P(s * 0.53, py + 6), P(s * 0.17, py + 12)]), lo(lo(C.c0)), { min: 110 }, 5); }
        /* Five buttons, and a watch chain from the middle one to the near pocket, the side the board at the hip leaves clear. */
        const by = (i) => vy + 4 + ((y1 - 6 - vy - 4) * i) / 4, py = vy + (y1 - vy) * 0.56;
        const from = m(by(1), -6), to = P(-0.38, py + 1), chain = `M${pt(from)}Q${pt([from[0] + (to[0] - from[0]) * 0.4, Math.max(from[1], to[1]) + 30])} ${pt(to)}`;
        stitch(ops, chain, LINE, 10, 80); stitch(ops, chain, C.c2, 5.6, 80);
        ops.push({ d: ball(to, 5.5), fill: C.c2, stroke: LINE, w: 2.4, min: 80 });
        for (let i = 0; i < 5; i++) ops.push({ d: ball(m(by(i), -5), 7.6), fill: C.c2, stroke: LINE, w: 2.8, min: i % 2 ? 80 : 56 });
      },
    },
  });
}

/* ---- From the side. ---- */
{
  const { dk, inked, stitch, ball, unit, go, poly, run, shear, find, body, trunkCloth, ground } = S;
  Object.assign(WEAR_SIDE, {
    waistcoat: { z: Z.vest, g: 4, colors: COLORS.waistcoat,
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.02, { d, R, fv } = body(T, 4, h, { point: T.B.thigh * 0.36 }), { at, tor } = T, shirt = ops.find((p) => p.part === "shirt" && p.fill), fur = shirt ? shirt.fill : "fur", bow = shirt ? ops.filter((p) => p.part === "bow") : [];
        inked(ops, d, C.c0, { part: "coat" }, 7, C.rim);
        /* The back panel, in the lining's color: from the side it shows only as
           an edge, along the cloth's own back line. */
        const top = R.B[R.B.length - 1][0], hung = R.B.map((q, i) => { if (!i || i === R.B.length - 1) return q; const a = R.B[i - 1], b = R.B[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return m < q[1] ? [q[0], q[1] + (m - q[1]) * 0.75] : q; });
        const back = hung.filter(([u]) => u > h + 22 && u < top - 1), edge = (d) => back.map(([u, v]) => at(u, v - 4 + d));
        inked(ops, `${curve(edge(0))}${run(edge(7).reverse())}Z`, C.c1, { part: "back" }, 3);
        stitch(ops, curve(edge(0)), C.rim || LINE, 6.5, 40);
        stitch(ops, curve([R.P(tor * 0.56, 0.24), R.P(tor * 0.28, 0.3), R.P(h + 6, 0.3)]), dk(C.c0), 3.6, 90);
        /* The V of the neck: the chest's fur, edged. */
        const vu = tor * 0.5, vee = [at(tor * 1.04, T.cd * 0.34), R.P(tor * 0.72, 0.74), at(vu, R.fore(vu) + 2)];
        ops.push({ d: `${curve(vee)}${run([vee[2], at(tor * 0.68, R.fore(tor * 0.68) + 1), at(tor * 0.84, R.fore(tor * 0.84) + 1), at(tor * 1.04, T.cd * 0.7)])}Z`, fill: fur });
        stitch(ops, curve(vee), LINE, 10, 90); stitch(ops, curve(vee), lo(C.c0), 5, 90);
        /* The shirt's studs, and what is tied at its collar, over the V. */
        if (shirt) { for (const u of [tor * 0.72, tor * 0.6]) ops.push({ d: ball(at(u, R.fore(u) - 4), 4.6), fill: LINE, min: 64 }); }
        /* Buttons down the front edge, and a welt pocket. */
        for (let i = 0; i < 4; i++) { const u = vu - 8 - ((vu - 8 - h - 14) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) - 6), 5.4), fill: C.c2, stroke: LINE, w: 2.4, min: i % 2 ? 90 : 56 }); }
        const py = tor * 0.17; inked(ops, poly([R.P(py - 2, 0.44), R.P(py + 6, 0.76), R.P(py - 4, 0.77), R.P(py - 12, 0.45)]), lo(C.c0), { min: 90 }, 4.5);
        /* A watch chain, from a button to the pocket. */
        const from = at(vu - 10, R.fore(vu - 10) - 8), to = R.P(py - 1, 0.6), low = R.uv(R.P(py - 14, 0.86));
        const chain = `M${pt(from)}Q${pt(at(low[0], low[1]))} ${pt(to)}`;
        stitch(ops, chain, LINE, 7, 90); stitch(ops, chain, C.c2, 3.6, 90);
        ops.push(...bow);
      }); },
      arm(ops, J, T, C) {
        /* The armhole: the shoulder and its fur come through it. The arm's
           paper edge is for fur on fur, so over the cloth it comes out. */
        const u = unit(J.S, J.E), r = T.B.ur;
        shear(ops, find(ops, "arm-near"), (p) => p.part === "armline");
        const i = find(ops, "arm-near"), shirt = ops.find((p) => p.part === "shirt" && p.fill);
        const hole = blob([go(J.S, u, -r - 4), go(J.S, u, -r * 0.4, -r - 5), go(J.S, u, r * 0.8, -r - 2), go(J.S, u, r * 1.35), go(J.S, u, r * 0.8, r + 2), go(J.S, u, -r * 0.4, r + 5)], 0.9);
        ops.splice(i, 0, { d: ground(hole, 12), stroke: LINE, w: 12, clip: "trunk", min: 48 }, { d: ground(hole, 6), stroke: lo(C.c0), w: 6, clip: "trunk", min: 48 }, { d: ground(hole, 0), fill: shirt ? shirt.fill : "fur", clip: "trunk" });
      },
    },
  });
}

/* ---- The dinner jacket, the shirt, the trousers, the shoes: front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, poly, run, shear, fuzz, frame, neck, girth, sleeves, under, creases } = F;
  /* The line of shirt past a jacket's sleeve. */
  const linen = (ops, a, C) => {
    creases(ops, a, lo(lo(C.c0)));
    const u = unit(a.E, a.e);
    inked(ops, tube(off(a.e, u, -3, 0), a.rc - 1.5, off(a.e, u, 9, 0), a.rc - 2.5), C.c2, { min: 64 }, 5);
    stitch(ops, `M${pt(off(a.e, u, -13, a.rc))}L${pt(off(a.e, u, -13, -a.rc))}`, lo(lo(C.c0)), 3, 120);
    if (!a.far) for (const k of [0, 8]) ops.push({ d: ball(off(a.e, u, -7 - k, a.rc * 0.5), 2.8), fill: C.c1, stroke: LINE, w: 1.6, min: 150 });
  };
  Object.assign(WEAR3, {
    dinnerjacket: { name: "Dinner jacket", slot: "over", colors: COLORS.dinnerjacket, covers: ["trunk"],
      ways: [way("Black", "#2a2830", "#55515f", "#f3f0e8"), way("Claret", "#73253a", "#471522", "#f3f0e8"), way("Ivory", "#e8e0c9", "#c3b592", "#fbf9f2")],
      ...sleeves(6, 0.82, linen),
      trunk(ops, T, C) { under(ops, T); const y1 = T.hc[1] + 8, vy = T.yw - 26, { d, Fr, v, nk, edge } = openShell(T, 5, y1, vy), { P } = Fr, dark = lo(lo(C.c0));
        inked(ops, d, C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 3))}${run([P(1, T.yc + 26, 3), P(1, T.yw, 3), P(1, y1 - 2, 3)])}L${pt(P(0.5, y1 + 3))}${run([P(0.5, y1 + 3), P(0.68, T.yw), P(1, T.yc + 26, 3)])}Z`, fill: lo(C.c0), min: 96 });
        /* The front closes under the button, and the skirts part below it. */
        stitch(ops, curve([v, [Fr.mid(y1 - 40) - 1, y1 - 40], [Fr.mid(y1) - 14, y1 + 7]]), LINE, 4.2, 56);
        /* Two jetted pockets. */
        for (const [a, b] of [[-0.82, -0.34], [0.36, 0.84]]) { stitch(ops, `M${pt(P(a, y1 - 34))}L${pt(P(b, y1 - 31))}`, LINE, 9, 90); stitch(ops, `M${pt(P(a, y1 - 34))}L${pt(P(b, y1 - 31))}`, C.c1, 4, 90); }
        /* The breast pocket and its square. */
        { const py = T.yc + 34, a = P(-0.68, py - 5), b = P(-0.4, py);
          inked(ops, `M${pt([a[0] + 3, a[1]])}L${pt([a[0] + 6, a[1] - 15])}L${pt([mix(a, b, 0.38)[0] + 2, a[1] - 9])}L${pt([mix(a, b, 0.64)[0], b[1] - 18])}L${pt([b[0] - 3, b[1]])}Z`, C.c2, { min: 56 }, 4.5);
          stitch(ops, `M${pt([a[0] - 1, a[1] + 1])}L${pt([b[0] + 1, b[1] + 1])}`, LINE, 10, 80); stitch(ops, `M${pt(a)}L${pt(b)}`, C.c1, 4.5, 80); }
        /* The shawl lapels, satin, one unbroken roll from the nape to the button. */
        for (const s of [-1, 1]) { const a = nk(s), m = edge(s)[1], lap = `M${pt(a)}Q${pt(m)} ${pt(v)}C${pt([v[0] + s * 30, v[1] - 12])} ${pt([m[0] + s * 34, m[1] + 4])} ${pt([a[0] + s * 24, a[1] + 4])}Z`;
          inked(ops, lap, s > 0 ? lo(C.c1) : C.c1, { min: 40, part: "lapel" }, 6, C.rim);
          stitch(ops, `M${pt([a[0] + s * 12, a[1] + 10])}Q${pt([m[0] + s * 12, m[1]])} ${pt([v[0] + s * 8, v[1] - 16])}`, hi(C.c1), 3.4, 120); }
        ops.push({ d: ball([v[0], v[1] + 9], 7.5), fill: dark, stroke: LINE, w: 3, min: 56 }); ops.push({ d: ball([v[0] - 2, v[1] + 7], 2.2), fill: hi(hi(C.c1)), min: 120 });
      },
    },
    dressshirt: { name: "Dress shirt", slot: "top", colors: COLORS.dressshirt, covers: ["trunk"],
      ways: [way("Ice", "#cfe0ee", "#1f2a4a", "#93aac0"), way("Blush", "#f0d3cf", "#5a2438", "#c79c98"), way("Slate", "#5d6677", "#14141a", "#9aa3b5")],
      ...sleeves(3, 0.9, (ops, a, C) => {
        creases(ops, a, C.c2);
        /* A deep double cuff, with its link. */
        const u = unit(a.E, a.e), s = off(a.e, u, -17, 0);
        inked(ops, tube(s, a.rc + 1.5, off(a.e, u, 3, 0), a.rc + 1), C.c0, { min: 56 }, 5.5, C.rim);
        stitch(ops, `M${pt(off(a.e, u, -12, a.rc))}L${pt(off(a.e, u, -12, -a.rc))}`, C.c2, 2.4, 150);
        if (!a.far) ops.push({ d: ball(off(a.e, u, -6, a.rc * 0.4), 3.6), fill: C.c1, stroke: LINE, w: 1.8, min: 100 });
      }),
      trunk(ops, T, C) { under(ops, T); const tucked_ = wearing(ops, "trouser"), y1 = tucked_ ? T.hc[1] - 16 : T.hc[1] + 6, Fr = frame(T), { P } = Fr, n = neck(T), w = girth(T);
        inked(ops, Fr.shell(3, y1, tucked_ ? 10 : 14), C.c0, { part: "shirt" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 1))}${run([P(1, T.yc + 26, 1), P(1, T.yw, 1), P(1, y1 - 2, 1)])}L${pt(P(0.56, y1 + 3))}${run([P(0.56, y1 + 3), P(0.72, T.yw), P(1, T.yc + 26, 1)])}Z`, fill: lo(C.c0), min: 96 });
        /* The bib: a pleated panel, rounded at its foot. */
        const by = Math.min(y1 - 16, T.yw + 6), top = n[1] + 10, bib = [[-0.5, top], [-0.46, by - 16], [-0.26, by], [0.26, by], [0.46, by - 16], [0.5, top]].map(([u, y]) => P(u, y));
        stitch(ops, `M${pt(bib[0])}L${pt(bib[1])}Q${pt(P(-0.45, by))} ${pt(bib[2])}L${pt(bib[3])}Q${pt(P(0.45, by))} ${pt(bib[4])}L${pt(bib[5])}`, C.c2, 3.4, 64);
        for (const u of [-0.34, -0.21, 0.21, 0.34]) stitch(ops, curve([P(u, top + 8), P(u * 1.02, (top + by) / 2), P(u * 0.96, by - 7)]), C.c2, 2.8, 110);
        /* The placket, with three studs. */
        const edge = (dx) => [top, T.yc + 20, (T.yw + y1) / 2, y1 + 9].map((y) => [Fr.mid(y) + dx, y]);
        stitch(ops, curve(edge(-9)) + curve(edge(9)), C.c2, 2.6, 80);
        for (let i = 0; i < 3; i++) { const y = top + 38 + i * Math.max(20, (by - top - 46) / 2); ops.push({ d: ball([Fr.mid(y), y], 5.6), fill: C.c1, stroke: LINE, w: 1.8, min: 56 }); }
        /* The wing collar: a stiff band, its two tips folded out. */
        const c = [n[0], n[1] + 4];
        inked(ops, `M${pt([c[0] - 62 * w, c[1] - 34])}Q${pt([c[0], c[1] + 10])} ${pt([c[0] + 62 * w, c[1] - 34])}L${pt([c[0] + 62 * w, c[1] - 14])}Q${pt([c[0], c[1] + 32])} ${pt([c[0] - 62 * w, c[1] - 14])}Z`, C.c0, { min: 40, part: "bow" }, 5.5, C.rim);
        for (const s of [-1, 1]) inked(ops, `M${pt([c[0] + s * 8, c[1] + 6])}L${pt([c[0] + s * 46 * w, c[1] - 4])}L${pt([c[0] + s * 30 * w, c[1] + 33])}Z`, C.c0, { min: 56, part: "bow" }, 5, C.rim);
        /* The bow tie. */
        const k = [c[0], c[1] + 22];
        for (const s of [-1, 1]) inked(ops, `M${pt([k[0] + s * 5, k[1] - 5])}C${pt([k[0] + s * 18, k[1] - 12])} ${pt([k[0] + s * 34, k[1] - 19])} ${pt([k[0] + s * 37, k[1] - 13])}Q${pt([k[0] + s * 32, k[1]])} ${pt([k[0] + s * 37, k[1] + 13])}C${pt([k[0] + s * 34, k[1] + 19])} ${pt([k[0] + s * 18, k[1] + 12])} ${pt([k[0] + s * 5, k[1] + 6])}Z`, C.c1, { min: 40, part: "bow" }, 5, C.rim);
        inked(ops, poly([[k[0] - 8, k[1] - 8], [k[0] + 8, k[1] - 8], [k[0] + 8, k[1] + 9], [k[0] - 8, k[1] + 9]]), C.c1, { min: 40, part: "bow" }, 4.5, C.rim);
      },
    },
    eveningtrousers: { name: "Evening trousers", slot: "legs", colors: COLORS.eveningtrousers,
      ways: [way("Black", "#2a2830", "#131217", "#615d6d"), way("Claret", "#73253a", "#3c101c", "#b0566c"), way("Ash", "#7a7d85", "#2c2e35", "#c4c7cf")],
      leg(ops, J, C) { F.within(ops, J, () => {
        const { legs, P, waist, crotch } = trousersFront(ops, J, C, { to: 0.66, g: 4 });
        for (const L of legs) {
          /* The satin piping, just in from the outer edge. */
          const inset = (p, k) => [p[0] - L.dir * k, p[1]], line = curve([inset(P(L.dir, waist + 4, 4), 9), inset(L.hip, 11), inset(L.out, 12), inset(L.eo, 9)]);
          stitch(ops, line, LINE, 13, 48); stitch(ops, line, C.c2, 7, 48);
          /* The crease, pressed sharp, a light edge and a dark one. */
          const from = mix(L.H, L.K, 0.3), knee_ = [L.K[0] - L.dir * L.b * 0.12, L.K[1]], foot_ = [(L.eo[0] + L.ei[0]) / 2, (L.eo[1] + L.ei[1]) / 2 + 2];
          const c = `M${pt(from)}L${pt(knee_)}L${pt(foot_)}`;
          stitch(ops, c, C.c2, 3, 96); stitch(ops, `M${pt([from[0] - L.dir * 4, from[1]])}L${pt([knee_[0] - L.dir * 4, knee_[1]])}L${pt([foot_[0] - L.dir * 4, foot_[1]])}`, C.c1, 3.6, 130);
          /* The hem's break over the shoe. */
          stitch(ops, `M${pt([L.ei[0] + L.dir * 3, L.ei[1] - 9])}Q${pt([foot_[0], foot_[1] - 5])} ${pt([foot_[0] + L.dir * 9, foot_[1] - 11])}`, LINE, 3.4, 110);
        }
        stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 30])}`, C.c1, 3.6, 96);
        stitch(ops, curve([P(0, waist + 16), P(0.2, waist + 26), [crotch[0] + 2, waist + 40]]), C.c1, 3, 130);
        for (const s of [-1, 1]) stitch(ops, `M${pt([crotch[0] + s * 8, crotch[1] - 6])}q${f(s * 14)},-9 ${f(s * 30)},-9`, C.c1, 3, 140);
        inked(ops, bandPath(P, waist), C.c1, { min: 40 }, 5.5, C.rim);
        const b = bandAt(P, waist, 0.08); ops.push({ d: ball([b[0], b[1] + 8], 5.5), fill: C.c2, stroke: LINE, w: 2.4, min: 90 });
      }); },
    },
    patentshoes: { name: "Patent shoes", slot: "feet", colors: COLORS.patentshoes,
      ways: [way("Claret", "#73253a", "#2c0c14", "#ffe3e8"), way("Ivory", "#e8e0c9", "#4a3d2a", "#ffffff"), way("Navy", "#2b3f78", "#121a33", "#dfe8ff")],
      leg(ops, J, C) { F.within(ops, J, () => shoesFront(ops, J, C, (ops, { X, rx, toe }) => {
        /* One small hard light on the toe: patent leather. */
        stitch(ops, `M${pt([X(rx * 0.62), -20])}Q${pt([X(rx * 1.02), -22])} ${pt([X(toe - 9), -15])}`, C.c2, 5, 48);
        ops.push({ d: ball([X(rx * 0.36), -19], 2.4), fill: C.c2, min: 100 });
      })); },
    },
  });
}

/* ---- The same four from the side. ---- */
{
  const { dk, inked, stitch, ball, unit, go, tube, poly, line, run, seg, shear, fuzz, find, frame, body, nape, round, arc, trunkCloth, sleeves, creases, cuff } = S;
  const linen = (ops, a, C) => {
    creases(ops, a, dk(C.c0), 90);
    inked(ops, tube(go(a.e, a.u || unit(a.E, a.e), -3), a.rc - 1, go(a.e, unit(a.E, a.e), 9), a.rc - 2), C.c2, { min: 64 }, 5);
    if (!a.far) for (const k of [0, 9]) ops.push({ d: ball(go(a.e, unit(a.E, a.e), -8 - k, a.rc * 0.45), 2.8), fill: C.c1, stroke: LINE, w: 1.6, min: 150 });
  };
  /* The satin piping down the side, and the crease down the front. */
  const pressed = (ops, L, t, C) => {
    const { u, v, e, ra, rb, rc } = t, s = line([go(L.H, v, 4, ra * 0.1), go(L.K, v, -rb * 0.5, rb * 0.12), go(L.K, u, rb * 0.5, rc * 0.12), go(e, u, -2)]);
    stitch(ops, s, LINE, 13, 48); stitch(ops, s, C.c2, 7, 48);
    stitch(ops, line([go(L.H, v, ra * 0.5, -ra * 0.66), go(L.K, v, -4, -rb * 0.78)]) + line([go(L.K, u, 6, -rb * 0.66), go(e, u, -3, -rc * 0.7)]), C.c2, 2.6, 150);
    stitch(ops, `M${pt(go(e, u, -10, -rc))}Q${pt(go(e, u, -5, -rc * 0.3))} ${pt(go(e, u, -11, rc * 0.3))}`, LINE, 3.4, 110);
  };
  Object.assign(WEAR_SIDE, {
    patentshoes: { z: Z.feet, colors: COLORS.patentshoes,
      ...shoeHooks((ops, q, C) => {
        stitch(ops, `M${pt(q(0.86, -3))}Q${pt(q(1.34, -2))} ${pt(q(1.6, 4))}`, C.c2, 5, 48);
        ops.push({ d: ball(q(0.56, -2), 2.4), fill: C.c2, min: 100 });
      }),
    },
    eveningtrousers: { z: Z.legs, colors: COLORS.eveningtrousers,
      far(ops, J, C) { trousersFar(ops, J, C, pressed); },
      leg(ops, J, T, C) { trousersNear(ops, J, T, C, pressed, (ops, R, W) => ops.push({ d: ball(R.P(W - 9, 0.9), 5.5), fill: C.c2, stroke: LINE, w: 2.4, min: 90 })); },
    },
    dressshirt: { z: Z.knit, g: 3, colors: COLORS.dressshirt,
      ...sleeves(3, 0.9, (ops, a, C) => {
        creases(ops, a, C.c2, 90);
        const { u } = cuff(ops, a, C.c0, 17, 1);
        stitch(ops, seg(go(a.e, u, -11, -a.rc), go(a.e, u, -11, a.rc)), C.c2, 2.4, 150);
        if (!a.far) ops.push({ d: ball(go(a.e, u, -7, -a.rc * 0.25), 3.6), fill: C.c1, stroke: LINE, w: 1.8, min: 100 });
      }),
      leg(ops, J, T, C) { const tucked_ = wearing(ops, "trouser"); trunkCloth(ops, () => {
        const h = tucked_ ? T.tor * 0.3 - 8 : -T.B.thigh * 0.05, { d, R, fv, bv } = body(T, 3, h, { dip: tucked_ ? 0 : 9 }), { at, tor } = T;
        inked(ops, d + nape(T, 3), C.c0, { part: "shirt" }, 7, C.rim);
        stitch(ops, curve([R.P(tor * 0.82, 0, 1), R.P(tor * 0.72, 0.42), R.P(tor * 0.76, 0.8)]), C.c2, 3, 110);
        /* The pleated bib down the front, and its studs. */
        const us = [tor * 0.9, tor * 0.7, tor * 0.52, Math.max(h + 16, tor * 0.34)], edge = (dx) => curve(us.map((u) => at(u, R.fore(u) + dx)));
        stitch(ops, edge(-24), C.c2, 3.2, 64); stitch(ops, edge(-17) + edge(-10), C.c2, 2.4, 130);
        for (let i = 0; i < 3; i++) { const u = tor * 0.74 - i * (tor * 0.74 - us[3]) / 2.4; ops.push({ d: ball(at(u, R.fore(u) - 2), 5), fill: C.c1, stroke: LINE, w: 1.8, min: 64 }); }
        /* The collar's band round the neck, its wing, and the bow at the throat. */
        /* The bow's knot lies on the chest's own line just under the throat, so
           that half of it is on the shirt in every pose. */
        const N = neckline(T), k = N.q(-9, -5), q = (x, y) => [k[0] + N.out[0] * (x - 5) - N.up[0] * (y - 9.5), k[1] + N.out[1] * (x - 5) - N.up[1] * (y - 9.5)];
        inked(ops, collarBand(N), C.c0, { min: 40, part: "bow" }, 5, C.rim);
        inked(ops, poly([N.p(-2, -6), N.p(9, -7), N.p(-3, 9)]), C.c0, { min: 56, part: "bow" }, 4.5, C.rim);
        inked(ops, `M${pt(q(2, 6))}Q${pt(q(-9, -7))} ${pt(q(-15, -2))}Q${pt(q(-10, 8))} ${pt(q(-13, 19))}Q${pt(q(-7, 22))} ${pt(q(2, 13))}ZM${pt(q(7, 6))}Q${pt(q(17, -6))} ${pt(q(23, -1))}Q${pt(q(18, 9))} ${pt(q(22, 19))}Q${pt(q(16, 23))} ${pt(q(7, 13))}Z`, C.c1, { min: 40, part: "bow" }, 4.5, C.rim);
        ops.push({ d: ball(q(5, 9.5), 6), fill: C.c1, stroke: LINE, w: 2.6, min: 40, part: "bow" });
      }); },
    },
    dinnerjacket: { z: Z.coat, g: 6, colors: COLORS.dinnerjacket,
      ...sleeves(6, 0.82, linen),
      leg(ops, J, T, C) { const shirt = wearing(ops, "shirt"), bow = shirt ? ops.filter((p) => p.part === "bow") : []; trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.14, vu = T.tor * 0.46, { d, R, fv, bv, v, neckAt, mid } = openBody(T, 6, h, vu), { at, tor } = T, dark = dk(C.c0);
        inked(ops, d + nape(T, 5), C.c0, { part: "coat" }, 8, C.rim);
        stitch(ops, curve([R.P(tor * 0.8, 0.04), R.P(tor * 0.5, 0.2), R.P(h + 6, 0.24)]), dark, 3.4, 110);
        /* A jetted pocket, and the breast pocket with its square. */
        const jet = `M${pt(R.P(h + 30, 0.4))}L${pt(R.P(h + 33, 0.82))}`; stitch(ops, jet, LINE, 9, 90); stitch(ops, jet, C.c1, 4, 90);
        inked(ops, poly([R.P(tor * 0.56, 0.52), R.P(tor * 0.65, 0.54), R.P(tor * 0.6, 0.6), R.P(tor * 0.67, 0.66), R.P(tor * 0.56, 0.7)]), C.c2, { min: 56 }, 4.5);
        const welt = `M${pt(R.P(tor * 0.555, 0.5))}L${pt(R.P(tor * 0.565, 0.72))}`; stitch(ops, welt, LINE, 10, 80); stitch(ops, welt, C.c1, 4.5, 80);
        /* The front edge under the button, and the button. */
        stitch(ops, curve([v, at((vu + h) / 2, R.fore((vu + h) / 2) - 3), at(h, fv - 16)]), LINE, 3.8, 70);
        /* The shawl lapel along the V. */
        const back = (p, k) => { const q = R.uv(p); return at(q[0], q[1] - k); };
        inked(ops, `M${pt(neckAt)}Q${pt(mid)} ${pt(v)}C${pt(back(v, 24))} ${pt(back(mid, 34))} ${pt(back(neckAt, 26))}Z`, C.c1, { min: 40, part: "lapel" }, 6, C.rim);
        stitch(ops, `M${pt(back(neckAt, 13))}Q${pt(back(mid, 14))} ${pt(back(v, 8))}`, hi(C.c1), 3, 120);
        const b = at(vu - 8, R.fore(vu - 8) + 1); ops.push({ d: ball(b, 6.5), fill: dark, stroke: LINE, w: 3, min: 56 });
        ops.push(...bow);
      }); },
    },
  });
}
