/* The five things of today's catalog that can be switched and had no switch drawn (plans/wave-quarters.md, answer 16):
   the desk lamp, the radio, the desk fan, the wood stove and the curtains. Each is today's isometric drawing (desk-things.mjs,
   floor-things.mjs, wall-things.mjs, none edited) with a switch, knob, button or pull added to it, and an off and an on state
   drawn as still pictures:

     desk lamp   a brass rocker on the foot; on: the bulb lit, a halo at the shade and a warm pool on the desk
     radio       a red push button on the top; on: the dial lit with a halo over it
     desk fan    a round push button on the foot; on: the blades blurred round (a pale disc over them) and a guard of rings
     wood stove  a brass damper lever on the front; off: the firebox shut dark with cold logs; on: the fire as drawn, a halo at the door and a pool on the floor
     curtains    a wand with a gold bead; off: open, tied back; on: drawn closed across the window in folds

   A drawn switch is a leaf with part: "switch". In every state it is there; only its color changes (red off, gold on). */

import { box, group, rod, leaf, facing, two, ngon, prismXZ, prismYZ, tri, flat, hi, V, halo, pool, GLOW, G, walk, mkThing, shiftGroup } from "./things-lib.mjs";
import { DESK_THINGS } from "./desk-things.mjs";
import { FLOOR_THINGS } from "./floor-things.mjs";
import { WINDOW_THINGS, show as wallShow } from "./wall-things.mjs";

const B = (x0, y0, z0, x1, y1, z1, mat, o) => box(x0, y0, z0, x1 - x0, y1 - y0, z1 - z0, mat, o);
const sw = (s) => ({ ...s, part: "switch" });
const SHEEN = flat("var(--q-sheen)");
const leaves = (g) => { const out = []; walk(g, (s) => out.push(s)); return out; };
const rebuilt = (g, extra, id) => { const n = group([...g.items, ...extra.flat().filter(Boolean)], { id }); n.layer = g.layer; n.shadow = g.shadow; if (g.mount) n.mount = g.mount; return n; };
const bbAll = (g) => { const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]; for (const s of leaves(g)) for (let i = 0; i < 3; i++) { b[i] = Math.min(b[i], s.bb[i]); b[i + 3] = Math.max(b[i + 3], s.bb[i + 3]); } return b; };

/* the base drawing of a desk thing, in the spot frame */
const deskBase = (spec) => (o) => spec.draw(0, 0, 0, { hero: o.hero, view: o.view ?? 0, W: spec.w, D: spec.d });

/* ---- the desk lamp ---------------------------------------------------------------------------------- */
function lampBuild(o) {
  const on = !!o.on, base = DESK_THINGS.lamp.draw(0, 0, 0, { hero: o.hero, view: o.view ?? 0, W: 0.45, D: 0.4, lit: on }), b = bbAll(base);
  const foot = leaves(base).find((s) => s.cyl && s.cyl.z < 1e-6), fx = foot.cyl.cx, fy = foot.cyl.cy, fr = foot.cyl.r;
  const ex = [sw(B(fx - 0.03, fy + fr - 0.012, 0.012, fx + 0.03, fy + fr + 0.026, 0.05, on ? "gold" : "red")), B(fx - 0.034, fy + fr - 0.02, 0.0, fx + 0.034, fy + fr + 0.028, 0.014, "brass")];
  if (on) {
    const sx = (b[0] + b[3]) / 2 + 0.07, sy = b[1] + (b[4] - b[1]) * 0.45;
    ex.push(pool(fx + 0.05, fy - 0.03, 0, 0.3, 0.24), ...halo(sx, b[5] * 0.78, sy + 0.04, sy, sx + 0.04, 0.12));
  }
  return rebuilt(base, ex, "desk-lamp");
}

