/* Site bootstrap — runs on every page. Handles theme toggle, hamburger
   nav, profile init, and back-to-top button. */

import { migrate } from "./storage.js";
import { getActive, updateActive } from "./profiles.js";
import { Analytics } from "./analytics.js";
import { wireShareButtons } from "./share/share.js";
import "./megamenu.js";
import "./shortcuts.js";
import "./prefetch.js";
import "./info-modal.js";
import "./search.js";
import "./pwa.js";
import "./debug-overlay.js";
import { applyLook } from "./look.js";
import { paintCustomTheme, liftCustomTheme, isCustomThemeChoice } from "./util/custom-theme.js";
/* For the level on the menu's profile card. Pure and a few lines long;
   the XP itself is read straight from storage like the rest of that
   card. */
import { levelFor } from "./engine/xp.js";

/* A migration that cannot finish (a full disk, mostly) throws rather
   than advance the version marker past work it did not do, so the next
   page load tries again. The page still has to boot. */
try { migrate(); } catch (e) { console.warn("[storage] migration did not complete:", e); }
const _profile = getActive(); // ensure default profile exists

/* Optional accounts. The tag is only in builds that were given an API
   origin, so without it nothing is imported and nothing is requested.
   Not awaited: sign-in state must never hold up the page. With the tag
   present, an anonymous visitor still makes no request -- see promise 1
   at the top of account.js. */
if (document.querySelector('meta[name="gt-api"]')) {
  import("./account.js").then((m) => m.bootAccount()).catch(() => {});
}

/* Share buttons, every page. The listener is delegated from the
   document, so a button rendered later (the results card is built when
   a run finishes) is wired without anyone remembering to call this
   again. Contract: any <button type="button" data-share ...> opens the
   sheet. See assets/js/share/share.js. */
wireShareButtons();

/* Site-wide analytics. Umami auto-records pageviews; these add
   GuerillaType layer events (LCP buckets, uncaught errors,
   external-link clicks, PWA install). */
(function siteAnalytics() {
  const slug = document.body.dataset.page || "unknown";
  try {
    if ("PerformanceObserver" in window) {
      const po = new PerformanceObserver((list) => {
        const entries = list.getEntries();
        const last = entries[entries.length - 1];
        if (!last) return;
        const ms = Math.round(last.renderTime || last.loadTime || last.startTime || 0);
        if (!ms) return;
        const bucket = ms < 1500 ? "good" : ms < 2500 ? "needs_improvement" : "poor";
        Analytics.perfTiming({ metric: "LCP", ms, bucket, page: slug });
        po.disconnect();
      });
      po.observe({ type: "largest-contentful-paint", buffered: true });
    }
  } catch {}
  window.addEventListener("error", (e) => {
    try { Analytics.jsError({ msg: String(e.message || "").slice(0, 200), page: slug }); } catch {}
  });
  window.addEventListener("unhandledrejection", (e) => {
    try {
      const r = (e.reason && (e.reason.message || String(e.reason))) || "promise";
      Analytics.jsError({ msg: String(r).slice(0, 200), page: slug, kind: "promise" });
    } catch {}
  });
  document.addEventListener("click", (e) => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    try {
      const href = a.getAttribute("href") || "";
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;
      const u = new URL(href, location.href);
      if (u.origin !== location.origin) {
        Analytics.externalLinkClicked({ host: u.hostname, page: slug });
      }
    } catch {}
  });
  window.addEventListener("appinstalled", () => Analytics.pwaInstalled({ page: slug }));
})();

