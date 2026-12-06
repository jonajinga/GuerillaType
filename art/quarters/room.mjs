/* The room inside your quarters: one frame for every kind, with fixed
   places (the first board's decision 6, and board 2's decisions 59 to
   65). 400 by 250, the floor at 186, light through the window from the
   upper left, as vector-best's room (scenes2.mjs) set it.

   The room is a frame and its slots. A kind brings its wallpaper, floor,
   window shape and view (decision 55); a person's things go in the
   slots, each drawn by its own item (items.mjs) and placed by its
   anchor, so a new thing or a new kind needs no change here.

   o: kind (an id of KINDS in kinds.mjs), wall, floor, view, win (the
   window's shape), places ({ <place>: <item id> }), trophies (0 to 8),
   season (a season id: its pieces go to their places), band, lamp (1
   lit, 0 dark), empty (show the slots as outlines, with their names),
   art ({ frame, pieces: [{ id, href }] }: the Art place, frames.mjs). */

import { mergeFills, boxes, sh, fl, ln, at, C, ell, rect, poly, r2, inside, contact, castOn, glow, metal, plank, book, bookRow, cup, medal, plaque, markAt, TIER, bandHex, flame } from "./kit.mjs";
import { ITEMS, WINDOW_BOX, viewBody, trophyShelf, bookcase, rug, garland, globe, calendarArt, missionArt, bestArt, ribbonArt } from "./items.mjs";
import { artPlace } from "./frames.mjs";

export const W = 400, H = 250, FY = 186;
const BYID = Object.fromEntries(ITEMS.map((i) => [i.id, i]));

/* ---- the finishes (decision 62) ------------------------------------ */
export const WALLPAPERS = [
  { id: "wall-whitewash", name: "Whitewash", grade: "standard" }, { id: "wall-bamboo", name: "Bamboo slats", grade: "standard" },
  { id: "wall-palms", name: "Palm leaf paper", grade: "standard" }, { id: "wall-maps", name: "Map paper", grade: "rare" },
  { id: "wall-ticking", name: "Ticking stripes", grade: "standard" }, { id: "wall-camo", name: "Camouflage", grade: "rare" },
  { id: "wall-planks", name: "Painted planks", grade: "standard" }, { id: "wall-stone", name: "Stone blocks", grade: "rare" },
].map((w) => ({ ...w, fam: "finishes", place: "wallpaper" }));
export const FLOORINGS = [
  { id: "floor-planks", name: "Wide planks", grade: "standard" }, { id: "floor-reed", name: "Reed matting", grade: "standard" },
  { id: "floor-tile", name: "Terracotta tile", grade: "rare" }, { id: "floor-check", name: "Checkerboard", grade: "rare" },
  { id: "floor-flag", name: "Flagstones", grade: "standard" }, { id: "floor-herring", name: "Herringbone", grade: "unique" },
].map((w) => ({ ...w, fam: "finishes", place: "flooring" }));
const WALLBYID = Object.fromEntries(WALLPAPERS.map((w) => [w.id, w]));
const FLOORBYID = Object.fromEntries(FLOORINGS.map((w) => [w.id, w]));

/* A wallpaper's or flooring's picture for a card: its pattern on a
   square 48 across (the Depot's and the place sheet's size), or "" for
   an id that is neither. */
export function finishThumb(id) {
  if (WALLBYID[id]) return wallFill(id, 0, 0, 48, 48);
  if (FLOORBYID[id]) return floorFill(id, 0, 0, 48, 48);
  return "";
}

/* A wall's pattern in its own tones (the lo and hi of its material), so
   it reads in both themes without a gray. x, y, w, h: the box. */