/* ---- the radio -------------------------------------------------------------------------------------- */
function radioBuild(o) {
  const on = !!o.on, base = deskBase(DESK_THINGS.radio)(o), b = bbAll(base);
  const caseLeaf = leaves(base).filter((s) => s.polys.length === 5 && !s.cyl).sort((a, c) => (c.bb[3] - c.bb[0]) * (c.bb[4] - c.bb[1]) - (a.bb[3] - a.bb[0]) * (a.bb[4] - a.bb[1]))[0];
  const cb = caseLeaf ? caseLeaf.bb : b, top = Math.max(cb[5], ...leaves(base).filter((l) => !l.cyl && Math.abs(l.bb[2] - cb[5]) < 1e-3).map((l) => l.bb[5]));
  const dial = leaves(base).find((s) => s.polys.some((p) => p.mat === "cream") && s.bb[4] - s.bb[1] < 0.02 && s.bb[3] - s.bb[0] > 0.1);
  const ex = [sw(B(cb[3] - 0.14, cb[4] - 0.14, top, cb[3] - 0.07, cb[4] - 0.07, top + 0.03, on ? "gold" : "red"))];
  if (on && dial) {
    const y = dial.bb[4] + 0.004, d = dial.bb;
    ex.push(leaf([{ pts: [[d[0], y, d[2]], [d[3], y, d[2]], [d[3], y, d[5]], [d[0], y, d[5]]], n: [0, 1, 0], mat: hi("lit") }], { id: "dial-lit" }));
    ex.push(...halo((d[0] + d[3]) / 2, (d[2] + d[5]) / 2, y + 0.002, y, d[3] + 0.002, 0.14));
  }
  return rebuilt(base, ex, "desk-radio");
}

/* ---- the desk fan ----------------------------------------------------------------------------------- */
function fanBuild(o) {
  const on = !!o.on, base = deskBase(DESK_THINGS.fan)(o), b = bbAll(base);
  const foot = leaves(base).find((s) => s.cyl && s.cyl.z < 1e-6);
  const head = leaves(base).filter((s) => !s.cyl && s.bb[5] - s.bb[2] > 0.1 && s.bb[4] - s.bb[1] < 0.09).sort((a, c) => (c.bb[3] - c.bb[0]) - (a.bb[3] - a.bb[0]))[0];
  const hb = head.bb, cx = (hb[0] + hb[3]) / 2, cz = (hb[2] + hb[5]) / 2, R = (hb[3] - hb[0]) / 2, y = hb[4];
  const ex = [sw(B(foot.cyl.cx - 0.02, foot.cyl.cy + foot.cyl.r - 0.012, 0.018, foot.cyl.cx + 0.02, foot.cyl.cy + foot.cyl.r + 0.02, 0.05, on ? "gold" : "red"))];
  if (on) {
    const disc = ngon(cx, cz, R * 0.97, 18).map(([a, c]) => [a, y + 0.012, c]);
    const ring = (r) => ngon(cx, cz, r, 18).map(([a, c]) => [a, y + 0.013, c]);
    ex.push(leaf(two(disc, SHEEN, [0, 1, 0]).map((p) => ({ ...p, glow: true })), { id: "blur", glow: true }));
    ex.push(leaf(two(ring(R * 0.55), SHEEN, [0, 1, 0]).map((p) => ({ ...p, glow: true })), { id: "blur2", glow: true }));
  }
  return rebuilt(base, ex, "desk-fan");
}

/* ---- the wood stove ---------------------------------------------------------------------------------- */
/* Its pipe is turned (lathe) leaves, made to face the camera only once the stove stands turned in the room: the house and the
   world's bake resolve the whole stove after placing it. Resolved here, at facing 0, the pipe turned edge on at any other
   facing and was not drawn, and its brass cap floated over the stove (December 9, 2026). */
