/* The yard's things (design batch D26): sixteen things for the yard's grid in three grades.

   The yard is a grid of cells (CELL = 0.9 of a floor square; outside-20-lib.mjs yardPad). Every thing takes whole cells
   (cols by rows) and is drawn inside them, in four turns (the camera's four views, or a turn of the thing on the grid).
   Standard: the sixteen plain things. Rare: finer materials and more of them (a cushion, brass, a tiered stand). Unique: a
   movement, a light or a state of its own, drawn as two frames (a fire pit with flames, a fountain, a wind spinner, a
   telescope that turns, a swing, a feeder where a bird arrives, a flag that waves, a mailbox with a letter), each a still
   frame that reads alone; with reduced motion only frame 0 shows.
   YARD holds the names and one line each, in the site's plain words. The things are built from the kit's solids and a few
   2D drawings (a bird, flames, water, a spinner) set in the scene as markers; a lamp's glass lights at night with a warm pool.
   Nothing here edits the kit. */

import { box, cyl, group, revolve, place } from "./kit.mjs";
import { scene, render as libRender, prism, lampGlow, leafOf, yardPad } from "./outside-20-lib.mjs";
import { lift } from "./hero.mjs";
import { LINE, V, tri, f1, smooth, ell, inkEl, fillEl, lineEl, dotEl, ball, leaf, shadowEls, newBox, bbOfEls } from "./draw2d.mjs";

export const CELL = 0.9, PAD = 0.05;
const TURNS = 4;

/* ---- the table: id, kind, grade, name, line, cells, frames, motion ---------------------------------------- */
const T = (id, kind, grade, name, line, cols, rows, extra = {}) => ({ id, kind, grade, name, line, cols, rows, frames: 1, ...extra });
export const YARD = [
  T("bench", "bench", "standard", "Garden bench", "A wooden seat with a slatted back, long enough for two.", 2, 1),
  T("picnic", "picnic", "standard", "Picnic table", "A table with a bench along each side.", 2, 2),
  T("firepit", "firepit", "standard", "Fire pit", "A ring of stones round a pile of logs, ready to light.", 1, 1),
  T("lamp", "lamp", "standard", "Lantern post", "An iron post with a lantern that lights when it gets dark.", 1, 1, { light: true }),
  T("hammock", "hammock", "standard", "Hammock", "Canvas slung between two posts, low enough to climb into.", 3, 1),
  T("birdbath", "birdbath", "standard", "Bird bath", "A shallow stone bowl on a post, filled with clean water.", 1, 1),
  T("feeder", "feeder", "standard", "Bird feeder", "A small wooden house for seed, with a bird on the tray.", 1, 1),
  T("mailbox", "mailbox", "standard", "Mailbox", "A box on a post with a flag you can raise or lower.", 1, 1, { frames: 2, motion: "The flag is down, then up with a letter showing." }),
  T("swing", "swing", "standard", "Swing", "A seat on two ropes from a frame of timber.", 2, 1),
  T("planter", "planter", "standard", "Flower planter", "A wooden box of flowers in bloom.", 1, 1),
  T("fence", "fence", "standard", "Fence and gate", "Three runs of picket fence, with a gate in the middle.", 3, 1),
  T("stones", "stones", "standard", "Stepping stones", "Flat stones to cross the grass without wearing it.", 1, 1),
  T("barrel", "barrel", "standard", "Rain barrel", "A wooden barrel under the roof's edge to catch the rain.", 1, 1),
  T("wheelbarrow", "wheelbarrow", "standard", "Wheelbarrow", "A tray on one wheel, with two handles to push.", 2, 1),
  T("scarecrow", "scarecrow", "standard", "Scarecrow", "A coat and a straw hat on a cross, keeping watch.", 1, 1),
  T("flagpole", "flagpole", "standard", "Flag pole", "A tall pole with a cloth flag near the top.", 1, 1),
  T("bench-rare", "bench", "rare", "Cushioned bench", "An iron frame, a deep seat and a blue cushion.", 2, 1),
  T("picnic-rare", "picnic", "rare", "Checked picnic table", "A red and cream cloth on the table, and a basket of bread.", 2, 2),
  T("lamp-rare", "lamp", "rare", "Brass lantern post", "A tall post with two brass lanterns on curled arms.", 1, 1, { light: true }),
  T("hammock-rare", "hammock", "rare", "Striped hammock", "A striped hammock with rope ends and a fringe.", 3, 1),
  T("birdbath-rare", "birdbath", "rare", "Stone bird bath", "A tiered stone bath with moss, and a leaf floating in it.", 1, 1),
  T("planter-rare", "planter", "rare", "Tiered planter", "Three pots of flowers stepped up on a wooden stand.", 1, 1),
  T("barrel-rare", "barrel", "rare", "Copper rain barrel", "A copper barrel with a brass tap and a lid.", 1, 1),
  T("scarecrow-rare", "scarecrow", "rare", "Patched scarecrow", "A patched coat, a flower in the hat and a crow on one arm.", 1, 1),
  T("fence-rare", "fence", "rare", "Iron fence and gate", "Black iron pickets, with a lantern on each end post.", 3, 1, { light: true }),
  T("mailbox-rare", "mailbox", "rare", "Painted mailbox", "A red mailbox with a brass number plate and a pot of flowers.", 1, 1, { frames: 2, motion: "The flag is down, then up with a letter showing." }),
  T("firepit-unique", "firepit", "unique", "Lit fire pit", "Flames in the ring, and a glow on the grass at night.", 1, 1, { frames: 2, light: true, motion: "The flames lean one way, then the other." }),
  T("fountain-unique", "fountain", "unique", "Fountain", "Two stone bowls and a jet of water that falls back into the pool.", 2, 2, { frames: 2, motion: "The water rises and falls." }),
  T("spinner-unique", "spinner", "unique", "Wind spinner", "Bright blades on a post, turning in any breeze.", 1, 1, { frames: 2, motion: "The blades turn a little." }),
  T("telescope-unique", "telescope", "unique", "Telescope", "A brass telescope on a tripod that turns to follow the sky.", 1, 1, { frames: 2, motion: "The tube swings round to a new part of the sky." }),
  T("swing-unique", "swing", "unique", "Rope swing", "A swing with a painted seat that sways back and forth.", 2, 1, { frames: 2, motion: "The seat swings forward, then back." }),
  T("feeder-unique", "feeder", "unique", "Busy bird feeder", "Two birds at the seed, one with its wings open.", 1, 1, { frames: 2, motion: "A bird lands, then settles." }),
  T("flagpole-unique", "flagpole", "unique", "Flying flag", "A flag that streams out and falls again in the wind.", 1, 1, { frames: 2, light: true, motion: "The flag streams out, then falls." }),
  T("mailbox-unique", "mailbox", "unique", "Mailbox with a lamp", "The flag lifts by itself when a letter comes, and a small lamp glows.", 1, 1, { frames: 2, light: true, motion: "The flag is down, then up." }),
];
export const byId = (id) => YARD.find((t) => t.id === id);

