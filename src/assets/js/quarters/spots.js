/* Where each place of your quarters sits in its drawing (plans/quarters.md,
   QW1: the scene is the page). The buttons drawn over the outside are
   placed from these, in the drawing's own units (240 by 150), so they
   scale with the picture at every width and line up in light and dark
   alike. The inside is the isometric house, whose places come from its
   own grid (iso/grid.js). The door, roof and yard come from the kind's own
   drawing (its draw() returns them), so a new kind brings its spots
   with it. Each spot is { id, cx, cy, w, h }: a center and a size. */

import { W as OW, H as OH, GY, countryFlagAt, FLAG_POLE } from "./art/kinds.js";

export const OUTSIDE = { w: OW, h: OH };

const box = (x, y, w, h) => ({ cx: x + w / 2, cy: y + h / 2, w, h });

/* The outside: the way in (a door, a flap, a hatch), the Door, Roof,
   Yard and Country flag places, and where the next step's scaffolding
   stands. `art` is a kind or a style from art/kinds.js; `o` the options
   sceneBody takes. Every kind draws a door, a roof and a yard at every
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
