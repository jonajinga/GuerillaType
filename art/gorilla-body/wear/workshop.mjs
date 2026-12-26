/* Workshop clothes: the bib overalls, the leather apron, the work gloves, and
   the chambray shirt. */
import { F, S, Z, WEAR3, WEAR_SIDE, capsule, blob, curve, f, pt, mix, blend, LINE, lo } from "./shared.mjs";

export const IDS = Object.freeze(["overalls", "apron", "workgloves", "workshirt"]);
export const FAMILY = Object.freeze({ id: "workshop", name: "Workshop", garments: IDS });

const rim = (dark) => ({ light: LINE, dark });
/* The front and the side wear the same colors. overalls: denim, thread, brass.
   apron: leather, its shade, rivets. workgloves: leather, palm, thread.
   workshirt: chambray, stitching, buttons. */
const COLORS = {
  overalls: { name: "Denim", c0: "#48678f", c1: "#e3b66a", c2: "#d1a93c", rim: rim("#8fadd2") },
  apron: { name: "Brown", c0: "#8d572c", c1: "#5d3618", c2: "#d9b25a", rim: rim("#c28a58") },
  workgloves: { name: "Tan", c0: "#c08a45", c1: "#7d5229", c2: "#ecd9ae", rim: rim("#e0b57c") },
  workshirt: { name: "Blue", c0: "#8cabc6", c1: "#4f6c88", c2: "#f1ead8", rim: rim("#8cabc6") },
};
const way = (name, c0, c1, c2, dark) => Object.freeze({ name, c0, c1, c2, rim: rim(dark) });
const WAYS = {
  overalls: [way("Black", "#2f333a", "#c9b48a", "#c3c7cc", "#8b929e"), way("Hickory", "#b9a27a", "#6a4a2a", "#8c6a34", "#b9a27a"), way("Barn", "#8f3a30", "#efd9a8", "#d1a93c", "#d27a6c")],
  apron: [way("Tan", "#b98447", "#855a2b", "#e4e0d6", "#b98447"), way("Black", "#322c29", "#171311", "#c9a45a", "#94877e"), way("Forest", "#4d5f42", "#323f2a", "#d9b25a", "#90a67e")],
  workgloves: [way("Brown", "#7c4a26", "#4e2d15", "#e6cf9f", "#bd855a"), way("Grey", "#8d8f92", "#55575b", "#e8e6e0", "#a9abae"), way("Gold", "#d9a62e", "#8c6516", "#fff0c4", "#d9a62e")],
  workshirt: [way("Oat", "#d8c9a6", "#8d7a52", "#5b4630", "#d8c9a6"), way("Sage", "#93a883", "#566a48", "#f1ead8", "#93a883"), way("Brick", "#a8503c", "#6d2c1f", "#f1ead8", "#d98570")],
};

/* A rolled sleeve and a glove leave the forearm its own fur: the dressing
   takes every tuft off an arm, so put back all but the upper arm's. */
function keepFore(ops, part, draw) {
  const i = ops.findIndex((p) => p.part === part);
  if (i < 0) return draw();
  const seen = {}, keep = ops.slice(i).filter((p) => (p.part === "tuft" || p.part === "hair") && (seen[p.part] = (seen[p.part] || 0) + 1) > 1);
  draw();
  const j = ops.findIndex((p) => p.part === part);
  ops.splice(j < 0 ? i : j + 1, 0, ...keep);
}
/* The hands drawn so far, each with its thumb and its knuckle lines. */
function hands(ops) {
  const out = [];
  for (let i = 0; i < ops.length; i++) {
    if (ops[i].part !== "hand" || !ops[i].fill) continue;
    let j = i + 1;
    while (j < ops.length && (ops[j].part === "thumb" || (ops[j].stroke === "paper" && !ops[j].part))) j++;
    out.push([i, j]); i = j - 1;
  }
  return out;
}
/* A glove is the hand's own shape in leather, drawn a little inside the hand's
   size so that its outline brings it back to it: it fits every grip. The thumb
   is cut short, to lie along the hand. (flat is the side's own: there the
   finger lines run from the tip inward.) */
const SIZE = 0.9;
const pairs = (d) => (d.match(/-?\d*\.?\d+,-?\d*\.?\d+/g) || []).map((q) => q.split(",").map(Number));
const middle = (ps) => ps.reduce((a, p) => [a[0] + p[0] / ps.length, a[1] + p[1] / ps.length], [0, 0]);
/* The thumb's own capsule, ended near the palm's edge. */
function along(d) {
  const m = d.match(/^M(\S+?),(\S+?)A(\S+?),\S+ 0 \d,1 (\S+?),(\S+?)L(\S+?),(\S+?)A(\S+?),\S+ 0 \d,1 (\S+?),(\S+?)Z/);
  if (!m) return d;
  const n = m.slice(1).map(Number), a = [(n[0] + n[3]) / 2, (n[1] + n[4]) / 2], b = [(n[5] + n[8]) / 2, (n[6] + n[9]) / 2], r = Math.hypot(n[0] - n[3], n[1] - n[4]) / 2;
  return capsule(a, r * 0.86, mix(a, b, 0.42), r * 0.72);
}
/* A closed glove seen from the back of the hand: a wrist, four fingers ending
   in knuckles, the thumb down one side, and the cuff. In place of the rig's
   round fist. down is the way the fingers point. */