export function wallFill(id, x, y, w, h) {
  const box = rect(x, y, w, h);
  const P = (s) => inside(box, mergeFills(s));
  switch (id) {
    case "wall-logs": { let s = fl(box, "wall"); for (let yy = y - 2; yy < y + h; yy += 17) s += fl(rect(x, yy + 1, w, 3), "wall-hi") + fl(rect(x, yy + 12.5, w, 4.5), "wall-lo") + at(2, [0, 1].map((k) => { const xx = x + ((yy * 97 + k * 181 + 40) % (w - 20)) + 10; return fl(ell(xx, yy + 8, 4, 2.2), "wall-lo"); }).join("")); return P(s); }
    case "wall-whitewash": { let s = fl(box, "plaster-hi"); if (TIER >= 2) for (let i = 0; i < 14; i++) s += fl(ell(x + ((i * 71) % w), y + ((i * 43) % h), 9 + (i % 3) * 4, 3), "plaster"); return P(s); }
    case "wall-plaster": { let s = fl(box, "plaster"); if (TIER >= 1) for (let i = 0; i < 10; i++) s += fl(ell(x + ((i * 89) % w), y + ((i * 57) % h), 12, 4), "plaster-hi"); return P(s); }
    case "wall-bamboo": { let s = fl(box, "bamboo"); for (let xx = x; xx < x + w; xx += 9) { s += fl(rect(xx, y, 1.2, h), "bamboo-lo") + at(1, fl(rect(xx + 2, y, 2, h), "bamboo-hi")); if (TIER >= 1) for (let yy = y + ((xx * 7) % 30); yy < y + h; yy += 34) s += fl(rect(xx, yy, 9, 1.4), "bamboo-lo"); } return P(s); }
    case "wall-palms": { let s = fl(box, "cream"); if (TIER >= 1) for (let r = 0; r < Math.ceil(h / 40); r++) for (let c = 0; c < Math.ceil(w / 40) + 1; c++) { const cx = x + c * 40 + (r % 2) * 20, cy = y + r * 40 + 14; s += [[-120, 14], [-70, 16], [-20, 13], [200, 12]].map(([a, l]) => { const rr = (a * Math.PI) / 180; return `<path d="M${cx},${cy}Q${r2(cx + Math.cos(rr - 0.4) * l * 0.6)},${r2(cy + Math.sin(rr - 0.4) * l * 0.6)} ${r2(cx + Math.cos(rr) * l)},${r2(cy + Math.sin(rr) * l)}Q${r2(cx + Math.cos(rr + 0.4) * l * 0.6)},${r2(cy + Math.sin(rr + 0.4) * l * 0.6)} ${cx},${cy}Z" fill="${C("leaf", 0)}"/>`; }).join(""); } return P(s); }
    case "wall-maps": { let s = fl(box, "cream"); if (TIER >= 1) { for (let xx = x; xx < x + w; xx += 50) s += fl(rect(xx, y, 0.8, h), "cream-lo"); for (let yy = y; yy < y + h; yy += 50) s += fl(rect(x, yy, w, 0.8), "cream-lo"); for (let i = 0; i < 6; i++) s += `<path d="M${x + ((i * 83) % w)},${y + ((i * 61) % h) + 10}c10,-8 24,-6 28,2c8,-2 14,6 8,12c4,8 -8,14 -16,8c-10,6 -22,-2 -20,-8c-8,-2 -8,-12 0,-14z" fill="${C("cream", 2)}"/>`; } return P(s); }
    case "wall-ticking": { let s = fl(box, "cloth-hi"); for (let xx = x + 4; xx < x + w; xx += 14) s += fl(rect(xx, y, 2.4, h), "blue") + at(1, fl(rect(xx + 4, y, 0.8, h), "blue")); return P(s); }
    case "wall-camo": { let s = fl(box, "canvas"); for (let i = 0; i < Math.round((w * h) / 1400); i++) { const cx = x + ((i * 67) % w), cy = y + ((i * 41) % h); s += `<path d="M${cx},${cy}c8,-6 18,-4 20,2c6,0 8,8 2,10c-4,6 -14,6 -18,2c-8,2 -12,-8 -4,-14z" fill="${C(i % 3 === 0 ? "olive" : i % 3 === 1 ? "canvas" : "leather", i % 3 === 1 ? 2 : 1)}"/>`; } return P(s); }
    case "wall-planks": { let s = fl(box, "#5F8A8B"); for (let xx = x; xx < x + w; xx += 16) s += fl(rect(xx, y, 1, h), "#466A6B") + at(2, fl(rect(xx + 2, y, 1.6, h), "#79A3A4")); return P(s); }
    case "wall-stone": return stonesWall(x, y, w, h, "stone");
    case "wall-rivets": { let s = fl(box, "steel"); for (let xx = x; xx < x + w; xx += 50) { s += fl(rect(xx, y, 1.2, h), "steel-lo") + at(1, fl(rect(xx + 1.2, y, 1.2, h), "steel-hi")); if (TIER >= 1) for (let yy = y + 6; yy < y + h; yy += 12) s += fl(ell(xx + 5, yy, 1.1), "steel-lo") + fl(ell(xx - 4, yy, 1.1), "steel-lo"); } return P(s); }
  }
  return fl(box, "wall");
}
function stonesWall(x, y, w, h, mat) {
  const list = [];
  for (let r = 0, yy = y; yy < y + h; r++, yy += 18) for (let xx = x - (r % 2) * 16; xx < x + w; xx += 32) list.push([Math.max(x, xx + 1), yy + 1, Math.min(x + w, xx + 31) - Math.max(x, xx + 1), Math.min(16, y + h - yy - 1)]);
  return inside(rect(x, y, w, h), fl(rect(x, y, w, h), C(mat, 2)) + boxes(list.filter((b) => b[2] > 1 && b[3] > 1), mat, [2, 2], [1.2, 1.2]));
}
export function floorFill(id, x, y, w, h) {
  const box = rect(x, y, w, h), P = (s) => inside(box, mergeFills(s));
  const persp = (i, step) => { const x0 = x + i * step, x1 = x + w / 2 + (x0 - x - w / 2) * 1.45; return [x0, x1]; };
  switch (id) {
    case "floor-planks": case "floor-wood": { let s = fl(box, "floor"); for (let i = -3; i < w / 34 + 3; i++) { const [x0, x1] = persp(i, 34); s += fl(poly([[x0, y], [x0 + 1, y], [x1 + 1.6, y + h], [x1, y + h]]), "floor-lo") + at(1, fl(poly([[x0 + 1, y], [x0 + 4, y], [x1 + 6, y + h], [x1 + 1.6, y + h]]), "floor-hi")); } return P(s); }
    case "floor-reed": { let s = fl(box, "straw"); for (let r = 0; r * 6 < h; r++) for (let c = -2; c < w / 12 + 2; c++) s += fl(rect(x + c * 12 + (r % 2) * 6, y + r * 6, 6, 6), "straw-lo"); return P(s); }
    case "floor-tile": { let s = fl(box, "clay"); for (let i = -6; i < w / 26 + 6; i++) { const [x0, x1] = persp(i, 26); s += fl(poly([[x0, y], [x0 + 1, y], [x1 + 1.4, y + h], [x1, y + h]]), "clay-lo"); } for (let yy = y + 8; yy < y + h; yy += 8 + (yy - y) * 0.25) s += fl(rect(x, yy, w, 1), "clay-lo"); return P(s); }
    case "floor-check": { let s = fl(box, "cream"); let row = 0; for (let yy = y, hh = 8; yy < y + h; yy += hh, hh *= 1.25, row++) for (let i = -8; i < 20; i++) if ((i + row) % 2) { const a = x + w / 2 + (i * 30 - w / 2) * (1 + (yy - y) / h * 0.45), b = x + w / 2 + ((i + 1) * 30 - w / 2) * (1 + (yy - y) / h * 0.45), yb = yy + hh, a2 = x + w / 2 + (i * 30 - w / 2) * (1 + (yb - y) / h * 0.45), b2 = x + w / 2 + ((i + 1) * 30 - w / 2) * (1 + (yb - y) / h * 0.45); s += fl(poly([[a, yy], [b, yy], [b2, yb], [a2, yb]]), "#2F3B33"); } return P(s); }
    case "floor-flag": { const list = []; for (let r = 0, yy = y; yy < y + h; r++, yy += 14 + r * 3) for (let xx = x - (r % 2) * 18; xx < x + w; xx += 36 + r * 4) list.push([xx + 1.2, yy + 1.2, 34 + r * 4, 12 + r * 3]); return P(fl(box, "stone-lo") + boxes(list, "stone", [1.4, 1.4], [0.8, 0.8])); }
    case "floor-herring": { let s = fl(box, "wood"); for (let r = 0, yy = y; yy < y + h; r++, yy += 8) for (let xx = x - 20; xx < x + w + 20; xx += 16) s += fl(poly([[xx, yy], [xx + 8, yy + 8], [xx + 8, yy + 10.4], [xx, yy + 2.4]]), "wood-lo") + fl(poly([[xx + 8, yy + 8], [xx + 16, yy], [xx + 16, yy + 2.4], [xx + 8, yy + 10.4]]), "wood-hi"); return P(s); }
    case "floor-metal": { let s = fl(box, "steel-lo"); for (let r = 0; r * 8 < h; r++) for (let c = 0; c < w / 14; c++) s += fl(rect(x + c * 14 + (r % 2) * 7, y + r * 8 + 2, 5, 1.4), "steel"); return P(s); }
    case "floor-rock": { let s = fl(box, "stone"); for (let i = 0; i < 14; i++) s += fl(ell(x + ((i * 61) % w), y + 6 + ((i * 23) % (h - 6)), 14, 3), i % 2 ? "stone-lo" : "stone-hi"); return P(s); }
  }
  return fl(box, "floor");
}

