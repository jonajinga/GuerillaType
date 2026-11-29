/* The round gorilla picture (the site's picture "m:head:original:own"),
   in the redrawn mark's paths: the head and shoulder cut to a disc of
   paper, as lib/og/picture.js frames it (center 338, 158 and radius 88
   of the 512 drawing; here 66.11, 26.22 and 19.56 units).

   Two values only, the theme's ink and paper (the owner, November 28,
   2026: "no grey, just black and white"). In dark they swap, and the eye
   is built for dark by its shapes (eye.mjs). */

import { Ctx, path } from "../parts/geom.mjs";
import { BODY, face } from "../parts/head.mjs";
import { theme } from "../tokens.mjs";

export const DISC = { cx: 66.11, cy: 26.22, r: 19.56 };

export function picture(themeName, { size = 128, refine = 2, band = null } = {}) {
  const t = typeof themeName === "string" ? theme(themeName) : themeName;
  const ctx = new Ctx("pic");
  const { cx, cy, r } = DISC;
  const ppu = size / (2 * r);
  let body = `<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${t.paper}"/>`;
  body += `<path d="${BODY.map((p) => path(p)).join(" ")}" fill="${t.ink}" fill-rule="evenodd"/>`;
  body += face(ctx, t, { refine, ppu, band });
  const clip = ctx.inside(`M${cx - r},${cy} A${r},${r} 0 1 0 ${cx + r},${cy} A${r},${r} 0 1 0 ${cx - r},${cy} Z`, body);
  return ctx.svg(clip, { vb: `${cx - r} ${cy - r} ${2 * r} ${2 * r}`, w: size, h: size });
}

/* Today's picture, as the site draws it (lib/og/picture.js markSvg), in
   the theme's ink and paper. */
export async function todayPicture(themeName, size = 128) {
  const t = theme(themeName);
  const P = await import("../../lib/og/picture.js");
  return P.markSvg({ cut: "head", face: "original", band: "own", size, ink: t.ink, paper: t.paper, idSeed: `today${themeName}${size}` });
}
