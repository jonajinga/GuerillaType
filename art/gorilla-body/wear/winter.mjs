/* Winter clothes: the fisherman's sweater, the quilted parka, wool trousers,
   fur boots, and knit mittens. */
import { F, S, Z, WEAR3, WEAR_SIDE, blob, capsule, curve, f, pt, mix, LINE, lo } from "./shared.mjs";

export const IDS = Object.freeze(["fisherman", "parka", "wooltrousers", "furboots", "mittens"]);
export const FAMILY = Object.freeze({ id: "winter", name: "Winter", garments: IDS });

/* The front and the side wear the same colors. On a dark ground each has a
   lighter outline, so that a dark colorway still stands out. */
const rim = (dark) => ({ light: LINE, dark });
const way = (name, c0, c1, c2, dark) => Object.freeze({ name, c0, c1, ...(c2 ? { c2 } : {}), rim: rim(dark) });
const COLORS = {
  fisherman: { name: "Cream", c0: "#e9dfc8", c1: "#b9ab8c", rim: rim("#b9ab8c") },
  parka: { name: "Navy", c0: "#2f4e73", c1: "#1d3049", c2: "#d9ccb0", rim: rim("#8faacb") },
  wooltrousers: { name: "Grey", c0: "#62666e", c1: "#3c3f46", c2: "#d1a93c", rim: rim("#a2a7b0") },
  furboots: { name: "Brown", c0: "#8a5a34", c1: "#3a2616", c2: "#e6d8bd", rim: rim("#c79a70") },
  mittens: { name: "Red", c0: "#a8392e", c1: "#ecdfc2", rim: rim("#e08a7c") },
};
const WAYS = {
  fisherman: [way("Navy", "#34496e", "#8fa3c6", null, "#8fa3c6"), way("Rust", "#a9542c", "#e0a57c", null, "#e0a57c"), way("Forest", "#3f6247", "#93b597", null, "#93b597")],
  parka: [way("Red", "#a93a2f", "#5e1d17", "#e6dac0", "#e58d80"), way("Teal", "#2f7a74", "#174541", "#e6dac0", "#86c6bf"), way("Stone", "#b3a488", "#6f624b", "#f0e8d5", "#cdbf9f")],
  wooltrousers: [way("Brown", "#7a5840", "#4b3424", "#d1a93c", "#c09a7e"), way("Navy", "#35476a", "#202c45", "#d1a93c", "#8fa3c6"), way("Oat", "#b7a687", "#7c6c4e", "#6b4a2a", "#cfc0a2")],
  furboots: [way("Coal", "#46433f", "#23211f", "#d8d2c6", "#aaa59c"), way("Sand", "#b48d5c", "#6b4b28", "#f0e6d0", "#d4b286"), way("Red", "#8e3b30", "#431a14", "#e6d8bd", "#d98a7c")],
  mittens: [way("Navy", "#2f4a70", "#dfe6f0", null, "#8faacb"), way("Green", "#3f6b4c", "#e8e0c6", null, "#93bf9f"), way("Cream", "#e4d8bc", "#9a4a34", null, "#cdbf9f")],
};
const NAMES = { fisherman: ["Fisherman sweater", "top"], parka: ["Parka", "over"], wooltrousers: ["Wool trousers", "legs"], furboots: ["Fur boots", "feet"], mittens: ["Mittens", "hands"] };
const meta = (id) => ({ name: NAMES[id][0], slot: NAMES[id][1], ways: WAYS[id] });

