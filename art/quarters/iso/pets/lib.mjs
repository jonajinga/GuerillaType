/* The pets' drawing library (design batch D14): shapes with their bounds, a frame to draw a part in its own
   place and turn, the coats, and the drawing of a sprite.

   A sprite is a list of shapes { d, r, bb, ... } in the pet's own units: the floor square is K_DOG = 122 units
   (the scene's dog, scene/inside.mjs), the ground is y = 0, the pet faces +x. r is the role, which names the
   variable the shape is filled with:
     fur (--pf) the coat; ph (--ph) a lighter tone; ps (--ps) the shade (also far legs); mark (--pm) the markings,
     belly (--pb) underside, face and the light parts; wing (--pw) wings, fins and shells; nose (--pn);
     eye (--pe, paper), pupil (--pp, ink), glint (--pg, paper); band (--pa) the collar (a bandana color).
   A line is stroked in --pi (the ink that shows on this coat). Every shape has an outline ring of --po
   (ink on the light page, paper on the dark page) round the silhouette, so the outer edge holds 3:1 on
   both pages; a fur shape is lit by a copy of itself moved up and left, clipped to the fur, so the lower
   right shows the shade (one light, top left; art/STANDARD.md, section 3). */
export const K_DOG = 122;
export const OW = 3.4;         // the outline ring, in units: 0.9 px at room scale (S = 32), about 1 px as the kit draws it
export const LIT = [-2.4, -3.2];
export const r1 = (v) => Math.round(v * 10) / 10;
const f = (v) => String(r1(v)).replace(/^(-?)0\./, "$1.");

