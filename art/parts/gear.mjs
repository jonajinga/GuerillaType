/* Parts for the Supply Depot's items (art/STANDARD.md, section 2: one
   library of parts): keycaps, screws and rivets, buckles, straps,
   leaves, flames, sparks, the GuerillaCoin and a ribbon spool. Each is
   drawn in its own units around (0, 0) and placed with a transform, in
   tokens (art/depot/items1/kit.mjs), so it follows the theme and the
   detail ladder like everything built from it.

   L is the detail ladder's step: 0 at 48 px and under, 1 at the Depot's
   card, 2 above. */

import { shape, T, f, rr, poly, pol, blob, starD } from "../depot/items1/kit.mjs";
import { legend } from "./legends.mjs";
import { taper } from "./stroke.mjs";
import { MARK_HEAD } from "../../lib/og/picture.js";

/* A keycap seen from above and a little in front: the skirt (base, its
   shadow down and right), the dished top set up and left (the highlight
   tone), and the legend as a shape. s: the cap's width. */
export function keycap(D, x, y, s, { rot = 0, mat = "cream", legendMat = "ribbonBlack", text = "", L = D.L, line = false } = {}) {
  const r = s * 0.2, tr = `translate(${f(x)} ${f(y)})${rot ? ` rotate(${f(rot)})` : ""}`;
  D.part(rr(-s / 2, -s / 2, s, s, r), mat, { tr, lo: [s * 0.1, s * 0.12], halo: false, line });
  if (L >= 1) D.add(`<use href="#${D.once("kt" + s, (id) => `<path id="${id}" d="${rr(-s / 2 + s * 0.11, -s / 2 + s * 0.07, s * 0.7, s * 0.68, r * 0.8)}"/>`)}" fill="@${mat}.hi" transform="${tr}"/>`);
  if (L >= 1 && text) D.add(`<g transform="${tr}">${legend(text, -s * 0.06, -s * 0.08, s * 0.3, `@${legendMat}`, 0.15)}</g>`);
  return D;
}

/* A slotted screw head; a rivet is the same without the slot. */
export const screw = (x, y, r, mat = "brass", L = 2, slot = 30) =>
  `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="@${mat}.lo"/>`
  + (L >= 1 ? `<circle cx="${f(x - r * 0.12)}" cy="${f(y - r * 0.12)}" r="${f(r * 0.78)}" fill="@${mat}"/>` : "")
  + (L >= 1 && slot !== null ? (() => { const [a, b] = pol(x, y, r * 0.62, slot), [c, d] = pol(x, y, r * 0.62, slot + 180); return `<path d="M${f(a)},${f(b)} L${f(c)},${f(d)}" stroke="@${mat}.dk" stroke-width="${f(r * 0.3)}" stroke-linecap="round"/>`; })() : "")
  + (L >= 2 ? `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.22)}" fill="@${mat}.hi"/>` : "");
export const rivet = (x, y, r, mat = "brass", L = 2) => screw(x, y, r, mat, L, null);

/* A strap along a center line, w wide, its edges a shade darker. */
export function strap(pts, w, mat, L = 2) {
  const d = taper(pts, w);
  return shape(d, T(mat), { lo: [w * 0.12, w * 0.16], hi: L >= 2 ? [w * 0.1, w * 0.1] : null, tier: L === 0 ? 0 : 2 });
}
/* A buckle: a rounded frame of metal with its bar. */
export function buckle(x, y, w, h, rot = 0, mat = "brass", L = 2) {
  const o = rr(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.22), i = rr(-w / 2 + w * 0.2, -h / 2 + h * 0.22, w * 0.6, h * 0.56, Math.min(w, h) * 0.1);
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})">${shape(o + " " + i, T(mat), { lo: [w * 0.08, h * 0.1], tier: L === 0 ? 0 : 1, attr: ' fill-rule="evenodd"' })}`
    + (L >= 1 ? `<path d="M0,${f(-h / 2 + h * 0.1)} V${f(h / 2 - h * 0.1)}" stroke="@${mat}.lo" stroke-width="${f(w * 0.12)}" stroke-linecap="round"/>` : "") + `</g>`;
}

