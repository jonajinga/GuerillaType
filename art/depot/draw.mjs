// The Supply Depot's first items, drawn fresh for the board.
// Run: node draw.mjs (writes every item as an SVG beside this file).
// Ink and paper follow the theme (--ink, --paper; the picture's disc uses
// --panel when the page sets it). Color is only on the items themselves.
import { writeFileSync, mkdirSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { MARK_HEAD, MARK_BANDANA, faceParts } from "../../lib/og/picture.js";
import { glassesSvg } from "./glasses.mjs";
import { RANKS, patchSvg, insigniaSvg, STYLE as RANK_STYLE } from "../ranks/draw.mjs";

const OUT = dirname(fileURLToPath(import.meta.url));
const f = (n) => +(+n).toFixed(2);
const rad = (d) => (d * Math.PI) / 180;
const pol = (cx, cy, r, deg) => [f(cx + r * Math.cos(rad(deg))), f(cy + r * Math.sin(rad(deg)))];

export const BRASS = "#A27A0C";
export const STYLE = `<style>
    svg { --ink-c: var(--ink, #111); --paper-c: var(--paper, #fff); }
    .i { fill: var(--ink-c); } .p { fill: var(--paper-c); }
    .disc { fill: var(--disc, var(--panel, var(--paper-c))); }
    .halo { stroke: var(--paper-c); fill: var(--paper-c); stroke-linejoin: round; stroke-linecap: round; }
    .ink { fill: var(--ink-c); } .paper { fill: var(--paper-c); }
    .patch { fill: var(--paper-c); stroke: var(--ink-c); stroke-width: 2.2; stroke-linejoin: round; }
    .halo-r { fill: none; stroke: var(--paper-c); stroke-width: 5.6; stroke-linejoin: round; }
    .brass { fill: ${BRASS}; }
  </style>`;
// The rank patch drawings use class "halo" for a stroke only; give them their own name.
const patchFor = (rank, w) => patchSvg(RANKS.find((r) => r.id === rank), { width: w, inline: true }).replace('class="halo"', 'class="halo-r"');

/* ---------------------------------------------------------------- *
 * Fabrics: patterns in the mark's 512 units.                        *
 * ---------------------------------------------------------------- */
const blob = (pts) => {
  // a closed smooth blob through points (Catmull-Rom to Bezier)
  const n = pts.length; let d = `M${pts[0].join(",")}`;
  for (let k = 0; k < n; k++) {
    const p0 = pts[(k - 1 + n) % n], p1 = pts[k], p2 = pts[(k + 1) % n], p3 = pts[(k + 2) % n];
    const c1 = [f(p1[0] + (p2[0] - p0[0]) / 6), f(p1[1] + (p2[1] - p0[1]) / 6)];
    const c2 = [f(p2[0] - (p3[0] - p1[0]) / 6), f(p2[1] - (p3[1] - p1[1]) / 6)];
    d += ` C${c1} ${c2} ${p2.join(",")}`;
  }
  return d + " Z";
};

export const FABRICS = {
  // Greens and browns in soft blots: the forest.
  woodland: {
    name: "Woodland",
    tile: [44, 44],
    body: () => `<rect width="44" height="44" fill="#7C8A4E"/>`
      + `<path fill="#3A5230" d="${blob([[2, 4], [16, 1], [24, 8], [18, 16], [6, 15], [-2, 10]])}"/>`
      + `<path fill="#3A5230" d="${blob([[26, 24], [40, 20], [46, 30], [38, 38], [28, 36]])}"/>`
      + `<path fill="#6E4D2C" d="${blob([[24, 2], [36, 4], [42, 12], [32, 16], [26, 10]])}"/>`
      + `<path fill="#6E4D2C" d="${blob([[4, 26], [14, 22], [20, 30], [14, 40], [4, 38]])}"/>`
      + `<path fill="#1E201B" d="${blob([[16, 18], [26, 17], [24, 24], [14, 24]])}"/>`
      + `<path fill="#1E201B" d="${blob([[30, 40], [40, 42], [36, 47], [28, 46]])}"/>`
      + `<path fill="#1E201B" d="${blob([[38, 6], [45, 8], [44, 14], [39, 13]])}"/>`,
  },
  // Amber with bold black brush strokes: warm where woodland is green.
  tiger: {
    name: "Tiger pattern",
    tile: [40, 20], rotate: -12,
    body: () => `<rect width="40" height="20" fill="#D08A2C"/>`
      + `<path fill="#141210" d="M-2,3 C10,1 22,1 42,4 C24,6.5 12,7 -2,8 Z"/>`
      + `<path fill="#141210" d="M-2,12 C8,10 20,9.5 34,11 C38,11.4 41,12 43,13 C30,14.5 14,15.5 -2,17 Z"/>`
      + `<path fill="#F2C46A" d="M14,8.6 C22,8.2 30,8.6 38,9.4 C30,10 22,10 14,9.8 Z"/>`,
  },
  // Navy with large white stars.
  stars: {
    name: "Star field",
    tile: [30, 26],
    body: () => `<rect width="30" height="26" fill="#1E3264"/>`
      + `<path fill="#F7F3E6" d="${starD(7.5, 7, 6)}"/><path fill="#F7F3E6" d="${starD(22.5, 20, 6)}"/>`,
  },
  // Greys and black in hard-edged blocks: the night, without color.
  night: {
    name: "Night",
    tile: [36, 36],
    body: () => `<rect width="36" height="36" fill="#6F737B"/>`
      + `<path fill="#1A1B1E" d="M0,0 H12 V6 H18 V12 H6 V18 H0 Z"/>`
      + `<path fill="#1A1B1E" d="M20,20 H32 V26 H36 V32 H26 V26 H20 Z"/>`
      + `<path fill="#A6AAB2" d="M22,2 H30 V8 H34 V14 H26 V8 H22 Z"/>`
      + `<path fill="#A6AAB2" d="M4,24 H12 V30 H16 V36 H8 V30 H4 Z"/>`
      + `<path fill="#43464D" d="M12,12 H22 V18 H18 V24 H12 Z"/>`,
  },
};

/* Solid bandanas, fully colored: the band, the tails and the band line
   (a light tint of the color, not paper). Each stands at least 2.9:1
   from the ink of both themes (#111 and #EDEDED). */
export const SOLIDS = [
  { id: "olive", name: "Olive drab", color: "#6E7D2C", line: "#B9C27E" },
  { id: "coyote", name: "Coyote", color: "#A57A43", line: "#DCC39C" },
  { id: "rust", name: "Rust", color: "#B9532A", line: "#E6A88C" },
  { id: "slate", name: "Slate", color: "#5E7790", line: "#B3C3D3" },
  { id: "indigo", name: "Indigo", color: "#5058C0", line: "#B0B5EC" },
  { id: "berry", name: "Berry", color: "#AA3C6E", line: "#E4A6C2" },
  { id: "jade", name: "Jade", color: "#23906A", line: "#93D5BC" },
  { id: "plum", name: "Plum", color: "#7D4A9A", line: "#C9AEDA" },
];
/* Colors (plans/avatar-engine.md, section 8; the owner, December 13,
   2026: further colors are items, sold for GuerillaCoin; the twelve,
   their names, and what follows, the coordinating session in the owner's
   place, December 25, 2026). A color is a holding, not a thing worn: it
   is bought once, and each part that takes color, the bandana, the cloth
   of a hat, a scarf, names one. A solid bandana above gives its color in
   the same way. The shelf opens when all three parts take color.
   Each keeps the rules of color (lib/og/palette.js; npm run palette):
   2.5 to 1 or more from the ink of both themes, 10 or more from a color
   kept for one use, and 12 or more from every other color offered, the
   eight free bandanas and the solids above among them. */
const tint = (hex) => "#" + [1, 3, 5].map((i) => Math.round(parseInt(hex.slice(i, i + 2), 16) * 0.45 + 255 * 0.55).toString(16).padStart(2, "0")).join("").toUpperCase();
export const COLORS = [
  ["brick", "Brick", "#BB6158"], ["olive", "Olive", "#61611A"], ["fern", "Fern", "#708F14"], ["clover", "Clover", "#17A117"],
  ["denim", "Denim", "#38618A"], ["cobalt", "Cobalt", "#2050DF"], ["violet", "Violet", "#7529E0"], ["lilac", "Lilac", "#A77CB6"],
  ["magenta", "Magenta", "#DF20DF"], ["mulberry", "Mulberry", "#913B8A"], ["wine", "Wine", "#894D66"], ["cherry", "Cherry", "#E02957"],
].map(([id, name, color]) => ({ id, name, color, line: tint(color) }));
function starD(cx, cy, r, inner = 0.42) {
  const pts = [];
  for (let k = 0; k < 10; k++) pts.push(pol(cx, cy, k % 2 ? r * inner : r, -90 + k * 36));
  return `M${pts.map((p) => p.join(",")).join(" L")} Z`;
}
const patternDef = (id, key, scale = 1) => {
  const fa = FABRICS[key];
  const [w, h] = fa.tile;
  const tr = `${fa.rotate ? `rotate(${fa.rotate}) ` : ""}scale(${scale})`;
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" patternTransform="${tr}">${fa.body()}</pattern>`;
};

/* ---------------------------------------------------------------- *
 * Frames: a ring from r 88 to r 103 around the picture.             *
 * ---------------------------------------------------------------- */
const C = { cx: 338, cy: 158, r: 88 };
const RING = { r0: 88, r1: 104, mid: 96, w: 16 };
const arc = (r, a0, a1) => { const [x0, y0] = pol(C.cx, C.cy, r, a0), [x1, y1] = pol(C.cx, C.cy, r, a1); return `M${x0},${y0} A${r},${r} 0 ${a1 - a0 > 180 ? 1 : 0} 1 ${x1},${y1}`; };
const annulus = (r0, r1) => `M${C.cx - r1},${C.cy} a${r1},${r1} 0 1 0 ${2 * r1},0 a${r1},${r1} 0 1 0 ${-2 * r1},0 Z M${C.cx - r0},${C.cy} a${r0},${r0} 0 1 1 ${2 * r0},0 a${r0},${r0} 0 1 1 ${-2 * r0},0 Z`;
const haloRing = () => `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="var(--paper-c)" stroke-width="${RING.w + 6}"/>`;

export const FRAMES = {
  rope: {
    name: "Rope",
    draw: () => {
      let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#C49A5C" stroke-width="${RING.w}"/>`;
      for (let k = 0; k < 44; k++) {
        const a = k * (360 / 44);
        const [x0, y0] = pol(C.cx, C.cy, RING.r0 + 1.5, a), [x1, y1] = pol(C.cx, C.cy, RING.r1 - 1.5, a + 6);
        const [x2, y2] = pol(C.cx, C.cy, RING.r0 + 3.5, a + 3), [x3, y3] = pol(C.cx, C.cy, RING.r1 - 3, a + 7.5);
        s += `<path d="M${x0},${y0} L${x1},${y1}" stroke="#7B5A2C" stroke-width="2.8" stroke-linecap="round"/>`;
        s += `<path d="M${x2},${y2} L${x3},${y3}" stroke="#E2C48E" stroke-width="1.6" stroke-linecap="round"/>`;
      }
      return s + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#7B5A2C" stroke-width="1.6"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#7B5A2C" stroke-width="1.6"/>`;
    },
  },
  bamboo: {
    name: "Bamboo",
    draw: () => {
      let s = haloRing();
      const n = 7;
      for (let k = 0; k < n; k++) {
        const a0 = -90 + k * (360 / n) + 2.2, a1 = a0 + 360 / n - 4.4;
        s += `<path d="${arc(RING.mid, a0, a1)}" fill="none" stroke="#5F7F2F" stroke-width="${RING.w}"/>`;
        s += `<path d="${arc(RING.mid, a0, a1)}" fill="none" stroke="#93B356" stroke-width="${RING.w - 3}"/>`;
        s += `<path d="${arc(RING.r1 - 4.5, a0 + 3, a1 - 3)}" fill="none" stroke="#C6DC8E" stroke-width="2.2" stroke-linecap="round"/>`;
        // the node: a ridge at each end of the stalk
        const a = -90 + k * (360 / n);
        const [x0, y0] = pol(C.cx, C.cy, RING.r0 - 2, a), [x1, y1] = pol(C.cx, C.cy, RING.r1 + 2, a);
        s += `<path d="M${x0},${y0} L${x1},${y1}" stroke="#4E6B24" stroke-width="5" stroke-linecap="round"/>`;
      }
      return s;
    },
  },
  brass: {
    name: "Brass",
    draw: () => {
      let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="${BRASS}" stroke-width="${RING.w}"/>`;
      s += `<path d="${arc(RING.mid + 2, 190, 290)}" fill="none" stroke="#DDBB55" stroke-width="4" stroke-linecap="round"/>`;
      s += `<path d="${arc(RING.mid - 2, 20, 70)}" fill="none" stroke="#7A5C08" stroke-width="3" stroke-linecap="round"/>`;
      s += `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#6F5408" stroke-width="2.2"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#6F5408" stroke-width="2.2"/>`;
      for (const a of [-45, 45, 135, 225]) {
        const [x, y] = pol(C.cx, C.cy, RING.mid, a);
        s += `<circle cx="${x}" cy="${y}" r="4.4" fill="#6F5408"/><circle cx="${f(x - 1.2)}" cy="${f(y - 1.2)}" r="1.6" fill="#E8CC74"/>`;
      }
      return s;
    },
  },
  woodland: {
    name: "Woodland camouflage",
    draw: (seed) => haloRing() + `<path fill-rule="evenodd" fill="url(#fab-wf-${seed})" d="${annulus(RING.r0, RING.r1)}"/>`
      + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#2C3A22" stroke-width="1.8"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#2C3A22" stroke-width="1.8"/>`,
    defs: (seed) => patternDef(`fab-wf-${seed}`, "woodland", 0.9),
  },
};

/* ---------------------------------------------------------------- *
 * Headgear: over the bandana, never a beret. 512 units.             *
 * Hats sit high, so the whole band shows beneath the brim.          *
 * Each piece is drawn twice: a paper halo, then the gear.           *
 * ---------------------------------------------------------------- */
const withHalo = (paths, w = 7) => paths.map(([d]) => `<path class="halo" stroke-width="${w}" d="${d}"/>`).join("")
  + paths.map(([d, fill, extra = ""]) => `<path fill="${fill}" ${extra} d="${d}"/>`).join("");
const HAT_LIFT = -12;


/* Headphones, shared by both styles. Ink with paper lines, as the mark is. */
const PH = { cx: 306, cy: 143 };
const inkPaper = (d, w, pw = 3) => `<path d="${d}" fill="none" stroke="var(--paper-c)" stroke-width="${w + 2 * pw}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="var(--ink-c)" stroke-width="${w}" stroke-linecap="round"/>`;
function phonesFar(field) {
  // the far cup, behind the head: only the rim past the crown shows
  const [cx, cy] = [397, 106];
  return `<g transform="rotate(28 ${cx} ${cy})"><ellipse cx="${cx}" cy="${cy}" rx="${field ? 13 : 14}" ry="${field ? 17 : 19}" style="fill:var(--ink-c);stroke:var(--paper-c)" stroke-width="3"/>`
    + `<ellipse cx="${cx + 3}" cy="${cy}" rx="${field ? 7 : 8}" ry="${field ? 11 : 12}" fill="none" style="stroke:var(--paper-c)" stroke-width="2.4"/></g>`;
}
function phonesNear({ accent, field }) {
  const { cx, cy } = PH;
  const band = field ? "M300,116 C292,74 314,44 348,42 C372,41 388,58 392,86" : "M298,114 C288,70 312,38 348,36 C376,35 392,54 395,84";
  const bw = field ? 8 : 12;
  let s = inkPaper(band, bw);
  // a paper seam along the band, so it reads as a padded strap
  if (!field) s += `<path d="M304,90 C304,64 322,46 348,44 C366,43 380,52 386,66" fill="none" style="stroke:var(--paper-c)" stroke-width="2" stroke-linecap="round" stroke-dasharray="1 0"/>`;
  // the slider from the band down to the cup
  s += inkPaper(`M${cx - 4},${field ? 116 : 113} L${cx - 4},${cy - 24}`, field ? 6 : 7, 2.5);
  if (field) {
    // the boom: from the cup's lower front, along the cheek, to the mouth
    const boom = "M318,160 C334,190 352,204 374,206";
    s += inkPaper(boom, 4.4, 2.6) + `<ellipse cx="378" cy="205.6" rx="7.5" ry="6" style="fill:var(--ink-c);stroke:var(--paper-c)" stroke-width="2.6"/><ellipse cx="379" cy="205.6" rx="3.6" ry="3" fill="${accent}"/>`;
  }
  const R = field ? [20, 25] : [24, 29];
  // cushion ring (toward the face), then the cup shell over it
  s += `<ellipse cx="${cx + 5}" cy="${cy}" rx="${R[0]}" ry="${R[1]}" style="fill:var(--ink-c);stroke:var(--paper-c)" stroke-width="3.2"/>`;
  s += `<ellipse cx="${cx - 1}" cy="${cy}" rx="${R[0] - 5}" ry="${R[1] - 4}" style="fill:var(--ink-c);stroke:var(--paper-c)" stroke-width="2.6"/>`;
  s += field
    ? `<rect x="${cx - 11}" y="${cy - 9}" width="20" height="18" rx="4" fill="${accent}"/><path d="M${cx - 6},${cy - 3} H${cx + 4} M${cx - 6},${cy + 3} H${cx + 4}" style="stroke:var(--ink-c)" stroke-width="2" stroke-linecap="round"/>`
    : `<ellipse cx="${cx - 2}" cy="${cy}" rx="${R[0] - 13}" ry="${R[1] - 13}" fill="${accent}"/><ellipse cx="${cx - 4}" cy="${cy - 4}" rx="3" ry="4" fill="#FFFFFF" fill-opacity=".45"/>`;
  return s;
}

export const HEADGEAR = {
  boonie: {
    name: "Boonie hat",
    draw: () => {
      const crown = "M298,99 C293,77 300,56 318,47 C335,40 357,41 371,49 C386,57 392,76 389,97 Z";
      const brim = "M258,104 C270,95 300,93 338,91 C374,89 404,89 422,95 C428,99 422,107 412,107 C382,102 352,102 338,103 C302,104 278,108 266,112 C256,114 253,108 258,104 Z";
      const band = "M295,90 C322,85 360,84 390,88 L390,97 C360,93 322,94 295,99 Z";
      return `<g transform="translate(0 ${HAT_LIFT})">` + withHalo([[crown, "#6C7843"], [brim, "#5C6738"]])
        + `<path fill="#3F4826" d="${band}"/>`
        + `<path d="M264,107 C300,100 360,96 414,100" fill="none" stroke="#8D9A60" stroke-width="1.8" stroke-dasharray="4 3"/>`
        + `<path d="M310,66 C326,56 348,54 366,60" fill="none" stroke="#8D9A60" stroke-width="2.4" stroke-linecap="round"/>`
        + `<path d="M341,44 C344,60 344,76 342,88" fill="none" stroke="#4E5930" stroke-width="2" stroke-linecap="round"/></g>`;
    },
  },
  cap: {
    name: "Field cap",
    draw: () => {
      const crown = "M300,99 L303,58 C304,51 309,47 316,47 L373,50 C379,50 383,54 384,60 L389,97 Z";
      const visor = "M380,89 C398,87 414,90 426,98 C423,104 410,105 397,103 L380,101 Z";
      return `<g transform="translate(0 ${HAT_LIFT})">` + withHalo([[crown, "#7E6B47"], [visor, "#5A4B2E"]])
        + `<path fill="#5A4B2E" d="M300,91 L388,89 L389,98 L300,100 Z"/>`
        + `<path d="M343,49 L345,89" stroke="#5A4B2E" stroke-width="2.2"/>`
        + `<path d="M308,56 L376,58" stroke="#A08C62" stroke-width="2.4" stroke-linecap="round"/>`
        + `<rect x="352" y="66" width="20" height="13" rx="2" fill="#5A4B2E"/><rect x="355" y="69" width="14" height="7" rx="1" fill="#9A8660"/></g>`;
    },
  },
  /* Headphones in the mark's manner: ink shapes parted by paper lines,
     one accent color. The band arches over the crown from the near cup
     to the far one; the near cup is large and round, centered on the
     ear, with its cushion ring showing toward the face; the far cup is
     drawn under the head, so only its rim peeks past the crown. */
  headphones: {
    name: "Studio headphones",
    under: () => phonesFar(),
    draw: () => phonesNear({ accent: "#E0662A" }),
  },
  headset: {
    name: "Field headset",
    under: () => phonesFar(true),
    draw: () => phonesNear({ accent: "#7C8F3A", field: true }),
  },
};

/* ---------------------------------------------------------------- *
 * Gear beyond the hat. Each piece has a layer:                      *
 *   behind  drawn before the picture (a flag, an antenna)           *
 *   body    inside the round picture (face paint, a strap)          *
 *   face    over the picture's edge, on the face (glasses, a stem)  *
 *   neck    over the frame, at the neck (tags, a scarf)             *
 * All of it shows on large pictures only (a profile, the Trading    *
 * Post); a list keeps the frame, the hat and the rank patch.        *
 * ---------------------------------------------------------------- */
const lens = (d, glint) => `<path class="halo" stroke-width="6" d="${d}"/>`
  + `<path fill="url(#lens-g)" stroke="${BRASS}" stroke-width="2.4" d="${d}"/>${glint}`;
const LENS_DEF = `<linearGradient id="lens-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1C3532"/><stop offset="1" stop-color="#4F8378"/></linearGradient>`;
const paint = (c) => `<path fill="${c}" d="M337,161 L366,156.5 L367.5,162 L338.5,166.5 Z"/><path fill="${c}" d="M340,170.5 L364,167 L365.2,172.2 L341.4,175.6 Z"/>`;
const monocle = (rim, rimDark) => `<path d="M378,166 C372,186 366,206 352,236" fill="none" stroke="var(--paper-c)" stroke-width="6" stroke-linecap="round"/>`
  + `<path d="M378,166 C372,186 366,206 352,236" fill="none" stroke="${rim}" stroke-width="2" stroke-dasharray="0.1 4.4" stroke-linecap="round"/>`
  + `<circle class="halo" stroke-width="6" cx="389" cy="153" r="15"/><circle cx="389" cy="153" r="15" fill="#D8EAE6" fill-opacity=".35" stroke="${rim}" stroke-width="3.6"/>`
  + `<circle cx="389" cy="153" r="15" fill="none" stroke="${rimDark}" stroke-width="1" />`
  + `<path d="M380,148 C382,144 386,142 390,142" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round"/>`;
const scarfD = "M314,236 C340,250 382,252 416,232 L421,250 C386,272 336,270 308,254 Z";
const tailD = "M352,258 L346,272 L357,271 L364,262 Z M366,262 L370,274 L380,272 L375,259 Z";
const strap = (web, patchBody) => `<path fill="${web}" d="M292,176 C310,200 322,226 330,252 L312,256 C304,230 292,204 276,182 Z"/>`
  + `<path d="M287,182 C303,204 314,228 321,252" fill="none" stroke="#FFFFFF" stroke-opacity=".28" stroke-width="1.4" stroke-dasharray="3 3"/>`
  + `<rect x="306" y="236" width="20" height="9" rx="1.5" transform="rotate(-20 316 240)" fill="#9EA39A" stroke="#5E625A" stroke-width="1.4"/>`
  + `<g transform="rotate(-30 289 191)">${patchBody(289, 191)}</g>`;
const antenna = (tip) => `<path d="M262,226 L226,46" stroke="var(--paper-c)" stroke-width="8" stroke-linecap="round"/>`
  + `<path d="M262,226 L226,46" stroke="#33372E" stroke-width="3.4" stroke-linecap="round"/>`
  + `<path d="M256,196 L250,166 M250,166 L244,136" stroke="#6E7364" stroke-width="5" stroke-linecap="round"/>` + tip;
const flag = (c, dark, swallow) => {
  const d = swallow ? "M240,38 C262,30 282,46 304,38 L294,58 L304,78 C282,86 262,70 240,78 Z" : "M240,38 C262,30 282,46 306,38 V78 C282,86 262,70 240,78 Z";
  return `<path d="M238,30 V274" stroke="var(--paper-c)" stroke-width="9" stroke-linecap="round"/><path class="halo" stroke-width="6" d="${d}"/>`
    + `<path d="M238,30 V274" stroke="#6B5434" stroke-width="4" stroke-linecap="round"/><circle cx="238" cy="28" r="4.4" fill="${BRASS}"/>`
    + `<path fill="${c}" d="${d}"/><path fill="${dark}" d="M240,38 C262,30 282,46 ${swallow ? 304 : 306},38 L${swallow ? 300 : 306},45 C282,52 262,37 240,45 Z"/>`
    + `<rect x="259" y="49" width="20" height="18" rx="3" fill="#FFFFFF" fill-opacity=".9"/><rect x="263" y="53" width="12" height="7" rx="1.5" fill="${c}"/>`;
};

export const GEAR = {
  tags: {
    name: "Dog tags", layer: "neck",
    draw: () => {
      let s = "";
      const chain = [[358, 230], [368, 233], [378, 235], [388, 236], [398, 236], [407, 235]];
      for (const [x, y] of chain) s += `<circle class="halo" stroke-width="3" cx="${x}" cy="${y}" r="3.2"/>`;
      for (const [x, y] of chain) s += `<circle cx="${x}" cy="${y}" r="3.2" fill="#8E969C"/>`;
      const tag = (cx, cy, rot, fill) => {
        const d = `M${cx - 14},${cy - 20} H${cx + 14} C${cx + 19},${cy - 20} ${cx + 19},${cy - 13} ${cx + 19},${cy - 10} V${cy + 13} C${cx + 19},${cy + 18} ${cx + 16},${cy + 21} ${cx + 12},${cy + 21} H${cx - 12} C${cx - 16},${cy + 21} ${cx - 19},${cy + 18} ${cx - 19},${cy + 13} V${cy - 10} C${cx - 19},${cy - 14} ${cx - 18},${cy - 20} ${cx - 14},${cy - 20} Z`;
        return `<g transform="rotate(${rot} ${cx} ${cy})"><path class="halo" stroke-width="7" d="${d}"/><path fill="${fill}" stroke="#5E666C" stroke-width="2" d="${d}"/>`
          + `<circle cx="${cx}" cy="${cy - 13}" r="3" fill="#5E666C"/>`
          + `<path d="M${cx - 11},${cy - 3} H${cx + 11} M${cx - 11},${cy + 4} H${cx + 7} M${cx - 11},${cy + 11} H${cx + 9}" stroke="#6E777D" stroke-width="2.6" stroke-linecap="round"/></g>`;
      };
      return s + tag(426, 252, 14, "#AEB6BB") + tag(412, 258, -6, "#C9D0D4");
    },
  },
  compass: {
    name: "Compass on a cord", layer: "neck",
    draw: () => {
      const cord = "M352,230 C368,240 388,238 408,226";
      return `<path d="${cord}" fill="none" stroke="var(--paper-c)" stroke-width="9" stroke-linecap="round"/>`
        + `<path d="${cord}" fill="none" stroke="#9C7342" stroke-width="4" stroke-linecap="round"/>`
        + `<circle class="halo" stroke-width="7" cx="420" cy="250" r="27"/>`
        + `<circle cx="412" cy="222" r="6" fill="none" stroke="#6F5408" stroke-width="3.4"/>`
        + `<circle cx="420" cy="250" r="27" fill="${BRASS}"/><circle cx="420" cy="250" r="27" fill="none" stroke="#6F5408" stroke-width="2"/>`
        + `<circle cx="420" cy="250" r="20" fill="#F1EAD3"/>`
        + [0, 90, 180, 270].map((a) => { const [x0, y0] = pol(420, 250, 20, a), [x1, y1] = pol(420, 250, 15.5, a); return `<path d="M${x0},${y0} L${x1},${y1}" stroke="#4A3A10" stroke-width="2"/>`; }).join("")
        + `<path fill="#C8372D" d="M420,233 L425,250 L415,250 Z"/><path fill="#3B3B3B" d="M420,267 L425,250 L415,250 Z"/><circle cx="420" cy="250" r="2.4" fill="#6F5408"/>`;
    },
  },
  /* Teardrop lenses, a thin brass double bridge, a glint. The far lens
     shows past the brow, as glasses do on a face in profile. */
  aviators: { name: "Aviators", layer: "face", draw: () => glassesSvg("aviators"), perHead: (on) => glassesSvg("aviators", on) },
  round: { name: "Round field glasses", layer: "face", draw: () => glassesSvg("round"), perHead: (on) => glassesSvg("round", on) },
  "paint-olive": { list: true, name: "Face paint, olive", layer: "body", draw: () => paint("#4F8A2A") },
  "paint-ochre": { list: true, name: "Face paint, ochre", layer: "body", draw: () => paint("#D98C1C") },
  "paint-blue": { list: true, name: "Face paint, blue", layer: "body", draw: () => paint("#2F74D6") },
  scarf: {
    name: "Field scarf", layer: "neck",
    draw: () => `<path class="halo" stroke-width="7" d="${scarfD} ${tailD}"/><path fill="#6B7442" d="${scarfD}"/><path fill="#59613A" d="${tailD}"/>`
      + `<path d="M318,246 C344,258 382,258 414,242" fill="none" stroke="#8E9862" stroke-width="2.2" stroke-linecap="round"/>`
      + `<circle cx="362" cy="258" r="8" fill="#59613A"/>`,
  },
  shemagh: {
    name: "Shemagh", layer: "neck",
    defs: (seed) => `<pattern id="shm-${seed}" patternUnits="userSpaceOnUse" width="12" height="12" patternTransform="rotate(-8)"><rect width="12" height="12" fill="#E3D6B0"/><path d="M0,0 H6 V6 H0 Z M6,6 H12 V12 H6 Z" fill="#2A2824"/><path d="M0,9 H12 M9,0 V12" stroke="#8C3A2E" stroke-width="1.2"/></pattern>`,
    draw: (seed) => `<path class="halo" stroke-width="7" d="${scarfD} ${tailD}"/><path fill="url(#shm-${seed})" d="${scarfD}"/><path fill="url(#shm-${seed})" d="${tailD}"/>`
      + `<path fill="none" stroke="#2A2824" stroke-width="1.6" d="${scarfD}"/>`
      + `<path d="M347,272 L346,277 M352,272 L352,277 M357,271 L357,276 M370,274 L370,279 M375,273 L375,278 M380,272 L381,277" stroke="#2A2824" stroke-width="2" stroke-linecap="round"/>`,
  },
  "strap-olive": {
    name: "Pack strap, mountain patch", layer: "body",
    draw: () => strap("#55602F", (x, y) => `<rect x="${x - 13}" y="${y - 10}" width="26" height="20" rx="3" fill="#D9C99A" stroke="#3B3B2A" stroke-width="1.6"/><path fill="#3B5A2A" d="M${x - 10},${y + 7} L${x - 3},${y - 4} L${x + 1},${y + 2} L${x + 5},${y - 6} L${x + 11},${y + 7} Z"/>`),
  },
  "strap-coyote": {
    name: "Pack strap, key patch", layer: "body",
    draw: () => strap("#7C6741", (x, y) => `<circle cx="${x}" cy="${y}" r="12" fill="#26422E" stroke="#E0D2A8" stroke-width="2"/><rect x="${x - 6}" y="${y - 6}" width="12" height="12" rx="2.4" fill="#E0D2A8"/><rect x="${x - 3}" y="${y - 3}" width="6" height="4" rx="1" fill="#26422E"/>`),
  },
  "antenna-whip": { name: "Whip antenna", layer: "behind", draw: () => antenna(`<circle cx="226" cy="46" r="5" fill="#33372E"/>`) },
  "antenna-pennant": {
    name: "Antenna with a pennant", layer: "behind",
    draw: () => antenna(`<path class="halo" stroke-width="5" d="M229,58 L260,66 L232,76 Z"/><path fill="#E0662A" d="M229,58 L260,66 L232,76 Z"/><circle cx="226" cy="46" r="4.4" fill="#33372E"/>`),
  },
  grass: {
    name: "Grass stem", layer: "face",
    draw: () => `<path d="M400,194 C418,190 432,180 446,164" fill="none" stroke="var(--paper-c)" stroke-width="8" stroke-linecap="round"/>`
      + `<path d="M400,194 C418,190 432,180 446,164" fill="none" stroke="#5E8F2E" stroke-width="3.4" stroke-linecap="round"/>`
      + [[436, 175, -45], [441, 169, -50], [446, 163, -55], [431, 180, -40]].map(([x, y, a]) => `<ellipse cx="${x}" cy="${y}" rx="5.4" ry="2.4" transform="rotate(${a + 80} ${x} ${y})" fill="#C2A44E"/>`).join("")
      + `<ellipse cx="449" cy="159" rx="5" ry="2.4" transform="rotate(-50 449 159)" fill="#C2A44E"/>`,
  },
  toothpick: {
    name: "Toothpick", layer: "face",
    draw: () => `<path d="M398,196 L446,184" stroke="var(--paper-c)" stroke-width="8" stroke-linecap="round"/>`
      + `<path d="M398,196 L442,185 L448,183.4 L442,187 Z" fill="#D9B98A" stroke="#D9B98A" stroke-width="3" stroke-linejoin="round"/>`,
  },
  "monocle-brass": { name: "Brass monocle", layer: "face", draw: () => monocle(BRASS, "#6F5408") },
  "monocle-silver": { name: "Silver monocle", layer: "face", draw: () => monocle("#A9B0B5", "#5E666C") },
  "flag-green": { name: "Camp flag, green", layer: "behind", draw: () => flag("#3E8E4F", "#2C6B3A") },
  "flag-red": { name: "Camp flag, red", layer: "behind", draw: () => flag("#C8372D", "#952820") },
  "flag-blue": { name: "Camp flag, swallowtail", layer: "behind", draw: () => flag("#2F6FD0", "#2152A0", true) },
};
export const ACCESSORIES = GEAR; // the earlier name

/* ---------------------------------------------------------------- *
 * The picture: the mark's head cut, with its choices.               *
 * ---------------------------------------------------------------- */
const VB = "204 20 268 268"; // room around the circle: gear may break it
let uid = 0;

/* o: face, band (a fabric id, a solid id, or a color), frame, hat,
   gear (a list of GEAR ids; o.acc is one), rank, size, and list: true
   for a picture in a list, which keeps the frame, the hat and the
   patch and leaves the gear off. */
/* ---------------------------------------------------------------- *
 * Face and body: tattoos, scars, beards, mustaches and sideburns.   *
 * Part of the look, not gear: they never count toward the four, and *
 * they show in list pictures too. Drawn on the mark's head; on      *
 * another character each moves with that head's eye or mouth       *
 * (anchors), as the mark's faces do.                                *
 * ---------------------------------------------------------------- */
export const ANCHORS0 = { eye: [0, 0, 1], mouth: [0, 0, 1], cheek: [0, 0, 1], body: [0, 0, 1] };
const AT0 = { eye: [389, 155], mouth: [376, 196], cheek: [350, 175], body: [306, 214] };
const moveTo = ([x0, y0], [dx, dy, s]) => `translate(${f(x0 + dx)} ${f(y0 + dy)}) scale(${s}) translate(${-x0} ${-y0})`;
/* Ink with a thin paper edge: reads on the paper face and on the ink fur. */
const inkShape = (d, w = 2.4) => `<path d="${d}" style="fill:var(--paper-c);stroke:var(--paper-c)" stroke-width="${w}" stroke-linejoin="round"/><path d="${d}" style="fill:var(--ink-c)"/>`;
/* A scar: a paper line with an ink core, so it shows on paper and on ink. */
const scar = (d, stitches) => `<path d="${d}" fill="none" style="stroke:var(--paper-c)" stroke-width="4.6" stroke-linecap="round"/><path d="${d}" fill="none" style="stroke:var(--ink-c)" stroke-width="1.8" stroke-linecap="round"/>`
  + stitches.map((s) => `<path d="${s}" fill="none" style="stroke:var(--paper-c)" stroke-width="3.6" stroke-linecap="round"/><path d="${s}" fill="none" style="stroke:var(--ink-c)" stroke-width="1.3" stroke-linecap="round"/>`).join("");
/* A tufted edge through points: each step bows outward a little. */
const tufts = (pts, amp) => pts.slice(1).map(([x1, y1], k) => {
  const [x0, y0] = pts[k], mx = (x0 + x1) / 2, my = (y0 + y1) / 2, len = Math.hypot(x1 - x0, y1 - y0) || 1;
  return ` Q${f(mx + (y1 - y0) / len * amp)},${f(my - (x1 - x0) / len * amp)} ${x1},${y1}`;
}).join("");
const fur = (d, lines) => `<path d="${d}" style="fill:var(--ink-c)"/>` + strands(lines);
const strands = (list) => list.map((d) => `<path d="${d}" fill="none" style="stroke:var(--paper-c)" stroke-width="2" stroke-linecap="round"/>`).join("");
/* A tattoo: line art in paper with one color, on the shoulder. */
const tat = (inner) => `<g transform="rotate(-12 306 214)">${inner}</g>`;

export const DETAILS = {
  "tattoo-key": { kind: "Tattoo", name: "Key cap tattoo", at: "body",
    draw: () => tat(`<rect x="293" y="201" width="26" height="26" rx="5" fill="#1F8585" style="stroke:var(--paper-c)" stroke-width="2.2"/><rect x="297.5" y="203.5" width="17" height="15" rx="3" fill="none" style="stroke:var(--paper-c)" stroke-width="1.6"/><path d="M303,211 H309" style="stroke:var(--paper-c)" stroke-width="2" stroke-linecap="round"/>`) },
  "tattoo-star": { kind: "Tattoo", name: "Star tattoo", at: "body",
    draw: () => tat(`<path d="${starD(306, 214, 14, 0.45)}" fill="#E2B13C" style="stroke:var(--paper-c)" stroke-width="2.2" stroke-linejoin="round"/>`) },
  "tattoo-leaf": { kind: "Tattoo", name: "Jungle leaf tattoo", at: "body",
    draw: () => tat(`<path d="M306,232 C292,222 290,204 306,194 C322,204 320,222 306,232 Z" fill="#3E8E4F" style="stroke:var(--paper-c)" stroke-width="2.2"/><path d="M306,236 V198 M306,222 L298,214 M306,214 L314,206 M306,208 L300,203" fill="none" style="stroke:var(--paper-c)" stroke-width="1.6" stroke-linecap="round"/>`) },
  "scar-brow": { kind: "Scar", name: "Brow scar", at: "eye",
    draw: () => scar("M382.4,127 L391.8,151.6", ["M381.2,133.6 L387.4,131.4", "M383.4,139.4 L389.6,137.2", "M385.6,145.2 L391.8,143"]) },
  "scar-cheek": { kind: "Scar", name: "Cheek scar", at: "cheek",
    draw: () => scar("M338,171 L357,153", ["M342.5,162.5 L347.6,166.8", "M347.6,157.6 L352.6,161.8"]) },
  /* Beards and sideburns are fur: plain ink that grows over the paper
     face with a soft, tufted edge and a few paper strands. */
  "beard-short": { kind: "Beard", name: "Short beard", at: "mouth",
    // stubble: ink grain over the lower face, thinning toward the mouth
    draw: () => {
      let g = "", r = 5;
      const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280;
      for (let k = 0; k < 150; k++) {
        const x = 338 + rnd() * 68, y = 196 + rnd() * 34;
        const inMuzzle = ((x - 372) / 35) ** 2 + ((y - 198) / 31) ** 2 < 1 && y > 207 + (Math.abs(x - 376) < 26 ? 0 : -10);
        if (inMuzzle) g += `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + rnd() * 0.7)}" style="fill:var(--ink-c)" opacity="${f(0.55 + (y - 207) / 50)}"/>`;
      }
      return g;
    } },
  "beard-full": { kind: "Beard", name: "Full beard", at: "mouth",
    draw: () => fur("M332,168 C330,194 336,222 352,238 C360,246 370,252 382,253" + tufts([[382, 253], [392, 248], [402, 240], [410, 230], [414, 218], [414, 206], [411, 196], [408, 189]], 3.2)
      + tufts([[408, 189], [401, 202], [392, 209], [382, 212], [372, 212], [362, 209], [354, 203], [348, 195], [345, 186], [343, 177], [339, 169], [332, 168]], 3) + " Z",
      ["M347,206 C350,218 356,228 364,236", "M360,216 C364,228 370,238 378,244", "M376,220 C379,230 383,238 389,244", "M392,218 C396,226 398,232 398,240", "M404,212 C407,218 408,224 407,230"]) },
  goatee: { kind: "Beard", name: "Goatee", at: "mouth",
    draw: () => inkShape("M368,210 C376,213 386,212.5 395,209 C396,220 393,232 386,246 C383,238 377,228 372,220 C370,217 368.5,214 368,210 Z") + strands(["M380,218 C382,226 384,234 385,240"]) },
  "mustache-handlebar": { kind: "Mustache", name: "Handlebar mustache", at: "mouth",
    draw: () => inkShape("M378,182.4 C370,180.4 361,184.4 354,187.4 C347,189.9 340.6,186.4 341,179.6 C341.4,175 346.4,172.6 349.6,175.4 C346.6,177.4 348,182 352.6,181 C361,178 369.6,174.8 378,175.4 C386.4,174.8 395.6,176.6 402.6,179 C406.6,180 409.4,177.4 408.2,173.4 C411.4,174.8 412.6,180.6 408.6,183.8 C400.4,188.2 388.6,186 378,182.4 Z") },
  "mustache-field": { kind: "Mustache", name: "Field mustache", at: "mouth",
    draw: () => inkShape("M349,183 C355,176 368,173.5 378,174.5 C389,173.5 400,176 407,181 C407.5,187 403,191.5 398,191.5 C390,187.5 384,187 378,188 C371,187 361,189.5 355,191.5 C350,190.5 347.5,187 349,183 Z") },
  "mustache-thin": { kind: "Mustache", name: "Thin mustache", at: "mouth",
    draw: () => inkShape("M353,184.6 C363,180.8 371.6,179.6 378,180 C386,179.4 395,180.4 403.4,183 L402.6,186.4 C394,184 386,183.2 378,183.4 C370,183.4 363,184.6 354.4,187.6 Z", 2) },
  sideburns: { kind: "Sideburns", name: "Sideburns", at: "cheek",
    draw: () => fur("M326,150 C335,149 343,151 349,156" + tufts([[349, 156], [354, 164], [351, 172], [354, 181], [349, 189], [349, 198], [342, 205]], 2.6) + " L326,207 Z",
      ["M336,160 C340,168 342,176 342,184", "M331,168 C334,176 335,186 334,194", "M343,160 C346,166 347,172 346,178"]) },
};
export const DETAIL_KINDS = ["Tattoo", "Scar", "Beard", "Mustache", "Sideburns"];
export function details(list, anchors = ANCHORS0) {
  if (!list || !list.length) return "";
  return list.map((k) => {
    const d = DETAILS[k];
    return `<g data-detail="${k}" transform="${moveTo(AT0[d.at], anchors[d.at] || [0, 0, 1])}">${d.draw()}</g>`;
  }).join("");
}

export const MAX_GEAR = 4;
export function picture(o = {}) {
  const seed = (o.seed || "p") + ++uid;
  const size = o.size || 120;
  const defs = [`<clipPath id="clip-${seed}"><circle cx="${C.cx}" cy="${C.cy}" r="${C.r}"/></clipPath>`];
  let bandFill = "var(--ink-c)", lineFill = "var(--paper-c)";
  const solid = SOLIDS.find((s) => s.id === o.band);
  if (o.band && FABRICS[o.band]) { defs.push(patternDef(`fab-${seed}`, o.band)); bandFill = `url(#fab-${seed})`; }
  else if (solid) { bandFill = solid.color; lineFill = solid.line; }
  else if (o.band) bandFill = o.band;
  const fill = (cls) => (cls === "ink" ? "var(--ink-c)" : cls === "paper" ? "var(--paper-c)" : cls === "band-line" ? lineFill : bandFill);
  const path = ([id, cls, d]) => `<path data-part="${id}" style="fill:${fill(cls)}" d="${d}"/>`;
  const body = [...MARK_HEAD.map(path), ...MARK_BANDANA.map(path), ...faceParts(o.face || "original").map(path)].join("");
  const fr = o.frame && FRAMES[o.frame];
  if (fr && fr.defs) defs.push(fr.defs(seed));
  // At most four pieces at once, the hat among them; a list keeps only what
  // is part of the face (face paint).
  let gear = [...(o.gear || []), ...(o.acc ? [o.acc] : [])].slice(0, MAX_GEAR - (o.hat ? 1 : 0)).map((k) => ({ k, ...GEAR[k] }));
  if (o.list) gear = gear.filter((g) => g.list);
  for (const g of gear) if (g.defs) defs.push(g.defs(seed));
  const layer = (name) => gear.filter((g) => g.layer === name).map((g) => g.draw(seed)).join("");
  let s = `<defs>${defs.join("")}</defs>` + layer("behind")
    + `<circle class="disc" cx="${C.cx}" cy="${C.cy}" r="${C.r}"/>`
    + `<g clip-path="url(#clip-${seed})">${o.hat && HEADGEAR[o.hat].under ? HEADGEAR[o.hat].under() : ""}${body}${layer("body")}${details(o.details, ANCHORS0)}</g>`;
  if (fr) s += fr.draw(seed);
  s += layer("face"); // over the frame, so a stem or a rose can reach past it
  if (o.hat) s += HEADGEAR[o.hat].draw();
  s += layer("neck");
  if (o.rank) {
    const pw = 62; // about a third of the picture's width
    s += patchFor(o.rank, pw).replace("<svg ", `<svg x="${C.cx - C.r - 16}" y="${C.cy + C.r + 18 - f(pw * 34 / 30)}" `);
  }
  const head = o.file ? `\n  <title>${o.title || "Member picture"}</title>\n  ${STYLE}\n  ` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || VB}" width="${size}" height="${size}" aria-hidden="true">${head}${s}</svg>`;
}