// ── Apply user preferences that affect global CSS ────────────────
// data-whitespace drives the typing-surface space marker; data-cursor
// is reserved for future per-profile cursor styles.
(function applyPreferences() {
  const prefs = (_profile && _profile.preferences) || {};
  const root = document.documentElement;
  if (prefs.whitespaceMark) root.setAttribute("data-whitespace", prefs.whitespaceMark);
  if (prefs.cursorStyle) root.setAttribute("data-cursor", prefs.cursorStyle);
  /* Typing font, local font, font size and line width: look.js
     turns them into CSS variables on <html> and fetches the one
     webfont the person chose. */
  applyLook(prefs);
  // Theme preset: only override the no-flash script's choice if the
  // user explicitly picked one.
  if (prefs.themePreset) {
    root.setAttribute("data-theme", prefs.themePreset);
    /* The no-flash script in base.njk can only read localStorage. A
       preset that arrived another way (sync from another device, an
       import) is copied there, so the next page paints in it from the
       first frame instead of flashing the old theme first. */
    try { if (localStorage.getItem("tt:theme") !== prefs.themePreset) localStorage.setItem("tt:theme", prefs.themePreset); } catch {}
  }
  /* A theme built on /settings/ is stored as preferences.theme =
     "custom:<id>", with its tokens in preferences.customThemes[].
     Nothing ever read that back: theme-builder.js sets the tokens as
     inline style on the <html> of the page you are standing on, so a
     saved custom theme applied on the settings page and then vanished
     on the next navigation. Re-apply it here, on every page, alongside
     the preset above.

     Values are restricted to hex colours. The builder's inputs are
     <input type="color"> and can produce nothing else, but a theme can
     also arrive through Import from pasted JSON, and a CSS value is
     allowed to contain url() -- which would fetch. The site already
     loads fonts, analytics and the import parsers from known third
     parties; what it must not do is let a pasted string add an unknown
     one, which is a request the user never agreed to and cannot see. */
  const customId = typeof prefs.theme === "string" && prefs.theme.indexOf("custom:") === 0
    ? prefs.theme.slice(7)
    : null;
  if (customId && Array.isArray(prefs.customThemes)) {
    const saved = prefs.customThemes.find((t) => t && t.id === customId);
    paintCustomTheme((saved && saved.tokens) || null);
  }
  if (prefs.keyboardFingerColors) root.setAttribute("data-finger-colors", "true");
})();

// ── Header height var ────────────────────────────────────────────
// The megamenu panel uses position:fixed and anchors itself just below
// the sticky header. Header height varies with font-load + viewport, so
// measure it and expose as --header-h.
function syncHeaderHeight() {
  const h = document.querySelector(".site-header");
  if (h) document.documentElement.style.setProperty("--header-h", h.offsetHeight + "px");
}
syncHeaderHeight();
window.addEventListener("load", syncHeaderHeight);
window.addEventListener("resize", syncHeaderHeight);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

// Surface the daily streak in the header chip when ≥ 1.
(function showStreak() {
  const chip = document.getElementById("streak-chip");
  if (!chip) return;
  const days = (_profile && _profile.lifetime && _profile.lifetime.streakDays) || 0;
  if (days < 1) return;
  const num = chip.querySelector("[data-streak='num']");
  if (num) num.textContent = String(days);
  chip.hidden = false;
})();

// ── Settings modal pref bridge ───────────────────────────────────
// When the embedded /settings/ iframe broadcasts a preference change,
// apply it to the parent document live. This keeps font/theme picks
// visible behind the open modal so the user gets a real-time preview.
window.addEventListener("message", (e) => {
  if (e.origin !== location.origin) return;
  const data = e.data || {};
  if (data.type !== "tt:pref") return;
  const root = document.documentElement;
  if (data.name === "typingFont") {
    window.applyTypingFont(data.value || "jetbrains-mono", "");
  } else if (data.name === "themePreset") {
    if (data.value) root.setAttribute("data-theme", data.value);
    else root.removeAttribute("data-theme");
  }
});

