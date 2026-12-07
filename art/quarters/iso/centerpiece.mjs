/* The art as the main room's centerpiece (the owner, December 7, 2026: "I'd like the art frame/piece to be a main
   centerpiece"). A design for the isometric house; the site is not changed.

   Today the Art place is a small frame on a wall (art/quarters/frames.mjs, 46 by 35 in the flat room; in the
   isometric house the picture over the bookcase, 1.0 by 0.74 floor squares). Here it is 2.0 by 1.4: twice as wide
   and twice as tall, four times the face. It hangs on the main room's north wall, the wall that stands in view 0,
   centered over the desk (the room's focus: the desk stands free in the middle of the room, the stove is in a
   corner). A picture light hangs above it: a brass shade on an arm. By day it is plain brass and nothing glows; at
   dusk and night its lip is lit and a warm wash falls down the wall and over the art.

   The same place from the Hut to headquarters, since the main room is the same room at every step. The Tent has no
   wall for it (its sides are sloped canvas), so it keeps today's behavior: no Art place in the Tent.

   Every frame in the site's list (Q.FRAMES) is drawn here at the new size. The flat frames' widths (frames.mjs, in
   units of a 46-wide frame) are scaled to the 2.0-square frame, so each keeps its proportions. The art piece is one
   of the site's background pictures, an <image> laid on the wall's plane and cut to fill the opening
   (preserveAspectRatio slice), so a piece of any shape fits. With several pieces each is a layer, the last on top;
   the page shows one at a time and the art takes turns without a fade, as today.

   On the site (December 7, 2026) o.on at draw time says dusk or night (the lit lip), and the art and the light's wash
   are laid by the house as SVG, in depth order with the frame (src/assets/js/quarters/iso/house.js).

   Local frame of a wall thing (as wall-things.mjs): x along the wall 0 to w, y out of the wall (0 is its face),
   z up from the frame's foot; o.z lifts it to its height. */

import { box, group, place } from "./kit.mjs";
import { leaf, flat, shiftGroup } from "./things-lib.mjs";

/* The scene's own helpers (scene/props.mjs) are not in the house's core, so these are their small equivalents:
   leafOf is the leaf of things-lib, flat takes a token's name (a kit token "sx-sheen" and its kin have no place in
   the house, so each maps to the nearest the house has), and lift is things-lib's shiftGroup. */
const leafOf = (polys, o = {}) => { const s = leaf(polys); if (o.cls) s.cls = o.cls; return s; };
const TOKEN = { "sx-sheen": "var(--q-sheen)" };
const flatTok = (n) => { const c = TOKEN[n] || `var(--vb-${n})`; return flat(c); };
const lift = shiftGroup;

/* the size and the place, in floor squares */
/* cx is the middle of the site's desk (house.js ANCHORS.desk: x 1.3 to 3.7), so the frame hangs over it at x 1.5 to 3.5 */
export const CENTER = Object.freeze({ w: 2.0, h: 1.4, z: 1.35, cx: 2.5, side: "N", today: { w: 1.0, h: 0.74, z: 1.75, a0: 0.55 } });
export const A0 = CENTER.cx - CENTER.w / 2;
/* the spot at each step: none at the Tent (today's behavior), the north wall from the Hut on */
export const SPOTS = Object.freeze({ tent: null, hut: { side: "N", a0: A0, z: CENTER.z }, bungalow: { side: "N", a0: A0, z: CENTER.z }, lodge: { side: "N", a0: A0, z: CENTER.z }, hq: { side: "N", a0: A0, z: CENTER.z } });

/* the frames, as the site's list (src/assets/js/engine/quarters-catalog.js FRAMES) and the flat drawings'
   widths (art/quarters/frames.mjs: t the frame, mount the mat), scaled from a 46-wide frame to this one */
