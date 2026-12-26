/* Rain clothes: the long raincoat. */
import { F, S, Z, WEAR3, WEAR_SIDE, blob, curve, f, pt, LINE } from "./shared.mjs";

export const IDS = Object.freeze(["raincoat"]);
export const FAMILY = Object.freeze({ id: "rain", name: "Rain", garments: IDS });

/* The front and the side wear the same colors. */
const COLORS = {
  raincoat: { c0: "#d9a514", c1: "#7a5a0a" },
};

/* ---- From the front. ---- */
{
  const { inked, stitch, unit, off, poly, run, frame, neck, girth, sleeves, under, creases, cuff } = F;
  Object.assign(WEAR3, {
    raincoat: { colors: COLORS.raincoat, covers: ["trunk"],
      ...sleeves(9, 0.86, (ops, a, C) => { if (a.far) creases(ops, a, C.c1); const u = unit(a.E, a.e); cuff(ops, a, C.c0, 12); if (!a.far) { const v = unit(a.S, a.E); stitch(ops, `M${pt(off(a.S, v, 4, -a.ra * 0.3))}L${pt(off(a.E, v, 0, -a.rb * 0.3))}L${pt(off(a.e, u, -14, -a.rc * 0.3))}`, C.c1, 3, 96); } }),
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, n = neck(T), J = T.legs, hem = Math.max(-44, Math.min(-24, J.Kn[1] + 20));
        const side = P(-1, T.hc[1], 9)[0], lx = Math.min(side - 4, Math.max(side - 16, J.Kn[0] - T.B.thigh - 4)), rx = Math.max(P(1, T.hc[1], 9)[0] + 4, J.Kf[0] + T.B.thigh + 4), w = (u) => [lx + ((u + 1) / 2) * (rx - lx), hem];
        const wave = [w(-1), w(-0.72), w(-0.42), w(-0.12), w(0.18), w(0.48), w(0.76), w(1)].map((p, i) => [p[0], p[1] + (i % 2 ? 7 : -1)]);
        const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, T.yw, T.hc[1] - 16].filter((y) => y < hem - 20), l = [...ys.map((y) => P(-1, y, 9)), wave[0]], r = [...ys.map((y) => P(1, y, 9)), wave[wave.length - 1]], t = T.trunk;
        const top = [[t[15][0] + 4, t[15][1] - 9], [t[16][0], t[16][1] - 9], [t[0][0], t[0][1] - 9], [t[1][0] - 7, t[1][1] - 7]];
        inked(ops, `M${pt(l[0])}${run(l)}${run(wave)}${run([...r].reverse())}${run([r[0], ...top, l[0]])}Z`, C.c0, { part: "coat" });
        /* The front's edge, and long folds in the skirt. */
        const front = [n[1], T.yc + 20, T.yw + 10, T.hc[1]].filter((y) => y < hem - 10).map((y) => [F.mid(y) + 12, y]);
        stitch(ops, curve([...front, [F.mid(T.hc[1]) + 10, hem + 4]]), C.c1, 4, 80);
        const fy = Math.min(T.hc[1] - 18, hem - 46);
        stitch(ops, [-0.62, -0.26, 0.55].map((u, i) => { const b = w(u + (u < 0 ? -0.1 : 0.1)); return `M${pt([P(u * 0.9, fy)[0], fy + i * 5])}Q${pt([b[0] + 4, (fy + hem) / 2 + 6])} ${pt([b[0], hem - 2])}`; }).join(""), C.c1, 3.6, 96);
        /* Two big patch pockets with flaps. */
        const py = Math.min(T.hc[1] - 34, hem - 66);
        for (const [u0, u1] of [[-0.86, -0.2], [0.3, 0.88]]) {
          inked(ops, `M${pt(P(u0, py))}L${pt(P(u1, py))}L${pt(P(u1, py + 40))}Q${pt(P(u1, py + 48))} ${pt(P(u1 - 0.1, py + 48))}L${pt(P(u0 + 0.1, py + 48))}Q${pt(P(u0, py + 48))} ${pt(P(u0, py + 40))}Z`, C.c0, { min: 80 }, 6);
          inked(ops, poly([P(u0 * 1.03, py - 6), P(u1 * 1.03, py - 6), P(u1 * 1.03, py + 11), P(u0 * 1.03, py + 11)]), C.c0, { min: 80 }, 6); }
        /* Three toggles, each through its loop. */
        const t0 = T.yc + 6, t1 = Math.max(t0 + 60, py - 4);
        for (let i = 0; i < 3; i++) { const y = t0 + ((t1 - t0) * i) / 2, x = F.mid(y) + 4;
          stitch(ops, `M${f(x + 26)},${f(y - 6)}L${f(x + 4)},${f(y)}L${f(x + 26)},${f(y + 6)}`, C.c1, 3.6, 90); stitch(ops, `M${f(x - 24)},${f(y)}H${f(x - 4)}`, C.c1, 3.6, 90);
          inked(ops, `M${f(x - 10)},${f(y - 5)}H${f(x + 10)}a5,5 0 0,1 0,10H${f(x - 10)}a5,5 0 0,1 0,-10Z`, C.c1, { min: 56 }, 4); }
        /* The hood, thrown back: a soft fold along the top of each shoulder behind
           the neck, hanging to a shallow curve, its lining showing along the top. */
        const gw = girth(T), q = (x, y) => pt([n[0] + x * gw * (x > 0 ? 0.8 + 0.001 * Math.min(100, T.sf) : 1), n[1] + y]), up = Math.max(58, Math.min(86, n[1] - (T.sc[1] - T.B.trap - 12)));
        inked(ops, `M${q(-134, -20)}C${q(-136, 12 - up)} ${q(-88, -10 - up)} ${q(-46, -up)}C${q(-24, 6 - up)} ${q(24, 6 - up)} ${q(46, -up)}C${q(86, -10 - up)} ${q(124, 12 - up)} ${q(118, -22)}C${q(92, -22)} ${q(70, -8)} ${q(46, 6)}Q${q(0, 30)} ${q(-48, 6)}C${q(-74, -10)} ${q(-102, -20)} ${q(-134, -20)}Z`, C.c0, { part: "hood" });
        stitch(ops, `M${q(-118, -34)}C${q(-112, 16 - up)} ${q(-82, 6 - up)} ${q(-48, 15 - up)}C${q(-24, 23 - up)} ${q(24, 23 - up)} ${q(48, 15 - up)}C${q(80, 6 - up)} ${q(104, 16 - up)} ${q(104, -36)}`, C.c1, 7, 56);
        stitch(ops, `M${q(-108, -26)}Q${q(-78, -18)} ${q(-58, 0)}M${q(96, -28)}Q${q(74, -16)} ${q(56, 0)}`, C.c1, 3.4, 110);
        /* The neck's edge, and the two ends of the drawstring. */
        stitch(ops, `M${q(-56, -22)}C${q(-34, 12)} ${q(34, 12)} ${q(54, -24)}`, LINE, 15, 70); stitch(ops, `M${q(-56, -22)}C${q(-34, 12)} ${q(34, 12)} ${q(54, -24)}`, C.c0, 8, 70);
        for (const [x, len, sway] of [[-17, 54, -7], [19, 42, 6]]) { const d = `M${q(x, 4)}Q${q(x + sway * 1.6, 4 + len * 0.5)} ${q(x + sway, 4 + len)}`;
          stitch(ops, d, LINE, 8, 80); stitch(ops, d, C.c1, 3.6, 80);
          inked(ops, `M${q(x + sway - 4, 2 + len)}h${f(8 * gw)}v13h${f(-8 * gw)}Z`, C.c1, { min: 90 }, 4); }
      },
    },
  });
}