// ── Settings modal -- removed ──────────────────────────────────
// The site no longer overlays an iframe modal for /settings/. Click
// handlers fall through to native navigation. closeSettingsModal is
// kept as a no-op so any inline onclick referencing it does not throw.
window.closeSettingsModal = function () {};
window.openSettingsModal = function (e) {
  // The "modal" is now just a normal navigation. The earlier iframe
  // approach was unreliable across browsers (X-Frame-Options, sandbox
  // quirks, mobile soft-keyboard sizing, broken-image fallbacks) and
  // the trade-off was not worth keeping. The full-page /settings/
  // route renders identically -- the user just clicks back to return.
  // Returning true lets the click event continue to the native href
  // navigation; the inline onclick wrappers stay non-breaking.
  return true;
};

// ── Theme toggle + picker ────────────────────────────────────────
// Plain toggle kept for the settings page and any inline onclick
// callers that still call window.toggleTheme. Flips light <-> dark.
window.toggleTheme = function () {
  const root = document.documentElement;
  const cur = root.getAttribute("data-theme") || "light";
  const next = cur === "dark" ? "light" : "dark";
  window.setTheme(next);
};

// Apply a named theme and persist it.
window.setTheme = function (theme) {
  if (!theme) return;
  const root = document.documentElement;
  root.setAttribute("data-theme", theme);
  try { localStorage.setItem("tt:theme", theme); } catch {}
  /* Choosing a theme is choosing it over a theme built on /settings/,
     whose inline tokens would otherwise cover it (see custom-theme.js). */
  liftCustomTheme();
  /* A preset saved in Settings is re-applied on every page load, so a
     theme picked from the header (sixty of them since M7a) lasted one
     page. When a preset is set, the header choice replaces it; a built
     theme is dropped from the choice, or the next page paints it back. */
  try {
    const p = getActive();
    const prefs = p && p.preferences;
    const stalePreset = !!(prefs && prefs.themePreset && prefs.themePreset !== theme);
    if (stalePreset || isCustomThemeChoice(prefs)) {
      updateActive((q) => {
        q.preferences = q.preferences || {};
        if (q.preferences.themePreset) q.preferences.themePreset = theme;
        if (isCustomThemeChoice(q.preferences)) q.preferences.theme = null;
        return q;
      });
    }
  } catch {}
  syncBrandMarkTheme();
  syncThemePickerActive();
};

function syncThemePickerActive() {
  const cur = document.documentElement.getAttribute("data-theme") || "light";
  document.querySelectorAll(".theme-picker__item[data-theme-set]").forEach((el) => {
    el.setAttribute("aria-checked", el.dataset.themeSet === cur ? "true" : "false");
  });
}

window.toggleThemePicker = function (event) {
  if (event) { event.preventDefault(); event.stopPropagation(); }
  const btn = document.getElementById("theme-toggle");
  const menu = document.getElementById("theme-picker-menu");
  if (!btn || !menu) return;
  const isOpen = btn.getAttribute("aria-expanded") === "true";
  if (isOpen) {
    btn.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  } else {
    syncThemePickerActive();
    btn.setAttribute("aria-expanded", "true");
    menu.hidden = false;
  }
};

// Delegate clicks on any theme-picker item to setTheme + close.
document.addEventListener("click", (e) => {
  const item = e.target.closest && e.target.closest(".theme-picker__item[data-theme-set]");
  if (item) {
    e.preventDefault();
    window.setTheme(item.dataset.themeSet);
    const btn = document.getElementById("theme-toggle");
    const menu = document.getElementById("theme-picker-menu");
    if (btn && menu) { btn.setAttribute("aria-expanded", "false"); menu.hidden = true; }
    return;
  }
  // Click outside the picker closes the menu.
  const picker = document.getElementById("theme-picker");
  const menu = document.getElementById("theme-picker-menu");
  const btn = document.getElementById("theme-toggle");
  if (picker && menu && btn && !menu.hidden && !picker.contains(e.target)) {
    btn.setAttribute("aria-expanded", "false");
    menu.hidden = true;
  }
});

