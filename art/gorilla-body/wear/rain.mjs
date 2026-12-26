/* Rain clothes: the long raincoat, rubber boots, waterproof overtrousers,
   and the hooded poncho. */
import { F, S, Z, WEAR3, WEAR_SIDE, blob, capsule, curve, f, pt, mix, LINE, lo } from "./shared.mjs";

export const IDS = Object.freeze(["raincoat", "wellingtons", "raintrousers", "poncho"]);
export const FAMILY = Object.freeze({ id: "rain", name: "Rain", garments: IDS });

/* The front and the side wear the same colors. On a dark ground each has a
   lighter outline, so that a dark colorway still stands out. */
const rim = (dark) => ({ light: LINE, dark });
const way = (name, c0, c1, dark) => Object.freeze({ name, c0, c1, rim: rim(dark) });
const COLORS = {
  raincoat: { name: "Yellow", c0: "#d9a514", c1: "#7a5a0a", rim: rim("#f0cd6a") },
  wellingtons: { name: "Green", c0: "#3f6b4f", c1: "#22382a", rim: rim("#8fbfa0") },
  raintrousers: { name: "Blue", c0: "#48698a", c1: "#27405a", rim: rim("#93b2d1") },
  poncho: { name: "Teal", c0: "#2b7f80", c1: "#154a4c", rim: rim("#7fc4c4") },
};
const WAYS = {
  raincoat: [way("Red", "#bd432f", "#6c2015", "#ea9383"), way("Blue", "#3a6ca6", "#1e3d63", "#92b6e0"), way("Green", "#527d46", "#2b4824", "#a3c796")],
  wellingtons: [way("Yellow", "#d9a514", "#6f5209", "#f0cd6a"), way("Red", "#a93a2f", "#571b15", "#e58d80"), way("Navy", "#34486e", "#1b2741", "#8fa3c6")],
  raintrousers: [way("Olive", "#66723f", "#3a4223", "#b0bd84"), way("Slate", "#5d656f", "#343a41", "#a9b0b9"), way("Red", "#a04234", "#571e16", "#df9184")],
  poncho: [way("Orange", "#c4671f", "#70390c", "#eda86d"), way("Purple", "#6f5391", "#3e2c55", "#b49bd2"), way("Olive", "#6d7340", "#3d4123", "#b6bc86")],
};
const NAMES = { raincoat: ["Raincoat", "over"], wellingtons: ["Rubber boots", "feet"], raintrousers: ["Rain trousers", "legs"], poncho: ["Rain poncho", "over"] };
const meta = (id) => ({ name: NAMES[id][0], slot: NAMES[id][1], ways: WAYS[id] });

