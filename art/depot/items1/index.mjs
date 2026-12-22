/* Phase 2, first pass: every item in the families that do not touch a
   face, in one list. Each entry says how to draw its file (the size the
   site shows it at), its small file (48 px and under, where the ladder
   changes), and the piece on its own for the checks.

   Write the files: node art/depot/items1/write.mjs
   The board:       node art/depot/items1/board.mjs */

import { alone, VB } from "./kit.mjs";
import { ITEMS as FRAMES } from "./frames.mjs";
import { ITEMS as BANDS, kerchief } from "./bands.mjs";
import { ITEMS as WORN } from "./worn.mjs";
import { ITEMS as BGS, bgSvg } from "./backgrounds.mjs";
import { ITEMS as CURSORS } from "./cursors.mjs";
import { ITEMS as PLATES } from "./plates.mjs";
import { ITEMS as EFFECTS } from "./effects.mjs";
import { FRAME_ITEMS as HFRAMES, GEAR_ITEMS as HGEAR } from "./holiday.mjs";

const effectBare = (body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="240" height="148" aria-hidden="true">${body}</svg>`;

export const FAMILIES = [
  ["frame", "Frames", [...FRAMES, ...HFRAMES]],
  ["bandana", "Bandanas", BANDS],
  ["back", "Back", [...WORN, ...HGEAR].filter((i) => i.family === "back")],
  ["neck", "Neck", [...WORN, ...HGEAR].filter((i) => i.family === "neck")],
  ["flag", "Flags", [...WORN, ...HGEAR].filter((i) => i.family === "flag")],
  ["face", "Seasonal face pieces", HGEAR.filter((i) => i.family === "face")],
  ["background", "Backgrounds", BGS],
  ["cursor", "Cursors", CURSORS],
  ["nameplate", "Nameplates", PLATES],
  ["effect", "Personal best effects", EFFECTS],
];

for (const [fam, , list] of FAMILIES) for (const it of list) {
  it.redrawn = !!it.today;
  if (it.worn) {
    it.file = it.file;
    // the file is the layer the site lays over the picture, in the mark's units
    it.main = () => alone(it.piece(2), VB);
    it.small = () => alone(it.piece(0), VB);
    if (it.tiny) { it.s32 = () => alone(it.piece(-1), VB); it.s16 = () => alone(it.piece(-2), VB); }
    it.alone = it.swatch ? () => it.swatch(2) : () => alone(it.piece(2), VB);
    it.unit = 268 / 96;
  } else if (fam === "background") {
    it.main = () => bgSvg(it.piece(2));
    it.small = () => bgSvg(it.piece(0));
    it.alone = null;
    it.unit = 240 / 96;
  } else if (fam === "cursor") {
    it.main = () => it.cell(1);
    it.small = null;
    it.alone = () => it.cell(2);
    it.unit = 24 / 96;
  } else if (fam === "nameplate") {
    it.main = () => it.plate(1);
    it.small = null;
    it.alone = () => it.plate(2);
    it.unit = 264 / 96;
  } else if (fam === "effect") {
    it.main = () => it.card(2);
    it.small = () => it.card(0);
    it.alone = () => effectBare(it.piece(2));
    it.unit = 240 / 96;
  }
}
export const ALL = FAMILIES.flatMap(([, , l]) => l);
export const TIERS = { standard: "Standard", rare: "Rare", unique: "Unique", revolutionary: "Revolutionary" };
export { kerchief };
