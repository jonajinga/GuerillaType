/* The eye in each of the ten faces (the owner, November 30, 2026: "the
   eyes are great for the original face but need to be redone for the
   other faces just as well").

   Every face's eye is the original eye (eye.mjs, EYE and IRIS; the far
   eye, fareye.mjs) with only what the expression moves:

     open eyes   the same almond, iris, pupil and catchlight, cut by a
                 lid. An upper lid comes down over the white and the top
                 of the iris; a lower lid comes up under it. The face
                 around the eye is ink, so a lid is only the edge of the
                 white: the iris may run under it, and the pupil is cut
                 with the white so a dark pupil never shows on the lid in
                 the dark theme; the catchlight too, where its middle
                 shows.
     surprised   the almond opened: rounder and taller about its center,
                 the iris smaller in it, white all round.
     closed      a paper lash line from corner to corner, thickest in the
                 middle and drawn to a point at each corner: along the
                 lower lid at rest (calm), along the upper lid in a happy
                 crescent (proud), and a squeezed chevron for the wink.

   A lid is given in the eye's own frame: u runs from the inner corner
   (-1, toward the nose) to the outer corner (1); w from the top of the
   almond (-1) to its bottom (1), measured across the eye's axis. The far
   eye is the near eye mirrored in u, so both inner corners point at the
   nose. Everything is on the 96 grid, ink and paper only (art/STANDARD.md,
   section 3); scripts/gen-mark.mjs writes it into lib/og/picture.js. */

import { path as ptsPath } from "./geom.mjs";

/* The line of white between a lid and the iris under it, in grid units. */
const GAP = 0.16;
const r4 = (n) => { const r = Math.round(n * 10000) / 10000; return Object.is(r, -0) ? "0" : String(r); };

/* ---- cubic segments ---- */
/* A path of M, L, C and Z (absolute) as cubic segments [p0, c1, c2, p3]. */
export function segments(d) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  let i = 0, cmd = "", cur = null, start = null;
  const out = [];
  const pt = () => [parseFloat(tok[i++]), parseFloat(tok[i++])];
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "M") { cur = start = pt(); cmd = "L"; }
    else if (cmd === "L") { const p = pt(); out.push([cur, lerp(cur, p, 1 / 3), lerp(cur, p, 2 / 3), p]); cur = p; }
    else if (cmd === "C") { const a = pt(), b = pt(), p = pt(); out.push([cur, a, b, p]); cur = p; }
    else if (cmd === "Z") { if (Math.hypot(cur[0] - start[0], cur[1] - start[1]) > 1e-9) out.push([cur, lerp(cur, start, 1 / 3), lerp(cur, start, 2 / 3), start]); cur = start; }
  }
  return out;
}
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const at = ([p0, c1, c2, p3], t) => {
  const s = 1 - t;
  return [0, 1].map((k) => s * s * s * p0[k] + 3 * s * s * t * c1[k] + 3 * s * t * t * c2[k] + t * t * t * p3[k]);
};
/* De Casteljau: the part of a segment from t0 to t1. */
function part(seg, t0, t1) {
  const split = ([p0, c1, c2, p3], t) => {
    const a = lerp(p0, c1, t), b = lerp(c1, c2, t), c = lerp(c2, p3, t), d = lerp(a, b, t), e = lerp(b, c, t), m = lerp(d, e, t);
    return [[p0, a, d, m], [m, e, c, p3]];
  };
  let s = seg;
  if (t1 < 1) s = split(s, t1)[0];
  if (t0 > 0) s = split(s, t0 / t1)[1];
  return s;
}
export const segPath = (segs) => `M${r4(segs[0][0][0])},${r4(segs[0][0][1])} ` + segs.map(([, a, b, p]) => `C${r4(a[0])},${r4(a[1])} ${r4(b[0])},${r4(b[1])} ${r4(p[0])},${r4(p[1])}`).join(" ") + " Z";
/* A circle as four cubic segments (clockwise on screen, as the almond). */
export function circleSegs(cx, cy, r) {
  const k = 0.5522847498 * r;
  const P = [[cx + r, cy], [cx, cy + r], [cx - r, cy], [cx, cy - r]];
  const T = [[0, 1], [-1, 0], [0, -1], [1, 0]];
  return P.map((p, i) => {
    const q = P[(i + 1) % 4], tp = T[i], tq = T[(i + 1) % 4];
    return [p, [p[0] + tp[0] * k, p[1] + tp[1] * k], [q[0] - tq[0] * k, q[1] - tq[1] * k], q];
  });
}