// Esc closes the picker.
document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  const menu = document.getElementById("theme-picker-menu");
  const btn = document.getElementById("theme-toggle");
  if (menu && btn && !menu.hidden) {
    btn.setAttribute("aria-expanded", "false");
    menu.hidden = true;
    btn.focus();
  }
});

// Tabbing out of the picker closes it, as Escape and a click outside
// do. Focus that leaves the window (relatedTarget null) is not a choice
// to close it, and neither is focus moving between its own controls.
document.addEventListener("focusout", (e) => {
  const picker = document.getElementById("theme-picker");
  const menu = document.getElementById("theme-picker-menu");
  const btn = document.getElementById("theme-toggle");
  if (!picker || !menu || !btn || menu.hidden || !picker.contains(e.target)) return;
  const next = e.relatedTarget;
  if (!next || picker.contains(next)) return;
  btn.setAttribute("aria-expanded", "false");
  menu.hidden = true;
});

// Initialize the radio state on first paint so the active theme
// shows its checkmark when the menu opens.
syncThemePickerActive();

// ── Brand mark theme swap ────────────────────────────────────────
// The header + footer brand <img> elements have data-brand-mark.
// Each theme has either a dark or light background; the gorilla
// figure needs the opposite to stay readable. Done by JS (rather
// than CSS background-image) so the icon shows reliably even if
// the cache served a stale stylesheet.
//
// Themes whose `--bg-0` is a light color. Every other registered
// theme has a dark background. Keep this list in sync with the
// presets in tokens.css.
/* Whether the paper is light is no longer a hand-kept list: every
   theme block generated from src/_data/themes.js declares
   color-scheme, so the computed value answers for all sixty. A style
   read, not a layout read. */
function syncBrandMarkTheme() {
  const isLightBg = getComputedStyle(document.documentElement).colorScheme !== "dark";
  // The "dark" PNG is the dark gorilla figure (for light backgrounds).
  // The "-light" PNG is the light gorilla figure (for dark backgrounds).
  // 96 px files drawn by scripts/gen-favicons.mjs for a 40 px logo.
  const dark = "/assets/img/brand-mark-96.png";
  const light = "/assets/img/brand-mark-96-light.png";
  const target = isLightBg ? dark : light;
  document.querySelectorAll("[data-brand-mark]").forEach((img) => {
    if (img.getAttribute("src") !== target) img.setAttribute("src", target);
  });
}
syncBrandMarkTheme();
new MutationObserver(syncBrandMarkTheme).observe(document.documentElement, {
  attributes: true, attributeFilter: ["data-theme"],
});

// ── Fullscreen toggle ────────────────────────────────────────────
// Uses the standard Fullscreen API. The button's icons swap via the
// fullscreenchange event so the indicator stays accurate even when
// the user exits via Esc or F11. Fails silently when the API is
// unavailable (some embedded browsers / iframes).
//
// Browsers exit fullscreen on every cross-document navigation, so we
// persist the user's intent in sessionStorage. On the next page load
// the first user interaction (click, key, touch) re-enters fullscreen
// -- we can't do it automatically since requestFullscreen requires a
// fresh user gesture. The flag is cleared whenever the user exits
// fullscreen on purpose (button click or Esc).
const FS_INTENT_KEY = "tt:fullscreen-intent";
function fsIsActive() {
  return !!(document.fullscreenElement || document.webkitFullscreenElement || document.mozFullScreenElement);
}
function fsRequest(root) {
  const fn = root.requestFullscreen || root.webkitRequestFullscreen || root.mozRequestFullScreen;
  if (!fn) return Promise.reject(new Error("no-api"));
  try {
    const p = fn.call(root);
    return (p && typeof p.then === "function") ? p : Promise.resolve();
  } catch (e) { return Promise.reject(e); }
}
function fsExit() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen || document.mozCancelFullScreen;
  if (fn) try { fn.call(document); } catch {}
}
window.toggleFullscreen = function () {
  if (fsIsActive()) {
    try { sessionStorage.removeItem(FS_INTENT_KEY); } catch {}
    fsExit();
  } else {
    try { sessionStorage.setItem(FS_INTENT_KEY, "1"); } catch {}
    fsRequest(document.documentElement).catch(() => {
      try { sessionStorage.removeItem(FS_INTENT_KEY); } catch {}
    });
  }
};
function syncFullscreenIcon() {
  const btn = document.getElementById("header-fullscreen");
  if (!btn) return;
  const isFs = fsIsActive();
  btn.setAttribute("aria-label", isFs ? "Exit fullscreen" : "Toggle fullscreen");
  btn.setAttribute("title", isFs ? "Exit fullscreen" : "Fullscreen (F11 also works)");
}
function onFullscreenChange() {
  // Same-page exit (Esc, F11, programmatic exit) -- clear the intent
  // flag. Cross-document navigation exits don't fire this event on
  // the current document, so the flag survives the page transition
  // for the restore step below to pick up.
  if (!fsIsActive()) {
    try { sessionStorage.removeItem(FS_INTENT_KEY); } catch {}
  }
  syncFullscreenIcon();
}
document.addEventListener("fullscreenchange", onFullscreenChange);
document.addEventListener("webkitfullscreenchange", onFullscreenChange);

