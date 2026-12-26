/* The navigation's behavior (plans/navigation.md, sections 5 to 8).

   - The header's section panels: a button that shows a list of links
     (the disclosure pattern), opened by a click or a tap, never by
     hovering. Practice, Compete (with accounts), Library, Play and
     Learn sit in a row; your picture at the right opens a menu of its
     own (picture-menu.js, release 200). A section's panel is
     as wide as the window, under the header: its main places in large
     type, then its other groups side by side as columns, every link in
     view (the owner's decision of 22 November 2026, "navigation the
     Apple way"); You's hangs from its button. With a mouse, resting on
     a section's name opens its panel, as Apple's do (the owner, the
     same day: "Apple only requires hover to open header navlinks"):
     after 120 ms, at once when another section's panel is already
     open, and it closes 250 ms after the pointer leaves both the name
     and the panel. A click, a tap and the keys work as before, and You
     opens on a click only. Enter or Space toggles; Down
     opens and moves to the first link; Up, Down, Home and End move
     inside; Escape closes and returns focus to the button; Tab past the
     last link closes it.
   - The current section and page, corrected for the practice addresses
     whose query decides (nav-current.js), and the header's Settings
     button, current on /settings/ and while Settings is open over a
     page.
   - Next lesson, worked out once when the page is idle, from this
     browser's progress, storing nothing (decision 43).
   - The Sound switch, wherever one is: the Sound window of your
     picture's menu, and the run's own line (plans/quiet.md, N5).
   - The bottom bar and every rule for stepping aside (section 7). Its
     tabs are plain links to the section pages (decisions 5 and 6), so
     no tab opens a sheet.
   - The header while a test runs: from 768 px it fades with the test
     bar, by opacity alone, so nothing moves (release 80, H.3;
     components/test-bar.css); a mouse move marks it awake, which brings
     both back. On a phone it stays, holding the test's controls.
     body[data-running] is the one mark of a run in progress
     (util/run-state.js). */

import { reducedMotion } from "./util/motion.js";
import { sectionOf, pageKey, playAddress } from "./nav-current.js";
import { getActive } from "./profiles.js";
import { Analytics } from "./analytics.js";
import { soundIsOn, setSoundOn } from "./util/sound-switch.js";

const doc = document;
const body = doc.body;
const header = doc.getElementById("site-header");
const reduceMotion = () => reducedMotion();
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

/* A game's page is Play's by its address (nav-current.js). With accounts
   Play is no section: Compete stands in its place and holds the games
   (the owner, December 10, 2026), so where the page has no Play to mark,
   Compete is marked. */
const shown = (id) => (id === "play" && !doc.querySelector('.section-nav__item[data-section="play"], .tab-bar__tab[data-tab="play"]') ? "compete" : id);

