/* The gorilla, refined, and the orangutan with cheek pads drawn to the
   same standard (art/vector-best; the owner's request of 24 November
   2026). Both are built on today's paths (lib/og/picture.js and
   lib/og/characters.js), so the silhouette is the mark's own, point for
   point, and the small tier is today's drawing exactly.

   THE SHAPE LANGUAGE
   - Silhouette first. The outline is today's; nothing new crosses it.
     A part may only add tone inside it.
   - No outlines on a character. Parts are told apart by tone. The one
     keyline is the theme's ink where two fixed colors meet (a colored
     bandana on the orangutan's warm hair), 5 units wide.
   - Corners: big masses (body, head, muzzle) are all curves; man-made
     things (the keyboard, a key, a frame) have a 3-unit radius in the
     512 box; a pupil and a glint are circles. Nothing has a sharp
     corner but the brow's hair and the tips of a tail.
   - Light from the upper left, always. Each shape has its base tone, a
     lo plane along the lower right (about 2 percent of the head's
     width) and a thinner hi plane along the upper left (about half of
     that). A part that overhangs another casts a shadow down and right
     in the lower part's lo tone: the bandana on the head, the jaw on the
     neck, the keyboard on the body.
   - The eye: a paper almond tilted to the face, an ink pupil toward the
     front, one paper glint at the pupil's upper left (the light's side),
     and the lids as shapes of the face's own tone that close over it.
     The brow is drawn after the eye, so a lowered brow is the lid.
   - The brow: one paper ridge with its hair along the bottom edge; an
     expression only moves and turns it about one pivot.
   - The mouth: filled shapes, never strokes. A closed smile is a
     crescent with tapered ends; an open mouth is an ink shape with the
     teeth a paper band and the tongue the ink's own hi tone; the lower
     lip is a separate small crescent.
   - Sizes: below 48 px the drawing is flat and is today's mark (tier 0);
     from 48 px it has the new eye and the lo planes (tier 1); from 96 px
     the hi planes and the glint as well (tier 2).
   - Motion: the parts that move are groups with their own pivot (the
     tails about the knot, the lid over the eye, the brow about its back
     end), and every frame of a shape has the same points, so anime.js
     tweens a transform or morphs a path and never redraws a part. */

import { MARK_HEAD, MARK_BANDANA, MARK_FACE, MARK_KEYBOARD, MARK_KEYS, faceParts, markSvg, BANDANAS } from "../../lib/og/picture.js";
import { CHARACTER_ART } from "../../lib/og/characters.js";
import { shape, cast, inside, tones, uid, ell, rect, r2 } from "./shade.mjs";
import { bandTones, WARM } from "./tokens.mjs";

const P = (list, id) => list.find((p) => p[0] === id)[2];
const BODY = P(MARK_HEAD, "body"), EAR = P(MARK_HEAD, "ear");
const BAND = P(MARK_BANDANA, "band"), TAIL_UP = P(MARK_BANDANA, "tail-upper"), TAIL_LO = P(MARK_BANDANA, "tail-lower"), BAND_LINE = P(MARK_BANDANA, "band-line");
const BROW = P(MARK_FACE, "brow"), CHEEK = P(MARK_FACE, "cheek"), MUZZLE = P(MARK_FACE, "muzzle"), NOSE = P(MARK_FACE, "nose");
const NOSTRILS = [P(MARK_FACE, "nostril-left"), P(MARK_FACE, "nostril-right")], CREASE = P(MARK_FACE, "crease");
const KEYBOARD = MARK_KEYBOARD[0][2], KEYS_INK = MARK_KEYBOARD[1][2];
/* The knot where the band meets its tails: new, inside the silhouette. */
const KNOT = "M273,104.5 C276,102 281,101.5 284.5,103.5 C286.5,107 286.5,114 284.5,117 C281,119.5 276,119 273,116.5 C271.8,112.5 271.8,108.5 273,104.5 Z";
const KNOT_CREASE = "M276.5,105 C279,109 279,113 276.5,117.5 C280.5,113.5 280.5,108.5 276.5,105 Z";
/* A fold along the upper tail, and the band's lower hem turned under. */
const TAIL_FOLD = "M276,108.5 C268,100.5 258,94.5 244,88.5 C256,95.5 265,101.5 272,109.5 Z";

/* The five expressions (and the mark's own, for a picture). Each names
   today's face whose mouth it takes, what the eye does and how the brow
   moves: [dx, dy, degrees about the brow's pivot]. */
