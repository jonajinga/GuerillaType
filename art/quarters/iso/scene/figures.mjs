/* The figures of the finished scene: the gorilla (the avatar body, art/avatars/body.mjs, imported from the
   avatars worktree and never edited) with three proposed faces, and the dog.

   Faces. body.mjs draws the head itself unless it is given o.headSvg(headTf, { back, eyes }). faceHead()
   wraps that option: it takes the body's own head and face (drawn once by figure() and read back), and lays
   an expression over them, in ink and paper only:
     focused    the brow drops over the front of the eye and the eye narrows toward the screen
     surprised  the brow lifts, the eye opens round with an ink pupil, the mouth opens
     sleepy     the eye shuts (the body's own shut eye), the brow eases, and two small z's rise
   Each is a proposal for the owner (plans/wave-quarters.md, answer 21).

   The dog. Pets are ink with paper slits, in the mark's language (STANDARD, section 3): flat slabs, round
   ends, the near legs parted from the body by a slit of the page, and the bandana's red as the one color.
   Drawn in its own grid: ground at y 0, facing +x, about 130 units long. Poses: lie (asleep in its bed),
   runA, runC, runB, runD (four frames of a run, in that order), sit (greeting). */

import { figure, POSES, layout } from "/home/user/gt-avatars/art/avatars/body.mjs";
export { POSES, layout, figure };

const r1 = (v) => Math.round(v * 10) / 10;
const INK = "var(--ink-c)", PAPER = "var(--paper-c)", BODY = "var(--body-c, var(--ink-c))", BAND = "var(--band-c)";

