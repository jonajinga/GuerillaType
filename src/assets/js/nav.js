/* The navigation's behavior (plans/navigation.md, sections 5 to 8).

   - The header's four section panels: a button that shows a list of
     links (the disclosure pattern), opened by a click or a tap, never by
     hovering. Practice, Learn and Library sit in a row; You is an icon
     button among the tools at the right, beside Settings (the owner's
     request of 7 November 2026), and behaves the same. Enter or Space toggles; Down opens and moves to the first
     link; Up, Down, Home and End move inside; Escape closes and returns
     focus to the button; Tab past the last link closes it.
   - The current section and page, corrected for the practice addresses
     whose query decides (nav-current.js), and the header's Settings
     button, current on /settings/ and while Settings is open over a
     page.
   - Next lesson, worked out once when the page is idle, from this
     browser's progress, storing nothing (decision 43).
   - The line beside Stats (streak, level, best speed; decisions 12 and
     44) and the unread count beside Inbox and as a dot on You.
   - The phone menu, a native modal dialog.
   - The bottom bar and every rule for stepping aside (section 7).
   - The header while a test runs: it stays (the owner's request of 1
     November 2026; it used to fade or scroll away, and the page moved);
     a mouse move marks it awake, which brings a computer's test bar
     back. body[data-running] is the one mark of a run in progress
     (util/run-state.js). */

import { sectionOf, pageKey } from "./nav-current.js";
import { getActive } from "./profiles.js";
import { mainTrack } from "./engine/skill-summary.js";
import { currentStreak } from "./engine/public-summary.js";
import { Analytics } from "./analytics.js";
import { swipeToClose } from "./util/sheet-swipe.js";
import { speedUnit, speedText } from "./util/speed-unit.js";

const doc = document;
const body = doc.body;
const header = doc.getElementById("site-header");
const reduceMotion = () => window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const isMac = /Mac|iPhone|iPad/.test(navigator.platform || "");

/* ---------------------------------------------------------------- *
 * The current section and page                                      *
 * ---------------------------------------------------------------- */
/* The page this document is, kept apart from the address while Settings
   or Stats is open over it (panels.js puts theirs in the address bar). */
const PAGE_PATH = location.pathname;
const headerLinks = Array.from(doc.querySelectorAll("[data-header-link]"));
const pathOfLink = (a) => { try { return new URL(a.getAttribute("href"), location.href).pathname; } catch { return ""; } };

/* Settings in the header: current on its own page and while it is open
   over this one (html[data-panel-open], set by panels.js). Its page
   marks the button, not the You section around it. */
function markHeaderLinks() {
  const open = doc.documentElement.getAttribute("data-panel-open");
  headerLinks.forEach((a) => {
    const path = pathOfLink(a);
    if (path === PAGE_PATH || (open && path === `/${open}/`)) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  });
}
markHeaderLinks();
new MutationObserver(markHeaderLinks).observe(doc.documentElement, { attributes: true, attributeFilter: ["data-panel-open"] });

