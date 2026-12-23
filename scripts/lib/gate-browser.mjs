/* The gates' Chromium: Playwright's own, with one change. Every context
 * it opens answers the site's third-party hosts locally, with an empty
 * reply, instead of letting the request out.
 *
 * Why: the analytics script (cloud.umami.is, which posts to
 * gateway.umami.is) and the optional typing fonts (fonts.bunny.net)
 * answer 429 to a busy test machine. Chromium logs each 429 as a console
 * error, and every gate that holds the console to zero errors then fails
 * for a reason that has nothing to do with the site. None of these hosts
 * draws or runs anything a gate checks: the tracker is stubbed where a
 * gate counts events (window.umami), and the fonts are optional.
 *
 * What a gate still sees: the request itself. Playwright fires "request"
 * and "response" for an answered request, so a gate that asserts no
 * tracker is loaded, or no third-party request is made, sees exactly what
 * it saw before. A gate that routes requests itself (page.route or
 * context.route) turns this off for that page or context, and decides
 * about these hosts as it always did.
 *
 * What changes: nothing else. The HTTP cache and the service worker work
 * as in a visitor's browser (see quietPage), so check-upgrade and
 * check-offline, which test caching across a deploy, use this too.
 * check-look does not: it checks the optional fonts themselves.
 *
 * GT_GATE_THIRD_PARTY=live lets these hosts through again, for a run on
 * a machine whose network they answer.
 *
 * One mend besides: waitForFunction given an async question waits for its
 * answer (heldToItsAnswer, below).
 *
 * Usage, in place of Playwright:  import { chromium } from "./lib/gate-browser.mjs"; */
import { chromium as playwrightChromium } from "playwright";

export const THIRD_PARTY_HOSTS = new Set([
  "cloud.umami.is",
  "gateway.umami.is",
  "api-gateway.umami.dev",
  "fonts.bunny.net",
  "static.cloudflareinsights.com",
  /* The account service's real address (release 46). A build without
     accounts still names it for messages: the reviews page and the
     thanks wall ask it for what is published when they open, and the
     contact form sends to it. No gate may reach the real service; a
     gate that drives messages routes it itself, and the accounts-on
     build names a local Worker instead. */
  "api.guerillatype.com",
  /* The contact form's spam challenge (Cloudflare Turnstile), loaded
     only when the build has a site key. */
  "challenges.cloudflare.com",
]);

const LIVE = process.env.GT_GATE_THIRD_PARTY === "live";

/* An empty script or stylesheet, and 204 for the rest (the tracker's
   POST, a font file). Open to every origin, so a cross-origin fetch of
   it is not a CORS error either. */
const OPEN = [
  { name: "access-control-allow-origin", value: "*" },
  { name: "access-control-allow-headers", value: "*" },
  { name: "access-control-allow-methods", value: "GET, POST, OPTIONS" },
];
const reply = (type) => (type === "Script"
  ? { responseCode: 200, responseHeaders: [...OPEN, { name: "content-type", value: "text/javascript" }], body: "" }
  : type === "Stylesheet"
    ? { responseCode: 200, responseHeaders: [...OPEN, { name: "content-type", value: "text/css" }], body: "" }
    : { responseCode: 204, responseHeaders: OPEN, body: "" });

/* Through the DevTools protocol, not page.route(): a Playwright route
   turns off the HTTP cache for the whole context and sends every request
   through Node, which made each page load about twice as slow (measured
   on /practice/, eight loads in one context: 6 s against 13 s). Fetch
   interception with patterns for these hosts alone pauses nothing else,
   and the cache stays as a visitor's browser has it. */
const PATTERNS = [...THIRD_PARTY_HOSTS].map((h) => ({ urlPattern: `*://${h}/*` }));
const sessions = new WeakMap();   // page -> its DevTools session, once quiet
const routed = new WeakSet();     // pages and contexts the gate routes itself

/* Answer the third-party hosts in one page. */
export async function quietPage(page) {
  if (sessions.has(page)) { await sessions.get(page); return page; }
  if (LIVE || routed.has(page) || routed.has(page.context())) return page;
  const pending = page.context().newCDPSession(page).then(async (cdp) => {
    cdp.on("Fetch.requestPaused", (e) => {
      cdp.send("Fetch.fulfillRequest", { requestId: e.requestId, ...reply(e.resourceType) }).catch(() => {});
    });
    await cdp.send("Fetch.enable", { patterns: PATTERNS });
    return cdp;
  }).catch(() => null); /* the page closed first: nothing to answer */
  sessions.set(page, pending);
  const route = page.route.bind(page);
  page.route = async (...a) => { await stepAside([page]); routed.add(page); return route(...a); };
  await pending;
  return page;
}

