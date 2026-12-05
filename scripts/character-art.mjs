// Writes lib/og/characters.js from the approved drawings of the new
// characters (art/primates/draw.mjs and eyes.mjs; plans/guerrilla-theme.md,
// "Characters", and "Decisions made in the owner's absence").
// Run: node scripts/character-art.mjs. scripts/check-pictures.mjs fails
// when the file is stale, so the heads in the site are always the drawn ones.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { CHARACTERS as DRAWN, WARM } from "../art/primates/draw.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ART_JS = join(ROOT, "lib/og/characters.js");

/* The site's id for each character, and the drawing it is. The
   orangutans are the warm drawings: their hair in WARM, fixed like a
   bandana's color (plans/boards.md, "Characters"). */
export const SITE_IDS = [
  ["female", "gorilla-female"],
  ["female-tuft", "gorilla-female-tuft"],
  ["orangutan", "orangutan-warm"],
  ["orangutan-pads", "orangutan-flanged-warm"],
  ["chimpanzee", "chimpanzee"],
];

const j = (v) => JSON.stringify(v);
const parts = (list) => `[\n${list.map(([id, cls, d]) => `      [${j(id)}, ${j(cls)}, ${j(d)}],`).join("\n")}\n    ]`;

export function artSource() {
  const eyes = readFileSync(join(ROOT, "art/primates/eyes.mjs"), "utf8")
    .replace(/^\/\/.*\n/gm, "")
    .replace(/^const f = .*\n/m, "")
    .replace(/^export const EYE_STATES = .*\n/m, "")
    .replace(/^export function eyesSvg/m, "export function characterEyes")
    .trim();
  const rows = SITE_IDS.map(([id, key]) => {
    const c = DRAWN[key];
    return `  ${j(id)}: {
    head: ${parts(c.head)},
    face: ${parts(c.face)},
    eyeAt: ${j(c.eyeAt)}, mouthAt: ${j(c.mouthAt)},
    eyes: ${c.eyes ? j(c.eyes) : "null"},
    warm: ${!!c.warm},
    pale: ${!!c.pale},
  },`;
  }).join("\n");
  return `/* The characters beside the mark's gorilla (plans/guerrilla-theme.md,
   "Characters"; plans/boards.md, "Characters"). Written by
   scripts/character-art.mjs from art/primates/draw.mjs and eyes.mjs; do
   not edit by hand, scripts/check-pictures.mjs fails if this drifts
   from the drawings.

   Each head is in the mark's 512 units, cut as the head picture, and
   wears the mark's own bandana path for path. Parts are [id, class, d]:
   class is ink, paper, hair (ink, or the orangutan's fixed warm color)
   or skin (always ink). eyeAt and mouthAt move the mark's expression
   lines onto the head ([dx, dy, scale]); a head with its own \`eyes\`
   draws them with characterEyes, for every one of the ten faces.

   Plain ESM with no imports and nothing of the browser, like picture.js
   beside it, which is the only file that reads it. */

/* The orangutan's hair: fixed like a bandana's color. */
export const WARM = ${j(WARM)};

export const CHARACTER_ART = Object.freeze({
${rows}
});

const f = (n) => +(+n).toFixed(2);

/* The eyes, from art/primates/eyes.mjs. */
${eyes}
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(ART_JS, artSource());
  console.log("wrote", ART_JS);
}
