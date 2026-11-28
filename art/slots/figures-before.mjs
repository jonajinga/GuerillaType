/* (Kept only for the board's before pictures: the figures as they were before the G board was cut into its case and the collar raised to the head.)
 The whole figures of the ten characters (phase 6, decision 3 of the
   slots board): each character's phase 1 head on the mark's whole body,
   with the G board in it as the mark has, so the Keyboard and Torso
   slots can be fitted on all ten.

   The body language is the gorilla's (phase 0's whole cut: the stance,
   the legs, the back): one body for all ten, as every head already shares
   the mark's band and shoulders. Below the neckline (torso.mjs, ZONE) the
   figure is that body, in the character's own hair (the warm orangutans'
   #B0521F kept); above it, the character's own head from phase 1, its
   face, its two eyes and its mouth. Flat ink and paper, the colored
   mandrill's red, blue and gold kept. A keyboard (parts/qwerty.mjs) brings
   its own wider body, as it does for the mark. */

import { theme } from "../tokens.mjs";
import { Ctx, path, compactSvg, mergeRuns } from "../parts/geom.mjs";
import { CATALOG, WARM, MANDRILL } from "../phase1/heads.mjs";
import { HEADS } from "../phase1/head-points.mjs";
import { eye } from "../parts/eye.mjs";
import { bandana } from "../parts/bandana.mjs";
import { GRIN } from "../parts/head.mjs";
import { LAYERS } from "../parts/mark-points.mjs";
import { FAR } from "../parts/fareye.mjs";
import { markBody } from "../phase0/mark.mjs";
import { keyboard } from "../parts/keyboard.mjs";
import { snappedKeys } from "../phase0/small.mjs";
import { f, uid, resolve } from "../depot/items1/kit.mjs";
import { garment, GARMENTS } from "./torso-before.mjs";
import { CASE, NOTCH } from "../parts/keyboard.mjs";
import { qwerty, layoutFull, plateD } from "../parts/qwerty.mjs";
import { shape, T, rr } from "../depot/items1/kit.mjs";
import { taper } from "../parts/stroke.mjs";

/* How a garment holds the board (the owner, November 28, 2026: "the
   keyboards will need to blend with these outfits"; art/STANDARD.md,
   section 6a). The cloth goes behind the case: a dark seam where it
   tucks under, the case's shadow on the cloth in the cloth's own shadow
   tone, folds where the case presses, a sling from the shoulder to the
   case's corner; the G's bar shows the cloth through it. At 48 px and
   under only the seam, the shadow and the bar remain. */
export const STRAPS = { shirt: "leather", sweater: "leather", vest: "khaki", jacket: "leather", flak: "olive", parade: "gold" };
/* The keycap set and case that go with each garment (the G board stays
   the theme's ink and paper, which goes with all of them). */
