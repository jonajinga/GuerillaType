/* Which way a word list's words run. The languages written right to
   left (Arabic, Hebrew, Persian and Urdu, added 2026-11-09) by their
   list prefix, as src/_data/languages.js names them by script ("Arab",
   "Hebr"); scripts/check-word-lists.mjs holds the two together. A
   browser module with no imports, so the build and the page read the
   same set. */
export const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

/* "rtl" for a list in one of those languages ("ar-1k"), else "ltr". */
export function dirForList(id) {
  const m = /^([a-z]{2,3})-\d+k$/.exec(String(id || ""));
  return m && RTL_LANGS.has(m[1]) ? "rtl" : "ltr";
}
