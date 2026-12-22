/* A short count, "4/15", that a screen reader hears in full, "4 of 15
   minutes" (the declutter, December 9, 2026: counts are written 4/15,
   and the full words stay for assistive technology).

   The sighted text is aria-hidden; its twin, visually hidden, holds the
   words. scripts/check-screen-reader.mjs fails a visible short count on
   any page that has no such twin. */
import { htmlEscape } from "./dom.js";

const fmt = (x) => (typeof x === "number" ? x.toLocaleString("en-US") : String(x));

/* The words: "4 of 15 minutes", with the unit when there is one. */
export function countWords(done, of, unit = "") {
  return `${fmt(done)} of ${fmt(of)}${unit ? ` ${unit}` : ""}`;
}

/* The markup: the short form for the eye, the words for the ear. */
export function countHtml(done, of, unit = "") {
  return `<span aria-hidden="true">${htmlEscape(fmt(done))}/${htmlEscape(fmt(of))}</span><span class="visually-hidden">${htmlEscape(countWords(done, of, unit))}</span>`;
}

/* Put a count into an element. */
export function setCount(el, done, of, unit = "") {
  const html = countHtml(done, of, unit);
  if (el && el.innerHTML !== html) el.innerHTML = html;
}
