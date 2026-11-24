/* The second pass on the characters (the owner chose vector on 24
   November 2026: "do your absolute best on this next refinement").

   What changed from characters.mjs, the first pass:
   - The face is opened: the brow sits higher and turns up a little at
     the front, so the eye has a socket of its own and can be larger. The
     outline of the head is the mark's, untouched.
   - The eye is larger and built of more parts: a white, an iris ring, a
     pupil, one glint at the upper left and, at the largest sizes, a small
     second glint. Its colors are their own tokens, so dark has an eye
     built for dark (option b) or keeps light whites (option a).
   - Shading follows the form (form.mjs): bands that widen where the
     surface faces the light or turns from it and taper to points, plus
     a few forms drawn by hand (the crest of the crown, the hollow of the
     eye, the line between shoulder and arm). Two soft gradients earn
     their place: the rim light at the crown and shoulder, and the
     shadow the brow casts into the eye's hollow.
   - The small sizes (below 48 px) are this face drawn flat, not today's
     face, so it is one character at every size.
   - Every character is drawn by the same code: the gorilla, the two
     female gorillas, both orangutans and the chimpanzee. */

import { MARK_HEAD, MARK_BANDANA, MARK_FACE, MARK_KEYBOARD, MARK_KEYS, faceParts, BANDANAS } from "../../lib/og/picture.js";
import { CHARACTER_ART } from "../../lib/og/characters.js";
import { shape, cast, inside, tones, uid, ell, rect, r2 } from "./shade.mjs";
import { lightBands } from "./form.mjs";
import { bandTones, WARM } from "./tokens.mjs";

const P = (list, id) => (list.find((p) => p[0] === id) || [])[2];
const BODY = P(MARK_HEAD, "body"), EAR = P(MARK_HEAD, "ear");
const BAND = P(MARK_BANDANA, "band"), TAIL_UP = P(MARK_BANDANA, "tail-upper"), TAIL_LO = P(MARK_BANDANA, "tail-lower"), BAND_LINE = P(MARK_BANDANA, "band-line");
const KEYBOARD = MARK_KEYBOARD[0][2], KEYS_INK = MARK_KEYBOARD[1][2];
export const KNOT = "M273,104.5 C276,102 281,101.5 284.5,103.5 C286.5,107 286.5,114 284.5,117 C281,119.5 276,119 273,116.5 C271.8,112.5 271.8,108.5 273,104.5 Z";
export const KNOT_CREASE = "M276.5,105 C279,109 279,113 276.5,117.5 C280.5,113.5 280.5,108.5 276.5,105 Z";
export const TAIL_FOLD = "M276,108.5 C268,100.5 258,94.5 244,88.5 C256,95.5 265,101.5 272,109.5 Z";

/* ---- the expressions ------------------------------------------------ */
/* eye: kind, top [back, front] (how far the upper lid comes down, 0 to
   1), low (the lower lid pushed up), pupil [dx, dy], iris (its size, 1
   at rest). brow: [dx, dy, degrees] on top of the opened brow. */
export const EXPRESSIONS = {
  /* The default (the owner, 24 November 2026: "I want the expression to
     be more serious like the original"): the original's closed smile
     with its hook at the back, a firmer, lower brow, and eyes looking
     ahead with focus. Determined and capable; the open laugh is kept
     for a personal best. */
  default:   { name: "The original (the default)", today: "original", eye: { kind: "open", top: [0.1, 0.16], low: 0.14, pupil: [0.9, 0.2] }, brow: [0, 0, 0] },
  // the second pass's default, kept for the comparison sheet
  determined: { name: "Determined (second pass)", today: "original", eye: { kind: "open", top: [0.24, 0.34], low: 0.18, pupil: [1.5, 0.3] }, brow: [0, 2.8, 2] },
  grin:      { name: "Laugh (a personal best)", today: "grin", eye: { kind: "open", top: [0.08, 0.08], low: 0.26, pupil: [0.6, 0] }, brow: [0, -0.5, 0] },
  focused:   { name: "Focused", today: "determined", eye: { kind: "open", top: [0.16, 0.34], low: 0.14, pupil: [1.6, 0.3], iris: 0.95 }, brow: [0, 2.6, 5] },
  surprised: { name: "Surprised", today: "surprised", eye: { kind: "round", iris: 0.8 }, brow: [0, -4.5, -4] },
  proud:     { name: "Proud", today: "proud", eye: { kind: "happy" }, brow: [0, -2.5, -2] },
  tired:     { name: "Tired", today: "tired", eye: { kind: "open", top: [0.44, 0.5], low: 0.04, pupil: [0, 1.1] }, brow: [0, 1.8, -5] },
  original:  { name: "The mark's own", today: "original", eye: { kind: "open", top: [0.12, 0.12], low: 0.1 }, brow: [0, 0, 0] },
};
export const EXPRESSION_IDS = ["default", "grin", "focused", "surprised", "proud", "tired"];

