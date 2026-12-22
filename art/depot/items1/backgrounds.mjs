/* Backgrounds (phase 2): wide and quiet, 240 by 120, behind a profile's
   picture and name. Quiet means every color is one of the scene hues
   (art/tokens.mjs, SCENE_HUES) mixed far toward the theme's own ground,
   in five steps, q0 (faintest) to q4: the far planes faint, the near
   ones a step stronger, nothing as strong as the words over it
   (plans/quiet.md). Flat planes in the standard's light: each plane's
   lit face a step lighter than its shade. No ink at a reduced opacity,
   no grays, no gradients. */

import { f, rr, poly, blob, starD, pol, rng } from "./kit.mjs";
import { leafD } from "../../parts/gear.mjs";
import { legend } from "../../parts/legends.mjs";

const W = 240, H = 120;
const P = (d, c) => `<path d="${d}" fill="@${c}"/>`;
const sky = (c) => P(rr(0, 0, W, H), c);
const ridge = (pts, base = H) => poly([[0, base], ...pts, [W, base]]);
const leafAt = (x, y, len, w, rot, c, c2) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)})"><path d="${leafD(len, w)}" fill="@${c}"/>${c2 ? `<path d="M0,0 C${f(w * 0.9)},${f(-len * 0.2)} ${f(w * 0.8)},${f(-len * 0.72)} 0,${f(-len)} Z" fill="@${c2}"/>` : ""}</g>`;
const pine = (x, by, h, c, c2) => P(poly([[x, by - h], [x + h * 0.32, by - h * 0.35], [x + h * 0.18, by - h * 0.35], [x + h * 0.4, by], [x - h * 0.4, by], [x - h * 0.18, by - h * 0.35], [x - h * 0.32, by - h * 0.35]]), c) + (c2 ? P(poly([[x, by - h], [x + h * 0.32, by - h * 0.35], [x + h * 0.18, by - h * 0.35], [x + h * 0.4, by], [x, by]]), c2) : "");

