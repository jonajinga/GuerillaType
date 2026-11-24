/* The gorilla's whole body as a rig, for stances and for motion: a
   torso, two short legs, the two-eyed head on a neck pivot, and two arms
   each turning at the shoulder and the elbow. Every joint is a group
   with its own pivot, so a stance is a list of angles and a motion is
   anime.js turning those groups (motion.mjs runs them).

   The body is turned three-quarters to the right like the head: the far
   arm is drawn behind the torso, the near arm in front. All of it keeps
   the shape language: no outlines, per-form shading, light upper left. */

import { shape, rect, ell, r2, uid, inside } from "./shade.mjs";
import { bandTones } from "./tokens.mjs";
import { form } from "./chars2.mjs";
import * as T from "./threeq.mjs";
import * as G from "./chars2.mjs";

const TORSO = "M168,214 C156,250 154,300 166,350 C178,392 220,406 262,406 C306,406 346,392 358,350 C370,300 364,246 348,214 C332,190 298,178 258,178 C220,178 184,190 168,214 Z";
const CHEST = "M206,226 C222,214 246,212 262,220 C252,238 234,250 212,252 C204,246 202,236 206,226 Z M274,220 C292,212 318,214 332,228 C334,240 330,250 320,254 C300,252 284,240 274,220 Z";
const LEG_L = "M196,378 C188,408 186,430 190,446 C192,452 200,454 214,454 H236 C240,450 240,440 238,430 C236,410 236,394 234,378 Z";
const LEG_R = "M292,378 C292,404 292,428 296,446 C298,452 306,454 320,454 H342 C346,450 346,440 344,430 C340,408 336,392 332,378 Z";
export const JOINTS = {
  shoulderN: [198, 226], elbowN: [198, 308],
  shoulderF: [330, 222], elbowF: [330, 302],
  neck: [292, 214], body: [262, 452],
};
/* An arm hanging straight down from its shoulder; the groups turn it. */
function arm(side, a, tier, prop = "") {
  const [sx, sy] = JOINTS["shoulder" + side], [ex, ey] = JOINTS["elbow" + side];
  const upper = `M${sx - 36},${sy - 4} C${sx - 38},${sy - 34} ${sx + 38},${sy - 34} ${sx + 36},${sy - 4} L${ex + 29},${ey} C${ex + 29},${ey + 16} ${ex - 29},${ey + 16} ${ex - 29},${ey} Z`;
  const fore = `M${ex - 29},${ey - 6} C${ex - 29},${ey - 26} ${ex + 29},${ey - 26} ${ex + 29},${ey - 6} L${ex + 24},${ey + 66} C${ex + 24},${ey + 80} ${ex - 24},${ey + 80} ${ex - 24},${ey + 66} Z`;
  const fist = ell(ex, ey + 86, 28, 25);
  const knuckles = [-13, -4, 5, 14].map((dx) => `<path d="${ell(ex + dx * 1.1, ey + 104, 6, 4.8)}" fill="var(--vb-ink-hi)" fill-opacity=".55"/>`).join("");
  const shade = side === "F" ? "var(--vb-ink-lo)" : "";
  return `<g data-joint="shoulder${side}" transform="rotate(${a[0]} ${sx} ${sy})">`
    + form(upper, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 12, power: 1 }, hi: { W: 6, power: 1.3 } })
    + `<g data-joint="elbow${side}" transform="rotate(${a[1]} ${ex} ${ey})">`
    + form(fore, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 11, power: 1 }, hi: { W: 5, power: 1.3 } })
    + form(fist, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 8, power: 1 }, hi: { W: 4, power: 1.3 } }) + (tier >= 2 ? knuckles : "")
    + (shade ? `<path d="${upper}" fill="${shade}" fill-opacity="0"/>` : "") + prop
    + `</g></g>`;
}

/* Things held, drawn at the fist of an arm hanging down (the elbow's
   frame), so they turn with it. */