/* ---- the eye -------------------------------------------------------- */
const almond = (w, ht, hb) => {
  const xl = -w / 2, xr = w / 2, kt = ht / 0.75, kb = hb / 0.75;
  return `M${r2(xl)},0 C${r2(xl + w * 0.22)},${r2(-kt)} ${r2(xr - w * 0.22)},${r2(-kt)} ${r2(xr)},0 C${r2(xr - w * 0.22)},${r2(kb)} ${r2(xl + w * 0.22)},${r2(kb)} ${r2(xl)},0 Z`;
};
/* The upper lid: a shape of the face's tone whose lower edge is the
   lid's line. Open and shut have the same points, so a blink is one
   morph. */
export const lidPath = (w, yl, yr, sag) => `M${r2(-w)},-30 L${r2(w)},-30 L${r2(w)},${r2(yr)} Q0,${r2((yl + yr) / 2 + sag)} ${r2(-w)},${r2(yl)} Z`;

/* spec: cx, cy, w, ht, hb, r (iris radius), tilt, lid (its rest).
   ground: the tone the lids are made of; groundKind "ink" or "paper" (on
   a paper ground the eye gets an ink rim, as the chimpanzee's does).
   Returns { svg, lid: { open, shut } } (the lid's two shapes, for the
   blink). */
