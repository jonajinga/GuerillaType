/* The two scenes of the vector sample, to match the pixel pass: one
   quarters room (step 4, the Lodge, dressed) and one camp ground.
   art/vector-best; the shape language is written at the top of
   characters.mjs, and every shape here keeps it: no outlines (only
   things that are lines in the world are strokes: a string, a rope,
   rain), light from the upper left (in the room, through the window),
   a lo plane and a hi plane on every solid, and a shadow cast down and
   right. Ink and paper follow the theme; the scene's other tones are
   tokens (tokens.mjs) that have values of their own in dark.

   Each function takes the state of its motions, so a frame of a motion
   is the same drawing with one number changed, and anime.js would tween
   that number: the lamp's glow, the rain's fall, the page's turn, the
   fire's flicker and the flag's wave. */

import { shape, cast, inside, tones, uid, ell, rect, poly, smooth, r2 } from "./shade.mjs";
import { bandTones, FIRE, SPINES, mix } from "./tokens.mjs";
import { gorillaBody, character } from "./chars2.mjs";
/* The second pass of the scenes (scenes.mjs is the first, kept as it
   was): the refined characters, tents to the room's standard, a flag
   whose wave travels along the fly, and every moving part an element
   with an id, so the motion page (motion.mjs) runs it with anime.js.
   The geometry of each motion is a function of one number; MOTIONS at
   the end turns it into keyframes. */
import { BANDANAS } from "../../lib/og/picture.js";

const bandHex = (id) => (BANDANAS.find((b) => b.id === id) || {}).color || "#1F8585";
const grad = (id, stops, x1 = 0, y1 = 0, x2 = 1, y2 = 1) => `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" style="stop-color:${c};stop-opacity:${a}"/>`).join("")}</linearGradient>`;
const radial = (id, c, a = 1) => `<radialGradient id="${id}"><stop offset="0" style="stop-color:${c};stop-opacity:${a}"/><stop offset=".55" style="stop-color:${c};stop-opacity:${a * 0.45}"/><stop offset="1" style="stop-color:${c};stop-opacity:0"/></radialGradient>`;
export const svgWrap = (vb, body, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}"${o.w ? ` width="${o.w}"` : ""} ${o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`} style="display:block;max-width:100%;height:auto">${body}</svg>`;

/* ====================================================================
   THE ROOM: the Lodge, step 4, dressed. 400 by 250; the floor at 186.
   o: lamp (0 dark to 1 lit), rain (null, or the rain's place 0 to 1, or
   "still"), page (0 open to 1 turned), band (the rug), gorilla (expr).
   ==================================================================== */
const FY = 186;
const GLASS = [36, 46, 68, 70];

function wall() {
  let s = `<rect width="400" height="${FY}" fill="var(--vb-wall)"/>`;
  for (let i = 0; i < 11; i++) {
    const y = i * 17 - 2;
    s += `<path d="${rect(0, y + 1, 400, 3)}" fill="var(--vb-wall-hi)"/><path d="${rect(0, y + 12.5, 400, 4.5)}" fill="var(--vb-wall-lo)"/>`;
    // knots, here and there along the log
    for (let k = 0; k < 2; k++) { const x = (i * 97 + k * 181 + 40) % 380 + 10; s += `<path d="${ell(x, y + 8, 4, 2.2)}" fill="var(--vb-wall-lo)"/><path d="${ell(x - 0.8, y + 7.4, 1.8, 0.9)}" fill="var(--vb-wall-hi)"/>`; }
  }
  // the round log ends at the corner on the left
  for (let i = 0; i < 11; i++) s += shape(ell(4, i * 17 + 6.5, 7, 7.6), "wood", { lo: [2, 2], hi: [1.2, 1.2] }) + `<path d="${ell(4, i * 17 + 6.5, 3.2, 3.4)}" fill="var(--vb-wood-hi)" fill-opacity=".6"/>`;
  return s;
}

function floor() {
  let s = `<rect y="${FY}" width="400" height="${250 - FY}" fill="var(--vb-floor)"/>`;
  // boards running away from us, the seams in the floor's lo tone
  for (let i = -3; i < 14; i++) {
    const x0 = i * 34, x1 = 200 + (x0 - 200) * 1.45;
    s += `<path d="${poly([[x0, FY], [x0 + 1, FY], [x1 + 1.6, 250], [x1, 250]])}" fill="var(--vb-floor-lo)"/>`;
    s += `<path d="${poly([[x0 + 1, FY], [x0 + 4, FY], [x1 + 6, 250], [x1 + 1.6, 250]])}" fill="var(--vb-floor-hi)" fill-opacity=".55"/>`;
    const yb = FY + 10 + ((i * 23) % 44);
    const t = (yb - FY) / (250 - FY), xa = x0 + (x1 - x0) * t;
    s += `<path d="${rect(xa + 2, yb, 30 + 14 * t, 1.2)}" fill="var(--vb-floor-lo)"/>`;
  }
  s += `<path d="${rect(0, FY, 400, 5)}" fill="var(--vb-shadow)"/>`;
  s += shape(rect(0, FY - 6, 400, 6), "woodDark", { lo: [0, 2], hi: [0, 1.2] });
  return s;
}

function beam() {
  const id = uid("g");
  return grad(id, [[0, "var(--vb-shaft)", 1], [1, "var(--vb-shaft)", 0.15]], 0, 0, 0.6, 1)
    + `<path d="${poly([[36, 46], [104, 46], [236, 250], [118, 250], [36, 116]])}" fill="url(#${id})"/>`
    + `<path d="${poly([[104, 202], [186, 200], [236, 250], [118, 250]])}" fill="var(--vb-shaft)"/>`;
}

function view(o) {
  const [x, y, w, h] = GLASS;
  let s = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--vb-sky)"/>`
    + `<path d="${ell(x + 16, y + 14, 14, 14)}" fill="var(--vb-sky-hi)"/><path d="${ell(x + 16, y + 14, 7, 7)}" fill="var(--vb-sun)"/>`
    + `<path d="M${x + 30},${y + 22} c3,-5 10,-6 13,-2 c3,-3 9,-2 10,3 c4,0 5,5 1,6 h-23 c-4,0 -4,-6 -1,-7 z" fill="var(--vb-sky-hi)"/>`
    // far ridge, near hill, a tree: each its own plane of the leaf
    + `<path d="${smooth([[x - 4, y + 48], [x + 14, y + 40], [x + 34, y + 45], [x + 52, y + 36], [x + 72, y + 42], [x + 74, y + 74], [x - 4, y + 74]])}" fill="var(--vb-leaf-hi)" fill-opacity=".75"/>`
    + shape(smooth([[x - 6, y + 60], [x + 20, y + 52], [x + 44, y + 58], [x + 74, y + 50], [x + 76, y + 76], [x - 6, y + 76]]), "leaf", { lo: [0, 3], hi: [0, 1.5] })
    + shape(rect(x + 52, y + 42, 3.4, 18), "woodDark", { lo: [1.2, 0] })
    + shape(ell(x + 54, y + 36, 11, 10), "leaf", { lo: [3, 3], hi: [2, 2] });
  if (o.rain != null) {
    // rain: the view a step dimmer, streaks falling, drops on the glass
    s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(--vb-ink)" fill-opacity=".12"/>`;
    if (o.rain !== "still") {
      // two copies of the streaks, one above the other: the group falls
      // by one copy's height and starts again, so the loop has no seam.
      // The streaks lean with the rain (3.4 across for 10 down), and so
      // does the fall.
      let st = "";
      for (const off of [0, -84]) for (let k = 0; k < 16; k++) {
        const sx = x + ((k * 29) % w), sy = y - 14 + ((k * 41) % 84) + off;
        st += `<path d="M${r2(sx)},${r2(sy)} l-3.4,10" stroke="var(--vb-rain)" stroke-width="1.1" stroke-linecap="round"/>`;
      }
      const f = o.rain || 0;
      s += `<g id="rain-streaks" transform="translate(${r2(-28.56 * f)} ${r2(84 * f)})">${st}</g>`;
    }
    const drops = [[44, 62], [58, 90], [96, 100], [70, 56], [50, 104]];
    drops.forEach(([dx, dy]) => { s += `<path d="${ell(dx, dy, 1.6, 2)}" fill="var(--vb-sky-lo)"/><path d="${ell(dx - 0.5, dy - 0.6, 0.6, 0.7)}" fill="var(--vb-sky-hi)"/>`; });
    // one drop runs down the glass and leaves a wet trail
    const f = o.rain === "still" ? 0 : o.rain || 0;
    s += `<path id="rain-trail" d="${rect(85.5, 70, 1, 0.01 + 30 * f)}" fill="var(--vb-sky-hi)" fill-opacity=".6"/>`
      + `<g id="rain-drop" transform="translate(0 ${r2(30 * f)})"><path d="${ell(86, 70, 1.7, 2.2)}" fill="var(--vb-sky-lo)"/><path d="${ell(85.5, 69.3, 0.6, 0.8)}" fill="var(--vb-sky-hi)"/></g>`;
  }
  // the glass's sheen, from the upper left
  s += `<path d="${poly([[x, y + 24], [x + 24, y], [x + 34, y], [x, y + 34]])}" fill="#fff" fill-opacity=".22"/>`
    + `<path d="${poly([[x + 30, y + h], [x + w, y + 30], [x + w, y + 36], [x + 36, y + h]])}" fill="#fff" fill-opacity=".14"/>`;
  return inside(rect(x, y, w, h), s);
}