/* ---- 2D drawings: a bird, flames, water, a spinner (screen pixels from an anchor) ---------------------------- */
export function bird(ax, ay, k, sx, o = {}) {
  const els = [], B = newBox(), X = (u) => ax + u * k * sx, Y = (v) => ay + v * k, wing = o.wings;
  const add = (s) => els.push(s);
  add(`<path d="${smooth([[X(-3), Y(-3)], [X(-9), Y(-1)], [X(-10), Y(-3.4)], [X(-5), Y(-5)]], true)}" fill="${V("blue-lo")}" stroke="${LINE}" stroke-width=".7"/>`);
  add(lineEl(`M${f1(X(-1))} ${f1(Y(-1))}v${f1(1.6 * k)}M${f1(X(1.4))} ${f1(Y(-1))}v${f1(1.6 * k)}`, V("marigold-lo"), 0.9));
  add(ball(X(0), Y(-4.6), 4.4 * k, 3.4 * k, tri("blue"), { w: 0.8 }));
  add(fillEl(ell(X(1.6), Y(-3.2), 2.4 * k, 1.9 * k), V("cream")));
  add(wing ? inkEl(smooth([[X(-2), Y(-6)], [X(-6), Y(-13)], [X(-9), Y(-12)], [X(-5), Y(-5)]], true), V("blue"), 0.7) : inkEl(smooth([[X(-1), Y(-6.4)], [X(-6), Y(-5.4)], [X(-5), Y(-3.2)], [X(0), Y(-3.8)]], true), V("blue-lo"), 0.7));
  add(ball(X(3.2), Y(-8), 2.7 * k, 2.6 * k, tri("blue"), { w: 0.8 }));
  add(`<path d="M${f1(X(5.4))} ${f1(Y(-8.6))}l${f1(2.6 * k * sx)} ${f1(0.8 * k)}l${f1(-2.6 * k * sx)} ${f1(0.9 * k)}z" fill="${V("marigold")}" stroke="${LINE}" stroke-width=".6"/>`);
  add(dotEl([[X(4.2), Y(-8.7)]], V("lacquer"), 1.3));
  B.add(ax, ay, 2); B.add(X(-10), Y(-13), 2); B.add(X(8), Y(-8), 2);
  return { svg: els.join(""), bbox: bbOfEls(B, 2) };
}
export function flames(ax, ay, k, f, night) {
  const els = [], B = newBox(), lean = f ? 2.4 : -2.4, X = (u) => ax + u * k, Y = (v) => ay + v * k;
  const fl = (w, h, off, ln) => smooth([[X(off - w), Y(0)], [X(off - w * 1.1), Y(-h * 0.45)], [X(off - w * 0.2 + ln * 0.5), Y(-h * 0.72)], [X(off + ln), Y(-h)], [X(off + w * 0.4 + ln * 0.5), Y(-h * 0.66)], [X(off + w * 1.1), Y(-h * 0.35)], [X(off + w), Y(0)]], true);
  els.push(inkEl(fl(5.4, 17, 0, lean), V("red"), 0.9), fillEl(fl(3.8, 12, 0.3, lean * 0.8), V("pumpkin")), fillEl(fl(2.2, 7, 0.4, lean * 0.5), V("lit")));
  els.push(inkEl(fl(2.6, 9, -5, -lean * 0.6), V("pumpkin"), 0.7), fillEl(fl(1.4, 5, -5, -lean * 0.4), V("lit")));
  els.push(dotEl(f ? [[X(3), Y(-21)], [X(-4), Y(-19)]] : [[X(-2), Y(-22)], [X(4), Y(-18)]], V("lit"), 1.5 * k));
  if (night) els.push(`<path d="${ell(ax, ay - 8 * k, 14 * k, 11 * k)}" fill="var(--vb-lit)" fill-opacity=".12"/><path d="${ell(ax, ay - 6 * k, 8 * k, 6 * k)}" fill="var(--vb-lit)" fill-opacity=".14"/>`);
  B.add(ax, ay - 10 * k, 15 * k);
  return { svg: els.join(""), bbox: bbOfEls(B, 2) };
}
export function water(ax, ay, k, f, o = {}) {
  const els = [], B = newBox(), h = (o.h ?? 16) + (f ? 3 : 0), X = (u) => ax + u * k, Y = (v) => ay + v * k;
  const jet = (x1, y1, x2, y2, w) => `M${f1(X(0))} ${f1(Y(0))}Q${f1(X(x1))} ${f1(Y(y1))} ${f1(X(x2))} ${f1(Y(y2))}`;
  for (const s of [-1, 1]) { const d = jet(s * 6, -h * 1.2, s * 11, f ? 0 : -3); els.push(lineEl(d, V("water-lo"), 2.8 * k), lineEl(d, V("water-hi"), 1.4 * k)); }
  const mid = `M${f1(X(0))} ${f1(Y(0))}Q${f1(X(0.4))} ${f1(Y(-h * 1.1))} ${f1(X(0))} ${f1(Y(-h))}`;
  els.push(lineEl(mid, V("water-lo"), 3 * k), lineEl(mid, V("water-hi"), 1.6 * k), dotEl(f ? [[X(-3), Y(-h - 3)], [X(3), Y(-h - 1)], [X(8), Y(-5)]] : [[X(2), Y(-h - 4)], [X(-8), Y(-6)], [X(9), Y(-3)]], V("water-hi"), 1.8 * k));
  B.add(ax, ay - h * 0.6 * k, 12 * k);
  return { svg: els.join(""), bbox: bbOfEls(B, 2) };
}
export function spinnerDrawing(ax, ay, k, f) {
  const els = [], B = newBox(), cols = [tri("red"), tri("gold"), tri("blue"), tri("pine"), tri("pumpkin"), tri("rose")];
  const R = 11 * k;
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + f * 0.5, bx = ax + Math.cos(a) * 2 * k, by = ay + Math.sin(a) * 1 * k, tx = ax + Math.cos(a) * R, ty = ay + Math.sin(a) * R * 0.62 - (Math.sin(a) < 0 ? 3 * k : 0); if (Math.sin(a) < 0) els.push(leaf([bx, by], [tx, ty], 3.1 * k, cols[i], { w: 0.7, bend: 0.12 })); }
  els.push(ball(ax, ay, 2.2 * k, 2 * k, tri("brass"), { w: 0.7 }));
  for (let i = 0; i < 6; i++) { const a = (i / 6) * Math.PI * 2 + f * 0.5, bx = ax + Math.cos(a) * 2 * k, by = ay + Math.sin(a) * 1 * k, tx = ax + Math.cos(a) * R, ty = ay + Math.sin(a) * R * 0.62 - (Math.sin(a) < 0 ? 3 * k : 0); if (Math.sin(a) >= 0) els.push(leaf([bx, by], [tx, ty], 3.1 * k, cols[i], { w: 0.7, bend: -0.1 })); }
  B.add(ax, ay, R + 2);
  return { svg: els.join(""), bbox: bbOfEls(B, 2) };
}
export function blooms(ax, ay, k, seed, cols = ["rose", "marigold", "cream", "blue"]) {
  const els = [], B = newBox();
  for (let i = 0; i < 7; i++) { const dx = (i - 3) * 3.6, h = 5 + ((i * 7 + seed) % 5), col = cols[(i + seed) % cols.length]; els.push(lineEl(`M${f1(ax + dx * k * 0.8)} ${f1(ay)}L${f1(ax + dx * k)} ${f1(ay - h * k)}`, V("pine"), 1 * k)); els.push(ball(ax + dx * k, ay - h * k, 2.1 * k, 2 * k, tri(col), { w: 0.6, noHi: true })); B.add(ax + dx * k, ay - h * k, 3 * k); }
  for (let i = 0; i < 5; i++) els.push(leaf([ax + (i - 2) * 4 * k, ay], [ax + (i - 2) * 6 * k, ay - 5 * k], 1.5 * k, tri("leaf"), { w: 0.6, vein: false }));
  B.add(ax, ay, 8 * k);
  return { svg: els.join(""), bbox: bbOfEls(B, 2) };
}

