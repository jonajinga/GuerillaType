/* The dog's extra frames, in the same ink and slit language as the scene's dog (../scene/figures.mjs): ink slabs with round
   ends, the near legs parted from the body by a slit of the page, the bandana's red as the one color. The scene's own
   frames (lie, sit, runA, runC, runB, runD) are used as they are; the frames drawn here:
     sitW      sitting, the tail swept up (the wag is sit and sitW swapping)
     sitLean   sitting, the head forward and low, for a hand on it (the wag goes on)
     stand     all four feet down, for the spin
     eat1, eat2  head down at a bowl, the tail swinging
     rise1, rise2  up on the hind legs, the near front paw raised (the high five)
     runAb ... runDb   the four run frames with the ball in its mouth, standB the same standing
   The wrapper is the same as dogSvg's (the mark's ink and paper, scaled by S / K_DOG) with no rim light. */
import { dog } from "../scene/figures.mjs";
import { MARK_STYLE, K_DOG } from "../scene/inside.mjs";

const r1 = (v) => Math.round(v * 10) / 10;
const INK = "var(--ink-c)", PAPER = "var(--paper-c)", BAND = "var(--band-c)";
function cap([x1, y1], [x2, y2], w) {
  const r = w / 2, dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy) || 1, nx = (-dy / L) * r, ny = (dx / L) * r;
  return `M${r1(x1 + nx)},${r1(y1 + ny)} L${r1(x2 + nx)},${r1(y2 + ny)} A${r},${r} 0 0 0 ${r1(x2 - nx)},${r1(y2 - ny)} L${r1(x1 - nx)},${r1(y1 - ny)} A${r},${r} 0 0 0 ${r1(x1 + nx)},${r1(y1 + ny)} Z`;
}
const ell = (cx, cy, rx, ry) => `M${r1(cx - rx)},${r1(cy)} A${rx},${ry} 0 1 0 ${r1(cx + rx)},${r1(cy)} A${rx},${ry} 0 1 0 ${r1(cx - rx)},${r1(cy)} Z`;
const ink = (d) => `<path d="${d}" fill="${INK}"/>`;
const band = (d) => `<path d="${d}" fill="${BAND}"/>`;
const leg = (a, b, w = 15) => cap(a, b, w);
const paw = (x, y, f = 1) => ell(x + 4 * f, y - 3.5, 8, 4.5);
let ID = 0;
function dogHead(hx, hy, t = 0, shut = false) {
  const skull = ell(0, 0, 18, 15.5), snout = cap([8, 4], [30, 7], 17), ear = `M-4,-12 C-11,-12 -16,-6 -17,2 C-18,10 -16,17 -12,19 C-8,21 -4,16 -3,9 C-2,2 -1,-6 -4,-12 Z`;
  const eye = shut ? `<path d="M3,-3.5 C6,-1.4 10,-1.4 13,-3.8 L13.6,-1.6 C10,1 6,1 2.6,-1.4 Z" fill="${PAPER}"/>` : `<path d="M4,-4 C7,-6.5 11,-7 14,-5.4 C12,-2.4 7.5,-1.4 4,-4 Z" fill="${PAPER}"/>`;
  const muzzle = `<path d="M19,8.5 C25,9 30,10.5 34,12 C32,15 25,16 18.5,14 Z" fill="${PAPER}"/>`;
  return `<g transform="translate(${hx},${hy}) rotate(${t})">${ink(skull)}${ink(snout)}${muzzle}${ink(ell(35, 5.5, 4.4, 3.6))}<path d="${ear}" fill="none" stroke="${PAPER}" stroke-width="4"/>${ink(ear)}${eye}</g>`;
}
function parted(bodyDs, parts) {
  const id = `dh${++ID}`;
  return `<clipPath id="${id}">${bodyDs.map((d) => `<path d="${d}"/>`).join("")}</clipPath>` + parts.map((d) => `<path d="${d}" fill="none" stroke="${PAPER}" stroke-width="7" stroke-linejoin="round" clip-path="url(#${id})"/>${ink(d)}`).join("");
}
function arcSlit(bodyDs, d) { const id = `dh${++ID}`; return `<clipPath id="${id}">${bodyDs.map((b) => `<path d="${b}"/>`).join("")}</clipPath><path d="${d}" fill="none" stroke="${PAPER}" stroke-width="6" stroke-linecap="round" clip-path="url(#${id})"/>`; }
/* a small paper ball with an ink edge and a seam, at the head's own frame (the mouth) */
const ballAtHead = (h) => `<g transform="translate(${h[0]},${h[1]}) rotate(${h[2]})"><circle cx="40" cy="11" r="9" fill="${PAPER}" stroke="${INK}" stroke-width="3.2"/><path d="M35,4.5 C39,8.5 39,13.5 35,17.5" fill="none" stroke="${INK}" stroke-width="2.2"/></g>`;

