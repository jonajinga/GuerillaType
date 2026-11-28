/* The small marks (art/STANDARD.md, section 4): at 16 and 24 px the mark
   is drawn for its pixels, not shrunk. The outline (the dome, the
   tails, the band, the body and the legs) is the master's, whose curves
   antialias well at any size; the features inside it are drawn again for
   the size, their straight edges on whole pixels, each one at least a pixel
   wide, each parted from the next by at least a pixel of ink:

     the band's paper line, the brow, the eye (from 16 px on the head),
     the muzzle and the grin; on the whole mark the keyboard's G (its
     curve, the notch that makes the bar, and the rows of keys as bars).

   The holes between the legs are left out below 32 px (they are under a
   pixel wide). Flat: ink and paper only, as the ladder says. */

import { path } from "../parts/geom.mjs";
import { BODY, HEAD } from "../parts/head.mjs";
import { TAIL_UP, TAIL_LO, BAND } from "../parts/bandana.mjs";

const OUT = (t, px, k, x0, y0) => `<g transform="scale(${k}) translate(${-x0} ${-y0})">`
  + `<path d="${path(TAIL_UP)}" fill="${t.ink}"/><path d="${path(TAIL_LO)}" fill="${t.ink}"/><path d="${path(BAND)}" fill="${t.ink}"/>`;

