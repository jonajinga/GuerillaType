/* A pet at home: its home's back, the pet, its home's front; and the
   pet's corner (wall, floor, home, bowl and toy) for the customizer and
   the board. Every part is the drawing in animals.mjs and homes.mjs. */

import { PETS, pet, zzz, sparks, hello, bold } from "./animals.mjs";
import { homeOf, HOME_OF, BOWLS, TOYS } from "./homes.mjs";
import { fl, rect, r2, sh, contact } from "../quarters/kit.mjs";

export const NAMES = ["Banjo", "Biscuit", "Pepper", "Kiwi", "Mango", "Scout", "Ranger", "Pixel", "Tofu", "Waffles", "Juniper", "Pickle", "Noodle", "Sprocket", "Comet",
  "Maple", "Basil", "Fig", "Ziggy", "Captain", "Nugget", "Clover", "Pebble", "Rocket", "Hazel", "Olive", "Echo", "Shelly", "Turbo", "Inky", "Socks", "Monty",
  "Coco", "Sunny", "Dash", "Domino", "Lumen", "Tango", "Biscotti", "Marbles"];

/* Where the pet sits in its home: [x, y, k] for its foot line, or the
   hang point for the bat. */
export function seatOf(id, home) {
  const h = homeOf(home);
  if (h.hang) return { x: 24, y: 13, k: h.seat[2], from: 4 };
  if (home === "tank") return null;
  return { x: h.seat[0], y: h.seat[1], k: h.seat[2], from: PETS[id].foot || 44, cx: id === "parrot" ? 22 : 24 };
}
export const place = (body, s) => `<g transform="translate(${r2(s.x - (s.cx ?? 24) * s.k)} ${r2(s.y - s.from * s.k)}) scale(${s.k})">${body}</g>`;

/* The extras a state brings, over the pet: z's, sparks, a heart. */
function extras(id, st, s) {
  const p = PETS[id], [tx, ty] = p.top || [24, 10];
  const X = s ? s.x - (s.cx ?? 24) * s.k + tx * s.k : tx, Y = s ? s.y - s.from * s.k + ty * s.k : ty;
  if (st === "asleep") return zzz(X + 3, Math.max(5, Y), 0.8);
  if (st === "perk") return sparks(X + 5, Math.max(4, Y + 1), 0.9);
  if (st === "back") return hello(X + 6, Math.max(5, Y + 2), 0.8);
  return "";
}

/* o: home, coat, state, collar, initial, name, lettering, band, small */
export function atHome(id, o = {}) {
  const home = o.home || HOME_OF[id][0], h = homeOf(home), st = o.state || "awake";
  const po = { ...o, state: st, collar: o.collar !== false && ["dog", "cat", "panther"].includes(id) };
  let s = h.back(o);
  if (home === "tank") {
    for (const [x, y, k, flip, cls] of h.fish) s += `<g class="${cls}" style="transform-origin:${x}px ${y}px">` + pet("fish", { ...po, x, y, k, flip }) + `</g>`;
    s += h.front(o);
    if (st === "asleep") s += zzz(30, 12, 0.7);
    return s;
  }
  const seat = seatOf(id, home);
  let body = pet(id, po);
  if (h.swing) body = `<g class="swing" style="transform-origin:22px 3.6px">${h.back(o)}${body}${h.front(o)}</g>`;
  if (h.swing) return body + (o.small ? "" : extras(id, st, seat));
  s += place(body, seat) + h.front(o);
  return s + (o.small ? "" : extras(id, st, seat));
}
/* The pet alone, on its own (the 32 px drawing, the companion). */
export function alone(id, o = {}) {
  /* o.lines: the inner lines' weight, for a card (animals.mjs, bold). */
  if (o.lines && o.lines !== 1) { const { lines, ...rest } = o; return bold(lines, () => alone(id, rest)); }
  const po = { ...o, collar: o.collar ?? ["dog", "cat", "panther"].includes(id) };
  if (id === "fish") return pet("fish", { ...po, x: 24, y: 26, k: 2.3 });
  return pet(id, po) + (o.extras ? extras(id, o.state, null) : "");
}

/* The pet's corner, 96 by 60: a bit of wall, the floor, the home in the
   middle, the bowl and the toy to either side. */
export function corner(id, o = {}) {
  const home = o.home || HOME_OF[id][0];
  const floorPet = !["tank", "box", "hammock", "cork"].includes(home);
  let s = fl(rect(0, 0, 96, 46), "wall") + fl(rect(0, 46, 96, 14), "floor") + fl(rect(0, 46, 96, 1.4), "var(--vb-shadow)") + sh(rect(0, 42.6, 96, 3.4), "woodDark", { lo: [0, 1], hi: [0, 0.6] });
  if (home === "tank") s += sh(rect(14, 46, 68, 4, 0.8), "wood", { lo: [0, 1.2], hi: [0, 0.6] }) + fl(rect(18, 50, 4, 10) + rect(74, 50, 4, 10), "wood-lo");
  const y0 = home === "tank" ? 4 : home === "box" || home === "hammock" || home === "cork" ? -2 : 10;
  s += `<g transform="translate(24 ${y0})">${atHome(id, { ...o, home })}</g>`;
  if (floorPet && o.bowl && BOWLS[o.bowl]) s += `<g transform="translate(-1 ${54 - 44 * 0.5}) scale(.5)">${BOWLS[o.bowl].draw()}</g>`;
  if (floorPet && o.toy && TOYS[o.toy]) s += `<g transform="translate(73 ${55 - 44 * 0.5}) scale(.5)">${TOYS[o.toy].draw()}</g>`;
  return s;
}
