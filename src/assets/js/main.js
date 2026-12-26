/* Site bootstrap — runs on every page. Handles the light and dark
   switch, profile init, and the back-to-top button. The navigation's
   behavior is nav.js. */

import { migrate, hasDamagedCopy } from "./storage.js";
import { getActive, updateActive } from "./profiles.js";
import { Analytics } from "./analytics.js";
import { wireShareButtons } from "./share/share.js";
import "./nav.js";
/* The marks on <html> that the page's frame is styled by. */
import "./util/page-marks.js";
/* Your picture on You, in the tab bar and the header (release 41b). */
import "./social/you-button.js";
import "./shortcuts.js";
import "./prefetch.js";
import "./search.js";
import "./picture-menu.js";
/* An address of the old town comes back to its page with a marker in the query (src/_redirects, plans/back-to-2d.md): take the
   marker out, so the address shown and shared is the page's own. */
try { if (location.search === "?p=1") history.replaceState(history.state, "", location.pathname + location.hash); } catch {}
import "./panel-links.js";
import "./pwa.js";
/* The debug overlay loads only when asked for (?debug=1, or tt:debug in
   this browser): 13 KB that no visitor otherwise needs (the audit of
   21 November 2026). */
try {
  if (new URLSearchParams(location.search).get("debug") === "1" || localStorage.getItem("tt:debug") === "true") import("./debug-overlay.js");
} catch {}
import { bootStarted, bootFailed } from "./util/boot-failed.js";
import { fence } from "./room.js";
import { applyLook } from "./look.js";
import { setMotionPref } from "./util/motion.js";
import { paintCustomTheme, liftCustomTheme, isCustomThemeChoice } from "./util/custom-theme.js";
import { readPair, writePair, modeNow } from "./util/theme-pair.js";
import { wireSheets } from "./util/sheet-swipe.js";
import { loadThemeCss, themeCssReady, themeCssUrl, setThemeAttr } from "./util/theme-css.js";
import { initThemeAuto } from "./theme-auto.js";
import { watchPaint } from "./util/paint-mirror.js";
import { speedUnit, fillUnitLabels } from "./util/speed-unit.js";
import { wireOpens } from "./util/opens.js";

/* A browser with a child's place (room.js): loaded only there. */
try {
  const watch = (at) => import("./room-watch.js" + (window.__cssVersion ? "?v=" + window.__cssVersion : "")).then((m) => m.watchRoom(at)).catch(() => {});
  if (localStorage.getItem("gt:room")) { fence(); watch(); }
  else window.addEventListener("storage", function first(e) { if (e.key !== "gt:room") return; window.removeEventListener("storage", first); fence("own"); watch("own"); });
} catch {}

/* Things put aside for a child's place and never put back
   (room-recover.js): looked for once the page is at rest, in a browser
   that has had such a place, which is almost none. */
try {
  const look = () => indexedDB.databases().then((l) => l.some((d) => d.name === "gt-rooms") && import("./room-recover.js" + (window.__cssVersion ? "?v=" + window.__cssVersion : "")).then((m) => m.offer())).catch(() => {});
  if (document.querySelector('meta[name="gt-api"]') && indexedDB.databases) (window.requestIdleCallback || ((f) => setTimeout(f, 3000)))(look);
} catch {}

/* Runs kept when the line went before they could be recorded
   (engine/held-runs.js): looked for once the page is at rest. */
try {
  if (localStorage.getItem("tt:held-runs")) addEventListener("load", () => setTimeout(() => import("./engine/held-settle.js").then((m) => m.settleHeld()).catch((err) => { if (err instanceof SyntaxError) throw err; }), 1000));
} catch {}

/* A migration that cannot finish (a full disk, mostly) throws rather
   than advance the version marker past work it did not do, so the next
   page load tries again. The page still has to boot. */
try { migrate(); } catch (e) { console.warn("[storage] migration did not complete:", e); }
const _profile = getActive(); // ensure default profile exists
/* Profiles that could not be read were kept as they were (release
   245, storage.js KEY_DAMAGED): say so, and offer them as a file. */
if (hasDamagedCopy()) import("./damaged-copy.js").then((m) => m.offerDamaged()).catch(() => {});
/* Keeps tt:speed-unit, the copy of the speed unit the first paint reads
   (util/speed-unit.js), in step with the profile. When the two differed
   (a unit that arrived by sync, on another tab), the first paint used
   the old copy, so the page's own labels are put right here. */
{
  const unit = speedUnit();
  if (unit !== (window.__gtUnit || "wpm")) fillUnitLabels(document, unit);
}

