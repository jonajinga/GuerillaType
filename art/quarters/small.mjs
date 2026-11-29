/* The 16 px versions, drawn for the size (art/STANDARD.md, section 4: at
   16 px a drawing keeps its silhouette and the one feature that names it,
   flat, in base tones, every straight edge on a whole pixel). Not the
   large drawing shrunk: each is drawn again on a 16 square.

   Where the site shows a quarters thing this small: a trophy in a row of
   achievements and on the public page's trophy line, and the icon at the
   head of each place's row on the Quarters page (decisions 6 and 60). A
   thing shown at 16 px in a list is shown on the page, so it has the
   keyline in the theme's ink, one pixel wide. */

import { fl, ln, C, INK, PAPER, ell, rect, poly, r2, bandTones, bandHex } from "./kit.mjs";

const R = (x, y, w, h, c) => fl(rect(x, y, w, h), c);
const cupS = (rare) => fl("M4,2H12V5C12,7.5 10.4,8.6 9,8.8V11H7V8.8C5.6,8.6 4,7.5 4,5Z", "brass") + fl("M4,3H2.5V5.5C2.5,6.5 3.3,7 4.4,7V6C3.8,6 3.5,5.7 3.5,5.2V4H4ZM12,3H13.5V5.5C13.5,6.5 12.7,7 11.6,7V6C12.2,6 12.5,5.7 12.5,5.2V4H12Z", "brass") + R(5, 2, 1, 4, "brass-hi") + R(4, 11, 8, 3, "woodDark") + (rare ? fl("M8,3L9,4.5L8,6L7,4.5Z", "red") : "");
const medalS = (rare, ribbon = "#C8372D") => fl("M4,1H7L9,7H7ZM12,1H9L7,7H9Z", ribbon) + fl(ell(8, 10.5, 3.5), "brass") + fl(ell(8, 10.5, 2), "brass-lo") + R(7.5, 9, 1, 1, "brass-hi")
  + (rare ? fl("M3,8.5L4,9.5L3.4,12.6L2.4,11.4ZM13,8.5L12,9.5L12.6,12.6L13.6,11.4Z", "leaf") : "");
const plaqueS = (rare) => fl(rect(3, 1, 10, 14, 1), "woodDark") + R(5, 3, 6, 4, "brass") + R(5, 9, 6, 1, "brass-lo") + R(6, 11, 4, 1, "brass-lo") + (rare ? fl("M8,3.6L8.6,4.6H9.6L8.8,5.3L9.1,6.4L8,5.8L6.9,6.4L7.2,5.3L6.4,4.6H7.4Z", "red") : "");