function hanging(ops, i, j, c, r, down, C) {
  const u = down, v = [u[1], -u[0]], P = (x, y) => [c[0] + v[0] * x * r + u[0] * y * r, c[1] + v[1] * x * r + u[1] * y * r];
  const low = (y) => Math.min(y, -5), q = (x, y) => { const p = P(x, y); return `${f(p[0])},${f(low(p[1]))}`; };
  const edge = `M${q(-0.66, -0.66)}C${q(-1.02, -0.3)} ${q(-1.02, 0.3)} ${q(-0.9, 0.66)}Q${q(-0.68, 1.12)} ${q(-0.44, 0.76)}Q${q(-0.22, 1.2)} ${q(0.02, 0.8)}Q${q(0.25, 1.18)} ${q(0.48, 0.74)}Q${q(0.74, 0.98)} ${q(0.86, 0.56)}C${q(1.2, 0.34)} ${q(1.14, -0.3)} ${q(0.64, -0.66)}Z`;
  const cuff = `M${q(-0.76, -1.12)}L${q(0.74, -1.12)}L${q(0.68, -0.56)}L${q(-0.7, -0.56)}Z`;
  ops.splice(i, j - i,
    { d: edge, stroke: C.rim || LINE, w: 7 }, { d: edge, fill: C.c0, part: "hand" },
    { d: `M${q(-0.44, 0.74)}Q${q(-0.5, 0.35)} ${q(-0.44, 0.06)}M${q(0.02, 0.78)}Q${q(-0.04, 0.38)} ${q(0, 0.08)}M${q(0.48, 0.72)}Q${q(0.44, 0.36)} ${q(0.46, 0.12)}`, stroke: LINE, w: 3.4, min: 56 },
    { d: `M${q(0.66, -0.36)}Q${q(1.0, 0.06)} ${q(0.66, 0.44)}Q${q(0.5, 0.2)} ${q(0.56, -0.12)}`, stroke: LINE, w: 3.4, min: 80 },
    { d: `M${q(-0.8, -0.02)}Q${q(-0.2, -0.2)} ${q(0.44, -0.04)}`, stroke: C.c1, w: 6, min: 80 },
    { d: cuff, stroke: C.rim || LINE, w: 7 }, { d: cuff, fill: C.c1 },
    { d: `M${q(-0.68, -0.72)}L${q(0.66, -0.72)}`, stroke: C.c2, w: 2.6, min: 80 });
}
function glove(ops, [i, j], C, far, flat) {
  const c0 = far ? lo(C.c0) : C.c0, shapes = ops.slice(i, j).filter((p) => p.fill), lines = ops.slice(i, j).filter((p) => !p.fill);
  const lay = (p) => { const d = p.part === "thumb" ? along(p.d) : p.d; return flat ? flat(d) : d; }, out = [];
  const palm = shapes[0].d, c = / ?a/.test(palm) ? (() => { const [x, y] = pairs(palm)[0], r = pairs(palm)[1][0]; return [x + r, y]; })() : middle(pairs(palm));
  const t = `translate(${f(c[0] * (1 - SIZE))} ${f(c[1] * (1 - SIZE))}) scale(${SIZE})`;
  for (const p of shapes) out.push({ d: lay(p), stroke: C.rim || LINE, w: 6, t });
  for (const p of shapes) {
    out.push({ d: lay(p), fill: c0, part: p.part, t });
    if (p.part === "thumb") out.push({ d: lay(p), stroke: LINE, w: 2.4, min: 120, t });
  }
  /* The reinforced palm: a second leather across the knuckles, where an ape
     walks, and then the seams between the fingers. */
  for (const p of lines) {
    const seg = [...p.d.matchAll(/M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)/g)].map((m) => m.slice(1).map(Number)).map((q) => (flat ? [q[2], q[3], q[0], q[1]] : q));
    if (seg.length > 1) {
      const back = ([x, y, u, v]) => [x - (u - x) * 0.12, y - (v - y) * 0.12], a = back(seg[0]), b = back(seg[seg.length - 1]);
      const wide = Math.hypot(seg[0][2] - seg[0][0], seg[0][3] - seg[0][1]) * 0.42, d = `M${pt(mix(a, b, -0.08))}L${pt(mix(a, b, 1.08))}`;
      out.push({ d, stroke: far ? lo(C.c1) : C.c1, w: wide, min: 90, t }, { d: `M${pt(a)}L${pt(b)}`, stroke: C.c2, w: 1.6, min: 170, t });
    }
    out.push({ d: p.d, stroke: LINE, w: 3, min: 56, t });
  }
  /* A hand that rests on the ground: the glove stops half a line above it, in
     its own measure before it is shrunk. */
  const most = (-3.5 - c[1] * (1 - SIZE)) / SIZE;
  for (const p of out) p.d = p.d.replace(/([MLCQ])([^MLCQAahvZ]+)/g, (m, k, rest) => k + rest.replace(/(-?\d*\.?\d+),(-?\d*\.?\d+)/g, (q, x, y) => (+y > most ? `${x},${f(most)}` : q)));
  ops.splice(i, j - i, ...out);
}