/* Reading and typing times (util/time-fill.js; partials/time.njk): the
   page's HTML gives them at 40 wpm, and this writes them at the
   person's recent speed. Loaded only on a page that has one. */
if (document.querySelector("[data-time-est], [data-time-type], [data-time-basis], [data-time-scoped]")) {
  import("./util/time-fill.js").then((m) => m.fillTimes(document)).catch(() => {});
}

/* Every information button opens its sheet on the page (release 41a;
   scripts/lib/guide-sheets.mjs writes the sheets), and every other
   control marked data-opens its dialog (util/opens.js). */
wireOpens();
/* Every sheet on a phone can be pulled down to close it (util/sheet-swipe.js). */
wireSheets();

/* An item page's way back goes where the person came from (release 284;
   util/back-trail.js). The reader's own link is set in read-boot.js. */
{
  const crumb = document.querySelector("nav.breadcrumbs .breadcrumbs__link");
  if (crumb && crumb.lastElementChild) import("./util/back-trail.js").then((m) => m.applyBackTrail(crumb, crumb.lastElementChild, crumb.textContent.trim())).catch(() => {});
}

/* A picture of a work, larger (util/picture-viewer.js): a cover on an
   item's page, or a list's thumbnail. Loaded on the first click. */
document.addEventListener("click", (e) => {
  const el = e.target && e.target.closest && e.target.closest("[data-picture], [data-cover]");
  if (!el) return;
  e.preventDefault();
  import("./util/picture-viewer.js").then((m) => m.openPicture(el)).catch(() => {});
});

/* Optional accounts. The tag is only in builds that were given an API
   origin, so without it nothing is imported and nothing is requested.
   Not awaited: sign-in state must never hold up the page. With the tag
   present, an anonymous visitor still makes no request -- see promise 1
   at the top of account.js. */
if (document.querySelector('meta[name="gt-api"]')) {
  import("./account.js").then((m) => m.bootAccount()).catch(() => {});
  /* A quiet ticker (release 72): a library book read to its end goes to
     the site totals' one line as its slug alone, signed in or not, and
     not at all with Count my visits off (engine/ticker.js). */
  window.addEventListener("gt:book-finished", (e) => {
    const id = e && e.detail && e.detail.id;
    import("./engine/ticker.js").then((m) => m.sendEvent(m.makeEvent("book", id))).catch(() => {});
  });
  /* Popular passages (release 74): a highlight on a site book counts its
     passage once for this device, by the book's own numbers alone, and
     only with Count passages on (engine/popular-passages.js). */
  window.addEventListener("gt:highlight-made", (e) => {
    const d = (e && e.detail) || {};
    if (!/^book:[a-z0-9]/.test(String(d.text || ""))) return;
    import("./engine/popular-passages.js").then((m) => {
      const slug = m.bookOfText(d.text);
      if (slug) m.countPassages(slug, d.ch, [d.para]);
    }).catch(() => {});
  });
  /* A family or a class that was closed is said once on Practice
     (social/closed-place.js), when no place may be left to load the
     card below. */
  if (["practice", "index", "home"].includes(document.body.dataset.page)) {
    let closed = false;
    try { closed = !!localStorage.getItem("tt:closed-places"); } catch {}
    if (closed) import("./social/class-work-card.js").then((m) => m.mountWorkCards()).catch(() => {});
  }
  /* Classes (release 75): a pupil needs no account, so this is not tied
     to signing in. Only when this browser keeps a place in a class
     (social/class-place.js): the class's work at the top of Practice,
     and the summary sent after a run, or as the page is left
     (social/place-send.js). */
  /* A family (release 70) the same way, for a member with or without an
     account (social/family-place.js). */
  /* Since release 249 the place is the open profile's (social/places.js),
     and so reaches every device of its account; the old key of a browser
     that has not moved its places into the profile yet still counts. */
  const roomIn = (kind, key) => {
    try {
      if (localStorage.getItem(key)) return true;
      const r = ((getActive() || {}).memberships || {})[kind];
      return !!(r && !r.left && r.place);
    } catch { return false; }
  };
  const inClass = roomIn("class", "tt:classes"), inFamily = roomIn("family", "tt:families");
  if (inClass || inFamily) {
    if (["practice", "index", "home"].includes(document.body.dataset.page)) {
      import("./social/class-work-card.js").then((m) => m.mountWorkCards()).catch(() => {});
    }
    import("./social/place-send.js").then((m) => m.mountPlaceSends([inClass && "class", inFamily && "family"].filter(Boolean))).catch(() => {});
  }
  /* The dot on You for a notice waiting in the inbox (release 35). Only
     signed in, by the session cache; signed out, nothing is loaded. */
  if (document.documentElement.hasAttribute("data-signed-in")) {
    import("./social/notice-dot.js").then((m) => m.bootNoticeDot()).catch(() => {});
    /* An ask to race, as one line on the page you are on (social/ask-line.js). */
    import("./social/ask-line.js").then((m) => m.bootAskLine()).catch(() => {});
    /* The friends feed (release 39): a personal best, a book finished or
       an achievement earned here goes to friends only while sharing is
       on (social/feed-share.js). */
    import("./social/feed-share.js").then((m) => m.bootFeedShare()).catch(() => {});
    /* A camp member's week, after a run on any page (social/week-send.js). */
    import("./social/week-send.js").then((m) => m.bootWeekSend()).catch(() => {});
    /* A book typed together with a friend: a line on its page (F10). */
    const together = document.getElementById("book-together");
    if (together) import("./social/together.js").then((m) => m.mountBookLine(together)).catch(() => {});
    /* Suggest to a friend (release 57): choosing a book for a friend on
       the Library's pages, while this tab is doing so. */
    let choosing = false;
    try { choosing = !!sessionStorage.getItem("gt:suggest-for"); } catch {}
    if (choosing && /^\/library\/(page\/\d+\/)?$/.test(location.pathname)) {
      import("./social/suggest.js").then((m) => m.mountChoosing()).catch(() => {});
    }
  }
  /* Suggest to a friend (release 57): any control marked data-suggest
     opens the sheet. Delegated, so a row a script draws later (the
     reader's More) is wired too. The rows are shown only signed in. */
  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-suggest]");
    if (!b || b.disabled) return;
    e.preventDefault();
    import("./social/suggest.js").then((m) => m.openSuggest(b)).catch(() => {});
  });
}

