/* More furniture for the growing house (round 3): a low bed, an armchair, a workbench and a trophy
   cabinet, each a few boxes. Same conventions as things.mjs: built at the origin, front toward +y,
   draw(x, y, rot) puts the min corner of the turned footprint at x, y. */
import { box, group, place, SEAT_TOP, TABLE_TOP } from "./kit.mjs";
import { LOW } from "./things.mjs";

const mk = (id, w, d, h, build) => ({ id, w, d, h, build, fp: (r = 0) => (r & 1 ? [d, w] : [w, d]), draw: (x, y, rot = 0) => place(build(), rot, w, d, x, y) });

/* a low bed: frame, mattress, pillow, folded blanket */
const bed = () => {
  const w = 2, d = 1.1;
  return group([
    box(0, 0, 0, w, d, 0.32, "wood"), box(0, 0, 0.32, 0.1, d, 0.38, "woodDark"), // frame, headboard at x = 0
    box(0.1, 0.05, 0.32, w - 0.15, d - 0.1, 0.16, "cloth"), // mattress
    box(0.18, 0.15, 0.48, 0.38, d - 0.3, 0.1, "cream"), // pillow
    box(0.95, 0.05, 0.48, 0.45, d - 0.1, 0.05, "olive"), // blanket
  ], { id: "bed", shadow: [0, 0, w, d] });
};
/* an armchair: seat, back, two arms */
const armchair = () => {
  const w = 0.95, d = 0.9, b = SEAT_TOP - 0.16; // the seat top is SEAT_TOP: a base, then a 0.16 cushion
  return group([
    box(0, 0, 0, w, d, b, "woodDark"), box(0.08, 0.1, b, w - 0.16, d - 0.1, 0.16, "leather"), // base, seat
    box(0, 0, b, w, 0.2, 0.56, "leather"), // back
    box(0, 0.2, b, 0.17, d - 0.2, 0.32, "leather"), box(w - 0.17, 0.2, b, 0.17, d - 0.2, 0.32, "leather"), // arms
  ], { id: "armchair", shadow: [0, 0, w, d] });
};
/* a workbench: thick top, four legs, a low shelf, a vise block and a tool box */
const workbench = () => {
  const w = 2.6, d = 0.8, h = TABLE_TOP, lg = 0.12;
  const parts = [];
  for (const [x, y] of [[0, 0], [w - lg, 0], [0, d - lg], [w - lg, d - lg]]) parts.push(box(x, y, 0, lg, lg, h - 0.1, "woodDark"));
  parts.push(box(lg, lg, 0.16, w - 2 * lg, d - 2 * lg, 0.06, "wood")); // shelf
  parts.push(box(0, 0, h - 0.1, w, d, 0.1, "wood")); // top
  parts.push(box(0.12, d - 0.28, h, 0.3, 0.22, 0.14, "iron")); // vise
  parts.push(box(1.6, 0.15, h, 0.7, 0.4, 0.2, "red")); // tool box
  return group(parts, { id: "workbench", shadow: [0, 0, w, d] });
};
/* a trophy cabinet: wood frame, glass front (glass material), three shelves with gold cups as boxes */
const cabinet = () => {
  const w = 1.3, d = 0.5, h = 2.0, s = 0.08;
  const parts = [
    box(0, 0, 0, w, d, 0.18, "woodDark"), box(0, 0, 0.18, s, d, h - 0.18, "wood"), box(w - s, 0, 0.18, s, d, h - 0.18, "wood"),
    box(s, 0.08, 0.18, w - 2 * s, 0.04, h - 0.18, LOW), box(0, 0, h - 0.1, w, d, 0.1, "wood"),
  ];
  for (let k = 0; k < 3; k++) {
    const z = 0.18 + k * 0.55;
    if (k) parts.push(box(s, 0.12, z, w - 2 * s, d - 0.12, 0.05, "wood"));
    parts.push(box(0.25, 0.2, z + (k ? 0.05 : 0), 0.18, 0.18, 0.22, "gold"), box(0.55, 0.2, z + (k ? 0.05 : 0), 0.14, 0.14, 0.3, "gold"), box(0.85, 0.2, z + (k ? 0.05 : 0), 0.2, 0.2, 0.16, "brass"));
  }
  parts.push(box(s, d - 0.04, 0.18, w - 2 * s, 0.04, h - 0.28, "glass")); // the glass front
  return group(parts, { id: "cabinet", shadow: [0, 0, w, d] });
};

export const MORE = {
  bed: mk("bed", 2, 1.1, 0.7, bed),
  armchair: mk("armchair", 0.95, 0.9, SEAT_TOP + 0.4, armchair),
  workbench: mk("workbench", 2.6, 0.8, TABLE_TOP + 0.2, workbench),
  cabinet: mk("cabinet", 1.3, 0.5, 2.0, cabinet),
};
