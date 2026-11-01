/* The theme grid in Settings (plans/parity.md, section 5): a card for
   every theme, with a swatch, its name and a star; a filter for light,
   dark and favorites, and a search by name.

   The cards are written by the template (settings.njk), so every swatch
   is on the page before any script runs. This module marks the chosen
   theme and the favorites, and listens: one click listener and one key
   listener on the whole grid, none on a card, so 190 cards cost nothing
   to wire.

   Keys. One card is in the Tab order at a time (the chosen theme, or the
   first card shown), its star just after it. Left and Right move to the
   card before or after, Up and Down to the card above or below as the
   grid is drawn, Home and End to the first and last card shown. Enter or
   Space chooses, as on any button.

   Favorites are preferences.themeFavorites, a map of theme id to true or
   false (see theme-auto.js, favoriteThemes), so with an account they
   follow the profile to other devices like every other setting.

   Each swatch carries its theme's five colors inline (settings.njk), so
   the grid shows all 190 without loading 188 theme files; a theme's file
   is fetched only when its card is chosen. */

import { getActive, updateActive } from "../profiles.js";
import { liftCustomTheme, isCustomThemeChoice } from "../util/custom-theme.js";
import { rememberSide, modeNow } from "../util/theme-pair.js";
import { loadThemeCss } from "../util/theme-css.js";
import { favoriteThemes } from "../theme-auto.js";
import { Analytics } from "../analytics.js";

const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