/* Fur trim: a soft band along a line, its two edges broken into locks. */
function fluff(line, half, lock = 15) {
  const at = (t) => { const n = line.length - 1, i = Math.min(n - 1, Math.floor(t * n)), p0 = line[Math.max(0, i - 1)], p1 = line[i], p2 = line[i + 1], p3 = line[Math.min(n, i + 2)], k = t * n - i, u = 1 - k;
    return [0, 1].map((j) => u * u * u * p1[j] + 3 * u * u * k * (p1[j] + (p2[j] - p0[j]) / 6) + 3 * u * k * k * (p2[j] - (p3[j] - p1[j]) / 6) + k * k * k * p2[j]); };
  let len = 0; for (let i = 1; i <= 20; i++) { const a = at((i - 1) / 20), b = at(i / 20); len += Math.hypot(b[0] - a[0], b[1] - a[1]); }
  const n = Math.max(3, Math.round(len / lock));
  const side = (t, k) => { const a = at(Math.max(0, t - 0.03)), b = at(Math.min(1, t + 0.03)), d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, c = at(t); return [c[0] - ((b[1] - a[1]) / d) * k, c[1] + ((b[0] - a[0]) / d) * k]; };
  let d = `M${pt(side(0, half))}`;
  for (let i = 0; i < n; i++) d += `Q${pt(side((i + 0.5) / n, half + 6))} ${pt(side((i + 1) / n, half))}`;
  d += `Q${pt(mix(side(1, 0), side(1, 0), 0))} ${pt(side(1, -half))}`;
  for (let i = n; i > 0; i--) d += `Q${pt(side((i - 0.5) / n, -half - 6))} ${pt(side((i - 1) / n, -half))}`;
  return d + `Q${pt(side(0, 0))} ${pt(side(0, half))}Z`;
}