function windowParts(o) {
  return shape(rect(28, 38, 84, 86, 3), "woodDark", { lo: [2.5, 2.5], hi: [1.5, 1.5] })
    + view(o)
    + shape(rect(68.5, 46, 3, 70), "woodDark", { lo: [1, 0], hi: [0.8, 0] })
    + shape(rect(36, 79.5, 68, 3), "woodDark", { lo: [0, 1], hi: [0, 0.8] })
    + `<path d="${rect(28, 129, 88, 5)}" fill="var(--vb-wall-lo)"/>`
    + shape(rect(24, 122, 92, 7, 2), "wood", { lo: [1.5, 2], hi: [1, 1] })
    // a fern in a clay pot on the sill
    + shape("M88,122 L90,111 H102 L104,122 Z", ["#D98A5C", "#B8683C", "#8A4824"], { lo: [2, 0], hi: [1.2, 0] })
    + shape(rect(88.5, 109, 15, 3.4, 1.4), ["#D98A5C", "#B8683C", "#8A4824"], { lo: [0, 1] })
    + ["M96,110 C92,100 86,96 80,96 C86,99 90,104 94,111 Z", "M96,110 C96,98 100,92 106,90 C102,95 99,101 97.6,111 Z", "M96,110 C102,104 108,103 113,105 C107,105 102,107 97.5,111.5 Z", "M96,110 C93,104 92,98 94,92 C95,98 96,103 97,110 Z"]
      .map((d) => shape(d, "leaf", { lo: [0.8, 0.8], hi: [0.5, 0.5] })).join("");
}

function pictureFrame() {
  const pic = character("orangutan-pads", { size: 30, band: "gold", expr: "grin", tier: 2 }).replace("<svg ", `<svg x="135" y="65" `);
  return `<path d="M149,50 L132,62 M149,50 L166,62" stroke="var(--vb-woodDark-lo)" stroke-width=".9" fill="none"/><path d="${ell(149, 50, 1.6, 1.6)}" fill="var(--vb-brass)"/>`
    + `<path d="${rect(131, 61, 42, 46, 2)}" fill="var(--vb-wall-lo)"/>`
    + shape(rect(128, 58, 42, 46, 2), "woodDark", { lo: [2, 2], hi: [1.2, 1.2] })
    + shape(rect(132.5, 62.5, 33, 37), "paper", { hi: [0, 0], lo: [-1.2, -1.2] })
    + pic
    + shape(rect(140, 96, 18, 2.4, 1), "brass", { lo: [0, 0.8] });
}

/* Trophies on the shelf: six for step 4. Each is a list of shapes. */
const BR = "brass";
function cup(cx, by, k = 1) {
  const S = (x, y) => `${r2(cx + x * k)},${r2(by + y * k)}`;
  const bowl = `M${S(-7, -21)} L${S(7, -21)} C${S(7, -13)} ${S(4, -9)} ${S(1.6, -8)} L${S(1.6, -5)} L${S(-1.6, -5)} L${S(-1.6, -8)} C${S(-4, -9)} ${S(-7, -13)} ${S(-7, -21)} Z`;
  const handles = `M${S(-7, -19)} C${S(-12, -19)} ${S(-12, -12)} ${S(-6, -11.5)} L${S(-5.6, -13)} C${S(-9.6, -13.6)} ${S(-9.4, -17.4)} ${S(-7, -17.4)} Z M${S(7, -19)} C${S(12, -19)} ${S(12, -12)} ${S(6, -11.5)} L${S(5.6, -13)} C${S(9.6, -13.6)} ${S(9.4, -17.4)} ${S(7, -17.4)} Z`;
  return [[handles, BR, { lo: [0.8, 0.8] }], [bowl, BR, { lo: [2.4 * k, 1], hi: [1.4 * k, 0.8] }], [rect(cx - 5 * k, by - 5 * k, 10 * k, 5 * k, 1), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }]];
}
function medal(cx, by, ribbon) {
  const rb = bandTones(ribbon);
  return [[poly([[cx - 6, by - 22], [cx - 1, by - 22], [cx + 1.5, by - 11], [cx - 2.5, by - 11]]), rb, { lo: [1, 0] }],
    [poly([[cx + 1, by - 22], [cx + 6, by - 22], [cx + 2.5, by - 11], [cx - 1.5, by - 11]]), rb, { lo: [1, 0], hi: [0.6, 0] }],
    [ell(cx, by - 7, 6, 6), BR, { lo: [1.8, 1.8], hi: [1, 1] }],
    [ell(cx, by - 7, 3, 3), ["#E8C860", "#B88E22", "#8A6A12"], { hi: [0.8, 0.8] }],
    [rect(cx - 5, by - 1.5, 10, 1.5, 0.6), "woodDark", {}]];
}
function plaque(cx, by) {
  return [[rect(cx - 8, by - 22, 16, 22, 2.5), "woodDark", { lo: [1.6, 1.6], hi: [1, 1] }], [rect(cx - 5, by - 18, 10, 7, 1), BR, { lo: [0.8, 0.8], hi: [0.6, 0.6] }], [rect(cx - 4, by - 8, 8, 1.4), BR, {}]];
}
function star(cx, by) {
  const pts = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? 3.4 : 8; pts.push([cx + Math.cos(a) * rr, by - 15 + Math.sin(a) * rr]); }
  return [[rect(cx - 1.5, by - 8, 3, 4), BR, { lo: [0.8, 0] }], [poly(pts), BR, { lo: [1.6, 1.6], hi: [1, 1] }], [rect(cx - 6, by - 4.5, 12, 4.5, 1), "woodDark", { lo: [1, 1], hi: [0.6, 0.6] }]];
}
const drawParts = (parts, shadowOn = "wall") => parts.map(([d]) => `<path d="${d}" fill="var(--vb-${shadowOn}-lo)" transform="translate(2.6 1.4)"/>`).join("")
  + parts.map(([d, m, o]) => shape(d, m, o)).join("");