/* ---- the window ----------------------------------------------------- */
const GL = { x: 36, y: 46, w: 68, h: 70 };
export function windowShape(shape) {
  const { x, y, w, h } = GL;
  if (shape === "round") return ell(x + w / 2, y + h / 2, 33);
  if (shape === "arch") return `M${x},${y + h}V${y + w / 2}A${w / 2},${w / 2} 0 0 1 ${x + w},${y + w / 2}V${y + h}Z`;
  if (shape === "long") return rect(x - 6, y + 10, w + 12, h - 22, 8);
  if (shape === "gondola") return rect(x - 4, y + 4, w + 8, h - 10, 14);
  return rect(x, y, w, h);
}
function windowAt(o) {
  const shape = o.win || "square", d = windowShape(shape), { x, y, w, h } = GL;
  const frameMat = shape === "round" ? "brass" : "woodDark";
  // the frame is the glass grown by 8
  const grow = (dd) => `<path d="${dd}" fill="${C(frameMat)}" stroke="${C(frameMat)}" stroke-width="16" stroke-linejoin="round"/>`;
  let s = castOn(d, 4, 4).replace(`fill="var(--vb-shadow)"`, `fill="var(--vb-shadow)" stroke="var(--vb-shadow)" stroke-width="16" stroke-linejoin="round"`)
    + grow(d);
  /* data-window-sky: where a page that draws the living sky (QW2,
     quarters/sky.js) lays the hour's sky over the view, inside the glass */
  s += inside(d, viewBody(o.view || "view-jungle", x - 10, y - 4, w + 20, h + 8) + `<g data-window-sky></g>` + `<g class="qv">${at(1, `<path d="${poly([[x - 10, y + 24], [x + 22, y - 6], [x + 34, y - 6], [x - 10, y + 36]])}" fill="#fff" fill-opacity=".2"/>`)}</g>`);
  if (shape === "square") s += sh(rect(x + w / 2 - 1.5, y, 3, h), "woodDark", { lo: [1, 0], hi: [0.6, 0] }) + sh(rect(x, y + h / 2 - 1.5, w, 3), "woodDark", { lo: [0, 1], hi: [0, 0.6] });
  if (shape === "arch") s += sh(rect(x + w / 2 - 1.5, y + 4, 3, h - 4), "woodDark", { lo: [1, 0], hi: [0.6, 0] });
  if (shape === "round") s += [0, 60, 120, 180, 240, 300].map((a) => fl(ell(x + w / 2 + Math.cos(a * Math.PI / 180) * 37.6, y + h / 2 + Math.sin(a * Math.PI / 180) * 37.6, 1.6), "brass-lo")).join("");
  if (shape === "long" || shape === "gondola") s += sh(rect(x + w / 2 - 1.2, y + 6, 2.4, h - 14), frameMat, { lo: [0.8, 0], hi: 0 });
  // the sill
  s += sh(rect(24, 122, 92, 7, 2), "wood", { lo: [1.5, 2], hi: [1, 1] });
  return s;
}
function beam() {
  return `<path d="${poly([[36, 46], [104, 46], [236, 250], [118, 250], [36, 116]])}" fill="var(--vb-shaft)" fill-opacity=".55"/>`;
}

/* ---- the fixed parts of the room ------------------------------------ */
function pictureFrame(px = 2, picture = null) {
  return `<path d="${rect(131, 61, 42, 46, 2)}" fill="var(--vb-shadow)"/>` + ln("M149,50L132,62M149,50L166,62", C("woodDark", 2), 0.9) + fl(ell(149, 50, 1.6), "brass")
    + sh(rect(128, 58, 42, 46, 2), "woodDark", { lo: [2, 2], hi: [1.2, 1.2] }) + `<path d="${rect(132.5, 62.5, 33, 37)}" fill="var(--q-paper)"/>`
    + (picture != null ? picture : markAt(133, 66, 32, 32 * px)) + metal(rect(140, 96, 18, 2.4, 1), "brass");
}
function lamp(level = 1) {
  return `<g class="lamp-light" style="opacity:${level}">${glow(214, 118, 56, "#FFD978", 0.75)}<path d="${poly([[206, 116], [222, 112], [262, 140], [214, 140]])}" fill="#FFE7A0" fill-opacity=".28"/></g>`
    + metal(ell(196, 139, 10, 2.6), "brass") + sh("M194.6,138L196.2,110.5L210,104L211,106.2L198.4,112.2L197.4,138Z", "brass", { lo: [1, 0.6], hi: [0.6, 0.4] })
    + `<path class="lamp-bulb" d="${ell(216, 115.4, 4.4, 3)}" fill="${level ? "#FFF2BF" : "#CFC6B0"}" transform="rotate(32 216 115.4)"/>`
    + sh("M201,104C203,98 210,96 215,99L225,108C223,113 216,118 211,119Z", "#2A6450", { lo: [2, 2], hi: [1.2, 1.2] });
}
export function openBook() {
  let s = contact(258, 141, 34, 3.2) + sh("M224,131.5Q240,128 256,133Q272,128 288,131.5L289,141.5Q272,139 256,143Q240,139 223,141.5Z", "#7A3029", { lo: [0, 1.2], hi: 0 })
    + sh("M256,132Q241,126.4 227,129.4L225.6,139Q241,136.4 256,141Z", "page", { lo: [0, 1.2], hi: [0.8, 0.8] })
    + `<g class="page-turn" style="transform-origin:256px 136px">` + sh("M256,132Q271,126.4 285,129.4L286.4,139Q271,136.4 256,141Z", "page", { lo: [1.6, 1.2], hi: 0 }) + `</g>`;
  if (TIER >= 2) for (let i = 0; i < 4; i++) s += fl(rect(259, 131.6 + i * 2, 22 - (i === 3 ? 8 : 0), 0.7), "var(--vb-text-line)") + fl(rect(231, 131.6 + i * 2, 22 - (i === 3 ? 8 : 0), 0.7), "var(--vb-text-line)");
  return s + sh("M266,133L268.4,133L268.4,147L267.2,145.6L266,147Z", "#C8372D", { lo: [0.6, 0], hi: 0 });
}
function desk() {
  return `<path d="${poly([[178, 186], [304, 186], [318, 196], [190, 196]])}" fill="var(--vb-shadow)"/>`
    + sh(rect(183, 157, 7, 29, 1), "wood", { lo: [2, 0], hi: [1, 0] }) + sh(rect(290, 157, 7, 29, 1), "wood", { lo: [2, 0], hi: [1, 0] })
    + sh(rect(180, 146, 120, 13, 1.5), "wood", { lo: [1.5, 2.5], hi: [0.8, 0.8] }) + sh(rect(222, 149.5, 36, 7.5, 1.5), "wood", { lo: [-1, -1], hi: 0 }) + fl(ell(240, 153.2, 1.8), "brass")
    + plank(176, 140, 128, 7, "wood", { r: 2 });
}

