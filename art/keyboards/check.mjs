/* The keyboards' checks (art/STANDARD.md, section 8), run by
   node art/check.mjs keyboards:

     corners   every key of every form, in every layout and case shape,
               inside the case outline (its corner curves and the G's
               included) by a pixel at least, at every size it is shown:
               the desk at 320 and 800 px, the slung board, the rack, the
               showcase, the Depot card, the results card, and the live
               keyboard and the Stats key map at 360 and 720 px
     legends   every keycap set's and partner board's legends 3:1 on
               their caps, a maker's plate 3:1, and every legend of the
               eight layouts drawable from the site's type
     fingers   each finger's color 3:1 against the ring that holds it, in
               both themes
     desk      every form at every step of Quarters (the crate desks of steps
               1 and 2 too), at 320 and 800 px: the keyboard, its cable and
               its wrist rest in their own place, never over the book, the
               lamp or the desk's other things
     hands     on every layout and keyboard shape, each fingertip on its
               home key, and every letter's reach a stretch the finger
               can make (between half and 2.7 times its length, the bottom row drawn back along the hand; the longest, across a split board's gap)
     budgets   the desk's board 24 KB (detailed; the room with it under its 96 KB), a Depot
               card, the showcase and a figure with its board slung 24 KB,
               the live keyboard 56 KB (every key, each a group for motion), the rack 48 KB, a pair of hands 12 KB
     edge      the whole figure with a board slung on its back, 3:1 against
               the page and a card
     partners  each example definition sound by the schema's rules, and a
               broken one refused */

import { readFileSync, readdirSync } from "node:fs";
import { FORM_IDS, LAYOUTS, capsFor, caseBox, capRects, insideCase, colorsOf, textPath, rowBars, snapRects } from "./kit.mjs";
import { desk, live, liveCaps, liveWithHands, showcase, slung, rack, results, depotCard, DESK } from "./views.mjs";
import { HAND_IDS, FINGER_COLORS, HAND_ITEMS, HOME, handGeometry, reachOf } from "./hands.mjs";
import { validate, normalize } from "./build.mjs";
import { figure } from "../slots/figures.mjs";
import { COLORWAYS, CW_ALL, GROUNDS, theme, contrast } from "../tokens.mjs";

const PARTNERS = readdirSync(new URL("./partners/", import.meta.url)).filter((n) => n.endsWith(".json")).map((n) => JSON.parse(readFileSync(new URL(`./partners/${n}`, import.meta.url), "utf8")));
export const SIZES = (form) => {
  const { W } = capsFor(form, "qwerty"), wide = W + 0.84;
  const deskU = Math.min(DESK.unit, 73 / (wide + 0.36)), crateU = Math.min(DESK.unit, 54 / (wide + 0.36));
  return [["desk 320", deskU * 0.8], ["desk 800", deskU * 2], ["desk 2400", deskU * 6], ["crate 320", crateU * 0.8], ["crate 800", crateU * 2], ["slung 96", (44 / wide) * 1], ["slung 256", (44 / wide) * 2.67], ["rack", Math.min(13, 148 / wide)], ["showcase", Math.min(16, 234 / wide)], ["Depot card", 292 / wide]];
};

/* The rects as drawn at a pitch: rows under 3 px, whole pixels to 6. */
export function drawnRects(form, layout, u, shape, CAPS = null) {
  const { W, H } = CAPS || capsFor(form, layout), B = caseBox(form, W, H, u, shape), R = capRects(form, layout, u, B, CAPS);
  if (u < 3) return { B, rects: rowBars(R, u, B) };
  if (u < 6) return { B, rects: snapRects(R, u, B) };
  return { B, rects: R.map((r) => ({ x: r.px, y: r.py, w: r.pw, h: r.ph, rad: r.rad })) };
}
/* A rect, its corners' arcs sampled, inside the case by m. */
const rectIn = (k, B, m) => [[k.x + k.rad, k.y + k.rad, 180, 270], [k.x + k.w - k.rad, k.y + k.rad, 270, 360], [k.x + k.w - k.rad, k.y + k.h - k.rad, 0, 90], [k.x + k.rad, k.y + k.h - k.rad, 90, 180]]
  .every(([cx, cy, a0, a1]) => [0, 0.25, 0.5, 0.75, 1].every((t) => { const a = ((a0 + (a1 - a0) * t) * Math.PI) / 180; return insideCase(cx + k.rad * Math.cos(a), cy + k.rad * Math.sin(a), B, m); }));