function trophyShelf() {
  const y = 86;
  let s = `<path d="${rect(186, y + 6, 118, 4)}" fill="var(--vb-wall-lo)"/>`
    + shape(poly([[196, y + 6], [204, y + 6], [196, y + 15]]), "woodDark", { lo: [1, 0] })
    + shape(poly([[286, y + 6], [294, y + 6], [294, y + 15]]), "woodDark", { lo: [1, 0] });
  const items = [cup(196, y, 1.05), medal(215, y, "#C8372D"), plaque(234, y), star(253, y), cup(272, y, 0.82), medal(290, y, "#1F8585")];
  s += items.map((p) => drawParts(p)).join("");
  s += shape(rect(184, y, 122, 6, 1.5), "woodDark", { lo: [0, 2], hi: [0, 1.2] });
  return s;
}

function book(x, by, w, h, color, lean = 0) {
  const t = bandTones(color);
  const d = rect(x, by - h, w, h, 1);
  const band = mix(color, "#E9CC74", 0.62);
  const inner = shape(d, t, { lo: [Math.min(2, w * 0.28), 0], hi: [Math.min(1.2, w * 0.16), 0] })
    + `<path d="${rect(x + 0.8, by - h + 3, w - 1.6, 1.3)}" fill="${band}"/><path d="${rect(x + 0.8, by - 5, w - 1.6, 1.3)}" fill="${band}"/>`;
  return lean ? `<g transform="rotate(${lean} ${x + w} ${by})">${inner}</g>` : inner;
}
function bookcase() {
  let s = `<path d="${rect(312, 26, 84, 164, 2)}" fill="var(--vb-shadow)"/>`
    + shape(rect(308, 22, 84, 164, 2), "woodDark", { lo: [2.5, 2.5], hi: [1.5, 1.5] })
    + `<path d="${rect(314, 28, 72, 154)}" fill="var(--vb-woodDark-lo)"/>`
    + `<path d="${rect(314, 28, 7, 154)}" fill="var(--vb-shadow)"/>`;
  const rows = [[70, 8], [116, 8], [162, 6]];
  let n = 0;
  for (const [y, count] of rows) {
    let x = 317;
    for (let i = 0; i < count; i++, n++) {
      const w = 6 + ((n * 7) % 4), h = 28 + ((n * 11) % 10);
      s += book(x, y, w, h, SPINES[n % SPINES.length]);
      x += w + 0.5;
    }
    if (y === 162) { s += book(x + 1, y, 7, 30, SPINES[3], 16); }
    s += `<path d="${rect(314, y, 72, 3)}" fill="var(--vb-shadow)" transform="translate(0 -3)" fill-opacity="0"/>`;
    s += shape(rect(314, y, 72, 5), "woodDark", { lo: [0, 1.6], hi: [0, 1] });
  }
  // three books lying flat in the bottom space, and a box
  [[318, 52, SPINES[1]], [320, 48, SPINES[6]], [317, 54, SPINES[2]]].forEach(([x, w, c], i) => { s += shape(rect(x, 180 - (i + 1) * 5.2, w, 5, 1), bandTones(c), { lo: [0, 1.4], hi: [0, 0.8] }); });
  s += shape(rect(356, 168, 26, 12, 1.5), "wood", { lo: [2, 1.5], hi: [1, 1] }) + `<path d="${rect(356, 172, 26, 1.2)}" fill="var(--vb-wood-lo)"/>`;
  // a small globe on the top shelf's end
  s += shape(rect(374, 66, 8, 4, 1), "brass", { lo: [0, 1] }) + shape(ell(378, 58, 7, 7), ["#7FB0C8", "#4E89A8", "#2F617C"], { lo: [2, 2], hi: [1.2, 1.2] })
    + `<path d="M374,55 c2,-2 5,-1 6,1 c-1,2 -4,4 -6,2 z M379,61 c2,0 4,1 3,3 c-2,0 -3,-1 -3,-3 z" fill="#6E9E4A"/>`;
  return s;
}

function lamp(level) {
  // every part of the light is drawn at every level, so anime.js tweens
  // their opacity and the bulb's color: LAMP below
  const glowId = uid("g");
  const L = lampAt(level);
  return radial(glowId, "#FFD978", 0.75) + `<path id="lamp-glow" d="${ell(214, 118, 56, 44)}" fill="url(#${glowId})" opacity="${L.glow}"/>`
      + `<path id="lamp-pool" d="${poly([[206, 116], [222, 112], [262, 140], [214, 140]])}" fill="#FFE7A0" fill-opacity="${L.pool}"/>`
    + shape(ell(196, 139, 10, 2.6), "brass", { lo: [0, 1], hi: [0, 0.6] })
    + shape("M194.6,138 L196.2,110.5 L210,104 L211,106.2 L198.4,112.2 L197.4,138 Z", "brass", { lo: [1, 0.6], hi: [0.6, 0.4] })
    + shape(ell(196.8, 111, 2, 2), "brass", { hi: [0.6, 0.6] })
    + `<path id="lamp-bulb" d="${ell(216, 115.4, 4.4, 3)}" fill="${L.bulb}" transform="rotate(32 216 115.4)"/>`
    + shape("M201,104 C203,98 210,96 215,99 L225,108 C223,113 216,118 211,119 Z", ["#3F7F66", "#2A6450", "#174636"], { lo: [2, 2], hi: [1.2, 1.2] })
    + `<path id="lamp-rim" d="M211,119 C216,118 223,113 225,108 L226.5,110 C224,115 217,120 211.6,121 Z" fill="#FFE7A0" fill-opacity="${L.rim}"/>`;
}
/* The lamp at a level from 0 (off) to 1 (lit). */
export const lampAt = (v) => ({ glow: r2(v), pool: r2(0.28 * v), rim: r2(v), bulb: v > 0 ? mix("#CFC6B0", "#FFF2BF", Math.min(1, v * 1.4)) : "#CFC6B0" });

/* The turning page at p, 0 (lying on the right) to 1 (on the left): the
   same five commands at every p, so it morphs. */
export function pageAt(p) {
  const sx = 256, th = p * Math.PI, ox = sx + 29 * Math.cos(th), lift = 15 * Math.sin(th);
  const midx = sx + (ox - sx) * 0.55, back = th > Math.PI / 2 ? -1 : 1;
  return {
    d: `M${sx},132 Q${r2(midx)},${r2(126.4 - lift * 1.25)} ${r2(ox)},${r2(129.4 - lift)} L${r2(ox + back * 1.4 * Math.sin(th))},${r2(139 - lift)} Q${r2(midx)},${r2(136.4 - lift * 1.25)} ${sx},141 Z`,
    shadow: ell(sx + (ox - sx) * 0.5, 138, Math.abs(ox - sx) * 0.5 + 2, 2.4 * Math.sin(th) + 0.01),
  };
}

