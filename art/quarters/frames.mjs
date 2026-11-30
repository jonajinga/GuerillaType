/* The Art place's frames (release 253; the owner, November 30, 2026:
   "an 'art' section inside quarters where people can choose background
   pictures from the site that is already there and display it in a
   frame (customizable in the supply depot)").

   A painting hangs on the room's wall from the Hut up, under your own
   picture, in a spot found by rendering every thing of every place at
   every step and kind (scripts/check-quarters-items.mjs measures it):
   clear of the window and its shutters and curtains, of your picture,
   the trophy shelf, the bookcase, the desk and its lamp, and of a light
   that stands on the floor when the window holds a thing. The painting
   is one of the site's own background pictures, drawn from its small
   picture (assets/img/backgrounds/thumbs), so no file is added per
   piece; the frame is drawn here.

   Six frames: the plain wood frame is free and everyone's, so art can
   hang from the start; the rest are sold in the Supply Depot at the
   quarters' grades. A frame keeps its own material's color, as a thing
   does (the wood, the gilt, the lacquer); the mat of the museum frame is
   the theme's paper, and the keyline of a card the theme's ink.

   ART_SPOT: the frame's box in the room's units (400 by 250), by step.
   framed(id, box, body): the frame around a picture; body(inner box) is
   the picture. artPlace(step, art): the place in the room, art being
   { frame, pieces: [{ id, href }] }, each piece an <image> layer, the
   last on top, so the page can fade one into the next. framePreview(id):
   the frame around a small painted landscape, for a card (48 by 48). */

import { fl, ln, at, C, ell, rect, poly, r2, castOn, metal } from "./kit.mjs";

export const FRAMES = [
  { id: "frame-wood", name: "Plain wood frame", grade: "free", mat: "wood", t: 3.2 },
  { id: "frame-oak", name: "Dark oak frame", grade: "standard", mat: "woodDark", t: 3.8 },
  { id: "frame-bamboo", name: "Bamboo frame", grade: "standard", mat: "bamboo", t: 3.4 },
  { id: "frame-lacquer", name: "Black lacquer frame", grade: "rare", mat: "lacquer", t: 3.2 },
  { id: "frame-museum", name: "Museum frame with a mat", grade: "rare", mat: "woodDark", t: 2, mount: 4.4 },
  { id: "frame-gilt", name: "Gilt frame", grade: "unique", mat: "brass", t: 4.6 },
].map((f) => Object.freeze(f));
export const FREE_FRAME = "frame-wood";
const BYID = Object.fromEntries(FRAMES.map((f) => [f.id, f]));

/* Under your picture (128 to 170 across, down to 107 with its shadow),
   right of the window's frame (to 124) and left of the desk lamp's foot (from
   172 at its height), and above a light standing on the floor (from 172). The same at
   every step from the Hut, so the painting stays where it was hung. */
const SPOT = Object.freeze({ x: 125, y: 114, w: 46, h: 35 });
export const ART_SPOT = Object.freeze({ 2: SPOT, 3: SPOT, 4: SPOT, 5: SPOT });

/* A frame's four sides mitered at the corners, lit from the upper left:
   the top in the light, the left its own color, the right and the
   bottom in shade. */
function bevel(x, y, w, h, t, mat) {
  const o = [[x, y], [x + w, y], [x + w, y + h], [x, y + h]], i = [[x + t, y + t], [x + w - t, y + t], [x + w - t, y + h - t], [x + t, y + h - t]];
  const side = (a, b) => poly([o[a], o[b], i[b], i[a]]);
  return fl(side(0, 1), C(mat, 0)) + fl(side(3, 0), C(mat, 1)) + fl(side(1, 2), C(mat, 2)) + fl(side(2, 3), C(mat, 2));
}
/* The ring of a frame as one path, the hole wound the other way. */
const ring = (x, y, w, h, t) => `M${r2(x)},${r2(y)}H${r2(x + w)}V${r2(y + h)}H${r2(x)}Z` + `M${r2(x + t)},${r2(y + t)}V${r2(y + h - t)}H${r2(x + w - t)}V${r2(y + t)}Z`;

/* The picture's own box inside a frame. */
export function innerBox(id, box) {
  const f = BYID[id] || BYID[FREE_FRAME], m = f.t + (f.mount || 0);
  return { x: box.x + m, y: box.y + m, w: box.w - 2 * m, h: box.h - 2 * m };
}

