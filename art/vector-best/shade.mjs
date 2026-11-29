/* The shading every drawing in the sample is built with.

   A shape is filled with its material's base tone. Its lo plane is the
   shape less a copy of itself moved toward the light (up and left): what
   is left is a crescent along the edges that face away, lower right. Its
   hi plane is the shape less a copy moved away from the light: a thinner
   crescent along the upper left. Both are exact shapes, so they stay
   crisp at any size and move with the shape when anime.js moves it. */

let N = 0;
export const uid = (p = "v") => `${p}${(++N).toString(36)}`;
export const resetIds = () => { N = 0; };

/* A material's three tones: [hi, base, lo]. A material is a token name
   (var(--vb-<name>)) or an array of three fixed colors. */
export const tones = (m) => Array.isArray(m) ? m : [`var(--vb-${m}-hi)`, `var(--vb-${m})`, `var(--vb-${m}-lo)`];

const BIG = `maskUnits="userSpaceOnUse" x="-4000" y="-4000" width="9000" height="9000"`;
function crescent(d, fill, dx, dy, extra = "") {
  const id = uid("c");
  return `<mask id="${id}" ${BIG}><path d="${d}" fill="#fff"/><path d="${d}" fill="#000" transform="translate(${dx} ${dy})"/></mask>`
    + `<path d="${d}" fill="${fill}" mask="url(#${id})"${extra}/>`;
}

/* shape(d, material, { lo: [dx, dy], hi: [dx, dy], tier, attr })
   tier 0 is flat, 1 adds the lo plane, 2 adds the hi plane as well. */
export function shape(d, mat, o = {}) {
  const [H, B, L] = tones(mat);
  const tier = o.tier ?? 2;
  let s = `<path d="${d}" fill="${B}"${o.attr || ""}/>`;
  if (tier >= 1 && o.lo) s += crescent(d, L, -o.lo[0], -o.lo[1]);
  if (tier >= 2 && o.hi) s += crescent(d, H, o.hi[0], o.hi[1]);
  return s;
}

/* A shadow cast by one shape onto another: `caster` moved away from the
   light, kept inside `onto`. */
export function cast(caster, onto, fill, dx, dy) {
  const id = uid("k");
  return `<clipPath id="${id}"><path d="${onto}"/></clipPath>`
    + `<g clip-path="url(#${id})"><path d="${caster}" fill="${fill}" transform="translate(${dx} ${dy})"/></g>`;
}

/* Anything kept inside a shape. */
export function inside(d, body) {
  const id = uid("i");
  return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${body}</g>`;
}

export const r2 = (x) => Math.round(x * 100) / 100;
export const ell = (cx, cy, rx, ry) => `M${r2(cx - rx)},${r2(cy)} a${r2(rx)},${r2(ry)} 0 1 0 ${r2(2 * rx)},0 a${r2(rx)},${r2(ry)} 0 1 0 ${r2(-2 * rx)},0 Z`;
export const rect = (x, y, w, h, r = 0) => r
  ? `M${r2(x + r)},${r2(y)} H${r2(x + w - r)} A${r},${r} 0 0 1 ${r2(x + w)},${r2(y + r)} V${r2(y + h - r)} A${r},${r} 0 0 1 ${r2(x + w - r)},${r2(y + h)} H${r2(x + r)} A${r},${r} 0 0 1 ${r2(x)},${r2(y + h - r)} V${r2(y + r)} A${r},${r} 0 0 1 ${r2(x + r)},${r2(y)} Z`
  : `M${r2(x)},${r2(y)} H${r2(x + w)} V${r2(y + h)} H${r2(x)} Z`;
export const poly = (pts) => "M" + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" L") + " Z";

/* A smooth closed or open path through points (Catmull-Rom as cubic
   Béziers). Every frame of a motion keeps the same number of points, so
   anime.js can morph one frame into the next. */
export function smooth(pts, closed = true) {
  const n = pts.length, P = (i) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${r2(pts[0][0])},${r2(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = P(i - 1), p1 = P(i), p2 = P(i + 1), p3 = P(i + 2);
    const c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${r2(c1[0])},${r2(c1[1])} ${r2(c2[0])},${r2(c2[1])} ${r2(p2[0])},${r2(p2[1])}`;
  }
  return closed ? d + " Z" : d;
}