/* A flat swatch of a fabric, or of a solid, larger than the band allows. */
export function swatch(key, { w = 44, h = 44, seed = "sw" } = {}) {
  const id = `sw-${seed}-${++uid}`;
  const solid = SOLIDS.find((s) => s.id === key);
  const D = "M6,10 C30,4 58,4 82,10 L82,78 C58,84 30,84 6,78 Z";
  const fillAttr = solid ? solid.color : `url(#${id})`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 88 88" width="${w}" height="${h}" aria-hidden="true"><defs>${solid ? "" : patternDef(id, key)}</defs>`
    + `<path fill="${fillAttr}" d="${D}"/>${solid ? `<path d="M6,40 C30,34 58,34 82,40 V48 C58,42 30,42 6,48 Z" fill="${solid.line}"/>` : ""}<path fill="none" stroke="var(--ink-c)" stroke-opacity=".25" d="${D}"/></svg>`;
}

/* ---------------------------------------------------------------- *
 * The coin: round brass, the gorilla's head stamped in it.          *
 * ---------------------------------------------------------------- */
export function coinSvg(size = 16, file = false) {
  const id = `coin-${++uid}`;
  const s = 33 / 88, tx = f(50 - 338 * s), ty = f(52 - 158 * s);
  const deep = "#6A5007", face = "#C29A2C";
  const col = (cls) => (cls === "ink" || cls === "band" ? deep : face);
  const parts = [...MARK_HEAD, ...MARK_BANDANA, ...faceParts("original")].map(([, cls, d]) => `<path fill="${col(cls)}" d="${d}"/>`).join("");
  const head = file ? `\n  <title>GuerillaCoin</title>\n  <!-- A round brass coin with the gorilla's head stamped in it. Fixed colors: it is brass in both themes. -->\n  ` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true">${head}<defs>`
    + `<radialGradient id="${id}-g" cx="38%" cy="32%" r="75%"><stop offset="0" stop-color="#E4C35A"/><stop offset=".6" stop-color="#B8901F"/><stop offset="1" stop-color="#8A6609"/></radialGradient>`
    + `<clipPath id="${id}-c"><circle cx="50" cy="50" r="33"/></clipPath></defs>`
    + `<circle cx="50" cy="50" r="48" fill="#6A5007"/><circle cx="50" cy="50" r="44" fill="url(#${id}-g)"/>`
    + `<circle cx="50" cy="50" r="36" fill="none" stroke="#7A5C08" stroke-width="2.4"/>`
    + `<circle cx="50" cy="50" r="33" fill="${face}"/>`
    + `<g clip-path="url(#${id}-c)"><g transform="translate(${tx} ${ty}) scale(${f(s)})">${parts}</g></g>`
    + `<path d="M22,30 A34,34 0 0 1 44,14" fill="none" stroke="#F3DC8C" stroke-width="3" stroke-linecap="round" opacity=".8"/></svg>`;
}

