/* The picture on a key (December 2026). The artisan key once called the
   gorilla wears its owner's own picture on Escape: the head, face and bandana
   they chose, in a circle, as the header shows it, and with what the header
   can show of what it wears from the Shop (large gear is left off a picture
   this small, lib/og/outfit-core.js). A person with no picture, or with a
   background or a book cover for one, gets the site's own head.

   On somebody's public page the key wears that person's picture, whose id the
   page was given (`pic`); everywhere else it is the reader's own. The drawing
   loads only when a keyboard wears the key. */

import { getActive } from "../profiles.js";
import { myPicture } from "../social/my-picture.js";

const WORN = /^[a-z0-9-]{1,64}$/;

/* The picture as an SVG string, or "" when it cannot be drawn. `ink` and
   `paper` are the theme's, unless given. */
export async function faceMark({ pic, ink, paper, size = 48 } = {}) {
  try {
    const own = pic === undefined, p = own ? getActive() : null;
    const { parsePicture, markSvg, DEFAULT_MARK } = await import("../og/picture.js");
    const got = parsePicture(own ? myPicture(p) : pic), mark = got && got.kind === "mark" ? got : DEFAULT_MARK;
    const o = { cut: "head", face: mark.face, band: mark.band, who: mark.who, size, ink, paper };
    const outfit = own && got === mark && p && p.preferences && p.preferences.outfit;
    const worn = (Array.isArray(outfit) ? outfit : []).filter((id) => typeof id === "string" && WORN.test(id));
    if (!worn.length) return markSvg({ ...o, idSeed: "key-" });
    const { outfitSvgLazy } = await import("../og/outfit-lazy.js");
    return await outfitSvgLazy({ ...o, worn, seed: "key" });
  } catch { return ""; }
}

/* The same picture set in a drawing: its middle at cx, cy, and `d` across. */
export const placed = (svg, cx, cy, d) => svg.replace(/^<svg ([^>]*?)width="[^"]*" height="[^"]*"/, (m, before) => `<svg ${before}x="${+(cx - d / 2).toFixed(2)}" y="${+(cy - d / 2).toFixed(2)}" width="${+d.toFixed(2)}" height="${+d.toFixed(2)}"`);
