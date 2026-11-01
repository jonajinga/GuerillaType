/* Site bootstrap — runs on every page. Handles the light and dark
   switch, profile init, and the back-to-top button. The navigation's
   behavior is nav.js. */

import { migrate } from "./storage.js";
import { getActive, updateActive } from "./profiles.js";
import { Analytics } from "./analytics.js";
import { wireShareButtons } from "./share/share.js";
import "./nav.js";
import "./shortcuts.js";
import "./prefetch.js";
import "./info-modal.js";
import "./search.js";
import "./pwa.js";
import "./debug-overlay.js";
import { applyLook } from "./look.js";
import { paintCustomTheme, liftCustomTheme, isCustomThemeChoice } from "./util/custom-theme.js";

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
// Sticky toolbars and section panels sit just below the header, and
// links to a part of a page land below it. Its height varies with the
// width and the fonts, so measure it and expose it as --header-h.
function syncHeaderHeight() {
  const h = document.querySelector(".site-header");
  if (h) document.documentElement.style.setProperty("--header-h", h.offsetHeight + "px");
}
syncHeaderHeight();
window.addEventListener("load", syncHeaderHeight);
window.addEventListener("resize", syncHeaderHeight);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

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

// ── Light and dark ───────────────────────────────────────────────
/* The header's switch (from 768 px), the phone menu's "Dark theme" row,
   Alt+T and the Settings row all call this. It switches between the
   person's light theme and their dark theme, and never drops a chosen
   one (plans/navigation.md, section 5; design system phase 2, item 1):
   each side remembers the theme last used on it, a built theme
   included, so a reader on Nord who switches to light and back is on
   Nord again. The sixty themes are chosen in Settings (decision 8). */
const PAIR_KEY = "tt:theme-pair";
function readPair() {
  try {
    const v = JSON.parse(localStorage.getItem(PAIR_KEY) || "null");
    return v && typeof v === "object" && !Array.isArray(v) ? v : {};
  } catch { return {}; }
}
const modeNow = () => (getComputedStyle(document.documentElement).colorScheme === "dark" ? "dark" : "light");
window.toggleTheme = function () {
  const root = document.documentElement;
  const mode = modeNow();
  const other = mode === "dark" ? "light" : "dark";
  let prefs = null;
  try { const p = getActive(); prefs = p && p.preferences; } catch {}
  const pair = readPair();
  pair[mode] = { theme: root.getAttribute("data-theme") || mode, custom: isCustomThemeChoice(prefs) ? prefs.theme : null };
  const kept = pair[other];
  const want = kept && typeof kept.theme === "string" && kept.theme ? kept : { theme: other, custom: null };
  try { localStorage.setItem(PAIR_KEY, JSON.stringify(pair)); } catch {}
  window.setTheme(want.theme);
  /* A theme that no longer exists, or is not of the other kind, gives
     way to the plain Light or Dark. */
  if (modeNow() !== other) window.setTheme(other);
  else if (want.custom) {
    try {
      const id = String(want.custom).slice(7);
      const saved = ((getActive() || {}).preferences || {}).customThemes || [];
      const t = Array.isArray(saved) ? saved.find((x) => x && x.id === id) : null;
      if (t) {
        updateActive((q) => { q.preferences = q.preferences || {}; q.preferences.theme = want.custom; return q; });
        paintCustomTheme(t.tokens || null);
      }
    } catch {}
  }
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
     theme switched from the header lasted one page. When a preset is
     set, the new choice replaces it; a built theme is dropped from the
     choice, or the next page paints it back. */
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
};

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
  /* The home page is the typing test (plans/app.md, decision 13): the
     same partial as /practice/, booted by the same script. */
  index: () => import("./pages/practice-boot.js" + _v),
  home: () => import("./pages/practice-boot.js" + _v),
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