/* ---- the body's own head, read back once -------------------------------------------------------------- */
const probe = figure({ ...POSES.type, prop: undefined }, { seat: false });
const HEAD_D = (probe.match(/<path d="(M266,205[^"]*)"/) || [])[1];
const FACE = (probe.match(/<g transform="[^"]*translate\(-318,-236\)">([\s\S]*?)<\/g>/) || [])[1];
if (!HEAD_D || !FACE) throw new Error("figures: could not read the body's head");

/* expressions, in head units (the mark's 512 grid, facing +x; the eye is near (389, 155)) */
const BROW_FOCUS = `<path d="M370,146.5 C380,146 390,145.5 399,146.5 L399,152.5 C393,153 388,154.5 383,155.5 C379,152.5 374,150 370,149 Z" fill="${INK}"/>`;
const EYE_FOCUS = `<path d="M384,158 C387.5,156.6 391.5,156 395.5,156.4 C392.5,158.6 388.5,159.4 384,158 Z" fill="${PAPER}"/>`;
const BROW_UP = `<path d="M372,139 C381,137 391,136 399,137 L399,146 C390,144.5 381,145 372,147 Z" fill="${INK}"/>`;
const EYE_ROUND = `<path d="M382.5,155 C382.5,150.4 385.6,147.6 389.6,147.6 C393.6,147.6 396.6,150.6 396.6,155 C396.6,159.4 393.6,162 389.6,162 C385.6,162 382.5,159.4 382.5,155 Z" fill="${PAPER}"/><path d="M389.2,155.2 C389.2,152.9 390.8,151.4 392.6,151.4 C394.4,151.4 395.6,153 395.6,155.2 C395.6,157.4 394.4,158.8 392.6,158.8 C390.8,158.8 389.2,157.4 389.2,155.2 Z" fill="${INK}"/>`;
const MOUTH_O = `<path d="M391,196 C391,190.5 394.5,187.5 398.5,187.5 C402.5,187.5 405,191 405,196.5 C405,203 402,207 398,207 C394,207 391,202.5 391,196 Z" fill="${INK}"/>`;
const EYE_SHUT = `<path d="M382,156 C386,158.5 391,158.5 396,155 L396.5,157.6 C391,161 386,161 381.5,158.4 Z" fill="${PAPER}"/>`;
const ZZ = (x, y, s) => `<path d="M${x},${y} h${s} l${-s},${s} h${s}" fill="none" stroke="${INK}" stroke-width="${r1(s * 0.28)}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const FACES = ["plain", "focused", "surprised", "sleepy"];
function faceBody(kind) {
  let f = FACE;
  const eyeRe = /<path d="[^"]*" fill="var\(--paper-c\)" class="eye"\/>/;
  if (kind === "focused") f = f.replace(eyeRe, EYE_FOCUS) + BROW_FOCUS;
  if (kind === "surprised") f = f.replace(eyeRe, "") + BROW_UP + EYE_ROUND + MOUTH_O;
  if (kind === "sleepy") f = f.replace(eyeRe, EYE_SHUT) + ZZ(414, 112, 16) + ZZ(436, 84, 11);
  return f;
}
/* the headSvg option for a face */
export const faceHead = (kind = "plain") => (tf, o = {}) => `<path d="${HEAD_D}" transform="${tf}" fill="${BODY}"/><g transform="${tf}"${o.back ? "" : ` class="face face-${kind}"`}>${o.back ? FACE.replace(/<path d="M3[3-9]\d[^"]*" fill="var\(--paper-c\)"[^>]*\/>/g, "") : faceBody(kind)}</g>`;

/* ---- the gorilla's poses for the scene ------------------------------------------------------------------ */
/* At the desk: the body's type pose on the room's own stool (o.seat false in gorilla()), its head unchanged.
   dz is how far the floor lies below the seat, in mark units (the stool's seat height times K_MARK); raise lifts
   both hands by that many units, so the fingertips still meet the keys when the seat is lower than the pose's
   own cushion. The feet come down to the floor: the thigh runs forward from the hip and the shin down, the
   sole flat on the floor plane (the body solves both bones by IK from the hip to the ankle). The near hip,
   the thigh and the shin lengths are the body's (body.mjs: U.hipNear, LEG_LONG). */
export const SEATED = { hipNear: [44, -14], hipFar: [8, -18], thigh: 62, shin: 58, footX: [96, 78] };
export function deskPose(dz, raise = 0) {
  const p = POSES.type, [hx, hy] = p.hip;
  return { ...p, prop: undefined, desk: false, hands: p.hands.map((h) => ({ ...h, at: [h.at[0], h.at[1] - raise] })), feet: [[hx + SEATED.footX[0], hy + dz - 14], [hx + SEATED.footX[1], hy + dz - 14]] };
}
/* how the seated legs sit: for each foot the hip pivot, the ankle asked for, the distance and the most the
   two bones can reach (the body clamps the ankle when it is out of reach, and the sole would float) */
export function deskLegs(pose) {
  const [hx, hy] = pose.hip, max = SEATED.thigh + SEATED.shin;
  return pose.feet.map((f, i) => { const pv = [hx + SEATED[i ? "hipFar" : "hipNear"][0], hy + SEATED[i ? "hipFar" : "hipNear"][1]], d = Math.hypot(f[0] - pv[0], f[1] - pv[1]); return { pivot: pv, ankle: f, d, max, reach: d <= max - 0.01 }; });
}
/* where the fingertips meet the keys, in mark units: the pose's own key prop sits 50 below the wrist and
   24 behind it, its keytops rising to y = -8; the fingers land on it about 30 ahead of the wrist */
export const keyContact = (pose) => { const a = pose.hands[0].at, b = pose.hands[1].at; return [(a[0] + b[0]) / 2 + 30, (a[1] + b[1]) / 2 + 46]; };
/* the gorilla's SVG body in mark units */
export const gorilla = (pose, face = "plain") => figure(pose, { seat: false, headSvg: faceHead(face) });

/* ---- the dog -------------------------------------------------------------------------------------------- */
function cap([x1, y1], [x2, y2], w) {
  const r = w / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M${r1(x1 + nx)},${r1(y1 + ny)} L${r1(x2 + nx)},${r1(y2 + ny)} A${r},${r} 0 0 0 ${r1(x2 - nx)},${r1(y2 - ny)} L${r1(x1 - nx)},${r1(y1 - ny)} A${r},${r} 0 0 0 ${r1(x1 + nx)},${r1(y1 + ny)} Z`;
}
const ell = (cx, cy, rx, ry) => `M${r1(cx - rx)},${r1(cy)} A${rx},${ry} 0 1 0 ${r1(cx + rx)},${r1(cy)} A${rx},${ry} 0 1 0 ${r1(cx - rx)},${r1(cy)} Z`;
const ink = (d) => `<path d="${d}" fill="${INK}"/>`;
const slit = (d, w = 9) => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="${w}" stroke-linejoin="round"/>`;
const paper = (d) => `<path d="${d}" fill="${PAPER}"/>`;
const band = (d) => `<path d="${d}" fill="${BAND}"/>`;
/* the head, at (hx, hy) (the skull's middle), tilt t degrees, eyes open or shut */
function dogHead(hx, hy, t = 0, shut = false) {
  const skull = ell(0, 0, 18, 15.5), snout = cap([8, 4], [30, 7], 17), ear = `M-4,-12 C-11,-12 -16,-6 -17,2 C-18,10 -16,17 -12,19 C-8,21 -4,16 -3,9 C-2,2 -1,-6 -4,-12 Z`;
  const eye = shut ? `<path d="M3,-3.5 C6,-1.4 10,-1.4 13,-3.8 L13.6,-1.6 C10,1 6,1 2.6,-1.4 Z" fill="${PAPER}"/>` : `<path d="M4,-4 C7,-6.5 11,-7 14,-5.4 C12,-2.4 7.5,-1.4 4,-4 Z" fill="${PAPER}"/>`;
  const muzzle = `<path d="M19,8.5 C25,9 30,10.5 34,12 C32,15 25,16 18.5,14 Z" fill="${PAPER}"/>`;
  return `<g transform="translate(${hx},${hy}) rotate(${t})">${ink(skull)}${ink(snout)}${muzzle}${ink(ell(35, 5.5, 4.4, 3.6))}<path d="${ear}" fill="none" stroke="${PAPER}" stroke-width="4"/>${ink(ear)}${eye}</g>`;
}
/* a slit of the page where a near part crosses the body, kept to the body (so it never rims the dog) */
let DID = 0;
function parted(bodyDs, parts) {
  const id = `dogc${++DID}`;
  return `<clipPath id="${id}">${bodyDs.map((d) => `<path d="${d}"/>`).join("")}</clipPath>` + parts.map((d) => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="7" stroke-linejoin="round" clip-path="url(#${id})"/>${ink(d)}`).join("");
}
/* an open slit (a stroke of the page along one edge of a part), kept to the body */
function arcSlit(bodyDs, d) { const id = `dogc${++DID}`; return `<clipPath id="${id}">${bodyDs.map((b) => `<path d="${b}"/>`).join("")}</clipPath><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="6" stroke-linecap="round" clip-path="url(#${id})"/>`; }
const leg = (a, b, w = 15) => cap(a, b, w);
const paw = (x, y, f = 1) => ell(x + 4 * f, y - 3.5, 8, 4.5);
/* a run frame from its numbers: the body slab, the neck, the tail, the collar, the head (x, y, tilt), the far
   legs (hip, paw point and the paw's own x, y, direction), the near front leg, the near back thigh and shin.
   A and B are the two extremes drawn first (reaching, then gathered); C and D lie between them, each with a
   different pair of paws off the ground, so the cycle A C B D has a visible lift and a bob. */
const mix = (a, b, t) => (Array.isArray(a) ? a.map((v, i) => mix(v, b[i], t)) : a + (b - a) * t);
const RUN = {
  A: { body: [[-38, -56], [34, -58]], neck: [[26, -60], [42, -82]], tail: [[-46, -64], [-68, -84]], band: [[28, -72], [46, -64]], head: [56, -90, -6],
    ff: [[30, -44], [52, -10]], pff: [52, 0, 1], bf: [[-30, -46], [-54, -14]], pbf: [-60, 0, -1],
    nf: [[26, -46], [58, -12]], bt: [[-26, -52], [-40, -28]], bs: [[-40, -28], [-64, -10]], pnf: [60, 0, 1], pnb: [-70, 0, -1] },
  B: { body: [[-38, -58], [34, -60]], neck: [[26, -62], [42, -86]], tail: [[-46, -66], [-62, -90]], band: [[28, -74], [46, -66]], head: [56, -92, -2],
    ff: [[24, -44], [8, -8]], pff: [6, 0, 1], bf: [[-30, -46], [-12, -8]], pbf: [-12, 0, 1],
    nf: [[28, -46], [16, -8]], bt: [[-26, -54], [-14, -28]], bs: [[-14, -28], [-4, -8]], pnf: [16, 0, 1], pnb: [-2, 0, 1] },
};
{
  const mid = Object.fromEntries(Object.keys(RUN.A).map((k) => [k, mix(RUN.A[k], RUN.B[k], 0.5)]));
  // C: gathering. The body rides highest, the tail lifts, the front paws come off the ground, the back paws stay planted
  RUN.C = JSON.parse(JSON.stringify(mid));
  for (const k of ["body", "neck", "tail", "band"]) RUN.C[k] = RUN.C[k].map(([x, y]) => [x, y - 4]);
  RUN.C.head = [mid.head[0], mid.head[1] - 4, mid.head[2] - 1];
  RUN.C.ff[1][1] -= 2; RUN.C.nf[1][1] -= 4; RUN.C.pff[1] = -3; RUN.C.pnf[1] = -5;
  RUN.C.bf[1][1] += 0; RUN.C.pbf[2] = 0; RUN.C.pnb[2] = 0;
  // D: reaching again. The body is low and stretched, the back paws are off the ground, the front paws about to land
  RUN.D = JSON.parse(JSON.stringify(mid));
  for (const k of ["body", "neck", "tail", "band"]) RUN.D[k] = RUN.D[k].map(([x, y]) => [x + (k === "tail" ? -2 : 1), y - 1]);
  RUN.D.head = [mid.head[0] + 1, mid.head[1] - 1, mid.head[2] - 3];
  RUN.D.bf[1][1] -= 4; RUN.D.bs[1][1] -= 5; RUN.D.pbf[1] = -4; RUN.D.pnb[1] = -6; RUN.D.pbf[2] = 0; RUN.D.pnb[2] = 0;
  RUN.D.nf[1][0] += 4; RUN.D.ff[1][0] += 4; RUN.D.pff[0] += 4; RUN.D.pnf[0] += 4;
}
function runFrame(P) {
  const body = cap(P.body[0], P.body[1], 40), neck = cap(P.neck[0], P.neck[1], 30);
  let s = ink(cap(P.tail[0], P.tail[1], 10));
  s += ink(leg(P.ff[0], P.ff[1])) + ink(paw(P.pff[0], P.pff[1], P.pff[2])) + ink(leg(P.bf[0], P.bf[1])) + ink(paw(P.pbf[0], P.pbf[1], P.pbf[2])); // far legs
  s += ink(body) + ink(neck) + band(cap(P.band[0], P.band[1], 10));
  s += parted([body, neck], [leg(P.nf[0], P.nf[1]), cap(P.bt[0], P.bt[1], 26), leg(P.bs[0], P.bs[1])]);
  s += ink(paw(P.pnf[0], P.pnf[1], P.pnf[2])) + ink(paw(P.pnb[0], P.pnb[1], P.pnb[2]));
  return s + dogHead(P.head[0], P.head[1], P.head[2]);
}
const DOG = {
  // asleep in its bed, curled: the body a low loaf, the head down on the front paws, the tail round its feet
  lie: () => {
    const body = cap([-38, -20], [28, -20], 40), haunch = ell(-24, -19, 21, 18);
    let s = ink(cap([-46, -7], [-12, -4], 11)); // the tail, round the back feet
    s += `<g class="dog-breath">${ink(body)}${band(cap([22, -38], [30, -6], 9))}${arcSlit([body], "M-30,-36.5 C-14,-38 -4,-28 -3.5,-18 C-3,-9 -8,-2 -14,-1")}</g>`;
    s += parted([body], [cap([30, -6], [70, -5], 12)]); // the front paws
    s += dogHead(58, -17, 8, true);
    return s;
  },
  runA: () => runFrame(RUN.A),
  runC: () => runFrame(RUN.C),   // between A and B: the legs gather under the body, the front paws lifted, the body at its highest
  runB: () => runFrame(RUN.B),
  runD: () => runFrame(RUN.D),   // between B and A: the legs reach out again, the back paws lifted
  sit: () => {
    const body = cap([-18, -26], [16, -70], 40), haunch = ell(-14, -21, 27, 20);
    let s = ink(cap([-36, -6], [-68, -9], 10)); // the tail on the floor
    s += ink(leg([18, -56], [20, -8])) + ink(paw(20, 0)); // far front leg
    s += ink(body) + band(cap([8, -84], [32, -78], 10));
    s += arcSlit([body], "M-22,-39 C-2,-41 13,-30 13,-18 C13,-8 6,-2 -2,-1") + ink(cap([-2, -5], [22, -5], 11));
    s += parted([body], [leg([26, -56], [30, -8])]) + ink(paw(30, 0));
    s += dogHead(34, -100, -10);
    return s;
  },
};
export const DOG_POSES = Object.keys(DOG);
/* the dog's SVG in its own units (ground y 0, facing +x) */
export const dog = (pose) => DOG[pose]();