function openBook(p) {
  // the cover, then the two pages; the turning page lifts from the right
  const sx = 256;
  let s = `<path d="${ell(258, 141, 34, 3.2)}" fill="var(--vb-shadow)"/>`
    + shape("M224,131.5 Q240,128 256,133 Q272,128 288,131.5 L289,141.5 Q272,139 256,143 Q240,139 223,141.5 Z", bandTones("#7A3029"), { lo: [0, 1.2] })
    + shape("M256,132 Q241,126.4 227,129.4 L225.6,139 Q241,136.4 256,141 Z", "page", { lo: [0, 1.2], hi: [0.8, 0.8] })
    + shape("M256,132 Q271,126.4 285,129.4 L286.4,139 Q271,136.4 256,141 Z", "page", { lo: [1.6, 1.2] });
  const lines = (x0, dir) => { let o = ""; for (let i = 0; i < 4; i++) { const y = 131.6 + i * 2; o += `<path d="${rect(dir > 0 ? x0 + 3 : x0 - 25, y - (dir > 0 ? 0 : 0), 22 - (i === 3 ? 8 : 0), 0.7)}" fill="var(--vb-text-line)"/>`; } return o; };
  s += lines(sx, 1) + lines(sx, -1);
  s += `<path d="${rect(255.4, 131.8, 1.2, 9.4)}" fill="var(--vb-page-lo)"/>`;
  {
    // the turning page is always there; at rest it lies on the right page
    const pg = pageAt(p);
    s += `<g id="page-g" opacity="${p > 0.01 && p < 0.99 ? 1 : 0}"><path id="page-shadow" d="${pg.shadow}" fill="var(--vb-shadow)"/>`
      + `<path id="page-turn" d="${pg.d}" fill="var(--vb-page)"/>`
      + `<path id="page-edge" d="${pg.d}" fill="none" stroke="var(--vb-page-lo)" stroke-width=".6" stroke-linejoin="round"/></g>`;
  }
  s += shape("M266,133 L268.4,133 L268.4,147 L267.2,145.6 L266,147 Z", bandTones("#C8372D"), { lo: [0.6, 0] });
  return s;
}

function desk(o) {
  return `<path d="${poly([[178, 186], [304, 186], [318, 196], [190, 196]])}" fill="var(--vb-shadow)"/>`
    + shape(rect(183, 157, 7, 29, 1), "wood", { lo: [2, 0], hi: [1, 0] })
    + shape(rect(290, 157, 7, 29, 1), "wood", { lo: [2, 0], hi: [1, 0] })
    + shape(rect(180, 146, 120, 13, 1.5), "wood", { lo: [1.5, 2.5], hi: [0.8, 0.8] })
    + `<path d="${rect(180, 146, 120, 2.4)}" fill="var(--vb-wood-lo)"/>`
    + shape(rect(222, 149.5, 36, 7.5, 1.5), "wood", { lo: [-1, -1], hi: [-0.6, -0.6] })
    + shape(ell(240, 153.2, 1.8, 1.8), "brass", { hi: [0.5, 0.5] })
    + shape(rect(176, 140, 128, 7, 2), "wood", { lo: [1.5, 2], hi: [0.8, 1] })
    // a tin mug
    + `<path d="${ell(296, 140, 6, 1.6)}" fill="var(--vb-shadow)"/>`
    + shape("M300.5,130 C305,130 305,137 300.5,137 L300.5,135.2 C302.6,135.2 302.6,131.8 300.5,131.8 Z", "stone", { lo: [0.6, 0.6] })
    + shape(rect(290, 128.5, 11, 11, 1.4), "stone", { lo: [2.2, 0], hi: [1.2, 0] })
    + shape(ell(295.5, 128.6, 5.5, 1.3), "stone", { hi: [0, 0] }).replace(`fill="var(--vb-stone)"`, `fill="var(--vb-hole)"`)
    + openBook(o.page || 0)
    + lamp(o.lamp ?? 1);
}

function rug(band) {
  const t = bandTones(bandHex(band));
  const cx = 178, cy = 222;
  let s = `<path d="${ell(cx, cy + 2.4, 118, 20)}" fill="${t[2]}"/>`
    + `<path d="${ell(cx, cy, 118, 20)}" fill="${t[1]}"/>`
    + `<path fill-rule="evenodd" d="${ell(cx, cy, 104, 16)} ${ell(cx, cy, 97, 13.6)}" fill="${t[0]}"/>`
    + `<path fill-rule="evenodd" d="${ell(cx, cy, 88, 11.6)} ${ell(cx, cy, 85, 10.6)}" fill="${t[2]}"/>`;
  for (let i = -3; i <= 3; i++) { const x = cx + i * 22; s += `<path d="${poly([[x, cy - 5], [x + 5.5, cy], [x, cy + 5], [x - 5.5, cy]])}" fill="${i % 2 ? t[0] : mix(t[1], "#FFF8EC", 0.55)}"/>`; }
  for (let i = 0; i < 9; i++) { s += `<path d="${rect(cx - 122 - 0, cy - 9 + i * 2.2, 5, 0.9)}" fill="${t[0]}"/><path d="${rect(cx + 117, cy - 9 + i * 2.2, 5, 0.9)}" fill="${t[2]}"/>`; }
  return s;
}

/* The room's drawing alone (the 400 by 250 box). */
export function roomBody(o = {}) {
  const k = 0.27, gx = 78 - 92 * k, gy = 232 - 456 * k;
  return wall() + floor() + beam() + windowParts(o) + pictureFrame() + trophyShelf() + bookcase()
    + rug(o.band || "teal")
    + `<path d="${poly([[104, 202], [186, 200], [236, 250], [118, 250]])}" fill="var(--vb-shaft)" fill-opacity=".6"/>`
    + desk(o)
    + `<path d="${ell(122, 231, 40, 5)}" fill="var(--vb-shadow)"/>`
    + `<g transform="translate(${r2(gx)} ${r2(gy)}) scale(${k})">${gorillaBody({ cut: "whole", expr: o.gorilla || "grin", tier: 2, band: o.gband || "own" })}</g>`;
}
export const room = (o = {}) => svgWrap("0 0 400 250", roomBody(o), { w: o.w, label: o.label || "Your quarters, the Lodge: a log room with a window, a trophy shelf, a bookcase, a desk with a lamp and an open book, your picture on the wall, a rug, and the gorilla" });

/* A part of the room, cut to a box, for a strip of frames. */
export const roomCrop = (vb, o = {}) => svgWrap(vb, roomBody(o), { w: o.w });

/* ====================================================================
   THE CAMP GROUND. 400 by 250.
   o: band (the camp's color), members (four bandana ids), fire (the
   flicker's phase, 0 to 1), flag (the wave's phase, 0 to 1), still.
   ==================================================================== */
function pine(x, y, h, w) {
  const tiers = 3; let s = "";
  s += shape(rect(x - 1.4, y - h * 0.22, 2.8, h * 0.22), "woodDark", { lo: [1, 0] });
  for (let i = 0; i < tiers; i++) {
    const ty = y - h * 0.18 - i * h * 0.24, tw = w * (1 - i * 0.24), th = h * 0.42;
    // a tier is two planes: the lit left, the shaded right
    s += `<path d="${poly([[x, ty - th], [x - tw, ty], [x, ty + 1.5]])}" fill="var(--vb-leaf)"/>`
      + `<path d="${poly([[x, ty - th], [x + tw, ty], [x, ty + 1.5]])}" fill="var(--vb-leaf-lo)"/>`
      + `<path d="${poly([[x, ty - th], [x - tw * 0.42, ty - th * 0.5], [x - tw * 0.2, ty - th * 0.48]])}" fill="var(--vb-leaf-hi)"/>`;
  }
  return s;
}

