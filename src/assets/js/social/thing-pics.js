/* A thing's picture, for a page that shows gear and keyboards outside the
   Shop, Your items and Trades (the Wishlist, a public page): alone, and
   on you when you try it on. Each drawing comes when it is asked for. */
import { getActive } from "../profiles.js";
import { myCoat } from "../social/my-picture.js";
import { coatSvg } from "../og/picture.js";
import { ownedIds, tryOn } from "../engine/depot.js";
import { isKeyboardId, sheetPic, fillKeyboards } from "../keyboards/draw.js";
import { hasPortrait, portraitSvg, portraitMark, fillPortraits } from "../util/shop-portrait.js";
import { parsePicture } from "../og/picture.js";
/* The picture a person shows: the one chosen, or the one their profile draws (social/my-picture.js). */
import { shownPicture } from "./my-picture.js";
import { htmlEscape } from "../util/dom.js";
import { myWorn } from "./my-outfit.js";

/* Markup for a row or a tile, drawn by fillThings once it is on the page. */
export const thingMark = (id, size) => (isKeyboardId(id) ? `<span class="kb-art" data-kb="${htmlEscape(id)}" data-kb-view="portrait" data-kb-width="${size}"></span>` : hasPortrait(id) ? portraitMark(id, size) : "");
export function fillThings(host) { fillKeyboards(host); fillPortraits(host); }
/* For the sheet: a function giving a promise of the drawing. */
export const thingPic = (id, size = 160) => (isKeyboardId(id) ? () => sheetPic(id) : () => portraitSvg(id, size));
export const thingWide = (id) => isKeyboardId(id);
export const tryPic = (id) => async () => {
  const m = await import("../og/outfit-lazy.js"), p = getActive();
  const pic = parsePicture(shownPicture(p));
  const who = pic && pic.kind === "mark" ? { who: pic.who, face: pic.face, band: pic.band } : { who: "gorilla", face: "original", band: "own" };
  const worn = tryOn(myWorn(), id, ownedIds(p)).worn;
  await m.loadDepotItems(worn);
  return coatSvg(m.outfitSvgLoaded({ ...who, cut: "head", worn, size: 200, seed: "tt" }), myCoat(who.who));
};