/* ---- From the front. ---- */
{
  const { inked, stitch, unit, off, poly, run, frame, neck, girth, sleeves, under, creases, cuff } = F;
  Object.assign(WEAR3, {
    raincoat: { colors: COLORS.raincoat, covers: ["trunk"], ...meta("raincoat"),
      ...sleeves(9, 0.86, (ops, a, C) => { if (a.far) creases(ops, a, C.c1); const u = unit(a.E, a.e); cuff(ops, a, C.c0, 12); if (!a.far) { const v = unit(a.S, a.E); stitch(ops, `M${pt(off(a.S, v, 4, -a.ra * 0.3))}L${pt(off(a.E, v, 0, -a.rb * 0.3))}L${pt(off(a.e, u, -14, -a.rc * 0.3))}`, C.c1, 3, 96); } }),
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, n = neck(T), J = T.legs, hem = Math.max(-44, Math.min(-24, J.Kn[1] + 20));
        const side = P(-1, T.hc[1], 9)[0], lx = Math.min(side - 4, Math.max(side - 16, J.Kn[0] - T.B.thigh - 4)), rx = Math.max(P(1, T.hc[1], 9)[0] + 4, J.Kf[0] + T.B.thigh + 4), w = (u) => [lx + ((u + 1) / 2) * (rx - lx), hem];
        const wave = [w(-1), w(-0.72), w(-0.42), w(-0.12), w(0.18), w(0.48), w(0.76), w(1)].map((p, i) => [p[0], p[1] + (i % 2 ? 7 : -1)]);
        const ys = [T.sc[1] + 16, T.sc[1] + 56, T.yc + 14, T.yw, T.hc[1] - 16].filter((y) => y < hem - 20), l = [...ys.map((y) => P(-1, y, 9)), wave[0]], r = [...ys.map((y) => P(1, y, 9)), wave[wave.length - 1]], t = T.trunk;
        const top = [[t[15][0] + 4, t[15][1] - 9], [t[16][0], t[16][1] - 9], [t[0][0], t[0][1] - 9], [t[1][0] - 7, t[1][1] - 7]];
        inked(ops, `M${pt(l[0])}${run(l)}${run(wave)}${run([...r].reverse())}${run([r[0], ...top, l[0]])}Z`, C.c0, { part: "coat" }, 7, C.rim);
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
        inked(ops, `M${q(-134, -20)}C${q(-136, 12 - up)} ${q(-88, -10 - up)} ${q(-46, -up)}C${q(-24, 6 - up)} ${q(24, 6 - up)} ${q(46, -up)}C${q(86, -10 - up)} ${q(124, 12 - up)} ${q(118, -22)}C${q(92, -22)} ${q(70, -8)} ${q(46, 6)}Q${q(0, 30)} ${q(-48, 6)}C${q(-74, -10)} ${q(-102, -20)} ${q(-134, -20)}Z`, C.c0, { part: "hood" }, 7, C.rim);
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
  const { inked, stitch, unit, go, poly, line, seg, frame, body, nape, round, arc, trunkCloth, sleeves, creases, cuff, laidHood } = S;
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
    raincoat: { z: Z.coat, g: 8, colors: COLORS.raincoat, ...meta("raincoat"),
      ...sleeves(8, 0.86, (ops, a, C) => {
        creases(ops, a, C.c1, 110);
        cuff(ops, a, C.c0, 14, 1.6);
        if (!a.far) stitch(ops, line([go(a.S, unit(a.S, a.E), 22, a.ra * 0.3), go(a.E, unit(a.S, a.E), 0, a.rb * 0.3), go(a.e, unit(a.E, a.e), -16, a.rc * 0.3)]), C.c1, 3.2, 96);
      }),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const g = 8, h = -T.B.thigh * 0.1, { d, R } = body(T, g, h), { at, tor } = T, S = skirt(T, g);
        /* The near leg's lines go under the skirt with the leg. */
        inked(ops, d + nape(T, g - 1) + S.d, C.c0, { part: "coat" }, 8, C.rim);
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
        const hd = laidHood(T, g);
        inked(ops, blob(hd.shape, 0.8), C.c0, { part: "hood" }, 7, C.rim);
        stitch(ops, curve(hd.opening), C.c1, 4.4, 56);
        /* The collar, under the chin, and an end of the drawstring. */
        const col = curve(arc(T, 55, 150, 95)); stitch(ops, col, LINE, 25 * T.hs, 60); stitch(ops, col, C.c0, 17 * T.hs, 60);
        const k = round(T, 100, 97), str = `M${pt(k)}Q${pt([k[0] + 7, k[1] + 14])} ${pt([k[0] + 3, k[1] + 28])}`;
        stitch(ops, str, LINE, 8, 90, { clip: "trunk" }); stitch(ops, str, C.c1, 3.8, 90, { clip: "trunk" });
        inked(ops, `M${pt([k[0] - 1, k[1] + 26])}h8v11h-8Z`, C.c1, { min: 90, clip: "trunk" }, 4);
      }); },
    },
  });
}

