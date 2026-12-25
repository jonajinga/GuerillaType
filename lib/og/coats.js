/* The coats of a person's own character, and the coat a head wears
   (plans/gorilla-body.md). Small on purpose: every page draws heads, and
   none of them needs the body's drawing (body.js) to do it.

   Plain ESM with no imports and nothing of the browser. */

/* Coats. Each is a fur for the light theme and a fur for the dark, the same
   hue at two depths, so that it stands 3 to 1 or better from the page and
   from a card in its own theme. The face stays the theme's paper. */
/* A coat's id is kept in a person's record and never changes. Its name is
   what the page says, in a word the site already has where one fits. */
export const COATS = Object.freeze({
  umber:    { name: "Cocoa",    light: "#3b2a20", dark: "#b99c88" },
  chestnut: { name: "Walnut", light: "#6b3a1e", dark: "#cf9466" },
  russet:   { name: "Copper",   light: "#8c3f17", dark: "#d9824a" },
  sand:     { name: "Sand",     light: "#7a6238", dark: "#dcc79c" },
  ash:      { name: "Ash",      light: "#4b4d50", dark: "#c6c9cc" },
  slate:    { name: "Slate",    light: "#39485a", dark: "#a9b9cc" },
  moss:     { name: "Moss",     light: "#3f4d2b", dark: "#b0c08e" },
  plum:     { name: "Plum",     light: "#4d3152", dark: "#c9a6cf" },
});

/* The kinds that keep hair of their own and take no coat: those with
   `fur` in KINDS (body.js); npm run body holds the two lists equal. */
export const OWN_FUR = Object.freeze(["orangutan", "orangutan-pads"]);

/* The coat in a body's value ("b1:oak:kkkkk:moss:-:-:ready"), for a
   character: "" for the theme's own ink, for a kind with hair of its own,
   and for a value that does not read. */
export function coatIn(value, who) {
  if (typeof value !== "string" || value.length > 64 || !/^b[12]:/.test(value) || OWN_FUR.includes(who)) return "";
  const c = value.split(":")[3];
  return Object.prototype.hasOwnProperty.call(COATS, c) ? c : "";
}
/* A drawing of a head, marked with its coat. The site's styles give the
   coat its fur for the ground the page has (components/social.css), so
   the drawing itself is the same in every theme and may be kept. */
export const coatSvg = (svg, coat) => (coat && Object.prototype.hasOwnProperty.call(COATS, coat) && typeof svg === "string" ? svg.replace("<svg ", `<svg data-coat="${coat}" `) : svg);