/* The background sound goes on from the last page (bg-sound-ui.js,
   continueBg), on every page of the site. Only a tab that left a sound
   playing has tt:bg-resume, so nobody else loads anything for it. A page
   back from the back-forward cache asks again: the sound was stopped as
   it left, and a later page may have moved it on since. */
{
  const left = () => { try { return !!sessionStorage.getItem("tt:bg-resume"); } catch { return false; } };
  const goOn = () => import("./bg-sound-ui.js").then((m) => m.continueBg()).catch(() => {});
  if (left()) goOn();
  window.addEventListener("pageshow", (e) => { if (e.persisted && left()) goOn(); });
}

/* A picture book goes by itself 90 days after its last word (story/book.js). */
try { if (localStorage.getItem("gt:books")) import("./story/book.js").then((m) => m.readBooks()).catch(() => {}); } catch {}
/* So do the names of a race of two, 90 days after the last (games/two/rules.js). */
try { if (localStorage.getItem("gt:two")) import("./games/two/rules.js").then((m) => m.readTwo()).catch(() => {}); } catch {}
/* And the counts of a child's letters after four weeks (key-weeks.js). */
try { if (localStorage.getItem("gt:key-weeks")) import("./key-weeks.js").then((m) => m.sweep()).catch(() => {}); } catch {}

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