/* Features, in pixels. P: paper, I: ink, E: the eye. */
const FEATURES = {
  head16: {
    P: ["M6,3 H12.2 L12.9,4 H6 Z",                                   // the band's line
      "M9,7 C9,6.2 9.7,5.6 10.7,5.6 C11.6,5.6 12.3,6 13,6.1 H14 V7 Z",   // the brow
      "M8.4,12 C8.4,10.6 9.6,9.8 11,9.8 H13.2 C14.2,9.8 14.7,10.7 14.7,11.9 C14.7,13.4 13.6,14.4 12,14.4 C10,14.4 8.4,13.4 8.4,12 Z"], // the muzzle
    I: ["M11.2,9.8 H12.4 V10.8 C12,10.9 11.6,10.9 11.2,10.8 Z",            // the nose
      "M9.2,11 C9.6,11 9.9,11.3 10,11.8 C10.8,12.5 11.8,12.8 12.8,12.7 C13.4,12.6 13.9,12.4 14.4,12.1 L14.6,13 C13.9,13.4 13.2,13.6 12.6,13.6 C11.3,13.6 10.2,13.1 9.4,12.3 C9.1,12 9,11.4 9.2,11 Z"],   // the grin
    E: ["M12,8 H13.4 V9 H12 Z"],
  },
  head24: {
    P: ["M9,5 H19.4 L20.4,7 H19.3 L18.8,6 H9 Z",
      "M13.4,11 C13.4,9.6 14.4,8.6 15.6,8.6 C16.6,8.6 17.4,9.1 18.2,9.5 C19,9.4 19.8,9.2 20.4,9.5 C20.7,10 20.8,10.5 20.8,11 Z",
      "M13.2,16.6 C13.2,15 14.6,14 16.4,14 H20.4 C21.3,14 21.8,15 21.8,16.4 C21.8,18.6 20.2,20.4 17.8,20.4 C15.2,20.4 13.2,18.8 13.2,16.6 Z",
      "M10.9,9.7 C10.5,9.1 9.7,9 9.3,9.6 C8.9,10.2 9,11.4 9.9,12.2 C9.7,11.4 9.7,10.6 10.1,10.2 C10.4,9.9 10.7,10 10.9,10.3 Z"],  // the ear
    I: ["M16.4,14 H17.4 V15.6 H16.4 Z", "M18.4,15 H20.2 V16 H18.4 Z",
      "M14,15.8 C14.6,15.8 15,16.2 15.2,16.8 C16.4,17.8 18,18.2 19.6,18 C20.4,17.9 21.2,17.6 21.8,17.2 L22,18.3 C21.2,18.8 20.3,19.1 19.4,19.1 C17.4,19.2 15.6,18.6 14.4,17.4 C14,17 13.8,16.3 14,15.8 Z"],
    E: ["M17.4,13 L18,12 H20.2 L19.6,13 Z"],
  },
  whole16: {
    P: ["M9.6,2 H13 L13.4,3 H9.6 Z",
      "M11,4 C11,3.4 11.5,3 12.1,3 C12.7,3 13.1,3.3 13.5,3.3 V4 Z",
      "M10.8,6 C10.8,5.4 11.3,5 11.9,5 H13.2 C13.6,5 13.8,5.5 13.8,6 C13.8,6.8 13.1,7.2 12.3,7.2 C11.4,7.2 10.8,6.8 10.8,6 Z",
      "M4,6 C4,5.4 4.4,5 5,5 H7.6 C9.5,5 11,6.3 11,8 H12 V12 H4 Z"],   // the case, the G's curve at its top right
    I: ["M11.3,6 C11.8,6.5 12.6,6.7 13.6,6.4 L13.7,7 C12.7,7.4 11.7,7.2 11.1,6.5 Z",
      "M5,6 H9.6 V7 H5 Z", "M5,8 H7.4 V9 H5 Z", "M8.4,8 H12 V9 H8.4 Z", "M5,10 H11 V11 H5 Z"],
    E: [],
  },
  whole24: {
    P: ["M14.4,3 H19.6 L20.1,4 H14.4 Z",
      "M16.5,6 C16.5,5.2 17,4.8 17.8,4.8 C18.5,4.8 19,5.1 19.4,5.2 H20.1 V6 Z",
      "M16.2,8.6 C16.2,7.6 16.9,7 17.8,7 H19.8 C20.4,7 20.6,7.6 20.6,8.4 C20.6,9.6 19.6,10.4 18.4,10.4 C17.2,10.4 16.2,9.8 16.2,8.6 Z",
      "M6,9 C6,8.4 6.4,8 7,8 H11.6 C14,8 15.8,9.8 15.8,12 H18 V18 H6 Z"],
    I: ["M16.8,8.1 C17.1,8.1 17.3,8.3 17.4,8.6 C18.1,9.1 19,9.3 19.9,9.1 L20.5,8.9 L20.6,9.6 C20.1,9.9 19.5,10 18.9,10 C18,10 17.3,9.6 16.9,9 Z",
      "M7,10 H9 V11 H7 Z", "M10,10 H12 V11 H10 Z", "M13,10 H14.6 V11 H13 Z",
      "M7,12 H10 V13 H7 Z", "M11,12 H18 V14 H11 Z",
      "M7,14 H10 V15 H7 Z",
      "M7,16 H8 V17 H7 Z", "M9,16 H16 V17 H9 Z"],
    E: [],
  },
};

function small(name, t, px, size = px) {
  const F = FEATURES[name];
  const head = name.startsWith("head");
  const k = head ? px / 45 : px / 96, x0 = head ? 40.6 : 0, y0 = head ? 3.4 : 0;
  const fur = head ? path(HEAD) : path(BODY[0]);
  const eyeFill = t.dark ? t.eye.white : t.paper;
  let s = OUT(t, px, k, x0, y0) + `<path d="${fur}" fill="${t.ink}"/></g>`;
  s += F.P.map((d) => `<path d="${d}" fill="${t.paper}"/>`).join("");
  s += F.I.map((d) => `<path d="${d}" fill="${t.ink}"/>`).join("");
  s += F.E.map((d) => `<path d="${d}" fill="${eyeFill}"/>`).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${size}" height="${size}" aria-hidden="true">${s}</svg>`;
}
export const smallHead = (t, px, o = {}) => small(`head${px}`, t, px, o.size);
export const smallWhole = (t, px, o = {}) => small(`whole${px}`, t, px, o.size);
export { FEATURES };
