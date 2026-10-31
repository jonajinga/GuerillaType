/* Tooltips — powered by Tippy.js (Popper.js), served from this site
   (src/assets/vendor/tippy-6.3.7). Any element with `data-tip="..."`
   (or a `title` attribute, which is promoted to data-tip when bound)
   gets a popover with the same look as the rest of the site.

   Since 31 October 2026 a tooltip is built the first time someone
   points at, focuses or holds its element, not for every element when
   the page loads. The stats page has hundreds of them, and building
   them all, then rescanning the whole page on every change the charts
   made, held a phone's main thread for about 200 ms of every visit
   (plans/app.md, Lighthouse). The library itself loads when the page
   is idle, or at once if someone reaches for a tooltip first. */

const TIPPY_CDN = "/assets/vendor/tippy-6.3.7/tippy.js";

let _tippy = null;
let _loadPromise = null;

/* Promote data-tip to a native title so hovering still says something.
   Used when the CDN is unreachable, and when a page has asked for no
   third-party scripts at all. */
function nativeFallback() {
  document.querySelectorAll("[data-tip]").forEach((el) => {
    if (!el.hasAttribute("title")) el.setAttribute("title", stripTags(el.dataset.tip || ""));
  });
  return null;
}

/* A page can refuse third-party scripts outright with
   `noThirdPartyScripts: true` in its front matter, which base.njk
   turns into data-no-third-party on <body>. /r/ does, because its URL
   fragment holds what somebody typed and the record of how they typed
   it, and anything that executes in that document can read it. Tippy
   has no reason to; the promise on that page has no exception in it,
   so this has none either. Tooltips degrade to the browser's own. */
function refusesThirdParty() {
  try { return !!(document.body && document.body.dataset.noThirdParty); }
  catch { return false; }
}

async function loadTippy() {
  if (_tippy) return _tippy;
  if (_loadPromise) return _loadPromise;
  if (refusesThirdParty()) {
    _loadPromise = Promise.resolve(nativeFallback());
    return _loadPromise;
  }
  _loadPromise = (async () => {
    try {
      const mod = await import(/* @vite-ignore */ TIPPY_CDN);
      _tippy = mod.default || mod.tippy || mod;
      return _tippy;
    } catch (err) {
      // Network failure — fall back to native title="" so the user
      // still sees a tooltip on hover.
      console.warn("[tooltips] Tippy load failed; falling back to native title.", err);
      return nativeFallback();
    }
  })();
  return _loadPromise;
}

function stripTags(s) {
  return String(s || "").replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
}

function bindElement(el) {
  if (!_tippy || el.dataset._tipBound === "1") return;
  el.dataset._tipBound = "1";
  // Promote any leftover title to data-tip + remove it so the browser
  // doesn't double-render.
  const t = el.getAttribute("title");
  if (t && !el.getAttribute("data-tip")) el.setAttribute("data-tip", t);
  if (t) el.removeAttribute("title");
  const content = el.getAttribute("data-tip");
  if (!content) return;
  // Per-element placement override via data-tip-placement="bottom"
  // (or "left" / "right"). Falls back to "top" -- the editorial default.
  const placement = el.getAttribute("data-tip-placement") || "top";
  _tippy(el, {
    content,
    allowHTML: true,
    placement,
    arrow: true,
    theme: "guerilla",
    delay: [80, 60],
    duration: [120, 80],
    maxWidth: 280,
    offset: [0, 8],
    interactive: false,
    appendTo: () => document.body,
    // Touch devices: only show after a 500 ms hold, and hide the
    // moment the user stops holding. Without this, every tap on a
    // tooltip-bound element fires the tooltip *and* the underlying
    // click handler -- which on mobile causes flicker, reads as a
    // misfire, and blocks the user's actual tap target. The "hold"
    // mode mirrors how Android long-press shows tooltips natively.
    touch: ["hold", 500],
  });
}

const TARGET = "[data-tip], [title]";
function targetOf(node) {
  const el = node && node.nodeType === 1 ? node : node && node.parentElement;
  return el && el.closest ? el.closest(TARGET) : null;
}
/* Is the person still on it? A tooltip built after the pointer arrived
   missed its own mouseenter, so it is shown by hand, once. */
function stillWanted(el) {
  try { return el.matches(":hover") || el === document.activeElement || el.contains(document.activeElement); }
  catch { return false; }
}
function giveNativeTitle(el) {
  if (el.dataset.tip && !el.hasAttribute("title")) el.setAttribute("title", stripTags(el.dataset.tip));
}

function onInterest(e) {
  const el = targetOf(e.target);
  if (!el || el.dataset._tipBound === "1") return;
  const touch = e.type === "touchstart";
  const go = (mod) => {
    if (!mod) { giveNativeTitle(el); return; }
    bindElement(el);
    const inst = el._tippy;
    if (!inst) return;
    if (touch) holdToShow(el, inst);
    else setTimeout(() => { if (stillWanted(el)) inst.show(); }, 80);
  };
  if (_tippy) go(_tippy);
  else loadTippy().then(go);
}
/* The first touch on an element arrives before its tooltip exists, so
   Tippy's own "hold for 500 ms" cannot see it. Do the same here, once;
   from then on Tippy handles the touches itself. */
function holdToShow(el, inst) {
  let timer = setTimeout(() => { timer = null; inst.show(); }, 500);
  const end = () => {
    if (timer) clearTimeout(timer); else inst.hide();
    el.removeEventListener("touchend", end); el.removeEventListener("touchcancel", end); el.removeEventListener("touchmove", end);
  };
  el.addEventListener("touchend", end, { passive: true });
  el.addEventListener("touchcancel", end, { passive: true });
  el.addEventListener("touchmove", end, { passive: true });
}

document.addEventListener("pointerover", onInterest, { passive: true });
document.addEventListener("focusin", onInterest);
document.addEventListener("touchstart", onInterest, { passive: true });

/* Load the library once the page has nothing better to do, so the first
   tooltip shows without a wait; a page that refuses outside scripts, or
   a failed load, gives every tooltip the browser's own instead. */
function whenIdle(fn) {
  if ("requestIdleCallback" in window) requestIdleCallback(fn, { timeout: 4000 });
  else setTimeout(fn, 1500);
}
if (refusesThirdParty()) loadTippy();
else if (document.querySelector(TARGET)) {
  const start = () => whenIdle(() => loadTippy());
  if (document.readyState === "complete") start();
  else addEventListener("load", start, { once: true });
}

window.tippyHide = function () {
  if (!_tippy) return;
  document.querySelectorAll("[data-tippy-root]").forEach((el) => {
    const inst = el._tippy;
    if (inst && inst.hide) inst.hide();
  });
};