bootStarted();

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
     webfont the person chose. It also puts the background picture
     behind the page, when one is chosen. */
  applyLook(prefs);
  /* The Motion switch (release 431): its copy for the next first paint
     and this page now. A change made on another device, or in another
     tab, is picked up when the profile is saved. */
  setMotionPref(prefs.motion !== false);
  window.addEventListener("gt:profiles-saved", () => {
    try { setMotionPref(((getActive() || {}).preferences || {}).motion !== false); } catch {}
  });
  // Theme preset: only override the no-flash script's choice if the
  // user explicitly picked one.
  if (prefs.themePreset) {
    /* The no-flash script in base.njk can only read localStorage. A
       preset that arrived another way (sync from another device, an
       import) is copied there, so the next page paints in it from the
       first frame instead of flashing the old theme first. On this page
       it goes on once its file has loaded (util/theme-css.js), unless
       something else has changed the theme in the meantime. */
    const want = prefs.themePreset;
    try { if (localStorage.getItem("tt:theme") !== want) localStorage.setItem("tt:theme", want); } catch {}
    const before = root.getAttribute("data-theme");
    if (before !== want) {
      if (themeCssReady(want)) setThemeAttr(want);
      else loadThemeCss(want).then((ok) => { if (ok && root.getAttribute("data-theme") === before) setThemeAttr(want); });
    }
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
  const saved = customId && Array.isArray(prefs.customThemes) ? prefs.customThemes.find((t) => t && t.id === customId) : null;
  /* With no built theme chosen, any painted before the first frame from
     the last page's copy (util/paint-mirror.js) comes off. */
  if (saved && saved.tokens) paintCustomTheme(saved.tokens);
  else liftCustomTheme();
  /* A public page draws somebody else's keyboard, in the colors they
     gave it, so the reader's own finger colors stay off it. */
  /* The page that is typed on asks whether they rest on the build first
     (pages/practice-boot.js, keyboards/aids.js). */
  if (prefs.keyboardFingerColors && !document.getElementById("u-build") && !document.getElementById("tt-stage")) root.setAttribute("data-finger-colors", "true");
})();

/* A picture chosen on another device is put on when the sync brings it,
   so this page, and the copy the next page paints first from, show it. */
window.addEventListener("gt:synced", () => {
  try { if (typeof window.applyBackground === "function") window.applyBackground((getActive() || {}).preferences || {}); } catch {}
});
/* The copy of the theme and picture the next page paints first from. */
watchPaint();

// ── Header height var ────────────────────────────────────────────
// Sticky toolbars and section panels sit just below the header, and
// links to a part of a page land below it. Its height varies with the
// width and the fonts, so measure it and expose it as --header-h.
// The first measure is taken in base.njk, just after the header, before
// the rest of the page is in. A variable changed on <html> restyles every
// element on the page, so only a height that changed is written.
function syncHeaderHeight() {
  const h = document.querySelector(".site-header");
  if (!h) return;
  const v = h.offsetHeight + "px";
  const s = document.documentElement.style;
  if (s.getPropertyValue("--header-h") !== v) s.setProperty("--header-h", v);
}
syncHeaderHeight();
window.addEventListener("load", syncHeaderHeight);
window.addEventListener("resize", syncHeaderHeight);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(syncHeaderHeight);

// ── Light and dark ───────────────────────────────────────────────
/* The header's switch (from 768 px), the phone menu's "Dark theme" row,
   Alt+T and the Settings row all call this. It switches between the
   person's light theme and their dark theme, and never drops a chosen
   one (plans/navigation.md, section 5; design system phase 2, item 1):
   each side remembers the theme last used on it, a built theme
   included, so a reader on Nord who switches to light and back is on
   Nord again. The themes are chosen in Settings (decision 8). The pair
   itself is kept by util/theme-pair.js. */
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
  writePair(pair);
  /* The kept theme's file is usually here already (preloadOtherSide,
     below), and then this all happens at once. A theme that no longer
     exists, whose file cannot be had, or that is not of the other kind
     gives way to the plain Light or Dark. */
  return window.setTheme(want.theme).then((ok) => {
    if (!ok || modeNow() !== other) return window.setTheme(other);
    if (want.custom) {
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
    return true;
  });
};

/* Apply a named theme and persist it. Returns a promise of whether it
   went on. Light, Dark and any theme whose file is already on the page
   go on at once, before this returns; any other waits for its file
   (util/theme-css.js), and the theme on screen stays until then. When
   two calls overlap, the later one wins. */
let themeWanted = null;
window.setTheme = function (theme) {
  if (!theme) return Promise.resolve(false);
  themeWanted = theme;
  if (themeCssReady(theme)) { putTheme(theme); return Promise.resolve(true); }
  return loadThemeCss(theme).then((ok) => {
    if (!ok || themeWanted !== theme) return false;
    putTheme(theme);
    return true;
  });
};
function putTheme(theme) {
  const root = document.documentElement;
  setThemeAttr(theme);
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
}
/* For the gates and the console: load a theme's file without putting
   it on. */
window.loadThemeCss = loadThemeCss;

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
   color-scheme, so the computed value answers for every one. A style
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

