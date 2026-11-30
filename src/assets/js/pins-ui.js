/* Pinned, on the page (release 43; engine/pins.js has the rules and
   pins.js the writers).

   Three things:
   - On the typing page, the Pinned and recent menu (release 228): one
     button beside Options opens the pins, then Recent, each a row of its
     own, with Pin this setup (a switch, in Options from release 80 to
     227, and in More before that) and Share this setup. Until release
     228 the pins were a row of chips at the top of Options.
   - A Pin button anywhere else something starts ([data-pin-here]: a
     game's start screen, a leaderboard, a list's Filters), which pins
     the page's own address, as it is when pressed, with the name the
     page shows.

   Opening a pin is following a link, so it opens in a new tab like any
   other; a pin made from a preset puts its values back first. */

import { toast, htmlEscape } from "./util/dom.js";
import { icon } from "./util/icons.js";
import { PINS_CAP, pinsNow, pinnedAt, addPin, removePin, restorePin, applyPinValues, recentShownList } from "./pins.js";
import { cleanAddress, cleanLabel } from "./engine/pins.js";

const here = () => location.pathname + location.search;

export const FULL_MESSAGE = `You have ${PINS_CAP} pins, the most there can be. Unpin one under You, then Pinned, to pin this.`;
const NOT_SAVED = "Not saved: this browser has no room left for it. Export a backup in Settings, then delete a profile you no longer need.";

/* Pin or unpin `target` ({ url, label }). Says what happened, and an
   unpin's toast carries Undo, which pins it back in its place; `after`
   runs once Undo has, so the caller's button shows it pinned again.
   Returns whether it is pinned now. */
export function togglePin(target, { after } = {}) {
  const url = target && cleanAddress(target.url);
  if (!url) { toast("This page cannot be pinned."); return false; }
  const had = pinnedAt(url);
  if (had) {
    if (!removePin(had.id)) { toast(NOT_SAVED); return true; }
    toast("Unpinned.", null, { action: { label: "Undo", run: () => {
      if (!restorePin(had)) { toast(NOT_SAVED); return; }
      toast("Pinned again.");
      if (after) after();
    } } });
    return false;
  }
  const r = addPin(url, target.label);
  if (r === "full") { toast(FULL_MESSAGE); return false; }
  if (r === "bad") { toast("This page cannot be pinned."); return false; }
  if (!r) { toast(NOT_SAVED); return false; }
  toast("Pinned. Your pins are under You, then Pinned.");
  return true;
}