/* ---------------------------------------------------------------- *
 * Grade marks, a 16 box each.                                       *
 * ---------------------------------------------------------------- */
export const GRADES = {
  standard: { name: "Standard", price: 50, body: () => `<circle cx="8" cy="8" r="5.2" fill="none" stroke="var(--ink-c)" stroke-width="2.2"/>` },
  rare: { name: "Rare", price: 150, body: () => `<path fill="#1F8585" d="M8,1.2 L14.8,8 L8,14.8 L1.2,8 Z"/><path class="p" d="M8,5.6 L10.4,8 L8,10.4 L5.6,8 Z"/>` },
  unique: { name: "Unique", price: 400, body: () => `<path fill="${BRASS}" d="M8,1 L14.1,4.5 L14.1,11.5 L8,15 L1.9,11.5 L1.9,4.5 Z"/><circle class="p" cx="8" cy="8" r="2.6"/>` },
  revolutionary: { name: "Revolutionary", price: null, body: () => `<rect class="i" x="2.2" y="1" width="2.2" height="14.4" rx="1"/><path fill="#C8372D" d="M4.4,1.6 H14.6 L11.6,5.4 L14.6,9.2 H4.4 Z"/>` },
};
export const gradeSvg = (g, size = 16, file = false) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 16 16" width="${size}" height="${size}" aria-hidden="true">${file ? `\n  <title>${GRADES[g].name}</title>\n  ${STYLE}\n  ` : ""}${GRADES[g].body()}</svg>`;