/* ---- the builders. Each returns { solids, marks: [{ lx, ly, z, h, make(ctx, ax, ay) }], lamps } in the thing's own plan ----- */
const bx = (x, y, z, w, d, h, mat, id, o = {}) => box(x, y, z, w, d, h, mat, { id, ...o });
function B_bench(g) {
  const w = 1.6, d = 0.5, x0 = 0.1, y0 = 0.2, rare = g === "rare", s = [];
  const leg = rare ? "iron" : "woodDark";
  for (const [x, y] of [[x0 + 0.04, y0 + 0.04], [x0 + w - 0.1, y0 + 0.04], [x0 + 0.04, y0 + d - 0.1], [x0 + w - 0.1, y0 + d - 0.1]]) s.push(bx(x, y, 0, 0.06, 0.06, 0.3, leg, `l${x}${y}`));
  for (let i = 0; i < 4; i++) s.push(bx(x0, y0 + i * 0.125, 0.3, w, 0.11, 0.05, "wood", `s${i}`));
  for (let i = 0; i < 3; i++) s.push(bx(x0, y0 + 0.02, 0.5 + i * 0.13, w, 0.05, 0.09, "wood", `b${i}`));
  for (const x of [x0 + 0.04, x0 + w - 0.1]) s.push(bx(x, y0 + 0.02, 0.3, 0.06, 0.05, 0.62, leg, `bp${x}`));
  if (rare) { s.push(bx(x0 + 0.1, y0 + 0.1, 0.35, w - 0.2, d - 0.18, 0.09, "blue", "cush"), bx(x0 + 0.1, y0 + 0.06, 0.44, w - 0.2, 0.07, 0.3, "blue", "back"));
    for (const x of [x0 - 0.01, x0 + w - 0.07]) s.push(bx(x, y0 + 0.04, 0.5, 0.08, d - 0.06, 0.05, "iron", `arm${x}`), bx(x, y0 + 0.04, 0.3, 0.08, 0.05, 0.2, "iron", `ar${x}`)); }
  return { solids: s };
}
function B_picnic(g) {
  const rare = g === "rare", s = [];
  s.push(bx(0.1, 0.5, 0.52, 1.6, 0.8, 0.06, "wood", "top", { boards: 0.267, lineMat: "wood" }));
  for (const y of [0.0, 1.3]) s.push(bx(0.1, y, 0.28, 1.6, 0.28, 0.05, "wood", `bn${y}`, { boards: 0.4, lineMat: "wood" }));
  for (const x of [0.4, 1.4]) { s.push(bx(x, 0.52, 0, 0.07, 0.76, 0.52, "woodDark", `lg${x}`), bx(x - 0.02, 0.04, 0.0, 0.07, 0.2, 0.28, "woodDark", `fa${x}`), bx(x - 0.02, 1.36, 0.0, 0.07, 0.2, 0.28, "woodDark", `fb${x}`)); }
  s.push(bx(0.3, 0.4, 0.26, 1.2, 0.05, 0.05, "woodDark", "brace"));
  if (rare) { s.push(bx(0.2, 0.55, 0.58, 1.4, 0.7, 0.012, "cream", "cloth"));
    for (let i = 0; i < 7; i++) s.push(bx(0.2 + i * 0.2, 0.55, 0.592, 0.1, 0.7, 0.004, "red", `ck${i}`, { shadow: false }));
    for (let j = 0; j < 4; j++) s.push(bx(0.2, 0.55 + j * 0.2 + 0.1, 0.596, 1.4, 0.1, 0.004, "red", `cj${j}`, { shadow: false }));
    s.push(bx(0.5, 0.75, 0.592, 0.34, 0.26, 0.14, "rope", "bask"), bx(0.5, 0.75, 0.73, 0.34, 0.03, 0.03, "rope", "bskr"), bx(1.1, 0.8, 0.592, 0.3, 0.14, 0.09, "straw", "loaf")); }
  return { solids: s };
}
function B_firepit(g, fr) {
  const s = [], N = 9, uniq = g === "unique";
  for (let i = 0; i < N; i++) { const a = (i / N) * Math.PI * 2 + 0.2, x = 0.45 + Math.cos(a) * 0.3, y = 0.45 + Math.sin(a) * 0.3; s.push(bx(x - 0.07, y - 0.06, 0, 0.14, 0.12, 0.09 + (i % 3) * 0.02, "stone", `st${i}`)); }
  s.push(bx(0.3, 0.3, 0.0, 0.3, 0.3, 0.05, "hole", "ash"), bx(0.2, 0.52, 0.05, 0.5, 0.07, 0.07, "woodDark", "lg1"), bx(0.42, 0.18, 0.05, 0.07, 0.5, 0.07, "woodDark", "lg2"));
  const marks = [];
  if (uniq) marks.push({ lx: 0.45, ly: 0.45, z: 0.1, h: 0.5, make: (c, ax, ay) => flames(ax, ay, c.S / 32 * 1.1, fr, c.night) });
  return { solids: s, marks, lamps: uniq ? [{ lx: 0.45, ly: 0.45, z: 0.3, pool: 1.5 }] : [] };
}
function B_lamp(g, fr, night) {
  const rare = g === "rare", gl = night ? "lit" : "glass", s = [], lamps = [];
  s.push(bx(0.4, 0.4, 0, 0.1, 0.1, 0.1, "stone", "foot"), bx(0.44, 0.44, 0.1, 0.02 * 2, 0.02 * 2, rare ? 1.5 : 1.15, "iron", "post"));
  const lan = (x, y, z, id) => { s.push(bx(x - 0.1, y - 0.1, z, 0.2, 0.2, 0.05, "iron", id + "f"), bx(x - 0.07, y - 0.07, z + 0.05, 0.14, 0.14, 0.24, gl, id + "g"), bx(x - 0.11, y - 0.11, z + 0.29, 0.22, 0.22, 0.05, rare ? "brass" : "iron", id + "c"), bx(x - 0.05, y - 0.05, z + 0.34, 0.1, 0.1, 0.05, rare ? "brass" : "iron", id + "t")); lamps.push({ lx: x, ly: y, z: z + 0.17, pool: 1.5 }); };
  if (rare) { s.push(bx(0.2, 0.46, 1.3, 0.55, 0.04, 0.04, "brass", "arm"), bx(0.2, 0.46, 1.24, 0.04, 0.04, 0.1, "brass", "dl"), bx(0.71, 0.46, 1.24, 0.04, 0.04, 0.1, "brass", "dr")); lan(0.22, 0.48, 0.96, "la"); lan(0.73, 0.48, 0.96, "lb"); s.push(bx(0.4, 0.4, 1.5, 0.14, 0.14, 0.06, "brass", "fin")); }
  else lan(0.48, 0.48, 1.15, "l");
  return { solids: s, lamps };
}
function B_hammock(g, fr) {
  const rare = g === "rare", s = [], L = 2.7;
  for (const x of [0.12, L - 0.2]) s.push(bx(x, 0.4, 0, 0.1, 0.1, 1.1, "wood", `p${x}`), bx(x - 0.04, 0.36, 0, 0.18, 0.18, 0.06, "stone", `pf${x}`));
  const sag = (u) => 0.32 + 0.35 * (1 - Math.pow(2 * u - 1, 2)) * -1 + 0.33, N = 8, top = [], bot = [];
  const zAt = (u) => 1.0 - 0.52 * (1 - Math.pow(2 * u - 1, 2));
  for (let i = 0; i <= N; i++) { const u = i / N, x = 0.22 + u * (L - 0.5); top.push([x, zAt(u) + 0.02]); }
  for (let i = N; i >= 0; i--) { const u = i / N, x = 0.22 + u * (L - 0.5); bot.push([x, zAt(u) - 0.05]); }
  void sag;
  s.push(prism("y", [...top, ...bot], 0.32, 0.36, rare ? "cream" : "canvas", { id: "cloth" }));
  if (rare) for (let i = 0; i < 4; i++) { const u = (i + 0.5) / 4, x0 = 0.22 + u * (L - 0.5) - 0.12; s.push(prism("y", [[x0, zAt(u) + 0.03], [x0 + 0.1, zAt(u + 0.05) + 0.03], [x0 + 0.1, zAt(u + 0.05) + 0.015], [x0, zAt(u) + 0.015]], 0.32, 0.36, i % 2 ? "red" : "blue", { id: "st" + i })); }
  const sw = fr ? 0.04 : 0;
  s.push(bx(0.22, 0.47, 0.98 + sw, 0.14, 0.03, 0.03, "rope", "r1"), bx(L - 0.36, 0.47, 0.98, 0.14, 0.03, 0.03, "rope", "r2"));
  return { solids: s };
}
function B_birdbath(g) {
  const rare = g === "rare", s = [];
  s.push(revolve(0.45, 0.45, 0, [[0.1, 0.55], [0.13, 0.5], [0.2, 0.05], [0.26, 0.0]], "stone", { n: 10, id: "ped" }));
  s.push(revolve(0.45, 0.45, 0.5, [[0.0, 0.1], [0.34, 0.1], [0.34, 0.07], [0.12, 0.0]], "stone", { n: 12, id: "bowl" }));
  s.push(revolve(0.45, 0.45, 0.6, [[0.0, 0.025], [0.28, 0.025]], "water", { n: 12, id: "wat" }));
  if (rare) { s.push(revolve(0.45, 0.45, 0, [[0.34, 0.1], [0.4, 0.06], [0.42, 0.0]], "stone", { n: 10, id: "tier" })); s.push(bx(0.5, 0.42, 0.62, 0.1, 0.06, 0.01, "leaf", "leaf")); s.push(bx(0.38, 0.5, 0.0, 0.1, 0.07, 0.07, "moss", "moss1"), bx(0.55, 0.32, 0.0, 0.08, 0.08, 0.06, "moss", "moss2")); }
  return { solids: s, marks: rare ? [{ lx: 0.45, ly: 0.45, z: 0.62, h: 0.2, make: (c, ax, ay) => bird(ax - 4 * c.S / 32 * c.sx, ay + 1, c.S / 32 * 0.8, c.sx) }] : [] };
}
function B_feeder(g, fr) {
  const uniq = g === "unique", s = [];
  s.push(bx(0.42, 0.42, 0, 0.08, 0.08, 1.0, "woodDark", "post"), bx(0.3, 0.3, 0.0, 0.3, 0.3, 0.05, "stone", "foot"));
  s.push(bx(0.28, 0.28, 0.98, 0.34 + 0.16, 0.34 + 0.16, 0.04, "wood", "tray"));
  s.push(bx(0.34, 0.34, 1.02, 0.32, 0.32, 0.26, "wood", "house", { boards: 0.08, lineMat: "wood" }), bx(0.43, 0.67, 1.1, 0.14, 0.01, 0.12, "hole", "door"));
  s.push(bx(0.28, 0.28, 1.28, 0.44, 0.44, 0.05, "clay", "roof1"), bx(0.34, 0.34, 1.33, 0.32, 0.32, 0.05, "clay", "roof2"), bx(0.4, 0.4, 1.38, 0.2, 0.2, 0.05, "clay", "roof3"));
  s.push(bx(0.34, 0.34, 1.02, 0.01, 0.01, 0.01, "straw", "seedx", { shadow: false }));
  const marks = [{ lx: 0.52, ly: 0.58, z: 1.02, h: 0.2, make: (c, ax, ay) => bird(ax - 2 * c.sx, ay, c.S / 32 * 0.9, c.sx, { wings: uniq && fr }) }];
  if (uniq) marks.push({ lx: 0.36, ly: 0.52, z: 1.02, h: 0.2, make: (c, ax, ay) => bird(ax, ay, c.S / 32 * 0.8, -c.sx) });
  return { solids: s, marks };
}
function B_mailbox(g, fr, night) {
  const rare = g === "rare", uniq = g === "unique", s = [], body = rare ? "red" : uniq ? "brass" : "steel";
  s.push(bx(0.41, 0.41, 0, 0.08, 0.08, 0.95, "wood", "post"), bx(0.3, 0.3, 0.0, 0.3, 0.3, 0.05, "stone", "foot"));
  s.push(bx(0.33, 0.28, 0.95, 0.24, 0.5, 0.2, body, "box"), bx(0.35, 0.28, 1.15, 0.2, 0.5, 0.03, body, "boxt"));
  s.push(bx(0.33, 0.78, 0.97, 0.24, 0.02, 0.16, "iron", "door"));
  const fx = 0.57;
  if (fr) s.push(bx(fx, 0.42, 0.97, 0.02, 0.04, 0.34, "red", "flagpost"), bx(fx, 0.34, 1.2, 0.02, 0.14, 0.1, "red", "flag"), bx(0.4, 0.74, 1.04, 0.1, 0.06, 0.03, "cream", "letter"));
  else s.push(bx(fx, 0.42, 0.97, 0.02, 0.04, 0.05, "red", "flagpost"), bx(fx, 0.38, 1.0, 0.02, 0.1, 0.03, "red", "flag"));
  const lamps = [];
  if (rare) { s.push(bx(0.4, 0.8, 0.98, 0.1, 0.01, 0.06, "brass", "plate"), bx(0.62, 0.62, 0, 0.2, 0.2, 0.16, "clay", "pot"), bx(0.64, 0.64, 0.16, 0.16, 0.16, 0.14, "leaf", "plant"), bx(0.68, 0.68, 0.3, 0.06, 0.06, 0.06, "rose", "fl")); }
  if (uniq) { const gl = night ? "lit" : "glass"; s.push(bx(0.2, 0.36, 0.95, 0.08, 0.08, 0.04, "iron", "arm"), bx(0.16, 0.34, 0.99, 0.12, 0.12, 0.14, gl, "lamp"), bx(0.15, 0.33, 1.13, 0.14, 0.14, 0.03, "iron", "lcap")); lamps.push({ lx: 0.22, ly: 0.4, z: 1.05, pool: 1.2 }); }
  return { solids: s, lamps };
}
function B_swing(g, fr) {
  const uniq = g === "unique", s = [];
  for (const x of [0.15, 1.55]) s.push(bx(x, 0.28, 0, 0.1, 0.1, 1.75, "wood", `a${x}`), bx(x, 0.5, 0, 0.1, 0.1, 1.75, "wood", `b${x}`), bx(x - 0.04, 0.24, 0, 0.18, 0.5, 0.05, "stone", `f${x}`));
  s.push(bx(0.1, 0.34, 1.7, 1.6, 0.2, 0.1, "woodDark", "beam"));
  const sw = fr ? 0.22 : 0, lz = 0.45 + (fr ? 0.04 : 0);
  for (const x of [0.5, 1.2]) s.push(prism("x", [[0.42, 1.7], [0.45, 1.7], [0.45 + sw, lz + 0.05], [0.42 + sw, lz + 0.05]], x, 0.025, "rope", { id: `rp${x}` }));
  s.push(bx(0.44, 0.36 + sw, lz, 0.82, 0.14, 0.05, uniq ? "red" : "wood", "seat"));
  return { solids: s };
}
function B_planter(g) {
  const rare = g === "rare", s = [], marks = [];
  if (!rare) { s.push(bx(0.15, 0.3, 0, 0.6, 0.3, 0.3, "wood", "box", { courses: [0.15] }), bx(0.18, 0.33, 0.28, 0.54, 0.24, 0.02, "leather", "soil")); marks.push({ lx: 0.45, ly: 0.45, z: 0.3, h: 0.3, make: (c, ax, ay) => blooms(ax, ay, c.S / 32, 1) }); }
  else {
    s.push(bx(0.1, 0.35, 0, 0.7, 0.2, 0.1, "woodDark", "base"), bx(0.2, 0.37, 0.1, 0.5, 0.16, 0.12, "woodDark", "mid"), bx(0.3, 0.38, 0.22, 0.3, 0.14, 0.12, "woodDark", "top"));
    for (const [x, z, i] of [[0.12, 0.1, 0], [0.4, 0.22, 1], [0.62, 0.34, 2]]) s.push(bx(x, 0.4 - 0.02, z, 0.16, 0.16, 0.12, "clay", `pot${i}`));
    for (const [lx, z, sd] of [[0.2, 0.22, 2], [0.48, 0.34, 3], [0.7, 0.46, 4]]) marks.push({ lx, ly: 0.48, z, h: 0.3, make: (c, ax, ay) => blooms(ax, ay, c.S / 32 * 0.55, sd) });
  }
  return { solids: s, marks };
}
function B_fence(g) {
  const rare = g === "rare", s = [], L = 2.7, mat = rare ? "iron" : "cream", gm = rare ? "iron" : "wood", lamps = [];
  const run = (x0, x1, id, m) => { const n = Math.round((x1 - x0) / 0.15); s.push(bx(x0, 0.42, 0.18, x1 - x0, 0.04, 0.07, m, `r1${id}`), bx(x0, 0.42, 0.5, x1 - x0, 0.04, 0.07, m, `r2${id}`)); for (let i = 0; i <= n; i++) { const x = x0 + (i / n) * (x1 - x0 - 0.05); s.push(bx(x, 0.43, 0, 0.05, 0.03, rare ? 0.78 : 0.72, m, `pk${id}${i}`)); if (rare && i % 2 === 0) s.push(bx(x + 0.005, 0.43, 0.78, 0.04, 0.03, 0.05, m, `tip${id}${i}`)); } };
  run(0.1, 0.85, "a", mat); run(1.85, 2.6, "b", mat);
  for (const x of [0.05, 0.85, 1.8, 2.55]) s.push(bx(x, 0.4, 0, 0.1, 0.1, 0.9, rare ? "iron" : mat, `po${x}`), bx(x - 0.01, 0.39, 0.9, 0.12, 0.12, 0.04, rare ? "iron" : mat, `pc${x}`));
  // the gate, between the posts, with a latch
  const gx = 0.95, gw = 0.8; s.push(bx(gx, 0.42, 0.14, gw, 0.04, 0.06, gm, "g1"), bx(gx, 0.42, 0.55, gw, 0.04, 0.06, gm, "g2"), bx(gx, 0.42, 0.14, 0.05, 0.04, 0.5, gm, "gl"), bx(gx + gw - 0.05, 0.42, 0.14, 0.05, 0.04, 0.5, gm, "gr"));
  for (let i = 1; i < 5; i++) s.push(bx(gx + i * 0.14, 0.43, 0.14, 0.04, 0.03, 0.5, gm, `gp${i}`));
  s.push(bx(gx + 0.02, 0.38, 0.14, 0.05, 0.04, 0.5, gm, "gdiag", { shadow: false }), bx(gx + gw - 0.2, 0.46, 0.4, 0.14, 0.03, 0.04, "iron", "latch"));
  if (rare) for (const x of [0.05, 2.55]) { s.push(bx(x + 0.01, 0.41, 0.94, 0.08, 0.08, 0.04, "brass", `lb${x}`), bx(x + 0.02, 0.42, 0.98, 0.06, 0.06, 0.16, "lit", `lg${x}`), bx(x, 0.4, 1.14, 0.1, 0.1, 0.04, "brass", `lc${x}`)); lamps.push({ lx: x + 0.05, ly: 0.45, z: 1.05, pool: 1.2 }); }
  return { solids: s, lamps };
}
function B_stones(g) {
  const s = [];
  for (const [x, y, w, d, m, i] of [[0.1, 0.1, 0.34, 0.28, "stone", 0], [0.5, 0.4, 0.3, 0.32, "stone", 1], [0.2, 0.6, 0.36, 0.26, "stone", 2]]) s.push(bx(x, y, 0, w, d, 0.045, m, `s${i}`));
  if (g === "rare") for (const [x, y, i] of [[0.6, 0.12, 0], [0.12, 0.45, 1], [0.66, 0.7, 2]]) s.push(bx(x, y, 0, 0.14, 0.12, 0.03, "moss", `m${i}`, { shadow: false }));
  return { solids: s };
}
function B_barrel(g) {
  const rare = g === "rare", m = rare ? "copper" : "wood", s = [], r = 0.3, h = 0.85;
  s.push(revolve(0.45, 0.45, 0, [[r * 0.92, h], [r, h - 0.1], [r * 1.07, h * 0.5], [r, 0.1], [r * 0.92, 0]], m, { n: 12, id: "bar" }));
  s.push(revolve(0.45, 0.45, 0, [[0, h], [r * 0.92, h]], rare ? "copper" : "woodDark", { n: 12, id: "lid" }));
  for (const z of [0.12, h * 0.5, h - 0.14]) s.push(revolve(0.45, 0.45, z, [[r * 1.1 + 0.02, 0.05], [r * 1.1 + 0.02, 0]], rare ? "brass" : "iron", { n: 12, id: `bn${z}` }));
  s.push(bx(0.45 - 0.03, 0.45 + 0.3, 0.2, 0.06, 0.1, 0.05, rare ? "brass" : "iron", "tap"), bx(0.45 - 0.02, 0.45 + 0.37, 0.14, 0.04, 0.04, 0.07, rare ? "brass" : "iron", "tapn"));
  s.push(bx(0.72, 0.4, 0.0, 0.06, 0.06, 1.3, "iron", "pipe"), bx(0.5, 0.4, 1.24, 0.28, 0.06, 0.06, "iron", "pipeh"));
  return { solids: s };
}
function B_wheelbarrow() {
  const s = [], oct = (cx, zc, r) => Array.from({ length: 10 }, (_, i) => [cx + Math.cos((i / 10) * Math.PI * 2) * r, zc + Math.sin((i / 10) * Math.PI * 2) * r]);
  s.push(bx(0.5, 0.25, 0.3, 0.7, 0.4, 0.05, "iron", "floor"), bx(0.5, 0.25, 0.3, 0.7, 0.04, 0.24, "iron", "tn"), bx(0.5, 0.61, 0.3, 0.7, 0.04, 0.24, "iron", "ts"), bx(1.16, 0.25, 0.3, 0.04, 0.4, 0.24, "iron", "te"), bx(0.5, 0.25, 0.3, 0.04, 0.4, 0.2, "iron", "tw"));
  s.push(prism("y", oct(0.3, 0.2, 0.2), 0.41, 0.08, "woodDark", { id: "wheel" }), prism("y", oct(0.3, 0.2, 0.06), 0.4, 0.1, "steel", { id: "hub" }));
  s.push(bx(0.26, 0.26, 0.2, 0.04, 0.04, 0.12, "iron", "f1"), bx(0.26, 0.6, 0.2, 0.04, 0.04, 0.12, "iron", "f2"));
  s.push(prism("y", [[1.1, 0.3], [1.7, 0.45], [1.7, 0.5], [1.1, 0.35]], 0.22, 0.05, "wood", { id: "h1" }), prism("y", [[1.1, 0.3], [1.7, 0.45], [1.7, 0.5], [1.1, 0.35]], 0.6, 0.05, "wood", { id: "h2" }));
  s.push(bx(1.1, 0.25, 0.0, 0.05, 0.05, 0.3, "iron", "leg1"), bx(1.1, 0.6, 0.0, 0.05, 0.05, 0.3, "iron", "leg2"));
  s.push(bx(0.6, 0.32, 0.35, 0.5, 0.26, 0.1, "leather", "soil"));
  return { solids: s };
}
function B_scarecrow(g) {
  const rare = g === "rare", s = [];
  s.push(bx(0.42, 0.42, 0, 0.08, 0.08, 1.7, "wood", "post"), bx(0.1, 0.43, 1.1, 0.8, 0.06, 0.06, "wood", "arms"));
  s.push(bx(0.3, 0.36, 0.55, 0.4, 0.2, 0.62, rare ? "olive" : "blue", "coat"), bx(0.3, 0.55, 0.55, 0.4, 0.015, 0.62, rare ? "olive" : "blue", "coatf"));
  for (const x of [0.12, 0.7]) s.push(bx(x, 0.4, 0.98, 0.2, 0.14, 0.2, rare ? "olive" : "blue", `sl${x}`), bx(x - 0.04, 0.42, 0.9, 0.08, 0.1, 0.1, "straw", `hd${x}`));
  s.push(bx(0.4, 0.32, 1.38, 0.2, 0.2, 0.2, "cream", "head"), bx(0.36, 0.28, 1.54, 0.28, 0.28, 0.04, "woodDark", "brim"), bx(0.42, 0.34, 1.58, 0.16, 0.16, 0.14, "woodDark", "crown"));
  s.push(bx(0.28, 0.5, 0.52, 0.06, 0.04, 0.1, "straw", "str1"), bx(0.66, 0.5, 0.52, 0.06, 0.04, 0.1, "straw", "str2"));
  if (rare) { s.push(bx(0.34, 0.56, 0.78, 0.12, 0.012, 0.12, "red", "patch"), bx(0.56, 0.56, 0.66, 0.1, 0.012, 0.1, "marigold", "patch2"), bx(0.5, 0.3, 1.66, 0.06, 0.06, 0.06, "rose", "fl")); }
  const marks = rare ? [{ lx: 0.16, ly: 0.46, z: 1.16, h: 0.2, make: (c, ax, ay) => { const r = bird(ax, ay, c.S / 32 * 0.75, -c.sx).svg.replace(/--vb-blue/g, "--vb-lacquer"); return { svg: r, bbox: [ax - 14, ay - 20, ax + 14, ay + 4] }; } }] : [];
  return { solids: s, marks };
}
function B_flagpole(g, fr, night) {
  const uniq = g === "unique", s = [], h = 2.2;
  s.push(bx(0.4, 0.4, 0, 0.1, 0.1, 0.1, "stone", "foot"), bx(0.44, 0.44, 0.1, 0.04, 0.04, h, "steel", "pole"), bx(0.42, 0.42, h + 0.1, 0.08, 0.08, 0.08, "brass", "top"));
  const L = fr ? 0.4 : 0.32, drop = fr ? 0.0 : 0.12, z1 = h + 0.02, z0 = z1 - 0.32;
  s.push(leafOf([{ pts: [[0.48, 0.455, z1], [0.48 + L, 0.455, z1 - drop * 0.4], [0.48 + L, 0.455, z0 - drop], [0.48, 0.455, z0]], n: [0, 1, 0], mat: "red" }, { pts: [[0.48, 0.455, z1], [0.48 + L, 0.455, z1 - drop * 0.4], [0.48 + L, 0.455, z0 - drop], [0.48, 0.455, z0]], n: [0, -1, 0], mat: "red" }, { pts: [[0.48, 0.45, z1 - 0.14], [0.48 + L, 0.45, z1 - 0.14 - drop * 0.5], [0.48 + L, 0.45, z1 - 0.28 - drop * 0.6], [0.48, 0.45, z1 - 0.28]], n: [0, 1, 0], mat: "cream" }, { pts: [[0.48, 0.45, z1 - 0.14], [0.48 + L, 0.45, z1 - 0.14 - drop * 0.5], [0.48 + L, 0.45, z1 - 0.28 - drop * 0.6], [0.48, 0.45, z1 - 0.28]], n: [0, -1, 0], mat: "cream" }], { id: "flag" }));
  const lamps = [];
  if (uniq) { const gl = night ? "lit" : "glass"; s.push(bx(0.4, 0.4, h + 0.18, 0.04, 0.04, 0.04, "brass", "fa")); s.push(bx(0.44, 0.36, 0.75, 0.04, 0.08, 0.04, "iron", "ba"), bx(0.42, 0.32, 0.79, 0.08, 0.08, 0.1, gl, "gl")); lamps.push({ lx: 0.46, ly: 0.36, z: 0.84, pool: 1.0 }); }
  return { solids: s, lamps };
}
function B_fountain(g, fr) {
  const s = [];
  s.push(revolve(0.9, 0.9, 0, [[0.78, 0.3], [0.82, 0.27], [0.8, 0.0]], "stone", { n: 16, id: "pool" }));
  s.push(revolve(0.9, 0.9, 0.0, [[0.0, 0.27], [0.72, 0.27]], "stone", { n: 16, id: "pbed" }));
  s.push(revolve(0.9, 0.9, 0.27, [[0.0, 0.03], [0.7, 0.03]], "water", { n: 16, id: "pw" }));
  s.push(revolve(0.9, 0.9, 0.27, [[0.1, 0.5], [0.14, 0.45], [0.2, 0.0]], "stone", { n: 10, id: "col" }));
  s.push(revolve(0.9, 0.9, 0.7, [[0.0, 0.1], [0.42, 0.1], [0.45, 0.08], [0.16, 0.0]], "stone", { n: 14, id: "bowl" }), revolve(0.9, 0.9, 0.8, [[0.0, 0.03], [0.36, 0.03]], "water", { n: 14, id: "bw" }));
  s.push(revolve(0.9, 0.9, 0.83, [[0.06, 0.28], [0.08, 0.22], [0.12, 0.0]], "stone", { n: 8, id: "col2" }));
  return { solids: s, marks: [{ lx: 0.9, ly: 0.9, z: 1.13, h: 0.3, make: (c, ax, ay) => water(ax, ay, c.S / 32, fr, { h: 15 }) }] };
}
function B_spinner(g, fr) {
  const s = [bx(0.4, 0.4, 0, 0.1, 0.1, 0.06, "stone", "foot"), bx(0.44, 0.44, 0.06, 0.03, 0.03, 1.3, "iron", "post")];
  return { solids: s, marks: [{ lx: 0.455, ly: 0.455, z: 1.36, h: 0.3, make: (c, ax, ay) => spinnerDrawing(ax, ay, c.S / 32, fr) }] };
}
function B_telescope(g, fr) {
  const s = [];
  for (const [x, y, i] of [[0.2, 0.2, 0], [0.7, 0.2, 1], [0.45, 0.72, 2]]) s.push(prism(i === 2 ? "x" : "y", i === 2 ? [[0.45, 0.8], [0.72, 0.0], [0.77, 0.0], [0.5, 0.8]] : [[x + 0.0, 0.0], [0.45, 0.8], [0.5, 0.8], [x + 0.05, 0.0]], i === 2 ? 0.45 : 0.22 + (i ? 0.0 : 0.0), 0.03, "wood", { id: `leg${i}` }));
  s.push(bx(0.4, 0.4, 0.78, 0.14, 0.14, 0.1, "brass", "head"));
  const L = 0.5, a = fr ? [0, 1] : [1, 0], z0 = 0.9, rise = 0.4;
  if (!fr) s.push(prism("y", [[0.22, z0], [0.22 + L, z0 + rise], [0.22 + L, z0 + rise + 0.1], [0.22, z0 + 0.1]], 0.45, 0.1, "brass", { id: "tube" }), prism("y", [[0.22 + L - 0.02, z0 + rise - 0.01], [0.22 + L + 0.12, z0 + rise + 0.05], [0.22 + L + 0.12, z0 + rise + 0.13], [0.22 + L - 0.02, z0 + rise + 0.11]], 0.44, 0.12, "iron", { id: "lens" }));
  else s.push(prism("x", [[0.22, z0], [0.22 + L, z0 + 0.25], [0.22 + L, z0 + 0.35], [0.22, z0 + 0.1]], 0.45, 0.1, "brass", { id: "tube" }));
  void a;
  return { solids: s };
}
const BUILD = { bench: B_bench, picnic: B_picnic, firepit: B_firepit, lamp: B_lamp, hammock: B_hammock, birdbath: B_birdbath, feeder: B_feeder, mailbox: B_mailbox, swing: B_swing, planter: B_planter, fence: B_fence, stones: B_stones, barrel: B_barrel, wheelbarrow: B_wheelbarrow, scarecrow: B_scarecrow, flagpole: B_flagpole, fountain: B_fountain, spinner: B_spinner, telescope: B_telescope };