/* A gate that routes requests itself decides about these hosts too, as it
   did before this helper: two interceptors on one page would hide the
   request from Playwright's "request" event. So the first route a gate
   adds turns this one off for that page, or that whole context. */
async function stepAside(pages) {
  await Promise.all(pages.map(async (page) => {
    const cdp = await sessions.get(page);
    if (cdp) await cdp.send("Fetch.disable").catch(() => {});
  }));
}

/* Playwright's waitForFunction takes the promise an async question gives
   for a yes, so `waitForFunction(async () => false)` is over at once, and
   twenty waits in the gates waited for nothing (December 23, 2026). An
   async question, or one that is a new Promise, is asked here again and
   again until what it answers is true, and times out as any wait does. A
   plain question goes to Playwright untouched. */
const held = new WeakSet();
const asksLater = (fn) => typeof fn === "function" && (fn.constructor.name === "AsyncFunction" || /^\s*(\([^)]*\)|\w+)\s*=>\s*new Promise\b/.test(String(fn)));
export function heldToItsAnswer(page) {
  if (held.has(page)) return page;
  held.add(page);
  const wait = page.waitForFunction.bind(page);
  page.waitForFunction = async (fn, arg, options = {}) => {
    if (!asksLater(fn)) return wait(fn, arg, options);
    const { timeout = 30000, polling } = options, every = typeof polling === "number" ? polling : 100;
    const end = timeout ? Date.now() + timeout : Infinity;
    const late = () => Object.assign(new Error(`waitForFunction: no yes within ${timeout} ms from ${String(fn).slice(0, 160)}`), { name: "TimeoutError" });
    for (;;) {
      let timer;
      const over = end === Infinity ? new Promise(() => {}) : new Promise((_, no) => { timer = setTimeout(() => no(late()), Math.max(0, end - Date.now())); });
      try {
        const answer = await Promise.race([page.evaluateHandle(fn, arg), over]);
        if (await answer.evaluate((x) => !!x)) return answer;
      } catch (err) {
        /* The page moved on while it was asked: ask the next one. */
        if (!/Execution context was destroyed|Cannot find context|navigat/i.test(String(err && err.message))) throw err;
      } finally { clearTimeout(timer); }
      if (Date.now() >= end) throw late();
      await new Promise((r) => setTimeout(r, every));
    }
  };
  return page;
}
function holdPages(context) {
  context.on("page", heldToItsAnswer);
  for (const page of context.pages()) heldToItsAnswer(page);
  return context;
}

/* Every page a gate opens in one context. */
export function quietThirdParty(context) {
  if (LIVE || routed.has(context) || context.__gtQuiet) return context;
  context.__gtQuiet = true;
  const newPage = context.newPage.bind(context);
  context.newPage = async (...a) => quietPage(await newPage(...a));
  const route = context.route.bind(context);
  context.route = async (...a) => { routed.add(context); await stepAside(context.pages()); return route(...a); };
  /* Only pages the gate opens. A tab the page opens itself (a Ctrl
     click, window.open) is left as it is: attaching to it while it starts
     up kept a Ctrl-clicked tab from loading (check-overlay-panels F). */
  for (const page of context.pages()) quietPage(page);
  return context;
}

/* Settings shows one group at a time since the quiet redesign
   (plans/quiet.md, S1), and since release 128 each group is a page of
   its own, /settings/<group>/ (plans/menus.md, answer 3). Some fifty
   gates open /settings/ only to set one control and watch what it does
   elsewhere; for them, every group's page is laid out on the one page,
   one under another, as Settings was with scripts off before release
   125: on /settings/ and on a group's page, the other groups' panes are
   fetched from their own pages and put in, in the order of the list,
   before the page's scripts run, and #settings-shell loses data-ready
   as soon as the page sets it, so no sub-page is hidden. Nothing is
   added to the built pages themselves.

   A gate that tests Settings as a visitor has it (check-settings-page,
   check-settings-pages, check-calm, check-overlay-panels) calls
   settingsAsBuilt() before it opens a browser; SETTINGS_AS_BUILT=1 in
   the environment does the same for a run by hand. */
