/* The faces the first screen is drawn in, for base.njk to preload and
   declare in the head (release 433), so they arrive with the stylesheet
   and ahead of the page's scripts rather than after them. Every page's
   interface is Inter at 400; the typing test's text is JetBrains Mono at
   400 unless a person chose another font. Latin only: the other ranges
   are asked for by fonts.css when a page uses them.

   Each rule is read from partials/fonts-site.css (written by
   scripts/fetch-site-fonts.mjs), so the head's copy never differs from
   the one fonts.css adds later: the same face, the same file, the same
   font-display: swap, which keeps the size-matched fallback (tokens.css)
   on screen until the face arrives. */
import fs from "node:fs";
import path from "node:path";

const css = fs.readFileSync(path.resolve("src/assets/css/partials/fonts-site.css"), "utf8");

function face(file) {
  const rule = css.split("\n").find((l) => l.startsWith("@font-face{") && l.includes(`/assets/fonts/site/${file})`));
  if (!rule) throw new Error(`firstFonts: no @font-face for ${file} in fonts-site.css`);
  return { href: `/assets/fonts/site/${file}`, rule };
}

export default {
  ui: face("inter-latin-400-normal.woff2"),
  typing: face("jetbrains-mono-latin-400-normal.woff2"),
};
