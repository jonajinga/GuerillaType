/* The medals, drawn (plans/ranks-and-honors.md, "Ribbons and medals,
   the board approved", December 9, 2026). A family's medal comes at 90
   percent of its achievements (engine/ribbons.js, MEDAL_AT).

   Twelve shapes, one per family (a pentagon for Duels and races, release 545): round for speed, keycap for accuracy,
   hexagon for endurance, star for streaks and habits, lozenge for
   volume, plaque for lessons and drills, book for the library, compass
   for exploration, shield for challenges, octagon for games and a
   four-point sparkle for special. No gorilla: that stays the
   achievements' own mark.

   Two drawings of each, each made for its size, never one scaled:
     - medalSvg: the full medal, 48 by 64, a brass piece hung from the
       family's ribbon by a tapered drape with one soft fold, a brass bar
       and a ring. Three tones of the rank brass (#A27A0C), the emblem
       pale on the face.
     - miniSvg: the miniature, 20 by 28, worn in a row in place of the
       ribbons (Dress): a short drape, the piece with a dark edge and its
       emblem dark, so it reads at 16 to 24 px.
   The drape takes the ribbon's material, with light-dark() for a dark
   theme, as the ribbons do; the brass keeps its color in both themes
   (art/STANDARD.md). Pictures with no words of their own, so aria-hidden;
   whatever names one says so beside it. Pure: strings out. */

import { ribbonOf } from "../engine/ribbons.js";
import { htmlEscape } from "../util/dom.js";

const BRASS = "#A27A0C", BRASS_HI = "#B39238", BRASS_LO = "#7E5F09", LINE = "#3A2E12", PALE = "#E6D7A6", INK = "#1F1A0E";
const MAT = {
  olive: ["#5F6B3A", "#4A532D"],
  canvas: ["#A6B064", "#68733B"],
  leather: ["#7B4B2A", "#5E3A22"],
  steel: ["#8D969E", "#6B737A"],
};
const PAPER = "#F2F0E9";
/* Which families' ribbons carry paper bars (the rest carry ink). */
const PAPER_BARS = new Set(["speed", "accuracy", "endurance", "library", "exploration", "special"]);
const f2 = (n) => +n.toFixed(2);

/* A regular polygon's points. */
const poly = (n, cx, cy, r, rot = -90) => Array.from({ length: n }, (_, i) => {
  const a = ((rot + (360 / n) * i) * Math.PI) / 180;
  return `${f2(cx + r * Math.cos(a))},${f2(cy + r * Math.sin(a))}`;
}).join(" ");
/* A star's points, `n` tips. */
const star = (n, cx, cy, r, inner, rot = -90) => Array.from({ length: n * 2 }, (_, i) => {
  const a = ((rot + (180 / n) * i) * Math.PI) / 180, rr = i % 2 ? inner : r;
  return `${f2(cx + rr * Math.cos(a))},${f2(cy + rr * Math.sin(a))}`;
}).join(" ");

/* The piece's outline, as an SVG element with `paint` (fill and stroke
   attributes), centered on (cx, cy) with half-size r. */
