/* Two good eyes: the characters turned three-quarters toward us (the
   owner, 24 November 2026: "Can't we make the characters have two good
   eyes? I think right now the gorilla main character only has one real
   eye").

   Today's mark is a profile turned so far that the far eye hides behind
   the brow and the muzzle. Here the head turns toward us: the near eye
   large, the far eye a little smaller and narrower (foreshortened), one
   brow ridge over both, the nose and the grin turned to match, and the
   bandana in its place across the forehead, its knot and tails at the
   back of the head as before. The shoulders, the body and the keyboard
   are the mark's; only the head is new. Everything else follows the
   second pass (chars2.mjs): per-form shading, the same eye, the same
   expressions, the same tones. */

import { MARK_HEAD, MARK_BANDANA, MARK_KEYBOARD, MARK_KEYS, BANDANAS } from "../../lib/og/picture.js";
import { shape, inside, tones, uid, ell, rect, r2, cast } from "./shade.mjs";
import { bandTones, WARM } from "./tokens.mjs";
import { EXPRESSIONS, eye, form, rim, softShade, hollow, tierFor, wrap, KNOT, KNOT_CREASE, TAIL_FOLD } from "./chars2.mjs";

const P = (list, id) => list.find((p) => p[0] === id)[2];
const BODY = P(MARK_HEAD, "body"), EAR = P(MARK_HEAD, "ear");
const TAIL_UP = P(MARK_BANDANA, "tail-upper"), TAIL_LO = P(MARK_BANDANA, "tail-lower");
const KEYBOARD = MARK_KEYBOARD[0][2], KEYS_INK = MARK_KEYBOARD[1][2];

/* ---- the gorilla's head, three-quarters ---------------------------- */
export const HEAD = "M258,154 C258,120 274,92 298,75 C312,65 326,59 340,58 C356,58 372,66 386,80 C400,94 410,112 414,132 C418,150 420,170 420,190 C421,210 415,226 401,236 C389,244 373,248 356,247 L320,244 C290,236 266,206 260,176 C258,168 258,160 258,154 Z";
const HEAD_F = "M260,156 C260,124 278,100 302,88 C316,81 330,78 344,79 C360,80 376,88 389,100 C402,112 410,126 413,140 C417,156 419,172 419,190 C420,208 414,224 401,234 C389,242 373,246 356,245 L320,242 C290,234 268,206 262,178 C260,170 260,162 260,156 Z";
const CREST = "M300,86 C308,74 322,64 338,62 C348,61 356,64 362,68 C350,68 338,71 326,77 C316,82 307,86 300,86 Z";
export const BROW = "M316,146 C314,132 326,122 342,122 C354,122 364,127 371,132 C378,126 389,122 400,124 C410,126 415,133 414,141 L409,138 L405,141 L401,139 L397,142 L392,139 L386,141 C380,138 376,138 371,140 C366,138 361,138 356,140 L350,138 L345,141 L340,138 L334,141 C327,140 320,142 316,146 Z";
const CHEEK = "M316,162 C325,157 337,156 349,158 C340,160 331,163 321,168 Z";
export const MUZZLE = "M332,188 C330,170 344,158 362,156 C374,155 388,155 400,157 C412,160 419,172 418,188 C418,212 404,234 378,238 C354,240 336,224 332,204 Z";
const NOSE = ["M362,158 C356,166 357,176 364,182 L368,182 C362,176 361,167 366,159 Z", "M366,160 C374,154 390,154 398,160 L396,162.4 C389,157.4 375,157.4 368,162.4 Z"];
const NOSTRILS = [[376, 175, 5.6, 3.6, 18], [393.5, 174.5, 4.6, 3.4, -14]];
const BAND = "M268,107 C300,95 350,88 392,93 C402,94 410,98 416,104 L418,118 C404,112 384,108 352,108 C320,109 296,114 272,122 Z";
const BAND_LINE = "M302,102 C330,96.5 360,95 390,97.5 L397,104.5 C372,101 340,102 312,106 Z";
export const NEAR = { cx: 343.5, cy: 151, w: 19, ht: 6, hb: 4.8, r: 3.7, tilt: -3 };
export const FAR = { cx: 397, cy: 150, w: 14.6, ht: 5.6, hb: 4.6, r: 3.3, tilt: 5 };
const BROW_PIVOT = [365, 132];

