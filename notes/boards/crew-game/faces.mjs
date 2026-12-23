/* Writes crew-faces.js: the site's own five faces as SVG templates, so the
   trial's stage needs nothing outside this folder. The bandana's color is
   left as BAND, to be filled in per seat.  node notes/boards/crew-game/faces.mjs */
import { writeFileSync } from "node:fs";
import { markSvg, BANDANAS } from "../../../lib/og/picture.js";
import { FIXED } from "../../../art/tokens.mjs";

const FACES = ["calm", "determined", "surprised", "proud", "tired"];
const VIEW = "232 48 196 196";
const gold = BANDANAS.find((b) => b.id === "gold").color;
const out = {};
for (const face of FACES) {
  out[face] = markSvg({ cut: "head", face, band: "gold", disc: false, size: 196, ink: "#14172e", paper: "#ffffff" })
    .replace(/viewBox="[^"]+"/, `viewBox="${VIEW}"`)
    .replace(/ data-part="[^"]*"/g, "")
    .replaceAll(gold, "BAND");
}
writeFileSync(new URL("./crew-faces.js", import.meta.url),
  "/* Written by faces.mjs from the site's mark. Do not edit by hand. */\n" +
  `export const BANDS = ${JSON.stringify(Object.values(FIXED.bandana))};\n` +
  `export const FACES = ${JSON.stringify(out)};\n`);
