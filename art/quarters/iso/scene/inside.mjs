/* The Bungalow's main room, finished (design batch D0): the room from room.mjs (buildRoom), seen in view 2
   so the two walls that stand are the east wall (the door and the window, on screen at the back left) and
   the south wall (on screen at the back right), dressed with the hero things, desk things, floor things,
   wall and window things, one wallpaper from finishes.mjs, and this scene's own props; the gorilla typing
   at the desk on its stool; the dog asleep in its bed. Lit by day, at dusk and at night.

   Layout, in the camera's frame (u down-right, v down-left on screen; lib.mjs):
     back-left wall (u = 0):  the window (v 0.5 to 1.7) with curtains, the light switch, the door (v 2.3 to 3.3)
     back-right wall (v = 0): the desk (u 0.15 to 2.55) under the picture and the clock; the crate bookcase
                              with the radio on it under the trophy case; the wood stove, its pipe into the wall
     floor:                   the rug; the dog's bed by the stove; the floor lamp by the door; a plant
   Layers, back to front: floor, standing walls, the soft dark where they meet, the window's sky, light on the
   walls, string lights, the rug, light on the floor, every shadow on the floor, the things and the figures in
   the kit's painter's order (each with its own silhouette line and its own shadow), the light that falls on
   them, and last the near walls cut to their sill. */

import { buildRoom } from "../room.mjs";
import { finishScene } from "../finishes.mjs";
import { box, cyl, group, place, DESK_SURFACE, DESK_TOP } from "../kit.mjs";
import { HERO, move } from "../hero.mjs";
import { DESK_THINGS } from "../desk-things.mjs";
import { WALL_THINGS, WINDOW_THINGS } from "../wall-things.mjs";
import { FLOOR_THINGS, resolve } from "../floor-things.mjs";
import { PROPS, STOOL, LAMP, doorLeaf, frameBox, leafOf, flat, lift } from "./props.mjs";
import { gorilla, deskPose, keyContact, dog, POSES } from "./figures.mjs";
import { renderer, placeUV, unrot, leaves, bbOf, rbb, sorted, tag, RIM_ID } from "./lib.mjs";

export const CTX = { view: 2, W: 5, D: 4 };
export const K_MARK = 284;     // the gorilla: mark units per floor square (1.4 squares standing: the scale sheet shows it)
export const SEAT_DZ = Math.round(STOOL.seat * K_MARK);                    // the floor, below the seat, in mark units
/* The hands rise this far above the body's own typing pose. That pose has its keys 62 units above the hip; here the key
   tops (the desk surface and the computer's keyboard, 0.05 high) stand (KEY_TOP - seat) squares above the seat. The hands
   take three fifths of the difference, and the torso leans the rest, so the forearms come out nearly level (the check
   reports the angle). The old desk (top 1.0) needed 82 units and left the forearms 30 degrees uphill. */
export const KEY_TOP = DESK_SURFACE + 0.05;
export const DESK_RAISE = Math.round(Math.max(0, (KEY_TOP - STOOL.seat) * K_MARK - 62) * 0.6);
export const K_DOG = 122;      // the dog: its units per floor square
export const WALL_FINISH = "wall-planks";
const E = 1e-6;

/* the frame's box of a world solid */
const frameBB = (s) => rbb(s, CTX.view, CTX.W, CTX.D);
/* a world box from a frame box */
function worldBB(u0, v0, z0, u1, v1, z1) {
  const a = unrot(u0, v0, CTX.view, CTX.W, CTX.D), b = unrot(u1, v1, CTX.view, CTX.W, CTX.D);
  return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), z0, Math.max(a[0], b[0]), Math.max(a[1], b[1]), z1];
}

