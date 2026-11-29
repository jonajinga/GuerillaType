/* Gear that is worn but never sits on the face (phase 2): the Back slot,
   the Neck slot and the Flags, in the mark's 512 units. Back pieces and
   flags are drawn behind the picture, so only what passes the circle
   shows; neck pieces hang over the frame at the throat. Every piece has
   a paper halo where it crosses the fur, an edge line where it meets the
   ground, and the standard's three tones. */

import { Draw, f, pol, rr, poly, blob, starD, T, shape, cordLine, uid, wear, wearOn } from "./kit.mjs";
import { keycap, screw, rivet, strap, buckle, coin } from "../../parts/gear.mjs";
import { taper } from "../../parts/stroke.mjs";
import { legend } from "../../parts/legends.mjs";

const circle = (x, y, r) => `M${f(x - r)},${f(y)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;

/* ================= Back ================= */
function radio(L) {
  const D = new Draw(L);
  D.part(taper([[244, 162], [236, 100], [229, 44]], [3.4, 2.8, 2.2]), "iron", { lo: [0.5, 0.5] });
  D.part(circle(229, 42, 4.6), "iron", { lo: [1, 1] });
  const box = rr(208, 158, 64, 96, 7);
  D.part(box, "olive", { lo: [3, 3.6], hi: [2, 2] });
  D.part(rr(214, 172, 52, 74, 4), "olive", { line: false, halo: false, lo: [-1.4, -1.6] });
  D.part(rr(218, 178, 32, 17, 2.4), "glass", { line: false, halo: false, lo: [1.2, 1.4], hi: [1, 1] });
  if (L >= 1) D.add(`<path d="M221,187 H246" stroke="@glass.dk" stroke-width="1.4" stroke-linecap="round"/><path d="M234,182 V192" stroke="@signal" stroke-width="1.6" stroke-linecap="round"/>`);
  D.add(screw(225, 214, 6.2, "iron", L, -40) + screw(244, 216, 4.6, "iron", L, 20));
  if (L >= 1) for (let k = 0; k < 4; k++) D.add(`<path d="M${219},${228 + k * 4.4} H${258}" stroke="@olive.dk" stroke-width="1.8" stroke-linecap="round"/>`);
  D.add(rivet(213, 163, 2, "iron", L) + rivet(267, 163, 2, "iron", L));
  // the handset's coiled cord
  if (L >= 1) D.add(cordLine("M216,246 C208,254 207,266 213,273 C221,280 234,277 238,268", "@olive", 2.6, L) + `<path d="M216,246 C208,254 207,266 213,273 C221,280 234,277 238,268" fill="none" stroke="@olive.lo" stroke-width="1.4" stroke-dasharray="2.6 2.2"/>`);
  return D.out();
}
/* The canteen (the owner's answer C3: in place of the machete sheath). */
function canteen(L) {
  const D = new Draw(L);
  D.part(taper([[244, 186], [262, 134], [286, 86], [300, 60]], 7), "leather", { lo: [1, 1.4], hi: [0.8, 0.8] });
  const body = "M210,212 C210,194 222,184 236,184 C250,184 262,194 262,212 L262,250 C262,264 252,272 236,272 C220,272 210,264 210,250 Z";
  D.part(body, "canvas", { lo: [3.4, 3.8], hi: [2.4, 2.4] });
  // the cover's seam and its snap, the neck and the cap on its chain
  if (L >= 1) D.add(`<path d="M236,188 V268" stroke="@canvas.lo" stroke-width="1.4"/>`);
  if (L >= 2) D.add(`<path d="M214,214 C214,200 224,190 236,190" fill="none" stroke="@canvas.hi" stroke-width="2.2" stroke-linecap="round"/><path d="M233,194 V266" stroke="@canvas.hi" stroke-width="1" stroke-dasharray="2.2 2"/>`);
  D.part(rr(228, 172, 16, 14, 3), "iron", { lo: [1.4, 1.6], hi: [1, 1] });
  D.part(rr(225, 164, 22, 10, 3.4), "iron", { lo: [1.4, 1.6], hi: [1, 1] });
  if (L >= 1) D.add(`<path d="M226,169 H246" stroke="@iron.lo" stroke-width="1" />`);
  D.add(buckle(246, 176, 10, 12, -20, "brass", L));
  D.add(rivet(220, 232, 2.6, "brass", L));
  return D.out();
}
function rucksack(L) {
  const D = new Draw(L);
  D.part(rr(212, 132, 72, 118, 10), "canvas", { lo: [3.4, 3.8], hi: [2, 2] });
  D.part(rr(210, 120, 76, 54, 9), "olive", { lo: [2.6, 3], hi: [1.8, 1.8] });
  const roll = rr(214, 96, 70, 24, 12);
  D.part(roll, "bedroll", { lo: [2, 2.6], hi: [1.6, 1.6] });
  D.part(`M${214},108 a5,12 0 1 0 10,0 a5,12 0 1 0 -10,0 Z`, "bedroll", { line: false, halo: false, lo: [-1, 0] });
  if (L >= 1) D.add(`<path d="M219,100 C215,104 215,112 219,116" fill="none" stroke="@bedroll.lo" stroke-width="1.4"/>`);
  for (const x of [230, 268]) D.part(rr(x - 3, 94, 6, 28, 1.6), "leather", { lo: [0.8, 0.8] });
  D.part(rr(222, 196, 32, 38, 5), "olive", { lo: [2, 2.4], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M222,206 H254" stroke="@olive.lo" stroke-width="2"/><path d="M216,168 H280" stroke="@olive.hi" stroke-width="1.2" stroke-dasharray="3 3"/>`);
  D.add(buckle(248, 168, 11, 15, 0, "brass", L));
  return D.out();
}
function maptube(L) {
  const D = new Draw(L);
  // the tube runs from the hip up past the shoulder; the map peeks from its open end
  D.part("M276,46 C284,40 296,48 292,58 C289,62 284,60 282,56 C279,52 274,50 276,46 Z", "kraft", { lo: [1, 1.2], hi: [0.8, 0.8] });
  if (L >= 1) D.add(`<path d="M280,48 C284,46 288,48 290,52" fill="none" stroke="@leather" stroke-width="1"/>`);
  const tube = poly([[221, 252], [271, 54], [293, 60], [243, 258]]);
  D.part(tube, "navy", { lo: [3, 1.2], hi: [2, 0.6] });
  D.part(poly([[267, 50], [297, 58], [292, 76], [262, 68]]), "navy", { lo: [1.6, 1], hi: [1, 0.6], lineOf: "navy" });
  D.part(poly([[219, 246], [247, 254], [243, 268], [215, 260]]), "navy", { lo: [1.6, 1] });
  if (L >= 1) D.add(`<path d="M268,62 L292,68" stroke="@navy.lo" stroke-width="1.2"/>`);
  for (const [x, y] of [[262, 110], [242, 190]]) D.part(poly([[x - 14, y - 4], [x + 14, y + 4], [x + 12, y + 10], [x - 16, y + 2]]), "leather", { lo: [1, 1], halo: false });
  if (L >= 1) D.add(buckle(262, 113, 6, 8, 16, "brass", L));
  return D.out();
}
function gloves(L) {
  const D = new Draw(L);
  const glove = "M0,0 C-7,0 -10,7 -10,15 L-10,31 C-10,35 -7,37 -4,37 L-5,47 C-5,51 -1,51 -1,47 L-1,39 L1,51 C1,55 5,55 5,51 L4,39 L7,49 C7,53 11,53 11,49 L9,37 L13,43 C14,47 18,45 17,41 L13,27 L13,15 C13,7 8,0 0,0 Z";
  const tips = "M-5,45 C-5,51 -1,51 -1,47 L-1.2,43.6 L-4.8,43.6 Z M1.4,48.4 C1,55 5,55 5,51 L4.6,46.8 L1.2,46.6 Z M7.2,46.6 C7,53 11,53 11,49 L10.4,44.6 L7,44.8 Z";
  for (const [x, y, r] of [[226, 182, 16], [244, 188, -12]]) {
    D.part(glove, "khaki", { tr: `translate(${x} ${y}) rotate(${r})`, lo: [2.6, 2], hi: [1.4, 1.2] });
    D.add(`<g transform="translate(${x} ${y}) rotate(${r})"><path d="${tips}" fill="@navy"/>${L >= 1 ? `<path d="M-10,11 C-4,13 6,13 13,11 L13,15 C6,17 -4,17 -10,15 Z" fill="@khaki.lo"/><path d="M8,29 a3.2,2.6 0 1 0 6.4,0 a3.2,2.6 0 1 0 -6.4,0 Z" fill="@navy"/>` : ""}</g>`);
  }
  // the carabiner that holds them
  D.part("M228,140 C226,130 238,126 241,135 L245,166 C246,175 235,176 234,168 Z M232,141 L237,167 C238,170 241,170 241,167 L237,137 C236,133 231,134 232,141 Z", "iron", { lo: [1, 1] });
  return D.out();
}
function batwings(L) {
  const D = new Draw(L);
  const wing = "M0,0 C-14,-20 -36,-34 -62,-36 C-55,-29 -53,-21 -55,-12 C-47,-17 -39,-15 -35,-8 C-29,-15 -19,-15 -13,-8 C-9,-6 -4,-2 0,0 Z";
  const bones = "M0,0 L-36,-28 M0,0 L-32,-10 M0,0 L-15,-8";
  for (const m of [false, true]) {
    const tr = m ? "translate(676 0) scale(-1 1) translate(288 178) rotate(26) scale(1.7)" : "translate(288 178) rotate(26) scale(1.7)";
    D.part(wing, "plum", { tr, lo: [2.2, 2.4], hi: [1, 1], haloK: 1 / 1.7, lineK: 1 / 1.7 });
    if (L >= 1) D.add(`<path d="${bones}" transform="${tr}" fill="none" stroke="@plum.hi" stroke-width="${f(1.4 / 1.7)}" stroke-linecap="round"/>`);
  }
  return D.out();
}