export const MATCH = {
  shirt: { colorway: "retro", case: "walnut", why: "warm beige keys and walnut with khaki" },
  sweater: { colorway: "white", case: "walnut", why: "white keys and walnut with the red knit" },
  vest: { colorway: "matcha", case: "silver", why: "sage keys and silver with sand" },
  jacket: { colorway: "olive", case: "graphite", why: "olive and sand keys and graphite with olive drab" },
  flak: { colorway: "carbon", case: "graphite", why: "carbon keys and graphite with the field green" },
  parade: { colorway: "navy", case: null, why: "navy and brass keys with the navy coat and its brass" },
};
function wrapBoard(key, caseD, notchD, furD, L, box) {
  const g = GARMENTS[key], m = g.mat, zid = uid("wz");
  let s = `<clipPath id="${zid}"><path d="M-4,-4 H42 C43,22 47,31 54,37 C60,41.6 67,45 76,46.6 C84,47.2 92,47.6 100,47.6 V68 C76,71.6 60,71.6 44,70 C28,68.4 10,71 -4,72 Z"/></clipPath>`;
  let on = `<path d="${caseD}" fill="@${m}.lo" transform="translate(1.6 2.2)"/>`;
  on += `<path d="${caseD}" fill="none" stroke="@${m}.dk" stroke-width="${L >= 1 ? 2.4 : 3}"/>`;
  // the garment's front edge runs from the collar down to the case and goes behind it
  const fe = `M${f(62)},${f(45.6)} C${f(64)},${f(48)} ${f(Math.min(box.x1 - 2, 72))},${f(box.y0 - 2)} ${f(box.x1 - 3)},${f(box.y0 + 2)}`;
  if (L >= 0) on += `<path d="${fe}" fill="none" stroke="@${m}.dk" stroke-width="${L >= 1 ? 1.2 : 2}" stroke-linecap="round"/>` + (L >= 1 ? `<path d="${fe}" fill="none" stroke="@${m}.hi" stroke-width=".6" transform="translate(-.9 -.3)"/>` : "");
  if (L >= 1) {
    // folds where the case presses the cloth: a shade and its lit edge
    const b = box;
    for (const d of [`M${f(b.x0)},${f(b.y0 + b.h * 0.28)} C${f(b.x0 - 3)},${f(b.y0 + b.h * 0.34)} ${f(b.x0 - 6)},${f(b.y0 + b.h * 0.3)} ${f(b.x0 - 9)},${f(b.y0 + b.h * 0.2)}`, `M${f(b.x0 + b.w * 0.12)},${f(b.y1)} C${f(b.x0 + b.w * 0.08)},${f(b.y1 + 2)} ${f(b.x0 + b.w * 0.02)},${f(b.y1 + 3)} ${f(b.x0 - 4)},${f(b.y1 + 3.4)}`, `M${f(b.x1)},${f(b.y0 + b.h * 0.5)} C${f(b.x1 + 2)},${f(b.y0 + b.h * 0.56)} ${f(b.x1 + 3.4)},${f(b.y0 + b.h * 0.68)} ${f(b.x1 + 4)},${f(b.y0 + b.h * 0.82)}`])
      on += `<path d="${d}" fill="none" stroke="@${m}.hi" stroke-width=".7" stroke-linecap="round" transform="translate(-.6 -.6)"/><path d="${d}" fill="none" stroke="@${m}.lo" stroke-width="1" stroke-linecap="round"/>`;
  }
  // the shadow, the tuck and the folds, and the sling, stay a stroke's width inside the silhouette, so the fur's ink edge still meets the page
  const sm = uid("ws");
  s += `<mask id="${sm}" maskUnits="userSpaceOnUse" x="-4" y="-4" width="104" height="104"><use href="#${furD}" fill="#fff" stroke="#000" stroke-width="3.2"/></mask>`;
  s += `<g mask="url(#${sm})"><g clip-path="url(#${zid})">${on}</g></g>`;
  // the sling: from the shoulder at the collar to the case's top left corner, its end under the case
  if (L >= 1) {
    const b = box, st = STRAPS[key];
    const pts = [[52, 39.4], [45.4, 29.6], [Math.min(36, b.x0 + 12), Math.min(b.y0 - 3.2, 29)], [b.x0 + 3.4, b.y0 + 2.4]];
    s += `<g mask="url(#${sm})"><path d="${taper(pts, 3.6)}" fill="@${st}.ln" stroke="@${st}.ln" stroke-width="1"/>${shape(taper(pts, 3.6), T(st), { lo: [0.4, 0.8], tier: 1 })}<path d="${taper(pts.slice(0, 3), 0.5)}" fill="@${st}.hi" transform="translate(0 -.9)"/></g>`;
    s += `<path d="${rr(b.x0 + 5.6, b.y0 - 2.8, 4.2, 3.4, 0.9)}" fill="@brass" stroke="@brass.ln" stroke-width=".5"/>`;
  }
  return { under: s, bar: notchD ? `<g clip-path="url(#${zid})">${shape(notchD, T(m), { lo: [-0.9, -1.1], tier: 1 })}</g>` : "" };
}
const boxOf = (x0, y0, x1, y1) => ({ x0, y0, x1, y1, w: x1 - x0, h: y1 - y0 });
const G_BOX = boxOf(Math.min(...CASE.map((p) => p[0])), Math.min(...CASE.map((p) => p[1])), Math.max(...CASE.map((p) => p[0])), Math.max(...CASE.map((p) => p[1])));

/* The body below the neckline, and the head above it (the neckline of torso.mjs). */
const BELOW = "M-4,-4 H42 C43,22 47,31 54,37 C60,41.6 67,45 76,46.6 C84,47.2 92,47.6 100,47.6 V100 H-4 Z";
const ABOVE = "M42,-4 C43,22 47,31 54,37 C60,41.6 67,45 76,46.6 C84,47.2 92,47.6 100,47.6 V-4 Z";
const u = (v) => v * 2 / 9, ux = (x) => (x - 40.5) * 2 / 9, uy = (y) => (y - 40) * 2 / 9;