/* A pin opened: a preset's values go back first, then the link. */
export function wirePinLinks(root) {
  root.addEventListener("click", (e) => {
    const a = e.target.closest("a[data-pin-id]");
    if (!a || !root.contains(a) || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const pin = pinsNow().find((p) => p.id === a.dataset.pinId);
    if (!pin || !pin.values) return;
    e.preventDefault();
    if (!applyPinValues(pin.id)) { toast(NOT_SAVED); return; }
    location.href = a.href;
  });
}

/* ---- the row (release 43 to 227) ----

   The row of chips at the top of Options went in release 228, for the
   Pinned and recent menu below. renderPinsRow is kept for a page that
   still holds one (.pins-row, with .pins-row__title and .pins-row__list). */

function chip(item, recent, current) {
  const cls = recent ? "pin-chip pin-chip--recent" : "pin-chip";
  const id = recent ? "" : ` data-pin-id="${htmlEscape(item.id)}"`;
  const cur = current === item.url ? ' aria-current="page"' : "";
  const mark = recent ? '<span class="visually-hidden">, recent</span>' : "";
  return `<a class="${cls}" href="${htmlEscape(item.url)}"${id}${cur}>${recent ? "" : icon("pin")}<span class="pin-chip__label">${htmlEscape(item.label)}</span>${mark}</a>`;
}

export function renderPinsRow(box) {
  if (!box) return;
  const pins = pinsNow();
  const recent = recentShownList();
  const title = box.querySelector(".pins-row__title");
  const list = box.querySelector(".pins-row__list");
  box.hidden = !pins.length && !recent.length;
  if (box.hidden) { list.innerHTML = ""; return; }
  title.textContent = pins.length && recent.length ? "Pinned and recent" : pins.length ? "Pinned" : "Recent";
  const cur = cleanAddress(here());
  list.innerHTML = pins.map((p) => chip(p, false, cur)).join("") + recent.map((r) => chip(r, true, cur)).join("");
}

/* ---- the typing page: the Pinned and recent menu (release 228) ----

   The owner, November 30, 2026: the pins "in their own icon submenu
   instead of inside the options menu", since the row there scrolled
   sideways and cut their names short. One button beside Options (and
   beside the mode in a phone's header) opens one dialog
   (shell/test-bar.njk): the pins, then Recent, each a full-width row
   whose name wraps onto more lines, never cut; each pin with Unpin
   after it; then Pin this setup, the switch that was in Options, and
   Share this setup. From 1,024 px it drops down under its button as
   Options' panel does and works as it does (Escape, a click outside or
   focus that leaves closes it, and focus goes back to the button); below
   that, where Options is in the test's sheet, it is a sheet of its own,
   a modal dialog. The arrow keys move between its rows, and Tab goes
   through them as well. */

const WIDE = "(min-width: 1024px)";

function menuRow(item, recent, current) {
  const id = recent ? "" : ` data-pin-id="${htmlEscape(item.id)}"`;
  const cur = current === item.url ? ' aria-current="page"' : "";
  const name = htmlEscape(item.label || "");
  const mark = recent ? '<span class="visually-hidden">, recent</span>' : (current === item.url ? '<span class="visually-hidden">, this setup</span>' : "");
  const open = `<a class="pins-menu__open" href="${htmlEscape(item.url)}"${id}${cur}>${icon(recent ? "clock" : "pin")}<span class="pins-menu__name">${name}</span>${mark}</a>`;
  const unpin = recent ? "" : `<button type="button" class="pins-menu__unpin" data-unpin="${htmlEscape(item.id)}" aria-label="Unpin ${name}" data-tip="Unpin">${icon("x")}</button>`;
  return `<li class="glist__row pins-menu__row${recent ? " pins-menu__row--recent" : ""}">${open}${unpin}</li>`;
}

/* `target()` says what the page is typing now, { url, label }, or null
   when it cannot be pinned (a duel). `canShare()` is "share", "refuse"
   or null (pages/test-link.js, testLinkOffer); `share(opener)` opens the
   share sheet; `beforeOpen()` closes Options or the test's sheet first. */
export function mountPracticePins({ target, canShare, share, beforeOpen } = {}) {
  const safe = () => { try { return target(); } catch { return null; } };
  const btn = document.getElementById("tt-pins-btn");
  const menu = document.getElementById("tt-pins-menu");
  const item = document.getElementById("tt-pin");
  const shareRow = document.getElementById("tt-share-setup");
  if (!btn || !menu) return;
  const pinnedBox = document.getElementById("tt-pins-pinned");
  const recentBox = document.getElementById("tt-pins-recent");
  const pinList = document.getElementById("tt-pins-list");
  const recentList = document.getElementById("tt-recent-list");
  const empty = document.getElementById("tt-pins-empty");
  const wrap = btn.parentNode;
  wirePinLinks(menu);

  /* Read as the menu opens, never while somebody types: reading the
     profile would cost a key its time. */
  const paint = () => {
    const pins = pinsNow();
    const recent = recentShownList();
    const cur = cleanAddress((safe() || {}).url || "") || cleanAddress(here());
    pinList.innerHTML = pins.map((p) => menuRow(p, false, cur)).join("");
    recentList.innerHTML = recent.map((r) => menuRow(r, true, cur)).join("");
    pinnedBox.hidden = !pins.length;
    recentBox.hidden = !recent.length;
    empty.hidden = !!(pins.length || recent.length);
    const t = safe();
    if (item) {
      item.hidden = !t || !cleanAddress(t.url);
      item.setAttribute("aria-checked", t && pinnedAt(t.url) ? "true" : "false");
    }
    if (shareRow) shareRow.hidden = !(share && canShare && canShare());
  };
  const isOpen = () => menu.open;
  const modal = () => !window.matchMedia || !window.matchMedia(WIDE).matches;
  /* Below 400 px the button is not shown (test-bar.css) and the menu
     opens from a row of the test's sheet, which closes first: focus
     goes back to the mode's name, which opens that sheet. */
  const opener = () => (btn.getClientRects().length ? btn : document.getElementById("tt-mode-summary") || btn);
  const close = (returnFocus = true) => {
    if (!menu.open) return;
    menu.close();
    btn.setAttribute("aria-expanded", "false");
    if (returnFocus) opener().focus({ preventScroll: true });
  };
  const rows = () => [...menu.querySelectorAll(".pins-menu__open, .pins-menu__unpin, #tt-pin, #tt-share-setup, .pins-menu__all a")].filter((el) => !el.hidden && el.getClientRects().length);
  const open = async () => {
    if (menu.open) return;
    try { if (beforeOpen) await beforeOpen(); } catch {}
    paint();
    if (modal()) menu.showModal(); else menu.show();
    btn.setAttribute("aria-expanded", "true");
    const first = rows()[0];
    if (first) first.focus({ preventScroll: true });
  };
  btn.addEventListener("click", () => { if (isOpen()) close(false); else open(); });
  document.getElementById("tt-pinned-open")?.addEventListener("click", () => open());
  document.getElementById("tt-pins-close")?.addEventListener("click", () => close());
  /* The dialog's own close (Escape in the sheet, a choice that leaves). */
  menu.addEventListener("close", () => {
    btn.setAttribute("aria-expanded", "false");
    const a = document.activeElement;
    if (!a || a === document.body || menu.contains(a)) opener().focus({ preventScroll: true });
  });
  /* A tap on the dimmed page around the sheet closes it. */
  menu.addEventListener("click", (e) => { if (e.target === menu) close(); });
  menu.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); close(); return; }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const list = rows();
    const i = list.indexOf(document.activeElement);
    if (i < 0 && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const j = e.key === "Home" ? 0 : e.key === "End" ? list.length - 1 : e.key === "ArrowDown" ? (i + 1) % list.length : (i - 1 + list.length) % list.length;
    list[j].focus({ preventScroll: true });
  });
  /* On a computer, as Options does: focus that leaves for anything else,
     or a press outside, closes it. */
  wrap.addEventListener("focusout", (e) => {
    if (menu.open && !modal() && e.relatedTarget && !wrap.contains(e.relatedTarget)) close(false);
  });
  document.addEventListener("pointerdown", (e) => {
    if (menu.open && !modal() && !wrap.contains(e.target)) close(false);
  });
  /* Unpin, in a pin's row: the toast's Undo pins it back in its place. */
  menu.addEventListener("click", (e) => {
    const un = e.target.closest("[data-unpin]");
    if (!un) return;
    const pin = pinsNow().find((p) => p.id === un.dataset.unpin);
    if (!pin) return;
    const list = rows();
    const at = list.indexOf(un);
    togglePin({ url: pin.url, label: pin.label }, { after: () => { if (menu.open) paint(); } });
    paint();
    /* Focus stays in the menu: on the row that took its place. */
    const next = rows();
    const to = next[Math.min(Math.max(0, at - 1), next.length - 1)];
    if (to) to.focus({ preventScroll: true });
  });
  if (item) {
    item.addEventListener("click", () => {
      togglePin(safe(), { after: () => { if (menu.open) paint(); } });
      paint();
      item.focus({ preventScroll: true });
    });
  }
  if (shareRow && share) {
    shareRow.addEventListener("click", () => {
      close(false);
      Promise.resolve(share(btn)).then((ok) => { if (!ok) btn.focus({ preventScroll: true }); }, () => btn.focus({ preventScroll: true }));
    });
  }
}

