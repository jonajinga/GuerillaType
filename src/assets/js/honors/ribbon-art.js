/* The ribbons, drawn (plans/ranks-and-honors.md; the ribbons and medals
   board approved December 9, 2026). Eight by three: 36 by 13.5 px at
   wear size, drawn here on a 96 by 36 grid. A brass edge on every
   ribbon (the rank brass, #A27A0C); the ground in the family's material
   (olive, canvas, leather or steel; the lighter canvas is for honors
   only); edge bars and a pattern of the family's own in the middle.
   Devices are brass keycaps, one to four, on a clear band across the
   middle, so the bars show above and below them.

   Paper bars stay paper in both themes; ink bars are the theme's
   ink (--fg-0), so they turn light on a dark page, as the board draws
   them. Each color is a plain attribute with a light-dark() style over
   it, so the drawing needs no stylesheet and reads in both themes
   wherever it is put (the Achievements page, a public page, the results
   card). Pure: strings out. No color emoji, no icon set: a ribbon is a
   picture (CLAUDE.md). */

import { ribbonOf } from "../engine/ribbons.js";
import { htmlEscape } from "../util/dom.js";

const BRASS = "#A27A0C", BRASS_HI = "#B39238", BRASS_LO = "#7E5F09";
/* Each material, light and dark. */
const MAT = {
  olive: ["#5F6B3A", "#4A532D"],
  canvas: ["#A6B064", "#68733B"],
  leather: ["#7B4B2A", "#5E3A22"],
  steel: ["#8D969E", "#6B737A"],
};
const PAPER = "#F2F0E9";
const DARK = "#111111";

/* The field inside the brass edge. */
const X0 = 2.2, Y0 = 2.2, W = 91.6, H = 31.6;
const fx = (f) => +(X0 + f * W).toFixed(2);
const fy = (f) => +(Y0 + f * H).toFixed(2);

const paint = (kind) => (kind === "p" ? `fill="${PAPER}"` : kind === "k" ? `fill="${DARK}"` : `fill="${DARK}" style="fill:var(--fg-0,${DARK})"`);
/* A vertical bar: [left, width] as shares of the field. */
const bar = (kind, x, w) => `<rect x="${fx(x)}" y="${Y0}" width="${+(w * W).toFixed(2)}" height="${H}" ${paint(kind)}/>`;
/* A slanted bar, leaning right. */
const slant = (kind, x, w, lean = 0.08) => `<path d="M${fx(x)} ${fy(1)}H${fx(x + w)}L${fx(x + w + lean)} ${Y0}H${fx(x + lean)}Z" ${paint(kind)}/>`;
/* A horizontal bar: [left, width, top, height]. */
const band = (kind, x, w, y, h) => `<rect x="${fx(x)}" y="${fy(y)}" width="${+(w * W).toFixed(2)}" height="${+(h * H).toFixed(2)}" ${paint(kind)}/>`;
const bars = (kind, list) => list.map(([x, w]) => bar(kind, x, w)).join("");

/* The bars of each family. */
const PATTERN = {
  speed: () => bars("p", [[0.035, 0.05], [0.27, 0.06], [0.47, 0.06], [0.67, 0.06], [0.915, 0.05]]),
  accuracy: () => bars("p", [[0.035, 0.05], [0.38, 0.24], [0.915, 0.05]]) + bar("k", 0.483, 0.034),
  endurance: () => bars("p", [[0.035, 0.05], [0.915, 0.05]]) + slant("p", 0.33, 0.07, 0.12) + slant("k", 0.4, 0.04, 0.12),
  streaks: () => bars("i", [[0.035, 0.035], [0.1, 0.03], [0.29, 0.035], [0.355, 0.03], [0.615, 0.03], [0.675, 0.035], [0.87, 0.03], [0.93, 0.035]]),
  volume: () => bars("i", [[0.035, 0.03], [0.09, 0.03], [0.27, 0.11], [0.43, 0.08], [0.58, 0.04], [0.67, 0.04], [0.88, 0.03], [0.935, 0.03]]),
  lessons: () => bars("i", [[0.035, 0.03], [0.09, 0.03], [0.88, 0.03], [0.935, 0.03]]) + band("i", 0.25, 0.5, 0.2, 0.14) + band("i", 0.25, 0.5, 0.62, 0.14),
  library: () => bars("p", [[0.035, 0.08], [0.31, 0.13], [0.56, 0.13], [0.885, 0.08]]),
  exploration: () => bars("p", [[0.035, 0.06], [0.905, 0.06]]) + [0.2, 0.4, 0.6].map((x) => slant("p", x, 0.08, 0.1)).join(""),
  challenges: () => bars("i", [[0.035, 0.03], [0.09, 0.03], [0.25, 0.13], [0.47, 0.035], [0.59, 0.13], [0.88, 0.03], [0.935, 0.03]]),
  /* Duels and races (release 545): two slants crossed, between edge bars. */
  duels: () => bars("i", [[0.035, 0.03], [0.09, 0.03], [0.88, 0.03], [0.935, 0.03]]) + slant("i", 0.36, 0.05, 0.22) + `<path d="M${fx(0.64)} ${fy(1)}H${fx(0.59)}L${fx(0.37)} ${Y0}H${fx(0.42)}Z" fill="#111111" style="fill:var(--fg-0,#111111)"/>`,
  games: () => bars("i", [[0.035, 0.03], [0.09, 0.03], [0.88, 0.03], [0.935, 0.03]]) + [0.17, 0.28, 0.39, 0.5, 0.61].map((x) => slant("i", x, 0.045, 0.1)).join(""),
  special: () => bars("p", [[0.035, 0.09], [0.875, 0.09]]) + band("p", 0.27, 0.46, 0.4, 0.2) + bar("p", 0.47, 0.06) + bar("k", 0.494, 0.012),
  campaign: (r, wear) => bars("p", [[0.035, 0.04], [0.11, 0.03], [0.86, 0.03], [0.925, 0.04]])
    + `<rect x="${fx(0.3)}" y="${fy(0.24)}" width="${+(0.4 * W).toFixed(2)}" height="${+(0.52 * H).toFixed(2)}" rx="1.6" fill="${BRASS}" stroke="${DARK}" stroke-width=".9"/>`
    + (wear ? "" : `<text x="48" y="${fy(0.5)}" dy=".35em" text-anchor="middle" font-family="Inter, system-ui, sans-serif" font-weight="700" font-size="10.5" fill="${DARK}">${r.year}</text>`),
};