/* ---- From the front. ---- */
{
  const { inked, stitch, unit, off, run, frame, neck, girth, sleeves, under, creases, cuff } = F;
  Object.assign(WEAR3, {
    fisherman: { colors: COLORS.fisherman, covers: ["trunk"], ...meta("fisherman"),
      ...sleeves(10, 0.84, (ops, a, C) => {
        /* A quiet knit: two ribs run down the sleeve, with a few short stitches between. */
        const v = unit(a.S, a.E), u1 = unit(a.E, a.e);
        stitch(ops, [-0.36, 0.36].map((k) => curve([...(a.far ? [] : [off(a.S, v, a.ra * 0.95, a.ra * k)]), off(a.E, v, -8, a.rb * k), off(a.E, u1, 14, a.rb * k * 0.96), off(a.e, u1, -24, a.rc * k)])).join(""), C.c1, 3.6, 90);
        if (!a.far && a.rb > 34) { let t = ""; for (const [p, q, r] of [[off(a.S, v, a.ra, 0), a.E, a.rb], [a.E, off(a.e, u1, -22, 0), a.rc]]) { const w = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); for (let d = 14; d < len - 6; d += 26) t += `M${pt(off(p, w, d - 3, -r * 0.1))}L${pt(off(p, w, d + 3, r * 0.1))}`; } stitch(ops, t, C.c1, 3, 140); }
        const { u, s } = cuff(ops, a, C.c0, 19, -2); let r = ""; for (const v of [-0.62, -0.21, 0.21, 0.62]) r += `M${pt(off(s, u, 3, a.rc * v))}L${pt(off(a.e, u, -3, a.rc * v))}`; stitch(ops, r, C.c1, 3.4, 90);
        if (a.far) creases(ops, a, C.c1, 110); }),
      trunk(ops, T, C) { under(ops, T); const F = frame(T), { P } = F, y1 = T.hc[1] + 6, n = neck(T), hem = y1 - 22;
        inked(ops, F.shell(10, y1, 7), C.c0, { part: "coat" }, 7, C.rim);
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
    fisherman: { z: Z.knit, g: 10, colors: COLORS.fisherman, ...meta("fisherman"),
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
        inked(ops, d + nape(T, 8), C.c0, { part: "coat" }, 8, C.rim);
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

/* ---- The parka, wool trousers, fur boots, and mittens, from the front. ---- */
{
  const { inked, stitch, ball, unit, off, tube, run, poly, frame, neck, girth, sleeves, under, creases, cuff, legsCut, tallBoots, within } = F;
  /* A turn-up: the hem folded back on itself. */
  const turnup = (ops, L, C) => { inked(ops, tube(off(L.e, L.u, -17, 0), L.c + 4.5, off(L.e, L.u, 4, 0), L.c + 4), C.c0, {}, 7, C.rim);
    stitch(ops, `M${pt(off(L.e, L.u, -12, -L.c - 2))}L${pt(off(L.e, L.u, -12, L.c + 2))}`, C.c1, 3.4, 90); };
  /* Knit mittens in place of the hands, which keep their grip: each hand's own
     shape and thumb as one padded mitten, its fingers gone, a piping across the
     back of it, and a ribbed cuff at the wrist. */
  function mittenHands(ops, J, C) {
    const lines = (p) => p && p.stroke === "paper" && !p.part, line = C.rim || LINE;
    for (let i = ops.length - 1; i >= 0; i--) {
      const p = ops[i];
      if (p.part === "hand-edge") { ops.splice(i, 1); continue; }
      if (p.part !== "hand") continue;
      const thumbed = ops[i + 1] && ops[i + 1].part === "thumb", nums = p.d.match(/-?\d+(\.\d+)?/g).map(Number);
      let thumb = null;
      /* A grip's thumb, made short and round: a mitten's thumb points at nothing. */
      if (thumbed) { const q = [...ops[i + 1].d.matchAll(/(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)(?= |L|A|Z)/g)].map((m) => [+m[1], +m[2]]).filter((w) => !(w[0] === w[1] && Math.abs(w[0]) < 60));
        const n = ops[i + 1].d.match(/M(-?[\d.]+),(-?[\d.]+)A(-?[\d.]+),[\d.]+ 0 \d,1 (-?[\d.]+),(-?[\d.]+)L(-?[\d.]+),(-?[\d.]+)A(-?[\d.]+),[\d.]+ 0 \d,1 (-?[\d.]+),(-?[\d.]+)/);
        if (n) { const v = n.slice(1).map(Number), A = [(v[0] + v[3]) / 2, (v[1] + v[4]) / 2], B = [(v[5] + v[8]) / 2, (v[6] + v[9]) / 2]; thumb = capsule(A, v[2] * 1.2, mix(A, B, 0.62), v[7] * 1.2); }
        else thumb = ops[i + 1].d; void q; }
      /* A fist is a ball: its thumb is added, on the side toward the body. */
      if (!thumbed && /^M[^C]*a/.test(p.d)) { const [x0, cy, r] = nums, cx = x0 + r, s = cx < J.Wn[0] + 20 ? 1 : -1; thumb = capsule([cx + s * r * 0.55, cy - r * 0.35], r * 0.44, [cx + s * r * 0.95, cy + r * 0.25], r * 0.34); }
      let end = i + (thumbed ? 2 : 1); while (lines(ops[end])) end++;
      /* A hand resting on the ground is lifted whole, so that the mitten stops at it. */
      const ys = /^M[^C]*a/.test(p.d) ? [nums[1] + nums[2]] : nums.filter((v, k) => k % 2), up = Math.max(0, Math.max(...ys) + 7.5);
      const out = [{ d: p.d, stroke: line, w: 10 }, ...(thumb ? [{ d: thumb, stroke: line, w: 8 }] : []), { d: p.d, fill: C.c0, part: "mitten" }, ...(thumb ? [{ d: thumb, fill: C.c0, part: "mitten-thumb" }] : [])];
      if (up) for (const o of out) o.t = `translate(0 ${f(-up)})`;
      ops.splice(i, end - i, ...out);
    }
    const cuffAt = (E, W) => { const v = unit(E, W), len = Math.hypot(W[0] - E[0], W[1] - E[1]), a = off(E, v, len - 38, 0), b = off(E, v, len - 14, 0), r = J.B.wr + 3, out = [];
      inked(out, tube(a, r, b, r + 2), C.c0, { part: "mitten-cuff" }, 7, C.rim);
      stitch(out, [-0.55, 0, 0.55].map((k) => `M${pt(off(a, v, 4, r * k))}L${pt(off(b, v, -4, r * k))}`).join(""), C.c1, 4, 80);
      return out; };
    const hands = () => ops.map((p, i) => (p.part === "mitten" ? i : -1)).filter((i) => i >= 0);
    const piping = (W, t) => ({ ...(t ? { t } : {}), d: `M${[-3, -2, -1, 0, 1, 2, 3].map((k) => pt([W[0] + J.B.hand * 0.22 * k, W[1] + (k % 2 ? 4 : -4)])).join("L")}`, stroke: C.c1, w: 4.6, min: 80 });
    const h = hands();
    if (h.length > 1) ops.splice(h[1] + (ops[h[1] + 1] && ops[h[1] + 1].part === "mitten-thumb" ? 2 : 1), 0, piping(J.Wf, ops[h[1]].t));
    if (h.length) ops.splice(h[0] + (ops[h[0] + 1] && ops[h[0] + 1].part === "mitten-thumb" ? 2 : 1), 0, piping(J.Wn, ops[h[0]].t));
    /* The near cuff lies before its hand; the far one under the board he holds. */
    const first = hands()[0];
    if (first !== undefined) ops.splice(ops.slice(0, first).map((p) => p.d).lastIndexOf(ops[first].d), 0, ...cuffAt(J.En, J.Wn));
    const slab = ops.findIndex((p) => p.part === "board"), arm = ops.findIndex((p) => p.part === "arm-near");
    ops.splice(slab >= 0 && slab < arm ? slab : arm, 0, ...cuffAt(J.Ef, J.Wf));
  }
  Object.assign(WEAR3, {
    parka: { colors: COLORS.parka, covers: ["trunk"], ...meta("parka"),
      ...sleeves(12, 0.86, (ops, a, C) => {
        /* Quilting: rings round the sleeve. */
        const rings = (p, q, r0, r1, ks) => { const v = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); return ks.map((k) => { const c = off(p, v, len * k, 0), r = r0 + (r1 - r0) * k - 3; return `M${pt(off(c, v, -3, r))}Q${pt(off(c, v, 9, 0))} ${pt(off(c, v, -3, -r))}`; }).join(""); };
        stitch(ops, (a.far ? "" : rings(a.S, a.E, a.ra, a.rb, [0.42, 0.74])) + rings(a.E, a.e, a.rb, a.rc, [0.3, 0.62]), C.c1, 3.6, 100);
        cuff(ops, a, C.c1, 13, 1); }),
      trunk(ops, T, C) { under(ops, T); const R = frame(T), { P } = R, y1 = T.hc[1] + 20, n = neck(T), w = girth(T);
        inked(ops, R.shell(12, y1, 6), C.c0, { part: "coat" }, 8, C.rim);
        for (let y = T.yc - 2; y < y1 - 34; y += 33) stitch(ops, curve([P(-1, y, 10), P(-0.5, y + 6), P(0, y + 8), P(0.5, y + 6), P(1, y, 10)]), C.c1, 3.8, 100);
        /* The ribbed hem. */
        stitch(ops, curve([P(-1, y1 - 18, 10), P(-0.5, y1 - 13), P(0, y1 - 11), P(0.5, y1 - 13), P(1, y1 - 18, 10)]), C.c1, 8, 60);
        /* Hand-warmer pockets: a slanted welt at each side. */
        for (const s of [-1, 1]) { const d = `M${pt(P(s * 0.52, y1 - 60))}L${pt(P(s * 0.72, y1 - 36))}`; stitch(ops, d, LINE, 12, 90); stitch(ops, d, C.c1, 6.5, 90); }
        /* The storm flap, with three toggles across it. */
        const fl = [n[1] + 14, T.yc + 20, (T.yc + y1) / 2 + 10, y1 + 2], edge = (dx) => fl.map((y) => [R.mid(y) + dx, y]);
        inked(ops, `M${pt(edge(-12)[0])}${run(edge(-12))}${run(edge(13).reverse())}Z`, C.c0, { min: 40 }, 6);
        for (let i = 0; i < 3; i++) { const y = T.yc + 8 + ((y1 - 40 - T.yc - 8) * i) / 2, x = R.mid(y);
          stitch(ops, `M${pt([x - 20, y])}L${pt([x + 20, y])}`, C.c1, 3.6, 90);
          inked(ops, capsule([x - 8, y], 5, [x + 8, y], 5), C.c2, { min: 56 }, 5); }
        /* The hood, lying round the shoulders, its fur trim at the opening. */
        const q = (x, y) => [n[0] + x * w * (x > 0 ? 0.8 + 0.001 * Math.min(100, T.sf) : 1), n[1] + y], up = Math.max(84, Math.min(112, n[1] - (T.sc[1] - T.B.trap - 40)));
        inked(ops, `M${pt(q(-138, -16))}C${pt(q(-142, 14 - up))} ${pt(q(-92, -14 - up))} ${pt(q(-46, -4 - up))}L${pt(q(46, -4 - up))}C${pt(q(92, -14 - up))} ${pt(q(128, 14 - up))} ${pt(q(122, -18))}C${pt(q(92, -14))} ${pt(q(70, 2))} ${pt(q(46, 14))}Q${pt(q(0, 34))} ${pt(q(-48, 14))}C${pt(q(-76, -4))} ${pt(q(-106, -16))} ${pt(q(-138, -16))}Z`, C.c0, { part: "hood" }, 7, C.rim);
        inked(ops, fluff([q(-112, -44), q(-80, -8), q(-40, 22), q(0, 32), q(40, 22), q(76, -8), q(104, -46)], 12 * w, 17), C.c2, { part: "trim" }, 7);
      },
    },
    wooltrousers: { colors: COLORS.wooltrousers, ...meta("wooltrousers"),
      leg(ops, J, C) { within(ops, J, () => { const { d, legs, R, crotch, waist, at, band } = legsCut(ops, J, { to: 0.86, g: 8 }), { P } = R;
        inked(ops, d, C.c0, { part: "trouser" }, 7, C.rim);
        for (const L of legs) {
          /* The sharp crease, down the middle of each leg. */
          const top = mix(L.H, L.K, 0.18); stitch(ops, `M${pt([top[0] + L.dir * 4, Math.max(top[1], waist + 34)])}Q${pt([L.K[0] + L.dir * 8, L.K[1]])} ${pt(off(L.e, L.u, -18, 0))}`, C.c1, 4, 80);
          turnup(ops, L, C); }
        stitch(ops, curve([P(0, waist + 16), P(0.2, waist + 28), [crotch[0] + 2, waist + 42]]), C.c1, 3.2, 130);
        for (const s of [-1, 1]) stitch(ops, `M${pt(P(s * 0.62, waist + 14))}L${pt(P(s * 0.9, waist + 40))}`, C.c1, 3.6, 110);
        inked(ops, band(17), C.c0, { min: 40 }, 6, C.rim);
        /* The buttons for braces, two pairs. */
        for (const u of [-0.62, -0.4, 0.4, 0.62]) ops.push({ d: ball(at(u, 9), 5.6), fill: C.c2, stroke: LINE, w: 2.6, min: 70 });
      }); },
    },
    furboots: { colors: COLORS.furboots, ...meta("furboots"),
      leg(ops, J, C) { within(ops, J, () => { for (const b of tallBoots(ops, J, { tall: 0.62, wide: 6 })) {
        const { X, rx, back, toe, top, u, rt } = b;
        inked(ops, b.d, C.c0, { part: "boot" }, 8, C.rim);
        /* The lug sole. */
        const lug = []; for (let i = 0; i <= 8; i++) { const x = toe - 4 - ((toe + back - 8) * i) / 8; lug.push([X(x), i % 2 ? -5 : 0]); }
        inked(ops, `M${pt([X(-back), -13])}L${pt([X(toe + 1), -13])}Q${pt([X(toe + 6), -5])} ${pt(lug[0])}L${lug.slice(1).map(pt).join("L")}Q${pt([X(-back - 5), -5])} ${pt([X(-back), -13])}Z`, C.c1, { part: "sole" }, 7, C.rim);
        stitch(ops, `M${pt([X(rx * 0.66), -13])}Q${pt([X(rx * 0.6), -24])} ${pt([X(rx * 0.96), -30])}`, C.c1, 4, 90);
        /* A strap round the ankle, and its buckle. */
        const a = off(top, u, b.len - 6, 0), strap = `M${pt(off(a, u, 0, rt - 5))}Q${pt(off(a, u, 7, 0))} ${pt(off(a, u, 0, -rt + 5))}`;
        stitch(ops, strap, LINE, 12, 80); stitch(ops, strap, C.c1, 6.5, 80);
        /* The turned-down fur cuff. */
        inked(ops, fluff([off(top, u, 3, rt + 3), off(top, u, 9, 0), off(top, u, 3, -rt - 3)], 10, 13), C.c2, { part: "trim" }, 7);
      } }); },
    },
    mittens: { colors: COLORS.mittens, ...meta("mittens"), z: Z.coat + 1,
      over(ops, J, C) { within(ops, J, () => mittenHands(ops, J, C)); },
    },
  });
}

/* ---- And from the side. ---- */
{
  const { dk, inked, stitch, ball, unit, go, tube, poly, run, seg, find, body, nape, round, arc, trunkCloth, sleeves, creases, cuff, ground, cap, turn, add, clamp, farLeg, nearLeg, tallBoot, footOff } = S;
  const turnup = (ops, t, C, far) => { inked(ops, tube(go(t.e, t.u, -16), t.rc + 3.6, go(t.e, t.u, 2), t.rc + 3), far ? lo(C.c0) : C.c0, {}, 7, C.rim);
    stitch(ops, seg(go(t.e, t.u, -11, -t.rc - 1), go(t.e, t.u, -11, t.rc + 1)), C.c1, 3.4, 90); };
  /* A fur boot in profile. */
  function boot(ops, J, C, far) {
    const b = tallBoot(J, J.B, J.leg, J.foot, { tall: 0.6, wide: 6 }), { q, u, T0, rt, w } = b, shade = (c) => (far ? lo(c) : c);
    inked(ops, b.d, shade(C.c0), { part: "boot" }, 7, C.rim);
    /* The lug sole. */
    const lugs = []; for (let i = 0; i <= 8; i++) lugs.push(q(1.78 - (2.54 * i) / 8, i % 2 ? 13 : 19));
    inked(ops, poly([q(-0.8, 5), q(1.84, 6), q(1.88, 13), ...lugs, q(-0.82, 13)]), shade(C.c1), { part: "sole" }, 5, C.rim);
    stitch(ops, `M${pt(q(1.02, 6))}Q${pt(q(0.98, -4))} ${pt(q(1.24, -9))}`, C.c1, 4, 90);
    const a = go(J.leg.F, u, 9), strap = `M${pt(go(a, u, 0, w - 3))}Q${pt(go(a, u, -6, 0))} ${pt(go(a, u, 0, -w + 3))}`;
    stitch(ops, strap, LINE, 12, 80); stitch(ops, strap, C.c1, 6.5, 80);
    inked(ops, ground(fluff([go(T0, u, -3, rt + 2), go(T0, u, -9, 0), go(T0, u, -3, -rt - 2)], 9, 13), 7), shade(C.c2), { part: "trim" }, 7);
  }
  /* A knit mitten over a fist, turned with the forearm as the fist is. */
  function mitten(ops, J, i, A, C, far) {
    const r = J.B.hand * (far ? 0.99 : 1.06), q = (x, y) => { const v = turn(x * r, y * r, -A.fa); return add(A.W, v[0], v[1]); };
    const d = ground(curve([q(-0.8, -0.4), q(0.05, -0.62), q(0.78, -0.3), q(0.9, 0.55), q(0.72, 1.32), q(0.05, 1.62), q(-0.68, 1.36), q(-0.9, 0.55), q(-0.8, -0.4)]) + "Z", 8);
    /* The thumb stands off the front, short and round. */
    const thumb = ground(cap(q(0.62, 0.0), r * 0.4, q(1.2, 0.68), r * 0.3), 8);
    const v = unit(A.E, A.W), len = Math.hypot(A.W[0] - A.E[0], A.W[1] - A.E[1]), a = go(A.E, v, len - 26), b = go(A.E, v, len - 3), rc = J.B.wr * 0.96 + 6, c0 = far ? lo(C.c0) : C.c0, out = [];
    inked(out, tube(a, rc, b, rc + 1), c0, { part: "mitten-cuff" }, 7, C.rim);
    stitch(out, [-0.55, 0, 0.55].map((k) => seg(go(a, v, 3, rc * k), go(b, v, -3, rc * k))).join(""), C.c1, 3.6, 80);
    out.push({ d, stroke: C.rim || LINE, w: 8 }, { d: thumb, stroke: C.rim || LINE, w: 8 }, { d, fill: c0, part: "mitten" }, { d: thumb, fill: c0, part: "mitten-thumb" });
    /* Where the thumb parts from the hand, and a knitted band across. */
    stitch(out, `M${pt(q(0.66, -0.06))}Q${pt(q(0.42, 0.45))} ${pt(q(0.84, 0.86))}`, LINE, 3.6, 70);
    stitch(out, `M${[0, 1, 2, 3, 4, 5, 6].map((k) => pt(q(-0.82 + k * 0.215, k % 2 ? 0.68 : 0.42))).join("L")}`, C.c1, 4.6, 80);
    ops.splice(i, ops[i + 1] && ops[i + 1].stroke === "paper" ? 2 : 1, ...out);
  }
  Object.assign(WEAR_SIDE, {
    parka: { z: Z.coat, g: 14, colors: COLORS.parka, ...meta("parka"),
      ...sleeves(11, 0.86, (ops, a, C) => {
        const rings = (p, q, r0, r1, ks) => { const v = unit(p, q), len = Math.hypot(q[0] - p[0], q[1] - p[1]); return ks.map((k) => { const c = go(p, v, len * k), r = r0 + (r1 - r0) * k - 3; return `M${pt(go(c, v, -3, r))}Q${pt(go(c, v, 9, 0))} ${pt(go(c, v, -3, -r))}`; }).join(""); };
        stitch(ops, rings(a.S, a.E, a.ra, a.rb, [0.4, 0.72]) + rings(a.E, a.e, a.rb, a.rc, [0.34, 0.64]), C.c1, 3.8, 100);
        creases(ops, a, C.c1, 130);
        cuff(ops, a, C.c1, 14, 1, 60); }),
      leg(ops, J, T, C) { trunkCloth(ops, () => {
        const g = 14, h = -T.B.thigh * 0.34, { d, R, bv, fv } = body(T, g, h), { at, tor } = T;
        inked(ops, d + nape(T, 10), C.c0, { part: "coat" }, 8, C.rim);
        for (let u = h + 62; u < tor * 0.86; u += 34) stitch(ops, curve([R.P(u + 6, 0, g - 3), R.P(u - 2, 0.35), R.P(u - 4, 0.7), R.P(u + 4, 1, g - 4)]), C.c1, 3.8, 100);
        /* The ribbed hem. */
        stitch(ops, curve([at(h + 19, bv + 4), at(h + 14, (bv + fv) / 2), at(h + 19, fv - 4)]), C.c1, 8, 60);
        /* The hand-warmer pocket. */
        const pk = `M${pt(R.P(h + 66, 0.56))}L${pt(R.P(h + 34, 0.78))}`; stitch(ops, pk, LINE, 12, 90); stitch(ops, pk, C.c1, 6.5, 90);
        /* The storm flap down the front, its toggles over the edge. */
        const us = [tor * 0.84, tor * 0.62, tor * 0.42, tor * 0.22, h + 16];
        stitch(ops, curve(us.map((u) => at(u, R.fore(u) - 8))), C.c1, 4, 70);
        for (let i = 0; i < 3; i++) { const u = tor * 0.66 - ((tor * 0.66 - h - 40) * i) / 2, e = R.fore(u) + g;
          stitch(ops, seg(at(u + 2, e - 34), at(u, e - 12)), C.c1, 3.6, 110);
          inked(ops, cap(at(u + 5, e - 14), 5.5, at(u - 5, e - 2), 5.5), C.c2, { min: 56 }, 5); }
        /* The hood, lying on the back of the shoulders, and its fur trim. */
        const bk = (u, out) => at(u, R.back(u) - g - out);
        const hood = [round(T, 200, 82), round(T, 189, 110), bk(tor * 0.98, 16), bk(tor * 0.8, 28), bk(tor * 0.62, 16), bk(tor * 0.58, -16), bk(tor * 0.72, -34), round(T, 150, 112), round(T, 120, 100), round(T, 100, 84), round(T, 150, 78)];
        inked(ops, blob(hood, 0.8), C.c0, { part: "hood" }, 7, C.rim);
        inked(ops, fluff([bk(tor * 0.72, 4), bk(tor * 0.74, -30), round(T, 152, 112), round(T, 122, 100), round(T, 96, 94), round(T, 66, 98)], 10 * T.hs, 14), C.c2, { part: "trim" }, 7);
      }); },
    },
    wooltrousers: { z: Z.legs, colors: COLORS.wooltrousers, ...meta("wooltrousers"),
      far(ops, J, C) { const t = farLeg(ops, J, C, { g: 6, to: 0.78 }); turnup(ops, t, C, true); },
      leg(ops, J, T, C) {
        const L = J.leg, { t, R, W, band } = nearLeg(ops, J, T, C, { g: 6, to: 0.78 }), { u, v, e, ra, rb, rc } = t;
        /* The sharp crease, down the front of the leg. */
        stitch(ops, seg(go(L.H, v, 14, -ra * 0.5), go(L.K, v, -rb * 0.5, -rb * 0.56)) + seg(go(L.K, u, rb * 0.6, -rc * 0.45), go(e, u, -18, -rc * 0.5)), C.c1, 4, 80);
        turnup(ops, t, C, false);
        S.kneeFold(ops, L, t);
        inked(ops, band(18), C.c0, { min: 40 }, 6, C.rim);
        for (const k of [0.62, 0.84]) ops.push({ d: ball(R.P(W - 9, k), 5.6), fill: C.c2, stroke: LINE, w: 2.6, min: 70 });
        stitch(ops, seg(R.P(W - 22, 0.62), R.P(W - 48, 0.86)), C.c1, 3.6, 110);
        S.lift(ops);
      },
    },
    furboots: { z: Z.legs + 0.5, colors: COLORS.furboots, ...meta("furboots"),
      far(ops, J, C) { footOff(ops, true); boot(ops, J, C, true); },
      leg(ops, J, T, C) { footOff(ops, false); boot(ops, J, C, false); },
    },
    mittens: { z: Z.coat + 1, colors: COLORS.mittens, ...meta("mittens"),
      over(ops, T, { arms }, C) {
        const hand = (far) => { for (let i = ops.length - 1; i >= 0; i--) if (ops[i].part === "hand" && ops[i].fill && (ops[i].tone === "far") === far) return i; return -1; };
        for (const [A, far] of [[arms[0], false], [arms[1], true]]) { const i = hand(far); if (i >= 0) mitten(ops, T, i, A, C, far); }
      },
    },
  });
}