const at = (side) => JOINTS["elbow" + side];
export const PROPS = {
  trophy: (side) => { const [x, y] = at(side); const b = ["#F2D374", "#CFA032", "#957019"]; return shape(rect(x - 9, y + 98, 18, 16, 2), ["#8E6A42", "#6C4F31", "#4A341E"], { lo: [2, 0] }) + shape(rect(x - 3, y + 114, 6, 12), b, { lo: [1.4, 0] }) + shape(`M${x - 30},${y + 176} H${x + 30} C${x + 30},${y + 146} ${x + 16},${y + 128} ${x},${y + 126} C${x - 16},${y + 128} ${x - 30},${y + 146} ${x - 30},${y + 176} Z`, b, { lo: [4, -2], hi: [2, 1] }) + `<path fill-rule="evenodd" d="${ell(x - 34, y + 160, 9, 11)} ${ell(x - 34, y + 160, 5, 7)}" fill="${b[1]}"/><path fill-rule="evenodd" d="${ell(x + 34, y + 160, 9, 11)} ${ell(x + 34, y + 160, 5, 7)}" fill="${b[1]}"/>`; },
  book: (side) => { const [x, y] = at(side); return shape(`M${x - 6},${y + 80} L${x + 64},${y + 70} L${x + 66},${y + 120} L${x - 4},${y + 128} Z`, bandTones("#7A3029"), { lo: [2, 2] }) + shape(`M${x - 2},${y + 78} L${x + 30},${y + 70} L${x + 31},${y + 118} L${x},${y + 124} Z`, "page", { lo: [1.6, 0] }) + shape(`M${x + 32},${y + 70} L${x + 62},${y + 66} L${x + 63},${y + 114} L${x + 33},${y + 118} Z`, "page", { lo: [1.6, 0] }) + [0, 1, 2, 3].map((i) => `<path d="M${x + 4},${y + 84 + i * 8} l22,-5 M${x + 37},${y + 78 + i * 8} l22,-3" stroke="var(--vb-text-line)" stroke-width="1.4"/>`).join(""); },
};

/* Stances: the angles of [shoulder, elbow] for the near and far arm,
   the head's nod, the body's lean, and what is held. */
export const STANCES = {
  typing: { name: "Typing", N: [-20, -34], F: [-12, -40], head: 6, lean: 2, desk: "keyboard" },
  cheering: { name: "Cheering", N: [152, -22], F: [-150, 24], head: -6, lean: -2 },
  waving: { name: "Waving", N: [4, 0], F: [-142, -28], head: 0, lean: 0 },
  trophy: { name: "Holding a trophy", N: [168, 4], F: [-16, -20], head: -4, lean: -1, propN: "trophy" },
  reading: { name: "Reading a book", N: [6, -30], F: [-10, 20], head: 14, lean: 2, chest: "book" },
  desk: { name: "At the desk", N: [-20, -36], F: [-12, -42], head: 8, lean: 3, desk: "desk" },
  rest: { name: "At rest", N: [4, -6], F: [-4, 6], head: 0, lean: 0 },
  shrug: { name: "A shrug", N: [42, -96], F: [-40, 96], head: 8, lean: 0, lift: -12 },
  stretch: { name: "Stretching", N: [176, 4], F: [-176, -4], head: -10, lean: -3 },
  bandana: { name: "Adjusting the bandana", N: [4, -6], F: [-150, -62], head: -4, lean: 0 },
};

const HEAD_AT = `translate(${JOINTS.neck[0] - 342 * 0.9} ${JOINTS.neck[1] - 236 * 0.9}) scale(.9)`;

