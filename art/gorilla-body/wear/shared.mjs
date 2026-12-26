/* What the families of garments share, and the one door to the rig: a family
   file imports from here only.

   A family file (wear/<family>.mjs) adds its garments to WEAR3 (the front,
   rig.mjs) and to WEAR_SIDE (the side, side.mjs), and exports IDS.

   THE PROPERTIES a garment declares, read by body(), side(), and paint():
     colors  both views: { c0, c1, c2?, rim? }. Each reaches the hooks as C;
             a worn entry { id, c0, ... } overrides them.
     rim     in colors, { light, dark }: the outline round the silhouette, one
             for each ground. Pass C.rim to inked() where it should apply;
             it is LINE where a garment has none. paint() picks by --wd.
     covers  front: a list of what it hides. ["trunk"] says it is a top: the
             near flank is then drawn in, and trousers follow that line
             (J.topped). No other value is read.
     z       side: the layer, lowest first (Z below). The front draws in the
             order the caller lists wear.
     g       side: how far the cloth stands off the back, so that a board
             slung there lies on it.
*/
import { capsule, blob, curve, f, pt, mix, rad, LINE, lo, blend, contrast, GROUNDS } from "../rig.mjs";
import { WEAR_SIDE, ground, cap, turn, add, clamp } from "../side.mjs";
export * from "../rig.mjs";
export { WEAR_SIDE, ground, cap, turn, add, clamp };

/* ---- A held color on a garment. ----
   A person's own color (a hex) becomes the cloth, and the other colors are
   worked out from it, so that the garment still reads; the drawing does not
   change. A garment's colors may say: dye: false (it takes no color), cloth:
   the key that is the cloth ("c0" if none), keep: keys that are a material of
   their own, such as fur, leather, or brass, and are never changed. */
const INK = "#1A0E06", PALE = "#FFF8EC";
/* Hue in degrees and how strong it is, 0 to 1. */
const hueOf = (h) => { const [r, g, b] = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255), hi = Math.max(r, g, b), d = hi - Math.min(r, g, b);
  const deg = !d ? 0 : hi === r ? ((g - b) / d + 6) % 6 : hi === g ? (b - r) / d + 2 : (r - g) / d + 4; return [deg * 60, hi ? d / hi : 0]; };
/* A darker or lighter shade of the cloth itself, not a color of its own. */
const toneOf = (c, cloth) => { const [a, sa] = hueOf(c), [b, sb] = hueOf(cloth), turn_ = Math.abs(((a - b + 540) % 360) - 180); return (turn_ < 28 && sa > 0.12) || (sa <= 0.12 && sb <= 0.12); };
/* c moved toward a color until it stands `to` from every one of `from`. */
const until = (c, toward, from, to) => { let x = c; for (let k = 0.08; k <= 1.001 && from.some((g) => contrast(x, g) < to); k += 0.08) x = blend(c, toward, k); return x; };
export function tint(colors, held) {
  if (colors.dye === false || !held) return colors;
  const key = colors.cloth || "c0", was = colors[key], keep = colors.keep || [], out = { ...colors, [key]: held };
  /* So dark that a darker seam could not be seen. */
  const black = contrast(held, INK) < 1.7;
  for (const k of ["c0", "c1", "c2"]) {
    const c = colors[k];
    if (k === key || !c || keep.includes(k)) continue;
    if (toneOf(c, was)) out[k] = black || contrast(c, "#000000") > contrast(was, "#000000") ? blend(held, PALE, 0.3) : blend(held, INK, Math.max(0.36, Math.min(0.6, 1 - contrast(c, "#000000") / contrast(was, "#000000"))));
    /* A trim of another color stays if it still shows, or else goes paler or darker. */
    else if (contrast(c, held) < 1.8) out[k] = until(c, contrast(PALE, held) >= 1.9 ? PALE : INK, [held], 1.8);
  }
  /* The outline for each ground stands 3 to 1 from both of its grounds. On the
     light ones a near black cloth takes a lighter line, so that its parts can
     still be told apart. On the dark ones a very light cloth stands out by
     itself, so its line is a middle tone, which also parts it from a pale
     coat. */
  const light = black ? until(held, PALE, [held], 2.6) : LINE, pale = contrast(held, GROUNDS.dark[1]) > 9;
  let dark = until(blend(held, PALE, 0.34), PALE, GROUNDS.dark, 3.2);
  if (pale) { const mid = blend(held, INK, 0.45); if (GROUNDS.dark.every((g) => contrast(mid, g) >= 3)) dark = mid; }
  out.rim = { light: GROUNDS.light.every((g) => contrast(light, g) >= 3) ? light : LINE, dark };
  return out;
}

/* The side's layers, lowest first. */
export const Z = Object.freeze({ feet: 0, legs: 1, knit: 2, vest: 3, coat: 4 });