/* ---------------------------------------------------------------- *
 * Backgrounds: wide and quiet, drawn on the theme's paper.          *
 * ---------------------------------------------------------------- */
const leaf = (x, y, len, w, ang, fill, op) => {
  const d = `M0,0 C${w},${-len * 0.25} ${w * 0.8},${-len * 0.75} 0,${-len} C${-w * 0.8},${-len * 0.75} ${-w},${-len * 0.25} 0,0 Z`;
  return `<path transform="translate(${x} ${y}) rotate(${ang})" fill="${fill}" fill-opacity="${op}" d="${d}"/>`;
};
export const BACKGROUNDS = {
  jungle: {
    name: "Jungle canopy",
    draw: () => {
      let s = "";
      const top = [[10, -6, 46, 13, 170], [34, -8, 54, 15, 196], [62, -4, 38, 11, 160], [96, -8, 44, 12, 186], [150, -6, 40, 12, 172], [178, -8, 56, 15, 200], [210, -4, 42, 12, 158], [236, -6, 50, 14, 188]];
      for (const [x, y, l, w, a] of top) s += leaf(x, y, l, w, a, "#2F7A3A", 0.16);
      for (const [x, y, l, w, a] of [[22, -4, 30, 9, 182], [120, -6, 30, 9, 176], [196, -4, 34, 10, 168]]) s += leaf(x, y, l, w, a, "#1F5E2C", 0.22);
      s += `<path d="M48,0 C50,22 44,36 52,58 M140,0 C136,18 142,30 138,44 M226,0 C230,26 222,40 228,66" fill="none" stroke="#2F7A3A" stroke-opacity=".18" stroke-width="1.6"/>`;
      for (const [x, y, l, w, a] of [[-4, 124, 50, 13, 52], [8, 126, 40, 11, 24], [244, 124, 50, 13, -52], [232, 126, 40, 11, -24], [120, 128, 26, 8, 0], [108, 128, 24, 7, -30], [132, 128, 24, 7, 30]]) s += leaf(x, y, l, w, a, "#2F7A3A", 0.14);
      return s;
    },
  },
  topo: {
    name: "Topographic map",
    draw: () => {
      let s = "";
      for (let x = 0; x <= 240; x += 40) s += `<path d="M${x},0 V120" stroke="#4A6FA0" stroke-opacity=".12" stroke-width=".8"/>`;
      for (let y = 0; y <= 120; y += 40) s += `<path d="M0,${y} H240" stroke="#4A6FA0" stroke-opacity=".12" stroke-width=".8"/>`;
      const hill = (cx, cy, n, step, ph) => {
        for (let k = 1; k <= n; k++) {
          const pts = [];
          for (let t = 0; t < 72; t++) {
            const th = (t / 72) * Math.PI * 2;
            const r = k * step * (1 + 0.16 * Math.sin(3 * th + ph + k * 0.25) + 0.07 * Math.sin(5 * th - k * 0.4));
            pts.push([f(cx + r * 1.35 * Math.cos(th)), f(cy + r * Math.sin(th))]);
          }
          s += `<path d="M${pts.map((p) => p.join(",")).join(" L")} Z" fill="none" stroke="#8A6034" stroke-opacity="${k % 4 === 0 ? 0.36 : 0.22}" stroke-width="${k % 4 === 0 ? 1.4 : 0.9}"/>`;
        }
      };
      hill(58, 92, 8, 7.5, 0.4); hill(196, 22, 7, 8, 2.1);
      s += `<path d="M0,64 C40,58 70,70 110,62 C150,54 170,74 240,68" fill="none" stroke="#3E7FB8" stroke-opacity=".26" stroke-width="1.8"/>`;
      return s;
    },
  },
  radio: {
    name: "The radio room",
    draw: () => {
      const ink = `fill="var(--ink-c)"`;
      return `<defs><radialGradient id="lamp-g" cx="50%" cy="0%" r="80%"><stop offset="0" stop-color="#E7A43A" stop-opacity=".26"/><stop offset="1" stop-color="#E7A43A" stop-opacity="0"/></radialGradient></defs>`
        + `<path d="M178,22 L228,120 H128 Z" fill="url(#lamp-g)"/>`
        + `<path d="M178,0 V14" stroke="var(--ink-c)" stroke-opacity=".18" stroke-width="1.4"/><path d="M168,22 L172,14 H184 L188,22 Z" ${ink} fill-opacity=".2"/>`
        + `<rect x="0" y="102" width="240" height="18" ${ink} fill-opacity=".07"/><rect x="0" y="100" width="240" height="2.5" ${ink} fill-opacity=".16"/>`
        + `<rect x="12" y="66" width="74" height="34" rx="3" ${ink} fill-opacity=".13"/>`
        + `<circle cx="30" cy="83" r="9" fill="none" stroke="var(--ink-c)" stroke-opacity=".22" stroke-width="1.6"/><path d="M30,83 L35,78" stroke="#C9661C" stroke-opacity=".5" stroke-width="1.6"/>`
        + `<rect x="46" y="73" width="32" height="8" rx="1.5" ${ink} fill-opacity=".16"/><path d="M50,73 V81" stroke="#C9661C" stroke-opacity=".55" stroke-width="1.4"/>`
        + `<circle cx="52" cy="91" r="2.6" ${ink} fill-opacity=".22"/><circle cx="62" cy="91" r="2.6" ${ink} fill-opacity=".22"/><circle cx="72" cy="91" r="2.6" ${ink} fill-opacity=".22"/>`
        + `<path d="M74,66 L94,24" stroke="var(--ink-c)" stroke-opacity=".18" stroke-width="1.4"/>`
        + `<path d="M98,100 C96,92 100,88 106,88 H114 C120,88 122,92 120,100 Z" ${ink} fill-opacity=".12"/>`
        + `<circle cx="212" cy="32" r="11" fill="none" stroke="var(--ink-c)" stroke-opacity=".18" stroke-width="1.6"/><path d="M212,25 V32 L217,35" fill="none" stroke="var(--ink-c)" stroke-opacity=".22" stroke-width="1.4"/>`
        + `<rect x="18" y="14" width="44" height="30" ${ink} fill-opacity=".07"/><path d="M22,22 C32,18 40,30 58,24 M22,34 C30,30 44,38 58,34" fill="none" stroke="var(--ink-c)" stroke-opacity=".14" stroke-width="1"/>`;
    },
  },
  camp: {
    name: "Base camp at night",
    draw: () => {
      const ink = `fill="var(--ink-c)"`;
      let s = `<rect width="240" height="120" fill="#1E2C55" fill-opacity=".09"/>`
        + `<defs><radialGradient id="fire-g" cx="50%" cy="100%" r="70%"><stop offset="0" stop-color="#E88A2E" stop-opacity=".34"/><stop offset="1" stop-color="#E88A2E" stop-opacity="0"/></radialGradient></defs>`;
      for (const [x, y, r] of [[18, 14, 1], [44, 30, .8], [70, 10, 1.1], [132, 18, .8], [160, 8, 1], [96, 24, .7], [120, 6, .9], [30, 44, .7]]) s += `<circle cx="${x}" cy="${y}" r="${r}" ${ink} fill-opacity=".28"/>`;
      s += `<path d="M206,10 A13,13 0 1 0 220,32 A10,10 0 1 1 206,10 Z" fill="#D8C98E" fill-opacity=".5"/>`;
      s += `<path d="M0,108 C40,100 80,104 120,102 C160,100 200,104 240,98 V120 H0 Z" ${ink} fill-opacity=".1"/>`;
      s += `<path d="M14,108 L40,82 L66,108 Z" ${ink} fill-opacity=".15"/><path d="M40,82 L46,108 L34,108 Z" fill="#E88A2E" fill-opacity=".22"/>`;
      s += `<path d="M168,106 L196,78 L224,106 Z" ${ink} fill-opacity=".15"/><path d="M196,78 L190,106" stroke="var(--ink-c)" stroke-opacity=".2"/>`;
      s += `<ellipse cx="112" cy="104" rx="40" ry="20" fill="url(#fire-g)"/><path d="M106,108 L118,104 M106,104 L118,108" stroke="var(--ink-c)" stroke-opacity=".22" stroke-width="2" stroke-linecap="round"/><path d="M112,103 C108,98 112,94 112,90 C116,95 117,99 112,103 Z" fill="#E88A2E" fill-opacity=".5"/>`;
      return s;
    },
  },
  rain: {
    name: "Rain on leaves",
    draw: () => {
      let s = "";
      for (let k = 0; k < 34; k++) {
        const x = (k * 53) % 250 - 5, y = (k * 37) % 110;
        s += `<path d="M${x},${y} l-4,10" stroke="#3F78AE" stroke-opacity=".22" stroke-width="1" stroke-linecap="round"/>`;
      }
      for (const [x, y, l, w, a] of [[0, 120, 70, 22, 40], [20, 124, 56, 18, 14], [240, 120, 70, 22, -40], [222, 124, 54, 17, -12], [236, -4, 46, 14, 210]]) {
        s += leaf(x, y, l, w, a, "#2F7A3A", 0.16);
      }
      for (const [x, y, r] of [[26, 96, 2.4], [40, 84, 1.8], [210, 94, 2.4], [224, 82, 1.8], [218, 22, 2]]) s += `<circle cx="${x}" cy="${y}" r="${r}" fill="#3F78AE" fill-opacity=".3"/><circle cx="${x - r * .35}" cy="${y - r * .35}" r="${r * .3}" fill="#FFFFFF" fill-opacity=".6"/>`;
      return s;
    },
  },
};
export function backgroundSvg(key, { w = 240, file = false } = {}) {
  const h = w / 2;
  const head = file ? `\n  <title>${BACKGROUNDS[key].name}</title>\n  ${STYLE}\n  ` : "";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="${w}" height="${h}" aria-hidden="true">${head}<rect class="p" width="240" height="120"/>${BACKGROUNDS[key].draw()}</svg>`;
}

/* ---------------------------------------------------------------- *
 * Cursors, in a line of typing text.                                *
 * ---------------------------------------------------------------- */
const LINE = "the quiet river runs past the mill";
const AT = 13; // the cursor sits before "er"
export const CURSORS = { brass: "Brass cursor", tracer: "Tracer", ember: "Ember", needle: "Compass needle" };
export function cursorSvg(key, { w = 360, file = false } = {}) {
  const fs = 20, adv = fs * 0.5, x0 = 14, base = 34;
  const xs = (a, b) => Array.from({ length: b - a }, (_, k) => f(x0 + (a + k) * adv)).join(" ");
  const cx = f(x0 + AT * adv);
  const font = `font-family="Iosevka, ui-monospace, monospace" font-size="${fs}"`;
  const id = `cu-${++uid}`;
  let cur = "", behind = false;
  if (key === "brass") {
    cur = `<path fill="${BRASS}" d="M${cx - 3.5},${base - 19} H${cx + 3.5} V${base - 17} H${cx + 1.3} V${base + 3} H${cx + 3.5} V${base + 5} H${cx - 3.5} V${base + 3} H${cx - 1.3} V${base - 17} H${cx - 3.5} Z"/>`
      + `<path d="M${cx - 0.3},${base - 15} V${base + 1}" stroke="#E8CC74" stroke-width=".8"/>`;
  } else if (key === "tracer") {
    behind = true;
    cur = `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="#FF7A2F" stop-opacity="0"/><stop offset="1" stop-color="#FF7A2F" stop-opacity=".55"/></linearGradient>`
      + `<radialGradient id="${id}-h"><stop offset="0" stop-color="#FFB25C" stop-opacity=".7"/><stop offset="1" stop-color="#FFB25C" stop-opacity="0"/></radialGradient></defs>`
      + `<path fill="url(#${id})" fill-opacity=".55" d="M${cx - 34},${base - 7} C${cx - 20},${base - 12} ${cx - 6},${base - 13} ${cx},${base - 13} V${base - 1} C${cx - 6},${base - 1} ${cx - 20},${base - 2} ${cx - 34},${base - 7} Z"/>`
      + `<circle cx="${cx}" cy="${base - 7}" r="9" fill="url(#${id}-h)"/>`
      + `<rect x="${cx - 1.3}" y="${base - 18}" width="2.6" height="22" rx="1.3" fill="#E5531E"/>`;
  } else if (key === "ember") {
    behind = true;
    cur = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#FFD27A"/><stop offset=".5" stop-color="#F08A2A"/><stop offset="1" stop-color="#B8321C"/></linearGradient>`
      + `<radialGradient id="${id}-h"><stop offset="0" stop-color="#F08A2A" stop-opacity=".4"/><stop offset="1" stop-color="#F08A2A" stop-opacity="0"/></radialGradient></defs>`
      + `<ellipse cx="${cx}" cy="${base - 6}" rx="9" ry="16" fill="url(#${id}-h)"/>`
      + `<rect x="${cx - 1.6}" y="${base - 18}" width="3.2" height="22" rx="1.6" fill="url(#${id})"/>`
      + `<circle cx="${cx + 3}" cy="${base - 22}" r="1.1" fill="#F5A040"/><circle cx="${cx - 2}" cy="${base - 25.5}" r=".8" fill="#F5A040" fill-opacity=".7"/>`;
  } else {
    cur = `<path fill="#C8372D" d="M${cx},${base - 20} L${cx + 3.2},${base - 7} H${cx - 3.2} Z"/>`
      + `<path class="i" fill-opacity=".75" d="M${cx},${base + 6} L${cx + 3.2},${base - 7} H${cx - 3.2} Z"/>`
      + `<circle cx="${cx}" cy="${base - 7}" r="1.7" fill="${BRASS}"/>`;
  }
  const head = file ? `\n  <title>${CURSORS[key]}</title>\n  ${STYLE}\n  ` : "";
  const typed = `<text ${font} class="i" x="${xs(0, AT)}" y="${base}">${LINE.slice(0, AT)}</text>`;
  const rest = `<text ${font} class="i" fill-opacity=".42" x="${xs(AT, LINE.length)}" y="${base}">${LINE.slice(AT)}</text>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 50" width="${w}" height="50" aria-hidden="true">${head}`
    + (behind ? cur + typed + rest : typed + rest + cur) + `</svg>`;
}
/* ---------------------------------------------------------------- *
 * Nameplates.                                                       *
 * ---------------------------------------------------------------- */