/* ---- the desk's own places -----------------------------------------
   The owner, November 28, 2026: the open book stays uncovered, and the
   lamp, the keyboard and the book each have their own place on the desk,
   on every kind and every step that has a desk (from the Bungalow up).
   One definition, read by this room and by the desk keyboards' drawings
   (art/keyboards, on art/items-1), so both lay the desk out alike.
   Units of the room's 400 by 250 box; the desk's top is at y 140.
     lamp      its base's center
     keyboard  the box a desk keyboard fills, lying on the desk, to the
               book's left and clear of it
     book      the open book's center and size (1 is the drawing's own)
     thing     the desk place's thing (a mug, a typewriter): its base's
               center and size, at the right end */
export const DESK = Object.freeze({
  top: 140, x0: 176, x1: 304,
  lamp: Object.freeze({ x: 182, shift: -14 }),
  keyboard: Object.freeze({ x: 200, y: 128, w: 36, h: 12 }),
  book: Object.freeze({ cx: 260, k: 0.72 }),
  thing: Object.freeze({ x: 294, s: 0.44 }),
});

/* ---- slots: where each place's thing goes ---------------------------
   An item drawn on its 48 square is placed by its anchor: the point of
   the square that meets the slot, and the size. */
export const SLOTS = {
  window: { label: "Window", box: [24, 34, 92, 100] },
  wall: { label: "Wall", at: [214, 16], s: 0.95, box: [214, 16, 46, 46] },
  desk: { label: "Desk", at: [DESK.thing.x, DESK.top], s: DESK.thing.s, base: true, box: [DESK.thing.x, 118, 20, 22] },
  keyboard: { label: "Keyboard", box: [DESK.keyboard.x, DESK.keyboard.y, DESK.keyboard.w, DESK.keyboard.h] },
  floor: { label: "Floor", at: [40, 238], s: 1.25, base: true, box: [40, 184, 60, 56] },
  light: { label: "Lighting", at: [272, 0], s: 1.05, box: [272, 0, 50, 46] },
  pet: { label: "Pet's bed", at: [318, 244], s: 1.05, base: true, box: [318, 202, 52, 44] },
  shelf: { label: "Trophy shelf", box: [184, 56, 122, 40] },
  library: { label: "Library shelf", box: [308, 22, 84, 164] },
  top: { label: "Along the top", box: [0, 0, 400, 14] },
  wallpaper: { label: "Wallpaper", box: [124, 112, 50, 24] }, flooring: { label: "Flooring", box: [150, 230, 60, 18] },
};
/* The pets' places (the Pets board, art/pets, approved by the owner on
   December 6, 2026; plans/wave-quarters.md, WQ9). A pet is drawn larger
   than board 2's things: the floor place is sized for a pet in its bed,
   in front of the bookcase. The high place is a ledge above the window,
   drawn into the frame when a pet uses it: the owl stands on it, the bat
   hangs under it. The desk, the wall under the window and the top take
   the tank, the gecko and the hammock. A pet's drawing is on the 48
   square; anchor "base" puts its foot line (24, 44) on at, "top" puts its
   top middle (24, 0) there. The tank stands at the desk's right end,
   where the desk place's thing stands (and takes its place while the
   tank is there), clear of the keyboard, the book and the lamp; on the
   crate desk of the first two steps it stands on the crate. */
export const PET_SLOTS = {
  floor: { label: "Pet's place", at: [344, 246], s: 1.6, anchor: "base" },
  high: { label: "High place", at: [70, 31], s: 1, anchor: "base", ledge: true },
  under: { label: "Under the high place", at: [70, 34.4], s: 0.9, anchor: "top", ledge: true },
  desk: { label: "Desk", at: [286, 140], s: 0.8, anchor: "base" },
  wall: { label: "Wall under the window", at: [70, 136], s: 0.8, anchor: "top" },
  top: { label: "Along the top", at: [69.6, -2], s: 1.4, anchor: "top" },
};
/* The first step each pets' place is drawn at: the Tent has no window,
   wall or desk of its own (PLACE_FROM), so what lives there waits. */
export const PET_FROM = Object.freeze({ floor: 1, high: 2, under: 2, desk: 2, wall: 2, top: 2 });
/* The high place: a plank ledge on two brackets, above the window. */
export function highLedge() {
  const x = 34, y = 31, w = 72;
  return castOn(rect(x, y, w, 3.4)) + sh(poly([[x + 6, y + 3], [x + 11, y + 3], [x + 6, y + 8]]), "woodDark", { lo: [0.8, 0], hi: 0 }) + sh(poly([[x + w - 11, y + 3], [x + w - 6, y + 3], [x + w - 6, y + 8]]), "woodDark", { lo: [0.8, 0], hi: 0 })
    + plank(x, y, w, 3.4, "woodDark");
}
/* o.pet: { id, slot, body }, the pet in its home as one drawing; tagged
   as a thing of the Pet place. */