/* ---- the eye's frame ---- */
/* The eye's frame: level with the face, turned as the glasses are
   (TILT), centered on the almond's box; u is -1 and 1 at the almond's
   ends and w -1 and 1 at its top and bottom, measured in that turn. */
export const TILT = -8 * Math.PI / 180;
export function frameOf(pts, inner = "left") {
  const segs = segments(ptsPath(pts));
  const cos = Math.cos(TILT), sin = Math.sin(TILT);
  const rot = ([x, y]) => [x * cos + y * sin, -x * sin + y * cos];
  let u0 = Infinity, u1 = -Infinity, w0 = Infinity, w1 = -Infinity;
  for (const s of segs) for (let i = 0; i <= 64; i++) { const [a, b] = rot(at(s, i / 64)); u0 = Math.min(u0, a); u1 = Math.max(u1, a); w0 = Math.min(w0, b); w1 = Math.max(w1, b); }
  const cu = (u0 + u1) / 2, cw = (w0 + w1) / 2, hu = (u1 - u0) / 2, hw = (w1 - w0) / 2;
  const sx = inner === "left" ? 1 : -1;
  const toG = ([u, w]) => { const a = cu + u * sx * hu, b = cw + w * hw; return [a * cos - b * sin, a * sin + b * cos]; };
  const fromG = (p) => { const [a, b] = rot(p); return [((a - cu) / hu) * sx, (b - cw) / hw]; };
  return { toG, fromG, segs, half: hu, height: 2 * hw };
}

/* A lid: w at the inner corner, the middle and the outer corner, joined
   by a parabola in u. */
const lidW = ([a, b, c]) => (u) => b + (c - a) / 2 * u + (a + c - 2 * b) / 2 * u * u;

/* The part of a closed run of segments on one side of a lid: below it
   (an upper lid) or above it (a lower lid). The cut is the lid's own
   curve, drawn between the two places it crosses the outline. */
function clip(segs, F, lid, below) {
  const W = lidW(lid);
  const g = (p) => { const [u, w] = F.fromG(p); return below ? w - W(u) : W(u) - w; };
  const pieces = [];
  for (const s of segs) {
    const ts = [0];
    const N = 96;
    let prev = g(at(s, 0));
    for (let i = 1; i <= N; i++) {
      const cur = g(at(s, i / N));
      if ((prev < 0) !== (cur < 0)) {
        let a = (i - 1) / N, b = i / N;
        for (let k = 0; k < 50; k++) { const m = (a + b) / 2; ((g(at(s, a)) < 0) === (g(at(s, m)) < 0)) ? (a = m) : (b = m); }
        ts.push((a + b) / 2);
      }
      prev = cur;
    }
    ts.push(1);
    for (let i = 0; i + 1 < ts.length; i++) {
      const t0 = ts[i], t1 = ts[i + 1];
      if (t1 - t0 < 1e-9) continue;
      if (g(at(s, (t0 + t1) / 2)) > 0) pieces.push({ seg: part(s, t0, t1), cutEnd: i + 1 < ts.length - 1, cutStart: i > 0 });
    }
  }
  if (!pieces.length) return [];
  if (pieces.length === segs.length && pieces.every((p) => !p.cutEnd && !p.cutStart)) return segs;
  /* Walk round: after a piece that ends on the lid, follow the lid to
     where the next piece starts. */
  const out = [];
  for (let i = 0; i < pieces.length; i++) {
    const p = pieces[i], q = pieces[(i + 1) % pieces.length];
    out.push(p.seg);
    const end = p.seg[3], start = q.seg[0];
    if (Math.hypot(end[0] - start[0], end[1] - start[1]) > 1e-6) out.push(lidSeg(F, W, end, start));
  }
  return tidy(out);
}
/* No point closer than a quarter unit to the next (art/STANDARD.md,
   section 8): a sliver of outline left beside a cut is folded into the
   curve next to it, never into the lid, so the lid stays its own curve
   (a lid itself shorter than that is folded into the curve before it). */