/* ---- From the front. ---- */
export const F = (() => {
  /* Cloth with a cut of its own: an outline round the whole shape (stroked
     first, filled over, so that pieces drawn as one path keep no inner line),
     then its seams and hardware. These garments stand a little off the body. */
  const inked = (ops, d, fill, extra = {}, w = 7, line = LINE) => { ops.push({ d, stroke: line, w, ...extra, part: undefined }); ops.push({ d, fill, ...extra }); };
  const stitch = (ops, d, stroke, w, min, extra = {}) => ops.push({ d, stroke, w, min, ...extra });
  const ball = (c, r) => `M${f(c[0] - r)},${f(c[1])}a${f(r)},${f(r)} 0 1,1 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,1 ${f(-r * 2)},0Z`;
  const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const off = (p, u, along, across) => [p[0] + u[0] * along - u[1] * across, p[1] + u[1] * along + u[0] * across];
  /* A limb's piece with flat ends, wound as capsule() is, so the two join. */
  const tube = (a, ra, b, rb) => { const u = unit(a, b); return `M${pt(off(a, u, 0, ra))}L${pt(off(a, u, 0, -ra))}L${pt(off(b, u, 0, -rb))}L${pt(off(b, u, 0, rb))}Z`; };
  const poly = (p) => `M${p.map(pt).join("L")}Z`;
  const run = (p) => curve(p).replace(/^M/, "L");
  /* Take from what is drawn so far, after the part named `from`, what a garment covers. */
  const shear = (ops, from, test) => { const a = from ? ops.findIndex((p) => p.part === from) : 0; if (a < 0) return; for (let i = ops.length - 1; i >= a; i--) if (test(ops[i])) ops.splice(i, 1); };
  const fuzz = (p) => p.part === "tuft" || p.part === "hair";
  /* The trunk as cloth sees it: P(u, y) is a point u of the way from the front's
     middle line (0) to the body's edge (-1 near, 1 far) at height y, g beyond it. */
  /* The trunk with the near flank drawn in to the back's own line, from the
     shoulder to the hip: a low belly's point there, or a wide hip, would stand
     out of a coat as a tail does. */
  const tucked = (t) => t.map((p, i) => { if (i < 3 || i > 6) return p; const a = t[2], b = [Math.max(t[6][0], a[0] - 20), t[6][1]]; if (i === 6) return b; const on = a[0] + ((b[0] - a[0]) * (p[1] - a[1])) / (b[1] - a[1] || 1); return [Math.max(p[0], on - 7), p[1]]; });
  /* Under a top, the fur is drawn in the same way, so none shows past the cloth. */
  const tuck = (ops, T) => { const i = ops.findIndex((p) => p.part === "trunk"); if (i >= 0) ops[i] = { ...ops[i], d: blob(tucked(T.trunk), 0.92) }; };
  function frame(T, drawnIn = true) {
    const t = drawnIn ? tucked(T.trunk) : T.trunk, L = [1, 2, 3, 4, 5, 6].map((i) => t[i]), R = [15, 14, 13, 12, 11, 10].map((i) => t[i]);
    const at = (l, y) => { if (y <= l[0][1]) return l[0][0]; for (let i = 1; i < l.length; i++) if (y <= l[i][1]) return l[i - 1][0] + ((l[i][0] - l[i - 1][0]) * (y - l[i - 1][1])) / (l[i][1] - l[i - 1][1] || 1); return l[l.length - 1][0]; };
    const M = [[T.sc[0] + 28, T.sc[1]], [T.sc[0] + 17, T.yc + 20], [T.hc[0] + 16 + T.belly * 0.5, T.hc[1]]];
    const mid = (y) => { const i = y < M[1][1] ? 0 : 1, a = M[i], b = M[i + 1]; return a[0] + (b[0] - a[0]) * Math.max(0, Math.min(1, (y - a[1]) / (b[1] - a[1]))); };
    const P = (u, y, g = 0) => { const m = mid(y); return [u < 0 ? m + u * (m - at(L, y) + g) : m + u * (at(R, y) + g - m), y]; };
    /* A coat's outline: g off the body, its hem at y1, dipped by dip and widened by flare. */
    const shell = (g, y1, dip = 8, flare = 0) => {
      const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, (T.yc + T.yw) / 2 + 8, T.yw, T.yw + 34].filter((y) => y < y1 - 14);
      const l = [...ys.map((y) => P(-1, y, g)), [P(-1, y1 - 13, g)[0] - flare * 0.7, y1 - 13], [P(-1, y1, g)[0] - flare + 9, y1]], r = [...ys.map((y) => P(1, y, g)), [P(1, y1 - 13, g)[0] + flare * 0.7, y1 - 13], [P(1, y1, g)[0] + flare - 9, y1]];
      const top = [[t[15][0] + g * 0.4, t[15][1] - g], [t[16][0], t[16][1] - g], [t[0][0], t[0][1] - g], [t[1][0] - g * 0.7, t[1][1] - g * 0.7]];
      return `M${pt(l[0])}${run(l)}${run([l[l.length - 1], P(-0.5, y1 + dip * 0.8), P(0, y1 + dip), P(0.5, y1 + dip * 0.8), r[r.length - 1]])}${run([...r].reverse())}${run([r[0], ...top, l[0]])}Z`;
    };
    return { P, shell, mid };
  }
  /* The chin's place: where a collar lies. */
  const neck = (T) => [T.headC[0] - 4, T.headC[1] + 74 * T.hs];
  /* A collar is narrower on narrow shoulders. */
  const girth = (T) => Math.max(0.74, Math.min(1, 0.42 + T.sw / 200));
  /* The near sleeve, set into its armhole: the cloth covers the whole arm, but
     the outline runs only round the outer side and under the arm, and the
     body's side of the shoulder is closed by the armhole's own seam. */
  function setIn(ops, S, ra, E, rb, e, rc, C) {
    const u = unit(S, E), v = unit(E, e), line = C.rim || LINE, ph = Math.acos(Math.max(-1, Math.min(1, (ra - rb) / (Math.hypot(E[0] - S[0], E[1] - S[1]) || 1))));
    const cos = Math.cos(ph), sin = Math.sin(ph), out = (p, r, k) => off(p, u, r * cos, r * sin * k), across = [-v[1], v[0]];
    const top = off(S, u, -ra * 0.9, -ra * 0.44), pit = out(S, ra, -1), i0 = out(E, rb, -1), i1 = off(E, v, 0, -rb), i2 = off(e, v, 0, -rc);
    /* Where the two inner edges meet, inside the bend. */
    const cross = (a, b, c, d) => { const x = b[0] - a[0], y = b[1] - a[1], z = d[0] - c[0], w = d[1] - c[1], n = x * w - y * z, t = n ? ((c[0] - a[0]) * w - (c[1] - a[1]) * z) / n : 1; return t > 0 && t <= 1.05 ? mix(a, b, t) : b; };
    const bend = cross(pit, i0, i1, i2), o1 = out(E, rb, 1), o2 = off(E, v, 0, rb), n1 = [o1[0] - E[0], o1[1] - E[1]], n2 = [o2[0] - E[0], o2[1] - E[1]];
    inked(ops, capsule(S, ra, E, rb) + tube(E, rb, e, rc), C.c0, { part: "sleeve" }, 0, line);
    const d = `M${pt(top)}A${f(ra)},${f(ra)} 0 0,0 ${pt(out(S, ra, 1))}L${pt(o1)}${n1[0] * n2[1] - n1[1] * n2[0] < 0 ? `A${f(rb)},${f(rb)} 0 0,0 ${pt(o2)}` : `L${pt(o2)}`}L${pt(off(e, v, 0, rc))}L${pt(i2)}L${pt(bend)}L${pt(pit)}`;
    ops.push({ d, stroke: line, w: 4 });
    /* The armhole's seam, which the body and the sleeve share, and its stitching on the body's side. */
    const hollow = mix(mix(top, pit, 0.5), S, 0.3), seam = (k) => `M${pt(off(top, u, 0, -k))}Q${pt(off(hollow, u, 0, -k))} ${pt(off(pit, u, -k * 0.4, -k))}`;
    ops.push({ d: seam(0), stroke: LINE, w: 4, min: 80 }); stitch(ops, seam(8), lo(lo(C.c0)), 2.4, 150);
    /* The cloth breaks at the elbow: a deep fold from inside the bend, and a short one above it. */
    const fold = (from, len, deep) => { const tip = off(from, across, 2, len); return `M${pt(from)}Q${pt(off(from, v, deep, len * 0.5))} ${pt(tip)}Q${pt(off(from, v, deep * 0.25, len * 0.45))} ${pt(off(from, v, deep * 0.55, 0))}Z`; };
    ops.push({ d: fold(bend, rb * 1.2, 13), fill: lo(C.c0), stroke: lo(lo(C.c0)), w: 2.6, min: 80 });
    ops.push({ d: fold(off(bend, u, -17, 2), rb * 0.72, -9), fill: lo(C.c0), stroke: lo(lo(C.c0)), w: 2, min: 130 });
  }
  /* The two sleeves of a coat, g thick, ending at `end` of the forearm; dress()
     adds what is on them. The near one has its set-in shoulder seam. The far
     one is one piece from behind the body to the cuff, in the shaded tone, so
     that its elbow is never a patch of its own on the coat. */
  function sleeves(g, end, dress) {
    return {
      far(ops, J, C) { shear(ops, "arm-far", fuzz); inked(ops, capsule(J.Sf, J.B.ur * 0.92 + g, J.Ef, J.B.er * 0.92 + g), lo(C.c0), { part: "sleeve" }, 7, C.rim || LINE); },
      farfore(ops, J, C) { shear(ops, "forearm-far", fuzz); const e = mix(J.Ef, J.Wf, end), ra = J.B.ur * 0.92 + g, rb = J.B.er * 0.92 + g, rc = J.B.wr * 0.95 + g, v = unit(J.Sf, J.Ef);
        inked(ops, poly([off(J.Sf, v, 0, -ra * 0.45), off(J.Sf, v, 0, -ra), off(J.Ef, v, 0, -rb), off(J.Ef, v, 0, rb)]) + ball(J.Ef, rb) + tube(J.Ef, rb, e, rc), lo(C.c0), { part: "sleeve" }, 7, C.rim || LINE);
        if (dress) dress(ops, { S: J.Sf, E: J.Ef, e, ra, rb, rc, far: true, J }, C); },
      arm(ops, J, C) { shear(ops, "arm-near", fuzz); const e = mix(J.En, J.Wn, end), ra = J.B.ur * 1.08 + g, rb = J.B.er * 1.04 + g, rc = J.B.wr * 1.04 + g, v = unit(J.Sn, J.En);
        setIn(ops, J.Sn, ra, J.En, rb, e, rc, C);
        if (dress) dress(ops, { S: J.Sn, E: J.En, e, ra, rb, rc, far: false, J }, C); },
    };
  }
  /* What a long-sleeved coat covers on the trunk. */
  const under = (ops, T) => { tuck(ops, T); shear(ops, null, (p) => p.part === "hair"); shear(ops, "trunk", fuzz); };
  /* The folds where an elbow bends, fanned from its inner side. */
  const creases = (ops, a, color, min = 90) => { const u = unit(a.E, a.e), s = a.far ? 1 : -1; stitch(ops, [[-15, -24, 0.2], [0, -1, 0.02], [14, 22, 0.28]].map(([from, to, k]) => `M${pt(off(a.E, u, from, s * a.rb * 0.93))}Q${pt(off(a.E, u, (from + to) / 2 + 5, s * a.rb * 0.55))} ${pt(off(a.E, u, to, s * a.rb * k))}`).join(""), color, 3.6, min); };
  /* A band at a sleeve's end. */
  const cuff = (ops, a, color, h = 15, extra = 1.5) => { const u = unit(a.E, a.e), s = off(a.e, u, -h, 0); inked(ops, tube(s, a.rc + extra + 0.5, a.e, a.rc + extra), color, { min: 80 }, 5.5); return { u, s }; };
  /* The way down a shin, never far from upright, so that a hem lies level on a
     leg bowed flat. */
  const downward = (a, b) => { const u = unit(a, b), x = Math.max(-0.4, Math.min(0.4, u[0])); return [x, Math.sqrt(1 - x * x)]; };
  /* Legs in cloth, from the leg hook's J: one outline from the waist, down the
     outside of one bowed leg to `to` of its shin, up to the crotch, and round
     the other, g off the body; `loose` widens the lower leg. It takes out the
     bare legs' fur first. n and f in `legs` are the near and far leg. */
  function legsCut(ops, J, { to = 0.5, g = 6, loose = 0 } = {}) {
    const R = frame(J, J.topped), B = J.B, crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.7)];
    const waist = J.hc[1] - 26 + Math.min(10, Math.max(0, J.belly) * 0.2);
    const legs = [[J.Hn, J.Kn, J.Fn, B.thigh * 1.06, B.thigh * 0.9, B.shin * 0.9, -1], [J.Hf, J.Kf, J.Ff, B.thigh, B.thigh * 0.84, B.shin * 0.86, 1]].map(([H, K, Ft, a, b, c, dir]) => {
      const m = mix(K, Ft, to), e = [Ft[0] + Math.max(-7, Math.min(7, m[0] - Ft[0])), m[1]], u = downward(K, e), re = b + (c - b) * to + g + loose, side = (q, v, r) => [q[0] + Math.abs(v[1]) * r, Math.min(-19, q[1] - v[0] * r * (v[1] < 0 ? -1 : 1))];
      const uk = unit(H, Ft);
      return { H, K, e, u, a: a + g, b: b + g, c: re, dir, out: side(K, uk, dir * (b + g + loose * 1.3)), inn: side(K, uk, -dir * (b + g) * 0.8), eo: side(e, u, dir * re), ei: side(e, u, -dir * re), hip: [R.P(dir, J.hc[1] - 6, g)[0], Math.max(J.hc[1] - 6, waist + 12)] };
    });
    const [n, f2] = legs, top = [R.P(-1, waist - 8, g), R.P(1, waist - 8, g)];
    const d = `M${pt(top[0])}${run([top[0], n.hip, n.out, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 6])} ${pt(n.ei)}${run([n.ei, n.inn, crotch])}${run([crotch, f2.inn, f2.ei])}Q${pt([(f2.eo[0] + f2.ei[0]) / 2, (f2.eo[1] + f2.ei[1]) / 2 + 6])} ${pt(f2.eo)}${run([f2.eo, f2.out, f2.hip, top[1]])}Q${pt(R.P(0, waist + 14))} ${pt(top[0])}Z`;
    shear(ops, "leg-near", (p) => p.part === "tuft" || (p.part === "plane" && !p.clip)); shear(ops, "trunk", fuzz);
    /* The bare legs come out, so no knee shows past the cloth: each leaves an ankle. */
    for (const L of legs) { const i = ops.findIndex((p) => p.part === (L.dir < 0 ? "leg-near" : "leg-far")), F = L.dir < 0 ? J.Fn : J.Ff, r = B.shin * 0.8;
      if (i >= 0) ops[i] = { ...ops[i], d: capsule(mix(L.e, [L.e[0], L.K[1]], 0.3), L.c - 8 - loose, [F[0], Math.min(F[1], -r - 8)], r) }; }
    /* The waistband's line across the hips, u from -1 to 1. */
    const at = (u, dy = 0) => { const t = (u + 1) / 2; return [R.P(u, waist, 5)[0], (1 - t) * (1 - t) * (waist - 8) + 2 * t * (1 - t) * (waist + 14) + t * t * (waist - 8) + dy]; };
    const band = (h) => `M${pt(R.P(-1, waist - 8, 6))}Q${pt(R.P(0, waist + 14))} ${pt(R.P(1, waist - 8, 6))}L${pt(R.P(1, waist - 8 + h, 7))}Q${pt(R.P(0, waist + 14 + h))} ${pt(R.P(-1, waist - 8 + h, 7))}Z`;
    return { d, legs, R, crotch, waist, at, band };
  }
  /* A tall boot for each foot, from the leg hook's J: a shaft up `tall` of the
     shin and a wide round foot with room for the great toe. It takes out the
     bare feet. Returns near and far, each with its outlines and its places. */
  function tallBoots(ops, J, { tall = 0.62, wide = 4 } = {}) {
    const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
    shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
    const long = J.K.long || 1, trousered = ops.some((p) => p.part === "trouser");
    if (!trousered) for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.8; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, [Ft[0], Math.min(Ft[1], -r - 8)], r) }; }
    return [[J.Kf, J.Ff, J.Ff[0] + 4, 1], [J.Kn, J.Fn, J.Fn[0] - 2, -1]].map(([K, Ft, x, dir]) => {
      const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.3, X = (v) => x + v * dir;
      const rb = J.B.shin * 0.9 + wide, ankle = [Ft[0], Math.min(Ft[1], -26)], u = downward(K, ankle), len = Math.max(26, Math.min(96, Math.hypot(ankle[0] - K[0], ankle[1] - K[1]) * tall + 20)), top = off(ankle, u, -len, 0), rt = rb + 3;
      const shaft = tube(top, rt, off(ankle, u, 6, 0), rb - 1);
      const foot = `M${pt([X(-back + 6), -30])}C${pt([X(-rx * 0.3), -40])} ${pt([X(rx * 0.45), -38])} ${pt([X(rx * 0.8), -31])}C${pt([X(toe * 1.02), -28])} ${pt([X(toe + 3), -15])} ${pt([X(toe - 2), -9])}L${pt([X(-back + 6), -9])}C${pt([X(-back - 7), -11])} ${pt([X(-back - 4), -28])} ${pt([X(-back + 6), -30])}Z`;
      /* The foot's outline runs with the shaft's, whichever way it faces. */
      const wound = dir > 0 ? foot : `M${pt([X(-back + 6), -30])}C${pt([X(-back - 4), -28])} ${pt([X(-back - 7), -11])} ${pt([X(-back + 6), -9])}L${pt([X(toe - 2), -9])}C${pt([X(toe + 3), -15])} ${pt([X(toe * 1.02), -28])} ${pt([X(rx * 0.8), -31])}C${pt([X(rx * 0.45), -38])} ${pt([X(-rx * 0.3), -40])} ${pt([X(-back + 6), -30])}Z`;
      return { K, F: Ft, dir, far: dir > 0, x, X, rx, back, toe, u, top, ankle, rt, rb, len, d: shaft + wound };
    });
  }
  /* A front figure's box always holds this much either side (body() takes its
     box from the feet, the head, and the arms, not from what is worn), and
     nothing goes under y = 0. So cloth that hangs or stands wide keeps to it. */
  const reach = (J) => {
    const B = J.B, hx = J.headC[0];
    let lo = Math.min(-B.stance - B.foot - 22, hx - 150 * J.hs);
    if (J.En) lo = Math.min(lo, J.En[0] - B.er - 26);
    return [lo, Math.max(B.stance + 12 + B.foot + 22, hx + 150 * J.hs)];
  };
  /* Draw, then hold what was added inside the box and above the ground: each
     point stops half a line short of them. Fur is the body's own and is left. */
  function within(ops, J, draw) {
    const had = new Set(ops), [lo, hi] = reach(J);
    draw();
    for (const p of ops) {
      if (had.has(p) || !p.d || p.fill === "fur") continue;
      const half = Math.max(3.5, (p.w || 0) / 2);
      p.d = p.d.replace(/([MLCQ])([^MLCQAahvZ]+)/g, (m, c, rest) => c + rest.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (q, x, y) => `${f(Math.max(lo + half, Math.min(hi - half, +x)))},${f(Math.min(+y, -half))}`));
    }
  }
  return { inked, stitch, ball, unit, off, tube, poly, run, shear, fuzz, tucked, tuck, frame, neck, girth, setIn, sleeves, under, creases, cuff, downward, legsCut, tallBoots, reach, within };
})();

