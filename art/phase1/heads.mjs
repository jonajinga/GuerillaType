/* Phase 1: the ten heads, redrawn to the standard (art/STANDARD.md).

   Each head is today's catalog head (art/primates) rebuilt as our own
   point lists (head-points.mjs, from trace-heads.mjs), drawn flat in the
   theme's ink and paper, with the mark's bandana and the mark's evened grin
   (refinement 2) moved onto it, and the two-eye language the owner
   approved for the mark (L2, November 28, 2026): both eyes under the one
   brow, on one line, about an eye's width apart, the nose below and
   between them, the left eye a little smaller. Built for dark by the eyes'
   shapes (eye.mjs), never by a gray.

   Colors that keep their color: the orangutan's warm hair (#B0521F) on
   the two warm heads, a bandana's color, and the colored mandrill's red,
   blue and gold (decided November 28, 2026: that head exists for its
   colors, as the warm orangutans exist for theirs).

   head(who, theme, { size, items, frame }) returns an <svg>. Units: the
   96 grid; the disc is today's picture frame (center 66.11, 26.22; radius
   19.56). */

import { Ctx, path, ell, f } from "../parts/geom.mjs";
import { theme as themeOf } from "../tokens.mjs";
import { eye } from "../parts/eye.mjs";
import { EYE, IRIS } from "../parts/eye.mjs";
import { FAR } from "../parts/fareye.mjs";
import { bandana } from "../parts/bandana.mjs";
import { GRIN } from "../parts/head.mjs";
import { LAYERS } from "../parts/mark-points.mjs";
import { HEADS } from "./head-points.mjs";

export const WARM = "#B0521F";
export const MANDRILL = { red: "#C2352F", blue: "#3E7CC7", gold: "#C9971C" };
export const DISC = { cx: 66.11, cy: 26.22, r: 19.56 };
const u = (v) => v * 2 / 9;                       // 512 px to 96 units
const ux = (x) => (x - 40.5) * 2 / 9, uy = (y) => (y - 40) * 2 / 9;

/* An almond like the mark's eye, its center at (cx, cy), w wide. */
export function almond(cx, cy, w) {
  const k = w / 3.3, x0 = cx - 1.65 * k;
  const X = (dx) => +(x0 + dx * k).toFixed(2), Y = (dy) => +(cy + dy * k).toFixed(2);
  return { pts: [[X(0), Y(0.8), 0], [X(1.1), Y(-0.45)], [X(2.45), Y(-0.88)], [X(3.3), Y(-0.64), 0], [X(2.6), Y(0.42)], [X(1.25), Y(0.92)]], iris: { cx: X(2.2), cy: Y(-0.02), r: +(0.62 * k).toFixed(3) } };
}
/* A pair: the right eye at (cx, cy), wR wide; the left eye wL wide, a
   gap g to its left. */
const pair = (cx, cy, wR, wL, g) => ({ R: almond(cx, cy, wR), L: almond(cx - wR / 2 - g - wL / 2, cy + 0.05, wL) });

/* The heads: today's catalog names, each with its eyes, its mouth's place
   (today's mouthAt, in 512 px about 376, 196), its ear (where a quill or
   an earring sits) and its crown (where a hat sits). */
