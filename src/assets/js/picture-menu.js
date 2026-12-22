/* Your picture's menu (release 200; partials/nav/picture-menu.njk).

   Your picture, the header's one tool, opens it on every page. A native
   modal <dialog>: focus stays inside while it is open and the page
   behind is inert. Escape, a press outside it, Close (on a phone) and
   any link followed close it; focus then goes back to your picture.
   From 768 px it hangs from your picture; below, it is a sheet as tall
   as what it holds, rising from the bottom (release 370;
   plans/menu-overhaul.md). A dismissal by the person (Escape, a press
   outside, Close, your picture again, a drag down on a phone) plays
   a plain fade in 130 ms, and at once with reduced motion; a
   link followed, and the search, close it at once.

   - Search is a button drawn as a field (release 371): a press closes
     the menu and opens the site search (search.js), whose Escape
     returns focus to your picture. "/" opens the site search itself
     from any page (shortcuts.js), with no menu on the way.
   - The card at its top, in both builds (release 367): your picture,
     your codename after your rank's insignia (signed out, Sign in in
     its place; without accounts, your rank), your flag where you wear
     one, your level, and your coins as the coin's drawing and the
     number. It is
     painted once the page is idle (and again when the menu opens), from this browser alone, as You's head
     is (pages/you-head.js): the account service is asked nothing.
   - Settings and Sound each open a small window
     (picture-menu-windows.js, loaded the first time one opens).
   - The arrow keys move by what is seen (release 370): Up and Down
     within a column, Left and Right between the columns of a row; Home
     and End go to the first and the last control.
   - On a phone, Settings and Sound open in the sheet's own place
     (picture-menu-windows.js); Escape then goes back to the menu. */

import { reducedMotion } from "./util/motion.js";

const doc = document;
const menu = doc.getElementById("picture-menu");
const button = doc.getElementById("section-button-you");
/* On a phone your picture is the bar's last tab (the owner's choice of
   December 10, 2026: direction B, plans/menu-overhaul.md, section 12),
   and the header's button is not shown while the bar is. Either opens
   the menu; the one that did is where the focus returns. */
const tab = doc.querySelector("[data-you-tab]");
const openers = [button, tab].filter(Boolean);
const seen = (el) => !!el && el.isConnected && el.getClientRects().length > 0;
let openedBy = null;
const opener = () => (seen(openedBy) ? openedBy : openers.find(seen) || button);
const wide = window.matchMedia ? window.matchMedia("(min-width: 768px)") : { matches: true, addEventListener() {} };
const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";

let handing = false;
let cardMod = null;
let windowsMod = null;
const loadCard = () => cardMod || (cardMod = import("./picture-menu-card.js" + V).catch((e) => { cardMod = null; throw e; }));
const loadWindows = () => windowsMod || (windowsMod = import("./picture-menu-windows.js" + V).catch((e) => { windowsMod = null; throw e; }));

/* From 768 px the menu hangs from your picture, its right edge on the
   picture's, under the header. Below that the stylesheet makes it fill
   the screen and these are not read. */
function place() {
  if (!menu || !button) return;
  const r = button.getBoundingClientRect();
  const head = doc.getElementById("site-header");
  const top = Math.round((head ? head.getBoundingClientRect().bottom : r.bottom) + 6);
  const right = Math.max(8, Math.round(doc.documentElement.clientWidth - r.right));
  doc.documentElement.style.setProperty("--pm-top", `${top}px`);
  doc.documentElement.style.setProperty("--pm-right", `${right}px`);
  /* A window stands beside the menu, at its left, where there is room;
     on top of it where there is not. */
  const mw = menu.open ? menu.getBoundingClientRect().width : 352;
  const room = doc.documentElement.clientWidth - right - mw - 8;
  doc.documentElement.style.setProperty("--pmw-right", `${room >= 336 + 8 ? right + mw + 8 : right}px`);
}

