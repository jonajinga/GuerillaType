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
