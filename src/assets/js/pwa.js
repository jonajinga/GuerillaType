/* PWA wiring -- service-worker registration plus a custom install
   prompt. The browser fires `beforeinstallprompt` when the site
   meets PWA criteria; we capture it, suppress the default mini-bar,
   and show our own opt-in chip in the corner. The user can dismiss
   permanently (stored in localStorage) so we never nag.

   The service worker is at /sw.js and must be served from the
   root scope so it can intercept all navigations. */

const PROMPT_KEY = "tt:pwa-install-dismissed";
const INSTALLED_KEY = "tt:pwa-installed";

/* Whether the person has begun anything on this page: pressed a button,
   typed a key or filled a field. A page reloaded behind them would lose
   it (below). */
let begun = false;
for (const ev of ["keydown", "input", "click"]) window.addEventListener(ev, () => { begun = true; }, true);

// ── Service worker registration ──────────────────────────────────
if ("serviceWorker" in navigator && location.protocol !== "file:") {
  // Defer until after first paint so registration doesn't compete
  // with critical resources for bandwidth on the initial load.
  window.addEventListener("load", () => {
    // updateViaCache:"none" forces the browser to bypass its HTTP
    // cache when checking for updates to sw.js itself. Without
    // this, Cloudflare/browser caches can keep the OLD sw.js alive
    // and the user never sees fresh JS/CSS until they manually
    // clear cache. With "none", every page load checks the
    // network for a new sw.js -- new build hashes activate fast.
    navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" })
      .then((reg) => {
        // Check for updates whenever the user returns to the tab.
        document.addEventListener("visibilitychange", () => {
          if (document.visibilityState === "visible" && reg) reg.update().catch(() => {});
        });
        // When a new SW REPLACES an existing one, reload once so the
        // page picks up the freshly-cached HTML / CSS / JS it just
        // installed.
        //
        // Only when it replaces one. sw.njk calls skipWaiting() on
        // install and clients.claim() on activate, so controllerchange
        // also fires on a first-time visitor's very first page view.
        // Reloading there is pointless (the page already has the
        // current assets; it just fetched them) and it races whatever
        // the page is doing with its own URL: a sign-in comes back as
        // /settings/?auth=ok or ?auth_error=..., the page reads that
        // once and strips it, and a reload in the middle loses it.
        //
        // And only when this page is out of date, never in the middle of
        // a test (the owner, December 6, 2026: a test begun on the home
        // page was replaced by a new one). The first visit after a deploy
        // has already loaded this build, since pages and scripts come
        // from the network first, so the new worker taking over changes
        // nothing it needs; a reload there only threw away a test begun
        // in the second it took.
        //
        // A page of an older build still reloads, so it never asks for a
        // new build's script under an old name, but only once it is
        // hidden, never while someone is looking at it (the owner,
        // December 10, 2026: "I go to the home page and it refreshes
        // twice"). That page was a home page opened before a deploy: on
        // coming back to its tab, or to it from the back button, the
        // visibilitychange above asked for an update, the new worker took
        // over, and the page reloaded in front of the reader, who saw it
        // load a second time. It only happened after a deploy, which is
        // why it was occasional. Now the reload waits until the page is
        // hidden (another tab, another app, the screen off), so the next
        // look at it finds the new build already there. The old page has
        // lost nothing by waiting: its scripts and data come from the
        // network first under either worker, so the handover changes
        // nothing they get.
        //
        // Hidden is not enough, though: a page is hidden, too, as it is
        // left for another one, and the back-forward cache keeps it
        // alive. A link to another mode, pressed after a deploy, opened
        // the new mode, and the page just left then reloaded itself and
        // took the tab back to the old one (the owner, December 22, 2026:
        // "sometimes when i switch modes it switches then reloads"). So a
        // page being left never reloads, and a hidden one waits a second,
        // to be sure it is only hidden. Nor does it reload once anything
        // is begun on it: a run, paused or not, a results card, a round of
        // a game, words in a form, a race waiting to start. The next page
        // brings the new build anyway.
        const hadController = !!navigator.serviceWorker.controller;
        const ownVersion = String(window.__cssVersion || "");
        let didReload = false;
        const reloadOnce = () => { if (!didReload) { didReload = true; location.reload(); } };
        navigator.serviceWorker.addEventListener("controllerchange", async () => {
          if (!hadController || didReload) return;
          let shells = [];
          try { shells = (await caches.keys()).filter((k) => k.startsWith("gt-shell-")); } catch { /* no caches */ }
          if (ownVersion && shells.length && shells.every((k) => k === "gt-shell-" + ownVersion)) return;
          /* The typing page changes modes in place (practice-boot.js,
             goInPlace), but not a page of an older build: its next link,
             or Back, loads a page, and the new build with it. */
          window.__gtOldBuild = true;
          let left = false, timer = 0;
          const race = () => /^\/race\//.test(location.pathname) || /[?&](ranked|duel|grouprace|bracket|relay|open|dailyduel|live)=/.test(location.search);
          const inUse = () => begun || document.body.hasAttribute("data-running") || race();
          const whenHidden = () => {
            clearTimeout(timer);
            if (document.visibilityState !== "hidden") return;
            timer = setTimeout(() => {
              if (document.visibilityState === "hidden" && !left && !inUse()) reloadOnce();
            }, 1000);
          };
          window.addEventListener("pagehide", () => { left = true; clearTimeout(timer); });
          window.addEventListener("pageshow", () => { left = false; });
          document.addEventListener("visibilitychange", whenHidden);
          whenHidden();
        });
      })
      .catch((err) => {
        console.warn("[pwa] SW registration failed:", err);
      });
  });
}

