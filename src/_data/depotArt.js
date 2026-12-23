/* The Supply Depot's coin and grade marks, and the earned marks (the
   logbook, the compass and the medal), for the pages to draw at
   build time (src/you-depot.njk, src/you-cache.njk). From
   lib/og/depot-art.js, which scripts/depot-art.mjs writes from the
   approved board. The coin is brass in both themes, a fixed color; a
   grade mark's ink and paper follow the theme. `flags` is the number of
   country flags, counted from the ISO 3166-1 list itself
   (engine/countries.js), never written by hand. */
import { COIN_SVG, GRADE_SVG } from "../../lib/og/depot-art.js";
import { LOGBOOK_SVG } from "../../lib/og/service-art.js";
import { COMPASS_SVG } from "../../lib/og/xp-art.js";
import { HONOR_SVG } from "../../lib/og/honor-art.js";
import { COUNTRIES } from "../assets/js/engine/countries.js";
import { PRICES } from "../assets/js/engine/depot.js";
import crypto from "node:crypto";
import { mark } from "../../lib/drawing-ids.js";

/* The coin as a file of its own (src/coin-file.njk), for the coin on
   every page: the one in the You menu. Inline it weighed 9 KB on each
   page of the build with accounts (December 21, 2026); a file is fetched
   once and kept a year, and draws the same, since its colors are fixed.
   Its name carries a hash of the drawing. */
const COIN_FILE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${COIN_SVG.split("§").join("f")}</svg>\n`;
const COIN_FILE = `/assets/img/coin-${crypto.createHash("sha1").update(COIN_FILE_SVG).digest("hex").slice(0, 10)}.svg`;

const style = "--ink-c:var(--fg-0);--paper-c:var(--bg-0)";
/* Each coin drawn gets its own gradient and clip ids, so a page with
   several coins never has an id twice (check-info-sheets). What is
   written here is a mark; the page's last transform makes the id of it
   (lib/drawing-ids.js). */
let coins = 0;
let books = 0;
let honors = 0;
/* The service mark draws at 16, 24, 48 and 96, each its own drawing: a
   size takes the nearest one drawn at or above it, so no drawing is ever
   scaled down past its detail. */
const drawn = (size) => [16, 24, 48, 96].find((d) => size <= d) || 96;
export default {
  /* What the cheapest thing in the Shop costs, from the price table. */
  cheapest: Math.min(...Object.values(PRICES).filter(Boolean)),
  /* Every number of coins shows this drawing, never the word (the owner,
     28 November 2026: "guerillacoin should always use my guerillacoin
     logo instead of text"). `label` is its accessible name, "GuerillaCoin":
     with it the drawing is an image to a screen reader, and without it
     the drawing is hidden from one (a heading or a name beside it says
     what it is). */
  coinFile: { path: COIN_FILE, svg: COIN_FILE_SVG },
  /* The coin from its file, as an image; `label` as for coin(). */
  coinImg: (size = 20, label = "") => `<img class="coin" src="${COIN_FILE}" width="${size}" height="${size}" alt="${label}" decoding="async">`,
  coin: (size = 20, label = "") => `<svg class="coin" viewBox="0 0 100 100" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`} focusable="false">${COIN_SVG.split("§").join(mark("pg", ++coins))}</svg>`,
  /* The service mark, the field logbook (plans/service-mark-and-books.md):
     a picture, not an icon, in its own colors in both themes. With `label`
     it is an image named for a screen reader; without, it is hidden from
     one, because words beside it say what it is. */
  logbook: (size = 20, label = "") => { const d = drawn(size), g = d === 96 ? 48 : d; return `<svg class="logbook" viewBox="0 0 ${g} ${g}" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`} focusable="false">${LOGBOOK_SVG[d].split("§").join(mark("lb", ++books))}</svg>`; },
  /* The XP mark, the brass compass with a red needle (release 344): a
     picture in its own colors, drawn as the logbook is. */
  compass: (size = 20, label = "") => { const d = drawn(size), g = d === 96 ? 48 : d; return `<svg class="logbook compass" viewBox="0 0 ${g} ${g}" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`} focusable="false">${COMPASS_SVG[d]}</svg>`; },
  /* The achievements mark, the brass medal on its olive drape (release
     346, plans/earned-tallies.md): the plain enamel face at 16 and 24 px,
     the gorilla head struck in brass at 48 and up. Drawn as the logbook
     is, its ids new for each copy. */
  honor: (size = 20, label = "") => { const d = drawn(size), g = d === 96 ? 48 : d; return `<svg class="logbook honor" viewBox="0 0 ${g} ${g}" width="${size}" height="${size}" ${label ? `role="img" aria-label="${label}"` : `aria-hidden="true"`} focusable="false">${HONOR_SVG[d].split("§").join(mark("h", ++honors))}</svg>`; },
  grade: (g, size = 16) => `<svg class="grade-mark" viewBox="0 0 16 16" width="${size}" height="${size}" style="${style}" aria-hidden="true" focusable="false">${GRADE_SVG[g] || ""}</svg>`,
  flags: COUNTRIES.length,
};
