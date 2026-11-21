/* The navigation's behavior (plans/navigation.md, sections 5 to 8).

   - The header's five section panels: a button that shows a list of
     links (the disclosure pattern), opened by a click or a tap, never by
     hovering. Practice, Learn, Library and Play sit in a row; You is an
     icon button among the tools at the right, beside Search, and
     behaves the same. Enter or Space toggles; Down opens and moves to
     the first group; Escape closes and returns focus to the button; Tab
     past the last link closes it. Inside, the short lists of release
     112 (plans/menus.md, answer 5): a column of groups, each a button
     that shows its links beside the column when it is hovered, focused
     or pressed, the first group's when the panel opens. Up and Down
     move through the groups, or through a group's links; Right goes
     into a group's links and Left back to the group; Home and End go to
     the first and the last.
   - The current section and page, corrected for the practice addresses
     whose query decides (nav-current.js), and the header's Settings
     button, current on /settings/ and while Settings is open over a
     page.
   - Next lesson, worked out once when the page is idle, from this
     browser's progress, storing nothing (decision 43).
   - The line beside Stats (streak, level, best speed; decisions 12 and
     44).
   - The phone menu, a native modal dialog, and its two switches,
     Sound and Dark theme (plans/quiet.md, N4 and N5).
   - The bottom bar and every rule for stepping aside (section 7). Its
     tabs are plain links to the section pages (decisions 5 and 6), so
     no tab opens a sheet.
   - The header while a test runs: from 768 px it fades with the test
     bar, by opacity alone, so nothing moves (release 80, H.3;
     components/test-bar.css); a mouse move marks it awake, which brings
     both back. On a phone it stays, holding the test's controls.
     body[data-running] is the one mark of a run in progress
     (util/run-state.js). */

