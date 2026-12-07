/* Field headquarters from outside: a copy of scene/outside.mjs with the house changed to the hq step (the door, the
   chimney on the north wall, six windows that light by room, the yard moved clear of the wings). The plot, the fence,
   the hedge and the nature kit are the scene's own. */
import { box, cyl, group } from "../kit.mjs";
import { lift, flat } from "../scene/props.mjs";
import { DECK, deckChair, lightPost, potPlant, railRun, platformSlab, bar, POST_TOP } from "./deck.mjs";
import { FACE_R } from "./hq-lib.mjs";
import { buildRoom } from "./room-hq.mjs";
import * as N from "../nature.mjs";
import { HERO } from "../hero.mjs";
import { renderer, sorted, leaves, bbOf, RIM_DEFS } from "../scene/lib.mjs";
import { drawThing as hqDraw, ROOMS, DOORS, nearestRoom } from "./hq-lib.mjs";
import { doorLeaf } from "./doors.mjs";
import { mergeShadows } from "./paint-hq.mjs";
import { MARK_STYLE } from "../scene/inside.mjs";
import { outsideThings } from "../outside-things.mjs";

const VIEW = 0, W = 5, D = 4;
export const SEASONS = ["spring", "summer", "autumn", "winter", "rain"];
const GROUND = { x0: -8.9, y0: -1.6, x1: 10.2, y1: 9.8 };
const DOOR = { x: 5.25, y0: 0.7, y1: 1.7 }, CHIM = { x: 0.8, y: -0.71 }, DOOR_IN = DOORS.find((d) => d.id === "in");
const hash = (n) => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
/* the fruit tree: in the front lawn beside the hall, clear of the garden and the porch (at the yard's larger scale a tree by the garden hid the gorilla watering) */
const FT = [4.9, 9.0];

/* a picket fence run from (x0, y0) to (x1, y1) (one axis), as short segments so the painter's sort holds */
function fenceRun(x0, y0, x1, y1, mat = "cream") {
  const out = [], ax = x1 !== x0 ? "x" : "y", L = ax === "x" ? x1 - x0 : y1 - y0, n = Math.max(1, Math.round(Math.abs(L) / 1));
  for (let i = 0; i < n; i++) {
    const a = (ax === "x" ? x0 : y0) + (L * i) / n, b = (ax === "x" ? x0 : y0) + (L * (i + 1)) / n, lo = Math.min(a, b), hi = Math.max(a, b), it = [];
    const P = (s, w, h, z = 0) => (ax === "x" ? box(s - w / 2, y0 - w / 2, z, w, w, h, mat) : box(x0 - w / 2, s - w / 2, z, w, w, h, mat));
    it.push(P(lo, 0.12, 0.86));
    for (let s = lo + 0.17; s < hi - 0.08; s += 0.17) it.push(ax === "x" ? box(s - 0.04, y0 - 0.02, 0, 0.08, 0.04, 0.72, mat) : box(x0 - 0.02, s - 0.04, 0, 0.04, 0.08, 0.72, mat));
    for (const z of [0.18, 0.5]) it.push(ax === "x" ? box(lo, y0 + 0.02, z, hi - lo, 0.04, 0.08, mat) : box(x0 + 0.02, lo, z, 0.04, hi - lo, 0.08, mat));
    if (i === n - 1) it.push(P(hi, 0.12, 0.86));
    out.push({ id: `fence${ax}${Math.round(lo * 10)}`, items: it, bb: bbOf(it) });
  }
  return out;
}

/* a porch light: an iron bracket and a lamp box on the east wall; the glass is lit (porch on) or dark */
function porchLight(y) {
  const z = 1.72, x = DOOR.x;
  const it = [box(x, y - 0.03, z + 0.34, 0.16, 0.06, 0.05, "iron"), box(x + 0.06, y - 0.1, z + 0.38, 0.2, 0.2, 0.06, "iron"),
    box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--sx-bulb-hi)", "var(--sx-bulb)", "var(--sx-warm)"]),
    box(x + 0.07, y - 0.09, z, 0.18, 0.18, 0.06, "iron")];
  it[2].polys.forEach((p) => (p.cls = "on-porch"));
  const off = box(x + 0.08, y - 0.08, z + 0.06, 0.16, 0.16, 0.32, ["var(--vb-glass-hi)", "var(--vb-glass)", "var(--vb-glass-lo)"]);
  off.polys.forEach((p) => (p.cls = "off-porch"));
  it.splice(3, 0, off);
  return { id: "porch" + Math.round(y * 10), items: it, bb: bbOf(it), wall: true };
}

