/* Bandana fabrics (phase 2): the cloth, drawn on today's band. The band
   keeps its shape; a fabric gives it three tones the way every form has
   them: the cloth itself, the band's fold line in the lit tone, and a
   shadow along the band's lower edge in the shade tone. Each fabric is a
   tile of shapes in its own colors (tokens in art/tokens.mjs,
   ITEM_MATERIALS), written three times: base, lit and shaded.

   The ladder: at 48 px and under a band is a few pixels tall, so a
   fabric is its ground color, its lit line and its shade, and nothing
   else (art/STANDARD.md, section 4). */

import { f, blob, rr, poly, starD, uid, wear, shape, alone } from "./kit.mjs";
import { MARK_BANDANA } from "../../../lib/og/picture.js";

const v = (tok, k) => (k ? `${tok}.${k}` : tok);
/* A fabric: bg, a tile size, a turn, and the motif as [d, token] pairs. */
export const FABRICS = {
  desert: {
    name: "Desert bandana", tier: "standard", bg: "desertA", tile: [40, 40], rot: -8,
    motif: () => [
      [blob([[3, 5], [15, 2], [22, 8], [16, 15], [5, 13]]), "desertB"], [blob([[24, 22], [37, 19], [42, 28], [33, 35], [24, 32]]), "desertB"],
      [blob([[6, 25], [13, 23], [17, 30], [10, 36], [3, 32]]), "desertB"], [blob([[27, 4], [34, 3], [36, 9], [30, 12]]), "desertC"],
      [blob([[14, 31], [21, 30], [22, 35], [16, 37]]), "desertC"], [blob([[34, 12], [38, 14], [36, 18], [32, 16]]), "desertC"],
    ],
  },
  checker: {
    name: "Checker bandana", tier: "standard", bg: "checkA", tile: [12, 12], rot: -8,
    motif: () => [[rr(0, 0, 6, 12), "checkB"], [rr(6, 0, 6, 6), "checkB"], [rr(0, 0, 6, 6), "checkC"]],
  },
  ochre: {
    name: "Ochre bandana", tier: "standard", bg: "ochre", tile: [10, 10], rot: -8,
    // a solid; its twill is the lit tone in fine diagonals, shown only large
    motif: (L) => (L >= 2 ? [["M0,10 L10,0 L10,1.2 L1.2,10 Z", "ochre.lo"]] : []),
  },
  paisley: {
    name: "Paisley bandana", tier: "rare", bg: "paisleyA", tile: [36, 30], rot: -8,
    motif: () => {
      const drop = (x, y, s, r) => `M${f(x)},${f(y)} C${f(x + 7 * s)},${f(y - 1 * s)} ${f(x + 9 * s)},${f(y + 9 * s)} ${f(x + 2 * s)},${f(y + 11 * s)} C${f(x - 4 * s)},${f(y + 12 * s)} ${f(x - 6 * s)},${f(y + 5 * s)} ${f(x - 2 * s)},${f(y + 2 * s)} C${f(x - 1 * s)},${f(y + 1 * s)} ${f(x - 1 * s)},${f(y)} ${f(x)},${f(y)} Z`;
      return [
        [drop(8, 2, 1), "paisleyB"], [drop(8.6, 5.4, 0.55), "paisleyC"], [`M9,11.2 a1.3,1.3 0 1 0 2.6,0 a1.3,1.3 0 1 0 -2.6,0 Z`, "paisleyB"],
        [drop(26, 17, 1), "paisleyB"], [drop(26.6, 20.4, 0.55), "paisleyC"], [`M27,26.2 a1.3,1.3 0 1 0 2.6,0 a1.3,1.3 0 1 0 -2.6,0 Z`, "paisleyB"],
        ...[[22, 5], [30, 8], [3, 20], [12, 24], [33, 1]].map(([x, y]) => [`M${x},${y} a1.1,1.1 0 1 0 2.2,0 a1.1,1.1 0 1 0 -2.2,0 Z`, "paisleyC"]),
      ];
    },
  },
  keys: {
    name: "Key cap bandana", tier: "rare", bg: "keysA", tile: [20, 20], rot: -8,
    motif: (L) => [
      [rr(1.5, 1.5, 8, 8, 1.6), "keysB.lo"], [rr(2.3, 1.9, 5.8, 5.6, 1.3), "keysB"],
      [rr(11.5, 11.5, 8, 8, 1.6), "keysB.lo"], [rr(12.3, 11.9, 5.8, 5.6, 1.3), "keysB"],
      ...(L >= 2 ? [[rr(11.5, 1.5, 8, 8, 1.6), "keysC.lo"], [rr(12.3, 1.9, 5.8, 5.6, 1.3), "keysC"]] : []),
    ],
  },
  /* today's four, redrawn to the standard: their own colors, no grays */
  woodland: {
    name: "Woodland", tier: "standard", bg: "woodA", tile: [44, 44], rot: 0, redraw: "woodland",
    motif: () => [
      [blob([[2, 4], [16, 1], [24, 8], [18, 16], [6, 15], [-2, 10]]), "woodB"], [blob([[26, 24], [40, 20], [46, 30], [38, 38], [28, 36]]), "woodB"],
      [blob([[24, 2], [36, 4], [42, 12], [32, 16], [26, 10]]), "woodC"], [blob([[4, 26], [14, 22], [20, 30], [14, 40], [4, 38]]), "woodC"],
      [blob([[16, 18], [26, 17], [24, 24], [14, 24]]), "woodD"], [blob([[30, 40], [40, 42], [36, 47], [28, 46]]), "woodD"], [blob([[38, 6], [45, 8], [44, 14], [39, 13]]), "woodD"],
    ],
  },
  tiger: {
    name: "Tiger pattern", tier: "rare", bg: "tigerA", tile: [40, 20], rot: -12, redraw: "tiger",
    motif: () => [["M-2,3 C10,1 22,1 42,4 C24,6.5 12,7 -2,8 Z", "tigerB"], ["M-2,12 C8,10 20,9.5 34,11 C38,11.4 41,12 43,13 C30,14.5 14,15.5 -2,17 Z", "tigerB"]],
  },
  stars: {
    name: "Star field", tier: "rare", bg: "starsA", tile: [30, 26], rot: 0, redraw: "stars",
    motif: () => [[starD(7.5, 7, 6), "starsB"], [starD(22.5, 20, 6), "starsB"]],
  },
  night: {
    name: "Night", tier: "rare", bg: "nightA", tile: [36, 36], rot: 0, redraw: "night",
    motif: () => [["M0,0 H12 V6 H18 V12 H6 V18 H0 Z", "nightB"], ["M20,20 H32 V26 H36 V32 H26 V26 H20 Z", "nightB"], ["M22,2 H30 V8 H34 V14 H26 V8 H22 Z", "nightC"], ["M4,24 H12 V30 H16 V36 H8 V30 H4 Z", "nightC"], ["M12,12 H22 V18 H18 V24 H12 Z", "nightD"]],
  },
};