let AS_BUILT = process.env.SETTINGS_AS_BUILT === "1";
export function settingsAsBuilt() { AS_BUILT = true; }
function everyGroup() {
  const strip = () => {
    const s = document.getElementById("settings-shell");
    if (s && s.hasAttribute("data-ready")) s.removeAttribute("data-ready");
  };
  new MutationObserver(strip).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["data-ready"] });
  const get = (u) => { try { const x = new XMLHttpRequest(); x.open("GET", u, false); x.send(); return x.status === 200 ? x.responseText : ""; } catch { return ""; } };
  const doc = (h) => new DOMParser().parseFromString(h, "text/html");
  function merge() {
    if (!/^\/settings\/([a-z-]+\/)?$/.test(location.pathname) || document.documentElement.hasAttribute("data-settings-forward")) return;
    const main = document.getElementById("main");
    if (!main || main.hasAttribute("data-gate-every-group")) return;
    let groups = [];
    try { groups = JSON.parse(get("/data/settings.json")).where.groups; } catch { return; }
    if (!groups.length) return;
    main.setAttribute("data-gate-every-group", "");
    const take = (d, root) => [...root.childNodes].map((n) => document.importNode(n, true));
    if (!document.getElementById("settings-main")) {
      const d = doc(get(`/settings/${groups[0]}/`));
      const m = d.getElementById("main");
      if (!m) return;
      for (const s of m.querySelectorAll("script:not([type='application/json'])")) s.remove();
      main.replaceChildren(...take(d, m));
    }
    const settingsMain = document.getElementById("settings-main");
    const here = settingsMain.querySelector("[data-settings-pane]");
    const at = groups.indexOf(here.dataset.settingsPane);
    let before = here;
    groups.forEach((g, i) => {
      if (i === at) { before = here.nextSibling; return; }
      const d = doc(get(`/settings/${g}/`));
      const pane = d.querySelector("[data-settings-pane]");
      if (!pane) return;
      for (const s of pane.querySelectorAll("script:not([type='application/json'])")) s.remove();
      const node = document.importNode(pane, true);
      node.removeAttribute("data-current");
      if (i < at) settingsMain.insertBefore(node, here);
      else settingsMain.insertBefore(node, before ? before : null), before = node.nextSibling;
      /* Its information sheets. */
      for (const sheet of d.querySelectorAll("#main [id^='settings-info-']:not([id$='-title'])")) {
        if (!document.getElementById(sheet.id) && !sheet.parentElement.closest("[id^='settings-info-']")) main.append(document.importNode(sheet, true));
      }
    });
  }
  document.addEventListener("readystatechange", () => { if (document.readyState === "interactive") merge(); });
}
/* A lesson with a new key opens on a card (viz/key-card.js), a dialog
   over the page. Some thirty gates open a lesson only to type it or read
   the page; for them the card is closed the moment it opens, as a person
   who presses Start does. A gate that tests the card (check-hand-guide,
   check-calm) calls keyCardAsBuilt() before it opens a browser. */
let CARD_AS_BUILT = false;
export function keyCardAsBuilt() { CARD_AS_BUILT = true; }
function pressStart() {
  new MutationObserver(() => { const d = document.getElementById("tt-key-card"); if (d && d.open) d.close(); }).observe(document, { subtree: true, childList: true, attributes: true, attributeFilter: ["open"] });
}
async function settingsLaidOut(context) {
  if (!CARD_AS_BUILT && !context.__gtCard) {
    context.__gtCard = true;
    await context.addInitScript(pressStart).catch(() => {});
  }
  if (!AS_BUILT && !context.__gtSettings) {
    context.__gtSettings = true;
    await context.addInitScript(everyGroup).catch(() => {});
  }
  return context;
}

function wrapBrowser(browser) {
  const newContext = browser.newContext.bind(browser);
  /* browser.newPage() calls this.newContext(), then context.newPage(),
     so this covers it too. */
  browser.newContext = async (options) => quietThirdParty(holdPages(await settingsLaidOut(await newContext(options))));
  return browser;
}

/* GT_CHROMIUM_PATH names a Chromium to use when the one this Playwright
   expects is not on the machine (a container may ship a newer build
   under another path). Unset, Playwright finds its own, as before; a
   gate that names its own executablePath keeps it. */
const CHROMIUM_PATH = process.env.GT_CHROMIUM_PATH || "";
const withPath = (options) => (CHROMIUM_PATH && !(options && options.executablePath) ? { ...options, executablePath: CHROMIUM_PATH } : options);

export const chromium = new Proxy(playwrightChromium, {
  get(target, key) {
    if (key === "launch") return async (options) => wrapBrowser(await target.launch(withPath(options)));
    if (key === "launchPersistentContext") {
      return async (dir, options) => {
        const context = quietThirdParty(holdPages(await settingsLaidOut(await target.launchPersistentContext(dir, withPath(options)))));
        await Promise.all(context.pages().map(quietPage));
        return context;
      };
    }
    const v = Reflect.get(target, key, target);
    return typeof v === "function" ? v.bind(target) : v;
  },
});

/* The header's panels show one group's links at a time since release
   112 (plans/menus.md, answer 5): a gate that presses a link in an open
   panel first shows its group, as a person pointing at the group does.
   A link in view, or in no group, is left as it is. */
export async function showInPanel(page, selector) {
  await page.evaluate((sel) => {
    const a = document.querySelector(sel);
    const list = a && a.closest("[data-panel-links]");
    if (!list || !list.hidden) return;
    const head = document.querySelector(`[aria-controls="${list.id}"]`);
    if (head) head.click();
  }, selector);
}