/* ================= Neck ================= */
const throat = "M350,228 C366,240 390,240 410,226";
function binoculars(L) {
  const D = new Draw(L);
  D.add(cordLine(throat, "@leather", 3.4, L));
  const g = `rotate(-8 422 256)`;
  for (const x of [404, 422]) {
    D.part(rr(x, 234, 17, 34, 5), "olive", { tr: g, lo: [2, 1.6], hi: [1.4, 1.2] });
    D.part(rr(x - 0.5, 262, 18, 12, 3.4), "olive", { tr: g, lo: [1.4, 1.4], lineOf: "olive" });
    D.add(`<g transform="${g}"><ellipse cx="${x + 8.5}" cy="274" rx="6.6" ry="2.6" fill="@glass" stroke="@glass.ln" stroke-width="1.4"/>${L >= 1 ? `<ellipse cx="${x + 7}" cy="273.4" rx="2.6" ry="1" fill="@glass.hi"/><path d="M${x + 2},244 H${x + 15} M${x + 2},248 H${x + 15}" stroke="@olive.lo" stroke-width="1.4"/>` : ""}</g>`);
  }
  D.part(rr(417, 238, 9, 14, 2.4), "iron", { tr: g, lo: [1, 1] });
  D.part(circle(421.5, 236, 4.4), "iron", { tr: g, lo: [1, 1], hi: [0.6, 0.6] });
  return D.out();
}
const sash = [[302, 208], [426, 272]];
const sashD = taper(sash, 19);
const along = (t, off = 0) => [sash[0][0] + (sash[1][0] - sash[0][0]) * t + off * 0.46, sash[0][1] + (sash[1][1] - sash[0][1]) * t - off * 0.88];
const SASH_ROT = Math.atan2(68, 130) * 180 / Math.PI;
function pencils(L) {
  const D = new Draw(L);
  const cols = ["flame", "leaf", "signal", "denim"];
  // the pencils first, then the canvas sash over their middles, then the loops
  for (let k = 0; k < 4; k++) {
    const [x, y] = along(0.2 + k * 0.2), c = cols[k % 4];
    D.compound("pencil" + c, `translate(${f(x)} ${f(y)}) rotate(${f(SASH_ROT)})`, (P) => {
      P.part(rr(-3, -18, 6, 30, 1), c, { lo: [1.2, 0], hi: [0.8, 0], haloK: 0.8, local: true });
      P.part("M-3,12 L3,12 L0,20 Z", "kraft", { lo: [1, 0], line: L >= 1, haloK: 0.8, local: true });
      P.add(`<path d="M-1,17.3 L1,17.3 L0,20 Z" fill="@ribbonBlack"/>${L >= 1 ? `<path d="M-3,-18 H3 V-14 H-3 Z" fill="@iron"/><path d="M-3,-21 H3 V-18 H-3 Z" fill="@bedroll.hi"/>` : ""}`);
    });
  }
  D.part(sashD, "canvas", { lo: [1.6, 2.4], hi: [1.2, 1.2] });
  for (let k = 0; k < 4; k++) { const [x, y] = along(0.2 + k * 0.2); D.part(rr(-5, -8, 10, 16, 2), "canvas", { tr: `translate(${f(x)} ${f(y)}) rotate(${f(SASH_ROT)})`, lo: [1.2, 1.2], halo: false, line: false }); }
  return D.out();
}
function keysBandolier(L) {
  const D = new Draw(L);
  D.part(sashD, "leather", { lo: [1.6, 2.4], hi: [1.2, 1.2] });
  if (L >= 1) D.stroke(`M${along(0.02, 6.6).map(f)} L${along(0.98, 6.6).map(f)}`, "@leather.hi", 1, 1, ' stroke-dasharray="3 2.4"') && D.stroke(`M${along(0.02, -6.6).map(f)} L${along(0.98, -6.6).map(f)}`, "@leather.hi", 1, 1, ' stroke-dasharray="3 2.4"');
  const word = "GUERILA";
  for (let k = 0; k < 7; k++) { const [x, y] = along(0.1 + k * 0.125); keycap(D, x, y, 13.4, { rot: SASH_ROT, mat: k === 3 ? "keysC" : "cream", text: word[k] }); }
  const [bx, by] = along(0.97);
  D.add(buckle(bx, by, 14, 18, SASH_ROT, "brass", L));
  return D.out();
}
function ribbonScarf(L) {
  const D = new Draw(L);
  const scarf = "M312,234 C340,250 382,252 418,230 L423,250 C386,274 336,272 306,254 Z";
  const tails = ["M352,258 L340,282 L353,281 L365,262 Z", "M366,262 L377,283 L389,279 L376,258 Z"];
  for (const t of tails) D.part(t, "ribbonBlack", { lo: [1.4, 1.4] });
  D.part(scarf, "ribbonBlack", { lo: [1.6, 2.4], hi: [1.2, 1.2] });
  D.add(`<path d="M309,244 C338,260 384,262 420,240 L423,250 C386,274 336,272 306,254 Z" fill="@ribbonRed"/><path d="M345,272 L340,282 L353,281 L357,274 Z M371,275 L377,283 L389,279 L383,272 Z" fill="@ribbonRed"/>`);
  if (L >= 1) D.add(`<path d="M313,250 C340,265 384,267 421,246" fill="none" stroke="@ribbonRed.lo" stroke-width="1.2"/>`);
  D.part(circle(362, 258, 10), "brass", { lo: [1.4, 1.6], hi: [1, 1] });
  D.add(`<circle cx="362" cy="258" r="3.4" fill="@brass.dk"/>`);
  if (L >= 2) for (const a of [0, 60, 120, 180, 240, 300]) { const [x, y] = pol(362, 258, 6.6, a); D.add(`<circle cx="${f(x)}" cy="${f(y)}" r="1.1" fill="@brass.lo"/>`); }
  return D.out();
}
const medalCord = (D, mat, L) => D.add(cordLine(throat, `@${mat}`, 3.4, L));
function starMedal(L) {
  const D = new Draw(L);
  medalCord(D, "teal", L);
  D.part("M404,226 L424,226 L424,252 L414,246 L404,252 Z", "teal", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
  if (L >= 1) D.add(`<path d="M410,226 V249 M418,226 V249" stroke="@cream" stroke-width="2.4"/>`);
  D.part(starD(414, 267, 18, 0.46), "brass", { lo: [2, 2.4], hi: [1.4, 1.4] });
  if (L >= 1) D.add(`<path d="${starD(414, 267, 9.5, 0.46)}" fill="@brass.hi"/><circle cx="414" cy="267" r="3.2" fill="@brass.lo"/>`);
  return D.out();
}
function bronzeMedal(L) {
  const D = new Draw(L);
  medalCord(D, "olive", L);
  D.part("M405,226 H423 L420,248 H408 Z", "ember", { lo: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M411,226 L410.4,248 M417,226 L417.6,248" stroke="@olive" stroke-width="3"/>`);
  D.part(circle(414, 264, 15), "bronze", { lo: [2, 2.4], hi: [1.4, 1.4] });
  if (L >= 1) { D.add(`<circle cx="414" cy="264" r="11" fill="none" stroke="@bronze.lo" stroke-width="1.2"/>`); keycap(D, 414, 263, 11, { mat: "bronze", text: L >= 2 ? "G" : "", legendMat: "bronze.dk" }); }
  return D.out();
}
function collarPins(L) {
  const D = new Draw(L);
  D.part("M318,224 C350,242 396,244 424,220 L427,232 C398,254 348,252 315,236 Z", "khaki", { lo: [1.4, 2], hi: [1, 1] });
  D.part("M318,226 C330,236 344,244 356,246 L346,268 L322,250 Z", "khaki", { lo: [1.6, 2], hi: [1.2, 1.2] });
  D.part("M424,222 C414,236 400,244 388,247 L404,270 L426,248 Z", "khaki", { lo: [1.6, 2], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M324,232 L342,256 M418,230 L402,258" stroke="@khaki.lo" stroke-width="1.1" stroke-dasharray="2.4 2"/>`);
  keycap(D, 334, 247, 10.4, { rot: -28, mat: "brass", text: L >= 2 ? "G" : "", legendMat: "brass.dk" });
  D.part("M-7,4.4 L7,-4.4 M-7,-4.4 L7,4.4", "brass", { tr: "translate(410 248) rotate(30)", line: false }).add(`<path d="M-7,4.4 L7,-4.4 M-7,-4.4 L7,4.4" transform="translate(410 248) rotate(30)" stroke="@brass.lo" stroke-width="4.4" stroke-linecap="round"/><path d="M-7,4.4 L7,-4.4 M-7,-4.4 L7,4.4" transform="translate(410 248) rotate(30)" stroke="@brass" stroke-width="2.6" stroke-linecap="round"/>`);
  return D.out();
}

/* ================= Flags ================= */
/* The pole: wood with a brass finial; a cloth that waves in two folds. */
const pole = (D) => { D.part(rr(235.5, 33, 5, 242, 2.5), "wood", { lo: [1, 0], hi: [0.8, 0] }); D.part(circle(238, 30, 4.6), "brass", { lo: [1, 1.2], hi: [0.8, 0.8] }); };
const CLOTH = "M240,38 C262,30 282,46 306,38 V78 C282,86 262,70 240,78 Z";
const FOLDS = "M266,38 C274,42 280,45 288,44 C285,56 285,70 290,84 C282,80 276,76 268,74 C273,62 272,50 266,38 Z";
function cloth(D, d, mat, inner = "", folds = FOLDS, L = 2) {
  const id = uid("fl");
  D.part(d, mat, { lo: [1.4, 1.6] });
  // the folds first, then the cloth's own device over them, so a fold never hides it
  D.add(`<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${L >= 1 ? `<path d="${folds}" fill="@${mat}.lo"/>` : ""}${inner}</g>`);
}
const flagItem = (mat, swallow) => (L) => { const D = new Draw(L); pole(D); const d = swallow ? "M240,38 C262,30 282,46 306,38 L294,58 L306,78 C282,86 262,70 240,78 Z" : CLOTH; cloth(D, d, mat, L >= 1 ? `<path d="${rr(250, 50, 14, 12, 2.4)}" fill="@cream"/>` : "", FOLDS, L); return D.out(); };
function pennantLong(L) {
  const D = new Draw(L); pole(D);
  const d = "M240,36 C270,40 300,52 340,58 C300,64 270,72 240,80 Z";
  cloth(D, d, "marigold", `<path d="M240,52 C266,54 292,57 316,58 C292,60 266,63 240,66 Z" fill="@bronze"/>`, "M270,40 C276,46 278,54 278,58 C278,64 276,70 270,74 L268,74 C272,68 272,48 268,40 Z", L);
  return D.out();
}
function mountainFlag(L) {
  const D = new Draw(L); pole(D);
  cloth(D, CLOTH, "teal", `<path d="M252,68 L268,48 L275,56 L282,47 L298,68 Z" fill="@cream"/>${L >= 1 ? `<path d="M268,48 L272.6,53.6 L265,56 Z M282,47 L286.6,52.4 L279.4,53.6 Z" fill="@teal"/>` : ""}`, FOLDS, L);
  return D.out();
}
function signalFlag(L) {
  const D = new Draw(L); pole(D);
  let ch = "";
  for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) if ((r + c) % 2 === 0) ch += `<path d="${rr(240 + c * 11, 30 + r * 13, 11, 13)}" fill="@denim"/>`;
  cloth(D, CLOTH, "cream", ch, FOLDS, L);
  return D.out();
}
function quillsFlag(L) {
  const D = new Draw(L); pole(D);
  if (L >= 1) D.part(rr(305, 39, 6, 40, 1.4), "brass", { lo: [0.8, 0] }).add(`<path d="${Array.from({ length: 9 }, (_, k) => `M306.4,${41 + k * 4.4} h4`).join(" ")}" stroke="@brass.lo" stroke-width=".9"/>`);
  const q = (r) => `<g transform="rotate(${r} 273 59)"><path d="M273,41 C279,47 280,62 274,75 L272,75 C267,62 268,47 273,41 Z" fill="@cream"/>${L >= 1 ? `<path d="M273,41 C268,47 267,62 272,75 L273,75 Z" fill="@cream.lo"/><path d="M273,44 V77" stroke="@khaki.lo" stroke-width="1"/>` : ""}</g>`;
  cloth(D, CLOTH, "plum", q(-28) + q(28), FOLDS, L);
  return D.out();
}
function starsFlag(L) {
  const D = new Draw(L); pole(D);
  const d = "M240,36 L322,58 L240,80 Z";
  cloth(D, d, "cream", [44, 56, 68].map((y) => `<path d="${rr(240, y, 90, 5.4)}" fill="@ribbonRed"/>`).join("") + `<path d="${rr(240, 30, 30, 60)}" fill="@navy"/><path d="${starD(254, 58, 7.4)}" fill="@cream"/>`, "M274,44 C278,50 280,56 280,58 C280,62 278,66 274,72 L272,72 C275,64 275,52 272,44 Z", L);
  return D.out();
}
/* today's camp flags and the neck pieces, redrawn */
function tags(L) {
  const D = new Draw(L);
  const chain = [[356, 229], [366, 233], [376, 235], [386, 236], [396, 236], [405, 235]];
  for (const [x, y] of chain) D.disc(x, y, 3, "iron", { lo: [0.6, 0.6], haloK: 0.5, lineK: 0.6 });
  const tag = "M-14,-20 H14 C19,-20 19,-13 19,-10 V13 C19,18 16,21 12,21 H-12 C-16,21 -19,18 -19,13 V-10 C-19,-14 -18,-20 -14,-20 Z";
  for (const [x, y, r] of [[426, 254, 14], [411, 259, -6]]) {
    const tr = `translate(${x} ${y}) rotate(${r})`;
    D.part(tag, "iron", { tr, lo: [2, 2.2], hi: [1.4, 1.4] });
    D.add(`<g transform="${tr}"><circle cx="0" cy="-13" r="3" fill="@iron.dk"/>${L >= 1 ? `<path d="M-11,-3 H11 M-11,4 H7 M-11,11 H9" stroke="@iron.lo" stroke-width="2.6" stroke-linecap="round"/>` : ""}${L >= 2 ? `<path d="M-11,-2 H11 M-11,5 H7 M-11,12 H9" stroke="@iron.hi" stroke-width=".8" stroke-linecap="round"/>` : ""}</g>`);
  }
  return D.out();
}
function compass(L) {
  const D = new Draw(L);
  D.add(cordLine("M352,232 C368,244 390,244 410,236", "@leather", 3.6, L));
  D.part("M406,232 a6,6 0 1 0 12,0 a6,6 0 1 0 -12,0 Z M409,232 a3,3 0 1 1 6,0 a3,3 0 1 1 -6,0 Z", "brass", { lo: [0.8, 0.8] });
  D.part(circle(422, 255, 27), "brass", { lo: [2.6, 3], hi: [1.8, 1.8] });
  D.add(`<circle cx="422" cy="255" r="20" fill="@cream"/>`);
  if (L >= 1) D.add(`<path d="M422,236 a19,19 0 0 0 -17,10" fill="none" stroke="@cream.lo" stroke-width="2.4"/>` + [0, 90, 180, 270].map((a) => { const [x0, y0] = pol(422, 255, 19.6, a), [x1, y1] = pol(422, 255, 15.4, a); return `<path d="M${f(x0)},${f(y0)} L${f(x1)},${f(y1)}" stroke="@brass.dk" stroke-width="2"/>`; }).join(""));
  D.add(`<path d="M422,238 L427,255 L417,255 Z" fill="@signal"/><path d="M422,272 L427,255 L417,255 Z" fill="@ribbonBlack"/><circle cx="422" cy="255" r="2.4" fill="@brass.dk"/>`);
  return D.out();
}
function scarf(L) {
  const D = new Draw(L);
  const scarfD = "M312,234 C340,250 382,252 418,230 L423,250 C386,274 336,272 306,254 Z";
  for (const t of ["M352,258 L341,282 L354,281 L365,262 Z", "M366,262 L376,283 L389,279 L376,258 Z"]) D.part(t, "olive", { lo: [1.4, 1.4] });
  D.part(scarfD, "olive", { lo: [1.6, 2.6], hi: [1.2, 1.2] });
  if (L >= 1) D.add(`<path d="M318,246 C344,258 382,258 414,242" fill="none" stroke="@olive.lo" stroke-width="2" stroke-linecap="round"/>`);
  D.part(circle(362, 258, 8.4), "olive", { lo: [1.4, 1.6], hi: [1, 1] });
  return D.out();
}

const G = [
  ["back-radio", "gear-radio", "Field radio", "rare", "behind", radio],
  ["back-canteen", "gear-canteen", "Canteen", "standard", "behind", canteen, null, "Replaces the machete sheath (your answer C3)."],
  ["back-rucksack", "gear-rucksack", "Rucksack and bedroll", "standard", "behind", rucksack],
  ["back-maptube", "gear-maptube", "Map tube", "standard", "behind", maptube],
  ["back-gloves", "gear-gloves", "Ink-stained gloves", "standard", "behind", gloves],
  ["back-batwings", "gear-batwings", "Bat wings", "rare", "behind", batwings, "halloween"],
  ["neck-binoculars", "gear-binoculars", "Binoculars", "rare", "neck", binoculars],
  ["neck-bandolier-pencils", "gear-bandolier-pencils", "Pencil bandolier", "rare", "neck", pencils],
  ["neck-bandolier-keys", "gear-bandolier-keys", "Key cap bandolier", "unique", "neck", keysBandolier],
  ["neck-ribbon-scarf", "gear-ribbon-scarf", "Typewriter ribbon scarf", "rare", "neck", ribbonScarf],
  ["neck-medal-star", "gear-medal-star", "Brass star medal", "unique", "neck", starMedal],
  ["neck-medal-bronze", "gear-medal-bronze", "Bronze key medal", "standard", "neck", bronzeMedal],
  ["neck-collar-pins", "gear-collar-pins", "Field collar with pins", "standard", "neck", collarPins],
  ["flag-pennant-long", "gear-flag-pennant-long", "Long pennant", "standard", "behind", pennantLong],
  ["flag-mountain", "gear-flag-mountain", "Camp banner, mountain", "standard", "behind", mountainFlag],
  ["flag-signal", "gear-flag-signal", "Signal flag, checkered", "standard", "behind", signalFlag],
  ["flag-quills", "gear-flag-quills", "Camp banner, crossed quills", "rare", "behind", quillsFlag],
  ["flag-stars", "gear-flag-stars", "Star pennant", "standard", "behind", starsFlag, "july4"],
  // today's, redrawn
  ["neck-tags", "gear-tags", "Dog tags", "standard", "neck", tags, null, null, "tags"],
  ["neck-compass", "gear-compass", "Compass on a cord", "rare", "neck", compass, null, null, "compass"],
  ["neck-scarf", "gear-scarf", "Field scarf", "standard", "neck", scarf, null, null, "scarf"],
  ["flag-green", "gear-flag-green", "Camp flag, green", "standard", "behind", flagItem("leaf"), null, null, "flag-green"],
  ["flag-red", "gear-flag-red", "Camp flag, red", "standard", "behind", flagItem("signal"), null, null, "flag-red"],
  ["flag-blue", "gear-flag-blue", "Camp flag, swallowtail", "standard", "behind", flagItem("denim", true), null, null, "flag-blue"],
];
export const ITEMS = G.map(([id, file, name, tier, layer, draw, season, note, redraw]) => ({
  id, file, name, tier, family: id.startsWith("back") ? "back" : id.startsWith("neck") ? "neck" : "flag", season, note, layer,
  today: redraw ? { gear: [redraw] } : null,
  worn: (L, th, who, size, headRef) => wearOn({ L, th, who, size, headRef, [layer]: draw(L) }), piece: draw,
}));