/* ---- the room shell ------------------------------------------------------------------------------------ */
function shell(S, pre) {
  const sc = buildRoom("bungalow", { view: CTX.view, mode: "inside", things: false });
  // only the main room: its floor, and its walls clipped at the bunk room's side (x = -0.25)
  sc.floor = sc.floor.filter((f) => f.bb[0] > -E && f.bb[3] < 5 + E);
  const X0 = -0.25, solids = [];
  for (const s of sc.solids) {
    if (s.bb[3] <= X0 + E) continue;
    if (s.bb[0] < X0 - E) { const b = s.bb; solids.push(box(X0, b[1], b[2], b[3] - X0, b[4] - b[1], b[5] - b[2], "wood", { boards: 0.75, lineMat: "wood" })); }
    else solids.push(s);
  }
  sc.solids = solids;
  const wallKeys = new Set(solids.filter((s) => Math.min(s.bb[3] - s.bb[0], s.bb[4] - s.bb[1]) > 0.25 - E && s.bb[5] - s.bb[2] >= 0.25).map((s) => s.bb.map((v) => Math.round(v * 100)).join(",")));
  const defs = finishScene(sc, { view: CTX.view, S, wall: WALL_FINISH, pre: `${pre}f`, wallKeys });
  // the window's glass shows the sky; the dark of the doorway shows the yard (the door's leaf covers it)
  const panes = [], doorway = [];
  for (const s of solids) for (const p of s.polys) {
    if (Array.isArray(p.mat) && p.mat[1] === "var(--q-win)") { p.mat = [`url(#${pre}sky)`, `url(#${pre}sky)`, `url(#${pre}sky)`]; panes.push(p); }
    if (Array.isArray(p.mat) && p.mat[1] === "var(--vb-hole)") { p.mat = [`url(#${pre}yard)`, `url(#${pre}yard)`, `url(#${pre}yard)`]; doorway.push(p); }
  }
  const back = [], front = [];
  for (const s of solids) { const r = frameBB(s); (r[3] <= 0.36 || r[4] <= 0.36 ? back : front).push(s); }
  return { floor: sc.floor, back, front, defs, panes, doorway };
}

/* ---- the things ------------------------------------------------------------------------------------------ */
/* the desk, with the desk computer in the keyboard's place (its own keyboard at the front), the open book
   and the desk things; returns the desk group and the desk things as their own nodes (each throws its
   shadow on the top) */
function deskAndThings(ctx) {
  const dsk = HERO.desk.build({ keyboard: false, lamp: false, thing: false });
  const comp = move(HERO.desktop.build({ screen: "lit" }), 0.62, 0.06, DESK_SURFACE);
  // the lit screen: its own light, so night does not dim it
  for (const s of leaves([comp])) for (const p of s.polys) if (Array.isArray(p.mat) && p.mat[0] === "var(--vb-sky)") { p.mat = flat("sx-screen"); p.lineMat = flat("sx-screen-ink"); p.cls = "screen"; }
  const full = group([...dsk.items, comp], { id: "desk" });
  const placed = placeUV({ w: 2.4, d: 1.2, draw: (x, y, r) => place(full, r, 2.4, 1.2, x, y) }, 0.15, 0, [0, 1], ctx);
  const kb = leaves([placed]).find((s) => s.polys.some((p) => p.mat === "cloth" && p.lines));
  // desk things: a mug at the right, the pencil cup behind the book
  const things = [
    placeUV(DESK_THINGS.mug, 2.0, 0.08, [0, 1], ctx, { z: DESK_SURFACE }),
    placeUV(DESK_THINGS.pencils, 0.3, 0.12, [0, 1], ctx, { z: DESK_SURFACE }),
  ];
  return { desk: placed, things, kb };
}

/* the gorilla at the desk: its fingertips on the keyboard's top. Returns the pose, the screen transform, and
   the seat in the frame. */
function seatGorilla(R, kb) {
  const b = kb.bb, K = R.pj((b[0] + b[3]) / 2, (b[1] + b[4]) / 2, b[5]);
  const pose = deskPose(SEAT_DZ, DESK_RAISE), c = keyContact(pose), f = R.S / K_MARK, hip = pose.hip;
  const sx = K[0] - f * (c[0] - hip[0]), sy = K[1] - f * (c[1] - hip[1]);
  // the frame point under (sx, sy) at the seat's height
  const cS = 0.8660254037844386 * R.S, du = sx / cS, sv = 2 * (sy + STOOL.seat * R.S) / R.S;
  const u = (sv + du) / 2, v = (sv - du) / 2;
  return { pose, f, sx, sy, u, v, K, hip };
}
/* a figure as a node in the painter's sort: a frame box for sorting, and its SVG */
function spriteNode(id, fb, raw, cls) {
  return { id, bb: worldBB(...fb), raw, cls, polys: [], sprite: true };
}
export const MARK_STYLE = "--ink-c:var(--sx-mark-ink);--paper-c:var(--sx-mark-paper);--band-c:var(--sx-band)";
const GOR_STYLE = MARK_STYLE;
export function gorillaSvg(pose, face, x, y, f, hip, mirror = false, cls = "gorilla", rim = true) {
  return `<g class="${cls}" style="${GOR_STYLE}"${rim ? ` filter="url(#${RIM_ID})"` : ""}><g transform="translate(${r2(x)} ${r2(y)}) scale(${mirror ? -r4(f) : r4(f)} ${r4(f)}) translate(${-hip[0]} ${-hip[1]})">${gorilla(pose, face)}</g></g>`;
}
export function dogSvg(pose, x, y, f, mirror = false, cls = "dog", rim = true) {
  return `<g class="${cls}" style="${GOR_STYLE}"${rim ? ` filter="url(#${RIM_ID})"` : ""}><g transform="translate(${r2(x)} ${r2(y)}) scale(${mirror ? -r4(f) : r4(f)} ${r4(f)})">${dog(pose)}</g></g>`;
}
const r2 = (v) => Math.round(v * 100) / 100, r4 = (v) => Math.round(v * 10000) / 10000;