function markCurrent() {
  const here = shown(sectionOf(location.pathname, location.search));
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
  doc.querySelectorAll(".tab-bar__tab[data-tab], .picture-menu [data-menu-section]").forEach((tab) => {
    if ((tab.dataset.tab || tab.dataset.menuSection) !== here) { tab.removeAttribute("aria-current"); return; }
    /* You's tab is a button that opens your menu and has no address:
       it is current on a page of yours, never the page itself. */
    const href = tab.getAttribute("href");
    tab.setAttribute("aria-current", href && pageKey(href, location.href) === key ? "page" : "true");
  });
  /* A link is the current page when it names this path and query, and
     the same #part or none: /stats/ is Stats, /stats/#mode-bests is
     Personal bests. */
  doc.querySelectorAll(".section-panel__link, .picture-menu a.pm-row:not([data-menu-section]), .site-footer__links a").forEach((a) => {
    let u;
    try { u = new URL(a.getAttribute("href"), location.href); } catch { return; }
    const same = u.pathname + u.search === key && u.hash === location.hash;
    if (same) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current");
  });
}
markCurrent();
window.addEventListener("hashchange", markCurrent);
/* The typing page went to another test in place (practice-boot.js). */
window.addEventListener("gt:test-in-place", markCurrent);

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
const linksOf = (item) => Array.from(panelOf(item).querySelectorAll(".section-panel__link"))
  .filter((a) => !a.closest("[hidden]") && !(a.closest("[data-group-only]") && !doc.documentElement.hasAttribute("data-in-group")));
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
   edge, moved left by as much as it would stick out on the right. A
   panel as wide as the window (a section's, navigation.css) has
   nothing to move. */
function place(panel) {
  panel.style.left = "";
  if (panel.classList.contains("section-panel--wide")) return;
  const r = panel.getBoundingClientRect();
  const over = r.right - (doc.documentElement.clientWidth - 8);
  if (over > 0) panel.style.left = `${-Math.min(over, Math.max(0, r.left - 8))}px`;
}

/* Moving from one menu to another only crossfades (release 188, the owner,
   November 28, 2026: every menu is one height, so nothing unrolls): the
   page says so for the moment it takes (navigation.css). */
let switchTimer = 0;
function openPanel(item) {
  const other = openItem();
  if (other && other !== item) {
    doc.documentElement.dataset.menuSwitch = "1";
    clearTimeout(switchTimer);
    switchTimer = setTimeout(() => { delete doc.documentElement.dataset.menuSwitch; }, 300);
    closePanel(other, false);
  }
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
  delete item.dataset.hover;
  panelOf(item).hidden = true;
  buttonOf(item).setAttribute("aria-expanded", "false");
  if (returnFocus) buttonOf(item).focus();
}
function closeAll() { items.forEach((it) => closePanel(it, false)); }
/* Your picture's menu, opened by "/" over an open panel (picture-menu.js). */
doc.addEventListener("gt:close-panels", closeAll);

items.forEach((item) => {
  const btn = buttonOf(item);
  const panel = panelOf(item);
  if (!btn || !panel) return;
  panel.addEventListener("scroll", () => syncScrollCues(panel), { passive: true });
  btn.addEventListener("click", () => {
    /* A click on a name whose panel the pointer opened keeps it open. */
    if (item.dataset.open === "true" && item.dataset.hover === "true") return;
    if (item.dataset.open === "true") closePanel(item, false);
    else openPanel(item);
  });
  hoverToOpen(item);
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
    else if ((e.key === "ArrowRight" || e.key === "ArrowLeft") && i >= 0 && !e.altKey && !e.ctrlKey && !e.metaKey) {
      /* Left and Right move between the columns, to the nearest link
         beside this one on its row (release 370). */
      const right = e.key === "ArrowRight", r = links[i].getBoundingClientRect();
      let best = Infinity;
      for (const x of links) {
        const q = x.getBoundingClientRect();
        if (x === links[i] || Math.min(q.bottom, r.bottom) - Math.max(q.top, r.top) <= 1) continue;
        if (right ? q.left < r.right - 1 : q.right > r.left + 1) continue;
        const far = right ? q.left - r.right : r.left - q.right;
        if (far < best) { best = far; next = x; }
      }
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
  /* A press on a link closes the panel, but not on Custom, which opens
     its number field in the panel (release 409, menu-custom.js). */
  panel.addEventListener("click", (e) => { const a = e.target.closest("a[href]"); if (a && !a.matches("a.mc-pick[data-custom]")) closePanel(item, false); });
});

/* Hover to open, for a mouse only ((hover: hover) and (pointer: fine)):
   a section of the header's row, not You. A panel the pointer opened
   is marked data-hover, and it is the only kind leaving closes; one
   opened by a click, a tap or a key stays until it is closed as before.
   The panel is inside its item, so the pointer on the panel is still
   on the item. */
const HOVER_OPEN_MS = 120;
const HOVER_CLOSE_MS = 250;
const mouseHere = window.matchMedia ? window.matchMedia("(hover: hover) and (pointer: fine)") : { matches: false };
let hoverOpenTimer = 0;
function hoverToOpen(item) {
  if (item.classList.contains("header-tool")) return;
  let closeTimer = 0;
  const byMouse = (e) => e.pointerType === "mouse" && mouseHere.matches && window.innerWidth >= 768;
  item.addEventListener("pointerenter", (e) => {
    if (!byMouse(e)) return;
    clearTimeout(closeTimer);
    clearTimeout(hoverOpenTimer);
    if (item.dataset.open === "true") return;
    const open = () => { openPanel(item); item.dataset.hover = "true"; };
    const other = openItem();
    if (other && other !== item && !other.classList.contains("header-tool")) { open(); return; }
    hoverOpenTimer = setTimeout(() => { if (item.matches(":hover") && item.dataset.open !== "true") open(); }, HOVER_OPEN_MS);
  });
  item.addEventListener("pointerleave", (e) => {
    if (!byMouse(e)) return;
    clearTimeout(hoverOpenTimer);
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (item.dataset.hover === "true" && !item.matches(":hover")) closePanel(item, false);
    }, HOVER_CLOSE_MS);
  });
}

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
  /* Custom's number field, open in a panel (release 409): Escape closes
     the field first, and its own handler does that (menu-custom.js). */
  if (e.target && e.target.closest && e.target.closest(".mc-custom")) return;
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
   page, where it is the first of the large places, as soon as this
   file runs, and in the header's Learn panel, which is closed until
   pressed, once the page is idle. The label sits alone on its line, so
   the change moves nothing below it. Once the page is idle, the link also goes to the first lesson
   not yet passed, in teaching order; the order is fetched only then.
   With every lesson passed the link goes. Nothing is stored. */
