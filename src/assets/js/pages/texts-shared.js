/* What Your texts (custom-boot.js), Add a text (texts-add-boot.js) and a
   text's page (text-page.js) need: how a number and a count are written, and the addresses of
   the pages and of typing a text. One copy, so the two pages cannot
   drift apart. */

import { customBookSlug } from "../engine/book-structure.js";

export const TEXTS_URL = "/texts/";
export const ADD_URL = "/texts/add/";
/* A text's own page (release 484). One built page serves every text; the
   id rides after the #, so no id reaches a server log. */
export const TEXT_URL = "/texts/text/";
export const textUrl = (id) => `${TEXT_URL}#${encodeURIComponent(String(id || ""))}`;

/* The list of removed texts is a view of Your texts (release 485). */
export const REMOVED_URL = "/texts/#removed";

/* The page that removed a text tells Your texts which, so the message
   with Undo can be shown there. Only the id, only in this tab's session
   storage, and never in an address. Read once: it is gone when read. */
const NOTE_KEY = "tt:removed-note";
export function rememberRemoval(id) {
  try { sessionStorage.setItem(NOTE_KEY, String(id)); } catch {}
}
export function takeRemoval() {
  try {
    const v = sessionStorage.getItem(NOTE_KEY);
    sessionStorage.removeItem(NOTE_KEY);
    return v || "";
  } catch { return ""; }
}

/* A page that did something to a text (an edit saved, a copy made) says so
   on the text's page, where it goes next. Only the sentence, only in this
   tab's session storage, never in an address. Read once. */
const SAID_KEY = "tt:text-said";
export const EDIT_PREFIX = "edit-";
export const editUrl = (id) => `${ADD_URL}#${EDIT_PREFIX}${encodeURIComponent(String(id || ""))}`;
/* One chapter of a text, edited alone (release 11c): n counts from 1. */
export const editChapterUrl = (id, n) => `${editUrl(id)}-chapter-${Math.max(1, Math.floor(Number(n)) || 1)}`;
export function rememberSaid(msg) {
  try { sessionStorage.setItem(SAID_KEY, String(msg)); } catch {}
}
export function takeSaid() {
  try {
    const v = sessionStorage.getItem(SAID_KEY);
    sessionStorage.removeItem(SAID_KEY);
    return v || "";
  } catch { return ""; }
}

/* A date in words, as the site writes one: "December 12, 2026". */
export const dateWords = (d) => new Date(d).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });

export const nf = new Intl.NumberFormat();
export const plural = (n, one, many = one + "s") => `${nf.format(n)} ${n === 1 ? one : many}`;

/* Typing a text from where it was left (its one place), in the reader
   the practice page keeps for books: the page opens at the page and the
   character where typing last stopped. */
export function placeUrl(id) {
  return `/practice/?book=${encodeURIComponent(customBookSlug(id))}`;
}

/* The old address of a part, ?mode=custom&custom=<id>&seg=N, which the
   practice page turns into the reader's. Used only where the chapters are
   not at hand; where they are, partUrl names the part itself. */
export function practiceUrl(id, seg) {
  return `/practice/?mode=custom&custom=${encodeURIComponent(id)}&seg=${seg}`;
}

/* Typing a text by page, at a chapter and a page of it (from 0). */
export function chapterUrl(id, ch, page) {
  return `/practice/?book=${encodeURIComponent(customBookSlug(id))}&ch=${ch}&page=${page}`;
}

/* One part of a text, a paragraph: in chapter `ch`, by its id. */
export function partUrl(id, ch, paraId) {
  return `/practice/?book=${encodeURIComponent(customBookSlug(id))}&ch=${ch}&p=${encodeURIComponent(paraId)}`;
}