const tone = (tok, k) => { const [n, sub] = tok.split("."); if (!k) return `@${tok}`; if (sub === "lo") return k === "hi" ? `@${n}` : `@${n}.dk`; return `@${n}.${k}`; };
export function patternDefs(key, id, L, scale = 1) {
  const fa = FABRICS[key], [w, h] = fa.tile;
  const one = (k, sfx) => `<pattern id="${id}${sfx}" patternUnits="userSpaceOnUse" width="${w}" height="${h}" patternTransform="${fa.rot ? `rotate(${fa.rot}) ` : ""}scale(${scale})">`
    + `<path d="M0,0 H${w} V${h} H0 Z" fill="${tone(fa.bg, k)}"/>` + fa.motif(L).map(([d, t]) => `<path d="${d}" fill="${tone(t, k)}"/>`).join("") + `</pattern>`;
  return one("", "b") + one("hi", "h") + one("lo", "l");
}
/* For wear(): the band's fills at a step of the ladder. */
export const fabric = (key, scale = 0.62) => (L, id) => {
  const fa = FABRICS[key];
  if (L === 0) return { defs: "", band: `@${fa.bg}`, line: `@${fa.bg}.hi`, shade: `@${fa.bg}.lo` };
  return { defs: patternDefs(key, id + "p", L, scale), band: `url(#${id}pb)`, line: `url(#${id}ph)`, shade: `url(#${id}pl)` };
};

/* The fabric at its largest: a kerchief folded to a triangle, its fold
   lit, the far half in shade, a hem along its edges. 96 units. */
export function kerchief(key, L = 2) {
  const id = uid("k");
  const tri = "M8,22 C34,17 62,17 88,22 C80,44 66,66 50,86 C49,87.6 47,87.6 46,86 C30,66 16,44 8,22 Z";
  const fold = "M8,22 C34,17 62,17 88,22 L86.5,27.5 C62,23 34,23 9.5,27.5 Z";
  const shade = "M50,86 C66,66 80,44 88,22 L86.5,27.5 C74,48 62,66 50,86 Z M48,30 C50,52 50,70 48,86 C47.4,70 46.6,52 48,30 Z";
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 96 96" width="96" height="96" aria-hidden="true"><defs>${patternDefs(key, id, L, 1)}</defs>`
    + `<path d="${tri}" fill="@${FABRICS[key].bg}.ln" stroke="@${FABRICS[key].bg}.ln" stroke-width="2" stroke-linejoin="round"/>`
    + `<path d="${tri}" fill="url(#${id}b)"/><path d="${shade}" fill="url(#${id}l)"/><path d="${fold}" fill="url(#${id}h)"/></svg>`;
}

/* The band on its own, as the site lays it over the picture: its paper
   keyline, the cloth, the fold line, the shade. */
export function bandLayer(key, L = 2) {
  const id = uid("bl"), b = fabric(key)(L, id);
  let s = b.defs ? `<defs>${b.defs}</defs>` : "";
  for (const [, cls, d] of MARK_BANDANA) if (cls === "band") s += `<path d="${d}" fill="@paper" stroke="@paper" stroke-width="${L === 0 ? 5 : 3}" stroke-linejoin="round"/>`;
  for (const [, cls, d] of MARK_BANDANA) s += cls === "band" ? shape(d, [b.line, b.band, b.shade], { lo: [2.6, 3.4], tier: 1 }) : `<path d="${d}" fill="${b.line}"/>`;
  return s;
}
export const ITEMS = Object.entries(FABRICS).map(([k, fa]) => ({
  id: `band-${k}`, file: `bandana-${k}`, name: fa.name, tier: fa.tier, family: "bandana", today: fa.redraw ? { band: fa.redraw } : null,
  worn: (L) => wear({ L, band: fabric(k) }), swatch: (L) => kerchief(k, L), piece: (L) => bandLayer(k, L),
}));
