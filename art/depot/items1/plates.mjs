/* Nameplates (phase 2): what a handle sits on beside a picture, 252 by
   42. The plate is the item; the rank and the handle on it are the
   site's own words, set in the site's fonts (shown here with a sample
   handle), each in the color the plate's material gives it. Every plate
   keeps one set of colors in both themes, as a made thing does, with its
   edge line drawn for the theme. The words stand 4.5:1 or better from
   everything they cross, shade and seam included (art/tokens.mjs, "the
   nameplates"; scripts/check-nameplate-fit.mjs measures it). */

import { Draw, f, rr, poly, blob, pol, uid, rng } from "./kit.mjs";
import { screw, rivet } from "../../parts/gear.mjs";

const W = 252, H = 42;
const SANS = `font-family="Inter, system-ui, sans-serif"`, MONO = `font-family="Iosevka, ui-monospace, monospace"`;
const words = (x, y, fill, o = {}) => `<text ${o.mono ? MONO : SANS} font-size="${o.size || 15}" x="${x}" y="${y}" fill="${fill}"${o.extra || ""}>`
  + `<tspan font-weight="500"${o.rankFill ? ` fill="${o.rankFill}"` : ""}>${o.caps ? "SCOUT" : "Scout"}</tspan> <tspan font-weight="700">${o.caps ? "BRASSKESTREL482" : "BrassKestrel482"}</tspan></text>`;
const box = (body, w = W) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 ${w + 12} ${H + 12}" width="${w + 12}" height="${H + 12}" aria-hidden="true">${body}</svg>`;

