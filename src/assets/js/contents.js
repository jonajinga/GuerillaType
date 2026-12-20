/* The contents of a long page, for Stats and Settings (plans/options.md,
   section 11, item 1). The markup is partials/contents.njk, the look
   css/partials/pages/contents.css.

   - The list is nested: categories, and under each its parts (made from
     the page when it is built, lib/contents-list.js). The deepest entry
     in view is marked (aria-current="true", one link at a time), its
     category is drawn in full ink, and the category is named on the
     Sections button, as the page scrolls. A section that is hidden
     (Settings filters them) is passed over.
   - A link in the list moves focus to its section's heading and scrolls
     the section to just under the header, and under the bar when the bar
     stays in view, and puts the section in the address. The section
     chosen stays marked until the reader moves the page, even when it is
     too short to reach the top (the last sections of a page).
   - Below 1024 px, Sections opens a sheet: a native modal dialog with
     the list in it. Focus goes to the marked link; Escape, a tap outside
     it, a swipe down and Close close it, and focus goes back to
     Sections. A link closes it and goes to its section.
   - Unless the page follows the address itself (data-contents-hash=
     "page", Settings), a section named in the address is brought clear
     of the header on load, and kept there while the page fills in,
     until the reader moves; a later change of address goes there too.

   Nothing here stores anything. A page script reaches the component with
   contentsOf(root): Settings closes the sheet after Show only changed,
   asks where the bar ends, and listens for "gt:contents-go" to clear a
   filter that hides the section about to be shown.

   The same markup opens over another page in the Settings and Stats
   dialog (panels.js). There the dialog's own box scrolls, not the
   window, and nothing covers its top (util/scroller.js says which);
   panels.js mounts the component itself, with a signal that takes every
   listener on the window off again when the dialog closes. */

import { reducedMotion } from "./util/motion.js";
import { swipeToClose } from "./util/sheet-swipe.js";
import { scrollerOf, addressHash } from "./util/scroller.js";

const wide = window.matchMedia("(min-width: 1024px)");
const reduceMotion = () => reducedMotion();
const FOCUSABLE = "a[href], button, input, select, textarea, summary, [tabindex]";

export function contentsOf(root, { signal } = {}) {
  if (!root) return null;
  if (!root.gtContents) root.gtContents = mount(root, signal);
  return root.gtContents;
}