export function eye(spec, st, { ground, groundKind = "ink", tier = 2, blink = 0 } = {}) {
  const { cx, cy, w, ht, hb } = spec;
  const r = spec.r;
  let s = "", lid = null;
  const tr = `translate(${r2(cx)} ${r2(cy)}) rotate(${spec.tilt || 0})`;
  if (st.kind === "happy") {
    // shut in a smile: a thick arch bowed up, its ends tucked down, so
    // it reads as a happy closed eye even at 64 px
    const t = tier === 0 ? 4.2 : tier === 1 ? 3.7 : 3.1;
    const a = w * 0.5, top = -ht * 1.55, y0 = hb * 0.9;
    // a crescent moon on its back: thick in the middle, both ends pointed
    // and turned down, the inner curve flatter than the outer
    s = `<path d="M${r2(-a)},${r2(y0)} C${r2(-a * 0.85)},${r2(top)} ${r2(a * 0.85)},${r2(top)} ${r2(a)},${r2(y0 - 0.6)} C${r2(a * 0.55)},${r2(top + t * 2.3)} ${r2(-a * 0.55)},${r2(top + t * 2.3)} ${r2(-a)},${r2(y0)} Z" fill="var(--vb-paper)"/>`;
    if (groundKind === "paper") s = `<path d="M${r2(-a - 1)},${r2(y0 + 0.6)} C${r2(-a * 0.7)},${r2(top - 1.2)} ${r2(a * 0.7)},${r2(top - 1.2)} ${r2(a + 1)},${r2(y0 - 0.4)} C${r2(a * 0.62)},${r2(top + t * 1.9)} ${r2(-a * 0.62)},${r2(top + t * 1.9)} ${r2(-a - 1)},${r2(y0 + 0.6)} Z" fill="var(--vb-ink)"/>`;
    return { svg: `<g transform="${tr}">${s}</g>`, lid };
  }
  const round = st.kind === "round";
  const RX = round ? w * 0.42 : w / 2, RY = (ht + hb) * 0.74;
  const outline = round ? ell(0, -0.6, RX, RY) : almond(w, ht, hb);
  const top = round ? -0.6 - RY : -ht, bot = round ? -0.6 + RY : hb, span = bot - top;
  const lid0 = round ? 0 : spec.lid || 0;
  const yl = top + (lid0 + (st.top ? st.top[0] : 0)) * span, yr = top + (lid0 + (st.top ? st.top[1] : 0)) * span;
  const sag = -span * 0.08;
  const open = lidPath(w, yl, yr, sag), shut = lidPath(w, bot + 1.2, bot + 1.2, 0.01);
  const b = Math.max(0, Math.min(1, blink));
  const now = b ? lidPath(w, yl + (bot + 1.2 - yl) * b, yr + (bot + 1.2 - yr) * b, sag * (1 - b) + 0.01 * b) : open;
  lid = { open, shut };
  const low = round ? 0 : st.low || 0;
  const [dx, dy] = st.pupil || [0, 0];
  const ir = r * (st.iris || 1) * (round ? 0.9 : 1);
  const px = round ? 0.4 : w * 0.12 + dx, py = round ? -0.6 : (hb - ht) * 0.3 + 0.4 + dy;
  const id = uid("e");
  if (groundKind === "paper") {
    const rim = round ? ell(0, -0.9, RX + 2, RY + 2) : almond(w + 4.4, ht + 3, hb + 1.6);
    s += `<path d="${rim}" fill="var(--vb-ink)"/>`;
  }
  s += `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">`
    + `<path d="${outline}" fill="var(--vb-eye-white)"/>`
    + (tier >= 1 ? `<path d="${ell(px, py, ir, ir)}" fill="var(--vb-eye-iris)"/><path d="${ell(px, py, ir * 0.62, ir * 0.62)}" fill="var(--vb-eye-pupil)"/>`
      : `<path d="${ell(px, py, ir * 0.8, ir * 0.8)}" fill="var(--vb-eye-pupil)"/>`)
    + (tier >= 1 ? `<path d="${ell(px - ir * 0.36, py - ir * 0.4, ir * 0.3, ir * 0.3)}" fill="var(--vb-eye-glint)"/>` : "")
    + (tier >= 2 ? `<path d="${ell(px + ir * 0.42, py + ir * 0.38, ir * 0.13, ir * 0.13)}" fill="var(--vb-eye-glint)"/>` : "")
    // the lid's shadow on the eye, then the lids
    + (tier >= 1 ? `<path d="${lidPath(w, yl + 1.8, yr + 1.8, sag)}" fill="var(--vb-eye-shade)" data-move="lid-shade" data-open="${lidPath(w, yl + 1.8, yr + 1.8, sag)}" data-shut="${lidPath(w, bot + 3, bot + 3, 0.01)}"/>` : "")
    + `<path d="${now}" fill="${ground}" data-move="lid" data-open="${open}" data-shut="${shut}"/>`
    + (low > 0 ? `<path d="M${r2(-w)},30 L${r2(-w)},${r2(bot)} Q0,${r2(bot - 2 * low * span)} ${r2(w)},${r2(bot)} L${r2(w)},30 Z" fill="${ground}"/>` : "")
    + `</g>`;
  return { svg: `<g transform="${tr}">${s}</g>`, lid };
}

/* ---- shading a form ------------------------------------------------- */
/* A shape in its material: the base, the lo band and the hi band, each
   drawn per form (form.mjs), kept inside the shape. o.lo and o.hi: the
   bands' widest, or an object of lightBands options. */
export function form(d, mat, tier, o = {}) {
  const [H, B, L] = tones(mat);
  const flat = o.flat || B;
  if (tier === 0) return `<path d="${d}" fill="${flat}"/>`;
  let s = `<path d="${d}" fill="${B}"/>`, bands = "";
  const opt = (v, side) => (typeof v === "number" ? { W: v, side } : { ...v, side });
  if (o.lo) bands += `<path d="${lightBands(d, opt(o.lo, "lo"))}" fill="${L}"/>`;
  if (tier >= 2 && o.hi) bands += `<path d="${lightBands(d, opt(o.hi, "hi"))}" fill="${H}"/>`;
  if (o.extra) bands += o.extra;
  return s + (bands ? inside(d, bands) : "");
}
/* The rim light: a soft band at an outline facing the light, fading
   inward, strongest in dark (the token --vb-rim). */
