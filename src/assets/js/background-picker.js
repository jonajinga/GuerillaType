/* The background picture picker: a grid of small pictures, None first,
 * grouped by kind (plans/parity.md, section 10; the owner's request of
 * 1 November 2026 for dozens of pictures).
 *
 * Everything it draws comes from engine/backgrounds.js, the one list of
 * pictures, so any page can offer the same choice: Settings mounts it
 * under Look, Background, and a compact chooser elsewhere (the test's
 * More menu) can call renderBackgroundGrid() and mountBackgroundPicker()
 * the same way, with { compact: true } for one short strip of cards.
 *
 * It saves nothing itself. The choice is written to a <select> (in
 * Settings, #pref-background, the control the page's search, its
 * changed marker and its Reset already know), with the same input and
 * change events a person's own change fires, so whoever owns that
 * select saves and shows the picture. When the select changes some
 * other way (Reset, a preset, another tab), the grid follows it.
 *
 * Thumbnails (a few KB each, /assets/img/backgrounds/thumbs/) are asked
 * for only as their cards scroll into view, on the page and in the
 * grid's own scroll box, watched by an IntersectionObserver. The box has
 * a fixed height and each card a fixed shape, so filling it and loading
 * the thumbnails move nothing else on the page.
 *
 * Keys, as in the theme grid: one card is in the Tab order (the chosen
 * one); the arrow keys move by card and by row as the grid is drawn,
 * Home and End go to the ends, Enter or Space chooses. A card's name
 * (title and artist) shows over its picture on hover and on focus, and
 * is the button's own text, so a screen reader reads it.
 *
 * With { own: true }, the first card is Your picture (own-picture.js),
 * then None. Its thumbnail is the picture kept in this browser, set by
 * whoever owns the picker (setOwnThumb, below); with none kept, the card
 * shows an icon, and choosing it asks for a file (`onOwn`). */

import { BACKGROUNDS, BACKGROUND_GROUPS, backgroundFiles, OWN_BACKGROUND, OWN_BACKGROUND_NAME } from "./engine/backgrounds.js";
import { icon } from "./util/icons.js";

const el = (tag, cls, attrs = {}) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};

function card(b) {
  const li = el("li", "bg-card", { "data-background-id": b ? b.id : "", "data-tone": b ? b.tone : "none" });
  const pick = el("button", "bg-card__pick", { type: "button", "aria-pressed": "false", tabindex: "-1" });
  const frame = el("span", "bg-card__frame", { "aria-hidden": "true" });
  if (b) {
    /* width and height give the box its shape before the file arrives. */
    const img = el("img", "bg-card__thumb", { alt: "", width: "240", height: "150", decoding: "async", "data-src": backgroundFiles(b).thumb });
    frame.append(img);
  } else {
    frame.classList.add("bg-card__frame--none");
  }
  const name = el("span", "bg-card__name");
  const title = el("span", "bg-card__title");
  title.textContent = b ? b.title : "None";
  name.append(title);
  if (b) {
    const by = el("span", "bg-card__by");
    by.textContent = b.artist;
    name.append(by);
  }
  pick.append(frame, name);
  li.append(pick);
  return li;
}

/* Your picture: an icon until a thumbnail is set. */
function ownCard() {
  const li = el("li", "bg-card bg-card--own", { "data-background-id": OWN_BACKGROUND, "data-tone": "own", "data-empty": "" });
  const pick = el("button", "bg-card__pick", { type: "button", "aria-pressed": "false", tabindex: "-1" });
  const frame = el("span", "bg-card__frame bg-card__frame--own", { "aria-hidden": "true" });
  frame.innerHTML = icon("image");
  const name = el("span", "bg-card__name");
  const title = el("span", "bg-card__title");
  title.textContent = OWN_BACKGROUND_NAME;
  const by = el("span", "bg-card__by");
  by.textContent = "From a file, kept in this browser";
  name.append(title, by);
  pick.append(frame, name);
  li.append(pick);
  return li;
}
/* The thumbnail of your picture (a blob: address), or null for none
   kept in this browser. */
export function setOwnThumb(root, url) {
  const frame = root && root.querySelector(".bg-card--own .bg-card__frame");
  if (!frame) return;
  const li = frame.closest(".bg-card");
  li.toggleAttribute("data-empty", !url);
  if (!url) { frame.innerHTML = icon("image"); return; }
  const img = el("img", "bg-card__thumb", { alt: "", width: "240", height: "150", decoding: "async" });
  img.src = url;
  frame.replaceChildren(img);
}

/* The cards, None first (Your picture before it, with `own`) and then
   each kind under its heading, into `host` (the scroll box). `idPrefix`
   keeps heading ids unique when two grids share a page. */
export function renderBackgroundGrid(host, { idPrefix = "bg", compact = false, own = false } = {}) {
  host.textContent = "";
  const first = el("ul", "bg-grid__list bg-grid__list--none", { "aria-label": own ? "Your picture, or no picture" : "No picture" });
  if (own) first.append(ownCard());
  first.append(card(null));
  host.append(first);
  for (const g of BACKGROUND_GROUPS) {
    const pics = BACKGROUNDS.filter((b) => b.group === g.id);
    if (!pics.length) continue;
    const hid = `${idPrefix}-group-${g.id}`;
    const h = el(compact ? "p" : "h4", "bg-grid__heading", { id: hid, "data-bg-group": g.id });
    h.textContent = g.name;
    const ul = el("ul", "bg-grid__list", { "aria-labelledby": hid, "data-bg-group": g.id });
    for (const b of pics) ul.append(card(b));
    host.append(h, ul);
  }
}