function mount(root, signal) {
  const toggle = root.querySelector("[data-contents-toggle]");
  const now = root.querySelector("[data-contents-now]");
  const home = root.querySelector("[data-contents-home]");
  const panel = root.querySelector("[data-contents-panel]");
  const sheet = root.querySelector("[data-contents-sheet]");
  const sheetBody = sheet && sheet.querySelector("[data-contents-sheet-body]");
  const scroller = scrollerOf(root);
  const on = (target, type, fn, opts = {}) => target.addEventListener(type, fn, { ...(typeof opts === "boolean" ? { capture: opts } : opts), signal });
  const byHash = (hash) => {
    if (!hash || hash.length < 2) return null;
    try { return document.getElementById(decodeURIComponent(hash.slice(1))); } catch { return null; }
  };
  const entries = [...panel.querySelectorAll(".contents__link")]
    .map((a) => ({ a, el: byHash(a.hash), label: a.textContent.trim(), sub: a.classList.contains("contents__link--sub") }))
    .filter((e) => e.el);
  /* Each part's category: the last category before it in the list. */
  let category = null;
  for (const e of entries) {
    if (!e.sub) category = e;
    e.category = e.sub ? category || e : e;
  }
  const shown = (e) => e.el.getClientRects().length > 0;

  /* ---------------- where the page is covered ---------------- */

  /* The header (in the dialog, the top of its box), and the bar while
     it stays in view (below 1024 px, on a screen tall enough for
     anything to stay). */
  function obscuredTop() {
    const h = scroller.coverBottom();
    const stuck = !wide.matches && getComputedStyle(root).position === "sticky";
    return h + (stuck ? root.offsetHeight : 0);
  }

  /* ---------------- the section in view ---------------- */

  /* A section chosen from the list stays marked until the page is moved
     by more than a little: a short last section never reaches the line
     below, and marking the one after it would contradict the click. */
  let pinned = null;     // { entry, y } ; y is null while the scroll runs
  let settleTimer = 0;
  function pin(entry) {
    pinned = { entry, y: null };
    clearTimeout(settleTimer);
    settleTimer = setTimeout(() => { if (pinned) pinned.y = scroller.top; }, 180);
  }
  for (const ev of ["wheel", "touchstart"]) on(window, ev, () => { pinned = null; }, { passive: true });
  on(window, "keydown", (e) => {
    if (/^(ArrowUp|ArrowDown|PageUp|PageDown|Home|End| )$/.test(e.key) && !e.target.closest("input, textarea, select, [contenteditable]")) pinned = null;
  });

  function inView() {
    const visible = entries.filter(shown);
    if (!visible.length) return null;
    if (pinned && shown(pinned.entry)) return pinned.entry;
    const top = obscuredTop();
    /* A section is in view once its top passes a line a little under
       the header: a quarter of what is left of the window, at most 160 px. */
    const line = top + Math.max(24, Math.min(160, (scroller.viewBottom() - top) * 0.25));
    let cur = visible[0];
    for (const e of visible) if (e.el.getBoundingClientRect().top <= line) cur = e;
    /* At the very bottom the last section is the one being read. */
    if (scroller.viewBottom() - scroller.viewTop() + scroller.top >= scroller.scrollHeight() - 2) cur = visible[visible.length - 1];
    return cur;
  }

  let marked = entries.find((e) => e.a.getAttribute("aria-current") === "true") || null;
  function update() {
    queued = false;
    const cur = inView();
    if (cur !== marked) {
      for (const e of entries) {
        if (e === cur) e.a.setAttribute("aria-current", "true");
        else e.a.removeAttribute("aria-current");
        e.a.classList.toggle("is-within", !!cur && cur.sub && e === cur.category);
      }
      marked = cur;
      if (now) now.textContent = cur ? cur.category.label : "";
    }
    /* In a sidebar that scrolls within itself, keep the marked link in its view. */
    if (cur && wide.matches && root.scrollHeight > root.clientHeight + 1 && home.contains(cur.a)) {
      const box = root.getBoundingClientRect();
      const r = cur.a.getBoundingClientRect();
      if (r.top < box.top + 8) root.scrollTop -= box.top + 8 - r.top;
      else if (r.bottom > box.bottom - 8) root.scrollTop += r.bottom - (box.bottom - 8);
    }
  }
  let queued = false;
  const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  on(scroller.target, "scroll", () => {
    if (pinned) {
      if (pinned.y == null) {
        clearTimeout(settleTimer);
        settleTimer = setTimeout(() => { if (pinned) pinned.y = scroller.top; }, 180);
      } else if (Math.abs(scroller.top - pinned.y) > 48) {
        pinned = null;
      }
    }
    queue();
  }, { passive: true });
  on(window, "resize", queue);
  if (signal) signal.addEventListener("abort", () => clearTimeout(settleTimer));

  /* ---------------- going to a section ---------------- */

  function headingOf(el) {
    if (el.matches("h1, h2, h3, h4")) return el;
    return el.querySelector("h2[tabindex], h2, h3") || el;
  }
  /* Scroll it to just under what covers the top, and move focus to its
     heading. A page script may make the section shown first (Settings
     clears a search that hides it). */
  function go(el, { smooth = false, focus = true, keep = false } = {}) {
    if (!el || !document.contains(el)) return;
    root.dispatchEvent(new CustomEvent("gt:contents-go", { detail: { target: el } }));
    const y = el.getBoundingClientRect().top + scroller.top - obscuredTop() - 12;
    scroller.to(y, smooth && !reduceMotion() ? "smooth" : "auto");
    if (focus) {
      const h = headingOf(el);
      if (!h.matches(FOCUSABLE)) h.setAttribute("tabindex", "-1");
      try { h.focus({ preventScroll: true }); } catch {}
    }
    const entry = entries.find((e) => e.el === el);
    if (entry && !keep) pin(entry);
    update();
  }

  panel.addEventListener("click", (e) => {
    const a = e.target.closest("a.contents__link");
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = byHash(a.hash);
    if (!el) return;
    e.preventDefault();
    if (sheet && sheet.open) close({ focusToggle: false });
    addressHash(a.hash, root);
    go(el, { smooth: true });
  });

  /* ---------------- the sheet, below 1024 px ---------------- */

  let returnFocus = true;
  /* The list goes back where it lives, beside the page. */
  function restore() {
    if (panel.parentElement !== home) home.append(panel);
    toggle.setAttribute("aria-expanded", "false");
  }
  function open() {
    if (!sheet || sheet.open) return;
    returnFocus = true;
    sheetBody.append(panel);
    sheet.showModal();
    toggle.setAttribute("aria-expanded", "true");
    const inner = sheet.querySelector(".tab-sheet__inner");
    if (inner) { inner.style.transform = ""; inner.scrollTop = 0; }
    const cur = (marked && marked.a) || (entries[0] && entries[0].a);
    if (cur) {
      cur.focus({ preventScroll: true });
      /* The marked link in view, in a sheet that has to scroll. */
      if (inner && inner.scrollHeight > inner.clientHeight) {
        const r = cur.getBoundingClientRect(), box = inner.getBoundingClientRect();
        if (r.bottom > box.bottom - 8) inner.scrollTop += r.bottom - box.bottom + 8 + r.height;
      }
    }
  }
  function close({ focusToggle = true } = {}) {
    if (!sheet || !sheet.open) return;
    returnFocus = focusToggle;
    sheet.close();
    restore();
    if (focusToggle) toggle.focus({ preventScroll: true });
  }

  if (sheet) {
    toggle.addEventListener("click", () => { if (sheet.open) close(); else open(); });
    /* Escape: the dialog closes by itself; the list goes back at once,
       so nothing waits for the close event. */
    sheet.addEventListener("cancel", () => { returnFocus = true; restore(); });
    sheet.addEventListener("close", () => {
      restore();
      const inner = sheet.querySelector(".tab-sheet__inner");
      if (inner) { inner.style.transform = ""; inner.style.transition = ""; }
      if (returnFocus && toggle.offsetParent !== null) toggle.focus({ preventScroll: true });
    });
    /* A tap on the dimmed page lands on the dialog itself, outside the
       box that holds everything it shows. */
    sheet.addEventListener("click", (e) => {
      if (e.target === sheet || e.target.closest("[data-contents-close]")) close();
    });
    const inner = sheet.querySelector(".tab-sheet__inner");
    if (inner) swipeToClose(inner, () => close());
    /* Widened to a sidebar: the list is beside the page again. */
    on(wide, "change", () => { if (wide.matches) close({ focusToggle: false }); queue(); });
  }

  /* ---------------- the address ---------------- */

  if (root.dataset.contentsHash !== "page") {
    const main = root.closest(".contents-layout") || document.body;
    const target = byHash(location.hash);
    if (target && main.contains(target)) {
      /* The page fills in after it opens (charts, lists), and what grows
         above the section would push it down: put it back each time,
         until the reader moves the page or ten seconds have passed. */
      let moved = false;
      const stop = () => { moved = true; };
      for (const ev of ["wheel", "touchstart", "keydown", "pointerdown"]) on(window, ev, stop, { once: true, passive: true });
      const stopTimer = setTimeout(stop, 10000);
      if (signal) signal.addEventListener("abort", () => { stop(); clearTimeout(stopTimer); });
      const settle = () => { if (!moved && document.contains(target)) go(target, { focus: false }); };
      settle();
      if ("ResizeObserver" in window) {
        let raf = 0;
        const ro = new ResizeObserver(() => {
          if (moved) { ro.disconnect(); return; }
          cancelAnimationFrame(raf);
          raf = requestAnimationFrame(settle);
        });
        ro.observe(main);
        if (signal) signal.addEventListener("abort", () => ro.disconnect());
      }
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(settle);
      if (document.readyState !== "complete") on(window, "load", () => setTimeout(settle, 100), { once: true });
    }
    on(window, "hashchange", () => {
      const el = byHash(location.hash);
      if (el && main.contains(el)) go(el);
    });
  }

  update();
  return {
    root, toggle,
    links: entries.map((e) => e.a),
    open, close,
    isOpen: () => !!(sheet && sheet.open),
    go, update: queue, obscuredTop,
  };
}

for (const root of document.querySelectorAll("[data-contents]")) contentsOf(root);
