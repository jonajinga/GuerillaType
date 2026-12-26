/* A player's gorilla for a stage, in what it wears (og/figure.js). Only
   the drawings of what is worn load; one that will not is left off, and a
   picture that is not a mark keeps the plain gorilla. Resolves to
   a function of options -> a figure, or null. */
import { figureSvgWith } from "../og/figure.js";
import { parsePicture } from "../og/picture.js";
import { loadDepotItems, outfitSvgLoaded } from "../og/outfit-lazy.js";
import { shownPicture, myBodyValue } from "../social/my-picture.js";
import { ownWorn, wornBy, bodyBy } from "../social/worn.js";

export async function ownFigure({ ink = "#0c0f13", paper = "#f4ead6" } = {}) {
  let mark = {}, worn = [];
  try { const mine = parsePicture(shownPicture()) || {}; if (mine.kind === "mark") { mark = mine; worn = ownWorn(); } } catch { /* the plain gorilla will do */ }
  return figureOf(mark, worn, () => myBodyValue(), { ink, paper });
}
/* Another player's, by their picture and what they wear. */
export function playerFigure(pic, handle, { ink = "#0c0f13", paper = "#f4ead6" } = {}) {
  let mark = {}; try { mark = parsePicture(pic) || {}; } catch { /* the plain gorilla will do */ }
  return figureOf(mark.kind === "mark" ? mark : {}, mark.kind === "mark" ? wornBy(handle) : [], () => bodyBy(handle), { ink, paper });
}
async function figureOf(mark, worn, bodyNow, { ink, paper }) {
  try { await loadDepotItems(worn); } catch { /* and without what it wears */ }
  /* frame: true asks for the player's own body, from the front and whole
     (plans/gorilla-body.md). A stage asks for it; the body is read here.
     These stages are painted and the figure's ink is dark, so a coat is its
     deep fur whatever the theme. */
  let body = ""; try { body = bodyNow(); } catch { body = ""; }
  return (o) => { try { const how = { ...o }; if (how.frame === true) { how.frame = body; how.dark = false; } return figureSvgWith(outfitSvgLoaded, { who: mark.who, band: mark.band, worn, ink, paper, seed: "sky", ...how }); } catch { return null; } };
}