/* Follow my system, and a random theme after each run (theme-auto.js).
   Here, after toggleTheme and setTheme exist and after the saved preset
   was applied above, and in the same task: a switch made now is made
   before the page is painted again. */
initThemeAuto();

/* The theme on the other side of the light and dark button, loaded once
   the page is idle, so the button and Follow my system switch to it at
   once instead of waiting for its file. Nothing changes on screen: a
   theme's rules apply only while <html> carries its id. */
function preloadOtherSide() {
  const other = modeNow() === "dark" ? "light" : "dark";
  const kept = readPair()[other];
  if (kept && typeof kept.theme === "string") loadThemeCss(kept.theme);
  keepThemeOffline([document.documentElement.getAttribute("data-theme"), kept && kept.theme]);
}
/* The service worker keeps these theme files for offline use (sw.njk,
   "gt:keep-theme"). The file this page opened with was fetched before
   the worker controlled the page on a first visit, so it would not
   otherwise be kept. Light and Dark are in global.css, which it keeps
   anyway. */
function keepThemeOffline(ids) {
  const urls = ids.filter((id) => typeof id === "string" && id !== "light" && id !== "dark" && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(id)).map(themeCssUrl);
  if (!urls.length || !("serviceWorker" in navigator)) return;
  navigator.serviceWorker.ready.then((reg) => { if (reg.active) reg.active.postMessage({ type: "gt:keep-theme", urls }); }).catch(() => {});
}
if ("requestIdleCallback" in window) requestIdleCallback(preloadOtherSide, { timeout: 4000 });
else setTimeout(preloadOtherSide, 2000);

// Full screen is the browser's own (F11): the site's button, and the
// More menu item that called it, were removed on 1 November 2026.


// ── Back to top ──────────────────────────────────────────────────
/* Ask the guide's button (plans/live-help.md, L1), in the build with
   accounts only: the Settings switch, whether the guide can answer, and
   the panel on the first press (help/switch.js). */
if (document.getElementById("help-fab-button")) {
  import("./help/switch.js").then((m) => m.initHelpButton((getActive() || {}).preferences)).catch(() => {});
}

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
/* Pin on a list's Filters (release 43): the list bar is a macro imported
   without the page's context, so its script is loaded here, with the
   build's version, and only on a page that has a Pin to wire. Games and
   the leaderboards load pin-here.js themselves. */
