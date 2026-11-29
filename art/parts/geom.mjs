/* The geometry every part is built with (art/STANDARD.md, sections 2
   and 3): paths from point lists, and a drawing context that keeps each
   shape once in <defs> and shades it with the standard's three tones.

   Light is top left, 45 degrees: a form's shadow is the form less a copy
   of itself moved up and left (what remains faces down and right); its
   highlight is the form less a copy moved down and right. Both are exact
   shapes, crisp at every size. */

export const f = (n) => { const r = Math.round(n * 100) / 100; return Object.is(r, -0) ? "0" : String(r); };

/* A path through points. A point is [x, y] (smooth: its tangent runs
   along the line from the point before to the point after), [x, y, 0]
   (a corner), or [x, y, "t", angle] (smooth, with its tangent at that
   angle in radians: where a straight edge meets a curve). Each control
   arm is a third of the distance to that neighbor, so uneven spacing
   never bulges, and a span whose two ends point along it is straight. */
export function path(pts, { closed = true, k = 1 } = {}) {
  const n = pts.length;
  const P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  const unit = (i) => {
    const p = P(i);
    if (p[2] === 0 || (!closed && (i === 0 || i === n - 1))) return null;
    if (p[2] === "t") return [Math.cos(p[3]), Math.sin(p[3])];
    const a = P(i - 1), b = P(i + 1), dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1;
    return [dx / l, dy / l];
  };
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  const m = closed ? n : n - 1;
  for (let i = 0; i < m; i++) {
    const p1 = P(i), p2 = P(i + 1), u1 = unit(i), u2 = unit(i + 1);
    if (!u1 && !u2) { d += ` L${f(p2[0])},${f(p2[1])}`; continue; }
    const L = (Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 3) * k;
    const c1 = u1 ? [p1[0] + u1[0] * L, p1[1] + u1[1] * L] : p1;
    const c2 = u2 ? [p2[0] - u2[0] * L, p2[1] - u2[1] * L] : p2;
    if (u1 && u2 && Math.abs((p2[0] - p1[0]) * u1[1] - (p2[1] - p1[1]) * u1[0]) < 1e-6 && Math.abs((p2[0] - p1[0]) * u2[1] - (p2[1] - p1[1]) * u2[0]) < 1e-6) { d += ` L${f(p2[0])},${f(p2[1])}`; continue; }
    d += ` C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return closed ? d + " Z" : d;
}
export const move = (pts, dx, dy) => pts.map((p) => [p[0] + dx, p[1] + dy, ...p.slice(2)]);
export const scaleAbout = (pts, cx, cy, s) => pts.map((p) => [cx + (p[0] - cx) * s, cy + (p[1] - cy) * s, ...p.slice(2)]);
export const ell = (cx, cy, rx, ry) => `M${f(cx - rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1 0 ${f(cx + rx)},${f(cy)} A${f(rx)},${f(ry)} 0 1 0 ${f(cx - rx)},${f(cy)} Z`;
/* A rounded rectangle; a side whose straight part is nothing (a capsule)
   is left out, so no segment has zero length. */
export const rect = (x, y, w, h, r = 0) => {
  if (!r) return `M${f(x)},${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`;
  r = Math.min(r, w / 2, h / 2);
  const H = w - 2 * r > 1e-6, V = h - 2 * r > 1e-6, a = `A${f(r)},${f(r)} 0 0 1`;
  return `M${f(x + r)},${f(y)}${H ? ` H${f(x + w - r)}` : ""} ${a} ${f(x + w)},${f(y + r)}${V ? ` V${f(y + h - r)}` : ""} ${a} ${f(x + w - r)},${f(y + h)}${H ? ` H${f(x + r)}` : ""} ${a} ${f(x)},${f(y + h - r)}${V ? ` V${f(y + r)}` : ""} ${a} ${f(x + r)},${f(y)} Z`;
};
export const poly = (pts) => "M" + pts.map(([x, y]) => `${f(x)},${f(y)}`).join(" L") + " Z";

/* A drawing context: one per <svg>, so ids never clash on a page. */
let SEQ = 0;
export class Ctx {
  constructor(prefix = "g") { this.p = `${prefix}${(++SEQ).toString(36)}`; this.n = 0; this.defs = []; }
  id() { return `${this.p}-${(++this.n).toString(36)}`; }
  /* Keep a shape once; returns its id. */
  def(d) { const id = this.id(); this.defs.push(`<path id="${id}" d="${d}"${(d.match(/M/g) || []).length > 1 ? ' fill-rule="evenodd"' : ""}/>`); return id; }
  use(id, fill, extra = "") { return `<use href="#${id}" fill="${fill}"${extra}/>`; }
  /* A form in three tones. o.lo, o.hi: [dx, dy] of the copy that is
     taken away (the band's widest). tier 0: base only; 1: base and
     shadow; 2: all three. o.rim: a rim light on the lit edge (dark). */
  form(d, [hi, base, lo], o = {}) {
    const tier = o.tier ?? 2;
    if (tier === 0 || (!o.lo && !o.hi && !o.rim && !o.edge)) return `<path d="${d}" fill="${base}"${(d.match(/M/g) || []).length > 1 ? ' fill-rule="evenodd"' : ""}/>`;
    const id = this.def(d);
    let s = this.use(id, base);
    const band = (fill, dx, dy, op = "") => {
      const m = this.id();
      this.defs.push(`<mask id="${m}" maskUnits="userSpaceOnUse" x="-50" y="-50" width="300" height="300">${this.use(id, "#fff")}${this.use(id, "#000", ` transform="translate(${f(dx)} ${f(dy)})"`)}</mask>`);
      return this.use(id, fill, ` mask="url(#${m})"${op}`);
    };
    if (tier >= 1 && o.lo) s += band(lo, -o.lo[0], -o.lo[1]);
    if (tier >= 2 && o.hi) s += band(hi, o.hi[0], o.hi[1]);
    // the light the ground bounces back: a hair of the base tone kept
    // along the edge, over the shadow (drawn for dark)
    if (tier >= 1 && o.edge) { const c = this.id(); this.defs.push(`<clipPath id="${c}"><use href="#${id}"/></clipPath>`); s += `<use href="#${id}" fill="none" stroke="${o.edge[0]}" stroke-width="${f(o.edge[1] * 2)}" clip-path="url(#${c})"/>`; }
    if (tier >= 1 && o.rim) s += band(o.rim[0], o.rim[1], o.rim[2]);
    if (o.extra) s += this.inside(d, o.extra, id);
    return s;
  }
  /* Anything kept inside a shape. */
  inside(d, body, defId) {
    const c = this.id();
    this.defs.push(`<clipPath id="${c}">${defId ? `<use href="#${defId}"/>` : `<path d="${d}"/>`}</clipPath>`);
    return `<g clip-path="url(#${c})">${body}</g>`;
  }
  /* A contact shadow: the caster moved away from the light, inside the
     form it falls on. */
  cast(caster, onto, fill, dx, dy) {
    return this.inside(onto, `<path d="${caster}" fill="${fill}" transform="translate(${f(dx)} ${f(dy)})"/>`);
  }
  svg(body, { vb = "0 0 96 96", w = 96, h = 96, label } = {}) {
    const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${f(w)}" height="${f(h)}" ${a11y}>${this.defs.length ? `<defs>${this.defs.join("")}</defs>` : ""}${body}</svg>`;
  }
}

/* Consecutive plain paths of one fill, merged into one path: the same
   drawing in fewer bytes. Only paths with nothing but d and fill join. */
export function mergeRuns(svg) {
  // only absolute paths join: a relative move after a close would land
  // somewhere else
  return svg.replace(/(?:<path d="M[^"]*" fill="#[0-9A-Fa-f]{6}"\/>){2,}/g, (run) => {
    const parts = [...run.matchAll(/<path d="(M[^"]*)" fill="(#[0-9A-Fa-f]{6})"\/>/g)].map((m) => [m[1], m[2]]);
    let out = "", cur = null;
    for (const [d, fill] of parts) {
      if (cur && cur.fill === fill) cur.d += " " + d;
      else { if (cur) out += `<path d="${cur.d}" fill="${cur.fill}"/>`; cur = { d, fill }; }
    }
    return out + `<path d="${cur.d}" fill="${cur.fill}"/>`;
  });
}

/* A path's data written short: relative commands, two decimals, no
   spaces a reader does not need. The same outline in about half the
   bytes (art/STANDARD.md, section 8: the mark under 8 KB a size). */
export function compact(d, dp = 2) {
  const tok = d.match(/[MLHVCQAZmlhvcqaz]|-?\d*\.?\d+(?:e[-+]?\d+)?/g) || [];
  // x, y: where the path truly is; px, py: where the written path is, the
  // sum of the rounded steps. Each step is taken from the written place,
  // so rounding never adds up along a long outline (it did: a hundred
  // steps at one decimal left the closing point off its start, and the
  // close drew a sliver; the owner's nape, November 28, 2026).
  let i = 0, cmd = "", x = 0, y = 0, sx = 0, sy = 0, px = 0, py = 0, spx = 0, spy = 0, out = "", last = "";
  const q = 10 ** dp, rd = (v) => Math.round(v * q) / q;
  const n = () => parseFloat(tok[i++]);
  const num = (v) => { let r = rd(v).toString(); if (r === "-0") r = "0"; return r.replace(/^(-?)0\./, "$1."); };
  const emit = (c, vals) => {
    if (!(c === last && c !== "m")) out += c;
    for (const v of vals) {
      const t = num(v);
      // a space only where the two numbers would otherwise run together
      const prev = (out.match(/-?\d*\.?\d+$/) || [""])[0];
      const need = prev && !t.startsWith("-") && !(t.startsWith(".") && prev.includes("."));
      out += (need ? " " : "") + t;
    }
    last = c;
  };
  // steps from the written place to the true point (a, b); the written
  // place moves by the rounded step
  const step = (a, b) => [rd(a - px), rd(b - py)];
  const go = (dx, dy) => { px = rd(px + dx); py = rd(py + dy); };
  while (i < tok.length) {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    const C = cmd.toUpperCase(), rel = cmd !== C;
    const ox = rel ? x : 0, oy = rel ? y : 0;
    if (C === "M") { const a = n() + ox, b = n() + oy; const [dx, dy] = step(a, b); emit("m", [dx, dy]); go(dx, dy); x = sx = a; y = sy = b; spx = px; spy = py; cmd = rel ? "l" : "L"; last = "m-done"; }
    else if (C === "L") { const a = n() + ox, b = n() + oy; const [dx, dy] = step(a, b); emit("l", [dx, dy]); go(dx, dy); x = a; y = b; }
    else if (C === "H") { const a = n() + ox; const dx = rd(a - px); emit("h", [dx]); go(dx, 0); x = a; }
    else if (C === "V") { const b = n() + oy; const dy = rd(b - py); emit("v", [dy]); go(0, dy); y = b; }
    else if (C === "C") { const v = [n() + ox, n() + oy, n() + ox, n() + oy, n() + ox, n() + oy]; const [dx, dy] = step(v[4], v[5]); emit("c", [v[0] - px, v[1] - py, v[2] - px, v[3] - py, dx, dy]); go(dx, dy); x = v[4]; y = v[5]; }
    else if (C === "Q") { const v = [n() + ox, n() + oy, n() + ox, n() + oy]; const [dx, dy] = step(v[2], v[3]); emit("q", [v[0] - px, v[1] - py, dx, dy]); go(dx, dy); x = v[2]; y = v[3]; }
    else if (C === "A") { const v = [n(), n(), n(), n(), n(), n() + ox, n() + oy]; const [dx, dy] = step(v[5], v[6]); emit("a", [v[0], v[1], v[2], v[3], v[4], dx, dy]); go(dx, dy); x = v[5]; y = v[6]; }
    else if (C === "Z") { out += "z"; last = "z"; x = sx; y = sy; px = spx; py = spy; }
    else i++;
  }
  return out;
}
/* Every d in an SVG string written short. */
export const compactSvg = (svg, dp = 2) => svg.replace(/ d="([^"]*)"/g, (m, d) => ` d="${compact(d, dp)}"`);

/* A path (M, L, C, Z, absolute: what path() writes) as a polyline. */
export function flatten(d, step = 0.4) {
  const tok = d.match(/[MLCZ]|-?\d*\.?\d+/g) || [];
  const out = []; let i = 0, x = 0, y = 0, cmd = "";
  const n = () => parseFloat(tok[i++]);
  while (i < tok.length) {
    if (/[A-Z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "M" || cmd === "L") { x = n(); y = n(); out.push([x, y]); }
    else if (cmd === "C") {
      const a = [n(), n()], b = [n(), n()], c = [n(), n()];
      const m = Math.max(2, Math.ceil((Math.hypot(a[0] - x, a[1] - y) + Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1])) / step));
      for (let k = 1; k <= m; k++) { const t = k / m, u = 1 - t; out.push([u * u * u * x + 3 * u * u * t * a[0] + 3 * u * t * t * b[0] + t * t * t * c[0], u * u * u * y + 3 * u * u * t * a[1] + 3 * u * t * t * b[1] + t * t * t * c[1]]); }
      [x, y] = c;
    } else if (cmd === "Z") { cmd = ""; }
    else i++;
  }
  return out;
}
/* The rightmost x of a closed outline (a polyline) across a band of y. */
export function rightAt(poly, y0, y1) {
  let best = Infinity;
  for (let y = y0; y <= y1 + 1e-9; y += Math.max(0.2, (y1 - y0) / 12)) {
    let m = -Infinity;
    for (let k = 0; k < poly.length; k++) {
      const a = poly[k], b = poly[(k + 1) % poly.length];
      if ((a[1] - y) * (b[1] - y) <= 0 && a[1] !== b[1]) { const x = a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]); m = Math.max(m, x); }
    }
    best = Math.min(best, m);
  }
  return best;
}
