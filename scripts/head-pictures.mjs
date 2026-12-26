#!/usr/bin/env node
/* head-pictures: draws each head the site can draw as a picture file for
   a link's preview (lib/og/head-picture.js): 1200 by 630, the head on the
   light theme's paper, no words.

   The files are no part of the repository or of a deploy. They are made
   in the picture library's folder (lib/data-origin.js, LIBRARY_ROOT),
   under assets/img/pictures/heads/, and scripts/r2-sync.mjs sends them to
   the data host with the rest of the library. A file's name carries a tag
   of its own drawing, so a head that is redrawn gets a new file; the old
   one is left where it is, here and in the bucket, since a preview that
   somebody kept still asks for it.

   A build names these files only once they are on the data host:
   HEAD_PICTURES_ON in lib/data-origin.js, false until then.

     node scripts/head-pictures.mjs            draw what is missing
     node scripts/head-pictures.mjs --list     say what would be drawn */
import fs from "node:fs";
import path from "node:path";
import { CHARACTERS, FACES, BANDANAS, COAT_IDS } from "../lib/og/picture.js";
import { HEADS_DIR, HEAD_CARD, headCardSvg, headPictureName } from "../lib/og/head-picture.js";
import { bodyId, DEFAULT_BODY } from "../lib/og/body-record.js";
import { LIBRARY_ROOT } from "../lib/data-origin.js";
import { ensureResvg } from "./lib/og-node.mjs";

export function headPictureIds() {
  const ids = [];
  for (const c of CHARACTERS) for (const f of FACES) for (const b of BANDANAS) {
    ids.push(`m:head:${f.id}:${b.id}${c.id === "gorilla" ? "" : `:${c.id}`}`);
    if (c.id === "gorilla") ids.push(`m:whole:${f.id}:${b.id}`);
  }
  return ids;
}

/* Every card: each head as it is, then in each coat where the coat makes
   another picture. A character with fur of its own has the one card, and
   its name says so by being the same (head-picture.js, headPictureName). */
/* A body that has the coat and nothing else of its own: the card shows a
   head, and of a body only its coat reaches a head. */
export const coatBody = (coat) => (coat ? bodyId({ ...DEFAULT_BODY, coat }) : "");
export function headPictureCards() {
  const cards = [], seen = new Set();
  for (const coat of ["", ...COAT_IDS]) for (const id of headPictureIds()) {
    const name = headPictureName(id, coatBody(coat));
    if (!seen.has(name)) { seen.add(name); cards.push({ id, coat, name }); }
  }
  return cards;
}

export async function drawHeadPicture(pic, coat = "") {
  const Resvg = await ensureResvg();
  const img = new Resvg(headCardSvg(pic, coatBody(coat)), { fitTo: { mode: "width", value: HEAD_CARD.width }, font: { loadSystemFonts: false } }).render();
  const png = img.asPng();
  if (typeof img.free === "function") img.free();
  return Buffer.from(png);
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = path.resolve(LIBRARY_ROOT, HEADS_DIR), list = process.argv.includes("--list");
  const ids = headPictureIds(), want = headPictureCards();
  const missing = want.filter(({ name }) => !fs.existsSync(path.join(dir, name)));
  console.log(`head-pictures: ${ids.length} heads, ${want.length} cards with their coats; ${want.length - missing.length} drawn already, ${missing.length} to draw, in ${path.relative(process.cwd(), dir)}.`);
  if (!list) {
    fs.mkdirSync(dir, { recursive: true });
    let bytes = 0;
    for (const { id, coat, name } of missing) { const png = await drawHeadPicture(id, coat); fs.writeFileSync(path.join(dir, name), png); bytes += png.length; }
    console.log(`head-pictures: drew ${missing.length} (${(bytes / 1048576).toFixed(1)} MB). Send them with npm run r2-sync before HEAD_PICTURES_ON, or HEAD_COATS_ON for the coats, is turned on (lib/data-origin.js).`);
  }
}
