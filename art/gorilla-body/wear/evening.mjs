/* Evening clothes: the typist's waistcoat. */
import { F, S, Z, WEAR3, WEAR_SIDE, blob, curve, pt, mix, LINE, lo } from "./shared.mjs";

export const IDS = Object.freeze(["waistcoat"]);
export const FAMILY = Object.freeze({ id: "evening", name: "Evening", garments: IDS });

/* The front and the side wear the same colors. */
const COLORS = {
  waistcoat: { c0: "#62809c", c1: "#7b5ea7", c2: "#d1a93c" },
};

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, poly, run, shear, fuzz, tuck, frame, neck, girth } = F;
  Object.assign(WEAR3, {
    waistcoat: { colors: COLORS.waistcoat, covers: ["trunk"],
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
        for (const s of [-1, 1]) { inked(ops, front(s), s > 0 ? lo(C.c0) : C.c0, { part: "coat" });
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
        const h = -T.B.thigh * 0.02, { d, R, fv } = body(T, 4, h, { point: T.B.thigh * 0.36 }), { at, tor } = T, fur = "fur";
        inked(ops, d, C.c0, { part: "coat" }, 7);
        /* The back panel, in the lining's color, lies between the shoulder
           blades: from the side only its edge shows. */
        const bu = [h + 3, tor * 0.25, tor * 0.45, tor * 0.65, tor * 0.85, tor * 0.99], edge = bu.map((u) => R.P(u, 0, 3.5)), inner = bu.map((u) => at(u, R.back(u) + 8));
        inked(ops, `${curve(edge)}${run(inner.reverse())}Z`, C.c1, { part: "back" }, 4);
        stitch(ops, curve([R.P(tor * 0.56, 0.24), R.P(tor * 0.28, 0.3), R.P(h + 6, 0.3)]), dk(C.c0), 3.6, 90);
        /* The V of the neck: the chest's fur, edged. */
        const vu = tor * 0.5, vee = [at(tor * 1.04, T.cd * 0.34), R.P(tor * 0.72, 0.74), at(vu, R.fore(vu) + 2)];
        ops.push({ d: `${curve(vee)}${run([vee[2], at(tor * 0.68, R.fore(tor * 0.68) + 1), at(tor * 0.84, R.fore(tor * 0.84) + 1), at(tor * 1.04, T.cd * 0.7)])}Z`, fill: fur });
        stitch(ops, curve(vee), LINE, 10, 90); stitch(ops, curve(vee), lo(C.c0), 5, 90);
        /* Buttons down the front edge, and a welt pocket. */
        for (let i = 0; i < 4; i++) { const u = vu - 8 - ((vu - 8 - h - 14) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) - 6), 5.4), fill: C.c2, stroke: LINE, w: 2.4, min: i % 2 ? 90 : 56 }); }
        const py = tor * 0.17; inked(ops, poly([R.P(py - 2, 0.44), R.P(py + 6, 0.76), R.P(py - 4, 0.77), R.P(py - 12, 0.45)]), lo(C.c0), { min: 90 }, 4.5);
        /* A watch chain, from a button to the pocket. */
        const from = at(vu - 10, R.fore(vu - 10) - 8), to = R.P(py - 1, 0.6), low = R.uv(R.P(py - 14, 0.86));
        const chain = `M${pt(from)}Q${pt(at(low[0], low[1]))} ${pt(to)}`;
        stitch(ops, chain, LINE, 7, 90); stitch(ops, chain, C.c2, 3.6, 90);
      }); },
      arm(ops, J, T, C) {
        /* The armhole: the shoulder and its fur come through it. The arm's
           paper edge is for fur on fur, so over the cloth it comes out. */
        const u = unit(J.S, J.E), r = T.B.ur;
        shear(ops, find(ops, "arm-near"), (p) => p.part === "armline");
        const i = find(ops, "arm-near");
        const hole = blob([go(J.S, u, -r - 4), go(J.S, u, -r * 0.4, -r - 5), go(J.S, u, r * 0.8, -r - 2), go(J.S, u, r * 1.35), go(J.S, u, r * 0.8, r + 2), go(J.S, u, -r * 0.4, r + 5)], 0.9);
        ops.splice(i, 0, { d: ground(hole, 12), stroke: LINE, w: 12, clip: "trunk", min: 48 }, { d: ground(hole, 6), stroke: lo(C.c0), w: 6, clip: "trunk", min: 48 }, { d: ground(hole, 0), fill: "fur", clip: "trunk" });
      },
    },
  });
}
