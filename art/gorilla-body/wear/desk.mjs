/* The typist's desk: the shawl cardigan, the desk shirt with its sleeve
   garters and loose tie, the braces, the house slippers, and the fingerless
   gloves. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, rad, LINE, lo, hi, blend } from "./shared.mjs";
import { openShell, openBody, wearing, neckline, collarBand } from "./evening.mjs";
import { onHands, fingers, flat, edged } from "./parade.mjs";

export const IDS = Object.freeze(["cardigan", "deskshirt", "braces", "slippers", "fingerless"]);
export const FAMILY = Object.freeze({ id: "desk", name: "Typist's desk", garments: IDS });

const COLORS = {
  cardigan: { name: "Sage", c0: "#6d7d5a", c1: "#8b5230", c2: "#ead9b4", rim: { light: LINE, dark: "#a3b48c" } },
  deskshirt: { name: "Blue", c0: "#e4ebf1", c1: "#6688ae", c2: "#8c3b3f", rim: { light: LINE, dark: "#8796a8" } },
  braces: { name: "Red", c0: "#a8403a", c1: "#7a4a28", c2: "#dcb04a", rim: { light: LINE, dark: "#d9867c" } },
  slippers: { name: "Wine", c0: "#8f4150", c1: "#e6d3b3", c2: "#4a2a22", rim: { light: LINE, dark: "#c98794" } },
  fingerless: { name: "Heather", c0: "#7c6b96", c1: "#4f4264", c2: "#d9cdea", rim: { light: LINE, dark: "#b3a4cd" } },
};
const way = (name, c0, c1, c2) => ({ name, c0, c1, c2 });
/* The patches' leather, taken a little toward the knit so that it sits in it. */
const leather = (C) => (C.c1[0] === "#" && C.c0[0] === "#" ? blend(C.c1, C.c0, 0.28) : C.c1);
const unit = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
const go = (p, u, along, across = 0) => [p[0] + u[0] * along - u[1] * across, p[1] + u[1] * along + u[0] * across];
/* The short upright ticks of a ribbed band between two edges. */
const ribs = (top, bottom, n) => Array.from({ length: n - 1 }, (_, i) => `M${pt(top((i + 1) / n))}L${pt(bottom((i + 1) / n))}`).join("");
/* The stripes down a sleeve, along its two bones. */
function sleeveStripes(ops, a, C, stitch) {
  const e = mix(a.E, a.e, 0.86), u = unit(a.S, a.E), v = unit(a.E, a.e);
  stitch(ops, [-0.46, 0.04, 0.54].map((k) => `M${pt(go(a.S, u, a.ra * 0.1, k * a.ra))}L${pt(go(a.E, u, -a.rb * 0.35, k * a.rb))}M${pt(go(a.E, v, a.rb * 0.45, k * a.rb))}L${pt(go(e, v, 0, k * a.rc))}`).join(""), a.far ? lo(C.c1) : C.c1, 3.4, 96);
}
/* A sleeve garter above the elbow, and the cuff turned back twice. */
function garter(ops, a, C, inked, stitch, ball) {
  const u = unit(a.S, a.E), m = mix(a.S, a.E, 0.64), r = a.ra + (a.rb - a.ra) * 0.64 + 1.5;
  inked(ops, flat(go(m, u, -6.5), r + 0.5, go(m, u, 6.5), r), a.far ? lo(C.c2) : C.c2, { min: 56 }, 5, C.rim);
  stitch(ops, `M${pt(go(m, u, 0, r - 2))}L${pt(go(m, u, 0, -r + 2))}`, hi(C.c2), 2.4, 140);
  if (!a.far) ops.push({ d: ball(go(m, u, 0, r * 0.35), 4), fill: "#dcb04a", stroke: LINE, w: 2, min: 120 });
  const v = unit(a.E, a.e), top = go(a.e, v, -18);
  inked(ops, flat(top, a.rc + 4.5, go(a.e, v, 4), a.rc + 3.5), a.far ? lo(hi(C.c0)) : hi(C.c0), { min: 48 }, 6, C.rim);
  stitch(ops, `M${pt(go(a.e, v, -7, a.rc + 3))}L${pt(go(a.e, v, -7, -a.rc - 3))}`, C.c1, 3, 80);
}

/* A pompom: a soft round tuft, with a few strands showing. */
function tuft(ops, p, color) {
  const d = capsule(p, 10.5, p, 10.5);
  ops.push({ d, stroke: LINE, w: 5.5, min: 40 }, { d, fill: color, min: 40 });
  ops.push({ d: `M${pt([p[0] - 5, p[1] - 1])}q2,-4 5,-5M${pt([p[0] + 1, p[1] + 2])}q2,-3 5,-3M${pt([p[0] - 3, p[1] + 5])}q2,-3 4,-3`, stroke: lo(color), w: 2.2, min: 110 });
}