function shape(id, cx, cy, r, paint) {
  switch (id) {
    case "speed": return `<circle cx="${cx}" cy="${cy}" r="${f2(r)}" ${paint}/>`;
    case "accuracy": return `<rect x="${f2(cx - r * 0.9)}" y="${f2(cy - r * 0.9)}" width="${f2(r * 1.8)}" height="${f2(r * 1.8)}" rx="${f2(r * 0.32)}" ${paint}/>`;
    case "endurance": return `<polygon points="${poly(6, cx, cy, r)}" ${paint}/>`;
    case "streaks": return `<polygon points="${star(5, cx, cy + r * 0.06, r * 1.08, r * 0.5)}" ${paint}/>`;
    case "volume": return `<polygon points="${f2(cx)},${f2(cy - r * 1.08)} ${f2(cx + r * 0.95)},${f2(cy)} ${f2(cx)},${f2(cy + r * 1.08)} ${f2(cx - r * 0.95)},${f2(cy)}" ${paint}/>`;
    case "lessons": return `<rect x="${f2(cx - r * 0.72)}" y="${f2(cy - r * 0.95)}" width="${f2(r * 1.44)}" height="${f2(r * 1.9)}" rx="${f2(r * 0.18)}" ${paint}/>`;
    case "library": return `<path d="M${f2(cx - r)} ${f2(cy - r * 0.7)}Q${f2(cx - r * 0.5)} ${f2(cy - r * 0.9)} ${cx} ${f2(cy - r * 0.68)}Q${f2(cx + r * 0.5)} ${f2(cy - r * 0.9)} ${f2(cx + r)} ${f2(cy - r * 0.7)}V${f2(cy + r * 0.72)}Q${f2(cx + r * 0.5)} ${f2(cy + r * 0.55)} ${cx} ${f2(cy + r * 0.9)}Q${f2(cx - r * 0.5)} ${f2(cy + r * 0.55)} ${f2(cx - r)} ${f2(cy + r * 0.72)}Z" ${paint}/>`;
    case "exploration": return `<polygon points="${poly(16, cx, cy, r, -90)}" ${paint}/>`;
    case "challenges": return `<path d="M${f2(cx - r * 0.9)} ${f2(cy - r * 0.9)}H${f2(cx + r * 0.9)}V${f2(cy + r * 0.1)}Q${f2(cx + r * 0.9)} ${f2(cy + r * 0.75)} ${cx} ${f2(cy + r * 1.08)}Q${f2(cx - r * 0.9)} ${f2(cy + r * 0.75)} ${f2(cx - r * 0.9)} ${f2(cy + r * 0.1)}Z" ${paint}/>`;
    case "games": return `<polygon points="${poly(8, cx, cy, r, -67.5)}" ${paint}/>`;
    case "duels": return `<polygon points="${poly(5, cx, cy, r * 1.05, -90)}" ${paint}/>`;
    case "special": return `<polygon points="${star(4, cx, cy, r * 1.2, r * 0.34)}" ${paint}/>`;
    default: return "";
  }
}

/* The emblem on the face, within half-size s of (cx, cy), in `c`. `w`
   is the line width for drawn strokes. */