// Restore fullscreen on the next user interaction if the previous
// page had it active. Safe to call multiple times -- the listeners
// are one-shot.
(function restoreFullscreenIntent() {
  let want = false;
  try { want = sessionStorage.getItem(FS_INTENT_KEY) === "1"; } catch {}
  if (!want || fsIsActive()) return;
  function attempt(e) {
    // Don't grab fullscreen on Esc -- user is trying to escape.
    if (e && e.type === "keydown" && e.key === "Escape") { cleanup(); return; }
    cleanup();
    fsRequest(document.documentElement).catch(() => {
      try { sessionStorage.removeItem(FS_INTENT_KEY); } catch {}
    });
  }
  function cleanup() {
    window.removeEventListener("pointerdown", attempt, true);
    window.removeEventListener("keydown", attempt, true);
    window.removeEventListener("touchstart", attempt, true);
  }
  window.addEventListener("pointerdown", attempt, true);
  window.addEventListener("keydown", attempt, true);
  window.addEventListener("touchstart", attempt, true);
})();

// ── Hamburger panel ──────────────────────────────────────────────
const panel = document.getElementById("hamburger-panel");
const scrim = document.getElementById("nav-panel-scrim");
const ham = document.getElementById("hamburger-btn");

/* Paint the per-group item count once on mount so users can see at a
   glance how big each section is. Skipped when no panel is mounted. */
if (panel) {
  panel.querySelectorAll(".nav-panel__group").forEach((g) => {
    const count = g.querySelectorAll(".nav-panel__item").length;
    const slot = g.querySelector("[data-count]");
    if (slot) slot.textContent = count > 0 ? count : "";
  });
}

/* Profile card -- show streak / sessions / best-wpm if the user has any
   data. Reads localStorage directly to avoid loading the full profiles
   module here; the schema is stable enough to inspect inline. */
/* The inbox's unread count (M9): on the menu button, on a line at the
   top of the menu, and beside the Inbox link under Site. The
   announcements' times are in the page (data-inbox-dates, written by
   the build from src/_data/announcements.js) and the read mark is
   profile.inboxReadAt, so this is a comparison of strings in the
   browser and nothing else: no request, signed in or not.

   Read straight from storage, like the profile card below, rather than
   through profiles.js: this runs on every page, and reading must not
   create a profile for a visitor who has never typed. The comparison is
   engine/social.js unreadCount, written out here so every page does not
   fetch that module for three lines. Repainted whenever the profile is
   saved, which is how opening /inbox/ clears the count on the page it
   is opened on. */
