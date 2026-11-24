/* The whole-body mark, third pass: the two-eyed head (threeq.mjs) and
   the new eye on the mark's body, the real keyboard (keyboard.mjs),
   hands on the keys, a slight lean into the keyboard, garments, seasonal
   hats, the purpose-drawn small marks and the wordmark lockup. */

import { MARK_HEAD } from "../../lib/og/picture.js";
import { shape, inside, cast, rect, ell, r2, uid, poly, smooth } from "./shade.mjs";
import { bandTones } from "./tokens.mjs";
import { form, tierFor } from "./chars2.mjs";
import * as G from "./chars2.mjs";
import * as T from "./threeq.mjs";
import { keyboard, CASE, KEY_RECTS } from "./keyboard.mjs";

const BODY = MARK_HEAD.find((p) => p[0] === "body")[2];

/* A finger: a capsule from its base to its tip, round at the tip. */
function capsule([x0, y0], [x1, y1], w0, w1 = w0 * 0.86) {
  const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l, ny = dx / l;
  const a = [x0 + nx * w0 / 2, y0 + ny * w0 / 2], b = [x1 + nx * w1 / 2, y1 + ny * w1 / 2], c = [x1 - nx * w1 / 2, y1 - ny * w1 / 2], d = [x0 - nx * w0 / 2, y0 - ny * w0 / 2];
  return `M${r2(a[0])},${r2(a[1])} L${r2(b[0])},${r2(b[1])} A${r2(w1 / 2)},${r2(w1 / 2)} 0 0 0 ${r2(c[0])},${r2(c[1])} L${r2(d[0])},${r2(d[1])} Z`;
}
/* A hand on the keys, drawn as a gorilla's hand seen from the back:
   four thick fingers side by side, each a rounded column whose tip
   rests on a key, a knuckle at its root and a crease across its middle;
   the broad back of the hand over the finger roots with its row of
   knuckles; the thumb along the side; the wrist back to the arm. lift:
   one finger (by its index) raised off its key. */
function finger(x, tipY, rootY, w, tier) {
  const r = w / 2;
  const d = `M${r2(x - r)},${r2(rootY)} V${r2(tipY + r)} A${r2(r)},${r2(r)} 0 0 1 ${r2(x + r)},${r2(tipY + r)} V${r2(rootY)} Z`;
  let s = form(d, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 3.4, power: 0.9 }, hi: { W: 2.2, power: 1.2 } });
  if (tier >= 1) s += `<path d="${rect(x - r + 2, (tipY + rootY) / 2 - 0.6, w - 4, 1.6, 0.8)}" fill="var(--vb-ink-lo)"/>`;
  if (tier >= 2) s += `<path d="${ell(x - 1, tipY + r * 0.9, r * 0.5, r * 0.32)}" fill="var(--vb-ink-hi)" fill-opacity=".7"/>`;
  return s;
}
function hand(h, tier, lift = -1) {
  let s = form(h.wrist, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 7, power: 1 }, hi: { W: 3.4, power: 1.3 } });
  h.fingers.forEach(([x, tip], i) => {
    const t = i === lift ? tip - 11 : tip;
    s += `<g data-finger="${i}">${finger(x, t, h.root, 13.6, tier)}</g>`;
  });
  s += form(h.back, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 8, power: 1 }, hi: { W: 4, power: 1.3 } });
  if (tier >= 1) s += h.fingers.map(([x]) => `<path d="${ell(x, h.root + 1.4, 5.4, 2.6)}" fill="var(--vb-ink-hi)" fill-opacity="${tier >= 2 ? 0.4 : 0.3}"/>`).join("");
  s += form(capsule(h.thumb[0], h.thumb[1], 15, 12.8), "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 3.4, power: 1 }, hi: { W: 2, power: 1.2 } });
  return s;
}
export const HANDS = {
  left: { fingers: [[182, 279], [196.5, 276], [211, 276.5], [225.5, 280]], root: 310,
    back: "M170,310 C170,302 177,298 186,298 H222 C231,298 238,303 238,311 C238,324 228,334 210,336 C190,338 172,331 170,320 Z",
    wrist: "M150,322 C156,310 166,306 176,310 L180,336 C170,344 158,346 148,340 Z", thumb: [[232, 322], [250, 334]] },
  right: { fingers: [[268, 300], [282.5, 298], [297, 298.5], [311.5, 302]], root: 332,
    back: "M256,332 C256,324 263,320 272,320 H308 C317,320 324,325 324,333 C324,346 314,356 296,358 C276,360 258,352 256,342 Z",
    wrist: "M318,336 C328,328 342,328 352,336 L358,360 C348,366 330,364 318,356 Z", thumb: [[262, 346], [246, 354]] },
};

