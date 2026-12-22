/* The language the word lists are looked at in (plans/word-lists.md, 5.7):
   one choice, kept in this browser, shared by a theme's page and Find a
   list. Until it is made, it is the language of the list the person
   types, and English after that. */
import { getActive } from "../profiles.js";

const KEY = "tt:wordlist-lang";
export function keepListLang(code) {
  try { localStorage.setItem(KEY, code); } catch {}
}
/* The language to open on, one of `codes`. */
export function listLangNow(codes) {
  let kept = "";
  try { kept = localStorage.getItem(KEY) || ""; } catch {}
  if (codes.includes(kept)) return kept;
  const m = /^([a-z]{2})-/.exec(((getActive() || {}).settings || {}).language || "");
  return m && codes.includes(m[1]) ? m[1] : codes.includes("en") ? "en" : codes[0];
}