/* ---- Pin anywhere else ---- */

function partText(el) {
  if (!el) return "";
  if (el.tagName === "SELECT") return el.value ? (el.selectedOptions[0] || {}).textContent || "" : "";
  if (el.tagName === "INPUT") return el.value ? `"${el.value}"` : "";
  return el.textContent || "";
}

/* What a [data-pin-here] button pins: the page's address as it is,
   named by `data-pin-name` (a selector, the page's title by default),
   with `data-pin-prefix` before it and the parts `data-pin-also`
   selects after it (a game's mode, a list's filters). */
export function pinHereTarget(btn) {
  if (!btn) return null;
  const name = partText(document.querySelector(btn.dataset.pinName || "h1")).trim();
  const also = btn.dataset.pinAlso ? [...document.querySelectorAll(btn.dataset.pinAlso)].map(partText).map((s) => s.trim()).filter(Boolean) : [];
  const label = cleanLabel((btn.dataset.pinPrefix || "") + [name, ...also].filter(Boolean).join(", "));
  return { url: here(), label: label || document.title.replace(/\s*\|.*$/, "") };
}

export function wirePinHere(root = document) {
  const btns = [...root.querySelectorAll("[data-pin-here]")];
  if (!btns.length) return;
  const sync = () => {
    for (const b of btns) b.setAttribute("aria-pressed", pinnedAt(here()) ? "true" : "false");
  };
  for (const b of btns) {
    b.hidden = false;
    b.addEventListener("click", () => {
      togglePin(pinHereTarget(b), { after: sync });
      sync();
    });
  }
  sync();
  /* The address changes as a mode or a filter is chosen. */
  document.addEventListener("click", () => setTimeout(sync, 0), true);
  document.addEventListener("change", () => setTimeout(sync, 0), true);
  window.addEventListener("popstate", sync);
  window.addEventListener("gt:profiles-saved", sync);
}
