/* The garden for the isometric quarters (design batch D24).

   A raised bed (2 by 1 squares) and a larger plot (4 by 2) through their growth, for five crops, at rest while
   the owner is away, on their return, with watered and dry soil, in the four seasons, by day and by night.
   Wave plan: answers 14, 21 and 28 and "Room data" (the growth is worked out from minutes practiced and the rest
   from days away; it never dies).

   The bed is built from the kit's solids (a wood frame, the soil, the straw, the cover); every plant is a shaped
   2D drawing anchored on the soil (draw2d.mjs), set in the scene as a marker the kit sorts with the frame, as the
   outsides do (outside-20-lib.mjs). The plants mirror in views 1 and 3; the light never does.

   Seven growth stages, each a clear step:   0 bare soil, raked   1 sown   2 seedlings   3 young plants
                                             4 full growth   5 flowering   6 harvest
   Three states of the bed: "grow" (the stages above), "rest" (mulched under straw with hardy green tips and a
   cloth tunnel over the back half: tucked in and cared for, never dead or wilted) and "return" (the cloth
   rolled back, the plants up again with fresh pale tips and dew).
   Seasons: spring (young plants, blossom), summer (full), autumn (harvest, leaves turning), winter (rest, under
   straw and snow, the green tips still showing). Night is the dark page with a lit lantern on a stake. */

import { box, cyl, group, P } from "./kit.mjs";
import { scene, lantern, lampGlow, hash, render } from "./outside-20-lib.mjs";
import { LINE, V, tri, f1, rnd, smooth, ell, poly, inkEl, fillEl, lineEl, dotEl, stemEl, ball, leaf, lobed, shadowEls, newBox, bbOfEls } from "./draw2d.mjs";

export const STAGES = [
  { id: "bare", name: "Bare soil", line: "The bed is raked and ready." },
  { id: "sown", name: "Sown", line: "Seeds are in, under small mounds." },
  { id: "seedlings", name: "Seedlings", line: "The first two leaves are up." },
  { id: "young", name: "Young plants", line: "Stems and the first true leaves." },
  { id: "full", name: "Full growth", line: "Tall, leafy and green." },
  { id: "flowering", name: "Flowering", line: "Blossoms open on every plant." },
  { id: "harvest", name: "Harvest", line: "Ripe and ready to pick." },
];
export const CROPS = [
  { id: "tomato", name: "Tomatoes", line: "Vines tied to stakes, red fruit at the end." },
  { id: "sunflower", name: "Sunflowers", line: "Tall stalks with a gold head that turns to seed." },
  { id: "herbs", name: "Herbs", line: "Basil, mint and chives in low clumps." },
  { id: "pumpkin", name: "Pumpkins", line: "A vine along the ground and a round orange fruit." },
  { id: "strawberry", name: "Strawberries", line: "Low leaves, white blossom, then red berries." },
];
export const BEDS = { bed: { name: "Garden bed", w: 2.0, d: 1.0 }, plot: { name: "Plot bed", w: 4.0, d: 2.0 } };
export const STATES = ["grow", "rest", "return"];
export const SEASONS = ["spring", "summer", "autumn", "winter"];
/* what a season shows, by default: the stage of the growing bed, or the rest */
export const SEASON_SHOWS = { spring: { state: "grow", stage: 3 }, summer: { state: "grow", stage: 5 }, autumn: { state: "grow", stage: 6 }, winter: { state: "rest", stage: 0 } };
/* the colors rest may use for what grows: greens, straw, cloth, snow, wood and rope; never the browns of a dead plant */
export const REST_OK = ["leaf", "pine", "moss", "grass", "straw", "cream", "cloth", "canvas", "snow", "wood", "woodDark", "rope", "water", "lit", "rose", "marigold", "line", "shadow", "rain", "iron", "glass", "sky", "red"];
export const DEAD = ["leather", "cork", "clay", "copper", "brick", "dirt", "sand", "plaster"];
const FH = 0.22, SOIL = 0.17;

/* ---- the soil, watered and dry --------------------------------------------------------------------- */
const WET = ["var(--vb-leather)", "var(--vb-leather-lo)", "var(--vb-woodDark-lo)"], DRY = ["var(--vb-cork-hi)", "var(--vb-cork)", "var(--vb-cork-lo)"];
const STRAW = "straw", SNOW = "snow";