const K = CENTER.w / 46;
export const FRAMES = [
  { id: "frame-wood", name: "Plain wood frame", mat: "wood", t: 3.2, d: 0.07 },
  { id: "frame-oak", name: "Dark oak frame", mat: "woodDark", t: 3.8, d: 0.08 },
  { id: "frame-bamboo", name: "Bamboo frame", mat: "bamboo", t: 3.4, d: 0.07 },
  { id: "frame-lacquer", name: "Black lacquer frame", mat: "lacquer", t: 3.2, d: 0.07 },
  { id: "frame-museum", name: "Museum frame with a mat", mat: "woodDark", t: 2, mount: 4.4, d: 0.06 },
  { id: "frame-gilt", name: "Gilt frame", mat: "brass", t: 4.6, d: 0.09 },
].map((f) => Object.freeze({ ...f, T: f.t * K, M: (f.mount || 0) * K }));
export const FREE_FRAME = "frame-wood";
const BYID = Object.fromEntries(FRAMES.map((f) => [f.id, f]));
export const frameOf = (id) => BYID[id] || BYID[FREE_FRAME];
/* the art's plane: a little off the wall, behind the frame's inner lip */
export const ART_Y = 0.02;
/* the opening the art fills, in local units */
export function opening(id) {
  const f = frameOf(id), m = f.T + f.M;
  return { x0: m, x1: CENTER.w - m, z0: m, z1: CENTER.h - m };
}

/* a flat face on the plane y = Y, from (x0, z0) to (x1, z1), facing out of the wall */
const face = (x0, z0, x1, z1, Y, mat, glow = false) => ({ pts: [[x0, Y, z0], [x1, Y, z0], [x1, Y, z1], [x0, Y, z1]], n: [0, 1, 0], mat, ...(glow ? { glow: true } : {}) });
const faceLeaf = (x0, z0, x1, z1, Y, mat, glow = false) => leafOf([face(x0, z0, x1, z1, Y, mat, glow)]);
/* four bars round a box (x0..x1, z0..z1), t wide, from y0 to y1 deep: top and bottom the whole width, the sides between */
function bars(x0, z0, x1, z1, t, y0, y1, mat) {
  const d = y1 - y0;
  return [box(x0, y0, z1 - t, x1 - x0, d, t, mat), box(x0, y0, z0, x1 - x0, d, t, mat), box(x0, y0, z0 + t, t, d, z1 - z0 - 2 * t, mat), box(x1 - t, y0, z0 + t, t, d, z1 - z0 - 2 * t, mat)];
}
/* four flat strips round an opening, on the plane Y: a ring with no hole cut */
const ringFaces = (x0, z0, x1, z1, t, Y, mat) => [faceLeaf(x0, z1 - t, x1, z1, Y, mat), faceLeaf(x0, z0, x1, z0 + t, Y, mat), faceLeaf(x0, z0 + t, x0 + t, z1 - t, Y, mat), faceLeaf(x1 - t, z0 + t, x1, z1 - t, Y, mat)];

/* The frame: an outer rail at full depth and an inner step a little lower, so the profile shows a lit top edge and
   shaded inner sides from the one light (upper left), as the flat frames' mitred bevels do. */
