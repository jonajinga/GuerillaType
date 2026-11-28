/* The keyboard the gorilla carries, the mark's G: today's case (its top
   right corner the G's curve), the notch where the body shows through
   (the G's bar), and the ten keys in four rows. Redrawn from
   mark-points.mjs, flat in two tones like the whole mark.

   keycap() is the part a larger drawing uses (the parts sheet, a
   character's keyboard): still two tones, but a made thing and not a
   block. The cap is ink; a paper hairline marks where the top face meets
   the skirt, set up and to the left as the light is; the legend is a
   shape in paper. Corners: 2 units on its own 24 grid (hard object). */

import { path, rect, f } from "./geom.mjs";
import { LAYERS, KEYS } from "./mark-points.mjs";

export const CASE = LAYERS.keyboard.subs[0];
export const NOTCH = LAYERS.keys.subs[0];
export { KEYS };

/* keys: today's ten keys, or the same layout moved to whole pixels for
   a small size (phase0/small.mjs). */
export function keyboard(ctx, t, { keys = null } = {}) {
  let s = `<path d="${path(CASE)}" fill="${t.paper}"/>`;
  s += `<path d="${path(NOTCH)}" fill="${t.ink}"/>`;
  s += `<path d="${(keys || KEYS).map(([x, y, w, h]) => rect(x, y, w, h, keys ? 0 : 0.67)).join(" ")}" fill="${t.ink}"/>`;
  return s;
}

/* The letter G as a shape, centered in a box: an open ring and its bar. */
export function glyphG(cx, cy, R, fill) {
  const t = R * 0.36, a0 = -0.22 * Math.PI, a1 = 0.02 * Math.PI;
  const P = (a, r) => [cx + r * Math.cos(a), cy + r * Math.sin(a)];
  const o0 = P(a0, R), i0 = P(a0, R - t);
  return `<path d="M${f(o0[0])},${f(o0[1])} A${f(R)},${f(R)} 0 1 0 ${f(cx + R)},${f(cy + R * 0.12)} H${f(cx + R * 0.06)} V${f(cy - t * 0.62)} H${f(cx + R - t)} V${f(cy + R * 0.12 - 0.001)} A${f(R - t)},${f(R - t)} 0 1 1 ${f(i0[0])},${f(i0[1])} Z" fill="${fill}"/>`;
}

/* One keycap on its 24 grid: x, y, w, h of the whole cap. */
export function keycap(t, { x = 2, y = 3, w = 20, h = 18, legend = "G", pressed = 0 } = {}) {
  const p = pressed ? 1.2 : 0;
  let s = `<path d="${rect(x, y + p, w, h - p, 2)}" fill="${t.ink}"/>`;
  // the top face: inset more at the bottom and right, where the skirt shows
  const tx = x + 1.6, ty = y + 1.2 + p, tw = w - 4.4, th = h - 5.2 - p * 0.4;
  s += `<path d="${rect(tx, ty, tw, th, 1.6)}" fill="none" stroke="${t.paper}" stroke-width=".9"/>`;
  if (legend === "G") s += glyphG(tx + tw * 0.5, ty + th * 0.5, Math.min(tw, th) * 0.27, t.paper);
  // the home bump, a short paper bar near the front edge (F and J)
  if (legend === "F") s += `<path d="M${f(tx + tw * 0.32)},${f(ty + th * 0.36)} V${f(ty + th * 0.7)} M${f(tx + tw * 0.32)},${f(ty + th * 0.36)} H${f(tx + tw * 0.62)} M${f(tx + tw * 0.32)},${f(ty + th * 0.53)} H${f(tx + tw * 0.56)}" stroke="${t.paper}" stroke-width="${f(th * 0.1)}" stroke-linecap="round" fill="none"/><path d="${rect(tx + tw * 0.38, ty + th - 1.6, tw * 0.24, 0.8, 0.4)}" fill="${t.paper}"/>`;
  return s;
}
export const keycapSvg = (t, size, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="${size}" height="${size}" aria-hidden="true">${keycap(t, o)}</svg>`;