/* One keycap device, brass with a lighter top, in a 9 by 9 cell. */
const CAP = 9.4, GAP = 2.4, PAD = 2.6;
const keycap = (x, y) => `<rect x="${x}" y="${y}" width="${CAP}" height="${CAP}" rx="1.7" fill="${BRASS}" stroke="${BRASS_LO}" stroke-width=".9"/><rect x="${+(x + 1.7).toFixed(2)}" y="${+(y + 1.4).toFixed(2)}" width="${+(CAP - 3.4).toFixed(2)}" height="${+(CAP - 4.6).toFixed(2)}" rx="1" fill="${BRASS_HI}"/>`;
function devices(n, ground) {
  if (!n) return "";
  const w = n * CAP + (n - 1) * GAP + 2 * PAD;
  const x = +(48 - w / 2).toFixed(2), y = fy(0.2), h = +(0.6 * H).toFixed(2);
  let out = `<rect x="${x}" y="${y}" width="${+w.toFixed(2)}" height="${h}" ${ground}/>`;
  for (let i = 0; i < n; i++) out += keycap(+(x + PAD + i * (CAP + GAP)).toFixed(2), +(18 - CAP / 2).toFixed(2));
  return out;
}

/* A ribbon as an SVG string. `id` is a family's id or a campaign's
   ("y2026"); `n` its devices (0 to 4). `wear` draws it for wear size,
   36 px wide, where a campaign's year would be 4 px tall: the brass
   plate stays and the year is left to the words beside it (the
   coordinator's decision of December 9, 2026, on the board "Ribbons on
   You"). The drawing is a picture with no
   words of its own: whatever names it says so beside it (or in a
   visually hidden line), so it is aria-hidden. `cls` adds classes. */
export function ribbonSvg(id, n = 0, { cls = "", wear = false } = {}) {
  const r = ribbonOf(id);
  if (!r) return "";
  const [light, dark] = MAT[r.material] || MAT.olive;
  const ground = `fill="${light}" style="fill:light-dark(${light},${dark})"`;
  const draw = r.year ? PATTERN.campaign(r, wear) : (PATTERN[r.id] || (() => ""))();
  const k = Math.max(0, Math.min(4, Math.round(Number(n) || 0)));
  return `<svg class="rib${cls ? ` ${cls}` : ""}" viewBox="0 0 96 36" width="96" height="36" aria-hidden="true" focusable="false" data-rib="${r.id}" data-devices="${k}">`
    + `<rect x="${X0}" y="${Y0}" width="${W}" height="${H}" ${ground}/>${draw}${r.year ? "" : devices(k, ground)}`
    + `<rect x="1.1" y="1.1" width="93.8" height="33.8" rx="2.6" fill="none" stroke="${BRASS}" stroke-width="2.2"/></svg>`;
}

/* The rack worn: rows of three, each ribbon named in its tooltip and,
   for a screen reader, in words ("Speed, 2 devices"). `list` holds
   ribbons as engine/ribbons.js gives them ({ id, family, year?,
   devices }). The Achievements page draws it at 84 px; a public page
   draws it at wear size (`wear`), as You does. */
const said = (r) => `${r.year ? `${r.year} campaign` : r.family}${r.devices ? `, ${r.devices === 1 ? "1 device" : `${r.devices} devices`}` : ""}`;
export const ribbonSaid = said;
export function rackHtml(list, { wear = false } = {}) {
  /* At wear size the rack is one stop for a keyboard, named for all it
     holds, with each ribbon's own tooltip under the pointer: twelve
     stops 13.5 px tall would be too small to aim at. */
  if (wear) {
    const all = list.map(said);
    return `<div class="rib-rack rib-rack--wear" role="img" tabindex="0" aria-label="${htmlEscape(`Ribbons worn: ${all.join("; ")}`)}" data-tip="${htmlEscape(all.join("; "))}" data-tip-quiet>${list.map((r, i) => `<span class="rib-rack__rib" data-tip="${htmlEscape(all[i])}">${ribbonSvg(r.id, r.devices, { cls: "rib--wear", wear: true })}</span>`).join("")}</div>`;
  }
  return `<ul class="rib-rack" aria-label="Ribbons worn">${list.map((r) => `<li class="rib-rack__item" tabindex="0" data-tip="${htmlEscape(said(r))}">${ribbonSvg(r.id, r.devices)}<span class="visually-hidden">${htmlEscape(said(r))}</span></li>`).join("")}</ul>`;
}

