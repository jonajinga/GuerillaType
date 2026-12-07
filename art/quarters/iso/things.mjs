/* Three proof things for the isometric quarters, drawn from the kit's primitives.
   Each is { id, w, d, h, build(opts) -> solid at the origin, draw(x, y, rot, opts) -> solid placed
   in the room }. w is along world x and d along world y when rot is 0; rot turns the thing in the
   WORLD in quarter turns (its front, local +y, faces +y, -x, -y, +x for rot 0..3), so a thing
   keeps its place in the room whatever view the camera has: the view is applied by render().
   draw(x, y, rot) puts the min corner of the turned footprint at x, y. */

import { box, cyl, group, place, DESK_TOP } from "./kit.mjs";

/* The kit's ten spine colors (kit.mjs SPINES, drawn from hex) as the nearest material variables,
   so no hex is typed into a drawing and the books follow both themes. */
export const SPINE_MATS = ["brick", "blue", "olive", "marigold", "night", "pine", "red", "leather", "rose", "copper"];

/* the lo tone of dark wood, flat: what shows inside a recessed back */
export const LOW = ["var(--vb-woodDark-lo)", "var(--vb-woodDark-lo)", "var(--vb-woodDark-lo)"];
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

function desk() {
  const w = 2.4, d = 1.2, h = DESK_TOP, tt = 0.12, lg = 0.14, zt = h - tt;
  const parts = [];
  for (const [x, y] of [[0, 0], [w - lg, 0], [0, d - lg], [w - lg, d - lg]]) parts.push(box(x, y, 0, lg, lg, zt, "woodDark"));
  parts.push(box(w - 1.05, 0.1, 0.25, 0.91, d - 0.2, zt - 0.25, "wood")); // the drawer block under the top
  parts.push(box(w - 0.78, d - 0.1, 0.37, 0.38, 0.05, 0.05, "brass")); // its pull
  parts.push(box(0, 0, zt, w, d, tt, "wood")); // the top
  parts.push(box(0.55, 0.38, h, 0.95, 0.34, 0.05, "iron")); // a keyboard
  parts.push(cyl(0.3, 0.9, h, 0.1, 0.17, "clay")); // a mug
  return group(parts, { id: "desk", shadow: [0, 0, w, d] });
}

function bookcase({ w = 2, h = 2.4, shelves = 3 } = {}) {
  const d = 0.6, side = 0.1, plinth = 0.12, bt = 0.06, topT = 0.1;
  const parts = [
    box(0, 0, 0, side, d, h, "wood"), box(w - side, 0, 0, side, d, h, "wood"),
    box(side, 0, 0, w - 2 * side, d, plinth, "woodDark"),
    box(side, 0.08, plinth, w - 2 * side, 0.04, h - plinth - topT, LOW), // the back panel, recessed in its frame (the sides, top and plinth), in the lo tone

    box(0, 0, h - topT, w, d, topT, "wood"),
  ];
  const step = (h - plinth - topT) / shelves;
  for (let k = 0; k < shelves; k++) {
    const zs = k === 0 ? plinth : plinth + k * step + 0;
    if (k > 0) parts.push(box(side, 0.12, zs, w - 2 * side, d - 0.12, bt, "wood"));
    const z0 = zs + (k === 0 ? 0 : bt), z1 = k === shelves - 1 ? h - topT : plinth + (k + 1) * step;
    const books = []; let x = side + 0.06, i = k * 7 + 1;
    const fill = 0.62 + hash(k + 3) * 0.2, xEnd = side + (w - 2 * side) * fill;
    while (x < xEnd) {
      const bw = 0.17 + hash(i) * 0.13, bh = Math.min(z1 - z0 - 0.1, 0.5 + hash(i + 9) * 0.22);
      books.push(box(x, 0.16, z0, bw, 0.38, bh, SPINE_MATS[Math.floor(hash(i + 2) * SPINE_MATS.length)]));
      x += bw; i++;
    }
    parts.push(group(books, { id: `books${k}` }));
  }
  return group(parts, { id: "bookcase", shadow: [0, 0, w, d] });
}

export function makeRug({ w = 3, d = 2 } = {}) {
  const t = 0.03, b = 0.22;
  return group([box(0, 0, 0, w, d, t, "red"), box(b, b, t, w - 2 * b, d - 2 * b, 0.012, "cream")], { id: "rug", layer: "ground" });
}

const thing = (id, w, d, h, build) => ({
  id, w, d, h, build,
  /* footprint after turning rot quarter turns */
  fp: (rot = 0) => (rot & 1 ? [d, w] : [w, d]),
  draw: (x, y, rot = 0, o) => place(build(o), rot, w, d, x, y),
});

export const THINGS = {
  desk: thing("desk", 2.4, 1.2, DESK_TOP, desk),
  bookcase: thing("bookcase", 2, 0.6, 2.4, bookcase),
  rug: thing("rug", 3, 2, 0.04, makeRug),
};
/* The low bookcase the Tent takes: a tall one would go through the canvas. */
export const lowBookcase = (x, y, rot) => place(bookcase({ w: 1.6, h: 1.4, shelves: 2 }), rot, 1.6, 0.6, x, y);
