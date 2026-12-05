/* The cellar, built and painted for one view. It lies under the workshop (cellar-plan.mjs) and is shown in section: the floor,
   the two far walls standing (stone below, earth above, a small high window well in each), the two near walls cut to a sill, a
   header and the ends of joists along the tops of the far walls for the low beamed ceiling, and everything in it placed in the
   same plan coordinates as the house, its floor CZ below the house floor. Light comes from one lantern on a hook (a switch) and,
   by day, a little from the window wells; a soft dark lies over the rest, so the cellar is dimmer than the rooms above at every hour.
   Returns the same kind of object as house.mjs (R, pj, nodes, nav, targets, lights, extras) and paintCellar() makes the body. */
import { box, cyl, revolve, group, order } from "../kit.mjs";
import { finisher } from "../finishes.mjs";
import { MORE } from "../things-more.mjs";
import { renderer, bbOf } from "../scene/lib.mjs";
import { lift } from "../scene/props.mjs";
import { place } from "../kit.mjs";
import { W, D, S as S0, proj, rotVec, drawThing, countEls, r2, fadeBoxes, drawParts } from "./hq-lib.mjs";
import { JAR_SHELF, lantern, LANTERN, clearGlass } from "./stand-ins.mjs";
import { bar } from "./deck.mjs";
import { cutDown, CUT_Z } from "./house.mjs";
import { RIM_DEFS } from "../scene/lib.mjs";
import { hullOf } from "../scene/paint.mjs";
import { dimFilters, mergeShadows } from "./paint-hq.mjs";
import { CZ, CEL, STAIR, HATCH, TOP, treadTop, cellarGround } from "./cellar-plan.mjs";

const ZF = -CZ, T = 0.28, SILL = 0.45, BAND = ZF + 1.2;                 // wall thickness, the near walls' height above the floor, where stone gives way to earth
const BACK_N = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] };
export const WELLS = [{ side: "N", a0: -6.35, a1: -5.55 }, { side: "S", a0: -5.45, a1: -4.65 }];          // the window wells: along the wall, z -0.85 .. -0.4
export const WELL_Z = [-0.85, -0.4];
export const LANTERN_AT = { x: -5.2, y: 5.0, hang: 1.32 };
export const KEG_AT = [-6.4, 4.4];
export const BENCH_AT = { x0: -6.95, y0: 3.3, w: 0.9 };                                                // the lantern's box stands this far above the floor

