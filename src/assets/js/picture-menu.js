/* Your picture's menu (release 200; partials/nav/picture-menu.njk).

   Your picture, the header's one tool, opens it on every page. A native
   modal <dialog>: focus stays inside while it is open and the page
   behind is inert. Escape, a press outside it, Close (on a phone) and
   any link followed close it; focus then goes back to your picture.
   From 768 px it hangs from your picture; below, it is a sheet.

   - "/" opens it from any page with focus in its search field
     (shortcuts.js). What is typed there is handed to the site search
     (search.js) at the first key, with the menu closed; Escape there
     returns focus to your picture, or, when "/" opened the menu, to what
     had focus then (the typing test's text, say).
   - The card at its top, with accounts: your picture, your codename
     after your rank's insignia, your flag where you wear one, your
     level, and your coins as the coin's drawing and the number. It is
     painted once the page is idle (and again when the menu opens), from this browser alone, as You's head
     is (pages/you-head.js): the account service is asked nothing.
   - Settings and Sound each open a small window
     (picture-menu-windows.js, loaded the first time one opens).
   - Up and Down move between the menu's rows, as in a header panel. */

const doc = document;
const menu = doc.getElementById("picture-menu");
const button = doc.getElementById("section-button-you");
const field = doc.getElementById("pm-search");
const ACCOUNTS = !!doc.querySelector('meta[name="gt-api"]');
const wide = window.matchMedia ? window.matchMedia("(min-width: 768px)") : { matches: true, addEventListener() {} };
const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";

let handing = false;
/* Where focus goes when the menu closes: your picture, or, opened by
   "/", what had focus then (the typing test's text, say), as the search
   gave it back before release 200. */
let returnTo = null;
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
  const opened = menu.open;
  if (!menu.open) {
    const was = doc.activeElement;
    returnTo = search && was && was !== doc.body && !menu.contains(was) ? was : button;
    /* A header panel open under it closes first. */
    doc.dispatchEvent(new Event("gt:close-panels"));
    menu.showModal();
    button.setAttribute("aria-expanded", "true");
    const tip = button._tippy;
    if (tip) tip.hide();
    place();
    place();
    menu.scrollTop = 0;
    paintSound();
    syncInstall();
    if (ACCOUNTS) loadCard().then((m) => m.paintCard(menu)).catch(() => {});
  }
  if (search && field) field.focus({ preventScroll: true });
  else if (!opened || !menu.contains(doc.activeElement)) {
    /* The dialog itself, so a screen reader starts at its name and no
       field raises a phone's keyboard. */
    menu.focus({ preventScroll: true });
  }
  return true;
}
export function closePictureMenu() { if (menu && menu.open) menu.close(); }
window.openPictureMenu = openPictureMenu;
window.closePictureMenu = closePictureMenu;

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
  button.addEventListener("click", () => { if (menu.open) closePictureMenu(); else openPictureMenu(); });
  /* The card's code and the windows' are fetched the moment the menu
     looks wanted. */
  for (const ev of ["pointerenter", "focus", "touchstart"]) {
    button.addEventListener(ev, () => { if (ACCOUNTS) loadCard().catch(() => {}); }, { once: true, passive: true });
  }
  menu.addEventListener("close", () => {
    button.setAttribute("aria-expanded", "false");
    if (field) field.value = "";
    const back = returnTo && returnTo.isConnected && returnTo.getClientRects().length ? returnTo : button;
    returnTo = null;
    if (handing) { handing = false; return; }
    if (back.isConnected && back.getClientRects().length) back.focus({ preventScroll: true });
  });
  menu.addEventListener("click", (e) => {
    /* A press on the dimmed page around it lands on the dialog itself. */
    if (e.target === menu) { closePictureMenu(); return; }
    if (e.target.closest("[data-pm-close]")) { closePictureMenu(); return; }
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
    if (window.gtOpenPanel && window.gtOpenPanel(a.href, button)) e.preventDefault();
  });
  window.addEventListener("gt:install-change", syncInstall);
  /* Widened or narrowed past a phone, it is placed again. */
  wide.addEventListener("change", () => { if (menu.open) place(); });
  window.addEventListener("resize", () => { if (menu.open) place(); }, { passive: true });
  window.addEventListener("gt:profiles-saved", () => { if (menu.open) paintSound(); if (ACCOUNTS && cardMod) loadCard().then((m) => m.paintCard(menu)).catch(() => {}); });
  /* The card, picture and all, is painted once the page is idle, from
     this browser alone, so it is whole when the menu opens and not
     drawn piece by piece after. Nothing is stored. */
  if (ACCOUNTS) {
    const early = () => loadCard().then((m) => m.paintCard(menu)).catch(() => {});
    if (typeof requestIdleCallback === "function") requestIdleCallback(early, { timeout: 2500 }); else setTimeout(early, 800);
  }

  /* Up and Down move between the rows, buttons and the field, as in a
     header panel; Home and End go to the first and the last. A list or
     a slider keeps its own arrows. */
  menu.addEventListener("keydown", (e) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
    const t = e.target;
    if (t && (t.tagName === "SELECT" || (t.tagName === "INPUT" && t.type === "range"))) return;
    if (t === field && (e.key === "Home" || e.key === "End")) return;
    const all = [...menu.querySelectorAll("a[href], button, input")].filter((x) => !x.disabled && !x.hidden && x.getClientRects().length > 0);
    if (!all.length) return;
    const i = all.indexOf(t);
    const next = e.key === "Home" ? all[0] : e.key === "End" ? all[all.length - 1]
      : e.key === "ArrowDown" ? all[Math.min(all.length - 1, i + 1)] : all[Math.max(0, i - 1)];
    if (next) { e.preventDefault(); next.focus(); }
  });

  /* The search field: what is typed goes to the site search at once. */
  if (field) {
    field.addEventListener("input", () => {
      const text = field.value;
      if (!text || !window.openSearch) return;
      const back = returnTo && returnTo.isConnected ? returnTo : button;
      handing = true;
      closePictureMenu();
      /* The search gives focus back there when it closes. */
      window.openSearch({ text, opener: back });
    });
    field.addEventListener("keydown", (e) => { if (e.key === "Enter" && !field.value) e.preventDefault(); });
  }
}

/* Your picture pressed before this ran (layouts/base.njk). */
if (window.__gtPicAsked) { window.__gtPicAsked = false; openPictureMenu(); }