function markCurrent() {
  const here = sectionOf(location.pathname, location.search);
  const key = location.pathname + location.search;
  const onButton = headerLinks.some((a) => pathOfLink(a) === location.pathname);
  doc.querySelectorAll(".section-nav__item").forEach((item) => {
    const btn = item.querySelector("[data-section-button]");
    if (!btn) return;
    if (item.dataset.section === here && !onButton) btn.setAttribute("aria-current", "true");
    else btn.removeAttribute("aria-current");
  });
  doc.querySelectorAll(".tab-bar__tab[data-tab]").forEach((tab) => {
    if (tab.dataset.tab === "menu") return;
    if (tab.dataset.tab !== here) { tab.removeAttribute("aria-current"); return; }
    /* A tab that opens a sheet (Learn, Library) is current on every page
       of its section: it is not itself a page. */
    if (tab.tagName === "BUTTON") { tab.setAttribute("aria-current", "true"); return; }
    tab.setAttribute("aria-current", pageKey(tab.getAttribute("href"), location.href) === key ? "page" : "true");
  });
  /* A link is the current page when it names this path and query, and
     the same #part or none: /stats/ is Stats, /stats/#mode-bests is
     Personal bests. */
  doc.querySelectorAll(".section-panel__link, .phone-menu__link, .phone-menu__action, .tab-sheet__link, .site-footer__links a").forEach((a) => {
    let u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch { return; }
    const same = u.pathname + u.search === key && u.hash === location.hash;
    if (same) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}
markCurrent();
window.addEventListener("hashchange", markCurrent);

/* Settings in the header, pressed on the settings page itself, goes to
   the top of the page rather than loading it again, as a bottom bar
   tab does on its own page. */
headerLinks.forEach((a) => a.addEventListener("click", (e) => {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  if (pathOfLink(a) !== location.pathname || doc.documentElement.hasAttribute("data-panel-open")) return;
  e.preventDefault();
  window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
}));

/* ---------------------------------------------------------------- *
 * The search button's shortcut, as this keyboard writes it           *
 * ---------------------------------------------------------------- */
if (isMac) {
  doc.querySelectorAll("[data-shortcut-key]").forEach((k) => { k.textContent = "⌘K"; });
  doc.querySelectorAll("[data-shortcut-tip]").forEach((b) => { b.dataset.tip = "Search (⌘K)"; });
}

/* ---------------------------------------------------------------- *
 * The header's section panels                                        *
 * ---------------------------------------------------------------- */
const items = Array.from(doc.querySelectorAll(".section-nav__item"));
const panelOf = (item) => item.querySelector("[data-section-panel]");
const buttonOf = (item) => item.querySelector("[data-section-button]");
const linksOf = (item) => Array.from(panelOf(item).querySelectorAll(".section-panel__link")).filter((a) => !a.closest("[hidden]"));
const openItem = () => items.find((it) => it.dataset.open === "true") || null;

/* Fade cues at the top and bottom of a panel that is taller than the
   room it has, and only then (navigation.css). */
function syncScrollCues(panel) {
  const max = panel.scrollHeight - panel.clientHeight;
  panel.dataset.overflowing = max > 1 ? "true" : "false";
  panel.dataset.atTop = panel.scrollTop <= 1 ? "true" : "false";
  panel.dataset.atEnd = panel.scrollTop >= max - 1 ? "true" : "false";
}

/* Keep an open panel inside the window: aligned to its button's left
   edge, moved left by as much as it would stick out on the right. */
function place(panel) {
  panel.style.left = "";
  const r = panel.getBoundingClientRect();
  const over = r.right - (doc.documentElement.clientWidth - 8);
  if (over > 0) panel.style.left = `${-Math.min(over, Math.max(0, r.left - 8))}px`;
}

function openPanel(item) {
  const other = openItem();
  if (other && other !== item) closePanel(other, false);
  const panel = panelOf(item);
  item.dataset.open = "true";
  panel.hidden = false;
  buttonOf(item).setAttribute("aria-expanded", "true");
  /* A tooltip on the button (You's) would sit over the panel. */
  const tip = buttonOf(item)._tippy;
  if (tip) tip.hide();
  panel.scrollTop = 0;
  place(panel);
  syncScrollCues(panel);
  try { Analytics.megaMenuOpened({ section: item.dataset.section }); } catch {}
}
function closePanel(item, returnFocus) {
  if (!item || item.dataset.open !== "true") return;
  item.dataset.open = "false";
  panelOf(item).hidden = true;
  buttonOf(item).setAttribute("aria-expanded", "false");
  if (returnFocus) buttonOf(item).focus();
}
function closeAll() { items.forEach((it) => closePanel(it, false)); }

items.forEach((item) => {
  const btn = buttonOf(item);
  const panel = panelOf(item);
  if (!btn || !panel) return;
  panel.addEventListener("scroll", () => syncScrollCues(panel), { passive: true });
  btn.addEventListener("click", () => {
    if (item.dataset.open === "true") closePanel(item, false);
    else openPanel(item);
  });
  btn.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      openPanel(item);
      const first = linksOf(item)[0];
      if (first) first.focus();
    }
  });
  panel.addEventListener("keydown", (e) => {
    const links = linksOf(item);
    const i = links.indexOf(doc.activeElement);
    let next = null;
    if (e.key === "ArrowDown") next = links[Math.min(links.length - 1, i + 1)];
    else if (e.key === "ArrowUp") next = i <= 0 ? btn : links[i - 1];
    else if (e.key === "Home") next = links[0];
    else if (e.key === "End") next = links[links.length - 1];
    if (next) { e.preventDefault(); next.focus(); }
  });
  /* Focus leaving the section (Tab past the last link, a click on the
     page) closes its panel. Focus leaving the window does not. */
  item.addEventListener("focusout", (e) => {
    const to = e.relatedTarget;
    if (!to || item.contains(to)) return;
    closePanel(item, false);
  });
  /* A link followed closes the panel, so the next page does not paint
     under it if the browser keeps this one for Back. */
  panel.addEventListener("click", (e) => { if (e.target.closest("a[href]")) closePanel(item, false); });
});

