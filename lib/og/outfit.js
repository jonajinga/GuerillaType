/* A picture wearing Supply Depot items, with every item's drawing at
   hand (lib/og/depot-art.js): for the pages that show the whole catalog
   (the Supply Depot, the Cache, the Trading Post) and the cards. The
   drawing itself is outfit-core.js; a page that shows only a worn
   picture uses outfit-lazy.js, which loads only the worn items. */

import { DEPOT_ART } from "./depot-art.js";
import { outfitSvgWith } from "./outfit-core.js";
import { backgroundSvg, cursorSvg, nameplateSvg, effectSvg } from "./item-views.js";

export { LARGE_PX, MAX_GEAR, drawingFor, countryFlagArt, outfitSvgWith } from "./outfit-core.js";

export const outfitSvg = (opts = {}) => outfitSvgWith((id) => DEPOT_ART[id], opts);

/* One item on its card (release 195): a piece drawn in the picture, on
   the picture, as outfitSvg draws it; a background, a cursor, a nameplate
   or an effect in its own box, `size` wide (a nameplate carries `rank`
   and `handle`, an effect shows its still frame). */
export function itemArtSvg(id, opts = {}) {
  const a = DEPOT_ART[id];
  const size = Math.max(16, Number(opts.size) || 96), seed = opts.seed || "ia";
  if (a && a.kind === "background") return backgroundSvg(a, { width: Math.round(size * 1.5), height: Math.round(size * 0.75), seed });
  if (a && a.kind === "cursor") return `<span class="item-cursor-line" style="--cursor-h:${Math.round(size * 0.5)}px">Aa${cursorSvg(a, { height: Math.round(size * 0.5), seed })}</span>`;
  if (a && a.kind === "nameplate") return nameplateSvg(a, { width: Math.round(size * 1.5), rank: opts.rank || "Recruit", handle: opts.handle || "Your handle", seed, bars: !opts.words });
  if (a && a.kind === "effect") return effectSvg(a, { width: Math.round(size * 1.4), seed });
  return outfitSvg({ ...opts, worn: [id] });
}