/* a bare tree for winter, drawn as strokes from its ground point (screen), with snow along the upper sides */
function bareTree(ax, ay, k, seed) {
  let s = "", snow = "";
  const br = (x, y, len, ang, w, d) => {
    const x2 = x + Math.cos(ang) * len, y2 = y + Math.sin(ang) * len;
    s += `M${x.toFixed(1)} ${y.toFixed(1)}Q${((x + x2) / 2 + Math.sin(ang) * len * 0.12).toFixed(1)} ${((y + y2) / 2).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
    if (d < 3 && Math.cos(ang) !== 0) snow += `M${(x + (x2 - x) * 0.2).toFixed(1)} ${(y + (y2 - y) * 0.2 - w * 0.5).toFixed(1)}L${(x + (x2 - x) * 0.8).toFixed(1)} ${(y + (y2 - y) * 0.8 - w * 0.45).toFixed(1)}`;
    if (d >= 4) return;
    const n = d === 0 ? 3 : 2;
    for (let i = 0; i < n; i++) { const r = hash(seed + d * 7 + i * 13 + len); br(x2, y2, len * (0.62 + r * 0.12), ang + (i - (n - 1) / 2) * (0.62 + r * 0.25), w * 0.62, d + 1); }
  };
  br(ax, ay, 30 * k, -Math.PI / 2, 7 * k, 0);
  return `<path d="${s}" fill="none" stroke="var(--vb-line)" stroke-width="${(5 * k).toFixed(1)}" stroke-linecap="round"/><path d="${s}" fill="none" stroke="var(--vb-wood-lo)" stroke-width="${(3.2 * k).toFixed(1)}" stroke-linecap="round"/><path d="${snow}" fill="none" stroke="var(--vb-snow-hi)" stroke-width="${(2.2 * k).toFixed(1)}" stroke-linecap="round"/>`;
}

export function buildOutside({ S = 40, season = "summer", pre = "o", things = [] } = {}) {
  const R = renderer({ view: VIEW, S, W, D, pre }), sc = { W, D, S, ox: 0, oy: 0 }, nodes = [], flats = [];
  const winter = season === "winter", rain = season === "rain";
  GROW = (x, y) => R.path([[x, y]], false);
  const add = (node, o = {}) => { nodes.push({ node, ...o }); return node; };

  /* the house */
  const room = buildRoom("hq", { view: VIEW, mode: "outside" });
  /* seen from outside, only what the camera can see is drawn: a wall piece or frame with a face toward the south or east that looks out of the house (the ceilings and roofs are kept; the rooms' inner walls, the north and west faces and the frames on them are hidden under them) */
  const inRoom = (x, y) => Object.keys(ROOMS).some((id) => id !== "deck" && x > ROOMS[id].x0 && x < ROOMS[id].x1 && y > ROOMS[id].y0 && y < ROOMS[id].y1);
  const seenOut = (q) => {
    const b = q.bb, xs = [b[0] + 0.05, (b[0] + b[3]) / 2, b[3] - 0.05], ys = [b[1] + 0.05, (b[1] + b[4]) / 2, b[4] - 0.05];
    return b[2] >= 2.9 || (xs.some((x) => inRoom(x, b[1] - 0.1)) && xs.some((x) => !inRoom(x, b[4] + 0.2))) || (ys.some((y) => inRoom(b[0] - 0.1, y)) && ys.some((y) => !inRoom(b[3] + 0.2, y)));
  };
  const keptSolids = room.solids.filter(seenOut), houseItems = [...keptSolids];
  if (winter) for (const s of leaves(houseItems)) for (const p of s.polys || []) if (p.mat === "clay" && p.n[2] > 0.2) { p.mat = "snow"; p.lines = null; }
  // the chimney: a brick stack against the south wall, through the eave, with a cap
  const ch = [box(CHIM.x - 0.3, CHIM.y, 0, 0.6, 0.46, 4.55, "brick", { courses: [0.6, 1.2, 1.8, 2.4, 3.0, 3.6, 4.2] }), box(CHIM.x - 0.36, CHIM.y - 0.06, 4.55, 0.72, 0.58, 0.12, "stone"), box(CHIM.x - 0.12, CHIM.y + 0.46, 2.0, 0.24, 0.1, 0.24, "iron")];
  if (winter) ch.push(box(CHIM.x - 0.34, CHIM.y - 0.04, 4.67, 0.68, 0.54, 0.05, "snow"));
  houseItems.push(...ch, porchLight(DOOR.y0 - 0.24), porchLight(DOOR.y1 + 0.24));
  // lit windows at dusk and night: a warm room seen through the glass (a gradient, the sash, a curtain edge)
  const wins = [{ face: "x", c: 5.255, a0: 2.3, a1: 3.5, room: "main" }, { face: "x", c: 5.255, a0: 5.1, a1: 6.3, room: "hall" }, { face: "y", c: 4.255, a0: -2.35, a1: -1.15, room: "bunk" }, { face: "y", c: 7.505, a0: 1.9, a1: 3.1, room: "hall" }, { face: "y", c: 7.505, a0: -6.1, a1: -4.9, room: "workshop" }, { face: "x", c: -3.245, a0: 5, a1: 6.2, room: "workshop" }];
  const house = { id: "house", items: houseItems, bb: bbOf(houseItems), hidden: true };
  add(house, { shadow: "house" });
  /* the house is drawn in parts that can fade alone (a figure standing behind it shows through only what covers it): the wall pieces by room, by the line they stand on
     and by the side of the room, the chimney, and the porch lights. Each part keeps the boxes of its own pieces for the page's fade (data-fb). */
  const parts = new Map();
  const partOf = (q, i) => {
    if (i >= keptSolids.length) return i < houseItems.length - 2 ? "chimney" : "porch";
    const cx = (q.bb[0] + q.bb[3]) / 2, cy = (q.bb[1] + q.bb[4]) / 2, rm = nearestRoom(cx, cy), r = ROOMS[rm], ax = q.bb[3] - q.bb[0] > q.bb[4] - q.bb[1] ? "x" : "y";
    return `${rm}-${ax}${(ax === "x" ? cy : cx) > (ax === "x" ? (r.y0 + r.y1) / 2 : (r.x0 + r.x1) / 2) ? 1 : 0}`;
  };
  houseItems.forEach((q, i) => { const k = partOf(q, i); if (!parts.has(k)) parts.set(k, []); parts.get(k).push(q); });
  const houseParts = [];
  for (const [k, items] of parts) { const nd = { id: "house-" + k, items, bb: bbOf(items), solid: null, housePart: true, rm: k.split("-")[0], fb: items.map((q) => q.bb) }; houseParts.push(nd); add(nd, { shadow: null }); }

  /* the ground: grass (or snow) over a band of soil, cut square */
  const g = GROUND, gm = winter ? "snow" : "grass";
  const ground = { id: "ground", items: [box(g.x0, g.y0, -0.62, g.x1 - g.x0, g.y1 - g.y0, 0.46, "dirt", { courses: [0.3] }), box(g.x0, g.y0, -0.16, g.x1 - g.x0, g.y1 - g.y0, 0.16, gm)], bb: [g.x0, g.y0, -0.62, g.x1, g.y1, 0] };

  /* the path from the gate to the door, and the stepping stones by the garden */
  const N_ = (fn, x, y, size, o = {}) => fn(x, y, size, VIEW, { scene: sc, noShadow: true, ...o });
  if (!winter) flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg);
  else flats.push(N_(N.dirtPath, 7.7, 1.2, 1.25, { axis: "x", len: 3.6, seed: 3 }).svg.replace(/var\(--vb-dirt(-hi|-lo)?\)/g, (m, t) => `var(--vb-snow${t === "-hi" ? "" : "-lo"})`));
  flats.push(N_(N.steppingStones, 6.2, 3.1, 0.9, { axis: "y", n: 3, len: 1.4, seed: 2 }).svg);
  // a doormat and a step
  { const stp = box(5.25, 0.76, 0, 0.42, 0.88, 0.14, "stone"); stp.id = "doorstep"; add(stp, { shadow: "foot" }); }

  /* the deck, in the courtyard: a platform 0.45 above the lawn, a rail on its open sides, two steps at the front, two chairs, a table and the posts
     that carry the string of lights (the bulbs are lit by the deck's switch); and at the foot of the workshop's south wall a window well */
  {
    const RZ = 0.45, DK = DECK, L = (n, z = RZ) => lift(n, z), cl = (b, c) => { b.polys.forEach((q) => (q.cls = c)); return b; };
    const at = (spec, cx, cy, rot, o = {}) => { const sw = rot & 1 ? spec.d : spec.w, sd = rot & 1 ? spec.w : spec.d; return spec.draw(cx - sw / 2, cy - sd / 2, rot, o); };
    const slab = lift(platformSlab("wood"), RZ + 0.2);
    const base = box(DK.x0, DK.y0, 0, DK.x1 - DK.x0, DK.y1 - DK.y0, RZ - 0.01, "woodDark", { boards: 0.5 });
    const st = DK.steps, STZ = [0.3, 0.15];
    const steps = [box(st.x0, st.y0, 0, st.x1 - st.x0, st.tread, STZ[0], "wood", { boards: 0.4 }), box(st.x0, st.y0 + st.tread, 0, st.x1 - st.x0, st.tread, STZ[1], "wood", { boards: 0.4 }),
      box(st.x0 - 0.08, st.y0, 0, 0.08, st.y1 - st.y0, RZ, "woodDark"), box(st.x1, st.y0, 0, 0.08, st.y1 - st.y0, RZ, "woodDark")];
    const RY = DK.y1 - 0.06;
    add(group([base, slab, ...steps], { id: "deck-platform" }), { shadow: "foot" });
    for (const [id, ax, a0, a1, c] of [["rail-sw", "x", DK.x0 + 0.04, st.x0 - 0.08, RY], ["rail-se", "x", st.x1 + 0.08, DK.x1 - 0.04, RY], ["rail-w", "y", 7.45, RY - 0.04, DK.x0 + 0.05], ["rail-e", "y", 7.45, RY - 0.04, DK.x1 - 0.05]]) add(L(railRun(id, ax, a0, a1, c, false)), { shadow: null });
    const PW = [DK.x0 + 0.2, 7.8], PE = [DK.x1 - 0.2, 7.8];
    add(L(lightPost("deck-w", false).draw(PW[0] - 0.1, PW[1] - 0.1, 0)), { shadow: null }); add(L(lightPost("deck", false).draw(PE[0] - 0.1, PE[1] - 0.1, 0)), { shadow: null });
    // the string: a sagging wire in short bars, and five bulbs that light with the switch
    { const seg = 8, pts = Array.from({ length: seg + 1 }, (_, k) => { const t = k / seg; return [PW[0] + (PE[0] - PW[0]) * t, PW[1], RZ + POST_TOP - 0.2 * 4 * t * (1 - t)]; });
      const wire = group(pts.slice(1).map((q, i) => bar(pts[i], q, 0.03, "iron")), { id: "deck-wire" }); wire.bb = [PW[0], PW[1] - 0.05, RZ + POST_TOP - 0.25, PE[0], PW[1] + 0.05, RZ + POST_TOP + 0.04]; add(wire, { shadow: null });
      const bu = [1, 2, 3, 5, 6, 7].map((k) => { const [x, y, z] = pts[k]; return cl(box(x - 0.045, y - 0.045, z - 0.11, 0.09, 0.09, 0.1, "lit"), "on-deck"); });
      const bo = [1, 2, 3, 5, 6, 7].map((k) => { const [x, y, z] = pts[k]; return cl(box(x - 0.045, y - 0.045, z - 0.11, 0.09, 0.09, 0.1, "steel"), "off-deck"); });
      add(group([...bu, ...bo], { id: "deck-bulbs" }), { shadow: null }); }
    add(L(at(deckChair("deck-chair-a"), -2.75, 4.8, FACE_R.S)), { shadow: null }); add(L(at(deckChair("deck-chair-b"), -2.75, 6.4, FACE_R.S)), { shadow: null });
    add(L(potPlant("pot-deck-a", 0.95).draw(-3.0 - 0.23, 6.95 - 0.23, 0)), { shadow: null });
    // the window well: a stone curb round a pit in the lawn, and the cellar's little window low in the wall above it (the cellar lantern shows in it)
    const wx0 = -5.45, wx1 = -4.65, wy = 7.5, pit = [-5.55, wy, -4.55, wy + 0.55];
    const hole = box(pit[0] + 0.1, wy, 0.003, pit[2] - pit[0] - 0.2, 0.45, 0.01, "iron"); for (const q of hole.polys) q.mat = flat("sx-ao");
    add(hole, { shadow: null, solid: null });
    const curb = [box(pit[0], wy, 0, 0.1, 0.55, 0.2, "stone", { courses: [0.1] }), box(pit[2] - 0.1, wy, 0, 0.1, 0.55, 0.2, "stone", { courses: [0.1] }), box(pit[0], wy + 0.45, 0, pit[2] - pit[0], 0.1, 0.2, "stone", { courses: [0.1] })];
    add(group(curb, { id: "window-well" }), { shadow: "foot" });
    const fr = [box(wx0, wy - 0.02, 0.0, wx1 - wx0, 0.03, 0.05, "woodDark"), box(wx0, wy - 0.02, 0.4, wx1 - wx0, 0.03, 0.05, "woodDark"), box(wx0, wy - 0.02, 0.0, 0.05, 0.03, 0.45, "woodDark"), box(wx1 - 0.05, wy - 0.02, 0.0, 0.05, 0.03, 0.45, "woodDark"), box((wx0 + wx1) / 2 - 0.025, wy - 0.02, 0.0, 0.05, 0.03, 0.45, "woodDark")];
    const pane = [cl(box(wx0 + 0.05, wy - 0.015, 0.05, wx1 - wx0 - 0.1, 0.01, 0.35, "lit"), "on-cellar"), cl(box(wx0 + 0.05, wy - 0.015, 0.05, wx1 - wx0 - 0.1, 0.01, 0.35, "iron"), "off-cellar")];
    const wnd = group([...fr, ...pane], { id: "well-window" }); wnd.bb = [wx0, wy - 0.03, 0, wx1, wy + 0.0, 0.45]; add(wnd, { shadow: null, solid: null });
  }

  /* the garden bed, south of the path, by the door */
  const stage = { spring: 1, summer: 3, autumn: 3, winter: 4, rain: 3 }[season];
  add(HERO.garden.draw(6.5, 3.9, 0, { stage, view: VIEW, W, D }), { shadow: "foot" });

  /* the fence (east, with a gap for the path) and the hedge (south) */
  for (const f of [...fenceRun(9.7, -1.3, 9.7, 0.55), ...fenceRun(9.7, 1.85, 9.7, 9.3), ...fenceRun(5.4, 9.3, 9.7, 9.3)]) add(f, { shadow: "foot" });
  for (let x = -8.4; x < 4.6; x += 2.05) add(raw(N_(N.hedge, x + 1, 9.2, 1, { axis: "x", len: 2, seed: Math.round(x * 3) })), { shadow: "round", pad: 0.1 });

  /* trees and plants by season */
  const tree = (fn, x, y, size, o = {}, shadowR = 0.8) => add(raw(N_(fn, x, y, size, o), true), { shadow: "tree", r: shadowR });
  if (season === "winter") {
    for (const [x, y, sd, k] of [[FT[0], FT[1], 4, 1.7], [-8.4, 4.4, 9, 2]]) { const [ax, ay] = R.pj(x, y, 0); add({ id: "bare" + sd, bb: [x - 0.3, y - 0.3, 0, x + 0.3, y + 0.3, 2.6], raw: bareTree(ax, ay, k * S / 32, sd), sortbb: [x - 0.3, y - 0.3, 0, x + 0.3, y + 0.3, 2.6], solid: [x - 0.22, y - 0.22, 0, x + 0.22, y + 0.22, 2.6] }, { shadow: "tree", r: 0.5 }); }
  } else if (season === "autumn") {
    tree(N.broadleaf, FT[0], FT[1], 2.0, { autumn: true, seed: 4 }, 1.2);
    tree(N.broadleaf, -8.4, 4.4, 2.3, { autumn: true, seed: 9 }, 1.5);
  } else {
    tree(N.fruitTree, FT[0], FT[1], 2.0, { seed: 4, fruit: season === "spring" ? "rose" : "red" }, 1.2);
    tree(N.broadleaf, -8.4, 4.4, 2.3, { seed: 9 }, 1.5);
  }
  tree(N.pine, -8.0, -0.6, 2.4, { snow: winter, seed: 2 }, 0.6);
  tree(N.pine, -1.6, -1.0, 2.1, { snow: winter, seed: 5 }, 0.55);
  tree(N.pine, 8.9, -0.9, 1.9, { snow: winter, seed: 7 }, 0.5);
  if (!winter) {
    if (season === "autumn") tree(N.broadleaf, 5.9, 8.4, 1.3, { seed: 3, autumn: true }, 0.8); else tree(N.birch, 5.9, 8.4, 1.7, { seed: 3 }, 0.7);
    for (const [x, y, sd] of [[6.4, 6.4, 1], [-8.4, 2.2, 2], [5.85, -0.4, 3]]) add(raw(N_(N.bush, x, y, 1.6, { seed: sd, autumn: season === "autumn" })), { shadow: "round", pad: 0.05 });
    for (const [x, y, sd, c] of [[-8.3, 6.2, 1, "rose"], [-8.3, 7.8, 2, "marigold"], [5.65, 2.45, 3, "rose"], [8.6, 3.2, 4, "blue"]]) add(Object.assign(raw(N_(N.flowers, x, y, 1.4, { seed: sd, color: season === "autumn" ? "pumpkin" : c })), { solid: null }), { shadow: "small" });
  } else {
    for (const [x, y, sd] of [[6.4, 6.4, 1], [-8.4, 2.2, 2]]) add(raw(N_(N.snowDrift, x, y, 1.1, { seed: sd })), { shadow: "none" });
    add(raw(N_(N.snowDrift, 5.85, -0.4, 1.2, { seed: 5, kind: "rock" })), { shadow: "round", pad: 0.05 });
  }
  add(raw(N_(N.rocks, 7.6, 8.2, 1.5, { seed: 6, snow: winter })), { shadow: "round", pad: 0.05 });
  add(raw(N_(N.stump, -8.4, 8.3, 1.7, { snow: winter, seed: 1 })), { shadow: "round", pad: 0.05 });
  if (!winter) for (let i = 0; i < 9; i++) { const x = g.x0 + 0.6 + hash(i * 3.1) * (g.x1 - g.x0 - 1.2), y = 0.6 + hash(i * 5.7) * (g.y1 - 1.2); if ((x > -7.9 && x < 5.5 && y < 7.8) || (x > 5 && x < 9.4 && y < 4.8)) continue; flats.push(N_(N.grass, x, y, 1.1, { seed: i }).svg); }

  /* the flag on its pole, by the gate */
  const FP = { x: 9.2, y: 2.4 };
  const pole = { id: "pole", items: [cyl(FP.x, FP.y, 0, 0.05, 3.4, "woodDark"), cyl(FP.x, FP.y, 3.4, 0.08, 0.08, "brass")], bb: [FP.x - 0.08, FP.y - 0.08, 0, FP.x + 0.08, FP.y + 0.08, 3.48] };
  pole.items.forEach((q) => (q.bb = [FP.x - 0.08, FP.y - 0.08, q.cyl ? q.cyl.z : 0, FP.x + 0.08, FP.y + 0.08, 3.48]));
  add(pole, { shadow: "round", pad: 0.06 });
  const [fx, fy] = R.pj(FP.x, FP.y, 3.3);

  /* the bird feeder: a post with a small house on it, east of the garden; the bird perches on its tray */
  const FD = { x: 8.95, y: 4.4, z: 1.3 };
  { const it = [cyl(FD.x, FD.y, 0, 0.05, FD.z, "woodDark"), box(FD.x - 0.24, FD.y - 0.18, FD.z, 0.48, 0.36, 0.04, "woodDark"), box(FD.x - 0.15, FD.y - 0.1, FD.z + 0.04, 0.3, 0.2, 0.2, "wood"), box(FD.x - 0.2, FD.y - 0.14, FD.z + 0.24, 0.4, 0.28, 0.05, "red")];
    const bb = [FD.x - 0.24, FD.y - 0.18, 0, FD.x + 0.24, FD.y + 0.18, FD.z + 0.29];
    add({ id: "feeder", items: it, bb, solid: [FD.x - 0.1, FD.y - 0.1, 0, FD.x + 0.1, FD.y + 0.1, FD.z + 0.3] }, { shadow: "round", pad: 0.04 }); }
  /* the switch for the porch lights: a plate on the wall north of the door, its lever up when they are lit */
  const SW = { x: DOOR.x, y: 0.2, z: 1.3 };
  { const cl = (b, c) => { b.polys.forEach((q) => (q.cls = c)); return b; };
    const it = [box(SW.x, SW.y - 0.08, SW.z - 0.14, 0.035, 0.16, 0.28, "iron"), cl(box(SW.x + 0.035, SW.y - 0.025, SW.z, 0.05, 0.05, 0.11, "lit"), "on-porch"), cl(box(SW.x + 0.035, SW.y - 0.025, SW.z - 0.1, 0.05, 0.05, 0.11, "steel"), "off-porch")];
    add({ id: "porchSwitch", items: it, bb: bbOf(it), plate: true, sortbb: null, solid: null }, { shadow: null }); }

  /* the things a person placed at the Door, the Roof and the Yard (outside-things.mjs): a yard thing is a fixed thing the
     walkers go round; a door thing takes the place of the leaf in the door's frames; with none, nothing is added */
  const ot = things.length ? outsideThings("hq", things, { R, season, pre }) : null;
  if (ot) { for (const q of ot.nodes) add(q.node, q.opt); flats.push(...ot.flats); }
  /* with any of them placed, spring's petals and autumn's fallen leaves are thinned (paintOutside), so the outside stays
     within the page's budget of 1,600 elements */
  const thin = !!(ot && ot.placed.length);

  /* where walkers may go: the plot inside the fence and hedge, round the house's walls and doorway, the fixed things */
  const nav = { rooms: { yard: { id: "yard", x0: -8.7, y0: -1.4, x1: 9.6, y1: 9.5 } }, obstacles: [], door: [(DOOR_IN.x0 + DOOR_IN.x1) / 2, (DOOR_IN.y0 + DOOR_IN.y1) / 2] };
  const ob = (id, b, pad = 0) => nav.obstacles.push({ id, x0: +(b[0] - pad).toFixed(3), y0: +(b[1] - pad).toFixed(3), x1: +(b[3] + pad).toFixed(3), y1: +(b[4] + pad).toFixed(3) });
  room.solids.forEach((q, i) => { if (q.bb[2] < 0.6 && q.bb[5] > 0.25 && q.polys && q.polys.length) ob(`wall-${i}`, q.bb); });
  for (const id of Object.keys(ROOMS)) { const r = ROOMS[id]; if (id !== "main" && id !== "deck") ob(`room-${id}`, [r.x0, r.y0, 0, r.x1, r.y1, 3]); }
  ob("deck", [DECK.x0 - 0.1, DECK.y0, 0, DECK.x1 + 0.1, DECK.y1 + 0.02, 1]);
  { const r = ROOMS.main; ob("room-main-a", [r.x0, r.y0, 0, r.x1, DOOR_IN.y0, 3]); ob("room-main-b", [r.x0, DOOR_IN.y1, 0, r.x1, r.y1, 3]); ob("room-main-c", [r.x0, DOOR_IN.y0, 0, 4.6, DOOR_IN.y1, 3]); }
  ob("chimney", [CHIM.x - 0.3, CHIM.y, 0, CHIM.x + 0.3, CHIM.y + 0.46, 4.5]);
  for (const q of nodes) { const n = q.node; if (n.id === "house" || n.housePart || n.id === "doorstep" || n.id === "porchSwitch" || n.id === "deck-platform" || n.solid === null) continue; ob(n.id, n.solid || n.bb); }

  return { R, nodes, flats, ground, house, houseParts, wins, season, S, pre, flag: [fx, fy], chimTop: R.pj(CHIM.x, CHIM.y + 0.23, 4.67), porch: [R.pj(DOOR.x, DOOR.y0 - 0.24, 1.9), R.pj(DOOR.x, DOOR.y1 + 0.24, 1.9)], nav, feeder: FD, porchSwitch: SW, garden: { bb: [6.5, 3.9, 0, 8.5, 4.9, 0.7] }, pole: FP, ...(ot && ot.door ? { doorThing: ot.door } : {}), ...(thin ? { thin } : {}) };
}
let GROW = null;
function raw(r, tree = false) {
  if (GROW) { GROW(r.bbox[0], r.bbox[1]); GROW(r.bbox[2], r.bbox[3]); }
  const cx = (r.bb[0] + r.bb[3]) / 2, cy = (r.bb[1] + r.bb[4]) / 2, hx = Math.min(0.22, (r.bb[3] - r.bb[0]) / 2), hy = Math.min(0.22, (r.bb[4] - r.bb[1]) / 2);
  const bb = [cx - hx, cy - hy, r.bb[2], cx + hx, cy + hy, r.bb[5]];
  /* sortbb: the box the live page sorts a walker by, and the walkers keep clear of: a tree's trunk, a low thing's whole body */
  return { id: r.id + Math.round(r.anchor[0]), sbox: r.bbox, bb, raw: r.body, sprite: true, wide: r.bb, sortbb: tree ? bb : r.bb.slice(), solid: tree ? bb : [r.bb[0] + 0.05, r.bb[1] + 0.05, r.bb[2], r.bb[3] - 0.05, r.bb[4] - 0.05, r.bb[5]] };
}

/* ---- paint -------------------------------------------------------------------------------------------- */
export function paintOutside(o) {
  const { R, nodes, flats, ground, houseParts, wins, season, S, pre, flag, chimTop, porch } = o, n = R.num;
  const defs = [R.filters()];
  const stop = (of, c, a) => `<stop offset="${of}" style="stop-color:var(--${c});stop-opacity:${a}"/>`;
  defs.push(`<radialGradient id="${pre}gw">${stop(0, "sx-warm", 0.7)}${stop(0.45, "sx-warm", 0.3)}${stop(1, "sx-warm", 0)}</radialGradient>`);
  defs.push(`<linearGradient id="${pre}glass" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-sky-top", 1)}${stop(1, "sx-sky-bot", 1)}</linearGradient>`);
  defs.push(`<linearGradient id="${pre}win" x1="0" y1="0" x2="0" y2="1">${stop(0, "sx-fire3", 1)}${stop(0.55, "sx-fire2", 1)}${stop(1, "sx-bulb", 1)}</linearGradient>`);

  const gd = R.drawThing(ground, { edge: "var(--vb-line)" });
  let shadows = "";
  for (const q of nodes) {
    const b = q.node.wide || bbOf([q.node]);
    if (q.shadow === "tree") { const r = q.r || 0.7, cx = (b[0] + b[3]) / 2, cy = (b[1] + b[4]) / 2; shadows += R.footShadow([cx - 0.16, cy - 0.16, 0, cx + 0.16, cy + 0.16, 0], 0, { round: true, cast: 0.02, contactOp: 0.5, castOp: 0 }) + R.footShadow([cx - r, cy - r * 0.8, 0, cx + r, cy + r * 0.8, 0], 0, { round: true, cast: 0.55, contactOp: 0, castOp: 0.22 }); }
    else if (q.shadow === "round") shadows += R.footShadow(b, 0, { round: true, pad: q.pad ?? 0.05 });
    else if (q.shadow === "small") shadows += R.footShadow([b[0] + 0.1, b[1] + 0.1, 0, b[3] - 0.1, b[4] - 0.1, 0], 0, { round: true, cast: 0.08 });
    else if (q.shadow === "foot") shadows += R.footShadow(b, 0, { cast: 0.14 });
    else if (q.shadow === "house") {
      // the house's cast shadow: its footprint pushed away from the light, plus a tight contact band along the walls
      const hb = [-7.75, -0.25, 0, 5.25, 7.5, 0];
      shadows += R.footShadow(hb, 0, { cast: 0.5, castOp: 0.3, contactOp: 0.5, pad: 0.02 });
    }
  }
  // the porch's warm pools on the wall and the ground, at dusk and night or when switched on
  const mL = R.planeMatrix("L", 5.26), mF = R.planeMatrix("floor", 0);
  let pools = "", wallPools = "";
  for (const y of [0.46, 1.94]) wallPools += `<ellipse class="on-porch pool" transform="matrix(${mL.join(" ")})" cx="${y}" cy="1.7" rx="0.9" ry="0.95" fill="url(#${pre}gw)"/>`;
  pools += `<ellipse class="on-porch pool" transform="matrix(${mF.join(" ")})" cx="6.1" cy="1.2" rx="1.5" ry="1.3" fill="url(#${pre}gw)"/>`;
  // lit windows (dusk and night)
  const litBy = {}, partOfWin = (w) => { const hit = houseParts.find((q) => q.fb && q.fb.some((b) => (w.face === "x" ? b[0] - 0.02 <= w.c && w.c <= b[3] + 0.02 && b[4] > w.a0 && b[1] < w.a1 : b[1] - 0.02 <= w.c && w.c <= b[4] + 0.02 && b[3] > w.a0 && b[0] < w.a1))); return hit ? hit.id : "house-main-y1"; };
  for (const w of wins) {
    let lit = "";
    const z0 = 1.04, z1 = 2.16, i = 0.05, a0 = w.a0 + i, a1 = w.a1 - i;
    const pt = (a, z) => (w.face === "x" ? R.pj(w.c, a, z) : R.pj(a, w.c, z));
    const q = [pt(a0, z1), pt(a1, z1), pt(a1, z0), pt(a0, z0)], d = R.path(q, true, false);
    const am = (a0 + a1) / 2, zm = (z0 + z1) / 2;
    const bars = R.path([pt(am, z0), pt(am, z1)], false, false) + R.path([pt(a0, zm), pt(a1, zm)], false, false);
    const cur = R.path([pt(a0, z1), pt(a0 + 0.22, z1), pt(a0 + 0.12, z0), pt(a0, z0)], true, false);
    const sk = R.path([pt(a0 + (a1 - a0) * 0.25, z1), pt(a0 + (a1 - a0) * 0.55, z1), pt(a0 + (a1 - a0) * 0.2, z0), pt(a0 - (a1 - a0) * 0.1, z0)].map(([x, y]) => [x, y]), true, false);
    lit += `<g class="only-day"><path d="${d}" fill="url(#${pre}glass)"/><path d="${sk}" fill="var(--sx-sheen)" clip-path="url(#${pre}wc${wins.indexOf(w)})"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/></g>`;
    defs.push(`<clipPath id="${pre}wc${wins.indexOf(w)}"><path d="${d}"/></clipPath>`);
    lit += `<g class="not-day off-${w.room}"><path d="${d}" fill="var(--vb-hole)"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/></g><g class="not-day on-${w.room}"><path d="${d}" fill="url(#${pre}win)"/><path d="${cur}" fill="var(--sx-fire3)" fill-opacity=".8"/><path d="${bars}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.05 * S)}"/><path d="${d}" fill="none" stroke="var(--vb-woodDark-lo)" stroke-width="${n(0.03 * S)}"/></g>`;
    litBy[partOfWin(w)] = (litBy[partOfWin(w)] || "") + lit;
  }
  // a window's glow onto the ground in front of it
  litBy["house-main-y1"] = (litBy["house-main-y1"] || "") + `<ellipse class="only-night pool on-main" transform="matrix(${mF.join(" ")})" cx="6.0" cy="2.9" rx="0.9" ry="0.7" fill="url(#${pre}gw)"/><ellipse class="only-night pool on-hall" transform="matrix(${mF.join(" ")})" cx="6.0" cy="5.7" rx="0.9" ry="0.7" fill="url(#${pre}gw)"/>`;

  /* autumn's fallen leaves, on the ground under the trees */
  /* thinned when things are placed outside: one leaf or petal in three is drawn */
  const keep = (i) => !o.thin || i % 3 === 0;
  let fallen = "";
  if (season === "autumn") {
    const cols = ["sx-leafA", "sx-leafB", "sx-leafC"];
    for (const [cx, cy, rr, m] of [[9.3, 9.1, 1.7, 60], [-4.2, 5.9, 2.0, 70], [1.9, 6.6, 1.0, 24], [7.2, 1.6, 1.2, 12]]) for (let i = 0; i < m; i++) {
      if (!keep(i)) continue;
      const a = hash(i * 2.3 + cx) * 6.283, r = Math.sqrt(hash(i * 4.1 + cy)) * rr, [x, y] = R.pj(cx + Math.cos(a) * r + 0.3, cy + Math.sin(a) * r * 0.8, 0), rot = Math.round(hash(i) * 180);
      fallen += `<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(0.1 * S)}" ry="${n(0.05 * S)}" transform="rotate(${rot} ${n(x)} ${n(y)})" fill="var(--${cols[i % 3]})" stroke="var(--sx-edge)" stroke-opacity=".5" stroke-width=".6"/>`;
    }
  }
  /* spring's blossom: extra petals on the fruit tree and a few on the grass */
  let petals = "";
  if (season === "spring") {
    const t = nodes.find((q) => q.node.id && q.node.id.startsWith("fruitTree"));
    if (t) { const bx = t.node.sbox, cx = (bx[0] + bx[2]) / 2, cy = bx[1] + (bx[3] - bx[1]) * 0.32, rx = (bx[2] - bx[0]) * 0.4, ry = (bx[3] - bx[1]) * 0.26; for (let i = 0; i < 90; i++) { if (!keep(i)) continue; const a = hash(i * 1.7) * 6.283, r = Math.sqrt(hash(i * 3.3)); const x = cx + Math.cos(a) * r * rx, y = cy + Math.sin(a) * r * ry; petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.075 * S)}" fill="var(--sx-blossom)" stroke="var(--sx-edge)" stroke-opacity=".45" stroke-width=".6"/><circle cx="${n(x - 0.015 * S)}" cy="${n(y - 0.015 * S)}" r="${n(0.028 * S)}" fill="var(--sx-blossom-hi)"/>`; } }
    for (let i = 0; i < 24; i++) { if (!keep(i)) continue; const [x, y] = R.pj(9.3 + (hash(i * 9.1) - 0.3) * 2.4, 9.1 + (hash(i * 7.7) - 0.5) * 2, 0); petals += `<circle cx="${n(x)}" cy="${n(y)}" r="${n(0.03 * S)}" fill="var(--sx-blossom)"/>`; }
  }

  /* things in the painter's order. Each thing carries the box the live page sorts its walkers by (data-bb). */
  const order = sorted(nodes.map((q) => q.node).filter((q) => !q.hidden), R.view, R.W, R.D);
  let things = "", low = "";
  const bbA = (b) => b.map((v) => Math.round(v * 100) / 100).join(" ");
  /* the house stands in pieces, a box for each room, so a walker in the courtyard or at the doorway is sorted by the part it stands beside; the doorway's own part (east of x 4.85) is left out */
  const roomBoxOf = {}; for (const id of Object.keys(ROOMS).filter((id) => id !== "deck")) { const r = ROOMS[id]; roomBoxOf[id] = bbA([r.x0 - (id === "hall" ? 0.7 : 0.25), r.y0 - 0.25, 0, Math.min(r.x1 + 0.25, 4.85), r.y1 + 0.25, 4.7]); }
  const door3 = doorFrames(R, defs, pre, o.doorThing), leaves3 = door3.holder;
  for (const node of order) {
    const q = nodes.find((x) => x.node === node);
    const kit = !node.raw && !node.sprite;
    const isHouse = node.housePart, d = kit ? hqDraw(R, node, { edge: isHouse ? "var(--vb-line)" : undefined }) : R.drawThing(node, { under: false });
    let extra = "";
    if (isHouse) extra = (litBy[node.id] || "") + (node.id === "house-main-y1" ? wallPools + leaves3 : "") + (season === "rain" ? wet(R, node, pre, defs) : "");
    if (node.id === "fruitTree" + Math.round(R.pj(FT[0], FT[1], 0)[0])) extra = petals;
    if (node.id === "garden-full") extra = wetBed(R, o.garden.bb);
    const bb = isHouse ? roomBoxOf[node.rm] || bbA(node.bb) : node.sortbb === null ? "" : bbA(node.sortbb || node.bb);
    const g = `<g data-id="${node.id}"${bb ? ` data-bb="${bb}"` : ""}${isHouse ? ` data-fb="${node.fb.map(bbA).join(";")}"` : ""}>${d.svg}${extra}</g>`;
    if (node.id === "doorstep") low += g; else things += g;
  }
  /* weather over everything: rain streaks and a wet sheen; snow flakes in winter */
  let weather = "";
  const B = R.B, pad = 0.25 * S;
  const vb = [B.x0 - pad, B.y0 - pad - 1.6 * S, B.x1 - B.x0 + 2 * pad, B.y1 - B.y0 + 2 * pad + 1.6 * S].map((v) => Math.round(v));
  if (season === "rain") {
    let st = "";
    for (let i = 0; i < 320; i++) { const x = vb[0] + hash(i * 1.37) * vb[2], y = vb[1] + hash(i * 2.71) * vb[3], l = (0.35 + hash(i * 5.1) * 0.35) * S; st += `M${n(x)} ${n(y)}l${n(-l * 0.22)} ${n(l)}`; }
    weather += `<g class="rain" mask="url(#${pre}rmask)"><path d="${st}" stroke="var(--sx-rain)" stroke-width="${n(0.035 * S)}" stroke-linecap="round" opacity=".75"/></g>`;
    // puddles on the path and the wet sheen along it
    let pud = "";
    for (const [x, y, r] of [[6.4, 1.3, 0.34], [7.9, 1.05, 0.26], [8.9, 1.35, 0.3]]) pud += `<ellipse transform="matrix(${mF.join(" ")})" cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.62}" fill="var(--vb-water)" stroke="var(--vb-water-lo)" stroke-width=".02"/><ellipse transform="matrix(${mF.join(" ")})" cx="${x - r * 0.25}" cy="${y - r * 0.18}" rx="${r * 0.45}" ry="${r * 0.12}" fill="var(--sx-sheen)"/>`;
    flats.push(pud);
  }
  if (season === "winter") {
    let fl = ""; for (let i = 0; i < 70; i++) { const x = vb[0] + hash(i * 3.7) * vb[2], y = vb[1] + hash(i * 6.1) * vb[3] * 0.85; fl += `<circle cx="${n(x)}" cy="${n(y)}" r="${n((0.03 + hash(i) * 0.03) * S)}"/>`; }
    weather += `<g class="snowfall" mask="url(#${pre}rmask)" fill="var(--vb-snow-hi)" stroke="var(--vb-line)" stroke-width=".5">${fl}</g>`;
  }
  const smoke = N.smoke(chimTop[0], chimTop[1] - 2, 1.3, VIEW, { S, seed: 3, puffs: 5, noShadow: true });
  const flagSvg = flagAt(flag[0], flag[1], S);
  const body = `<defs>${defs.join("")}</defs><g class="l-ground">${gd.svg}</g><g class="l-flat">${fallen}${flats.join("")}</g><g class="l-pools">${pools}</g><g class="l-shadows">${mergeShadows([shadows])}</g>`
    + `<g class="l-low">${low}</g><g class="l-things">${things}</g><g class="smoke" data-at="${n(chimTop[0])} ${n(chimTop[1])}">${smoke.body}</g><g class="flag" data-at="${n(flag[0])} ${n(flag[1])}"><g id="flagG">${flagSvg}</g></g><g class="l-weather">${weather}</g>`;
  defs.push(RIM_DEFS.replace('id="mrim"', 'id="yrim"'));
  return { doorFrames: door3.frames, body: body.replace(/<defs>[^]*?<\/defs>/, `<defs>${defs.join("")}</defs>`), vb, nav: o.nav, feeder: o.feeder, porchSwitch: o.porchSwitch, pole: o.pole, garden: o.garden, flagTop: flag };
}
/* rain on the roof: a wet sheen in long diagonal glints over every roof slope that faces up */
function wet(R, house, pre, defs) {
  const w = Math.round(R.S * 0.7);
  defs.push(`<pattern id="${pre}wet" width="${w}" height="${w}" patternUnits="userSpaceOnUse" patternTransform="rotate(-28)"><rect width="${w}" height="${Math.max(1.5, w * 0.08)}" style="fill:var(--sx-wet)" fill-opacity=".42"/><rect y="${w * 0.5}" width="${w * 0.6}" height="${Math.max(1, w * 0.04)}" style="fill:var(--sx-wet)" fill-opacity=".3"/></pattern>`);
  let d = "";
  for (const s of leaves([house])) for (const p of s.polys || []) { const l = Math.hypot(...p.n), z = p.n[2] / l; if (z > 0.2 && z < 0.99 && (p.n[0] + p.n[1] + p.n[2]) > 0) d += R.wpath(p.pts); }
  return `<path class="wet" d="${d}" fill="url(#${pre}wet)"/>`;
}
/* the flag: the red of the bandana, two tones, flying to the right of the pole top */
export function flagAt(x, y, S, ph = 0) {
  const L = 0.95 * S, H = 0.55 * S, w = (t) => Math.sin(t * 3.2 + ph) * 0.07 * S * t;
  const top = [], bot = [];
  for (let i = 0; i <= 8; i++) { const t = i / 8; top.push([x + L * t, y - H + w(t) + t * 0.06 * S]); bot.push([x + L * t * 0.97, y + w(t) + t * 0.02 * S]); }
  const d = `M${[...top, ...bot.reverse()].map((p) => p.map((v) => v.toFixed(1)).join(" ")).join("L")}Z`;
  const band = `M${top.slice(0, 9).map((p) => [p[0], p[1] + H * 0.36].map((v) => v.toFixed(1)).join(" ")).join("L")}`;
  return `<path class="flag-cloth" d="${d}" fill="var(--sx-flag)" stroke="var(--sx-edge)" stroke-width="${(0.04 * S).toFixed(1)}" stroke-linejoin="round"/><path class="flag-band" d="${band}" fill="none" stroke="var(--sx-flag-lo)" stroke-width="${(0.09 * S).toFixed(1)}"/>`;
}

/* the front door as six leaf frames (shut, then every 18 degrees to open), each in a group df0 to df5 that the page shows one at a time
   (the class dr-N on the svg). The open leaf stands inside the house, so the frames are clipped to the doorway's opening. A door thing
   placed at the Door (outside-things.mjs) is drawn in the frames in the plain leaf's place. */
function doorFrames(R, defs, pre, thing) {
  const D = DOORS.find((d) => d.id === "in"), pj = R.pj, q = [[D.x1, D.y0 + 0.1, 2.07], [D.x1, D.y1 - 0.1, 2.07], [D.x1, D.y1 - 0.1, 0.03], [D.x1, D.y0 + 0.1, 0.03]].map(([x, y, z]) => pj(x, y, z));
  defs.push(`<clipPath id="${pre}dc"><path d="M${q.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}Z"/></clipPath>`);
  return { holder: `<g class="dfs" clip-path="url(#${pre}dc)"></g>`, frames: [0, 18, 36, 54, 72, 90].map((t, i) => `<g class="df df${i}">${hqDraw(R, thing ? thing.leafAt(t) : doorLeaf(D, t), {}).svg}</g>`) };
}
export const YARD_CSS = [0, 1, 2, 3, 4, 5].map((i) => `.sx:not(.dr-${i}) .df${i}`).join(",") + "{display:none}" + [".sx:not(.s-deck) .on-deck,.sx.s-deck .off-deck", ".sx:not(.s-cellar) .on-cellar,.sx.s-cellar .off-cellar"].map((q) => q + "{display:none}").join("");
/* the garden bed's soil, darkened after watering (the page raises .wetbed's opacity) */
function wetBed(R, b) {
  const z = 0.27, pj = R.pj, pts = [[b[0] + 0.08, b[1] + 0.08], [b[3] - 0.08, b[1] + 0.08], [b[3] - 0.08, b[4] - 0.08], [b[0] + 0.08, b[4] - 0.08]].map(([x, y]) => pj(x, y, z));
  return `<path class="wetbed" d="M${pts.map((p) => p.map((v) => Math.round(v * 10) / 10).join(" ")).join("L")}Z" fill="var(--vb-deep)" opacity="0"/>`;
}
