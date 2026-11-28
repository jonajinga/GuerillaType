/* The master mark, redrawn (E6, as the owner settled it on November 28,
   2026: "I wanted close to the original logo"; "we aren't doing pixel
   art at all vector"). Today's mark in our own paths: the head alone and
   the whole mark (the gorilla carrying the keyboard that makes the G),
   at every size, flat in two tones, the theme's ink and paper.

   Three refinements, each an overlay-level difference from today:
     1  The redraw: today's drawing, path for path in our construction,
        within a quarter unit of today's outline. Nothing else changes.
     2  A clearer eye: 1, with the eye opened a little (an iris from
        48 px, a catchlight from 96) and the grin's line evened.
     3  The knot: 2, with a knot at the tails' root.

   At 16 and 24 px the features are drawn again for the size (small.mjs),
   still vector, their edges on whole pixels. */

import { Ctx, path } from "../parts/geom.mjs";
import { BODY, HEAD, face } from "../parts/head.mjs";
import { keyboard } from "../parts/keyboard.mjs";
import { theme } from "../tokens.mjs";
import { smallHead, smallWhole } from "./small.mjs";
import * as P from "../../lib/og/picture.js";

export const SIZES = [16, 24, 32, 48, 96, 256];
export const tierFor = (px) => (px <= 24 ? 0 : px < 48 ? 1 : px < 96 ? 2 : px < 192 ? 3 : 4);
export const REFINES = [
  { id: 1, name: "1: the redraw" },
  { id: 2, name: "2: a clearer eye" },
  { id: 3, name: "3: the eye and a knot" },
];

/* The frames on the 96 grid: the whole mark fills it; the head's frame
   is a 45 unit square round the head, so the head mark fills its box. */
export const FRAME = { whole: [0, 0, 96], head: [40.6, 3.4, 45] };

/* The fur: one flat shape of ink (the holes between the legs cut out). */
const fur = (t, d) => `<path d="${d}" fill="${t.ink}"${(d.match(/M/g) || []).length > 1 ? ' fill-rule="evenodd"' : ""}/>`;

export function markBody(ctx, t, { cut = "whole", refine = 2, size = 96, band = null } = {}) {
  const tier = tierFor(size);
  const [, , side] = FRAME[cut];
  const ppu = size / side;
  const o = { refine, tier, ppu, band };
  if (cut === "head") return fur(t, path(HEAD)) + face(ctx, t, o);
  return fur(t, BODY.map((p) => path(p)).join(" ")) + face(ctx, t, o) + keyboard(ctx, t);
  return s;
}

/* An <svg> of the mark. */
export function mark(themeName, { cut = "whole", refine = 2, size = 96, band = null, label } = {}) {
  const t = typeof themeName === "string" ? theme(themeName) : themeName;
  if (size <= 24) return cut === "head" ? smallHead(t, size, { refine }) : smallWhole(t, size, { refine });
  const ctx = new Ctx(`m${cut[0]}${refine}`);
  const [x, y, s] = FRAME[cut];
  return ctx.svg(markBody(ctx, t, { cut, refine, size, band }), { vb: `${x} ${y} ${s} ${s}`, w: size, h: size, label });
}

/* Today's mark, from the site's own layers (lib/og/picture.js), in the
   same frames, for the comparison and the overlay. Today's dark rule is
   the swap; it has no drawn-for-dark version. */
export function today(themeName, { cut = "whole", size = 96, overlay } = {}) {
  const t = theme(themeName === "dark-drawn" ? "dark-swap" : themeName);
  const ink = overlay || t.ink, paper = overlay ? "none" : t.paper;
  const fill = (cls) => (cls === "ink" || cls === "band" ? ink : paper);
  const p = ([, cls, d]) => `<path fill="${fill(cls)}"${cls === "ink" ? ' fill-rule="evenodd"' : ""} d="${d}"/>`;
  let s = [...P.MARK_HEAD, ...P.MARK_BANDANA, ...P.faceParts("original")].map(p).join("");
  if (cut === "whole") s += p(P.MARK_KEYBOARD[0]) + p(P.MARK_KEYBOARD[1]) + P.MARK_KEYS.map(([x, y, w, h]) => `<rect fill="${ink}" x="${x}" y="${y}" width="${w}" height="${h}" rx="3"/>`).join("");
  const [fx, fy, fs] = FRAME[cut];
  const vb = `${40.5 + fx * 4.5} ${40 + fy * 4.5} ${fs * 4.5} ${fs * 4.5}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
}

/* Our mark and today's, outline over outline, for the owner: ours in
   the theme's ink, today's as a thin red line on top. */
export function overlay(themeName, { cut = "whole", refine = 1, size = 256 } = {}) {
  const t = theme(themeName);
  const ctx = new Ctx("ov");
  const [x, y, s] = FRAME[cut];
  const body = markBody(ctx, t, { cut, refine, size });
  const line = (d) => `<path d="${d}" fill="none" stroke="#E0302A" stroke-width="${(1.2 * s / size / 0.2222).toFixed(3)}" stroke-linejoin="round" transform="matrix(.2222 0 0 .2222 -9 -8.889)"/>`;
  const parts = [...P.MARK_HEAD, ...P.MARK_BANDANA, ...P.MARK_FACE.filter(([id]) => refine < 2 || (id !== "eye" && id !== "smile")), ...(cut === "whole" ? P.MARK_KEYBOARD : [])];
  let lines = parts.map(([, , d]) => line(d)).join("");
  if (cut === "whole") lines += P.MARK_KEYS.map(([kx, ky, w, h]) => `<rect x="${kx}" y="${ky}" width="${w}" height="${h}" rx="3" fill="none" stroke="#E0302A" stroke-width="${(1.2 * s / size / 0.2222).toFixed(3)}" transform="matrix(.2222 0 0 .2222 -9 -8.889)"/>`).join("");
  if (cut === "head") lines = ctx.inside(`M${x},${y} H${x + s} V47.6 H${x} Z`, lines);
  return ctx.svg(body + lines, { vb: `${x} ${y} ${s} ${s}`, w: size, h: size });
}
