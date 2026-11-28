/* The Supply Depot's coin and grade marks, for the pages to draw at
   build time (src/you-depot.njk, src/you-cache.njk). From
   lib/og/depot-art.js, which scripts/depot-art.mjs writes from the
   approved board. The coin is brass in both themes, a fixed color; a
   grade mark's ink and paper follow the theme. `flags` is the number of
   country flags, counted from the ISO 3166-1 list itself
   (engine/countries.js), never written by hand. */
import { COIN_SVG, GRADE_SVG } from "../../lib/og/depot-art.js";
import { COUNTRIES } from "../assets/js/engine/countries.js";
import { THINGS } from "../assets/js/engine/quarters-catalog.js";

const style = "--ink-c:var(--fg-0);--paper-c:var(--bg-0)";
/* Each coin drawn gets its own gradient and clip ids, so a page with
   several coins never has an id twice (check-info-sheets). */
let coins = 0;
export default {
  /* Every number of coins shows this drawing, never the word (the owner,
     28 November 2026: "guerillacoin should always use my guerillacoin
     logo instead of text"). `label` is its accessible name, "GuerillaCoin":
     with it the drawing is an image to a screen reader, and without it
     the drawing is hidden from one (a heading or a name beside it says
     what it is). */
  coin: (size = 20, label = "") => `<svg class="coin" viewBox="0 0 100 100" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`} focusable="false">${COIN_SVG.split("§").join(`pg${++coins}`)}</svg>`,
  grade: (g, size = 16) => `<svg class="grade-mark" viewBox="0 0 16 16" width="${size}" height="${size}" style="${style}" aria-hidden="true" focusable="false">${GRADE_SVG[g] || ""}</svg>`,
  flags: COUNTRIES.length,
  /* The things for your quarters on sale (plans/quarters.md), counted
     from the catalog. */
  quarters: THINGS.length,
};