/* ---- slots: where the plants stand in a bed, by crop ------------------------------------------------ */
const ROW = { tomato: [0.28, 0.5, 0.72], sunflower: [0.28, 0.5, 0.72], pumpkin: [0.3, 0.7], herbs: [0.2, 0.4, 0.6, 0.8], strawberry: [0.2, 0.4, 0.6, 0.8] };
export function slots(bedId, crop) {
  const { w, d } = BEDS[bedId];
  if (crop === "mixed") {
    // the plot: tall at the back, low in front, a pumpkin in the corner
    const L = (cr, fx, fy, i) => ({ crop: cr, x: 0.12 * w + fx * 0.76 * w, y: fy * d, i });
    return [L("sunflower", 0.06, 0.28, 0), L("sunflower", 0.3, 0.28, 1), L("tomato", 0.56, 0.28, 2), L("tomato", 0.8, 0.28, 3), L("herbs", 0.06, 0.74, 4), L("herbs", 0.28, 0.76, 5), L("strawberry", 0.52, 0.74, 6), L("pumpkin", 0.84, 0.7, 7)];
  }
  const fr = ROW[crop], out = [];
  if (bedId === "plot") { fr.forEach((f, i) => { for (const fy of [0.27, 0.73]) out.push({ crop, x: 0.1 * w + f * 0.8 * w, y: fy * d, i: out.length }); }); return out; }
  fr.forEach((f, i) => out.push({ crop, x: 0.08 * w + f * 0.84 * w, y: 0.5 * d, i }));
  return out;
}