function paintInboxCount() {
  const line = document.querySelector("[data-inbox-line]");
  if (!line) return;
  const dates = (line.getAttribute("data-inbox-dates") || "").split(" ").filter(Boolean);
  /* An announcement older than the profile was never news to its
     owner: a first visit does not open with an unread badge for the
     welcome note. With no profile at all yet, nothing is unread. */
  let readAt = new Date().toISOString();
  try {
    const ps = JSON.parse(localStorage.getItem("tt:profiles") || "null");
    let activeId = null;
    try { activeId = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    const p = Array.isArray(ps) ? (ps.find((x) => x && x.id === activeId) || ps[0]) : null;
    if (p) {
      const read = typeof p.inboxReadAt === "string" ? p.inboxReadAt : "";
      const born = typeof p.createdAt === "string" ? p.createdAt : "";
      readAt = read > born ? read : born;
    }
  } catch { /* unreadable storage: nothing is shown as unread */ }
  const n = dates.filter((d) => d > readAt).length;
  const text = n ? `${n} new` : "";
  line.hidden = !n;
  document.querySelectorAll("[data-inbox-count]").forEach((el) => { el.textContent = text; el.hidden = !n; });
  const dot = document.querySelector("[data-inbox-dot]");
  if (dot) { dot.textContent = n > 9 ? "9+" : n ? String(n) : ""; dot.hidden = !n; }
  const ham = document.getElementById("hamburger-btn");
  if (ham) ham.setAttribute("aria-label", n ? `Open menu (${n} unread ${n === 1 ? "announcement" : "announcements"})` : "Open menu");
}
paintInboxCount();
window.addEventListener("gt:profiles-saved", paintInboxCount);

function paintNavProfileCard() {
  const card = document.getElementById("nav-panel-profile");
  if (!card) return;
  let lt;
  try {
    const raw = localStorage.getItem("tt:profiles");
    if (!raw) return;
    const ps = JSON.parse(raw);
    if (!Array.isArray(ps) || !ps.length) return;
    // tt:active-profile holds a JSON-quoted id (storage.js write()). The
    // old read of a nonexistent "tt:active" key meant this card always
    // showed the FIRST profile, whichever one was active.
    let activeId = null;
    try { activeId = JSON.parse(localStorage.getItem("tt:active-profile")); } catch {}
    if (typeof activeId !== "string" || !activeId) activeId = ps[0] && ps[0].id;
    const p = ps.find((x) => x && x.id === activeId) || ps[0];
    lt = p && p.lifetime;
  } catch { return; }
  if (!lt || (lt.sessions || 0) === 0) return;
  card.hidden = false;
  const set = (k, v) => {
    const el = card.querySelector(`[data-pf="${k}"]`);
    if (el) el.textContent = v;
  };
  set("streak", `${lt.streakDays || 0}`);
  set("sessions", lt.sessions || 0);
  set("bestWpm", Math.round(lt.bestWpm || 0));
  /* Level and XP, under the three numbers. Left hidden until the
     profile has earned some, so a profile from before XP existed does
     not open the menu on "Level 1, 0 XP" as if it had done nothing. */
  const xp = Number(lt.xp) || 0;
  const xpRow = card.querySelector('[data-pf="xp"]');
  if (xpRow && xp > 0) {
    const { level, into, needed } = levelFor(xp);
    set("level", `Level ${level.toLocaleString()}`);
    set("xpTotal", `${Math.round(xp).toLocaleString()} XP`);
    const fill = card.querySelector('[data-pf="xpFill"]');
    if (fill) fill.style.width = `${Math.min(100, (into / needed) * 100).toFixed(1)}%`;
    xpRow.title = `${into.toLocaleString()} of ${needed.toLocaleString()} XP to level ${(level + 1).toLocaleString()}`;
    xpRow.hidden = false;
  }
}

/* Live filter -- typing in the search box hides items that don't match
   and auto-expands any section with surviving children. Empty input
   restores everything (and re-collapses the auto-expanded sections). */
function wireNavSearch() {
  const input = document.getElementById("nav-panel-search");
  if (!panel || !input) return;
  const groups = Array.from(panel.querySelectorAll(".nav-panel__group"));
  const empty = document.getElementById("nav-panel-empty");
  const memoOpen = new Map(); // remember pre-search state
  input.addEventListener("input", () => {
    const q = input.value.trim().toLowerCase();
    if (!q) {
      // Restore each section's pre-search open state. The section itself
      // is shown again too: a filter that matched nothing in it hid it,
      // and clearing the box used to leave it hidden until a reload.
      groups.forEach((g) => {
        g.hidden = false;
        if (memoOpen.has(g)) g.open = memoOpen.get(g);
        g.querySelectorAll(".nav-panel__item").forEach((li) => { li.hidden = false; });
      });
      memoOpen.clear();
      if (empty) empty.textContent = "";
      return;
    }
    if (!memoOpen.size) groups.forEach((g) => memoOpen.set(g, g.open));
    groups.forEach((g) => {
      let anyVisible = false;
      g.querySelectorAll(".nav-panel__item").forEach((li) => {
        const hay = (li.dataset.haystack || "") + " " + (li.textContent || "").toLowerCase();
        const hit = hay.includes(q);
        li.hidden = !hit;
        if (hit) anyVisible = true;
      });
      g.open = anyVisible;
      g.hidden = !anyVisible;
    });
    if (empty) {
      const none = groups.every((g) => g.hidden);
      empty.textContent = none ? `Nothing in this menu matches "${input.value.trim()}". The search page looks through every page, book and quote.` : "";
      if (none && !empty.querySelector("a")) {
        const a = document.createElement("a");
        a.href = `/search/?q=${encodeURIComponent(input.value.trim())}`;
        a.textContent = "Search the whole site";
        empty.append(" ", a);
      }
    }
  });
}

/* Focus trap -- once the panel is open, Tab cycles within the panel's
   focusable elements. Esc still closes (handled below). */
function trapFocus(e) {
  if (e.key !== "Tab" || !panel || panel.dataset.open !== "true") return;
  const focusables = panel.querySelectorAll(
    "a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex]:not([tabindex='-1'])"
  );
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  if (e.shiftKey && document.activeElement === first) {
    e.preventDefault();
    last.focus();
  } else if (!e.shiftKey && document.activeElement === last) {
    e.preventDefault();
    first.focus();
  }
}

window.openNavPanel = function () {
  if (!panel) return;
  panel.dataset.open = "true";
  panel.setAttribute("aria-hidden", "false");
  panel.inert = false;
  if (ham) ham.setAttribute("aria-expanded", "true");
  if (scrim) scrim.hidden = false;
  document.body.style.overflow = "hidden";
  paintNavProfileCard();
  // Place focus on the search field so keyboard users can immediately
  // start filtering. Falls back to the first focusable.
  // Mobile: skip the search-field focus. iOS Safari + Chrome Android
  // zoom into the page whenever a soft-keyboard rises -- focusing the
  // input on open caused the panel to feel like it was zooming itself
  // in. Touch users can tap the search field if they want to filter;
  // not auto-raising the keyboard is the lesser evil.
  const isMobile =
    typeof window.matchMedia === "function" &&
    (window.matchMedia("(max-width: 767px)").matches ||
     window.matchMedia("(hover: none) and (pointer: coarse)").matches);
  const search = document.getElementById("nav-panel-search");
  if (!isMobile && search) {
    search.focus();
  } else {
    const first = panel.querySelector("a, button");
    if (first) first.focus({ preventScroll: true });
  }
};
window.closeNavPanel = function () {
  if (!panel) return;
  panel.dataset.open = "false";
  panel.setAttribute("aria-hidden", "true");
  /* Closed means out of reach: hidden from screen readers AND out of
     the Tab order. */
  panel.inert = true;
  if (ham) ham.setAttribute("aria-expanded", "false");
  if (scrim) scrim.hidden = true;
  document.body.style.overflow = "";
  // Reset the search field on close so the next open starts clean.
  const search = document.getElementById("nav-panel-search");
  if (search && search.value) {
    search.value = "";
    search.dispatchEvent(new Event("input", { bubbles: true }));
  }
  if (ham) ham.focus();
};
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && panel && panel.dataset.open === "true") window.closeNavPanel();
});
document.addEventListener("keydown", trapFocus);
wireNavSearch();
// Auto-close when an in-panel link is clicked so the user lands on
// their destination with the panel cleared.
if (panel) {
  panel.addEventListener("click", (e) => {
    const a = e.target.closest("a");
    if (a && a.href && !a.target) {
      // Same-tab link clicked -- panel will be hidden immediately so
      // the next page paints without the slide-in still on screen.
      window.closeNavPanel && window.closeNavPanel();
    }
  });
}
// Open the panel on Enter/Space when the hamburger button has focus —
// keyboard users tabbing through the header should be able to open the
// menu without a mouse click.
if (ham) {
  ham.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      window.openNavPanel && window.openNavPanel();
    }
  });
}

