/* Field clothes: the safari shirt, cargo shorts, desert boots, and a map case. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, curve, f, pt, mix, LINE, lo, tufts } from "./shared.mjs";

export const IDS = Object.freeze(["safarishirt", "cargoshorts", "desertboots", "mapcase"]);
export const FAMILY = Object.freeze({ id: "field", name: "Field", garments: IDS });

/* The front and the side wear the same colors. */
const rim = (dark) => ({ light: LINE, dark });
const COLORS = {
  safarishirt: { name: "Khaki", c0: "#c9b27c", c1: "#7a5a32", rim: rim("#c9b27c") },
  cargoshorts: { name: "Khaki", c0: "#958561", c1: "#584a2e", c2: "#e6d9b4", rim: rim("#c2b08a") },
  desertboots: { name: "Sand", c0: "#b48a55", c1: "#e0c48e", c2: "#5a3d22", rim: rim("#d7b07c") },
  mapcase: { name: "Tan", c0: "#96622f", c1: "#5e3c1e", c2: "#d1a93c", rim: rim("#cf9a62") },
};
const way = (name, c0, c1, c2, dark) => ({ name, c0, c1, ...(c2 ? { c2 } : {}), rim: rim(dark) });
const WAYS = {
  safarishirt: [way("Bone", "#e4dac2", "#8c7650", null, "#e4dac2"), way("Sage", "#97a882", "#53603f", null, "#97a882"), way("Sky", "#93b0c4", "#46606f", null, "#93b0c4")],
  cargoshorts: [way("Olive", "#6b7340", "#3f4522", "#e6d9b4", "#9fa86e"), way("Rust", "#a35a33", "#5f3019", "#efd9b0", "#d68f68"), way("Navy", "#44597e", "#2b3952", "#e6d9b4", "#8399c0")],
  desertboots: [way("Brown", "#7d5332", "#cfae79", "#2e1c0f", "#bd8e67"), way("Grey", "#827c72", "#d6c9ac", "#35322d", "#b3ada3"), way("Black", "#35353a", "#a9916a", "#0f0f11", "#8b8b94")],
  mapcase: [way("Brown", "#6b4224", "#3f2614", "#d1a93c", "#b98a66"), way("Black", "#38383d", "#222226", "#c9ccd2", "#8b8b94"), way("Olive", "#66703f", "#414926", "#d1a93c", "#9aa56a")],
};

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, unit, off, poly, run, shear, frame, neck, girth, under, within } = F;
  const rect = (c, w, h) => `M${pt([c[0] - w / 2, c[1] - h / 2])}h${f(w)}v${f(h)}h${f(-w)}Z`;
  /* Take out the first tuft and the first hair drawn after the part named: the
     upper arm's, which a short sleeve covers; the forearm keeps its own. */
  const shorn = (ops, part) => { for (const what of ["tuft", "hair"]) { const a = ops.findIndex((p) => p.part === part), i = ops.findIndex((p, k) => k > a && p.part === what); if (a >= 0 && i >= 0) ops.splice(i, 1); } };
  /* The sleeve's cloth: round at the shoulder, cut straight at the roll. */
  const half = (S, e, ra, rb) => { const v = unit(S, e); return `M${pt(off(S, v, 0, ra))}L${pt(off(S, v, 0, -ra))}L${pt(off(e, v, 0, -rb))}L${pt(off(e, v, 0, rb))}Z${ball(S, ra)}`; };
  /* A short sleeve, rolled above the elbow and held by a buttoned tab. */
  function roll(ops, E, v, r, C, tab, shade) {
    const band = (a, b, ra, rb) => `M${pt(off(E, v, a, ra))}L${pt(off(E, v, a, -ra))}L${pt(off(E, v, b, -rb))}L${pt(off(E, v, b, rb))}Z`;
    inked(ops, band(-17, 2, r + 2, r + 1), shade ? lo(C.c0) : C.c0, { part: "roll" }, 7, C.rim);
    stitch(ops, `M${pt(off(E, v, -8, r))}Q${pt(off(E, v, -4, 0))} ${pt(off(E, v, -8, -r))}`, lo(lo(C.c0)), 2.6, 110);
    if (tab) { inked(ops, `M${pt(off(E, v, -34, -5))}L${pt(off(E, v, -34, 5))}L${pt(off(E, v, -4, 6))}L${pt(off(E, v, -4, -6))}Z`, lo(C.c0), { min: 90 }, 4.5); ops.push({ d: ball(off(E, v, -10, 0), 3.8), fill: C.c1, stroke: LINE, w: 1.6, min: 90 }); }
  }
  Object.assign(WEAR3, {
    safarishirt: { name: "Safari shirt", slot: "top", ways: WAYS.safarishirt, colors: COLORS.safarishirt, covers: ["trunk"],
      far(ops, J, C) { shorn(ops, "arm-far"); const v = unit(J.Sf, J.Ef), e = mix(J.Sf, J.Ef, 0.74), r = J.B.ur * 0.92 + 5;
        inked(ops, half(J.Sf, e, r, J.B.er * 0.92 + 5), lo(C.c0), { part: "sleeve" }, 7, C.rim); roll(ops, e, v, J.B.er * 0.92 + 5, C, false, true); },
      arm(ops, J, C) { shorn(ops, "arm-near"); const v = unit(J.Sn, J.En), e = mix(J.Sn, J.En, 0.7), ra = J.B.ur * 1.08 + 5, rb = J.B.ur * 0.3 + J.B.er * 0.73 + 5;
        /* The fur below the roll, broken at its edge as the arm's is. */
        tufts(ops, J.Sn, J.B.ur * 1.08, J.En, J.B.er, 1, [0.9], 15);
        inked(ops, half(J.Sn, e, ra, rb), C.c0, { part: "sleeve" }, 0);
        /* Set in: the outline runs round the outer side, the seam closes the body's. */
        const top = off(J.Sn, v, -ra * 0.9, -ra * 0.44), pit = off(J.Sn, v, ra * 0.3, -ra * 0.97), hollow = mix(mix(top, pit, 0.5), J.Sn, 0.3);
        ops.push({ d: `M${pt(top)}A${f(ra)},${f(ra)} 0 0,0 ${pt(off(J.Sn, v, 0, ra))}L${pt(off(e, v, 0, rb))}L${pt(off(e, v, 0, -rb))}L${pt(pit)}`, stroke: C.rim || LINE, w: 4.4 });
        ops.push({ d: `M${pt(top)}Q${pt(hollow)} ${pt(pit)}`, stroke: LINE, w: 4, min: 80 });
        stitch(ops, `M${pt(off(J.Sn, v, 2, ra * 0.25))}L${pt(off(e, v, -20, rb * 0.25))}`, lo(C.c0), 3, 110);
        roll(ops, e, v, rb, C, true); },
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] - 6, dark = lo(C.c0), n = neck(T), w = girth(T);
        /* The throat's small V ends just under the chin, above the first button. */
        const chin = T.headC[1] + 74 * T.hs, v = Math.max(n[1] + 20, chin + 24), cx = F.mid(v);
        inked(ops, F.shell(4, y1, 9), C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 30, 2))}${run([P(1, T.yc + 30, 2), P(1, T.yw, 2), P(1, y1 - 12, 2)])}L${pt(P(0.58, y1 + 3))}${run([P(0.58, y1 + 3), P(0.72, T.yw), P(1, T.yc + 30, 2)])}Z`, fill: dark, min: 96 });
        /* The open collar: the chest's fur, and a point of the collar to each side. */
        const gap = 20 * w, lip = v - 30;
        ops.push({ d: `M${pt([cx - gap, lip])}L${pt([cx + gap, lip])}L${pt([cx, v])}Z`, fill: "fur" });
        stitch(ops, `M${pt([cx - gap, lip])}L${pt([cx, v])}L${pt([cx + gap, lip])}`, LINE, 4, 40);
        /* The placket and its buttons. */
        stitch(ops, curve([[F.mid(v), v], [F.mid((v + y1) / 2), (v + y1) / 2], [F.mid(y1), y1 + 7]]), LINE, 3.4, 80);
        stitch(ops, curve([[F.mid(v) + 11, v - 6], [F.mid((v + y1) / 2) + 11, (v + y1) / 2], [F.mid(y1) + 11, y1 + 6]]), dark, 2.4, 140);
        for (let i = 0; i < 3; i++) { const y = v + 14 + ((y1 - v - 24) * i) / 2; ops.push({ d: ball([F.mid(y) + 5, y], 4.2), fill: C.c1, stroke: LINE, w: 1.6, min: 110 }); }
        /* Two chest pockets, each with a box pleat and a buttoned flap. */
        for (const [u0, u1] of [[-0.74, -0.24], [0.28, 0.74]]) { const a = T.yc + 4, b = a + 52, um = (u0 + u1) / 2;
          inked(ops, poly([P(u0, a + 8), P(u1, a + 8), P(u1, b), P(um, b + 4), P(u0, b)]), C.c0, { min: 80 }, 6);
          stitch(ops, `M${pt(P(um - 0.06, a + 14))}L${pt(P(um - 0.06, b))}M${pt(P(um + 0.06, a + 14))}L${pt(P(um + 0.06, b))}`, dark, 3, 96);
          inked(ops, poly([P(u0 * 1.02, a), P(u1 * 1.02, a), P(u1, a + 13), P(um, a + 20), P(u0, a + 13)]), C.c0, { min: 64 }, 6);
          ops.push({ d: ball(P(um, a + 12), 3.8), fill: C.c1, min: 110 }); }
        /* The collar's two points, over the pockets. */
        for (const s of [-1, 1]) inked(ops, `M${pt([cx + s * gap, lip - 8])}Q${pt([cx + s * 48 * w, lip - 8])} ${pt([cx + s * 62 * w, lip + 4])}L${pt([cx + s * 40 * w, v + 12])}L${pt([cx + s * 4, v])}Z`, C.c0, { min: 40 }, 7);
      },
    },
    cargoshorts: { name: "Cargo shorts", slot: "legs", ways: WAYS.cargoshorts, colors: COLORS.cargoshorts,
      leg(ops, J, C) { const B = J.B, F = frame(J, J.topped), { P } = F, waist = J.hc[1] - 26 + Math.min(10, Math.max(0, J.belly) * 0.2), dark = lo(C.c0), crotch = [J.hc[0] + 4, Math.min(-34, J.hc[1] + B.thigh * 0.62)];
        shear(ops, "leg-near", (p) => p.part === "tuft"); shear(ops, "trunk", (p) => p.part === "tuft" || p.part === "hair");
        const legs = [[J.Hn, J.Kn, B.thigh * 1.06, B.thigh * 0.9, -1], [J.Hf, J.Kf, B.thigh, B.thigh * 0.84, 1]].map(([H, K, a, b, dir]) => {
          const e = mix(H, K, 0.86), u = unit(H, K), r = a + (b - a) * 0.86 + 7, n = u[1] * dir >= 0 ? [u[1], -u[0]] : [-u[1], u[0]], o = [n[0] * dir * Math.sign(u[1] || 1), n[1] * dir * Math.sign(u[1] || 1)], out = o[0] * dir < 0 ? [-o[0], -o[1]] : o;
          const at = (k) => [e[0] + out[0] * r * k, Math.min(-18, e[1] + out[1] * r * k)];
          return { H, K, e, u, r, dir, out, eo: at(1), ei: at(-0.9), a: a + 6, hip: [P(dir, J.hc[1] - 8, 6)[0], Math.max(J.hc[1] - 8, waist + 12)] }; });
        const [n, f2] = legs, top = [P(-1, waist - 8, 6), P(1, waist - 8, 6)];
        const d = `M${pt(top[0])}${run([top[0], n.hip, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 7])} ${pt(n.ei)}${run([n.ei, mix(n.ei, crotch, 0.5), crotch])}${run([crotch, mix(f2.ei, crotch, 0.5), f2.ei])}Q${pt([(f2.eo[0] + f2.ei[0]) / 2, (f2.eo[1] + f2.ei[1]) / 2 + 7])} ${pt(f2.eo)}${run([f2.eo, f2.hip, top[1]])}Q${pt(P(0, waist + 14))} ${pt(top[0])}Z`;
        inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          /* The hem's stitching, and a bellows pocket on the thigh. */
          stitch(ops, `M${pt(mix(L.eo, L.hip, 0.14))}L${pt(mix(L.ei, crotch, 0.14))}`, dark, 3.4, 90);
          const c = mix(L.H, L.e, 0.58), x = c[0] + L.dir * L.r * 0.34, y = Math.min(c[1], -40), w = Math.max(24, B.thigh * 0.82), h = w * 0.92;
          inked(ops, rect([x, y + 3], w, h), C.c0, { min: 64 }, 6);
          stitch(ops, `M${pt([x, y - h * 0.2])}V${f(y + h * 0.5)}`, dark, 3, 110);
          inked(ops, `M${pt([x - w / 2 - 2, y - h / 2 - 2])}h${f(w + 4)}v${f(h * 0.3)}l${f(-(w + 4) / 2)},6l${f(-(w + 4) / 2)},-6Z`, dark, { min: 80 }, 5);
          ops.push({ d: ball([x, y - h * 0.22], 3.6), fill: C.c2, stroke: LINE, w: 1.6, min: 110 });
        }
        stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 30])}`, C.c1, 3.4, 96);
        /* The waistband, and the drawcord's two ends. */
        inked(ops, `M${pt(P(-1, waist - 8, 6))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 6))}L${pt(P(1, waist + 7, 7))}Q${pt(P(0, waist + 31))} ${pt(P(-1, waist + 7, 7))}Z`, dark, { min: 40 }, 5.5);
        const m = P(0.03, waist + 20);
        /* On a squat figure the cord is short, so that it does not hang past the crotch. */
        const k = Math.max(0.4, Math.min(1, (-J.hc[1] - 40) / 80));
        for (const [dx, len, sway] of [[-7, 34 * k, -8 * k], [7, 26 * k, 9 * k]]) { const cord = `M${pt([m[0] + dx * 0.4, m[1]])}Q${pt([m[0] + dx + sway, m[1] + len * 0.4])} ${pt([m[0] + dx + sway * 0.6, m[1] + len])}`;
          stitch(ops, cord, LINE, 8, 56); stitch(ops, cord, C.c2, 4, 56); ops.push({ d: ball([m[0] + dx + sway * 0.6, m[1] + len], 4.4), fill: C.c2, stroke: LINE, w: 2, min: 90 }); }
      },
    },
    desertboots: { name: "Desert boots", slot: "feet", ways: WAYS.desertboots, colors: COLORS.desertboots,
      leg(ops, J, C) { within(ops, J, () => {
        const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
        shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
        for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.8; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, [Ft[0], Math.min(Ft[1], -r - 8)], r) }; }
        const long = J.K.long || 1;
        for (const [x, dir] of [[J.Ff[0] + 4, 1], [J.Fn[0] - 2, -1]]) {
          const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.28, X = (v) => x + v * dir;
          const r = J.B.shin * 0.9 + 4, top = -39, tx = x - dir * 2;
          const up = `M${pt([tx - r * dir, top])}Q${pt([tx, top + 7])} ${pt([tx + r * dir, top])}C${pt([tx + r * dir, -30])} ${pt([X(rx * 0.7), -30])} ${pt([X(rx * 0.9), -28])}C${pt([X(toe + 4), -26])} ${pt([X(toe + 4), -14])} ${pt([X(toe - 2), -10])}L${pt([X(-back + 6), -10])}C${pt([X(-back - 7), -12])} ${pt([X(-back - 4), -23])} ${pt([X(-back + 5), -23])}Q${pt([X(-rx * 0.8), -23])} ${pt([X(-rx * 0.68), -21])}Q${pt([X(-rx * 0.72), -29])} ${pt([X(-rx * 0.6), -29])}Q${pt([tx - (r + 2) * dir, -31])} ${pt([tx - r * dir, top])}Z`;
          inked(ops, up, C.c0, { part: "boot" }, 8, C.rim);
          stitch(ops, `M${pt([X(-rx * 0.68), -22])}Q${pt([X(-rx * 0.56), -18])} ${pt([X(-rx * 0.56), -12])}`, LINE, 4, 70);
          /* The vamp's seam, and the quarter with its two eyelets. */
          stitch(ops, `M${pt([X(rx * 0.95), -11])}Q${pt([X(rx * 0.55), -30])} ${pt([tx + r * 0.1 * dir, top + 6])}`, C.c2, 3.2, 90);
          for (const [ex, ey] of [[X(rx * 0.14), -28], [X(rx * 0.4), -23]]) { stitch(ops, `M${pt([ex, ey])}l${f(-12 * dir)},-3`, C.c2, 3.4, 64); ops.push({ d: ball([ex, ey], 2.8), fill: C.c1, stroke: C.c2, w: 1.6, min: 110 }); }
          /* The crepe sole: a thick pale slab with a ridged edge. */
          inked(ops, `M${pt([X(-back - 1), -12])}L${pt([X(toe + 1), -12])}Q${pt([X(toe + 7), -4])} ${pt([X(toe - 4), 0])}L${pt([X(-back + 3), 0])}Q${pt([X(-back - 6), -4])} ${pt([X(-back - 1), -12])}Z`, C.c1, { part: "sole" }, 8, C.rim);
          let ridge = ""; for (let v = -back + 7; v < toe - 3; v += 9) ridge += `M${pt([X(v), -3])}l${f(2 * dir)},-4`;
          stitch(ops, ridge, C.c2, 2, 130);
        }
      }); },
    },
    mapcase: { name: "Map case", slot: "across", ways: WAYS.mapcase, colors: COLORS.mapcase,
      trunk(ops, T, C) { const F = frame(T, T.topped), { P } = F, c = P(-0.5, T.hc[1] - 30), w = Math.max(52, Math.min(70, T.sw * 0.6)), h = w * 0.74;
        const up = [c[0] - w * 0.3, c[1] - h * 0.45], q = (x, y) => [c[0] + x * w + y * h * 0.1, c[1] + y * h - x * w * 0.1];
        const strap = curve([P(0.78, T.sc[1] + 6, 2), P(0.24, T.yc + 24), up]) + `M${pt(q(0.3, -0.45))}Q${pt(P(0.62, T.yw))} ${pt(P(1, T.yw - 30, 2))}`;
        stitch(ops, strap, LINE, 17, 40, { clip: "trunk" }); stitch(ops, strap, C.c1, 10, 40, { clip: "trunk" });
        inked(ops, `M${pt(q(-0.5, -0.45))}L${pt(q(0.5, -0.45))}L${pt(q(0.5, 0.42))}Q${pt(q(0.5, 0.54))} ${pt(q(0.38, 0.54))}L${pt(q(-0.38, 0.54))}Q${pt(q(-0.5, 0.54))} ${pt(q(-0.5, 0.42))}Z`, C.c0, { part: "case" }, 8, C.rim);
        inked(ops, `M${pt(q(-0.53, -0.5))}L${pt(q(0.53, -0.5))}L${pt(q(0.53, -0.02))}Q${pt(q(0, 0.2))} ${pt(q(-0.53, -0.02))}Z`, C.c0, { min: 40 }, 6);
        stitch(ops, `M${pt(q(-0.43, -0.4))}L${pt(q(-0.43, -0.06))}Q${pt(q(0, 0.1))} ${pt(q(0.43, -0.06))}L${pt(q(0.43, -0.4))}`, lo(lo(C.c0)), 2.2, 130);
        inked(ops, `M${pt(q(-0.08, -0.04))}L${pt(q(0.08, -0.04))}L${pt(q(0.08, 0.24))}L${pt(q(-0.08, 0.24))}Z`, C.c1, { min: 90 }, 4);
        ops.push({ d: ball(q(0, 0.14), 4.6), fill: C.c2, stroke: LINE, w: 2, min: 64 });
      },
    },
  });
}