function petLayer(p, step) {
  const S = PET_SLOTS[p.slot] || PET_SLOTS.floor, k = S.s, dy = S.anchor === "base" ? 44 : 0;
  let [x, y] = S.at;
  if (p.slot === "desk" && step <= 2) { x = 256; y = 156; }
  return tagged(p.id || "pet", "pet", (S.ledge ? highLedge() : "") + `<g transform="translate(${r2(x - 24 * k)} ${r2(y - dy * k)}) scale(${k})">${p.body}</g>`);
}

/* Every thing placed carries data-q-item and data-q-place, so a page or
   a check can find it in the drawing (scripts/check-quarters-items.mjs). */
export const tagged = (id, slot, body, attrs = "") => `<g data-q-item="${id}" data-q-place="${slot}"${attrs}>${body}</g>`;
function place(item, slot, o, at2 = null) {
  if (!item) return "";
  return tagged(item.id, slot, placed(item, slot, o, at2));
}
function placed(item, slot, o, at2) {
  const body = item.draw({ band: o.band });
  if (item.anchor === "window") { const k = GL.w / WINDOW_BOX.w; return `<g transform="translate(${r2(GL.x - WINDOW_BOX.x * k)} ${r2(GL.y - WINDOW_BOX.y * k)}) scale(${r2(k)})">${body}</g>`; }
  if (item.anchor === "top") return item.wide ? item.wide(4, W - 4, slot === "light" ? 4 : 12) : "";
  const S = SLOTS[slot]; let [x, y] = at2 || S.at, k = S.s;
  /* a light that stands (an oil lamp, candles, a jar) stands on the
     window sill while the Window place is empty, and else on the floor
     between the window's light and the desk, never over the window's
     thing (scripts/check-quarters-items.mjs) */
  if (slot === "light" && (item.anchor === "desk" || item.anchor === "floor")) { x = at2 ? 176 : o.sillFree ? 100 : 142; y = at2 ? 186 : o.sillFree ? 122 : 200; k = 0.62; }
  const dy = (item.anchor === "desk" || item.anchor === "floor") ? 44 : item.anchor === "hang" ? 2 : 0;
  const dx = 24;
  return `<g transform="translate(${r2(x - dx * k)} ${r2(y - dy * k)}) scale(${k})">${body}</g>`;
}

/* The trophies on the shelf: as many as the step holds (decision 4). */
const TROPHY_ROW = [(x, y) => cup(x, y, 1.05, true), (x, y) => medal(x, y, "#C8372D"), (x, y) => plaque(x, y), (x, y) => cup(x, y, 0.82), (x, y) => medal(x, y, "#1F8585", 1, true), (x, y) => plaque(x, y, 0.85, true), (x, y) => cup(x, y, 0.9), (x, y) => medal(x, y, "#8350C8")];
function trophies(kind, n, step = 5, id = "", bests = []) {
  const y = kind === "crate" ? 90 : kind === "glass" ? 92 : 86, w = step >= 4 ? 122 : step === 3 ? 84 : 66, x0 = 184 + (122 - w) / 2;
  let s = id ? tagged(id, "shelf", trophyShelf(kind, x0, y, w)) : `<g data-q-fixed="shelf">${trophyShelf(kind, x0, y, w)}</g>`;
  /* evenly along the shelf, the first and last a cup's half width in from
     its ends, so none stands off the shelf or on its neighbor */
  const slots = Math.max(1, STEP[step].trophies - 1), gap = (w - 28) / slots;
  /* eight in a row stand a little smaller, so each keeps its own room */
  const k = STEP[step].trophies >= 8 ? 0.8 : 1;
  for (let i = 0; i < n; i++) { const tx = r2(x0 + 14 + i * gap); s += `<g data-q-trophy="${i}"${i === 0 ? ` class="shine-host"` : ""}>` + (k === 1 ? TROPHY_ROW[i](tx, y) : `<g transform="translate(${tx} ${y}) scale(${k}) translate(${-tx} ${-y})">${TROPHY_ROW[i](tx, y)}</g>`) + `</g>`; }
  /* The person's bests (release 300, WQ3) stand in the places the
     trophies leave free, after them and in the same row: as many as the
     shelf has room for at the step (1 at the Hut's three places with
     two trophies, none when the shelf is full of trophies). A plaque is
     a little smaller than a trophy, so it keeps its own room. */
  const free = Math.max(0, STEP[step].trophies - n), kb = step >= 5 ? 0.5 : 0.6;
  (bests || []).slice(0, free).forEach((b, j) => {
    const tx = r2(x0 + 14 + (n + j) * gap), k = kb;
    s += `<g data-q-fixed="best" data-q-best="${escT(b.key || "")}"><title>${escT(bestLine(b))}</title><g transform="translate(${r2(tx - 24 * k)} ${r2(y - 45 * k)}) scale(${k})">${bestArt(b)}</g></g>`;
  });
  return s;
}

/* What each step holds (the first board's decision 4): trophies and
   books, and so the furniture the room has room for. */
export const STEP = {
  1: { trophies: 1, books: 3 }, 2: { trophies: 3, books: 8 }, 3: { trophies: 4, books: 14 }, 4: { trophies: 6, books: 22 }, 5: { trophies: 8, books: 30 },
};
/* The first step is a shelter, not yet a room: the same frame, its wall
   the shelter's own. tent: an A-frame of canvas seen from inside; open:
   under the sky, the view all round (a platform, a raft, a beacon); cave:
   a rock wall; bell: a riveted shell. */
