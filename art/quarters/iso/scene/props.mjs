/* The things the finished scene needs that the kit does not have yet, drawn from the kit's own solids (box,
   cyl, place, group) in the kit's materials, the way hero.mjs draws its things: each is a spec
   { id, w, d, h, build(o), draw(x, y, rot, o) } with its front at local +y.

   Every switch shows its state by its position as well as by light (never by color alone):
     floor lamp   a foot switch on the base: the rocker is down at the front when on, at the back when off
     radio        the big knob's pointer is up and to the right when on, down and to the left when off, and
                  the dial window lights
     wall switch  the lever is up when on, down when off (it works the string lights)
   The parts of each state carry the classes on-<name> and off-<name>, so a page shows one or the other. */

import { box, cyl, group, place, SEAT_TOP } from "../kit.mjs";
import { unrot, dirW } from "./lib.mjs";

let SEQ = 0;
const bbOf = (polys) => {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  for (const p of polys) for (const [x, y, z] of p.pts) { b[0] = Math.min(b[0], x); b[1] = Math.min(b[1], y); b[2] = Math.min(b[2], z); b[3] = Math.max(b[3], x); b[4] = Math.max(b[4], y); b[5] = Math.max(b[5], z); }
  return b;
};
export const leafOf = (polys, o = {}) => ({ id: o.id || `p${++SEQ}`, polys, bb: bbOf(polys), layer: "solid", shadow: null, cls: o.cls });
const V = (n) => `var(--${n.startsWith("sx-") ? n : "vb-" + n})`;
export const flat = (n) => { const c = V(n); return [c, c, c]; };
const cls = (s, c) => { const walk = (n) => { if (n.items) n.items.forEach(walk); else n.cls = c; }; walk(s); return s; };
/* a flat panel on the front plane y = Y (local), from (x0, z0) to (x1, z1), or any outline [[x, z]..] */
const front = (pts, Y, mat, o = {}) => ({ pts: pts.map(([x, z]) => [x, Y, z]), n: [0, 1, 0], mat, ...o });
const rectXZ = (x0, z0, x1, z1) => [[x0, z0], [x1, z0], [x1, z1], [x0, z1]];
const ngon = (cx, cz, r, n, a0 = 0) => Array.from({ length: n }, (_, i) => { const a = a0 + (i / n) * Math.PI * 2; return [cx + Math.cos(a) * r, cz + Math.sin(a) * r]; });
const spec = (id, w, d, h, build) => ({ id, w, d, h, build, draw: (x, y, rot = 0, o = {}) => { const s = place(build(o), rot, w, d, x, y); return o.z ? lift(s, o.z) : s; } });
function lift(s, dz) {
  const go = (n) => {
    if (n.items) { const g = group(n.items.map(go), { id: n.id }); g.cls = n.cls; return g; }
    const polys = n.polys.map((p) => ({ ...p, pts: p.pts.map(([x, y, z]) => [x, y, z + dz]), ...(p.lines ? { lines: p.lines.map((l) => l.map(([x, y, z]) => [x, y, z + dz])) } : {}) }));
    const m = { ...n, polys };
    if (n.cyl) { m.cyl = { ...n.cyl, z: n.cyl.z + dz }; m.bb = [n.bb[0], n.bb[1], n.bb[2] + dz, n.bb[3], n.bb[4], n.bb[5] + dz]; } else m.bb = bbOf(polys);
    return m;
  };
  return go(s);
}
export { lift };

/* ---- the stool at the desk: a round seat on four splayed legs, a foot ring at the height the feet rest -- */
export const STOOL = { seat: SEAT_TOP, rest: 0.12 }; // the seat top is the kit's SEAT_TOP (0.30)
function stool() {
  const w = 0.6, p = [], lg = 0.065, z = STOOL.seat;
  for (const [x, y] of [[0.08, 0.08], [w - 0.08 - lg, 0.08], [0.08, w - 0.08 - lg], [w - 0.08 - lg, w - 0.08 - lg]]) p.push(box(x, y, 0, lg, lg, z - 0.07, "woodDark"));
  const r = STOOL.rest, t = 0.035;
  p.push(box(0.08 + lg, 0.1, r, w - 0.16 - 2 * lg, t, t, "woodDark"), box(0.08 + lg, w - 0.1 - t, r, w - 0.16 - 2 * lg, t, t, "woodDark"));
  p.push(box(0.1, 0.08 + lg, r + 0.05, t, w - 0.16 - 2 * lg, t, "woodDark"), box(w - 0.1 - t, 0.08 + lg, r + 0.05, t, w - 0.16 - 2 * lg, t, "woodDark"));
  p.push(cyl(w / 2, w / 2, z - 0.07, 0.3, 0.07, "wood"));
  p.push(cyl(w / 2, w / 2, z, 0.25, 0.012, "leather"));
  return group(p, { id: "stool" });
}