// A stencil alphabet drawn on a 10 by 14 grid; each glyph's bridges keep its counters open.
const SG = {
  S: ["M0,0 H10 V4 H7 V3 H3 V5.5 H0 Z", "M4.2,5.5 H10 V14 H0 V10 H3 V11 H7 V8.5 H4.2 Z"],
  C: ["M0,0 H4.4 V3 H3 V11 H4.4 V14 H0 Z", "M5.6,0 H10 V4 H7 V3 H5.6 Z", "M5.6,11 H7 V10 H10 V14 H5.6 Z"],
  O: ["M0,0 H4.4 V3 H3 V11 H4.4 V14 H0 Z", "M5.6,0 H10 V14 H5.6 V11 H7 V3 H5.6 Z"],
  U: ["M0,0 H3 V11 H4.4 V14 H0 Z", "M5.6,14 V11 H7 V0 H10 V14 Z"],
  T: ["M0,0 H4.4 V3 H0 Z", "M5.6,0 H10 V3 H5.6 Z", "M3.5,4.2 H6.5 V14 H3.5 Z"],
  B: ["M0,0 H3 V14 H0 Z", "M4.2,0 H9.5 V6.6 H4.2 V4.0 H6.9 V2.6 H4.2 Z", "M4.2,7.4 H10 V14 H4.2 V11.4 H7.4 V10 H4.2 Z"],
  R: ["M0,0 H3 V14 H0 Z", "M4.2,0 H10 V7.4 H4.2 V4.8 H7.2 V2.6 H4.2 Z", "M5,8.6 H8 L10,14 H7 Z"],
  A: ["M0,14 V2 L2,0 H4.4 V3 H3 V6 H4.4 V9 H3 V14 Z", "M5.6,0 H8 L10,2 V14 H7 V9 H5.6 V6 H7 V3 H5.6 Z"],
  K: ["M0,0 H3 V14 H0 Z", "M4.2,5.2 L7,0 H10 L5.8,7.6 H4.2 Z", "M6.8,8.4 L10,14 H7 L5.2,10.9 Z"],
  E: ["M0,0 H3 V14 H0 Z", "M4.2,0 H10 V3 H4.2 Z", "M4.2,5.5 H8.5 V8.5 H4.2 Z", "M4.2,11 H10 V14 H4.2 Z"],
  L: ["M0,0 H3 V14 H0 Z", "M4.2,11 H10 V14 H4.2 Z"],
  4: ["M0,0 H3 V6.5 H5.3 V9.5 H0 Z", "M6.5,0 H9.5 V14 H6.5 Z"],
  8: ["M0.6,0 H4.4 V2.6 H3.2 V4.0 H4.4 V6.6 H0.6 Z", "M5.6,0 H9.4 V6.6 H5.6 V4.0 H6.8 V2.6 H5.6 Z", "M0,7.4 H4.4 V10 H2.6 V11.4 H4.4 V14 H0 Z", "M5.6,7.4 H10 V14 H5.6 V11.4 H7.4 V10 H5.6 Z"],
  2: ["M0,0 H10 V8.6 H4.2 V5.6 H7 V3 H0 Z", "M0,5.6 H3 V11 H10 V14 H0 Z"],
};
function stencil(text, x, y, scale, fill, op = 1) {
  let s = "", cx = x;
  for (const ch of text) {
    if (ch === " ") { cx += 6 * scale; continue; }
    s += `<g transform="translate(${f(cx)} ${y}) scale(${scale})" fill="${fill}" fill-opacity="${op}">${SG[ch].map((d) => `<path d="${d}"/>`).join("")}</g>`;
    cx += 12.2 * scale;
  }
  return [s, cx];
}
export function nameplateSvg(key, { file = false } = {}) {
  const head = file ? `\n  <title>${key === "stencil" ? "Stencil" : "Brass plate"}</title>\n  ${STYLE}\n  ` : "";
  if (key === "stencil") {
    const sc = 1.15;
    const [r, x1] = stencil("SCOUT", 14, 13, sc, "#EDE6CC", 0.62);
    const [n, x2] = stencil("BRASSKESTREL482", x1 + 8, 13, sc, "#EDE6CC");
    const w = f(x2 + 12);
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 42" width="${w}" height="42" aria-hidden="true">${head}`
      + `<rect x="1" y="1" width="${w - 2}" height="40" rx="3" fill="#59613A" stroke="#3B4124" stroke-width="2"/>`
      + `<path d="M3,9 H${w - 3} M3,33 H${w - 3}" stroke="#4B5230" stroke-width="1"/>${r}${n}</svg>`;
  }
  const w = 252;
  const font = `font-family="Inter, system-ui, sans-serif"`;
  const screw = (x) => `<circle cx="${x}" cy="21" r="4.2" fill="#7A5C08"/><circle cx="${x}" cy="21" r="3" fill="#C9A443"/><path d="M${x - 2.4},${f(21 + 1.4)} L${x + 2.4},${f(21 - 1.4)}" stroke="#6A5007" stroke-width="1.3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} 42" width="${w}" height="42" aria-hidden="true">${head}`
    + `<defs><linearGradient id="bp-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#D8B451"/><stop offset=".55" stop-color="#B08A1E"/><stop offset="1" stop-color="#8E6C0D"/></linearGradient></defs>`
    + `<rect x="1" y="1" width="${w - 2}" height="40" rx="6" fill="url(#bp-g)" stroke="#6A5007" stroke-width="2"/>`
    + `<rect x="6" y="6" width="${w - 12}" height="30" rx="3" fill="none" stroke="#7E600A" stroke-width="1"/>`
    + screw(17) + screw(w - 17)
    + `<text ${font} font-size="15" y="27.6" x="32" fill="#E6CB7A"><tspan font-weight="500">Scout</tspan> <tspan font-weight="700">BrassKestrel482</tspan></text>`
    + `<text ${font} font-size="15" y="26.6" x="32" fill="#3A2A04"><tspan font-weight="500" fill-opacity=".75">Scout</tspan> <tspan font-weight="700">BrassKestrel482</tspan></text></svg>`;
}