/* ---- From the side. ---- */
{
  const { inked, stitch, unit, go, poly, line, seg, frame, body, nape, round, arc, trunkCloth, sleeves, creases, cuff } = S;
  /* The long coat's skirt: from the hips out over both thighs to the knees. */
  function skirt(T, g) {
    const R = frame(T), pts = [R.P(T.tor * 0.3, 0, g), R.P(T.tor * 0.3, 1, g), R.P(0, 0, g + 2), R.P(T.tor * 0.02, 1, g)];
    const low = Math.min(-32, Math.max(...T.legs.map((L) => L.K[1])) + 6), swing = T.gait ? 16 : 0;
    for (const L of T.legs) {
      const v = unit(L.H, L.K), r = T.thick[1] + g + 5;
      pts.push(go(L.H, v, 0, T.thick[0] + g), go(L.H, v, 0, -T.thick[0] - g), go(L.K, v, 4, r), go(L.K, v, 4, -r), [L.K[0] + r * 0.9, L.K[1] + 6], [L.K[0] - r * 0.7, L.K[1] + 6]);
    }
    /* The back hangs by its own weight, and swings out behind a walker. */
    const rearX = Math.min(...pts.map((p) => p[0]));
    pts.push([rearX - swing, low - swing * 0.6], [rearX + 16 - swing, low + 2]);
    for (const p of pts) p[1] = Math.min(p[1], -30);
    const s = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const half = (l) => { const h = []; for (const p of l) { while (h.length > 1 && cr(h[h.length - 2], h[h.length - 1], p) <= 0) h.pop(); h.push(p); } h.pop(); return h; };
    const hull = [...half(s), ...half([...s].reverse())];
    return { d: poly(hull), hull, rearX: rearX - swing };
  }
  Object.assign(WEAR_SIDE, {
    raincoat: { z: Z.coat, g: 8, colors: COLORS.raincoat,
      ...sleeves(8, 0.86, (ops, a, C) => {
        creases(ops, a, C.c1, 110);
        cuff(ops, a, C.c0, 14, 1.6);
        if (!a.far) stitch(ops, line([go(a.S, unit(a.S, a.E), 22, a.ra * 0.3), go(a.E, unit(a.S, a.E), 0, a.rb * 0.3), go(a.e, unit(a.E, a.e), -16, a.rc * 0.3)]), C.c1, 3.2, 96);
      }),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const g = 8, h = -T.B.thigh * 0.1, { d, R } = body(T, g, h), { at, tor } = T, S = skirt(T, g);
        /* The near leg's lines go under the skirt with the leg. */
        inked(ops, d + nape(T, g - 1) + S.d, C.c0, { part: "coat" }, 8);
        /* Long folds from the hips to the hem, and the back's vent. */
        const hemY = (x) => { let y = -1e9; const l = S.hull; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length]; if ((a[0] - x) * (b[0] - x) <= 0 && a[0] !== b[0]) y = Math.max(y, a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0])); } return y; };
        const xs = S.hull.map((p) => p[0]), x0 = Math.min(...xs), x1 = Math.max(...xs);
        let folds = ""; for (const [k, k2, dy] of [[0.3, 0.22, 0], [0.6, 0.62, 9]]) { const a = R.P(tor * 0.08 - dy, k), x = x0 + (x1 - x0) * k2, y = hemY(x) - 4; if (y > a[1] + 20) folds += `M${pt(a)}Q${pt([(a[0] + x) / 2 + 8, (a[1] + y) / 2])} ${pt([x, y])}`; }
        stitch(ops, folds, C.c1, 4, 90);
        { const x = x0 + (x1 - x0) * 0.09, y = hemY(x); if (y > -1e8) { stitch(ops, `M${pt([x + 14, y - 46])}L${pt([x + 2, y - 2])}`, LINE, 4.4, 70); stitch(ops, `M${pt([x + 14, y - 46])}l10,-3`, C.c1, 3, 130); } }
        /* The front edge, and its toggles through their loops. */
        stitch(ops, curve([tor * 0.84, tor * 0.62, tor * 0.42, tor * 0.22, tor * 0.04].map((u) => at(u, R.fore(u) - 10))), C.c1, 4, 70);
        for (let i = 0; i < 3; i++) { const u = tor * 0.66 - tor * 0.24 * i, p = (du, dv) => at(u + du, R.fore(u) + dv);
          stitch(ops, line([p(6, -30), p(0, -9), p(-6, -30)]), C.c1, 3.6, 110);
          stitch(ops, seg(p(3, -17), p(-3, 5)), LINE, 13, 56); stitch(ops, seg(p(3, -17), p(-3, 5)), C.c1, 7.5, 56); }
        /* A patch pocket with its flap. */
        const u1 = tor * 0.2, u0 = u1 - Math.min(52, tor * 0.3);
        inked(ops, `${line([R.P(u1, 0.4), R.P(u1, 0.82), R.P(u0 + 8, 0.82)])}Q${pt(R.P(u0, 0.82))} ${pt(R.P(u0, 0.74))}L${pt(R.P(u0, 0.48))}Q${pt(R.P(u0, 0.4))} ${pt(R.P(u0 + 8, 0.4))}Z`, C.c0, { min: 70 }, 5);
        inked(ops, poly([R.P(u1 + 6, 0.38), R.P(u1 + 6, 0.84), R.P(u1 - 10, 0.84), R.P(u1 - 10, 0.38)]), C.c0, { min: 70 }, 5);
        /* The hood, lying on the back of the shoulders. */
        const bk = (u, out) => at(u, R.back(u) - g - out);
        const hood = [round(T, 200, 80), round(T, 190, 108), bk(tor * 1.0, 13), bk(tor * 0.82, 25), bk(tor * 0.62, 12), bk(tor * 0.6, -16), bk(tor * 0.72, -34), round(T, 150, 110), round(T, 120, 100), round(T, 100, 84), round(T, 150, 78)];
        inked(ops, blob(hood, 0.8), C.c0, { part: "hood" }, 7);
        stitch(ops, curve([round(T, 187, 98), bk(tor * 0.86, 6), bk(tor * 0.68, -6)]), C.c1, 4.4, 56);
        /* The collar, under the chin, and an end of the drawstring. */
        const col = curve(arc(T, 55, 150, 95)); stitch(ops, col, LINE, 25 * T.hs, 60); stitch(ops, col, C.c0, 17 * T.hs, 60);
        const k = round(T, 100, 97), str = `M${pt(k)}Q${pt([k[0] + 7, k[1] + 14])} ${pt([k[0] + 3, k[1] + 28])}`;
        stitch(ops, str, LINE, 8, 90, { clip: "trunk" }); stitch(ops, str, C.c1, 3.8, 90, { clip: "trunk" });
        inked(ops, `M${pt([k[0] - 1, k[1] + 26])}h8v11h-8Z`, C.c1, { min: 90, clip: "trunk" }, 4);
      }); },
    },
  });
}