/* Garments on the torso: what shows of it beside the keyboard. */
const TORSO = "M96,230 C100,206 118,190 146,172 L156,166 H240 C252,160 262,150 270,136 L300,150 C326,180 362,232 396,262 C406,280 412,300 412,320 V368 C330,384 180,386 96,370 Z";
export const GARMENTS = {
  jacket: { name: "Field jacket", color: "#5F6B3A", collar: true, sleeves: true, pocket: true },
  vest: { name: "Utility vest", color: "#8A6A3E", sleeves: false, pocket: true, vest: true },
  shirt: { name: "Field shirt", color: "#B8A57A", collar: true, sleeves: true, pocket: true, rolled: true },
};
function garment(id, tier) {
  const g = GARMENTS[id]; if (!g) return "";
  const t = bandTones(g.color);
  const clip = uid("gc");
  let cloth = `<path d="${TORSO}" fill="${t[1]}"/>`;
  if (g.vest) cloth += `<path d="M90,220 C110,232 118,300 112,390 L90,390 Z M420,250 C392,270 388,330 396,390 L420,390 Z" fill="var(--vb-ink)"/>`;
  let s = `<clipPath id="${clip}"><path d="${BODY}"/></clipPath><g clip-path="url(#${clip})">${cloth}`;
  if (tier >= 1) s += inside(TORSO, `<path d="M300,150 C330,190 370,240 412,280 V396 H380 C380,320 360,250 300,170 Z" fill="${t[2]}"/><path d="M96,230 C100,206 118,190 146,172 L156,166 L150,180 C126,196 110,212 104,236 Z" fill="${t[0]}"/>`);
  if (g.pocket) s += shape(rect(108, 238, 32, 30, 3), t, { lo: [1.4, 1.6], hi: [0.8, 0.8] }) + shape(rect(106, 234, 36, 9, 2.4), t, { lo: [0, 2], hi: [0, 1] }) + `<path d="${ell(124, 238.6, 1.8, 1.8)}" fill="#8A6A12"/>`;
  if (g.vest) s += `<path d="M150,170 L150,390" stroke="${t[2]}" stroke-width="2" stroke-dasharray="3 3"/>`;
  s += `</g>`;
  if (g.collar) s += shape("M262,160 L290,186 L300,166 L318,206 L340,196 L318,232 L300,214 L280,226 Z", t, { lo: [2, 2], hi: [1, 1] });
  if (g.sleeves) s += shape(rect(140, 340, 50, 16, 6), t, { lo: [0, 2], hi: [0, 1] }) + shape(rect(338, 356, 40, 16, 6), t, { lo: [0, 2], hi: [0, 1] });
  return s;
}