function frameParts(f) {
  const W = CENTER.w, H = CENTER.h, T = f.T, d = f.d, p = [];
  const outer = T * 0.6, inner = T - outer;
  p.push(...bars(0, 0, W, H, outer, 0, d, f.mat));
  p.push(...bars(outer, outer, W - outer, H - outer, inner, 0, d * 0.62, f.mat));
  if (f.id === "frame-bamboo") {
    /* the nodes along each rail, standing a hair proud, and a cord bound round each corner */
    const node = (x, z, w, h) => box(x, -0.001, z, w, d + 0.012, h, flatTok("bamboo-lo"));
    for (let x = 0.42; x < W - 0.3; x += 0.44) p.push(node(x, H - outer, 0.035, outer), node(x, 0, 0.035, outer));
    for (let z = 0.42; z < H - 0.3; z += 0.44) p.push(node(0, z, outer, 0.035), node(W - outer, z, outer, 0.035));
    for (const [x, z] of [[0, 0], [W - outer, 0], [0, H - outer], [W - outer, H - outer]]) p.push(box(x + 0.012, -0.001, z + 0.012, outer - 0.024, d + 0.016, outer - 0.024, "rope"));
  }
  if (f.id === "frame-oak") {
    /* two dark marks of grain on the rails */
    p.push(faceLeaf(W * 0.2, H - outer * 0.55, W * 0.52, H - outer * 0.45, d + 0.001, flatTok("woodDark-lo")), faceLeaf(outer * 0.45, H * 0.3, outer * 0.55, H * 0.66, d + 0.001, flatTok("woodDark-lo")), faceLeaf(W * 0.55, outer * 0.45, W * 0.85, outer * 0.55, d + 0.001, flatTok("woodDark-hi")));
  }
  if (f.id === "frame-wood") p.push(faceLeaf(W * 0.3, H - outer * 0.55, W * 0.54, H - outer * 0.45, d + 0.001, flatTok("wood-lo")));
  if (f.id === "frame-lacquer") {
    /* a red line round the opening, and the gloss of the lacquer along the top rail */
    p.push(...ringFaces(T - 0.03, T - 0.03, W - T + 0.03, H - T + 0.03, 0.03, d * 0.62 + 0.001, flatTok("red")));
    p.push(faceLeaf(0.14, H - outer * 0.42, W * 0.5, H - outer * 0.26, d + 0.001, flatTok("sx-sheen"), true));
  }
  if (f.id === "frame-museum") {
    /* the mat: a wide cream border on its own plane, and its cut edge round the opening */
    const m = f.M;
    p.push(...ringFaces(T, T, W - T, H - T, m, ART_Y + 0.01, "cream"));
    p.push(...ringFaces(T + m - 0.02, T + m - 0.02, W - T - m + 0.02, H - T - m + 0.02, 0.02, ART_Y + 0.012, flatTok("cream-lo")));
  }
  if (f.id === "frame-gilt") {
    /* a third, finer step of brass round the opening, and a gold boss at each corner */
    p.push(...bars(T - 0.04, T - 0.04, W - T + 0.04, H - T + 0.04, 0.04, 0, d * 0.4, "brass"));
    for (const [x, z] of [[0.03, 0.03], [W - outer + 0.03, 0.03], [0.03, H - outer + 0.03], [W - outer + 0.03, H - outer + 0.03]]) p.push(box(x, d, z, outer - 0.06, 0.02, outer - 0.06, "gold"));
  }
  return p;
}

/* The picture light: a plate on the wall over the frame, an arm out, and a long brass shade over the art. Its lip is
   brass by day and lit at dusk and night (classes only-day and not-day, which the scene's state rules show and hide). */
/* The shade stands out 0.22 from the wall and its foot is 0.11 over the frame's top: seen from above, its front edge
   then falls on the frame's top rail and never over the art (the art's top is a rail's width under the frame's top,
   and a thing 0.22 out shows 0.11 lower on the screen). */
export const LIGHT = Object.freeze({ w: 0.92, z0: 0.11, z1: 0.19, y0: 0.12, y1: 0.22 });
function lightParts(night) {
  const c = CENTER.w / 2, H = CENTER.h, L = LIGHT, p = [];
  p.push(box(c - 0.08, 0, H + 0.03, 0.16, 0.03, 0.14, "brass"));                    // the wall plate
  p.push(box(c - 0.022, 0.03, H + 0.13, 0.044, L.y0 - 0.03, 0.035, "brass"));         // the arm
  p.push(box(c - L.w / 2, L.y0, H + L.z0, L.w, L.y1 - L.y0, L.z1 - L.z0, "brass"));   // the shade
  /* the house draws a time at a time (the page redraws it), so the lip is one or the other, with no class to switch */
  p.push(leafOf([face(c - L.w / 2 + 0.02, H + L.z0 - 0.002, c + L.w / 2 - 0.02, H + L.z0 + 0.028, L.y1 + 0.002, night ? flatTok("lit") : flatTok("brass-lo"), night)]));
  return p;
}

/* the centerpiece as a spec, as the scene's props: { id, w, d, h, build, draw(x, y, rot, o) } */
export function centerSpec(frameId = FREE_FRAME) {
  const f = frameOf(frameId), w = CENTER.w, d = LIGHT.y1 + 0.01, h = CENTER.h + LIGHT.z1 + 0.02;
  const build = (o = {}) => group([...frameParts(f), ...lightParts(!!o.on)], { id: "centerpiece" });
  return { id: "centerpiece", w, d, h, hang: CENTER.z, frame: f.id, build, draw: (x, y, rot = 0, o = {}) => { const s = place(build(o), rot, w, d, x, y); return o.z ? lift(s, o.z) : s; } };
}
/* today's picture over the bookcase, as it hangs now: for the boards' "before" */
export const TODAY = CENTER.today;

