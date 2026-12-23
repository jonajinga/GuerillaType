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
   is idle, or at once if someone reaches for a tooltip first.

   On a phone or tablet (since 1 November 2026, the owner's request): a
   tap opens a tooltip, not a 500 ms hold that vanished as the finger
   lifted. It opens larger and outlined, with its element marked, and
   it stays up until its X, a tap anywhere else, Escape or another
   tooltip closes it; scrolling leaves it open. Tooltips are off on a
   touch screen where they get in the way: on buttons, links and form
   fields, whose tap does something else and whose label already says
   what they do, and while a test is under way. A control whose only job
   is its tooltip can ask for it with data-tip-touch, and one whose name
   already says what its tooltip says can keep a screen reader from
   hearing it twice with data-tip-quiet. */

import { icon } from "./util/icons.js";

const TIPPY_CDN = "/assets/vendor/tippy-6.3.7/tippy.js";

let _tippy = null;
let _loadPromise = null;

/* Promote data-tip to a native title so hovering still says something.
   Used when the CDN is unreachable, and when a page has asked for no
   third-party scripts at all. */
/* A source or author link (util/work-links.js) carries no tooltip of its
   own: it is made here from the link, the same words the HTML once held.
   Its name already says it, so a screen reader is not told twice. */
export function srcLinkTip(el) {
  const href = el.getAttribute("href") || "";
  if (href.startsWith("/authors/")) return `Everything by ${el.textContent.trim()} here`;
  const m = (el.getAttribute("aria-label") || "").match(/, in (.+) here$/);
  return m ? `Open ${m[1]}, the work it is in` : "Open its page here";
}
function giveSrcTip(el) {
  if (el.classList && el.classList.contains("src-link") && !el.getAttribute("data-tip")) {
    el.setAttribute("data-tip", srcLinkTip(el));
    el.setAttribute("data-tip-quiet", "");
  }
}
function nativeFallback() {
  document.querySelectorAll("a.src-link").forEach(giveSrcTip);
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

/* How a tooltip behaves for a mouse and a keyboard. Tippy itself never
   shows one on a touch screen (touch: false): a tap is handled below. */
function baseProps(el) {
  return {
    content: el.getAttribute("data-tip") || "",
    allowHTML: true,
    // Per-element placement override via data-tip-placement="bottom"
    // (or "left" / "right"). Falls back to "top" -- the editorial default.
    placement: el.getAttribute("data-tip-placement") || "top",
    arrow: true,
    theme: "guerilla",
    trigger: "mouseenter focus",
    delay: [80, 60],
    duration: [150, 130],   // --t-fast, --t-exit
    maxWidth: 280,
    offset: [0, 8],
    interactive: false,
    hideOnClick: true,
    /* In a dialog (Settings or Stats over the page, a confirmation), in
       the dialog: on the body it would be drawn under it. */
    appendTo: (ref) => (ref && ref.closest && ref.closest("dialog")) || document.body,
    touch: false,
    // data-tip-quiet: the element's own name already says what the
    // tooltip says, so a screen reader is not told it twice.
    aria: { content: el.hasAttribute("data-tip-quiet") ? null : "describedby", expanded: "auto" },
    /* A button whose panel is open (You, at the top right of the header)
       shows no tooltip: it would sit over the panel. */
    onShow(inst) { if (inst.reference.getAttribute("aria-expanded") === "true") return false; },
    onHidden() {},
  };
}

function bindElement(el) {
  if (!_tippy || el.dataset._tipBound === "1") return;
  el.dataset._tipBound = "1";
  giveSrcTip(el);
  // Promote any leftover title to data-tip + remove it so the browser
  // doesn't double-render.
  const t = el.getAttribute("title");
  if (t && !el.getAttribute("data-tip")) el.setAttribute("data-tip", t);
  if (t) el.removeAttribute("title");
  if (!el.getAttribute("data-tip")) return;
  _tippy(el, baseProps(el));
}

const TARGET = "[data-tip], [title], a.src-link";
function targetOf(node) {
  const el = node && node.nodeType === 1 ? node : node && node.parentElement;
  return el && el.closest ? el.closest(TARGET) : null;
}
/* Is the person still on it? A tooltip built after the pointer arrived
   missed its own mouseenter, so it is shown by hand, once. It asks only
   after what brought it: a tooltip wanted for focus shows only while
   the focus is still there. Asked "pointed at or focused", a chart that
   only sat under a resting pointer took the focus, lost it to the word
   strip within the wait, and then showed anyway, over the word's own
   tooltip, with no blur left to close it (release 468). */
function stillWanted(el, how) {
  try {
    const focused = el === document.activeElement || el.contains(document.activeElement);
    return how === "focusin" ? focused : el.matches(":hover") || focused;
  } catch { return false; }
}
function giveNativeTitle(el) {
  giveSrcTip(el);
  if (el.dataset.tip && !el.hasAttribute("title")) el.setAttribute("title", stripTags(el.dataset.tip));
}

/* What the last press was made with. A tap brings a pointerover and a
   focus of its own; those belong to the tap, handled by onTap. */
let lastPointer = "mouse";
document.addEventListener("pointerdown", (e) => { lastPointer = e.pointerType || "mouse"; }, { capture: true, passive: true });
/* Escape puts away any tooltip that is showing, tapped, pointed at or
   focused (WCAG 1.4.13); it shows again on the next point or focus. */
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (openTip) closeTouchTip();
    document.querySelectorAll("[data-tippy-root]").forEach((r) => {
      const inst = r._tippy;
      if (inst && inst.state && inst.state.isVisible) inst.hide();
    });
  }
  if (e.key === "Tab") lastPointer = "keyboard";
}, true);
const byTouch = () => lastPointer === "touch";

