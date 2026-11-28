/* The badges (phase 4): one family, one medal, drawn for every
   achievement id the site uses (catalog.json). A badge is

     the medal    a brass disc when earned, with a metal rim lit from the
                  top left and a stamped face; when not yet earned, the
                  theme's paper with an ink ring (ink and paper only, no
                  gray), so earned and not earned read apart by more than
                  a color
     the emblem   its group's picture (emblems.mjs); a ladder shows its
                  step instead, the number as shapes (parts/legends.mjs)
     the grade    a ladder's tier, low, middle or high, as one, two or
                  three marks at the foot of the rim

   On a 48-unit square, at the sizes the site shows (44 px on Stats, 36
   and 44 on a profile, 32 and 16 where a badge sits in a line), each
   size drawn for itself (art/STANDARD.md, section 4):
     L2  128 px and up: the reeded rim, the stamp's lit edge, star marks
     L1  44 px: the lit rim, the stamped face, dot marks
     L-1 32 px: a flat rim with its one shadow, the emblem, no marks
     L-2 16 px: the disc and its emblem, flat; a step of more than two
                characters shows its group's emblem instead */

import { EMBLEMS } from "./emblems.mjs";
import { f, pol, starD, uid, shape, T } from "../depot/items1/kit.mjs";
import { legendParts } from "../parts/legends.mjs";

const CX = 24, CY = 24, R = 21, FACE = 16.6;
const circle = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
export const SIZES = { 2: 128, 1: 44, [-1]: 32, [-2]: 16 };

/* The emblem placed in the face: its 24 box to a box of 22 units. */
function emblem(name, fill, cutFill, k = 22 / 24) {
  const e = EMBLEMS[name] || EMBLEMS.Special;
  const tr = `translate(${f(CX - 12 * k)} ${f(CY - 12 * k)}) scale(${f(k)})`;
  return `<g transform="${tr}"><path d="${e.d}" fill="${fill}"/>${e.cut ? `<path d="${e.cut}" fill="${cutFill}"/>` : ""}</g>`;
}
/* A step's number, as shapes, fitted to the face. */
function mark(text, color, L) {
  const s = String(text).toUpperCase(), h = s.length <= 2 ? 12 : s.length === 3 ? 9.6 : 7.6;
  const P = legendParts(s, CX, CY, h, L <= -1 ? 0.19 : 0.16);
  return P ? `<path d="${P.d}" transform="${P.transform}" fill="none" stroke="${color}" stroke-width="${P.width}" stroke-linecap="round" stroke-linejoin="round"/>` : "";
}
/* The grade: one to three marks at the foot of the rim. */
function grade(tier, earned, L) {
  if (!tier || L < 1) return "";
  const at = tier === 1 ? [90] : tier === 2 ? [80, 100] : [72, 90, 108];
  return at.map((a) => { const [x, y] = pol(CX, CY, (R + FACE) / 2, a); return L >= 2 ? `<path d="${starD(x, y, 2.6, 0.42)}" fill="${earned ? "@brass.hi" : "@ink"}" stroke="${earned ? "@brass.ln" : "@ink"}" stroke-width=".6" stroke-linejoin="round"/>` : `<circle cx="${f(x)}" cy="${f(y)}" r="1.7" fill="${earned ? "@brass.hi" : "@ink"}"${earned ? ` stroke="@brass.ln" stroke-width=".6"` : ""}/>`; }).join("");
}

export function badgeBody(it, { earned = true, L = 1 } = {}) {
  const useMark = it.mark && !(L === -2 && String(it.mark).length > 2);
  const group = it.secret && !earned ? "Hidden" : it.group;
  let s = "";
  if (earned) {
    const id = uid("bm");
    // the rim: metal, lit from the top left (a gradient is allowed in metal)
    if (L >= 1) s += `<defs><linearGradient id="${id}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="@brass.hi"/><stop offset=".55" stop-color="@brass"/><stop offset="1" stop-color="@brass.lo"/></linearGradient></defs>`;
    const edge = L === -2 ? 3 : L === -1 ? 2.4 : 1.6;
    s += `<path d="${circle(CX, CY, R)}" fill="@brass.ln" stroke="@brass.ln" stroke-width="${edge}"/>`;
    s += L >= 1 ? `<path d="${circle(CX, CY, R)}" fill="url(#${id})"/>` : L === -1 ? shape(circle(CX, CY, R), T("brass"), { lo: [1.6, 1.6], tier: 1 }) : `<path d="${circle(CX, CY, R)}" fill="@brass"/>`;
    if (L >= 2) { let r = ""; for (let k = 0; k < 48; k++) { const [x0, y0] = pol(CX, CY, R - 0.4, k * 7.5), [x1, y1] = pol(CX, CY, R - 2, k * 7.5); r += `M${f(x0)},${f(y0)} L${f(x1)},${f(y1)} `; } s += `<path d="${r}" stroke="@brass.lo" stroke-width=".7"/>`; }
    // the face, a step down from the rim, its own shadow at the top left where the rim overhangs
    if (L >= -1) s += `<path d="${circle(CX, CY, FACE)}" fill="@brass"/>` + (L >= 1 ? `<path d="${circle(CX, CY, FACE)}" fill="none" stroke="@brass.lo" stroke-width="1.2"/>` : "");
    const ink = "@brass.dk";
    // the stamp: its lit edge a hair down and right of it (L2)
    if (L >= 2) s += `<g transform="translate(.6 .6)">${useMark ? mark(it.mark, "@brass.hi", L) : emblem(group, "@brass.hi", "@brass.hi")}</g>`;
    s += useMark ? mark(it.mark, ink, L) : emblem(group, ink, "@brass");
  } else {
    // not yet earned: paper with an ink ring, the emblem in ink
    const w = L === -2 ? 3 : L === -1 ? 2.6 : 2;
    s += `<path d="${circle(CX, CY, R)}" fill="@paper" stroke="@ink" stroke-width="${w}"/>`;
    if (L >= 1) s += `<path d="${circle(CX, CY, FACE)}" fill="none" stroke="@ink" stroke-width=".8" stroke-dasharray="1.4 2"/>`;
    s += useMark ? mark(it.mark, "@ink", L) : emblem(group, "@ink", "@paper");
  }
  s += grade(it.tier, earned, L);
  return s;
}
export const badgeSvg = (it, o = {}) => { const L = o.L ?? 1, px = o.px || SIZES[L]; return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" width="${px}" height="${px}" aria-hidden="true">${badgeBody(it, { ...o, L })}</svg>`; };