// ── Install prompt capture ───────────────────────────────────────
let deferredPrompt = null;

/* The menu's "Install the app" row (decision 37 of 31 October) uses the
   same offer, and stays for good: dismissing the chip below hides the
   chip, not the row. The row shows only while the browser holds an
   offer, so where a browser makes none (Safari, Firefox, an installed
   app) it is not there at all. nav.js listens for gt:install-change. */
const announce = () => { try { window.dispatchEvent(new Event("gt:install-change")); } catch {} };
window.gtInstall = {
  available: () => !!deferredPrompt,
  async prompt() {
    if (!deferredPrompt) return "unavailable";
    const offer = deferredPrompt;
    deferredPrompt = null;
    offer.prompt();
    let outcome = "dismissed";
    try { ({ outcome } = await offer.userChoice); } catch {}
    if (outcome === "accepted") {
      try { localStorage.setItem(INSTALLED_KEY, "true"); } catch {}
    }
    hideInstallChip();
    announce();
    return outcome;
  },
};

window.addEventListener("beforeinstallprompt", (e) => {
  e.preventDefault();
  try { if (localStorage.getItem(INSTALLED_KEY) === "true") return; } catch {}
  deferredPrompt = e;
  announce();
  /* Not on arrival. The offer waits until somebody has finished a test:
     that is when installing means something, and a chip that appeared on
     every first page view was the largest thing a phone painted there
     (Lighthouse counted it as the page's main content and scored the
     page on when it arrived). */
});
window.addEventListener("gt:run-recorded", (e) => {
  if (!deferredPrompt || (e.detail && e.detail.offer === false)) return;
  try {
    if (localStorage.getItem(PROMPT_KEY) === "true") return;
    if (localStorage.getItem(INSTALLED_KEY) === "true") return;
  } catch {}
  // After the results card has had a moment on its own.
  setTimeout(() => { if (deferredPrompt) showInstallChip(); }, 1500);
});

window.addEventListener("appinstalled", () => {
  hideInstallChip();
  deferredPrompt = null;
  announce();
  try { localStorage.setItem(INSTALLED_KEY, "true"); } catch {}
});

// ── UI: a slim chip pinned to the bottom-right, dismissable ─────
function buildChip() {
  let el = document.getElementById("pwa-install-chip");
  if (el) return el;
  el = document.createElement("div");
  el.id = "pwa-install-chip";
  el.className = "pwa-chip";
  el.hidden = true;
  el.innerHTML = `
    <span class="pwa-chip__copy">Install GuerillaType for offline practice and faster startup.</span>
    <button type="button" class="btn btn--small btn--primary" data-pwa-install>Install</button>
    <button type="button" class="pwa-chip__close" aria-label="Dismiss" data-pwa-dismiss>×</button>
  `;
  document.body.appendChild(el);
  el.querySelector("[data-pwa-install]").addEventListener("click", () => { window.gtInstall.prompt(); });
  el.querySelector("[data-pwa-dismiss]").addEventListener("click", () => {
    try { localStorage.setItem(PROMPT_KEY, "true"); } catch {}
    hideInstallChip();
  });
  return el;
}

function showInstallChip() {
  const el = buildChip();
  el.hidden = false;
  // Defer the visible state so the entrance transition runs.
  requestAnimationFrame(() => { el.dataset.show = "true"; });
}
function hideInstallChip() {
  const el = document.getElementById("pwa-install-chip");
  if (!el) return;
  el.dataset.show = "false";
  setTimeout(() => { el.hidden = true; }, 220);
}
