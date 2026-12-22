/* The themed word lists, by their ids (plans/word-lists.md, phase 2).

   A themed list is one theme in one language: "es-elements" is Chemical
   elements in Spanish, and "sci-trees" the trees' scientific names. There
   are hundreds, so the two pickers do not carry them: Find a list finds
   one (pages/wordlist-find.js), and the picker then gains the one option
   in use (themeOption). Every theme has one page, /wordlists/<theme>/,
   with its languages on it (?in=es).

   Pure but for themeOption, and the build reads it too. */
import { THEMES, FAMILIES, LIST_LANGS } from "./theme-names.js";
export { THEMES, FAMILIES, LIST_LANGS };

/* { slug, code, name, family } for a themed list's id, or null. */
export function themedList(id) {
  const s = String(id || "");
  const at = s.indexOf("-");
  const code = s.slice(0, at), slug = s.slice(at + 1);
  if (Object.hasOwn(THEMES, s) && !THEMES[s][2]) return { slug: s, code: "", name: THEMES[s][0], family: THEMES[s][1] };
  if (at < 1 || !Object.hasOwn(THEMES, slug) || !THEMES[slug][2].split(" ").includes(code)) return null;
  const [name, family] = THEMES[slug];
  return { slug, code, name: code === "en" ? name : code === "sci" ? `${name}, scientific names` : `${name} in ${LIST_LANGS[code]}`, family };
}
export const themedName = (id) => (themedList(id) || {}).name || "";
/* The tag the list's words are read as: "la" for scientific names. */
export const themedTag = (id) => { const t = themedList(id); return !t ? "" : t.code === "sci" ? "la" : t.code || "en"; };

/* A picker that must show the themed list in use: its one option, in a
   group named Themes, before your own lists. Any other list takes the
   option away. True when the picker now offers `id`. */
export function themeOption(sel, id) {
  if (!sel) return false;
  let g = sel.querySelector("optgroup[data-theme-list]");
  const name = themedName(id);
  if (!name) { if (g) g.remove(); return false; }
  if (!g) {
    g = sel.ownerDocument.createElement("optgroup");
    g.label = "Themes";
    g.dataset.themeList = "";
    sel.insertBefore(g, sel.querySelector("optgroup[data-own]"));
  }
  let o = g.firstElementChild;
  if (!o) { o = sel.ownerDocument.createElement("option"); g.appendChild(o); }
  if (o.value !== id) { o.value = id; o.textContent = name; }
  return true;
}