/* The mouths, drawn for the turned face: ink shapes, the teeth a paper
   band, the lower lip its own crescent. */
const LIP = "M360,232 C370,235.5 386,235.5 396,231 C390,238 370,239 360,232 Z";
const MOUTHS = {
  get determined() { return this.default; },
  // the default: the original's closed smile, turned, with its hook at
  // the back of the mouth, a thin band of teeth and the lower lip
  default: { ink: "M336,186 C337,181 340,177 345,175 L348,177.4 C345.6,179.6 345,182.6 346,185.4 C356,196 372,201 388,200 C398,199 406,195 412,190 L414,195 C408,204 396,210 384,211 C366,212 350,205 342,194 C340,190.6 338,188 336,186 Z",
    teeth: "M350,190 C360,197 374,202.4 388,202 C398,201.6 405,198 410.4,193.6 L411.4,196.4 C405,201.8 398,205.4 388,206 C372,206.6 358,200 350,192.4 Z", lip: "M364,216 C374,219 390,218.6 400,214 C394,221 374,222.6 364,216 Z" },
  grin: { ink: "M337,193 C356,204 394,206 413,189 C411,214 395,231 376,231 C355,231 341,214 337,193 Z", teeth: "M345,200.5 C362,208 392,209 407,197.5 C406,203 403,207 399,209.5 C385,214 362,214 350,208.5 C347.6,206 346,203.6 345,200.5 Z", tongue: [377, 225, 13, 6.5] },
  focused: { ink: "M346,206 C362,209.5 392,209.5 408,203.5 L408.6,208.2 C392,213.6 362,213.6 345.6,210.4 Z", lip: true },
  surprised: { ink: "M366,213 C366,202 371,196 377,196 C383,196 388,202 388,213 C388,224 383,229 377,229 C371,229 366,224 366,213 Z", tongue: [377, 225, 7, 4.5] },
  proud: { ink: "M340,197 C356,210 392,212 411,195 L413,199.4 C394,219 356,218 338.4,201.4 Z", lip: true },
  tired: { ink: "M349,213 C361,205.6 392,204 408,211 L406.8,215.2 C392,209.4 362,210.4 350.4,217.6 Z" },
  original: { ink: "M340,197 C356,208 392,210 411,195 L413,199.4 C394,216 356,215 338.4,201.4 Z", lip: true },
};
function mouth(expr, tier, at = "") {
  const m = MOUTHS[expr] || MOUTHS.default, ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)";
  let s = `<path d="${m.ink}" fill="${ink}"/>`;
  if (m.tongue && tier >= 1) s += inside(m.ink, `<path d="${ell(...m.tongue)}" fill="var(--vb-ink-hi)"/>`);
  if (m.teeth) s += form(m.teeth, "paper", tier, { flat: "var(--vb-flat-paper)", lo: { W: 2.6, power: 0.8 } });
  if (m.lip || expr === "grin") s += `<path d="${typeof m.lip === "string" ? m.lip : LIP}" fill="${ink}"/>`;
  return at ? `<g transform="${at}">${s}</g>` : s;
}