/* ---- From the front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, poly, run, shear, fuzz, frame, neck, girth, under, within } = F;
  const downward = (a, b) => { const u = unit(a, b), x = Math.max(-0.4, Math.min(0.4, u[0])); return [x, Math.sqrt(1 - x * x)]; };
  const raised = (p, r) => [p[0], Math.min(p[1], -r - 8)];
  const waistOf = (hc, belly) => hc[1] - 26 + Math.min(10, Math.max(0, belly) * 0.2);
  /* Legs in cloth: one outline down the outside of one bowed leg to `to` of
     its shin, up to the crotch, and round the other. */
  function trousersPath(J, waist, to, g) {
    const F = frame(J, J.topped), B = J.B, crotch = [J.hc[0] + 4, Math.min(-30, J.hc[1] + B.thigh * 0.7)];
    const legs = [[J.Hn, J.Kn, J.Fn, B.thigh * 1.06, B.thigh * 0.9, B.shin * 0.9, -1], [J.Hf, J.Kf, J.Ff, B.thigh, B.thigh * 0.84, B.shin * 0.86, 1]].map(([H, K, Ft, a, b, c, dir]) => { const m = mix(K, Ft, to), e = [Ft[0] + Math.max(-7, Math.min(7, m[0] - Ft[0])), m[1]], u = downward(K, e), re = b + (c - b) * to + g, side = (p, v, r) => [p[0] + Math.abs(v[1]) * r, Math.min(-19, p[1] - v[0] * r * (v[1] < 0 ? -1 : 1))];
      const uk = unit(H, Ft), out = side(K, uk, dir * (b + g)), inn = side(K, uk, -dir * (b + g) * 0.8), eo = side(e, u, dir * re), ei = side(e, u, -dir * re);
      return { H, K, e, a: a + g, b: b + g, c: re, dir, out, inn, eo, ei, hip: [F.P(dir, J.hc[1] - 6, g)[0], Math.max(J.hc[1] - 6, waist + 12)] }; });
    const [n, f2] = legs, top = [F.P(-1, waist - 8, g), F.P(1, waist - 8, g)];
    const d = `M${pt(top[0])}${run([top[0], n.hip, n.out, n.eo])}Q${pt([(n.eo[0] + n.ei[0]) / 2, (n.eo[1] + n.ei[1]) / 2 + 6])} ${pt(n.ei)}${run([n.ei, n.inn, crotch])}${run([crotch, f2.inn, f2.ei])}Q${pt([(f2.eo[0] + f2.ei[0]) / 2, (f2.eo[1] + f2.ei[1]) / 2 + 6])} ${pt(f2.eo)}${run([f2.eo, f2.out, f2.hip, top[1]])}Q${pt(F.P(0, waist + 14))} ${pt(top[0])}Z`;
    return { d, legs, F, crotch };
  }
  const brass = (ops, c, C, r = 6.5, min = 72) => { ops.push({ d: ball(c, r), fill: C.c2, stroke: LINE, w: 2.6, min }); ops.push({ d: ball(c, r * 0.3), fill: LINE, min: 170 }); };

  /* A work shirt's sleeve rolled to just above the elbow. It lies on the upper
     arm, no wider than the arm and a hair, narrowing as the arm does, and the
     roll is snug: no band stands out past the cloth above it. */
  const END = 0.9, M = 2;
  const reach = (S, E, ra, rb) => ({ m: mix(S, E, END), rm: ra + (rb - ra) * END });
  /* The cloth: round at the shoulder, straight sides, cut square at the end. */
  const half = (S, m, ra, rm) => tube(S, ra, m, rm) + ball(S, ra);
  function roll(ops, S, m, ra, rm, color, C) {
    const u = unit(S, m), at = (a, k) => off(m, u, a, rm * k);
    inked(ops, `M${pt(at(-19, 1.02))}L${pt(at(-19, -1.02))}Q${pt(at(-8, -1.06))} ${pt(at(1, -0.98))}Q${pt(at(5, 0))} ${pt(at(1, 0.98))}Q${pt(at(-8, 1.06))} ${pt(at(-19, 1.02))}Z`, color, { min: 40 }, 5, C.rim);
    stitch(ops, `M${pt(at(-10, 0.98))}Q${pt(at(-5, 0))} ${pt(at(-11, -0.98))}`, C.c1, 3, 80);
    /* The cloth gathered above the roll. */
    stitch(ops, `M${pt(at(-21, -0.9))}Q${pt(at(-30, -0.45))} ${pt(at(-26, -0.05))}M${pt(at(-22, 0.92))}Q${pt(at(-28, 0.62))} ${pt(at(-36, 0.46))}`, C.c1, 3, 110);
  }
  const sleeve = {
    far(ops, J, C) {
      keepFore(ops, "arm-far", () => {
        shear(ops, "arm-far", fuzz);
        const ra = J.B.ur * 0.92 + M, { m, rm } = reach(J.Sf, J.Ef, ra, J.B.er * 0.92 + M);
        inked(ops, half(J.Sf, m, ra, rm), lo(C.c0), { part: "sleeve" }, 6, C.rim || LINE);
        roll(ops, J.Sf, m, ra, rm, lo(C.c0), C);
      });
    },
    arm(ops, J, C) {
      keepFore(ops, "arm-near", () => {
        shear(ops, "arm-near", fuzz);
        const S = J.Sn, ra = J.B.ur * 1.08 + M, { m, rm } = reach(S, J.En, ra, J.B.er * 1.04 + M), u = unit(S, m);
        const top = off(S, u, -ra * 0.9, -ra * 0.44), pit = off(S, u, ra * 0.2, -ra * 0.98);
        inked(ops, half(S, m, ra, rm), C.c0, { part: "sleeve" }, 0);
        /* The underside of the arm, in shade, so that the cloth reads as round it. */
        ops.push({ d: `M${pt(pit)}L${pt(off(m, u, 0, -rm + 1))}L${pt(off(m, u, 0, -rm * 0.74))}Q${pt(off(mix(S, m, 0.5), u, 0, -ra * 0.68))} ${pt(pit)}Z`, fill: lo(C.c0), min: 64 });
        ops.push({ d: `M${pt(top)}A${f(ra)},${f(ra)} 0 0,0 ${pt(off(S, u, 0, ra))}L${pt(off(m, u, 0, rm))}L${pt(off(m, u, 0, -rm))}L${pt(pit)}`, stroke: C.rim || LINE, w: 4.5 });
        /* Set in: the armhole's seam and its stitching, and the sleeve's own. */
        const hollow = mix(mix(top, pit, 0.5), S, 0.3);
        ops.push({ d: `M${pt(top)}Q${pt(hollow)} ${pt(pit)}`, stroke: LINE, w: 4, min: 80 });
        stitch(ops, `M${pt(off(top, u, 0, 9))}Q${pt(off(hollow, u, 0, 9))} ${pt(off(pit, u, 3, 9))}`, C.c1, 2.2, 150);
        stitch(ops, `M${pt(off(S, u, -ra * 0.45, ra * 0.3))}Q${pt(off(mix(S, m, 0.4), u, 0, ra * 0.46))} ${pt(off(m, u, -20, rm * 0.3))}`, C.c1, 3, 110);
        roll(ops, S, m, ra, rm, C.c0, C);
      });
    },
  };
  /* What is drawn here is marked, so that a jacket worn over it can take it away. */
  const marked = (ops, draw) => { const had = new Set(ops); draw(); for (const p of ops) if (!had.has(p)) p.topsleeve = true; };
  const rolled = { far(ops, J, C) { marked(ops, () => sleeve.far(ops, J, C)); }, arm(ops, J, C) { marked(ops, () => sleeve.arm(ops, J, C)); } };

  Object.assign(WEAR3, {
    overalls: { name: "Bib overalls", slot: "legs", bib: true, colors: COLORS.overalls, ways: WAYS.overalls,
      /* The trousers are cut here, where the legs are known, and laid on in the
         trunk hook, so that a shirt's tail is tucked into them. */
      leg(ops, J, C) {
        const waist = waistOf(J.hc, J.belly), { d, legs, F, crotch } = trousersPath(J, waist, 0.58, 6), { P } = F, dark = lo(C.c0), cut = (ops.overalls = []);
        shear(ops, "leg-near", (p) => p.part === "tuft" || p.part === "plane" && !p.clip); shear(ops, "trunk", fuzz);
        for (const L of legs) { const i = ops.findIndex((p) => p.part === (L.dir < 0 ? "leg-near" : "leg-far")); if (i >= 0) ops.splice(i, 1, { d: capsule(mix(L.e, [L.e[0], L.K[1]], 0.3), L.c - 8, raised(L.dir < 0 ? J.Fn : J.Ff, J.B.shin * 0.8), J.B.shin * 0.8), fill: "fur", ...(L.dir > 0 ? { tone: "far" } : {}) }); }
        within(cut, J, () => {
        inked(cut, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          const u = downward(L.K, L.e), s = L.dir;
          /* The outer seam, stitched twice. */
          for (const [k, min] of [[9, 96], [16, 150]]) stitch(cut, curve([[L.hip[0] - s * k, L.hip[1] + 6], [L.out[0] - s * k, L.out[1]], [L.eo[0] - s * k, L.eo[1] - 12]]), C.c1, 2.6, min);
          /* The hem turned up once: the pale side of the denim. */
          inked(cut, tube(off(L.e, u, -14, 0), L.c + 3.5, off(L.e, u, 4, 0), L.c + 2.5), blend(C.c0, "#ffffff", 0.3), { min: 56 }, 5.5);
          stitch(cut, `M${pt(off(L.e, u, -9, -L.c))}L${pt(off(L.e, u, -9, L.c))}`, C.c1, 2.2, 150);
        }
        stitch(cut, `M${pt(crotch)}L${pt([crotch[0], waist + 26])}`, C.c1, 3, 96);
        stitch(cut, curve([P(0, waist + 16), P(0.2, waist + 28), [crotch[0] + 2, waist + 42]]), C.c1, 2.4, 140);
        for (const s of [-1, 1]) stitch(cut, `M${pt([crotch[0] + s * 8, crotch[1] - 6])}q${f(s * 14)},-9 ${f(s * 30)},-9`, lo(dark), 3, 140);
        /* A hammer loop on the near thigh. */
        { const L = legs[0], c = mix(L.hip, L.out, 0.55), x = c[0] + 20, y = c[1] - 4;
          const loop = `M${f(x - 11)},${f(y)}C${f(x - 14)},${f(y + 34)} ${f(x + 13)},${f(y + 34)} ${f(x + 11)},${f(y)}`;
          stitch(cut, loop, LINE, 13, 80); stitch(cut, loop, dark, 7, 80);
          inked(cut, poly([[x - 17, y - 5], [x + 17, y - 5], [x + 17, y + 4], [x - 17, y + 4]]), dark, { min: 80 }, 4); }
        });
      },
      trunk(ops, T, C) {
        const waist = waistOf(T.hc, T.belly), F = frame(T), { P } = F, dark = lo(C.c0), top = T.yc - 14, sh = T.sc[1];
        ops.push(...(ops.overalls || []));
        /* The straps: one band from each corner of the bib straight over the
           shoulder, lying on whatever is under it. */
        for (const s of [-1, 1]) {
          const a = P(s * 0.45, top + 6), b = [a[0] + s * 9, sh - T.B.trap - 12], d = `M${pt(a)}Q${pt([a[0] + s * 8, (a[1] + b[1]) / 2])} ${pt(b)}`, on = { clip: "trunk" };
          stitch(ops, d, C.rim || LINE, 24, 0, on); stitch(ops, d, s > 0 ? dark : C.c0, 17, 0, on); stitch(ops, d, C.c1, 2.2, 150, on);
        }
        /* The bib and the waistband, one piece. */
        const bib = [P(-0.52, top), P(0, top + 4), P(0.52, top), P(0.6, (top + waist) / 2), P(0.74, waist - 8), P(-0.74, waist - 8), P(-0.6, (top + waist) / 2)];
        inked(ops, `M${pt(bib[0])}Q${pt(bib[1])} ${pt(bib[2])}Q${pt(bib[3])} ${pt(bib[4])}L${pt(bib[5])}Q${pt(bib[6])} ${pt(bib[0])}Z`, C.c0, { part: "bib" }, 7, C.rim);
        for (const [k, min] of [[7, 80], [13, 150]]) stitch(ops, `M${pt([P(-0.7, waist)[0] + k, waist - 9])}Q${pt([bib[6][0] + k, bib[6][1]])} ${pt([bib[0][0] + k, top + k])}Q${pt([bib[1][0], top + 4 + k])} ${pt([bib[2][0] - k, top + k])}Q${pt([bib[3][0] - k, bib[3][1]])} ${pt([P(0.7, waist)[0] - k, waist - 9])}`, C.c1, 2.4, min);
        /* The bib pocket, its pencil slot, and a pencil in it. */
        const py0 = top + 17, py1 = Math.min(waist - 16, top + 54);
        const q = (u, y) => P(u, y);
        { const x = q(0.2, py0); inked(ops, poly([[x[0] - 4, py0 - 18], [x[0], py0 - 27], [x[0] + 4, py0 - 18], [x[0] + 4, py0 + 8], [x[0] - 4, py0 + 8]]), C.c2, { min: 80 }, 4); ops.push({ d: poly([[x[0] - 2.4, py0 - 21], [x[0], py0 - 27], [x[0] + 2.4, py0 - 21]]), fill: LINE, min: 120 }); }
        inked(ops, `M${pt(q(-0.36, py0))}L${pt(q(0.36, py0))}L${pt(q(0.34, py1 - 8))}Q${pt(q(0, py1 + 8))} ${pt(q(-0.34, py1 - 8))}Z`, C.c0, { min: 56 }, 5.5);
        stitch(ops, `M${pt(q(-0.33, py0 + 7))}L${pt(q(0.33, py0 + 7))}`, C.c1, 2.4, 110);
        stitch(ops, `M${pt(q(0.1, py0 + 7))}L${pt(q(0.1, py1 - 2))}`, LINE, 3.2, 90);
        inked(ops, `M${pt(P(-1, waist - 8, 6))}Q${pt(P(0, waist + 14))} ${pt(P(1, waist - 8, 6))}L${pt(P(1, waist + 7, 7))}Q${pt(P(0, waist + 31))} ${pt(P(-1, waist + 7, 7))}Z`, C.c0, { min: 40 }, 6, C.rim);
        stitch(ops, `M${pt(P(-0.95, waist + 3))}Q${pt(P(0, waist + 25))} ${pt(P(0.95, waist + 3))}`, C.c1, 2.4, 110);
        for (const u of [-0.84, 0.86]) brass(ops, P(u, waist + 6), C, 6, 90);
        for (const s of [-1, 1]) { const c = P(s * 0.45, top + 9);
          inked(ops, poly([[c[0] - 9, c[1] - 14], [c[0] + 9, c[1] - 14], [c[0] + 7, c[1] - 2], [c[0] - 7, c[1] - 2]]), C.c2, { min: 130 }, 4);
          brass(ops, c, C, 8, 40); }
      },
    },
    apron: { name: "Leather apron", slot: "over", bib: true, colors: COLORS.apron, ways: WAYS.apron,
      trunk(ops, T, C) {
        const F = frame(T), { P } = F, dark = lo(C.c0), top = T.yc + 2, waist = waistOf(T.hc, T.belly) - 4, hem = Math.min(-32, T.hc[1] + T.B.thigh * 1.15);
        shear(ops, "trunk", (p) => p.part === "tuft" && false);
        /* The neck strap. */
        const n = neck(T), w = girth(T);
        for (const s of [-1, 1]) { const d = `M${pt(P(s * 0.48, top + 6))}Q${pt([n[0] + s * 70 * w, n[1] - 2])} ${pt([n[0] + s * 46 * w, n[1] - 40])}`; stitch(ops, d, C.rim || LINE, 19, 0); stitch(ops, d, C.c1, 12, 0); }
        /* The leather: a bib, a nipped waist, and a broad skirt over the knees. */
        const L = [P(-0.5, top), P(-0.62, (top + waist) / 2), P(-0.92, waist, 3), P(-0.96, (waist + hem) / 2, 5), P(-0.96, hem - 10, 6)];
        const R = [P(0.5, top), P(0.62, (top + waist) / 2), P(0.92, waist, 3), P(0.96, (waist + hem) / 2, 5), P(0.96, hem - 10, 6)];
        const d = `M${pt(L[0])}Q${pt(P(0, top + 5))} ${pt(R[0])}${run([R[0], R[1], R[2]])}${run([R[2], R[3], R[4]])}Q${pt([R[4][0] - 2, hem + 2])} ${pt([R[4][0] - 16, hem + 2])}Q${pt(P(0, hem + 14))} ${pt([L[4][0] + 16, hem + 2])}Q${pt([L[4][0] + 2, hem + 2])} ${pt(L[4])}${run([L[4], L[3], L[2]])}${run([L[2], L[1], L[0]])}Z`;
        inked(ops, d, C.c0, { part: "apron" }, 8, C.rim);
        stitch(ops, `M${pt([L[0][0] + 6, top + 8])}Q${pt(P(0, top + 13))} ${pt([R[0][0] - 6, top + 8])}`, C.c2, 2.4, 130);
        stitch(ops, curve([[L[2][0] + 8, L[2][1] + 4], [L[3][0] + 9, L[3][1]], [L[4][0] + 10, L[4][1]]]) + curve([[R[2][0] - 8, R[2][1] + 4], [R[3][0] - 9, R[3][1]], [R[4][0] - 10, R[4][1]]]), dark, 3, 120);
        for (const s of [-1, 1]) { const c = P(s * 0.43, top + 10); ops.push({ d: ball(c, 5.5), fill: C.c2, stroke: LINE, w: 2.6, min: 72 }); }
        /* The waist tie, knotted on the near hip with its two ends hanging. */
        const tie = `M${pt(P(-0.91, waist - 3, 1))}Q${pt(P(0, waist + 12))} ${pt(P(0.91, waist - 3, 1))}`;
        stitch(ops, tie, LINE, 18, 40); stitch(ops, tie, C.c1, 12, 40);
        /* Two pockets across the front, riveted at their corners. */
        const py = waist + 16, pb = Math.min(hem - 10, py + 46);
        for (const [u0, u1] of [[-0.78, -0.06], [0.06, 0.78]]) {
          const p = [P(u0, py), P(u1, py + 2), P(u1, pb - 7), P(u1 - 0.1, pb), P(u0 + 0.1, pb), P(u0, pb - 7)];
          inked(ops, poly(p), C.c0, { min: 56 }, 5.5);
          stitch(ops, `M${pt([p[0][0] + 4, py + 8])}L${pt([p[1][0] - 4, py + 10])}`, dark, 4, 96);
          for (const q of [p[0], p[1]]) { const c = [q[0] + (q === p[0] ? 6 : -6), q[1] + 6]; ops.push({ d: ball(c, 4.6), fill: C.c2, stroke: LINE, w: 2.2, min: 100 }); }
        }
        /* The hem, turned and stitched, and creases where it bends at the lap. */
        stitch(ops, `M${pt([L[4][0] + 14, hem - 7])}Q${pt(P(0, hem + 5))} ${pt([R[4][0] - 14, hem - 7])}`, dark, 3.4, 96);
        stitch(ops, curve([P(-0.8, waist + 10), P(-0.5, waist + 14)]) + curve([P(0.4, waist + 14), P(0.8, waist + 6)]), lo(dark), 3, 130);
        stitch(ops, curve([P(-0.55, top + 36), P(-0.3, top + 42), P(-0.05, top + 38)]), dark, 3, 140);
        const k = P(-0.9, waist + 1, 1);
        for (const [dx, len] of [[-9, 40], [6, 48]]) { const e = `M${pt(k)}Q${pt([k[0] + dx, k[1] + len * 0.5])} ${pt([k[0] + dx * 0.6, k[1] + len])}`; stitch(ops, e, LINE, 13, 64); stitch(ops, e, C.c1, 7.5, 64); }
        inked(ops, ball(k, 9), C.c1, { min: 64 }, 5);
      },
    },
    workgloves: { name: "Work gloves", slot: "hands", colors: COLORS.workgloves, ways: WAYS.workgloves,
      /* The short cuffs go on with each forearm; the hands are drawn after the arms. */
      farfore(ops, J, C) { gauntlet(ops, J.B, J.Ef, J.Wf, lo(C.c0), C); },
      arm(ops, J, C) { gauntlet(ops, J.B, J.En, J.Wn, C.c0, C); },
      over(ops, J, C) {
        const h = hands(ops);
        for (let k = h.length - 1; k >= 0; k--) {
          const [i, j] = h[k], d = ops[i].d, m = d.match(/^M(-?[\d.]+),(-?[\d.]+)a(-?[\d.]+),/), seg = ops[j - 1]?.d.match(/M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)M(-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)/);
          /* A round fist is one hanging or on the hip; a gripping hand keeps its own shape. */
          if (m && seg) { const r = +m[3], c = [+m[1] + r, +m[2]], x = +seg[7] - +seg[5], y = +seg[8] - +seg[6], n = Math.hypot(x, y) || 1; hanging(ops, i, j, c, r * 0.98, [x / n, y / n], C); }
          else glove(ops, h[k], C, false);
        }
      },
    },
    workshirt: { name: "Work shirt", slot: "top", colors: COLORS.workshirt, ways: WAYS.workshirt, covers: ["trunk"],
      ...rolled,
      trunk(ops, T, C) {
        under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 2, dark = lo(C.c0), n = neck(T), w = girth(T), top = n[1] - 4, v = T.yc + 30;
        inked(ops, F.shell(4, y1, 12), C.c0, { part: "coat" }, 7, C.rim);
        ops.push({ d: `M${pt(P(1, T.yc + 26, 2))}${run([P(1, T.yc + 26, 2), P(1, T.yw, 2), P(1, y1 - 2, 2)])}L${pt(P(0.56, y1 + 5))}${run([P(0.56, y1 + 5), P(0.7, T.yw), P(1, T.yc + 26, 2)])}Z`, fill: dark, min: 96 });
        const mid = (y) => F.mid(y);
        /* The open neck. */
        inked(ops, `M${pt([n[0] - 36 * w, top - 14])}Q${pt([mid(v) - 14, v - 16])} ${pt([mid(v), v])}Q${pt([n[0] + 26, v - 22])} ${pt([n[0] + 36 * w, top - 14])}Z`, "fur", { part: "vee" }, 6);
        /* The placket and its buttons. */
        const ys = [v - 2, (v + y1) / 2, y1 + 11], edge = (dx) => ys.map((y) => [mid(y) + dx, y]);
        inked(ops, `M${pt(edge(-9)[0])}${run(edge(-9))}${run(edge(10).reverse())}Z`, C.c0, { min: 56 }, 5);
        stitch(ops, curve(edge(-4)) + curve(edge(5)), C.c1, 2, 170);
        for (let i = 0; i < 4; i++) { const y = v + 8 + ((y1 - v - 14) * i) / 3; ops.push({ d: ball([mid(y) + 0.5, y], 4.6), fill: C.c2, stroke: LINE, w: 2.2, min: 90 }); }
        /* Two chest pockets with flaps. */
        for (const [u0, u1] of [[-0.74, -0.24], [0.28, 0.76]]) { const a = T.yc + 14;
          stitch(ops, `M${pt(P(u0, a + 10))}L${pt(P(u0, a + 42))}L${pt(P((u0 + u1) / 2, a + 49))}L${pt(P(u1, a + 42))}L${pt(P(u1, a + 10))}`, C.c1, 3, 80);
          inked(ops, poly([P(u0 * 1.02, a), P(u1 * 1.02, a), P(u1, a + 11), P((u0 + u1) / 2, a + 19), P(u0, a + 11)]), C.c0, { min: 56 }, 5.5);
          ops.push({ d: ball(P((u0 + u1) / 2, a + 10), 4), fill: C.c2, stroke: LINE, w: 2, min: 110 }); }
        stitch(ops, curve([P(-0.92, T.yw - 4), P(-0.55, T.yw + 6), P(-0.3, T.yw + 4)]) + curve([P(0.3, T.yw + 8), P(0.6, T.yw + 6), P(0.95, T.yw - 8)]), C.c1, 3.4, 130);
        stitch(ops, curve([P(-0.96, y1 - 8), P(0, y1 + 4), P(0.96, y1 - 8)]), C.c1, 2.4, 150);
        /* The collar, its two points lying open. */
        for (const s of [-1, 1]) {
          inked(ops, `M${pt([n[0] + s * 30 * w, n[1] - 26])}Q${pt([n[0] + s * 58 * w, n[1] - 30])} ${pt([n[0] + s * 74 * w, n[1] - 12])}L${pt([n[0] + s * 56 * w, n[1] + 30])}Q${pt([n[0] + s * 36 * w, n[1] + 14])} ${pt([n[0] + s * 17 * w, n[1] + 6])}Z`, C.c0, { min: 40 }, 6);
          stitch(ops, `M${pt([n[0] + s * 66 * w, n[1] - 11])}L${pt([n[0] + s * 53 * w, n[1] + 21])}L${pt([n[0] + s * 24 * w, n[1] + 6])}`, C.c1, 2.2, 130);
        }
      },
    },
  });
  /* A short cuff, close round the wrist. */
  function gauntlet(ops, B, E, W, color, C) {
    const u = unit(E, W), from = off(W, u, -B.hand * 0.5, 0), to = off(W, u, 2, 0), r = B.wr * 1.02 + 0.5;
    inked(ops, tube(from, r + 0.5, to, r - 2), color, { part: "cuff" }, 6, C.rim || LINE);
    stitch(ops, `M${pt(off(from, u, 5, -r))}L${pt(off(from, u, 5, r))}`, C.c1, 3.4, 80);
  }
}

