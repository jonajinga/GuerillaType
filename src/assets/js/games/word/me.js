/* The player's own gorilla, in what it wears, for the word games' stages
   (og/figure.js). A picture that is not a mark keeps the plain gorilla. Only
   the worn items' drawings load; one that will not come is left off.

     await loadMe()             once, before a stage opens
     gorilla(tall, { view, pose, face, lit })   a picture kept at its size

   A face asked for by the stage (glad, tired) stands in for the player's own
   only at the end of a round. */
import { figureSvgWith } from "../../og/figure.js";
import { parsePicture } from "../../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../../og/outfit-lazy.js";
import { shownPicture } from "../../social/my-picture.js";
import { ownWorn } from "../../social/worn.js";
import { keep } from "./stage.js";

let me = { band: "own" };
export async function loadMe(plain = {}) {
  const mine = parsePicture(shownPicture()) || {}, mark = mine.kind === "mark" ? mine : {}, worn = mark.kind ? ownWorn() : [];
  try { await loadDepotItems(worn); } catch { /* the plain gorilla will do */ }
  me = { who: mark.who, face: mark.face, band: mark.band, worn, ...plain };
}
export const gorilla = (tall, o = {}) => keep(figureSvgWith(outfitSvgLoaded, { ...me, ink: "#15110f", paper: "#f4ead6", size: 430, seed: "word", ...o }).svg, tall);