function onInterest(e) {
  if (e.type === "pointerover" ? e.pointerType === "touch" : byTouch()) return;
  const el = targetOf(e.target);
  if (!el || el.dataset._tipBound === "1") return;
  const go = (mod) => {
    if (!mod) { giveNativeTitle(el); return; }
    bindElement(el);
    const inst = el._tippy;
    if (inst) setTimeout(() => { if (stillWanted(el, e.type)) inst.show(); }, 80);
  };
  if (_tippy) go(_tippy);
  else loadTippy().then(go);
}

/* ---- A touch screen: tap to open, an X to close ---- */

/* A tap on one of these does something of its own, and its label says
   what: no tooltip on a touch screen, unless it asks with data-tip-touch. */
const CONTROL = 'a[href], button, input, select, textarea, label, summary, [role="button"], [role="link"], [role^="menuitem"], [role="tab"], [role="checkbox"], [role="radio"], [role="switch"], [role="option"], [role="slider"], [contenteditable=""], [contenteditable="true"], [onclick]';

let openTip = null;       // { el, inst } while a tapped tooltip is up
let gone = null;          // watches for its element leaving the page

function touchAllowed(el, target) {
  if (!el || !el.getAttribute("data-tip") && !el.getAttribute("title")) return false;
  if (document.body && document.body.hasAttribute("data-running")) return false;
  if (el.hasAttribute("data-tip-touch")) return true;
  return !(target.closest && target.closest(CONTROL));
}

function touchProps(el) {
  const box = document.createElement("div");
  box.className = "tip-touch";
  const text = document.createElement("div");
  text.className = "tip-touch__text";
  text.innerHTML = el.getAttribute("data-tip") || "";
  const x = document.createElement("button");
  x.type = "button";
  x.className = "tip-touch__close";
  x.setAttribute("aria-label", "Close");
  x.innerHTML = icon("x");
  x.addEventListener("click", (ev) => { ev.stopPropagation(); closeTouchTip(); });
  box.append(text, x);
  return {
    content: box,
    trigger: "manual",
    touch: true,
    interactive: true,
    hideOnClick: false,
    theme: "guerilla touch",
    delay: 0,
    duration: [160, 100],
    maxWidth: Math.min(320, Math.max(200, window.innerWidth - 24)),
    offset: [0, 10],
    aria: { content: el.hasAttribute("data-tip-quiet") ? null : "describedby", expanded: false },
    popperOptions: {
      modifiers: [
        { name: "preventOverflow", options: { padding: 12 } },
        { name: "flip", options: { padding: 12 } },
      ],
    },
    // Back to the mouse and keyboard behavior once it has closed.
    onHidden(inst) { inst.setProps(baseProps(el)); },
  };
}

function closeTouchTip() {
  if (!openTip) return;
  const { el, inst } = openTip;
  openTip = null;
  if (gone) { gone.disconnect(); gone = null; }
  el.removeAttribute("data-tip-open");
  try { inst.hide(); } catch {}
  /* The library takes a closed box out of the page when its fade reports its
     end, and a fade the browser cut short never does: the box then stayed,
     unseen, and its element kept the touch screen's behavior. */
  setTimeout(() => { try { if (!inst.state.isVisible && inst.state.isMounted) inst.unmount(); } catch {} }, 200);
}

async function showTouchTip(el) {
  const mod = _tippy || await loadTippy();
  if (!mod || !el.isConnected) return;
  bindElement(el);
  const inst = el._tippy;
  if (!inst) return;
  if (openTip) closeTouchTip();
  inst.setProps(touchProps(el));
  el.setAttribute("data-tip-open", "");
  openTip = { el, inst };
  // Its element can be redrawn away (a results card replaced, a chart
  // drawn again); the tooltip goes with it.
  gone = new MutationObserver(() => { if (openTip && !openTip.el.isConnected) closeTouchTip(); });
  gone.observe(document.body, { childList: true, subtree: true });
  inst.show();
}

function onTap(e) {
  if (!byTouch()) return;
  const target = e.target && e.target.nodeType === 1 ? e.target : e.target && e.target.parentElement;
  if (!target) return;
  // Inside the open tooltip: its X closes it, and the rest leaves it be.
  if (target.closest("[data-tippy-root]")) return;
  const el = targetOf(target);
  const wanted = touchAllowed(el, target);
  if (openTip) {
    const same = openTip.el === el;
    closeTouchTip();
    if (same) return;
  }
  if (wanted) showTouchTip(el);
}

document.addEventListener("pointerover", onInterest, { passive: true });
document.addEventListener("focusin", onInterest);
document.addEventListener("click", onTap, true);
addEventListener("pagehide", closeTouchTip);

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
  closeTouchTip();
  if (!_tippy) return;
  document.querySelectorAll("[data-tippy-root]").forEach((el) => {
    const inst = el._tippy;
    if (inst && inst.hide) inst.hide();
  });
};
