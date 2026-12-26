/* Camp clothes: the field jacket, the work trousers, the lace-up boots, canvas
   gaiters, and a utility belt. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, LINE, lo } from "./shared.mjs";

export const IDS = Object.freeze(["fieldjacket", "worktrousers", "laceboots", "gaiters", "utilitybelt"]);
export const FAMILY = Object.freeze({ id: "camp", name: "Camp", garments: IDS });

/* The front and the side wear the same colors. */
const rim = (dark) => ({ light: LINE, dark });
const COLORS = {
  fieldjacket: { name: "Olive", c0: "#5f6f3a", c1: "#d1a93c", rim: rim("#93a368") },
  worktrousers: { name: "Tan", c0: "#8a6f47", c1: "#5c4729", c2: "#d1a93c", rim: rim("#b89a6c") },
  laceboots: { name: "Brown", c0: "#5a3d26", c1: "#2b1d12", c2: "#d9c79a", rim: rim("#b0855c") },
  gaiters: { name: "Khaki", c0: "#9c8a5c", c1: "#5a4326", c2: "#d1a93c", rim: rim("#c7b78c") },
  utilitybelt: { name: "Olive", c0: "#77723f", c1: "#585530", c2: "#d1a93c", rim: rim("#aaa46c") },
};
/* Three more colorways each; the first is the garment's own. */
const way = (name, c0, c1, c2, dark) => ({ name, c0, c1, ...(c2 ? { c2 } : {}), rim: rim(dark) });
const WAYS = {
  fieldjacket: [way("Sand", "#b59a63", "#6b4a2a", null, "#d3bd8c"), way("Slate", "#54697c", "#d1a93c", null, "#93a9bd"), way("Rust", "#a5512c", "#e0bc6a", null, "#d98a63")],
  worktrousers: [way("Moss", "#66703f", "#414926", "#d1a93c", "#9aa56a"), way("Grey", "#75777c", "#4a4c51", "#d1a93c", "#a8abb1"), way("Navy", "#44597e", "#2b3952", "#d1a93c", "#8399c0")],
  laceboots: [way("Black", "#2f2f34", "#18181b", "#c9ccd2", "#8b8b94"), way("Tan", "#9a6a3a", "#4a2f18", "#ead9ad", "#cf9d68"), way("Oxblood", "#6e2f2a", "#2e1311", "#d9c79a", "#bd736c")],
  gaiters: [way("Olive", "#66703f", "#2f3319", "#d1a93c", "#9aa56a"), way("Black", "#38383d", "#111113", "#c9ccd2", "#8b8b94"), way("Sand", "#c2a773", "#6b4a2a", "#8a6a2a", "#dcc79c")],
  utilitybelt: [way("Black", "#38383d", "#222226", "#c9ccd2", "#8b8b94"), way("Tan", "#a87c48", "#80592e", "#e8cf88", "#cfa56f"), way("Slate", "#54697c", "#3c4d5d", "#d1a93c", "#93a9bd")],
};

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, poly, run, shear, fuzz, frame, neck, girth, sleeves, under, creases, cuff, within } = F;
  /* The way down a shin, never far from upright, so that a hem lies level on a leg bowed flat. */
  const downward = (a, b) => { const u = unit(a, b), x = Math.max(-0.4, Math.min(0.4, u[0])); return [x, Math.sqrt(1 - x * x)]; };
  /* A foot's end of a bare leg, high enough that no fur shows under the ground line. */
  const raised = (p, r) => [p[0], Math.min(p[1], -r - 8)];
  /* Legs in cloth: one outline from the waist, down the outside of one bowed
     leg to `to` of its shin, up to the crotch, and round the other. */
  function trousersPath(J, waist, to, g) {
    const F = frame(J, J.topped), B = J.B, crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.7)];
    const legs = [[J.Hn, J.Kn, J.Fn, B.thigh * 1.06, B.thigh * 0.9, B.shin * 0.9, -1], [J.Hf, J.Kf, J.Ff, B.thigh, B.thigh * 0.84, B.shin * 0.86, 1]].map(([H, K, Ft, a, b, c, dir]) => { const m = mix(K, Ft, to), e = [Ft[0] + Math.max(-7, Math.min(7, m[0] - Ft[0])), m[1]], u = downward(K, e), re = b + (c - b) * to + g, side = (p, v, r) => [p[0] + Math.abs(v[1]) * r, Math.min(-19, p[1] - v[0] * r * (v[1] < 0 ? -1 : 1))];
      const uk = unit(H, Ft), out = side(K, uk, dir * (b + g)), inn = side(K, uk, -dir * (b + g) * 0.8), eo = side(e, u, dir * re), ei = side(e, u, -dir * re);
      return { H, K, e, a: a + g, b: b + g, c: re, dir, out, inn, eo, ei, hip: [F.P(dir, J.hc[1] - 6, g)[0], Math.max(J.hc[1] - 6, waist + 12)] }; });
    const [n, f2] = legs, top = [F.P(-1, waist - 8, g), F.P(1, waist - 8, g)];
    const d = `M${pt(top[0])}${run([top[0], n.hip, n.out, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 6])} ${pt(n.ei)}${run([n.ei, n.inn, crotch])}${run([crotch, f2.inn, f2.ei])}Q${pt([(f2.eo[0] + f2.ei[0]) / 2, (f2.eo[1] + f2.ei[1]) / 2 + 6])} ${pt(f2.eo)}${run([f2.eo, f2.out, f2.hip, top[1]])}Q${pt(F.P(0, waist + 14))} ${pt(top[0])}Z`;
    return { d, legs, F, crotch };
  }
  Object.assign(WEAR3, {
    fieldjacket: { name: "Field jacket", slot: "over", ways: WAYS.fieldjacket, colors: COLORS.fieldjacket, covers: ["trunk"], closed: true,
      ...sleeves(6, 0.82, (ops, a, C) => {
        /* The elbow's patch, seen from its front edge. */
        { const v = unit(a.S, a.E), u = unit(a.E, a.e), o = a.far ? -1 : 1, from = off(a.E, v, -30, o * a.rb * 0.96), to = off(a.E, u, 30, o * (a.rb + a.rc) * 0.48);
          inked(ops, `M${pt(from)}Q${pt(off(a.E, u, -2, o * a.rb * 1.16))} ${pt(to)}Q${pt(off(a.E, u, 2, o * a.rb * 0.02))} ${pt(from)}Z`, a.far ? lo(lo(C.c0)) : lo(C.c0), { min: 80 }, 5);
          stitch(ops, `M${pt(off(a.E, v, -17, o * a.rb * 0.8))}Q${pt(off(a.E, u, 0, o * a.rb * 0.22))} ${pt(off(a.E, u, 18, o * a.rb * 0.74))}`, a.far ? C.c0 : lo(lo(C.c0)), 2.6, 150); }
        /* On a sharply bent far arm a fold would run out past the sleeve. */
        const bent = (() => { const v = unit(a.S, a.E), u = unit(a.E, a.e); return v[0] * u[0] + v[1] * u[1] < 0.3; })();
        if (a.far && !bent) creases(ops, a, lo(lo(C.c0))); const { u, s } = cuff(ops, a, C.c0, 14); if (!a.far) { const m = off(a.e, u, -7, 0); inked(ops, poly([off(m, u, -5, -3), off(m, u, -5, a.rc + 2), off(m, u, 5, a.rc + 2), off(m, u, 5, -3)]), lo(C.c0), { min: 120 }, 4); ops.push({ d: ball(off(m, u, 0, 3), 3.6), fill: C.c1, min: 120 }); } }),
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 8, dark = lo(lo(C.c0)), n = neck(T);
        inked(ops, F.shell(5, y1), C.c0, { part: "coat" }, 7, C.rim);
        /* The shade under the far side, and the yoke's seam. */
        ops.push({ d: `M${pt(P(1, T.yc + 26, 3))}${run([P(1, T.yc + 26, 3), P(1, T.yw, 3), P(1, y1 - 2, 3)])}L${pt(P(0.5, y1 + 3))}${run([P(0.5, y1 + 3), P(0.68, T.yw), P(1, T.yc + 26, 3)])}Z`, fill: lo(C.c0), min: 96 });
        const yy = T.yc - 6;
        stitch(ops, curve([P(-1, yy - 10, 2), P(-0.45, yy + 3), P(0, yy - 3), P(0.45, yy + 3), P(1, yy - 10, 2)]), dark, 3.4, 110);
        stitch(ops, curve([P(-0.96, y1 - 10), P(0, y1 - 2), P(0.96, y1 - 10)]), dark, 3, 140);
        /* Lower pockets: patch pockets with a flap each. */
        for (const [u0, u1] of [[-0.84, -0.22], [0.24, 0.84]]) { const a = y1 - 48, b = y1 - 8;
          inked(ops, poly([P(u0, a), P(u1, a), P(u1, b), P((u0 + u1) / 2, b + 3), P(u0, b)]), C.c0, { min: 80 }, 6);
          inked(ops, poly([P(u0 * 1.03, a - 4), P(u1 * 1.02, a - 4), P(u1, a + 9), P((u0 + u1) / 2, a + 17), P(u0, a + 9)]), lo(C.c0), { min: 80 }, 5.5);
          ops.push({ d: ball(P((u0 + u1) / 2, a + 9), 4.2), fill: C.c1, min: 110 }); }
        /* Chest pockets: a pointed flap with its snap. */
        for (const [u0, u1] of [[-0.72, -0.24], [0.26, 0.74]]) { const a = T.yc + 6;
          stitch(ops, `M${pt(P(u0, a + 10))}L${pt(P(u0, a + 42))}L${pt(P(u1, a + 42))}L${pt(P(u1, a + 10))}`, dark, 3.4, 96);
          inked(ops, poly([P(u0 * 1.02, a), P(u1 * 1.02, a), P(u1, a + 11), P((u0 + u1) / 2, a + 21), P(u0, a + 11)]), lo(C.c0), { min: 80 }, 5.5);
          ops.push({ d: ball(P((u0 + u1) / 2, a + 12), 4.2), fill: C.c1, min: 110 }); }
        /* The storm flap, with its four brass snaps. */
        const top = n[1] - 4, fl = [top, T.yc + 20, (T.yc + y1) / 2 + 10, y1 + 6];
        const edge = (dx) => fl.map((y) => [F.mid(y) + dx, y]);
        inked(ops, `M${pt(edge(-10)[0])}${run(edge(-10))}${run(edge(11).reverse())}Z`, C.c0, { min: 40 }, 6);
        stitch(ops, curve(edge(5)), dark, 2.6, 140);
        for (let i = 0; i < 4; i++) { const y = T.yc + 6 + ((y1 - 10 - T.yc - 6) * i) / 3, c = [F.mid(y) - 2, y]; ops.push({ d: ball(c, 6), fill: C.c1, stroke: LINE, w: 2.4, min: 80 }); ops.push({ d: ball(c, 2), fill: LINE, min: 160 }); }
        /* The cloth pushed by the belly. */
        stitch(ops, curve([P(-0.92, T.yw - 6), P(-0.55, T.yw + 4), P(-0.3, T.yw + 2)]) + curve([P(0.3, T.yw + 6), P(0.6, T.yw + 4), P(0.95, T.yw - 10)]), dark, 3.6, 130);
        /* A stand collar, open at the throat. */
        const w = girth(T); for (const s of [-1, 1]) inked(ops, `M${pt([n[0] + s * 66 * w, n[1] - 30])}Q${pt([n[0] + s * 44 * w, n[1] - 2])} ${pt([n[0] + s * 2, n[1] + 2])}L${pt([n[0] + s * 5, n[1] + 24])}Q${pt([n[0] + s * 56 * w, n[1] + 20])} ${pt([n[0] + s * 80 * w, n[1] - 20])}Z`, lo(C.c0), { min: 40 }, 6); for (const s of [-1, 1]) stitch(ops, `M${pt([n[0] + s * 70 * w, n[1] - 19])}Q${pt([n[0] + s * 49 * w, n[1] + 10])} ${pt([n[0] + s * 8, n[1] + 13])}`, C.c0, 2.6, 130);
      },
    },
    worktrousers: { name: "Work trousers", slot: "legs", ways: WAYS.worktrousers, colors: COLORS.worktrousers,
      leg(ops, J, C) { within(ops, J, () => { const waist = J.hc[1] - 26 + Math.min(10, Math.max(0, J.belly) * 0.2), { d, legs, F, crotch } = trousersPath(J, waist, 0.5, 6), { P } = F, dark = lo(C.c0);
        shear(ops, "leg-near", (p) => p.part === "tuft" || p.part === "plane" && !p.clip); shear(ops, "trunk", fuzz);
        /* The bare legs come out, so no knee shows past the cloth: each leaves an ankle, where it lay. */
        for (const L of legs) { const i = ops.findIndex((p) => p.part === (L.dir < 0 ? "leg-near" : "leg-far")); if (i >= 0) ops.splice(i, 1, { d: capsule(mix(L.e, [L.e[0], L.K[1]], 0.3), L.c - 8, raised(L.dir < 0 ? J.Fn : J.Ff, J.B.shin * 0.8), J.B.shin * 0.8), fill: "fur", ...(L.dir > 0 ? { tone: "far" } : {}) }); }
        inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          const u = downward(L.K, L.e);
          /* The doubled knee, stitched round; a leg that lies nearly flat has no room for it. */
          if (L.K[1] < -45) { const c = mix(L.H, L.K, 0.93), w = L.b * 0.7;
            inked(ops, blob([off(c, u, -15, -w), off(c, u, -18, w), off(c, u, 13, w * 0.86), off(c, u, 15, -w * 0.86)], 0.45), dark, { min: 80 }, 4.5);
            stitch(ops, blob([off(c, u, -10, -w * 0.72), off(c, u, -12, w * 0.72), off(c, u, 8, w * 0.6), off(c, u, 10, -w * 0.6)], 0.45), C.c1, 2.4, 160); }
          /* The hem, rolled once. */
          inked(ops, tube(off(L.e, u, -9, 0), L.c + 3.5, off(L.e, u, 4, 0), L.c + 3), dark, { min: 64 }, 5.5);
          stitch(ops, `M${pt(off(L.e, u, -3, -L.c))}L${pt(off(L.e, u, -3, L.c))}`, C.c1, 2.2, 160);
          stitch(ops, `M${pt(off(L.H, unit(L.H, L.K), 12, L.dir * L.a * 0.2))}L${pt(off(L.K, unit(L.H, L.K), -24, L.dir * L.b * 0.3))}`, C.c1, 3, 140);
        }
        /* Between the legs, the seam and the folds. */
        stitch(ops, `M${pt(crotch)}L${pt([crotch[0], waist + 30])}`, C.c1, 3.6, 96);
        stitch(ops, curve([P(0, waist + 16), P(0.2, waist + 26), [crotch[0] + 2, waist + 40]]), C.c1, 3, 130);
        for (const s of [-1, 1]) { const top = P(s * 0.46, waist + 13), end = P(s * 0.95, waist + 36);
          stitch(ops, `M${pt(top)}Q${pt(P(s * 0.62, waist + 34))} ${pt(end)}`, LINE, 3.6, 80); stitch(ops, `M${pt([top[0] + s * 7, top[1] + 1])}Q${pt([P(s * 0.66, waist + 29)[0] + s * 3, waist + 29])} ${pt([end[0], end[1] - 7])}`, C.c1, 2.4, 160);
          stitch(ops, `M${pt([crotch[0] + s * 8, crotch[1] - 6])}q${f(s * 14)},-9 ${f(s * 30)},-9`, lo(lo(C.c0)), 3, 140); }
        /* The waistband: loops and a button. */
        const band = `M${pt(P(-1, waist - 8, 6))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 6))}L${pt(P(1, waist + 7, 7))}Q${pt(P(0, waist + 31))} ${pt(P(-1, waist + 7, 7))}Z`;
        inked(ops, band, dark, { min: 40 }, 5.5);
        const q = (u) => { const a = P(u < 0 ? -1 : 1, 0, 6)[0], t = (u + 1) / 2; return [P(u, waist)[0], (1 - t) * (1 - t) * (waist - 8) + 2 * t * (1 - t) * (waist + 14) + t * t * (waist - 8)]; };
        for (const u of [-0.66, -0.3, 0.36, 0.72]) { const p = q(u); inked(ops, poly([[p[0] - 4, p[1] - 3], [p[0] + 4, p[1] - 3], [p[0] + 4, p[1] + 18], [p[0] - 4, p[1] + 18]]), C.c0, { min: 110 }, 4); }
        ops.push({ d: ball([q(0)[0] + 2, q(0)[1] + 8], 7), fill: C.c2, stroke: LINE, w: 2.6, min: 90 });
        /* A big belly hangs over the band. */
        if (J.belly > 14) stitch(ops, curve([P(-0.62, waist - 8), P(0, waist + 6), P(0.62, waist - 8)]), LINE, 5, 80);
      }); },
    },
    laceboots: { name: "Lace boots", slot: "feet", ways: WAYS.laceboots, colors: COLORS.laceboots,
      leg(ops, J, C) { within(ops, J, () => {
        /* The boot stands in for the foot, so the bare foot and its toes come out. */
        const body = ops.find((p) => p.part === "trunk"), feet = ops.slice(0, ops.indexOf(body));
        shear(ops, null, (p) => p.part === "foot" || p.part === "toe" || (p.stroke === "paper" && !p.part && feet.includes(p)));
        /* The bare shins stop inside the boots, so no fur shows below a sole. */
        for (const [part, H, K, Ft, a, b] of [["leg-far", J.Hf, J.Kf, J.Ff, 1, 0.84], ["leg-near", J.Hn, J.Kn, J.Fn, 1.06, 0.9]]) { const i = ops.findIndex((p) => p.part === part), r = J.B.shin * 0.8; if (i >= 0) ops[i] = { ...ops[i], d: capsule(H, J.B.thigh * a, K, J.B.thigh * b) + capsule(K, J.B.thigh * b, raised(Ft, r), r) }; }
        const long = J.K.long || 1;
        for (const [K, Ft, x, dir] of [[J.Kf, J.Ff, J.Ff[0] + 4, 1], [J.Kn, J.Fn, J.Fn[0] - 2, -1]]) {
          const rx = (J.B.foot + (dir > 0 ? 7 : 5)) * (0.9 + 0.1 * long), back = rx * (0.94 + 0.17 * long), toe = rx * 1.3, X = (v) => x + v * dir;
          const topY = Math.max(-58, Math.min(-44, K[1] + 2)), r = J.B.shin * 0.92 + 4, tx = mix(K, Ft, Math.max(0.45, Math.min(1, (topY - K[1]) / (Ft[1] - K[1]))))[0];
          /* The upper: a padded ankle, then a broad round toe, with room for the great toe behind. */
          const up = `M${pt([tx - r * dir, topY])}Q${pt([tx, topY + 5])} ${pt([tx + r * dir, topY])}C${pt([tx + (r - 2) * dir, -34])} ${pt([X(rx * 0.55), -34])} ${pt([X(rx * 0.8), -30])}C${pt([X(toe * 1.02), -28])} ${pt([X(toe + 3), -14])} ${pt([X(toe - 2), -8])}L${pt([X(-back + 6), -8])}C${pt([X(-back - 7), -10])} ${pt([X(-back - 4), -23])} ${pt([X(-back + 5), -23])}C${pt([X(-rx * 0.86), -23])} ${pt([X(-rx * 0.76), -22])} ${pt([X(-rx * 0.68), -20])}Q${pt([X(-rx * 0.7), -29])} ${pt([X(-rx * 0.54), -30])}C${pt([tx - (r + 3) * dir, -32])} ${pt([tx - (r + 1) * dir, -38])} ${pt([tx - r * dir, topY])}Z`;
          inked(ops, up, C.c0, { part: "boot" }, 8, C.rim);
          /* The cleft that sets the great toe's side apart. */
          stitch(ops, `M${pt([X(-rx * 0.68), -21])}Q${pt([X(-rx * 0.58), -18])} ${pt([X(-rx * 0.58), -11])}`, LINE, 4.4, 70);
          /* The sole: a tread under the ball of the foot, a heel a step back from it, and the great toe's own. */
          inked(ops, `M${pt([X(-back), -11])}L${pt([X(toe), -11])}Q${pt([X(toe + 5), -1])} ${pt([X(toe - 8), 0])}L${pt([X(rx * 0.34), 0])}L${pt([X(rx * 0.2), -6])}L${pt([X(-rx * 0.04), -6])}L${pt([X(-rx * 0.08), 0])}L${pt([X(-rx * 0.56), 0])}L${pt([X(-rx * 0.66), -5])}L${pt([X(-rx * 0.78), -1])}L${pt([X(-back + 4), -1])}Q${pt([X(-back - 4), -3])} ${pt([X(-back), -11])}Z`, C.c1, { part: "sole" }, 8, C.rim);
          /* The toe cap and its stitching. */
          stitch(ops, `M${pt([X(rx * 0.68), -10])}Q${pt([X(rx * 0.62), -23])} ${pt([X(rx * 0.98), -28])}`, C.c1, 4, 70);
          stitch(ops, `M${pt([X(rx * 0.84), -11])}Q${pt([X(rx * 0.8), -20])} ${pt([X(rx * 1.04), -24])}`, C.c2, 2, 160);
          stitch(ops, `M${pt([X(-back * 0.62), -10])}Q${pt([X(-back * 0.56), -24])} ${pt([X(-back * 0.86), -26])}`, C.c1, 3, 120);
          /* The padded collar. */
          const col = `M${pt([tx - r - 1, topY])}Q${pt([tx, topY + 6])} ${pt([tx + r + 1, topY])}`;
          stitch(ops, col, LINE, 14, 70); stitch(ops, col, lo(C.c0), 9, 70);
          /* Six eyelets and crossed laces. */
          const lx = (i) => tx + (x + rx * 0.3 * dir - tx) * (i / 2), ys = [topY + 12, topY + 21, -22], hw = [8, 8.5, 9.5];
          const e = (i, s) => [lx(i) + s * hw[i], ys[i] + s * dir * 1.5];
          let lace = ""; for (let i = 0; i < 2; i++) lace += `M${pt(e(i, -1))}L${pt(e(i + 1, 1))}M${pt(e(i, 1))}L${pt(e(i + 1, -1))}`;
          stitch(ops, lace + `M${pt(e(2, -1))}L${pt(e(2, 1))}`, C.c2, 3.2, 56);
          for (let i = 0; i < 3; i++) for (const s of [-1, 1]) ops.push({ d: ball(e(i, s), 2.6), fill: C.c2, stroke: C.c1, w: 1.4, min: 130 });
        }
      }); },
    },
    gaiters: { name: "Canvas gaiters", slot: "shin", ways: WAYS.gaiters, colors: COLORS.gaiters,
      leg(ops, J, C) {
        const long = J.K.long || 1;
        for (const [K, Ft, x, dir] of [[J.Kf, J.Ff, J.Ff[0] + 4, 1], [J.Kn, J.Fn, J.Fn[0] - 2, -1]]) {
          const top = Math.max(-68, Math.min(-54, K[1] - 4)), low = -19, rt = J.B.shin * 0.92 + 7, rx = (J.B.foot + 6) * (0.9 + 0.1 * long);
          const tx = mix(K, Ft, Math.max(0.45, Math.min(1, (top + 6 - K[1]) / (Ft[1] - K[1]))))[0], bx = x + dir * rx * 0.12, rb = Math.max(rt + 3, rx * 0.86);
          /* Canvas from below the knee to the ankle, its flap over the instep. */
          inked(ops, `M${pt([tx - rt, top])}Q${pt([tx, top + 7])} ${pt([tx + rt, top])}C${pt([tx + rt, top + 18])} ${pt([bx + rb, low - 14])} ${pt([bx + rb, low])}Q${pt([bx + dir * rb * 0.45, -3])} ${pt([bx, -8])}Q${pt([bx - dir * rb * 0.6, -16])} ${pt([bx - rb, low + 2])}C${pt([bx - rb, low - 14])} ${pt([tx - rt, top + 18])} ${pt([tx - rt, top])}Z`, C.c0, { part: "gaiter" }, 8, C.rim);
          stitch(ops, `M${pt([tx - rt + 4, top + 5])}Q${pt([tx, top + 12])} ${pt([tx + rt - 4, top + 5])}`, lo(C.c0), 2.6, 130);
          /* Three straps, each with its buckle on the outer side. */
          for (const t of [0.24, 0.55, 0.86]) { const y = top + (low - top) * t, cx = tx + (bx - tx) * t, r = rt + (rb - rt) * t - 1, bk = cx + dir * r * 0.5;
            const band = `M${pt([cx - r, y - 1])}Q${pt([cx, y + 6])} ${pt([cx + r, y - 1])}`;
            stitch(ops, band, LINE, 8, 56); stitch(ops, band, C.c1, 4.2, 56);
            ops.push({ d: `M${f(bk - 4.5)},${f(y - 2)}h9v9h-9Z`, fill: C.c2, stroke: LINE, w: 2.2, min: 90 }); }
        }
      },
    },
    utilitybelt: { name: "Utility belt", slot: "waist", ways: WAYS.utilitybelt, colors: COLORS.utilitybelt,
      trunk(ops, T, C) { const F = frame(T, T.topped), { P } = F, y = T.hc[1] - 24, g = T.topped ? 8 : 4, dark = lo(C.c0);
        const band = `M${pt(P(-1, y - 12, g))}Q${pt(P(0, y + 6))} ${pt(P(1, y - 12, g))}L${pt(P(1, y + 8, g))}Q${pt(P(0, y + 27))} ${pt(P(-1, y + 8, g))}Z`;
        inked(ops, band, C.c0, { part: "belt" }, 8, C.rim);
        stitch(ops, `M${pt(P(-1, y - 7, g - 2))}Q${pt(P(0, y + 11))} ${pt(P(1, y - 7, g - 2))}M${pt(P(-1, y + 3, g - 2))}Q${pt(P(0, y + 22))} ${pt(P(1, y + 3, g - 2))}`, dark, 2.4, 130);
        /* Two snap pouches, one to each side. */
        for (const u of [-0.56, 0.58]) { const c = P(u, y + (1 - u * u) * 8), w = Math.max(15, Math.min(21, T.sw * 0.19));
          inked(ops, `M${pt([c[0] - w, c[1] - 7])}H${f(c[0] + w)}V${f(c[1] + 24)}Q${pt([c[0] + w, c[1] + 31])} ${pt([c[0] + w - 7, c[1] + 31])}H${f(c[0] - w + 7)}Q${pt([c[0] - w, c[1] + 31])} ${pt([c[0] - w, c[1] + 24])}Z`, C.c0, { min: 40, part: "pouch-cloth" }, 7, C.rim);
          inked(ops, `M${pt([c[0] - w - 2, c[1] - 10])}H${f(c[0] + w + 2)}V${f(c[1] + 3)}Q${pt([c[0], c[1] + 15])} ${pt([c[0] - w - 2, c[1] + 3])}Z`, dark, { min: 64 }, 5.5);
          ops.push({ d: ball([c[0], c[1] + 4], 4), fill: C.c2, stroke: LINE, w: 2, min: 90 }); }
        /* The brass buckle. */
        const m = P(0.02, y + 7);
        inked(ops, `M${pt([m[0] - 14, m[1] - 12])}h28v25h-28Z`, C.c2, { min: 40 }, 6);
        ops.push({ d: `M${pt([m[0] - 7, m[1] - 5])}h14v11h-14Z`, fill: C.c0, stroke: LINE, w: 2.2, min: 90 });
      },
    },
  });
}