const L2 = FAR.L2;
const GORILLA_EYES = { R: { pts: EYE.map(([x, y, ...r]) => [x + L2.nearShift, y, ...r]), iris: { ...IRIS, cx: IRIS.cx + L2.nearShift } }, L: L2.eye };
const moveEyes = (E, dy) => Object.fromEntries(Object.entries(E).map(([k, e]) => [k, { pts: e.pts.map(([x, y, ...r]) => [x, +(y + dy).toFixed(2), ...r]), iris: { ...e.iris, cy: e.iris.cy + dy } }]));
export const CATALOG = {
  gorilla: { name: "Gorilla", src: "gorilla", eyes: GORILLA_EYES, mouthAt: [0, 0, 1], ear: [59.0, 23.4], cheek: true },
  "gorilla-female": { name: "Gorilla, female", src: "gorilla-female", eyes: moveEyes(GORILLA_EYES, u(0.5)), mouthAt: [-1.5, -2.5, 0.92], ear: [59.0, 23.4], cheek: true },
  "gorilla-female-tuft": { name: "Gorilla, female, with a tuft", src: "gorilla-female-tuft", eyes: moveEyes(GORILLA_EYES, u(0.5)), mouthAt: [-1.5, -2.5, 0.92], ear: [59.0, 23.4], cheek: true },
  orangutan: { name: "Orangutan", src: "orangutan", eyes: pair(ux(390), uy(151.8), 3.5, 3.2, 2.1), mouthAt: [1, 4, 0.92], ear: [59.4, 24.6] },
  "orangutan-warm": { name: "Orangutan, warm hair", src: "orangutan", warm: true, eyes: pair(ux(390), uy(151.8), 3.5, 3.2, 2.1), mouthAt: [1, 4, 0.92], ear: [59.4, 24.6] },
  "orangutan-flanged": { name: "Orangutan, flanged", src: "orangutan-flanged", eyes: pair(ux(390.5), uy(151.4), 3.5, 3.2, 2.1), mouthAt: [1, 4, 0.92], ear: [59.4, 24.6] },
  "orangutan-flanged-warm": { name: "Orangutan, flanged, warm hair", src: "orangutan-flanged", warm: true, eyes: pair(ux(390.5), uy(151.4), 3.5, 3.2, 2.1), mouthAt: [1, 4, 0.92], ear: [59.4, 24.6] },
  chimpanzee: { name: "Chimpanzee", src: "chimpanzee", eyes: pair(ux(387.4), uy(154.6), 3.2, 2.95, 2.4), ring: true, mouthAt: [2, 7, 0.95], ear: [56.4, 26.2] },
  mandrill: { name: "Mandrill", src: "mandrill", eyes: pair(ux(391.5), uy(150.6), 3.3, 3.05, 2.2), mouthAt: [4, -6, 0.64, -9], ear: [59.4, 24.6] },
  "mandrill-color": { name: "Mandrill, in its colors", src: "mandrill-color", eyes: pair(ux(391.5), uy(150.6), 3.3, 3.05, 2.2), mouthAt: [4, -6, 0.64, -9], ear: [59.4, 24.6] },
};
export const HEAD_IDS = Object.keys(CATALOG);

/* The mouth moved onto a head: today's mouthAt, in 96 units. */
const mouthMove = ([dx, dy, k, rot = 0]) => {
  const cx = ux(376), cy = uy(196);
  return `translate(${f(cx + u(dx))} ${f(cy + u(dy))})${rot ? ` rotate(${rot})` : ""} scale(${k}) translate(${f(-cx)} ${f(-cy)})`;
};

/* The head's body: its parts, the bandana, its face, its eyes, its mouth. */
export function headBody(ctx, t, who, { ppu = 4, band = null } = {}) {
  const c = CATALOG[who], H = HEADS[c.src];
  const hair = c.warm ? WARM : t.ink;
  const fill = (cls) => ({ ink: t.ink, skin: t.ink, hair, paper: t.paper, ...MANDRILL })[cls] || t.ink;
  const draw = (p) => `<path d="${p.subs.map((s) => path(s)).join(" ")}" fill="${fill(p.cls)}"${p.subs.length > 1 ? ' fill-rule="evenodd"' : ""}/>`;
  let s = H.head.map(draw).join("") + H.under.map(draw).join("");
  s += bandana(ctx, t, { refine: 2, band, ppu });
  // the face; on the gorillas the cheek's top comes down a little under
  // the left eye, as the mark's does (L2)
  s += H.face.map((p) => (c.cheek && p.id === "cheek" ? `<path d="${path(L2.cheek)}" fill="${t.paper}"/>` : draw(p))).join("");
  // the eyes: the right always; the left where it is 2 px wide or more
  const ink = t.ink;
  for (const k of ["R", "L"]) {
    const e = c.eyes[k], xs = e.pts.map((q) => q[0]);
    if (k === "L" && (Math.max(...xs) - Math.min(...xs)) * ppu < 2) continue;
    if (c.ring) {
      // on a paper face an ink rim makes the eye
      const big = e.pts.map(([x, y, ...r]) => [e.iris.cx + (x - e.iris.cx) * 1.28, e.iris.cy + (y - e.iris.cy) * 1.45, ...r]);
      s += `<path d="${path(big)}" fill="${ink}"/>`;
    }
    s += eye(ctx, t, { refine: 2, ppu, shape: e });
  }
  // the mouth: the mark's evened grin and its lip
  s += `<g transform="${mouthMove(c.mouthAt)}"><path d="${path(GRIN)}" fill="${ink}"/><path d="${path(LAYERS.lip.subs[0])}" fill="${ink}"/></g>`;
  s += H.over.map(draw).join("");
  return s;
}