function compass(cx, cy, r, fill) {
  return `<path fill-rule="evenodd" d="${ell(cx, cy, r, r)} ${ell(cx, cy, r * 0.74, r * 0.74)}" fill="${fill}"/>`
    + `<path d="${poly([[cx, cy - r * 0.62], [cx + r * 0.22, cy], [cx, cy + r * 0.62], [cx - r * 0.22, cy]])}" fill="${fill}"/>`
    + `<path d="${poly([[cx, cy - r * 0.62], [cx + r * 0.22, cy], [cx, cy]])}" fill="${fill}" fill-opacity=".6"/>`;
}

function gate(band) {
  const t = bandTones(bandHex(band));
  return `<path d="${ell(46, 180, 34, 4)}" fill="var(--vb-shadow)"/>`
    + shape(rect(20, 98, 8, 82, 2), "wood", { lo: [2.5, 0], hi: [1.4, 0] })
    + shape(rect(62, 98, 8, 82, 2), "wood", { lo: [2.5, 0], hi: [1.4, 0] })
    + shape(rect(12, 100, 66, 7, 2.5), "wood", { lo: [0, 2.2], hi: [0, 1.2] })
    + shape(rect(18, 113, 54, 4.5, 2), "wood", { lo: [0, 1.6], hi: [0, 1] })
    + [[20, 101], [62, 101]].map(([x, y]) => shape(rect(x - 1, y - 1, 10, 3, 1), "woodDark", { lo: [0, 1] })).join("")
    // the camp's emblem on a round board in the camp's color
    + `<path d="${ell(47.5, 92.5, 13, 13)}" fill="var(--vb-shadow)"/>`
    + shape(ell(45, 90, 13, 13), t, { lo: [3, 3], hi: [1.6, 1.6] })
    + compass(45, 90, 8.6, "var(--vb-paper)");
}

function lanterns(level = 1) {
  const pts = (x0, y0, x1, y1, sag, n) => Array.from({ length: n }, (_, i) => { const u = (i + 0.5) / n; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + sag * 4 * u * (1 - u)]; });
  const runs = [[70, 102, 199, 74, 18, 5], [201, 74, 384, 98, 22, 7]];
  let s = shape(rect(380, 94, 5, 92, 1.5), "wood", { lo: [1.6, 0], hi: [1, 0] });
  for (const [x0, y0, x1, y1, sag] of runs) s += `<path d="M${x0},${y0} Q${(x0 + x1) / 2},${(y0 + y1) / 2 + sag * 2} ${x1},${y1}" stroke="var(--vb-woodDark-lo)" stroke-width=".9" fill="none"/>`;
  const glow = uid("g");
  s += radial(glow, "#FFD978", 0.7);
  for (const run of runs) for (const [x, y] of pts(...run)) {
    s += `<path d="${ell(x, y + 6, 9, 9)}" fill="url(#${glow})" opacity="var(--lantern-glow, .7)"/>`
      + `<path d="M${r2(x)},${r2(y)} v2" stroke="var(--vb-woodDark-lo)" stroke-width=".8"/>`
      + shape(rect(x - 3.2, y + 2, 6.4, 8, 2.6), ["#FFE6A6", "#F2BE5C", "#C98A2E"], { lo: [1.6, 1], hi: [1, 0.6] })
      + `<path d="${rect(x - 2, y + 1.4, 4, 1.4, 0.5)}" fill="var(--vb-woodDark)"/><path d="${rect(x - 2, y + 9.6, 4, 1.2, 0.5)}" fill="var(--vb-woodDark)"/>`;
  }
  return s;
}

/* The flag: the camp's bandana flown from the pole, its band and its two
   tails. Every frame has the same points (a morph for anime.js). */
/* ---- cloth in the wind ---------------------------------------------
   A wave that travels from the pole to the fly: the cloth's two edges
   are the same number of points at every phase, the bunching of the
   cloth pulls the fly in a little at each crest, and the light on the
   folds is a gradient across the fly whose stops are the slope of the
   wave at that point (a fold facing up and left is lit, one facing
   down and right in shade). So the flag is one path morph and two
   gradients of stop opacities, and the light stays upper left as it
   moves. */
const segs = (pts) => smooth(pts, false).replace(/^M[^C]*/, "");
const ptxt = ([x, y]) => `${r2(x)},${r2(y)}`;
export function clothAt(o, ph, amp = 1) {
  const { x0, y0, L, H, N, A, taper = 0.18, k = 1.1 } = o;
  const wv = (u, p) => amp * A * Math.pow(u, 0.85) * Math.sin(2 * Math.PI * (k * u - p));
  const top = [], bot = [];
  for (let i = 0; i <= N; i++) {
    const u = i / N, bunch = amp * 1.4 * u * (1 + Math.cos(2 * Math.PI * (k * u - ph))) / 2;
    const x = x0 + L * u - bunch;
    top.push([x, y0 + wv(u, ph) + 2.4 * u]);
    bot.push([x, y0 + H * (1 - taper * u) + wv(u, ph - 0.035) + 0.8 * u]);
  }
  const cloth = `M${ptxt(top[0])}${segs(top)} L${ptxt(bot[N])}${segs(bot.slice().reverse())} Z`;
  // the hem in shade along the bottom edge, and the bandana's paper fold line
  const hemIn = bot.map(([x, y], i) => [x, y - 2.4 + 0.8 * (i / N)]);
  const hem = `M${ptxt(bot[0])}${segs(bot)} L${ptxt(hemIn[N])}${segs(hemIn.slice().reverse())} Z`;
  const l1 = top.map((p, i) => [p[0], p[1] + (bot[i][1] - p[1]) * 0.3]).slice(1, N);
  const l2 = top.map((p, i) => [p[0], p[1] + (bot[i][1] - p[1]) * (0.3 + 0.14 * (1 - 0.6 * i / N))]).slice(1, N);
  const line = `M${ptxt(l1[0])}${segs(l1)} L${ptxt(l2[l2.length - 1])}${segs(l2.slice().reverse())} Z`;
  // the slope of the wave across the fly: the light on the folds
  const S = 12, stops = [];
  for (let i = 0; i <= S; i++) {
    const u = i / S, e = 0.01, sl = (wv(Math.min(1, u + e), ph) - wv(Math.max(0, u - e), ph)) / ((Math.min(1, u + e) - Math.max(0, u - e)) * L);
    stops.push({ u, lo: r2(Math.min(0.85, Math.max(0, sl * 2.2))), hi: r2(Math.min(0.85, Math.max(0, -sl * 2.2))) });
  }
  return { cloth, hem, line, stops, top, bot };
}
const tailAt = (x0, y0, dy, len, w0, ph, amp) => {
  const c = []; for (let i = 0; i <= 7; i++) { const u = i / 7; c.push([x0 + len * u, y0 + dy + 9 * u + amp * 2.2 * Math.pow(u, 1.2) * Math.sin(2 * Math.PI * (1.1 * u - ph))]); }
  const L = c.map(([x, y], i) => [x, y - w0 * (1 - i / 8.5) / 2]), R = c.map(([x, y], i) => [x, y + w0 * (1 - i / 8.5) / 2]);
  return `M${ptxt(L[0])}${segs(L)} L${ptxt(R[7])}${segs(R.slice().reverse())} Z`;
};
export const FLAG = { x0: 202, y0: 36, L: 70, H: 21, N: 16, A: 4.6 };
export function flagAt(ph, amp = 1) {
  const c = clothAt(FLAG, ph, amp);
  return { ...c, tail1: tailAt(204, FLAG.y0 + FLAG.H, -4, 22, 8, ph + 0.1, amp), tail2: tailAt(204, FLAG.y0 + FLAG.H, -1, 16, 7, ph + 0.25, amp) };
}
function gradStops(id, color, list, key) {
  return `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${FLAG.x0}" y1="0" x2="${FLAG.x0 + FLAG.L}" y2="0">`
    + list.map((s, i) => `<stop id="${id}-${i}" offset="${s.u}" stop-color="${color}" style="stop-opacity:${s[key]}"/>`).join("") + `</linearGradient>`;
}
function flag(band, phase, amp = 1) {
  const t = bandTones(bandHex(band));
  const f = flagAt(phase, amp);
  return gradStops("flag-lo", t[2], f.stops, "lo") + gradStops("flag-hi", t[0], f.stops, "hi")
    + `<path class="flag-cloth" d="${f.cloth}" fill="${t[1]}"/>`
    + `<path class="flag-cloth" d="${f.cloth}" fill="url(#flag-lo)"/>`
    + `<path class="flag-cloth" d="${f.cloth}" fill="url(#flag-hi)"/>`
    + `<path id="flag-hem" d="${f.hem}" fill="${t[2]}"/>`
    + `<path id="flag-line" d="${f.line}" fill="var(--vb-paper)"/>`
    + `<path id="flag-tail1" d="${f.tail1}" fill="${t[1]}"/>`
    + `<path id="flag-tail2" d="${f.tail2}" fill="${t[2]}"/>`
    + shape(ell(203.6, FLAG.y0 + FLAG.H - 2, 3.4, 4), t, { lo: [1, 1], hi: [0.6, 0.6] });
}