/* ---- From the side. ---- */
{
  const { dk, inked, stitch, ball, unit, go, tube, poly, line, run, seg, shear, fuzz, find, frame, body, nape, round, arc, lift, trunkCloth, sleeves, creases, cuff, ground, cap, turn, add, clamp } = S;
  /* A boot in profile, over the foot and the ankle. */
  function boot(ops, B, L, r, C, far) {
    const q = (x, y) => { const v = turn(x * r, y, L.tip); return add(L.F, v[0], v[1]); };
    const u = unit(L.F, L.K), w = B.shin * 0.64 + 4, top = Math.min(34, Math.hypot(L.K[0] - L.F[0], L.K[1] - L.F[1]) * 0.6), c0 = far ? lo(C.c0) : C.c0;
    const T0 = go(L.F, u, top), A0 = go(L.F, u, -4);
    const upper = blob([q(-0.7, 8), q(-0.74, -8), q(-0.35, -19), q(0.35, -18), q(0.85, -9), q(1.5, -5), q(1.82, 3), q(1.74, 10), q(0.5, 11)], 0.85);
    inked(ops, upper + tube(T0, w + 1.5, A0, w - 1), c0, { part: "boot" }, 7, C.rim);
    /* The thick sole, with its step before the heel. */
    inked(ops, poly([q(-0.78, 6), q(1.8, 7), q(1.82, 13), q(1.64, 18), q(0.42, 18), q(0.24, 13), q(-0.06, 13), q(-0.14, 18), q(-0.76, 18)]), far ? lo(C.c1) : C.c1, { part: "sole" }, 5, C.rim);
    /* Toe cap, and the heel's counter. */
    stitch(ops, `M${pt(q(1.08, 7))}Q${pt(q(1.02, -2))} ${pt(q(1.24, -7))}`, C.c1, 4.5, 70);
    stitch(ops, `M${pt(q(-0.3, 7))}Q${pt(q(-0.34, -6))} ${pt(q(-0.72, -9))}`, C.c1, 3.6, 110);
    if (far) return;
    /* Laces up the front of the leg and over the instep, and their ends. */
    const front = [go(L.F, u, top - 7, -w + 2), go(L.F, u, top * 0.48, -w + 2), go(L.F, u, 5, -w + 1), q(0.82, -8), q(1.04, -6)];
    const inner = [go(L.F, u, top - 8, -w + 14), go(L.F, u, top * 0.45, -w + 14), go(L.F, u, 1, -w + 14), q(0.62, 1), q(0.9, 2)];
    stitch(ops, front.slice(0, 4).map((p, i) => seg(p, inner[i + 1]) + seg(inner[i], front[i + 1])).join(""), C.c2, 3.4, 70);
    for (const p of inner.slice(0, 4)) ops.push({ d: ball(p, 2.7), fill: C.c2, stroke: C.c1, w: 1.4, min: 160 });
    /* The padded collar. */
    const col = `M${pt(go(T0, u, 0, w + 1))}Q${pt(go(T0, u, -6, 0))} ${pt(go(T0, u, 0, -w - 1))}`;
    stitch(ops, col, LINE, 14.5, 60); stitch(ops, col, lo(c0), 8.5, 60);
  }
  /* A trouser leg's cut: a thigh and a shin, two shapes, so that a folded knee
     reads. bend is the knee's, in degrees from straight. */
  function trouser(J, B, L, g) {
    const t = J.thick, len = Math.hypot(L.F[0] - L.K[0], L.F[1] - L.K[1]), u = unit(L.K, L.F), v = unit(L.H, L.K), e = go(L.K, u, Math.max(len * 0.42, len - 25));
    const ra = t[0] + g, rb = Math.min(t[1] + g - 1, -L.K[1]), rc = t[2] + g + 1;
    const shin = cap(L.K, rb * 0.94, mix(L.K, e, 0.55), (rb + rc) / 2) + tube(mix(L.K, e, 0.5), (rb + rc) / 2, e, rc);
    return { thigh: cap(L.H, ra, L.K, rb), shin, e, u, v, ra, rb, rc, bend: (Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * 180) / Math.PI };
  }
  /* Behind a bent knee the cloth gathers. */
  function knee(ops, L, t) {
    if (t.bend < 35) return;
    const n = unit([0, 0], [-t.v[0] + t.u[0], -t.v[1] + t.u[1]]), c = [-n[1], n[0]];
    const at = (k, side) => [L.K[0] + n[0] * t.rb * k + c[0] * side, L.K[1] + n[1] * t.rb * k + c[1] * side];
    stitch(ops, `M${pt(at(0.95, 0))}Q${pt(at(0.55, 3))} ${pt(at(0.1, -2))}`, LINE, 4.4, 80);
    stitch(ops, `M${pt(at(0.85, 11))}Q${pt(at(0.62, 11))} ${pt(at(0.42, 8))}`, LINE, 3.4, 100);
  }
  /* The bare leg under a trouser leg comes out; its ankle stays. */
  function ankle_(ops, part, L, t, J) {
    const i = find(ops, part), r = J.thick[2] * 0.95;
    if (i >= 0) ops[i] = { ...ops[i], d: ground(cap(mix(L.K, t.e, 0.8), Math.min(r, -mix(L.K, t.e, 0.8)[1]), L.F, Math.min(r, -L.F[1])), 0) };
  }
  function trouserDress(ops, L, t, C) {
    const { u, v, e, ra, rb, rc, bend } = t;
    /* The side seam down the leg. */
    stitch(ops, line([go(L.H, v, 6, ra * 0.12), go(L.K, v, -rb * 0.7, rb * 0.16)]) + line([go(L.K, u, rb * 0.7, rc * 0.12), go(e, u, -8)]), C.c1, 3.4, 90);
    if (bend <= 90) {
      /* A pocket on the side of the thigh, with its flap, and the patch over the knee. */
      const len = Math.hypot(L.K[0] - L.H[0], L.K[1] - L.H[1]), c = go(L.H, v, len * 0.46, ra * 0.12), h = Math.min(17, len * 0.19), w = ra * 0.36;
      inked(ops, poly([go(c, v, -h, -w), go(c, v, -h, w), go(c, v, h, w * 0.92), go(c, v, h, -w * 0.92)]), C.c0, { min: 90 }, 4.5);
      inked(ops, poly([go(c, v, -h - 5, -w - 2), go(c, v, -h - 5, w + 2), go(c, v, -h + 6, w + 2), go(c, v, -h + 6, -w - 2)]), lo(C.c0), { min: 90 }, 4.5);
      const k = L.K, m = unit(go(k, v, -30), go(k, u, 30)), n = -rb;
      inked(ops, blob([go(k, m, -15, n + 3), go(k, m, -12, n * 0.3), go(k, m, 12, n * 0.3), go(k, m, 14, n + 5), go(k, m, 0, n + 1)], 0.5), lo(C.c0), { min: 90 }, 4.5);
    }
    knee(ops, L, t);
    /* The hem, rolled once. */
    inked(ops, tube(go(e, u, -11), rc + 2.6, go(e, u, 2), rc + 2.2), lo(C.c0), { min: 60 }, 5.5);
    stitch(ops, seg(go(e, u, -5, -rc), go(e, u, -5, rc)), C.c1, 2.4, 160);
  }
  /* A gaiter in profile: from below the knee over the boot, its flap forward. */
  /* A canvas gaiter: a plain face from below the knee to the instep, held by
     two straps. The far leg's is darker, so that two legs in a walk part. Over
     trousers it is cut a little wider, to take them in. */
  function gaiter(ops, B, L, C, far) {
    const u = unit(L.F, L.K), len = Math.hypot(L.K[0] - L.F[0], L.K[1] - L.F[1]), top = Math.min(len * 0.82, 54), w = B.shin * 0.64 + 7 + (C.has?.("legs") ? 3 : 0), c0 = far ? lo(lo(C.c0)) : C.c0;
    const q = (x, y) => { const v = turn(x * B.foot, y, L.tip); return add(L.F, v[0], v[1]); };
    inked(ops, `M${pt(go(L.F, u, top, -w))}Q${pt(go(L.F, u, top - 6, 0))} ${pt(go(L.F, u, top, w))}L${pt(go(L.F, u, 3, w + 1))}L${pt(q(0.1, 8))}L${pt(q(1.02, 2))}Q${pt(q(0.95, -9))} ${pt(go(L.F, u, 8, -w - 1))}Z`, c0, { part: "gaiter" }, 8, C.rim);
    for (const t of [0.14, 0.74]) { const a = top * (1 - t) + 2, band = `M${pt(go(L.F, u, a + 1, w))}Q${pt(go(L.F, u, a - 5, 0))} ${pt(go(L.F, u, a + 1, -w))}`;
      stitch(ops, band, LINE, 8, 56); stitch(ops, band, far ? lo(C.c1) : C.c1, 4.2, 56);
      if (!far) { const m = go(L.F, u, a - 2, w * 0.35); ops.push({ d: `M${pt([m[0] - 4.5, Math.min(m[1] - 4.5, -11)])}h9v9h-9Z`, fill: C.c2, stroke: LINE, w: 2.2, min: 90 }); } }
  }
  Object.assign(WEAR_SIDE, {
    laceboots: { z: Z.feet, colors: COLORS.laceboots,
      far(ops, J, C) { const i = find(ops, "foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, true); },
      leg(ops, J, T, C) { const i = ops.map((p) => p.part).lastIndexOf("foot"); if (i >= 0) ops.splice(i, 2); boot(ops, J.B, J.leg, J.foot, C, false); },
    },
    worktrousers: { z: Z.legs, colors: COLORS.worktrousers,
      far(ops, J, C) {
        shear(ops, find(ops, "leg-far"), fuzz);
        const t = trouser(J, J.B, J.leg, 4), c = lo(C.c0);
        ankle_(ops, "leg-far", J.leg, t, J);
        inked(ops, t.shin, c, { part: "trouser" });
        if (t.bend > 35) inked(ops, t.thigh, c, { part: "trouser" });
        else { ops.pop(); ops.pop(); inked(ops, t.thigh + t.shin, c, { part: "trouser" }); }
        knee(ops, J.leg, t);
        inked(ops, tube(go(t.e, t.u, -11), t.rc + 2.6, go(t.e, t.u, 2), t.rc + 2.2), lo(c), { min: 60 }, 5.5);
      },
      leg(ops, J, T, C) {
        const i = find(ops, "leg-near");
        shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
        const R = frame(T), L = J.leg, t = trouser(J, J.B, L, 4), W = T.tor * 0.3, low = -T.B.thigh * 0.34;
        ankle_(ops, "leg-near", L, t, J);
        /* Long hair from the small of the back does not show below the waist. */
        const body_ = find(ops, "trunk");
        shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
        /* The seat is the thigh's; a folded shin is its own shape under it. */
        const seat = curve([R.P(low, 0.12, 3), R.P(0, 0, 3), R.P(W * 0.5, 0, 1), R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 4), R.P(W * 0.5, 1, 4), R.P(0, 1, 3), R.P(low, 0.8, 2)]) + "Z";
        if (t.bend > 35) { inked(ops, t.shin, C.c0, { part: "trouser" }, 7, C.rim); inked(ops, seat + t.thigh, C.c0, { part: "trouser" }, 7, C.rim); }
        else inked(ops, seat + t.thigh + t.shin, C.c0, { part: "trouser" }, 7, C.rim);
        trouserDress(ops, L, t, C);
        /* The waistband, a loop on it, and the slant of a front pocket. */
        const top = [R.P(W - 2, 0, 0), R.P(W - 5, 0.5), R.P(W, 1, 6)], bot = [R.P(W - 17, 1, 7), R.P(W - 22, 0.5), R.P(W - 18, 0, 1)];
        inked(ops, `${curve(top)}${run(bot)}Z`, lo(C.c0), { min: 40 }, 5.5);
        for (const k of [0.3, 0.74]) inked(ops, poly([R.P(W + 2, k - 0.04), R.P(W + 2, k + 0.04), R.P(W - 23, k + 0.04), R.P(W - 23, k - 0.04)]), C.c0, { min: 90 }, 4);
        ops.push({ d: ball(R.P(W - 9, 0.9), 6), fill: C.c2, stroke: LINE, w: 2.6, min: 90 });
        stitch(ops, curve([R.P(W - 21, 0.74), R.P(W - 40, 0.8), R.P(W - 50, 1, 2)]), LINE, 3.6, 90);
        lift(ops);
      },
    },
    fieldjacket: { z: Z.coat, g: 6, colors: COLORS.fieldjacket,
      ...sleeves(6, 0.82, (ops, a, C) => {
        creases(ops, a, dk(C.c0), 90);
        const { u, s } = cuff(ops, a, C.c0, 15, 1.5);
        if (!a.far) { const m = go(a.e, u, -8); inked(ops, poly([go(m, u, -5.5, -a.rc * 0.5), go(m, u, -5.5, a.rc + 4), go(m, u, 5.5, a.rc + 4), go(m, u, 5.5, -a.rc * 0.5)]), lo(C.c0), { min: 100 }, 4); ops.push({ d: ball(go(m, u, 0, -a.rc * 0.2), 4), fill: C.c1, min: 100 }); }
      }),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.16, { d, R, fv, bv } = body(T, 6, h), { at, tor } = T, dark = dk(C.c0);
        inked(ops, d + nape(T, 5), C.c0, { part: "coat" }, 8, C.rim);
        /* The yoke and the hem's stitching. */
        stitch(ops, curve([R.P(tor * 0.82, 0, 2), R.P(tor * 0.72, 0.4), R.P(tor * 0.76, 1, 3)]), dark, 3.6, 110);
        stitch(ops, curve([at(h + 11, bv + 3), at(h + 6, (bv + fv) / 2), at(h + 11, fv - 3)]), dark, 3, 140);
        /* The front edge: a storm flap with brass snaps, seen from the side. */
        const us = [tor * 0.86, tor * 0.64, tor * 0.42, tor * 0.22, h + 3], edge = (dx) => us.map((u) => at(u, (u < h + 4 ? fv - 6 : R.fore(u)) + dx));
        stitch(ops, curve(edge(-12)), LINE, 3.6, 70);
        for (let i = 0; i < 4; i++) { const u = tor * 0.68 - ((tor * 0.68 - h - 16) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) + 1), 5.6), fill: C.c1, stroke: LINE, w: 2.6, min: 64 }); }
        /* A chest pocket and a lower pocket, each with its flap. */
        const pocket = (u0, u1, k0, k1, min) => {
          inked(ops, poly([R.P(u1, k0), R.P(u1, k1), R.P(u0, k1), R.P(u0 - 3, (k0 + k1) / 2), R.P(u0, k0)]), C.c0, { min }, 5);
          inked(ops, poly([R.P(u1 + 6, k0 - 0.015), R.P(u1 + 6, k1 + 0.015), R.P(u1 - 7, k1 + 0.015), R.P(u1 - 13, (k0 + k1) / 2), R.P(u1 - 7, k0 - 0.015)]), lo(C.c0), { min }, 5);
          ops.push({ d: ball(R.P(u1 - 5, (k0 + k1) / 2), 3.8), fill: C.c1, min: 120 });
        };
        pocket(tor * 0.4, tor * 0.6, 0.62, 0.9, 70);
        pocket(h + 15, tor * 0.22, 0.44, 0.82, 70);
        /* A collar turned down, its point ahead. */
        const col = `${curve(arc(T, 52, 148, 84))}${run([round(T, 148, 84), round(T, 140, 97), round(T, 122, 102), round(T, 104, 103), round(T, 86, 105), round(T, 68, 117), round(T, 52, 84)])}Z`;
        inked(ops, col, lo(C.c0), { min: 40, part: "collar" }, 6);
        stitch(ops, curve(arc(T, 72, 136, 95)), C.c0, 2.8, 140);
      }); },
    },
    gaiters: { z: Z.legs + 0.5, colors: COLORS.gaiters,
      far(ops, J, C) { gaiter(ops, J.B, J.leg, C, true); },
      leg(ops, J, T, C) { gaiter(ops, J.B, J.leg, C, false); },
    },
    utilitybelt: { z: Z.coat + 0.5, colors: COLORS.utilitybelt,
      leg(ops, J, T, C) { const F = frame(T), u = T.tor * 0.13, h = 10, g = 8, dark = lo(C.c0);
        /* A belly can hang as low as the ground, and the belt stops short of it. */
        const R = { P: (a, b, c) => { const q = F.P(a, b, c); return [q[0], Math.min(q[1], -7)]; } };
        inked(ops, `${curve([R.P(u + h, 0, g), R.P(u + h - 3, 0.5, g), R.P(u + h, 1, g)])}${run([R.P(u - h, 1, g), R.P(u - h - 4, 0.5, g), R.P(u - h, 0, g)])}Z`, C.c0, { part: "belt" }, 8, C.rim);
        stitch(ops, curve([R.P(u + 4, 0, g - 2), R.P(u + 1, 0.5, g - 2), R.P(u + 4, 1, g - 2)]), dark, 2.4, 130);
        for (const k of [0.24, 0.68]) { const P = (du, dk_) => R.P(u + du, k + dk_, g);
          inked(ops, poly([P(8, -0.13), P(8, 0.13), P(-25, 0.13), P(-30, 0.08), P(-30, -0.08), P(-25, -0.13)]), C.c0, { min: 40 }, 6, C.rim);
          inked(ops, poly([P(12, -0.15), P(12, 0.15), P(-3, 0.15), P(-10, 0), P(-3, -0.15)]), dark, { min: 64 }, 5);
          ops.push({ d: ball(P(-4, 0), 3.6), fill: C.c2, stroke: LINE, w: 2, min: 90 }); }
        const q = R.P(u, 1, g - 3), m = [q[0], Math.min(q[1], -16)];
        inked(ops, `M${pt([m[0] - 6, m[1] - 12])}h12v24h-12Z`, C.c2, { min: 40 }, 5.5);
      },
    },
  });
}
