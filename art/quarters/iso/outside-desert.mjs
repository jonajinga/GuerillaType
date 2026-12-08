/* The Desert outpost from outside, in isometric (design batch D18, approved December 5, 2026).

   Five steps, each adding a volume:
     1 Desert tent      a striped tent with its door flap tied back, a rug laid out, a palm
     2 Mud hut          + a domed mud hut with an arched door in a little porch, clay pots, a rug hung to air
     3 Adobe house      + a flat-roofed adobe house between them: parapet, beam ends, a rooftop room, arched windows
     4 Courtyard house  + a wall round all of it with an arched gate, a striped awning, a well, more palms
     5 Oasis fort       + four towers with battlements, a taller gatehouse with a flag, and a pool of water
   Rare finish: painted doors, carved lintels, beam ends (vigas), a rug hung to air, clay pots, striped cloth.
   World: x east, y south, z up; the scene is 12 by 8.5.  Uses the small library in outside-18-lib.mjs, shared with the Mountain cabin.

   Night (o.night): the windows, the lanterns and the tower slits are lit, with a pool of light under each lamp.
   Seasons: the desert has the one look all year; o.season changes nothing.
   Places (the returned places): where the way in, the Door, the Roof, the Yard and the flag are, for the page's spots.
   Things (o.things): the fifteen things of the Door, the Roof and the Yard, from outside-things.mjs. A door thing stands in a
   plain doorway with a clay lintel (an arch would cut its corners off). */

import { box, cyl, group } from "./kit.mjs";
import { leafOf } from "./hero.mjs";
import { isoThings } from "./outside-things.mjs";
import { CTX, begin, addMark, lantern } from "./outside-17-lib.mjs";
import { prism, archPts, lathe, palm, fb, pennant, flagOn, WIN } from "./outside-18-lib.mjs";
export * from "./outside-18-lib.mjs";

export const W = 12, D = 8.5;

