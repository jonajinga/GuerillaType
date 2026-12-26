/* Winter clothes: the fisherman's sweater. */
import { F, S, Z, WEAR3, WEAR_SIDE, curve, pt, LINE } from "./shared.mjs";

export const IDS = Object.freeze(["fisherman"]);
export const FAMILY = Object.freeze({ id: "winter", name: "Winter", garments: IDS });

/* The front and the side wear the same colors. */
const COLORS = {
  fisherman: { c0: "#e9dfc8", c1: "#b9ab8c" },
};

/* ---- From the front. ---- */
{
  const { inked, stitch, unit, off, run, frame, neck, girth, sleeves, under, creases, cuff } = F;
  Object.assign(WEAR3, {
    fisherman: { colors: COLORS.fisherman, covers: ["trunk"],
      ...sleeves(10, 0.84, (ops, a, C) => {
        /* A quiet knit: two ribs run down the sleeve, with a few short stitches between. */
        const v = unit(a.S, a.E), u1 = unit(a.E, a.e);
        stitch(ops, [-0.36, 0.36].map((k) => curve([...(a.far ? [] : [off(a.S, v, a.ra * 0.95, a.ra * k)]), off(a.E, v, -8, a.rb * k), off(a.E, u1, 14, a.rb * k * 0.96), off(a.e, u1, -24, a.rc * k)])).join(""), C.c1, 3.6, 90);
        if (!a.far && a.rb > 34) { let t = ""; for (const [p, q, r] of [[off(a.S, v, a.ra, 0), a.E, a.rb], [a.E, off(a.e, u1, -22, 0), a.rc]]) { const w = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 14; d < len - 6; d += 26) t += `M${pt(off(p, w, d - 3, -r * 0.1))}L${pt(off(p, w, d + 3, r * 0.1))}`; } stitch(ops, t, C.c1, 3, 140); }
        const { u, s } = cuff(ops, a, C.c0, 19, -2); let r = ""; for (const v of [-0.62, -0.21, 0.21, 0.62]) r += `M${pt(off(s, u, 3, a.rc * v))}L${pt(off(a.e, u, -3, a.rc * v))}`; stitch(ops, r, C.c1, 3.4, 90);
        if (a.far) creases(ops, a, C.c1, 110); }),
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 6, n = neck(T), hem = y1 - 22;
        inked(ops, F.shell(10, y1, 7), C.c0, { part: "coat" });
        /* Ribbing between the cables. */
        let rib = ""; for (const u of [-0.88, -0.74, -0.27, -0.2, 0.2, 0.27, 0.74, 0.88]) rib += curve([P(u, T.yc - 16), P(u, T.yw), P(u, hem - 2)]);
        stitch(ops, rib, C.c1, 2.8, 150);
        /* Three cables: two strands that cross, turn after turn; small, each is one rib. */
        stitch(ops, [-0.5, 0, 0.5].map((u) => curve([P(u, T.yc - 24), P(u, T.yw), P(u, hem)])).join(""), C.c1, 9, 40);
        for (const [u, w] of [[-0.5, 0.13], [0, 0.11], [0.5, 0.13]]) { const y0 = T.yc - 24, h = Math.max(30, (hem - y0) / Math.round((hem - y0) / 36)), turns = Math.round((hem - y0) / h);
          for (let i = 0; i < turns; i++) { const a = y0 + i * h, b = a + h;
            for (const s of [-1, 1]) { const d = `M${pt(P(u + s * w * 0.8, a))}C${pt(P(u + s * w * 0.8, a + h * 0.55))} ${pt(P(u - s * w * 0.8, a + h * 0.45))} ${pt(P(u - s * w * 0.8, b))}`;
              stitch(ops, d, C.c1, 13, 80, { cap: "butt" }); stitch(ops, d, C.c0, 6.5, 80, { cap: "round" }); } } }
        /* A deep ribbed hem. */
        stitch(ops, curve([P(-1, hem, 8), P(-0.5, hem + 5), P(0, hem + 7), P(0.5, hem + 5), P(1, hem, 8)]), LINE, 3.4, 40);
        let ticks = ""; for (let u = -0.93; u < 0.95; u += 0.124) { const d = 6 * (1 - u * u); ticks += `M${pt(P(u, hem + 4 + d))}L${pt(P(u, y1 - 3 + d))}`; }
        stitch(ops, ticks, C.c1, 3.6, 80);
        /* The rolled collar. */
        const w = girth(T), at = (l) => l.map(([x, y]) => [n[0] + x * w, n[1] + y]), low = at([[-70, -24], [-48, 14], [0, 33], [48, 12], [70, -26]]), high = at([[64, -34], [38, -12], [0, 0], [-38, -9], [-65, -31]]);
        inked(ops, `M${pt(low[0])}${run(low)}Q${pt(at([[72, -35]])[0])} ${pt(high[0])}${run(high)}Q${pt(at([[-73, -31]])[0])} ${pt(low[0])}Z`, C.c0, { part: "collar" });
        let cr = ""; for (const [x, y, dx] of [[-56, -13, 9], [-40, 2, 7], [-21, 11, 3], [0, 14, 0], [21, 10, -3], [40, 1, -7], [56, -15, -9]]) cr += `M${pt([n[0] + x * w + dx, n[1] + y - 9])}Q${pt([n[0] + x * w + 2, n[1] + y])} ${pt([n[0] + x * w - dx, n[1] + y + 11])}`;
        stitch(ops, cr, C.c1, 3.4, 90);
      },
    },
  });
}