doc.addEventListener("click", (e) => {
  const open = openItem();
  if (open && !open.contains(e.target)) closePanel(open, false);
});
window.addEventListener("resize", () => {
  const open = openItem();
  if (!open) return;
  if (window.innerWidth < 768) { closeAll(); return; }
  place(panelOf(open));
  syncScrollCues(panelOf(open));
}, { passive: true });

/* Escape: an open panel closes first, and focus goes back to its
   button. Only when nothing is open does Escape end a test, and then
   from the header too: focus goes back to the text, whose own Escape
   ends the run (navigation.md, section 8, "Escape order"). */
doc.addEventListener("keydown", (e) => {
  if (e.key !== "Escape" || e.defaultPrevented) return;
  const open = openItem();
  if (open) {
    e.preventDefault();
    e.stopPropagation();
    closePanel(open, true);
    return;
  }
  if (!body.hasAttribute("data-running")) return;
  if (!header || !header.contains(doc.activeElement)) return;
  const input = doc.getElementById("tt-input");
  if (!input) return;
  e.preventDefault();
  input.focus({ preventScroll: true });
  input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true, cancelable: true }));
}, true);

/* ---------------------------------------------------------------- *
 * Next lesson                                                        *
 * ---------------------------------------------------------------- */
/* The build points the link at the first lesson of the course. Once the
   page is idle, a learner who has passed lessons gets the first one not
   yet passed, in teaching order; the order is fetched only then. With
   every lesson passed the link goes. Nothing is stored. */
async function workOutNextLesson() {
  let bests = {};
  try { const p = getActive(); bests = (p && p.lessonBests) || {}; } catch { return; }
  const passed = new Set(Object.keys(bests).filter((k) => /^\d+$/.test(k)).map(Number));
  if (!passed.size) return;
  let order = [];
  try {
    const res = await fetch("/data/course-order.json", { cache: "default" });
    if (res.ok) order = await res.json();
  } catch { return; }
  if (!Array.isArray(order) || !order.length) return;
  const next = order.find((id) => !passed.has(Number(id)));
  if (next == null) {
    doc.querySelectorAll('[data-nav-item="next-lesson"]').forEach((row) => { row.hidden = true; });
    return;
  }
  doc.querySelectorAll("[data-next-lesson]").forEach((a) => { a.href = `/practice/?lesson=${next}`; });
  markCurrent();
}
const whenIdle = (fn) => ("requestIdleCallback" in window ? requestIdleCallback(fn, { timeout: 3000 }) : setTimeout(fn, 1200));
whenIdle(() => { workOutNextLesson(); });

/* ---------------------------------------------------------------- *
 * The line beside Stats, and the unread count                        *
 * ---------------------------------------------------------------- */
/* Read straight from storage, so a visit that has saved nothing reads
   nothing and creates nothing. */
function storedProfile() {
  try {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "null");
    if (!Array.isArray(ps) || !ps.length) return null;
    let id = null;
    try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    return ps.find((x) => x && x.id === id) || ps.find((x) => x && typeof x === "object") || null;
  } catch { return null; }
}

/* "12-day streak, level 4, best 64 wpm": shown once the profile has
   runs, each part only when it has something to say. */
function paintYouSummary() {
  const p = storedProfile();
  const lt = (p && p.lifetime) || {};
  const parts = [];
  if ((lt.sessions || 0) > 0) {
    /* As of today, not as of the last run: the stored count is only
       rewritten when a run is saved (engine/public-summary.js). */
    const streak = currentStreak(p);
    if (streak > 0) parts.push(`${streak}-day streak`);
    /* The level of the track used most lately (engine/skill.js): a
       measure of speed on one layout, not of time typed. */
    const tid = mainTrack(p);
    const cur = tid && p.skill.tracks[tid].cur;
    if (cur && cur.l >= 1) parts.push(`level ${cur.l.toLocaleString()}`);
    /* The fastest counted test (engine/test-rules.js); schema 7 removed
       the old lifetime best, which any run could set. */
    const best = Number(lt.bestTestWpm) || 0;
    if (Math.round(best) > 0) parts.push(`best ${speedText(best, speedUnit(p))}`);
  }
  const text = parts.join(", ");
  doc.querySelectorAll("[data-you-summary]").forEach((el) => { el.textContent = text; el.hidden = !text; });
}

