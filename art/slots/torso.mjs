/* The Torso slot (phase 6, decision E3): garments worn on the body.

   Every character is drawn on the mark's 96 grid (phase 1's heads in the
   head cut; the gorilla's whole figure in phase 0's whole cut), so a
   garment is drawn once, on that grid, as a zone of the body below a
   neckline that passes under every chin, and is cut to each character's
   own body: it fits by construction, and the face is drawn over it, so it
   never covers an eye or a mouth (check.mjs proves both on all ten).

   In a person's round picture only the shoulder and the collar show,
   inside the circle; in the whole figure the garment covers the back, the
   shoulders and the arms round the keyboard, which stays on top. Colors
   are the garment's own (tokens), three tones, an edge line inside the
   body's edge, a paper keyline where the garment ends on the fur at the
   hem; at the neck the collar runs up to the head with nothing between. */

import { f, rr, poly, blob, uid, T, shape, resolve } from "../depot/items1/kit.mjs";
import { theme } from "../tokens.mjs";
import { Ctx, path } from "../parts/geom.mjs";
import { taper } from "../parts/stroke.mjs";
import { CATALOG, WARM, MANDRILL } from "../phase1/heads.mjs";
import { HEADS } from "../phase1/head-points.mjs";
import { eye } from "../parts/eye.mjs";
import { bandana } from "../parts/bandana.mjs";
import { GRIN } from "../parts/head.mjs";
import { LAYERS } from "../parts/mark-points.mjs";
import { FAR } from "../parts/fareye.mjs";
import { mark } from "../phase0/mark.mjs";
import { keyboard } from "../parts/keyboard.mjs";
import { snappedKeys } from "../phase0/small.mjs";

/* The neckline: everything of the body to the left of and below it is
   garment. It passes under the chin and the muzzle of every head, and
   behind the head at the back of the neck. */
// (in front it rises to tuck under the muzzle and the jaw, which are drawn
// over it, so the collar meets the head with no fur or paper between them)
const NC = "C43,22 47,31 54,37 C59.4,40.2 65,42.4 70.6,43.8 C78,45.6 88,47 100,47.4";
export const ZONE = `M-4,-4 H42 ${NC} V68 C76,71.6 60,71.6 44,70 C28,68.4 10,71 -4,72 Z`;
export const NECK = `M42,-4 ${NC}`;
const HEM = "M100,68 C76,71.6 60,71.6 44,70 C28,68.4 10,71 -4,72";
const C = (cx, cy, r) => `M${f(cx - r)},${f(cy)} a${f(r)},${f(r)} 0 1 0 ${f(2 * r)},0 a${f(r)},${f(r)} 0 1 0 ${f(-2 * r)},0 Z`;
const line = (pts, w, fill) => `<path d="${taper(pts, w)}" fill="${fill}"/>`;