function shelter(o) {
  const kind = o.shelter || "tent";
  if (kind === "open") return `<g class="qv">${viewBody(o.view || "view-jungle", 0, -40, W, FY + 60)}</g>` + at(1, ln(`M0,${FY - 40}Q200,${FY - 30} 400,${FY - 40}`, C("rope"), 1.4) + [40, 120, 200, 280, 360].map((x) => sh(rect(x - 2, FY - 44, 4, 44, 1), "wood", { lo: [1, 0], hi: [0.6, 0] })).join(""));
  if (kind === "cave") return wallFill("wall-stone", 0, 0, W, FY) + `<path d="M150,${FY}V110Q200,60 250,110V${FY}Z" fill="${C("hole")}"/>` + `<path d="M0,0H400V30Q300,60 200,48Q100,60 0,30Z" fill="${C("stone", 2)}"/>`;
  if (kind === "bell") return wallFill("wall-rivets", 0, 0, W, FY) + `<path d="M0,0H400V24Q200,70 0,24Z" fill="${C("steel", 2)}"/>`;
  // a tent: the back wall a triangle, the two sides falling toward us
  const mat = o.tent || "canvas", A = [200, 14];
  let t = fl(rect(0, 0, W, FY), C(mat, 2)) + fl(poly([[A[0], A[1]], [372, FY], [28, FY]]), C(mat))
    + fl(poly([[0, 0], [A[0], A[1]], [28, FY], [0, FY]]), C(mat, 2)) + fl(poly([[400, 0], [A[0], A[1]], [372, FY], [400, FY]]), mat === "canvas" ? C(mat, 2) : C(mat, 2));
  if (o.stripes) t += inside(poly([[A[0], A[1]], [372, FY], [28, FY]]), [0, 1, 2, 3, 4, 5].map((i) => fl(poly([[A[0] - 6 + i * 3, A[1]], [A[0] + i * 3, A[1]], [-60 + i * 92 + 46, FY], [-60 + i * 92, FY]]), "red")).join(""));
  t += at(1, fl(poly([[A[0], A[1]], [A[0] + 4, A[1] + 4], [40, FY], [28, FY]]), C(mat, 0)));
  return t + sh(rect(198.4, 0, 3.2, FY), "woodDark", { lo: [1, 0], hi: [0.6, 0] }) + ln(`M${A[0]},${A[1]}L0,0M${A[0]},${A[1]}L400,0`, C("woodDark"), 2.4);
}
function crateDesk(x, by) {
  return `<path d="${poly([[x - 2, by], [x + 64, by], [x + 72, by + 5], [x + 4, by + 5]])}" fill="var(--vb-shadow)"/>` + sh(rect(x, by - 30, 62, 30, 1), "wood", { lo: [1.6, 1.6], hi: [1, 1] })
    + at(1, fl(rect(x + 2, by - 16, 58, 1.2) + rect(x + 2, by - 28, 58, 1), "wood-lo") + ln(`M${x + 4},${by - 26}L${x + 58},${by - 4}`, C("wood", 2), 1.4));
}
function bookStack(x, by, n) {
  let s = ""; for (let i = 0; i < n; i++) s += sh(rect(x + (i % 2) * 2, by - (i + 1) * 4.6, 26 - i * 2, 4.4, 0.8), ["#7A3029", "#2F5272", "#5A6630", "#8A6A12"][i % 4], { lo: [0, 1.2], hi: [0, 0.6] }) + at(1, fl(rect(x + (i % 2) * 2 + 24 - i * 2, by - (i + 1) * 4.6 + 0.8, 1.2, 2.8), "page"));
  return s;
}
function bedroll(x, by) {
  return contact(x + 30, by, 34, 2.4) + sh(rect(x, by - 12, 54, 12, 6), "olive", { lo: [1, 1.4], hi: [0.8, 0.8] }) + sh(ell(x + 54, by - 7, 6, 7), "olive", { lo: [1, 1], hi: [0.6, 0.6] }) + at(1, ln(ell(x + 54, by - 7, 3, 3.6), C("olive", 2), 0.8)) + fl(rect(x + 12, by - 12, 3, 12) + rect(x + 36, by - 12, 3, 12), "leather");
}
/* A short shelf on the wall with a row of books (the Hut). */
function wallShelf(x, y, w, n) { return castOn(rect(x, y, w, 3)) + bookRow(x + 2, x + 2 + n * 3.6, y, 22, 2) + plank(x, y, w, 3.4, "woodDark") + sh(poly([[x + 4, y + 3], [x + 9, y + 3], [x + 4, y + 9]]), "woodDark", { lo: [0.8, 0], hi: 0 }) + sh(poly([[x + w - 9, y + 3], [x + w - 4, y + 3], [x + w - 4, y + 9]]), "woodDark", { lo: [0.8, 0], hi: 0 }); }

/* The library place: a wall shelf at the Hut, a low case at the
   Bungalow, the bookcase from the Lodge; a crate bookcase takes its
   place, and the ladder, the bookends and the globe go with it. Each
   is drawn at every step from the Hut up, against the library that step
   has (the owner, November 30, 2026: a library ladder chosen at the Hut
   showed nothing). Units of the room; the floor at 186. */
export const LIBRARY = Object.freeze({
  2: Object.freeze({ x: 316, w: 72, top: 70 }),
  3: Object.freeze({ x: 308, w: 84, top: 104 }),
  4: Object.freeze({ x: 308, w: 84, top: 22 }),
  5: Object.freeze({ x: 308, w: 84, top: 22 }),
});
/* The places a step does not draw yet: the Tent has no window, no wall
   of its own, no shelves, and a crate for a desk. What stands there is
   kept, and shows from the step named here. */
export const PLACE_FROM = Object.freeze({ window: 2, wall: 2, wallpaper: 2, shelf: 2, library: 2, keyboard: 3, art: 2 });
function library(step, id) {
  if (step < 2) return "";
  const L = LIBRARY[step], it = id && BYID[id];
  let s;
  if (it && id === "lib-crate") {
    /* two crates on their sides, standing on the floor */
    const sx = L.w / 28, sy = step >= 4 ? 4.7 : step === 3 ? 2.4 : 2.6, top = FY - 34 * sy;
    s = tagged(id, "library", `<g transform="translate(${L.x} ${r2(top)}) scale(${r2(sx)} ${sy}) translate(-10 -10)">${it.draw({})}</g>`);
  } else {
    s = `<g data-q-fixed="library">${step === 2 ? wallShelf(L.x, L.top, L.w, STEP[2].books) : step === 3 ? bookcase(L.x, L.top, L.w, FY - L.top, 2, 0) : bookcase(L.x, L.top, L.w, FY - L.top, 3, 0)}</g>`;
  }
  if (!it || id === "lib-crate") return s;
  /* the globe stands on the floor before the library: under the Hut's
     wall shelf, and before the case from the Bungalow up, clear of the
     desk */
  if (id === "lib-globe") { const gx = 352; return s + tagged(id, "library", `<g transform="translate(${r2(gx - 24 * 1.3)} ${r2(192 - 44 * 1.3)}) scale(1.3)">${it.draw({})}</g>`); }
  if (id === "lib-ladder") {
    /* its top rail hooked over the library's top, its feet on the floor;
       the drawing's rails run from (26, 6) to y 44 */
    /* drawn narrower than tall (2.6 across at most), so it stands
       against the library's right half and clear of the trophy shelf
       and the desk at every step */
    const ty = step >= 4 ? 40 : L.top - 4, k = (FY + 4 - ty) / 38, kx = Math.min(k, 2.6), lx = 350;
    return s + tagged(id, "library", `<g transform="translate(${r2(lx - 26 * kx)} ${r2(ty - 6 * k)}) scale(${r2(kx)} ${r2(k)})">${it.draw({})}</g>`);
  }
  if (id === "lib-bookends") {
    /* on the library's top: the shelf's free right end at the Hut */
    const cx = step === 2 ? 367 : 350;
    return s + tagged(id, "library", `<g transform="translate(${r2(cx - 24 * 0.9)} ${r2(L.top - 40 * 0.9)}) scale(.9)">${it.draw({})}</g>`);
  }
  return s;
}