function emblem(id, cx, cy, s, c, w) {
  const L = (d) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${f2(w)}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const F = (el) => el.replace("/>", ` fill="${c}"/>`);
  switch (id) {
    case "speed": return L(`M${f2(cx - s * 0.75)} ${f2(cy - s * 0.6)}L${f2(cx - s * 0.1)} ${cy}L${f2(cx - s * 0.75)} ${f2(cy + s * 0.6)}M${f2(cx + s * 0.05)} ${f2(cy - s * 0.6)}L${f2(cx + s * 0.7)} ${cy}L${f2(cx + s * 0.05)} ${f2(cy + s * 0.6)}`);
    case "accuracy": return `<circle cx="${cx}" cy="${cy}" r="${f2(s * 0.62)}" fill="none" stroke="${c}" stroke-width="${f2(w)}"/>` + F(`<circle cx="${cx}" cy="${cy}" r="${f2(s * 0.2)}"/>`);
    case "endurance": return F(`<path d="M${f2(cx - s * 0.85)} ${f2(cy + s * 0.55)}L${f2(cx - s * 0.2)} ${f2(cy - s * 0.55)}L${f2(cx + s * 0.15)} ${f2(cy)}L${f2(cx + s * 0.4)} ${f2(cy - s * 0.3)}L${f2(cx + s * 0.85)} ${f2(cy + s * 0.55)}Z"/>`);
    case "streaks": return F(`<path d="M${cx} ${f2(cy - s * 0.8)}C${f2(cx + s * 0.25)} ${f2(cy - s * 0.35)} ${f2(cx + s * 0.6)} ${f2(cy - s * 0.1)} ${f2(cx + s * 0.55)} ${f2(cy + s * 0.3)}C${f2(cx + s * 0.5)} ${f2(cy + s * 0.65)} ${f2(cx + s * 0.25)} ${f2(cy + s * 0.75)} ${cx} ${f2(cy + s * 0.75)}C${f2(cx - s * 0.3)} ${f2(cy + s * 0.75)} ${f2(cx - s * 0.55)} ${f2(cy + s * 0.55)} ${f2(cx - s * 0.55)} ${f2(cy + s * 0.25)}C${f2(cx - s * 0.55)} ${f2(cy - s * 0.15)} ${f2(cx - s * 0.2)} ${f2(cy - s * 0.3)} ${cx} ${f2(cy - s * 0.8)}Z"/>`);
    case "volume": return [[-0.35, 0.36, 0.5], [-0.05, 0.56, 0.2], [0.25, 0.76, -0.1]].map(([y, hw]) => F(`<rect x="${f2(cx - s * hw)}" y="${f2(cy + s * y)}" width="${f2(s * hw * 2)}" height="${f2(s * 0.24)}" rx="${f2(s * 0.05)}"/>`)).join("");
    case "lessons": return F(`<path d="M${f2(cx - s * 0.65)} ${f2(cy + s * 0.65)}L${f2(cx - s * 0.5)} ${f2(cy + s * 0.2)}L${f2(cx + s * 0.4)} ${f2(cy - s * 0.7)}L${f2(cx + s * 0.7)} ${f2(cy - s * 0.4)}L${f2(cx - s * 0.2)} ${f2(cy + s * 0.5)}Z"/>`);
    case "library": return L([-0.3, 0, 0.3].map((y) => `M${f2(cx - s * 0.72)} ${f2(cy + s * y)}H${f2(cx - s * 0.18)}M${f2(cx + s * 0.18)} ${f2(cy + s * y)}H${f2(cx + s * 0.72)}`).join(""));
    case "exploration": return `<circle cx="${cx}" cy="${cy}" r="${f2(s * 0.75)}" fill="none" stroke="${c}" stroke-width="${f2(w * 0.8)}"/>` + F(`<polygon points="${f2(cx)},${f2(cy - s * 0.62)} ${f2(cx + s * 0.22)},${cy} ${f2(cx)},${f2(cy + s * 0.62)} ${f2(cx - s * 0.22)},${cy}"/>`);
    case "challenges": return L(`M${f2(cx - s * 0.6)} ${f2(cy + s * 0.55)}L${cx} ${f2(cy - s * 0.65)}L${f2(cx + s * 0.6)} ${f2(cy + s * 0.55)}ZM${f2(cx - s * 0.3)} ${f2(cy + s * 0.05)}H${f2(cx + s * 0.3)}`);
    case "games": return `<rect x="${f2(cx - s * 0.6)}" y="${f2(cy - s * 0.6)}" width="${f2(s * 1.2)}" height="${f2(s * 1.2)}" rx="${f2(s * 0.15)}" fill="none" stroke="${c}" stroke-width="${f2(w * 0.9)}"/>` + F(`<circle cx="${f2(cx - s * 0.22)}" cy="${f2(cy - s * 0.22)}" r="${f2(s * 0.16)}"/>`) + F(`<circle cx="${f2(cx + s * 0.22)}" cy="${f2(cy + s * 0.22)}" r="${f2(s * 0.16)}"/>`);
    case "special": return F(`<polygon points="${star(4, cx, cy, s * 0.75, s * 0.2)}"/>`);
    /* Two blades crossed, each with its guard (release 545). */
    case "duels": return L(`M${f2(cx - s * 0.65)} ${f2(cy - s * 0.65)}L${f2(cx + s * 0.55)} ${f2(cy + s * 0.55)}M${f2(cx + s * 0.65)} ${f2(cy - s * 0.65)}L${f2(cx - s * 0.55)} ${f2(cy + s * 0.55)}M${f2(cx + s * 0.25)} ${f2(cy + s * 0.65)}L${f2(cx + s * 0.65)} ${f2(cy + s * 0.25)}M${f2(cx - s * 0.25)} ${f2(cy + s * 0.65)}L${f2(cx - s * 0.65)} ${f2(cy + s * 0.25)}`);
    default: return "";
  }
}

/* The drape: a tapered ribbon of the family's material, from (x0..x1 at
   the top) to (narrower at y1), with a bar or two of its pattern and one
   soft fold, its right half a shade darker. */
