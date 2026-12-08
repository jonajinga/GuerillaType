/* What Field's outside takes from the art's inside scene and its painter, kept here so the outside's chunk never
   reaches the figures or the inside house (scripts/quarters-art.mjs maps both modules to this file). */

/* The scene library writes a token for each rug and each desk thing; the outside paints with neither, so it takes no rugs
   and no desk tokens, and the inside's modules that name them are never loaded for it. */
export const RUG_IDS = [];
export const localVars = () => ({});

/* the ink and paper a character keeps in a scene; the outside holds no character, so this only keeps the import whole */
export const MARK_STYLE = "--ink-c:var(--sx-mark-ink);--paper-c:var(--sx-mark-paper);--band-c:var(--sx-band)";

/* Shadows that share an opacity and a blur become one path, so the outside draws far fewer elements. */
export function mergeShadows(list) {
  const by = new Map();
  for (const m of list.join("").matchAll(/<path d="([^"]*)" fill="var\(--sx-shadow\)" fill-opacity="([^"]*)" filter="url\(#(\w+)\)"\/>/g)) { const k = `${m[2]}|${m[3]}`; by.set(k, (by.get(k) || "") + m[1]); }
  return [...by].map(([k, d]) => { const [op, f] = k.split("|"); return `<path d="${d}" fill="var(--sx-shadow)" fill-opacity="${op}" filter="url(#${f})"/>`; }).join("");
}

/* The things of the Door, the Roof and the Yard (iso/art/outside/outside-things.js) are a chunk of their own. The two
   outsides ask for them here; until the page has fetched the chunk and handed it in (setOutsideThings), they add
   nothing, and the outside is drawn as it is without them. */
let THINGS = null;
export const setOutsideThings = (m) => { THINGS = m; };
export const outsideThings = (kind, things, ctx) => THINGS ? THINGS.outsideThings(kind, things, ctx) : { nodes: [], flats: [], door: null, placed: [] };
/* the same for the Treehouse village and the Houseboat, whose things come back as marks for the kit's own render */
export const isoThings = (key, ids, ctx) => THINGS ? THINGS.isoThings(key, ids, ctx) : { sprites: [], placed: [], has: {}, A: null };