/* ---- pieces --------------------------------------------------------------------------------------- */
/* an arch in a wall: face S (y = c) or E (x = c), a0..a1 along it, z0..z1, standing out from u0 for t */
function arch(face, c, a0, a1, z0, z1, mat, u0, t, o = {}) {
  const pts = archPts(a0, a1, z0, z1, 4);
  return face === "S" ? prism("y", pts, c + u0, t, mat, o) : prism("x", pts, c + u0, t, mat, o);
}
/* an arched window: dark frame, glass, a blue shutter pair, a sill */
const FACE_N = { S: [0, 1], E: [1, 0] };
function archWindow(face, c, a0, a1, z0, z1, o = {}) {
  const out = [], j = 0.09, lit = CTX.night && o.lit !== false;
  if (lit) CTX.wins.push({ n: FACE_N[face], x: face === "S" ? (a0 + a1) / 2 : c, y: face === "S" ? c : (a0 + a1) / 2, z: (z0 + z1) / 2, w: a1 - a0, h: z1 - z0 });
  out.push(arch(face, c, a0 - j, a1 + j, z0 - j, z1 + j, o.frame || "clay", 0, 0.06));
  out.push(arch(face, c, a0, a1, z0, z1, lit ? "lit" : WIN, 0, 0.09));
  out.push(fb(face, c, (a0 + a1) / 2 - 0.02, (a0 + a1) / 2 + 0.02, z0, z1 - (a1 - a0) / 2, 0, 0.11, "woodDark"));
  out.push(fb(face, c, a0 - 0.14, a1 + 0.14, z0 - j - 0.07, z0 - j, 0, 0.16, "plaster"));
  return group(out, { id: "win" + face + a0 + z0 });
}
/* an arched door: carved clay surround, painted leaf with a seam and a knob, a step */
function archDoor(face, c, a0, a1, z1, o = {}) {
  const out = [], j = 0.14, mid = (a0 + a1) / 2;
  out.push(arch(face, c, a0 - j, a1 + j, 0, z1 + j, o.frame || "clay", 0, 0.07));
  out.push(arch(face, c, a0, a1, 0.0, z1, "hole", 0, 0.08));
  out.push(arch(face, c, a0 + 0.04, a1 - 0.04, 0.0, z1 - 0.04, o.leaf || "blue", 0.0, 0.13));
  out.push(fb(face, c, mid - 0.015, mid + 0.015, 0.0, z1 - (a1 - a0) / 2 - 0.02, 0.0, 0.15, "woodDark"));
  out.push(fb(face, c, mid + 0.1, mid + 0.17, z1 * 0.4, z1 * 0.4 + 0.07, 0.13, 0.18, "brass"));
  out.push(fb(face, c, a0 - j - 0.1, a1 + j + 0.1, 0, 0.08, 0, 0.4, "plaster"));
  return group(out, { id: "door" + face + a0 + c });
}
/* a doorway with a door thing in it: a plain clay frame under a lintel and the dark of the opening, and the step; the thing's own leaf stands in front */
function doorGap(face, c, a0, a1, z1) {
  const j = 0.14, out = [];
  out.push(fb(face, c, a0 - j, a0, 0, z1 + j, 0, 0.09, "clay"), fb(face, c, a1, a1 + j, 0, z1 + j, 0, 0.09, "clay"), fb(face, c, a0 - j - 0.08, a1 + j + 0.08, z1, z1 + j, 0, 0.13, "clay"));
  out.push(fb(face, c, a0, a1, 0, z1, 0, 0.06, "hole"));
  out.push(fb(face, c, a0 - j - 0.1, a1 + j + 0.1, 0, 0.08, 0, 0.4, "plaster"));
  return group(out, { id: "gap" + face + a0 + c });
}
/* a clay pot (a lathe round thing) */
const pot = (x, y, view, k = 1, mat = "clay") => lathe(x, y, 0, view, W, D, [[0.13 * k, 0.5 * k], [0.2 * k, 0.46 * k], [0.25 * k, 0.32 * k], [0.22 * k, 0.12 * k], [0.13 * k, 0]], mat, { top: true, mouth: 0.1 * k, id: "pot" + x + y });
/* a rug hung to air on a frame: two posts, a bar, stripes, a fringe */
function hungRug(x, y, w, h, z0 = 0.35) {
  const cols = ["red", "cream", "blue", "marigold", "red", "cream"], out = [];
  out.push(box(x - 0.08, y - 0.05, 0, 0.09, 0.1, z0 + h + 0.2, "woodDark"), box(x + w - 0.01, y - 0.05, 0, 0.09, 0.1, z0 + h + 0.2, "woodDark"), box(x - 0.08, y - 0.04, z0 + h, w + 0.16, 0.08, 0.1, "woodDark"));
  const bh = h / cols.length;
  cols.forEach((m, i) => out.push(box(x, y - 0.03, z0 + h - (i + 1) * bh, w, 0.06, bh, m, { id: "rb" + x + i })));
  for (let i = 0; i < 8; i++) out.push(box(x + 0.04 + i * (w - 0.1) / 7, y - 0.02, z0 - 0.1, 0.03, 0.04, 0.1, "cream"));
  return group(out, { id: "rug-" + x });
}
/* beam ends (vigas) poking from a wall under the roof line */
function vigas(face, c, a0, a1, z, step = 0.5) {
  const out = []; for (let a = a0 + step / 2; a < a1; a += step) out.push(fb(face, c, a - 0.07, a + 0.07, z, z + 0.14, 0, 0.3, "wood", { id: "viga" + face + a.toFixed(1) + z.toFixed(1) }));
  return out;
}
/* battlements along a wall run: merlons every `step` along x (face S/N) or y (E/W) */
function merlons(x0, y0, x1, y1, z, h, step = 0.55, w = 0.3) {
  const out = [], t = 0.3, along = x1 - x0 > y1 - y0;
  for (let a = (along ? x0 : y0) + 0.05; a + w <= (along ? x1 : y1) + 0.01; a += step) out.push(along ? box(a, y0, z, w, y1 - y0, h, "plaster") : box(x0, a, z, x1 - x0, w, h, "plaster"));
  return out;
}