/* ---- From the side. ---- */
{
  const { inked, stitch, unit, go, line, seg, body, nape, round, arc, trunkCloth, sleeves, creases, cuff } = S;
  Object.assign(WEAR_SIDE, {
    fisherman: { z: Z.knit, g: 10, colors: COLORS.fisherman,
      ...sleeves(9, 0.86, (ops, a, C) => {
        /* Knit: a cable down the sleeve, and a deep ribbed cuff. */
        const rows = [];
        for (const [p, q, r0, r1] of [[a.S, a.E, a.ra, a.rb], [a.E, a.e, a.rb, a.rc]]) { const u = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 8; d < len - 18; d += 16) { const r = r0 + ((r1 - r0) * d) / len; rows.push(line([go(p, u, d, -r * 0.3), go(p, u, d + 9, 0), go(p, u, d, r * 0.3)])); } }
        stitch(ops, rows.join(""), C.c1, 3.4, 90);
        creases(ops, a, C.c1, 110);
        const { u, s } = cuff(ops, a, C.c0, 21, -1.5, 64); let r = ""; for (const v of [-0.62, -0.21, 0.21, 0.62]) r += seg(go(s, u, 3, a.rc * v), go(a.e, u, -3, a.rc * v)); stitch(ops, r, C.c1, 3.6, 90);
      }),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.12, { d, R, bv, fv, hem } = body(T, 10, h, { dip: 6 }), { at, tor } = T;
        inked(ops, d + nape(T, 8), C.c0, { part: "coat" }, 8);
        /* Two cables up the side, strands that cross turn after turn, each
           between two plain ribs; small, a cable is one rib. */
        for (const k of [0.3, 0.72]) {
          const y0 = h + 32, y1 = tor * (k < 0.5 ? 0.92 : 0.76), n = Math.max(2, Math.round((y1 - y0) / 44)), d_ = (y1 - y0) / n;
          const p = (u, x) => { const m = R.uv(R.P(u, k)); return at(m[0], m[1] + x); }, up = (x) => curve([0, 1, 2, 3, 4].map((i) => p(y0 + ((y1 - y0) * i) / 4, x)));
          stitch(ops, up(0), C.c1, 7, 40, { clip: "trunk", part: "rib" });
          stitch(ops, up(-15) + up(15), C.c1, 2.4, 120, { clip: "trunk" });
          for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const a = y0 + i * d_, c = `M${pt(p(a, s * 7))}C${pt(p(a + d_ * 0.55, s * 7))} ${pt(p(a + d_ * 0.45, -s * 7))} ${pt(p(a + d_, -s * 7))}`;
            stitch(ops, c, C.c1, 9, 90, { cap: "butt", clip: "trunk" }); stitch(ops, c, C.c0, 4, 90, { clip: "trunk" }); }
        }
        /* A deep ribbed hem. */
        const band = [at(h + 24, fv - 2), at(h + 19, (fv + bv) / 2), at(h + 24, bv + 2)];
        stitch(ops, curve(band), LINE, 3.6, 40);
        let ticks = ""; for (let i = 1; i < 12; i++) { const k = i / 12, v = fv + (bv - fv) * k, dip = 6 * (1 - (2 * k - 1) ** 2); ticks += seg(at(h + 19 - dip * 0.8, v), at(h + 3 - dip, v)); }
        stitch(ops, ticks, C.c1, 3.8, 90);
        /* The rolled collar. */
        const roll = curve(arc(T, 50, 126, 94));
        stitch(ops, roll, LINE, 34 * T.hs, 0); stitch(ops, roll, C.c0, 25 * T.hs, 0, { part: "collar" });
        stitch(ops, [66, 84, 102, 118].map((a) => seg(round(T, a - 4, 85), round(T, a + 3, 103))).join(""), C.c1, 3.4, 90);
      }); },
    },
  });
}
