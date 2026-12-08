// Writes the achievements mark's drawings into the site from the board the
// owner chose (art/honor-mark/draw.mjs; plans/earned-tallies.md, "The
// achievements mark"): a round brass medal on a short olive drape.
//
//   lib/og/honor-art.js     the medal's inner SVG at 16, 24, 48 and 96 px
//
// At 16 and 24 px it is the plain enamel face with a small brass boss
// (variant plain-small), since a head that small reads only as a speck; at
// 48 and 96 px the gorilla head struck in brass, its bandana red (variant
// enamel-red-15).
//
// Run: node art/honor-mark/draw.mjs && node scripts/honor-art.mjs.
// scripts/check-service-mark.mjs fails when the file is stale. Each size is
// its own drawing. The colors are the mark's own and fixed, as the coin's
// brass is. "§" stands for the seed a page puts in each id.
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const OUT = join(ROOT, "lib/og/honor-art.js");
export const SIZES = [16, 24, 48, 96];
/* The drawing chosen for each size. */
export const file = (size) => `art/honor-mark/honor-gorilla-${size <= 24 ? "plain-small" : "enamel-red-15"}-${size}.svg`;

export function inner(size) {
  const src = readFileSync(join(ROOT, file(size)), "utf8").trim();
  return src
    .replace(/^<svg[^>]*>/, "")
    .replace(/<title>[^<]*<\/title>/, "")
    .replace(/<\/svg>$/, "")
    /* "hg-plain-small-24-a" becomes "hg24a-§": short, and one per copy. */
    .replace(/\bhg-[a-z0-9-]+?-(\d+)-([a-z])\b/g, "hg$1$2-§");
}

export function build() {
  const art = Object.fromEntries(SIZES.map((s) => [s, inner(s)]));
  return `/* The achievements mark: a round brass medal on a short olive drape
   (plans/earned-tallies.md, "The achievements mark"). Written by
   scripts/honor-art.mjs from the drawings the owner chose, art/honor-mark/;
   do not edit by hand, scripts/check-service-mark.mjs fails if this drifts
   from them. Inner SVG for a 16, 24, 48 and 96 px drawing (the 96 is drawn
   in a 48 box). The colors are the mark's own and fixed, like the coin's
   brass; they read on paper and on ink alike. "§" is the seed a page puts
   in each id. Plain ESM with no imports. */
export const HONOR_SVG = Object.freeze(${JSON.stringify(art, null, 1).replace(/\n\s*/g, " ")});
`;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) writeFileSync(OUT, build());
