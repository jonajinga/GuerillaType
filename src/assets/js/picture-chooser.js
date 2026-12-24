/* The chooser of a picture behind the page, in Settings, Look
 * (plans/background-pictures.md; the owner's yes of December 23, 2026).
 *
 * The first view is one row of each kind (engine/picture-kinds.js), with
 * its count; a kind's name opens all of it. The list of kinds, Light and
 * Dark, and the search stand above. In a kind and in a search each
 * picture's name shows under it, since a phone has no pointer to hover
 * with. The museum pictures (engine/backgrounds.js) and the library
 * (/data/pictures.json, in a build with a data host) share the kinds;
 * Space and the covers follow with kinds of their own.
 *
 * It saves nothing itself. The choice goes to a <select>, with the input
 * and change events a person's own change fires, so whoever owns it saves
 * and shows the picture, and the grid follows the select when it changes
 * another way (Reset, a preset).
 *
 * A long kind is drawn as it is scrolled to, SOME cards at a time, and a
 * thumbnail is asked for only as its card comes near the screen: a museum
 * picture's from its sheet's address, any other as a cell of a sheet.
 *
 * Keys: one card is in the Tab order; the arrow keys move by card and by
 * row, Home and End go to the ends, Enter or Space chooses. */
import { BACKGROUNDS, COVER_GROUPS, backgroundFiles, OWN_BACKGROUND, sourceOf } from "./engine/backgrounds.js";
import { SPACE_BACKGROUNDS, SPACE_GROUP, spaceThumb, spaceBy, spaceSource } from "./engine/space-backgrounds.js";
import { PICTURE_KINDS, MUSEUM_KINDS } from "./engine/picture-kinds.js";
import { LIBRARY_PREFIX } from "./engine/daily-picture.js";
import { dataUrl } from "./engine/data-url.js";

const SOME = 48;
const el = (tag, cls, attrs = {}) => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, v);
  return e;
};
const pct = (i, of) => (of > 1 ? (i / (of - 1)) * 100 : 0);

/* ---------- the pictures, as one list ---------- */

function museumItems() {
  return BACKGROUNDS.map((b) => ({ id: b.id, title: b.title, by: b.artist, kind: MUSEUM_KINDS[b.group], tone: b.tone, more: sourceOf(b).name, src: () => backgroundFiles(b).thumb }));
}
function spaceItems() {
  return SPACE_BACKGROUNDS.map((b) => ({ id: b.id, title: b.title, by: spaceBy(b), kind: SPACE_GROUP.id, tone: b.tone, more: [b.object, b.sourceTitle, spaceSource(b).telescope, spaceSource(b).name].filter(Boolean).join(" "), css: () => (spaceThumb(b) || {}).css }));
}
/* The library's rows (scripts/fetch-pictures.mjs writes them). */
export function libraryItems(cat) {
  const many = cat.sheets.map(() => 0);
  for (const p of cat.pictures) many[p.s[0]]++;
  return cat.pictures.map((p) => ({
    id: `${LIBRARY_PREFIX}${p.id}-${p.v}`, title: p.t, by: p.by, kind: p.g, tone: p.tone, more: [p.w, (cat.holders[p.h] || {}).name].filter(Boolean).join(" "),
    css: () => {
      const [n, i] = p.s, rows = Math.ceil(many[n] / cat.cols);
      return `background-image:url(${dataUrl(`/assets/img/pictures/sheets/${cat.sheets[n]}.webp`)});background-size:${cat.cols * 100}% ${rows * 100}%;background-position:${pct(i % cat.cols, cat.cols)}% ${pct(Math.floor(i / cat.cols), rows)}%`;
    },
  }));
}
function coverItems(data) {
  return data.choices.map((c) => ({ id: c.id, title: c.title, by: c.by, kind: c.group, tone: c.tone || "dark", cover: true, art: c.group === "fable-pictures", more: [c.picTitle, c.artist, c.more].filter(Boolean).join(" "), css: () => {
    const s = data.sheets[c.sheet];
    if (!s) return "";
    const [url, cols, rows, w, h] = s;
    return `background-image:url(${url});background-size:${cols * w}px ${rows * h}px;background-position:${-c.col * w}px ${-c.row * h}px`;
  } }));
}
/* Photographs and older pictures take turns within a kind. */
function inTurns(a, b) {
  const out = [];
  for (let i = 0; i < Math.max(a.length, b.length); i++) { if (a[i]) out.push(a[i]); if (b[i]) out.push(b[i]); }
  return out;
}