/* ---- the buildings ------------------------------------------------------------------------------- */
function tent(sc, has, step) {
  const x0 = 6.4, x1 = 8.6, y0 = 4.1, y1 = 6.1, ym = 5.1, wh = 0.7, rh = 1.8, S = sc.solids;
  S.push(group([
    prism("x", [[y0, 0], [y1, 0], [y1, wh], [ym, rh], [y0, wh]], x0, x1 - x0, "cloth", { id: "tent" }),
    // stripes on both slopes
    leafOf(Array.from({ length: 5 }, (_, i) => {
      const xa = x0 + 0.1 + i * 0.44, xb = xa + 0.22, e = 0.02;
      return [{ pts: [[xa, y1 + e, wh - 0.02], [xb, y1 + e, wh - 0.02], [xb, ym + e * 0.3, rh + e], [xa, ym + e * 0.3, rh + e]], n: [0, 1, 1], mat: "red" }, { pts: [[xa, y0 - e, wh - 0.02], [xb, y0 - e, wh - 0.02], [xb, ym - e * 0.3, rh + e], [xa, ym - e * 0.3, rh + e]], n: [0, -1, 1], mat: "red" }];
    }).flat(), { id: "stripes" }),
    // the door flap on the east gable: a dark opening and two flaps tied back
    leafOf([
      { pts: [[x1 + 0.015, ym - 0.5, 0], [x1 + 0.015, ym + 0.5, 0], [x1 + 0.015, ym + 0.5, 1.15], [x1 + 0.015, ym, 1.5], [x1 + 0.015, ym - 0.5, 1.15]], n: [1, 0, 0], mat: "hole" },
      { pts: [[x1 + 0.03, ym - 0.5, 0], [x1 + 0.03, ym - 0.5, 1.15], [x1 + 0.03, ym, 1.5], [x1 + 0.03, ym - 0.12, 0.6], [x1 + 0.03, ym - 0.3, 0]], n: [1, 0, 0], mat: "red" },
      { pts: [[x1 + 0.03, ym + 0.5, 0], [x1 + 0.03, ym + 0.5, 1.15], [x1 + 0.03, ym, 1.5], [x1 + 0.03, ym + 0.12, 0.6], [x1 + 0.03, ym + 0.3, 0]], n: [1, 0, 0], mat: "red" },
    ], { id: "flap" }),
    box(x0 - 0.35, ym - 0.04, rh - 0.04, x1 - x0 + 0.7, 0.08, 0.08, "wood"),
    box(x0 - 0.1, y1 + 0.35, 0, 0.06, 0.06, 0.12, "woodDark"), box(x1, y1 + 0.35, 0, 0.06, 0.06, 0.12, "woodDark"), box(x0 - 0.1, y0 - 0.4, 0, 0.06, 0.06, 0.12, "woodDark"), box(x1, y0 - 0.4, 0, 0.06, 0.06, 0.12, "woodDark"),
  ], { id: "tent-g" }));
  S.push(...pennant(x0 - 0.3, ym, rh - 0.04, 0.5, "red", 0.9));
  /* the Door place at the tent: two door poles and a lintel round the flap, drawn only when a door thing is placed */
  if (has.door) S.push(group([box(x1 - 0.02, ym - 0.62, 0, 0.1, 0.1, 1.25, "woodDark"), box(x1 - 0.02, ym + 0.52, 0, 0.1, 0.1, 1.25, "woodDark"), box(x1 - 0.04, ym - 0.66, 1.15, 0.14, 1.42, 0.1, "woodDark")], { id: "door-poles" }));
  /* a lantern on a post beside the rug (lit at night) */
  S.push(group([box(5.12, 5.97, 0, 0.06, 0.06, 0.9, "woodDark"), ...lantern(5.15, 6.0, 0.9, 0, 1.4)], { id: "tent-lamp" }));
  // a rug laid before the door, a pot, a fire ring
  sc.ground.push(group([box(5.4, 4.5, 0, 0.9, 1.2, 0.04, "red"), box(5.5, 4.6, 0.04, 0.7, 1.0, 0.01, "cream"), box(5.6, 4.7, 0.05, 0.5, 0.8, 0.01, "blue")], { id: "rug" }));
}

