// Writes the service mark's drawings into the site from the approved
// board (art/service/draw-logbook.mjs; plans/service-mark-and-books.md,
// "The mark"): the field logbook with the coin's gorilla on its cover.
//
//   lib/og/service-art.js     the logbook's inner SVG at 16, 24, 48 and 96 px
//
// Run: node art/service/draw-logbook.mjs && node scripts/service-art.mjs.
// scripts/check-service-mark.mjs fails when the file is stale. Each size is
// its own drawing. The colors are the mark's own and fixed, as the coin's
// brass is. "§" stands for the seed a page puts in each id.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(ROOT, "lib/og/service-art.js");
export const SIZES = [16, 24, 48, 96];

export function inner(size) {
  const src = readFileSync(join(ROOT, `art/service/logbook-face-${size}.svg`), "utf8").trim();
  return src
    .replace(/^<svg[^>]*>/, "")
    .replace(/<title>[^<]*<\/title>/, "")
    .replace(/<\/svg>$/, "")
    .replace(/\bfc(\d+)\b/g, "fc$1-§");
}

export function build() {
  const art = Object.fromEntries(SIZES.map((s) => [s, inner(s)]));
  return `/* The service mark: the field logbook with the coin's gorilla pressed into
   its cover (plans/service-mark-and-books.md, "The mark"). Written by
   scripts/service-art.mjs from the approved board, art/service/; do not
   edit by hand, scripts/check-service-mark.mjs fails if this drifts from
   it. Inner SVG for a 16, 24, 48 and 96 px drawing (the 96 is drawn in a
   48 box). The colors are the mark's own and fixed, like the coin's brass;
   they read on paper and on ink alike. "§" is the seed a page puts in
   each id. Plain ESM with no imports. */
export const LOGBOOK_SVG = Object.freeze(${JSON.stringify(art, null, 1).replace(/\n\s*/g, " ")});
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(OUT, build());