function stoveBuild(o) {
  const on = !!o.on, spec = FLOOR_THINGS["floor-stove"], base = spec.draw(0, 0, 0, { hero: o.hero });
  const Y = 0.7615, ex = [sw(B(0.14, 0.745, 0.6, 0.22, 0.78, 0.64, on ? "gold" : "red")), B(0.17, 0.745, 0.6, 0.19, 0.78, 0.58, "brass")];
  if (!on) {
    ex.push(leaf([{ pts: [[0.27, Y, 0.31], [0.63, Y, 0.31], [0.63, Y, 0.57], [0.27, Y, 0.57]], n: [0, 1, 0], mat: flat(V("hole")) }], { id: "shut" }));
    ex.push(B(0.3, Y, 0.31, 0.56, Y + 0.012, 0.37, "woodDark"), B(0.34, Y, 0.37, 0.52, Y + 0.012, 0.42, "wood"), B(0.4, Y, 0.31, 0.6, Y + 0.008, 0.33, "iron"));
  } else {
    // lit: the whole window of the door glows (a bright bed, tall tongues on it), a halo stands in front of it, and a wide warm pool
    // lies on the floor before the door. All flat and still, so it reads the same with reduced motion.
    const Z = 0.7618, Q = (pts, c) => ({ pts: pts.map(([x, z]) => [x, Z, z]), n: [0, 1, 0], mat: flat(V(c)) });
    ex.push(leaf([Q([[0.27, 0.31], [0.63, 0.31], [0.63, 0.57], [0.27, 0.57]], "pumpkin"), Q([[0.27, 0.31], [0.63, 0.31], [0.63, 0.46], [0.27, 0.46]], "marigold"),
      Q([[0.28, 0.31], [0.36, 0.56], [0.45, 0.31]], "marigold"), Q([[0.4, 0.31], [0.47, 0.57], [0.55, 0.31]], "lit"), Q([[0.5, 0.31], [0.58, 0.52], [0.62, 0.31]], "marigold"),
      Q([[0.31, 0.31], [0.37, 0.46], [0.42, 0.31]], "lit")], { id: "fire-lit" }));
    ex.push(...halo(0.45, 0.44, 0.775, 0.76, 0.9, 0.42), pool(0.45, 1.15, 0, 1.45, 0.95));
  }
  return rebuilt(base, ex, "floor-stove");
}

/* ---- the curtains ------------------------------------------------------------------------------------ */
function curtainBuild(o) {
  const on = !!o.on, base = WINDOW_THINGS.curtains.build(o);
  const ex = [rod([0.1, 0.19, 2.1], [0.1, 0.19, 1.5], 0.008, "brass")];
  ex.push(sw(box(0.085, 0.175, 1.44, 0.03, 0.03, 0.07, on ? "gold" : "red")));
  if (on) {
    const strips = [], n = 12, zt = 2.13;
    for (let i = 0; i < n; i++) {
      const x0 = i * 0.1, x1 = x0 + 0.1, ya = i % 2 ? 0.215 : 0.17, yb = i % 2 ? 0.17 : 0.215, hem = 1.12 + 0.015 * Math.sin(i * 1.7);
      strips.push(facing([[x0, ya, zt], [x1, yb, zt], [x1, yb, hem], [x0, ya, hem]], tri("red"), [0, 1, 0]));
    }
    ex.push(leaf(strips, { id: "closed" }));
    ex.push(B(0.0, 0.16, 2.1, 1.2, 0.23, 2.14, "brass"));
  }
  return rebuilt(base, ex, "win-curtains");
}

/* ---- the specs -------------------------------------------------------------------------------------- */
const ST = ["off", "on"];
const sp = (id, base, kind, build, ex = {}) => mkThing({ id, name: base.name, grade: base.grade, place: ex.place, kind, w: base.w, d: base.d, h: base.h, build, states: ST, switchable: true, lit: true, ...ex });
export const SWITCH_THINGS = {
  "desk-lamp": sp("desk-lamp", DESK_THINGS.lamp, "desk", lampBuild, { place: "light", switchName: "rocker on the foot", baseModule: "desk-things.mjs" }),
  "desk-radio": sp("desk-radio", DESK_THINGS.radio, "desk", radioBuild, { place: "desk", switchName: "push button", baseModule: "desk-things.mjs" }),
  "desk-fan": sp("desk-fan", DESK_THINGS.fan, "desk", fanBuild, { place: "desk", switchName: "push button", baseModule: "desk-things.mjs", lit: false }),
  "floor-stove": sp("floor-stove", FLOOR_THINGS["floor-stove"], "floor", stoveBuild, { place: "floor", switchName: "damper lever", baseModule: "floor-things.mjs" }),
  "win-curtains": sp("win-curtains", WINDOW_THINGS.curtains, "window", curtainBuild, { place: "window", switchName: "wand with a bead", baseModule: "wall-things.mjs", lit: false, show: (o, view, px) => wallShow({ ...WINDOW_THINGS.curtains, build: curtainBuild }, o, view, px) }),
};
export const SWITCH_IDS = Object.keys(SWITCH_THINGS);