/* The book a ribbon hangs from (release 300, WQ3): the fourth book of the
   top row of the library, in the room's units, worked out as bookRow
   lays the row, so the ribbon follows the book whatever the step and
   whichever bookcase stands there. */
function bookIn(x, x1, by, hMax, seed, idx) {
  let n = seed, i = 0;
  while (x < x1 - 3) {
    const w = Math.min(x1 - x, 2.6 + ((n * 7) % 4) * 0.6), h = hMax * (0.74 + ((n * 11) % 9) / 34);
    if (i === idx) return [x, by - h, w, h];
    x += w + 0.3; n++; i++;
  }
  return null;
}
function ribbonBook(step, id) {
  if (step < FIXED_FROM.ribbon) return null;
  const L = LIBRARY[step];
  if (id === "lib-crate") {
    /* the first crate's row, mapped through the crate case's own scale */
    const sx = L.w / 28, sy = step >= 4 ? 4.7 : step === 3 ? 2.4 : 2.6, top = FY - 34 * sy;
    const b = bookIn(12.4, 35.6, 25.2, 11, 3, 3);
    return b && [L.x + (b[0] - 10) * sx, top + (b[1] - 10) * sy, b[2] * sx, b[3] * sy];
  }
  if (step === 2) return bookIn(L.x + 2, L.x + 2 + STEP[2].books * 3.6, L.top, 22, 2, 3);
  const rows = step === 3 ? 2 : 3, rh = (FY - L.top - 4.8) / rows;
  return bookIn(L.x + 3.4, L.x + L.w - 3.4, L.top + 2.4 + rh - 2, rh - 4, 0, 3);
}
function ribbonAt(r, step, id) {
  const b = r && ribbonBook(step, id);
  if (!b) return "";
  const k = Math.min(0.55, (b[3] * 0.8 + 1.6) / 34), cx = b[0] + b[2] / 2;
  return `<g data-q-fixed="ribbon"><title>${escT(readingLine(r))}</title><g transform="translate(${r2(cx - 24 * k)} ${r2(b[1] - 1.6 - 3.4 * k)}) scale(${r2(k)})">${ribbonArt(r)}</g></g>`;
}

/* What the room shows of your practice (release 299, WQ2): fixed parts,
   not things to buy, drawn only when the page gives the state
   (engine/quarters-state.js). From the step named here: the calendar
   from the Tent, where the tent has no wall and it hangs on the back of
   the canvas (the open kinds, from the rope; the cave and the bell, on
   their wall), and the mission card from the Bungalow, pinned to the
   wall over the desk, since the desk top is full. */
export const FIXED_FROM = Object.freeze({ calendar: 1, mission: 3, best: 2, ribbon: 2 });
const escT = (t) => String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;");
/* The calendar's words, "A calendar marks 12 days practiced this month." */
export function calendarName(c) {
  const n = Array.isArray(c && c.days) ? c.days.length : 0;
  return n ? `A calendar marks ${n} ${n === 1 ? "day" : "days"} practiced this month.` : "A calendar for this month, with no days marked yet.";
}
function calendarAt(c, step, shelter) {
  if (!c) return "";
  let cx = 48, y = 140, k = 0.9;
  if (step === 1) { cx = { cave: 80, bell: 108, open: 150 }[shelter] || 165; y = shelter === "open" ? 153 : shelter === "cave" ? 104 : shelter === "bell" ? 104 : 100; k = shelter === "open" ? 0.7 : 0.9; }
  const hang = step === 1 && shelter === "open" ? at(1, ln(`M${cx - 6},${r2(y - 4.4 * k)}L${cx},${r2(y - 3.2 * k)}L${cx + 6},${r2(y - 4.4 * k)}`, C("rope"), 0.8)) : "";
  return `<g data-q-fixed="calendar"><title>${escT(calendarName(c))}</title>${hang}<g transform="translate(${r2(cx - 24 * k)} ${r2(y - 4 * k)}) scale(${k})">${calendarArt(c)}</g></g>`;
}
export function missionName(m) {
  const t = Array.isArray(m && m.tasks) ? m.tasks : [];
  const done = m && m.complete ? t.length : t.filter((x) => (x && typeof x === "object" ? x.met : x)).length;
  return m && m.complete ? "Today's mission: done." : `Today's mission: ${done} of ${t.length} done.`;
}
/* A best's words, "Your best is 72 wpm in the 60-second test." The room's
   state gives the line, in the person's own unit; a drawing given only
   the kind says it in wpm without a figure to name. */
export function bestLine(b) {
  if (b && b.line) return b.line;
  const name = b && b.mode === "words" ? `${b.length}-word test` : `${b && b.length}-second test`;
  return b && Number.isFinite(Number(b.wpm)) ? `Your best is ${Math.round(Number(b.wpm))} wpm in the ${name}.` : `You have a best in the ${name}.`;
}
export const readingLine = (r) => (r && r.line) || "A ribbon marks your place in the book you are reading.";
function missionAt(m, step) {
  if (!m || step < FIXED_FROM.mission) return "";
  return `<g data-q-fixed="mission"><title>${escT(missionName(m))}</title><g transform="translate(244.4 96.2) scale(0.8)">${missionArt(m)}</g></g>`;
}

