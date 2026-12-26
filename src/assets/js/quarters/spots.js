/* Where each place of your quarters sits in its drawing (plans/quarters.md,
   QW1: the scene is the page). The buttons drawn over the room and over
   the outside are placed from these, in the drawings' own units (the
   room 400 by 250, the outside 240 by 150), so they scale with the
   picture at every width and line up in light and dark alike.

   Inside, the boxes follow art/quarters/room.mjs: SLOTS and DESK, and
   the tent's crate, book stack, cup and lantern at the first step. A
   place the step does not draw yet (the tent has no window) keeps a
   spot of its own on the open wall, so every place has its button at
   every step. Outside, the door, roof and yard come from the kind's own
   drawing (its draw() returns them), so a new kind brings its spots
   with it. Each spot is { id, cx, cy, w, h }: a center and a size. */

import { DESK } from "./art/room.js";
import { ART_SPOT } from "./art/frames.js";
import { ITEMS } from "./art/items.js";
import { W as OW, H as OH, GY, countryFlagAt, FLAG_POLE } from "./art/kinds.js";

export const ROOM = { w: 400, h: 250 };
export const OUTSIDE = { w: OW, h: OH };

const box = (x, y, w, h) => ({ cx: x + w / 2, cy: y + h / 2, w, h });

/* The ten places in the order they are read: the top of the room left
   to right (the Art place under the picture, beside the window), then
   the desk, then the floor. */
export function roomSpots(step, places = {}) {
  const n = Math.max(1, step || 1);
  const at = {};
  if (n === 1) {
    at.window = box(56, 70, 52, 52);       // the tent's left wall
    at.light = box(180, 14, 40, 44);       // the lantern under the ridge
    at.wall = box(292, 70, 52, 52);        // the tent's right wall
    at.shelf = box(234, 122, 26, 32);      // the cup on the crate
    at.library = box(200, 136, 28, 20);    // the stack of books
    at.desk = box(198, 162, 58, 26);       // the crate
    at.keyboard = box(266, 160, 32, 28);   // beside the crate
    at.art = box(108, 104, 40, 34);        // the tent's left wall, under the window's spot
  } else {
    /* the Art place (release 253): its frame under your picture */
    const a = ART_SPOT[n] || ART_SPOT[2];
    at.art = box(a.x, a.y, a.w, a.h);
    at.window = box(24, 34, 92, 100);
    at.wall = box(191, 10, 46, 46);
    at.light = box(247, 0, 50, 46);
    if (n === 2) {
      at.shelf = box(212, 66, 66, 34);
      /* the wall shelf; down to the floor when a thing stands under it */
      at.library = places.library ? box(316, 44, 72, 142) : box(316, 44, 72, 28);
      at.desk = box(198, 160, 58, 26);
      at.keyboard = box(266, 160, 32, 28);
    } else {
      at.shelf = n === 3 ? box(203, 66, 84, 34) : box(184, 66, 122, 34);
      at.library = n === 3 ? box(312, 104, 76, 82) : box(318, 26, 68, 156);
      at.desk = box(DESK.thing.x - 12, 112, 24, 28);
      at.keyboard = box(DESK.keyboard.x - 2, DESK.keyboard.y - 4, DESK.keyboard.w + 4, DESK.keyboard.h + 8);
    }
  }
  /* A light that stands sits on the window sill, or on the floor when
     the Window place holds a thing (art/quarters/room.mjs place()). */
  const lt = places.light && ITEMS.find((i) => i.id === places.light);
  if (lt && (lt.anchor === "desk" || lt.anchor === "floor")) at.light = n === 1 ? box(161, 158, 30, 28) : places.window ? box(127, 172, 30, 30) : box(85, 94, 30, 30);
  at.floor = box(10, 186, 60, 52);
  at.pet = box(292, 202, 52, 44);
  return ["window", "art", "light", "wall", "shelf", "library", "desk", "keyboard", "floor", "pet"].map((id) => ({ id, ...at[id] }));
}

/* The outside: the way in (a door, a flap, a hatch), the Door, Roof,
   Yard and Country flag places, and where the next step's scaffolding
   stands. `art` is a kind or a style from art/kinds.js; `o` the options
   sceneBody takes. Every kind draws a door, a roof, and a yard at every
   step (release 261: a raft's shelter, a balloon's basket, a float, a
   deck above the clouds, a ledge on the sea floor), and the country
   flag has a pole or a staff at every one (kinds.js COUNTRY_FLAG), so
   each place has its spot over the picture wherever your quarters are;
   scripts/check-quarters-items.mjs holds that. A spot is held inside
   the picture. */
