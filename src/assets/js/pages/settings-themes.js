/* The theme grid in Settings (plans/options.md, section 5): a card for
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
import { isCustomThemeChoice } from "../util/custom-theme.js";
import { chooseTheme } from "../util/theme-choose.js";
import { favoriteThemes } from "../theme-auto.js";
import { Analytics } from "../analytics.js";

const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

/* The cards, drawn from the page's data (#theme-grid-data: [id, mode,
   name, bg-0, fg-0, fg-2, accent, secondary] a theme), in its order,
   into the list of their mode. The page used to carry the 188 cards
   drawn, a quarter of its weight (owner, 16 November 2026: Settings
   loaded slowly). Each is as the template drew it. */
function drawCards(grid) {
  const data = document.getElementById("theme-grid-data");
  if (!data || grid.querySelector(".theme-card")) return;
  let rows = [];
  try { rows = JSON.parse(data.textContent); } catch { return; }
  const lists = new Map([...grid.querySelectorAll("ul.theme-grid__list[data-theme-section]")].map((u) => [u.dataset.themeSection, u]));
  const el = (tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; return e; };
  const frags = new Map();
  for (const [id, mode, name, bg, fg, mute, ac, second] of rows) {
    if (!lists.has(mode)) continue;
    const li = el("li", "theme-card");
    li.dataset.themeId = id;
    li.dataset.mode = mode;
    const pick = el("button", "theme-card__pick");
    pick.type = "button"; pick.setAttribute("aria-pressed", "false"); pick.tabIndex = -1;
    const sw = el("span", "theme-card__swatch");
    sw.setAttribute("aria-hidden", "true");
    sw.setAttribute("style", `--sw-bg:${bg};--sw-fg:${fg};--sw-mute:${mute};--sw-ac:${ac};--sw-2:${second}`);
    const typed = el("span", "theme-card__typed"); typed.textContent = "ty";
    const untyped = el("span", "theme-card__untyped"); untyped.textContent = "pe";
    const chips = el("span", "theme-card__chips"); chips.append(el("span"), el("span"));
    sw.append(typed, el("span", "theme-card__cursor"), untyped, chips);
    const nm = el("span", "theme-card__name"); nm.textContent = name;
    pick.append(sw, nm);
    const star = el("button", "theme-card__star");
    star.type = "button"; star.setAttribute("aria-pressed", "false"); star.tabIndex = -1;
    star.setAttribute("aria-label", `Favorite: ${name}`);
    star.innerHTML = '<svg class="icon icon-use" aria-hidden="true" focusable="false"><use href="#theme-star"/></svg>';
    li.append(pick, star);
    if (!frags.has(mode)) frags.set(mode, document.createDocumentFragment());
    frags.get(mode).append(li);
  }
  for (const [mode, f] of frags) lists.get(mode).append(f);
}

export function mountThemeGrid({ onChoose, signal } = {}) {
  const grid = document.getElementById("theme-grid");
  if (!grid) return null;
  drawCards(grid);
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
  /* util/theme-choose.js saves and puts on the theme, the same way as
     Theme in the test's Quick settings: it waits for the theme's file,
     and when two cards are pressed in quick succession, the later one
     wins. */
  function choose(card) {
    const id = card.dataset.themeId;
    chooseTheme(id).then((how) => {
      if (how === "superseded") return;
      if (how === "failed") { status.textContent = "This theme could not be loaded. Check your connection, then choose it again."; return; }
      if (status.textContent.startsWith("This theme could not")) status.textContent = "";
      markChosen();
      if (typeof onChoose === "function") onChoose(id);
    });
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
  const watch = new MutationObserver(markChosen);
  watch.observe(root, { attributes: true, attributeFilter: ["data-theme"] });
  if (signal) signal.addEventListener("abort", () => watch.disconnect());
  /* A sync from another device can bring stars and a theme with it. */
  window.addEventListener("gt:synced", () => { markFavorites(); markChosen(); }, { signal });

  markChosen();
  markFavorites();
  setRover(chosen || cards[0] || null);
  return { refresh: () => { markFavorites(); markChosen(); applyFilter(); } };
}