export function rim(d, cx, cy, r, only, W = 12) {
  const g = uid("r");
  return `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${cx}" cy="${cy}" r="${r}"><stop offset=".7" style="stop-color:var(--vb-rim);stop-opacity:0"/><stop offset="1" style="stop-color:var(--vb-rim);stop-opacity:1"/></radialGradient>`
    + inside(d, `<path d="${lightBands(d, { W, side: "hi", power: 1, from: 0.05, only })}" fill="url(#${g})"/>`);
}
/* A soft shadow falling down from y0 to y1, kept inside a shape. */
export function softShade(clipD, box, y0, y1, a = 0.9) {
  const g = uid("s");
  return `<linearGradient id="${g}" gradientUnits="userSpaceOnUse" x1="0" y1="${y0}" x2="0" y2="${y1}"><stop offset="0" style="stop-color:var(--vb-ink-lo);stop-opacity:calc(var(--vb-hollow) * ${a})"/><stop offset="1" style="stop-color:var(--vb-ink-lo);stop-opacity:0"/></linearGradient>`
    + inside(clipD, `<path d="${box}" fill="url(#${g})"/>`);
}

/* ---- the bandana ---------------------------------------------------- */
function bandana(band, tier, { tail = 0, keyline = false } = {}) {
  const color = (BANDANAS.find((b) => b.id === band) || {}).color;
  const mat = color ? bandTones(color) : "ink";
  const [, , bL] = tones(mat);
  const flat = color || "var(--vb-flat-ink)";
  const edge = keyline && color
    ? `<g fill="none" stroke="${tier ? "var(--vb-ink)" : "var(--vb-flat-ink)"}" stroke-width="5" stroke-linejoin="round"><path d="${BAND}"/><path d="${KNOT}"/><g transform="rotate(${tail} 281 112)"><path d="${TAIL_UP}"/><path d="${TAIL_LO}"/></g></g>`
    : "";
  const tails = `<g data-move="tails" data-pivot="281 112" transform="rotate(${tail} 281 112)">`
    + form(TAIL_UP, mat, tier, { flat, lo: { W: 5, power: 1 }, hi: 2.4, extra: `<path d="${TAIL_FOLD}" fill="${bL}"/>` })
    + form(TAIL_LO, mat, tier, { flat, lo: { W: 5, power: 1 }, hi: 2 }) + `</g>`;
  return edge + tails
    + form(BAND, mat, tier, { flat, lo: { W: 6, power: 1.1 }, hi: { W: 2.6, power: 1.2 } })
    + `<path d="${BAND_LINE}" fill="${tier ? "var(--vb-paper)" : "var(--vb-flat-paper)"}"/>`
    + (tier >= 1 ? form(KNOT, mat, tier, { lo: 3, hi: 1.5 }) + `<path d="${KNOT_CREASE}" fill="${bL}"/>` : "");
}

/* ---- mouths: today's own mouth shapes ------------------------------- */
function mouth(todayFace, tier, at = null) {
  const parts = faceParts(todayFace).filter(([id]) => ["smile", "lip", "mouth", "teeth"].includes(id));
  let s = "";
  for (const [id, cls, d] of parts) {
    if (cls === "paper") s += form(d, "paper", tier, { flat: "var(--vb-flat-paper)", lo: { W: 2.6, power: 0.8 } });
    else s += `<path d="${d}" fill="${tier ? "var(--vb-ink)" : "var(--vb-flat-ink)"}"/>`;
    if (tier >= 1 && id === "mouth" && todayFace === "grin") s += inside(d, `<path d="${ell(381, 213, 13, 6.5)}" fill="var(--vb-ink-hi)"/>`);
    if (tier >= 1 && id === "mouth" && todayFace === "surprised") s += inside(d, `<path d="${ell(377.5, 214, 7, 5)}" fill="var(--vb-ink-hi)"/>`);
  }
  return at ? `<g transform="${at}">${s}</g>` : s;
}

/* ---- the gorilla ---------------------------------------------------- */
const G_FACE = Object.fromEntries(MARK_FACE.map(([id, , d]) => [id, d]));
/* The face opened: the brow up 4 and turned up 2.5 degrees at the front
   about its back end; the eye larger in the room that makes. */
export const OPEN_BROW = [0, -4, -2.5];
export const BROW_PIVOT = [366, 143];
export const G_EYE = { cx: 388.6, cy: 152.6, w: 19, ht: 6, hb: 4.8, r: 3.7, tilt: -10 };
/* The third pass (the owner: "I still like the original face's head,
   chin, frown and nose"): the original's brow where it is, and an eye
   that fits the original socket under it, a little clearer than the
   sliver, with a pupil and a glint. */
