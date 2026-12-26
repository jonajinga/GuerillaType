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
import { shownPicture, myBodyValue } from "../../social/my-picture.js";
import { ownWorn } from "../../social/worn.js";
import { keep } from "./stage.js";

let me = { band: "own" };
export async function loadMe(plain = {}) {
  const mine = parsePicture(shownPicture()) || {}, mark = mine.kind === "mark" ? mine : {}, worn = mark.kind ? ownWorn() : [];
  try { await loadDepotItems(worn); } catch { /* the plain gorilla will do */ }
  /* The player's own body (plans/gorilla-body.md): where a stage shows the
     whole figure from the front, it stands in the person's own build, coat,
     and stance. These stages are painted and the figure's ink is dark on
     all of them, so a coat is its deep fur whatever the theme. */
  let frame = ""; try { frame = myBodyValue(); } catch { frame = ""; }
  me = { who: mark.who, face: mark.face, band: mark.band, worn, frame, dark: false, ...plain };
}
/* A framed figure is mostly room round the body (og/figure.js),
   so it is kept taller, by the number the figure itself gives, and the body stands as tall as the
   old figure sat. Where it stands and what it can touch do not change. */
export const gorilla = (tall, o = {}) => {
  const made = figureSvgWith(outfitSvgLoaded, { ...me, ink: "#15110f", paper: "#f4ead6", size: 430, seed: "word", ...o });
  if (!made.grow || !made.fit) return keep(made.svg, tall);
  /* The picture is cut to the body's own room in the frame, which is even
     about the feet and ends at the frame's foot, so it stands on the same
     spot and is no larger than it needs to be. */
  /* The picture is taller than the old figure's by the room over the head, so it is made of as many more pixels: a stage keeps it at the screen's own sharpness and never finer than it was made. */
  const [x, y, w, h] = made.fit, big = (tall * made.grow * h) / made.box[3], px = Math.ceil((430 * big) / tall);
  return keep(made.svg.replace(/viewBox="[^"]*" width="[^"]*" height="[^"]*"/, `viewBox="${x} ${y} ${w} ${h}" width="${Math.round((px * w) / h)}" height="${px}"`), big);
};
