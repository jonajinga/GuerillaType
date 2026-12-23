/* Swipe to turn the page (the owner's request of 8 November 2026): on a
   touch screen, a swipe left goes to the next page, paragraph or text
   and a swipe right to the one before, wherever something is read: the
   reader (reader/reader.js, on /read/ and in Read on the practice page,
   Zen too), a book's, story's or speech's page
   (partials/book-reader.njk) and the page of a quote, idiom, parable or
   poem (partials/corpus/detail-actions.njk).

   A swipe only adds to the Next and Previous each view already has: the
   view hands in what its own Next and Previous (or arrow keys) do, so
   the place, the focus and what a screen reader hears afterwards are
   theirs.

   What counts as a swipe: one finger, mostly sideways (the distance
   across more than 60 px and more than twice the distance down), quick
   or long. Anything else is left to the browser: a scroll, a pinch, a
   swipe that starts within 24 px of either edge of the screen (the
   browser's own Back and Forward), a text being selected, the
   highlight bar, a field, a box that scrolls sideways, and anything
   while a menu, a sheet or a dialog is open. The swipe area has
   touch-action pan-y (reader.css), so scrolling up and down stays the
   browser's, except while the page is zoomed in, when the area lets
   the finger pan sideways again and no swipe starts.

   The text follows the finger a little, slides out and the next slides
   in; with reduced motion it simply changes. Settings > Reading, Swipe
   to turn pages (preferences.swipePages), turns it all off.

   The first time someone reads on a touch screen, a small note says so
   ("Swipe to turn the page"), once per device (tt:swipe-hint). It stands
   in the page, under the text and its Previous and Next, so it covers no
   words, and it stays until the first swipe or until the page is left.
   The device remembers it once it has been on the screen. */

import { reducedMotion } from "./motion.js";
import { getActive } from "../profiles.js";

export const HINT_KEY = "tt:swipe-hint";
const EDGE = 24;          // px from either side left to the browser
const MIN_X = 60;         // px across, at least
const LONG_X = 96;        // px across that counts however slow
const QUICK = 0.3;        // px per ms that counts from MIN_X
const FOLLOW = 0.35;      // how much of the finger the text follows
const FOLLOW_MAX = 48;    // px
const OUT_MS = 140;
const IN_MS = 180;

const BLOCK = "input, textarea, select, [contenteditable=''], [contenteditable='true'], dialog, [role='dialog'], [role='menu'], [role='toolbar'], .hl-bar, .hl-panel, [data-no-swipe]";

/* A page brought back by the browser's Back starts clean. */
if (typeof addEventListener === "function") addEventListener("pageshow", () => document.documentElement.removeAttribute("data-plain-leave"));

export function swipeOn(profile) {
  try {
    const p = profile || getActive();
    return !(p && p.preferences && p.preferences.swipePages === false);
  } catch { return true; }
}
const reduced = () => reducedMotion();
const touchScreen = () => (typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches) || (navigator.maxTouchPoints || 0) > 0;
const zoomed = () => !!(window.visualViewport && window.visualViewport.scale > 1.01);

/* Something open over the page: a dialog or a sheet (each a <dialog>),
   Settings or Stats (panels.js), a menu. */
function somethingOpen() {
  if (document.documentElement.hasAttribute("data-panel-open")) return true;
  if (document.querySelector("dialog[open]")) return true;
  for (const m of document.querySelectorAll("[role='menu']:not([hidden])")) if (m.getClientRects().length) return true;
  return false;
}
function selecting() {
  const sel = typeof getSelection === "function" ? getSelection() : null;
  return !!(sel && !sel.isCollapsed && String(sel).trim());
}
/* A box between the finger and the area that scrolls sideways (a
   table, a block of code): the finger is for it. */
function scrollsSideways(el, area) {
  for (let n = el; n && n !== area && n.nodeType === 1; n = n.parentElement) {
    if (n.scrollWidth > n.clientWidth + 1) {
      const ox = getComputedStyle(n).overflowX;
      if (ox === "auto" || ox === "scroll") return true;
    }
  }
  return false;
}