export const COMBOS = [
  { frame: "rope", band: "tiger", hat: "boonie", gear: ["tags"], rank: "courier", label: "Rope frame, tiger pattern, boonie hat, dog tags, Courier patch" },
  { frame: "brass", band: "stars", hat: "headphones", gear: ["aviators"], rank: "scout", label: "Brass frame, star field, headphones, aviators, Scout patch" },
  { frame: "woodland", band: "night", hat: "cap", gear: ["round", "compass"], rank: "marksman", label: "Woodland frame, night, field cap, round field glasses, compass, Marksman patch" },
  { frame: "bamboo", band: "rust", hat: "cap", gear: ["aviators", "shemagh"], rank: "fighter", label: "Bamboo frame, rust bandana, field cap, aviators, shemagh, Fighter patch" },
  { frame: "rope", band: "woodland", hat: "headphones", gear: ["monocle-brass", "antenna-pennant"], face: "grin", rank: "column-leader", label: "Rope frame, woodland, headphones, brass monocle, antenna with a pennant, Column Leader patch" },
  { frame: "woodland", band: "tiger", hat: "boonie", gear: ["paint-olive", "grass", "flag-green"], face: "determined", rank: "legend", label: "Woodland frame, tiger pattern, boonie hat, olive face paint, grass stem, green camp flag, Legend patch" },
];

/* ---------------------------------------------------------------- *
 * Personal best effects, as stills: a signal flare and a smoke      *
 * screen, each in four colors. The white one carries a warm grey    *
 * edge so it still shows on the light theme's white paper.          *
 * ---------------------------------------------------------------- */
export const EFFECT_COLORS = {
  red: { name: "Red", core: "#E8432E", glow: "#FF6A3D", spark: "#F08A32", smoke: "#D9534A" },
  green: { name: "Green", core: "#2FA84A", glow: "#4FD06A", spark: "#7BD86A", smoke: "#4FA65A" },
  white: { name: "White", core: "#FFFDF4", glow: "#D8C88E", spark: "#BFAE78", smoke: "#B9B4A6", edge: "#9C8F68" },
  violet: { name: "Violet", core: "#8A4FD8", glow: "#A877F0", spark: "#B48CF2", smoke: "#8A5CC8" },
};
const pbText = () => `<text font-family="Inter, system-ui, sans-serif" class="i" x="16" y="40" font-size="12" fill-opacity=".6">New personal best</text>`
  + `<text font-family="Inter, system-ui, sans-serif" class="i" x="16" y="72" font-size="30" font-weight="650">82 <tspan font-size="14" font-weight="500" fill-opacity=".6">wpm</tspan></text>`;

export function flareSvg({ color = "red", w = 240, file = false } = {}) {
  const c = EFFECT_COLORS[color], id = `fl-${color}-${++uid}`;
  const head = file ? `\n  <title>Signal flare, ${c.name.toLowerCase()}</title>\n  ${STYLE}\n  ` : "";
  const trail = "M146,134 C150,110 162,88 172,72 C180,58 188,46 196,34";
  let sparks = "";
  for (const a of [-160, -120, -75, -30, 15, 60, 110, 150]) { const [x0, y0] = pol(196, 28, 10, a), [x1, y1] = pol(196, 28, a % 3 ? 20 : 25, a); sparks += `<path d="M${x0},${y0} L${x1},${y1}" stroke="${c.spark}" stroke-width="2" stroke-linecap="round"/>`; }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="${w}" height="${f(w * 148 / 240)}" aria-hidden="true">${head}`
    + `<defs><radialGradient id="${id}-g"><stop offset="0" stop-color="${c.glow}" stop-opacity=".6"/><stop offset=".5" stop-color="${c.glow}" stop-opacity=".2"/><stop offset="1" stop-color="${c.glow}" stop-opacity="0"/></radialGradient>`
    + `<filter id="${id}-b" x="-50%" y="-20%" width="200%" height="140%"><feGaussianBlur stdDeviation="3.2"/></filter>`
    + `<linearGradient id="${id}-t" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="var(--ink-c)" stop-opacity=".03"/><stop offset="1" stop-color="var(--ink-c)" stop-opacity=".2"/></linearGradient></defs>`
    + `<circle cx="196" cy="28" r="44" fill="url(#${id}-g)"/>`
    + `<g filter="url(#${id}-b)" fill="none" stroke-linecap="round"><path d="${trail}" stroke="url(#${id}-t)" stroke-width="16"/><path d="${trail}" stroke="url(#${id}-t)" stroke-width="7"/></g>`
    + sparks + `<circle cx="196" cy="28" r="8.5" fill="${c.core}"${c.edge ? ` stroke="${c.edge}" stroke-width="1.6"` : ""}/><circle cx="196" cy="28" r="4.6" fill="${color === "white" ? "#FFFFFF" : "#FFE9C4"}"/>`
    + pbText() + `</svg>`;
}

export function smokeSvg({ color = "red", w = 240, file = false } = {}) {
  const c = EFFECT_COLORS[color], id = `sm-${color}-${++uid}`;
  const head = file ? `\n  <title>Smoke screen, ${c.name.toLowerCase()}</title>\n  ${STYLE}\n  ` : "";
  // Billows rolling in from the left, tallest on the left, thinning to the right.
  const billows = [[8, 118, 30, .55], [40, 110, 26, .5], [74, 118, 24, .45], [104, 112, 20, .4], [132, 120, 18, .34], [160, 114, 15, .28], [186, 122, 13, .22], [210, 118, 10, .16], [230, 124, 8, .12]];
  let body = "";
  for (const [x, y, r, o] of billows) {
    body += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.smoke}" fill-opacity="${o}"/>`;
    body += `<circle cx="${f(x - r * .3)}" cy="${f(y - r * .35)}" r="${f(r * .55)}" fill="#FFFFFF" fill-opacity="${f(o * .45)}"/>`;
  }
  body += `<rect x="-10" y="124" width="260" height="20" fill="${c.smoke}" fill-opacity=".45"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="${w}" height="${f(w * 148 / 240)}" aria-hidden="true">${head}`
    + `<defs><filter id="${id}-b" filterUnits="userSpaceOnUse" x="-40" y="40" width="320" height="140"><feGaussianBlur stdDeviation="3.4"/></filter></defs>`
    + pbText() + `<g filter="url(#${id}-b)">${body}</g></svg>`;
}

/* ---------------------------------------------------------------- *
 * Holiday gear: small seasonal sets, sold only in their season.     *
 * ---------------------------------------------------------------- */
const ringOf = (n, fn, a0 = -90) => Array.from({ length: n }, (_, k) => fn(a0 + k * (360 / n), k)).join("");
const heartD = (x, y, r) => `M${x},${f(y + r * 0.9)} C${f(x - r * 1.6)},${f(y - r * 0.1)} ${f(x - r * 0.9)},${f(y - r * 1.3)} ${x},${f(y - r * 0.45)} C${f(x + r * 0.9)},${f(y - r * 1.3)} ${f(x + r * 1.6)},${f(y - r * 0.1)} ${x},${f(y + r * 0.9)} Z`;
const autumnLeaf = (x, y, len, ang, c) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(ang)})"><path d="M0,${f(len * .5)} C${f(len * .34)},${f(len * .25)} ${f(len * .34)},${f(-len * .3)} 0,${f(-len * .5)} C${f(-len * .34)},${f(-len * .3)} ${f(-len * .34)},${f(len * .25)} 0,${f(len * .5)} Z" fill="${c}" stroke="var(--paper-c)" stroke-width="1"/><path d="M0,${f(len * .62)} V${f(-len * .4)}" stroke="#5A2E14" stroke-width="1.3" stroke-linecap="round"/></g>`;
const mapleD = (x, y, r, rot) => {
  const pts = [];
  const prof = [1, .45, .8, .4, .95, .4, .8, .45, 1, .2];
  for (let k = 0; k < 10; k++) pts.push(pol(x, y, r * prof[k], rot - 90 + (k - 4.5) * 30));
  return `M${pts.map((p) => p.join(",")).join(" L")} Z`;
};
const bloom = (x, y, r, c1, c2) => ringOf(9, (a) => { const [px, py] = pol(x, y, r * .62, a); return `<circle cx="${px}" cy="${py}" r="${f(r * .5)}" fill="${c1}"/>`; })
  + ringOf(6, (a) => { const [px, py] = pol(x, y, r * .3, a + 15); return `<circle cx="${px}" cy="${py}" r="${f(r * .36)}" fill="${c2}"/>`; }) + `<circle cx="${x}" cy="${y}" r="${f(r * .22)}" fill="#B4501A"/>`;

export const SEASONS = {
  july4: { name: "Fourth of July", when: "July 1 to 7" },
  halloween: { name: "Halloween", when: "October 24 to 31" },
  christmas: { name: "Christmas", when: "December 1 to 26" },
  newyear: { name: "New Year", when: "December 31 to January 2" },
  valentine: { name: "Valentine's Day", when: "February 7 to 14" },
  lunar: { name: "Lunar New Year", when: "the fifteen days of the festival" },
  dead: { name: "Day of the Dead", when: "October 31 to November 2" },
  thanks: { name: "Thanksgiving", when: "the week of Thanksgiving" },
  birthday: { name: "GuerillaType's birthday", when: "the site's birthday week" },
};

Object.assign(FABRICS, {
  spangled: { name: "Star-spangled", tile: [36, 24], body: () => `<rect width="36" height="24" fill="#F4F1E8"/>`
    + [0, 8, 16].map((y) => `<rect y="${y}" width="36" height="4" fill="#C0302B"/>`).join("")
    + `<rect width="16" height="12" fill="#22386E"/><path fill="#F4F1E8" d="${starD(8, 6.2, 4.2)}"/>` },
  hearts: { name: "Hearts", tile: [26, 22], body: () => `<rect width="26" height="22" fill="#F08DB0"/><path fill="#C8243F" d="${heartD(7, 7, 4.4)}"/><path fill="#FFFFFF" fill-opacity=".85" d="${heartD(19.5, 17, 3.4)}"/>` },
  cloud: { name: "Lucky clouds", tile: [32, 24], body: () => `<rect width="32" height="24" fill="#C0282D"/>`
    + `<path d="M3,12 C3,7 9,6 10,10 C11,5 18,5 18,10 C21,8 25,10 23,14 C19,15 7,15 3,12 Z" fill="none" stroke="#E8B53C" stroke-width="1.8"/><path d="M8,12 C9,10 11,10 12,12" fill="none" stroke="#E8B53C" stroke-width="1.4"/>`
    + `<circle cx="28" cy="4" r="1.6" fill="#E8B53C"/><circle cx="20" cy="21" r="1.4" fill="#E8B53C"/>` },
  sprinkles: { name: "Sprinkles", tile: [28, 28], body: () => `<rect width="28" height="28" fill="#1F8585"/>`
    + [[4, 5, 30, "#F7D14A"], [16, 3, -40, "#F28AB0"], [24, 12, 70, "#FFFFFF"], [9, 15, -10, "#8ED1F5"], [19, 22, 40, "#F7D14A"], [5, 24, 80, "#F28AB0"], [13, 9, 10, "#FFFFFF"]]
      .map(([x, y, a, c]) => `<rect x="${x - 3}" y="${y - 1}" width="6" height="2.2" rx="1.1" fill="${c}" transform="rotate(${a} ${x} ${y})"/>`).join("") },
});