/* ---- the plants ------------------------------------------------------------------------------------ */
const TINTS = {
  summer: { leaf: tri("leaf"), dark: tri("pine"), fresh: ["leaf-hi", "grass", "leaf"] },
  spring: { leaf: ["grass-hi", "grass", "leaf"], dark: tri("leaf"), fresh: ["grass-hi", "grass", "leaf"] },
  autumn: { leaf: tri("leaf"), dark: tri("pine"), fresh: ["leaf-hi", "leaf", "leaf-lo"], turn: [["marigold-hi", "marigold", "marigold-lo"], ["pumpkin-hi", "pumpkin", "pumpkin-lo"], ["marigold-hi", "marigold", "pumpkin"]] },
};
TINTS.winter = TINTS.summer;
/* one plant: stage 0..6 at the ground point (ax, ay), scale k, mirror sx. Returns { svg, bbox, tag } */
function plant(slot, st, o) {
  const { ax, ay, k, sx } = o, i = slot.i, rng = rnd(slot.i * 977 + 31 + hashOf(slot.crop)), B = newBox(), els = [], T = TINTS[o.season] || TINTS.summer;
  const X = (u) => ax + u * sx, tn = (j) => (T.turn && (j + i) % 2 === 0 ? T.turn[(j + i) % 3] : o.fresh ? T.fresh : T.leaf);
  const add = (s) => els.push(s), at = (x, y, r = 2) => B.add(ax + x * sx * k, ay + y * k, r);
  const lf = (bx, by, tx, ty, w, t, oo) => { add(leaf([X(bx * k), ay + by * k], [X(tx * k), ay + ty * k], w * k, t, oo)); at(tx, ty, w); };
  const fan = (bx, by, dir, len, n, t, spread = 0.5) => { for (let j = 0; j < n; j++) { const a = -Math.PI / 2 + dir * (0.9 + (j - (n - 1) / 2) * spread) + (rng() - 0.5) * 0.1, L = len * (j === (n - 1) / 2 ? 1.1 : 0.85); lf(bx, by, bx + Math.cos(a) * L, by + Math.sin(a) * L, L * 0.34, t); } };
  const stem = (pts, w, t = tri("pine")) => { add(stemEl(smooth(pts.map(([x, y]) => [X(x * k), ay + y * k])), t[1], w * k)); pts.forEach(([x, y]) => at(x, y, 1)); };
  const mound = (x, y, seeds = true) => { add(`<path d="${ell(X(x * k), ay + (y + 0.6) * k, 4.4 * k, 2.1 * k)}" fill="${V("leather-lo")}"/>`); add(inkEl(ell(X(x * k), ay + y * k, 4.2 * k, 2 * k), V("leather"), 0.8)); add(fillEl(ell(X((x - 0.9) * k), ay + (y - 0.6) * k, 2.2 * k, 0.8 * k), V("leather-hi"))); if (seeds) add(dotEl([[X((x - 1.6) * k), ay + (y - 0.1) * k], [X((x + 0.6) * k), ay + (y + 0.4) * k], [X((x + 1.8) * k), ay + (y - 0.3) * k]], V("cream"), 1.6 * k)); at(x, y, 5); };
  const c = slot.crop, K = k;
  if (st === 0) return { svg: "", bbox: [ax, ay, ax, ay], tag: "bare" };
  if (st === 1) { mound(0, 0); return fin(); }
  /* seedlings: two seed leaves on a thread of stem */
  if (st === 2) {
    if (c === "herbs" || c === "strawberry") { for (const [dx, a] of [[-3, -2.4], [3, -0.75], [0, -1.57]]) lf(0, -1, dx * 1.2, -1 - 5 * Math.abs(Math.sin(a)) - 1, 1.9, c === "herbs" ? tri("leaf") : T.leaf); }
    else { stem([[0, 0], [0.4, -3], [0.2, -(c === "sunflower" ? 7 : 5)]], 1); lf(0.2, c === "sunflower" ? -6 : -4.4, -7, c === "sunflower" ? -9 : -7, 2.4, tn(0)); lf(0.2, c === "sunflower" ? -6 : -4.4, 7, c === "sunflower" ? -9.5 : -7.5, 2.4, tn(1)); if (c !== "pumpkin") lf(0.2, c === "sunflower" ? -7 : -5, 0.8, c === "sunflower" ? -12 : -9.5, 1.7, T.fresh); }
    return fin();
  }
  /* the crops */
  if (c === "tomato") tomato();
  else if (c === "sunflower") sunflower();
  else if (c === "herbs") herbs();
  else if (c === "pumpkin") pumpkin();
  else strawberry();
  return fin();

  function fin() { const bb = B.x0 > 1e8 ? [ax, ay, ax, ay] : bbOfEls(B, 2); return { svg: `<g>${els.join("")}</g>`, bbox: bb, tag: c + st }; }
  function stake(h) { const x = X(3.4 * k), w = 2 * k; add(`<path d="M${f1(x - w / 2)} ${f1(ay + 0.5)}v${f1(-h)}h${f1(w)}v${f1(h)}z" fill="${V("wood")}" stroke="${LINE}" stroke-width=".8"/>`); add(fillEl(`M${f1(x + w * 0.1)} ${f1(ay)}v${f1(-h)}h${f1(w * 0.4)}v${f1(h)}z`, V("wood-lo"))); add(fillEl(`M${f1(x - w * 0.45)} ${f1(ay - 1)}v${f1(-h + 2)}h${f1(w * 0.22)}v${f1(h - 2)}z`, V("wood-hi"))); at(3.4, -h / k, 1.5); }
  function tomato() {
    const H = [0, 0, 0, 14, 22, 25, 25][st] * K / K, nodes = st === 3 ? 2 : 4;
    stake((H + 3) * k);
    stem([[0, 0], [0.8, -H * 0.35], [-0.4, -H * 0.7], [1, -H]], 1.1);
    for (let n = 0; n < nodes; n++) { const u = (n + 0.7) / (nodes + 0.3), dir = n % 2 ? 1 : -1, by = -H * u; fan(0.4 * dir, by, dir, (st === 3 ? 6.5 : 8.5) - n * 0.4, 3, tn(n), 0.62); }
    lf(0.6, -H, 1.5 * sx, -H - 4, 2.4, tn(5));
    if (st >= 4) { const ty = ay - H * 0.45 * k; add(lineEl(`M${f1(X(0.2 * k))} ${f1(ty)}Q${f1(X(1.8 * k))} ${f1(ty + 1.2)} ${f1(X(3.3 * k))} ${f1(ty)}`, V("rope-lo"), 1.1)); }
    if (st === 5) for (let n = 0; n < 4; n++) { const u = (n + 1.3) / 4.6, dir = n % 2 ? 1 : -1, fx = 4.5 * dir, fy = -H * u + 1; add(ball(X(fx * k), ay + fy * k, 1.9 * k, 1.9 * k, tri("marigold"), { noHi: true })); add(dotEl([[X(fx * k), ay + fy * k]], V("gold-lo"), 1.2 * k)); at(fx, fy, 3); if (n < 2) { add(ball(X((fx * 0.8) * k), ay + (fy + 5) * k, 2.1 * k, 2.1 * k, tri("pine"))); at(fx, fy + 5, 3); } }
    if (st === 6) for (const [fx, u, col, r] of [[-5.2, 0.42, "red", 3.5], [4.8, 0.3, "red", 3.6], [-4.6, 0.76, "red", 3.3], [5, 0.62, "pumpkin", 3.1], [-1.2, 0.2, "pine", 2.8], [2, 0.88, "red", 3.0]]) { const fy = -H * u + 4; add(ball(X(fx * k), ay + fy * k, r * k, r * 0.94 * k, tri(col))); add(fillEl(ell(X(fx * k), ay + (fy - r * 0.9) * k, 1.5 * k, 0.8 * k), V("pine")));  at(fx, fy, r + 1); }
  }
  function sunflower() {
    const H = [0, 0, 0, 20, 30, 36, 33][st] * K / K, lean = st === 6 ? 7 : 0;
    stem([[0, 0], [0.5, -H * 0.4], [lean * 0.4, -H * 0.75], [lean, -H]], st === 3 ? 1.5 : 2.2, tri("leaf"));
    const nL = st === 3 ? 3 : 5;
    for (let n = 0; n < nL; n++) { const u = (n + 0.6) / (nL + 0.6), dir = n % 2 ? 1 : -1, by = -H * u * 0.82, len = (st === 3 ? 7 : 11) - n * 0.4; lf(0.3 * dir, by, dir * len, by + 3 - n * 0.8, len * 0.5, tn(n), { bend: 0.02 }); }
    if (st === 3) { lf(0, -H, 0.5 * sx, -H - 5, 2.2, T.fresh); return; }
    const hx = lean, hy = -H;
    if (st === 4) { add(ball(X(hx * k), ay + (hy - 2) * k, 3.2 * k, 3 * k, tri("pine"))); for (let a = 0; a < 6; a++) { const t = -Math.PI / 2 + (a - 2.5) * 0.45; add(leaf([X(hx * k), ay + (hy - 2) * k], [X((hx + Math.cos(t) * 6.5) * k), ay + (hy - 2 + Math.sin(t) * 6.5) * k], 1.6 * k, tri("marigold"), { w: 0.6 })); } at(hx, hy - 8, 6); return; }
    const R = st === 5 ? 9.5 : 10.5, cy = ay + (hy - 6 + (st === 6 ? 7 : 0)) * k, cx = X(hx * k + (st === 6 ? 2 : 0));
    const pet = (n, ring) => { for (let a = 0; a < n; a++) { const t = (a / n) * Math.PI * 2 + (ring ? 0.2 : 0), L = R * (ring ? 0.82 : 1) * k; add(leaf([cx + Math.cos(t) * 3.6 * k, cy + Math.sin(t) * 3.4 * k], [cx + Math.cos(t) * L, cy + Math.sin(t) * L * 0.94], 2.1 * k * (ring ? 0.9 : 1), ring ? tri("marigold") : tri("gold"), { w: 0.7, vein: false })); } };
    pet(st === 5 ? 12 : 9, true); pet(st === 5 ? 12 : 9, false);
    const dr = (st === 5 ? 4.8 : 6.6) * k;
    add(ball(cx, cy, dr, dr * 0.94, tri("leather"), { w: 1 }));
    const sd = []; for (let a = 0; a < (st === 5 ? 7 : 12); a++) { const t = a * 2.4, r = Math.sqrt((a + 0.5) / 12) * dr * 0.78; sd.push([cx + Math.cos(t) * r, cy + Math.sin(t) * r * 0.94]); }
    add(dotEl(sd, V(st === 5 ? "leather-lo" : "marigold-lo"), 1 * k)); B.add(cx, cy, R * k);
  }
  function herbs() {
    const kind = i % 3, t3 = [tri("leaf"), tri("moss"), tri("pine")][kind], n = st === 3 ? 4 : 8, rr = (st === 3 ? 6 : 9) * (st === 6 ? 0.7 : 1);
    if (kind === 2) { for (let b = 0; b < n * 2; b++) { const f = (b / (n * 2 - 1) - 0.5) * 2, h = rr * (1.2 - Math.abs(f) * 0.4) * (0.8 + rng() * 0.4), tx = f * 7 * (1 + 0.3 * f * f) * (st === 3 ? 0.7 : 1); add(inkEl(`M${f1(X((f * 3 - 0.7) * k))} ${f1(ay)}Q${f1(X((tx * 0.4) * k))} ${f1(ay - h * 0.6 * k)} ${f1(X(tx * k))} ${f1(ay - h * k)}Q${f1(X((tx * 0.5 + 1) * k))} ${f1(ay - h * 0.4 * k)} ${f1(X((f * 3 + 0.7) * k))} ${f1(ay)}z`, V(t3[b % 3 === 0 ? 0 : b % 3 === 1 ? 1 : 2]), 0.6)); at(tx, -h, 1); } }
    else for (let b = 0; b < n; b++) { const row = b < n / 2 ? 0 : 1, a = ((b % (n / 2)) / (n / 2)) * Math.PI * 2 + row * 0.4, x0 = Math.cos(a) * rr * 0.55, y0 = Math.sin(a) * rr * 0.3 - row * 3 - 1.5, w = (kind === 0 ? 3.3 : 2.4) * (st === 3 ? 0.8 : 1); add(ball(X((x0) * k), ay + (y0 - 2) * k, w * k * 1.15, w * k * 0.85, t3, { noHi: w < 3 })); if (w > 2.5) add(lineEl(`M${f1(X(x0 * k - w * 0.7 * k))} ${f1(ay + (y0 - 2) * k)}H${f1(X(x0 * k + w * 0.7 * k))}`, V(t3[2]), 0.5)); at(x0, y0 - 2, w); }
    if (st >= 5 && st < 7) for (let b = 0; b < 3; b++) { const bx = (b - 1) * 4.5, h = 9 + (b % 2) * 3; stem([[bx, -4], [bx + 0.4, -h * 0.6], [bx, -h]], 0.7, t3); const col = [kind === 0 ? "cream" : kind === 1 ? "rose" : "rose", "cream", "cream"][0]; add(dotEl(Array.from({ length: 4 }, (_, q) => [X((bx + (q % 2 ? 0.8 : -0.8)) * k), ay + (-h + 2.6 * q * (st === 5 ? 0.9 : 0.5) + 1) * k]), V(col + (col === "cream" ? "" : "-hi")), 2.1 * k)); at(bx, -h, 3); }
    if (st === 6 && i === 0) { // the cut bunch, tied with rope, laid on the soil
      const bx = 10, by = 3; for (let q = 0; q < 5; q++) add(leaf([X((bx - 6 + q * 0.4) * k), ay + (by + 0.3 * q - 1) * k], [X((bx + 5) * k), ay + (by - 2 + q * 1.1) * k], 1.6 * k, t3, { w: 0.6, vein: false }));
      add(lineEl(`M${f1(X((bx - 1.4) * k))} ${f1(ay + (by - 2.6) * k)}l${f1(0.4 * sx)} ${f1(5 * k)}`, V("rope"), 1.6 * k)); at(bx, by, 7);
    }
  }
  function pumpkin() {
    const dirv = (i % 2 ? 1 : -1), len = [0, 0, 0, 14, 22, 24, 24][st], tx = dirv * len, ty = 7 + (st > 3 ? 1.5 : 0);
    stem([[0, -1], [tx * 0.3, ty * 0.1], [tx * 0.6, ty * 0.9], [tx, ty * 0.6]], 1.2, tri("leaf"));
    const nL = st === 3 ? 2 : 4;
    for (let n = 0; n < nL; n++) { const u = (n + 0.4) / nL, lx = tx * u, ly = (ty * (u * 0.9) - (n % 2 ? 5.5 : -3.6)) * (n % 2 ? 1 : 1); const r = (st === 3 ? 4.5 : 7.4) * (0.88 + rng() * 0.2); add(lineEl(`M${f1(X(lx * k))} ${f1(ay + ty * u * 0.9 * k)}L${f1(X(lx * k))} ${f1(ay + (ly) * k)}`, V("pine"), 0.9 * k)); add(lobed(X(lx * k), ay + (ly - r * 0.2) * k, r * k, r * 0.62 * k, 5, tn(n), rng, { rot: 0.3 * n })); at(lx, ly, r + 1); }
    if (st >= 5) { const fx = -dirv * 6, fy = 4; if (st === 5) { add(`<path d="${poly([[X((fx - 2) * k), ay + (fy - 4) * k], [X((fx + 2) * k), ay + (fy - 4) * k], [X((fx + 0.6) * k), ay + (fy + 1) * k], [X((fx - 0.6) * k), ay + (fy + 1) * k]])}" fill="${V("marigold")}" stroke="${LINE}" stroke-width=".7"/>`); add(fillEl(poly([[X((fx - 0.8) * k), ay + (fy - 3) * k], [X((fx + 0.6) * k), ay + (fy - 3) * k], [X(fx * k), ay + (fy - 0.3) * k]]), V("marigold-lo"))); add(ball(X((tx * 0.35) * k), ay + 6.5 * k, 3.3 * k, 2.8 * k, tri("moss"))); at(fx, fy, 4); at(tx * 0.35, 6.5, 4); }
      else for (const [px, py, r] of [[-dirv * 6.5, 4.5, 8.4], [dirv * 8.5 + 0, 9.2, 6.6]]) { const rx = r * k, ry = r * 0.78 * k, cx = X(px * k), cy = ay + (py - r * 0.35) * k; add(ball(cx, cy, rx, ry, tri("pumpkin"), { w: 1 })); for (const q of [-0.5, 0.0, 0.5]) add(lineEl(`M${f1(cx + q * rx * 0.55)} ${f1(cy - ry * 0.9)}Q${f1(cx + q * rx * 1.15)} ${f1(cy)} ${f1(cx + q * rx * 0.6)} ${f1(cy + ry * 0.92)}`, V("pumpkin-lo"), 0.7)); add(inkEl(`M${f1(cx - 1.4 * k)} ${f1(cy - ry * 0.85)}l${f1(0.3 * sx)} ${f1(-3.4 * k)}l${f1(2.8 * k * sx)} ${f1(-0.6 * k)}l${f1(-0.7 * k * sx)} ${f1(3.8 * k)}z`, V("pine"), 0.7)); at(px, py - r * 0.35, r + 2); }
    }
  }
  function strawberry() {
    const nT = st === 3 ? 3 : 5, sz = st === 3 ? 5.5 : 7;
    for (let n = 0; n < nT; n++) { const a = Math.PI + (n / (nT - 1)) * Math.PI, x0 = Math.cos(a) * (st === 3 ? 4 : 6), y0 = -Math.sin(a) * 2.4 - 3 - (n === 1 || n === 3 ? 1.4 : 0); const t = tn(n); for (const [da, s] of [[-0.75, 0.9], [0.75, 0.9], [0, 1.05]]) { lf(x0, y0, x0 + Math.sin(da) * sz * s, y0 - Math.cos(da) * sz * s * 0.85, sz * 0.38, t, { w: 0.7 }); } }
    if (st === 5) for (const [fx, fy] of [[-5, -9], [1.5, -11], [6, -8]]) { stem([[fx * 0.5, -3], [fx, fy]], 0.6, tri("leaf")); for (let a = 0; a < 5; a++) { const t = (a / 5) * Math.PI * 2 - 1.2; add(ball(X((fx + Math.cos(t) * 1.7) * k), ay + (fy + Math.sin(t) * 1.6) * k, 1.4 * k, 1.4 * k, tri("snow"), { noHi: true })); } add(dotEl([[X(fx * k), ay + fy * k]], V("gold"), 1.7 * k)); at(fx, fy, 4); }
    if (st === 6) for (const [bx, by, r, ripe] of [[-8, 0.5, 2.7, 1], [-2, 1.8, 2.9, 1], [5, 1.2, 2.8, 1], [9, -1, 2.4, 1], [1, -4, 2.3, 0], [-5, -3.5, 2.2, 1]]) { add(ball(X(bx * k), ay + by * k, r * k, r * 1.1 * k, ripe ? tri("red") : tri("cream"))); add(dotEl([[X((bx - 0.9) * k), ay + (by + 0.2) * k], [X((bx + 0.7) * k), ay + (by + 1.2) * k], [X((bx) * k), ay + (by - 0.9) * k]], V("gold"), 0.7 * k)); add(leaf([X(bx * k), ay + (by - r * 0.9) * k], [X((bx + 1.8) * k), ay + (by - r * 1.4) * k], 1.1 * k, tri("pine"), { w: 0.5, vein: false })); at(bx, by, r + 1); }
  }
}
const hashOf = (s) => { let h = 7; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0; return h; };