/* A member's pennant: the same cloth, small, coming to a point. */
export const pennantSpec = (x, y) => ({ x0: x, y0: y, L: 16, H: 8.5, N: 8, A: 1.5, taper: 0.82, k: 0.9 });
function pennant(id, x, y, color, phase, amp = 1) {
  const t = bandTones(color);
  const c = clothAt(pennantSpec(x, y), phase, amp);
  return `<path id="${id}-cloth" d="${c.cloth}" fill="${t[1]}"/><path id="${id}-hem" d="${c.hem}" fill="${t[2]}"/>`;
}

/* A tent to the room's standard: the gable facing us lit from the left,
   the long side in shade, the ridge catching the light, the canvas
   sagging a little between its poles, the door flap rolled and tied
   back, guy ropes to wooden stakes, and the member's pennant on the
   front pole. */
function tent(id, cx, by, k, color, phase, amp) {
  const S = (x, y) => [cx + x * k, by + y * k], P = (x, y) => ptxt(S(x, y));
  const A = [0, -42], B = [23, -48], FR = [27, 0], FL = [-29, 0], BR = [48, -6];
  let s = `<path d="${ell(cx + 16 * k, by + 1.4 * k, 44 * k, 4.6 * k)}" fill="var(--vb-shadow)"/>`;
  // guy ropes, then their stakes
  const ropes = [[A, [-46, 6]], [B, [70, 0]], [FR, [44, 6]]];
  s += ropes.map(([a, b]) => `<path d="M${P(...a)} L${P(...b)}" stroke="var(--vb-woodDark-lo)" stroke-width="${r2(0.55 * k + 0.25)}" stroke-linecap="round" fill="none"/>`).join("");
  s += ropes.map(([, b]) => `<path d="M${P(b[0] - 1.2, b[1] + 1)} L${P(b[0] + 1.2, b[1] + 1)} L${P(b[0] + 0.6, b[1] - 4)} L${P(b[0] - 0.6, b[1] - 4)} Z" fill="var(--vb-wood)"/>`).join("");
  // the long side, in shade, sagging between the ridge and the ground
  const side = `M${P(...A)} L${P(...B)} Q${P(37, -26)} ${P(...BR)} L${P(...FR)} Q${P(12.5, -22)} ${P(...A)} Z`;
  s += `<path d="${side}" fill="var(--vb-canvas-lo)"/>`
    + `<path d="M${P(1.2, -40)} L${P(23, -46)} L${P(24, -43.6)} L${P(2.6, -37.6)} Z" fill="var(--vb-canvas)"/>`
    + `<path d="M${P(10, -21)} Q${P(24, -27)} ${P(37.4, -27)}" stroke="var(--vb-hole)" stroke-opacity=".25" stroke-width="${r2(0.5 * k)}" fill="none"/>`;
  // the gable, lit from the left: its own hi band along the left edge,
  // widest at the top, and its lo along the ground to the right
  const gable = `M${P(...A)} Q${P(13, -20)} ${P(...FR)} L${P(...FL)} Q${P(-14, -20)} ${P(...A)} Z`;
  s += `<path d="${gable}" fill="var(--vb-canvas)"/>`
    + inside(gable, `<path d="M${P(...A)} Q${P(-14, -20)} ${P(...FL)} L${P(-22, 0)} Q${P(-9, -22)} ${P(0, -38)} Z" fill="var(--vb-canvas-hi)"/>`
      + `<path d="M${P(4, 0)} L${P(...FR)} L${P(20, -10)} Q${P(12, -4)} ${P(4, 0)} Z" fill="var(--vb-canvas-lo)" fill-opacity=".7"/>`);
  // the door: dark inside, the flap rolled back on the left and tied
  s += `<path d="M${P(0, -30)} Q${P(5, -14)} ${P(10, 0)} L${P(-10, 0)} Q${P(-5, -14)} ${P(0, -30)} Z" fill="var(--vb-hole)"/>`
    + `<path d="M${P(0, -30)} Q${P(-6, -16)} ${P(-10, 0)} L${P(-17, 0)} Q${P(-14, -8)} ${P(-11, -14)} Q${P(-5, -22)} ${P(0, -30)} Z" fill="var(--vb-canvas-hi)"/>`
    + `<path d="M${P(-11, -14)} Q${P(-13, -7)} ${P(-17, 0)} L${P(-14.5, 0)} Q${P(-11.5, -7)} ${P(-11, -14)} Z" fill="var(--vb-canvas-lo)"/>`
    + `<path d="${ell(...S(-11.4, -13.6), 1.5 * k, 1.1 * k)}" fill="var(--vb-woodDark)"/>`;
  // the front pole above the ridge, its brass knob, the pennant
  const top = S(0, -57);
  s += `<path d="${rect(top[0] - 0.8 * k, top[1], 1.6 * k, 15 * k)}" fill="var(--vb-woodDark)"/><path d="${ell(top[0], top[1], 1.5 * k, 1.5 * k)}" fill="var(--vb-brass)"/>`
    + pennant(id, top[0] + 0.8 * k, top[1] + 1.2 * k, color, phase, amp);
  return s;
}

/* The fire: three flames, each a closed path of eight points whose
   height and sway follow the phase, out of step with one another. */
