/* A head as a picture file, for a link's preview (plans/avatar-engine.md,
   2.5 and decision 5; the coordinating session in the owner's place,
   December 25, 2026).

   A link preview wants a PNG, and drawing one for each request is beyond
   the free plan. So each of the heads the site can draw is drawn once,
   by scripts/head-pictures.mjs, as a card of 1200 by 630: the head,
   large, on the light theme's paper, with no words. What is worn is not
   on it. The files are no part of the repository or of a deploy: they
   are made in the picture library's folder and go to the data host with
   it (scripts/r2-sync.mjs).

   A file's name is the picture's id and a tag of the card's own drawing,
   so a head that is redrawn has a new address by itself, and the old file
   still answers a preview that was kept. The page's Function works the
   name out the same way (lib/og/u-meta.js), so no list of names rides in
   its bundle.

   Plain ESM and nothing of the browser. */
import { parsePicture, markSvg } from "./picture.js";
import { pictureTag } from "./u-picture.js";

/* Under the picture library's folder (lib/data-origin.js, LIBRARY_DIR). */
export const HEADS_DIR = "assets/img/pictures/heads";
export const HEAD_CARD = Object.freeze({ width: 1200, height: 630, head: 470, ground: "#ECEAE4", ink: "#111111", paper: "#FFFFFF" });

/* The card: one SVG, with no words and nothing from elsewhere. Null for
   anything that is not a drawing of a head or of the whole mark. */
export function headCardSvg(pic) {
  const p = parsePicture(pic);
  if (!p || p.kind !== "mark") return null;
  const { width: W, height: H, head: S, ground, ink, paper } = HEAD_CARD;
  const inner = markSvg({ cut: p.cut, face: p.face, band: p.band, who: p.who, size: S, ink, paper, idSeed: "hc" })
    .replace(/^<svg /, `<svg x="${(W - S) / 2}" y="${(H - S) / 2}" `);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="${ground}"/>${inner}</svg>`;
}

/* The file's name for a picture's id, or "" when it has no card. The ids
   inside the drawing carry a counter, so they are taken out before the
   tag is made: the tag is the drawing's and not the counter's. */
export function headPictureName(pic) {
  const svg = headCardSvg(pic);
  if (!svg) return "";
  const settled = svg.replace(/(\bid="|url\(#|href="#)[^")]+/g, "$1x");
  return `${pic.replace(/:/g, "-")}-${pictureTag(settled).slice(0, 10)}.png`;
}

/* The file's address under a data host ("" for this site), or "". */
export function headPictureUrl(pic, origin = "") {
  const name = headPictureName(pic);
  return name ? `${String(origin || "").replace(/\/+$/, "")}/${HEADS_DIR}/${name}` : "";
}