/* The whole figure: who, a theme, a size; kb a keyboard (qwerty), garment a torso.mjs key. */
export function figure(who = "gorilla", th = "light", size = 256, { kb = null, kbCfg = null, garment: gkey = null, L = size < 64 ? 0 : size < 150 ? 1 : 2, blend = true } = {}) {
  if (kbCfg && !kb) kb = qwerty(kbCfg);
  const t = theme(th), mctx = new Ctx(`wm${who.length}`), ctx = new Ctx(`wf${who.length}`), c = CATALOG[who], H = HEADS[c.src], ppu = size / 96;
  const hair = c.warm ? WARM : t.ink;
  // (the head's clip reaches a hair past the neckline, so no seam shows where the two meet)
  // the body: phase 0's whole body (widened for a full keyboard), and its keys
  let furD = "", keys = "";
  // the keys' own defs are kept; the mark's face, drawn by markBody, is not used
  let kbDefs = [];
  const wrap = (cx, tt, p) => { const m = cx.defs[0] && cx.defs[0].match(/<path id="[^"]+" d="([^"]+)"/); furD = m ? m[1] : ""; const n = cx.defs.length; keys = kb ? kb(cx, tt, p) : keyboard(cx, tt, { keys: snappedKeys(size) }); kbDefs = cx.defs.slice(n); return ""; };
  if (kb && kb.widen) wrap.widen = kb.widen;
  markBody(mctx, t, { cut: "whole", size, kb: wrap });
  ctx.defs.push(...kbDefs);
  const furId = uid("fur");
  ctx.defs.push(`<path id="${furId}" d="${furD}" fill-rule="evenodd"/>`);
  const fill = (cls) => ({ ink: t.ink, skin: t.ink, hair, paper: t.paper, ...MANDRILL })[cls] || t.ink;
  const draw = (p) => `<path d="${p.subs.map((s) => path(s)).join(" ")}" fill="${fill(p.cls)}"${p.subs.length > 1 ? ' fill-rule="evenodd"' : ""}/>`;
  const below = uid("fb"), above = uid("fa");
  let s = `<clipPath id="${below}"><path d="${BELOW}"/></clipPath><clipPath id="${above}"><path d="${ABOVE}" transform="translate(-.9 .9)"/></clipPath>`;
  s += `<g clip-path="url(#${below})"><use href="#${furId}" fill="${hair}"/></g>`;
  s += `<g clip-path="url(#${above})">${H.head.map(draw).join("")}${H.under.map(draw).join("")}</g>`;
  s += bandana(ctx, t, { refine: 2, ppu });
  let bar = "";
  if (gkey) {
    s += resolve(garment(gkey, furD, L, furId), th);
    if (blend) {
      const P = kbCfg ? layoutFull(kbCfg.layout || "60").plate : null;
      const caseD = P ? plateD(P) : path(CASE), box = P ? boxOf(P.x, P.y, P.x + P.w, P.y + P.h) : G_BOX;
      const w = wrapBoard(gkey, caseD, P ? null : path(NOTCH), furId, L, box);
      s += resolve(w.under, th); bar = resolve(w.bar, th);
    }
  }
  s += H.face.map((p) => (c.cheek && p.id === "cheek" ? `<path d="${path(FAR.L2.cheek)}" fill="${t.paper}"/>` : draw(p))).join("");
  for (const k of ["R", "L"]) {
    const e = c.eyes[k], xs = e.pts.map((q) => q[0]);
    if (k === "L" && (Math.max(...xs) - Math.min(...xs)) * ppu < 2) continue;
    if (c.ring) { const big = e.pts.map(([x, y, ...r]) => [e.iris.cx + (x - e.iris.cx) * 1.28, e.iris.cy + (y - e.iris.cy) * 1.45, ...r]); s += `<path d="${path(big)}" fill="${t.ink}"/>`; }
    s += eye(ctx, t, { refine: 2, ppu, shape: e });
  }
  const [dx, dy, k, rot = 0] = c.mouthAt, cx = ux(376), cy = uy(196);
  s += `<g transform="translate(${f(cx + u(dx))} ${f(cy + u(dy))})${rot ? ` rotate(${rot})` : ""} scale(${k}) translate(${f(-cx)} ${f(-cy)})"><path d="${path(GRIN)}" fill="${t.ink}"/><path d="${path(LAYERS.lip.subs[0])}" fill="${t.ink}"/></g>`;
  s += H.over.map(draw).join("");
  // the G's bar is the body showing through the case: in the warm orangutans it is their hair
  if (c.warm && !kb) keys = keys.replace(/^(<path d="[^"]*" fill="[^"]+"\/><path d="[^"]*" fill=")([^"]+)/, `$1${WARM}`);
  s += keys + bar;
  return compactSvg(ctx.svg(mergeRuns(s), { vb: "0 0 96 96", w: size, h: size }), 1);
}