/* ---- Rubber boots, rain trousers, and the poncho, from the front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, run, shear, fuzz, tuck, neck, girth, legsCut, tallBoots, reach, within } = F;
  Object.assign(WEAR3, {
    wellingtons: { colors: COLORS.wellingtons, ...meta("wellingtons"),
      leg(ops, J, C) { within(ops, J, () => { for (const b of tallBoots(ops, J, { tall: 0.52, wide: 6 })) {
        const { X, rx, back, toe, top, u, rt, len } = b;
        inked(ops, b.d, C.c0, { part: "boot" }, 8, C.rim);
        /* The moulded sole, standing a little proud, with its tread's line. */
        inked(ops, `M${pt([X(-back - 2), -14])}L${pt([X(toe), -14])}Q${pt([X(toe + 9), -10])} ${pt([X(toe + 2), 0])}L${pt([X(-back + 1), 0])}Q${pt([X(-back - 7), -4])} ${pt([X(-back - 2), -14])}Z`, C.c1, { part: "sole" }, 7, C.rim);
        stitch(ops, `M${pt([X(-back + 3), -6])}L${pt([X(toe - 2), -6])}`, C.c0, 3, 120);
        stitch(ops, `M${pt([X(rx * 0.56), -16])}Q${pt([X(rx * 0.55), -27])} ${pt([X(rx * 0.95), -31])}`, C.c1, 4.4, 80);
        /* The rubber's shade down one side of the shaft. */
        stitch(ops, `M${pt(off(top, u, 16, -rt * 0.5))}L${pt(off(top, u, len - 8, -rt * 0.42))}`, lo(C.c0), 7, 100);
        /* The ridge round the top. */
        inked(ops, tube(off(top, u, -2, 0), rt + 3, off(top, u, 11, 0), rt + 2.5), C.c0, { part: "ridge" }, 7, C.rim);
        stitch(ops, `M${pt(off(top, u, 5, rt))}Q${pt(off(top, u, 11, 0))} ${pt(off(top, u, 5, -rt))}`, C.c1, 4, 60);
      } }); },
    },
    raintrousers: { colors: COLORS.raintrousers, ...meta("raintrousers"),
      leg(ops, J, C) { within(ops, J, () => { const { d, legs, R, crotch, waist, band } = legsCut(ops, J, { to: 0.8, g: 10, loose: 8 }), { P } = R;
        inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          /* The loose cloth falls in long creases, and is gathered in at the ankle. */
          stitch(ops, `M${pt(off(L.K, L.u, -16, L.dir * L.b * 0.7))}Q${pt(off(L.K, L.u, 3, 0))} ${pt(off(L.K, L.u, -2, -L.dir * L.b * 0.5))}M${pt(off(L.K, L.u, 8, L.dir * L.b * 0.5))}L${pt(off(L.K, L.u, 15, 0))}`, C.c1, 4, 90);
          const e0 = off(L.e, L.u, -3, 0), e1 = off(L.e, L.u, 11, 0), r = L.c - 8;
          stitch(ops, [-0.6, -0.15, 0.35, 0.75].map((k) => `M${pt(off(L.e, L.u, -17, L.c * k))}L${pt(off(e0, L.u, 0, r * k * 0.8))}`).join(""), C.c1, 3.6, 80);
          inked(ops, tube(e0, r, e1, r - 1), C.c1, { part: "gather" }, 7, C.rim); }
        stitch(ops, curve([P(0, waist + 16), P(0.2, waist + 28), [crotch[0] + 2, waist + 42]]), C.c1, 3.2, 130);
        /* A zip pocket on the near thigh. */
        const zip = `M${pt(P(-0.7, waist + 24))}L${pt(P(-0.52, waist + 54))}`; stitch(ops, zip, C.c1, 7, 90); ops.push({ d: ball(P(-0.7, waist + 25), 4.6), fill: C.c0, stroke: LINE, w: 2.4, min: 110 });
        inked(ops, band(17), C.c1, { min: 40 }, 6, C.rim);
        /* The drawcord at the waist. */
        for (const [dx, len] of [[-7, 30], [8, 22]]) { const a = P(0, waist + 24), str = `M${pt(a)}q${dx},${len * 0.4} ${dx * 1.3},${len}`; stitch(ops, str, LINE, 8, 80); stitch(ops, str, C.c0, 3.6, 80); }
      }); },
    },
    poncho: { colors: COLORS.poncho, covers: ["trunk"], ...meta("poncho"),
      trunk(ops, T) { within(ops, T, () => { tuck(ops, T);
        /* No fur of the trunk or the upper arms stands out past it. */
        const body = ops.findIndex((p) => p.part === "trunk");
        shear(ops, null, (p) => fuzz(p) && (ops.indexOf(p) > body || !p.tone || ops.indexOf(p) < ops.findIndex((q) => q.part === "leg-far")));
        /* The sheet itself hangs to the elbows: it is drawn when both are known. */
        ops.poncho = T;
      }); },
      farfore(ops, J) { ops.elbow = J.Ef; },
      /* One sheet with a hole for the head: from both shoulders over the upper
         arms to the elbows, and down to a point at mid-thigh. The forearms
         come out from under its edges. */
      arm(ops, J, C) { const T = ops.poncho; within(ops, { ...T, En: J.En }, () => {
        const i = ops.findIndex((p) => p.part === "arm-near"), first = (part) => { const k = ops.findIndex((p, n) => n > i && p.part === part); if (k > 0) ops.splice(k, 1); };
        first("tuft"); first("hair"); shear(ops, "arm-near", (p) => p.part === "armline" || p.part === "plane");
        const n = neck(T), w = girth(T), [sx, sy] = T.sc, B = T.B, low = Math.min(-34, T.hc[1] + B.thigh * 1.15), point = [T.hc[0] + 2 + T.belly * 0.2, low + 18];
        const En = J.En, Ef = ops.elbow;
        const tn = [Math.min(En[0] - B.er - 13, sx - T.sw - 8), Math.min(point[1] - 26, En[1] + 10)], tf = [Math.max(Ef[0] + B.er + 11, sx + T.sf + 12), Math.min(point[1] - 26, Ef[1] + 10)];
        const top = [sx - T.sw * 0.5, Math.min(sy - B.trap - 8, J.Sn[1] - B.ur * 1.08 - 12)], shoulder = [Math.min(J.Sn[0] - B.ur * 1.08 - 9, sx - T.sw - 4), Math.min(sy + 4, J.Sn[1] - B.ur * 0.55)];
        const topF = [sx + T.sf * 0.6, sy - B.trap * 0.5 - 8], shoulderF = [sx + T.sf + 12, sy + 10];
        const left = [tn, [mix(tn, point, 0.5)[0] - 8, mix(tn, point, 0.5)[1] + 12], point], right = [point, [mix(point, tf, 0.5)[0] + 8, mix(point, tf, 0.5)[1] + 12], tf];
        const whole_ = `${curve([top, shoulder, tn])}${run(left)}${run(right)}${run([tf, shoulderF, topF])}Q${pt([sx + 6, sy - B.trap - 26])} ${pt(top)}Z`;
        const sheet = [];
        inked(sheet, whole_, C.c0, { part: "coat" }, 8, C.rim);
        /* Snaps along each edge, the hem's stitching, and the folds. */
        for (const [a, b] of [[tn, point], [tf, point]]) for (const k of [0.22, 0.5]) { const q = mix(a, b, k); sheet.push({ d: ball([q[0], q[1] - 3], 5), fill: C.c1, stroke: LINE, w: 2.2, min: 90 }); }
        const hem = [[tn[0] + 16, tn[1] - 6], [left[1][0] + 8, left[1][1] - 18], [point[0], point[1] - 17], [right[1][0] - 8, right[1][1] - 18], [tf[0] - 16, tf[1] - 6]];
        stitch(sheet, curve(hem), C.c1, 3.6, 110);
        stitch(sheet, `M${pt([sx - 30, T.yw - 20])}Q${pt([sx - 36, low - 36])} ${pt([point[0] - 34, point[1] - 30])}M${pt([sx + 40, T.yw - 14])}Q${pt([sx + 48, low - 36])} ${pt([point[0] + 40, point[1] - 30])}`, C.c1, 4, 90);
        const under_ = ops.findIndex((p) => p.part === "forearm-far");
        ops.splice(under_ < 0 ? i : under_, 0, ...sheet);
        /* Over the near upper arm, the same cloth: only its outer and lower edges show. */
        const m = mix(tn, left[1], 0.85);
        ops.push({ d: `${curve([top, shoulder, tn])}L${pt(m)}Q${pt([sx - T.sw * 0.3, T.yc])} ${pt([sx - T.sw * 0.3, sy + 6])}L${pt(top)}Z`, fill: C.c0, part: "flap" });
        ops.push({ d: `${curve([top, shoulder, tn])}Q${pt(mix(tn, m, 0.5).map((v, k) => v + (k ? 7 : 0)))} ${pt(m)}`, stroke: C.rim || LINE, w: 5 });
        stitch(ops, curve([[shoulder[0] + 18, shoulder[1] + 4], [tn[0] + 18, tn[1] - 8], [m[0], m[1] - 12]]), C.c1, 3.6, 110);
        /* The forearm, out from under the edge. */
        const reachOut = Math.hypot(J.Wn[0] - En[0], J.Wn[1] - En[1]) || 1, from = mix(En, J.Wn, Math.min(0.5, (B.er + 12) / reachOut));
        ops.push({ d: capsule([from[0], Math.min(from[1], -B.er * 0.98 - 1)], B.er * 0.98, [J.Wn[0], Math.min(J.Wn[1], -B.wr * 1.04 - 1)], B.wr * 1.04), fill: "fur", part: "forearm-out" });
        /* The neck's placket and two snaps. */
        const pk = [[n[0] + 6, n[1] + 14], [n[0] + 12, n[1] + 66]];
        inked(ops, capsule(pk[0], 9, pk[1], 9), C.c0, { min: 60 }, 6);
        for (const k of [0.45, 0.95]) ops.push({ d: ball(mix(pk[0], pk[1], k), 5.4), fill: C.c1, stroke: LINE, w: 2.4, min: 60 });
        /* The hood, thrown back over the shoulders. */
        const q = (x, y) => pt([n[0] + x * w * (x > 0 ? 0.8 + 0.001 * Math.min(100, T.sf) : 1), n[1] + y]), up = Math.max(80, Math.min(108, n[1] - (sy - B.trap - 36)));
        inked(ops, `M${q(-120, -14)}C${q(-126, 14 - up)} ${q(-80, -12 - up)} ${q(-40, -4 - up)}L${q(42, -4 - up)}C${q(84, -12 - up)} ${q(114, 14 - up)} ${q(108, -16)}C${q(84, -6)} ${q(60, 14)} ${q(34, 22)}Q${q(0, 34)} ${q(-36, 22)}C${q(-66, 6)} ${q(-92, -10)} ${q(-120, -14)}Z`, C.c0, { part: "hood" }, 7, C.rim);
        stitch(ops, `M${q(-100, -30)}C${q(-92, 0)} ${q(-40, 24)} ${q(0, 24)}C${q(38, 24)} ${q(84, 2)} ${q(90, -30)}`, C.c1, 6, 56);
        for (const [x, len] of [[-16, 46], [18, 36]]) { const d = `M${q(x, 22)}Q${q(x * 1.5, 22 + len * 0.5)} ${q(x * 1.2, 22 + len)}`; stitch(ops, d, LINE, 8, 90); stitch(ops, d, C.c1, 3.6, 90); }
      }); },
    },
  });
}