export const EXPRESSIONS = {
  grin:      { name: "Grin", today: "grin", eye: { kind: "open", top: [0.06, 0.06], low: 0.3 }, brow: [0, -1, 0] },
  focused:   { name: "Focused", today: "determined", eye: { kind: "open", top: [0.12, 0.3], low: 0.16, pupil: [1.2, 0.4] }, brow: [0, 0.5, 4.5] },
  surprised: { name: "Surprised", today: "surprised", eye: { kind: "round" }, brow: [0, -6, -5] },
  proud:     { name: "Proud", today: "proud", eye: { kind: "happy" }, brow: [0, -4.5, -3] },
  tired:     { name: "Tired", today: "tired", eye: { kind: "open", top: [0.4, 0.46], low: 0.04, pupil: [0, 1] }, brow: [0, 0.5, -6] },
  original:  { name: "The mark's own", today: "original", eye: { kind: "open", top: [0.14, 0.14], low: 0.14 }, brow: [0, 0, 0] },
};
export const EXPRESSION_IDS = ["grin", "focused", "surprised", "proud", "tired"];

const almond = (w, ht, hb) => {
  const xl = -w / 2, xr = w / 2, kt = ht / 0.75, kb = hb / 0.75;
  return `M${r2(xl)},0 C${r2(xl + w * 0.22)},${r2(-kt)} ${r2(xr - w * 0.22)},${r2(-kt)} ${r2(xr)},0 C${r2(xr - w * 0.22)},${r2(kb)} ${r2(xl + w * 0.22)},${r2(kb)} ${r2(xl)},0 Z`;
};

/* One eye. spec: cx, cy, w, ht, hb, r (pupil), tilt, lid (its rest).
   st: an expression's eye. ground: the tone around it, which the lids
   are made of. blink: 0 open to 1 shut (the lid's motion). */
export function eye(spec, st, { ground = "var(--vb-ink)", tier = 2, blink = 0 } = {}) {
  const { cx, cy, w, ht, hb, r } = spec;
  const [pH, pB, pL] = tones("paper");
  const pupilFill = "var(--vb-ink-lo)";
  let s = "";
  if (st.kind === "happy") {
    // shut in a happy curve: a paper crescent bowed up
    s = `<path d="M${r2(-w / 2)},${r2(hb * 0.2)} Q0,${r2(-ht * 2.1)} ${r2(w / 2)},${r2(hb * 0.05)} Q0,${r2(-ht * 0.85)} ${r2(-w / 2)},${r2(hb * 0.2)} Z" fill="${pB}"/>`;
  } else {
    const round = st.kind === "round";
    const RX = round ? w * 0.4 : w / 2, RY = round ? (ht + hb) * 0.78 : 0;
    const outline = round ? ell(0, -0.6, RX, RY) : almond(w, ht, hb);
    const top = round ? -0.6 - RY : -ht, bot = round ? -0.6 + RY : hb, span = bot - top;
    const lid0 = round ? 0 : (spec.lid || 0);
    let yl = top + (lid0 + (st.top ? st.top[0] : 0)) * span, yr = top + (lid0 + (st.top ? st.top[1] : 0)) * span;
    yl += blink * (bot + 1 - yl); yr += blink * (bot + 1 - yr);
    const low = round ? 0 : st.low || 0;
    const [dx, dy] = st.pupil || [0, 0];
    const pr = round ? r * 0.78 : r;
    const px = round ? 0.6 : w * 0.17 + dx, py = round ? -0.6 : (hb - ht) * 0.25 + 0.2 + dy;
    const id = uid("e");
    s += `<clipPath id="${id}"><path d="${outline}"/></clipPath><g clip-path="url(#${id})">`
      + `<path d="${outline}" fill="${pB}"/>`
      + `<circle cx="${r2(px)}" cy="${r2(py)}" r="${r2(pr)}" fill="${pupilFill}"/>`
      + (tier >= 2 ? `<circle cx="${r2(px - pr * 0.36)}" cy="${r2(py - pr * 0.4)}" r="${r2(pr * 0.34)}" fill="${pH}"/>` : "")
      // the lid's shadow on the eye, then the lids themselves
      + (tier >= 1 && blink < 0.95 ? `<path d="M${r2(-w)},${r2(yl)} L${r2(w)},${r2(yr)} L${r2(w)},${r2(yr + 1.5)} L${r2(-w)},${r2(yl + 1.5)} Z" fill="${pL}"/>` : "")
      + `<path data-move="lid" d="M${r2(-w)},-30 L${r2(w)},-30 L${r2(w)},${r2(yr)} L${r2(-w)},${r2(yl)} Z" fill="${ground}"/>`
      + (low > 0 ? `<path d="M${r2(-w)},30 L${r2(-w)},${r2(bot)} Q0,${r2(bot - 2 * low * span)} ${r2(w)},${r2(bot)} L${r2(w)},30 Z" fill="${ground}"/>` : "")
      + `</g>`;
  }
  return `<g transform="translate(${cx} ${cy}) rotate(${spec.tilt || 0})">${s}</g>`;
}