export function flamesAt(ph, still = false) {
  const f = (cx, by, h, w, sway) => smooth([[cx - w, by], [cx - w * 0.85 + sway * 0.2, by - h * 0.42], [cx - w * 0.25 + sway * 0.7, by - h * 0.8], [cx + sway, by - h], [cx + w * 0.4 + sway * 0.6, by - h * 0.7], [cx + w * 0.9 + sway * 0.2, by - h * 0.36], [cx + w, by], [cx, by + w * 0.35]]);
  const a = 2 * Math.PI * ph, k = still ? 0 : 1;
  return {
    a: f(200, 214, 30 + k * 4 * Math.sin(a), 14, k * 3.2 * Math.sin(a + 1)),
    b: f(199, 214, 21 + k * 3.4 * Math.sin(a + 2.1), 10, k * -2.6 * Math.sin(a + 0.4)),
    c: f(198.4, 213, 12 + k * 2.6 * Math.sin(a + 4), 6, k * 1.8 * Math.sin(a + 2.6)),
    glow: r2(1 + k * 0.07 * Math.sin(a + 0.6)),
    sparks: [0, 1, 2, 3].map((i) => { const u = (ph + i / 4) % 1; return { x: r2(8 * Math.sin(i * 2.3 + u * 6)), y: r2(-u * 46), o: r2(still ? 0 : 1 - u) }; }),
  };
}
function fire(ph, still) {
  const glow = uid("g"), F = flamesAt(ph, still);
  let s = radial(glow, "#FFB347", 0.9) + `<g id="fire-glow" transform="translate(200 210) scale(${F.glow}) translate(-200 -210)"><path d="${ell(200, 210, 74, 34)}" fill="url(#${glow})" opacity="var(--fire-glow, .55)"/></g>`;
  const stones = [[176, 216], [184, 222], [196, 224.5], [209, 224], [221, 220], [226, 213], [174, 209]];
  s += stones.map(([x, y], i) => shape(ell(x, y, 6 + (i % 2), 4.2), "stone", { lo: [1.6, 1.4], hi: [1, 1] })).join("");
  s += shape("M182,219 L216,205 L219,210 L185,224 Z", "wood", { lo: [0, 2], hi: [0, 1] }) + `<path d="${ell(184, 221.5, 3, 3.2)}" fill="var(--vb-wood-hi)"/>`
    + shape("M182,207 L218,219 L216,224 L180,212 Z", "wood", { lo: [0, 2], hi: [0, 1] }) + `<path d="${ell(217, 221.5, 3, 3.2)}" fill="var(--vb-wood-hi)"/>`;
  s += `<path id="fire-a" d="${F.a}" fill="${FIRE[2]}"/><path id="fire-b" d="${F.b}" fill="${FIRE[1]}"/><path id="fire-c" d="${F.c}" fill="${FIRE[0]}"/>`;
  s += F.sparks.map((sp, i) => `<g id="spark-${i}" transform="translate(${sp.x} ${sp.y})" opacity="${sp.o}"><path d="${ell(200, 200, 0.9, 0.9)}" fill="${FIRE[0]}"/></g>`).join("");
  return s;
}
function messTable() {
  return `<path d="${poly([[240, 232], [310, 232], [318, 238], [246, 238]])}" fill="var(--vb-shadow)"/>`
    + shape(rect(244, 214, 4, 18, 1), "wood", { lo: [1.4, 0] }) + shape(rect(300, 214, 4, 18, 1), "wood", { lo: [1.4, 0] })
    + shape(rect(236, 222, 76, 3.4, 1.2), "wood", { lo: [0, 1.2], hi: [0, 0.6] }).replace(/^/, "")
    + shape(poly([[242, 206], [306, 206], [312, 212], [238, 212]]), "wood", { hi: [0, 0.8] }).replace(`fill="var(--vb-wood)"`, `fill="var(--vb-wood-hi)"`)
    + shape(rect(238, 212, 74, 4, 1), "wood", { lo: [0, 1.4] })
    // a pot, two mugs, a plate
    + shape("M252,206 C252,199 266,199 266,206 Z", "stone", { lo: [2, 0.6], hi: [1, 0.6] }).replace(`fill="var(--vb-stone)"`, `fill="var(--vb-ink)"`)
    + shape(rect(250.5, 204.6, 17, 2, 1), "stone", {})
    + shape(rect(276, 201, 5, 6, 1), "stone", { lo: [1.4, 0], hi: [0.8, 0] }) + shape(rect(288, 201.5, 5, 5.5, 1), "stone", { lo: [1.4, 0], hi: [0.8, 0] })
    + shape(ell(299, 207.4, 6, 1.4), "paper", { lo: [0, 0.6] });
}

export function campBody(o = {}) {
  const band = o.band || "teal";
  const members = o.members || ["red", "gold", "blue", "pink"];
  const ph = o.flag ?? 0, amp = o.still ? 0.35 : 1;
  let s = `<rect width="400" height="250" fill="var(--vb-campSky)"/>`
    + `<path d="${ell(56, 40, 22, 22)}" fill="var(--vb-campSky-hi)"/><path d="${ell(56, 40, 12, 12)}" fill="var(--vb-sun)"/>`
    + [[120, 22], [160, 48], [250, 18], [300, 40], [350, 14], [96, 60], [380, 52], [210, 44], [28, 80]].map(([x, y], i) => `<path d="${ell(x, y, 1 + (i % 3) * 0.35, 1 + (i % 3) * 0.35)}" fill="var(--vb-star)"/>`).join("")
    + `<path d="M230,30 c4,-7 14,-8 18,-2 c5,-4 13,-2 14,4 c6,0 7,8 1,9 h-33 c-6,0 -6,-9 0,-11 z" fill="var(--vb-campSky-hi)"/>`
    + `<path d="${smooth([[-10, 110], [40, 92], [100, 102], [160, 86], [230, 98], [300, 84], [360, 96], [410, 90], [410, 140], [-10, 140]])}" fill="var(--vb-leaf-lo)" fill-opacity=".35"/>`;
  // the tree line, back to front
  for (let i = 0; i < 16; i++) { const x = i * 27 + (i % 3) * 5 - 6, h = 44 + ((i * 13) % 20); s += pine(x, 136 + (i % 2) * 3, h, 12 + (i % 3) * 2); }
  // the ground and the trodden clearing
  s += shape(smooth([[-10, 132], [60, 126], [140, 132], [220, 126], [300, 132], [410, 126], [410, 260], [-10, 260]]), "grass", { hi: [0, 2] })
    + shape(ell(206, 206, 182, 40), "dirt", { lo: [0, -2.5], hi: [0, 0] });
  s += gate(band) + lanterns();
  // the back two tents, then the pole and its flag
  s += tent("pen-0", 126, 160, 0.78, bandHex(members[0]), ph + 0.2, amp) + tent("pen-1", 296, 158, 0.78, bandHex(members[1]), ph + 0.55, amp);
  s += `<path d="${ell(205, 191, 9, 2)}" fill="var(--vb-shadow)"/>` + shape(rect(199, 34, 3, 158, 1.2), "stone", { lo: [1.2, 0], hi: [0.7, 0] }) + shape(ell(200.5, 32, 3, 3), "brass", { lo: [1, 1], hi: [0.6, 0.6] })
    + flag(band, ph, amp);
  s += fire(o.fire ?? 0, o.still);
  s += messTable();
  s += tent("pen-2", 98, 232, 1, bandHex(members[2]), ph + 0.4, amp) + tent("pen-3", 346, 236, 1, bandHex(members[3]), ph + 0.75, amp);
  // grass tufts in front
  for (const [x, y] of [[20, 238], [156, 244], [232, 246], [384, 240], [60, 196], [330, 190]]) s += [[-3, -7], [0, -9], [3, -6]].map(([dx, dy]) => `<path d="M${x - 1},${y} L${x + dx},${y + dy} L${x + 1},${y} Z" fill="var(--vb-grass-lo)"/>`).join("");
  return s;
}
export const camp = (o = {}) => svgWrap("0 0 400 250", campBody(o), { w: o.w, label: o.label || "Your camp's ground: four tents, each flying its member's color, a fire, the camp's flag on a pole, a string of lanterns, a mess table, and the camp's emblem on the gate" });
export const campCrop = (vb, o = {}) => svgWrap(vb, campBody(o), { w: o.w });