function dome(sc, view, has) {
  const cx = 2.3, cy = 3.7, R = 1.25, S = [], outer = sc.solids;
  const prof = Array.from({ length: 7 }, (_, i) => { const th = (i / 6) * Math.PI / 2; return [R * Math.sin(th), 0.95 + 1.0 * Math.cos(th)]; });
  S.push(group([cyl(cx, cy, 0, R + 0.08, 0.14, "clay"), cyl(cx, cy, 0.14, R, 0.81, "plaster")], { id: "drum", shadow: [cx - R, cy - R, cx + R, cy + R + 0.7] }));
  S.push(lathe(cx, cy, 0, view, W, D, prof, "plaster", { id: "dome" }));
  S.push(cyl(cx, cy, 1.93, 0.07, 0.2, "clay"));
  // the porch: a little box with a flat roof, the arched door on its south face
  const px0 = cx - 0.62, px1 = cx + 0.62, py0 = cy + 0.9, py1 = cy + 1.6;
  S.push(group([box(px0, py0, 0, px1 - px0, py1 - py0, 1.5, "plaster", { shadow: [px0, py0, px1, py1] }), box(px0 - 0.08, py0, 1.5, px1 - px0 + 0.16, py1 - py0 + 0.08, 0.14, "plaster"), ...vigas("S", py1, px0, px1, 1.2, 0.4)], { id: "porch" }));
  S.push(has.door ? doorGap("S", py1, cx - 0.4, cx + 0.4, 1.2) : archDoor("S", py1, cx - 0.32, cx + 0.32, 1.1));
  // a round window and a little ladder
  if (CTX.night) CTX.wins.push({ n: [1, 0], x: cx + R, y: cy, z: 0.65, w: 0.4, h: 0.4 });
  S.push(arch("E", cx + R - 0.02, cy - 0.2, cy + 0.2, 0.45, 0.85, CTX.night ? "lit" : "hole", 0, 0.04));
  S.push(pot(cx - 1.1, cy + 1.7, view, 1.1), pot(cx + 0.95, cy + 1.75, view, 0.8));
  outer.push(group(S.filter(Boolean), { id: "dome-complex" }));
  outer.push(hungRug(8.7, 2.0, 1.1, 1.0));
}

function house(sc, has) {
  const x0 = 4.0, x1 = 7.8, y0 = 0.9, y1 = 3.0, z = 2.2, S = [];
  S.push(group([
    box(x0, y0, 0, x1 - x0, y1 - y0, z, "plaster", { shadow: [x0, y0, x1, y1] }),
    box(x0 - 0.05, y0 - 0.05, 0, x1 - x0 + 0.1, y1 - y0 + 0.1, 0.25, "clay"),
    // the parapet: four low walls round the flat roof
    box(x0 - 0.05, y1 - 0.25, z, x1 - x0 + 0.1, 0.3, 0.32, "plaster"), box(x1 - 0.25, y0 - 0.05, z, 0.3, y1 - y0 + 0.05, 0.32, "plaster"),
    box(x0 - 0.05, y0 - 0.05, z, x1 - x0 + 0.1, 0.3, 0.32, "plaster"), box(x0 - 0.05, y0 - 0.05, z, 0.3, y1 - y0 + 0.05, 0.32, "plaster"),
    // the rooftop room
    box(x0 + 0.5, y0 + 0.4, z, 1.7, 1.3, 0.95, "plaster", { shadow: null }), box(x0 + 0.42, y0 + 0.32, z + 0.95, 1.86, 1.46, 0.12, "plaster"),
  ], { id: "house" }));
  S.push(...vigas("S", y1, x0 + 0.1, x1 - 0.1, z - 0.3, 0.75), ...vigas("E", x1, y0 + 0.1, y1 - 0.1, z - 0.3, 0.75));
  S.push(has.door ? doorGap("S", y1, 5.4, 6.4, 1.45) : archDoor("S", y1, 5.45, 6.35, 1.55));
  /* a lantern on a post west of the door (lit at night) */
  S.push(group([box(4.27, 3.57, 0, 0.06, 0.06, 1.0, "woodDark"), ...lantern(4.3, 3.6, 1.0, 0, 1.4)], { id: "house-lamp" }));
  S.push(archWindow("S", y1, 4.5, 5.0, 0.8, 1.5), archWindow("S", y1, 6.9, 7.4, 0.8, 1.5), archWindow("E", x1, 1.3, 1.8, 0.8, 1.5), archWindow("E", x1, 2.1, 2.6, 0.8, 1.5));
  S.push(archWindow("S", y0 + 1.7, x0 + 1.0, x0 + 1.45, z + 0.25, z + 0.8));
  // a ladder to the roof on the east face, a roof drain, a pot on the parapet
  S.push(group([box(x1 + 0.05, 1.9, 0, 0.07, 0.07, z + 0.5, "woodDark"), box(x1 + 0.05, 2.45, 0, 0.07, 0.07, z + 0.5, "woodDark"), ...Array.from({ length: 6 }, (_, i) => box(x1 + 0.05, 1.9, 0.3 + i * 0.35, 0.07, 0.62, 0.05, "wood"))], { id: "ladder" }));
  S.push(box(6.5, y1 + 0.02, z - 0.1, 0.3, 0.3, 0.1, "stone"));
  sc.solids.push(group(S.filter(Boolean), { id: "house-complex" }));
}

