/* A picture wearing Supply Depot items, with every item's drawing at
   hand (lib/og/depot-art.js): for the pages that show the whole catalog
   (the Supply Depot, the Cache, the Trading Post) and the cards. The
   drawing itself is outfit-core.js; a page that shows only a worn
   picture uses outfit-lazy.js, which loads only the worn items. */

import { DEPOT_ART } from "./depot-art.js";
import { outfitSvgWith } from "./outfit-core.js";
import { itemArtWith } from "./item-views.js";

export { LARGE_PX, MAX_GEAR, drawingFor, countryFlagArt, outfitSvgWith, neckShift } from "./outfit-core.js";

export const outfitSvg = (opts = {}) => outfitSvgWith((id) => DEPOT_ART[id], opts);

/* One item on its card (release 195): lib/og/item-views.js itemArtWith,
   with every item's drawing at hand. */
export const itemArtSvg = (id, opts = {}) => itemArtWith((x) => DEPOT_ART[x], id, opts);
