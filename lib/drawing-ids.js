/* The ids inside a drawing set in a page (the coin's gradients, the
   logbook's and the medal's clips; src/_data/depotArt.js). Each copy
   needs ids of its own. They were numbered across the whole build, so a
   page's ids hung on how many pages were drawn before it: one new page
   changed every page after it, and none of those was found in the
   minifier's cache (scripts/lib/html-min-cache.mjs). Now the drawing
   carries a mark, and the build's last transform before the minifier
   writes the id: the kind, five characters made from the page's address,
   and the copy's place on the page. No two pages share an id, so a
   drawing one page takes from another never meets its own.

   Runs in Node only. */
import { createHash } from "node:crypto";

export const mark = (kind, n) => `${kind}-n${n}n-`;
const MARK = /\b(pg|lb|h)-n(\d+)n-/g;

export function drawingIds(text, outputPath) {
  if (!text.includes("n-")) return text;
  let page = "";
  const places = new Map(), counts = {};
  return text.replace(MARK, (m, kind) => {
    page ||= createHash("sha1").update(outputPath).digest("hex").slice(0, 5);
    if (!places.has(m)) places.set(m, `${kind}${page}${(counts[kind] = (counts[kind] || 0) + 1).toString(36)}`);
    return places.get(m);
  });
}
