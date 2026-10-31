/* Look and feel -- the runtime half of M7a.
 *
 * main.js imports this on every page. It applies the appearance
 * preferences that live in the profile (typing font, local font, font
 * size, line width) to <html> as CSS variables, fetches the chosen
 * webfont lazily, and drives the header theme picker's filter box and
 * arrow keys. Nothing here touches the share codec or the recorder:
 * every setting is cosmetic, and none changes what a keystroke means.
 *
 * Where each preference lives, and why it is a preference and not a
 * top-level key: sync (M2) merges preferences last-writer-wins per
 * field, so each independent choice is one plain-JSON field written
 * through updateActive. typingFontLocal names a font installed on
 * THIS machine, so it is also listed in DEVICE_PREFERENCES in
 * sync/merge.js and never leaves the device. */

import { TYPING_FONTS, FALLBACK_FOR, fontById, fontStack, fontCssUrl, scriptForWordlist, fontCovers } from "./engine/typing-fonts.js";
import { liftCustomTheme, restoreCustomTheme } from "./util/custom-theme.js";

const root = document.documentElement;

/* ---------- typing font ---------- */

/* One <link> per family, added the first time the family is chosen
   and never removed (Bunny serves it immutable, and a second
   stylesheet for the same family would only make the browser check
   its cache). JetBrains Mono is served from this site already
   (partials/fonts-site.css), so it is never fetched from Bunny. */
const loaded = new Set(["jetbrains-mono"]);
function ensureFontLoaded(row) {
  const url = fontCssUrl(row);
  if (!url || loaded.has(row.id)) return;
  loaded.add(row.id);
  const link = document.createElement("link");
  link.rel = "stylesheet";
  link.href = url;
  link.setAttribute("data-typing-font-link", row.id);
  document.head.appendChild(link);
}

/* Apply a font choice to the page. `id` is a registry id (or
   "jetbrains-mono" when unset); `localName` wins over it when set.
   Sets the two variables the surface CSS reads, keeps the legacy
   data-typing-font attribute for anything that still keys on it, and
   kicks off the webfont fetch. The renderer notices the swap through
   document.fonts "loadingdone" (see renderer.js) and re-measures. */
export function applyTypingFont(id, localName) {
  const row = fontById(id) || fontById("jetbrains-mono");
  const stack = fontStack(row, localName);
  root.style.setProperty("--font-typing", stack);
  root.style.setProperty("--typing-advance", (localName ? 0.6 : row.advance) + "em");
  if (localName) root.setAttribute("data-typing-font", "local");
  else if (row.id === "jetbrains-mono") root.removeAttribute("data-typing-font");
  else root.setAttribute("data-typing-font", row.id);
  if (!localName) ensureFontLoaded(row);
  root.setAttribute("data-typing-font-id", localName ? "local" : row.id);
}
window.applyTypingFont = applyTypingFont;

/* Font size and line width. Both are plain numbers in the profile:
   fontSize in rem (1.4 to 3.2; the clamp() default in tokens.css is
   roughly 1.4 to 2.05 across viewports) and maxLineWidth in
   characters (40 to 120). Unset means "leave the stylesheet's own
   value alone", which is why these remove the property rather than
   writing a default. */
export function applyTypingSizing(prefs) {
  const size = Number(prefs && prefs.fontSize);
  if (size >= 1 && size <= 4) root.style.setProperty("--fs-typing", size + "rem");
  else root.style.removeProperty("--fs-typing");
  const width = Number(prefs && prefs.maxLineWidth);
  if (width >= 30 && width <= 160) root.style.setProperty("--typing-max-width", width + "ch");
  else root.style.removeProperty("--typing-max-width");
}
window.applyTypingSizing = applyTypingSizing;

/* Script coverage. Called by the practice page with the active word
   list id; when the chosen family lacks the script, the surface is
   switched to the covering fallback for this visit and the practice
   page shows a notice. Returns the notice text, or null when the
   chosen font is fine. A local font is assumed to cover everything,
   because there is no way to ask. */
