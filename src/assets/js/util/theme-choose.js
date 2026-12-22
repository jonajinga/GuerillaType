/* Choosing a theme: one way, for every place that offers the themes.
   The theme grid in Settings (pages/settings-themes.js) and Theme in the
   test's Quick settings (pages/quick-settings.js) both call this, so a
   theme chosen in either is saved and put on in exactly the same way,
   and the other shows it.

   A theme other than Light and Dark is a file of its own
   (util/theme-css.js): the page keeps its theme until the file has
   arrived, then switches in one step. When two themes are chosen in
   quick succession, the later one wins. */

import { getActive, updateActive } from "../profiles.js";
import { liftCustomTheme, isCustomThemeChoice } from "./custom-theme.js";
import { rememberSide, modeNow } from "./theme-pair.js";
import { loadThemeCss } from "./theme-css.js";
import { Analytics } from "../analytics.js";

/* Save the theme as the profile's choice and put it on now. Its file
   must be on the page already (chooseTheme waits for it). */
export function putOnTheme(id) {
  const root = document.documentElement;
  const p0 = (getActive() || {}).preferences || {};
  const before = modeNow();
  const prev = root.getAttribute("data-theme");
  const prevCustom = isCustomThemeChoice(p0) ? p0.theme : null;
  updateActive((p) => {
    p.preferences = p.preferences || {};
    p.preferences.themePreset = id;
    /* A preset chosen here replaces a built theme, whose inline tokens
       would otherwise cover it (see util/custom-theme.js). */
    if (isCustomThemeChoice(p.preferences)) p.preferences.theme = null;
    return p;
  });
  liftCustomTheme();
  root.setAttribute("data-theme", id);
  try { localStorage.setItem("tt:theme", id); } catch {}
  /* The side left behind keeps its theme, as when the light and dark
     button switches, and this theme becomes its own side's choice: the
     one the button and Follow my system come back to. */
  const after = modeNow();
  if (after !== before && prev) rememberSide(before, prev, prevCustom);
  rememberSide(after, id, null);
  rememberRecent(id);
  Analytics.themeChanged({ theme: id });
}

/* The themes put on lately, newest first, for the header's theme panel
   (header-panels.js). Kept in this browser only, as tt:theme-recent. */
const RECENT_KEY = "tt:theme-recent";
export function recentThemes() {
  try { const v = JSON.parse(localStorage.getItem(RECENT_KEY) || "[]"); return Array.isArray(v) ? v.filter((x) => typeof x === "string") : []; } catch { return []; }
}
function rememberRecent(id) {
  try { localStorage.setItem(RECENT_KEY, JSON.stringify([id, ...recentThemes().filter((x) => x !== id)].slice(0, 8))); } catch {}
}

/* Load the theme's file, then put it on. Resolves to "on" when it went
   on, "failed" when its file could not be had, and "superseded" when a
   later choice took its place first. */
let wanted = null;
export function chooseTheme(id) {
  wanted = id;
  return loadThemeCss(id).then((ok) => {
    if (wanted !== id) return "superseded";
    if (!ok) return "failed";
    putOnTheme(id);
    return "on";
  });
}