/* Each garment: its cloth, then what is drawn on it (inside the body). */
export const GARMENTS = {
  shirt: {
    name: "Field shirt", tier: "standard", mat: "khaki",
    on: (L) => line([[60, 44], [62, 96]], 0.8, "@khaki.lo") + [52, 62, 74, 86].map((y) => `<circle cx="${f(60 + (y - 44) * 0.04)}" cy="${y}" r="1.1" fill="@khaki.dk"/>`).join("")
      + `<path d="M41,30 C44,36 48,40 54,44 L48,48 Z" fill="@khaki.hi" stroke="@khaki.ln" stroke-width=".6"/><path d="M62,44.6 C66,46 70,47 75,47.4 L68,52 Z" fill="@khaki.hi" stroke="@khaki.ln" stroke-width=".6"/>`
      + (L >= 1 ? `<path d="${rr(22, 50, 12, 11, 1.2)}" fill="@khaki" stroke="@khaki.lo" stroke-width=".6"/><path d="${rr(22, 50, 12, 3.4, 1)}" fill="@khaki.lo"/><circle cx="28" cy="52" r=".7" fill="@khaki.dk"/>` : ""),
  },
  sweater: {
    name: "Knit sweater", tier: "standard", mat: "bedroll",
    on: (L) => (L >= 1 ? `<path d="${Array.from({ length: 13 }, (_, k) => { const x = f(6 + k * 6.4); return `M${x},40 C${f(+x + 1.4)},52 ${f(+x - 1.4)},64 ${x},96`; }).join(" ")}" fill="none" stroke="@bedroll.lo" stroke-width=".9" stroke-dasharray="1.6 1"/>` : "")
      + `<path d="${taper([[39.6, 20], [41, 30], [45, 35.6], [52, 40.6], [60, 44.6], [70, 47], [80, 48.2], [96, 49]], 4.2)}" fill="@bedroll.hi" stroke="@bedroll.ln" stroke-width=".5"/>`
      + (L >= 1 ? `<path d="${taper([[39.6, 20], [41, 30], [45, 35.6], [52, 40.6], [60, 44.6], [70, 47], [80, 48.2], [96, 49]], 1.2)}" fill="@bedroll"/>` : ""),
  },
  vest: {
    name: "Utility vest", tier: "standard", mat: "sand",
    // an open vest: the fur shows down the front
    cut: "M58,44 L66,46 L70,96 L54,96 Z",
    on: (L) => `<path d="M57,44 L54,96" stroke="@sand.ln" stroke-width=".8"/><path d="M66.6,46 L70.6,96" stroke="@sand.ln" stroke-width=".8"/>`
      + [[20, 52], [34, 52], [20, 66], [34, 66]].map(([x, y]) => `<path d="${rr(x, y, 11, 11, 1.4)}" fill="@sand.lo" stroke="@sand.ln" stroke-width=".5"/><path d="${rr(x, y, 11, 3.6, 1.2)}" fill="@sand.dk"/>`).join("")
      + (L >= 1 ? `<path d="M6,48 C24,46 40,46 54,48" fill="none" stroke="@sand.lo" stroke-width=".7" stroke-dasharray="1.4 1.2"/>` : ""),
  },
  jacket: {
    name: "Field jacket", tier: "rare", mat: "olive",
    on: (L) => line([[60, 45], [63, 96]], 1.4, "@olive.dk") + (L >= 1 ? line([[60.8, 45], [63.8, 96]], 0.5, "@iron") : "")
      + `<path d="M38,22 C40,34 46,42 56,46 L48,52 C42,44 38,34 36,24 Z" fill="@olive.hi" stroke="@olive.ln" stroke-width=".6"/><path d="M64,45.6 C68,47 72,47.6 77,47.8 L70,54 Z" fill="@olive.hi" stroke="@olive.ln" stroke-width=".6"/>`
      + [[14, 50], [30, 52]].map(([x, y]) => `<path d="${rr(x, y, 13, 13, 1.4)}" fill="@olive" stroke="@olive.ln" stroke-width=".6"/><path d="${rr(x - 0.4, y - 0.4, 13.8, 4.4, 1.2)}" fill="@olive.lo"/>${L >= 1 ? `<circle cx="${x + 6.5}" cy="${y + 3}" r=".8" fill="@brass"/>` : ""}`).join("")
      + (L >= 1 ? `<path d="${rr(16, 36, 14, 3.4, 1.4)}" fill="@olive.lo"/><circle cx="18.4" cy="37.7" r=".8" fill="@brass"/>` : ""),
  },
  flak: {
    name: "Flak vest", tier: "rare", mat: "canvas",
    on: (L) => `<path d="${[44, 52, 60, 68].map((y) => `M4,${y} H56`).join(" ")}" stroke="@canvas.lo" stroke-width="${L >= 1 ? 2.2 : 1.6}"/>` + (L >= 1 ? `<path d="${[44, 52, 60, 68].flatMap((y) => Array.from({ length: 6 }, (_, k) => `M${8 + k * 8},${y - 1.1} V${y + 1.1}`)).join(" ")}" stroke="@canvas.hi" stroke-width=".7"/>` : "")
      + `<path d="${taper([[38, 18], [44, 34], [52, 42], [64, 46.6], [80, 48.4], [96, 49]], 5.4)}" fill="@canvas.lo" stroke="@canvas.ln" stroke-width=".6"/>`
      + `<path d="M24,26 L32,24 L46,50 L38,54 Z" fill="@canvas.lo" stroke="@canvas.ln" stroke-width=".5"/>` + (L >= 1 ? `<path d="${rr(42, 49, 8, 6, 1)}" fill="@iron" stroke="@iron.ln" stroke-width=".5"/>` : ""),
  },
  parade: {
    name: "Parade jacket", tier: "unique", mat: "navy",
    on: (L) => `<path d="${taper([[39, 20], [41, 30], [45, 35.6], [52, 40.6], [60, 44.6], [70, 47], [80, 48.2], [96, 49]], 4)}" fill="@ribbonRed" stroke="@ribbonRed.ln" stroke-width=".5"/>`
      + [50, 58, 66, 74, 82, 90].map((y) => `<circle cx="${f(58 + (y - 44) * 0.05)}" cy="${y}" r="1.4" fill="@brass" stroke="@brass.ln" stroke-width=".4"/>`).join("")
      // the epaulette on the shoulder, its gold fringe
      + `<path d="M18,30 C24,26 34,26 40,30 L38,34 C32,32 24,32 18,34 Z" fill="@gold" stroke="@gold.ln" stroke-width=".5"/>`
      + (L >= 1 ? `<path d="${Array.from({ length: 9 }, (_, k) => `M${f(19 + k * 2.4)},${f(33.6 - Math.sin(k / 8 * Math.PI) * 1.2)} v4.4`).join(" ")}" stroke="@gold" stroke-width="1" stroke-linecap="round"/>` + `<path d="M20,60 C30,58 40,60 50,64" fill="none" stroke="@gold" stroke-width="1.2"/><path d="M20,64 C30,62 40,64 50,68" fill="none" stroke="@gold" stroke-width="1.2"/>` : ""),
  },
};