const tierFor = (size) => (size < 48 ? 0 : size < 96 ? 1 : 2);
const FRAME = { head: { cx: 338, cy: 158, r: 88 }, whole: { cx: 256, cy: 256, r: 240 } };

/* The bandana: tails behind, then the band, its fold line and the knot.
   tail: the tails' turn about the knot, in degrees (the motion). */
function bandana(band, tier, { tail = 0, keyline = false } = {}) {
  const color = (BANDANAS.find((b) => b.id === band) || {}).color;
  const mat = color ? bandTones(color) : "ink";
  const [, , bL] = tones(mat);
  const edge = keyline && color
    ? `<g fill="none" stroke="var(--vb-ink)" stroke-width="5" stroke-linejoin="round"><path d="${BAND}"/><path d="${KNOT}"/><g transform="rotate(${tail} 281 112)"><path d="${TAIL_UP}"/><path d="${TAIL_LO}"/></g></g>`
    : "";
  const tails = `<g data-move="tails" transform="rotate(${tail} 281 112)">`
    + shape(TAIL_UP, mat, { tier, lo: [0, 4], hi: [2, 2] })
    + (tier >= 1 ? `<path d="${TAIL_FOLD}" fill="${bL}"/>` : "")
    + shape(TAIL_LO, mat, { tier, lo: [2, 4], hi: [1.5, 1.5] }) + `</g>`;
  const line = color ? "var(--vb-paper)" : "var(--vb-paper)";
  return edge + tails
    + shape(BAND, mat, { tier, lo: [0, 5], hi: [0, 2.5] })
    + `<path d="${BAND_LINE}" fill="${line}"/>`
    + (tier >= 1 ? shape(KNOT, mat, { tier, lo: [2, 2.5] }) + `<path d="${KNOT_CREASE}" fill="${bL}"/>` : "");
}

function mouthParts(todayFace, tier, { at = null } = {}) {
  const parts = faceParts(todayFace).filter(([id]) => ["smile", "lip", "mouth", "teeth"].includes(id));
  let s = "";
  for (const [id, cls, d] of parts) {
    if (cls === "paper") s += shape(d, "paper", { tier, lo: [0, 2.4] });
    else s += `<path d="${d}" fill="var(--vb-ink)"/>`;
    // the grin's tongue: the ink's own hi tone, inside the open mouth
    if (id === "mouth" && todayFace === "grin" && tier >= 1) s += inside(d, `<path d="${ell(381, 213, 13, 6.5)}" fill="var(--vb-ink-hi)"/>`);
    if (id === "mouth" && todayFace === "surprised" && tier >= 1) s += inside(d, `<path d="${ell(377.5, 214, 7, 5)}" fill="var(--vb-ink-hi)"/>`);
  }
  return at ? `<g transform="${at}">${s}</g>` : s;
}

/* The gorilla. o: cut ("whole" or "head"), expr, band, size, disc (a
   picture's disc; default for the head), tier (default by size), blink,
   tail, label. Returns an <svg>. */
