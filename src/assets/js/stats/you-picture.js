/* Your rank's patch on your picture beside Your stats (23 November
   2026; plans/boards.md, "Your picture, front and center"). The picture
   itself is the header's (partials/nav/you-early.njk draws every
   [data-you-nav] before the first paint, social/you-button.js keeps
   it), copied in by copyYouPicture below; this adds the patch, as every picture of 32 px or more has one,
   from this browser's level (share/share-handle.js, shareRank), outside
   the disc, so a new drawing of the picture leaves it. */

import { shareRank } from "../share/share-handle.js";
import { patchNode } from "../social/rank-tag.js";

/* Every id in a drawing given a suffix, with every reference to it
   (url(#id), href="#id"), so a copy never shares an id with the drawing
   it came from: a clip, an eye or an outfit's pattern found under the
   header's id would draw from the header's copy, or from nothing. */
function ownIds(html, tag) {
  const ids = [...new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]))];
  if (!ids.length) return html;
  const esc = (x) => x.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const re = new RegExp(`(\\sid="|#)(${ids.map(esc).sort((a, b) => b.length - a.length).join("|")})(?=["')])`, "g");
  return html.replace(re, (_, pre, id) => `${pre}${id}-${tag}`);
}

/* The picture itself, copied from the header's (30 November 2026,
   release 238). On /stats/ the page's own early script copies it before
   the first paint. In the Stats dialog over another page (panels.js),
   the page's scripts do not run and the header's early script ran long
   before the dialog was made, so the disc stayed an empty gray circle
   with the rank's patch beside it. This copies it whenever Stats
   mounts, in both. A change of picture later draws every [data-you-nav]
   again (social/you-button.js), this one too. */
export function copyYouPicture(disc, from = document.querySelector("#site-header [data-you-nav]")) {
  if (!disc || !from || disc === from) return;
  for (const a of ["style", "data-pic", "data-tone"]) {
    if (from.hasAttribute(a)) disc.setAttribute(a, from.getAttribute(a));
    else disc.removeAttribute(a);
  }
  disc.innerHTML = ownIds(from.innerHTML, "stats");
}

const mounted = new WeakSet();
export function mountStatsPicture(box = document.querySelector("[data-stats-you-patch]")) {
  if (!box || mounted.has(box)) return;
  mounted.add(box);
  copyYouPicture(box.parentElement && box.parentElement.querySelector("[data-you-nav]"));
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
