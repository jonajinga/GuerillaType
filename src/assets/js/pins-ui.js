/* Pinned, on the page (release 43; engine/pins.js has the rules and
   pins.js the writers).

   Three things:
   - The row: the pins, then Recent with a dashed edge, one row that
     scrolls sideways. On the typing page it sits at the top of Options
     in the test bar (a tablet or a computer) and moves to the top of
     the test's sheet while the sheet is open (a phone). Hidden while
     there is nothing to show.
   - Pin in the test's Options and the phone's sheet (in More until
     release 80; plans/boards.md, release 43, Q4), a switch like Tape:
     it pins or unpins what the page is typing.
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

/* ---- the row ---- */

function chip(item, recent, current) {
  const cls = recent ? "pin-chip pin-chip--recent" : "pin-chip";
  const id = recent ? "" : ` data-pin-id="${htmlEscape(item.id)}"`;
  const cur = current === item.url ? ' aria-current="page"' : "";
  const mark = recent ? '<span class="visually-hidden">, recent</span>' : "";
  return `<a class="${cls}" href="${htmlEscape(item.url)}"${id}${cur}>${recent ? "" : icon("pin")}<span class="pin-chip__label">${htmlEscape(item.label)}</span>${mark}</a>`;
}

/* Fill a row: `box` holds a title (.pins-row__title) and a list
   (.pins-row__list). */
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

/* ---- the typing page ---- */

/* `target()` says what the page is typing now, { url, label }, or null
   when it cannot be pinned (a duel). */
export function mountPracticePins({ target, sheet, sheetBody }) {
  const safe = () => { try { return target(); } catch { return null; } };
  const box = document.getElementById("tt-pins");
  const item = document.getElementById("tt-pin");
  const home = box && box.parentNode;
  /* Drawn once, and again only as Options or the sheet opens after a
     change: reading the profile while somebody types would cost a key
     its time. */
  let stale = false;
  const paint = () => { stale = false; renderPinsRow(box); };
  const later = () => { stale = true; };
  if (box) {
    wirePinLinks(box);
    paint();
    window.addEventListener("gt:profiles-saved", later);
    window.addEventListener("gt:recent-changed", later);
    window.addEventListener("storage", later);
    const opts = document.getElementById("tt-options");
    if (opts) opts.addEventListener("click", () => { if (stale) paint(); }, true);
    /* On a phone the row is the first thing in the test's sheet. */
    if (sheet && sheetBody && home) {
      new MutationObserver(() => {
        if (sheet.open && stale) paint();
        if (sheet.open && box.parentNode !== sheetBody) sheetBody.prepend(box);
        else if (!sheet.open && box.parentNode !== home) home.prepend(box);
      }).observe(sheet, { attributes: true, attributeFilter: ["open"] });
    }
  }
  if (item) {
    /* Read as Options or the phone's sheet opens, never while somebody
       types. */
    const sync = () => {
      const t = safe();
      item.hidden = !t || !cleanAddress(t.url);
      item.setAttribute("aria-checked", t && pinnedAt(t.url) ? "true" : "false");
    };
    sync();
    for (const id of ["tt-options", "tt-mode-summary"]) {
      const opener = document.getElementById(id);
      if (opener) opener.addEventListener("click", () => setTimeout(sync, 0));
    }
    item.addEventListener("click", () => {
      togglePin(safe(), { after: sync });
      sync();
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