/* ---- the hardy tips that show at rest (a tuft of a few small leaves, pale and healthy), and the return's fresh ones ---- */
function tuft(ax, ay, k, sx, seed, big = 1) {
  const rng = rnd(seed), els = [], B = newBox();
  for (const [dx, h, w] of [[-3.2, 7, 1.6], [3.2, 6.2, 1.6], [0, 9.4, 2], [-1.4, 5, 1.3], [1.8, 5.2, 1.3]]) { const hh = h * big * (0.9 + rng() * 0.2), bx = ax + dx * 0.4 * k * sx, tx = ax + dx * k * sx * 1.1 + (rng() - 0.5) * k; els.push(leaf([bx, ay], [tx, ay - hh * k], w * k * big, tri(dx === 0 ? "leaf" : "grass"), { w: 0.7, vein: false })); B.add(tx, ay - hh * k, 2); }
  B.add(ax, ay, 4);
  return { svg: `<g>${els.join("")}</g>`, bbox: bbOfEls(B, 2) };
}

/* ---- the scene --------------------------------------------------------------------------------------- */
function markerAt(sc, make, x, y, z0, h, half = 0.18) {
  const n = sc.marks.length; sc.marks.push({ make });
  sc.solids.push(box(x - half, y - half, z0, half * 2, half * 2, h, "mk" + n, { shadow: false, id: "mark" + n }));
}
const cap = (sc, a, b, c, d, z, mat, t = 0.06) => box(a, b, z, c, d, t, mat, { id: "cap" + Math.round(a * 10 + b * 7 + z * 3 + c) });