/* Seasonal hats, over the bandana. */
function hat(id, tier) {
  if (id === "santa") return shape("M292,94 C300,64 330,46 362,52 C380,56 392,70 398,92 C368,84 326,86 292,94 Z", ["#E0574D", "#C8372D", "#8E2620"], { lo: [3, 3], hi: [1.6, 1.6] })
    + shape("M300,70 C286,56 266,52 248,62 C258,70 266,82 270,94 C276,84 286,76 300,74 Z", ["#E0574D", "#C8372D", "#8E2620"], { lo: [2, 2], hi: [1, 1] })
    + shape(rect(286, 88, 116, 16, 8), ["#FFFFFF", "#F3F0EA", "#D2CCC0"], { lo: [0, 3], hi: [0, 1] }) + shape(ell(250, 66, 11, 11), ["#FFFFFF", "#F3F0EA", "#D2CCC0"], { lo: [2.4, 2.4] });
  if (id === "pumpkin") {
    const o = ["#F2A24E", "#E07A2E", "#A9531A"];
    return shape("M108,452 C92,452 84,436 88,420 C92,404 104,398 118,400 C126,394 140,394 148,400 C162,398 174,404 178,420 C182,436 174,452 158,452 Z", o, { lo: [4, 4], hi: [2, 2] })
      + `<path d="M128,402 C126,420 126,436 128,452 M146,402 C150,420 150,436 146,452" stroke="${o[2]}" stroke-width="1.6" fill="none"/>`
      + shape("M132,402 C130,394 134,388 140,386 L142,390 C138,392 137,396 138,402 Z", ["#7E9A4A", "#55602F", "#3A4220"], {})
      + `<path d="M108,420 L116,414 L118,424 Z M150,420 L158,414 L160,424 Z M110,436 L118,442 L126,436 L134,444 L142,436 L150,444 L158,436 L164,440 C156,448 116,448 110,440 Z" fill="#3A1F0C"/>`;
  }
  return "";
}

/* The whole mark. o: expr, band, set (keycap set), hands ("rest",
   "stroke" or none), lean (degrees), garment, hat, tier, artisan,
   extras (more SVG on top). */
export function markBody(o = {}) {
  const tier = o.tier ?? 2;
  let s;
  if (o.view === "two") {
    s = T.gorillaBody({ cut: "head", tier, expr: o.expr || "default", band: o.band || "own", blink: o.blink });
    if (o.garment) s = s.replace(/(<g transform="translate\(-16 12\)">)/, garment(o.garment, tier) + "$1");
    if (tier >= 1) s += cast(CASE, BODY, "var(--vb-ink-lo)", 9, 11);
  } else {
    // the original face: the mark's own head, chin, brow and nose
    s = G.gorillaBody({ cut: "whole", noKeyboard: true, tier, expr: o.expr || "default", band: o.band || "own", blink: o.blink, opened: o.opened, farEye: o.farEye, afterBody: o.garment ? garment(o.garment, tier) : "" });
  }
  s += keyboard({ set: o.set || "logo", tier, artisan: o.artisan, pressed: o.hands === "stroke" ? { 17: 1 } : null });
  if (o.hands === "rest" || o.hands === "stroke") s += hand(HANDS.left, tier) + hand(HANDS.right, tier, o.hands === "stroke" ? 0 : -1);
  if (o.hat === "santa") s += hat("santa", tier);
  if (o.extras) s += o.extras;
  if (o.lean) s = `<g transform="rotate(${o.lean} 256 452)">${s}</g>`;
  if (o.hat === "pumpkin") s += `<g transform="translate(130 454) scale(1.4) translate(-130 -454)">${hat("pumpkin", tier)}</g>`;
  return s;
}
export function mark(o = {}) {
  const size = o.size || 256, tier = o.tier ?? (size < 48 ? 0 : size < 96 ? 1 : 2);
  const vb = o.vb || (o.lean ? "80 44 356 414" : "88 52 336 404");
  const [, , w, h] = vb.split(" ").map(Number);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.round(size * w / h)}" height="${size}" ${o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`}>${markBody({ ...o, tier })}</svg>`;
}

/* ---- the small marks, drawn for their pixels ----------------------- */
/* At 16 and 24 px the mark is not shrunk: it is the head alone, drawn
   on the pixel grid so its edges land on whole pixels: the dome, the
   bandana's paper line, the brow, two eyes, the muzzle and the grin. */
/* The small sizes of the original face: the head drawn flat, with the
   clearer eye, cut close. */