import { sectionOf, pageKey } from "./nav-current.js";
import { getActive } from "./profiles.js";
import { mainTrack } from "./engine/skill-summary.js";
import { currentStreak } from "./engine/public-summary.js";
import { Analytics } from "./analytics.js";
import { soundIsOn, setSoundOn } from "./util/sound-switch.js";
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
  /* A tab, and its section's row in the phone menu where the bar does
     not show: the page itself on its section's page, and current on
     every other page of the section. */
  doc.querySelectorAll(".tab-bar__tab[data-tab], .phone-menu [data-menu-section]").forEach((tab) => {
    if ((tab.dataset.tab || tab.dataset.menuSection) !== here) { tab.removeAttribute("aria-current"); return; }
    tab.setAttribute("aria-current", pageKey(tab.getAttribute("href"), location.href) === key ? "page" : "true");
  });
  /* A link is the current page when it names this path and query, and
     the same #part or none: /stats/ is Stats, /stats/#mode-bests is
     Personal bests. */
  doc.querySelectorAll(".section-panel__link, .phone-menu a.glist__row:not([data-menu-section]), .site-footer__links a").forEach((a) => {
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
/* A row only someone in a group sees (Group race, release 41e) is not
   one the arrow keys reach while it is not shown. */
const usable = (a) => !a.closest("[hidden]") && !(a.closest("[data-group-only]") && !doc.documentElement.hasAttribute("data-in-group"));
/* The groups' buttons (or a group of one link, which is that link), the
   links of each group, and the rows after You's groups. */
const headsOf = (item) => Array.from(panelOf(item).querySelectorAll("[data-panel-head]"));
const listOf = (head) => (head.getAttribute("aria-controls") ? doc.getElementById(head.getAttribute("aria-controls")) : null);
const linksIn = (box) => (box ? Array.from(box.querySelectorAll(".section-panel__link")).filter(usable) : []);
const toolsOf = (item) => linksIn(panelOf(item).querySelector(".section-panel__list--tools"));
const flatLinks = (item) => linksIn(panelOf(item).querySelector(".section-panel--flat .section-panel__groups") || (panelOf(item).classList.contains("section-panel--flat") ? panelOf(item).querySelector(".section-panel__groups") : null));
const openItem = () => items.find((it) => it.dataset.open === "true") || null;

/* Show one group's links, and hide the others'. A group of one link has
   none to show, and leaves the last group's in view. */
function showGroup(item, head) {
  const list = listOf(head);
  if (!list) return;
  headsOf(item).forEach((h) => {
    const l = listOf(h);
    if (!l) return;
    const on = h === head;
    h.setAttribute("aria-expanded", on ? "true" : "false");
    l.hidden = !on;
  });
}
const firstGroup = (item) => headsOf(item).find((h) => listOf(h)) || null;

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
  if (firstGroup(item)) showGroup(item, firstGroup(item));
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
      const first = headsOf(item)[0] || flatLinks(item)[0] || toolsOf(item)[0];
      if (first) first.focus();
    }
  });
  /* A group shows its links when it is focused, pressed, or hovered. A
     hover waits a moment, so a pointer on its way to the links does not
     open every group it crosses. */
  let hoverTimer = 0;
  headsOf(item).forEach((head) => {
    if (!listOf(head)) return;
    head.addEventListener("focus", () => showGroup(item, head));
    head.addEventListener("click", () => showGroup(item, head));
    head.addEventListener("mouseenter", () => { clearTimeout(hoverTimer); hoverTimer = setTimeout(() => showGroup(item, head), 90); });
    head.addEventListener("mouseleave", () => clearTimeout(hoverTimer));
  });
  panel.querySelectorAll("[data-panel-links]").forEach((l) => l.addEventListener("mouseenter", () => clearTimeout(hoverTimer)));
  panel.addEventListener("keydown", (e) => {
    const heads = headsOf(item);
    const tools = toolsOf(item);
    const flat = flatLinks(item);
    const at = doc.activeElement;
    const head = at && at.closest ? at.closest("[data-panel-head]") : null;
    const list = at && at.closest ? at.closest("[data-panel-links]") : null;
    const inTools = tools.includes(at);
    const move = (row, i) => {
      if (e.key === "ArrowDown") return row[Math.min(row.length - 1, i + 1)];
      if (e.key === "ArrowUp") return i <= 0 ? null : row[i - 1];
      if (e.key === "Home") return row[0];
      if (e.key === "End") return row[row.length - 1];
      return undefined;
    };
    let next;
    if (head) {
      const i = heads.indexOf(head);
      if (e.key === "ArrowRight") next = linksIn(listOf(head))[0];
      else if (e.key === "ArrowDown" && i === heads.length - 1) next = tools[0] || head;
      else {
        next = move(heads, i);
        if (next === null) next = btn;
      }
    } else if (list && flat.length === 0) {
      const links = linksIn(list);
      if (e.key === "ArrowLeft") next = heads.find((h) => listOf(h) === list);
      else next = move(links, links.indexOf(at)) || undefined;
    } else if (inTools) {
      const i = tools.indexOf(at);
      next = move(tools, i);
      if (next === null) next = heads[heads.length - 1] || btn;
    } else {
      const i = flat.indexOf(at);
      next = move(flat, i);
      if (next === null) next = btn;
      if (i < 0 && e.key === "ArrowDown") next = flat[0];
    }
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
/* The build points the link at the first lesson of the course, and names
   it Start lessons. A learner who has passed a lesson sees Next lesson
   instead (the owner's look-round of 15 November 2026): on the Learn
   page, where it is the filled button, as soon as this file runs, and
   in the header's Learn panel, which is closed until pressed, once the
   page is idle. The label sits alone on its line, on a full-width button
   and in a panel column at least 11rem wide, so the change moves
   nothing. Once the page is idle, the link also goes to the first lesson
   not yet passed, in teaching order; the order is fetched only then.
   With every lesson passed the link goes. Nothing is stored. */
const NEXT_LESSON = "Next lesson";
function passedLessons() {
  let bests = {};
  try { const p = getActive(); bests = (p && p.lessonBests) || {}; } catch { return null; }
  return new Set(Object.keys(bests).filter((k) => /^\d+$/.test(k)).map(Number));
}
function nameNextLesson() {
  doc.querySelectorAll("[data-next-lesson]").forEach((a) => { if (a.textContent !== NEXT_LESSON) a.textContent = NEXT_LESSON; });
}
if (doc.querySelector("main [data-next-lesson]")) {
  const passed = passedLessons();
  if (passed && passed.size) nameNextLesson();
}
async function workOutNextLesson() {
  const passed = passedLessons();
  if (!passed || !passed.size) return;
  nameNextLesson();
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
 * The line beside Stats                                              *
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

function paintProfileLines() { paintYouSummary(); }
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
 * The Sound switch                                                   *
 * ---------------------------------------------------------------- */
/* Every sound on or off with one press (plans/quiet.md, N5;
   util/sound-switch.js): the preference soundMuted, which Settings,
   Sound shows as Mute all sounds. Any control marked data-sound-switch is one: the phone
   menu's row, and the You panel's from 768 px. It shows what the
   profile holds, read straight from storage, and follows a change made
   anywhere: here, in Settings, in another tab. */
const soundSwitches = () => doc.querySelectorAll("[data-sound-switch]");
function syncSoundSwitch() {
  const p = storedProfile();
  const on = soundIsOn((p && p.preferences) || {});
  soundSwitches().forEach((el) => {
    if (el.type === "checkbox") el.checked = on;
    else el.setAttribute(el.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed", on ? "true" : "false");
  });
}
syncSoundSwitch();
window.addEventListener("gt:profiles-saved", syncSoundSwitch);
window.addEventListener("storage", (e) => { if (e.key === "tt:profiles" || e.key === "tt:active-profile") syncSoundSwitch(); });
doc.addEventListener("click", (e) => {
  const el = e.target.closest && e.target.closest("[data-sound-switch]");
  if (!el || el.type === "checkbox") return;
  const on = el.getAttribute(el.getAttribute("role") === "switch" ? "aria-checked" : "aria-pressed") !== "true";
  setSoundOn(on).then(syncSoundSwitch).catch(syncSoundSwitch);
});
doc.addEventListener("change", (e) => {
  const el = e.target;
  if (!el || el.type !== "checkbox" || !el.matches("[data-sound-switch]")) return;
  setSoundOn(el.checked).then(syncSoundSwitch).catch(syncSoundSwitch);
});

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
  /* Widened past a phone, where the Menu button is not shown: the menu
     goes with it. */
  const wide = window.matchMedia("(min-width: 768px)");
  wide.addEventListener("change", () => { if (wide.matches) closeMenu(); });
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

/* The bar's tabs opened sheets until the quiet redesign (decision 6),
   each behind a history entry of its own, { gtSheet }. A browser tab
   restored from then may still hold one. Nothing here reads it: Back
   from it returns to the same page, and no error follows. */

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

  /* Pressing the current tab goes to its section's page, as any link
     does, or to the top of that page when it is the page shown. */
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
   1 November 2026): it used to scroll away on a phone as a run began,
   and the page moved with it. From 768 px it fades with the test bar
   while a run goes (release 80, H.3 and H.4), by opacity alone, so
   nothing moves; a mouse move marks it awake, which brings both back
   until the next key, as does focus inside either (test-bar.css). */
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
