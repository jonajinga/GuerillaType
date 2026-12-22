/* The themed word lists, by their ids (plans/word-lists.md, phase 2).

   A themed list is one theme in one language: "es-elements" is Chemical
   elements in Spanish, and "sci-trees" the trees' scientific names. There
   are hundreds, so the two pickers do not carry them: Find a list finds
   one (pages/wordlist-find.js), and the picker then gains the one option
   in use (themeOption). Every theme has one page, /wordlists/<theme>/,
   with its languages on it (?in=es).

   Pure but for themeOption, and the build reads it too. */
import { THEMES, FAMILIES, LIST_LANGS, TOP } from "./theme-names.js";
export { THEMES, FAMILIES, LIST_LANGS, TOP };

/* The best known of a deep list: its first TOP entries, under its id and
   "-top". One file serves both (topOf, wordsFor). */
const deepIn = (slug, code) => Object.hasOwn(THEMES, slug) && (THEMES[slug][3] || "").split(" ").includes(code);
export const isDeep = (id) => { const t = themedList(id); return !!t && deepIn(t.slug, t.code); };
/* { file, top }: the list whose file holds this one's words, and how many of them. */
export function wordsFor(id) {
  const t = themedList(id);
  return t && t.top ? { file: String(id).slice(0, -4), top: TOP } : { file: String(id), top: 0 };
}

/* { slug, code, name, family, top } for a themed list's id, or null. */
export function themedList(id) {
  const s = String(id || "");
  if (s.endsWith("-top")) {
    const t = themedList(s.slice(0, -4));
    return t && !t.top && deepIn(t.slug, t.code) ? { ...t, name: `${t.name}, best known`, top: true } : null;
  }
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
   group named Themes, before your own lists; or a mix, by the name given
   (word-mixes.js, listOption). Any other list takes the option away.
   True when the picker now offers `id`. */
export function themeOption(sel, id, mixed = "") {
  if (!sel) return false;
  let g = sel.querySelector("optgroup[data-theme-list]");
  const name = themedName(id) || mixed;
  if (!name) { if (g) g.remove(); return false; }
  if (!g) {
    g = sel.ownerDocument.createElement("optgroup");
    g.dataset.themeList = "";
    sel.insertBefore(g, sel.querySelector("optgroup[data-own]"));
  }
  g.label = mixed ? "Mixes" : "Themes";
  let o = g.firstElementChild;
  if (!o) { o = sel.ownerDocument.createElement("option"); g.appendChild(o); }
  if (o.value !== id) o.value = id;
  if (o.textContent !== name) o.textContent = name;
  return true;
}