export function smallOriginal(px, o = {}) {
  return G.gorilla({ cut: "head", size: o.size || px, tier: 0, disc: false }).replace(/viewBox="[^"]*"/, 'viewBox="262 60 164 164"');
}
export function smallMark(px, o = {}) {
  const ink = o.ink || "var(--vb-flat-ink)", paper = o.paper || "var(--vb-flat-paper)", bg = o.bg;
  let s = bg ? `<rect width="${px}" height="${px}" rx="${o.rx || 0}" fill="${bg}"/>` : "";
  if (px === 16) {
    s += `<path d="M1,9 C1,4.6 4,1.5 8,1.5 C12,1.5 15,4.4 15,8.6 C15,12.8 12,15 8,15 C4,15 1,12.8 1,9 Z" fill="${ink}"/>`
      + `<path d="M3,4 H13 V5 H3 Z" fill="${paper}"/>`
      + `<path d="M4,6 H7.5 V7 H4 Z M8.5,6 H12 V7 H8.5 Z" fill="${paper}"/>`
      + `<path d="M5,8 H7 V10 H5 Z M10,8 H12 V10 H10 Z" fill="${paper}"/><path d="M6,8.5 H7 V9.5 H6 Z M11,8.5 H12 V9.5 H11 Z" fill="${ink}"/>`
      + `<path d="M4,12.2 C4,11.4 6,11 8.5,11 C11,11 13,11.4 13,12.2 V13 C13,14.4 11,15 8.5,15 C6,15 4,14.4 4,13 Z" fill="${paper}"/>`
      + `<path d="M7.5,11 H10.5 V12 H7.5 Z M6,13 H11 V14 H6 Z" fill="${ink}"/>`;
  } else {
    s += `<path d="M2,13.5 C2,6.6 6.4,2 12,2 C17.6,2 22,6.4 22,12.8 C22,19 18,22.5 12,22.5 C6,22.5 2,19 2,13.5 Z" fill="${ink}"/>`
      + `<path d="M1,7 L4,6 V9 L1,10 Z" fill="${ink}"/>`
      + `<path d="M5,7 C9,6 15,6 20,7 V8 C15,7.4 9,7.4 5,8.2 Z" fill="${paper}"/>`
      + `<path d="M6,10 C8,9 11,9 12,10 C13,9 16,9 19,10 V11 H6 Z" fill="${paper}"/>`
      + `<path d="M7,12 H10.5 V14.5 H7 Z M14,12 H17 V14.5 H14 Z" fill="${paper}"/><path d="M8.5,12.5 H10 V14 H8.5 Z M15,12.5 H16.5 V14 H15 Z" fill="${ink}"/>`
      + `<path d="M6,17 C6,15.8 8,15 12.5,15 C17,15 19,15.8 19,17 V18.5 C19,20.8 16,22 12.5,22 C9,22 6,20.8 6,18.5 Z" fill="${paper}"/>`
      + `<path d="M10.5,15.6 H14.5 V17 H10.5 Z" fill="${ink}"/><path d="M8,18 C10,19.6 15,19.6 17,18 V19 C15,20.8 10,20.8 8,19 Z" fill="${ink}"/>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${o.size || px}" height="${o.size || px}" shape-rendering="geometricPrecision">${s}</svg>`;
}

/* ---- the wordmark lockup ------------------------------------------- */
/* The gorilla beside the name in fixed proportions: the name's cap
   height is 0.42 of the mark's height, its baseline 0.2 of the height
   up from the mark's foot, the gap a quarter of the mark's width. */
export function lockup(o = {}) {
  const h = o.size || 64, head = o.head !== false;
  const markSvg = head ? headMark(h) : mark({ size: h });
  const fs = Math.round(h * 0.58);
  return `<span style="display:inline-flex;align-items:center;gap:${Math.round(h * 0.22)}px;color:${o.color || "inherit"}">${markSvg}<span style="font-family:'Inter B',sans-serif;font-weight:700;font-size:${fs}px;letter-spacing:-0.02em;line-height:1">GuerillaType</span></span>`;
}

/* The head alone, with no shoulders: for the lockup and the app icon. */
export function headMark(h, o = {}) {
  const tier = o.tier ?? (h < 48 ? 0 : h < 96 ? 1 : 2);
  if (o.view === "two") return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="230 50 200 204" width="${Math.round(h * 200 / 204)}" height="${h}" aria-hidden="true">${T.gorillaBody({ cut: "head", noBody: true, tier, expr: o.expr || "default", band: o.band || "own" })}</svg>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="226 50 210 210" width="${h}" height="${h}" aria-hidden="true">${G.gorillaBody({ cut: "head", noBody: true, tier, expr: o.expr || "default", band: o.band || "own" })}</svg>`;
}