function bandana(band, tier, clipTo, { tail = 0, keyline = false } = {}) {
  const color = (BANDANAS.find((b) => b.id === band) || {}).color;
  const mat = color ? bandTones(color) : "ink";
  const [, , bL] = tones(mat);
  const flat = color || "var(--vb-flat-ink)";
  const T = "translate(-7 1)";
  const edge = keyline && color ? `<g fill="none" stroke="var(--vb-ink)" stroke-width="5" stroke-linejoin="round" transform="${T}"><path d="${KNOT}"/><g transform="rotate(${tail} 281 112)"><path d="${TAIL_UP}"/><path d="${TAIL_LO}"/></g></g>` + inside(clipTo, `<path d="${BAND}" fill="none" stroke="var(--vb-ink)" stroke-width="5"/>`) : "";
  return edge + `<g transform="${T}"><g data-move="tails" transform="rotate(${tail} 281 112)">`
    + form(TAIL_UP, mat, tier, { flat, lo: { W: 5, power: 1 }, hi: 2.4, extra: `<path d="${TAIL_FOLD}" fill="${bL}"/>` })
    + form(TAIL_LO, mat, tier, { flat, lo: { W: 5, power: 1 }, hi: 2 }) + `</g></g>`
    + inside(clipTo, form(BAND, mat, tier, { flat, lo: { W: 6, power: 1.1 }, hi: { W: 2.6, power: 1.2 } }) + `<path d="${BAND_LINE}" fill="${tier ? "var(--vb-paper)" : "var(--vb-flat-paper)"}"/>`)
    + `<g transform="${T}">${tier >= 1 ? form(KNOT, mat, tier, { lo: 3, hi: 1.5 }) + `<path d="${KNOT_CREASE}" fill="${bL}"/>` : `<path d="${KNOT}" fill="${flat}"/>`}</g>`;
}

const browT = (ex, k = 1) => `translate(${ex.brow[0]} ${ex.brow[1] * k}) rotate(${ex.brow[2] * 0.4} ${BROW_PIVOT[0]} ${BROW_PIVOT[1]})`;
const scaleAt = ([x, y], k) => `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`;

/* Both eyes under one brow: the hollow under the ridge, the eyes, the
   ridge. g: "ink" or "paper" ground. */
function eyesAndBrow(ex, tier, o) {
  const ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)", paper = tier ? "var(--vb-paper)" : "var(--vb-flat-paper)";
  const ground = o.ground === "paper" ? paper : ink;
  const near = o.near || NEAR, far = o.far || FAR;
  let s = "";
  if (tier >= 1 && o.ground !== "paper" && ex.eye.kind !== "happy") s += inside(o.clip, hollow(near.cx, near.cy - 1.5, near.w * 0.95, near.ht * 2.1, near.tilt) + hollow(far.cx, far.cy - 1.5, far.w * 0.95, far.ht * 2.1, far.tilt));
  if (tier >= 2 && o.ground !== "paper") s += softShade(o.clip, ell(368, 140, 58, 10), 136, 152, 0.8);
  s += eye(near, ex.eye, { ground, groundKind: o.ground || "ink", tier, blink: o.blink || 0 }).svg;
  s += eye(far, ex.eye, { ground, groundKind: o.ground || "ink", tier, blink: o.blink || 0 }).svg;
  const browD = o.brow || BROW;
  s += `<g data-move="brow" transform="${browT(ex)} ${o.browAt || ""}">` + form(browD, "paper", tier, { flat: paper, lo: { W: 4, power: 1 }, hi: { W: 3, power: 1.2 } }) + `</g>`;
  return s;
}