function tape(L) {
  const D = new Draw(L, { halo: 0, line: 1.2 });
  const r = rng(3);
  const tear = (x, s) => Array.from({ length: 7 }, (_, k) => [x + s * (k % 2 ? 3 : 0) + s * r() * 1.4, 3 + k * 6]);
  const d = poly([[8, 4], [244, 1], ...tear(246, 1), [242, 41], [6, 44], ...tear(4, -1).reverse()]);
  D.part(d, "plateTape", { lo: [1.6, 2.2], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M10,14 C80,12 170,10 240,11" fill="none" stroke="@plateTape.hi" stroke-width="1.2"/><path d="M60,4 L64,42" stroke="@plateTape.lo" stroke-width=".8"/>`);
  D.add(words(18, 28.5, "@penBlack", { caps: true, size: 14.5, mono: true, extra: ' transform="rotate(-0.6 126 22)"', rankFill: "@penBrown" }));
  return D.out();
}
function slip(L) {
  const D = new Draw(L, { halo: 0, line: 1.2 });
  D.part(rr(4, 2, 244, 38, 1), "plateSlip", { lo: [1.4, 1.8], hi: [1, 1] });
  if (L >= 1) D.add(`<path d="M4,32 H248" stroke="@denim.hi" stroke-width=".8"/><path d="M34,2 V40" stroke="@ribbonRed.hi" stroke-width=".8"/>`);
  D.add(words(42, 26, "@typeInk", { mono: true, size: 15, rankFill: "@typeRed" }));
  // the paper clip over the left edge
  D.part("M12,-3 H20 C23,-3 24,-1 24,2 V22 C24,25 22,27 19,27 C16,27 14,25 14,22 V4 H17 V22 C17,23.4 18,24 19,24 C20,24 21,23.4 21,22 V2 C21,0.6 20,0 19,0 H13 C12,0 11,0.6 11,2 V26 C11,29 13,31 16,31 H22 V34 H16 C11,34 8,31 8,26 V2 C8,-1 9.6,-3 12,-3 Z", "iron", { lo: [0.6, 0.6] });
  return D.out();
}
function dogtag(L) {
  const D = new Draw(L, { halo: 0, line: 1.4 });
  const tag = `M18,2 H234 C244,2 248,8 248,16 V26 C248,34 244,40 234,40 H18 C10,40 6,36 6,30 V26 C9,26 11,24 11,21 C11,18 9,16 6,16 V12 C6,6 10,2 18,2 Z`;
  D.part(tag, "plateIron", { lo: [1.6, 2], hi: [1.2, 1.2] });
  D.add(`<circle cx="22" cy="21" r="4.2" fill="@iron.dk"/>`);
  if (L >= 1) D.add(`<path d="${rr(12, 7, 230, 28, 6)}" fill="none" stroke="@plateIron.lo" stroke-width="1"/>`);
  // the letters stamped in: their shade, then the metal's light below them
  D.add(words(36.6, 27.6, "@plateIron.hi", { caps: true, mono: true, size: 14.5 }) + words(36, 27, "@cutIron", { caps: true, mono: true, size: 14.5 }));
  // the ball chain through the hole
  for (let k = 0; k < 6; k++) { const [x, y] = [22 - k * 4.2, 21 + k * 2.6]; D.add(`<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="@iron.ln"/><circle cx="${f(x - 0.4)}" cy="${f(y - 0.4)}" r="1.1" fill="@iron.hi"/>`); }
  return D.out();
}
function crate(L) {
  const D = new Draw(L, { halo: 0, line: 1.4 });
  D.part(rr(2, 2, 248, 38, 1.5), "plateWood", { lo: [1.6, 2], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M2,21 H18 M234,21 H250" stroke="@plateWood.lo" stroke-width="1.2"/>` + (L >= 2 ? `<path d="M20,9 C60,7 100,11 150,8 C190,6 220,10 246,8 M8,31 C50,33 90,29 140,32 C180,34 210,30 244,33" fill="none" stroke="@plateWood.hi" stroke-width=".9"/>` : ""));
  // the seam between the boards stops short of the words
  for (const x of [10, 242]) D.add(rivet(x, 11, 2.2, "iron", L) + rivet(x, 31, 2.2, "iron", L));
  D.add(words(22, 27, "@burnt", { caps: true, size: 14.5, mono: true, rankFill: "@burnt", extra: ' font-weight="700" letter-spacing=".5"' }));
  return D.out();
}
function banner(L) {
  const D = new Draw(L, { halo: 0, line: 1.2 });
  // the two tails behind, folded under; the band in front
  D.part("M2,10 H28 V40 H2 L10,25 Z", "plateTeal", { lo: [1, 1] });
  D.part("M250,10 H224 V40 H250 L242,25 Z", "plateTeal", { lo: [1, 1] });
  D.add(`<path d="M20,34 L28,40 V34 Z M232,34 L224,40 V34 Z" fill="@plateTeal.dk"/>`);
  D.part("M20,2 C90,6 162,6 232,2 V34 C162,38 90,38 20,34 Z", "plateTeal", { lo: [1.4, 2], hi: [1, 1] });
  D.add(words(40, 24, "@chalk", { size: 15, rankFill: "@chalkSand" }));
  return D.out();
}
/* today's two, redrawn */
function stencil(L) {
  const D = new Draw(L, { halo: 0, line: 1.4 });
  D.part(rr(2, 2, 248, 38, 3), "plateOlive", { lo: [1.6, 2], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M4,9 H248 M4,33 H248" stroke="@plateOlive.lo" stroke-width="1" stroke-dasharray="3 2"/>`);
  D.add(words(16, 27, "@chalk", { caps: true, size: 14.5, mono: true, rankFill: "@chalkSand", extra: ' font-weight="700" letter-spacing="1"' }));
  return D.out();
}
function brassPlate(L) {
  const D = new Draw(L, { halo: 0, line: 1.4 });
  const id = uid("bp");
  D.part(rr(2, 2, 248, 38, 6), ["@plateBrass.hi", `url(#${id})`, "@plateBrass.lo"], { lineOf: "plateBrass", lo: [1.4, 1.8], hi: [1, 1] });
  if (L >= 1) D.add(`<path d="${rr(7, 7, 238, 28, 3)}" fill="none" stroke="@plateBrass.lo" stroke-width="1"/>`);
  D.add(screw(17, 21, 4.2, "brass", L, -30) + screw(235, 21, 4.2, "brass", L, 30));
  // the letters cut in: a light edge below, then the ink
  D.add(words(32.6, 27.6, "@cutLight", {}) + words(32, 27, "@cutBrass", {}));
  return `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="@plateBrass.hi"/><stop offset=".55" stop-color="@plateBrass"/><stop offset="1" stop-color="@plateBrass.lo"/></linearGradient></defs>` + D.out();
}

const NP = [
  ["tape", "Field tape", "standard", tape], ["typewriter", "Typewritten slip", "standard", slip], ["dogtag", "Dog tag", "standard", dogtag],
  ["crate", "Crate stencil", "standard", crate], ["ribbon", "Ribbon banner", "rare", banner],
  ["stencil", "Stencil", "standard", stencil, true], ["brass", "Brass plate", "rare", brassPlate, true],
];
export const ITEMS = NP.map(([k, name, tier, draw, redraw]) => ({
  id: `plate-${k}`, file: `nameplate-${k}`, name, tier, family: "nameplate", today: redraw ? { plate: k } : null, piece: draw,
  plate: (L = 1) => box(draw(L)),
}));