/* a standing frame from its numbers (as figures.mjs's runFrame): body, neck, tail, band, head, far legs, near front leg, near thigh and shin */
function standFrame(P, ball = false) {
  const body = cap(P.body[0], P.body[1], 40), neck = cap(P.neck[0], P.neck[1], 30);
  let s = ink(cap(P.tail[0], P.tail[1], 10));
  s += ink(leg(P.ff[0], P.ff[1])) + ink(paw(P.pff[0], P.pff[1], P.pff[2])) + ink(leg(P.bf[0], P.bf[1])) + ink(paw(P.pbf[0], P.pbf[1], P.pbf[2]));
  s += ink(body) + ink(neck) + band(cap(P.band[0], P.band[1], 10));
  s += parted([body, neck], [leg(P.nf[0], P.nf[1]), cap(P.bt[0], P.bt[1], 26), leg(P.bs[0], P.bs[1])]);
  s += ink(paw(P.pnf[0], P.pnf[1], P.pnf[2])) + ink(paw(P.pnb[0], P.pnb[1], P.pnb[2]));
  return s + dogHead(...P.head) + (ball ? ballAtHead(P.head) : "");
}
const STAND = { body: [[-38, -58], [34, -60]], neck: [[26, -62], [42, -86]], tail: [[-46, -66], [-64, -88]], band: [[28, -74], [46, -66]], head: [56, -92, -2],
  ff: [[24, -44], [20, -8]], pff: [20, 0, 1], bf: [[-30, -46], [-34, -8]], pbf: [-34, 0, -1],
  nf: [[28, -46], [32, -8]], bt: [[-26, -54], [-38, -30]], bs: [[-38, -30], [-32, -8]], pnf: [32, 0, 1], pnb: [-32, 0, -1] };
const withP = (o) => ({ ...STAND, ...o });
const EAT = withP({ neck: [[26, -60], [48, -46]], band: [[30, -66], [46, -54]], head: [62, -36, 40] });
const EAT1 = withP({ ...EAT, tail: [[-46, -66], [-66, -90]] }), EAT2 = withP({ ...EAT, tail: [[-46, -66], [-70, -76]] });

/* sitting, as figures.mjs's sit with the tail and the head as numbers */
function sitFrame(tail, head) {
  const body = cap([-18, -26], [16, -70], 40);
  let s = ink(cap(tail[0], tail[1], 10));
  s += ink(leg([18, -56], [20, -8])) + ink(paw(20, 0));
  s += ink(body) + band(cap([8, -84], [32, -78], 10));
  s += arcSlit([body], "M-22,-39 C-2,-41 13,-30 13,-18 C13,-8 6,-2 -2,-1") + ink(cap([-2, -5], [22, -5], 11));
  s += parted([body], [leg([26, -56], [30, -8])]) + ink(paw(30, 0));
  return s + dogHead(...head);
}

/* up on the hind legs: the body leans back from the hips, the near front paw held out and up */
function riseFrame(paw2, wag) {
  const hip = [-24, -50], chest = [10, -100];
  const body = cap(hip, chest, 40), neck = cap([8, -94], [22, -114], 28);
  let s = ink(cap([-34, -46], wag ? [-56, -26] : [-58, -40], 10));                         // the tail
  s += ink(leg([-14, -46], [-10, -8])) + ink(paw(-10, 0));                                  // the far hind leg
  s += ink(leg([6, -90], [26, -100])) + ink(paw(26, -100, 0.4));                            // the far front paw, bent in
  s += ink(body) + ink(neck) + band(cap([8, -106], [24, -100], 10));
  s += parted([body, neck], [cap([-26, -54], [-38, -30], 26), leg([-38, -30], [-32, -8]), leg([12, -92], paw2)]);
  s += ink(paw(-32, 0, -1)) + ink(ell(paw2[0] + 4, paw2[1] - 4, 8, 6));
  return s + dogHead(30, -126, -10);
}

const FR = {
  sitW: () => sitFrame([[-36, -6], [-60, -26]], [34, -100, -10]),
  sitLean: () => sitFrame([[-36, -6], [-62, -22]], [46, -90, 14]),
  stand: () => standFrame(STAND),
  eat1: () => standFrame(EAT1), eat2: () => standFrame(EAT2),
  rise1: () => riseFrame([60, -106], false), rise2: () => riseFrame([64, -116], true),
  standB: () => standFrame(STAND, true),
};
const HEADS = { runA: [56, -90, -6], runB: [56, -92, -2], runC: [56, -95, -5], runD: [57, -92, -7] };
for (const k of Object.keys(HEADS)) FR[k + "b"] = () => dog(k) + ballAtHead(HEADS[k]);
/* where the raised paw is, in the dog's units (for the high five) and the head's height and reach (for a hand on it) */
export const DOG_UNITS = { pawRise1: [72, -110], pawRise2: [76, -120], headLean: [46, -90], headSit: [34, -100], eatHead: [62, -36] };

export const DOG_EXTRA = Object.keys(FR);
export function dogWrap(inner, S) { const k = S / K_DOG; return `<g class="dog" style="${MARK_STYLE}"><g transform="scale(${Math.round(k * 1e4) / 1e4} ${Math.round(k * 1e4) / 1e4})">${inner}</g></g>`; }
export const dogExtra = (S) => Object.fromEntries(Object.entries(FR).map(([k, f]) => [k, dogWrap(f(), S)]));
