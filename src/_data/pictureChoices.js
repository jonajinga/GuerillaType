/* The picture page's choices (src/you-picture.njk; release 38): the
   characters, each drawn with the original face, the cuts, the ten
   faces, each drawn on the mark's head, and the bandanas, from
   lib/og/picture.js, so the page lists exactly what can be drawn. */
import { CHARACTERS, CUTS, FACES, bandanasFor, bandanaById, markSvg } from "../../lib/og/picture.js";
import { DEFAULT_PICTURE_BANDS } from "../assets/js/util/default-picture.js";
import { BUILDS, BUILD_IDS, COATS, STANCE3, SLIDERS } from "../../lib/og/body.js";

/* The default picture (util/default-picture.js), for the early script
   that draws the header's picture before the first paint
   (partials/nav/you-early.njk): the head in the first band, its color
   written as BAND for the script to swap, and the bands' colors in
   order. The parts' names are left out: nothing reads them there. */
const BAND = "#BAND";
const first = bandanaById(DEFAULT_PICTURE_BANDS[0]);
const youSvg = markSvg({ cut: "head", face: "original", band: first.id, size: 28, idSeed: "you-" })
  .split(first.color).join(BAND)
  .replace(/ data-part="[^"]*"/g, "");

export default {
  characters: CHARACTERS.map((c) => ({ ...c, svg: markSvg({ who: c.id, cut: "head", face: "original", band: "own", size: 56, idSeed: "c" }) })),
  cuts: CUTS,
  /* The six builds of a body (lib/og/body.js); the page draws each on the
     character chosen. */
  builds: BUILD_IDS.map((id) => ({ id, name: BUILDS[id].name })),
  /* The rest of a body: its five shapes, its coats (a fur for a light
     ground and one for a dark), and how it stands. */
  sliders: Object.keys(SLIDERS).map((id) => ({ id, name: id[0].toUpperCase() + id.slice(1) })),
  coats: Object.entries(COATS).map(([id, c]) => ({ id, name: c.name, light: c.light, dark: c.dark })),
  stances: Object.keys(STANCE3).map((id) => ({ id, name: id === "relaxed" ? "Easy" : id[0].toUpperCase() + id.slice(1) })),
  faces: FACES.map((f) => ({ ...f, svg: markSvg({ cut: "head", face: f.id, band: "own", size: 56, idSeed: "t" }) })),
  /* Without a season tier: release 37's tiers add theirs for whoever
     holds one (pages/picture-boot.js). */
  bandanas: bandanasFor([]),
  youDefault: {
    svg: youSvg,
    band: BAND,
    ids: DEFAULT_PICTURE_BANDS,
    colors: DEFAULT_PICTURE_BANDS.map((id) => bandanaById(id).color),
  },
};