/* ---- shapes in a frame -------------------------------------------------- */
export class Fr {
  constructor(x = 0, y = 0, rot = 0, fx = 1, sc = 1) { this.x = x; this.y = y; this.rot = rot * Math.PI / 180; this.fx = fx; this.sc = sc; this.c = Math.cos(this.rot); this.s = Math.sin(this.rot); }
  p([x, y]) { const X = x * this.fx * this.sc, Y = y * this.sc; return [this.x + X * this.c - Y * this.s, this.y + X * this.s + Y * this.c + Fr.DY]; }
  ang(a) { return this.rot + this.fx * a; }
  sh(d, bb, r, o = {}) { return { d, bb, r, ...o }; }
  ell(cx, cy, rx, ry, r, o = {}) {
    ry = ry ?? rx; const [X, Y] = this.p([cx, cy]), a = this.ang((o.rot || 0) * Math.PI / 180), RX = rx * this.sc, RY = ry * this.sc, ca = Math.cos(a), sa = Math.sin(a);
    const ex = Math.hypot(RX * ca, RY * sa), ey = Math.hypot(RX * sa, RY * ca), deg = a * 180 / Math.PI;
    const p1 = [X - RX * ca, Y - RX * sa], p2 = [X + RX * ca, Y + RX * sa];
    const d = `M${f(p1[0])},${f(p1[1])}A${f(RX)},${f(RY)} ${f(deg)} 1 0 ${f(p2[0])},${f(p2[1])}A${f(RX)},${f(RY)} ${f(deg)} 1 0 ${f(p1[0])},${f(p1[1])}Z`;
    return this.sh(d, [X - ex, Y - ey, X + ex, Y + ey], r, o);
  }
  /* a capsule, tapered when w2 differs: the hull of two circles */
  cap(a, b, w1, w2, r, o = {}) {
    if (typeof w2 === "string") { o = r || {}; r = w2; w2 = w1; }
    const A = this.p(a), B = this.p(b), r1_ = w1 * this.sc / 2, r2_ = (w2 ?? w1) * this.sc / 2;
    const dx = B[0] - A[0], dy = B[1] - A[1], dd = Math.hypot(dx, dy) || 1e-6, ph = Math.atan2(dy, dx);
    const al = Math.acos(Math.max(-1, Math.min(1, (r1_ - r2_) / dd)));
    const pt = (C, rr, th) => [C[0] + rr * Math.cos(th), C[1] + rr * Math.sin(th)];
    const a1 = pt(A, r1_, ph + al), b1 = pt(B, r2_, ph + al), b2 = pt(B, r2_, ph - al), a2 = pt(A, r1_, ph - al);
    const d = `M${f(a1[0])},${f(a1[1])}L${f(b1[0])},${f(b1[1])}A${f(r2_)},${f(r2_)} 0 ${2 * al > Math.PI ? 1 : 0} 0 ${f(b2[0])},${f(b2[1])}L${f(a2[0])},${f(a2[1])}A${f(r1_)},${f(r1_)} 0 ${2 * Math.PI - 2 * al > Math.PI ? 1 : 0} 0 ${f(a1[0])},${f(a1[1])}Z`;
    return this.sh(d, [Math.min(A[0] - r1_, B[0] - r2_), Math.min(A[1] - r1_, B[1] - r2_), Math.max(A[0] + r1_, B[0] + r2_), Math.max(A[1] + r1_, B[1] + r2_)], r, o);
  }
  /* a smooth closed blob through points */
  blob(pts, r, o = {}) {
    const q = pts.map((p) => this.p(p)), n = q.length, g = (i) => q[(i + n) % n];
    let d = `M${f(q[0][0])},${f(q[0][1])}`;
    for (let i = 0; i < n; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`; }
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    return this.sh(d + "Z", [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], r, o);
  }
  /* a straight-edged polygon */
  poly(pts, r, o = {}) {
    const q = pts.map((p) => this.p(p)), xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    return this.sh("M" + q.map((p) => `${f(p[0])},${f(p[1])}`).join("L") + "Z", [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], r, o);
  }
  /* an open curve through points (a line, stroked) */
  curve(pts, o = {}) {
    const q = pts.map((p) => this.p(p)), n = q.length, g = (i) => q[Math.max(0, Math.min(n - 1, i))];
    let d = `M${f(q[0][0])},${f(q[0][1])}`;
    for (let i = 0; i < n - 1; i++) { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); d += `C${f(p1[0] + (p2[0] - p0[0]) / 6)},${f(p1[1] + (p2[1] - p0[1]) / 6)} ${f(p2[0] - (p3[0] - p1[0]) / 6)},${f(p2[1] - (p3[1] - p1[1]) / 6)} ${f(p2[0])},${f(p2[1])}`; }
    const xs = q.map((p) => p[0]), ys = q.map((p) => p[1]);
    return this.sh(d, [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)], "line", { sw: 1.6, ...o, sil: false });
  }
}
export const F0 = new Fr();
/* two-bone leg: the knee of a leg from root to foot, bending toward dir (+1 forward, -1 back) */
Fr.DY = 0; // a drawing-wide vertical shift, used to settle a pose's lowest silhouette point on y = 0
export function knee(root, foot, l1, l2, dir) {
  let dx = foot[0] - root[0], dy = foot[1] - root[1], d = Math.hypot(dx, dy);
  const m = (l1 + l2) * 0.999; if (d > m) { dx *= m / d; dy *= m / d; d = m; foot = [root[0] + dx, root[1] + dy]; }
  const a = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)), ux = dx / d, uy = dy / d;
  const k1 = [root[0] + ux * a - uy * h, root[1] + uy * a + ux * h], k2 = [root[0] + ux * a + uy * h, root[1] + uy * a - ux * h];
  return { knee: (k1[0] - root[0]) * dir >= (k2[0] - root[0]) * dir ? k1 : k2, foot };
}

/* ---- the coats ------------------------------------------------------------- */
const INK = "#1d1c1a", PAPER = "#f4f1ea";
export const PAGES = { light: { bg: PAPER, edge: INK }, dark: { bg: INK, edge: PAPER } };
const hexRGB = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export const mix = (a, b, t) => { const A = hexRGB(a), B = hexRGB(b); return "#" + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, "0")).join(""); };
const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
export const lum = (h) => { const [r, g, b] = hexRGB(h); return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b); };
export const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
/* a coat from its colors: fur; belly (the light parts); mark; wing (wings, fins, shells); nose */
export function coat(id, name, c) {
  const fur = c.fur, dark = lum(fur) < 0.2;
  const nose = c.nose || (dark ? mix(fur, PAPER, 0.5) : INK);
  return { id, name, fur, ph: mix(fur, PAPER, 0.2), ps: mix(fur, INK, 0.24), mark: c.mark || mix(fur, INK, 0.45), belly: c.belly || mix(fur, PAPER, 0.55), wing: c.wing || mix(fur, INK, 0.3), nose,
    pi: dark ? PAPER : INK, pl: dark ? mix(fur, PAPER, 0.35) : mix(fur, INK, 0.5), pe: PAPER, pp: INK, pg: PAPER, ...(c.extra || {}) };
}
export const BANDS = [["red", "Red", "#C8372D"], ["orange", "Orange", "#C9661C"], ["gold", "Gold", "#B08A12"], ["green", "Green", "#3E8E4F"], ["teal", "Teal", "#1F8585"], ["blue", "Blue", "#2F6FD0"],
  ["purple", "Purple", "#8350C8"], ["pink", "Pink", "#C94C78"], ["olive", "Olive drab", "#6E7D2C"], ["coyote", "Coyote", "#A57A43"], ["slate", "Slate", "#5E7790"], ["cream", "Cream", "#E9DFC6"]];
/* the style attribute that sets a coat, a page and a collar */
export function style(ct, page, band = "#C8372D") {
  const v = { pf: ct.fur, ph: ct.ph, ps: ct.ps, pm: ct.mark, pb: ct.belly, pw: ct.wing, pn: ct.nose, pi: ct.pi, pl: ct.pl, pe: ct.pe, pp: ct.pp, pg: ct.pg, pa: band, po: PAGES[page].edge };
  for (const [k, x] of Object.entries(ct.extra || {})) v[k] = x;
  return Object.entries(v).map(([k, x]) => `--${k}:${x}`).join(";");
}
/* every variable a coat sets, for the check */
export const COAT_VARS = ["pf", "ph", "ps", "pm", "pb", "pw", "pn", "pi", "pl", "pe", "pp", "pg", "pa", "po"];

/* ---- drawing a sprite ---------------------------------------------------- */
const FILL = { fur: "pf", ph: "ph", ps: "ps", mark: "pm", belly: "pb", wing: "pw", nose: "pn", eye: "pe", pupil: "pp", glint: "pg", band: "pa", accent: "pa", gor: "pp" };
const SIL = new Set(["fur", "ph", "ps", "belly", "wing", "gor"]);
const inRing = (s) => (SIL.has(s.r) || s.ring) && !s.fx && s.sil !== false;
export const bboxOf = (shapes, test = inRing) => {
  const b = [Infinity, Infinity, -Infinity, -Infinity];
  for (const s of shapes) if (test(s)) { b[0] = Math.min(b[0], s.bb[0]); b[1] = Math.min(b[1], s.bb[1]); b[2] = Math.max(b[2], s.bb[2]); b[3] = Math.max(b[3], s.bb[3]); }
  return b;
};
/* the SVG group of a sprite. o.id is the prefix of its clip id; o.ring false leaves the outline off */
export function draw(shapes, o = {}) {
  const id = `${o.id || "p"}c`, sil = shapes.filter((s) => SIL.has(s.r) && !s.fx && s.sil !== false);
  const ix = new Map(sil.map((s, i) => [s, i])), ref = (s) => ix.has(s) ? `<use href="#${id}${ix.get(s)}"/>` : `<path d="${s.d}"/>`; // a path is written once and used again
  const ring = o.ring === false ? "" : `<g fill="var(--po)" stroke="var(--po)" stroke-width="${f(OW * 2)}" stroke-linejoin="round" stroke-linecap="round">${sil.map((s) => `<path id="${id}${ix.get(s)}" d="${s.d}"/>`).join("")}</g>`;
  const furs = shapes.filter((s) => (s.r === "fur" || s.r === "ph") && !s.fx && s.sil !== false && !s.nolit);
  const clip = `<clipPath id="${id}">${shapes.filter((s) => SIL.has(s.r) && s.r !== "wing" && !s.fx && s.sil !== false).map(ref).join("")}</clipPath>`;
  let body = "";
  for (const s of shapes) {
    if (s.r === "line") { body += `<path d="${s.d}" fill="none" stroke="var(--${s.c || "pi"})" stroke-width="${f(s.sw)}" stroke-linecap="round" stroke-linejoin="round"${s.op ? ` opacity="${s.op}"` : ""}/>`; continue; }
    const fill = `var(--${FILL[s.r]})`, st = s.ln ? ` stroke="var(--pl)" stroke-width="1.3" stroke-linejoin="round"` : "";
    if (s.clip) { body += `<g clip-path="url(#${id})"><path d="${s.d}" fill="${fill}"${st}/></g>`; continue; }
    if (s.r === "fur") body += `<path d="${s.d}" fill="var(--ps)"${st}/><g clip-path="url(#${id})">${ix.has(s) ? `<use href="#${id}${ix.get(s)}"` : `<path d="${s.d}"`} fill="${fill}" transform="translate(${LIT[0]} ${LIT[1]})"/></g>`;
    else body += `<path d="${s.d}" fill="${fill}"${st}${s.op ? ` fill-opacity="${s.op}"` : ""}/>`;
  }
  void furs;
  return `<g>${clip}${ring}${body}</g>`;
}
/* an <svg> of a sprite on its own, padded, with the coat's variables as its style */
export function sprite(shapes, o = {}) {
  const b = bboxOf(shapes, (s) => s.sil !== false && (SIL.has(s.r) || s.ring || s.fx)), pad = OW + 3;
  const x0 = Math.floor(b[0] - pad), y0 = Math.floor(b[1] - pad), w = Math.ceil(b[2] - b[0] + 2 * pad), h = Math.ceil(b[3] - b[1] + 2 * pad), k = o.k ?? 1;
  const g = draw(shapes, o);
  return { svg: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x0} ${y0} ${w} ${h}" width="${Math.round(w * k)}" height="${Math.round(h * k)}"${o.style ? ` style="${o.style}"` : ""}>${g}</svg>`, g, x0, y0, w, h, bb: b };
}
export const mirror = (g, cx = 0) => `<g transform="translate(${f(2 * cx)} 0) scale(-1 1)">${g}</g>`;