export const G_EYE0 = { cx: 389.2, cy: 155.3, w: 14, ht: 3.4, hb: 2.6, r: 2.3, tilt: -20 };
export const FAR_EYE0 = { cx: 401.4, cy: 152.4, w: 5.6, ht: 2, hb: 1.5, r: 1.2, tilt: -32 };
const NO_OPEN = [0, 0, 0];
/* The head alone, for the rig: the body's outline kept to the head. */
const HEAD_CLIP = "M226,78 C250,62 300,52 346,52 C394,52 430,90 432,150 C434,206 414,250 356,256 C318,258 282,236 268,196 C264,180 262,150 262,132 L226,128 Z";
const browT = (ex, base = NO_OPEN, pv = BROW_PIVOT) => `translate(${base[0] + ex.brow[0]} ${base[1] + ex.brow[1]}) rotate(${base[2] + ex.brow[2]} ${pv[0]} ${pv[1]})`;
/* Hand-drawn forms of the gorilla. */
const CREST = "M298,93 C304,80 316,70 331,67.5 C340,66.5 347,68.5 352,72.5 C340,72 329,75 319,81 C311,86 304,91 298,93 Z";
const ARM_LINE = "M361,258 C375,271 383,298 385.5,328 C387,347 384,362 378,373 C379.5,352 379.5,330 376,305 C373,285 368,269 361,258 Z";
/* The eye's hollow: a soft pool of the lo tone around the eye, deepest
   under the brow, fading out before it reaches an edge. */
export const hollow = (cx, cy, rx, ry, tilt = 0) => {
  const g = uid("h");
  return `<radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${r2(cx)} ${r2(cy)}) rotate(${tilt}) scale(${r2(rx)} ${r2(ry)})"><stop offset=".45" style="stop-color:var(--vb-ink-lo);stop-opacity:var(--vb-hollow)"/><stop offset="1" style="stop-color:var(--vb-ink-lo);stop-opacity:0"/></radialGradient>`
    + `<path d="${ell(cx, cy, rx * 1.2, ry * 1.2)}" fill="url(#${g})"/>`;
};
const SOCKET = (e) => hollow(e.cx - 0.6, e.cy - 1.6, e.w * 0.95, e.ht * 2.1, e.tilt);
export const HEAD_OUTLINE = BODY;

export const tierFor = (size) => (size < 48 ? 0 : size < 96 ? 1 : 2);
const FRAME = { head: { cx: 338, cy: 158, r: 88 }, whole: { cx: 256, cy: 256, r: 240 } };