function paintSound() {
  const v = doc.querySelector("[data-pm-sound-value]");
  if (!v) return;
  import("./util/sound-switch.js").then(({ soundIsOn }) => {
    let prefs = {};
    try {
      const ps = JSON.parse(localStorage.getItem("tt:profiles") || "null");
      const id = JSON.parse(localStorage.getItem("tt:active-profile") || "null");
      const p = Array.isArray(ps) ? ps.find((x) => x && x.id === id) || ps[0] : null;
      prefs = (p && p.preferences) || {};
    } catch {}
    v.textContent = soundIsOn(prefs) ? "On" : "Off";
  }).catch(() => {});
}

export function openPictureMenu({ search = false } = {}) {
  if (!menu || !button) return false;
  /* Asked for search (an older caller): the site search itself. */
  if (search) { if (!window.openSearch) return false; window.openSearch(); return true; }
  const opened = menu.open;
  if (!menu.open) {
    /* A header panel open under it closes first. */
    doc.dispatchEvent(new Event("gt:close-panels"));
    openedBy = openers.includes(doc.activeElement) && seen(doc.activeElement) ? doc.activeElement : seen(openedBy) ? openedBy : openers.find(seen) || button;
    menu.showModal();
    for (const o of openers) { o.setAttribute("aria-expanded", "true"); if (o._tippy) o._tippy.hide(); }
    place();
    place();
    menu.scrollTop = 0;
    paintSound();
    syncInstall();
    loadCard().then((m) => m.paintCard(menu)).catch(() => {});
  }
  if (!opened || !menu.contains(doc.activeElement)) {
    /* The dialog itself, so a screen reader starts at its name and no
       field raises a phone's keyboard. */
    menu.focus({ preventScroll: true });
  }
  return true;
}
export function closePictureMenu() { if (menu && menu.open) { endClosing(); menu.close(); } }

/* A dismissal by the person: a 130 ms fade (navigation.css,
   [data-closing]), then the dialog closes when the animation ends, or
   after a short timeout if it never reports an end. With
   reduced motion, or closed twice, it closes at once. `from` is how far
   a drag has already carried the sheet down. */
let closing = 0;
function onClosingEnd(e) { if (e.target === menu && closing) closePictureMenu(); }
function endClosing() {
  clearTimeout(closing);
  closing = 0;
  if (!menu) return;
  menu.removeEventListener("animationend", onClosingEnd);
  menu.removeAttribute("data-closing");
  menu.style.removeProperty("--pm-from");
  menu.style.removeProperty("transform");
  menu.style.removeProperty("transition");
  menu.style.removeProperty("animation");
}
export function dismissPictureMenu(from = 0) {
  if (!menu || !menu.open) return;
  if (reducedMotion() || closing) { closePictureMenu(); return; }
  menu.style.removeProperty("animation");
  menu.style.setProperty("--pm-from", `${Math.max(0, Math.round(from))}px`);
  menu.style.removeProperty("transform");
  menu.setAttribute("data-closing", "");
  menu.addEventListener("animationend", onClosingEnd);
  closing = setTimeout(closePictureMenu, 160);
}
window.openPictureMenu = openPictureMenu;
window.closePictureMenu = closePictureMenu;
window.dismissPictureMenu = dismissPictureMenu;

/* Tab and Shift+Tab go round inside an open dialog: a modal dialog
   keeps the page out of reach, but the browser's own address bar is
   still the next stop after its last control. Shared with the windows
   (picture-menu-windows.js). */
export function keepTabInside(dialog) {
  dialog.addEventListener("keydown", (e) => {
    if (e.key !== "Tab" || e.altKey || e.ctrlKey || e.metaKey) return;
    const all = [...dialog.querySelectorAll("a[href], button, input, select, textarea, [tabindex]:not([tabindex='-1'])")].filter((x) => !x.disabled && x.tabIndex >= 0 && x.getClientRects().length > 0 && getComputedStyle(x).visibility !== "hidden");
    if (!all.length) return;
    const first = all[0], last = all[all.length - 1];
    const at = doc.activeElement;
    if (e.shiftKey && (at === first || at === dialog)) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && at === last) { e.preventDefault(); first.focus(); }
  });
}

/* Install the app (decision 37): the browser's own offer, through pwa.js,
   shown only while the browser makes one. */
const install = menu && menu.querySelector("[data-install-app]");
function syncInstall() { if (install) install.hidden = !(window.gtInstall && window.gtInstall.available()); }