// ── Back to top ──────────────────────────────────────────────────
const back = document.getElementById("back-to-top");
if (back) {
  const sync = () => { back.hidden = window.scrollY < 600; };
  window.addEventListener("scroll", sync, { passive: true });
  sync();
}

// ── Page-specific boot via data-page on body ─────────────────────
// Each dynamic import URL carries the build's cssVersion as a query
// string so the service worker treats each new build as a fresh
// module URL and refetches instead of serving the previous build's
// cached copy. Without this the SW would happily keep serving last
// week's practice-boot.js while the user wonders why their freshly
// shipped fix never appeared.
const page = document.body.dataset.page;
const _v = window.__cssVersion ? "?v=" + window.__cssVersion : "";
const map = {
  practice: () => import("./pages/practice-boot.js" + _v),
  "practice-game": () => import("./pages/game-boot.js" + _v),
  "practice-race": () => import("./pages/race-boot.js" + _v),
  "practice-boss": () => import("./pages/boss-boot.js" + _v),
  "practice-snake": () => import("./pages/snake-boot.js" + _v),
  "practice-storm": () => import("./pages/storm-boot.js" + _v),
  "practice-story": () => import("./pages/story-boot.js" + _v),
  "practice-tetris": () => import("./pages/tetris-boot.js" + _v),
  "practice-hangman": () => import("./pages/hangman-boot.js" + _v),
  "practice-memory": () => import("./pages/memory-boot.js" + _v),
  "practice-bigrams": () => import("./pages/bigrams-boot.js" + _v),
  index: () => import("./pages/home-boot.js" + _v),
  home: () => import("./pages/home-boot.js" + _v),
  lessons: () => import("./pages/lessons-boot.js" + _v),
  challenges: () => import("./pages/challenges-boot.js" + _v),
  drills: () => import("./pages/drills-boot.js" + _v),
  custom: () => import("./pages/custom-boot.js" + _v),
  settings: () => import("./pages/settings-boot.js" + _v),
  stats: () => import("./pages/stats-boot.js" + _v),
  quotes: () => import("./pages/quotes-boot.js" + _v),
  contact: () => import("./pages/contact-boot.js" + _v),
  idioms: () => import("./pages/corpus-boot.js" + _v),
  parables: () => import("./pages/corpus-boot.js" + _v),
  poetry: () => import("./pages/corpus-boot.js" + _v),
  "share-result": () => import("./pages/share-boot.js" + _v),
  "public-profile": () => import("./pages/u-boot.js" + _v),
};
if (map[page]) map[page]().catch((err) => console.warn("[boot]", page, err));