Object.assign(FRAMES, {
  patriot: { name: "Patriot", season: "july4", draw: () => {
    let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#F4F1E8" stroke-width="${RING.w}"/>`;
    s += `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#C0302B" stroke-width="${RING.w}" stroke-dasharray="9 9"/>`;
    s += `<path d="${arc(RING.mid, 200, 340)}" fill="none" stroke="#22386E" stroke-width="${RING.w + 1}"/>`;
    for (let a = 210; a <= 330; a += 20) { const [x, y] = pol(C.cx, C.cy, RING.mid, a); s += `<path fill="#F4F1E8" d="${starD(x, y, 5.2)}"/>`; }
    return s + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#7A1D1A" stroke-width="1.4"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#7A1D1A" stroke-width="1.4"/>`;
  } },
  spooky: { name: "Spooky", season: "halloween", draw: () => {
    let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#3B2A55" stroke-width="${RING.w}"/>`;
    s += `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#6B4E96" stroke-width="2" stroke-dasharray="2 10"/>`;
    // a web in the upper right, where the ring meets it
    const [wx, wy] = pol(C.cx, C.cy, RING.r1, -45);
    s += ringOf(5, (a) => { const [x, y] = pol(wx, wy, 30, a); return `<path d="M${wx},${wy} L${x},${y}" stroke="#D9D2E6" stroke-width="1.1"/>`; }, 100);
    s += [12, 21, 29].map((r) => `<path d="${[100, 136, 172, 208, 244].map((a, i) => (i ? "L" : "M") + pol(wx, wy, r, a).join(",")).join(" ")}" fill="none" stroke="#D9D2E6" stroke-width="1"/>`).join("");
    const bat = (x, y, k) => `<path transform="translate(${x} ${y}) scale(${k})" fill="#3B2A55" stroke="var(--paper-c)" stroke-width="1" d="M0,0 C-3,-3 -8,-4 -14,-2 C-11,0 -10,3 -11,5 C-8,3 -5,4 -3,6 C-2,4 -1,3 0,3 C1,3 2,4 3,6 C5,4 8,3 11,5 C10,3 11,0 14,-2 C8,-4 3,-3 0,0 Z"/>`;
    return s + bat(268, 74, 1.4) + bat(244, 108, 1);
  } },
  lights: { name: "String lights", season: "christmas", draw: () => {
    let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid - 2}" fill="none" stroke="#2C4A2A" stroke-width="3"/>`;
    const cols = ["#E0402E", "#F2B630", "#2FA84A", "#3C7FE0"];
    s += ringOf(16, (a, k) => {
      const [x, y] = pol(C.cx, C.cy, RING.mid + 4, a), [sx, sy] = pol(C.cx, C.cy, RING.mid - 2, a);
      return `<path d="M${sx},${sy} L${f((sx + x) / 2)},${f((sy + y) / 2)}" stroke="#2C4A2A" stroke-width="5"/>`
        + `<ellipse data-bulb="${k}" cx="${x}" cy="${y}" rx="4.4" ry="6.6" transform="rotate(${f(a + 90)} ${x} ${y})" fill="${cols[k % 4]}" stroke="var(--paper-c)" stroke-width="1.2"/>`
        + `<circle cx="${f(x - 1.2)}" cy="${f(y - 1.2)}" r="1.4" fill="#FFFFFF" fill-opacity=".7"/>`;
    }, -90 + 11.25);
    return s;
  } },
  gold: { name: "Gold", season: "newyear", draw: () => {
    let s = haloRing() + `<defs><linearGradient id="gold-g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F3D774"/><stop offset=".5" stop-color="#C99A1E"/><stop offset="1" stop-color="#F0CF68"/></linearGradient></defs>`
      + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="url(#gold-g)" stroke-width="${RING.w}"/>`
      + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#8A6609" stroke-width="1.6"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#8A6609" stroke-width="1.6"/>`;
    const spark = (x, y, r) => `<path fill="#FFF7D6" stroke="#8A6609" stroke-width=".8" d="M${x},${y - r} L${x + r * .25},${y - r * .25} L${x + r},${y} L${x + r * .25},${y + r * .25} L${x},${y + r} L${x - r * .25},${y + r * .25} L${x - r},${y} L${x - r * .25},${y - r * .25} Z"/>`;
    for (const [a, r] of [[-60, 11], [-35, 6], [150, 9], [95, 6]]) { const [x, y] = pol(C.cx, C.cy, RING.mid + 2, a); s += spark(x, y, r); }
    return s;
  } },
  marigold: { name: "Marigold", season: "dead", draw: () => haloRing()
    + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#3E6B2C" stroke-width="8"/>`
    + ringOf(12, (a) => { const [x, y] = pol(C.cx, C.cy, RING.mid, a + 15), [lx, ly] = pol(C.cx, C.cy, RING.mid + 7, a + 15); return `<ellipse cx="${lx}" cy="${ly}" rx="7" ry="3.4" transform="rotate(${a + 15} ${lx} ${ly})" fill="#4E8A36"/>`; })
    + ringOf(12, (a, k) => { const [x, y] = pol(C.cx, C.cy, RING.mid, a); return bloom(x, y, k % 2 ? 9.5 : 11, k % 3 ? "#F29A1F" : "#F7C531", "#E2701A"); }) },
  leaves: { name: "Autumn leaves", season: "thanks", draw: () => {
    const cols = ["#D2691E", "#B83A26", "#E3A72F", "#8C4A22"];
    return haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#6E4A2A" stroke-width="3"/>`
      + ringOf(13, (a, k) => { const [x, y] = pol(C.cx, C.cy, RING.mid, a); return autumnLeaf(x, y, 24, a + 70 + (k % 2 ? 25 : -10), cols[k % 4]); });
  } },
  birthday: { name: "Birthday", season: "birthday", draw: () => {
    const cols = ["#F7D14A", "#F28AB0", "#8ED1F5", "#1F8585"];
    let s = haloRing() + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.mid}" fill="none" stroke="#F3E3C0" stroke-width="${RING.w}"/>`
      + `<circle cx="${C.cx}" cy="${C.cy}" r="${RING.r0}" fill="none" stroke="#B48A52" stroke-width="1.6"/><circle cx="${C.cx}" cy="${C.cy}" r="${RING.r1}" fill="none" stroke="#B48A52" stroke-width="1.6"/>`;
    s += ringOf(30, (a, k) => { const [x, y] = pol(C.cx, C.cy, RING.mid + (k % 2 ? 3 : -3), a); return `<rect x="${x - 3.4}" y="${y - 1.1}" width="6.8" height="2.2" rx="1.1" fill="${cols[k % 4]}" transform="rotate(${(k * 47) % 180} ${x} ${y})"/>`; });
    // one candle at the top
    return s + `<rect x="333" y="44" width="10" height="24" rx="2" fill="#F28AB0" stroke="var(--paper-c)" stroke-width="1.4"/><path d="M333,50 L343,46 M333,58 L343,54 M333,66 L343,62" stroke="#FFFFFF" stroke-width="2"/>`
      + `<path d="M338,42 C333,36 336,31 338,27 C341,32 344,36 338,42 Z" fill="#F2A02E"/><path d="M338,40 C336,37 337,35 338,33 C339,35 340,37 338,40 Z" fill="#FFF2B8"/>`;
  } },
});

Object.assign(HEADGEAR, {
  pumpkin: { name: "Jack-o'-lantern", season: "halloween", draw: () => {
    const lift = 4;
    const body = "M292,92 C284,70 296,48 318,46 C326,40 352,40 360,46 C382,46 396,68 388,92 C380,104 300,104 292,92 Z";
    return `<g transform="translate(-34 ${lift - 19}) scale(1.1)"><path class="halo" stroke-width="7" d="${body}"/><path fill="#E8781E" d="${body}"/>`
      + `<path d="M318,47 C308,62 308,84 316,100 M339,43 V101 M360,47 C370,62 370,84 362,100" fill="none" stroke="#B9561A" stroke-width="2.6"/>`
      + `<path fill="#3A6B26" d="M335,44 C334,36 336,30 342,26 L346,29 C342,33 341,38 342,44 Z"/><path d="M344,30 C352,26 358,30 356,36" fill="none" stroke="#3A6B26" stroke-width="2.4" stroke-linecap="round"/>`
      + `<path fill="#3A1A08" d="M347,64 L357,58 L358,70 Z M368,62 L378,58 L376,70 Z M346,80 L352,84 L357,79 L363,85 L369,79 L375,84 L381,78 C378,90 352,92 346,80 Z"/>`
      + `<path fill="#FFC64A" fill-opacity=".85" d="M350,63.5 L355,61 L355.6,66.6 Z M370,62.4 L375,60.8 L374,66 Z"/></g>`;
  } },
  beanie: { name: "Knit beanie", season: "christmas", draw: () => {
    const dome = "M294,96 C290,70 306,48 334,46 C362,44 386,62 388,94 Z";
    const cuff = "M290,86 C320,80 360,78 392,84 L392,100 C360,94 320,96 290,102 Z";
    let ribs = ""; for (let x = 300; x <= 384; x += 8) ribs += `<path d="M${x},${86 - (x > 340 ? (x - 340) * .1 : (340 - x) * .1)} V${100 - (x - 290) * .04}" stroke="#D9D2C2" stroke-width="1.6"/>`;
    let knit = ""; for (let x = 304; x <= 376; x += 10) knit += `<path d="M${x},${84} C${x + 2},${70} ${x + 4},${60} ${x + 2},${52}" fill="none" stroke="#9E2620" stroke-width="1.6" stroke-dasharray="3 2"/>`;
    return `<g transform="translate(0 ${HAT_LIFT - 2})"><path class="halo" stroke-width="7" d="${dome}"/><path class="halo" stroke-width="7" d="${cuff}"/><circle class="halo" stroke-width="7" cx="336" cy="40" r="12"/>`
      + `<path fill="#C8372D" d="${dome}"/>${knit}<path fill="#F2EEE4" d="${cuff}"/>${ribs}`
      + `<circle cx="336" cy="40" r="12" fill="#F2EEE4"/>` + ringOf(8, (a) => { const [x, y] = pol(336, 40, 7, a); return `<circle cx="${x}" cy="${y}" r="2" fill="#D9D2C2"/>`; }) + `</g>`;
  } },
  party: { name: "Party hat", season: "newyear", draw: () => {
    const cone = "M302,96 L352,22 L392,92 C366,100 328,102 302,96 Z";
    return `<g transform="translate(0 -2)"><path class="halo" stroke-width="7" d="${cone}"/><path fill="#E4B53A" d="${cone}"/>`
      + `<clipPath id="party-c"><path d="${cone}"/></clipPath><g clip-path="url(#party-c)">${[0, 1, 2, 3, 4].map((k) => `<path d="M${280 + k * 26},110 L${330 + k * 26},10" stroke="#22386E" stroke-width="7"/>`).join("")}</g>`
      + `<path d="M302,96 C328,102 366,100 392,92" fill="none" stroke="#8A6609" stroke-width="2.4"/>`
      + ringOf(10, (a) => { const [x, y] = pol(352, 20, 7, a); return `<path d="M352,20 L${x},${y}" stroke="${a % 72 ? "#E0402E" : "#3C7FE0"}" stroke-width="2.6" stroke-linecap="round"/>`; })
      + `<circle cx="352" cy="20" r="3" fill="#F2EEE4"/></g>`;
  } },
});

Object.assign(GEAR, {
  "glow-eyes": { name: "Glowing eyes", layer: "body", list: true, season: "halloween", draw: (seed) => `<defs><radialGradient id="glow-${seed}"><stop offset="0" stop-color="#C6FF7A" stop-opacity=".95"/><stop offset=".45" stop-color="#7CEB4A" stop-opacity=".55"/><stop offset="1" stop-color="#7CEB4A" stop-opacity="0"/></radialGradient></defs>`
    + `<circle cx="389" cy="155" r="13" fill="url(#glow-${seed})"/><circle cx="356" cy="155" r="15" fill="url(#glow-${seed})"/>`
    + `<path d="M383,157.5 C386,155 390,153 395,152.5 C392,156 388,158 383,157.5 Z" fill="#EFFFD8"/><path d="M349,157 C353,154 358,153 363,153.5 C360,157 355,158.5 349,157 Z" fill="#EFFFD8"/>`,
    /* On a head with its own eyes (release 180): a glow on each of them,
       and a slit of light the width of each eye, tilted with it. */
    perHead: (on, seed) => `<defs><radialGradient id="glow-${seed}"><stop offset="0" stop-color="#C6FF7A" stop-opacity=".95"/><stop offset=".45" stop-color="#7CEB4A" stop-opacity=".55"/><stop offset="1" stop-color="#7CEB4A" stop-opacity="0"/></radialGradient></defs>`
      + `<circle cx="${on.far[0]}" cy="${on.far[1]}" r="${+Math.max(8, on.fw * 1.1).toFixed(2)}" fill="url(#glow-${seed})"/><circle cx="${on.near[0]}" cy="${on.near[1]}" r="${+(on.nw * 0.75).toFixed(2)}" fill="url(#glow-${seed})"/>`
      + [[on.far, on.fw, on.tilt[1]], [on.near, on.nw, on.tilt[0]]].map(([[x, y], w, t]) => `<ellipse cx="${x}" cy="${y}" rx="${+(w * 0.42).toFixed(2)}" ry="${+Math.max(1.4, w * 0.11).toFixed(2)}" transform="rotate(${t} ${x} ${y})" fill="#EFFFD8"/>`).join("") },
  "xmas-scarf": { name: "Holiday scarf", layer: "neck", season: "christmas",
    defs: (seed) => `<pattern id="xs-${seed}" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(70)"><rect width="14" height="14" fill="#C8372D"/><rect x="5" width="4" height="14" fill="#F2EEE4"/><rect x="10" width="3" height="14" fill="#2C7A3A"/></pattern>`,
    draw: (seed) => `<path class="halo" stroke-width="7" d="${scarfD} ${tailD}"/><path fill="url(#xs-${seed})" d="${scarfD}"/><path fill="url(#xs-${seed})" d="${tailD}"/><path fill="none" stroke="#8E2420" stroke-width="1.4" d="${scarfD}"/>` },
  flannel: { name: "Flannel scarf", layer: "neck", season: "thanks",
    defs: (seed) => `<pattern id="fl-${seed}" patternUnits="userSpaceOnUse" width="16" height="16"><rect width="16" height="16" fill="#B5542A"/><rect width="16" height="5" y="5" fill="#5A2A16" fill-opacity=".7"/><rect height="16" width="5" x="5" fill="#5A2A16" fill-opacity=".7"/><path d="M0,13 H16 M13,0 V16" stroke="#E9B864" stroke-width="1"/></pattern>`,
    draw: (seed) => `<path class="halo" stroke-width="7" d="${scarfD} ${tailD}"/><path fill="url(#fl-${seed})" d="${scarfD}"/><path fill="url(#fl-${seed})" d="${tailD}"/><path fill="none" stroke="#4A2412" stroke-width="1.4" d="${scarfD}"/>` },
  rose: { name: "Rose", layer: "face", season: "valentine", draw: () => `<path d="M400,194 C416,190 430,182 442,170" fill="none" stroke="var(--paper-c)" stroke-width="8" stroke-linecap="round"/>`
    + `<path d="M400,194 C416,190 430,182 442,170" fill="none" stroke="#3E7A2C" stroke-width="3.2" stroke-linecap="round"/><path d="M420,186 C424,178 432,178 434,180 C430,186 424,188 420,186 Z" fill="#4E8A36"/>`
    + `<circle class="halo" stroke-width="6" cx="446" cy="164" r="11"/><circle cx="446" cy="164" r="11" fill="#C8243F"/><path d="M446,158 C452,158 453,166 447,167 C442,168 440,162 444,160" fill="none" stroke="#8E1229" stroke-width="2" stroke-linecap="round"/><path d="M437,168 C440,174 452,174 456,166" fill="none" stroke="#8E1229" stroke-width="1.8"/>` },
  lantern: { name: "Red lantern", layer: "behind", season: "lunar", draw: () => `<path d="M238,30 V274" stroke="var(--paper-c)" stroke-width="9" stroke-linecap="round"/><path d="M238,30 V274" stroke="#6B5434" stroke-width="4" stroke-linecap="round"/>`
    + `<path d="M238,34 H262 V44" stroke="#6B5434" stroke-width="3" fill="none"/><ellipse class="halo" stroke-width="6" cx="262" cy="66" rx="18" ry="20"/>`
    + `<rect x="254" y="43" width="16" height="5" rx="1" fill="#E2B13C"/><ellipse cx="262" cy="66" rx="18" ry="20" fill="#D23A2E"/><path d="M262,46 C254,54 254,78 262,86 M262,46 C270,54 270,78 262,86" fill="none" stroke="#9A2420" stroke-width="1.6"/>`
    + `<rect x="254" y="84" width="16" height="5" rx="1" fill="#E2B13C"/><path d="M258,89 L257,104 M262,89 V106 M266,89 L267,104" stroke="#E2B13C" stroke-width="1.8" stroke-linecap="round"/>` },
  papel: { name: "Papel picado", layer: "behind", season: "dead", draw: () => {
    const cols = ["#E2508A", "#F29A1F", "#8350C8", "#3E9E5A", "#2F8FD0"];
    let s = `<path d="M214,46 C270,62 400,62 462,46" fill="none" stroke="var(--paper-c)" stroke-width="5"/><path d="M214,46 C270,62 400,62 462,46" fill="none" stroke="#6B5434" stroke-width="1.6"/>`;
    [232, 270, 308, 346, 384, 422].forEach((x, k) => {
      const y = 46 + 16 * (1 - Math.pow((x - 338) / 124, 2)) * .9;
      const d = `M${x - 14},${f(y)} H${x + 14} V${f(y + 22)} L${x + 10},${f(y + 26)} L${x + 6},${f(y + 22)} L${x + 2},${f(y + 26)} L${x - 2},${f(y + 22)} L${x - 6},${f(y + 26)} L${x - 10},${f(y + 22)} L${x - 14},${f(y + 26)} Z`;
      s += `<path class="halo" stroke-width="4" d="${d}"/><path fill="${cols[k % 5]}" d="${d}"/>`
        + `<path fill="var(--paper-c)" d="${heartD(x, y + 9, 3.2)} M${x - 9},${f(y + 5)} h3 v3 h-3 Z M${x + 6},${f(y + 5)} h3 v3 h-3 Z M${x - 8},${f(y + 15)} l2,-2 l2,2 l-2,2 Z M${x + 6},${f(y + 15)} l2,-2 l2,2 l-2,2 Z"/>`;
    });
    return s;
  } },
});