/* ---- the scene ------------------------------------------------------------------------------------------- */
/* o: { S, pre, face, door (degrees), dogAt: "bed" | [u, v, pose, mirror], gorillaAt: "desk" | [u, v, poseName, mirror] } */
export function buildInside(o = {}) {
  const S = o.S || 64, pre = o.pre || "i", ctx = CTX;
  const R = renderer({ view: ctx.view, S, W: ctx.W, D: ctx.D, pre });
  const sh = shell(S, pre);
  const nodes = [];   // { node, shadow: "floor" | "top" | "wall" | null, round, id }
  const add = (node, shadow, extra = {}) => { nodes.push({ node, shadow, ...extra }); return node; };

  // the desk and what is on it
  const D0 = deskAndThings(ctx);
  add(D0.desk, "floor", { id: "desk" });
  for (const t of D0.things) add(t, "top", { round: true });

  // the crate bookcase, the radio on it, the trophy case above
  add(placeUV(HERO.library, 2.62, 0.02, [0, 1], ctx), "floor", { id: "bookcase" });
  add(placeUV(PROPS.radio, 2.72, 0.1, [0, 1], ctx, { z: 1.2 }), "top", { id: "radio" });
  const tc = placeUV(HERO.shelfGlass, 1.42, 0, [0, 1], ctx, { z: 1.8 });
  for (const s of leaves([tc])) for (const p of s.polys) if (p.mat === "night") p.mat = "woodDark"; // the case's back: dark wood, not a navy slab
  add(tc, "wall", { id: "trophy-case" });

  // the stove, its pipe on up and into the wall, and its draft lever
  const stove = resolve(placeUV(FLOOR_THINGS["floor-stove"], 4.06, 0.02, [0, 1], ctx), ctx.view, ctx.W, ctx.D);
  tag(stove, "on-fire flame", (p) => p && Array.isArray(p.mat) && /var\(--vb-(marigold|pumpkin|lit)\)/.test(p.mat[0]));
  for (const s of leaves([stove])) for (const p of s.polys || []) if (p.cls && p.cls.includes("on-fire")) { const m = p.mat[0]; p.mat = flat(m.includes("lit") ? "sx-fire1" : m.includes("marigold") ? "sx-fire2" : "sx-fire3"); }
  add(stove, "floor", { id: "stove" });
  const pipe = leaves([stove]).find((s) => s.axis);
  if (pipe) {
    const [px, py] = pipe.axis, [pu, pv] = unrot(px, py, ctx.view, ctx.W, ctx.D);
    add(group([cyl(px, py, 1.93, 0.07, 0.5, "iron"), cyl(px, py, 2.18, 0.082, 0.05, "brass"), frameBox(ctx, [pu - 0.07, pv + 0.07], [0, -1], [1, 0], pv + 0.3, 0.14, 2.3, 2.44, "iron"), frameBox(ctx, [pu - 0.1, 0.0], [1, 0], [0, 1], 0.2, 0.03, 2.27, 2.47, "steel")], { id: "pipe" }), null, { id: "pipe" });
  }
  add(placeUV(PROPS.stoveLever, 4.78, 0.8, [0, 1], ctx, { z: 0.42 }), null, { id: "lever" });

  // the dog's bed by the stove, with a cushion in it
  const bed = placeUV(HERO.petDog, 3.5, 1.12, [0, 1], ctx);
  for (const s of leaves([bed])) for (const p of s.polys) { if (p.mat === "brick") p.mat = "olive"; else if (Array.isArray(p.mat) && /brick/.test(p.mat[0])) p.mat = flat("olive-lo"); }
  const bb = bed.bb, cush = group([box(bb[0] + 0.17, bb[1] + 0.17, 0.05, bb[3] - bb[0] - 0.34, bb[4] - bb[1] - 0.34, 0.15, "cloth"), box(bb[0] + 0.21, bb[1] + 0.21, 0.2, bb[3] - bb[0] - 0.42, bb[4] - bb[1] - 0.42, 0.02, "cream")]);
  add(group([...bed.items, cush], { id: "bed" }), "floor", { id: "bed" });

  // the floor lamp by the door, the plant in the near corner
  add(placeUV(PROPS.floorLamp, 0.08, 3.38, [1, 0], ctx), "floor", { id: "lamp", round: true });
  add(resolve(placeUV(FLOOR_THINGS["floor-plant"], 4.0, 2.95, [0, 1], ctx), ctx.view, ctx.W, ctx.D), "floor", { id: "plant", round: true, foot: 0.5 });

  // wall things: the picture and the clock over the desk; the curtains; the switch for the string lights
  add(placeUV(PROPS.picture, 0.12, 0, [0, 1], ctx, { z: 1.66 - (1.0 - DESK_TOP) * 0.75 }), "wall", { id: "picture" });
  add(placeUV(WALL_THINGS.clock, 2.95, 0, [0, 1], ctx, { z: 1.78 }), "wall", { id: "clock" });
  add(placeUV(WINDOW_THINGS.curtains, 0, 0.5, [1, 0], ctx), "wall", { id: "curtains", wallDir: [0, 1] });
  add(placeUV(PROPS.wallSwitch, 0, 1.92, [1, 0], ctx, { z: 1.12 }), "wall", { id: "switch" });

  // the door's leaf in the doorway (closed unless o.door says how far it is open)
  add(doorLeaf(ctx, o.door ?? 0), null, { id: "door" });

  // the rug (a flat thing: drawn before every shadow)
  const rug = placeUV(PROPS.rug, 1.45, 1.75, [0, 1], ctx);

  // the stool and the gorilla
  const G = seatGorilla(R, D0.kb);
  const stool = PROPS.stool.draw(...worldMin(G.u - 0.3, G.v - 0.3, G.u + 0.3, G.v + 0.3), 0);
  const atDesk = !o.gorillaAt || o.gorillaAt === "desk";
  add(stool, "floor", { id: "stool", round: true });
  let gor = null;
  if (atDesk) {
    // the soles rest on the floor plane: a contact shadow under each foot (the heel to the toe is about 112 units)
    const feet = G.pose.feet.map((ft) => [G.sx + G.f * (ft[0] + 16 - G.hip[0]), G.sy + G.f * (ft[1] + 14 - G.hip[1]), 0.5 * G.f * 112, 0.035 * S]);
    gor = add(spriteNode("gorilla", [G.u - 0.34, G.v - 0.28, STOOL.seat + 0.02, G.u + 0.34, G.v + 0.3, 2.4], gorillaSvg(G.pose, o.face || "focused", G.sx, G.sy, G.f, G.hip)), "floor", { id: "gorilla", feet });
  }
  else {
    const [gu, gv, pn, mir] = o.gorillaAt, p = POSES[pn], [x, y] = R.at(gu, gv, 0), f = S / K_MARK;
    // the pose's ground (y 450) sits on the floor
    gor = add(spriteNode("gorilla", [gu - 0.3, gv - 0.3, 0, gu + 0.3, gv + 0.3, 2.3], gorillaSvg(p, o.face || "plain", x, y, f, [p.hip[0], 450], mir)), "floor", { id: "gorilla", sprite: [gu, gv, 0.5, 0.3] });
  }
  // the dog: asleep in its bed, or where o.dogAt puts it
  const bedTop = 0.22;
  if (!o.dogAt || o.dogAt === "bed") {
    const cu = (bb[0] + bb[3]) / 2, cv = (bb[1] + bb[4]) / 2, [bu, bv] = unrot(cu, cv, ctx.view, ctx.W, ctx.D), [x, y] = R.at(bu, bv, bedTop);
    add(spriteNode("dog", [bu - 0.35, bv - 0.25, bedTop, bu + 0.35, bv + 0.25, 0.7], dogSvg("lie", x + 0.05 * S, y + 0.1 * S, S / K_DOG, true)), null, { id: "dog" });
  } else {
    const [du, dv, pn, mir] = o.dogAt, [x, y] = R.at(du, dv, 0);
    add(spriteNode("dog", [du - 0.35, dv - 0.2, 0, du + 0.35, dv + 0.2, 0.8], dogSvg(pn, x, y, S / K_DOG, mir)), "floor", { id: "dog", sprite: [du, dv, 0.42, 0.2] });
  }

  return { R, sh, nodes, rug, G, ctx, S, pre, gor };
}
const worldMin = (u0, v0, u1, v1) => { const a = unrot(u0, v0, CTX.view, CTX.W, CTX.D), b = unrot(u1, v1, CTX.view, CTX.W, CTX.D); return [Math.min(a[0], b[0]), Math.min(a[1], b[1])]; };
export { worldBB, frameBB };