/* ---- And from the side. ---- */
{
  const { inked, stitch, ball, unit, go, tube, poly, run, seg, shear, fuzz, find, frame, nape, round, arc, trunkCloth, ground, cap, hull, farLeg, nearLeg, tallBoot, footOff, laidHood } = S;
  /* A rubber boot in profile. */
  function welly(ops, J, C, far) {
    const b = tallBoot(J, J.B, J.leg, J.foot, { tall: 0.52, wide: 6 }), { q, u, T0, rt, w, top } = b, shade = (c) => (far ? lo(c) : c);
    inked(ops, b.d, shade(C.c0), { part: "boot" }, 7, C.rim);
    inked(ops, poly([q(-0.82, 5), q(1.82, 5), q(1.92, 9), q(1.76, 18), q(0.4, 18), q(0.24, 14), q(-0.02, 14), q(-0.1, 18), q(-0.8, 18)]), shade(C.c1), { part: "sole" }, 5, C.rim);
    stitch(ops, `M${pt(q(1.0, 4))}Q${pt(q(0.96, -6))} ${pt(q(1.28, -10))}`, C.c1, 4.4, 80);
    if (!far) stitch(ops, seg(go(J.leg.F, u, top - 16, w * 0.4), go(J.leg.F, u, 14, w * 0.32)), lo(C.c0), 7, 100);
    inked(ops, tube(go(T0, u, -10), rt + 2.6, go(T0, u, 1), rt + 3), shade(C.c0), { part: "ridge" }, 6, C.rim);
    stitch(ops, seg(go(T0, u, -5, -rt), go(T0, u, -5, rt)), C.c1, 4, 60);
  }
  /* The loose ankle: gathers, and the elastic that holds them. */
  function gather(ops, t, C, far) {
    const { e, u, rc } = t, r = rc - 6, e0 = go(e, u, -2), e1 = go(e, u, 10);
    stitch(ops, [-0.6, -0.1, 0.4, 0.78].map((k) => seg(go(e, u, -18, rc * k), go(e0, u, 0, r * k * 0.8))).join(""), C.c1, 3.8, 80);
    inked(ops, tube(e0, r, e1, r - 1), far ? lo(C.c1) : C.c1, { part: "gather" }, 6, C.rim);
  }
  Object.assign(WEAR_SIDE, {
    wellingtons: { z: Z.legs + 0.5, colors: COLORS.wellingtons, ...meta("wellingtons"),
      far(ops, J, C) { footOff(ops, true); welly(ops, J, C, true); },
      leg(ops, J, T, C) { footOff(ops, false); welly(ops, J, C, false); },
    },
    raintrousers: { z: Z.legs, colors: COLORS.raintrousers, ...meta("raintrousers"),
      far(ops, J, C) { const t = farLeg(ops, J, C, { g: 8, to: 0.72, loose: 7 }); gather(ops, t, C, true); },
      leg(ops, J, T, C) {
        const L = J.leg, { t, R, W, band } = nearLeg(ops, J, T, C, { g: 8, to: 0.72, loose: 7 }), { u, v, e, rb } = t;
        S.kneeFold(ops, L, t);
        stitch(ops, `M${pt(go(L.K, u, -14, rb * 0.7))}Q${pt(go(L.K, u, 4, 0))} ${pt(go(L.K, u, -2, -rb * 0.55))}`, C.c1, 4, 90);
        gather(ops, t, C, false);
        const zip = seg(R.P(W - 24, 0.34), R.P(W - 50, 0.56)); stitch(ops, zip, C.c1, 7, 90); ops.push({ d: ball(R.P(W - 25, 0.35), 4.6), fill: C.c0, stroke: LINE, w: 2.4, min: 110 });
        inked(ops, band(18), C.c1, { min: 40 }, 6, C.rim);
        const a = R.P(W - 16, 0.92), str = `M${pt(a)}q7,13 3,27`; stitch(ops, str, LINE, 8, 90); stitch(ops, str, C.c0, 3.6, 90);
        S.lift(ops);
      },
    },
    poncho: { z: Z.coat, g: 12, colors: COLORS.poncho, ...meta("poncho"),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const g = 12, R = frame(T), { at, tor } = T, swing = T.gait ? 22 : 0;
        const up = [R.P(tor * 0.98, 0.3, g), R.P(tor * 0.86, 0, g + 4), R.P(tor * 0.55, 0, g + 2), R.P(tor * 0.86, 1, g), R.P(tor * 0.5, 1, g + 2)];
        const crest = [T.trunk[7][0], T.trunk[7][1] - g];
        const bk = R.P(tor * 0.08, 0, g + 8), fr = R.P(tor * 0.3, 1, g + 10), low = Math.min(-34, T.hip[1] + T.B.thigh * 1.05);
        /* The cloth hangs from the shoulders and the chest by its own weight:
           a walker's trails behind. */
        const hb = [bk[0] - 10 - swing, Math.min(-34, Math.max(low, bk[1] + 40)) - swing * 0.6], hf = [Math.max(fr[0] + 8, T.hip[0] + T.B.thigh) - swing * 0.3, Math.min(-34, Math.max(low + 6, fr[1] + 56))];
        const shape = hull([crest, ...up, bk, fr, hb, hf]);
        const wave = [0.2, 0.4, 0.6, 0.8].map((k, i) => [hb[0] + (hf[0] - hb[0]) * k, hb[1] + (hf[1] - hb[1]) * k + (i % 2 ? -1 : 11)]);
        const ring = [], n = shape.length, near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < 0.5;
        for (let i = 0; i < n; i++) { const p = shape[i], q = shape[(i + 1) % n]; ring.push(p); if (near(p, hf) && near(q, hb)) ring.push(...[...wave].reverse()); else if (near(p, hb) && near(q, hf)) ring.push(...wave); }
        inked(ops, poly(ring) + nape(T, 9), C.c0, { part: "coat" }, 8, C.rim);
        /* The open side's edge, its snaps, the hem's stitching, and two folds. */
        const e0 = R.P(tor * 0.7, 0.3, 0), e1 = [hb[0] + (hf[0] - hb[0]) * 0.34, hb[1] + (hf[1] - hb[1]) * 0.34 - 6], em = [(e0[0] + e1[0]) / 2 - 8, (e0[1] + e1[1]) / 2];
        stitch(ops, curve([e0, em, e1]), C.c1, 4, 80);
        for (const q of [em, mix(em, e1, 0.6)]) ops.push({ d: ball(q, 5), fill: C.c1, stroke: LINE, w: 2.2, min: 90 });
        stitch(ops, curve([[hb[0] + 10, hb[1] - 14], ...wave.map(([x, y]) => [x, y - 15]), [hf[0] - 10, hf[1] - 14]]), C.c1, 3.6, 110);
        stitch(ops, [0.62, 0.82].map((k) => { const a = R.P(tor * 0.5, k, 0), b = [hb[0] + (hf[0] - hb[0]) * k, hb[1] + (hf[1] - hb[1]) * k - 4]; return `M${pt(a)}Q${pt([(a[0] + b[0]) / 2 - 10, (a[1] + b[1]) / 2])} ${pt(b)}`; }).join(""), C.c1, 4, 90);
        /* The hood, lying on the back of the shoulders, and its collar. */
        const hd = laidHood(T, g);
        inked(ops, blob(hd.shape, 0.8), C.c0, { part: "hood" }, 7, C.rim);
        stitch(ops, curve(hd.opening), C.c1, 5, 56);
        const col = curve(arc(T, 55, 150, 95)); stitch(ops, col, LINE, 25 * T.hs, 60); stitch(ops, col, C.c0, 17 * T.hs, 60);
        const k = round(T, 100, 97), str = `M${pt(k)}q7,14 3,30`; stitch(ops, str, LINE, 8, 90, { clip: "trunk" }); stitch(ops, str, C.c1, 3.8, 90, { clip: "trunk" });
      }); },
      arm(ops, J, T, C) {
        /* The same sheet hangs over the near shoulder and upper arm down to a
           corner under the elbow; the forearm comes out from under its edge. */
        const i = find(ops, "arm-near"), first = (part) => { const k = ops.findIndex((p, n) => n > i && p.part === part); if (k > 0) ops.splice(k, 1); };
        first("tuft"); first("hair"); shear(ops, i, (p) => p.part === "armline");
        const g = 12, R = frame(T), { tor } = T, u = unit(J.S, J.E), r = T.B.ur + 10, re = T.B.er + 10;
        const rear = R.P(tor * 0.42, 0, g + 2), front = R.P(tor * 0.5, 1, g + 2), crest = [T.trunk[7][0], T.trunk[7][1] - g * 0.8];
        const tip = [J.E[0] + u[0] * 6, Math.min(-12, J.E[1] + re * 1.1)];
        const about = (c, rr) => [0, 1, 2, 3, 4, 5, 6, 7].map((k) => [c[0] + rr * Math.cos((k * Math.PI) / 4), Math.max(crest[1], Math.min(-10, c[1] + rr * Math.sin((k * Math.PI) / 4)))]);
        const sheet = poly(hull([crest, rear, front, tip, ...about(J.S, r), ...about(J.E, re)]));
        /* Behind the body's cloth, an outline for where it stands clear. */
        const coat = find(ops, "coat"); if (coat > 0) ops.splice(coat - 1, 0, { d: ground(sheet, 8), stroke: C.rim || LINE, w: 8 });
        ops.push({ d: ground(sheet, 8), fill: C.c0, part: "flap" });
        const edge = `M${pt(rear)}Q${pt([(rear[0] + tip[0]) / 2, (rear[1] + tip[1]) / 2 + 12])} ${pt(tip)}Q${pt([(front[0] + tip[0]) / 2 + 6, (front[1] + tip[1]) / 2 + 10])} ${pt(front)}`;
        stitch(ops, edge, C.rim || LINE, 5);
        stitch(ops, `M${pt([rear[0] + 8, rear[1] - 12])}Q${pt([(rear[0] + tip[0]) / 2 + 8, (rear[1] + tip[1]) / 2 - 2])} ${pt([tip[0], tip[1] - 14])}`, C.c1, 3.6, 100);
        /* The forearm, out from under the edge. */
        ops.push({ d: cap(mix(J.E, J.W, 0.34), T.B.er * 0.96, J.W, T.B.wr * 0.94), fill: "fur", part: "forearm-out" });
      },
    },
  });
}