function desk(L) {
  let s = sky("wood.q0");
  // the wall's boards, a window of morning light
  for (let x = 30; x < W; x += 30) s += P(rr(x, 0, 1.2, 78), "wood.q1");
  s += P(rr(18, 12, 46, 40, 2), "wood.q1") + P(rr(21, 15, 40, 34, 1), "sky.q0") + P(rr(40.4, 15, 1.2, 34), "wood.q1") + P(rr(21, 31.4, 40, 1.2), "wood.q1");
  // the desk, its lit top and its edge in shade
  s += P(rr(0, 78, W, 42), "desk.q2") + P(rr(0, 78, W, 4), "desk.q3");
  // a stack of paper, a mug
  s += P(rr(26, 70, 34, 9, 1), "paperSheet.q2") + P(rr(28, 66, 30, 5, 1), "paperSheet.q1") + P(rr(30, 64, 26, 3, 1), "paperSheet.q2");
  s += P(rr(196, 62, 16, 17, 3), "metal.q2") + P("M212,66 a5,5 0 1 1 0,10 v-2.4 a2.6,2.6 0 1 0 0,-5.2 Z", "metal.q2");
  // the typewriter: a sheet in its roller, the body, three rows of keys
  s += P(rr(104, 26, 50, 30, 1), "paperSheet.q1");
  if (L >= 1) for (let k = 0; k < 4; k++) s += P(rr(110, 32 + k * 5, 30 - (k % 2) * 8, 1.4), "paperSheet.q3");
  s += P(rr(92, 50, 74, 8, 4), "metal.q3") + P("M94,58 H164 L176,80 H82 Z", "metal.q2") + P("M94,58 H164 L166,62 H92 Z", "metal.q3");
  for (let r = 0; r < 3; r++) for (let k = 0; k < 9 - r; k++) s += `<circle cx="${f(98 + r * 4 + k * 8)}" cy="${f(67 + r * 5)}" r="2.2" fill="@paperSheet.q2"/>`;
  s += P(rr(88, 50, 6, 8, 2), "metal.q3") + P(rr(164, 50, 6, 8, 2), "metal.q3");
  return s;
}
function pass(L) {
  let s = sky("sky.q0");
  s += `<circle cx="196" cy="24" r="10" fill="@moon.q1"/>`;
  s += P(ridge([[0, 58], [28, 34], [48, 46], [78, 20], [104, 44], [120, 52], [146, 30], [172, 16], [200, 38], [224, 28], [240, 40]]), "stone.q1");
  s += P(poly([[78, 20], [86, 30], [80, 28], [74, 34], [70, 28]]), "snow.q2") + P(poly([[172, 16], [182, 28], [175, 25], [168, 32], [162, 26]]), "snow.q2") + P(poly([[28, 34], [34, 42], [27, 39], [22, 42]]), "snow.q2");
  s += P(ridge([[0, 74], [40, 60], [76, 70], [104, 62], [120, 66], [140, 60], [180, 72], [214, 62], [240, 70]]), "hill.q1");
  // the path climbs through the notch
  s += P("M112,120 C116,104 104,96 112,86 C118,78 124,74 120,66 L123,66 C128,74 122,80 118,88 C112,98 124,106 122,120 Z", "stone.q2");
  s += P(ridge([[0, 92], [40, 84], [86, 96], [100, 98]], 120) + "", "hill.q2") + P(ridge([[140, 98], [180, 86], [214, 90], [240, 82]]).replace("M0,120 L", "M140,120 L"), "hill.q2");
  for (const [x, h] of [[18, 26], [30, 20], [204, 24], [218, 30], [230, 22]]) s += pine(x, 100, h, "ridge.q3", L >= 1 ? "ridge.q4" : null);
  return s;
}
function crates(L) {
  let s = sky("tarp.q0");
  s += P("M0,0 H240 V14 C200,22 160,10 120,18 C80,26 40,12 0,20 Z", "tarp.q1");
  s += P(rr(0, 96, W, 24), "crate.q1");
  const crate = (x, y, w, h, mark) => {
    let c = P(rr(x, y, w, h, 1), "crate.q2") + P(rr(x, y, w, 3), "crate.q3") + P(rr(x, y + h - 3, w, 3), "crate.q3");
    c += P(rr(x, y, 3, h), "crate.q3") + P(rr(x + w - 3, y, 3, h), "crate.q3");
    if (L >= 1) for (let k = 1; k < 4; k++) c += P(rr(x + 3, y + (h * k) / 4, w - 6, 0.8), "crate.q3");
    if (mark && L >= 1) c += legend(mark, x + w / 2, y + h / 2, h * 0.26, "@stencil.q2", 0.18);
    return c;
  };
  /* The stack at the right stands 32 to the left of where it was, so its
     KEYS, clear of the small crate and the tarp, sits whole in the middle square a square card keeps (x 60 to
     180; lib/og/item-views.js, xMidYMid slice), not cut after "KE".
     check-depot, section A2, holds every stencil to that. */
  s += crate(14, 54, 52, 42, "GT48") + crate(66, 64, 40, 32, "") + crate(26, 18, 40, 36, "") + crate(118, 48, 60, 48, "KEYS") + crate(180, 70, 38, 26, "");
  // a tarp thrown over the stack at the right
  s += P("M114,50 C128,40 164,40 182,48 L186,62 C180,60 175,63 171,60 C150,56 128,62 118,58 Z", "tarp.q2") + P("M171,60 C175,63 180,60 186,62 L182,48 C177,52 173,55 171,60 Z", "tarp.q3");
  return s;
}
function fireflies(L) {
  let s = sky("duskHigh.q1") + P(rr(0, 40, W, 80), "dusk.q1") + P(rr(0, 64, W, 56), "dusk.q0");
  s += P(ridge([[0, 74], [30, 62], [70, 72], [120, 58], [170, 70], [210, 60], [240, 66]]), "ridge.q2");
  // trees at the left and right, the grass in front
  s += P(blob([[0, 20], [22, 10], [40, 26], [38, 50], [20, 70], [0, 72]]), "ridge.q3") + P(rr(14, 60, 5, 40), "ridge.q4");
  s += P(blob([[240, 14], [214, 10], [196, 30], [202, 56], [224, 72], [240, 74]]), "ridge.q3") + P(rr(222, 60, 5, 40), "ridge.q4");
  s += P(ridge([[0, 98], [40, 92], [90, 100], [150, 94], [200, 100], [240, 92]]), "hill.q3");
  if (L >= 1) for (let x = 4; x < W; x += 7) s += P(`M${x},${f(100 - (x % 3))} L${x + 2},${f(88 + (x * 7) % 6)} L${x + 3},${f(100 - (x % 3))} Z`, "hill.q4");
  const r = rng(5);
  for (let k = 0; k < (L === 0 ? 8 : 18); k++) {
    const x = 30 + r() * 180, y = 20 + r() * 66;
    if (L >= 1) s += `<circle cx="${f(x)}" cy="${f(y)}" r="4.2" fill="@firefly.q2"/>`;
    s += `<circle cx="${f(x)}" cy="${f(y)}" r="${L === 0 ? 2.4 : 1.6}" fill="@firefly.q4"/>`;
  }
  return s;
}
function lanterns(L) {
  let s = sky("night.q1");
  s += P(ridge([[0, 40], [20, 40], [20, 30], [44, 18], [68, 30], [68, 44], [96, 44], [96, 34], [116, 24], [136, 34], [136, 48]], 120).replace(/L240,120/, "L136,120"), "roof.q2");
  s += P(ridge([[140, 46], [160, 30], [184, 18], [208, 30], [208, 40], [240, 40]]).replace("M0,120 L", "M140,120 L"), "roof.q2");
  // the eaves in shade
  s += P(poly([[18, 32], [44, 18], [70, 32], [66, 34], [44, 23], [22, 34]]), "roof.q3") + P(poly([[158, 32], [184, 18], [210, 32], [206, 34], [184, 23], [162, 34]]), "roof.q3");
  s += P(rr(0, 100, W, 20), "street.q1") + P(rr(0, 100, W, 2), "street.q2");
  // the string of lanterns, each with the light around it
  s += `<path d="M0,22 C60,44 180,44 240,22" fill="none" stroke="@street.q3" stroke-width="1"/>`;
  for (let k = 0; k < 7; k++) {
    const x = 18 + k * 34, t = x / W, y = 22 + 4 * 22 * t * (1 - t) * 0.94 + 4;
    if (L >= 1) s += `<circle cx="${f(x)}" cy="${f(y + 5)}" r="11" fill="@lanternGlow.q1"/>`;
    s += P(blob([[x, y], [x + 6, y + 2], [x + 6.6, y + 7], [x, y + 11], [x - 6.6, y + 7], [x - 6, y + 2]]), "lantern.q3");
    if (L >= 1) s += P(rr(x - 2.6, y - 1, 5.2, 2, 0.6), "street.q3") + P(rr(x - 2.6, y + 10, 5.2, 2, 0.6), "street.q3") + P(`M${x - 1},${y + 1} C${x - 4},${y + 4} ${x - 4},${y + 8} ${x - 1},${y + 10} Z`, "lantern.q4");
  }
  return s;
}
function harvest(L) {
  let s = sky("dusk.q0");
  s += `<circle cx="176" cy="38" r="24" fill="@harvest.q2"/>`;
  if (L >= 1) s += `<path d="M168,26 a10,6 0 1 0 14,4 a8,5 0 1 1 -14,-4 Z" fill="@harvest.q3"/><circle cx="190" cy="48" r="3" fill="@harvest.q3"/>`;
  s += P(ridge([[0, 72], [60, 66], [120, 74], [180, 64], [240, 70]]), "field.q1");
  s += P(ridge([[0, 88], [80, 82], [160, 90], [240, 84]]), "field.q2");
  if (L >= 1) for (let k = 0; k < 9; k++) s += P(`M${f(-10 + k * 30)},120 C${f(10 + k * 30)},104 ${f(30 + k * 30)},96 ${f(50 + k * 30)},90`, "field.q3").replace('fill="@field.q3"', 'fill="none" stroke="@field.q3" stroke-width="1"');
  // sheaves standing in the field
  for (const [x, y, k] of [[40, 86, 1], [76, 82, 0.8], [140, 90, 1.1], [206, 86, 0.9]]) {
    s += P(`M${x},${y - 20 * k} C${x + 8 * k},${y - 10 * k} ${x + 10 * k},${y} ${x + 9 * k},${y + 4} H${x - 9 * k} C${x - 10 * k},${y} ${x - 8 * k},${y - 10 * k} ${x},${y - 20 * k} Z`, "harvest.q3");
    s += P(`M${x},${y - 20 * k} C${x + 8 * k},${y - 10 * k} ${x + 10 * k},${y} ${x + 9 * k},${y + 4} H${x} Z`, "harvest.q4");
    s += P(rr(x - 7 * k, y - 8 * k, 14 * k, 2.4 * k), "wood.q3");
  }
  // a rail fence along the front
  s += P(rr(0, 104, W, 2.4), "wood.q3") + P(rr(0, 111, W, 2.4), "wood.q3");
  for (let x = 12; x < W; x += 40) s += P(rr(x, 100, 3.4, 20), "wood.q4");
  return s;
}
/* ---- today's five, redrawn: the same scenes, quiet by tone, not by fading ink ---- */
function jungle(L) {
  let s = sky("leaf.q0");
  for (const [x, l, w, a] of [[10, 46, 13, 170], [34, 54, 15, 196], [62, 38, 11, 160], [96, 44, 12, 186], [150, 40, 12, 172], [178, 56, 15, 200], [210, 42, 12, 158], [236, 50, 14, 188]]) s += leafAt(x, -6, l, w, a, "leaf.q1", L >= 1 ? "leaf.q2" : null);
  for (const [x, l, w, a] of [[22, 30, 9, 182], [120, 30, 9, 176], [196, 34, 10, 168]]) s += leafAt(x, -4, l, w, a, "leaf.q2", L >= 1 ? "leaf.q3" : null);
  s += `<path d="M48,0 C50,22 44,36 52,58 M140,0 C136,18 142,30 138,44 M226,0 C230,26 222,40 228,66" fill="none" stroke="@leaf.q2" stroke-width="1.4"/>`;
  for (const [x, l, w, a] of [[-4, 50, 13, 52], [8, 40, 11, 24], [244, 50, 13, -52], [232, 40, 11, -24], [120, 26, 8, 0], [108, 24, 7, -30], [132, 24, 7, 30]]) s += leafAt(x, 124, l, w, a, "leaf.q2", L >= 1 ? "leaf.q3" : null);
  return s;
}
function topo(L) {
  let s = sky("map.q0");
  for (let x = 0; x <= W; x += 40) s += P(rr(x, 0, 0.8, H), "river.q1");
  for (let y = 0; y <= H; y += 40) s += P(rr(0, y, W, 0.8), "river.q1");
  const hill = (cx, cy, n, step, ph) => {
    for (let k = n; k >= 1; k--) {
      const pts = Array.from({ length: 12 }, (_, i) => { const t = (i / 12) * Math.PI * 2, r = k * step * (1 + 0.16 * Math.sin(3 * t + ph + k * 0.25)); return [cx + r * 1.35 * Math.cos(t), cy + r * Math.sin(t)]; });
      s += `<path d="${blob(pts)}" fill="@map.q${k % 2 ? 1 : 0}" stroke="@contour.q${k % 4 === 0 ? 3 : 2}" stroke-width="${k % 4 === 0 ? 1.2 : 0.8}"/>`;
    }
  };
  hill(58, 92, L === 0 ? 4 : 7, 8.4, 0.4); hill(196, 22, L === 0 ? 4 : 6, 9, 2.1);
  s += `<path d="M0,64 C40,58 70,70 110,62 C150,54 170,74 240,68" fill="none" stroke="@river.q3" stroke-width="2"/>`;
  return s;
}
function radio(L) {
  let s = sky("radio.q0") + P(rr(0, 100, W, 20), "woodDark.q1") + P(rr(0, 100, W, 2.5), "woodDark.q2");
  // the lamp and its pool of light, flat
  s += P(rr(177.4, 0, 1.2, 14), "metal.q2") + P("M168,22 L172,14 H184 L188,22 Z", "metal.q3") + P("M170,22 H186 L214,100 H142 Z", "lanternGlow.q0");
  s += P(rr(18, 14, 44, 30), "paperSheet.q1") + `<path d="M22,22 C32,18 40,30 58,24 M22,34 C30,30 44,38 58,34" fill="none" stroke="@contour.q2" stroke-width="1"/>`;
  s += P(rr(12, 66, 74, 34, 3), "radio.q2") + P(rr(12, 66, 74, 4, 2), "radio.q3");
  s += `<circle cx="30" cy="83" r="9" fill="@radio.q3"/><path d="M30,83 L35,78" stroke="@fire.q3" stroke-width="1.6"/>`;
  s += P(rr(46, 73, 32, 8, 1.5), "radio.q3") + P(rr(49.4, 73, 1.4, 8), "fire.q3");
  for (const x of [52, 62, 72]) s += `<circle cx="${x}" cy="91" r="2.6" fill="@radio.q3"/>`;
  s += `<path d="M74,66 L94,24" stroke="@metal.q2" stroke-width="1.4"/>` + P("M98,100 C96,92 100,88 106,88 H114 C120,88 122,92 120,100 Z", "metal.q2");
  s += `<circle cx="212" cy="32" r="11" fill="@paperSheet.q1" stroke="@metal.q2" stroke-width="1.6"/><path d="M212,25 V32 L217,35" fill="none" stroke="@metal.q3" stroke-width="1.4"/>`;
  return s;
}
function camp(L) {
  let s = sky("night.q1");
  for (const [x, y, r] of [[18, 14, 1], [44, 30, 0.8], [70, 10, 1.1], [132, 18, 0.8], [160, 8, 1], [96, 24, 0.7], [120, 6, 0.9], [30, 44, 0.7]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="@moon.q3"/>`;
  s += P("M206,10 A13,13 0 1 0 220,32 A10,10 0 1 1 206,10 Z", "moon.q3");
  s += P("M0,108 C40,100 80,104 120,102 C160,100 200,104 240,98 V120 H0 Z", "hill.q2");
  s += P("M14,108 L40,82 L66,108 Z", "tent.q2") + P("M40,82 L66,108 H46 Z", "tent.q3") + P("M40,82 L46,108 L34,108 Z", "fire.q2");
  s += P("M168,106 L196,78 L224,106 Z", "tent.q2") + P("M196,78 L224,106 H200 Z", "tent.q3");
  s += `<ellipse cx="112" cy="104" rx="30" ry="9" fill="@fire.q1"/><path d="M104,108 L120,103 M104,103 L120,108" stroke="@woodDark.q3" stroke-width="2" stroke-linecap="round"/>`;
  s += P("M112,104 C106,99 110,93 112,88 C117,94 118,99 112,104 Z", "fire.q3") + (L >= 1 ? P("M112,103 C109,100 111,97 112,94 C114,97 115,100 112,103 Z", "lanternGlow.q3") : "");
  return s;
}
function rain(L) {
  let s = sky("rain.q0");
  for (let k = 0; k < 34; k++) { const x = (k * 53) % 250 - 5, y = (k * 37) % 110; s += `<path d="M${x},${y} l-4,10" stroke="@rain.q2" stroke-width="1" stroke-linecap="round"/>`; }
  for (const [x, y, l, w, a] of [[0, 120, 70, 22, 40], [20, 124, 56, 18, 14], [240, 120, 70, 22, -40], [222, 124, 54, 17, -12], [236, -4, 46, 14, 210]]) s += leafAt(x, y, l, w, a, "leaf.q1", L >= 1 ? "leaf.q2" : null);
  for (const [x, y, r] of [[26, 96, 2.4], [40, 84, 1.8], [210, 94, 2.4], [224, 82, 1.8], [218, 22, 2]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="@rain.q3"/>` + (L >= 1 ? `<circle cx="${f(x - r * 0.35)}" cy="${f(y - r * 0.35)}" r="${f(r * 0.3)}" fill="@rain.q0"/>` : "");
  return s;
}

const B = [
  ["desk", "Typewriter desk", "standard", desk, "84 0 112 112"], ["pass", "Mountain pass", "standard", pass, "64 4 112 112"],
  ["crates", "Supply crates", "standard", crates, "8 8 112 112"], ["fireflies", "Fireflies at dusk", "rare", fireflies, "64 4 112 112"],
  ["lanterns", "Lantern street", "rare", lanterns, "0 0 112 112", "lunar"], ["harvest", "Harvest moon", "standard", harvest, "120 4 112 112", "thanks"],
  ["jungle", "Jungle canopy", "standard", jungle, "0 0 110 110", null, true], ["topo", "Topographic map", "standard", topo, "10 10 100 100", null, true],
  ["radio", "The radio room", "rare", radio, "0 10 110 110", null, true], ["camp", "Base camp at night", "rare", camp, "130 4 110 110", null, true], ["rain", "Rain on leaves", "standard", rain, "130 10 110 110", null, true],
];
export const bgSvg = (body, vb = `0 0 ${W} ${H}`, w = 240) => { const [, , vw, vh] = vb.split(" ").map(Number); return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${f(w * vh / vw)}" aria-hidden="true"><clipPath id="bgc${vb.replace(/\D/g, "")}"><path d="${rr(0, 0, W, H)}"/></clipPath><g clip-path="url(#bgc${vb.replace(/\D/g, "")})">${body}</g></svg>`; };
export const ITEMS = B.map(([k, name, tier, draw, crop, season, redraw]) => ({
  id: `background-${k}`, file: `background-${k}`, name, tier, family: "background", season, crop,
  today: redraw ? { background: k } : null, piece: draw,
  large: (L = 2) => bgSvg(draw(L), undefined, 720), shelf: (L = 1) => bgSvg(draw(L), crop, 112),
}));