/* ---- the rug: a woven border, a band, a field with a lozenge, and a fringe at the two short ends -------- */
function rug(o = {}) {
  const w = 2.6, d = 1.6, c = o.color || "rug-red", p = [];
  const base = box(0, 0, 0, w, d, 0.022, c);
  p.push(base);
  const band = box(0.12, 0.12, 0.022, w - 0.24, d - 0.24, 0.004, "cream");
  const field = box(0.2, 0.2, 0.026, w - 0.4, d - 0.4, 0.004, c);
  // the weave: fine lines across the field, in the material's lo
  const ln = []; for (let x = 0.32; x < w - 0.25; x += 0.12) ln.push([[x, 0.22, 0.03], [x, d - 0.22, 0.03]]);
  field.polys[0].lines = ln; field.polys[0].lineMat = c;
  p.push(band, field);
  const cx = w / 2, cy = d / 2, top = 0.031;
  p.push(leafOf([{ pts: [[cx - 0.62, cy, top], [cx, cy - 0.42, top], [cx + 0.62, cy, top], [cx, cy + 0.42, top]], n: [0, 0, 1], mat: "cream" }]));
  p.push(leafOf([{ pts: [[cx - 0.34, cy, top + 0.002], [cx, cy - 0.23, top + 0.002], [cx + 0.34, cy, top + 0.002], [cx, cy + 0.23, top + 0.002]], n: [0, 0, 1], mat: c }]));
  p.push(leafOf([{ pts: [[cx - 0.1, cy, top + 0.004], [cx, cy - 0.07, top + 0.004], [cx + 0.1, cy, top + 0.004], [cx, cy + 0.07, top + 0.004]], n: [0, 0, 1], mat: "marigold" }]));
  // the fringe: short cords at both ends
  const fr = []; for (let y = 0.06; y < d - 0.03; y += 0.07) fr.push([[-0.09, y, 0.002], [0, y, 0.002]], [[w, y, 0.002], [w + 0.09, y, 0.002]]);
  p.push(leafOf([{ pts: [[-0.001, 0.02, 0.001], [-0.0005, 0.02, 0.001], [-0.0005, d - 0.02, 0.001], [-0.001, d - 0.02, 0.001]], n: [0, 0, 1], mat: "cream", lines: fr, lineMat: "cream", lineW: 1.2 }]));
  const g = group(p, { id: "rug" }); g.layer = "ground";
  return g;
}

/* ---- the floor lamp: a weighted base with a foot switch, a brass pole, a drum shade -------------------- */
export const LAMP = { bulbZ: 1.78, shadeZ: 1.66, shadeR: 0.27 };
function floorLamp() {
  const c = 0.3, p = [];
  p.push(cyl(c, c, 0, 0.22, 0.06, "iron"));
  p.push(cyl(c, c, 0.06, 0.08, 0.03, "brass"));
  // the foot switch: a rocker on the base, toward the front; on, its front end is down; off, it is up
  p.push(cls(group([box(c - 0.05, c + 0.1, 0.06, 0.1, 0.06, 0.02, "brass"), box(c - 0.05, c + 0.04, 0.06, 0.1, 0.06, 0.06, "brass")]), "off-lamp"));
  p.push(cls(group([box(c - 0.05, c + 0.04, 0.06, 0.1, 0.06, 0.02, "brass"), box(c - 0.05, c + 0.1, 0.06, 0.1, 0.06, 0.06, "lit")]), "on-lamp"));
  p.push(cyl(c, c, 0.09, 0.025, LAMP.shadeZ - 0.06, "brass"));
  p.push(cls(cyl(c, c, LAMP.shadeZ - 0.04, 0.2, 0.04, "lit"), "on-lamp")); // the bulb's light under the shade
  p.push(cls(cyl(c, c, LAMP.shadeZ, LAMP.shadeR, 0.34, "cloth"), "off-lamp"));
  p.push(cls(cyl(c, c, LAMP.shadeZ, LAMP.shadeR, 0.34, "lit"), "on-lamp"));
  p.push(cyl(c, c, LAMP.shadeZ + 0.34, 0.04, 0.04, "brass"));
  return group(p, { id: "floor-lamp" });
}

