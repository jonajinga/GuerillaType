/* A picture wearing Supply Depot items, loading only the drawings of the
   items worn: each is its own small file in lib/og/depot-items/, written
   by scripts/depot-art.mjs beside depot-art.js (release 194). For a
   picture in the header (social/you-button.js) or a person's picture
   (social/person.js), so a page that shows one picture never loads the
   whole catalog's drawings. Country flags need no file here: outfit-core
   draws them from their own flag files.

   Each file is imported with this module's own query (the build's
   ?v=, scripts/version-js-imports.mjs), so an item's file is as fresh as
   the build that names it. */

import { outfitSvgWith } from "./outfit-core.js";
import { itemArtWith } from "./item-views.js";
import { flagCode } from "./flags.js";
import { dyeOf } from "./dye.js";

export { LARGE_PX, MAX_GEAR } from "./outfit-core.js";

const ID = /^[a-z0-9-]{1,64}$/;
const loaded = new Map(), missed = new Map();
/* A file that did not come (a dropped connection) is asked for again, at
   once and then by the next picture that names it, a few times in all: a
   browser may keep a failed load under its address, so each asks a new
   one. An id with no file ends as nothing. */
const TRIES = 4;
async function fetchArt(id) {
  const url = new URL(`./depot-items/${id}.js${new URL(import.meta.url).search}`, import.meta.url);
  for (let i = 0; i < 2 && !loaded.has(id); i++) {
    const n = missed.get(id) || 0;
    if (n) url.searchParams.set("again", n);
    try { loaded.set(id, (await import(url.href)).default || null); } catch {
      missed.set(id, n + 1);
      if (n + 1 >= TRIES) loaded.set(id, null);
    }
  }
}

/* Load the drawings of `ids` that have a file; an unknown id loads
   nothing and is skipped when the picture is drawn. */
export async function loadDepotItems(ids) {
  const want = (Array.isArray(ids) ? ids : []).filter((id) => typeof id === "string" && ID.test(id) && !flagCode(id) && !dyeOf(id) && !loaded.has(id));
  await Promise.all(want.map(fetchArt));
}

/* An item's drawing once loadDepotItems has loaded it, or null (release
   196: a background, a cursor, a nameplate or an effect, which the page
   draws itself with lib/og/item-views.js). */
export const depotItemArt = (id) => loaded.get(id) || null;

/* Drawn from what is loaded (call loadDepotItems first): one item on its
   card (item-views.js itemArtWith), or a picture wearing `opts.worn`. */
const loadedArt = (id) => loaded.get(id) || undefined;
export const itemArtLoaded = (id, opts = {}) => itemArtWith(loadedArt, id, opts);
export const outfitSvgLoaded = (opts = {}) => outfitSvgWith(loadedArt, opts);

/* outfitSvg, after loading what `opts.worn` names. */
export async function outfitSvgLazy(opts = {}) {
  await loadDepotItems(opts.worn);
  return outfitSvgWith((id) => loaded.get(id) || undefined, opts);
}