/* The garment, cut to a body (bodyD, on the 96 grid), with its edge line
   inside the body's edge and its keyline along the neckline. */
export function garment(key, bodyD, L = 2, bodyRef = null) {
  // a long body outline kept once in the picture's defs is used by reference
  const B = (attrs) => (bodyRef ? `<use href="#${bodyRef}"${attrs}/>` : `<path d="${bodyD}"${attrs}/>`);
  const g = GARMENTS[key], id = uid("ga"), zid = uid("gz");
  const zone = g.cut ? `${ZONE} ${g.cut.replace(/M([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) L([\d.]+),([\d.]+) Z/, "M$1,$2 L$7,$8 L$5,$6 L$3,$4 Z")}` : ZONE;
  let s = `<clipPath id="${id}">${B("")}</clipPath><clipPath id="${zid}"><path d="${zone}"/></clipPath>`;
  // the keyline: the theme's paper, where the cloth ends on the fur at the hem (half of it shows, on
  // the fur's side); at the neck the collar meets the head itself, with no keyline between them
  s += `<g clip-path="url(#${id})"><path d="${HEM}" fill="none" stroke="@paper" stroke-width="${L >= 1 ? 2.2 : 3.6}"/><g clip-path="url(#${zid})">`;
  s += shape(zone, T(g.mat), { lo: [L >= 0 ? 2 : 0, 2.4], hi: L >= 1 ? [1, 1] : null, tier: L >= 1 ? 2 : 1 });
  s += g.on(L);
  // the edge: the body's own outline drawn inside it, in the cloth's edge tone
  s += `${B(` fill="none" stroke="@${g.mat}.ln" stroke-width="${L >= 1 ? 1.4 : 2.4}"`)}<path d="${HEM}" fill="none" stroke="@${g.mat}.ln" stroke-width="${L >= 1 ? 1.4 : 2.4}"/></g>`;
  // where the keyline meets the body's edge at the hem, the fur's own ink edge comes back over it, so no paper meets the page (the neck has no keyline: the collar meets the head)
  const mid = uid("gm");
  s += `<mask id="${mid}" maskUnits="userSpaceOnUse" x="-10" y="-10" width="120" height="120"><path d="${HEM}" fill="none" stroke="#fff" stroke-width="7"/></mask>${B(` fill="none" stroke="@ink" stroke-width="${L >= 1 ? 1.6 : 2.6}" mask="url(#${mid})"`)}</g>`;
  return s;
}