/* ---- The gloves. ---- */
function mitt(arm, h, C) {
  const u = unit(arm.E, arm.W), F_ = fingers(h, arm), v = F_.u;
  const a = go(arm.W, u, -h.r * 1.5), b = go(arm.W, u, -h.r * 0.3), out = [];
  /* The long ribbed wrist. */
  out.push(...edged((flat(a, arm.r + 3.5, b, arm.r + 2)), C.c0, C.rim));
  out.push({ d: ([-0.6, -0.2, 0.2, 0.6].map((k) => `M${pt(go(a, u, 3, arm.r * k))}L${pt(go(a, u, h.r * 0.6, arm.r * k))}`).join("")), stroke: C.c1, w: 3, min: 96 });
  out.push(...edged((h.d), C.c0, C.rim, 7.5));
  /* A cable of two twisting strands up the back of the hand. */
  const m = go(h.c, v, -h.r * 0.3);
  out.push({ d: ([-1, 1].map((s) => `M${pt(go(m, v, -h.r * 0.45, s * h.r * 0.14))}Q${pt(go(m, v, -h.r * 0.22, -s * h.r * 0.28))} ${pt(go(m, v, 0, s * h.r * 0.02))}Q${pt(go(m, v, h.r * 0.2, s * h.r * 0.26))} ${pt(go(m, v, h.r * 0.36, -s * h.r * 0.12))}`).join("")), stroke: C.c2, w: 2.8, min: 130 });
  /* Four bare fingers past the knitted edge, each in a short ribbed ring. */
  const ks = [-0.6, -0.2, 0.2, 0.6], at = (k, d, w) => go(h.c, v, h.r * d, h.r * k * w), reach = (k) => (Math.abs(k) > 0.5 ? 0.92 : 1.04);
  /* Where the fingers would reach into the ground, they are drawn up: curled under. */
  const lift = Math.max(0, ...ks.map((k) => at(k, reach(k), 1.04)[1] + h.r * 0.21 + 3)), raise = (p) => [p[0], p[1] - lift];
  const base = (k) => raise(at(k, 0.34, 0.98)), tip = (k) => raise(at(k, reach(k), 1.04));
  for (const k of ks) { const d = S.cap(base(k), h.r * 0.225, tip(k), h.r * 0.21);
    out.push({ d, stroke: C.rim || LINE, w: 5, min: 48 }, { d, fill: "fur", part: "glove", gloved: true, ...(arm.far && arm.side ? { tone: "far" } : {}) }); }
  const edge = (ks.map((k) => `M${pt(go(base(k), v, 1, -h.r * 0.2))}Q${pt(go(base(k), v, h.r * 0.14))} ${pt(go(base(k), v, 1, h.r * 0.2))}`).join(""));
  out.push({ d: edge, stroke: LINE, w: 8.5, min: 56 }, { d: edge, stroke: C.c0, w: 5, min: 56 });
  if (h.thumb) {
    const t = h.thumb, n = [...t.matchAll(/(?:[ML]|[01],[01] )(-?[\d.]+),(-?[\d.]+)/g)].map((q) => [+q[1], +q[2]]);
    const far = n.reduce((p, q) => (Math.hypot(q[0] - h.c[0], q[1] - h.c[1]) > Math.hypot(p[0] - h.c[0], p[1] - h.c[1]) ? q : p), n[0]);
    out.push({ d: t, stroke: C.rim || LINE, w: 5 }, { d: t, fill: "fur", part: "glove", gloved: true });
    out.push(...edged(capsule(mix(h.c, far, 0.12), h.r * 0.36, mix(h.c, far, 0.56), h.r * 0.34), C.c0, C.rim, 5.5));
  }
  return out;
}

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, off, tube, poly, run, shear, fuzz, frame, neck, girth, sleeves, under, creases } = F;
  Object.assign(WEAR3, {
    deskshirt: { name: "Desk shirt", slot: "top", colors: COLORS.deskshirt, covers: ["trunk"],
      ways: [way("Rose", "#f4e1dd", "#b86a6e", "#2f3d5c"), way("Sage", "#e6ecdc", "#7b9066", "#6b4327"), way("Slate", "#59647a", "#c7d0e0", "#e0a63a")],
      ...sleeves(3, 0.66, (ops, a, C) => { sleeveStripes(ops, a, C, stitch); creases(ops, a, lo(C.c0)); garter(ops, a, C, inked, stitch, ball); }),
      trunk(ops, T, C) { under(ops, T); const tucked_ = wearing(ops, "trouser"), y1 = tucked_ ? T.hc[1] - 16 : T.hc[1] + 6, Fr = frame(T), { P } = Fr, n = neck(T), w = girth(T), c = [n[0], n[1] + 4];
        inked(ops, Fr.shell(3, y1, tucked_ ? 10 : 14), C.c0, { part: "shirt" }, 7, C.rim);
        for (const u of [-0.8, -0.58, -0.36, -0.14, 0.14, 0.36, 0.58, 0.8]) { const a = Math.abs(u) > 0.5 ? T.yc + 2 : n[1] + 18;
          stitch(ops, curve([a, (a + T.yw) / 2, T.yw, y1 + 4].map((y) => P(u, y, 1))), C.c1, 3.6, 96); }
        ops.push({ d: `M${pt(P(1, T.yc + 26, 1))}${run([P(1, T.yc + 26, 1), P(1, T.yw, 1), P(1, y1 - 2, 1)])}L${pt(P(0.62, y1 + 3))}${run([P(0.62, y1 + 3), P(0.76, T.yw), P(1, T.yc + 26, 1)])}Z`, fill: lo(C.c0), min: 96 });
        const edge = (dx) => [c[1] + 24, T.yc + 20, (T.yw + y1) / 2, y1 + 9].map((y) => [Fr.mid(y) + dx, y]);
        inked(ops, `M${pt(edge(-9)[0])}${run(edge(-9))}${run(edge(9).reverse())}Z`, C.c0, { min: 64 }, 4.5);
        for (const s of [-1, 1]) { const chest = T.yc + 24; inked(ops, poly([P(s * 0.3, chest), P(s * 0.66, chest - 3), P(s * 0.66, chest + 30), P(s * 0.48, chest + 38), P(s * 0.3, chest + 32)]), C.c0, { min: 110 }, 4); }
        /* The collar, open at the neck. */
        for (const s of [-1, 1]) inked(ops, `M${pt([c[0] + s * 62 * w, c[1] - 38])}Q${pt([c[0] + s * 42 * w, c[1]])} ${pt([c[0] + s * 8, c[1] + 16])}L${pt([c[0] + s * 34 * w, c[1] + 40])}L${pt([c[0] + s * 70 * w, c[1] - 6])}Z`, hi(C.c0), { min: 40, part: "bow" }, 5.5, C.rim);
        /* A plain tie, its knot slipped down and a little askew. */
        const k = [c[0] + 3, c[1] + 34], end = [Fr.mid(Math.min(y1 - 14, T.yw + 24)) - 4, Math.min(y1 - 14, T.yw + 24)];
        inked(ops, `M${pt([k[0] - 7, k[1] + 6])}L${pt([end[0] - 17, end[1] - 20])}L${pt([end[0] - 3, end[1]])}L${pt([end[0] + 14, end[1] - 18])}L${pt([k[0] + 8, k[1] + 6])}Z`, C.c2, { min: 40, part: "bow" }, 5.5, C.rim);
        inked(ops, poly([[k[0] - 13, k[1] - 9], [k[0] + 12, k[1] - 12], [k[0] + 8, k[1] + 10], [k[0] - 7, k[1] + 11]]), C.c2, { min: 40, part: "bow" }, 5, C.rim);
        stitch(ops, `M${pt([k[0] - 9, k[1] - 6])}L${pt([k[0] + 2, k[1] + 7])}`, lo(C.c2), 3, 120);
        ops.push({ d: ball([Fr.mid(c[1] + 18), c[1] + 17], 3.4), fill: C.c1, stroke: LINE, w: 1.6, min: 130 });
      },
    },
    braces: { name: "Braces", slot: "across", colors: COLORS.braces,
      ways: [way("Navy", "#34497a", "#7a4a28", "#dcb04a"), way("Olive", "#6c7a3e", "#4a2f1d", "#c9ced6"), way("Black", "#2b2930", "#8b5230", "#dcb04a")],
      trunk(ops, T, C) { const Fr = frame(T), { P } = Fr, low = wearing(ops, "trouser") ? T.hc[1] - 24 : T.hc[1] - 14, up = Math.max(0.78, girth(T));
        for (const s of [-1, 1]) {
          const top = P(s * 0.54, T.sc[1] + 2, 2), mid = P(s * 0.62, T.yc + 34), end = P(s * 0.46, low);
          const d = curve([top, mid, end]);
          stitch(ops, d, C.rim || LINE, 26 * up, 40); stitch(ops, d, s > 0 ? lo(C.c0) : C.c0, 19 * up, 40, { part: "braces" });
          stitch(ops, d, hi(C.c0), 3.6, 110);
          /* The leather tab in a fork, and its brass clip. */
          const t = mix(mid, end, 0.72);
          inked(ops, `M${pt([t[0] - 11, t[1] - 4])}Q${pt([t[0], t[1] - 13])} ${pt([t[0] + 11, t[1] - 4])}L${pt([end[0] + 9, end[1] + 2])}L${pt([end[0] - 9, end[1] + 2])}Z`, C.c1, { min: 56 }, 5);
          inked(ops, poly([[end[0] - 9, end[1]], [end[0] + 9, end[1]], [end[0] + 8, end[1] + 15], [end[0] - 8, end[1] + 15]]), C.c2, { min: 56 }, 5);
          stitch(ops, `M${pt([end[0] - 4, end[1] + 6])}L${pt([end[0] + 4, end[1] + 6])}`, LINE, 3, 120);
          /* The adjuster on the chest. */
          const a = mix(top, mid, 0.74);
          inked(ops, poly([[a[0] - 13 * up, a[1] - 7], [a[0] + 13 * up, a[1] - 7], [a[0] + 13 * up, a[1] + 8], [a[0] - 13 * up, a[1] + 8]]), C.c2, { min: 80 }, 4.5);
          stitch(ops, `M${pt([a[0] - 7 * up, a[1] + 0.5])}L${pt([a[0] + 7 * up, a[1] + 0.5])}`, LINE, 3.4, 130);
        }
      },
    },
    cardigan: { name: "Cardigan", slot: "over", colors: COLORS.cardigan, covers: ["trunk"],
      ways: [way("Oat", "#cdbb92", "#7a4a28", "#5c3a22"), way("Navy", "#34497a", "#9a6236", "#ead9b4"), way("Rust", "#ae5a34", "#5f3b22", "#ead9b4")],
      ...sleeves(7, 0.82, (ops, a, C) => {
        /* A leather patch at the elbow: from the front only its edge shows, a
           thin sliver down the outer side. */
        if (!a.far) { const v = unit(a.S, a.E), u = unit(a.E, a.e), from = off(a.E, v, -26, a.rb * 0.95), to = off(a.E, u, 34, (a.rb + a.rc) * 0.48);
          inked(ops, `M${pt(from)}Q${pt(off(a.E, u, 0, a.rb * 1.04))} ${pt(to)}Q${pt(off(a.E, u, 2, a.rb * 0.62))} ${pt(from)}Z`, leather(C), { min: 56 }, 3.6); }
        if (a.far) creases(ops, a, lo(lo(C.c0)));
        /* The ribbed cuff. */
        const u = unit(a.E, a.e), s = off(a.e, u, -24, 0), col = a.far ? lo(lo(C.c0)) : lo(C.c0);
        inked(ops, tube(s, a.rc + 0.5, off(a.e, u, 2, 0), a.rc - 2), col, { min: 48 }, 6, C.rim);
        stitch(ops, ribs((t) => off(s, u, 2, a.rc * (2 * t - 1)), (t) => off(a.e, u, 0, (a.rc - 3) * (2 * t - 1)), 6), lo(col), 2.8, 96);
      }),
      trunk(ops, T, C) { under(ops, T); const y1 = T.hc[1] + 10, vy = T.yw - 30, { d, Fr, v, nk, edge } = openShell(T, 6, y1, vy, 60), { P } = Fr, dark = lo(lo(C.c0)), rib = lo(C.c0);
        inked(ops, d, C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 4))}${run([P(1, T.yc + 26, 4), P(1, T.yw, 4), P(1, y1 - 2, 4)])}L${pt(P(0.5, y1 + 3))}${run([P(0.5, y1 + 3), P(0.68, T.yw), P(1, T.yc + 26, 4)])}Z`, fill: rib, min: 96 });
        /* The knit: a cable down each front. */
        for (const u of [-0.56, 0.6]) { let c = ""; const top = T.yc + 24, n = 5, h = (y1 - 54 - top) / n;
          if (h > 7) { for (let i = 0; i < n; i++) { const a = P(u, top + i * h), b = P(u, top + (i + 1) * h); c += `M${pt([a[0] - 5, a[1]])}Q${pt([a[0] + 9, a[1] + h * 0.5])} ${pt([b[0] - 5, b[1]])}M${pt([a[0] + 5, a[1]])}Q${pt([a[0] - 9, a[1] + h * 0.5])} ${pt([b[0] + 5, b[1]])}`; } stitch(ops, c, rib, 2.8, 130); } }
        /* The ribbed hem. */
        const h = 20, band = [-1, -0.5, 0, 0.5, 1].map((u) => P(u, y1 - h + (1 - u * u) * 6, u === 0 ? 0 : 5)), foot = [-0.95, -0.5, 0, 0.5, 0.95].map((u) => P(u, y1 + (1 - u * u) * 8, u === 0 ? 0 : 5));
        inked(ops, `${curve(band)}${run([...foot].reverse())}Z`, rib, { min: 48 }, 5.5, C.rim);
        stitch(ops, ribs((t) => P(t * 1.9 - 0.95, y1 - h + 2 + (1 - (t * 1.9 - 0.95) ** 2) * 6, 3), (t) => P(t * 1.9 - 0.95, y1 - 1 + (1 - (t * 1.9 - 0.95) ** 2) * 8, 3), 18), dark, 2.6, 110);
        /* Two patch pockets, each with a ribbed mouth. */
        for (const [u0, u1] of [[-0.84, -0.26], [0.3, 0.86]]) { const a = y1 - 62, b = y1 - 22;
          inked(ops, `M${pt(P(u0, a))}L${pt(P(u1, a))}L${pt(P(u1, b - 8))}Q${pt(P(u1, b))} ${pt(P(u1 - 0.09, b + 1))}L${pt(P(u0 + 0.09, b + 1))}Q${pt(P(u0, b))} ${pt(P(u0, b - 8))}Z`, C.c0, { min: 64 }, 5.5);
          inked(ops, poly([P(u0, a - 3), P(u1, a - 3), P(u1, a + 9), P(u0, a + 9)]), rib, { min: 64 }, 4.5);
          stitch(ops, ribs((t) => P(u0 + (u1 - u0) * t, a - 1), (t) => P(u0 + (u1 - u0) * t, a + 7), 7), dark, 2.4, 160); }
        /* The front band, closed, with its buttons. */
        const fl = [[v[0], v[1] - 2], [Fr.mid((v[1] + y1) / 2) - 1, (v[1] + y1) / 2], [Fr.mid(y1) - 3, y1 + 8]], side = (dx) => fl.map((p) => [p[0] + dx, p[1]]);
        inked(ops, `M${pt(side(-11)[0])}${run(side(-11))}${run(side(11).reverse())}Z`, rib, { min: 40 }, 5.5);
        for (let i = 0; i < 3; i++) { const y = v[1] + 14 + (i * (y1 - v[1] - 24)) / 2.3, c = [Fr.mid(y) - 2, y]; ops.push({ d: ball(c, 7.4), fill: C.c2, stroke: LINE, w: 2.8, min: i === 1 ? 80 : 56 }); ops.push({ d: ball([c[0] - 2.2, c[1]], 1.4) + ball([c[0] + 2.2, c[1]], 1.4), fill: LINE, min: 160 }); }
        /* The shawl collar, deep and ribbed. */
        for (const s of [-1, 1]) { const a = nk(s), m = edge(s)[1], o1 = [a[0] + s * 30, a[1] + 2], c1 = [m[0] + s * 44, m[1] + 8], c2 = [v[0] + s * 34, v[1] - 6];
          inked(ops, `M${pt(a)}Q${pt(m)} ${pt(v)}C${pt(c2)} ${pt(c1)} ${pt(o1)}Z`, s > 0 ? lo(C.c0) : C.c0, { min: 40, part: "lapel" }, 7, C.rim);
          const q = (p0, p1, p2, t) => mix(mix(p0, p1, t), mix(p1, p2, t), t), cub = (t) => q(mix(v, c2, t), mix(c2, c1, t), mix(c1, o1, t), t);
          stitch(ops, [0.34, 0.48, 0.62, 0.76, 0.9].map((t) => `M${pt(mix(q(a, m, v, 1 - t), cub(t), 0.18))}L${pt(mix(q(a, m, v, 1 - t), cub(t), 0.84))}`).join(""), dark, 3, 110); }
      },
    },
    slippers: { name: "Slippers", slot: "feet", colors: COLORS.slippers,
      ways: [way("Moss", "#617247", "#e6d3b3", "#3b2c1c"), way("Navy", "#34497a", "#cfd8ee", "#2a2230"), way("Camel", "#b98a55", "#f4e8d0", "#5a3a20")],
      leg(ops, J, C) { F.within(ops, J, () => {
        const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
        shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
        for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.76; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, [Ft[0], Math.min(Ft[1], -r - 6)], r) }; }
        const long = J.K.long || 1;
        for (const [Ft, x, dir] of [[J.Ff, J.Ff[0] + 4, 1], [J.Fn, J.Fn[0] - 2, -1]]) {
          const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.38, X = (v) => x + v * dir, tx = Ft[0], r = J.B.shin * 0.8 + 3;
          /* A soft, round upper. */
          inked(ops, `M${pt([tx - r * dir, -28])}Q${pt([tx, -16])} ${pt([tx + r * dir, -30])}C${pt([X(rx * 0.95), -36])} ${pt([X(toe * 1.1), -27])} ${pt([X(toe), -10])}Q${pt([X(toe - 2), -4])} ${pt([X(toe - 10), -4])}L${pt([X(-back + 8), -4])}C${pt([X(-back - 6), -6])} ${pt([X(-back - 4), -20])} ${pt([X(-back + 8), -20])}Q${pt([X(-rx * 0.7), -22])} ${pt([tx - r * dir, -28])}Z`, C.c0, { part: "shoe" }, 7, C.rim);
          stitch(ops, `M${pt([X(-rx * 0.62), -18])}Q${pt([X(-rx * 0.5), -13])} ${pt([X(-rx * 0.52), -7])}`, LINE, 4, 70);
          inked(ops, `M${pt([X(-back + 2), -7])}L${pt([X(toe - 3), -7])}Q${pt([X(toe + 1), 0])} ${pt([X(toe - 10), 0])}L${pt([X(-back + 7), 0])}Q${pt([X(-back - 2), -1])} ${pt([X(-back + 2), -7])}Z`, C.c2, { part: "sole" }, 5, C.rim);
          /* The back folded down, its lining out. */
          inked(ops, `M${pt([tx - (r - 2) * dir, -26])}Q${pt([tx - (r + 8) * dir, -26])} ${pt([tx - (r + 15) * dir, -16])}Q${pt([tx - (r + 9) * dir, -10])} ${pt([tx - (r - 4) * dir, -17])}Z`, C.c1, { min: 56 }, 4.5);
          stitch(ops, `M${pt([tx - (r - 2) * dir, -26])}Q${pt([tx, -15])} ${pt([tx + (r - 2) * dir, -28])}`, C.c1, 6, 64);
          /* A pompom on the instep. */
          tuft(ops, [X(rx * 0.86), -29], C.c1);
        }
      }); },
    },
    fingerless: { name: "Fingerless gloves", slot: "hands", colors: COLORS.fingerless,
      ways: [way("Oat", "#cdbb92", "#8f7b52", "#f4ead2"), way("Forest", "#4f6b4a", "#2f422d", "#c9dcc2"), way("Brick", "#a5523c", "#6b2f20", "#f0c9b8")],
      over(ops, J, C) { const r = J.B.wr; onHands(ops, [{ E: J.En, W: J.Wn, r: r * 1.04 }, { E: J.Ef, W: J.Wf, r: r * 0.95 }], C, mitt); },
    },
  });
}

/* ---- From the side. ---- */
{
  const { dk, inked, stitch, ball, tube, poly, line, run, seg, shear, fuzz, find, frame, body, nape, round, arc, trunkCloth, sleeves, creases, cuff } = S;
  Object.assign(WEAR_SIDE, {
    slippers: { z: Z.feet, colors: COLORS.slippers,
      ...((() => {
        const slipper = (ops, B, L, r, C, far) => {
          const q = (x, y) => { const v = S.turn(x * r, y, L.tip); return S.add(L.F, v[0], v[1]); };
          inked(ops, blob([q(-0.76, 7), q(-0.68, -5), q(-0.3, -3), q(0.3, -5), q(0.8, -11), q(1.5, -7), q(1.94, 5), q(1.86, 13), q(0.5, 14), q(-0.66, 13)], 0.85), far ? lo(C.c0) : C.c0, { part: "shoe" }, 7, C.rim);
          inked(ops, poly([q(-0.76, 12), q(1.88, 12), q(1.74, 18), q(-0.72, 18)]), far ? lo(C.c2) : C.c2, { part: "sole" }, 4, C.rim);
          /* The lining round the opening, and the heel folded down. */
          stitch(ops, curve([q(-0.62, -4), q(-0.2, -3), q(0.3, -5), q(0.66, -9)]), far ? lo(C.c1) : C.c1, 6, 56);
          inked(ops, blob([q(-0.62, -6), q(-1.02, -3), q(-1.0, 7), q(-0.74, 8), q(-0.56, 1)], 0.8), far ? lo(C.c1) : C.c1, { min: 56 }, 4.5);
          tuft(ops, q(1.14, -12), far ? lo(C.c1) : C.c1);
        };
        return {
          far(ops, J, C) { const i = find(ops, "foot"); if (i >= 0) ops.splice(i, 2); slipper(ops, J.B, J.leg, J.foot, C, true); },
          leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); slipper(ops, J.B, J.leg, J.foot, C, false); },
        };
      })()),
    },
    deskshirt: { z: Z.knit, g: 3, colors: COLORS.deskshirt,
      ...sleeves(3, 0.66, (ops, a, C) => { sleeveStripes(ops, a, C, stitch); creases(ops, a, dk(C.c0), 90); garter(ops, a, C, inked, stitch, ball); }),
      leg(ops, J, T, C) { const tucked_ = wearing(ops, "trouser"); trunkCloth(ops, () => {
        const h = tucked_ ? T.tor * 0.3 - 8 : -T.B.thigh * 0.05, { d, R } = body(T, 3, h, { dip: tucked_ ? 0 : 9 }), { at, tor } = T;
        inked(ops, d + nape(T, 3), C.c0, { part: "shirt" }, 7, C.rim);
        for (const k of [0.14, 0.32, 0.5, 0.68, 0.86]) stitch(ops, curve([h + 5, h + (tor * 0.86 - h) * 0.33, h + (tor * 0.86 - h) * 0.66, tor * 0.86].map((u) => R.P(u, k))), C.c1, 3.6, 96);
        /* The tie, its knot slipped down, and the placket beside it. */
        const us = [tor * 0.8, tor * 0.62, tor * 0.46, Math.max(h + 18, tor * 0.34)];
        stitch(ops, curve(us.map((u) => at(u, R.fore(u) - 13))), LINE, 3.4, 90);
        inked(ops, `${curve(us.map((u) => at(u, R.fore(u) - 6)))}L${pt(at(us[3] - 16, R.fore(us[3] - 16) - 1))}${run([...us].reverse().map((u) => at(u, R.fore(u) + 7)))}Z`, C.c2, { min: 40, part: "bow" }, 5, C.rim);
        inked(ops, poly([at(tor * 0.86, R.fore(tor * 0.86) - 9), at(tor * 0.85, R.fore(tor * 0.85) + 10), at(tor * 0.74, R.fore(tor * 0.74) + 8), at(tor * 0.75, R.fore(tor * 0.75) - 7)]), C.c2, { min: 40, part: "bow" }, 5, C.rim);
        /* The open collar, lying down round the neck, its point flat on the chest. */
        const N = neckline(T), q = N.p;
        inked(ops, `M${pt(q(-17, -4))}Q${pt(q(-7, -1))} ${pt(q(4, -4))}Q${pt(q(0, 8))} ${pt(q(-6, 22))}Q${pt(q(-11, 8))} ${pt(q(-17, -4))}Z`, hi(C.c0), { min: 56, part: "bow" }, 4.5, C.rim);
        inked(ops, collarBand(N, 8), hi(C.c0), { min: 40, part: "bow" }, 4.5, C.rim);
      }); },
    },
    braces: { z: Z.vest - 0.5, g: 5, colors: COLORS.braces,
      leg(ops, J, T, C) {
        const R = frame(T), { at, tor, cd } = T, low = wearing(ops, "trouser") ? tor * 0.3 - 8 : tor * 0.2, w = Math.max(0.8, Math.min(1.1, T.B.cw / 100));
        const strap = (d) => { stitch(ops, d, C.rim || LINE, 24 * w, 40); stitch(ops, d, C.c0, 17 * w, 40, { part: "braces" }); stitch(ops, d, hi(C.c0), 3.4, 110); };
        const tab = (p, u) => { const t = unit(u, p), a = go(p, t, -22);
          inked(ops, `M${pt(go(a, t, 0, -10))}Q${pt(go(a, t, -10))} ${pt(go(a, t, 0, 10))}L${pt(go(p, t, 1, 8))}L${pt(go(p, t, 1, -8))}Z`, C.c1, { min: 56 }, 5);
          inked(ops, flat(p, 9 * w, go(p, t, 14), 8 * w), C.c2, { min: 56 }, 5);
          stitch(ops, `M${pt(go(p, t, 6, 4))}L${pt(go(p, t, 6, -4))}`, LINE, 3, 120); };
        const over = at(tor * 1.0, cd * 0.12), join = R.P(tor * 0.6, 0.16), rear = R.P(low, 0.1), front = R.P(low, 0.82);
        /* Behind, the two straps meet in a Y and run down as one. */
        strap(curve([over, at(tor * 0.86, -cd * 0.2), join]));
        strap(curve([join, R.P((tor * 0.6 + low) / 2, 0.11), rear]));
        inked(ops, poly([go(join, [0, 1], -13, -10), go(join, [0, 1], -13, 10), go(join, [0, 1], 12, 0)]), C.c1, { min: 64 }, 5);
        tab(rear, join);
        /* In front, one strap from the shoulder to the band. */
        const mid = R.P(tor * 0.6, 0.76);
        strap(curve([over, R.P(tor * 0.8, 0.72), mid, front]));
        tab(front, mid);
        const a = R.P(tor * 0.5, 0.775), t = unit(mid, front);
        inked(ops, flat(go(a, t, -7), 12 * w, go(a, t, 7), 12 * w), C.c2, { min: 80 }, 4.5);
        S.lift(ops, true);
      },
    },
    cardigan: { z: Z.coat, g: 7, colors: COLORS.cardigan,
      ...sleeves(7, 0.82, (ops, a, C) => {
        creases(ops, a, dk(C.c0), 90);
        /* The leather patch: an oval lying along the back of the elbow and the
           forearm, stitched round its edge, half of it round the far side. */
        const p = unit(a.E, a.S), q = unit(a.E, a.e); let n = [-q[1], q[0]];
        if (n[0] * p[0] + n[1] * p[1] > 0.05 || (Math.abs(n[0] * p[0] + n[1] * p[1]) <= 0.05 && n[0] > 0)) n = [-n[0], -n[1]];
        const c = [a.E[0] + q[0] * a.rb * 0.5 + n[0] * a.rb * 0.52, a.E[1] + q[1] * a.rb * 0.5 + n[1] * a.rb * 0.52];
        const oval = (k) => blob(Array.from({ length: 10 }, (_, i) => { const th = (i / 10) * Math.PI * 2, long = Math.cos(th) * a.rb * 0.98 * k, wide = Math.sin(th) * a.rb * 0.38 * k; return [c[0] + q[0] * long + n[0] * wide, c[1] + q[1] * long + n[1] * wide]; }), 1);
        inked(ops, oval(1), a.far ? lo(leather(C)) : leather(C), { min: 56 }, 4.2);
        stitch(ops, oval(0.7), lo(leather(C)), 2.2, 140);
        const u = q, s = go(a.e, u, -24), col = a.far ? lo(lo(C.c0)) : lo(C.c0);
        inked(ops, flat(s, a.rc + 1, go(a.e, u, 2), a.rc - 1.5), col, { min: 48 }, 6, C.rim);
        stitch(ops, ribs((k) => go(s, u, 2, a.rc * (2 * k - 1)), (k) => go(a.e, u, 0, (a.rc - 3) * (2 * k - 1)), 6), lo(col), 2.8, 96);
      }),
      leg(ops, J, T, C) { const bow = wearing(ops, "shirt") ? ops.filter((p) => p.part === "bow") : []; trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.18, vu = T.tor * 0.46, { d, R, fv, bv, v, neckAt, mid } = openBody(T, 7, h, vu), { at, tor } = T, dark = dk(C.c0), rib = lo(C.c0);
        inked(ops, d + nape(T, 6), C.c0, { part: "coat" }, 8, C.rim);
        stitch(ops, curve([R.P(tor * 0.8, 0.04), R.P(tor * 0.5, 0.2), R.P(h + 24, 0.24)]), dark, 3.4, 110);
        /* The ribbed hem. */
        inked(ops, `${curve([at(h + 22, bv + 2), at(h + 17, (bv + fv) / 2), at(h + 22, fv - 1)])}${run([at(h, fv), at(h - 7, (bv + fv) / 2), at(h, bv)])}Z`, rib, { min: 48 }, 5.5, C.rim);
        stitch(ops, ribs((k) => at(h + 20 - Math.sin(Math.PI * k) * 5, bv + (fv - bv) * k), (k) => at(h + 1 - Math.sin(Math.PI * k) * 7, bv + (fv - bv) * k), 12), dark, 2.6, 110);
        /* The patch pocket and its ribbed mouth. */
        const top = h + 62, foot = h + 25;
        inked(ops, poly([R.P(top, 0.42), R.P(top, 0.86), R.P(foot + 4, 0.86), R.P(foot, 0.78), R.P(foot, 0.5), R.P(foot + 4, 0.42)]), C.c0, { min: 64 }, 5.5);
        inked(ops, poly([R.P(top + 4, 0.42), R.P(top + 4, 0.86), R.P(top - 8, 0.86), R.P(top - 8, 0.42)]), rib, { min: 64 }, 4.5);
        /* The buttoned band up the front, and the shawl collar. */
        const us = [vu, (vu + h) / 2, h + 6], edge = (dx) => us.map((u) => at(u, (u < h + 8 ? fv : R.fore(u) + 7) + dx));
        stitch(ops, curve(edge(-15)), LINE, 3.6, 56);
        for (let i = 0; i < 3; i++) { const u = vu - 12 - (i * (vu - h - 36)) / 2; ops.push({ d: ball(at(u, R.fore(u) - 1), 6.6), fill: C.c2, stroke: LINE, w: 2.8, min: i === 1 ? 80 : 56 }); }
        const back = (p, k) => { const q = R.uv(p); return at(q[0], q[1] - k); };
        inked(ops, `M${pt(neckAt)}Q${pt(mid)} ${pt(v)}C${pt(back(v, 30))} ${pt(back(mid, 44))} ${pt(back(neckAt, 34))}Z`, C.c0, { min: 40, part: "lapel" }, 7, C.rim);
        stitch(ops, [0.22, 0.4, 0.58, 0.76].map((t) => { const q = (a, b, c) => mix(mix(a, b, t), mix(b, c, t), t), inner = q(neckAt, mid, v), outer = q(back(neckAt, 34), back(mid, 42), back(v, 12)); return `M${pt(mix(inner, outer, 0.18))}L${pt(mix(inner, outer, 0.8))}`; }).join(""), dark, 3, 110);
        ops.push(...bow);
      }); },
    },
    fingerless: { z: 5, colors: COLORS.fingerless,
      far(ops, J, C) { onHands(ops, [{ E: J.arm.E, W: J.arm.W, r: J.B.wr * 0.94, far: true, side: true }], C, mitt); },
      over(ops, T, limbs, C) { onHands(ops, [{ E: limbs.arms[0].E, W: limbs.arms[0].W, r: T.B.wr, side: true }], C, mitt); },
    },
  });
}