export function roomBody(o = {}) {
  const pet = o.pet && !o.empty && (o.step || 5) >= (PET_FROM[o.pet.slot] || 1) ? o.pet : null;
  /* a tank on the desk takes the desk place's thing's spot while it is there */
  const base = pet && pet.slot === "desk" ? { ...o, places: { ...(o.places || {}), desk: undefined } } : o;
  return roomBase(base) + (pet ? petLayer(pet, o.step || 5) : "");
}
function roomBase(o = {}) {
  const pl = o.places || {}, get = (p) => BYID[pl[p]];
  /* the wallpaper and flooring a person placed (release 288) take the
     place of the kind's own; with none placed the room is as it was */
  const wallId = pl.wallpaper && WALLBYID[pl.wallpaper] ? pl.wallpaper : o.wall;
  const floorId = pl.flooring && FLOORBYID[pl.flooring] ? pl.flooring : o.floor;
  const step = o.step || 5, ST = STEP[step];
  const n = o.trophies ?? ST.trophies;
  const px = (o.w || 800) / W;
  const shelfKind = { "shelf-bamboo": "bamboo", "shelf-crate": "crate", "shelf-brass": "brass", "shelf-glass": "glass" }[pl.shelf] || "plain";
  let s;
  if (step === 1 && !o.empty) {
    s = shelter(o) + floorFill(o.shelter === "tent" ? "floor-reed" : o.shelter === "cave" ? "floor-rock" : o.shelter === "bell" ? "floor-metal" : floorId || "floor-planks", 0, FY, W, H - FY);
    s += `<path d="${rect(0, FY, W, 5)}" fill="var(--vb-shadow)"/>`;
    s += bedroll(40, 232) + `<g data-q-fixed="desk">${crateDesk(196, 186)}</g><g data-q-fixed="books">${bookStack(204, 156, ST.books)}</g><g data-q-fixed="cup">${cup(246, 156, 1.2)}</g>`;
    s += place(get("light") || BYID["light-lantern"], "light", { ...o }, [200, o.shelter === "tent" ? 14 : 0]);
    for (const p of ["floor", "pet"]) s += place(get(p), p, o);
    if (pl.desk) s += place(get("desk"), "desk", o, [262, 156]);
    if (!o.empty) s += calendarAt(o.calendar, 1, o.shelter || "tent");
    return s;
  }
  s = wallFill(wallId || "wall-logs", 0, 0, W, FY) + floorFill(floorId || "floor-planks", 0, FY, W, H - FY);
  s += `<path d="${rect(0, FY, W, 5)}" fill="var(--vb-shadow)"/>` + sh(rect(0, FY - 6, W, 6), "woodDark", { lo: [0, 2], hi: [0, 1.2] });
  s += beam() + windowAt(o);
  if (!o.empty) s += place(get("window"), "window", o);
  /* o.picture: the person's own picture, drawn by the site's own code
     (the first board's decision 8), in place of the mark */
  s += `<g data-q-fixed="picture">${pictureFrame(px, o.picture)}</g>`;
  /* the Art place (release 253): a painting under your picture, from the Hut */
  if (!o.empty && o.art) s += artPlace(step, o.art);
  s += trophies(o.empty ? "plain" : shelfKind, o.empty ? 0 : n, step, o.empty ? "" : get("shelf") ? pl.shelf : "", o.empty ? [] : o.bests);
  s += library(step, o.empty ? "" : pl.library) + (o.empty ? "" : ribbonAt(o.reading, step, pl.library));
  if (step >= 3) s += rug(178, 222, 118, 20, o.band || "teal");
  s += `<path d="${poly([[104, 202], [186, 200], [236, 250], [118, 250]])}" fill="var(--vb-shaft)" fill-opacity=".5"/>`;
  if (step === 2) s += `<g data-q-fixed="desk">${crateDesk(196, 186)}</g><g data-q-fixed="books">${bookStack(204, 156, 2)}</g>` + place(get("desk"), "desk", o, [250, 156]);
  else s += `<g data-q-fixed="desk">${desk()}</g>`
    + `<g data-q-fixed="book" transform="translate(${r2(DESK.book.cx)} 137) scale(${DESK.book.k}) translate(-256 -137)">${openBook()}</g>`
    + `<g data-q-fixed="lamp" transform="translate(${DESK.lamp.shift} 0)">${lamp(o.lamp ?? 1)}</g>`
    /* the Keyboard place: a desk keyboard the person owns, drawn by its
       own art (o.keyboard, markup in the room's units), or nothing */
    + (o.keyboard ? `<g data-desk-keyboard>${o.keyboard}</g>` : "");
  if (!o.empty) {
    for (const p of ["wall", "floor", "pet", "light"]) s += place(get(p) || (p === "wall" && step === 3 ? BYID["wall-notice"] : null), p, { ...o, sillFree: !get("window") });
    if (step >= 3) s += place(get("desk"), "desk", o);
    if (o.season) for (const it of ITEMS.filter((i) => i.season === o.season)) {
      const slot = it.place === "top" ? "top" : it.place;
      if (["door", "roof", "yard"].includes(slot)) continue;
      if (slot === "top") s += place(it, "top", o);
      else if (!pl[slot] || slot === "window") s += place(it, slot === "window" ? "window" : slot, o);
    }
  }
  if (!o.empty) s += calendarAt(o.calendar, step, "") + missionAt(o.mission, step);
  if (o.empty) s += slotsOverlay(o);
  return s;
}
/* The slots, drawn over an empty room for the owner. */
function slotsOverlay() {
  let s = "";
  for (const [id, S] of Object.entries(SLOTS)) {
    let [x, y, w, h] = S.box;
    if (S.at && S.base) { x = S.at[0] - w / 2; } else if (S.at) { x = S.at[0] - w / 2; }
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="3" fill="#1F8585" fill-opacity=".10" stroke="#1F8585" stroke-width="1.2" stroke-dasharray="4 3"/>`
      + `<text x="${x + 3}" y="${y + 9}" font-family="system-ui,sans-serif" font-size="8.5" font-weight="600" fill="#0F5E5E" paint-order="stroke" stroke="#fff" stroke-width="2.4">${S.label}</text>`;
  }
  return s;
}
export const room = (o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" role="img" aria-label="${o.label || "Your quarters, inside"}">${roomBody(o)}</svg>`;
