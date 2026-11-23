/* The Supply Depot's coin and grade marks, for the pages to draw at
   build time (src/you-depot.njk, src/you-cache.njk). From
   lib/og/depot-art.js, which scripts/depot-art.mjs writes from the
   approved board. The coin is brass in both themes, a fixed color; a
   grade mark's ink and paper follow the theme. */
import { COIN_SVG, GRADE_SVG } from "../../lib/og/depot-art.js";

const style = "--ink-c:var(--fg-0);--paper-c:var(--bg-0)";
/* Each coin drawn gets its own gradient and clip ids, so a page with
   several coins never has an id twice (check-info-sheets). */
let coins = 0;
export default {
  coin: (size = 20) => `<svg class="coin" viewBox="0 0 100 100" width="${size}" height="${size}" aria-hidden="true" focusable="false">${COIN_SVG.split("§").join(`pg${++coins}`)}</svg>`,
  grade: (g, size = 16) => `<svg class="grade-mark" viewBox="0 0 16 16" width="${size}" height="${size}" style="${style}" aria-hidden="true" focusable="false">${GRADE_SVG[g] || ""}</svg>`,
};
