/* Cursors (phase 2): the mark that shows where you are in a line of
   text. Each stands in a cell 24 wide and 48 tall: the text's baseline
   at y 38, the top of its capitals at y 12, so it sits in the line as
   the plain cursor does and is no wider than a letter's gap allows
   (the stem is the cursor; what is drawn on it stays above the
   capitals or below the baseline, never over a letter). Shown at the
   size of the typing text, so it is drawn at L1, with L2 for the
   Depot's close look. */

import { Draw, f, rr, poly, blob, starD, uid, T, shape } from "./kit.mjs";
import { flame, flameD, spark } from "../../parts/gear.mjs";
import { legend } from "../../parts/legends.mjs";

const cell = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 48" width="24" height="48" overflow="visible" aria-hidden="true">${body}</svg>`;
const D0 = (L) => new Draw(L, { halo: 0, line: 1.1 });

function pencil(L) {
  const D = D0(L);
  D.part(rr(9, 4, 6, 4, 1.4), "bedroll", { lo: [0.8, 0], hi: [0.6, 0] });
  D.part(rr(9, 7.4, 6, 3.4), "iron", { lo: [0.8, 0] });
  D.part(rr(9, 10.4, 6, 20.6), "flame", { lo: [2, 0], hi: [1.2, 0] });
  D.part("M9,31 H15 L12,40 Z", "kraft", { lo: [1, 0] });
  D.add(`<path d="M10.9,36.2 H13.1 L12,40 Z" fill="@ribbonBlack"/>`);
  if (L >= 2) D.add(`<path d="M9,8.6 H15 M9,9.6 H15" stroke="@iron.lo" stroke-width=".4"/>`);
  return D.out();
}
function typebar(L) {
  const D = D0(L);
  D.part(rr(11, 14, 2.6, 26, 1.3), "iron", { lo: [0.8, 0], hi: [0.5, 0] });
  D.part(rr(7.4, 4, 9.6, 10, 1.4), "iron", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
  D.add(`<path d="${rr(8.8, 5.6, 6.8, 6.8, 0.8)}" fill="@iron.lo"/>` + legend("G", 12.2, 9, 4.6, "@cream", 0.18));
  D.disc(12.3, 40, 1.8, "iron", { lo: [0.4, 0.4] });
  return D.out();
}
function quill(L) {
  const D = D0(L);
  const vane = "M12.6,30 C9,26 6.6,18 8,10 C8.8,6 10.6,3 13.6,2 C15.6,8 16.4,16 15.4,22 C14.8,26 13.8,28.6 12.6,30 Z";
  D.part(vane, "cream", { lo: [1.6, 0.4], hi: [0.8, 0.4] });
  if (L >= 1) D.add(`<path d="M8.4,14 L10.6,16.4 M8.2,20 L10.8,22 M15.6,12 L13.2,15 M15.4,18 L13,21" stroke="@cream.lo" stroke-width=".6" stroke-linecap="round"/>`);
  D.part("M12.4,4 C12.8,14 12.8,26 12.4,34 L11.4,34 C11.8,26 11.8,14 12.4,4 Z", "kraft", {});
  D.part("M10.8,33 H13.4 L12.1,40.4 Z", "ribbonBlack", { lineOf: "ribbonBlack" });
  return D.out();
}
function firefly(L) {
  const D = D0(L);
  D.part(rr(11, 12, 2.4, 28, 1.2), "firefly", { lo: [0.6, 0], lineOf: "leaf" });
  // the firefly resting on top: wings, body, its lit tail
  D.part("M12,9 C8,5 6,6 6.4,8.4 C6.8,10 9.4,10.4 12,9.6 Z", "glass", { lo: [0.5, 0.5], lineK: 0.7 });
  D.part("M12.4,9 C16.4,5 18.4,6 18,8.4 C17.6,10 15,10.4 12.4,9.6 Z", "glass", { lo: [0.5, 0.5], lineK: 0.7 });
  D.part(rr(10.6, 3.4, 3.2, 6.6, 1.6), "ribbonBlack", {});
  D.part(rr(10.4, 9.4, 3.6, 4.2, 1.8), "firefly", { lineOf: "leaf", hi: [0.6, 0.6] });
  if (L >= 1) D.add(`<path d="M11.4,3.6 L10,1.4 M13,3.6 L14.4,1.4" stroke="@ribbonBlack.ln" stroke-width=".8" stroke-linecap="round"/>`);
  return D.out();
}
function lamp(L) {
  const D = D0(L);
  D.part(rr(11, 14, 2.4, 26, 1.2), "flame", { lo: [0.6, 0], lineOf: "ember" });
  // the signal lamp: a brass body, its lens and the shutter slats over it
  D.part(rr(6, 3, 12, 10, 2), "brass", { lo: [1.2, 1.2], hi: [0.8, 0.8] });
  D.part(rr(7.6, 4.6, 8.8, 6.8, 1.2), "flame", { line: false, hi: [0.6, 0.6] });
  if (L >= 1) D.add(`<path d="M7.6,6.6 H16.4 M7.6,8.6 H16.4" stroke="@brass.lo" stroke-width=".9"/>`);
  D.part(rr(10.4, 12.4, 3.6, 2, 0.6), "brass", { lo: [0.4, 0.4] });
  return D.out();
}
function candle(L) {
  const D = D0(L);
  D.part(rr(9.6, 15, 4.8, 25, 1.2), "cream", { lo: [1.4, 0], hi: [0.8, 0] });
  const id = uid("cs");
  D.add(`<clipPath id="${id}"><path d="${rr(9.6, 15, 4.8, 25, 1.2)}"/></clipPath><g clip-path="url(#${id})">${[0, 1, 2, 3, 4].map((k) => `<path d="M8,${18 + k * 5.6} L16,${14.4 + k * 5.6} L16,${16.6 + k * 5.6} L8,${20.2 + k * 5.6} Z" fill="@teal"/>`).join("")}</g>`);
  D.add(`<path d="M12,15 V12.6" stroke="@ribbonBlack" stroke-width=".7" stroke-linecap="round"/>`);
  D.part(flameD(10, 3.2, 0.4), "ember", { tr: "translate(12 13)", local: true, lineOf: "signal" }).add(flame(12, 13, 10, 3.2, L, 0.4));
  return D.out();
}
/* today's four, redrawn */
function brassI(L) {
  const D = D0(L);
  const id = uid("bi");
  const d = "M8.4,9 H15.6 V11.4 H13.3 V36.6 H15.6 V39 H8.4 V36.6 H10.7 V11.4 H8.4 Z";
  D.part(d, ["@brass.hi", `url(#${id})`, "@brass.lo"], { lineOf: "brass", lo: [0.6, 0.6], hi: [0.4, 0.4] });
  return `<defs><linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="@brass.hi"/><stop offset=".5" stop-color="@brass"/><stop offset="1" stop-color="@brass.lo"/></linearGradient></defs>` + D.out();
}
function tracer(L) {
  const D = D0(L);
  // the streak it leaves, in three flat steps, behind the letters it passed
  if (L >= 1) D.part("M-20,25 C-10,22 4,21 11,21 V27 C4,27 -10,27 -20,25 Z", "ember", { lineOf: "signal" }).add(`<path d="M-20,25 C-10,22 4,21 11,21 V27 C4,27 -10,27 -20,25 Z" fill="@ember.hi"/><path d="M-8,24.4 C0,22.4 6,22 11,22 V26 C6,26 0,26 -8,24.4 Z" fill="@ember"/>`);
  D.part(rr(10.7, 10, 2.6, 30, 1.3), "signal", { lo: [0.6, 0], hi: [0.4, 0] });
  return D.out();
}
function ember(L) {
  const D = D0(L);
  D.part(rr(10.4, 10, 3.2, 30, 1.6), "ember", { lo: [0.8, 0], hi: [0.5, 0], lineOf: "signal" });
  D.add(`<path d="${rr(11.2, 26, 1.6, 13, 0.8)}" fill="@signal"/>`);
  if (L >= 1) D.add(spark(15, 7, 1.8, "ember") + spark(9.6, 4, 1.3, "flame"));
  return D.out();
}
function needle(L) {
  const D = D0(L);
  D.part("M12,6 L15.2,23 H8.8 Z", "signal", { lo: [0.8, 0], hi: [0.5, 0] });
  D.part("M12,42 L15.2,23 H8.8 Z", "iron", { lo: [0.8, 0], hi: [0.5, 0] });
  D.add(`<circle cx="12" cy="23" r="1.8" fill="@brass"/>`);
  return D.out();
}

const CU = [
  ["pencil", "Pencil", "standard", pencil], ["typebar", "Typebar", "standard", typebar], ["quill", "Quill", "rare", quill],
  ["firefly", "Firefly", "rare", firefly], ["lamp", "Signal lamp", "unique", lamp], ["candle", "Birthday candle", "standard", candle, "birthday"],
  ["brass", "Brass cursor", "standard", brassI, null, true], ["tracer", "Tracer", "rare", tracer, null, true], ["ember", "Ember", "rare", ember, null, true], ["needle", "Compass needle", "standard", needle, null, true],
];
export const ITEMS = CU.map(([k, name, tier, draw, season, redraw]) => ({
  id: `cursor-${k}`, file: `cursor-${k}`, name, tier, family: "cursor", season, today: redraw ? { cursor: k } : null, piece: draw,
  cell: (L = 1) => cell(draw(L)), behind: k === "tracer",
}));