/* The unread count (M9). The announcements' times are in the page
   (data-inbox-dates on the header, from src/_data/announcements.js) and
   the read mark is profile.inboxReadAt: a comparison of strings in this
   browser, with no request, signed in or not. An announcement older
   than the profile was never news to its owner, and with no profile at
   all nothing is unread. Repainted whenever the profile is saved, which
   is how opening /inbox/ clears the count on the page it is opened on. */
function paintInboxCount() {
  const dates = ((header && header.getAttribute("data-inbox-dates")) || "").split(" ").filter(Boolean);
  let readAt = new Date().toISOString();
  const p = storedProfile();
  if (p) {
    const read = typeof p.inboxReadAt === "string" ? p.inboxReadAt : "";
    const born = typeof p.createdAt === "string" ? p.createdAt : "";
    readAt = read > born ? read : born;
  }
  const n = dates.filter((d) => d > readAt).length;
  const what = `${n} unread ${n === 1 ? "announcement" : "announcements"}`;
  doc.querySelectorAll("[data-inbox-count]").forEach((el) => { el.textContent = n ? `${n} new` : ""; el.hidden = !n; });
  doc.querySelectorAll("[data-inbox-dot]").forEach((el) => { el.hidden = !n; });
  /* The phone menu's first line says what is new and opens the inbox,
     so the dot on Menu leads somewhere at a glance. */
  doc.querySelectorAll("[data-inbox-news]").forEach((el) => {
    const t = el.querySelector("[data-inbox-news-text]");
    if (t) t.textContent = n ? `${n} new ${n === 1 ? "announcement" : "announcements"} in your inbox` : "";
    el.hidden = !n;
  });
  /* On a computer the dot is on You, whose menu holds the Inbox; on a
     phone it is on Menu, the bottom bar's or the header's. Each keeps
     its own name ("You", "Menu") and adds the count to it. */
  const name = (el, word) => {
    if (!("baseLabel" in el.dataset)) el.dataset.baseLabel = el.getAttribute("aria-label") || "";
    const base = el.dataset.baseLabel;
    if (n) el.setAttribute("aria-label", `${base || word}, ${what}`);
    else if (base) el.setAttribute("aria-label", base);
    else el.removeAttribute("aria-label");
  };
  doc.querySelectorAll("[data-you-button]").forEach((el) => name(el, "You"));
  doc.querySelectorAll("[data-inbox-menu]").forEach((el) => name(el, "Menu"));
}
function paintProfileLines() { paintYouSummary(); paintInboxCount(); }
paintProfileLines();
window.addEventListener("gt:profiles-saved", paintProfileLines);

/* ---------------------------------------------------------------- *
 * The light and dark switch                                          *
 * ---------------------------------------------------------------- */
function syncThemeSwitch() {
  const dark = getComputedStyle(doc.documentElement).colorScheme === "dark";
  doc.querySelectorAll("[data-theme-switch]").forEach((el) => {
    if (el.getAttribute("role") === "switch") el.setAttribute("aria-checked", dark ? "true" : "false");
    else el.setAttribute("aria-pressed", dark ? "true" : "false");
  });
}
syncThemeSwitch();
new MutationObserver(syncThemeSwitch).observe(doc.documentElement, { attributes: true, attributeFilter: ["data-theme", "style"] });

/* ---------------------------------------------------------------- *
 * The phone menu                                                     *
 * ---------------------------------------------------------------- */
const menu = doc.getElementById("phone-menu");
const openers = Array.from(doc.querySelectorAll("[data-menu-open]"));
let menuOpener = null;

function openMenu(opener) {
  if (!menu || menu.open) return;
  menuOpener = opener || doc.activeElement;
  menu.showModal();
  menu.scrollTop = 0;
  openers.forEach((b) => b.setAttribute("aria-expanded", "true"));
  /* The heading, so a screen reader starts at the top and no button is
     pressed by accident. */
  const title = doc.getElementById("phone-menu-title");
  if (title) title.focus({ preventScroll: true });
}
function closeMenu() { if (menu && menu.open) menu.close(); }
window.openPhoneMenu = () => openMenu(null);
window.closePhoneMenu = closeMenu;