/* ---- From the side. ---- */
{
  const { inked, stitch, ball, unit, go, tube, poly, line, run, seg, shear, fuzz, find, frame, lift, trunkCloth, nape, round, arc, cap, ground, turn, add, clamp } = S;
  /* A trouser leg's cut: a thigh and a shin, so that a folded knee reads. */
  function trouser(J, B, L, g) {
    const t = J.thick, len = Math.hypot(L.F[0] - L.K[0], L.F[1] - L.K[1]), u = unit(L.K, L.F), v = unit(L.H, L.K), e = go(L.K, u, Math.max(len * 0.46, len - 22));
    const ra = t[0] + g, rb = Math.min(t[1] + g - 1, -L.K[1]), rc = t[2] + g + 1;
    const shin = cap(L.K, rb * 0.94, mix(L.K, e, 0.55), (rb + rc) / 2) + tube(mix(L.K, e, 0.5), (rb + rc) / 2, e, rc);
    return { thigh: cap(L.H, ra, L.K, rb), shin, e, u, v, ra, rb, rc, bend: (Math.acos(clamp(u[0] * v[0] + u[1] * v[1], -1, 1)) * 180) / Math.PI };
  }
  function knee(ops, L, t) {
    if (t.bend < 35) return;
    const n = unit([0, 0], [-t.v[0] + t.u[0], -t.v[1] + t.u[1]]), c = [-n[1], n[0]];
    const at = (k, side) => [L.K[0] + n[0] * t.rb * k + c[0] * side, L.K[1] + n[1] * t.rb * k + c[1] * side];
    stitch(ops, `M${pt(at(0.95, 0))}Q${pt(at(0.55, 3))} ${pt(at(0.1, -2))}`, LINE, 4.4, 80);
    stitch(ops, `M${pt(at(0.85, 11))}Q${pt(at(0.62, 11))} ${pt(at(0.42, 8))}`, LINE, 3.4, 100);
  }
  function ankle_(ops, part, L, t, J) {
    const i = find(ops, part), r = J.thick[2] * 0.95;
    if (i >= 0) ops[i] = { ...ops[i], d: ground(cap(mix(L.K, t.e, 0.8), Math.min(r, -mix(L.K, t.e, 0.8)[1]), L.F, Math.min(r, -L.F[1])), 0) };
  }
  const turnup = (ops, t, color, C) => { inked(ops, tube(go(t.e, t.u, -13), t.rc + 2.8, go(t.e, t.u, 2), t.rc + 2), color, { min: 56 }, 5.5); stitch(ops, seg(go(t.e, t.u, -8, -t.rc), go(t.e, t.u, -8, t.rc)), C.c1, 2.2, 150); };
  const brass = (ops, c, C, r = 6.5, min = 72) => ops.push({ d: ball(c, r), fill: C.c2, stroke: LINE, w: 2.6, min });
  const strapLine = (ops, d, fill, C, w = 12, min = 0) => { stitch(ops, d, C.rim || LINE, w + 7, min); stitch(ops, d, fill, w, min); };

  /* A top's outline from the side, g off the trunk, its hem at u = h: it lies
     on the back and the belly, and nowhere stands off to make a skirt. */
  function hug(T, g, h) {
    const R = frame(T), { at } = T, top = R.B[R.B.length - 1][0], bv = R.back(h) - g, hf = h + T.tor * 0.08, fv = R.fore(hf) + g; /* the hem rides up over the belly */
    const bl = [at(h, bv), ...R.B.filter((q) => q[0] > h + 14 && q[0] < top + 1).map(([u, v]) => at(u, v - g))];
    /* The front does not follow every hollow: a dip in that edge is filled. */
    const fill = (l) => l.map((q, i) => { if (!i || i === l.length - 1) return q; const a = l[i - 1], b = l[i + 1], m = a[1] + ((b[1] - a[1]) * (q[0] - a[0])) / (b[0] - a[0] || 1); return m > q[1] ? [q[0], m] : q; });
    const crest = R.uv(T.trunk[7]), tp = R.uv(T.trunk[8]);
    const fl = [at(crest[0] + g * 0.4, crest[1]), at(tp[0] + g * 0.7, tp[1] + g * 0.7), ...fill(R.F).filter((q) => q[0] > hf + 12).reverse().map(([u, v]) => at(u, v + g)), at(hf, fv)];
    return { d: `${curve([...bl, ...fl])}${run([at(hf, fv), at(h - 3, (fv + bv) / 2), at(h, bv)])}Z`, R, bv, fv, hf };
  }
  /* The sleeve from the side, cut as the front's: on the upper arm alone. */
  function sideSleeve(ops, S_, E, ra, rb, color, C, near) {
    const m = mix(S_, E, 0.9), rm = ra + (rb - ra) * 0.9, u = unit(S_, m), at = (a, k) => go(m, u, a, rm * k);
    const whole = cap(S_, ra, m, rm * 0.2) + tube(S_, ra, m, rm);
    if (!near) inked(ops, whole, color, { part: "sleeve" }, 6, C.rim || LINE);
    else {
      /* Behind the body's cloth, an outline for where the arm stands clear of it. */
      const coat = find(ops, "coat");
      if (coat > 0) ops.splice(coat - 1, 0, { d: ground(whole, 7), stroke: C.rim || LINE, w: 7 });
      const mid = mix(S_, m, 0.5), rh = (ra + rm) / 2;
      stitch(ops, tube(mid, rh, m, rm), C.rim || LINE, 7);
      ops.push({ d: ground(whole, 8), fill: color, part: "sleeve" });
      stitch(ops, seg(go(S_, u, 0, ra), go(m, u, 0, rm)) + seg(go(S_, u, 0, -ra), go(m, u, 0, -rm)), C.rim || LINE, 4);
      ops.push({ d: ground(`M${pt(go(S_, u, 0, -ra))}L${pt(at(0, -0.98))}L${pt(at(0, -0.72))}Q${pt(go(mid, u, 0, -rh * 0.66))} ${pt(go(S_, u, 0, -ra))}Z`, 0), fill: lo(C.c0), min: 64 });
      stitch(ops, `M${pt(go(S_, u, 0, -ra))}Q${pt(go(S_, u, -ra * 1.3))} ${pt(go(S_, u, 0, ra))}`, LINE, 3.6, 40);
      stitch(ops, `M${pt(go(S_, u, -ra * 0.4, ra * 0.16))}Q${pt(go(mid, u, 0, rh * 0.22))} ${pt(at(-22, 0.1))}`, C.c1, 3, 110);
    }
    inked(ops, `M${pt(at(-19, 1.02))}L${pt(at(-19, -1.02))}Q${pt(at(-8, -1.06))} ${pt(at(1, -0.98))}Q${pt(at(5, 0))} ${pt(at(1, 0.98))}Q${pt(at(-8, 1.06))} ${pt(at(-19, 1.02))}Z`, color, { min: 40 }, 5, C.rim);
    stitch(ops, `M${pt(at(-10, 0.98))}Q${pt(at(-5, 0))} ${pt(at(-11, -0.98))}`, C.c1, 3, 80);
    stitch(ops, `M${pt(at(-21, -0.9))}Q${pt(at(-30, -0.45))} ${pt(at(-26, -0.05))}`, C.c1, 3, 110);
  }
  const shirtArm = {
    far(ops, J, C) {
      const i = find(ops, "arm-far"), j = ops.findIndex((p, k) => k > i && p.part === "hand"), hand = ops.splice(j);
      shear(ops, i, fuzz);
      sideSleeve(ops, J.arm.S, J.arm.E, J.B.ur * 0.9 + 2, J.B.er * 0.83 + 2, lo(C.c0), C, false);
      ops.push(...hand);
    },
    arm(ops, J, T, C) {
      shear(ops, find(ops, "arm-near"), (p) => fuzz(p) || p.part === "armline");
      sideSleeve(ops, J.S, J.E, T.B.ur + 2, T.B.er * 0.92 + 2, C.c0, C, true);
    },
  };
  const marked = (ops, draw) => { const had = new Set(ops); draw(); for (const p of ops) if (!had.has(p)) p.topsleeve = true; };
  const cuffSide = (ops, B, E, W, color, C) => {
    const u = unit(E, W), from = go(W, u, -B.hand * 0.5), to = go(W, u, 2), r = B.wr * 0.98 + 0.5;
    inked(ops, tube(from, r + 0.5, to, r - 2), color, { part: "cuff" }, 6, C.rim || LINE);
    stitch(ops, seg(go(from, u, 5, -r), go(from, u, 5, r)), C.c1, 3.4, 80);
  };

  Object.assign(WEAR_SIDE, {
    workshirt: { z: Z.knit, g: 4, colors: COLORS.workshirt, ways: WAYS.workshirt,
      far(ops, J, C) { marked(ops, () => keepFore(ops, "arm-far", () => shirtArm.far(ops, J, C))); },
      arm(ops, J, T, C) { marked(ops, () => keepFore(ops, "arm-near", () => shirtArm.arm(ops, J, T, C))); },
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const h = -T.B.thigh * 0.1, { d, R, fv, bv, hf } = hug(T, 3, h), { at, tor } = T, dark = lo(C.c0);
        inked(ops, d + nape(T, 3), C.c0, { part: "coat" }, 7, C.rim);
        stitch(ops, curve([R.P(tor * 0.86, 0, 2), R.P(tor * 0.74, 0.34), R.P(tor * 0.8, 1, 3)]), C.c1, 2.8, 110);
        stitch(ops, curve([at(h + 10, bv + 3), at(h + 4, (bv + fv) / 2), at(hf + 10, fv - 3)]), C.c1, 2.4, 140);
        /* The placket down the front edge. */
        const us = [tor * 0.8, tor * 0.6, tor * 0.4, tor * 0.2, hf + 4], edge = (dx) => us.map((u) => at(u, (u < hf + 5 ? fv - 5 : R.fore(u)) + dx));
        stitch(ops, curve(edge(-10)), LINE, 3.4, 70);
        for (let i = 0; i < 4; i++) { const u = tor * 0.66 - ((tor * 0.66 - h - 18) * i) / 3; ops.push({ d: ball(at(u, R.fore(u) - 1), 4.4), fill: C.c2, stroke: LINE, w: 2.2, min: 80 }); }
        /* The chest pocket and its flap. */
        const k0 = 0.58, k1 = 0.88, u0 = tor * 0.3, u1 = tor * 0.55;
        inked(ops, poly([R.P(u1, k0), R.P(u1, k1), R.P(u0, k1), R.P(u0 - 6, (k0 + k1) / 2), R.P(u0, k0)]), C.c0, { min: 70 }, 4.5);
        inked(ops, poly([R.P(u1 + 6, k0 - 0.015), R.P(u1 + 6, k1 + 0.015), R.P(u1 - 7, k1 + 0.015), R.P(u1 - 13, (k0 + k1) / 2), R.P(u1 - 7, k0 - 0.015)]), C.c0, { min: 70 }, 5);
        ops.push({ d: ball(R.P(u1 - 5, (k0 + k1) / 2), 3.6), fill: C.c2, stroke: LINE, w: 1.8, min: 120 });
        stitch(ops, curve([R.P(tor * 0.24, 0.05), R.P(tor * 0.18, 0.28), R.P(tor * 0.22, 0.48)]), dark, 3.6, 120);
        /* The open collar, one point ahead. */
        const col = `${curve(arc(T, 66, 148, 84))}${run([round(T, 148, 84), round(T, 140, 96), round(T, 120, 100), round(T, 98, 99), round(T, 80, 118), round(T, 66, 84)])}Z`;
        inked(ops, col, C.c0, { min: 40, part: "collar" }, 6);
        stitch(ops, curve(arc(T, 84, 136, 93)), C.c1, 2.4, 140);
      }); },
    },
    overalls: { z: Z.vest, g: 4, colors: COLORS.overalls, ways: WAYS.overalls,
      far(ops, J, C) {
        shear(ops, find(ops, "leg-far"), fuzz);
        const t = trouser(J, J.B, J.leg, 4), c = lo(C.c0);
        ankle_(ops, "leg-far", J.leg, t, J);
        if (t.bend > 35) { inked(ops, t.shin, c, { part: "trouser" }, 7, C.rim); inked(ops, t.thigh, c, { part: "trouser" }, 7, C.rim); }
        else inked(ops, t.thigh + t.shin, c, { part: "trouser" }, 7, C.rim);
        knee(ops, J.leg, t);
        turnup(ops, t, blend(c, "#ffffff", 0.26), C);
      },
      leg(ops, J, T, C) {
        const i = find(ops, "leg-near");
        shear(ops, i, (p) => fuzz(p) || p.part === "armline" || (p.part === "saddle" && !p.clip));
        const R = frame(T), L = J.leg, t = trouser(J, J.B, L, 4), W = T.tor * 0.26, low = -T.B.thigh * 0.34, tor = T.tor, dark = lo(C.c0);
        ankle_(ops, "leg-near", L, t, J);
        const body_ = find(ops, "trunk");
        shear(ops, 0, (p) => p.part === "hair" && !p.tone && ops.indexOf(p) < body_ && R.uv(p.d.slice(1, p.d.indexOf("C")).split(",").map(Number))[0] < T.tor * 0.45);
        const seat = curve([R.P(low, 0.12, 3), R.P(0, 0, 3), R.P(W * 0.5, 0, 2), R.P(W, 0, 2), R.P(W - 3, 0.5), R.P(W, 1, 5), R.P(W * 0.5, 1, 5), R.P(0, 1, 4), R.P(low, 0.8, 2)]) + "Z";
        /* One band from the bib over the near shoulder and down the back to the
           waistband; of the far one, only the end that crosses behind it. */
        const behind = curve([R.P(tor * 0.4, 0.03, -3), R.P(W + 8, 0.15), R.P(W - 8, 0.34)]);
        strapLine(ops, behind, lo(C.c0), C, 10);
        /* It crosses the shoulder high up, where the head is in front of it. */
        const strap = curve([R.P(tor * 0.61, 0.8), R.P(tor * 0.84, 0.74), R.P(tor * 1.02, 0.56), R.P(tor * 0.78, 0.32), R.P(tor * 0.48, 0.2), R.P(W - 8, 0.12)]);
        strapLine(ops, strap, C.c0, C, 13); stitch(ops, strap, C.c1, 2, 150);
        const bib = [R.P(W - 6, 0.46), R.P(tor * 0.42, 0.6), R.P(tor * 0.62, 0.64), R.P(tor * 0.63, 1, 5), R.P(tor * 0.44, 1, 6), R.P(W - 6, 1, 6)];
        inked(ops, `M${pt(bib[0])}Q${pt(bib[1])} ${pt(bib[2])}L${pt(bib[3])}${run([bib[3], bib[4], bib[5]])}Z`, C.c0, { part: "bib" }, 7, C.rim);
        stitch(ops, curve([R.P(W, 0.55), R.P(tor * 0.42, 0.67), R.P(tor * 0.57, 0.7), R.P(tor * 0.58, 1, 1)]), C.c1, 2.4, 100);
        /* The bib pocket and its pencil. */
        { const a = R.P(tor * 0.47, 0.84), u = unit(R.P(tor * 0.2, 0.84), a); inked(ops, tube(go(a, u, -8), 4, go(a, u, 14), 4) + poly([go(a, u, 14, 4), go(a, u, 23), go(a, u, 14, -4)]), C.c2, { min: 90 }, 4); }
        inked(ops, poly([R.P(tor * 0.48, 0.72), R.P(tor * 0.48, 0.96), R.P(tor * 0.3, 0.96), R.P(tor * 0.27, 0.84), R.P(tor * 0.3, 0.72)]), C.c0, { min: 70 }, 4.5);
        stitch(ops, seg(R.P(tor * 0.445, 0.72), R.P(tor * 0.445, 0.96)), C.c1, 2.2, 120);
        if (t.bend > 35) { inked(ops, t.shin, C.c0, { part: "trouser" }, 7, C.rim); inked(ops, seat + t.thigh, C.c0, { part: "trouser" }, 7, C.rim); }
        else inked(ops, seat + t.thigh + t.shin, C.c0, { part: "trouser" }, 7, C.rim);
        const { u, v, e, ra, rb, rc, bend } = t;
        for (const [k, min] of [[0.1, 90], [0.3, 150]]) stitch(ops, line([go(L.H, v, 8, ra * k), go(L.K, v, -rb * 0.7, rb * (k + 0.04))]) + line([go(L.K, u, rb * 0.7, rc * k), go(e, u, -14, rc * k)]), C.c1, 2.6, min);
        /* The hammer loop on the thigh. */
        if (bend <= 100) {
          const len = Math.hypot(L.K[0] - L.H[0], L.K[1] - L.H[1]), c = go(L.H, v, len * 0.42, -ra * 0.12);
          const loop = `M${pt(go(c, v, 0, -12))}C${pt(go(c, v, 32, -16))} ${pt(go(c, v, 32, 14))} ${pt(go(c, v, 0, 12))}`;
          strapLine(ops, loop, dark, C, 6.5, 80);
          inked(ops, poly([go(c, v, -6, -17), go(c, v, -6, 17), go(c, v, 3, 17), go(c, v, 3, -17)]), dark, { min: 80 }, 4);
        }
        knee(ops, L, t);
        turnup(ops, t, blend(C.c0, "#ffffff", 0.3), C);
        /* The waistband, its brass buttons, and the buckle on the bib. */
        const top = [R.P(W, 0, 3), R.P(W - 3, 0.5), R.P(W, 1, 7)], bot = [R.P(W - 16, 1, 8), R.P(W - 20, 0.5), R.P(W - 17, 0, 3)];
        inked(ops, `${curve(top)}${run(bot)}Z`, C.c0, { min: 40 }, 5.5, C.rim);
        stitch(ops, curve([R.P(W - 13, 1, 4), R.P(W - 16, 0.5), R.P(W - 13, 0, 0)]), C.c1, 2.2, 120);
        brass(ops, R.P(W - 8, 0.36), C, 6, 80);
        brass(ops, R.P(tor * 0.6, 0.8), C, 7.5, 40);
        lift(ops, true);
      },
    },
    apron: { z: Z.coat, g: 5, colors: COLORS.apron, ways: WAYS.apron,
      leg(ops, J, T, C) {
        const R = frame(T), L = J.leg, { at, tor, cd } = T, dark = lo(C.c0), th = J.thick, K = L.K, wu = tor * 0.2;
        /* The bib lies on the chest, ahead of the arm's root. The skirt hangs
           from the waist down the front of the thighs to the knee, a little off
           the body; over the lap and the knee when he sits. */
        const wf = R.P(wu, 1, 17), wb = R.P(wu, 0.3), low = Math.min(-8, Math.max(K[1], wf[1] + 34) + th[1] * 1.1);
        const ahead = Math.max(K[0] + th[1] + 24, wf[0] + 12), hf = [ahead, low], hb = [Math.min(K[0] - th[1] * 0.8, wb[0] + th[0] * 0.8), low + 2];
        const over = [Math.max(K[0] + th[1] * 0.8, wf[0] + (ahead - wf[0]) * 0.6), Math.min(K[1] - th[1] - 7, wf[1] + (low - wf[1]) * 0.5)];
        const chest = [R.P(tor * 0.66, 1, 14), R.P(tor * 0.46, 1, 19), wf];
        const d = `M${pt(wb)}L${pt(R.P(wu, 0.56))}L${pt(R.P(tor * 0.66, 0.6, 3))}L${pt(chest[0])}${run(chest)}${run([wf, over, hf])}Q${pt([(hf[0] + hb[0]) / 2, Math.min(-3, low + 13)])} ${pt(hb)}Q${pt(mix(wb, hb, 0.4))} ${pt(wb)}Z`;
        /* The neck strap, under the chin and round the nape. */
        strapLine(ops, curve([R.P(tor * 0.64, 0.82, 4), R.P(tor * 0.86, 0.86, 5), at(tor * 1.04, cd * 0.26)]), C.c1, C, 11);
        inked(ops, d, C.c0, { part: "apron" }, 8, C.rim);
        stitch(ops, curve([R.P(tor * 0.6, 0.66), R.P(tor * 0.6, 1, 11)]), C.c2, 2.4, 120);
        stitch(ops, curve([R.P(tor * 0.56, 1, 9), R.P(tor * 0.44, 1, 11), R.P(wu + 8, 1, 9)]), dark, 3, 110);
        brass(ops, R.P(tor * 0.6, 0.86, 8), C, 5.5, 72);
        stitch(ops, curve([mix(wf, over, 0.2), [over[0] - 8, over[1] + 5], [hf[0] - 8, hf[1] - 6]]), dark, 3, 130);
        stitch(ops, `M${pt([hb[0] + 6, hb[1] - 8])}Q${pt([(hf[0] + hb[0]) / 2, Math.min(-11, low + 4)])} ${pt([hf[0] - 6, hf[1] - 8])}`, dark, 3.4, 100);
        /* A riveted pocket on the front of the skirt. */
        const on = (s, t) => mix(mix(wb, wf, s), mix(hb, hf, s), t);
        const q = [on(0.44, 0.3), on(0.94, 0.3), on(0.94, 0.72), on(0.7, 0.82), on(0.44, 0.72)];
        inked(ops, poly(q), C.c0, { min: 56 }, 5.5);
        stitch(ops, seg(on(0.47, 0.42), on(0.91, 0.42)), dark, 3.6, 90);
        for (const c of [on(0.51, 0.37), on(0.87, 0.37)]) ops.push({ d: ball(c, 4.4), fill: C.c2, stroke: LINE, w: 2, min: 90 });
        /* The waist tie lies on the body, round to a small knot at the small of
           the back, its two short ends lying below it. */
        strapLine(ops, curve([R.P(wu, 1, 13), R.P(wu + 2, 0.55), R.P(wu + 4, 0.1)]), C.c1, C, 10, 40);
        const k = R.P(wu + 4, 0.1);
        for (const [u, v] of [[wu - 20, 0.1], [wu - 14, 0.24]]) strapLine(ops, `M${pt(k)}L${pt(R.P(u, v))}`, C.c1, C, 5.5, 64);
        inked(ops, ball(k, 7.5), C.c1, { min: 56 }, 4.5);
        lift(ops, true);
      },
    },
    workgloves: { z: 5, colors: COLORS.workgloves, ways: WAYS.workgloves,
      far(ops, J, C) {
        const h = hands(ops).filter(([i]) => ops[i].tone === "far").pop();
        if (!h) return;
        glove(ops, h, C, true, (d) => (d.includes("a") || d.includes("A") ? d : ground(d, 8)));
        const tmp = []; cuffSide(tmp, J.B, J.arm.E, J.arm.W, lo(C.c0), C); ops.splice(h[0], 0, ...tmp);
      },
      arm(ops, J, T, C) { cuffSide(ops, T.B, J.E, J.W, C.c0, C); },
      over(ops, T, limbs, C) { const h = hands(ops).filter(([i]) => ops[i].tone !== "far").pop(); if (h) glove(ops, h, C, false, (d) => (d.includes("a") || d.includes("A") ? d : ground(d, 8))); },
    },
  });
}