export function reconcileFontForWordlist(wordlistId, prefs) {
  const script = scriptForWordlist(wordlistId);
  const localName = prefs && prefs.typingFontLocal;
  const id = (prefs && prefs.typingFont) || "jetbrains-mono";
  const row = fontById(id);
  if (!script || localName || !row || fontCovers(row, script)) {
    applyTypingFont(id, localName);
    return null;
  }
  const fb = fontById(FALLBACK_FOR[script]);
  applyTypingFont(fb.id, null);
  const name = script === "cyrillic" ? "Cyrillic" : "Vietnamese";
  return `${row.family || "The chosen font"} has no ${name} letters, so this list is shown in ${fb.family}. Pick a font marked ${name} in Settings to keep your choice.`;
}
window.reconcileFontForWordlist = reconcileFontForWordlist;

/* Everything the page needs at boot. Called once from main.js with
   the active profile's preferences. */
export function applyLook(prefs) {
  prefs = prefs || {};
  applyTypingFont(prefs.typingFont || "jetbrains-mono", prefs.typingFontLocal || "");
  applyTypingSizing(prefs);
}

/* ---------- header theme picker: filter + arrow keys ---------- */

/* The menu lists sixty themes in two groups. Typing in the filter
   box hides rows whose name or family does not contain the text and
   hides a group heading when none of its rows survive. Arrow keys
   move between the visible rows so the menu is usable without a
   mouse; Enter on a row is a click, which main.js already handles.
   Hover previews the theme live and leaving the menu restores the
   saved one, so the swatches are not the only way to judge a theme. */
(function wirePicker() {
  const menu = document.getElementById("theme-picker-menu");
  const filter = document.getElementById("theme-picker-filter");
  if (!menu || !filter) return;
  const items = () => Array.from(menu.querySelectorAll(".theme-picker__item"));
  const visible = () => items().filter((el) => !el.hidden);
  filter.addEventListener("input", () => {
    const q = filter.value.trim().toLowerCase();
    items().forEach((el) => { el.hidden = !!q && (el.dataset.themeName || "").indexOf(q) === -1; });
    /* Each heading names the role="group" that follows it (see
       nav/header.njk); both go when none of the group's rows match. */
    menu.querySelectorAll(".theme-picker__set").forEach((set) => {
      const any = Array.from(set.querySelectorAll(".theme-picker__item")).some((el) => !el.hidden);
      set.hidden = !any;
      const heading = document.getElementById(set.getAttribute("aria-labelledby") || "");
      if (heading) heading.hidden = !any;
    });
  });
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "ArrowDown" && e.key !== "ArrowUp") return;
    const list = visible();
    if (!list.length) return;
    const i = list.indexOf(document.activeElement);
    let next;
    if (e.key === "ArrowDown") next = i < 0 ? 0 : Math.min(list.length - 1, i + 1);
    else next = i <= 0 ? -1 : i - 1;
    e.preventDefault();
    if (next === -1) filter.focus(); else list[next].focus();
  });
  /* Live preview on hover/focus. The saved theme is whatever the
     attribute held when the pointer entered the menu; main.js
     writes the real choice on click, so a preview that is not
     clicked must be undone when the pointer leaves. */
  let before = null;
  /* A theme built on /settings/ sits on top of every preset as inline
     style, so it is lifted for the length of the preview and put back
     if nothing is chosen. */
  let lifted = null;
  const preview = (e) => {
    const item = e.target.closest && e.target.closest(".theme-picker__item");
    if (!item) return;
    if (before === null) { before = root.getAttribute("data-theme") || "light"; lifted = liftCustomTheme(); }
    root.setAttribute("data-theme", item.dataset.themeSet);
  };
  const restore = () => {
    if (before !== null) { root.setAttribute("data-theme", before); restoreCustomTheme(lifted); }
    before = null;
    lifted = null;
  };
  /* Arrow keys move focus, so focus previews too: a keyboard user
     judges a theme the same way a mouse user does. */
  menu.addEventListener("mouseover", preview);
  menu.addEventListener("focusin", preview);
  menu.addEventListener("mouseleave", () => { if (!menu.contains(document.activeElement) || document.activeElement === filter) restore(); });
  menu.addEventListener("click", (e) => { if (e.target.closest && e.target.closest(".theme-picker__item")) { before = null; lifted = null; } });
  /* When the menu opens, focus the filter so a keyboard user can type
     straight away. When it closes without a choice (Escape, a click
     outside), the preview is undone. toggleThemePicker in
     main.js flips `hidden`. */
  new MutationObserver(() => {
    if (!menu.hidden) { filter.value = ""; filter.dispatchEvent(new Event("input")); setTimeout(() => filter.focus(), 0); }
    else restore();
  }).observe(menu, { attributes: true, attributeFilter: ["hidden"] });
})();
