/* Stand-ins: the things the headquarters needs that the kit does not have yet, drawn on the kit's own boxes and
   cylinders (box, cyl, group, place) in the kit's materials. Each is a spec { id, w, d, h, build(o), draw(x, y, rot, o) }
   with its front at local +y, as in things.mjs. NOTES.md lists each as a stand-in, to be replaced by a proper kit thing.

     lantern      a lantern on a small switch box: the lever on the box is up when the light is on
     switchPost   a short post with a lever (the hall's string lights): the lever is up when they are on
     pegRack      a freestanding pegboard on two feet, with a hammer, a saw, a wrench, pliers and a mallet hung on it
     jarShelf     a shelf unit with a row of glass jars (clear glass, the jam showing through)
     sideTable    a small round table (a pedestal and a top)
     globe        a globe on a stand, a ball of stacked discs
     pedestal     a stone plinth with a trophy cup on it
     flagStand    a pole in a weighted base with a red flag
     trophyShelf  not used: the kit's cabinet (things-more.mjs) is the hall's case */

import { box, cyl, group, place } from "../kit.mjs";
import { cupSolid, medalSolid } from "../hero.mjs";
import { leafOf, lift, flat } from "../scene/props.mjs";

const spec = (id, w, d, h, build) => ({ id, w, d, h, build, draw: (x, y, rot = 0, o = {}) => { const s = place(build(o), rot, w, d, x, y); return o.z ? lift(s, o.z) : s; } });
const cls = (s, c) => { const walk = (n) => { if (n.items) n.items.forEach(walk); else n.cls = c; }; walk(s); return s; };
/* glass is clear in the kit: a glass face is a translucent flat, so what stands behind shows through */
export function clearGlass(node, op = 0.3) {
  const walk = (n) => {
    if (n.items) { n.items.forEach(walk); return; }
    for (const p of n.polys || []) if (p.mat === "glass" || (Array.isArray(p.mat) && /vb-glass/.test(p.mat[1] || ""))) { p.flat = true; p.op = op; }
    if (n.cyl && (n.cyl.mat === "glass")) { n.cyl.glass = true; }
  };
  walk(node); return node;
}

/* ---- the lantern ------------------------------------------------------------------------------------ */
export const LANTERN = { base: 0.14, lever: 0.16, top: 0.62 };
export function lantern(id) {
  const w = 0.42, c = w / 2;
  return spec(`lantern-${id}`, w, w, LANTERN.top, () => {
    const p = [];
    p.push(box(0.04, 0.04, 0, w - 0.08, w - 0.08, LANTERN.base, "woodDark"));
    // the lever: up (on) or flat (off), on the top of the box toward the front
    p.push(cls(box(c - 0.03, w - 0.17, LANTERN.base, 0.06, 0.06, LANTERN.lever, "brass"), `on-${id}`));
    p.push(cls(box(c - 0.03, w - 0.2, LANTERN.base, 0.06, 0.16, 0.04, "brass"), `off-${id}`));
    const z = LANTERN.base;
    p.push(cyl(c, c, z, 0.14, 0.03, "iron"));
    // the glass: warm and lit, or clear
    p.push(cls(cyl(c, c, z + 0.03, 0.115, 0.26, "lit"), `on-${id}`));
    const g = cls(cyl(c, c, z + 0.03, 0.115, 0.26, "glass"), `off-${id}`); g.cyl.glassOff = true; p.push(g);
    for (const [dx, dy] of [[-0.11, 0], [0.11, 0], [0, -0.11], [0, 0.11]]) p.push(box(c + dx - 0.012, c + dy - 0.012, z + 0.03, 0.024, 0.024, 0.26, "iron"));
    p.push(cyl(c, c, z + 0.29, 0.14, 0.04, "iron"), cyl(c, c, z + 0.33, 0.07, 0.04, "iron"));
    p.push(box(c - 0.1, c - 0.012, z + 0.4, 0.2, 0.024, 0.024, "iron")); // the bail
    return group(p, { id: `lantern-${id}`, shadow: true });
  });
}
/* where the lever is, relative to the lantern's footprint (x, y at rot 0), for the reach */
export const LANTERN_LEVER = (w = 0.42) => [w / 2, w - 0.14, LANTERN.base + 0.1];