export function mountThemeGrid({ onChoose } = {}) {
  const grid = document.getElementById("theme-grid");
  if (!grid) return null;
  const root = document.documentElement;
  const cards = [...grid.querySelectorAll(".theme-card")];
  const byId = new Map(cards.map((c) => [c.dataset.themeId, c]));
  const pick = (card) => card.querySelector(".theme-card__pick");
  const star = (card) => card.querySelector(".theme-card__star");
  const status = document.getElementById("theme-grid-status");
  const search = document.getElementById("theme-grid-search");
  const prefs = () => (getActive().preferences || {});
  let filter = "all";
  let names = null;   // lower-case names, read on the first search

  /* ---- the chosen theme ---- */
  let chosen = null;
  function markChosen() {
    /* A theme built in Settings covers whatever is underneath it, so no
       card is the chosen one while it is on. */
    const id = isCustomThemeChoice(prefs()) ? null : root.getAttribute("data-theme");
    const card = byId.get(id) || null;
    if (chosen && chosen !== card) pick(chosen).setAttribute("aria-pressed", "false");
    chosen = card;
    if (chosen) pick(chosen).setAttribute("aria-pressed", "true");
  }

  /* ---- the one card in the Tab order ---- */
  let rover = null;
  function setRover(card) {
    if (rover === card) return;
    if (rover) { pick(rover).tabIndex = -1; star(rover).tabIndex = -1; }
    rover = card;
    if (rover) { pick(rover).tabIndex = 0; star(rover).tabIndex = 0; }
  }

  /* ---- favorites ---- */
  function markFavorites() {
    const fav = new Set(favoriteThemes(prefs()));
    for (const c of cards) star(c).setAttribute("aria-pressed", fav.has(c.dataset.themeId) ? "true" : "false");
  }
  function toggleFavorite(card) {
    const id = card.dataset.themeId;
    const on = star(card).getAttribute("aria-pressed") !== "true";
    const saved = updateActive((p) => {
      p.preferences = p.preferences || {};
      const cur = p.preferences.themeFavorites;
      p.preferences.themeFavorites = { ...(cur && typeof cur === "object" && !Array.isArray(cur) ? cur : {}), [id]: on };
      return p;
    });
    if (!saved) { status.textContent = NOT_SAVED; return; }
    star(card).setAttribute("aria-pressed", on ? "true" : "false");
    Analytics.prefToggled({ key: "themeFavorite", value: on });
  }

  /* ---- choosing ---- */
  /* A theme other than Light and Dark is a file of its own
     (util/theme-css.js): the page keeps its theme until the file has
     arrived, then switches in one step. When two cards are pressed in
     quick succession, the later one wins. */
  let wanted = null;
  function choose(card) {
    const id = card.dataset.themeId;
    wanted = id;
    loadThemeCss(id).then((ok) => {
      if (wanted !== id) return;
      if (!ok) { status.textContent = "This theme could not be loaded. Check your connection, then choose it again."; return; }
      if (status.textContent.startsWith("This theme could not")) status.textContent = "";
      putOn(card);
    });
  }
  function putOn(card) {
    const id = card.dataset.themeId;
    const p0 = prefs();
    const before = modeNow();
    const prev = root.getAttribute("data-theme");
    const prevCustom = isCustomThemeChoice(p0) ? p0.theme : null;
    updateActive((p) => {
      p.preferences = p.preferences || {};
      p.preferences.themePreset = id;
      /* A preset chosen here replaces a built theme, whose inline
         tokens would otherwise cover it (see util/custom-theme.js). */
      if (isCustomThemeChoice(p.preferences)) p.preferences.theme = null;
      return p;
    });
    liftCustomTheme();
    root.setAttribute("data-theme", id);
    try { localStorage.setItem("tt:theme", id); } catch {}
    /* The side left behind keeps its theme, as when the light and dark
       button switches, and this theme becomes its own side's choice:
       the one the button and Follow my system come back to. */
    const after = modeNow();
    if (after !== before && prev) rememberSide(before, prev, prevCustom);
    rememberSide(after, id, null);
    markChosen();
    Analytics.themeChanged({ theme: id });
    if (typeof onChoose === "function") onChoose(id);
  }

  /* ---- filter and search ---- */
  function applyFilter() {
    const q = (search && search.value || "").trim().toLowerCase();
    if (q && !names) names = new Map(cards.map((c) => [c, c.querySelector(".theme-card__name").textContent.toLowerCase()]));
    const fav = filter === "favorites" ? new Set(favoriteThemes(prefs())) : null;
    const shownIn = { light: 0, dark: 0 };
    for (const c of cards) {
      const kindOk = filter === "all" || (fav ? fav.has(c.dataset.themeId) : c.dataset.mode === filter);
      const ok = kindOk && (!q || names.get(c).includes(q));
      c.hidden = !ok;
      if (ok) shownIn[c.dataset.mode]++;
    }
    for (const el of grid.querySelectorAll("[data-theme-section]")) el.hidden = !shownIn[el.dataset.themeSection];
    const shown = shownIn.light + shownIn.dark;
    if (!shown) status.textContent = fav && !q ? "No favorites yet. Press the star beside a theme to add it." : "No theme has that name.";
    else status.textContent = filter === "all" && !q ? "" : `${shown} ${shown === 1 ? "theme" : "themes"} shown.`;
    if (!rover || rover.hidden) setRover(chosen && !chosen.hidden ? chosen : cards.find((c) => !c.hidden) || null);
  }

  /* ---- keys ---- */
  const visible = () => cards.filter((c) => !c.hidden);
  /* The card in the next row down (dir 1) or up (dir -1) nearest the
     same column, read off the drawn grid, so it holds at any width and
     across the Light and Dark lists. */
  function rowNeighbor(list, i, dir) {
    const from = list[i].getBoundingClientRect();
    const cx = from.left + from.width / 2;
    let rowTop = null, best = null, bestDx = Infinity;
    for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
      const r = list[j].getBoundingClientRect();
      if (rowTop === null) {
        if (dir > 0 ? r.top <= from.top + 1 : r.top >= from.top - 1) continue;
        rowTop = r.top;
      } else if (Math.abs(r.top - rowTop) > 1) break;
      const dx = Math.abs(r.left + r.width / 2 - cx);
      if (dx < bestDx) { best = list[j]; bestDx = dx; }
    }
    return best;
  }
  grid.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const card = e.target.closest && e.target.closest(".theme-card");
    if (!card) return;
    const list = visible();
    const i = list.indexOf(card);
    if (i < 0) return;
    let next;
    if (e.key === "ArrowRight") next = list[i + 1];
    else if (e.key === "ArrowLeft") next = list[i - 1];
    else if (e.key === "ArrowDown") next = rowNeighbor(list, i, 1);
    else if (e.key === "ArrowUp") next = rowNeighbor(list, i, -1);
    else if (e.key === "Home") next = list[0];
    else if (e.key === "End") next = list[list.length - 1];
    else return;
    e.preventDefault();
    if (!next) return;
    setRover(next);
    pick(next).focus();
  });

  /* ---- clicks ---- */
  grid.addEventListener("click", (e) => {
    const f = e.target.closest("[data-theme-filter]");
    if (f) {
      filter = f.dataset.themeFilter;
      for (const b of grid.querySelectorAll("[data-theme-filter]")) b.setAttribute("aria-pressed", b === f ? "true" : "false");
      applyFilter();
      return;
    }
    const card = e.target.closest(".theme-card");
    if (!card) return;
    setRover(card);
    if (e.target.closest(".theme-card__star")) toggleFavorite(card);
    else if (e.target.closest(".theme-card__pick")) choose(card);
  });
  if (search) search.addEventListener("input", applyFilter);

  /* The theme can change without this grid: the light and dark button,
     Follow my system, a theme built in Settings. The mark follows it. */
  new MutationObserver(markChosen).observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  /* A sync from another device can bring stars and a theme with it. */
  window.addEventListener("gt:synced", () => { markFavorites(); markChosen(); });

  markChosen();
  markFavorites();
  setRover(chosen || cards[0] || null);
  return { refresh: () => { markFavorites(); markChosen(); applyFilter(); } };
}