/* The art and the light's glow as SVG, for a centerpiece hung on the north wall at a0 (x) and z (its foot):
   under (drawn before the frame): the art's ground, each piece as an <image> layer on the wall's plane, and the
   shading that falls off below the light at dusk and night; over (drawn after it): the warm wash down the wall.
   pj is the view's world-to-screen function, pre the view's id prefix, num the renderer's number format. */
export function artSvg({ pj, pre = "h", num = (v) => Math.round(v * 10) / 10, frame = FREE_FRAME, a0 = A0, z = CENTER.z, y0 = 0, pieces = [], night = true } = {}) {
  const ob = opening(frame), Y = y0 + ART_Y, P = (x, zz, yy = Y) => pj(a0 + x, yy, z + zz);
  const poly = (pts) => "M" + pts.map((q) => q.map(num).join(" ")).join("L") + "Z";
  const TL = P(ob.x0, ob.z1), TR = P(ob.x1, ob.z1), BL = P(ob.x0, ob.z0), BR = P(ob.x1, ob.z0);
  const wl = Math.round((ob.x1 - ob.x0) * 100), hl = Math.round((ob.z1 - ob.z0) * 100);
  const m = [(TR[0] - TL[0]) / wl, (TR[1] - TL[1]) / wl, (BL[0] - TL[0]) / hl, (BL[1] - TL[1]) / hl, TL[0], TL[1]].map((v) => Math.round(v * 1e4) / 1e4);
  const open = poly([TL, TR, BR, BL]);
  let under = `<path d="${open}" fill="var(--vb-paper)"/>`;
  if (pieces.length) under += `<g data-art-layers="" transform="matrix(${m.join(" ")})">` + pieces.map((p, i) => `<image data-art-piece="${p.id}" href="${p.href}" width="${wl}" height="${hl}" preserveAspectRatio="xMidYMid slice"${p.opacity != null ? ` opacity="${p.opacity}"` : ""}${i < pieces.length - 1 ? ' display="none"' : ""}/>`).join("") + `</g>`;
  /* away from the light the art falls into shade: a band darkening downward, at dusk and night only */
  /* the gradients run down the wall's own plane (the same matrix as the art: a unit is a hundredth of a square, down from the opening's top) */
  if (night) under += `<linearGradient id="${pre}cpShade" gradientUnits="userSpaceOnUse" gradientTransform="matrix(${m.join(" ")})" x1="0" y1="0" x2="0" y2="${hl}"><stop offset="0" style="stop-color:var(--vb-hole);stop-opacity:0"/><stop offset=".45" style="stop-color:var(--vb-hole);stop-opacity:.08"/><stop offset="1" style="stop-color:var(--vb-hole);stop-opacity:.34"/></linearGradient>`;
  if (night) under += `<path class="not-day cp-shade" d="${open}" fill="url(#${pre}cpShade)"/>`;
  /* the wash: from the shade's lip down the wall, widening, fading out below the frame's foot */
  /* it starts at the frame's top, under the shade, and is blurred, so it reads as light and not as a sheet */
  const L = LIGHT, c = CENTER.w / 2, H = CENTER.h, Yw = y0 + 0.004;
  const top = [P(c - L.w / 2 + 0.05, H - 0.02, Yw), P(c + L.w / 2 - 0.05, H - 0.02, Yw)], bot = [P(CENTER.w + 0.08, 0.05, Yw), P(-0.08, 0.05, Yw)];
  const v = (zz) => Math.round((ob.z1 - zz) * 100);
  let over = !night ? "" : `<linearGradient id="${pre}cpWash" gradientUnits="userSpaceOnUse" gradientTransform="matrix(${m.join(" ")})" x1="0" y1="${v(H - 0.02)}" x2="0" y2="${v(0.05)}"><stop offset="0" style="stop-color:var(--vb-lit);stop-opacity:.5"/><stop offset=".5" style="stop-color:var(--vb-lit);stop-opacity:.18"/><stop offset="1" style="stop-color:var(--vb-lit);stop-opacity:0"/></linearGradient>`;
  if (night) over += `<path class="not-day pool cp-glow" style="mix-blend-mode:screen" filter="url(#${pre}b2)" d="${poly([top[0], top[1], bot[0], bot[1]])}" fill="url(#${pre}cpWash)"/>`;
  return { under, over, matrix: m, corners: { TL, TR, BR, BL } };
}