export function buildCellar({ view = 0, S = S0, pre = "c" } = {}) {
  const R = renderer({ view, S, W, D, pre }), pj = proj(view, S), ctx = { view, W, D };
  const near = (nx, ny) => { const r = rotVec(nx, ny, view); return r[0] + r[1] > 1e-6; };
  const fl = finisher({ view, S, W, D, pre: `${pre}fl` });
  const defs = [];

  /* ---- the shell ---- */
  const floorLeaves = [], standing = [], low = [], beams = [], frames = [];
  floorLeaves.push(box(CEL.x0 - T, CEL.y0 - T, ZF - 0.6, CEL.x1 - CEL.x0 + 2 * T, CEL.y1 - CEL.y0 + 2 * T, 0.55, "dirt", { courses: [ZF - 0.3] }));
  { const s = box(CEL.x0, CEL.y0, ZF - 0.05, CEL.x1 - CEL.x0, CEL.y1 - CEL.y0, 0.05, "stone"); const u = fl.fill("floor-flag", "f", false, [CEL.x0, CEL.y0]); for (const p of s.polys) if (p.n[2] === 1) { p.mat = [u, u, u]; delete p.lines; delete p.lineMat; } floorLeaves.push(s); }
  defs.push(fl.defs());
  const sides = { N: [CEL.x0 - T, CEL.y0 - T, CEL.x1 - CEL.x0 + 2 * T, T], S: [CEL.x0 - T, CEL.y1, CEL.x1 - CEL.x0 + 2 * T, T], W: [CEL.x0 - T, CEL.y0, T, CEL.y1 - CEL.y0], E: [CEL.x1, CEL.y0, T, CEL.y1 - CEL.y0] };
  const wells = [];
  for (const [side, [x, y, w, d]] of Object.entries(sides)) {
    const n = BACK_N[side];
    if (near(n[0], n[1])) { low.push(box(x, y, ZF, w, d, SILL, "stone", { courses: [ZF + 0.22] })); continue; }
    const along = side === "N" || side === "S", well = WELLS.find((q) => q.side === side);
    const seg = (a0, a1, z0, z1, mat, o = {}) => standing.push(along ? box(a0, y, z0, a1 - a0, d, z1 - z0, mat, o) : box(x, a0, z0, w, a1 - a0, z1 - z0, mat, o));
    const lo = along ? x : y, hi = lo + (along ? w : d);
    seg(lo, hi, ZF, BAND, "stone", { courses: [ZF + 0.4, ZF + 0.8] });
    if (!well) { seg(lo, hi, BAND, 0, "dirt", { courses: [BAND + 0.4] }); continue; }
    seg(lo, well.a0, BAND, 0, "dirt"); seg(well.a1, hi, BAND, 0, "dirt"); seg(well.a0, well.a1, BAND, WELL_Z[0], "dirt"); seg(well.a0, well.a1, WELL_Z[1], 0, "dirt");
    // the frame of the well, in the wall's plane
    const fz = (a0, a1, z0, z1) => frames.push(along ? box(a0, y + (side === "N" ? d - 0.1 : 0), z0, a1 - a0, 0.1, z1 - z0, "woodDark") : box(x + (side === "W" ? w - 0.1 : 0), a0, z0, 0.1, a1 - a0, z1 - z0, "woodDark"));
    fz(well.a0, well.a1, WELL_Z[0], WELL_Z[0] + 0.05); fz(well.a0, well.a1, WELL_Z[1] - 0.05, WELL_Z[1]); fz(well.a0, well.a0 + 0.05, WELL_Z[0], WELL_Z[1]); fz(well.a1 - 0.05, well.a1, WELL_Z[0], WELL_Z[1]);
    fz((well.a0 + well.a1) / 2 - 0.025, (well.a0 + well.a1) / 2 + 0.025, WELL_Z[0], WELL_Z[1]);
    wells.push({ side, a0: well.a0, a1: well.a1, c: along ? (side === "N" ? y + d - 0.05 : y + 0.05) : (side === "W" ? x + w - 0.05 : x + 0.05) });
    // the header and the ends of the joists along the wall's top, inside the room
    const hz = -0.3;
    const into = side === "N" ? [0, 1] : side === "S" ? [0, -1] : side === "W" ? [1, 0] : [-1, 0];
    void into; void hz;
  }
  /* the ceiling, in section: the floor of the workshop above, a plank slab 0.28 thick along each far wall (0.9 deep), its free edge cut square like the near walls, and the joist ends
     under it at the cut. Seen from above it lies over the strip of floor by the far walls only, so the rest of the cellar stays open. */
  { const hz = -0.3, DEP = 0.9, far = (side) => !near(BACK_N[side][0], BACK_N[side][1]), farN = far("N"), farS = far("S"), sx1 = STAIR.x0;   // the stairwell is left open: the slab stops short of it
    if (farN) beams.push(box(CEL.x0 - T, CEL.y0 - T, hz, sx1 - CEL.x0 + T, DEP + T, 0.28, "wood", { boards: 0.3 }));
    if (farS) beams.push(box(CEL.x0 - T, CEL.y1 - DEP, hz, CEL.x1 - CEL.x0 + 2 * T, DEP + T, 0.28, "wood", { boards: 0.3 }));
    const ya = farN ? CEL.y0 + DEP : CEL.y0 - T, yb = farS ? CEL.y1 - DEP : CEL.y1 + T, ye = Math.max(ya, STAIR.top);
    if (far("W")) beams.push(box(CEL.x0 - T, ya, hz, DEP + T, yb - ya, 0.28, "wood", { boards: 0.3 }));
    if (far("E") && yb > ye) beams.push(box(CEL.x1 - DEP, ye, hz, DEP + T, yb - ye, 0.28, "wood", { boards: 0.3 }));
    // the joist ends under the free edge: a short beam every 1.3 along it
    const joist = (x, y, w, d) => beams.push(box(x, y, hz - 0.14, w, d, 0.14, "woodDark"));
    if (farN) for (let a = CEL.x0 + 0.9; a < sx1 - 0.4; a += 1.3) joist(a, CEL.y0 + DEP - 0.02, 0.2, 0.12);
    if (farS) for (let a = CEL.x0 + 0.9; a < CEL.x1 - 0.4; a += 1.3) joist(a, CEL.y1 - DEP - 0.1, 0.2, 0.12);
    if (far("W")) for (let a = ya + 0.9; a < yb - 0.4; a += 1.3) joist(CEL.x0 + DEP - 0.02, a, 0.12, 0.2);
    if (far("E")) for (let a = ye + 0.9; a < yb - 0.4; a += 1.3) joist(CEL.x1 - DEP - 0.1, a, 0.12, 0.2); }

  /* ---- the things ---- */
  const nodes = [], obstacles = [], lights = {}, targets = {}, extras = {};
  const add = (id, node, o = {}) => { if (!node) return null; nodes.push({ id, node, room: "cellar", shadow: o.shadow === undefined ? "floor" : o.shadow, sz: ZF, ...o }); return node; };
  const block = (id, node, pad = 0) => { const b = node.bb; obstacles.push({ id, x0: +(b[0] - pad).toFixed(3), y0: +(b[1] - pad).toFixed(3), x1: +(b[3] + pad).toFixed(3), y1: +(b[4] + pad).toFixed(3) }); };
  const exposed = (back) => { if (!back) return false; const [a, b] = rotVec(BACK_N[back][0], BACK_N[back][1], view); return a + b > 1e-6; };
  const solid = (id, node, o = {}) => { block(id, node); const shown = o.back && exposed(o.back) && node.bb[5] > ZF + CUT_Z + 0.25 ? cutDown(node, ZF + CUT_Z) : node; return add(id, shown, o); };
  const mk = (w, d, h, build) => ({ w, d, h, draw: (x, y, rot = 0, o = {}) => { const s = place(build(o), rot, w, d, x, y); return o.z ? lift(s, o.z) : s; } });
  const at = (spec, cx, cy, rot, o = {}) => { const sw = rot & 1 ? spec.d : spec.w, sd = rot & 1 ? spec.w : spec.d; return spec.draw(cx - sw / 2, cy - sd / 2, rot, o); };

  // the jar shelves on the west wall, a ledge with three jars (one to take) and the barrels
  solid("jar-shelf-a", JAR_SHELF.draw(-7.48, 3.4, 3, { z: ZF }), { back: "W" });
  solid("jar-shelf-b", JAR_SHELF.draw(-7.48, 4.55, 3, { z: ZF }), { back: "W" });
  const ledgeY = 6.0, ledgeZ = ZF + 1.0;
  solid("jar-ledge", group([box(-7.5, ledgeY, ledgeZ, 0.34, 0.95, 0.05, "wood"), box(-7.5, ledgeY + 0.08, ledgeZ - 0.2, 0.3, 0.05, 0.2, "woodDark"), box(-7.5, ledgeY + 0.82, ledgeZ - 0.2, 0.3, 0.05, 0.2, "woodDark")], { id: "jar-ledge" }), { back: "W", shadow: null });
  const jarAt = (cy, mat, h = 0.24) => { const g = cyl(-7.3, cy, ledgeZ + 0.05, 0.1, h, "glass"); clearGlass(g); const j = cyl(-7.3, cy, ledgeZ + 0.05, 0.075, h * 0.8, mat); return group([j, g, cyl(-7.3, cy, ledgeZ + 0.05 + h, 0.085, 0.04, "brass")], { id: "jar" }); };
  add("jar-ledge-a", jarAt(ledgeY + 0.22, "clay"), { shadow: "top", round: true });
  add("jar-ledge-b", jarAt(ledgeY + 0.74, "moss"), { shadow: "top", round: true });
  add("jar-take", jarAt(ledgeY + 0.48, "pumpkin", 0.28), { shadow: "top", round: true });
  extras.jar = { at: [-7.3, ledgeY + 0.48, 1.12] };
  // a short bench on the north wall
  { const x0 = BENCH_AT.x0, y0 = BENCH_AT.y0, w = BENCH_AT.w, d = 0.62, h = 0.84, p = [box(x0, y0, ZF + h - 0.07, w, d, 0.07, "wood", { boards: 0.35 }), box(x0 + 0.05, y0 + 0.05, ZF, 0.09, 0.09, h - 0.07, "woodDark"), box(x0 + w - 0.14, y0 + 0.05, ZF, 0.09, 0.09, h - 0.07, "woodDark"), box(x0 + 0.05, y0 + d - 0.14, ZF, 0.09, 0.09, h - 0.07, "woodDark"), box(x0 + w - 0.14, y0 + d - 0.14, ZF, 0.09, 0.09, h - 0.07, "woodDark"), box(x0 + 0.1, y0 + 0.12, ZF + 0.3, w - 0.2, d - 0.24, 0.04, "wood")];
    solid("bench-cellar", group(p, { id: "bench-cellar" }), { back: "N" });
    add("vise", group([box(x0 + w - 0.4, y0 + 0.12, ZF + h, 0.2, 0.16, 0.12, "iron"), box(x0 + w - 0.36, y0 + 0.28, ZF + h + 0.04, 0.12, 0.05, 0.05, "steel")], { id: "vise" }), { shadow: "top" }); }
  // barrels, a cask and a keg to sit on
  const barrel = (id, cx, cy, k, h, mats) => { const r = (v) => v * k; return revolve(cx, cy, ZF, [[r(0.26), 0], [r(0.31), h * 0.22], [r(0.34), h * 0.5], [r(0.31), h * 0.78], [r(0.26), h], [0, h]], "wood", { n: 10, mats, id }); };
  const BM = ["wood", "iron", "wood", "iron", "woodDark"];
  solid("barrel-a", barrel("barrel-a", -6.15, 6.85, 1, 0.95, BM), { round: true });
  solid("barrel-b", barrel("barrel-b", -5.5, 6.9, 1, 0.8, BM), { round: true });
  solid("cask", barrel("cask", -4.75, 6.65, 1.5, 1.15, BM), { round: true });
  solid("keg", barrel("keg", KEG_AT[0], KEG_AT[1], 0.85, 0.5, ["wood", "iron", "wood", "iron", "wood"]), { round: true });
  extras.keg = { x: KEG_AT[0], y: KEG_AT[1], top: 0.5 };
  // crates in the south-east corner, one on another
  const crate = (id, x, y, s, z, h) => group([box(x, y, ZF + z, s, s, h, "wood", { boards: 0.2 }), box(x - 0.01, y - 0.01, ZF + z, 0.07, 0.07, h, "woodDark"), box(x + s - 0.06, y - 0.01, ZF + z, 0.07, 0.07, h, "woodDark"), box(x - 0.01, y + s - 0.06, ZF + z, 0.07, 0.07, h, "woodDark"), box(x + s - 0.06, y + s - 0.06, ZF + z, 0.07, 0.07, h, "woodDark")], { id });
  solid("crate-a", crate("crate-a", -4.18, 6.55, 0.62, 0, 0.5), {});
  add("crate-b", crate("crate-b", -4.12, 6.6, 0.52, 0.5, 0.42), { shadow: null });
  solid("crate-c", crate("crate-c", -3.95, 5.95, 0.5, 0, 0.42), {});
  // the wine rack on the south wall: three shelves of upright bottles
  { const x0 = -7.4, y0 = 6.9, w = 0.95, d = 0.34, h = 1.3, p = [box(x0, y0, ZF, 0.06, d, h, "woodDark"), box(x0 + w - 0.06, y0, ZF, 0.06, d, h, "woodDark")];
    for (let k = 0; k < 3; k++) { const z = ZF + 0.06 + k * 0.42; p.push(box(x0, y0, z, w, d, 0.05, "wood")); for (let b = 0; b < 4; b++) p.push(cyl(x0 + 0.17 + b * 0.2, y0 + d / 2, z + 0.05, 0.055, 0.26, k === 1 ? "moss" : "wine")); }
    solid("wine-rack", group(p, { id: "wine-rack" }), { back: "S" }); }
  // the stair: seven wooden treads, a rail on its west side
  { const sx = STAIR.x1 - STAIR.x0;
    /* an open stair, each tread its own thing (with its length of the two carriages) so that a walker is sorted against the tread under its feet and the ones above it */
    const cz = (yy) => { const t = (STAIR.top - 0.02 - yy) / (STAIR.top - 0.02 - STAIR.bot); return [-0.17 + t * (ZF - 0.04 + 0.05 + 0.17), -0.17 + t * (ZF + 0.01 + 0.17)]; };
    for (let i = 0; i < STAIR.n; i++) {
      const ya = STAIR.top - STAIR.run * i, yb2 = STAIR.top - STAIR.run * (i + 1), a = cz(Math.min(ya, STAIR.top - 0.02)), b2 = cz(yb2);
      const tr = [box(STAIR.x0, yb2, treadTop(i) - 0.07, sx, STAIR.run, 0.07, "wood", { boards: 0.43 }),
        bar([STAIR.x1 - 0.05, Math.min(ya, STAIR.top - 0.02), a[0]], [STAIR.x1 - 0.05, yb2, b2[0]], 0.14, "woodDark"), bar([STAIR.x0 + 0.05, Math.min(ya, STAIR.top - 0.02), a[1]], [STAIR.x0 + 0.05, yb2, b2[1]], 0.1, "woodDark")];
      solid(`stair-${i}`, group(tr, { id: `stair-${i}` }), { shadow: null });
      const o = obstacles.find((q) => q.id === `stair-${i}`); obstacles.splice(obstacles.indexOf(o), 1);
    }
    /* the rail stops two treads above the foot, so a walker steps off the stair to the west */
    const xr = STAIR.x0 - 0.05, topZ = 0, yb = STAIR.bot + 0.68, botZ = cellarGround(STAIR.x0 + 0.1, yb).s;
    const rail = group([box(xr - 0.05, STAIR.top - 0.12, ZF, 0.1, 0.1, topZ - ZF + 0.85, "woodDark"), box(xr - 0.05, yb, ZF, 0.1, 0.1, botZ - ZF + 0.85, "woodDark"), bar([xr, STAIR.top - 0.07, topZ + 0.85], [xr, yb + 0.05, botZ + 0.85], 0.07, "wood")], { id: "stair-rail" });
    solid("stringer", rail, { shadow: null });
    const q = obstacles.find((z) => z.id === "stringer"); q.x0 = +(xr - 0.1).toFixed(3); q.x1 = +(STAIR.x0).toFixed(3); q.y0 = +yb.toFixed(3); q.y1 = +STAIR.top.toFixed(3);
    obstacles.push({ id: "stairtop", x0: STAIR.x0, y0: STAIR.top, x1: STAIR.x1, y1: STAIR.top + 0.5 }); }
  // the lantern on a hook: a post with an arm, the lantern hanging from the arm on a short chain
  { const L = LANTERN_AT, px = L.x - 0.5, post = group([box(px - 0.07, L.y - 0.07, ZF, 0.14, 0.14, L.hang + LANTERN.top + 0.36, "woodDark"), bar([px, L.y, ZF + L.hang + LANTERN.top + 0.3], [L.x, L.y, ZF + L.hang + LANTERN.top + 0.3], 0.05, "woodDark"), cyl(L.x, L.y, ZF + L.hang + LANTERN.top, 0.012, 0.3, "iron")], { id: "post-cellar" });
    solid("post-cellar", post, {});
    { const o = obstacles.find((q) => q.id === "post-cellar"); if (o) { o.x0 = +(px - 0.1).toFixed(3); o.x1 = +(px + 0.1).toFixed(3); o.y0 = +(L.y - 0.1).toFixed(3); o.y1 = +(L.y + 0.1).toFixed(3); } } // only the post stands in the way, not the arm it reaches out on
    const lan = at(lantern("cellar"), L.x, L.y, 0, { z: ZF + L.hang }); add("lantern-cellar", lan, { shadow: null });
    targets.cellar = { kind: "mid", pos: [L.x, L.y + 0.07, L.hang + LANTERN.base + 0.1], e: 195, t: 0.42 };
    lights.cellar = { at: [L.x, L.y, ZF + L.hang + 0.3], floor: [L.x, L.y], kind: "lantern" }; }

  /* ---- the walkers' ground, the obstacles of the walls (so the dog keeps off them) ---- */
  for (const [side, [x, y, w, d]] of Object.entries(sides)) obstacles.push({ id: `wall-${side}`, x0: +x.toFixed(3), y0: +y.toFixed(3), x1: +(x + w).toFixed(3), y1: +(y + d).toFixed(3) });
  return { view, S, R, pj, ctx, pre, defs, floorLeaves, standing, low, beams, frames, nodes, wells, nav: { obstacles }, targets, lights, extras, near };
}