/* The rig. s: a stance id or an object of angles. */
export function rigBody(s, o = {}) {
  const st = typeof s === "string" ? STANCES[s] : s;
  const tier = o.tier ?? 2;
  const lift = st.lift || 0;
  const [nx, ny] = JOINTS.neck, [bx, by] = JOINTS.body;
  let out = `<path d="${ell(266, 454, 96, 8)}" fill="var(--vb-shadow)"/>`;
  out += `<g data-joint="body" transform="rotate(${st.lean || 0} ${bx} ${by})">`;
  out += `<g data-joint="liftF" transform="translate(0 ${lift})">${arm("F", st.F, tier, st.propF ? PROPS[st.propF]("F") : "")}</g>`;
  out += form(LEG_L, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 10, power: 1 }, hi: { W: 4, power: 1.3 } }) + form(LEG_R, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 10, power: 1 }, hi: { W: 4, power: 1.3 } });
  out += form(TORSO, "ink", tier, { flat: "var(--vb-flat-ink)", lo: { W: 18, power: 1.1 }, hi: { W: 7, power: 1.3 }, extra: tier >= 2 ? `<path d="${CHEST}" fill="var(--vb-ink-hi)" fill-opacity=".55"/>` : "" });
  out += `<g data-joint="head" transform="rotate(${st.head || 0} ${nx} ${ny})"><g transform="${HEAD_AT}">${G.gorillaBody({ cut: "head", noBody: true, tier, expr: o.expr || "default", band: o.band || "own", tail: o.tail || 0, blink: o.blink })}</g></g>`;
  if (st.desk === "desk") out += deskFront();
  if (st.desk === "keyboard") out += lapKeyboard();
  if (st.chest === "book") out += chestBook();
  out += `<g data-joint="liftN" transform="translate(0 ${lift})">${arm("N", st.N, tier, st.propN ? PROPS[st.propN]("N") : "")}</g>`;
  out += `</g>`;
  return out;
}
export const rig = (s, o = {}) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${o.vb || "40 -60 440 530"}" width="${o.size || 220}" height="${Math.round((o.size || 220) * (o.vb ? o.vb.split(" ")[3] / o.vb.split(" ")[2] : 530 / 440))}" aria-hidden="true">${rigBody(s, o)}</svg>`;

/* A book held open at the chest. */
function chestBook() {
  return shape("M196,282 L268,292 L340,280 L344,346 L270,358 L198,348 Z", bandTones("#7A3029"), { lo: [2, 3] })
    + shape("M202,284 L268,294 L268,352 L204,342 Z", "page", { lo: [1.6, 0], hi: [0.8, 0.8] }) + shape("M270,294 L336,282 L338,340 L270,352 Z", "page", { lo: [2, 1] })
    + [0, 1, 2, 3, 4].map((i) => `<path d="M210,${296 + i * 9} L260,${303 + i * 9} M278,${303 + i * 9} L328,${294 + i * 9}" stroke="var(--vb-text-line)" stroke-width="1.6"/>`).join("");
}
/* A keyboard held out in front for typing, and the quarters desk. */
function lapKeyboard() {
  return shape("M196,352 L352,330 L364,356 L206,380 Z", "paper", { lo: [3, 4], hi: [1.4, 1.4] })
    + [0, 1, 2].map((r) => Array.from({ length: 8 }, (_, i) => { const x = 210 + i * 17 + r * 4, y = 352 - i * 2.4 + r * 8; return `<path d="M${r2(x)},${r2(y)} l13,-1.8 l1.6,6 l-13,1.8 z" fill="var(--vb-ink)"/>`; }).join("")).join("");
}
function deskFront() {
  return `<path d="M120,402 H420 V412 H120 Z" fill="var(--vb-shadow)"/>` + shape(rect(110, 352, 320, 14, 3), "wood", { lo: [1.5, 2.5], hi: [0.8, 1] })
    + shape(rect(120, 366, 300, 40, 2), "wood", { lo: [1.5, 3], hi: [0.8, 0.8] }) + shape(rect(240, 374, 60, 14, 2), "wood", { lo: [-1, -1], hi: [-0.6, -0.6] }) + shape(ell(270, 381, 2.6, 2.6), "brass", {})
    + shape(rect(128, 406, 12, 50, 2), "wood", { lo: [2, 0] }) + shape(rect(400, 406, 12, 50, 2), "wood", { lo: [2, 0] })
    + shape("M210,340 L334,334 L338,352 L206,356 Z", "paper", { lo: [2, 2], hi: [1, 1] })
    + Array.from({ length: 10 }, (_, i) => `<path d="${rect(214 + i * 12, 342 - i * 0.5, 9, 5, 1)}" fill="var(--vb-ink)"/>`).join("");
}