/* ---- the switch post ------------------------------------------------------------------------------- */
export const POST = { h: 0.84, lever: [0.12, 0.2, 0.84] };
export function switchPost(id) {
  const w = 0.24;
  return spec(`post-${id}`, w, w, POST.h + 0.2, () => {
    const p = [];
    p.push(box(0, 0, 0, w, w, 0.06, "woodDark"));
    p.push(box(0.05, 0.05, 0.06, w - 0.1, w - 0.1, 0.7, "wood"));
    p.push(box(0.01, 0.01, 0.76, w - 0.02, w - 0.02, 0.06, "woodDark"));
    p.push(leafOf([{ pts: [[0.07, w - 0.045, 0.3], [w - 0.07, w - 0.045, 0.3], [w - 0.07, w - 0.045, 0.66], [0.07, w - 0.045, 0.66]], n: [0, 1, 0], mat: "brass" }]));
    p.push(cls(box(w / 2 - 0.025, w - 0.1, POST.h - 0.02, 0.05, 0.05, 0.2, "lit"), `on-${id}`));
    p.push(cls(box(w / 2 - 0.025, w - 0.18, POST.h - 0.02, 0.05, 0.16, 0.04, "steel"), `off-${id}`));
    return group(p, { id: `post-${id}`, shadow: true });
  });
}

/* ---- the pegboard rack -------------------------------------------------------------------------------- */
export function pegRack() {
  const w = 1.4, d = 0.16, h = 1.5, p = [], Y = d + 0.004;
  p.push(box(0.05, 0, 0, 0.1, d, 0.1, "woodDark"), box(w - 0.15, 0, 0, 0.1, d, 0.1, "woodDark"));
  p.push(box(0, 0.03, 0.1, w, 0.07, h - 0.1, "cork"));
  p.push(box(0, 0.02, h - 0.04, w, 0.09, 0.04, "woodDark"));
  const f = (pts, mat, y = Y) => leafOf([{ pts: pts.map(([x, z]) => [x, y, z]), n: [0, 1, 0], mat }]);
  const rect = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
  // a dotted grid of peg holes (one thin path of dots would be many elements: three rows of short dashes)
  const holes = []; for (const zz of [0.3, 0.7, 1.1]) holes.push([[0.1, Y + 0.001, zz], [w - 0.1, Y + 0.001, zz]]);
  p.push(leafOf([{ pts: rect(0.08, 0.28, w - 0.08, 0.32).map(([x, z]) => [x, Y, z]), n: [0, 1, 0], mat: "cork", lines: holes, lineMat: "cork", lineW: 1.6 }]));
  // a hammer: handle and head
  p.push(f(rect(0.17, 0.62, 0.21, 1.12), "wood"), f(rect(0.1, 1.06, 0.28, 1.17), "steel"));
  // a saw: a long blade tapering, a handle
  p.push(f([[0.42, 1.2], [0.8, 1.2], [0.8, 0.98], [0.42, 0.86]], "steel"), f(rect(0.8, 0.98, 0.9, 1.2), "woodDark"));
  // a wrench
  p.push(f(rect(0.98, 0.6, 1.03, 1.1), "iron"), f(rect(0.93, 1.06, 1.08, 1.18), "iron"));
  // pliers, crossed, and a mallet
  p.push(f(rect(1.14, 0.7, 1.18, 1.1), "iron"), f(rect(1.2, 0.7, 1.24, 1.1), "red"));
  p.push(f(rect(0.5, 0.5, 0.78, 0.7), "wood"), f(rect(0.62, 0.3, 0.66, 0.5), "woodDark"));
  // a shelf strip with a tin and a spirit level
  p.push(box(0.4, d, 0.2, 0.8, 0.08, 0.03, "woodDark"));
  p.push(cyl(0.58, d + 0.06, 0.23, 0.07, 0.12, "red"), cyl(0.86, d + 0.06, 0.23, 0.05, 0.1, "olive"));
  return group(p, { id: "peg-rack", shadow: true });
}
export const PEG_RACK = spec("peg-rack", 1.4, 0.16, 1.5, pegRack);

/* ---- the jar shelf ---------------------------------------------------------------------------------- */
export function jarShelf() {
  const w = 1.1, d = 0.42, h = 1.55, p = [];
  const jam = ["red", "marigold", "olive", "rose", "pumpkin", "blue"];
  p.push(box(0, 0, 0, 0.07, d, h, "wood"), box(w - 0.07, 0, 0, 0.07, d, h, "wood"), box(0.07, 0.06, 0.1, w - 0.14, 0.03, h - 0.14, ["var(--vb-woodDark-lo)", "var(--vb-woodDark-lo)", "var(--vb-woodDark-lo)"]));
  p.push(box(0, 0, h - 0.06, w, d, 0.06, "wood"), box(0.07, 0, 0, w - 0.14, d, 0.1, "woodDark"));
  const jars = [];
  [0.1, 0.62, 1.1].forEach((z, k) => {
    if (k) p.push(box(0.07, 0.04, z, w - 0.14, d - 0.04, 0.04, "wood"));
    const zz = z + (k ? 0.04 : 0);
    const n = k === 1 ? 3 : 4;
    for (let i = 0; i < n; i++) {
      const cx = 0.2 + i * (n === 4 ? 0.23 : 0.3), cy = 0.24, r = 0.075 + (i % 2) * 0.012, hh = 0.2 + ((i + k) % 3) * 0.04;
      jars.push(cyl(cx, cy, zz, r, hh, jam[(i + k * 2) % jam.length]), cyl(cx, cy, zz + hh, r * 0.9, 0.025, "brass"));
      jars.push(clearGlass(cyl(cx, cy, zz, r + 0.012, hh + 0.01, "glass")));
    }
  });
  p.push(...jars);
  return group(p, { id: "jar-shelf", shadow: true });
}
export const JAR_SHELF = spec("jar-shelf", 1.1, 0.42, 1.55, jarShelf);