export function gorillaBody(o = {}) {
  const cut = o.cut || "whole", tier = o.tier ?? 2;
  const ex = o.ex || EXPRESSIONS[o.expr || "default"] || EXPRESSIONS.default;
  const ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)", paper = tier ? "var(--vb-paper)" : "var(--vb-flat-paper)";
  const iL = "var(--vb-ink-lo)";
  const E = o.opened ? G_EYE : G_EYE0, base = o.opened ? OPEN_BROW : NO_OPEN;
  let s = form(BODY, "ink", tier, { flat: ink, lo: { W: 15, power: 1.15 }, hi: { W: 6, power: 1.4 }, extra: tier >= 2 ? `<path d="${CREST}" fill="var(--vb-ink-hi)"/>` + (cut === "whole" ? `<path d="${ARM_LINE}" fill="${iL}"/>` : "") : (tier === 1 && cut === "whole" ? `<path d="${ARM_LINE}" fill="${iL}"/>` : "") });
  if (tier >= 2) s += rim(BODY, 338, 152, 96, [250, 40, 430, 150]) + (cut === "whole" ? rim(BODY, 250, 300, 170, [90, 150, 300, 300], 14) : "");
  if (o.afterBody) s += o.afterBody;
  if (tier >= 1) {
    s += cast(BAND, BODY, iL, 3, 7) + cast(G_FACE.muzzle, BODY, iL, 6, 12);
    if (cut === "whole") s += cast(KEYBOARD, BODY, iL, 10, 11);
    // the eye's hollow, and the brow's soft shadow falling into it
    if (ex.eye.kind !== "happy") s += inside(BODY, SOCKET(E));
    if (tier >= 2) s += softShade(BODY, ell(386, 148, 20, 9), o.opened ? 140 : 145, o.opened ? 156 : 158, 0.85);
  }
  s += form(EAR, "paper", tier, { flat: paper, lo: 2.2 });
  s += bandana(o.band || "own", tier, { tail: o.tail || 0 });
  s += form(G_FACE.cheek, "paper", tier, { flat: paper, lo: { W: 2.6, power: 0.8 } });
  s += form(G_FACE.muzzle, "paper", tier, { flat: paper, lo: { W: 11, power: 1.1 }, hi: { W: 3.4, power: 1.3 } });
  s += `<path d="${G_FACE.nose}" fill="${ink}"/><path d="${G_FACE["nostril-left"]}" fill="${ink}"/><path d="${G_FACE["nostril-right"]}" fill="${ink}"/><path d="${G_FACE.crease}" fill="${ink}"/>`;
  if (tier >= 2) s += `<path d="${ell(367.6, 166, 1.3, 4.5)}" fill="var(--vb-ink-hi)" transform="rotate(-18 367.6 166)"/>`;
  s += mouth(ex.today, tier);
  if (o.farEye && tier >= 1) s += eye(FAR_EYE0, ex.eye, { ground: ink, tier: Math.min(tier, 1), blink: o.blink || 0 }).svg;
  s += eye(E, ex.eye, { ground: ink, tier, blink: o.blink || 0 }).svg;
  s += `<g data-move="brow" transform="${browT(ex, base)}">` + form(G_FACE.brow, "paper", tier, { flat: paper, lo: { W: 4, power: 1 }, hi: { W: 3, power: 1.2 } }) + `</g>`;
  if (o.noBody) { const id = uid("hc"); s = `<clipPath id="${id}"><path d="${HEAD_CLIP}"/></clipPath><g clip-path="url(#${id})">${s}</g>`; }
  if (cut === "whole" && !o.noKeyboard) {
    // the keyboard is a made thing: an even bevel
    s += tier ? shape(KEYBOARD, "paper", { tier, lo: [7, 7], hi: [3, 3] }) + shape(KEYS_INK, "ink", { tier, hi: [1.5, 1.5] }) + MARK_KEYS.map(([x, y, w, h]) => shape(rect(x, y, w, h, 3), "ink", { tier, hi: [1.4, 1.4] })).join("")
      : `<path d="${KEYBOARD}" fill="${paper}"/><path d="${KEYS_INK}" fill="${ink}"/>` + MARK_KEYS.map(([x, y, w, h]) => `<path d="${rect(x, y, w, h, 3)}" fill="${ink}"/>`).join("");
  }
  return s;
}

/* ---- the other five characters -------------------------------------- */
const moveTo = ([x0, y0], [dx, dy, k]) => `translate(${r2(x0 + dx)} ${r2(y0 + dy)}) scale(${k}) translate(${-x0} ${-y0})`;
const strand = (x, y, len, ang, w = 3.2) => {
  const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
  const mx = (x + ex) / 2 + nx * 0.6, my = (y + ey) / 2 + ny * 0.6;
  return `M${r2(x - nx / 2)},${r2(y - ny / 2)} Q${r2(mx + nx)},${r2(my + ny)} ${r2(ex)},${r2(ey)} Q${r2(mx - nx * 0.2)},${r2(my - ny * 0.2)} ${r2(x + nx / 2)},${r2(y + ny / 2)} Z`;
};
const STRANDS = [[300, 96, 26, 105], [318, 88, 30, 98], [286, 132, 34, 112], [282, 170, 36, 118], [290, 205, 34, 122], [262, 236, 40, 160], [218, 254, 40, 168], [356, 238, 30, 100], [384, 228, 22, 96], [404, 214, 18, 92], [300, 250, 40, 176]];
const bbox = (d) => { const n = (d.match(/-?\d+\.?\d*/g) || []).map(Number); const xs = n.filter((_, i) => i % 2 === 0), ys = n.filter((_, i) => i % 2 === 1); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };

/* Per character: how the brow opens, and any form drawn by hand. */
const CHAR = {
  female: { open: [0, -3.5, -2.5] },
  "female-tuft": { open: [0, -3.5, -2.5] },
  orangutan: { open: [0, -1.5, -2], strands: true },
  "orangutan-pads": { open: [0, -1.5, -2], strands: true },
  chimpanzee: { open: [0, -1, -1.5] },
};

export function characterBody(who, o = {}) {
  if (who === "gorilla") return gorillaBody({ ...o, cut: "head" });
  const art = CHARACTER_ART[who], cfg = CHAR[who];
  const tier = o.tier ?? 2;
  const ex = o.ex || EXPRESSIONS[o.expr || "default"] || EXPRESSIONS.default;
  const ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)", paper = tier ? "var(--vb-paper)" : "var(--vb-flat-paper)";
  const warm = bandTones(WARM);
  const head = Object.fromEntries(art.head.map(([id, cls, d]) => [id, { cls, d }]));
  const face = Object.fromEntries(art.face.map(([id, cls, d]) => [id, { cls, d }]));
  const hairMat = art.warm ? warm : "ink", hairFlat = art.warm ? WARM : ink;
  const iL = "var(--vb-ink-lo)";
  let s = "";
  const hair = head.body.d;
  s += form(hair, hairMat, tier, { flat: hairFlat, lo: { W: 14, power: 1.15 }, hi: { W: 6, power: 1.4 },
    extra: tier >= 1 && cfg.strands ? STRANDS.map(([x, y, l, a]) => `<path d="${strand(x, y, l, a)}" fill="${warm[2]}"/>`).join("") : "" });
  if (tier >= 2) s += rim(hair, 330, 160, 100, [200, 40, 430, 170]);
  if (tier >= 1) s += cast(BAND, hair, art.warm ? warm[2] : iL, 3, 7);
  if (head.tuft) s += form(head.tuft.d, hairMat, tier, { flat: hairFlat, lo: 3, hi: 1.6 });
  if (head.skin) {
    s += form(head.skin.d, "ink", tier, { flat: ink, lo: { W: 9, power: 1.1 }, hi: { W: 4, power: 1.3 } });
    if (tier >= 1) s += cast(BAND, head.skin.d, iL, 3, 7);
  }
  if (head.flange) s += form(head.flange.d, "pad", tier, { flat: tier ? undefined : "#E7C197", lo: { W: 7, power: 1 }, hi: { W: 4, power: 1.1 } });
  if (head.ear) s += form(head.ear.d, head.ear.cls === "hair" ? hairMat : "paper", tier, { flat: head.ear.cls === "hair" ? hairFlat : paper, lo: 4, hi: 2 });
  if (head["ear-inner"]) s += form(head["ear-inner"].d, "paper", tier, { flat: paper, lo: 4 });
  if (head["ear-fold"]) s += `<path d="${head["ear-fold"].d}" fill="${ink}"/>`;
  s += bandana(o.band || "own", tier, { tail: o.tail || 0, keyline: art.warm && !o.noKeyline });
  // the face: cheek, muzzle or mask, nose
  const skinD = head.skin ? head.skin.d : hair;
  const eyeGround = art.eyes && art.eyes[0].ground === "paper" ? "paper" : "ink";
  if (tier >= 1 && eyeGround === "ink" && face.brow && ex.eye.kind !== "happy") {
    // the hollow under the brow, where the eyes sit
    const [x0, y0, x1, y1] = bbox(face.brow.d);
    s += inside(skinD, hollow((x0 + x1) / 2 + 6, y1 + 5, (x1 - x0) * 0.6, 11));
    if (tier >= 2) s += softShade(skinD, ell((x0 + x1) / 2 + 4, y1 - 2, (x1 - x0) * 0.55, 10), y1 - 6, y1 + 10, 0.8);
  }
  if (face.cheek) s += form(face.cheek.d, "paper", tier, { flat: paper, lo: { W: 2.6, power: 0.8 } });
  for (const id of ["muzzle", "mask"]) if (face[id]) s += form(face[id].d, "paper", tier, { flat: paper, lo: { W: 10, power: 1.1 }, hi: { W: 3.4, power: 1.3 } });
  for (const id of ["nose", "nostril-left", "nostril-right", "crease"]) if (face[id]) s += `<path d="${face[id].d}" fill="${ink}"/>`;
  s += mouth(ex.today, tier, moveTo([376, 196], art.mouthAt));
  // the eyes: their own, or the gorilla's eye moved onto the face
  if (art.eyes) {
    const big = (sp, k) => ({ ...sp, w: sp.w * k, ht: sp.ht * k, hb: sp.hb * k, r: sp.r * k * 1.08, lid: Math.min(sp.lid || 0, 0.06) });
    art.eyes.forEach((sp, k) => { s += eye(big(sp, k ? 1.18 : 1.14), ex.eye, { ground: sp.ground === "paper" ? paper : ink, groundKind: sp.ground, tier, blink: o.blink || 0 }).svg; });
  } else {
    const [dx, dy, k] = art.eyeAt;
    const GE = o.opened ? G_EYE : G_EYE0;
    s += eye({ ...GE, cx: GE.cx + dx, cy: GE.cy + dy + 1, w: GE.w * k * 0.96, ht: GE.ht * k * 0.96, hb: GE.hb * k * 0.96, r: GE.r * k * 0.96 }, ex.eye, { ground: ink, tier, blink: o.blink || 0 }).svg;
  }
  if (face.brow) {
    const [x0, y0, x1, y1] = bbox(face.brow.d);
    s += `<g data-move="brow" transform="${browT(ex, o.opened ? cfg.open : NO_OPEN, [x0 + 8, (y0 + y1) / 2])}">` + form(face.brow.d, "paper", tier, { flat: paper, lo: { W: 3.6, power: 1 }, hi: { W: 2.6, power: 1.2 } }) + `</g>`;
  }
  return s;
}