function court(sc, view, step, has) {
  const S = sc.solids, wh = step >= 5 ? 0.85 : 0.7, t = 0.3, gx0 = 5.2, gx1 = 6.8;
  const wall = (x0, y0, x1, y1, id) => box(x0, y0, 0, x1 - x0, y1 - y0, wh, "plaster", { id, courses: [], shadow: [x0, y0, x1, y1] });
  const cap = (x0, y0, x1, y1) => box(x0, y0, wh, x1 - x0, y1 - y0, 0.1, "clay");
  const runs = [[0.35, 0.4, 11.65, 0.7], [0.35, 0.7, 0.65, 7.4], [11.35, 0.7, 11.65, 7.4], [0.65, 7.1, gx0 - 0.4, 7.4], [gx1 + 0.4, 7.1, 11.35, 7.4]];
  /* long walls are cut into short pieces (a long box round things would make a depth cycle) */
  const cut = (a, b, c, d) => { const alongX = c - a > d - b, L = alongX ? c - a : d - b, n = Math.max(1, Math.round(L / 2.6)), out = []; for (let k = 0; k < n; k++) { const u0 = k / n, u1 = (k + 1) / n; out.push(alongX ? [a + (c - a) * u0, b, a + (c - a) * u1, d] : [a, b + (d - b) * u0, c, b + (d - b) * u1]); } return out; };
  runs.forEach(([a, b, c, d], i) => cut(a, b, c, d).forEach(([a2, b2, c2, d2], k) => { S.push(wall(a2, b2, c2, d2, `wall${i}-${k}`)); S.push(cap(a2, b2, c2, d2)); }));
  if (step >= 5) for (const [a, b, c, d] of runs.slice(3, 4)) S.push(...merlons(a, b, c, d, wh + 0.1, 0.3, 0.9, 0.42));
  // the gatehouse with its arch
  const gh = step >= 5 ? 2.6 : 1.8, gy0 = 6.8, gy1 = 7.6;
  S.push(group([box(gx0 - 0.4, gy0, 0, gx1 - gx0 + 0.8, gy1 - gy0, gh, "plaster", { shadow: [gx0 - 0.4, gy0, gx1 + 0.4, gy1] }), box(gx0 - 0.5, gy0 - 0.05, gh, gx1 - gx0 + 1.0, gy1 - gy0 + 0.1, 0.14, "clay")], { id: "gatehouse" }));
  S.push(arch("S", gy1, gx0 + 0.15, gx1 - 0.15, 0, 1.45, "clay", 0, 0.07), arch("S", gy1, gx0 + 0.3, gx1 - 0.3, 0, 1.4, "hole", 0.0, 0.1));
  S.push(...vigas("S", gy1, gx0 - 0.3, gx1 + 0.3, gh - 0.35, 0.8));
  if (step >= 5) { S.push(...merlons(gx0 - 0.5, gy0 - 0.05, gx1 + 0.5, gy1 + 0.05, gh + 0.14, 0.34, 0.8, 0.4)); S.push(...pennant(gx1 + 0.3, 7.2, gh + 0.14, 0.8, "red", 1.6)); }
  else S.push(...pennant(gx1 + 0.3, 7.2, gh + 0.14, 0.6, "blue", 1.0));
  /* a lantern on the gatehouse's face, west of the arch (lit at night) */
  S.push(fb("S", gy1, 4.98, 5.16, 1.25, 1.31, 0, 0.18, "iron"), ...lantern(5.07, gy1 + 0.12, 1.0, 0, 1.4));
  // the awning over the house door, a well
  const ax0 = 5.2, ax1 = 6.9;
  S.push(group([
    ...Array.from({ length: 4 }, (_, i) => prism("x", [[3.0, 1.95], [3.9, 1.6], [3.9, 1.68], [3.0, 2.03]], ax0 + i * 0.425, 0.425, i % 2 ? "cloth" : "red", { id: "aw" + i })),
    box(ax0, 3.85, 0, 0.07, 0.07, 1.65, "woodDark"), box(ax1 - 0.07, 3.85, 0, 0.07, 0.07, 1.65, "woodDark"),
  ], { id: "awning" }));
  S.push(group([cyl(4.3, 6.1, 0, 0.42, 0.55, "stone"), cyl(4.3, 6.1, 0.55, 0.3, 0.04, "hole"), box(3.8, 6.05, 0.55, 0.07, 0.07, 0.8, "woodDark"), box(4.75, 6.05, 0.55, 0.07, 0.07, 0.8, "woodDark"), box(3.75, 6.03, 1.3, 1.1, 0.1, 0.1, "woodDark")], { id: "well" }));
}