/* Holiday effects, each a still on the personal best card. */
const pbCard = (title, inner, file, defs = "") => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="240" height="148" aria-hidden="true">${file ? `\n  <title>${title}</title>\n  ${STYLE}\n  ` : ""}<defs>${defs}</defs>${pbText()}${inner}</svg>`;
const burst = (x, y, r, c, n = 12) => ringOf(n, (a, k) => { const [x0, y0] = pol(x, y, r * .3, a), [x1, y1] = pol(x, y, r * (k % 2 ? .8 : 1), a); return `<path d="M${x0},${y0} L${x1},${y1}" stroke="${c}" stroke-width="2" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="1.6" fill="${c}"/>`; }) + `<circle cx="${x}" cy="${y}" r="2.4" fill="${c}"/>`;
const scatter = (n, seed, fn, x0 = 112) => { let s = ""; let r = seed; const rnd = () => (r = (r * 9301 + 49297) % 233280) / 233280; for (let k = 0; k < n; k++) s += fn(x0 + rnd() * (236 - x0), rnd() * 140 - 16, rnd(), k); return s; };
const batD = (x, y, k) => `M${x},${y} c${-3 * k},${-3 * k} ${-8 * k},${-4 * k} ${-14 * k},${-2 * k} c${3 * k},${2 * k} ${4 * k},${5 * k} ${3 * k},${7 * k} c${3 * k},${-2 * k} ${6 * k},${-1 * k} ${8 * k},${1 * k} c${1 * k},${-2 * k} ${2 * k},${-3 * k} ${3 * k},${-3 * k} c${1 * k},0 ${2 * k},${1 * k} ${3 * k},${3 * k} c${2 * k},${-2 * k} ${5 * k},${-3 * k} ${8 * k},${-1 * k} c${-1 * k},${-2 * k} 0,${-5 * k} ${3 * k},${-7 * k} c${-6 * k},${-2 * k} ${-11 * k},${-1 * k} ${-14 * k},${2 * k} Z`;
const flakeD = (x, y, r) => ringOf(3, (a) => { const [x0, y0] = pol(x, y, r, a), [x1, y1] = pol(x, y, r, a + 180); return `M${x0},${y0} L${x1},${y1} `; }, 0);

export const HOLIDAY_EFFECTS = {
  fireworks: { name: "Fireworks", season: "july4", draw: (file) => pbCard("Fireworks", burst(150, 20, 26, "#C0302B") + burst(204, 44, 22, "#3C6FD0") + burst(178, 2, 14, "#B9B4A6", 10) + burst(212, 0, 10, "#C0302B", 8), file) },
  bats: { name: "Bat confetti", season: "halloween", draw: (file) => pbCard("Bat confetti", `<circle cx="206" cy="18" r="16" fill="#F2D27A" fill-opacity=".7"/>`
    + [[150, 30, 1.2], [176, 8, .9], [198, 58, 1.4], [226, 40, .8], [136, 70, .9], [170, 92, 1.1], [214, 102, .8]].map(([x, y, k]) => `<path fill="#4A3570" d="${batD(x, y, k)}"/>`).join(""), file) },
  snow: { name: "Snow", season: "christmas", draw: (file) => pbCard("Snow", scatter(26, 7, (x, y, r) => r > .55 ? `<path d="${flakeD(x, y, 3 + r * 3)}" stroke="#8FB0C8" stroke-width="1.3" stroke-linecap="round"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(1 + r * 2)}" fill="#A9C3D6"/>`)
    + `<path d="M0,120 C40,110 80,116 120,112 C160,108 200,116 240,110 V130 H0 Z" fill="#DDE8F0" stroke="#A9C3D6" stroke-width="1"/>`, file) },
  confetti: { name: "Confetti", season: "newyear", draw: (file) => { const cols = ["#E0402E", "#F2B630", "#2FA84A", "#3C7FE0", "#C94C78"]; return pbCard("Confetti", scatter(34, 3, (x, y, r, k) => k % 4 === 0 ? `<path d="M${f(x)},${f(y)} c3,-3 6,3 9,0" fill="none" stroke="${cols[k % 5]}" stroke-width="1.8" stroke-linecap="round"/>` : `<rect x="${f(x)}" y="${f(y)}" width="6" height="3" rx=".6" fill="${cols[k % 5]}" transform="rotate(${f(r * 180)} ${f(x + 3)} ${f(y + 1.5)})"/>`), file); } },
  hearts: { name: "Floating hearts", season: "valentine", draw: (file) => pbCard("Floating hearts", [[140, 90, 7, "#C8243F"], [168, 60, 9, "#E2508A"], [196, 30, 6, "#C8243F"], [214, 74, 8, "#F08DB0"], [186, 104, 5, "#E2508A"], [228, 14, 5, "#C8243F"], [150, 30, 4, "#F08DB0"]].map(([x, y, r, c]) => `<path d="${heartD(x, y, r)}" fill="${c}"/>`).join(""), file) },
  lanterns: { name: "Rising lanterns", season: "lunar", draw: (file) => pbCard("Rising lanterns", [[150, 92, 1], [184, 50, .8], [214, 84, .9], [206, 14, .6], [162, 22, .55]].map(([x, y, k]) =>
    `<g transform="translate(${x} ${y}) scale(${k})"><ellipse cx="0" cy="0" rx="14" ry="16" fill="#E8B53C" fill-opacity=".25"/><rect x="-6" y="-16" width="12" height="4" rx="1" fill="#C99A1E"/><ellipse cx="0" cy="0" rx="10" ry="12" fill="#D23A2E"/><rect x="-6" y="11" width="12" height="4" rx="1" fill="#C99A1E"/><path d="M0,-12 C-6,-6 -6,6 0,12 M0,-12 C6,-6 6,6 0,12" fill="none" stroke="#9A2420" stroke-width="1.2"/></g>`).join(""), file) },
  petals: { name: "Marigold petals", season: "dead", draw: (file) => pbCard("Marigold petals", `<ellipse cx="196" cy="112" rx="34" ry="12" fill="#F2A02E" fill-opacity=".18"/><rect x="190" y="88" width="12" height="24" rx="2" fill="#F2EEE4" stroke="#B9B4A6"/><path d="M196,86 C191,80 194,75 196,71 C199,76 202,80 196,86 Z" fill="#F2A02E"/>`
    + scatter(22, 11, (x, y, r, k) => `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(2.6 + r * 2)}" ry="${f(1.4 + r)}" transform="rotate(${f(r * 360)} ${f(x)} ${f(y)})" fill="${k % 3 ? "#F29A1F" : "#F7C531"}"/>`), file) },
  leaves: { name: "Falling leaves", season: "thanks", draw: (file) => { const cols = ["#D2691E", "#B83A26", "#E3A72F", "#8C4A22"]; return pbCard("Falling leaves", [[150, 20, 9, 20], [180, 60, 11, -30], [214, 30, 8, 60], [160, 96, 10, 10], [204, 100, 9, -60], [226, 70, 7, 30], [132, 60, 7, 80]].map(([x, y, r, a], k) => autumnLeaf(x, y, r * 2.4, a, cols[k % 4])).join(""), file); } },
  keycaps: { name: "Key cap confetti", season: "birthday", draw: (file) => { const cols = ["#F7D14A", "#F28AB0", "#8ED1F5", "#1F8585", "#F2EEE4"]; const letters = "GUERILATYPE"; return pbCard("Key cap confetti", scatter(14, 5, (x, y, r, k) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r * 60 - 30)})"><rect x="-7" y="-7" width="14" height="14" rx="2.6" fill="${cols[k % 5]}" stroke="#5C5C5C" stroke-width=".8"/><rect x="-5" y="-6" width="10" height="9" rx="1.6" fill="#FFFFFF" fill-opacity=".35"/><text x="0" y="1.6" font-family="Inter, system-ui, sans-serif" font-size="7" font-weight="700" text-anchor="middle" fill="#2A2A2A">${letters[k % letters.length]}</text></g>`), file); } },
};

export const HOLIDAY_SETS = [
  { season: "july4", items: [["frame", "patriot", "rare"], ["band", "spangled", "rare"], ["effect", "fireworks", "rare"]] },
  { season: "halloween", items: [["hat", "pumpkin", "rare"], ["gear", "glow-eyes", "standard"], ["frame", "spooky", "rare"], ["effect", "bats", "rare"]] },
  { season: "christmas", items: [["hat", "beanie", "standard"], ["gear", "xmas-scarf", "standard"], ["frame", "lights", "unique", "120 of 1,000"], ["effect", "snow", "rare"]] },
  { season: "newyear", items: [["hat", "party", "standard"], ["effect", "confetti", "rare"], ["frame", "gold", "rare"]] },
  { season: "valentine", items: [["band", "hearts", "standard"], ["gear", "rose", "rare"], ["effect", "hearts", "rare"]] },
  { season: "lunar", items: [["band", "cloud", "rare"], ["gear", "lantern", "rare"], ["effect", "lanterns", "rare"]] },
  { season: "dead", items: [["frame", "marigold", "rare"], ["gear", "papel", "rare"], ["effect", "petals", "rare"]] },
  { season: "thanks", items: [["frame", "leaves", "standard"], ["gear", "flannel", "standard"], ["effect", "leaves", "rare"]] },
  { season: "birthday", items: [["band", "sprinkles", "standard"], ["frame", "birthday", "rare"], ["effect", "keycaps", "rare"]] },
];

export { RANKS, insigniaSvg, RANK_STYLE };

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = join(OUT, "items");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const w = (n, s) => writeFileSync(join(dir, n), s);
  const big = (o, title) => picture({ ...o, file: true, title, size: 268 });
  for (const k of Object.keys(FRAMES)) w(`frame-${k}.svg`, big({ frame: k }, `${FRAMES[k].name} frame`));
  for (const k of Object.keys(FABRICS)) w(`bandana-${k}.svg`, big({ band: k }, `${FABRICS[k].name} bandana`));
  for (const s of SOLIDS) w(`bandana-solid-${s.id}.svg`, big({ band: s.id }, `${s.name} bandana`));
  for (const k of Object.keys(HEADGEAR)) w(`headgear-${k}.svg`, big({ hat: k }, HEADGEAR[k].name));
  for (const [k, d] of Object.entries(DETAILS)) w(`face-body-${k}.svg`, big({ details: [k] }, d.name));
  for (const k of Object.keys(GEAR)) w(`gear-${k}.svg`, big({ gear: [k] }, GEAR[k].name));
  for (const k of Object.keys(BACKGROUNDS)) w(`background-${k}.svg`, backgroundSvg(k, { file: true }));
  for (const k of Object.keys(CURSORS)) w(`cursor-${k}.svg`, cursorSvg(k, { file: true }));
  for (const k of ["stencil", "brass"]) w(`nameplate-${k}.svg`, nameplateSvg(k, { file: true }));
  for (const k of Object.keys(EFFECT_COLORS)) { w(`effect-flare-${k}.svg`, flareSvg({ color: k, file: true })); w(`effect-smoke-${k}.svg`, smokeSvg({ color: k, file: true })); }
  w("coin.svg", coinSvg(64, true));
  for (const k of Object.keys(GRADES)) w(`grade-${k}.svg`, gradeSvg(k, 16, true));
  for (const [i, c] of COMBOS.entries()) w(`member-combined-${i + 1}.svg`, big(c, c.label));
  for (const [k, e] of Object.entries(HOLIDAY_EFFECTS)) w(`holiday-effect-${k}.svg`, e.draw(true));
  for (const set of HOLIDAY_SETS) for (const [kind, k] of set.items) {
    if (kind === "effect") continue;
    const o = kind === "frame" ? { frame: k } : kind === "band" ? { band: k } : kind === "hat" ? { hat: k } : { gear: [k] };
    w(`holiday-${set.season}-${kind}-${k}.svg`, big(o, `${SEASONS[set.season].name}: ${k}`));
  }
  console.log("wrote items");
}