/* A leaf pointing up from its stem at (0, 0): len long, w wide. */
export const leafD = (len, w, lean = 0) => `M0,0 C${f(w * 0.9 + lean)},${f(-len * 0.2)} ${f(w * 0.8 + lean)},${f(-len * 0.72)} ${f(lean)},${f(-len)} C${f(-w * 0.8 + lean)},${f(-len * 0.72)} ${f(-w * 0.9 + lean)},${f(-len * 0.2)} 0,0 Z`;
/* The leaf's own two tones: the half away from the light in the shadow tone. */
export function leaf(x, y, len, w, rot, mat, L = 2) {
  const d = leafD(len, w);
  const half = `M0,0 C${f(w * 0.9)},${f(-len * 0.2)} ${f(w * 0.8)},${f(-len * 0.72)} 0,${f(-len)} Z`;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="${d}" fill="@${mat}"/>`
    + (L >= 1 ? `<path d="${half}" fill="@${mat}.lo"/>` : "")
    + (L >= 2 ? `<path d="M0,${f(-len * 0.08)} L0,${f(-len * 0.8)}" stroke="@${mat}.hi" stroke-width="${f(w * 0.16)}" stroke-linecap="round"/>` : "") + `</g>`;
}

/* A flame rising from (0, 0), h tall: outer, middle and core. */
export const flameD = (h, w, lean = 0) => `M0,0 C${f(-w)},${f(-h * 0.05)} ${f(-w * 0.9)},${f(-h * 0.5)} ${f(lean)},${f(-h)} C${f(w * 0.4)},${f(-h * 0.7)} ${f(w * 1.1)},${f(-h * 0.45)} ${f(w * 0.8)},${f(-h * 0.18)} C${f(w * 0.6)},${f(-h * 0.02)} ${f(w * 0.3)},0 0,0 Z`;
export function flame(x, y, h, w, L = 2, lean = 0) {
  return `<g transform="translate(${f(x)} ${f(y)})"><path d="${flameD(h, w, lean)}" fill="@ember"/>`
    + `<path d="${flameD(h * 0.66, w * 0.6, lean * 0.6)}" fill="@flame"/>`
    + (L >= 1 ? `<path d="${flameD(h * 0.32, w * 0.3, lean * 0.3)}" fill="@cream"/>` : "") + `</g>`;
}
/* A spark: a four-pointed star. */
export const spark = (x, y, r, mat = "flame") => { const d = starD(x, y, r, 0.3, 4, -90), m = mat.split(".")[0]; return `<path d="${d}" fill="@${m}.ln" stroke="@${m}.ln" stroke-width="${f(Math.max(1.6, r * 0.4))}" stroke-linejoin="round"/><path d="${d}" fill="@${mat}"/>`; };

/* The GuerillaCoin: a brass disc, its rim, and the gorilla's head
   stamped in it (the mark's own outline, the head cut). */
const HEAD_D = MARK_HEAD.find(([id]) => id === "body")[2];
export function coin(D, x, y, r, { L = D.L, tilt = 0 } = {}) {
  const sy = Math.max(0.25, Math.cos(tilt)), tr = `translate(${f(x)} ${f(y)}) scale(${f(r)} ${f(r * sy)})`;
  const face = D.once("coinface" + L, (id) => `<g id="${id}"><circle r="1" fill="@coin.lo"/><circle cx="-.06" cy="-.06" r=".94" fill="@coin"/>`
    + (L >= 1 ? `<circle cx="-.04" cy="-.04" r=".74" fill="none" stroke="@coin.lo" stroke-width=".07"/><g transform="scale(${(0.56 / 88).toFixed(5)}) translate(-338 -158)"><path d="${HEAD_D}" fill="@coin.lo" clip-path="url(#${D.once("coinclip", (cid) => `<clipPath id="${cid}"><circle cx="338" cy="158" r="88"/></clipPath>`)})"/></g>` : "")
    + (L >= 2 ? `<path d="M-.62,-.55 A.84,.84 0 0 1 .1,-.82" fill="none" stroke="@coin.hi" stroke-width=".12" stroke-linecap="round"/>` : "") + `</g>`);
  D.part("M-1,0 a1,1 0 1 0 2,0 a1,1 0 1 0 -2,0 Z", "coin", { tr, halo: false, lineK: 1 / r });
  D.add(`<use href="#${face}" transform="${tr}"/>`);
  return D;
}

/* A ribbon spool: the steel reel, its hub and the ribbon wound on it. */
export function spool(x, y, r, L = 2) {
  let g = `<circle r="${f(r)}" fill="@iron.ln"/><circle r="${f(r * 0.9)}" fill="@iron"/>`
    + `<circle r="${f(r * 0.72)}" fill="@ribbonBlack"/>`
    + (L >= 1 ? `<path d="${blob([[0, -r * 0.72], [r * 0.72, 0], [0, r * 0.72]], false)}" fill="none" stroke="@ribbonRed" stroke-width="${f(r * 0.14)}"/>` : "")
    + `<circle r="${f(r * 0.3)}" fill="@iron.hi"/><circle r="${f(r * 0.1)}" fill="@iron.dk"/>`;
  return `<g transform="translate(${f(x)} ${f(y)})">${g}</g>`;
}
export { poly, starD };
