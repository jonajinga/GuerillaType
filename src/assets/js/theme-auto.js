/* Two theme settings that act away from the Settings page (plans/options.md,
   section 1.4). Both are off until chosen, and both are saved in the
   profile's preferences, so they travel with it.

   Follow my system (preferences.themeFollowSystem). When the system's
   light or dark setting changes, the site switches to the person's theme
   of that kind: the one the light and dark button would choose, a theme
   built in Settings included, because it is the button's own switch that
   runs. A change is acted on whether it happens with the page open (the
   media query's change event) or between visits (the side last followed
   is kept in this browser as tt:theme-follow). A side chosen by hand with
   the button is left alone until the system changes again, so the button
   still works with this on.

   Random theme after each run (preferences.randomTheme: "off", "any",
   "light", "dark" or "favorites"). When a run is recorded
   (session-recorder.js announces gt:run-recorded), a theme is picked at
   random from that set, never the one on screen, and put on with
   setTheme. With Follow my system on, only themes of the kind the system
   shows are picked, or the next change of page would switch it back. The
   list of themes, with each one's kind, is /data/themes.json
   (themes-data.njk), fetched the first time it is needed. */

import { getActive } from "./profiles.js";
import { rememberSide, modeNow } from "./util/theme-pair.js";
import { isCustomThemeChoice } from "./util/custom-theme.js";

const FOLLOW_KEY = "tt:theme-follow";
const media = typeof window.matchMedia === "function" ? window.matchMedia("(prefers-color-scheme: dark)") : null;
const systemMode = () => (media && media.matches ? "dark" : "light");
const prefs = () => { try { return (getActive() || {}).preferences || {}; } catch { return {}; } };

/* preferences.themeFavorites is a map of theme id to true or false, not
   a list, so sync can settle each star on its own: a star added on the
   phone and another added on the laptop both keep (profiles.js stamps
   each part of a map, sync/merge.js lwwFields). */
export function favoriteThemes(p) {
  const f = p && p.themeFavorites;
  if (!f || typeof f !== "object" || Array.isArray(f)) return [];
  return Object.keys(f).filter((id) => f[id] === true);
}

/* force: act even if the system has not changed since the last look
   (the switch was just turned on, or the change event fired). */
function follow(force) {
  if (!prefs().themeFollowSystem) {
    try { localStorage.removeItem(FOLLOW_KEY); } catch {}
    return;
  }
  const sys = systemMode();
  let last = null;
  try { last = localStorage.getItem(FOLLOW_KEY); localStorage.setItem(FOLLOW_KEY, sys); } catch {}
  if ((force || last !== sys) && modeNow() !== sys && typeof window.toggleTheme === "function") window.toggleTheme();
}

let list = null;
function themeList() {
  if (!list) {
    list = fetch("/data/themes.json")
      .then((r) => (r.ok ? r.json() : []))
      .then((rows) => (Array.isArray(rows) ? rows.filter((t) => t && typeof t.id === "string" && (t.mode === "light" || t.mode === "dark")) : []))
      .catch(() => []);
    // An empty answer (offline, first visit) is not kept: the next run asks again.
    list.then((rows) => { if (!rows.length) list = null; });
  }
  return list;
}

export function pickRandom(all, p, current, sys) {
  const set = p && p.randomTheme;
  if (!set || set === "off") return null;
  let pool = all;
  if (set === "light" || set === "dark") pool = pool.filter((t) => t.mode === set);
  else if (set === "favorites") { const fav = new Set(favoriteThemes(p)); pool = pool.filter((t) => fav.has(t.id)); }
  else if (set !== "any") return null;
  if (p.themeFollowSystem) pool = pool.filter((t) => t.mode === sys);
  pool = pool.filter((t) => t.id !== current);
  return pool.length ? pool[Math.floor(Math.random() * pool.length)] : null;
}

async function randomAfterRun() {
  const p = prefs();
  if (!p.randomTheme || p.randomTheme === "off") return;
  const all = await themeList();
  const root = document.documentElement;
  const pick = pickRandom(all, p, root.getAttribute("data-theme"), systemMode());
  if (!pick || typeof window.setTheme !== "function") return;
  /* The side being left keeps its theme, as when the light and dark
     button switches, and the new theme becomes its own side's choice. */
  const before = modeNow();
  const prev = root.getAttribute("data-theme");
  const prevCustom = isCustomThemeChoice(p) ? p.theme : null;
  /* setTheme waits for the theme's file (util/theme-css.js); the theme
     on screen stays until it has arrived. */
  if (!(await window.setTheme(pick.id))) return;
  if (pick.mode !== before && prev) rememberSide(before, prev, prevCustom);
  rememberSide(pick.mode, pick.id, null);
}

export function initThemeAuto() {
  follow(false);
  if (media) {
    const onChange = () => follow(true);
    if (media.addEventListener) media.addEventListener("change", onChange);
    else if (media.addListener) media.addListener(onChange);
  }
  window.addEventListener("gt:run-recorded", () => { randomAfterRun().catch(() => {}); });
  /* Settings sends this when Follow my system is switched, so turning it
     on matches the system at once. */
  window.addEventListener("gt:theme-follow", () => follow(true));
}