/* ---- on a head (the round picture): phase 1's head, with the garment
   between the body and the face ---- */
const u = (v) => v * 2 / 9, ux = (x) => (x - 40.5) * 2 / 9, uy = (y) => (y - 40) * 2 / 9;
export const bodyOf = (who) => HEADS[CATALOG[who].src].head.filter((p) => p.id === "body").flatMap((p) => p.subs.map((s) => path(s))).join(" ");
export function headWith(who, th, size, key, L = 2) {
  const t = theme(th), ctx = new Ctx("tw"), c = CATALOG[who], H = HEADS[c.src], ppu = size / 59.5556;
  const hair = c.warm ? WARM : t.ink;
  const fill = (cls) => ({ ink: t.ink, skin: t.ink, hair, paper: t.paper, ...MANDRILL })[cls] || t.ink;
  const draw = (p) => `<path d="${p.subs.map((s) => path(s)).join(" ")}" fill="${fill(p.cls)}"${p.subs.length > 1 ? ' fill-rule="evenodd"' : ""}/>`;
  let s = H.head.map(draw).join("") + H.under.map(draw).join("") + bandana(ctx, t, { refine: 2, ppu });
  if (key) s += garment(key, bodyOf(who), L);
  const L2 = FAR.L2;
  s += H.face.map((p) => (c.cheek && p.id === "cheek" ? `<path d="${path(L2.cheek)}" fill="${t.paper}"/>` : draw(p))).join("");
  for (const k of ["R", "L"]) {
    const e = c.eyes[k], xs = e.pts.map((q) => q[0]);
    if (k === "L" && (Math.max(...xs) - Math.min(...xs)) * ppu < 2) continue;
    if (c.ring) { const big = e.pts.map(([x, y, ...r]) => [e.iris.cx + (x - e.iris.cx) * 1.28, e.iris.cy + (y - e.iris.cy) * 1.45, ...r]); s += `<path d="${path(big)}" fill="${t.ink}"/>`; }
    s += eye(ctx, t, { refine: 2, ppu, shape: e });
  }
  const [dx, dy, k, rot = 0] = c.mouthAt, cx = ux(376), cy = uy(196);
  s += `<g transform="translate(${f(cx + u(dx))} ${f(cy + u(dy))})${rot ? ` rotate(${rot})` : ""} scale(${k}) translate(${f(-cx)} ${f(-cy)})"><path d="${path(GRIN)}" fill="${t.ink}"/><path d="${path(LAYERS.lip.subs[0])}" fill="${t.ink}"/></g>`;
  s += H.over.map(draw).join("");
  const id = uid("tc");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="46.5 6.4 39.2 39.2" width="${size}" height="${size}" aria-hidden="true"><defs>${ctx.defs.join("")}<clipPath id="${id}"><circle cx="66.11" cy="26.22" r="19.56"/></clipPath></defs><circle cx="66.11" cy="26.22" r="19.56" fill="${t.paper}"/><g clip-path="url(#${id})">${s}</g></svg>`;
  return resolve(svg, th);
}

/* ---- on the whole figure (the gorilla, phase 0's whole cut): the
   garment goes in under the keyboard, cut to the fur ---- */
export function wholeWith(th, size, key, kb = null, L = 2) {
  const inner = kb;
  const wrap = (ctx, t, ppu) => {
    const fur = ctx.defs[0] && ctx.defs[0].match(/<path id="([^"]+)" d="([^"]+)"/);
    const g = key && fur ? garment(key, fur[2], L) : "";
    return g + (inner ? inner(ctx, t, ppu) : keyboard(ctx, t, { keys: snappedKeys(Math.round(ppu * 96)) }));
  };
  if (inner && inner.widen) wrap.widen = inner.widen;
  return resolve(mark(th, { cut: "whole", size, kb: key || inner ? wrap : null }), th);
}