/* ---- a small round table and a globe ------------------------------------------------------------- */
export const SIDE_TOP = 0.5;
export const SIDE_TABLE = spec("side-table", 0.62, 0.62, SIDE_TOP, () => group([
  cyl(0.31, 0.31, 0, 0.2, 0.04, "woodDark"), cyl(0.31, 0.31, 0.04, 0.045, SIDE_TOP - 0.1, "woodDark"), cyl(0.31, 0.31, SIDE_TOP - 0.06, 0.3, 0.06, "wood"),
], { id: "side-table", shadow: true }));
export const GLOBE_H = 0.44;
export const GLOBE = spec("globe", 0.4, 0.4, GLOBE_H, () => {
  const c = 0.2, p = [cyl(c, c, 0, 0.12, 0.03, "woodDark"), cyl(c, c, 0.03, 0.02, 0.1, "brass")];
  const rs = [0.07, 0.115, 0.14, 0.15, 0.14, 0.115, 0.07], hh = 0.045;
  rs.forEach((r, i) => p.push(cyl(c, c, 0.13 + i * hh, r, hh, i % 3 === 1 ? "olive" : "blue")));
  p.push(cyl(c, c, 0.13 + 7 * hh, 0.02, 0.02, "brass"));
  return group(p, { id: "globe", shadow: true });
});

/* ---- a pedestal with a cup, a flag stand ---------------------------------------------------------------- */
export const PEDESTAL_H = 0.78;
export const pedestal = (rare = false) => spec("pedestal", 0.5, 0.5, PEDESTAL_H + 0.32, () => group([
  box(0, 0, 0, 0.5, 0.5, 0.08, "woodDark"), box(0.07, 0.07, 0.08, 0.36, 0.36, 0.6, "cream"), box(0.02, 0.02, 0.68, 0.46, 0.46, 0.08, "woodDark"),
  cupSolid(0.25, 0.25, 0.76, 1.2, { rare }),
], { id: "pedestal", shadow: true }));
export const FLAG_STAND = spec("flag-stand", 0.8, 0.3, 2.0, () => group([
  cyl(0.15, 0.15, 0, 0.14, 0.05, "iron"), cyl(0.15, 0.15, 0.05, 0.025, 1.9, "brass"), cyl(0.15, 0.15, 1.95, 0.04, 0.05, "gold"),
  box(0.17, 0.135, 1.42, 0.62, 0.03, 0.46, "red"), box(0.17, 0.135, 1.62, 0.62, 0.032, 0.07, "cream"), box(0.17, 0.135, 1.78, 0.62, 0.03, 0.1, "red"),
], { id: "flag-stand", shadow: true }));
/* a freestanding display case: a wood base, a glass body glazed on every side, two shelves of cups, a cap */
export const DISPLAY_CASE = spec("display-case", 1.1, 0.55, 1.62, () => {
  const w = 1.1, d = 0.55, t = 0.025, z0 = 0.55, h = 0.95, g = (x, y, z, a, b, c) => clearGlass(box(x, y, z, a, b, c, "glass"));
  return group([
    box(0, 0, 0, w, d, z0, "wood"), box(0.05, d - 0.012, 0.06, w - 0.1, 0.012, z0 - 0.12, "woodDark"),
    g(0, 0, z0, w, t, h), g(0, 0, z0, t, d, h), g(w - t, 0, z0, t, d, h),
    box(0.04, 0.04, 0.98, w - 0.08, d - 0.08, 0.03, "cream"),
    cupSolid(w * 0.27, d / 2, z0, 0.95, {}), cupSolid(w * 0.73, d / 2, z0, 0.95, { rare: true }),
    cupSolid(w * 0.27, d / 2, 1.01, 0.8, {}), cupSolid(w * 0.73, d / 2, 1.01, 0.8, {}),
    g(0, d - t, z0, w, t, h), g(0, 0, z0 + h - t, w, d, t),
    box(-0.02, -0.02, z0 + h, w + 0.04, d + 0.04, 0.12, "woodDark"),
  ], { id: "display-case", shadow: true });
});
export { medalSolid, flat };