/* o: { bed: "bed"|"plot", crop, stage 0..6, state: "grow"|"rest"|"return", wet, season, night } */
export function buildGarden(o = {}) {
  const bedId = o.bed || "bed", { w, d } = BEDS[bedId], crop = o.crop || (bedId === "plot" ? "mixed" : "tomato"), season = o.season || "summer", night = !!o.night, wet = o.wet ?? true;
  let state = o.state || "grow", stage = o.stage ?? 4;
  if (season === "winter") state = "rest";
  const M = 0.45, W = w + 2 * M, D = d + 2 * M, X0 = M, Y0 = M;
  const sc = scene(W, D, { night, season }), winter = season === "winter";
  sc.floor.push(box(0, 0, -0.5, W, D, 0.5, winter ? "snow" : "grass", { id: "lawn" }));
  const g = [], x0 = X0, y0 = Y0;
  /* the frame: boards with a course line, corner posts; the plot has a middle board and posts */
  const board = (a, b, c, e, id) => box(a, b, 0, c, e, FH, "wood", { courses: [0.11], id });
  g.push(board(x0, y0, w, 0.08, "bf-n"), board(x0, y0 + d - 0.08, w, 0.08, "bf-s"), board(x0, y0 + 0.08, 0.08, d - 0.16, "bf-w"), board(x0 + w - 0.08, y0 + 0.08, 0.08, d - 0.16, "bf-e"));
  const posts = [[0, 0], [w - 0.1, 0], [0, d - 0.1], [w - 0.1, d - 0.1]]; if (bedId === "plot") posts.push([w / 2 - 0.05, 0], [w / 2 - 0.05, d - 0.1]);
  posts.forEach(([a, b], n) => g.push(box(x0 + a, y0 + b, 0, 0.1, 0.1, FH + 0.05, "woodDark", { id: "post" + n })));
  if (bedId === "plot") g.push(box(x0 + w / 2 - 0.04, y0 + 0.08, 0, 0.08, d - 0.16, FH - 0.04, "wood", { courses: [0.1], id: "bf-mid" }));
  /* the soil: watered (dark, a sheen, a few drops) or dry (light, cracks) */
  const soil = box(x0 + 0.08, y0 + 0.08, 0, w - 0.16, d - 0.16, SOIL, wet ? WET : DRY, { id: "soil" });
  const rows = bedId === "plot" ? [0.27, 0.73] : [0.5], fl = [];
  if (state !== "rest") for (const fy of rows) fl.push([[x0 + 0.16, y0 + fy * d, SOIL], [x0 + w - 0.16, y0 + fy * d, SOIL]]);
  if (!wet) for (let n = 0; n < (bedId === "plot" ? 9 : 4); n++) { const a = x0 + 0.2 + hash(n * 3.1) * (w - 0.6), b = y0 + 0.16 + hash(n * 1.7 + 2) * (d - 0.4); fl.push([[a, b, SOIL], [a + 0.16, b + 0.05 + hash(n) * 0.06, SOIL]], [[a + 0.16, b + 0.06, SOIL], [a + 0.22, b - 0.07, SOIL]]); }
  if (fl.length) { soil.polys[0].lines = fl; soil.polys[0].lineMat = wet ? "woodDark" : "cork"; }
  g.push(soil);
  const sheen = wet ? box(x0 + 0.12, y0 + 0.12, SOIL + 0.003, w - 0.24, d - 0.24, 0.002, "rain", { shadow: false, id: "sheen" }) : null;
  void sheen;
  sc.solids.push(group(g, { id: "bed" }));
  if (wet && state !== "rest") sc.ground.push(box(x0 + 0.1, y0 + 0.1, SOIL, w - 0.2, d - 0.2, 0.004, ["var(--vb-rain)", "var(--vb-rain)", "var(--vb-rain)"], { shadow: false, id: "wet" }));
  /* rest: a straw mulch over the soil */
  if (state === "rest") {
    const m = box(x0 + 0.1, y0 + 0.1, SOIL, w - 0.2, d - 0.2, 0.04, STRAW, { id: "straw" });
    const ml = []; for (let n = 0; n < (bedId === "plot" ? 26 : 12); n++) { const a = x0 + 0.14 + hash(n * 2.3) * (w - 0.6), b = y0 + 0.14 + hash(n + 3) * (d - 0.3); ml.push([[a, b, SOIL + 0.04], [a + 0.22 + hash(n + 5) * 0.2, b + (hash(n + 6) - 0.5) * 0.16, SOIL + 0.04]]); }
    m.polys[0].lines = ml; m.polys[0].lineMat = STRAW; sc.solids.push(m);
    if (winter) { for (const [a, b, sw, sd] of [[0.2, 0.18, 0.7, 0.24], [0.9, 0.5, 0.8, 0.26], [0.34, 0.62, 0.5, 0.2]].map(([a, b, p, q]) => [a * w * (bedId === "plot" ? 1 : 1), b * d, p * w * 0.5, q * d])) sc.solids.push(box(x0 + 0.1 + Math.min(a, w - sw - 0.25), y0 + 0.1 + Math.min(b, d - sd - 0.25), SOIL + 0.04, sw, sd, 0.07, SNOW, { id: "snw" + Math.round(a * 10 + b * 7) }));
      sc.solids.push(box(x0, y0, FH, w, 0.08, 0.05, "snow", { id: "sn-n" }), box(x0, y0 + d - 0.08, FH, w, 0.08, 0.05, "snow", { id: "sn-s" }), box(x0, y0 + 0.08, FH, 0.08, d - 0.16, 0.05, "snow", { id: "sn-w" }), box(x0 + w - 0.08, y0 + 0.08, FH, 0.08, d - 0.16, 0.05, "snow", { id: "sn-e" })); }
  }
  /* the cloth tunnel over the back half at rest (snow-covered in winter), and a roll at the end on the return */
  const tunnelMat = winter ? "snow" : "cream";
  if (state === "rest") {
    const ty0 = y0 + 0.1, tw = bedId === "plot" ? w * 0.5 - 0.15 : w - 0.3;
    sc.solids.push(roofHoop(x0 + 0.12, ty0, tw, d * 0.5 - 0.12, SOIL + 0.04, bedId === "plot" ? 0.4 : 0.34, tunnelMat, "tun"));
    if (bedId === "plot") sc.solids.push(roofHoop(x0 + w / 2 + 0.06, ty0, w * 0.5 - 0.18, d * 0.5 - 0.12, SOIL + 0.04, 0.4, tunnelMat, "tun2"));
  }
  if (state === "return") { sc.solids.push(box(x0 + w - 0.5, y0 + d + 0.06, 0, 0.42, 0.16, 0.16, "cream", { id: "roll" }), box(x0 + w - 0.5, y0 + d + 0.1, 0.16, 0.42, 0.08, 0.03, "rope", { id: "rolltie" })); }
  /* the plants, as markers on the soil */
  const S = o.S || 32;
  const sl = slots(bedId, crop);
  if (state === "rest") {
    sl.forEach((s, n) => { if (state === "rest" && ((bedId === "bed" && s.y > 0) || true)) { const inTunnel = (s.y < d * 0.5 - 0.1) && (bedId === "bed" || s.x < w / 2 + 1e9); if (!inTunnel || n % 2 === 0 || bedId === "bed") { if (!(inTunnel && bedId === "bed")) markerAt(sc, ({ view, S: s2, pj }) => { const [ax, ay] = pj(x0 + s.x, y0 + s.y, SOIL + 0.04), r = tuft(ax, ay, s2 / 32, view & 1 ? -1 : 1, 11 + n); return { ...r, svg: shadowEls(ax, ay, 4 * s2 / 32) + r.svg }; }, x0 + s.x, y0 + s.y, SOIL + 0.04, 0.3); } } });
    if (bedId === "bed") for (const fx of [0.3, 0.55, 0.8]) { const sx0 = fx, sy0 = 0.78; markerAt(sc, ({ view, S: s2, pj }) => { const [ax, ay] = pj(x0 + sx0 * w, y0 + sy0 * d, SOIL + 0.04), r = tuft(ax, ay, s2 / 32, view & 1 ? -1 : 1, 40 + fx * 10, 1.1); return { ...r, svg: shadowEls(ax, ay, 4 * s2 / 32) + r.svg }; }, x0 + sx0 * w, y0 + sy0 * d, SOIL + 0.04, 0.3); }
  } else {
    const st = state === "return" ? Math.max(3, Math.min(4, stage)) : stage;
    sl.forEach((s) => {
      const tall = { tomato: 0.85, sunflower: 1.15, herbs: 0.3, pumpkin: 0.3, strawberry: 0.25 }[s.crop] * (st < 3 ? 0.3 : 1);
      markerAt(sc, ({ view, S: s2, pj }) => {
        const [ax, ay] = pj(x0 + s.x, y0 + s.y, SOIL), k = s2 / 32, r = plant(s, st, { ax, ay, k, sx: view & 1 ? -1 : 1, season, fresh: state === "return" });
        let svg = r.svg; if (st >= 2) svg = shadowEls(ax, ay + 0.5, 5 * k) + svg;
        if (state === "return") svg += dewDots(ax, ay, k, s.i, st);
        return { svg, bbox: [Math.min(r.bbox[0], ax - 6 * k), r.bbox[1], Math.max(r.bbox[2], ax + 8 * k), Math.max(r.bbox[3], ay + 3)] };
      }, x0 + s.x, y0 + s.y, SOIL, tall);
    });
  }
  /* the seed packet at the bed's end when it is sown */
  if ((state === "grow" && stage === 1) || state === "rest") {
    const col = { tomato: "red", sunflower: "marigold", herbs: "leaf", pumpkin: "pumpkin", strawberry: "rose", mixed: "blue" }[crop];
    sc.solids.push(box(x0 + 0.12, y0 + d - 0.2, SOIL, 0.03, 0.03, 0.26, "wood", { id: "pk-s" }), box(x0 + 0.04, y0 + d - 0.215, SOIL + 0.2, 0.19, 0.045, 0.2, col, { id: "pk-p" }), box(x0 + 0.075, y0 + d - 0.18, SOIL + 0.27, 0.12, 0.012, 0.07, "cream", { id: "pk-l" }));
  }
  /* the lantern on a stake by night, with its pool and a few fireflies */
  if (night) {
    sc.solids.push(lantern(sc, x0 + w + 0.28, y0 + d * 0.55, 0.62, { post: true, pool: 0.95 }));
    lampGlow(sc);
    sc.overlay.push(({ pj, S: s2 }) => { let svg = ""; const pts = [[0.2, 0.2, 0.9], [w * 0.8, d * 0.9, 0.7], [w * 0.45, -0.3, 1.1], [w + 0.7, d * 0.2, 0.8]]; for (const [a, b, z] of pts) { const [cx, cy] = pj(x0 + a, y0 + b, z); svg += `<circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(0.15 * s2)}" fill="var(--vb-lit)" fill-opacity=".22"/><circle cx="${f1(cx)}" cy="${f1(cy)}" r="${f1(0.05 * s2)}" fill="var(--vb-lit)"/>`; } return { svg, bbox: [0, 0, 0, 0] }; });
  }
  sc.places.bed = { x: x0, y: y0, w, d, soilTop: SOIL };
  sc.garden = { bedId, crop, stage, state, wet, season, night };
  return sc;
}
const dewDots = (ax, ay, k, n, st) => dotEl([[ax - 5 * k, ay - 6 * k * (st - 1)], [ax + 4.5 * k, ay - 9 * k], [ax + 1 * k, ay - 3 * k]], "var(--vb-cream-hi)", 1.5 * k);
/* a low tunnel of cloth: four facets over a w by d patch, rising to h, a wood hoop at each end */
function roofHoop(x, y, w, d, z, h, mat, id) {
  const n = 4, yy = (u) => y + d * (0.5 - 0.5 * Math.cos(u * Math.PI)), zz = (u) => z + h * Math.sin(u * Math.PI), polys = [];
  for (let i = 0; i < n; i++) {
    const u0 = i / n, u1 = (i + 1) / n, dy = yy(u1) - yy(u0), dz = zz(u1) - zz(u0), l = Math.hypot(dy, dz);
    let nn = [0, -dz / l, dy / l]; if (nn[2] < 0) nn = nn.map((q) => -q);
    polys.push({ pts: [[x, yy(u0), zz(u0)], [x + w, yy(u0), zz(u0)], [x + w, yy(u1), zz(u1)], [x, yy(u1), zz(u1)]], n: nn, mat, soft: true });
  }
  return group([leafOf(polys, { id })], { id: id + "g" });
}
import { leafOf } from "./hero.mjs";
const leafOfPolys = (polys, id) => leafOf(polys, { id });

export const renderGarden = (sc, view = 0, S = 32) => render(sc, { view, S });
export { render };