const NEXT_LESSON = "Next lesson";
function passedLessons() {
  let bests = {};
  try { const p = getActive(); bests = (p && p.lessonBests) || {}; } catch { return null; }
  return new Set(Object.keys(bests).filter((k) => /^\d+$/.test(k)).map(Number));
}
function nameNextLesson() {
  doc.querySelectorAll("[data-next-lesson]").forEach((a) => {
    /* In a menu and on an Everything page the label is a span of its
       own, beside the row's icon (menu-contents.njk, menu/everything.njk). */
    const t = a.querySelector(".mc-row__label, .section-panel__text") || a;
    if (t.textContent !== NEXT_LESSON) t.textContent = NEXT_LESSON;
  });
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
/* The menus' contents (December 10, 2026; partials/nav/menu-contents.njk).

   A ranked choice for a visitor who is not signed in starts the same
   test unranked: its address is changed here, at once, before anything
   can be pressed. html[data-signed-in] is set before the first paint
   (layouts/base.njk). Nothing waits on signing in. */
if (!doc.documentElement.hasAttribute("data-signed-in")) {
  doc.querySelectorAll("a[data-unranked-href]").forEach((a) => { a.setAttribute("href", a.dataset.unrankedHref); });
} else {
  /* Play: the kind this browser last typed rated (nav-current.js). */
  doc.querySelectorAll("a[data-play]").forEach((a) => { a.setAttribute("href", playAddress(true)); });
}
/* Custom in a menu (release 409): a press turns its row into a number
   field and a Start button, in place (menu-custom.js, fetched at the
   first press). A press with a modifier key, or with scripts off, is
   the plain link: the typing page with its length field ready. */
doc.addEventListener("click", (e) => {
  const chip = e.target && e.target.closest ? e.target.closest("a.mc-pick[data-custom]") : null;
  if (!chip || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  e.preventDefault();
  import("./menu-custom.js").then((m) => m.openCustom(chip)).catch(() => { location.assign(chip.href); });
});
/* Today's mission, the first step of Practice's menu: how many of its
   tasks are done, as "1/3", counted in this browser from the open
   profile as the Missions page counts them. The engine is fetched when
   the page is idle, and only where the menu is. */
async function sayMissionCount() {
  const spots = doc.querySelectorAll("[data-mission-count]");
  if (!spots.length) return;
  try {
    const { missionsNow } = await import("./engine/missions.js");
    const accounts = !!doc.querySelector('meta[name="gt-api"]') && doc.documentElement.hasAttribute("data-signed-in");
    const d = missionsNow(getActive(), new Date(), { accounts }).daily;
    const n = d.tasks.length, met = d.tasks.filter((t) => t.met).length;
    if (!n) return;
    spots.forEach((s) => {
      s.textContent = `${met}/${n}`;
      const said = doc.createElement("span");
      said.className = "visually-hidden";
      said.textContent = " tasks done";
      s.appendChild(said);
      s.hidden = false;
    });
  } catch {}
}
/* Today's picks, the first step of the Library's menu: how many of the
   day's set are typed, as "2/6" (plans/todays-picks.md, "Where it shows
   elsewhere"; today/marks.js), counted in this browser from the open
   profile, by the reader's own date. Fetched when the page is idle, and
   only where the menu is. */
async function sayTodayCount() {
  const spots = doc.querySelectorAll("[data-today-count]");
  if (!spots.length) return;
  try {
    const [marks, set] = await Promise.all([import("./today/marks.js"), import("./today/set.js")]);
    const n = marks.countOf(getActive(), set.dayKey(new Date()));
    spots.forEach((s) => {
      s.textContent = marks.countText(n);
      const said = doc.createElement("span");
      said.className = "visually-hidden";
      said.textContent = " picks typed";
      s.appendChild(said);
      s.hidden = false;
    });
  } catch {}
}
whenIdle(() => { workOutNextLesson(); sayMissionCount(); sayTodayCount(); });

/* ---------------------------------------------------------------- *
 * The stored profile                                                 *
 * ---------------------------------------------------------------- */
/* Read straight from storage, so a visit that has saved nothing reads
   nothing and creates nothing. The Sound switch below reads it. (The
   line beside Stats on You that it once fed went with every value on
   You's rows, the owner, December 20, 2026.) */
function storedProfile() {
  try {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "null");
    if (!Array.isArray(ps) || !ps.length) return null;
    let id = null;
    try { id = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    return ps.find((x) => x && x.id === id) || ps.find((x) => x && typeof x === "object") || null;
  } catch { return null; }
}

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
   Sound shows as Mute all sounds. Any control marked data-sound-switch is one: the
   Sound window's, and the run's own line's. It shows what the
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

/* The phone menu (plans/quiet.md, N4 and N5) went in release 200: your
   picture's menu holds what it held, at every width (picture-menu.js). */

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
  /* Your picture is the bar's last tab on a phone, so while the bar is
     away your picture is back in the header, in Search's place
     (navigation.css, html[data-bar-away]): during a run, with the
     tap-to-type keyboard on, and while a text field has focus, which in
     a narrow window with a mouse is the whole time on the typing page.
     Not while a dialog is open: it covers the header, and the control
     that opened it must still be there to take focus back. */
  if (hideReasons.size && !hideReasons.has("dialog")) doc.documentElement.dataset.barAway = "";
  else delete doc.documentElement.dataset.barAway;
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
  /* The site's own keys are up, and the box they type in raises no keyboard. */
  if (el.id === "tt-input" && el.readOnly) return false;
  if (el.isContentEditable) return true;
  if (el.tagName === "TEXTAREA" || el.tagName === "SELECT") return true;
  return el.tagName === "INPUT" && !NOT_TEXT.test(el.type || "text");
}

/* The keys go down and up (the owner, December 23, 2026: a delay in them
   "doesn't feel like a keyboard"). A key is down from the touch itself,
   not from :active, which a phone may show late, or not at all for a quick
   tap. It stays down DOWN_MS at the least, and comes up by the stylesheet.
   It lights with the touch as well, and the old key goes out: lit as it was
   let go, it showed late or not at all on a phone, which may draw nothing
   between the click and the new page. A key that opens a page stays lit
   until the page is there. Nothing here opens a page: the click does, as it always
   did, when the finger lifts. A finger that slides off the key, or a
   scroll, lets it up and opens nothing. A mouse that slides off lets it up
   too, but may come back and click, as on any button.
   One function for every row of keys: the phone's bar, and the header's
   buttons from 768 px, and the button that starts typing. `says` marks the
   row itself while a key of it is down or its page is on its way (the bar's
   lit key goes out). It returns how long the key that is down must still
   stay so. */
const DOWN_MS = 80, CLICK_MS = 400;
function wireKeys(row, keys, says = false) {
  let downKey = null, downAt = 0, upTimer = 0;
  const keyLeft = () => (downKey ? Math.max(0, DOWN_MS - (performance.now() - downAt)) : 0);
  const keyOf = (e) => (e.target.closest ? e.target.closest(keys) : null);
  let press = null, strayed = false, spoken = null, giveUp = 0;
  const up = () => { clearTimeout(upTimer); if (says) delete row.dataset.pressing; if (downKey) { delete downKey.dataset.down; downKey = null; } };
  const down = (key) => { up(); downKey = key; downAt = performance.now(); key.dataset.down = ""; if (says && key.tagName === "A") row.dataset.pressing = ""; };
  /* The click that follows a lifted finger may come late on a busy phone, so
     the key waits for it (CLICK_MS) and does not blink; the click itself
     lets it up. */
  const letGo = (wait = 20) => { clearTimeout(upTimer); upTimer = setTimeout(up, Math.max(wait, keyLeft())); };
  const off = (key, e) => { const r = key.getBoundingClientRect(), slack = 6; return e.clientX < r.left - slack || e.clientX > r.right + slack || e.clientY < r.top - slack || e.clientY > r.bottom + slack; };

  const moved = (e) => { if (press && e.pointerId === press.id && !strayed && off(press.key, e)) { strayed = e.pointerType !== "mouse"; up(); } };
  const ended = (e) => {
    if (!press || e.pointerId !== press.id) return;
    if (e.type === "pointercancel") up(); else if (!strayed) letGo(CLICK_MS);
    press = null;
    for (const t of ["pointermove", "pointerup", "pointercancel"]) window.removeEventListener(t, t === "pointermove" ? moved : ended);
  };
  row.addEventListener("pointerdown", (e) => {
    const key = keyOf(e);
    if (!key || !e.isPrimary || e.button !== 0) return;
    strayed = false;
    down(key);
    press = { key, id: e.pointerId };
    window.addEventListener("pointermove", moved, { passive: true });
    window.addEventListener("pointerup", ended, { passive: true });
    window.addEventListener("pointercancel", ended, { passive: true });
  }, { passive: true });

  /* The keyboard's own keys: Enter, and Space, which opens a tab as it
     opens You, since the bar is a row of keys. */
  row.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" && e.key !== " ") return;
    const key = keyOf(e);
    if (!key || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === " " && key.tagName === "A") e.preventDefault();
    if (!e.repeat) { strayed = false; spoken = key; down(key); }
  });
  row.addEventListener("keyup", (e) => {
    if (!spoken || (e.key !== "Enter" && e.key !== " ")) return;
    const key = spoken;
    spoken = null; letGo();
    if (e.key === " " && key.tagName === "A" && keyOf(e) === key) key.click();
  });
  row.addEventListener("focusout", () => { if (spoken) { spoken = null; letGo(); } });

  /* The click. One that no finger and no key came before, as a switch or a
     screen reader makes, shows the key going down too. */
  row.addEventListener("click", (e) => {
    const key = keyOf(e);
    if (!key) return;
    if (strayed && e.detail > 0) { strayed = false; e.preventDefault(); e.stopImmediatePropagation(); return; }
    if (!downKey) down(key);
    letGo();
  }, true);
  const arrived = () => { clearTimeout(giveUp); if (says) delete row.dataset.going; row.querySelectorAll("[data-going]").forEach((k) => delete k.dataset.going); };
  /* Asked last of all, so that a click another script has answered lights nothing. */
  window.addEventListener("click", (e) => {
    const key = keyOf(e);
    if (!key || !row.contains(key) || key.tagName !== "A" || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    arrived();
    if (says) row.dataset.going = ""; key.dataset.going = "";
    /* A page that never comes (the connection went) gives the key back. */
    giveUp = setTimeout(arrived, 12000);
  });
  /* Back to this page as it was left: the key it was left by comes up. */
  window.addEventListener("pageshow", (e) => { if (e.persisted) { arrived(); up(); } });
  return keyLeft;
}
if (header) wireKeys(header, ".section-nav__button, .header-search, .header-pic");
/* The button that starts typing, the results card's actions, choices side by
   side, the mode bar's, and a run's tools, on any page and in any sheet, now
   or drawn later (plans/keys.md). */