/* ---- the radio: a cabinet with a speaker cloth, a dial window and a big knob --------------------------- */
function radio() {
  const w = 0.7, d = 0.36, h = 0.44, p = [], Y = d + 0.004;
  p.push(box(0.03, 0.03, 0, 0.08, 0.08, 0.04, "woodDark"), box(w - 0.11, 0.03, 0, 0.08, 0.08, 0.04, "woodDark"), box(0.03, d - 0.11, 0, 0.08, 0.08, 0.04, "woodDark"), box(w - 0.11, d - 0.11, 0, 0.08, 0.08, 0.04, "woodDark"));
  p.push(box(0, 0, 0.04, w, d, h - 0.1, "woodDark"));
  p.push(box(0.02, 0.02, h - 0.06, w - 0.04, d - 0.04, 0.06, "wood")); // the lid
  const speaker = front(rectXZ(0.06, 0.1, 0.36, 0.34), Y, "cloth");
  speaker.lines = []; for (let x = 0.09; x < 0.35; x += 0.045) speaker.lines.push([[x, Y + 0.001, 0.11], [x, Y + 0.001, 0.33]]);
  speaker.lineMat = "cloth";
  p.push(leafOf([speaker]));
  p.push(leafOf([front(rectXZ(0.42, 0.24, 0.66, 0.34), Y, flat("sx-dial-off"))], { cls: "off-radio" }));
  p.push(leafOf([front(rectXZ(0.42, 0.24, 0.66, 0.34), Y, flat("sx-dial"))], { cls: "on-radio" }));
  p.push(leafOf([front([[0.45, 0.26], [0.452, 0.26], [0.452, 0.32], [0.45, 0.32]], Y + 0.002, "hole", { lines: [[[0.47, Y + 0.002, 0.33], [0.63, Y + 0.002, 0.33]]], lineMat: "hole" })]));
  // the knob, and its pointer: up and right (on) or down and left (off)
  const kc = [0.54, 0.15], kr = 0.07;
  p.push(leafOf([front(ngon(kc[0], kc[1], kr, 10), Y + 0.01, "brass")]));
  const ptr = (a) => { const ca = Math.cos(a), sa = Math.sin(a), q = 0.014; return [[kc[0] - sa * q, kc[1] + ca * q], [kc[0] + ca * kr * 0.9 - sa * q, kc[1] + sa * kr * 0.9 + ca * q], [kc[0] + ca * kr * 0.9 + sa * q, kc[1] + sa * kr * 0.9 - ca * q], [kc[0] + sa * q, kc[1] - ca * q]]; };
  p.push(leafOf([front(ptr(Math.PI * 0.3), Y + 0.014, "hole")], { cls: "on-radio" }));
  p.push(leafOf([front(ptr(Math.PI * 1.25), Y + 0.014, "hole")], { cls: "off-radio" }));
  return group(p, { id: "radio" });
}

/* ---- a framed picture: a wooden frame, a cream mat and a small painting of a hill under the sun -------- */
function picture() {
  const w = 1.0, h = 0.74, d = 0.06, p = [], Y = d + 0.003;
  p.push(box(0, 0, 0, w, d, h, "woodDark"));
  p.push(leafOf([front(rectXZ(0.07, 0.07, w - 0.07, h - 0.07), Y, "cream")]));
  p.push(leafOf([front(rectXZ(0.15, 0.15, w - 0.15, h - 0.15), Y + 0.002, "sky")]));
  p.push(leafOf([front([[0.15, 0.15], [w - 0.15, 0.15], [w - 0.15, 0.3], [0.62, 0.38], [0.4, 0.33], [0.15, 0.28]], Y + 0.004, "leaf")]));
  p.push(leafOf([front([[0.15, 0.15], [0.5, 0.15], [0.32, 0.24], [0.15, 0.22]], Y + 0.005, "pine")]));
  p.push(leafOf([front(ngon(0.68, 0.5, 0.06, 12), Y + 0.005, "marigold")]));
  return group(p, { id: "picture" });
}

/* ---- the wall switch for the string lights --------------------------------------------------------------- */
function wallSwitch() {
  const w = 0.16, h = 0.26, p = [], Y = 0.035;
  p.push(box(0, 0, 0, w, 0.03, h, "cream"));
  p.push(leafOf([front(rectXZ(0.055, 0.07, 0.105, 0.19), Y, "cloth")]));
  p.push(cls(box(0.06, 0.03, 0.135, 0.04, 0.07, 0.05, "lit"), "on-lights"));
  p.push(cls(box(0.06, 0.03, 0.075, 0.04, 0.07, 0.05, "steel"), "off-lights"));
  return group(p, { id: "wall-switch" });
}