/* The area loses touch-action pan-y while the page is zoomed in, so a
   zoomed page can be moved sideways (reader.css, html[data-zoomed]). */
let zoomWatch = false;
function watchZoom() {
  if (zoomWatch || !window.visualViewport) return;
  zoomWatch = true;
  const set = () => document.documentElement.toggleAttribute("data-zoomed", zoomed());
  window.visualViewport.addEventListener("resize", set);
  set();
}

/* opts:
     can(d)      is there a next (d = 1) or previous (d = -1) to go to?
     go(d)       go there, as the view's own Next or Previous does; it
                 may return a promise. Return "leave" when it opens
                 another address: the text slides out and stays out.
     movers(d)   the elements that slide (default: the area)
     blocked()   true while the view itself is busy (selecting words)
     zone        where a swipe may start (default: the area): the page's
                 main part, so a short paragraph alone leaves no dead
                 space under it
   Returns { hint(after), destroy() }; `after` is what the note stands
   under (default: the end of the area). */
export function swipePages(area, opts) {
  const o = opts || {};
  if (!area) return { hint() {}, destroy() {} };
  const zone = (o.zone && o.zone.contains(area) && o.zone) || area;
  zone.classList.add("swipe-area");
  watchZoom();
  let s = null;            // the touch being followed
  let busy = false;        // a turn under way
  let quietUntil = 0;      // the click a swipe leaves behind is not a tap
  let moved = [];
  let note = null, seen = null;   // the one-time note, and the watch for it on the screen
  function noteGone() {
    if (seen) { seen.disconnect(); seen = null; }
    if (note) { note.remove(); note = null; }
  }
  const movers = (d) => {
    const m = o.movers ? o.movers(d) : [area];
    return (m || []).filter((el) => el && el.isConnected);
  };
  function place(els, x, fade, ms) {
    for (const el of els) {
      el.style.transition = ms ? `transform ${ms}ms ease-out, opacity ${ms}ms ease-out` : "none";
      el.style.transform = x ? `translate3d(${x}px,0,0)` : "";
      el.style.opacity = fade ? "0" : "";
    }
  }
  function clear(els) {
    for (const el of els) { el.style.transition = ""; el.style.transform = ""; el.style.opacity = ""; }
  }
  function settle() {
    const els = moved;
    moved = [];
    if (!els.length) return;
    if (reduced()) { clear(els); return; }
    place(els, 0, false, IN_MS);
    setTimeout(() => clear(els), IN_MS + 20);
  }
  const wait = (ms) => new Promise((r) => setTimeout(r, ms));

  async function turn(d) {
    busy = true;
    noteGone();
    const away = Math.min(160, Math.round(innerWidth * 0.35));
    try {
      if (reduced()) {
        clear(moved);
        moved = [];
        await o.go(d);
        return;
      }
      const out = movers(d);
      clear(moved.filter((el) => !out.includes(el)));
      moved = out;
      place(out, -d * away, true, OUT_MS);
      await wait(OUT_MS);
      /* A turn that opens another address has had its motion: the text
         slid out. The page change's cross-fade is left out of it
         (base.njk, pageswap), so the page that arrives takes a swipe at
         once; a fade holds every touch until it ends (release 451). */
      const root = document.documentElement;
      root.setAttribute("data-plain-leave", "");
      const r = await o.go(d);
      if (r === "leave") return;
      root.removeAttribute("data-plain-leave");
      /* The new text comes in from the side the finger came from. */
      const inn = movers(d);
      clear(out.filter((el) => !inn.includes(el)));
      place(inn, d * Math.round(away / 2), true, 0);
      void zone.offsetWidth;
      place(inn, 0, false, IN_MS);
      await wait(IN_MS + 20);
      clear(inn);
      moved = [];
    } catch (err) {
      console.error(err);
      document.documentElement.removeAttribute("data-plain-leave");
      clear(moved);
      moved = [];
    } finally {
      busy = false;
    }
  }

  function start(e) {
    s = null;
    if (busy || e.touches.length !== 1 || !swipeOn() || zoomed()) { if (e.touches.length > 1) settle(); return; }
    const t = e.touches[0];
    if (t.clientX < EDGE || t.clientX > innerWidth - EDGE) return;
    const el = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
    if (!el || (el.closest && el.closest(BLOCK))) return;
    if (somethingOpen() || selecting() || (o.blocked && o.blocked())) return;
    if (scrollsSideways(el, zone)) return;
    s = { x: t.clientX, y: t.clientY, at: performance.now(), mode: null, id: t.identifier };
  }
  function move(e) {
    if (!s) return;
    if (e.touches.length !== 1) { s = null; settle(); return; }
    const t = e.touches[0];
    const dx = t.clientX - s.x, dy = t.clientY - s.y;
    if (!s.mode) {
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      s.mode = Math.abs(dx) > 2 * Math.abs(dy) ? "h" : "v";
      if (s.mode === "v") { s = null; return; }
    }
    /* A long press that began a selection is a selection. */
    if (selecting()) { s = null; settle(); return; }
    if (reduced()) return;
    const d = dx < 0 ? 1 : -1;
    const k = o.can(d) ? FOLLOW : FOLLOW / 3;
    const x = Math.max(-FOLLOW_MAX, Math.min(FOLLOW_MAX, dx * k));
    const els = movers(d);
    clear(moved.filter((el) => !els.includes(el)));
    moved = els;
    place(els, Math.round(x), false, 0);
  }
  function end(e) {
    if (!s) return;
    const was = s;
    s = null;
    if (was.mode !== "h") { settle(); return; }
    quietUntil = performance.now() + 500;
    const t = [...e.changedTouches].find((x) => x.identifier === was.id) || e.changedTouches[0];
    if (!t || e.type === "touchcancel") { settle(); return; }
    const dx = t.clientX - was.x, dy = t.clientY - was.y;
    const ms = Math.max(1, performance.now() - was.at);
    const ax = Math.abs(dx);
    const swipe = ax > MIN_X && ax > 2 * Math.abs(dy) && (ax >= LONG_X || ax / ms >= QUICK) && !selecting();
    const d = dx < 0 ? 1 : -1;
    if (swipe && o.can(d)) turn(d);
    else settle();
  }
  const click = (e) => {
    if (performance.now() < quietUntil) { e.preventDefault(); e.stopPropagation(); }
  };
  /* Back to a page left by a swipe (the browser's back/forward cache):
     the text is where it was, not slid out. */
  const shown = (e) => { if (e.persisted) { clear(movers(1)); moved = []; busy = false; } };
  zone.addEventListener("touchstart", start, { passive: true });
  zone.addEventListener("touchmove", move, { passive: true });
  zone.addEventListener("touchend", end, { passive: true });
  zone.addEventListener("touchcancel", end, { passive: true });
  zone.addEventListener("click", click, true);
  addEventListener("pageshow", shown);

  return {
    /* The one-time note, when this is a touch screen, swiping is on,
       there is somewhere to go and the note has not been shown here. */
    hint(after) {
      if (note || !touchScreen() || !swipeOn() || !(o.can(1) || o.can(-1))) return;
      try { if (localStorage.getItem(HINT_KEY)) return; } catch { return; }
      note = document.createElement("p");
      note.className = "swipe-hint";
      /* Seen, not heard: a screen reader's own gestures differ, and the
         Next and Previous buttons say the same. */
      note.setAttribute("aria-hidden", "true");
      note.textContent = "Swipe to turn the page";
      if (after && after.isConnected) after.after(note);
      else area.append(note);
      seen = new IntersectionObserver((es) => {
        if (!es.some((e) => e.isIntersecting)) return;
        try { localStorage.setItem(HINT_KEY, "1"); } catch {}
        if (seen) { seen.disconnect(); seen = null; }
      }, { threshold: 1 });
      seen.observe(note);
    },
    destroy() {
      noteGone();
      zone.removeEventListener("touchstart", start);
      zone.removeEventListener("touchmove", move);
      zone.removeEventListener("touchend", end);
      zone.removeEventListener("touchcancel", end);
      zone.removeEventListener("click", click, true);
      removeEventListener("pageshow", shown);
      clear(moved);
      zone.classList.remove("swipe-area");
    },
  };
}