/* The picture: the head in its disc; items (a list of drawing functions
   (ctx, theme, anchors, ppu) => svg, each with a layer) over and under. */
export const VIEW_ITEMS = { x: 36.33, y: -4.44, s: 59.56 };
export function head(who, themeName = "light", { size = 128, items = [], band = null, label, disc = true } = {}) {
  const t = typeof themeName === "string" ? themeOf(themeName) : themeName;
  const ctx = new Ctx("h");
  const { cx, cy, r } = DISC;
  const withItems = items.length > 0;
  const view = withItems ? VIEW_ITEMS : { x: cx - r, y: cy - r, s: 2 * r };
  const ppu = size / view.s;
  const A = anchors(who);
  const under = items.filter((i) => i.layer === "under").map((i) => i.draw(ctx, t, A, ppu)).join("");
  const face = items.filter((i) => i.layer === "face").map((i) => i.draw(ctx, t, A, ppu)).join("");
  const over = items.filter((i) => i.layer !== "under" && i.layer !== "face").map((i) => i.draw(ctx, t, A, ppu)).join("");
  const body = (disc ? `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${t.paper}"/>` : "") + under + headBody(ctx, t, who, { ppu, band }) + face;
  const cut = ctx.inside(`M${f(cx - r)},${f(cy)} A${r},${r} 0 1 0 ${f(cx + r)},${f(cy)} A${r},${r} 0 1 0 ${f(cx - r)},${f(cy)} Z`, body);
  return ctx.svg(cut + over, { vb: `${f(view.x)} ${f(view.y)} ${f(view.s)} ${f(view.s)}`, w: size, h: size, label });
}

/* Each head's crown peak inside its disc, where a standing hat (the party
   hat) stands: measured from the drawing by art/phase1/seat.mjs, which
   fails if a head's peak moves away from it. */
export const TOP = {
  gorilla: [66.03, 6.71], "gorilla-female": [65.08, 9.01], "gorilla-female-tuft": [64.48, 6.71],
  orangutan: [65.43, 6.71], "orangutan-warm": [65.43, 6.71], "orangutan-flanged": [65.43, 6.71], "orangutan-flanged-warm": [65.43, 6.71],
  chimpanzee: [66.73, 9.11], mandrill: [64.98, 7.21], "mandrill-color": [64.98, 7.21],
};
/* Where items sit on a head: the eyes (each eye's center and width), the
   ear, the mouth, and the crown (the bandana's band, shared by every
   head, so a hat sits the same on all ten). */
export function anchors(who) {
  const c = CATALOG[who];
  const ctr = (e) => { const xs = e.pts.map((q) => q[0]), ys = e.pts.map((q) => q[1]); return { cx: (Math.min(...xs) + Math.max(...xs)) / 2, cy: (Math.min(...ys) + Math.max(...ys)) / 2, w: Math.max(...xs) - Math.min(...xs) }; };
  const [dx, dy, k] = c.mouthAt;
  return { who, R: ctr(c.eyes.R), L: ctr(c.eyes.L), ear: { x: c.ear[0], y: c.ear[1] }, mouth: { x: ux(376) + u(dx) + 4 * k, y: uy(196) + u(dy) }, crown: { x: 64.4, y: 15.2, tilt: -5.7, k: 1.08 }, top: { x: TOP[who][0], y: TOP[who][1] }, ring: !!c.ring };
}