export function gorilla(o = {}) {
  const cut = o.cut || "whole", size = o.size || 128;
  const tier = o.tier ?? tierFor(size);
  const ex = EXPRESSIONS[o.expr || "grin"] || EXPRESSIONS.grin;
  const disc = o.disc ?? cut === "head";
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
  if (tier === 0) {
    // today's mark, flat
    const svg = markSvg({ cut, face: ex.today, band: o.band || "own", size, disc, ink: "var(--vb-flat-ink)", paper: disc ? "var(--vb-disc)" : "var(--vb-flat-paper)" });
    return svg;
  }
  const body = gorillaBody({ ...o, cut, tier, ex });
  const fr = FRAME[cut];
  const vb = !disc && cut === "whole" ? "92 56 328 400" : `${fr.cx - fr.r} ${fr.cy - fr.r} ${fr.r * 2} ${fr.r * 2}`;
  const [, , vw, vh] = vb.split(" ").map(Number);
  const w = Math.round(size * vw / vh);
  let inner = body;
  if (disc) {
    const id = uid("d");
    inner = `<clipPath id="${id}"><circle cx="${fr.cx}" cy="${fr.cy}" r="${fr.r}"/></clipPath><g clip-path="url(#${id})"><rect x="${fr.cx - fr.r}" y="${fr.cy - fr.r}" width="${fr.r * 2}" height="${fr.r * 2}" fill="var(--vb-disc)"/>${body}</g>`;
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${w}" height="${size}" ${a11y}>${inner}</svg>`;
}

/* The gorilla's drawing alone, in the mark's 512 box, for a scene. */
export function gorillaBody(o = {}) {
  const cut = o.cut || "whole", tier = o.tier ?? 2;
  const ex = o.ex || EXPRESSIONS[o.expr || "grin"] || EXPRESSIONS.grin;
  const [iH, iB, iL] = tones("ink");
  let s = shape(BODY, "ink", { tier, lo: [10, 8], hi: [4.5, 4.5] });
  // what the body has cast on it: the bandana, the jaw, the keyboard
  s += cast(BAND, BODY, iL, 3, 7);
  s += cast(MUZZLE, BODY, iL, 6, 12);
  if (cut === "whole") s += cast(KEYBOARD, BODY, iL, 10, 11);
  // the brow ridge's shadow over the eye socket
  if (tier >= 1) s += cast(BROW, BODY, iL, 1, 4);
  s += shape(EAR, "paper", { tier, lo: [2, 2] });
  s += bandana(o.band || "own", tier, { tail: o.tail || 0 });
  // the face
  s += shape(CHEEK, "paper", { tier, lo: [0, 2] });
  s += shape(MUZZLE, "paper", { tier, lo: [7, 8], hi: [3, 3] });
  s += `<path d="${NOSE}" fill="${iB}"/>` + NOSTRILS.map((d) => `<path d="${d}" fill="${iB}"/>`).join("") + `<path d="${CREASE}" fill="${iB}"/>`;
  if (tier >= 2) s += `<path d="${ell(367.6, 166, 1.3, 4.5)}" fill="${iH}" transform="rotate(-18 367.6 166)"/>`;
  s += mouthParts(ex.today, tier);
  // the eye, then the brow over it
  s += eye({ cx: 389.2, cy: 155.4, w: 17, ht: 5.4, hb: 4.2, r: 3.1, tilt: -12 }, ex.eye, { ground: iB, tier, blink: o.blink || 0 });
  const [bx, by, ba] = ex.brow;
  s += `<g data-move="brow" transform="translate(${bx} ${by}) rotate(${ba} 366 143)">` + shape(BROW, "paper", { tier, lo: [1.5, 2.5], hi: [1.2, 1.2] }) + `</g>`;
  if (cut === "whole") {
    s += shape(KEYBOARD, "paper", { tier, lo: [7, 7], hi: [3, 3] });
    s += shape(KEYS_INK, "ink", { tier, hi: [1.5, 1.5] });
    s += MARK_KEYS.map(([x, y, w, h]) => shape(rect(x, y, w, h, 3), "ink", { tier, hi: [1.4, 1.4] })).join("");
  }
  return s;
}

/* ---- the orangutan with cheek pads --------------------------------- */
const OR = CHARACTER_ART["orangutan-pads"];
const OP = (list, id) => list.find((p) => p[0] === id)[2];
const O_HAIR = OP(OR.head, "body"), O_SKIN = OP(OR.head, "skin"), O_PAD = OP(OR.head, "flange");
const O_BROW = OP(OR.face, "brow"), O_MUZZLE = OP(OR.face, "muzzle"), O_NOSTRILS = [OP(OR.face, "nostril-left"), OP(OR.face, "nostril-right")];
const [NEAR, FAR] = OR.eyes;
const moveTo = ([x0, y0], [dx, dy, k]) => `translate(${r2(x0 + dx)} ${r2(y0 + dy)}) scale(${k}) translate(${-x0} ${-y0})`;
/* Hair strands: tapered shapes in the hair's lo tone, laid with the
   fall of the hair, never strokes. */
const strand = (x, y, len, ang, w = 3.2) => {
  const a = ang * Math.PI / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len;
  const nx = -Math.sin(a) * w, ny = Math.cos(a) * w;
  const mx = (x + ex) / 2 + nx * 0.6, my = (y + ey) / 2 + ny * 0.6;
  return `M${r2(x - nx / 2)},${r2(y - ny / 2)} Q${r2(mx + nx)},${r2(my + ny)} ${r2(ex)},${r2(ey)} Q${r2(mx - nx * 0.2)},${r2(my - ny * 0.2)} ${r2(x + nx / 2)},${r2(y + ny / 2)} Z`;
};
const STRANDS = [[300, 96, 26, 105], [318, 88, 30, 98], [286, 132, 34, 112], [282, 170, 36, 118], [290, 205, 34, 122], [262, 236, 40, 160], [218, 254, 40, 168], [356, 238, 30, 100], [384, 228, 22, 96], [404, 214, 18, 92], [300, 250, 40, 176]];

export function orangutanBody(o = {}) {
  const tier = o.tier ?? 2;
  const ex = o.ex || EXPRESSIONS[o.expr || "grin"] || EXPRESSIONS.grin;
  const warm = bandTones(WARM);
  const [, iB, iL] = tones("ink");
  let s = shape(O_HAIR, warm, { tier, lo: [10, 8], hi: [4.5, 4.5] });
  if (tier >= 1) s += inside(O_HAIR, STRANDS.map(([x, y, l, a]) => `<path d="${strand(x, y, l, a)}" fill="${warm[2]}"/>`).join(""));
  s += cast(BAND, O_HAIR, warm[2], 3, 7);
  s += shape(O_SKIN, "ink", { tier, lo: [7, 6], hi: [3.5, 3.5] });
  s += cast(BAND, O_SKIN, iL, 3, 7);
  s += shape(O_PAD, "paper", { tier, lo: [5, 3], hi: [2, 2] });
  s += bandana(o.band || "own", tier, { tail: o.tail || 0, keyline: true });
  s += shape(O_MUZZLE, "paper", { tier, lo: [6, 7], hi: [3, 3] });
  s += O_NOSTRILS.map((d) => `<path d="${d}" fill="${iB}"/>`).join("");
  s += mouthParts(ex.today, tier, { at: moveTo([376, 196], OR.mouthAt) });
  if (tier >= 1) s += cast(O_BROW, O_SKIN, iL, 1, 4);
  const e = ex.eye;
  const big = (sp, k) => ({ ...sp, w: sp.w * k, ht: sp.ht * k, hb: sp.hb * k, r: sp.r * k, lid: 0.08 });
  s += eye(big(NEAR, 1.12), e, { ground: iB, tier, blink: o.blink || 0 }) + eye(big(FAR, 1.15), e, { ground: iB, tier, blink: o.blink || 0 });
  const [bx, by, ba] = ex.brow;
  s += `<g data-move="brow" transform="translate(${bx * 0.9} ${by * 0.9}) rotate(${ba} 366 140)">` + shape(O_BROW, "paper", { tier, lo: [1.2, 2], hi: [1, 1] }) + `</g>`;
  return s;
}

export function orangutan(o = {}) {
  const size = o.size || 128;
  const tier = o.tier ?? tierFor(size);
  const ex = EXPRESSIONS[o.expr || "grin"] || EXPRESSIONS.grin;
  const a11y = o.label ? `role="img" aria-label="${o.label}"` : `aria-hidden="true"`;
  if (tier === 0) return markSvg({ cut: "head", who: "orangutan-pads", face: ex.today, band: o.band || "own", size, ink: "var(--vb-flat-ink)", paper: "var(--vb-disc)" });
  const { cx, cy, r } = FRAME.head;
  const id = uid("d");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${cx - r} ${cy - r} ${2 * r} ${2 * r}" width="${size}" height="${size}" ${a11y}>`
    + `<clipPath id="${id}"><circle cx="${cx}" cy="${cy}" r="${r}"/></clipPath><g clip-path="url(#${id})"><rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="var(--vb-disc)"/>${orangutanBody({ ...o, tier, ex })}</g></svg>`;
}

/* Today's drawings, for the comparison rows: the site's own markSvg. */
export const todayGorilla = (o = {}) => markSvg({ cut: o.cut || "whole", face: EXPRESSIONS[o.expr || "grin"].today, band: o.band || "own", size: o.size, disc: o.disc ?? (o.cut === "head"), ink: "var(--vb-flat-ink)", paper: (o.disc ?? o.cut === "head") ? "var(--vb-disc)" : "var(--vb-flat-paper)" });
export const todayOrangutan = (o = {}) => markSvg({ cut: "head", who: "orangutan-pads", face: EXPRESSIONS[o.expr || "grin"].today, band: o.band || "own", size: o.size, ink: "var(--vb-flat-ink)", paper: "var(--vb-disc)" });