if (menu) {
  openers.forEach((b) => b.addEventListener("click", () => openMenu(b)));
  menu.addEventListener("close", () => {
    openers.forEach((b) => b.setAttribute("aria-expanded", "false"));
    const back = menuOpener;
    menuOpener = null;
    if (back && back.isConnected && back.offsetParent !== null) back.focus({ preventScroll: true });
  });
  menu.addEventListener("click", (e) => {
    if (e.target.closest("[data-menu-close]")) { closeMenu(); return; }
    if (e.target.closest("[data-menu-search]")) {
      menuOpener = null;
      closeMenu();
      if (window.openSearch) window.openSearch();
      return;
    }
    const a = e.target.closest("a[href]");
    if (a && !a.target) closeMenu();
  });
  /* Install the app (decision 37): the browser's own offer, through
     pwa.js, shown only while the browser makes one. */
  const install = menu.querySelector("[data-install-app]");
  const syncInstall = () => { if (install) install.hidden = !(window.gtInstall && window.gtInstall.available()); };
  syncInstall();
  window.addEventListener("gt:install-change", syncInstall);
  if (install) install.addEventListener("click", async () => {
    if (!window.gtInstall) return;
    await window.gtInstall.prompt();
    syncInstall();
  });
}

/* ---------------------------------------------------------------- *
 * A tab's sheet (Learn, Library)                                     *
 * ---------------------------------------------------------------- */
/* The Library tab opens a sheet of the section's six links (the owner's
   request of 1 November; plans/navigation.md, section 12), and the Learn
   tab one of Next lesson, Lessons, Drills, Challenges and Games (the
   owner's decision of 1 November, evening; section 13). A native
   modal dialog: the page behind is inert, focus stays inside, Escape
   closes it. On top of that: a tap outside it, a swipe down, the Close
   button, and Back (the button or the gesture) close it too. Back works
   through one history entry added when the sheet opens and taken away
   when it closes any other way, so the history is the same afterwards
   as before. A link in the sheet replaces that entry with its page, so
   Back from there returns to the page the sheet was opened on. Focus
   goes back to the tab on close. */