/* ====================================================================
   THE MOTIONS, as anime.js would run them (motion.mjs runs them). Each
   is a drawing at its still (what less motion shows), the box it is
   cut to, and its animations: a selector, the properties with their
   keyframes (made by the same functions that draw the stills), and the
   timing. anime.js tweens between keyframes; a morph is a path whose
   keyframes all have the same commands and the same count of numbers.
   ==================================================================== */
const K = (n, f) => Array.from({ length: n + 1 }, (_, i) => f((i % n) / n));   // a loop: the last frame is the first
export function motions(headSvg) {
  const flagK = K(12, (p) => flagAt(p));
  const fireK = K(8, (p) => flamesAt(p));
  const stopsK = (key) => flagK[0].stops.map((_, i) => flagK.map((f) => f.stops[i][key]));
  const pens = [0, 1, 2, 3].map((i) => {
    const sp = [[126, 160, 0.78], [296, 158, 0.78], [98, 232, 1], [346, 236, 1]][i], ph0 = [0.2, 0.55, 0.4, 0.75][i];
    const [cx, by, k] = sp, x = cx + 0.8 * k, y = by - 57 * k + 1.2 * k;
    const ks = K(8, (p) => clothAt(pennantSpec(x, y), p + ph0));
    return [{ sel: `#pen-${i}-cloth`, props: { d: ks.map((c) => c.cloth) } }, { sel: `#pen-${i}-hem`, props: { d: ks.map((c) => c.hem) } }];
  }).flat();
  return [
    { id: "blink", name: "A blink", time: "0.18 seconds, every 1.6 to 4 seconds", svg: headSvg.blink, size: 220,
      still: "The eyes open.", loopDelay: 1600,
      anims: [{ sel: "[data-move=lid]", props: { d: "lid" }, duration: 180, ease: "inOutQuad" }, { sel: "[data-move=lid-shade]", props: { d: "lid-shade" }, duration: 180, ease: "inOutQuad" }] },
    { id: "tails", name: "The bandana's tails in a breeze", time: "1.6 seconds, a loop", svg: headSvg.tails, size: 220,
      still: "The tails at rest.",
      anims: [{ sel: "[data-move=tails]", origin: "281px 112px", props: { rotate: [0, -6, -10, -5, 0] }, duration: 1600, ease: "inOutSine", loop: true }] },
    { id: "lamp", name: "The lamp lights", time: "0.7 seconds, once, on a day you typed", svg: roomCrop("172 80 100 66", { lamp: 1 }), vb: "172 80 100 66",
      still: "The lamp lit.", once: true,
      anims: [{ sel: "#lamp-glow", props: { opacity: [0, 0.35, 1] }, duration: 700, ease: "outQuad" }, { sel: "#lamp-pool", props: { fillOpacity: [0, 0.28] }, duration: 700, ease: "outQuad" },
        { sel: "#lamp-rim", props: { fillOpacity: [0, 1] }, duration: 700, ease: "outQuad" }, { sel: "#lamp-bulb", props: { fill: ["#CFC6B0", "#FFF2BF"] }, duration: 450, ease: "outQuad" }] },
    { id: "rain", name: "Rain on the window", time: "1.2 seconds, a loop", svg: roomCrop("24 36 96 98", { rain: 0 }), vb: "24 36 96 98", stillSvg: roomCrop("24 36 96 98", { rain: "still" }),
      still: "The drops on the glass, no streaks.",
      anims: [{ sel: "#rain-streaks", props: { translateX: [0, -28.56], translateY: [0, 84] }, duration: 1200, ease: "linear", loop: true },
        { sel: "#rain-drop", props: { translateY: [0, 30], opacity: [0, 1, 1, 1, 0] }, duration: 1200, ease: "inQuad", loop: true },
        { sel: "#rain-trail", props: { d: [rect(85.5, 70, 1, 0.01), rect(85.5, 70, 1, 30)], opacity: [0, 1, 1, 1, 0] }, duration: 1200, ease: "inQuad", loop: true }] },
    { id: "page", name: "A page turns", time: "0.9 seconds, once, after you typed in the book", svg: roomCrop("218 108 78 40", { page: 0 }), vb: "218 108 78 40",
      still: "The book open.", once: true,
      anims: [{ sel: "#page-turn", props: { d: K(8, (p) => p).map((_, i) => pageAt(i / 8).d) }, duration: 900, ease: "inOutSine" },
        { sel: "#page-edge", props: { d: K(8, (p) => p).map((_, i) => pageAt(i / 8).d) }, duration: 900, ease: "inOutSine" },
        { sel: "#page-shadow", props: { d: K(8, (p) => p).map((_, i) => pageAt(i / 8).shadow) }, duration: 900, ease: "inOutSine" },
        { sel: "#page-g", props: { opacity: [0, 1, 1, 1, 1, 1, 1, 1, 0] }, duration: 900, ease: "linear" }] },
    { id: "fire", name: "The fire flickers", time: "0.9 seconds, a loop", svg: campCrop("156 156 88 76", { fire: 0, still: true }), vb: "156 156 88 76",
      still: "The fire at rest, its glow steady.",
      anims: [{ sel: "#fire-a", props: { d: fireK.map((f) => f.a) }, duration: 900, ease: "linear", loop: true },
        { sel: "#fire-b", props: { d: fireK.map((f) => f.b) }, duration: 900, ease: "linear", loop: true },
        { sel: "#fire-c", props: { d: fireK.map((f) => f.c) }, duration: 900, ease: "linear", loop: true },
        { sel: "#fire-glow", origin: "200px 210px", props: { scale: fireK.map((f) => f.glow) }, duration: 900, ease: "linear", loop: true },
        ...[0, 1, 2, 3].map((i) => ({ sel: `#spark-${i}`, props: { translateX: fireK.map((f) => f.sparks[i].x), translateY: fireK.map((f) => f.sparks[i].y), opacity: fireK.map((f) => f.sparks[i].o) }, duration: 900, ease: "linear", loop: true }))] },
    { id: "flag", name: "The flag and the pennants wave", time: "1.6 seconds, a loop", svg: campCrop("184 18 130 108", { flag: 0.1, still: true }), vb: "184 18 130 108",
      still: "The flag hanging in a light air.",
      anims: [{ sel: ".flag-cloth", props: { d: flagK.map((f) => f.cloth) }, duration: 1600, ease: "linear", loop: true },
        { sel: "#flag-hem", props: { d: flagK.map((f) => f.hem) }, duration: 1600, ease: "linear", loop: true },
        { sel: "#flag-line", props: { d: flagK.map((f) => f.line) }, duration: 1600, ease: "linear", loop: true },
        { sel: "#flag-tail1", props: { d: flagK.map((f) => f.tail1) }, duration: 1600, ease: "linear", loop: true },
        { sel: "#flag-tail2", props: { d: flagK.map((f) => f.tail2) }, duration: 1600, ease: "linear", loop: true },
        ...stopsK("lo").map((v, i) => ({ sel: `#flag-lo-${i}`, props: { stopOpacity: v }, duration: 1600, ease: "linear", loop: true })),
        ...stopsK("hi").map((v, i) => ({ sel: `#flag-hi-${i}`, props: { stopOpacity: v }, duration: 1600, ease: "linear", loop: true })),
        ...pens.map((a) => ({ ...a, duration: 1600, ease: "linear", loop: true }))] },
  ];
}