if (menu && button) {
  menu.tabIndex = -1;
  keepTabInside(menu);
  for (const o of openers) o.addEventListener("click", () => { if (menu.open) dismissPictureMenu(); else { openedBy = o; openPictureMenu(); } });
  /* On a phone held upright the header's picture shows only while the
     bar is away, and the bar is away while a text field holds focus.
     A press on the picture would take focus from the field, bring the
     bar back and take the picture from under the finger before the
     press became a click. So the press leaves focus where it is. */
  if (button) button.addEventListener("mousedown", (e) => { if ("barAway" in doc.documentElement.dataset) e.preventDefault(); });
  /* Escape: with Settings or Sound open in the sheet's place, back to
     the menu (the window closes itself, picture-menu-windows.js);
     otherwise the menu goes, with its motion. */
  menu.addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.defaultPrevented) return;
    e.preventDefault();
    const inPlace = menu.querySelector(":scope > .pm-window[open]");
    if (inPlace) inPlace.close(); else dismissPictureMenu();
  });
  menu.addEventListener("cancel", (e) => { e.preventDefault(); const w = menu.querySelector(":scope > .pm-window[open]"); if (w) w.close(); else dismissPictureMenu(); });
  /* The card's code and the windows' are fetched the moment the menu
     looks wanted. */
  for (const ev of ["pointerenter", "focus", "touchstart"]) {
    for (const o of openers) o.addEventListener(ev, () => { loadCard().catch(() => {}); }, { once: true, passive: true });
  }
  menu.addEventListener("close", () => {
    endClosing();
    for (const w of menu.querySelectorAll(":scope > .pm-window[open]")) w.close();
    for (const o of openers) o.setAttribute("aria-expanded", "false");
    if (handing) { handing = false; return; }
    /* The bar steps aside while a dialog is open and is back a frame
       after this one closes, so the tab is focused then. */
    const back = () => { const o = opener(); if (seen(o)) { o.focus({ preventScroll: true }); return true; } return false; };
    if (!back()) requestAnimationFrame(() => { if (!back()) setTimeout(back, 60); });
  });
  menu.addEventListener("click", (e) => {
    /* A press on the dimmed page around it lands on the dialog itself. */
    if (e.target === menu) { dismissPictureMenu(); return; }
    if (e.target.closest("[data-pm-close]")) { dismissPictureMenu(); return; }
    /* Search: the menu closes and the site search opens, with your
       picture as the way back when it closes. */
    if (e.target.closest("[data-pm-search]")) {
      handing = true;
      closePictureMenu();
      if (window.openSearch) window.openSearch({ opener: opener() });
      return;
    }
    const w = e.target.closest("[data-pm-window]");
    if (w) { loadWindows().then((m) => m.openWindow(w.dataset.pmWindow, w)).catch((err) => console.warn("[picture menu]", err)); return; }
    if (e.target.closest("[data-install-app]")) {
      if (window.gtInstall) window.gtInstall.prompt().then(syncInstall);
      return;
    }
    const a = e.target.closest("a[href]");
    if (!a || a.target || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    /* Followed: the menu closes, so the next page does not paint under it
       if the browser keeps this one for Back. Settings and Stats open
       over the page (panel-links.js), with your picture as the way back. */
    handing = true;
    closePictureMenu();
    if (window.gtOpenPanel && window.gtOpenPanel(a.href, opener())) e.preventDefault();
  });
  window.addEventListener("gt:install-change", syncInstall);
  /* Widened or narrowed past a phone, it is placed again. */
  wide.addEventListener("change", () => { if (menu.open) place(); });
  window.addEventListener("resize", () => { if (menu.open) place(); }, { passive: true });
  window.addEventListener("gt:purse", () => { if (cardMod) loadCard().then((m) => m.paintCard(menu)).catch(() => {}); });
  window.addEventListener("gt:profiles-saved", () => { if (menu.open) paintSound(); if (cardMod) loadCard().then((m) => m.paintCard(menu)).catch(() => {}); });
  /* The card, picture and all, is painted once the page is idle, from
     this browser alone, so it is whole when the menu opens and not
     drawn piece by piece after. Nothing is stored. */
  {
    const early = () => loadCard().then((m) => m.paintCard(menu)).catch(() => {});
    if (typeof requestIdleCallback === "function") requestIdleCallback(early, { timeout: 2500 }); else setTimeout(early, 800);
  }

  /* The arrow keys move by what is seen (release 370): Up and Down to
     the nearest control above or below that shares the column, Left and
     Right to the nearest beside it on the same row; Home and End go to
     the first and the last. A list or a slider keeps its own arrows. */
  menu.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "ArrowLeft", "ArrowRight", "Home", "End"].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.tagName === "SELECT" || (t.tagName === "INPUT" && t.type === "range"))) return;
    const scope = menu.querySelector(":scope > .pm-window[open]") || menu;
    const all = [...scope.querySelectorAll("a[href], button, input, select")].filter((x) => !x.disabled && !x.hidden && x.getClientRects().length > 0 && (scope !== menu || !x.closest(".pm-window")));
    if (!all.length) return;
    let next = null;
    if (e.key === "Home") next = all[0];
    else if (e.key === "End") next = all[all.length - 1];
    else if (!all.includes(t)) next = e.key === "ArrowUp" ? all[all.length - 1] : all[0];
    else {
      const r = t.getBoundingClientRect();
      const down = e.key === "ArrowDown", up = e.key === "ArrowUp", right = e.key === "ArrowRight";
      let best = Infinity;
      for (const x of all) {
        if (x === t) continue;
        const q = x.getBoundingClientRect();
        let far, off;
        if (down || up) {
          if (Math.min(q.right, r.right) - Math.max(q.left, r.left) <= 1) continue;
          if (down ? q.top < r.bottom - 1 : q.bottom > r.top + 1) continue;
          far = down ? q.top - r.bottom : r.top - q.bottom;
          off = Math.abs(q.left - r.left);
        } else {
          if (Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) <= 1) continue;
          if (right ? q.left < r.right - 1 : q.right > r.left + 1) continue;
          far = right ? q.left - r.right : r.left - q.right;
          off = Math.abs(q.top - r.top);
        }
        const score = far * 1000 + off;
        if (score < best) { best = score; next = x; }
      }
    }
    if (next) { e.preventDefault(); next.focus(); }
  });

  /* On a phone the sheet can be dragged down by its top, the grabber's
     strip (release 370): it follows the finger, and let go past a third
     of its height, or flicked, it closes; otherwise it settles back.
     Never the only way: Close, Escape and a press outside stay. */
  const grab = menu.querySelector(".pm__top");
  if (grab) {
    let drag = null;
    grab.addEventListener("pointerdown", (e) => {
      if (wide.matches || !e.isPrimary || e.button > 0 || e.target.closest("button") || closing) return;
      drag = { y: e.clientY, t: e.timeStamp, dy: 0, id: e.pointerId };
      try { grab.setPointerCapture(e.pointerId); } catch {}
      menu.style.animation = "none";
      menu.style.transition = "none";
    });
    grab.addEventListener("pointermove", (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      drag.dy = Math.max(0, e.clientY - drag.y);
      menu.style.transform = `translateY(${drag.dy}px)`;
    });
    const end = (e) => {
      if (!drag || e.pointerId !== drag.id) return;
      const { dy, t } = drag;
      drag = null;
      const flick = dy > 24 && dy / Math.max(1, e.timeStamp - t) > 0.5;
      if (e.type === "pointerup" && (dy > menu.offsetHeight / 3 || flick)) { dismissPictureMenu(dy); return; }
      menu.style.transition = reducedMotion() ? "none" : "transform 160ms var(--ease)";
      menu.style.transform = "";
      setTimeout(() => { if (!closing) { menu.style.removeProperty("transition"); menu.style.removeProperty("transform"); } }, 180);
    };
    grab.addEventListener("pointerup", end);
    grab.addEventListener("pointercancel", end);
  }
}

/* Your picture pressed before this ran (layouts/base.njk). */
if (window.__gtPicAsked) { window.__gtPicAsked = false; openPictureMenu(); }