/* ---------- the chooser ---------- */

/* root: holds [data-bg-filter] buttons, the kinds' <select>
   (.bg-grid__kind), the search (.bg-grid__search), a status line
   (.bg-grid__status), the first choices (.bg-grid__first: buttons with
   data-first="own", "none" and "url") and the box for the pictures
   (.bg-grid__pictures). select: where the choice goes. Returns
   { addLibrary, addCovers, refresh, item, filterTo }. */
export function mountPictureChooser(root, { select, isDaily = () => false, onOwn, onAddress, onFilter } = {}) {
  const box = root.querySelector(".bg-grid__pictures"), status = root.querySelector(".bg-grid__status");
  const search = root.querySelector(".bg-grid__search"), kindBox = root.querySelector(".bg-grid__kind");
  const firsts = [...root.querySelectorAll("[data-first]")];
  const museum = museumItems();
  let library = [], covers = [], items = [], byId = new Map();
  let kinds = [];
  let tone = "", kind = "";

  function gather() {
    const both = PICTURE_KINDS.flatMap((k) => inTurns(library.filter((x) => x.kind === k.id), museum.filter((x) => x.kind === k.id)));
    items = [...both, ...spaceItems(), ...covers];
    byId = new Map(items.map((x) => [x.id, x]));
    kinds = [...PICTURE_KINDS, SPACE_GROUP, ...COVER_GROUPS].filter((k) => items.some((x) => x.kind === k.id));
    const now = kindBox.value;
    kindBox.replaceChildren(new Option("All kinds", ""), ...kinds.map((k) => new Option(k.name, k.id)));
    kindBox.value = kinds.some((k) => k.id === (now || kind)) ? now || kind : "";
  }
  /* The select holds an option for the picture chosen. */
  function ensureOption(id) {
    let o = [...select.options].find((x) => x.value === id);
    if (!o) { o = new Option("A picture", id); select.append(o); }
    const x = byId.get(id);
    if (x) o.textContent = `${x.title}, ${x.by}`;
  }

  /* ---- cards ---- */
  const draw = (frame) => {
    const x = byId.get(frame.closest(".bg-card").dataset.backgroundId);
    if (!x || frame.dataset.drawn) return;
    frame.dataset.drawn = "1";
    if (x.src) { const img = el("img", "bg-card__thumb", { alt: "", width: "240", height: "150", decoding: "async" }); img.src = x.src(); frame.append(img); }
    else if (x.cover) frame.style.cssText = x.css() || "";
    /* A cell a hair larger than its frame, so no edge of the next shows. */
    else { const c = el("span", "bg-card__cell"); c.style.cssText = x.css() || ""; frame.append(c); }
  };
  const io = "IntersectionObserver" in window ? new IntersectionObserver((es) => { for (const e of es) if (e.isIntersecting) { draw(e.target); io.unobserve(e.target); } }, { rootMargin: "200px 0px" }) : null;
  function card(x) {
    const li = el("li", "bg-card" + (x.cover ? " bg-card--cover" : "") + (x.art ? " bg-card--art" : ""), { "data-background-id": x.id, "data-tone": x.tone });
    const b = el("button", "bg-card__pick", { type: "button", tabindex: "-1", "aria-pressed": String(!isDaily() && select.value === x.id) });
    const frame = el("span", "bg-card__frame" + (x.cover ? " bg-card__frame--cover" : ""), { "aria-hidden": "true" });
    if (!x.src) frame.classList.add("bg-card__frame--sheet");
    const name = el("span", "bg-card__name"), title = el("span", "bg-card__title"), by = el("span", "bg-card__by");
    title.textContent = x.title;
    by.textContent = x.by;
    name.append(title, by);
    b.append(frame, name);
    li.append(b);
    if (io) io.observe(frame); else draw(frame);
    return li;
  }

  /* ---- views ---- */
  let more = null;      // adds the next cards of a long list
  const end = "IntersectionObserver" in window ? new IntersectionObserver((es) => { if (more && es.some((e) => e.isIntersecting)) more(); }, { rootMargin: "900px 0px" }) : null;
  function longList(list, cls) {
    const ul = el("ul", `bg-grid__list bg-grid__list--named${cls}`), tail = el("div", "bg-grid__more", { "aria-hidden": "true" });
    let at = 0;
    more = () => {
      if (at >= list.length) return false;
      ul.append(...list.slice(at, at + SOME).map(card));
      at += SOME;
      if (at >= list.length) { if (end) end.unobserve(tail); }
      /* Asked again, as the end may still be on the screen. */
      else if (end) { end.unobserve(tail); end.observe(tail); }
      return true;
    };
    more();
    box.append(ul, tail);
  }
  const count = (n) => `${n.toLocaleString("en-US")} ${n === 1 ? "picture" : "pictures"}`;
  function paint() {
    const q = (search.value || "").trim().toLowerCase();
    if (io) io.disconnect();
    if (end) end.disconnect();
    more = null;
    box.textContent = "";
    const fits = (x) => (!tone || x.tone === tone) && (!kind || x.kind === kind);
    if (q) {
      /* A title that matches first, then a kind, then a maker or a place. */
      const kindHit = new Set(kinds.filter((k) => k.name.toLowerCase().includes(q)).map((k) => k.id));
      const rank = (x) => (x.title.toLowerCase().includes(q) ? 0 : kindHit.has(x.kind) ? 1 : `${x.by} ${x.more}`.toLowerCase().includes(q) ? 2 : 3);
      const found = [[], [], []];
      for (const x of items) if (fits(x)) { const r = rank(x); if (r < 3) found[r].push(x); }
      const list = found.flat();
      status.textContent = list.length ? count(list.length) : "No picture has that name, maker, or place.";
      longList(list.filter((x) => !x.cover), "");
      const rest = list.filter((x) => x.cover);
      if (rest.length) {
        if (rest.length === list.length) box.textContent = "";
        else while (more && more());
        longList(rest, " bg-grid__list--covers");
      }
    } else if (kind) {
      const list = items.filter(fits);
      status.textContent = list.length ? count(list.length) : "No picture of that kind.";
      longList(list, list.some((x) => x.cover) ? " bg-grid__list--covers" : "");
    } else {
      status.textContent = "";
      for (const k of kinds) {
        const list = items.filter((x) => x.kind === k.id && fits(x));
        if (!list.length) continue;
        const h = el("h4", "bg-grid__heading"), b = el("button", "bg-grid__open", { type: "button", "data-kind": k.id, id: `bg-kind-${k.id}` });
        const n = el("span", "bg-grid__count");
        b.append(k.name, n);
        n.textContent = count(list.length);
        h.append(b);
        const ul = el("ul", `bg-grid__list bg-grid__list--row${list[0].cover ? " bg-grid__list--covers" : ""}`, { "aria-labelledby": b.id });
        ul.append(...list.slice(0, 4).map(card));
        box.append(h, ul);
      }
    }
    rover = null;
    setRover(cards().find((c) => pick(c).getAttribute("aria-pressed") === "true") || cards()[0] || null);
  }

  /* ---- the chosen one ---- */
  function mark() {
    const v = isDaily() ? null : select.value;
    for (const c of box.querySelectorAll(".bg-card")) pick(c).setAttribute("aria-pressed", String(c.dataset.backgroundId === v));
    for (const b of firsts) b.setAttribute("aria-pressed", String(v === { own: OWN_BACKGROUND, none: "", url: "url" }[b.dataset.first]));
  }
  function choose(id) {
    ensureOption(id);
    const same = select.value === id;
    if (same && !isDaily()) return;
    select.value = id;
    select.dispatchEvent(new Event("input", { bubbles: true }));
    select.dispatchEvent(new Event("change", { bubbles: true }));
    mark();
  }

  /* ---- keys ---- */
  const pick = (c) => c.querySelector(".bg-card__pick");
  /* The cards that show: a row on a phone holds two of its four. */
  const cards = () => [...box.querySelectorAll(".bg-card")].filter((c) => c.offsetParent !== null || !box.offsetParent);
  let rover = null;
  function setRover(c) {
    if (rover) pick(rover).tabIndex = -1;
    rover = c;
    if (c) pick(c).tabIndex = 0;
  }
  function inRow(list, i, dir) {
    const from = list[i].getBoundingClientRect(), x = from.left + from.width / 2;
    let top = null, best = null, near = Infinity;
    for (let j = i + dir; j >= 0 && j < list.length; j += dir) {
      const r = list[j].getBoundingClientRect();
      if (top === null) { if (dir > 0 ? r.top <= from.top + 1 : r.top >= from.top - 1) continue; top = r.top; }
      else if (Math.abs(r.top - top) > 1) break;
      const d = Math.abs(r.left + r.width / 2 - x);
      if (d < near) { near = d; best = list[j]; }
    }
    return best;
  }
  box.addEventListener("keydown", (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const c = e.target.closest(".bg-card");
    if (!c) return;
    if (e.key === "End") while (more && more());
    let list = cards(), i = list.indexOf(c), to = null;
    if ((e.key === "ArrowDown" || e.key === "ArrowRight") && i > list.length - 9 && more && more()) list = cards();
    if (e.key === "ArrowRight") to = list[i + 1];
    else if (e.key === "ArrowLeft") to = list[i - 1];
    else if (e.key === "ArrowDown") to = inRow(list, i, 1);
    else if (e.key === "ArrowUp") to = inRow(list, i, -1);
    else if (e.key === "Home") to = list[0];
    else if (e.key === "End") to = list[list.length - 1];
    else return;
    e.preventDefault();
    if (to) { setRover(to); pick(to).focus(); }
  });

  /* ---- presses ---- */
  function openKind(id) {
    kind = id;
    kindBox.value = id;
    paint();
    if (onFilter) onFilter({ kind, tone });
  }
  function setTone(t) {
    tone = t;
    for (const b of root.querySelectorAll("[data-bg-filter]")) b.setAttribute("aria-pressed", String((b.dataset.bgFilter === "all" ? "" : b.dataset.bgFilter) === t));
  }
  root.addEventListener("click", (e) => {
    const f = e.target.closest("[data-bg-filter]");
    if (f) { setTone(f.dataset.bgFilter === "all" ? "" : f.dataset.bgFilter); paint(); if (onFilter) onFilter({ kind, tone }); return; }
    const open = e.target.closest(".bg-grid__open");
    if (open) {
      openKind(open.dataset.kind);
      root.scrollIntoView({ block: "start" });
      kindBox.focus({ preventScroll: true });
      return;
    }
    const first = e.target.closest("[data-first]");
    if (first) {
      if (first.dataset.first === "none") choose("");
      else if (first.dataset.first === "own" && onOwn) onOwn(() => choose(OWN_BACKGROUND));
      else if (first.dataset.first === "url" && onAddress) onAddress();
      return;
    }
    const p = e.target.closest(".bg-card__pick");
    if (p) { const c = p.closest(".bg-card"); setRover(c); choose(c.dataset.backgroundId); }
  });
  kindBox.addEventListener("change", () => openKind(kindBox.value));
  search.addEventListener("input", paint);
  select.addEventListener("change", mark);
  select.addEventListener("input", mark);
  /* A link to the setting focuses the select, which is hidden: the
     chosen card, or the first choice pressed, takes the focus. */
  select.addEventListener("focus", () => { const b = firsts.find((x) => x.getAttribute("aria-pressed") === "true") || (rover && pick(rover)); if (b) b.focus(); });

  gather();
  paint();
  mark();
  return {
    addLibrary(cat) { library = libraryItems(cat); gather(); paint(); mark(); if (select.value) ensureOption(select.value); },
    addCovers(data) { covers = coverItems(data); gather(); if (!kind || COVER_GROUPS.some((g) => g.id === kind) || search.value) paint(); mark(); if (select.value) ensureOption(select.value); },
    refresh: mark,
    item: (id) => byId.get(id) || null,
    filterTo(k, t) { kind = k || ""; kindBox.value = kind; setTone(t || ""); paint(); },
  };
}
