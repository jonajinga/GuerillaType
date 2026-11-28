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
export const rect = (x, y, w, h, r = 0) => r
  ? `M${f(x + r)},${f(y)} H${f(x + w - r)} A${f(r)},${f(r)} 0 0 1 ${f(x + w)},${f(y + r)} V${f(y + h - r)} A${f(r)},${f(r)} 0 0 1 ${f(x + w - r)},${f(y + h)} H${f(x + r)} A${f(r)},${f(r)} 0 0 1 ${f(x)},${f(y + h - r)} V${f(y + r)} A${f(r)},${f(r)} 0 0 1 ${f(x + r)},${f(y)} Z`
  : `M${f(x)},${f(y)} H${f(x + w)} V${f(y + h)} H${f(x)} Z`;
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
