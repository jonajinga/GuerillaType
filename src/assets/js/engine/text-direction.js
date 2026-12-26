/* Which way a word list's words run. The languages written right to
   left (Arabic, Hebrew, Persian, and Urdu, added 2026-11-09) by their
   list prefix, as src/_data/languages.js names them by script ("Arab",
   "Hebr"); scripts/check-word-lists.mjs holds the two together. A
   pure module, so the build and the page read the same set. */
import { mixLists } from "./list-mix.js";

export const RTL_LANGS = new Set(["ar", "he", "fa", "ur"]);

/* "rtl" for a list in one of those languages ("ar-1k", "ar-elements"),
   else "ltr". Two letters before the first hyphen are always a language.
   A mix of lists (engine/list-mix.js) is "rtl" when every one of them is. */
export function dirForList(id) {
  const lists = mixLists(id);
  return lists.length && lists.every((x) => { const m = /^([a-z]{2})-/.exec(x); return m && RTL_LANGS.has(m[1]); }) ? "rtl" : "ltr";
}

/* Which way a person's own text runs (release 13 of plans/your-texts.md): "rtl" when most of
   its letters are from a script written right to left, else "ltr". Only
   letters count: digits, spaces and punctuation have no side of their
   own. A text with no letter, or an empty one, is "ltr". The scripts are
   Hebrew, Arabic (with its supplements and presentation forms), Syriac,
   Thaana, N'Ko, Samaritan and Mandaic. Asked once for each paragraph when
   the text is drawn, never on a key. The first MAX_LETTERS letters decide
   a long text. */
const RTL_RANGES = [
  [0x0590, 0x05ff], [0x0600, 0x06ff], [0x0700, 0x074f], [0x0750, 0x077f],
  [0x0780, 0x07bf], [0x07c0, 0x07ff], [0x0800, 0x083f], [0x0840, 0x085f],
  [0x0860, 0x086f], [0x0870, 0x089f], [0x08a0, 0x08ff],
  [0xfb1d, 0xfb4f], [0xfb50, 0xfdff], [0xfe70, 0xfeff],
];
const LETTER = /\p{L}/u;
const MAX_LETTERS = 4000;
function countLetters(s) {
  let rtl = 0, ltr = 0;
  for (const ch of s) {
    const c = ch.codePointAt(0);
    if (c < 0x590) { if (LETTER.test(ch)) ltr++; }
    else if (RTL_RANGES.some((r) => c >= r[0] && c <= r[1])) { if (LETTER.test(ch)) rtl++; }
    else if (LETTER.test(ch)) ltr++;
    if (rtl + ltr >= MAX_LETTERS) break;
  }
  return [rtl, ltr];
}
export function dirOfText(text) {
  const [rtl, ltr] = countLetters(String(text == null ? "" : text));
  return rtl > ltr ? "rtl" : "ltr";
}

/* Which way one word runs inside a line: "rtl" or "ltr" when all its
   letters are from one side, "ltr" for a number (digits run left to right
   in every script), and "" for a word of punctuation or one that mixes the
   two sides (a Latin word with a Hebrew prefix joined by a hyphen), which take the
   direction of their line and are laid out by the browser's own
   bidirectional rules. The renderer gives each other word its own
   direction, so a Latin word or a number in a right-to-left line is drawn
   and measured the way it reads. */
export function wordDir(word) {
  const w = String(word || "");
  const [rtl, ltr] = countLetters(w);
  if (rtl && ltr) return "";
  if (rtl) return "rtl";
  if (ltr) return "ltr";
  return /\p{Nd}/u.test(w) ? "ltr" : "";
}
