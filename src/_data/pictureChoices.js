/* The picture page's choices (src/you-picture.njk; release 38): the
   cuts, the ten faces, each drawn on the mark's head, and the bandanas,
   from lib/og/picture.js, so the page lists exactly what can be drawn. */
import { CUTS, FACES, bandanasFor, markSvg } from "../../lib/og/picture.js";

export default {
  cuts: CUTS,
  faces: FACES.map((f) => ({ ...f, svg: markSvg({ cut: "head", face: f.id, band: "own", size: 56, idSeed: "t" }) })),
  /* Without a season tier: release 37's tiers add theirs for whoever
     holds one (pages/picture-boot.js). */
  bandanas: bandanasFor([]),
};