/* ---- From the side. ---- */
{
  const { dk, inked, stitch, ball, unit, go, tube, poly, run, seg, shear, fuzz, find, frame, body, nape, round, arc, lift, trunkCloth, turn, add } = S;
  const shorn = (ops, part, whats) => { for (const what of whats) { const a = find(ops, part), i = ops.findIndex((p, k) => k > a && p.part === what); if (a >= 0 && i >= 0) ops.splice(i, 1); } };
  /* A short sleeve from the shoulder, rolled above the elbow. */
  function short(ops, A, ra, rb, C, c0, tab) {
    const e = mix(A.S, A.E, 0.7), v = unit(A.S, A.E);
    inked(ops, ball(A.S, ra) + tube(A.S, ra, e, rb), c0, { part: "sleeve" }, 7, C.rim);
    inked(ops, tube(go(e, v, -15), rb + 2, go(e, v, 3), rb + 1), c0, { part: "roll" }, 7, C.rim);
    stitch(ops, seg(go(e, v, -6, -rb), go(e, v, -6, rb)), dk(C.c0), 2.6, 110);
    if (tab) { inked(ops, poly([go(e, v, -33, -5), go(e, v, -33, 5), go(e, v, -3, 6), go(e, v, -3, -6)]), lo(C.c0), { min: 90 }, 4.5); ops.push({ d: ball(go(e, v, -9, 0), 3.8), fill: C.c1, stroke: LINE, w: 1.6, min: 90 }); }
  }
  /* A desert boot in profile: low, over the foot, on a thick crepe sole. */
  function boot(ops, B, L, r, C, far) {
    const q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); };
    const u = unit(L.F, L.K), w = B.shin * 0.64 + 3.5, c0 = far ? lo(C.c0) : C.c0;
    inked(ops, `M${pt(go(L.F, u, 17, -w))}Q${pt(go(L.F, u, 12, 0))} ${pt(go(L.F, u, 17, w))}L${pt(q(-0.76, 0))}Q${pt(q(-0.82, 9))} ${pt(q(-0.66, 11))}L${pt(q(1.66, 11))}Q${pt(q(1.92, 3))} ${pt(q(1.46, -4))}Q${pt(q(0.9, -8))} ${pt(q(0.55, -12))}Z`, c0, { part: "boot" }, 7, C.rim);
    inked(ops, poly([q(-0.8, 8), q(1.8, 9), q(1.84, 14), q(1.66, 18), q(-0.72, 18), q(-0.84, 13)]), far ? lo(C.c1) : C.c1, { part: "sole" }, 5, C.rim);
    if (far) return;
    stitch(ops, `M${pt(q(1.18, 9))}Q${pt(q(0.82, -6))} ${pt(go(L.F, u, 11, -w * 0.5))}`, C.c2, 3.2, 90);
    for (const [x, y] of [[0.34, -8], [0.64, -5]]) { stitch(ops, seg(q(x, y), q(x - 0.3, y - 5)), C.c2, 3.4, 64); ops.push({ d: ball(q(x, y), 2.8), fill: C.c1, stroke: C.c2, w: 1.6, min: 110 }); }
    let ridge = ""; for (let x = -0.55; x < 1.7; x += 0.28) ridge += seg(q(x, 16), q(x + 0.07, 12));
    stitch(ops, ridge, C.c2, 2, 130);
  }
  /* A leg of the shorts: the thigh, cut off above the knee. */
  function short_leg(J, L) {
    const t = J.thick, e = mix(L.H, L.K, 0.84), u = unit(L.H, L.K), ra = t[0] + 5, re = t[0] + (t[1] - t[0]) * 0.84 + 6;
    /* A hip low in a deep crouch: the thigh's round keeps its outline above the ground. */
    const H = [L.H[0], Math.min(L.H[1], -ra - 5.5)];
    return { e, u, ra, re, thigh: ball(H, ra) + tube(H, ra, e, re) };
  }
  Object.assign(WEAR_SIDE, {
    safarishirt: { z: Z.knit, g: 4, colors: COLORS.safarishirt,
      far(ops, J, C) { shorn(ops, "arm-far", ["hair"]); short(ops, J.arm, J.B.ur * 0.9 + 4, J.B.er * 0.88 + 4, C, lo(C.c0), false); },
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const { d, R, bv, fv } = body(T, 4, -T.B.thigh * 0.04), { at, tor } = T, dark = lo(C.c0), h = -T.B.thigh * 0.04;
        inked(ops, d + nape(T, 3), C.c0, { part: "coat" }, 8, C.rim);
        stitch(ops, curve([at(h + 10, bv + 3), at(h + 5, (bv + fv) / 2), at(h + 10, fv - 3)]), dark, 3, 130);
        /* The placket and its buttons. From the side the collar hides the throat,
           and nothing of the body shows between the shirt's front and the arm. */
        stitch(ops, curve([tor * 0.62, tor * 0.42, tor * 0.2, h + 3].map((u) => at(u, R.fore(u) - 11))), LINE, 3.2, 90);
        for (let i = 0; i < 3; i++) { const u = tor * 0.56 - ((tor * 0.56 - h - 18) * i) / 2; ops.push({ d: ball(at(u, R.fore(u) - 4), 4), fill: C.c1, stroke: LINE, w: 1.6, min: 110 }); }
        /* A chest pocket with its box pleat and flap. */
        inked(ops, poly([R.P(tor * 0.62, 0.52), R.P(tor * 0.62, 0.84), R.P(tor * 0.36, 0.84), R.P(tor * 0.33, 0.68), R.P(tor * 0.36, 0.52)]), C.c0, { min: 80 }, 5.5);
        stitch(ops, seg(R.P(tor * 0.56, 0.68), R.P(tor * 0.37, 0.68)), dark, 4, 96);
        inked(ops, poly([R.P(tor * 0.67, 0.5), R.P(tor * 0.67, 0.86), R.P(tor * 0.59, 0.86), R.P(tor * 0.55, 0.68), R.P(tor * 0.59, 0.5)]), C.c0, { min: 64 }, 5.5);
        ops.push({ d: ball(R.P(tor * 0.595, 0.68), 3.6), fill: C.c1, min: 110 });
        /* The collar's point. */
        inked(ops, `${curve(arc(T, 56, 146, 84))}${run([round(T, 146, 84), round(T, 134, 98), round(T, 112, 98), round(T, 94, 97), round(T, 68, 113), round(T, 56, 84)])}Z`, C.c0, { min: 40, part: "collar" }, 6);
      }); },
      arm(ops, J, T, C) { shorn(ops, "arm-near", ["tuft", "hair"]); shear(ops, find(ops, "arm-near"), (p) => p.part === "armline");
        const ra = T.B.ur + 4, rb = T.B.er * 0.98 + 4, v = unit(J.S, J.E);
        short(ops, J, ra, rb, C, C.c0, true);
        stitch(ops, `M${pt(go(J.S, v, 0, -ra))}Q${pt(go(J.S, v, -ra * 0.6, 0))} ${pt(go(J.S, v, 0, ra))}`, LINE, 3.6, 40); },
    },
    cargoshorts: { z: Z.legs, colors: COLORS.cargoshorts,
      far(ops, J, C) { shear(ops, find(ops, "leg-far"), fuzz); const s = short_leg(J, J.leg); inked(ops, s.thigh, lo(C.c0), { part: "trouser" }, 7, C.rim); },
      leg(ops, J, T, C) {
        shear(ops, find(ops, "leg-near"), (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
        const body_ = find(ops, "trunk"), R = frame(T), L = J.leg, s = short_leg(J, L), W = T.tor * 0.3, low = -T.B.thigh * 0.34, dark = lo(C.c0);
        shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
        const seat = curve([R.P(low, 0.12, 3), R.P(0, 0, 3), R.P(W * 0.5, 0, 1), R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 4), R.P(W * 0.5, 1, 4), R.P(0, 1, 3), R.P(low, 0.8, 2)]) + "Z";
        inked(ops, seat + s.thigh, C.c0, { part: "trouser" }, 7, C.rim);
        stitch(ops, seg(go(s.e, s.u, -8, -s.re + 2), go(s.e, s.u, -8, s.re - 2)), dark, 3.4, 90);
        /* The bellows pocket on the side of the thigh. */
        const len = Math.hypot(L.K[0] - L.H[0], L.K[1] - L.H[1]), c = go(L.H, s.u, len * 0.5, 0), h = Math.min(20, len * 0.22), w = s.ra * 0.46;
        inked(ops, poly([go(c, s.u, -h, -w), go(c, s.u, -h, w), go(c, s.u, h, w), go(c, s.u, h, -w)]), C.c0, { min: 64 }, 5);
        inked(ops, poly([go(c, s.u, -h - 6, -w - 2), go(c, s.u, -h - 6, w + 2), go(c, s.u, -h + 5, w + 2), go(c, s.u, -h + 10, 0), go(c, s.u, -h + 5, -w - 2)]), dark, { min: 80 }, 5);
        ops.push({ d: ball(go(c, s.u, -h + 3, 0), 3.6), fill: C.c2, stroke: LINE, w: 1.6, min: 110 });
        /* The waistband, and an end of the drawcord. */
        inked(ops, `${curve([R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 6)])}${run([R.P(W - 17, 1, 7), R.P(W - 22, 0.5), R.P(W - 18, 0, 1)])}Z`, dark, { min: 40 }, 5.5);
        const m = R.P(W - 11, 1, 4), cord = `M${pt(m)}Q${pt([m[0] + 13, m[1] + 8])} ${pt([m[0] + 8, m[1] + 28])}`;
        stitch(ops, cord, LINE, 8, 56); stitch(ops, cord, C.c2, 4, 56); ops.push({ d: ball([m[0] + 8, m[1] + 28], 4.4), fill: C.c2, stroke: LINE, w: 2, min: 90 });
        lift(ops);
      },
    },
    desertboots: { z: Z.feet, colors: COLORS.desertboots,
      far(ops, J, C) { const i = find(ops, "foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, true); },
      leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, false); },
    },
    mapcase: { z: Z.coat + 1, colors: COLORS.mapcase,
      leg(ops, J, T, C) { const R = frame(T), { at, tor } = T, c = R.P(tor * 0.05, 0.4), w = 50, h = 42;
        const strap = curve([at(tor * 0.98, T.cd * 0.3), R.P(tor * 0.66, 0.78, 6), R.P(tor * 0.34, 0.6, 6), [c[0] + w * 0.34, c[1] - h * 0.4]]);
        stitch(ops, strap, LINE, 16, 40); stitch(ops, strap, C.c1, 9.5, 40);
        const q = (x, y) => [c[0] + x * w, Math.min(c[1] + y * h, -8)];
        inked(ops, `M${pt(q(-0.5, -0.45))}L${pt(q(0.5, -0.45))}L${pt(q(0.5, 0.42))}Q${pt(q(0.5, 0.54))} ${pt(q(0.36, 0.54))}L${pt(q(-0.36, 0.54))}Q${pt(q(-0.5, 0.54))} ${pt(q(-0.5, 0.42))}Z`, C.c0, { part: "case" }, 8, C.rim);
        inked(ops, `M${pt(q(-0.53, -0.5))}L${pt(q(0.53, -0.5))}L${pt(q(0.53, -0.02))}Q${pt(q(0, 0.2))} ${pt(q(-0.53, -0.02))}Z`, C.c0, { min: 40 }, 6);
        inked(ops, `M${pt(q(-0.08, -0.04))}L${pt(q(0.08, -0.04))}L${pt(q(0.08, 0.24))}L${pt(q(-0.08, 0.24))}Z`, C.c1, { min: 90 }, 4);
        ops.push({ d: ball(q(0, 0.14), 4.6), fill: C.c2, stroke: LINE, w: 2, min: 64 });
      },
    },
  });
}