/* The gorilla, turned. cut "head" or "whole". */
export function gorillaBody(o = {}) {
  const cut = o.cut || "head", tier = o.tier ?? 2;
  const ex = EXPRESSIONS[o.expr || "default"] || EXPRESSIONS.default;
  const ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)", paper = tier ? "var(--vb-paper)" : "var(--vb-flat-paper)";
  const iL = "var(--vb-ink-lo)";
  let s = o.noBody ? "" : form(BODY, "ink", tier, { flat: ink, lo: { W: 15, power: 1.15 }, hi: { W: 6, power: 1.4 } });
  if (cut === "whole" && tier >= 1) s += cast(KEYBOARD, BODY, iL, 10, 11);
  s += form(HEAD, "ink", tier, { flat: ink, lo: { W: 14, power: 1.15 }, hi: { W: 6, power: 1.4 }, extra: tier >= 2 ? `<path d="${CREST}" fill="var(--vb-ink-hi)"/>` : "" });
  if (tier >= 2) s += rim(HEAD, 338, 156, 96, [250, 40, 430, 150]);
  if (tier >= 1) s += (o.noBody ? "" : cast(MUZZLE, BODY, iL, 4, 12)) + cast(BAND, HEAD, iL, 3, 7);
  s += `<g transform="translate(-16 12)">${form(EAR, "paper", tier, { flat: paper, lo: 2.2 })}</g>`;
  s += bandana(o.band || "own", tier, HEAD, { tail: o.tail || 0 });
  s += form(CHEEK, "paper", tier, { flat: paper, lo: 2 });
  s += form(MUZZLE, "paper", tier, { flat: paper, lo: { W: 11, power: 1.1 }, hi: { W: 3.4, power: 1.3 } });
  s += NOSE.map((d) => `<path d="${d}" fill="${ink}"/>`).join("") + NOSTRILS.map(([x, y, a, b, t]) => `<path d="${ell(x, y, a, b)}" transform="rotate(${t} ${x} ${y})" fill="${ink}"/>`).join("");
  if (tier >= 2) s += `<path d="${ell(372, 160.5, 4.5, 1.2)}" fill="var(--vb-ink-hi)"/>`;
  s += mouth(o.expr || "default", tier);
  s += eyesAndBrow(ex, tier, { clip: HEAD, blink: o.blink });
  if (cut === "whole") {
    s += tier ? shape(KEYBOARD, "paper", { tier, lo: [7, 7], hi: [3, 3] }) + shape(KEYS_INK, "ink", { tier, hi: [1.5, 1.5] }) + MARK_KEYS.map(([x, y, w, h]) => shape(rect(x, y, w, h, 3), "ink", { tier, hi: [1.4, 1.4] })).join("")
      : `<path d="${KEYBOARD}" fill="${paper}"/><path d="${KEYS_INK}" fill="${ink}"/>` + MARK_KEYS.map(([x, y, w, h]) => `<path d="${rect(x, y, w, h, 3)}" fill="${ink}"/>`).join("");
  }
  return s;
}

/* ---- the other five, turned ---------------------------------------- */
const SHOULDERS = "M120,334 V262 C170,252 222,240 262,214 L302,238 C330,252 380,254 400,240 C414,268 420,300 422,334 Z";
const CHIMP = "M262,160 C262,118 290,88 330,82 C370,78 404,96 416,128 C424,150 424,176 420,196 C414,222 398,240 372,246 C340,250 300,240 280,218 C266,202 262,182 262,160 Z";
const CHIMP_MASK = "M320,154 C320,142 334,136 350,138 C360,139 368,142 372,145 C377,141 388,138 400,139 C414,141 420,152 418,166 C428,186 422,216 402,232 C384,244 356,242 338,228 C322,214 318,194 322,178 C316,170 316,162 320,154 Z";
const OR_FACE = "M322,132 C336,118 398,116 412,132 C422,148 422,178 416,198 C410,224 394,240 372,242 C348,242 332,226 326,206 C320,184 314,150 322,132 Z";
const OR_MUZZLE = "M342,198 C342,182 356,172 372,171 C388,170 402,174 408,186 C414,200 410,218 398,228 C386,236 364,236 352,226 C346,220 342,208 342,198 Z";
const OR_BROW = "M330,140 C338,131 352,129 364,133 C372,130 386,129 398,131 C406,133 410,137 410,141 C398,138 386,138 372,141 C360,138 344,138 330,143 Z";
const PAD_NEAR = "M330,116 C298,120 280,154 284,186 C288,214 306,236 330,244 C320,222 314,198 316,172 C318,150 322,132 330,116 Z";
const PAD_FAR = "M408,118 C430,126 440,156 436,186 C432,208 422,224 410,230 C418,210 422,188 420,166 C418,146 414,132 408,118 Z";
/* The orangutan's hair, turned: a mane of tapered locks around the face. */
function mane() {
  const pts = [], N = 44, cx = 340, cy = 176;
  for (let i = 0; i < N; i++) {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a);
    const r = 80 + (s > -0.2 ? (i % 2 ? 15 : 0) : (i % 2 ? 6 : 0)) + (c < 0 ? 8 : 0);
    pts.push([cx + c * r * 1.02, cy + s * r * (s < 0 ? 0.92 : 1.02)]);
  }
  return "M" + pts.map(([x, y]) => `${r2(x)},${r2(y)}`).join(" L") + " Z";
}
const MANE = mane();
const OR_TOP = "M316,92 C315,82 318,74 324,70 C326,76 328,79 331,81 C332,75 336,70 343,68 C341,74 341,79 343,84 C347,81 351,80 356,81 C350,84 348,88 348,92 Z";

