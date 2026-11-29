/* A person, as the site draws one (plans/quiet.md, P4; plans/boards.md,
   release 38).

   With a picture (A1 to A10), the disc holds it: the mark with the cut,
   face and bandana the person chose (lib/og/picture.js), or a background
   picture or a book cover, cut to a circle. Somebody else's picture
   reaches this page only while their public profile is on (A10): the
   account service sends none otherwise.

   With none, the disc holds the first letter of the handle (A7), in one
   of three tones taken from the handle, so a list of people is not a
   column of one grey; the tone is the handle's own and is the same
   wherever that person shows. A handle is generated, never typed, so its
   first letter is a letter of a word from the site's own lists.

   Ink and paper follow the viewer's theme; only the bandana keeps its
   color (CLAUDE.md; components/social.css sets --pic-ink and
   --pic-paper on the disc). */

import { parseServedPicture, markSvg, ownerSvg } from "../og/picture.js";
import { patchNode, rankFor } from "./rank-tag.js";

/* The rank's patch at the lower left (plans/guerrilla-theme.md,
   "Approvals of 22 November 2026"), over the letter or the picture,
   breaking the circle a little. A disc under 32 px hides it
   (components/social.css). */
function addPatch(el, rankNo) {
  const p = patchNode(rankNo);
  if (!p) { delete el.dataset.rankPatch; return; }
  el.dataset.rankPatch = p.dataset.rank;
  el.append(p);
}

const tone = (handle) => {
  let h = 0;
  for (const c of String(handle || "")) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h % 3;
};

/* The CSS that draws a background picture or a cover in a disc, or ""
   when it is not one of the site's (any more). The lists are large, so
   they are read only when somebody's picture is one of them. */
export async function backgroundPictureCss(id) {
  try {
    const B = await import("../engine/backgrounds.js");
    if (B.isCoverBackground(id)) {
      const { coverFileOf } = await import("../engine/cover-backgrounds.js");
      const url = await coverFileOf(id);
      return url ? `background-image:url(${url});background-size:cover;background-position:50% 30%` : "";
    }
    const b = B.backgroundById(id);
    if (!b) return "";
    if (B.isSpaceBackground(b)) {
      const { spaceThumb } = await import("../engine/space-backgrounds.js");
      const t = spaceThumb(b);
      return t ? t.css : "";
    }
    const [x, y] = b.focus || [0.5, 0.5];
    return `background-image:url(${B.backgroundFiles(b).thumb});background-size:cover;background-position:${x * 100}% ${y * 100}%`;
  } catch {
    return "";
  }
}

/* Write a handle's letter and tone, or a picture, into a disc already in
   the page. `pic` is a picture id ("m:head:grin:teal", "bg:twilight"),
   or nothing for the letter. `rankNo`, from the account service beside
   the codename (social/rank-tag.js), adds the rank's patch. */
let stamps = 0;
/* `worn`, for your own picture only: the Supply Depot items it wears
   (social/my-outfit.js), drawn over the mark's head by lib/og/outfit.js,
   which is loaded only when something is worn. The disc's size decides
   what shows: gear that breaks the circle only from 96 px up. */
export function fillDisc(el, handle, pic, rankNo, worn) {
  if (!el) return;
  rankNo = rankFor(handle, rankNo);
  const stamp = String(++stamps);
  el.dataset.picStamp = stamp;
  el.removeAttribute("style");
  delete el.dataset.pic;
  el.textContent = ((String(handle || "").match(/[A-Za-z0-9]/) || [""])[0]).toUpperCase();
  el.dataset.tone = String(tone(handle));
  delete el.dataset.rankPatch;
  /* An id the account service sent, or one already checked by
     parsePicture. The service sent the owner's beret ("owner") until
     release 205 and sends it no more (workers/api/src/social/
     owner-picture.ts); it is still read, so an answer cached before
     then draws. No link or profile can carry it: parsePicture refuses it. */
  const p = parseServedPicture(pic);
  if (!p) { addPatch(el, rankNo); return; }
  if (p.kind === "owner") {
    el.dataset.pic = "mark";
    el.innerHTML = ownerSvg({ size: 64, base: p.base });
    addPatch(el, rankNo);
    return;
  }
  if (p.kind === "mark") {
    el.dataset.pic = "mark";
    el.innerHTML = markSvg({ cut: p.cut, face: p.face, band: p.band, who: p.who, size: 64 });
    addPatch(el, rankNo);
    if (Array.isArray(worn) && worn.length && p.cut !== "whole") dress(el, p, worn, stamp, rankNo);
    return;
  }
  addPatch(el, rankNo);
  backgroundPictureCss(p.id).then((css) => {
    /* A newer fill since this one began wins; an unknown picture keeps
       the letter. */
    if (!css || el.dataset.picStamp !== stamp) return;
    el.textContent = "";
    el.dataset.pic = "bg";
    el.setAttribute("style", css);
    addPatch(el, rankNo);
  });
}

async function dress(el, p, worn, stamp, rankNo) {
  try {
    /* Only the worn items' drawings load (lib/og/outfit-lazy.js). */
    const { outfitSvgLazy } = await import("../og/outfit-lazy.js");
    if (el.dataset.picStamp !== stamp) return;
    const px = Math.round(el.getBoundingClientRect().width) || 64;
    const svg = await outfitSvgLazy({ cut: p.cut, face: p.face, band: p.band, who: p.who, worn, size: px, seed: "d" });
    if (!/data-outfit/.test(svg)) return;
    el.innerHTML = svg;
    el.dataset.pic = "outfit";
    addPatch(el, rankNo);
  } catch { /* the plain picture stays */ }
}

/* A new disc. It says nothing to a screen reader: the handle beside it does. */
export function discNode(handle, extra = "", pic, rankNo) {
  const s = document.createElement("span");
  s.className = "disc" + (extra ? " " + extra : "");
  s.setAttribute("aria-hidden", "true");
  fillDisc(s, handle, pic, rankNo);
  return s;
}