if (document.querySelector(".lc-pin[data-pin-here]")) import("./pin-here.js" + _v).catch(() => {});
const map = {
  practice: () => import("./pages/practice-boot.js" + _v),
  "practice-game": () => import("./pages/game-boot.js" + _v),
  "practice-race": () => import("./pages/race-boot.js" + _v),
  "practice-boss": () => import("./pages/boss-boot.js" + _v),
  "practice-storm": () => import("./pages/storm-boot.js" + _v),
  "practice-star-shooter": () => import("./pages/star-shooter-boot.js" + _v),
  "practice-typing-golf": () => import("./pages/typing-golf-boot.js" + _v),
  "practice-guard": () => import("./pages/guard-boot.js" + _v),
  "practice-ciphers": () => import("./pages/ciphers-boot.js" + _v),
  "practice-keep-the-fire": () => import("./pages/keep-the-fire-boot.js" + _v),
  "practice-star-by-star": () => import("./pages/star-by-star-boot.js" + _v),
  "practice-world-by-world": () => import("./pages/world-by-world-boot.js" + _v),
  "practice-off-the-earth": () => import("./pages/off-the-earth-boot.js" + _v),
  "practice-all-hands": () => import("./pages/all-hands-boot.js" + _v),
  "practice-coming-to-light": () => import("./pages/coming-to-light-boot.js" + _v),
  "practice-fireworks": () => import("./pages/fireworks-boot.js" + _v),
  /* The home page is the typing test (plans/app.md, decision 13): the
     same partial as /practice/, booted by the same script. */
  index: () => import("./pages/practice-boot.js" + _v),
  home: () => import("./pages/practice-boot.js" + _v),
  lessons: () => import("./pages/lessons-boot.js" + _v),
  challenges: () => import("./pages/challenges-boot.js" + _v),
  drills: () => import("./pages/drills-boot.js" + _v),
  wordlists: () => import("./pages/wordlists-boot.js" + _v),
  custom: () => import("./pages/custom-boot.js" + _v),
  /* Adding a text, its own page since release 482 (/texts/add/). */
  "texts-add": () => import("./pages/texts-add-boot.js" + _v),
  /* A text's page (release 487, /texts/text/#<id>). */
  "texts-text": () => import("./pages/text-page.js" + _v),
  /* These two also open over any page (panel-links.js, panels.js), so
     their modules wait to be called. */
  settings: () => import("./pages/settings-boot.js" + _v).then((m) => m.mountSettings()),
  /* Stats is asked for twice (a module that failed is kept as a failure
     for the life of the page, so the second ask is under a new
     address), and if it still does not come, the page says so, with a
     button that loads it again, rather than showing an empty page. */
  stats: () => import("./pages/stats-boot.js" + _v)
    .catch(() => import("./pages/stats-boot.js" + _v + (_v ? "&" : "?") + "retry=1"))
    .then((m) => m.mountStats({ root: document.getElementById("main") || document.body }))
    .catch((err) => {
      console.warn("[boot] stats", err);
      /* Scripts of two builds: the page loads itself again, or says so. */
      if (err instanceof SyntaxError && window.gtBoot && window.gtBoot.failed(err)) return;
      /* Show what is there (stats.njk, data-stats-drawing). */
      document.documentElement.removeAttribute("data-stats-drawing");
      const host = document.getElementById("main");
      if (!host || host.querySelector("[data-stats-failed]")) return;
      const p = document.createElement("p");
      p.className = "stats-part-error";
      p.setAttribute("role", "alert");
      p.dataset.statsFailed = "";
      p.textContent = "Stats did not load, because part of it did not arrive. Check your connection, then ";
      const b = document.createElement("button");
      b.type = "button";
      b.className = "btn btn--small";
      b.textContent = "Try again";
      b.addEventListener("click", () => location.reload());
      p.append(b);
      host.prepend(p);
    }),
  quotes: () => import("./pages/quotes-boot.js" + _v),
  contact: () => import("./pages/contact-boot.js" + _v),
  idioms: () => import("./pages/corpus-boot.js" + _v),
  parables: () => import("./pages/corpus-boot.js" + _v),
  poetry: () => import("./pages/poems-boot.js" + _v),
  /* The proverbs and the riddles, on the same list (release 215). */
  proverbs: () => import("./pages/corpus-boot.js" + _v),
  riddles: () => import("./pages/corpus-boot.js" + _v),
  /* The letters and the myths, on the same list (release 262). */
  correspondence: () => import("./pages/corpus-boot.js" + _v),
  myths: () => import("./pages/corpus-boot.js" + _v),
  /* The recipes, on the same list (release 263). */
  recipes: () => import("./pages/corpus-boot.js" + _v),
  wikipedia: () => import("./pages/wikipedia-boot.js" + _v),
  "share-result": () => import("./pages/share-boot.js" + _v),
  "public-profile": () => import("./pages/u-boot.js" + _v),
  /* A private progress link (release 73), builds with accounts only:
     Share my progress, from Stats, and the link's own page, /p/<code>. */
  "you-progress-link": () => import("./pages/progress-link-page.js" + _v).then((m) => m.mountProgressLink()),
  "progress-view": () => import("./pages/progress-view.js" + _v).then((m) => m.mountProgressView()),
  /* The You pages and the You section page's header (builds with
     accounts only; plans/quiet.md, the profiles board). */
  /* With the Your picture row beside the handle (release 41b). */
  "you-account": () => Promise.all([import("./pages/you-boot.js" + _v), import("./pages/you-picture-row.js" + _v)]),
  "you-passkeys": () => import("./pages/you-boot.js" + _v),
  "you-friends": () => import("./pages/you-boot.js" + _v),
  "you-friends-people": () => import("./pages/you-boot.js" + _v),
  "you-friends-discover": () => import("./pages/you-boot.js" + _v),
  "you-books": () => import("./pages/you-boot.js" + _v),
  /* A rival (release 60), a row on You. */
  "you-rival": () => import("./pages/you-boot.js" + _v),
  /* Teams (release 65), under Play, wired as the You pages are. */
  "teams": () => import("./pages/you-boot.js" + _v),
  /* The Trading Post, in You's Gear group, wired as the You pages are. */
  "you-trading-post": () => import("./pages/you-boot.js" + _v),
  "you-page": () => import("./pages/you-boot.js" + _v),
  "you-inbox": () => import("./pages/you-boot.js" + _v),
  /* Groups (release 39, F7): under Play, wired as the You pages are. */
  "groups": () => import("./pages/you-boot.js" + _v),
  /* A group race (release 41e), beside Groups. */
  "groups-race": () => import("./pages/you-boot.js" + _v),
  /* Reading together (release 66), from each group on Groups. */
  "groups-reading": () => import("./pages/you-boot.js" + _v),
  /* The group league (release 67), beside Groups. */
  "group-league": () => import("./pages/you-boot.js" + _v),
  /* A bracket and a relay (release 68), each opened from its group on Groups. */
  "bracket": () => import("./pages/you-boot.js" + _v),
  "relay": () => import("./pages/you-boot.js" + _v),
  /* A shared boss (release 69), from a group's Boss row on Groups. */
  "groups-boss": () => import("./pages/you-boot.js" + _v),
  /* Together: your groups on one page; and Join, the one box for any
     code, which needs no account. */
  "your-groups": () => import("./pages/your-groups-page.js" + _v).then((m) => m.mountYourGroups()),
  /* Who is typing: a child's place on this computer, and the way back. */
  "who": () => import("./pages/who-page.js" + _v).then((m) => m.mountWho()),
  "join": () => import("./pages/join-page.js" + _v).then((m) => m.mountJoin()),
  /* Classes (release 75), from Groups: a teacher's classes and one
     class, wired as the You pages are; and Join a class, which needs no
     account and so is not an account page. */
  "classes": () => import("./pages/you-boot.js" + _v),
  "classes-class": () => import("./pages/you-boot.js" + _v),
  "classes-join": () => import("./pages/class-join-page.js" + _v).then((m) => m.mountClassJoin()),
  /* Family groups (release 70), from Groups, as Classes: the maker's
     families and one family, and Join a family, with or without an
     account. */
  "families": () => import("./pages/you-boot.js" + _v),
  "families-family": () => import("./pages/you-boot.js" + _v),
  "families-join": () => import("./pages/family-join-page.js" + _v).then((m) => m.mountFamilyJoin()),
  /* The You page's head, in both builds (release 41b), and with
     accounts, the study partner's line. */
  /* Its Your picture row shows the picture (release 38; on You's own
     page again since release 125). */
  "menu-you": () => Promise.all([
    import("./pages/you-head.js" + _v),
    import("./pages/you-picture-row.js" + _v),
    document.getElementById("you-partner") ? import("./pages/you-boot.js" + _v) : null,
  ]),
  /* The picture page (release 38, A6), in both builds. */
  "you-picture": () => import("./pages/picture-boot.js" + _v),
};
if (map[page]) map[page]().catch((err) => bootFailed(page, err));