wireKeys(body, ".btn[data-start-key], .results__btn, .seg__opt, .tabs__btn, .kb-toggle__btn, .contrib-toggle__btn, .lines-switch > a, .mode-bar__opt, .test-bar__btn, .tt-live-end");

if (bar) {
  doc.documentElement.removeAttribute("data-foot-wait");
  const keyLeft = wireKeys(bar, ".tab-bar__tab", true);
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
    /* On the typing page it stands on those keys until a run begins
       (navigation.css). */
    setHidden("vkbd", body.classList.contains("has-vkbd") && !/^(home|practice)$/.test(body.dataset.page));
    syncFocus();
    /* 4a. A replay is open: its controls stand in the bar's place on a
           phone (release 565, live/replay-view.js). */
    setHidden("replay", body.classList.contains("has-replay-dock"));
  };
  new MutationObserver(syncBody).observe(body, { attributes: true, attributeFilter: ["data-running", "class"] });
  syncBody();

  /* 5. A dialog or sheet is open (it covers the bar anyway). You's key,
        which opened your menu, is seen to go down first (DOWN_MS). */
  let dialogTimer = 0;
  const syncDialogs = () => {
    clearTimeout(dialogTimer);
    const open = !!doc.querySelector("dialog[open]"), wait = open ? keyLeft() : 0;
    if (wait > 0) dialogTimer = setTimeout(syncDialogs, wait); else setHidden("dialog", open);
  };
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
   until the next key, as does focus inside either. Below 768 px it goes
   faint instead, and a press on it brings it back, the button pressed
   still working (pages/practice.css, "While you type"). */
if (header) {
  doc.addEventListener("mousemove", () => {
    if (body.hasAttribute("data-running") && !header.hasAttribute("data-awake")) header.setAttribute("data-awake", "");
  }, { passive: true });
  header.addEventListener("pointerdown", () => {
    if (body.hasAttribute("data-running") && !header.hasAttribute("data-awake")) header.setAttribute("data-awake", "");
  }, { passive: true });
  doc.addEventListener("keydown", (e) => {
    if (header.hasAttribute("data-awake") && body.hasAttribute("data-running") && !header.contains(e.target)) header.removeAttribute("data-awake");
  }, true);
  new MutationObserver(() => { if (!body.hasAttribute("data-running")) header.removeAttribute("data-awake"); })
    .observe(body, { attributes: true, attributeFilter: ["data-running"] });
}