/* ---- as an <svg> ---------------------------------------------------- */
export function wrap(body, { cut = "head", disc = true, size, label, tier, frame }) {
  const fr = (cut === "head" && frame) || FRAME[cut];
  const vb = !disc && cut === "whole" ? "92 56 328 400" : `${fr.cx - fr.r} ${fr.cy - fr.r} ${fr.r * 2} ${fr.r * 2}`;
  const [, , vw, vh] = vb.split(" ").map(Number);
  const a11y = label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`;
  let inner = body;
  if (disc) {
    const id = uid("d");
    inner = `<clipPath id="${id}"><circle cx="${fr.cx}" cy="${fr.cy}" r="${fr.r}"/></clipPath><g clip-path="url(#${id})"><rect x="${fr.cx - fr.r}" y="${fr.cy - fr.r}" width="${fr.r * 2}" height="${fr.r * 2}" fill="var(--vb-disc)"/>${body}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${Math.round(size * vw / vh)}" height="${size}" ${a11y} data-tier="${tier}">${inner}</svg>`;
}
export function gorilla(o = {}) {
  const cut = o.cut || "whole", size = o.size || 128, tier = o.tier ?? tierFor(size);
  return wrap(gorillaBody({ ...o, cut, tier }), { cut, disc: o.disc ?? cut === "head", size, label: o.label, tier });
}
export function character(who, o = {}) {
  const size = o.size || 128, tier = o.tier ?? tierFor(size);
  return wrap(characterBody(who, { ...o, tier }), { cut: "head", disc: true, size, label: o.label, tier });
}
export const CHARACTERS = [
  ["gorilla", "Gorilla"], ["female", "Female gorilla"], ["female-tuft", "Female gorilla with a tuft"],
  ["orangutan", "Orangutan"], ["orangutan-pads", "Orangutan with cheek pads"], ["chimpanzee", "Chimpanzee"],
];

/* The face's lines alone, for the old and new outline: today's face and
   the opened one as strokes. */
export function faceLines({ open = true, size = 300 } = {}) {
  const ex = EXPRESSIONS.original;
  const st = `fill="none" stroke-linejoin="round"`;
  const parts = ["brow", "cheek", "muzzle", "nose"].map((id) => id === "brow" && open ? `<g transform="${browT(ex, OPEN_BROW)}"><path d="${G_FACE.brow}" ${st}/></g>` : `<path d="${G_FACE[id]}" ${st}/>`).join("");
  const eyeD = open ? `<g transform="translate(${G_EYE.cx} ${G_EYE.cy}) rotate(${G_EYE.tilt})"><path d="${almond(G_EYE.w, G_EYE.ht, G_EYE.hb)}" ${st}/></g>` : `<path d="${G_FACE.eye}" ${st}/>`;
  return parts + eyeD;
}