export function framed(id, box, body) {
  const f = BYID[id] || BYID[FREE_FRAME];
  const { x, y, w, h } = box, t = f.t;
  const ib = innerBox(f.id, box);
  let s = castOn(rect(x, y, w, h), 1.6, 1.8);
  /* the wire and its nail */
  s += at(1, ln(`M${r2(x + w / 2)},${r2(y - 4.6)}L${r2(x + 7)},${r2(y + 1)}M${r2(x + w / 2)},${r2(y - 4.6)}L${r2(x + w - 7)},${r2(y + 1)}`, C("woodDark", 2), 0.55)) + fl(ell(x + w / 2, y - 4.8, 1.2), "brass");
  /* the mat of the museum frame, and the picture's own ground under it
     while its picture loads */
  if (f.mount) s += fl(rect(x + t, y + t, w - 2 * t, h - 2 * t), "var(--q-paper)");
  s += fl(rect(ib.x, ib.y, ib.w, ib.h), "var(--q-paper)") + (body ? body(ib) : "");
  if (f.mount) s += fl(`M${r2(ib.x - 0.7)},${r2(ib.y - 0.7)}H${r2(ib.x + ib.w + 0.7)}V${r2(ib.y + ib.h + 0.7)}H${r2(ib.x - 0.7)}Z` + `M${r2(ib.x)},${r2(ib.y)}V${r2(ib.y + ib.h)}H${r2(ib.x + ib.w)}V${r2(ib.y)}Z`, "cream-lo");
  if (f.mat === "brass") {
    s += metal(ring(x, y, w, h, t), "brass") + fl(ring(x + t - 1.2, y + t - 1.2, w - 2 * t + 2.4, h - 2 * t + 2.4, 1.2), "brass-lo");
    s += at(1, [[x + 1.6, y + 1.6], [x + w - 1.6, y + 1.6], [x + w - 1.6, y + h - 1.6], [x + 1.6, y + h - 1.6]].map(([cx, cy]) => fl(ell(cx, cy, 1.5), "gold") + fl(ell(cx - 0.3, cy - 0.3, 0.6), "gold-hi")).join(""));
    s += at(2, ln(`M${r2(x + 2.3)},${r2(y + 2.3)}H${r2(x + w - 2.3)}V${r2(y + h - 2.3)}H${r2(x + 2.3)}Z`, C("brass", 2), 0.5, ` stroke-dasharray=".6 .9"`));
    return s;
  }
  s += bevel(x, y, w, h, t, f.mat);
  if (f.mat === "bamboo") {
    /* the nodes along each side, and a cord at each corner */
    for (let xx = x + 9; xx < x + w - 6; xx += 10) s += fl(rect(xx, y, 0.9, t), "bamboo-lo") + fl(rect(xx, y + h - t, 0.9, t), "bamboo-lo");
    for (let yy = y + 9; yy < y + h - 6; yy += 10) s += fl(rect(x, yy, t, 0.9), "bamboo-lo") + fl(rect(x + w - t, yy, t, 0.9), "bamboo-lo");
    s += at(1, [[x, y], [x + w - t, y], [x + w - t, y + h - t], [x, y + h - t]].map(([cx, cy]) => fl(rect(cx + 0.4, cy + 0.4, t - 0.8, t - 0.8, 0.6), "rope")).join(""));
  }
  if (f.mat === "woodDark" && !f.mount) s += at(2, fl(rect(x + w * 0.2, y + t * 0.45, w * 0.32, 0.5), "woodDark-lo") + fl(rect(x + t * 0.45, y + h * 0.3, 0.5, h * 0.36), "woodDark-lo") + fl(rect(x + w * 0.55, y + h - t * 0.55, w * 0.3, 0.5), "woodDark-hi"));
  if (f.mat === "lacquer") s += fl(ring(x + t - 0.7, y + t - 0.7, w - 2 * t + 1.4, h - 2 * t + 1.4, 0.7), "red") + at(2, `<path d="${rect(x + 3, y + 0.8, w * 0.45, 0.7, 0.35)}" fill="#fff" fill-opacity=".4"/>`);
  if (f.mat === "wood") s += at(2, fl(rect(x + w * 0.3, y + t * 0.5, w * 0.24, 0.5), "wood-lo"));
  return s;
}

/* The pieces as layers in the picture's box, each the whole box, its
   picture cut to fill it. */
export function artLayers(ib, pieces) {
  return `<g data-art-layers>` + pieces.map((p) => `<image data-art-piece="${p.id}" href="${p.href}" x="${r2(ib.x)}" y="${r2(ib.y)}" width="${r2(ib.w)}" height="${r2(ib.h)}" preserveAspectRatio="xMidYMid slice"${p.opacity != null ? ` opacity="${p.opacity}"` : ""}/>`).join("") + `</g>`;
}

/* The Art place in the room at a step: the frame, and the pieces in it. */
export function artPlace(step, art) {
  const box = ART_SPOT[step];
  if (!box || !art || !Array.isArray(art.pieces) || !art.pieces.length) return "";
  const id = BYID[art.frame] ? art.frame : FREE_FRAME;
  return `<g data-q-item="${id}" data-q-place="art" data-art-frame="${id}">` + framed(id, box, (ib) => artLayers(ib, art.pieces)) + `</g>`;
}

/* A frame on a card: around a small landscape painted in the drawings'
   own materials, so a card needs no picture to load. */
export function framePreview(id) {
  const box = { x: 5, y: 10, w: 38, h: 29 };
  return framed(id, box, (ib) => {
    const { x, y, w, h } = ib;
    return fl(rect(x, y, w, h), "sky") + fl(ell(x + w * 0.72, y + h * 0.3, h * 0.13), "var(--vb-sun)")
      + fl(`M${r2(x)},${r2(y + h * 0.62)}Q${r2(x + w * 0.3)},${r2(y + h * 0.36)} ${r2(x + w * 0.55)},${r2(y + h * 0.6)}T${r2(x + w)},${r2(y + h * 0.52)}V${r2(y + h)}H${r2(x)}Z`, "leaf")
      + fl(`M${r2(x)},${r2(y + h * 0.8)}Q${r2(x + w * 0.5)},${r2(y + h * 0.66)} ${r2(x + w)},${r2(y + h * 0.82)}V${r2(y + h)}H${r2(x)}Z`, "grass");
  });
}