/* The tour (release 120; tour/tour.js): loaded only while a tour is
   going (tt:tour) or asked for (?tour), or when a Take the tour link is
   pressed. Last, after the page's own boot: placed before it, it slowed
   the first keys on a throttled phone enough to fail check-search. */
try {
  if (/[?&]tour(=|&|$)/.test(location.search) || /"on":true/.test(localStorage.getItem("tt:tour") || "")) import("./tour/tour.js").then((m) => m.boot()).catch(() => {});
} catch {}
document.addEventListener("click", (e) => {
  const a = e.target && e.target.closest && e.target.closest("a[data-tour-start]");
  if (!a || e.ctrlKey || e.metaKey || e.shiftKey || e.button) return;
  e.preventDefault();
  import("./tour/tour.js").then((m) => m.start()).catch(() => { location.href = a.href; });
});

/* The footer (partials/footer/site-footer.njk): its groups open in place on
   a phone, and its camp is asked for within 600 px of the window. The home
   page hides it while a test shows, and what is hidden is near nothing. */
const foot = document.querySelector(".site-footer");
if (foot) {
  foot.addEventListener("click", (e) => {
    const b = e.target.closest(".site-footer__toggle");
    if (b) b.setAttribute("aria-expanded", String(b.getAttribute("aria-expanded") !== "true"));
  });
  if (window.IntersectionObserver) new IntersectionObserver((seen, io) => {
    if (!seen.some((e) => e.isIntersecting)) return;
    io.disconnect();
    import("./foot/camp.js").catch(() => {});
  }, { rootMargin: "600px" }).observe(foot);
}
