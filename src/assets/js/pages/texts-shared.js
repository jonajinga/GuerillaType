/* What Your texts (custom-boot.js) and Add a text (texts-add-boot.js)
   both need: how a number and a count are written, and the addresses of
   the pages and of typing a text. One copy, so the two pages cannot
   drift apart. */

import { customBookSlug } from "../engine/book-structure.js";

export const TEXTS_URL = "/texts/";
export const ADD_URL = "/texts/add/";

export const nf = new Intl.NumberFormat();
export const plural = (n, one, many = one + "s") => `${nf.format(n)} ${n === 1 ? one : many}`;

/* Typing a text by segment, from segment `seg` (counted from 0). */
export function practiceUrl(id, seg) {
  return `/practice/?mode=custom&custom=${encodeURIComponent(id)}&seg=${seg}`;
}

/* Typing a text by chapter, at a chapter and a page of it (from 0). */
export function chapterUrl(id, ch, page) {
  return `/practice/?book=${encodeURIComponent(customBookSlug(id))}&ch=${ch}&page=${page}`;
}