/* ---- painting ---- */
export function paintCellar(c, o = {}) {
  const { R, pj, pre, view, S } = c, n = R.num, defs = [R.filters(), RIM_DEFS, dimFilters(pre), ...c.defs];
  const P = (pts) => pts.map((q) => q.map(n).join(" ")).join("L"), poly = (pts) => `M${P(pts)}Z`;
  const stop = (of, col, a) => `<stop offset="${of}" style="stop-color:var(--${col});stop-opacity:${a}"/>`;
  defs.push(`<radialGradient id="${pre}gw">${stop(0, "sx-warm", 0.62)}${stop(0.42, "sx-warm", 0.31)}${stop(1, "sx-warm", 0)}</radialGradient>`);
  defs.push(`<linearGradient id="${pre}sky" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  const edgeLine = { edge: "var(--vb-line)" };
  const rm = 'class="rm rm-cellar" data-room="cellar"';
  const floors = `<g ${rm}>${drawThing(R, group(c.floorLeaves, { id: "floor-cellar" }), edgeLine).svg}</g>`;
  const ord = order(c.standing, view, 5, 4);
  const walls = `<g ${rm} data-bb="${c.standing.map((q) => q.bb.map(r2).join(" ")).join(";")}">${drawThing(R, group(ord.map((i) => c.standing[i]), { id: "walls" }), edgeLine).svg}</g>`;
  // the window wells: the sky behind a frame, a hill, and by day a soft patch on the floor below
  let win = "", patch = "";
  const matF = (() => { const o0 = pj(0, 0, ZF), a = pj(1, 0, ZF), b = pj(0, 1, ZF); return [a[0] - o0[0], a[1] - o0[1], b[0] - o0[0], b[1] - o0[1], o0[0], o0[1]].map((q) => Math.round(q * 100) / 100); })();
  for (const w of c.wells) {
    const alongX = w.side === "N" || w.side === "S", W3 = (a, z) => (alongX ? pj(a, w.c, z) : pj(w.c, a, z));
    win += `<path d="${poly([W3(w.a0, WELL_Z[1]), W3(w.a1, WELL_Z[1]), W3(w.a1, WELL_Z[0]), W3(w.a0, WELL_Z[0])])}" fill="url(#${pre}sky)"/>`;
    win += `<path d="${poly([W3(w.a0, WELL_Z[0] + 0.06), W3((w.a0 * 2 + w.a1) / 3, WELL_Z[0] + 0.13), W3((w.a0 + w.a1 * 2) / 3, WELL_Z[0] + 0.07), W3(w.a1, WELL_Z[0] + 0.12), W3(w.a1, WELL_Z[0]), W3(w.a0, WELL_Z[0])])}" fill="var(--sx-sky-hill)"/>`;
    const into = w.side === "N" ? 1 : w.side === "S" ? -1 : 0, intoX = w.side === "W" ? 1 : w.side === "E" ? -1 : 0, mid = (w.a0 + w.a1) / 2;
    const fx = alongX ? mid : w.c + intoX * 0.9, fy = alongX ? w.c + into * 0.9 : mid;
    patch += `<ellipse transform="matrix(${matF.join(" ")})" cx="${r2(fx)}" cy="${r2(fy)}" rx="0.62" ry="0.5" fill="url(#${pre}gw)"/>`;
  }
  // the lantern's pool on the floor and its glow over what stands near; the soft dark over everything, lifted round the lantern
  const L = c.lights.cellar, [lx, ly] = pj(L.at[0], L.at[1], L.at[2]), [fx, fy] = L.floor;
  const pool = `<ellipse class="pool on-cellar" transform="matrix(${matF.join(" ")})" cx="${r2(fx)}" cy="${r2(fy)}" rx="2.3" ry="2.0" fill="url(#${pre}gw)"/>`;
  const glow = `<circle class="glow-top on-cellar" cx="${n(lx)}" cy="${n(ly)}" r="${n(1.9 * S)}" fill="url(#${pre}gw)"/>`;
  defs.push(`<radialGradient id="${pre}dk" gradientUnits="userSpaceOnUse" cx="${n(lx)}" cy="${n(ly + 0.9 * S)}" r="${n(3.6 * S)}">${stop(0, "sx-ao", 0)}${stop(0.5, "sx-ao", 0.26)}${stop(1, "sx-ao", 0.5)}</radialGradient>`);
  /* ao along the foot of the far walls */
  let ao = "";
  for (const side of ["N", "S", "W", "E"]) { const nrm = { N: [0, -1], S: [0, 1], W: [-1, 0], E: [1, 0] }[side]; if (c.near(nrm[0], nrm[1])) continue; const t = 0.5, a = side === "N" ? [[CEL.x0, CEL.y0], [CEL.x1, CEL.y0], [CEL.x1, CEL.y0 + t], [CEL.x0, CEL.y0 + t]] : side === "S" ? [[CEL.x0, CEL.y1 - t], [CEL.x1, CEL.y1 - t], [CEL.x1, CEL.y1], [CEL.x0, CEL.y1]] : side === "W" ? [[CEL.x0, CEL.y0], [CEL.x0 + t, CEL.y0], [CEL.x0 + t, CEL.y1], [CEL.x0, CEL.y1]] : [[CEL.x1 - t, CEL.y0], [CEL.x1, CEL.y0], [CEL.x1, CEL.y1], [CEL.x1 - t, CEL.y1]]; ao += `<path d="${poly(a.map(([x, y]) => pj(x, y, ZF)))}" fill="var(--sx-ao)" fill-opacity=".4" filter="url(#${pre}b2)"/>`; }
  /* shadows on the floor, then the things in the painter's order */
  const shadowsBy = [];
  for (const q of c.nodes) { if (q.shadow !== "floor") continue; let b = bbOf([q.node]); shadowsBy.push(R.footShadow(b, q.sz ?? ZF, { round: !!q.round })); }
  const items = [];
  for (const s of [...c.low, ...c.beams, ...c.frames]) items.push({ wall: true, bb: s.bb, node: s });
  for (const q of c.nodes) items.push({ ...q, bb: q.node.bb });
  const sp = (id, ox, oy) => `<g id="${id}" style="display:none" transform="translate(${ox} ${oy})"><ellipse cx="${(0.06 * S).toFixed(1)}" cy="${(0.02 * S).toFixed(1)}" rx="${(0.5 * S).toFixed(1)}" ry="${(0.2 * S).toFixed(1)}" fill="var(--sx-shadow)" fill-opacity=".34" filter="url(#${pre}b1)"/><g class="rimwrap" filter="url(#mrim)"><g class="mir"></g></g></g>`;
  const sprites = [["cGor", c.pj(...TOP, ZF + 0)], ["cDog", c.pj(TOP[0] + 0.4, TOP[1], ZF)]];
  for (const [id, [x, y]] of sprites) items.push({ sprite: true, id, bb: [TOP[0] - 0.3, TOP[1] - 0.3, ZF, TOP[0] + 0.3, TOP[1] + 0.3, ZF + 1.4], raw: sp(id, x.toFixed(1), y.toFixed(1)) });
  const sorted = order(items.map((q) => ({ bb: q.bb })), view, 5, 4).map((i) => items[i]);
  let things = "";
  const bbAttr = (b) => b.map(r2).join(" ");
  for (const q of sorted) {
    if (q.sprite) { things += q.raw.replace(/^<g /, `<g data-room="cellar" data-bb="${bbAttr(q.bb)}" `); continue; }
    if (q.wall) { things += `<g ${rm} data-bb="${bbAttr(q.bb)}">${drawThing(R, q.node, edgeLine).svg}</g>`; continue; }
    const d = drawParts(R, q, view, 5, 4, { under: true }) || drawThing(R, q.node, { under: true });
    let pre2 = ""; if (q.shadow === "top") { const b = bbOf([q.node]); pre2 += R.footShadow(b, b[2], { round: !!q.round, cast: 0.08, pad: 0.015, contactOp: 0.5, castOp: 0.3 }); }
    const fb = fadeBoxes(q.node, q.bb);
    things += `<g ${rm} data-id="${q.id}" data-bb="${q.node.pieces ? q.node.pieces.map(bbAttr).join(";") : bbAttr(q.bb)}"${fb ? ` data-fb="${fb}"` : ""}>${pre2}${d.svg}</g>`;
  }
  const B = R.B, pad = 0.2 * S, vb = [B.x0 - pad, B.y0 - pad - 0.1 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 0.1 * S].map(Math.round);
  const hull = hullOf([[CEL.x0 - T, CEL.y0 - T], [CEL.x1 + T, CEL.y0 - T], [CEL.x1 + T, CEL.y1 + T], [CEL.x0 - T, CEL.y1 + T]].flatMap(([x, y]) => [pj(x, y, ZF - 0.6), pj(x, y, 0)]));
  defs.push(`<clipPath id="${pre}cc"><path d="${poly(hull)}"/></clipPath>`);
  /* by day the cellar is much darker than the rooms above (a deeper dim, only a small lift round the lantern); at dusk and night the dim is as it was */
  defs.push(`<radialGradient id="${pre}dkd" gradientUnits="userSpaceOnUse" cx="${n(lx)}" cy="${n(ly + 0.9 * S)}" r="${n(3.4 * S)}">${stop(0, "sx-ao", 0.2)}${stop(0.5, "sx-ao", 0.5)}${stop(1, "sx-ao", 0.74)}</radialGradient>`);
  const rc = (cls, fill, extra = "") => `<rect class="${cls}" x="${vb[0]}" y="${vb[1]}" width="${vb[2]}" height="${vb[3]}" fill="${fill}"${extra}/>`;
  const dark = `<g class="l-dark" pointer-events="none" clip-path="url(#${pre}cc)">${rc("on-cellar not-day", `url(#${pre}dk)`)}${rc("on-cellar only-day", `url(#${pre}dkd)`)}${rc("off-cellar not-day", "var(--sx-ao)", ' fill-opacity=".55"')}${rc("off-cellar only-day", "var(--sx-ao)", ' fill-opacity=".76"')}</g>`;
  const body = `<defs>${defs.join("")}</defs>`
    + `<g class="l-floors">${floors}</g><g class="l-walls">${walls}</g><g class="l-ao">${ao}</g><g class="l-window">${win}</g>`
    + `<g class="l-sun"><g class="only-day" opacity=".55">${patch}</g></g><g class="l-pools"><g ${rm}>${pool}</g></g><g class="l-shadows"><g ${rm.replace('class="', 'class="shd ')}>${mergeShadows(shadowsBy)}</g></g>`
    + `<g class="l-things">${things}</g><g class="l-top"><g ${rm}>${glow}</g></g>${dark}`;
  return { body, vb, elements: countEls(body) };
}