/* ---- motions of the whole body, for motion.mjs ---------------------- */
const J = (name) => `${JOINTS[name][0]}px ${JOINTS[name][1]}px`;
const turn = (joint, origin, values, duration, ease = "inOutSine", extra = {}) => ({ sel: `[data-joint=${joint}]`, origin: J(origin), props: { rotate: values }, duration, ease, ...extra });
export function bodyMotions(markTap) {
  const R = STANCES.rest;
  return [
    { id: "tap", name: "Fingers tapping on the home row", time: "0.6 seconds, a loop", svg: markTap, size: 240, still: "The hands at rest on the keys.",
      anims: [0, 1, 2, 3].map((i) => ({ sel: `[data-finger="${i}"]`, props: { translateY: [0, -6, 0, 0, 0] }, duration: 600, delay: i * 140, ease: "inOutQuad", loop: true })) },
    { id: "fists", name: "Fists up for a personal best", time: "1.2 seconds, once", svg: rig("rest", { size: 240 }), size: 240, once: true, still: "Arms up, the end of the motion, shown as a still only after a new best.",
      anims: [turn("shoulderN", "shoulderN", [R.N[0], 152, 140, 152], 1200), turn("elbowN", "elbowN", [R.N[1], -22, -44, -22], 1200), turn("shoulderF", "shoulderF", [R.F[0], -150, -138, -150], 1200), turn("elbowF", "elbowF", [R.F[1], 24, 46, 24], 1200), turn("head", "neck", [0, -6, -8, -6], 1200)] },
    { id: "shrug", name: "A shrug", time: "1.0 second, once", svg: rig("rest", { size: 240 }), size: 240, once: true, still: "At rest.",
      anims: [turn("shoulderN", "shoulderN", [R.N[0], 42, 42, R.N[0]], 1000), turn("elbowN", "elbowN", [R.N[1], -96, -96, R.N[1]], 1000), turn("shoulderF", "shoulderF", [R.F[0], -40, -40, R.F[0]], 1000), turn("elbowF", "elbowF", [R.F[1], 96, 96, R.F[1]], 1000), turn("head", "neck", [0, 8, 8, 0], 1000),
        { sel: "[data-joint=liftN]", props: { translateY: [0, -12, -12, 0] }, duration: 1000, ease: "inOutSine" }, { sel: "[data-joint=liftF]", props: { translateY: [0, -12, -12, 0] }, duration: 1000, ease: "inOutSine" }] },
    { id: "nod", name: "A nod", time: "0.9 seconds, once", svg: rig("rest", { size: 240 }), size: 240, once: true, still: "At rest.",
      anims: [turn("head", "neck", [0, 10, -2, 7, 0], 900)] },
    { id: "idle-bandana", name: "Idle: adjusting the bandana", time: "2.4 seconds, now and then", svg: rig("rest", { size: 240 }), size: 240, once: true, still: "At rest.",
      anims: [turn("shoulderF", "shoulderF", [R.F[0], -150, -150, -150, R.F[0]], 2400), turn("elbowF", "elbowF", [R.F[1], -62, -48, -62, R.F[1]], 2400), turn("head", "neck", [0, -4, -7, -4, 0], 2400),
        { sel: "[data-move=tails]", origin: "281px 112px", props: { rotate: [0, -9, 5, -6, 0] }, duration: 2400, ease: "inOutSine" }] },
    { id: "idle-stretch", name: "Idle: a stretch", time: "2.2 seconds, now and then", svg: rig("rest", { size: 240 }), size: 240, once: true, still: "At rest.",
      anims: [turn("shoulderN", "shoulderN", [R.N[0], 176, 176, R.N[0]], 2200), turn("elbowN", "elbowN", [R.N[1], 4, 4, R.N[1]], 2200), turn("shoulderF", "shoulderF", [R.F[0], -176, -176, R.F[0]], 2200), turn("elbowF", "elbowF", [R.F[1], -4, -4, R.F[1]], 2200),
        turn("body", "body", [0, -3, -3, 0], 2200), turn("head", "neck", [0, -10, -10, 0], 2200)] },
  ];
}