export function characterBody(who, o = {}) {
  if (who === "gorilla") return gorillaBody({ ...o, cut: "head" });
  const tier = o.tier ?? 2;
  const ex = EXPRESSIONS[o.expr || "default"] || EXPRESSIONS.default;
  const ink = tier ? "var(--vb-ink)" : "var(--vb-flat-ink)", paper = tier ? "var(--vb-paper)" : "var(--vb-flat-paper)";
  const iL = "var(--vb-ink-lo)", warm = bandTones(WARM);
  const isOr = who.startsWith("orangutan"), isCh = who === "chimpanzee", isF = who.startsWith("female");
  const hairMat = isOr ? warm : "ink", hairFlat = isOr ? WARM : ink;
  let s = "";
  if (isOr) {
    s += form(MANE, warm, tier, { flat: WARM, lo: { W: 16, power: 1.1 }, hi: { W: 6, power: 1.3 } }) + form(OR_TOP, warm, tier, { flat: WARM, lo: 3, hi: 1.6 });
    if (tier >= 2) s += rim(MANE, 340, 176, 104, [220, 60, 440, 200]);
    if (who === "orangutan-pads") s += form(PAD_FAR, "pad", tier, { flat: "#E7C197", lo: 5, hi: 3 }) + form(PAD_NEAR, "pad", tier, { flat: "#E7C197", lo: { W: 7, power: 1 }, hi: { W: 4, power: 1.1 } });
    s += form(OR_FACE, "ink", tier, { flat: ink, lo: { W: 9, power: 1.1 }, hi: { W: 4, power: 1.3 } });
    s += bandana(o.band || "own", tier, MANE, { tail: o.tail || 0, keyline: true });
    s += form(OR_MUZZLE, "paper", tier, { flat: paper, lo: { W: 9, power: 1.1 }, hi: { W: 3, power: 1.3 } });
    s += [[369, 184, 3.4, 2], [384, 183.5, 3, 1.9]].map(([x, y, a, b]) => `<path d="${ell(x, y, a, b)}" fill="${ink}"/>`).join("");
    s += mouth(o.expr || "default", tier, `translate(376 200) scale(.8) translate(-372 -196)`);
    s += eyesAndBrow(ex, tier, { clip: OR_FACE, brow: OR_BROW, near: { ...NEAR, cx: 347, cy: 152, w: 18 }, far: { ...FAR, cx: 395, cy: 151.5, w: 13.6 }, blink: o.blink });
    return s;
  }
  // gorillas and the chimpanzee: shoulders, the head, the ears
  s += form(SHOULDERS, "ink", tier, { flat: ink, lo: { W: 14, power: 1.1 }, hi: { W: 6, power: 1.4 } });
  const head = isCh ? CHIMP : HEAD_F;
  if (isCh) s += form(ell(424, 150, 14, 19), "ink", tier, { flat: ink, lo: 4 }) + form(ell(425, 150, 8, 12), "paper", tier, { flat: paper, lo: 3 });
  s += form(head, "ink", tier, { flat: ink, lo: { W: 14, power: 1.15 }, hi: { W: 6, power: 1.4 } });
  if (tier >= 2) s += rim(head, 338, 160, 96, [250, 40, 430, 150]);
  if (tier >= 1) s += cast(BAND, head, iL, 3, 7);
  if (who === "female-tuft") s += form(OR_TOP, "ink", tier, { flat: ink, lo: 3, hi: 1.6 });
  if (isCh) s += form(ell(278, 158, 22, 26), "ink", tier, { flat: ink, lo: 5, hi: 3 }) + form(ell(279, 158, 14, 18), "paper", tier, { flat: paper, lo: 4 }) + `<path d="M286,150 C280,146 272,150 272,158 C272,166 278,170 284,168 C278,164 277,154 286,150 Z" fill="${ink}"/>`;
  else s += `<g transform="translate(-16 14)">${form(EAR, "paper", tier, { flat: paper, lo: 2.2 })}</g>`;
  s += bandana(o.band || "own", tier, head, { tail: o.tail || 0 });
  if (isCh) {
    s += form(CHIMP_MASK, "paper", tier, { flat: paper, lo: { W: 10, power: 1.1 }, hi: { W: 3, power: 1.3 } });
    s += [[380, 183, 2.6, 1.9], [393, 182.5, 2.4, 1.8]].map(([x, y, a, b]) => `<path d="${ell(x, y, a, b)}" fill="${ink}"/>`).join("");
    s += mouth(o.expr || "default", tier, "translate(0 3)");
    s += eyesAndBrow(ex, tier, { clip: head, ground: "paper", brow: BROW, browAt: "translate(0 -9)", near: { ...NEAR, cx: 345, cy: 154, w: 16.5, ht: 5.4, hb: 4.4, r: 3.2 }, far: { ...FAR, cx: 396, cy: 153, w: 12.6, ht: 5, hb: 4.2, r: 2.9 }, blink: o.blink });
    return s;
  }
  const k = isF ? 0.93 : 1;
  s += `<g transform="${scaleAt([376, 200], k)}">` + form(CHEEK, "paper", tier, { flat: paper, lo: 2 }) + form(MUZZLE, "paper", tier, { flat: paper, lo: { W: 11, power: 1.1 }, hi: { W: 3.4, power: 1.3 } })
    + NOSE.map((d) => `<path d="${d}" fill="${ink}"/>`).join("") + NOSTRILS.map(([x, y, a, b, t]) => `<path d="${ell(x, y, a, b)}" transform="rotate(${t} ${x} ${y})" fill="${ink}"/>`).join("") + mouth(o.expr || "default", tier) + `</g>`;
  s += eyesAndBrow(ex, tier, { clip: head, browAt: scaleAt([366, 134], 0.93), near: { ...NEAR, cy: 152 }, far: { ...FAR, cy: 151 }, blink: o.blink });
  return s;
}