const SHEET_SWIPE = 64;   // px down that closes it on release
const sheetPhone = window.matchMedia("(max-width: 767px) and (min-height: 500px)");
function wireSheet(sheet) {
  const tab = doc.querySelector(`[data-sheet-open="${sheet.id}"]`);
  const inner = sheet.querySelector(".tab-sheet__inner");
  if (!tab || !inner) return;
  let entry = false;      // our history entry is the current one
  let leaving = false;    // a link is taking the page away

  const open = () => {
    if (sheet.open) return;
    leaving = false;
    sheet.showModal();
    tab.setAttribute("aria-expanded", "true");
    inner.style.transform = "";
    try { history.pushState({ gtSheet: sheet.id }, ""); entry = true; } catch { entry = false; }
    const title = sheet.querySelector(".tab-sheet__title");
    if (title) title.focus({ preventScroll: true });
  };
  const close = () => { if (sheet.open) sheet.close(); };

  tab.addEventListener("click", (e) => { e.preventDefault(); if (sheet.open) close(); else open(); });
  sheet.addEventListener("close", () => {
    tab.setAttribute("aria-expanded", "false");
    inner.style.transform = "";
    inner.style.transition = "";
    if (entry && !leaving) { entry = false; history.back(); }
    if (!leaving && tab.isConnected && tab.offsetParent !== null) tab.focus({ preventScroll: true });
  });
  window.addEventListener("popstate", () => {
    if (!entry) return;
    entry = false;
    close();
  });
  /* A tap on the backdrop lands on the dialog itself, outside the inner
     box that holds everything it shows. */
  sheet.addEventListener("click", (e) => {
    if (e.target === sheet || e.target.closest("[data-sheet-close]")) { close(); return; }
    const a = e.target.closest("a[href]");
    if (!a || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    const href = a.href;
    /* The page it is already on: close, and nothing else. */
    if (pageKey(href, location.href) === location.pathname + location.search) { close(); return; }
    leaving = true;
    const replace = entry;
    entry = false;
    close();
    if (replace) location.replace(href); else location.href = href;
  });
  /* Swipe down to close: the sheet follows the finger and closes past
     SHEET_SWIPE px or on a quick flick; otherwise it settles back. */
  swipeToClose(inner, close, { distance: SHEET_SWIPE });
  /* Turned to landscape or widened past the bar: the tab is gone, and so
     is its sheet. */
  sheetPhone.addEventListener("change", () => { if (!sheetPhone.matches) close(); });
}
doc.querySelectorAll("dialog[data-tab-sheet]").forEach(wireSheet);
/* The tab's own fallback (a press before this ran goes to the section's
   main page) stands down. */
window.gtSheets = true;

/* ---------------------------------------------------------------- *
 * The bottom bar                                                     *
 * ---------------------------------------------------------------- */
const bar = doc.getElementById("tab-bar");
const hideReasons = new Set();
function setHidden(reason, on) {
  if (!bar) return;
  const before = hideReasons.size;
  if (on) hideReasons.add(reason); else hideReasons.delete(reason);
  const value = Array.from(hideReasons).join(" ");
  if (bar.dataset.hide === value) return;
  bar.dataset.hide = value;
  /* It leaves at once, so it never races a rising keyboard; it comes
     back with a short slide (none with reduced motion, navigation.css). */
  if (before > 0 && hideReasons.size === 0) {
    bar.dataset.returning = "";
    setTimeout(() => { delete bar.dataset.returning; }, 200);
  }
}

const NOT_TEXT = /^(button|checkbox|radio|range|color|file|submit|reset|image|hidden)$/i;
function isTextField(el) {
  if (!el || el === body) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
  return el.tagName === "INPUT" && !NOT_TEXT.test(el.type || "text");
}

if (bar) {
  /* 1. A text field, text area or select has focus: gone the moment
        someone taps the text, the search box or a form, before the
        keyboard starts to rise. */
  const syncFocus = () => setHidden("focus", isTextField(doc.activeElement));
  doc.addEventListener("focusin", syncFocus);
  doc.addEventListener("focusout", () => setTimeout(syncFocus, 0));
  syncFocus();

  /* 2. The visual viewport is under 80% of the window while not zoomed
        in: a keyboard opened any other way. */
  const vv = window.visualViewport;
  if (vv) {
    const syncViewport = () => setHidden("keyboard", Math.abs((vv.scale || 1) - 1) < 0.05 && vv.height < window.innerHeight * 0.8);
    vv.addEventListener("resize", syncViewport);
    syncViewport();
  }

  /* 3. A run is in progress, paused or not. 4. The tap-to-type keyboard
        is on. */
  const syncBody = () => {
    setHidden("running", body.hasAttribute("data-running"));
    setHidden("vkbd", body.classList.contains("has-vkbd"));
  };
  new MutationObserver(syncBody).observe(body, { attributes: true, attributeFilter: ["data-running", "class"] });
  syncBody();

  /* 5. A dialog or sheet is open (it covers the bar anyway). */
  const syncDialogs = () => setHidden("dialog", !!doc.querySelector("dialog[open]"));
  new MutationObserver(syncDialogs).observe(body, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
  syncDialogs();
  /* 6. Printing: navigation.css. */

  /* Pressing the current tab again goes to the top of its own page, or
     to its main page from deeper in the section. */
  bar.addEventListener("click", (e) => {
    const tab = e.target.closest("a.tab-bar__tab");
    if (!tab || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (pageKey(tab.getAttribute("href"), location.href) !== location.pathname + location.search) return;
    e.preventDefault();
    window.scrollTo({ top: 0, behavior: reduceMotion() ? "auto" : "smooth" });
  });
}

/* ---------------------------------------------------------------- *
 * The header while a test runs                                       *
 * ---------------------------------------------------------------- */
/* The header stays where it is, at every width (the owner's request of
   1 November 2026): it used to fade on a computer and scroll away on a
   phone as a run began, and the page moved with it. On a computer the
   test bar, which is in the page, still steps aside while a run goes;
   a mouse move marks the header awake, which brings the bar back until
   the next key (test-bar.css). */
if (header) {
  doc.addEventListener("mousemove", () => {
    if (body.hasAttribute("data-running") && !header.hasAttribute("data-awake")) header.setAttribute("data-awake", "");
  }, { passive: true });
  doc.addEventListener("keydown", (e) => {
    if (header.hasAttribute("data-awake") && body.hasAttribute("data-running") && !header.contains(e.target)) header.removeAttribute("data-awake");
  }, true);
  new MutationObserver(() => { if (!body.hasAttribute("data-running")) header.removeAttribute("data-awake"); })
    .observe(body, { attributes: true, attributeFilter: ["data-running"] });
}