function fort(sc, view) {
  const S = sc.solids, th = 3.3;
  for (const [tx, ty] of [[0.1, 0.1], [10.5, 0.1], [0.1, 6.3], [10.5, 6.3]]) {
    const w = 1.4, d = 1.4;
    S.push(group([
      box(tx - 0.06, ty - 0.06, 0, w + 0.12, d + 0.12, 0.3, "clay", { id: "tb" + tx + ty }), box(tx, ty, 0.3, w, d, th - 0.3, "plaster", { shadow: [tx, ty, tx + w, ty + d] }),
      box(tx - 0.12, ty - 0.12, th, w + 0.24, d + 0.24, 0.16, "clay"),
    ], { id: "tower" + tx + ty }));
    S.push(...merlons(tx - 0.12, ty - 0.12, tx + w + 0.12, ty + 0.12, th + 0.16, 0.34, 0.9, 0.4), ...merlons(tx - 0.12, ty + d - 0.12, tx + w + 0.12, ty + d + 0.12, th + 0.16, 0.34, 0.9, 0.4), ...merlons(tx - 0.12, ty + 0.12, tx + 0.12, ty + d - 0.12, th + 0.16, 0.34, 0.9, 0.4), ...merlons(tx + w - 0.12, ty + 0.12, tx + w + 0.12, ty + d - 0.12, th + 0.16, 0.34, 0.9, 0.4));
    const slit = CTX.night ? "lit" : "hole";
    if (CTX.night) CTX.wins.push({ n: [0, 1], x: tx + 0.7, y: ty + d, z: 1.9, w: 0.3, h: 0.8 }, { n: [1, 0], x: tx + w, y: ty + 0.7, z: 1.9, w: 0.3, h: 0.8 });
    S.push(fb("S", ty + d, tx + 0.55, tx + 0.85, 1.5, 2.3, 0, 0.05, slit), fb("E", tx + w, ty + 0.55, ty + 0.85, 1.5, 2.3, 0, 0.05, slit));
  }
  S.push(...pennant(11.6, 7.0, th + 0.16, 0.8, "red", 1.7));
  // the pool: coping and water, a flat plane with ripples
  const px0 = 9.0, py0 = 3.4, px1 = 10.9, py1 = 4.8, cp = 0.16;
  sc.ground.push(group([
    box(px0 - cp, py0 - cp, 0, px1 - px0 + 2 * cp, cp, 0.1, "stone"), box(px0 - cp, py1, 0, px1 - px0 + 2 * cp, cp, 0.1, "stone"), box(px0 - cp, py0, 0, cp, py1 - py0, 0.1, "stone"), box(px1, py0, 0, cp, py1 - py0, 0.1, "stone"),
  ], { id: "coping" }));
  const water = box(px0, py0, 0, px1 - px0, py1 - py0, 0.05, "water", { id: "water" });
  water.polys[0].lines = [[[px0 + 0.4, py0 + 0.4, 0.05], [px0 + 1.1, py0 + 0.4, 0.05]], [[px0 + 1.6, py0 + 0.8, 0.05], [px0 + 2.4, py0 + 0.8, 0.05]], [[px0 + 0.7, py0 + 0.9, 0.05], [px0 + 1.2, py0 + 0.9, 0.05]]];
  water.polys[0].lineMat = "water";
  sc.ground.push(water);
}