export const FRAME3 = { cx: 348, cy: 160, r: 92 };
export function gorilla(o = {}) {
  const cut = o.cut || "head", size = o.size || 128, tier = o.tier ?? tierFor(size);
  return wrap(gorillaBody({ ...o, cut, tier }), { cut, disc: o.disc ?? cut === "head", size, label: o.label, tier, frame: FRAME3 });
}
export function character(who, o = {}) {
  const size = o.size || 128, tier = o.tier ?? tierFor(size);
  return wrap(characterBody(who, { ...o, tier }) + (o.items ? items(o.items, who) : ""), { cut: "head", disc: true, size, label: o.label, tier, frame: FRAME3 });
}

/* ---- items on two eyes --------------------------------------------- */
/* Glasses now sit on two real eyes: each lens is centered on its eye,
   the far lens narrower by the same foreshortening as the far eye, and
   the arm runs back to the ear. The catalog's eye anchors (one point
   per picture today) become two, the near eye's and the far eye's, with
   the far one's squeeze. */
export function items(list, who = "gorilla") {
  const near = who.startsWith("orangutan") ? { cx: 347, cy: 152 } : NEAR, far = who.startsWith("orangutan") ? { cx: 395, cy: 151.5 } : FAR;
  const steel = ["#E3E6E8", "#AEB6BB", "#6E777C"], brass = ["#F2D374", "#CFA032", "#957019"], olive = ["#A3AC5E", "#6E7D2C", "#4C5720"];
  let s = "";
  for (const it of list) {
    if (it === "aviators") {
      const lens = (cx, cy, kx) => `M${r2(cx - 12 * kx)},${r2(cy - 7)} C${r2(cx - 4 * kx)},${r2(cy - 9)} ${r2(cx + 8 * kx)},${r2(cy - 9)} ${r2(cx + 12 * kx)},${r2(cy - 6)} C${r2(cx + 13 * kx)},${r2(cy + 2)} ${r2(cx + 6 * kx)},${r2(cy + 11)} ${r2(cx - 2 * kx)},${r2(cy + 11)} C${r2(cx - 10 * kx)},${r2(cy + 11)} ${r2(cx - 14 * kx)},${r2(cy + 2)} ${r2(cx - 12 * kx)},${r2(cy - 7)} Z`;
      const L1 = lens(near.cx, near.cy + 1, 1), L2 = lens(far.cx, far.cy + 1, 0.72);
      s += `<path d="M${near.cx - 13},${near.cy - 4} L298,${near.cy - 6}" stroke="${brass[1]}" stroke-width="2.2" stroke-linecap="round"/>`
        + [L1, L2].map((d) => `<path d="${d}" fill="#24414E" fill-opacity=".72"/><path d="${d}" fill="none" stroke="${brass[1]}" stroke-width="2"/>`).join("")
        + `<path d="M${near.cx + 11},${near.cy - 5} Q${(near.cx + far.cx) / 2},${near.cy - 9} ${far.cx - 8},${far.cy - 5} M${near.cx + 12},${near.cy - 2} Q${(near.cx + far.cx) / 2},${near.cy - 4} ${far.cx - 8.6},${far.cy - 2}" stroke="${brass[1]}" stroke-width="1.6" fill="none"/>`
        + `<path d="M${near.cx - 8},${near.cy - 4} l5,-3 l2,2 l-5,3 z M${far.cx - 5},${far.cy - 4} l4,-2.4 l1.4,1.6 l-4,2.4 z" fill="#fff" fill-opacity=".55"/>`;
    }
    if (it === "round") {
      s += `<path d="M${near.cx - 11},${near.cy} L300,${near.cy - 4}" stroke="${steel[2]}" stroke-width="2" stroke-linecap="round"/>`
        + `<ellipse cx="${near.cx}" cy="${near.cy}" rx="11" ry="11" fill="#CFE3EA" fill-opacity=".22" stroke="${steel[1]}" stroke-width="2.2"/>`
        + `<ellipse cx="${far.cx}" cy="${far.cy}" rx="8.2" ry="10.4" fill="#CFE3EA" fill-opacity=".22" stroke="${steel[1]}" stroke-width="2"/>`
        + `<path d="M${near.cx + 11},${near.cy - 2} Q${(near.cx + far.cx) / 2},${near.cy - 7} ${far.cx - 8.2},${far.cy - 2}" stroke="${steel[1]}" stroke-width="1.8" fill="none"/>`
        + `<path d="M${near.cx - 6},${near.cy - 5} q3,-3 7,-3" stroke="#fff" stroke-opacity=".7" stroke-width="1.4" fill="none" stroke-linecap="round"/>`;
    }
    if (it === "cap") {
      const crown = "M286,104 C290,74 316,56 346,56 C376,57 400,72 410,100 C382,92 326,92 286,104 Z";
      s += shape(crown, olive, { lo: [3, 3], hi: [1.6, 1.6] }) + `<path d="M346,57 C346,72 347,84 348,94" stroke="${olive[2]}" stroke-width="1.4" fill="none"/>`
        + shape("M396,96 C414,95 432,99 444,108 C430,111 412,109 398,104 Z", olive, { lo: [0, 2], hi: [0, 1] })
        + `<path d="M287,101 C326,90 380,90 410,98 L411,103 C380,95 326,95 287,106 Z" fill="${olive[2]}"/>`
        + shape(ell(347, 76, 5.4, 5.4), brass, { lo: [1, 1], hi: [0.6, 0.6] });
    }
    if (it === "tags") {
      s += `<path d="M300,206 Q318,236 344,240" stroke="${steel[1]}" stroke-width="1.6" stroke-dasharray="1.6 1.4" fill="none"/>`
        + shape(rect(330, 232, 13, 19, 4), steel, { lo: [1.6, 1.6], hi: [1, 1] }) + shape(rect(339, 236, 13, 19, 4), steel, { lo: [1.6, 1.6], hi: [1, 1] })
        + `<path d="M342,241 h7 M342,244.5 h6 M342,248 h7" stroke="${steel[2]}" stroke-width=".9"/>`;
    }
  }
  return s;
}
export const ITEMS = [["aviators", "Aviators"], ["round", "Round field glasses"], ["cap", "Field cap"], ["tags", "Dog tags"]];