function drape(r, top, x0, x1, y1, inset, barW) {
  const [light, dark] = MAT[r.material] || MAT.olive;
  const cx = (x0 + x1) / 2;
  const bx0 = x0 + inset, bx1 = x1 - inset;
  const pts = `${x0},${top} ${x1},${top} ${f2(bx1)},${y1} ${f2(bx0)},${y1}`;
  const bar = PAPER_BARS.has(r.id) ? `fill="${PAPER}"` : `fill="${INK}" style="fill:var(--fg-0,${INK})"`;
  const lean = (x) => f2(cx + (x - cx) * ((bx1 - bx0) / (x1 - x0)));
  const band = (x, w) => `<polygon points="${f2(x - w / 2)},${top} ${f2(x + w / 2)},${top} ${lean(x + w / 2)},${y1} ${lean(x - w / 2)},${y1}" ${bar}/>`;
  const span = x1 - x0;
  return `<polygon points="${pts}" fill="${light}" style="fill:light-dark(${light},${dark})"/>`
    + band(cx - span * 0.22, barW) + band(cx + span * 0.22, barW)
    + `<polygon points="${f2(cx)},${top} ${x1},${top} ${f2(bx1)},${y1} ${f2(cx)},${y1}" fill="#000" opacity=".16"/>`
    + `<polygon points="${pts}" fill="none" stroke="${BRASS}" stroke-width="${f2(barW * 0.7)}" stroke-linejoin="round"/>`;
}

/* The full medal for a family's id, 48 by 64. */
export function medalSvg(id, { cls = "" } = {}) {
  const r = ribbonOf(id);
  if (!r || r.year) return "";
  const cx = 24, cy = 42, R = 13.5;
  return `<svg class="medal${cls ? ` ${cls}` : ""}" viewBox="0 0 48 64" width="48" height="64" aria-hidden="true" focusable="false" data-medal="${r.id}">`
    + drape(r, 1, 13, 35, 15.5, 5, 2.2)
    + `<rect x="15.5" y="14.6" width="17" height="3.6" rx="1.6" fill="${BRASS}" stroke="${LINE}" stroke-width=".8"/>`
    + `<circle cx="24" cy="21" r="1.9" fill="none" stroke="${BRASS_LO}" stroke-width="1.3"/>`
    + shape(r.id, cx, cy, R, `fill="${BRASS_LO}" stroke="${LINE}" stroke-width="1" stroke-linejoin="round"`)
    + shape(r.id, cx, cy - 0.4, R * 0.8, `fill="${BRASS}"`)
    + shape(r.id, cx - 0.6, cy - 1.1, R * 0.55, `fill="${BRASS_HI}" opacity=".55"`)
    + emblem(r.id, cx, cy, R * 0.62, PALE, 2.1)
    + `</svg>`;
}

/* The miniature for a family's id, 20 by 28, for a row worn in place of
   the ribbons. */
export function miniSvg(id, { cls = "" } = {}) {
  const r = ribbonOf(id);
  if (!r || r.year) return "";
  const cx = 10, cy = 18.6, R = 7.2;
  return `<svg class="mini${cls ? ` ${cls}` : ""}" viewBox="0 0 20 28" width="20" height="28" aria-hidden="true" focusable="false" data-mini="${r.id}">`
    + drape(r, 0.6, 5.2, 14.8, 9, 2, 1.3)
    + shape(r.id, cx, cy, R, `fill="${BRASS}" stroke="${INK}" stroke-width="1.5" stroke-linejoin="round"`)
    + emblem(r.id, cx, cy, R * 0.66, INK, 1.6)
    + `</svg>`;
}

/* The words for a medal, in a tooltip and for a screen reader. */
export const medalSaid = (r) => `${r.family} medal`;

/* Dress: the miniatures worn, in a row, in the order of the ribbons
   worn. `list` holds ribbons as engine/ribbons.js gives them, only those
   with a medal. One stop for a keyboard, named for all it holds, each
   miniature's own tooltip under the pointer. `big` draws them at 32 px
   for the Achievements page; otherwise at wear size (20 px). */
export function dressHtml(list, { big = false } = {}) {
  const all = list.map(medalSaid);
  return `<div class="dress${big ? " dress--big" : ""}" role="img" tabindex="0" aria-label="${htmlEscape(`Medals worn: ${all.join("; ")}`)}" data-tip="${htmlEscape(all.join("; "))}" data-tip-quiet>${list.map((r, i) => `<span class="dress__mini" data-tip="${htmlEscape(all[i])}">${miniSvg(r.id)}</span>`).join("")}</div>`;
}