const MIN_STEP = 0.27;
const LID = new WeakSet();
function tidy(segs) {
  const out = segs.slice();
  for (let i = 0; i < out.length && out.length > 3;) {
    const [a, , , b] = out[i];
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) >= MIN_STEP) { i++; continue; }
    const n = out.length, j = (i - 1 + n) % n, k = (i + 1) % n;
    if (!LID.has(out[j]) || LID.has(out[i])) {
      /* the curve before it ends where the sliver ended */
      const [p0, c1, c2, p3] = out[j], dx = b[0] - p3[0], dy = b[1] - p3[1];
      out[j] = [p0, c1, [c2[0] + dx, c2[1] + dy], b];
    } else {
      /* the curve after it starts where the sliver started */
      const [p0, c1, c2, p3] = out[k], dx = a[0] - p0[0], dy = a[1] - p0[1];
      out[k] = [a, [c1[0] + dx, c1[1] + dy], c2, p3];
    }
    out.splice(i, 1);
    i = 0;
  }
  return out;
}
/* The lid between two points on it: the parabola, as a cubic, in u. */
function lidSeg(F, W, A, B) {
  const [ua] = F.fromG(A), [ub] = F.fromG(B);
  const N = 3, pts = [];
  for (let i = 0; i <= N; i++) { const u = ua + (ub - ua) * i / N; pts.push(F.toG([u, W(u)])); }
  /* Through four points on the curve at u thirds: the cubic that meets them. */
  const [p0, p1, p2, p3] = pts;
  const c1 = [0, 1].map((k) => (-5 * p0[k] + 18 * p1[k] - 9 * p2[k] + 2 * p3[k]) / 6);
  const c2 = [0, 1].map((k) => (2 * p0[k] - 9 * p1[k] + 18 * p2[k] - 5 * p3[k]) / 6);
  const seg = [A, c1, c2, B];
  LID.add(seg);
  return seg;
}
const inside = (F, lids) => (p) => {
  const [u, w] = F.fromG(p);
  return (!lids.upper || w > lidW(lids.upper)(u)) && (!lids.lower || w < lidW(lids.lower)(u));
};

/* The almond's two corners in the frame (eye.mjs: its first and fourth
   points), and the straight line between them. */
const cornersOf = (F, pts) => {
  const A = F.fromG(pts[0]), B = F.fromG(pts[3]);
  const [L, R] = A[0] < B[0] ? [A, B] : [B, A];
  return { L, R, mid: (u) => L[1] + (R[1] - L[1]) * (u - L[0]) / (R[0] - L[0]) };
};
/* A band along w(u) from u0 to u1: `width` thick (grid units) in the
   middle, drawn to a point at both ends. */
function band(F, W, u0, u1, width, power = 0.7) {
  const N = 10, top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const t = i / N, u = u0 + (u1 - u0) * t, th = width * Math.pow(Math.sin(Math.PI * t), power) / 2;
    const p = F.toG([u, W(u)]);
    const e = 0.001, q = F.toG([u + e, W(u + e)]), dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy);
    const n = [-dy / l, dx / l];
    top.push([p[0] - n[0] * th, p[1] - n[1] * th]);
    bot.push([p[0] + n[0] * th, p[1] + n[1] * th]);
  }
  return ptsPath([[...top[0], 0], ...top.slice(1, -1), [...top[N], 0], ...bot.slice(1, -1).reverse()]);
}
/* A closed eye: the lash line from corner to corner, bowed (bow in w:
   down for an eye at rest, up for a happy one). */
function lashLine(F, C, bow, width) {
  const span = C.R[0] - C.L[0];
  const W = (u) => { const t = (u - C.L[0]) / span; return C.mid(u) + bow * 4 * t * (1 - t); };
  return band(F, W, C.L[0], C.R[0], width);
}
/* A squeezed eye: a chevron pointing at the nose, its tip at the inner
   corner and its two arms out to the outer corner's height, above and
   below the line between the corners, each to a point. */
function chevron(F, C, width, open) {
  const tipU = -0.88, endU = 0.86;
  const arm = (dw) => (u) => { const t = (u - tipU) / (endU - tipU); return C.mid(u) + dw * t * (1 + 0.25 * (1 - t)); };
  return band(F, arm(-open), tipU, endU, width, 0.45) + " " + band(F, arm(open), tipU, endU, width, 0.45);
}

/* ---- the ten faces ---- */
/* upper / lower: the lids; open: the surprised eye's opening (taller,
   narrower); closed: "calm", "proud" or "wink"; glint: false where the
   look is dull (sleepy, tired). For the far eye, `far` overrides. */