/* ---- the ground ------------------------------------------------------------------------------------ */
function ground(sc) {
  sc.floor.push(box(0, 0, -0.3, W, D, 0.3, "sand", { id: "slab" }));
  sc.floor.push(box(0.5, 0.5, 0, 11, 7.1, 0.03, "dirt", { id: "yard" }));
  [[1.0, 8.0, 0.9], [9.0, 8.1, 0.9], [11.6, 7.9, 0.7], [0.4, 7.7, 0.5]].forEach(([x, y, r], i) => sc.floor.push(cyl(x, y, 0, r, 0.07 + (i % 3) * 0.03, "sand", { id: "dune" + i })));
  sc.floor.push(box(2.9, 7.9, 0, 0.5, 0.4, 0.2, "stone"), box(10.0, 8.0, 0, 0.6, 0.35, 0.15, "stone"));
}

/* Where the places are, in the scene (x, y, z), chosen so that at the narrowest screen no two spots' 44 px touch areas meet: the way in
   (the tent's flap, the mud hut's door, the adobe house's door), the Door place (beside the way in), the Roof place (the canvas, the
   porch's roof, the rooftop room's roof), the Yard (the open ground) and the flag. */
function placesOf(step) {
  const at = (x, y, z) => [x, y, z];
  const PL = [
    { enter: at(8.62, 5.1, 0.15), door: at(6.3, 7.6, 0.3), roof: at(6.9, 5.1, 1.9), yard: at(2.4, 6.6, 0.3) },
    { enter: at(2.3, 5.3, 0.6), door: at(1.3, 7.3, 0.3), roof: at(7.0, 5.1, 1.9), yard: at(4.9, 7.3, 0.3) },
    { enter: at(5.9, 3.0, 0.8), door: at(8.9, 2.9, 0.3), roof: at(5.35, 1.95, 3.3), yard: at(2.9, 6.5, 0.3) },
    { enter: at(5.9, 3.0, 0.8), door: at(9.7, 4.9, 0.3), roof: at(5.35, 1.95, 3.3), yard: at(2.9, 6.5, 0.3) },
    { enter: at(5.9, 3.0, 0.8), door: at(9.7, 6.1, 0.3), roof: at(5.35, 1.95, 3.3), yard: at(2.9, 6.5, 0.3) },
  ][step - 1];
  return { ...PL, flag: CTX.flagSpot, flagAt: CTX.flagAt };
}

export function buildDesert(step, view = 0, o = {}) {
  begin({ sx: 0, sy: 0, W, D, view, night: !!o.night, season: o.season || "summer", flag: !!o.flag });
  const things = isoThings("desert" + step, o.things || [], { season: CTX.season, view, sx: 0, sy: 0, W, D }), has = things.has;
  const sc = { W, D, floor: [], back: [], ground: [], solids: [], autoGround: true };
  ground(sc);
  tent(sc, has, step);
  /* The flag stands on its own pole in the sand, where its spot clears every other spot. */
  const [fx, fy] = [[10.0, 3.6], [2.5, 0.9], [7.3, 7.3], [10.5, 3.3], [10.1, 3.3]][step - 1];
  sc.solids.push(...flagOn(fx, fy, 0, 0.5, "red", 1.6));
  sc.solids.push(palm(10.6, 2.2, 3.3, view, { W, D, seed: 1 }));
  if (step >= 2) dome(sc, view, has);
  if (step >= 3) { house(sc, has); sc.solids.push(palm(1.3, 6.1, 2.8, view, { W, D, seed: 4 })); }
  if (step >= 4) { court(sc, view, step, has); sc.solids.push(palm(11.0, 5.6, 3.0, view, { W, D, seed: 7 })); }
  if (step >= 5) fort(sc, view);
  for (const s of things.sprites) sc.solids.push(addMark(s.bb, s.make));
  sc.solids = sc.solids.filter((s) => s && s.bb);
  return { ...sc, lamps: CTX.lamps, wins: CTX.wins, marks: CTX.marks, places: placesOf(step), things };
}
export const build = buildDesert;
export const NAME = "Desert outpost";
export const STEPS = ["Desert tent", "Mud hut", "Adobe house", "Courtyard house", "Oasis fort"].map((name, i) => ({ id: "desert" + (i + 1), name, step: i + 1, build: (view = 0, o = {}) => buildDesert(i + 1, view, o) }));
