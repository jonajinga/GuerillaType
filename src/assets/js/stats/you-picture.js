/* Your rank's patch on your picture beside Your stats (23 November
   2026; plans/boards.md, "Your picture, front and center"). The picture
   itself is the header's (partials/nav/you-early.njk draws every
   [data-you-nav] before the first paint, social/you-button.js keeps
   it); this adds the patch, as every picture of 32 px or more has one,
   from this browser's level (share/share-handle.js, shareRank), outside
   the disc, so a new drawing of the picture leaves it. */

import { shareRank } from "../share/share-handle.js";
import { patchNode } from "../social/rank-tag.js";

const mounted = new WeakSet();
export function mountStatsPicture(box = document.querySelector("[data-stats-you-patch]")) {
  if (!box || mounted.has(box)) return;
  mounted.add(box);
  let shown = "";
  const paint = () => {
    const n = shareRank();
    const key = n ? String(n) : "";
    if (key === shown) return;
    shown = key;
    box.textContent = "";
    const p = n ? patchNode(n) : null;
    if (p) box.append(p);
  };
  paint();
  for (const ev of ["gt:profiles-saved", "gt:synced", "gt:profile-added", "gt:profile-deleted"]) window.addEventListener(ev, paint);
  window.addEventListener("storage", paint);
}