export const SMALL = {
  "trophy-cup": () => cupS(false),
  "trophy-cup-rare": () => cupS(true),
  "trophy-medal": () => medalS(false),
  "trophy-medal-rare": () => medalS(true, "#1F8585"),
  "trophy-plaque": () => plaqueS(false),
  "trophy-plaque-rare": () => plaqueS(true),
  "trophy-cover": () => medalS(true, "#7A3029") + R(4, 14.4, 8, 1, "#7A3029"),
  // the place icons, one for each row of the Quarters page
  "place-shelf": () => R(1, 9, 14, 2, "woodDark") + fl("M3,11H5L3,13Z M13,11H11L13,13Z", "woodDark") + fl("M4,2H9V4C9,5.5 7.8,6 7,6.2V8H6V6.2C5.2,6 4,5.5 4,4Z", "brass") + R(4, 8, 5, 1, "woodDark") + fl(ell(12, 6.5, 2), "brass") + fl("M11,2H13L12.6,4.5H11.4Z", "red"),
  "place-library": () => R(2, 1, 12, 14, "woodDark") + R(3, 2, 2, 5, "#7A3029") + R(5, 3, 2, 4, "#2F5272") + R(7, 2, 2, 5, "#5A6630") + R(10, 3, 2, 4, "#8A6A12") + R(3, 7, 10, 1, "woodDark-hi") + R(3, 9, 2, 5, "#2F5272") + R(6, 10, 2, 4, "#7A3029") + R(8, 9, 2, 5, "#8A6A12"),
  "place-desk": () => R(4, 6, 7, 8, "steel") + R(4, 6, 2, 8, "steel-hi") + fl("M11,8H13V12H11V11H12V9H11Z", "steel") + R(5, 6, 5, 1, "hole") + R(2, 14, 12, 1, "wood"),
  "place-wall": () => fl(ell(8, 8, 7), "woodDark") + fl(ell(8, 8, 5.5), "cream") + R(7.5, 4, 1, 4.5, "iron") + R(8, 7.5, 3, 1, "iron"),
  "place-window": () => R(1, 1, 14, 14, "woodDark") + R(2, 2, 12, 12, "var(--q-win)") + R(2, 9, 12, 5, "var(--q-win-lo)") + R(7.5, 2, 1, 12, "woodDark") + R(2, 7.5, 12, 1, "woodDark"),
  "place-floor": (o = {}) => { const t = bandTones(bandHex(o.band || "teal")); return fl(ell(8, 10.5, 7.5, 3.5), t[2]) + fl(ell(8, 10, 7.5, 3.5), t[1]) + fl("M8,8.5L9.5,10L8,11.5L6.5,10Z", t[0]); },
  "place-door": () => R(3, 1, 10, 14, "wood") + R(6, 1, 1, 14, "wood-lo") + R(9, 1, 1, 14, "wood-lo") + R(3, 3, 10, 1, "iron") + R(3, 12, 10, 1, "iron") + R(10.5, 7.5, 1, 1, "brass"),
  "place-roof": () => fl("M0,15L8,10L16,15Z", "woodDark") + R(7.5, 3, 1, 8, "iron") + fl("M3,4H11V2.5L14,4.5L11,6.5V5H3Z", "iron"),
  "place-yard": () => fl("M3,12L13,9V10.5L3,13.5Z", "wood") + fl("M8,2C10,5 11.5,7 11,10H5C4.5,8 6,5 8,2Z", "#D95F27") + fl("M8,5.5C9,7 9.6,8.5 9.4,10H6.6C6.4,8.5 7,7 8,5.5Z", "#FFE58F") + fl(ell(3.5, 13, 2.5, 1.6) + ell(8, 14, 2.5, 1.5) + ell(12.5, 13, 2.5, 1.6), "stone"),
  "place-light": () => R(7.5, 0, 1, 2, "iron") + R(5, 2, 6, 2, "red") + R(4.5, 4, 1, 8, "red") + R(10.5, 4, 1, 8, "red") + R(5.5, 4, 5, 8, "lit") + fl("M8,6C9,7.5 9,9 8,10.5C7,9 7,7.5 8,6Z", "#D95F27") + R(4, 12, 8, 2, "red"),
  "place-pet": () => fl("M1,13C1,10 3,9.5 8,9.5C13,9.5 15,10 15,13V14H1Z", "#8A3B2E") + `<g data-part="ink"><path d="M3.5,11C3.5,8 5.5,6.5 8,6.5C10,6.5 11.5,7.4 12,8.6L13.5,7.6V10.4L12,11.5H3.5Z" fill="${INK}"/></g>`,
  "place-wallpaper": () => R(1, 1, 14, 14, "cloth-hi") + R(3, 1, 2, 14, "blue") + R(7, 1, 2, 14, "blue") + R(11, 1, 2, 14, "blue"),
  "place-flooring": () => R(1, 1, 14, 14, "floor") + R(5, 1, 1, 14, "floor-lo") + R(10, 1, 1, 14, "floor-lo") + R(1, 6, 4, 1, "floor-lo") + R(6, 10, 4, 1, "floor-lo") + R(11, 4, 4, 1, "floor-lo"),
  "place-view": () => R(1, 1, 14, 14, "woodDark") + `<g class="qv">` + R(2, 2, 12, 12, "#CBE4EE") + fl("M2,10L6,7L9,9L14,6V14H2Z", "#6B9E3D") + fl(ell(5, 5, 1.5), "#FFF6D8") + `</g>`,
};
export const SMALL_NAMES = {
  "trophy-cup": "Cup", "trophy-cup-rare": "Rare cup", "trophy-medal": "Medal", "trophy-medal-rare": "Rare medal", "trophy-plaque": "Plaque", "trophy-plaque-rare": "Rare plaque", "trophy-cover": "Cover to cover",
  "place-shelf": "Trophy shelf", "place-library": "Library shelf", "place-desk": "Desk", "place-wall": "Wall", "place-window": "Window", "place-floor": "Floor", "place-door": "Door", "place-roof": "Roof",
  "place-yard": "Yard", "place-light": "Lighting", "place-pet": "Pet's bed", "place-wallpaper": "Wallpaper", "place-flooring": "Flooring", "place-view": "Window view",
};