/* Wires a rendered grid. root: the element holding the scroll box
   (.bg-grid__scroll), and optionally the filter chips
   ([data-bg-filter]), a search field (.bg-grid__search) and a status
   line (.bg-grid__status). select: the <select> the choice goes to. */
export function mountBackgroundPicker(root, { select, onChoose, onOwn } = {}) {
  if (!root || !select) return null;
  const scroll = root.querySelector(".bg-grid__scroll") || root;
  const cards = [...root.querySelectorAll(".bg-card")];
  const byId = new Map(cards.map((c) => [c.dataset.backgroundId, c]));
  const pick = (c) => c.querySelector(".bg-card__pick");
  const status = root.querySelector(".bg-grid__status");
  const search = root.querySelector(".bg-grid__search");
  let filter = "all";
  let names = null;

  /* ---- thumbnails, as they come into view ---- */
  const load = (img) => { if (img.dataset.src) { img.src = img.dataset.src; delete img.dataset.src; } };
  let io = null;
  if ("IntersectionObserver" in window) {
    io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) { load(e.target); io.unobserve(e.target); }
    /* The page's own view is the root, not the scroll box: a card is in
       view only when the box is on the screen and the card is in the
       part of the box that shows, so nothing loads while the picker is
       further down the page. */
    }, { rootMargin: "150px 0px" });
    for (const img of root.querySelectorAll("img[data-src]")) io.observe(img);
  } else {
    for (const img of root.querySelectorAll("img[data-src]")) load(img);
  }

  /* ---- the chosen card ---- */
  let chosen = null;
  function markChosen() {
    const c = byId.get(select.value) || byId.get("") || null;
    if (chosen && chosen !== c) pick(chosen).setAttribute("aria-pressed", "false");
    chosen = c;
    if (chosen) pick(chosen).setAttribute("aria-pressed", "true");
  }

  /* ---- the one card in the Tab order ---- */
  let rover = null;
  function setRover(c) {
    if (rover === c) return;
    if (rover) pick(rover).tabIndex = -1;
    rover = c;
    if (rover) pick(rover).tabIndex = 0;
  }

  /* ---- choosing ---- */
  function choose(c) {
    const id = c.dataset.backgroundId;
    setRover(c);
    /* Your picture, with none kept here yet: ask for a file first. */
    if (id === OWN_BACKGROUND && c.hasAttribute("data-empty") && typeof onOwn === "function") { onOwn(); return; }
    if (select.value === id) return;
    select.value = id;
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
    markChosen();
    if (typeof onChoose === "function") onChoose(id);
  }

  /* ---- filter and search ---- */
  function applyFilter() {
    const q = (search && search.value || "").trim().toLowerCase();
    if (q && !names) names = new Map(cards.map((c) => [c, c.querySelector(".bg-card__name").textContent.toLowerCase()]));
    let shown = 0;
    for (const c of cards) {
      /* None and Your picture are not of a tone: they show with every
         filter, and leave while a search is typed. */
      const none = c.dataset.backgroundId === "" || c.dataset.backgroundId === OWN_BACKGROUND;
      const ok = none ? !q : (filter === "all" || c.dataset.tone === filter) && (!q || names.get(c).includes(q));
      c.hidden = !ok;
      if (ok && !none) shown++;
    }
    for (const list of root.querySelectorAll(".bg-grid__list[data-bg-group]")) {
      const any = [...list.children].some((c) => !c.hidden);
      list.hidden = !any;
      const h = root.querySelector(`.bg-grid__heading[data-bg-group="${list.dataset.bgGroup}"]`);
      if (h) h.hidden = !any;
    }
    if (status) {
      if (!shown) status.textContent = q ? "No picture has that name or painter." : "No picture of that kind.";
      else status.textContent = filter === "all" && !q ? "" : `${shown} ${shown === 1 ? "picture" : "pictures"} shown.`;
    }
    if (!rover || rover.hidden) setRover(chosen && !chosen.hidden ? chosen : cards.find((c) => !c.hidden) || null);
  }

  /* ---- keys ---- */
  const visible = () => cards.filter((c) => !c.hidden);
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
  root.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.target.closest && e.target.closest(".bg-card");
    if (!c) return;
    const list = visible();
    const i = list.indexOf(c);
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

  root.addEventListener("click", (e) => {
    const f = e.target.closest("[data-bg-filter]");
    if (f) {
      filter = f.dataset.bgFilter;
      for (const b of root.querySelectorAll("[data-bg-filter]")) b.setAttribute("aria-pressed", b === f ? "true" : "false");
      applyFilter();
      return;
    }
    const c = e.target.closest(".bg-card");
    if (c && e.target.closest(".bg-card__pick")) choose(c);
  });
  if (search) search.addEventListener("input", applyFilter);

  /* The select can change without the grid: Reset, a preset. The mark
     follows it, and so does the card in the Tab order. */
  const follow = () => { markChosen(); if (chosen && !chosen.hidden) setRover(chosen); };
  select.addEventListener("change", follow);
  select.addEventListener("input", follow);
  /* A link to the setting (/settings/#pref-background) focuses the
     select, which is hidden; the chosen card takes the focus instead
     (or, if a filter hides it, the card in the Tab order). */
  select.addEventListener("focus", () => {
    const c = chosen && !chosen.hidden ? chosen : rover;
    if (!c) return;
    setRover(c);
    pick(c).focus();
  });

  markChosen();
  setRover(chosen || cards[0] || null);
  /* The chosen card in view when the grid is first drawn. */
  if (chosen && chosen.dataset.backgroundId && chosen.dataset.backgroundId !== OWN_BACKGROUND) {
    const top = chosen.offsetTop - scroll.offsetTop - 40;
    if (top > 0) scroll.scrollTop = top;
  }
  return { refresh: () => { markChosen(); applyFilter(); } };
}