/* the stove's draft lever, set on its door: upright when the fire is lit, flat when it is out */
function stoveLever() {
  const p = [];
  p.push(box(0, 0, 0, 0.06, 0.03, 0.06, "brass"));
  p.push(cls(box(0.015, 0.03, 0.04, 0.03, 0.03, 0.16, "brass"), "on-fire"));
  p.push(cls(box(0.04, 0.03, 0.015, 0.16, 0.03, 0.03, "brass"), "off-fire"));
  return group(p, { id: "stove-lever" });
}

export const PROPS = {
  stool: spec("stool", 0.6, 0.6, STOOL.seat + 0.04, stool),
  rug: spec("rug", 2.6, 1.6, 0.04, rug),
  floorLamp: spec("floor-lamp", 0.6, 0.6, 2.04, floorLamp),
  radio: spec("radio", 0.7, 0.36, 0.44, radio),
  picture: spec("picture", 1.0, 0.06, 0.74, picture),
  wallSwitch: spec("wall-switch", 0.16, 0.03, 0.26, wallSwitch),
  stoveLever: spec("stove-lever", 0.2, 0.06, 0.2, stoveLever),
};

/* ---- an oriented box in the frame (u, v): the door's leaf ------------------------------------------------- */
/* corners: origin o = [u, v], along a (unit, frame) for len, across n (unit, frame) for t, z0..z1 */
export function frameBox(ctx, o, a, n, len, t, z0, z1, mat, extra = {}) {
  const W = (u, v, z) => { const [x, y] = unrot(u, v, ctx.view, ctx.W, ctx.D); return [x, y, z]; };
  const P = (s, q, z) => W(o[0] + a[0] * s + n[0] * q, o[1] + a[1] * s + n[1] * q, z);
  const N = (du, dv) => { const [x, y] = dirW(du, dv, ctx.view); return [x, y, 0]; };
  const polys = [
    { pts: [P(0, t, z0), P(len, t, z0), P(len, t, z1), P(0, t, z1)], n: N(n[0], n[1]), mat },
    { pts: [P(0, 0, z0), P(len, 0, z0), P(len, 0, z1), P(0, 0, z1)], n: N(-n[0], -n[1]), mat },
    { pts: [P(len, 0, z0), P(len, t, z0), P(len, t, z1), P(len, 0, z1)], n: N(a[0], a[1]), mat },
    { pts: [P(0, 0, z0), P(0, t, z0), P(0, t, z1), P(0, 0, z1)], n: N(-a[0], -a[1]), mat },
    { pts: [P(0, 0, z1), P(len, 0, z1), P(len, t, z1), P(0, t, z1)], n: [0, 0, 1], mat },
  ];
  if (extra.lines) polys[0].lines = extra.lines.map((l) => l.map(([s, q, z]) => P(s, q, z))), polys[0].lineMat = extra.lineMat || mat;
  return leafOf(polys, { id: extra.id, cls: extra.cls });
}
/* The plank door's leaf, swung theta degrees into the room about its hinge. The doorway is in the back-left
   wall (u = 0) from v0 to v1; the hinge is at the v1 end; closed, the leaf lies in the wall's middle. */
export function doorLeaf(ctx, theta, { v0 = 2.4, v1 = 3.2, z0 = 0.05, z1 = 2.07, cls: c } = {}) {
  const r = (theta * Math.PI) / 180, a = [Math.sin(r), -Math.cos(r)], n = [Math.cos(r), Math.sin(r)];
  const L = v1 - v0 - 0.02, t = 0.07, h = [-0.16, v1 - 0.01];
  const seams = []; for (let s = 0.2; s < L - 0.05; s += 0.2) seams.push([[s, t + 0.001, z0 + 0.02], [s, t + 0.001, z1 - 0.02]]);
  const leaf = frameBox(ctx, h, a, n, L, t, z0, z1, "wood", { lines: seams, lineMat: "wood" });
  const o2 = [h[0] + n[0] * t, h[1] + n[1] * t];
  const ledge = (zz) => frameBox(ctx, o2, a, n, L - 0.06, 0.025, zz, zz + 0.14, "woodDark");
  const handle = frameBox(ctx, [o2[0] + a[0] * (L - 0.14), o2[1] + a[1] * (L - 0.14)], a, n, 0.06, 0.05, 0.98, 1.16, "brass");
  return group([leaf, ledge(0.32), ledge(1.62), handle], { id: "door-leaf", cls: c });
}