export async function runKeyboardChecks(page, { edgeContrast } = {}) {
  const QK = await import("../quarters/kit.mjs"); await QK.loadMark();
  const { room: ROOM } = await import("../quarters/room.mjs");
  const out = { corners: [], legends: [], fingers: [], budgets: [], edges: [], partners: [], glyphs: [] };
  // ---- corners ----
  for (const form of FORM_IDS) for (const [, layout] of LAYOUTS.map(([id]) => [0, id])) for (const shape of ["rounded", "slab", "g"]) for (const [where, u] of SIZES(form)) {
    const { B, rects } = drawnRects(form, layout, u, shape), m = 1;
    const bad = rects.filter((k) => !rectIn(k, B, m)).length;
    out.corners.push({ form, layout, shape, where, u: Math.round(u * 100) / 100, keys: rects.length, outside: bad, pass: bad === 0 && rects.length > 0 });
  }
  for (const layout of LAYOUTS.map(([id]) => id)) for (const shape of ["staggered", "split", "matrix"]) for (const keys of ["letters", "numbers", "full"]) for (const width of [360, 640, 720, 420]) {
    const L = liveCaps(layout, { shape, keys }), u = (width - 2) / (L.W + 0.84);
    const { B, rects } = drawnRects("live", layout, u, "rounded", L);
    const bad = rects.filter((k) => !rectIn(k, B, 1)).length;
    out.corners.push({ form: `live ${shape} ${keys}`, layout, shape: "rounded", where: `live ${width}`, u: Math.round(u * 100) / 100, keys: rects.length, outside: bad, pass: bad === 0 });
  }
  // ---- legends ----
  const defs = [...CW_ALL.filter((c) => c !== "ink").map((c) => ({ id: c, keycaps: { colorway: c } })), ...PARTNERS.map(normalize)];
  for (const d of defs) for (const th of ["light", "dark"]) {
    const C = colorsOf(d, th);
    for (const kind of ["a", "m", "x", "s"]) { const r = contrast(C.legend[kind], C[kind][1]); out.legends.push({ def: d.id, th, what: `legend on ${kind}`, ratio: r, pass: r >= 3 }); }
    // a row's or a key's own color: the drawing picks near black or near white, whichever reads
    for (const c of [...Object.values(C.rows), ...Object.values(C.keys)]) { const r = Math.max(contrast("#161616", c), contrast("#FAFAF7", c)); out.legends.push({ def: d.id, th, what: `legend on ${c}`, ratio: r, pass: r >= 3 }); }
    if (d.plate) { const r = contrast(d.plate.ink || "#3B2C05", d.plate.color || "#CFA032"); out.legends.push({ def: d.id, th, what: "maker's plate", ratio: r, pass: r >= 3 }); }
  }
  const { ALL_REGISTRY } = await import("../../src/assets/js/engine/layout-registry.js");
  for (const [id] of LAYOUTS) {
    if (id === "blank") continue;
    const missing = capsFor("full", id).caps.filter((c) => c.legend && !c.sym && !textPath(c.legend, 0, 0, 10)).map((c) => c.legend);
    out.glyphs.push({ layout: id, missing, pass: !missing.length });
    void ALL_REGISTRY;
  }
  // ---- fingers ----
  for (const th of ["light", "dark"]) {
    const t = theme(th);
    for (const [f, col] of Object.entries(FINGER_COLORS)) { const ring = contrast(col, t.ink) >= contrast(col, t.paper) ? t.ink : t.paper, r = contrast(col, ring); out.fingers.push({ finger: f, th, ratio: r, pass: r >= 3 }); }
  }
  // ---- budgets ----
  const B = (what, svg, max) => out.budgets.push({ what, bytes: svg.length, max, pass: svg.length <= max });
  const showDefs = [{ id: "ink", form: "60", keycaps: { colorway: null } }, { id: "walnut", form: "60", keycaps: { colorway: "retro" }, case: { material: "walnut", shape: "g" }, artisan: { shape: "gorilla" }, plate: { text: "GuerillaType" } }, { id: "full", form: "full", keycaps: { colorway: "navy" }, case: { material: "graphite" } }, ...PARTNERS.map(normalize)];
  for (const d of showDefs) for (const th of ["light", "dark"]) {
    B(`desk ${d.id} ${th} 800`, desk(d, { th, roomPx: 800 }).svg, 24576);
    B(`room with ${d.id} ${th}`, ROOM({ keyboard: (box) => desk(d, { th, roomPx: 800, box }).svg }), 98304);
    B(`Depot card ${d.id} ${th}`, depotCard(d, { th }), 24576);
    B(`showcase ${d.id} ${th}`, showcase(d, { th }).svg, 24576);
    B(`figure, slung ${d.id} ${th} 256`, figure("gorilla", th, 256, { slung: slung(d) }), 24576);
    B(`live ${d.id} ${th} 720`, live(d, { th, width: 720 }).svg, 57344);
  }
  B("rack of six", rack(showDefs.concat(showDefs).slice(0, 6), { th: "light" }).svg, 49152);
  const kbDef = showDefs[1];
  for (const who of HAND_IDS) B(`hands ${who}`, liveWithHands(kbDef, { who, th: "light" }).hands, 12288);
  for (const item of Object.keys(HAND_ITEMS)) B(`hands with ${item}`, liveWithHands(kbDef, { who: "gorilla", th: "dark", items: [item] }).hands, 12288);
  // ---- the hands rest on the home row, and every finger can reach its keys ----
  out.hands = [];
  const { handTarget } = await import("../../src/assets/js/viz/hand-guide.js");
  for (const [layout] of LAYOUTS) for (const shape of ["staggered", "split", "matrix"]) for (const who of HAND_IDS) {
    const k = live(kbDef, { th: "light", width: 720, layout, look: { shape, keys: "full" }, groups: false }), u = (720 - 2) / (liveCaps(layout, { shape, keys: "full" }).W + 0.84);
    const fails = [];
    for (const side of ["L", "R"]) {
      const G = handGeometry(k.rects, u, who, side);
      if (!G) { fails.push(`${side}: no home row`); continue; }
      for (const g of G.fingers) { const r = k.rects.find((q) => q.code === HOME[g.id]); if (!(g.T[0] > r.px && g.T[0] < r.px + r.pw && g.T[1] > r.py && g.T[1] < r.py + r.ph)) fails.push(`${g.id} off its home key`); }
    }
    // each letter of the alphabet the layout types: the reach lands, its stretch between half and 2.7 times the finger
    if (layout !== "blank") for (const ch of "abcdefghijklmnopqrstuvwxyz,.;") {
      const tg = handTarget(ch, layout);
      if (!tg || tg.finger.endsWith("thumb")) continue;
      const G = handGeometry(k.rects, u, who, tg.finger[0]); if (!G) continue;
      const g = G.fingers.find((q) => q.id === tg.finger), r = reachOf(g, tg.dx, tg.dy, u);
      if (!(r.scale > 0.45 && r.scale < 2.7)) fails.push(`${ch}: stretch ${r.scale}`);
    }
    out.hands.push({ layout, shape, who, fails, pass: !fails.length });
  }
  // ---- the figure with a board slung on its back: its edge ----
  if (edgeContrast) for (const d of showDefs.slice(0, 3)) for (const th of ["light", "dark"]) {
    const big = figure("gorilla", th, 256, { slung: slung(d) }).replace(/viewBox="0 0 96 96"/, 'viewBox="-4 -4 104 104"');
    const a = await edgeContrast(page, big, GROUNDS[th].page, 1, 128), b = await edgeContrast(page, big, GROUNDS[th].card, 1, 128);
    const e = Math.min(a.p02, b.p02);
    out.edges.push({ def: d.id, th, edge: e, pass: e >= 3 });
  }
  // ---- the desk: the keyboard in its own place, clear of the book, the lamp and the desk's things ----
  out.desk = [];
  const { DESK_LAYOUT } = await import("../quarters/room.mjs");
  const hit = (a, b) => a[0] < b[2] && a[2] > b[0] && a[1] < b[3] && a[3] > b[1];
  for (const form of FORM_IDS) for (const step of [1, 2, 3, 4, 5]) for (const px of [320, 800]) {
    const L = step <= 2 ? DESK_LAYOUT.crate : DESK_LAYOUT.desk, def = { form, keycaps: { colorway: "olive" }, rest: "walnut", cable: "red" };
    const k = desk(def, { th: "light", roomPx: px, box: L.keyboard });
    const others = step <= 2 ? { "book stack": L.stack, cup: L.cup, "desk item": L.item } : { book: L.book, lamp: L.lamp, "desk item": L.item };
    const fails = Object.entries(others).filter(([, b]) => hit(k.bbox, b)).map(([n]) => `overlaps the ${n}`);
    if (k.kbox[0] < L.keyboard.x0 - 0.5 || k.kbox[2] > L.keyboard.x1 + 0.5) fails.push("outside its place");
    out.desk.push({ form, step, px, box: k.bbox.map((v) => Math.round(v * 10) / 10), fails, pass: !fails.length });
  }
  // ---- partners ----
  for (const d of PARTNERS) { const v = validate(d); out.partners.push({ id: d.id, ok: v.ok, errors: v.errors, warnings: v.warnings, pass: v.ok }); }
  const broken = validate({ id: "Bad Id", name: "x", form: "huge", keycaps: { alphas: "red" }, grade: "rare", price: 999, artisan: { shape: "gorilla", svg: { asset: "a.svg", vetted: false } } });
  out.partners.push({ id: "a broken definition", ok: broken.ok, errors: broken.errors, pass: !broken.ok && broken.errors.length >= 5 });
  out.fails = [...out.corners, ...out.legends, ...out.fingers, ...out.budgets, ...out.edges, ...out.partners, ...out.glyphs, ...out.hands, ...out.desk].filter((x) => !x.pass);
  out.pass = !out.fails.length;
  return out;
}
