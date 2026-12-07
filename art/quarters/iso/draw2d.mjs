/* Small 2D drawing helpers for the garden (D24) and the yard (D26): shapes drawn in screen pixels from a ground
   anchor, in the nature kit's manner (art/quarters/iso/nature.mjs): the ink outline, then a base tone, a shadow
   tone on the side away from the light and a highlight on the side toward it (art/STANDARD.md, section 3).
   Light is upper left on the screen in every view; a mirrored view mirrors the shape, never the light.
   Every color is var(--vb-...), the kit's own tokens. Nothing here edits the kit. */

export const LINE = "var(--vb-line)", SHADOW = "var(--vb-shadow)";
export const V = (n) => `var(--vb-${n})`;
export const tri = (m) => [m + "-hi", m, m + "-lo"];
export const f1 = (v) => { v = Math.round(v * 10) / 10; return v === 0 ? 0 : v; };
const nf = (v) => String(f1(v)).replace(/^(-?)0\./, "$1.");
export const rnd = (seed) => { let a = seed | 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
export const hashStr = (s) => { let h = 7; for (const ch of String(s)) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };

/* ---- path text ------------------------------------------------------------------------------------ */
const join = (a) => { let s = "", dot = false; a.forEach((v, i) => { const t = nf(v); if (i && t[0] !== "-" && !(t[0] === "." && dot)) s += " "; s += t; dot = t.includes("."); }); return s; };
/* a polyline or a smooth chain through points (midpoint technique); closed: a loop */
export function poly(pts, close = true) { let d = "M" + join(pts[0]); for (let i = 1; i < pts.length; i++) d += "L" + join(pts[i]); return d + (close ? "z" : ""); }
export function smooth(pts, close = false) {
  const n = pts.length;
  if (close) {
    const m = (i) => [(pts[i % n][0] + pts[(i + 1) % n][0]) / 2, (pts[i % n][1] + pts[(i + 1) % n][1]) / 2];
    let d = "M" + join(m(n - 1));
    for (let i = 0; i < n; i++) d += "Q" + join(pts[i]) + " " + join(m(i));
    return d + "z";
  }
  let d = "M" + join(pts[0]);
  for (let i = 1; i < n - 1; i++) d += "Q" + join(pts[i]) + " " + join([(pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2]);
  return d + "L" + join(pts[n - 1]);
}
/* an ellipse (rotated by rot radians) as two arcs */
export function ell(cx, cy, rx, ry, rot = 0) {
  const c = Math.cos(rot), s = Math.sin(rot), a = [cx - rx * c, cy - rx * s], b = [cx + rx * c, cy + rx * s], deg = (rot * 180) / Math.PI;
  return `M${join(a)}A${join([rx, ry])} ${nf(deg)} 1 0 ${join(b)}A${join([rx, ry])} ${nf(deg)} 1 0 ${join(a)}z`;
}
/* the points of an ellipse between two parameter angles (degrees, screen: 0 right, 90 down) */
const ellPts = (cx, cy, rx, ry, rot, a0, a1, n) => Array.from({ length: n + 1 }, (_, i) => { const t = ((a0 + ((a1 - a0) * i) / n) * Math.PI) / 180, x = rx * Math.cos(t), y = ry * Math.sin(t); return [cx + x * Math.cos(rot) - y * Math.sin(rot), cy + x * Math.sin(rot) + y * Math.cos(rot)]; });
/* a crescent on an ellipse's rim between two angles, closed by an inner curve: the shade (lower right) or the light (upper left) */
export function crescent(cx, cy, rx, ry, a0, a1, o = {}) {
  const rot = o.rot || 0, ins = o.ins ?? 0.1, depth = o.depth ?? 0.34, n = o.n ?? 3;
  const outer = ellPts(cx, cy, rx * (1 - ins), ry * (1 - ins), rot, a0, a1, n);
  const mid = (a0 + a1) / 2, tm = (mid * Math.PI) / 180, pull = [Math.cos(tm), Math.sin(tm)];
  const q = [-pull[0] * depth * rx * 1.3, -pull[1] * depth * ry * 1.3];
  const inner = ellPts(cx + q[0] * 0.3, cy + q[1] * 0.3, rx * (1 - ins - depth * 0.5), ry * (1 - ins - depth * 0.5), rot, a1, a0, n);
  return smooth([...outer, ...inner], true);
}

/* ---- elements -------------------------------------------------------------------------------------- */
export const inkEl = (d, fill, w = 0.9) => `<path d="${d}" fill="${fill}" stroke="${LINE}" stroke-width="${w}"/>`;
export const fillEl = (d, fill, op) => `<path d="${d}" fill="${fill}"${op ? ` fill-opacity="${op}"` : ""}/>`;
export const lineEl = (d, color, w, extra = "") => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${f1(w)}" stroke-linecap="round" stroke-linejoin="round"${extra}/>`;
export const dotEl = (pts, color, w) => { let d = ""; for (const [x, y] of pts) d += `M${join([x, y])}h.1`; return lineEl(d, color, w); };
/* a stem: a dark line under a lighter one, so it reads as a thing with an edge */
export const stemEl = (d, tn, w) => lineEl(d, LINE, w + 1.6) + lineEl(d, V(tn), w);

/* a shaded ellipse: ink, base, shadow crescent lower right, highlight crescent upper left */
export function ball(cx, cy, rx, ry, tn, o = {}) {
  const els = [inkEl(ell(cx, cy, rx, ry, o.rot || 0), V(tn[1]), o.w ?? 0.9)];
  if (rx >= 2.4) els.push(fillEl(crescent(cx, cy, rx, ry, -8, 112, { rot: o.rot || 0 }), V(tn[2])));
  if (rx >= 3.4 && !o.noHi) els.push(fillEl(crescent(cx, cy, rx, ry, 172, 262, { rot: o.rot || 0, depth: 0.26 }), V(tn[0])));
  return els.join("");
}

/* a leaf from its base b to its tip t, width w (the half width at the middle), the lit side the upper left */
export function leaf(b, t, w, tn, o = {}) {
  const mx = (b[0] + t[0]) / 2, my = (b[1] + t[1]) / 2, dx = t[0] - b[0], dy = t[1] - b[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L;
  const bend = (o.bend || 0) * L, c1 = [mx + nx * w + ny * bend * 0, my + ny * w + bend], c2 = [mx - nx * w, my - ny * w + bend];
  const lowC = c1[0] + c1[1] >= c2[0] + c2[1] ? c1 : c2, hiC = lowC === c1 ? c2 : c1;
  const full = `M${join(b)}Q${join(c1)} ${join(t)}Q${join(c2)} ${join(b)}z`;
  const els = [inkEl(full, V(tn[1]), o.w ?? 0.8)];
  const lo = `M${join(b)}L${join(t)}Q${join(lowC)} ${join(b)}z`;
  els.push(fillEl(lo, V(tn[2])));
  if (L > 7 && !o.noHi) {
    const p = (u) => [b[0] + dx * u, b[1] + dy * u], hm = [(p(0.5)[0] * 0.5 + hiC[0] * 0.5), (p(0.5)[1] * 0.5 + hiC[1] * 0.5)];
    els.push(fillEl(`M${join(p(0.14))}Q${join([hm[0] * 0.9 + p(0.5)[0] * 0.1, hm[1] * 0.9 + p(0.5)[1] * 0.1])} ${join(p(0.78))}Q${join([p(0.5)[0] + (hm[0] - p(0.5)[0]) * 0.4, p(0.5)[1] + (hm[1] - p(0.5)[1]) * 0.4])} ${join(p(0.14))}z`, V(tn[0])));
  }
  if (L > 12 && o.vein !== false) els.push(lineEl(`M${join(b)}L${join([b[0] + dx * 0.82, b[1] + dy * 0.82])}`, V(tn[2]), 0.6));
  return els.join("");
}
/* a lobed round leaf (pumpkin, sunflower heart) at c, radius r, with n scallops */
export function lobed(cx, cy, rx, ry, n, tn, rng, o = {}) {
  const pts = [];
  for (let i = 0; i < n * 2; i++) { const a = (i / (n * 2)) * Math.PI * 2 + (o.rot || 0), r = i % 2 ? 0.72 : 1.0; pts.push([cx + Math.cos(a) * rx * r * (0.94 + rng() * 0.1), cy + Math.sin(a) * ry * r * (0.94 + rng() * 0.1)]); }
  const full = smooth(pts, true);
  const els = [inkEl(full, V(tn[1]), 0.8)];
  els.push(fillEl(crescent(cx, cy, rx, ry, -8, 112, { ins: 0.12 }), V(tn[2])));
  if (rx > 6) els.push(fillEl(crescent(cx, cy, rx, ry, 172, 262, { ins: 0.14, depth: 0.28 }), V(tn[0])));
  if (rx > 7) els.push(lineEl(`M${join([cx, cy + ry * 0.1])}L${join([cx - rx * 0.62, cy - ry * 0.5])}M${join([cx, cy + ry * 0.1])}L${join([cx + rx * 0.62, cy - ry * 0.45])}M${join([cx, cy + ry * 0.1])}L${join([cx, cy - ry * 0.8])}`, V(tn[2]), 0.6));
  return els.join("");
}

/* ---- the soft shadow a thing casts on the ground (the kit's tone), a contact patch and a cast patch -------- */
export function shadowEls(ax, ay, rs, o = {}) {
  const e = (cx, cy, rx, ry) => `<path d="${ell(cx, cy, rx, ry)}" fill="${SHADOW}"/>`, c = o.contact ?? rs * 0.5;
  return e(ax + rs * 0.42, ay + rs * 0.1, rs, rs * 0.4) + e(ax, ay + 0.04 * rs, c, c * 0.42);
}
export const bbOfEls = (b, pad = 1) => [b.x0 - pad, b.y0 - pad, b.x1 + pad, b.y1 + pad];
/* a running bounds box */
export const newBox = () => ({ x0: 1e9, y0: 1e9, x1: -1e9, y1: -1e9, add(x, y, r = 0) { this.x0 = Math.min(this.x0, x - r); this.y0 = Math.min(this.y0, y - r); this.x1 = Math.max(this.x1, x + r); this.y1 = Math.max(this.y1, y + r); } });