export const OUTSIDE_PLACES = ["door", "roof", "yard", "flag"];
const held = (s) => ({ ...s, cx: Math.min(OW - s.w / 2, Math.max(s.w / 2, s.cx)), cy: Math.min(OH - s.h / 2, Math.max(s.h / 2, s.cy)) });
const meets = (a, b) => Math.abs(a.cx - b.cx) * 2 < a.w + b.w - 4 && Math.abs(a.cy - b.cy) * 2 < a.h + b.h - 4;
export function outsideSpots(art, step, o = {}) {
  const n = Math.max(1, step || 1);
  let r = {};
  try { r = (art.fam === "styles" ? art.draw(o) : art.draw(n, o)) || {}; } catch { r = {}; }
  const roof = r.roof || [120, 40];
  const entry = r.door ? box(...r.door) : { cx: roof[0], cy: Math.round((roof[1] + GY) / 2), w: 24, h: 24 };
  const spots = [held({ id: "enter", ...entry, w: Math.max(entry.w, 12), h: Math.max(entry.h, 16) })];
  if (r.roof) spots.push(held({ id: "roof", cx: roof[0] + 6, cy: roof[1] - 8, w: 26, h: 22 }));
  if (r.yard) spots.push(held({ id: "yard", cx: r.yard[0], cy: r.yard[1] - 14, w: 30, h: 28 }));
  /* The Country flag (release 240): its pole on the ground, or a short
     staff where there is none (release 261); the spot over its cloth
     and staff. */
  const cf = countryFlagAt(art, n);
  if (cf) {
    const h = cf[2] || FLAG_POLE;
    spots.push(held(cf[2] ? { id: "flag", cx: cf[0] + 7, cy: cf[1] - h / 2 - 1, w: 16, h: h + 2 } : { id: "flag", cx: cf[0] + 7, cy: cf[1] - h / 2 - 4, w: 22, h: h + 6 }));
  }
  /* The scaffolding stands on the side away from the yard. */
  const away = !!(r.yard && r.yard[0] > OW / 2);
  const scaffold = { x: away ? 12 : OW - 50, y: GY - 52, w: 38, h: 52 };
  /* The Door place's spot stands beside the way in: to its right, or
     to its left where the right would stand on another spot or on the
     scaffolding. */
  if (r.door) {
    const side = (k) => held({ id: "door", cx: entry.cx + k * (entry.w / 2 + 12), cy: entry.cy, w: 16, h: 16 });
    const taken = [...spots.slice(1), { cx: scaffold.x + scaffold.w / 2, cy: scaffold.y + scaffold.h / 2, w: scaffold.w, h: scaffold.h }];
    const right = side(1), left = side(-1);
    spots.splice(1, 0, taken.some((x) => meets(x, right)) && !taken.some((x) => meets(x, left)) ? left : right);
  }
  return { spots, scaffold };
}

/* The next step's scaffolding, drawn in the outside's own units: poles,
   ledgers and braces, with planks laid as far up as the step's coins
   and practice have come (`fill`, 0 to 1). The colors are the
   drawings' own tokens, so it follows the theme. */
export function scaffoldSvg(sc, fill) {
  const { x, y, w, h } = sc;
  const levels = 5, step = h / levels;
  const pole = "var(--vb-woodDark, #5A3B22)", plank = "var(--vb-wood, #9A6A3A)", rope = "var(--vb-rope, #B89A68)";
  let s = `<g class="qscaffold" aria-hidden="true">`;
  s += `<path d="M${x},${y + h + 1}h${w}l3,2h-${w + 3}z" fill="var(--vb-shadow, rgba(0,0,0,.18))"/>`;
  for (const px of [x + 2, x + w / 2, x + w - 2]) s += `<rect x="${px - 1}" y="${y}" width="2" height="${h}" rx=".6" fill="${pole}"/>`;
  for (let i = 1; i <= levels; i++) {
    const ly = y + h - i * step;
    s += `<rect x="${x}" y="${ly}" width="${w}" height="1.2" fill="${pole}"/>`;
    if (i < levels) s += `<path d="M${x + 2},${ly + step}L${x + w / 2},${ly}M${x + w / 2},${ly + step}L${x + w - 2},${ly}" stroke="${rope}" stroke-width=".7" fill="none"/>`;
  }
  const done = Math.round(Math.max(0, Math.min(1, fill)) * levels);
  for (let i = 1; i <= done; i++) {
    const ly = y + h - i * step;
    s += `<rect x="${x - 1}" y="${ly - 2.4}" width="${w + 2}" height="2.6" rx=".6" fill="${plank}"/>`;
  }
  return s + `</g>`;
}
