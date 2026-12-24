/* The player's own gorilla for a stage, in what it wears (og/figure.js). Only
   the drawings of what is worn load; one that will not is left off, and a
   picture that is not a mark keeps the plain gorilla. Resolves to
   figureOf(options) -> a figure, or null. */
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { shownPicture } from "../social/my-picture.js";
import { ownWorn } from "../social/worn.js";

export async function ownFigure({ ink = "#0c0f13", paper = "#f4ead6" } = {}) {
  let mark = {}, worn = [];
  try { const mine = parsePicture(shownPicture()) || {}; if (mine.kind === "mark") { mark = mine; worn = ownWorn(); } } catch { /* the plain gorilla will do */ }
  try { await loadDepotItems(worn); } catch { /* and without what it wears */ }
  return (o) => { try { return figureSvgWith(outfitSvgLoaded, { who: mark.who, band: mark.band, worn, ink, paper, seed: "sky", ...o }); } catch { return null; } };
}