/* ---- placing a thing on the yard's grid ---------------------------------------------------------------------- */
const turnPt = (px, py, r, w, d) => { const [fw, fd] = r & 1 ? [d, w] : [w, d], dx = px - w / 2, dy = py - d / 2, q = [[dx, dy], [-dy, dx], [-dx, -dy], [dy, -dx]][r & 3]; return [fw / 2 + q[0], fd / 2 + q[1]]; };
function markerAt(sc, make, x, y, z0, h) {
  const n = sc.marks.length; sc.marks.push({ make });
  sc.solids.push(box(x - 0.12, y - 0.12, z0, 0.24, 0.24, h, "mk" + n, { shadow: false, id: "mark" + n }));
}
/* Add the thing at cell (cx, cy) of the yard (its cells' corner at x0 + cx * CELL), turned r quarter turns, frame fr.
   Returns the thing's world footprint [x0, y0, x1, y1]. sc.yard holds x0, y0. */
export function placeThing(sc, thing, cx, cy, r = 0, fr = 0) {
  const w = thing.cols * CELL, d = thing.rows * CELL, ox = sc.yard.x + cx * CELL, oy = sc.yard.y + cy * CELL, [fw, fd] = r & 1 ? [d, w] : [w, d];
  const out = BUILD[thing.kind](thing.grade, fr, sc.o.night, r);
  const g = place(group(out.solids, { id: thing.id }), r, w, d, ox, oy), lifted = lift(g, PAD);
  lifted.id = thing.id; sc.solids.push(lifted);
  for (const m of out.marks || []) { const [px, py] = turnPt(m.lx, m.ly, r, w, d); markerAt(sc, ({ view, S, pj }) => { const [ax, ay] = pj(ox + px, oy + py, PAD + m.z), c = { S, view, sx: view & 1 ? -1 : 1, night: sc.o.night }, q = m.make(c, ax, ay); return q; }, ox + px, oy + py, PAD + m.z, m.h); }
  for (const l of out.lamps || []) { const [px, py] = turnPt(l.lx, l.ly, r, w, d); (sc.lamps ||= []).push({ x: ox + px, y: oy + py, z: PAD + l.z, floorZ: PAD, pool: l.pool }); }
  sc.placed ||= []; sc.placed.push({ id: thing.id, rect: [ox, oy, ox + fw, oy + fd], r });
  return [ox, oy, ox + fw, oy + fd];
}
/* a yard scene holding one thing (or a list), on a paved patch of its own grid */
export function yardScene(things, o = {}) {
  const night = !!o.night, big = Math.max(...things.map((t) => Math.max(t.cols, t.rows))), cols = o.cols ?? Math.max(...things.map((t) => big + (t.x || 0))) + 2, rows = o.rows ?? Math.max(...things.map((t) => big + (t.y || 0))) + 2, m = 0.5;
  const sc = scene(cols * CELL + 2 * m, rows * CELL + 2 * m, o.season ? { night, season: o.season } : { night });
  sc.floor.push(box(0, 0, -0.5, sc.W, sc.D, 0.5, "grass", { id: "lawn" }));
  yardPad(sc, m, m, cols, rows, { cell: CELL, mat: "stone", alt: "sand" });
  sc.yard = { x: m, y: m, cols, rows };
  for (const t of things) placeThing(sc, t, (t.x || 0) + (o.pad ?? 1), (t.y || 0) + (o.pad ?? 1), o.r || 0, o.frame || 0);
  if (night) lampGlow(sc);
  return sc;
}
export const renderYard = (sc, view = 0, S = 32) => libRender(sc, { view, S });
export { libRender as render };