export const EXPRESSIONS = {
  original: {},
  /* The lids drawn down toward the nose in a hard squint, the lower lid
     tensed up a little: a fixed, set look. */
  determined: { upper: [0.35, -0.42, -0.75], lower: [1.0, 0.85, 0.95] },
  /* Opened wide: taller and rounder, white all round a smaller iris. */
  surprised: { open: { tall: 1.42, wide: 0.94, iris: 0.86 } },
  /* The near eye squeezed shut; the far eye open (a wink's far eye is the
     original's). */
  wink: { closed: "wink", far: {} },
  /* Shut and at rest: the lash line along the lower lid. */
  calm: { closed: "calm" },
  /* The broad smile lifts the cheeks: the lower lid pushed up into a
     crescent under an open eye. */
  grin: { lower: [0.7, 0.2, 0.55] },
  /* The upper lid most of the way down and soft, the iris a half moon
     under it. */
  sleepy: { upper: [-0.2, -0.28, -0.22], glint: false },
  /* One lid down flat, the other eye wider: a doubtful look. */
  skeptical: { upper: [-0.35, -0.38, -0.38], far: { upper: [-0.95, -0.95, -0.85] } },
  /* Shut in a happy crescent, the lash line bowed up along the upper lid. */
  proud: { closed: "proud" },
  /* Heavy lids that droop toward the outer corner, a little bag below. */
  tired: { upper: [-0.3, -0.3, -0.05], lower: [1.0, 0.85, 0.95], glint: false },
};

/* The eye for one face: [id, class, d] on the 96 grid, in drawing order
   (the almond, the iris, the pupil, the catchlight; a closed eye is the
   almond's part alone). pts and iris: the almond and its iris (eye.mjs);
   inner: which side is toward the nose; far: the far eye. glint: the
   catchlight's center offset and radius from the iris, as the original. */
export function expressionEye(face, { pts, iris, inner = "left", far = false, glint, pupil }) {
  const base = EXPRESSIONS[face] || EXPRESSIONS.original;
  const ex = far && base.far ? { ...base, ...base.far, closed: base.far.closed } : base;
  const F = frameOf(pts, inner);
  const C = cornersOf(F, pts);
  const lash = 0.42 * (F.half / 1.65);
  if (ex.closed === "calm") return [["eye", "paper", lashLine(F, C, 0.55, lash)]];
  if (ex.closed === "proud") return [["eye", "paper", lashLine(F, C, -0.9, lash)]];
  if (ex.closed === "wink") return [["eye", "paper", chevron(F, C, lash * 0.95, 0.95)]];

  let white = F.segs, I = { ...iris };
  if (ex.open) {
    /* about the almond's middle, in its own frame */
    const { tall, wide, iris: ik } = ex.open;
    const map = (p) => { const [u, w] = F.fromG(p); return F.toG([u * wide, w * tall]); };
    white = F.segs.map((s) => s.map(map));
    const [iu, iw] = F.fromG([iris.cx, iris.cy]);
    const ic = F.toG([iu * 0.55, iw * 0.4]);
    I = { cx: ic[0], cy: ic[1], r: iris.r * ik };
  }
  if (ex.upper) white = clip(white, F, ex.upper, true);
  if (ex.lower) white = clip(white, F, ex.lower, false);
  /* The iris and the pupil stop a lid's width short of the lid, so a
     line of white parts them from it and the lid reads as a lid. */
  const gap = GAP / (F.height / 2);
  const lids = { upper: ex.upper && ex.upper.map((w) => w + gap), lower: ex.lower && ex.lower.map((w) => w - gap) };
  const cut = (segs) => { let q = segs; if (lids.upper) q = clip(q, F, lids.upper, true); if (lids.lower && q.length) q = clip(q, F, lids.lower, false); return q; };
  const out = [["eye", "paper", segPath(white)]];
  const round = (cx, cy, r) => { const c = circleSegs(cx, cy, r), q = cut(c); return !q.length ? "" : q === c ? circlePath(cx, cy, r) : segPath(q); };
  const id = round(I.cx, I.cy, I.r);
  if (id) out.push(["iris", "ink", id]);
  /* the pupil and catchlight keep the original's place in the iris */
  const k = I.r / iris.r;
  const pc = [I.cx + pupil.dx * k, I.cy + pupil.dy * k], pr = pupil.r * k;
  const pd = round(pc[0], pc[1], pr);
  if (pd) out.push(["pupil", "pupil", pd]);
  const gc = [I.cx + glint.dx * k, I.cy + glint.dy * k], gr = glint.r * Math.max(k, 0.9);
  /* the catchlight, cut by the lids as the pupil is, where its middle shows */
  if (ex.glint !== false && inside(F, lids)(gc)) { const gd = round(gc[0], gc[1], gr); if (gd) out.push(["glint", "glint", gd]); }
  return out;
}
const circlePath = (cx, cy, r) => `M${r4(cx - r)},${r4(cy)} A${r4(r)},${r4(r)} 0 1 0 ${r4(cx + r)},${r4(cy)} A${r4(r)},${r4(r)} 0 1 0 ${r4(cx - r)},${r4(cy)} Z`;