/* ---- From the side. ---- */
export const S = (() => {
  const dk = (c) => lo(lo(c));
  const inked = (ops, d, fill, extra = {}, w = 7, line = LINE) => { const g = ground(d, w); ops.push({ d: g, stroke: line, w, ...extra, part: undefined }); ops.push({ d: g, fill, ...extra }); };
  const stitch = (ops, d, stroke, w, min, extra = {}) => ops.push({ d: ground(d, w), stroke, w, min, ...extra });
  const ball = (c, r) => `M${f(c[0] - r)},${f(Math.min(c[1], -r - 1.5))}a${f(r)},${f(r)} 0 1,1 ${f(r * 2)},0a${f(r)},${f(r)} 0 1,1 ${f(-r * 2)},0Z`;
  const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  /* From p: a along the way u, c across it. For a limb hanging down, c is back. */
  const go = (p, u, a, c = 0) => [p[0] + u[0] * a - u[1] * c, p[1] + u[1] * a + u[0] * c];
  const tube = (a, ra, b, rb) => { const u = unit(a, b); return `M${pt(go(a, u, 0, ra))}L${pt(go(a, u, 0, -ra))}L${pt(go(b, u, 0, -rb))}L${pt(go(b, u, 0, rb))}Z`; };
  const poly = (p) => `M${p.map(pt).join("L")}Z`;
  const line = (p) => `M${p.map(pt).join("L")}`;
  const run = (p) => curve(p).replace(/^M/, "L");
  const seg = (a, b) => `M${pt(a)}L${pt(b)}`;
  /* Take out what a garment covers: the ops from index `from` that pass test. */
  const shear = (ops, from, test) => { for (let i = ops.length - 1; i >= Math.max(0, from); i--) if (test(ops[i])) ops.splice(i, 1); };
  const fuzz = (p) => p.part === "tuft" || p.part === "hair";
  const find = (ops, part) => ops.findIndex((p) => p.part === part);
  /* The trunk as cloth sees it. u runs up the spine from the hips, v forward
     of it. back(u) and fore(u) are the body's two edges. */
  function frame(T) {
    const o = T.at(0, 0), up = [T.at(1, 0)[0] - o[0], T.at(1, 0)[1] - o[1]], fw = [T.at(0, 1)[0] - o[0], T.at(0, 1)[1] - o[1]];
    const uv = (p) => [(p[0] - o[0]) * up[0] + (p[1] - o[1]) * up[1], (p[0] - o[0]) * fw[0] + (p[1] - o[1]) * fw[1]];
    const B = T.trunk.slice(1, 7).map(uv), F = T.trunk.slice(9, 15).map(uv).reverse();
    const on = (l, u) => { if (u <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (u <= l[i][0]) return l[i - 1][1] + ((l[i][1] - l[i - 1][1]) * (u - l[i - 1][0])) / (l[i][0] - l[i - 1][0] || 1); return l[l.length - 1][1]; };
    const back = (u) => on(B, u), fore = (u) => on(F, u);
    /* A point k of the way from the back edge (0) to the front (1), g in from it. */
    const P = (u, k, g = 0) => T.at(u, back(u) - g + (fore(u) + g - (back(u) - g)) * k);
    return { uv, back, fore, P, B, F };
  }
  /* The outline of a body of cloth, g off the trunk, down to the hem at u = h:
     back(h) and fore(h) may be widened there. */
  function body(T, g, h, { rear = 0, ahead = 0, dip = 7, point = 0 } = {}) {
    const R = frame(T), { at } = T, top = R.B[R.B.length - 1][0];
    const bv = Math.min(R.back(h) - g, -T.B.hw * 0.56) - rear, fv = Math.max(R.fore(h + 24) + g, T.thick[0] * 0.72 + g) + ahead;
    /* Cloth does not follow every hollow: a dip in an edge is half filled. */
    const hang = (l, k) => l.map((q, i) => { if (!i || i === l.length - 1) return q; const a = l[i - 1], b = l[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return (m - q[1]) * k > 0 ? [q[0], q[1] + (m - q[1]) * 0.75] : q; });
    const bl = [at(h, bv), ...hang(R.B, -1).filter((q) => q[0] > h + 22 && q[0] < top + 1).map(([u, v]) => at(u, v - g))];
    const crest = R.uv(T.trunk[7]), tp = R.uv(T.trunk[8]);
    const fl = [at(crest[0] + g * 0.4, crest[1]), at(tp[0] + g * 0.7, tp[1] + g * 0.7), ...hang(R.F, 1).filter((q) => q[0] > h + 30).reverse().map(([u, v]) => at(u, v + g)), at(h - point, fv)];
    const hem = point ? [at(h - point, fv), at(h + 2, fv * 0.45), at(h + 4, (fv + bv) / 2), at(h, bv)] : [at(h, fv), at(h - dip, (fv + bv) / 2), at(h, bv)];
    return { d: `${curve([...bl, ...fl])}${run(hem)}Z`, R, bv, fv, hem };
  }
  /* The neck's own cloth, over the nape. */
  const nape = (T, g) => cap([T.headC[0] - 26 * T.hs, T.headC[1] + 16 * T.hs], 46 * T.hs + g, T.at(T.tor * 0.82, -T.cd * 0.04), T.cd * 0.48 + g);
  /* A point round the head, deg clockwise from ahead: 90 is under the chin. */
  const round = (T, deg, r) => [T.headC[0] + Math.cos(rad(deg)) * r * T.hs, T.headC[1] + Math.sin(rad(deg)) * r * T.hs];
  const arc = (T, from, to, r) => [0, 1, 2, 3, 4, 5].map((i) => round(T, from + ((to - from) * i) / 5, r));
  /* A hood that is down: a soft fold lying on the back of the shoulders, under
     the back of the head, and nothing of it above the shoulder line. g is how
     far its coat stands off the back. Returns its points, the curve of its
     opening, and the line its own edge takes round the neck. */
  function laidHood(T, g) {
    const R = frame(T), { at, tor } = T, top = T.trunk[7][1] - g * 0.8;
    const low = (p, m = 0) => [p[0], Math.max(p[1], top + m)], bk = (u, out, m) => low(at(u, R.back(u) - g - out), m), rd = (deg, r, m) => low(round(T, deg, r), m);
    return {
      shape: [bk(tor * 1.01, 1), bk(tor * 0.88, 9), bk(tor * 0.72, 12), bk(tor * 0.56, 4), bk(tor * 0.6, -13), bk(tor * 0.76, -24), rd(140, 102), rd(118, 94), rd(150, 80)],
      opening: [bk(tor * 0.95, -1, 6), bk(tor * 0.8, -1), bk(tor * 0.65, -8)],
      edge: [bk(tor * 0.6, -9), bk(tor * 0.74, -22), rd(142, 104, 12), rd(120, 96), rd(94, 94), rd(66, 98)],
    };
  }
  /* The board slung on the back stays on top of what is worn; only a hood,
     which lies on the shoulders, falls over it. */
  function lift(ops) {
    const end = ops.findIndex((p) => p.slot), mine = (p) => p.part === "board" || p.part === "keys" || p.part === "strap";
    if (end < 0) return;
    const held = ops.filter(mine);
    if (!held.length) return;
    shear(ops, 0, mine);
    const hood = find(ops, "hood");
    ops.splice(hood > 0 ? hood - 1 : ops.length, 0, ...held);
  }
  /* The coat over the trunk: nothing hairy under it, the board over it. */
  function trunkCloth(ops, draw) {
    const body_ = find(ops, "trunk"), far = find(ops, "arm-far");
    shear(ops, 0, (p) => p.part === "tuft" && ops.indexOf(p) > body_);
    shear(ops, 0, (p) => p.part === "hair" && ops.indexOf(p) > far && ops.indexOf(p) < body_ && !p.tone);
    draw();
    lift(ops);
  }
  /* The two sleeves of a coat, g thick, ending `end` down the forearm. The
     near one is set in: its head has no outline on the body, only the seam of
     the armhole, which belongs to both; the outline begins down the arm. */
  function sleeves(g, end, dress) {
    const cut = (B, A, k, gw) => ({ S: A.S, E: A.E, e: mix(A.E, A.W, end), ra: B.ur * k + gw, rb: B.er * 0.98 * k + gw, rc: B.wr * 0.98 * k + gw });
    const fore = (a) => cap(a.E, a.rb, mix(a.E, a.e, 0.55), (a.rb + a.rc) / 2) + tube(mix(a.E, a.e, 0.5), (a.rb + a.rc) / 2, a.e, a.rc);
    const shape = (a) => cap(a.S, a.ra, a.E, a.rb) + fore(a);
    return {
      far(ops, J, C) {
        const i = find(ops, "arm-far"), j = ops.findIndex((p, k) => k > i && p.part === "hand");
        const hand = ops.splice(j);
        shear(ops, i, fuzz);
        const a = { ...cut(J.B, J.arm, 0.9, g), far: true };
        inked(ops, shape(a), lo(C.c0), { part: "sleeve" }, 7, C.rim);
        if (dress) dress(ops, a, { ...C, c0: lo(C.c0) });
        ops.push(...hand);
      },
      arm(ops, J, T, C) {
        const i = find(ops, "arm-near");
        shear(ops, i, (p) => fuzz(p) || p.part === "armline");
        const a = { ...cut(T.B, J, 1, g), far: false }, whole = shape(a);
        /* Behind the body's cloth, an outline for where the arm stands clear of it. */
        const coat = ops.map((p) => p.part).lastIndexOf("coat");
        if (coat > 0) ops.splice(coat - 1, 0, { d: ground(whole, 8), stroke: C.rim || LINE, w: 8 });
        const M = mix(a.S, a.E, 0.5), rm = (a.ra + a.rb) / 2;
        stitch(ops, cap(M, rm, a.E, a.rb) + fore(a), C.rim || LINE, 8);
        ops.push({ d: ground(whole, 8), fill: C.c0, part: "sleeve" });
        const th = Math.atan2(a.E[1] - a.S[1], a.E[0] - a.S[0]), ph = Math.acos(clamp((a.ra - a.rb) / (Math.hypot(a.E[0] - a.S[0], a.E[1] - a.S[1]) || 1), -1, 1));
        const on = (c, r, s) => [c[0] + r * Math.cos(th + s * ph), c[1] + r * Math.sin(th + s * ph)], u = unit(a.S, a.E);
        stitch(ops, [-1, 1].map((s) => seg(on(a.S, a.ra, s), mix(on(a.S, a.ra, s), on(a.E, a.rb, s), 0.55))).join(""), C.rim || LINE, 4.2);
        stitch(ops, `M${pt(on(a.S, a.ra, -1))}Q${pt(go(a.S, u, -a.ra * 0.55))} ${pt(on(a.S, a.ra, 1))}`, LINE, 3.6, 40);
        if (dress) dress(ops, a, C);
      },
    };
  }
  /* The break at the elbow: two folds running in from the inner side. */
  function creases(ops, a, color, min = 90) {
    const p = unit(a.E, a.S), q = unit(a.E, a.e), u = unit(a.E, a.e);
    let n = [p[0] + q[0], p[1] + q[1]];
    const bent = Math.hypot(...n);
    n = bent < 0.25 ? [u[1], -u[0]] : unit([0, 0], n);
    const at = (d, k) => [a.E[0] + n[0] * a.rb * k + u[0] * d, a.E[1] + n[1] * a.rb * k + u[1] * d];
    stitch(ops, `M${pt(at(-2, 0.98))}Q${pt(at(5, 0.45))} ${pt(at(-4, -0.2))}`, LINE, 4.2, min);
    stitch(ops, `M${pt(at(13, 0.9))}Q${pt(at(15, 0.55))} ${pt(at(10, 0.2))}`, color, 4, min);
  }
  /* A band at a sleeve's end. */
  const cuff = (ops, a, color, h, extra, min = 80) => { const u = unit(a.E, a.e), s = go(a.e, u, -h); inked(ops, tube(s, a.rc + extra + 0.6, a.e, a.rc + extra), color, { min }, 5.5); return { u, s }; };
  /* A trouser leg's cut: a thigh and a shin, two shapes, so that a folded knee
     reads. It ends at `to` of the shin, g off the leg, `loose` wider below the
     knee. bend is the knee's, in degrees from straight. */
  function legCut(J, L, { g = 4, to = 0.6, loose = 0 } = {}) {
    const t = J.thick, len = Math.hypot(L.F[0] - L.K[0], L.F[1] - L.K[1]), u = unit(L.K, L.F), v = unit(L.H, L.K), e = go(L.K, u, len * to);
    const ra = t[0] + g, rb = Math.min(t[1] + g - 1, -L.K[1]), rc = t[2] + g + 1 + loose;
    const shin = cap(L.K, rb * 0.94, mix(L.K, e, 0.6), (rb + rc) / 2 + loose * 0.5) + tube(mix(L.K, e, 0.55), (rb + rc) / 2 + loose * 0.5, e, rc);
    return { thigh: cap(L.H, ra, L.K, rb), shin, e, u, v, ra, rb, rc, len, bend: (Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * 180) / Math.PI };
  }
  /* Behind a bent knee the cloth gathers. */
  function kneeFold(ops, L, t) {
    if (t.bend < 35) return;
    const n = unit([0, 0], [-t.v[0] + t.u[0], -t.v[1] + t.u[1]]), c = [-n[1], n[0]];
    const at = (k, side) => [L.K[0] + n[0] * t.rb * k + c[0] * side, L.K[1] + n[1] * t.rb * k + c[1] * side];
    stitch(ops, `M${pt(at(0.95, 0))}Q${pt(at(0.55, 3))} ${pt(at(0.1, -2))}`, LINE, 4.4, 80);
    stitch(ops, `M${pt(at(0.85, 11))}Q${pt(at(0.62, 11))} ${pt(at(0.42, 8))}`, LINE, 3.4, 100);
  }
  /* The far trouser leg, under the trunk, in the shaded tone. */
  function farLeg(ops, J, C, cut) {
    shear(ops, find(ops, "leg-far"), fuzz);
    const t = legCut(J, J.leg, cut), c = lo(C.c0);
    bareAnkle(ops, "leg-far", J.leg, t, J);
    if (t.bend > 35) { inked(ops, t.shin, c, { part: "trouser" }, 7, C.rim); inked(ops, t.thigh, c, { part: "trouser" }, 7, C.rim); }
    else inked(ops, t.thigh + t.shin, c, { part: "trouser" }, 7, C.rim);
    kneeFold(ops, J.leg, t);
    return t;
  }
  /* The near leg with the seat, up to the waist at W = tor * 0.3. */
  function nearLeg(ops, J, T, C, cut) {
    const i = find(ops, "leg-near");
    shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
    const R = frame(T), L = J.leg, t = legCut(J, L, cut), W = T.tor * 0.3, low = -T.B.thigh * 0.34, g = cut.g || 4;
    bareAnkle(ops, "leg-near", L, t, J);
    /* Long hair from the small of the back does not show below the waist. */
    const body_ = find(ops, "trunk");
    shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
    const seat = curve([R.P(low, 0.12, g - 1), R.P(0, 0, g - 1), R.P(W * 0.5, 0, g - 3), R.P(W - 2, 0, g - 4), R.P(W - 5, 0.5), R.P(W, 1, g), R.P(W * 0.5, 1, g), R.P(0, 1, g - 1), R.P(low, 0.8, g - 2)]) + "Z";
    if (t.bend > 35) { inked(ops, t.shin, C.c0, { part: "trouser" }, 7, C.rim); inked(ops, seat + t.thigh, C.c0, { part: "trouser" }, 7, C.rim); }
    else inked(ops, seat + t.thigh + t.shin, C.c0, { part: "trouser" }, 7, C.rim);
    /* The waistband: h deep, from the back's edge to the front's. */
    const band = (h) => `${curve([R.P(W - 2, 0, g - 4), R.P(W - 5, 0.5), R.P(W, 1, g + 2)])}${run([R.P(W - h, 1, g + 3), R.P(W - h - 5, 0.5), R.P(W - h - 1, 0, g - 3)])}Z`;
    return { t, R, W, band };
  }
  /* The bare leg under a trouser leg comes out; its ankle stays. */
  function bareAnkle(ops, part, L, t, J) {
    const i = find(ops, part), r = J.thick[2] * 0.95, a = mix(L.K, t.e, 0.8);
    if (i >= 0) ops[i] = { ...ops[i], d: ground(cap(a, Math.min(r, -a[1]), L.F, Math.min(r, -L.F[1])), 0) };
  }
  /* A tall boot in profile over one foot: a shaft up `tall` of the shin, and a
     foot with a deep sole. q(x, y) is a place in the foot's own frame, x in
     foot lengths ahead of the ankle, y down from it. */
  function tallBoot(J, B, L, r, { tall = 0.62, wide = 4 } = {}) {
    const q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); };
    const u = unit(L.F, L.K), w = B.shin * 0.64 + wide, top = Math.min(96, Math.hypot(L.K[0] - L.F[0], L.K[1] - L.F[1]) * tall + 14);
    const T0 = go(L.F, u, top), A0 = go(L.F, u, -4), rt = w + 3;
    const upper = curve([q(-0.7, 8), q(-0.78, -8), q(-0.4, -20), q(0.35, -19), q(0.95, -11), q(1.55, -7), q(1.84, 2), q(1.76, 10), q(0.5, 11), q(-0.7, 8)]) + "Z";
    return { q, u, w, rt, top, T0, A0, d: upper + tube(T0, rt, A0, w - 1) };
  }
  /* Take out the bare foot and its toe lines, the far one's or the near one's. */
  function footOff(ops, far) { const i = far ? find(ops, "foot") : ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0 && ops[i].fill) ops.splice(i, ops[i + 1] && ops[i + 1].stroke === "paper" ? 2 : 1); }
  /* The shape round a set of points, as cloth hung over them lies. */
  function hull(pts) {
    const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    return [...half(s), ...half([...s].reverse())];
  }
  return { laidHood, dk, inked, stitch, ball, unit, go, tube, poly, line, run, seg, shear, fuzz, find, frame, body, nape, round, arc, lift, trunkCloth, sleeves, creases, cuff, ground, cap, turn, add, clamp, legCut, kneeFold, farLeg, nearLeg, bareAnkle, tallBoot, footOff, hull };
})();
