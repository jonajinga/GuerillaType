/* Settings and Stats over the page (the owner's request of 7 November
   2026). panel-links.js decides which clicks open them; this opens one
   in a full-screen dialog, fills it and closes it again.

   One source of truth. The dialog holds the page itself: the HTML of
   /settings/ or /stats/ is fetched once, its <main> taken, and a fresh
   copy of it put in the dialog each time it opens, with the page's own
   stylesheet, and the page's own module (pages/settings-boot.js,
   pages/stats-boot.js) run against it. So the dialog shows what the
   page shows and behaves as it does, and a second open reuses all of
   it. Each open runs the module afresh, so Stats includes a run typed
   since; an AbortController ends what the module started outside its
   markup (listeners on the window and the document, timers) when the
   dialog closes, and the markup goes with it.

   The page underneath is left exactly as it was. It is hidden while the
   dialog is open (visibility only, so nothing in it moves or is
   measured again), made inert by the dialog, and a typing test going
   on is paused, never ended (practice-boot.js hears "gt:panel-open").
   Ids: the dialog's copy of the page must not share an id with the page
   underneath. None do as built (check-overlay-panels), and an id made
   later on the page (an article's contents name its headings) is set
   aside while the dialog is open and given back after.

   History: opening adds one entry with the dialog's address (/settings/,
   /settings/#pref-background), so a reload while it is open loads the
   real page and Back closes it. Moving within the dialog replaces that
   entry rather than adding more (util/scroller.js, addressHash). Close
   and Escape go back over the entry, so none is left behind; Forward
   opens the dialog again.

   Focus goes into the dialog when it opens (to the setting a link names,
   or to its title) and back to the control that opened it when it
   closes, or, when that control has gone with a menu that closed, to
   the button that opens that menu. */

import { icon } from "./util/icons.js";
import { contentsOf } from "./contents.js";
import { scrollerOf, addressHash } from "./util/scroller.js";
import { afterClose } from "./util/close-after-fade.js";
import { inChildRoom } from "./room.js";

const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";
/* A module that failed to arrive is kept as a failure by the browser
   for the life of the page, so asking again means asking under a new
   address: "&retry=1", "&retry=2". Each kind counts its own tries. */
const tries = {};
const fresh = (path, kind) => path + V + (tries[kind] ? `${V ? "&" : "?"}retry=${tries[kind]}` : "");
const PANELS = {
  settings: {
    path: "/settings/",
    title: "Settings",
    load: () => import(fresh("./pages/settings-boot.js", "settings")),
    mount: (m, root, signal) => m.mountSettings({ signal }),
  },
  stats: {
    path: "/stats/",
    title: "Stats",
    load: () => import(fresh("./pages/stats-boot.js", "stats")),
    mount: (m, root, signal) => m.mountStats({ root, signal }),
  },
};
/* The page's module, asked for twice before the dialog gives up. */
function loadKind(kind) {
  const P = PANELS[kind];
  return P.load().catch(() => { tries[kind] = (tries[kind] || 0) + 1; return P.load(); })
    .catch((e) => { tries[kind] = (tries[kind] || 0) + 1; throw e; });
}
/* Settings is a page for each of its groups (release 128): the list at
   /settings/ and /settings/<group>/, all of them in the one dialog. */
const SETTINGS_PAGE = /^\/settings\/([a-z-]+\/)?$/;
const kindOf = (pathname) => (SETTINGS_PAGE.test(pathname) ? "settings" : Object.keys(PANELS).find((k) => PANELS[k].path === pathname) || null);

/* A window opens what the page it holds would open. In a child's place the
   layout turns some addresses away before they are drawn, and nothing in a
   window passes the layout, so it asks the same guard
   (src/child-place-js.njk) and lets the page itself say so. */
const turnedAway = (address) => {
  if (!inChildRoom()) return false;
  const kid = window.__childBooks;
  if (kid && kid.open(address)) return false;
  location.assign(address);
  return true;
};

/* ---------------- what each kind needs, fetched once ---------------- */

const pages = new Map();   // path -> Promise<{ html, css, where }>
function fetchPage(path) {
  if (pages.has(path)) return pages.get(path);
  const p = fetch(path, { credentials: "same-origin" })
    .then((r) => { if (!r.ok) throw new Error("HTTP " + r.status); return r.text(); })
    .then((text) => {
      /* A page from another build would not match this page's modules:
         the caller follows the link instead. */
      const ver = (text.match(/__cssVersion\s*=\s*["']([^"']+)["']/) || [])[1] || "";
      if (window.__cssVersion && ver && ver !== window.__cssVersion) throw Object.assign(new Error("another build"), { build: true });
      const doc = new DOMParser().parseFromString(text, "text/html");
      const main = doc.getElementById("main");
      if (!main) throw new Error("no main");
      /* Scripts in the markup do not run when it is put in the dialog:
         the module does their work. */
      for (const s of main.querySelectorAll("script:not([type='application/json'])")) s.remove();
      const css = [...doc.querySelectorAll('link[rel="stylesheet"][href*="/assets/css/page-"]')].map((l) => l.getAttribute("href"));
      /* /settings/ carries where each id of Settings is now. */
      let where = null;
      try { const w = doc.getElementById("settings-where"); if (w) where = JSON.parse(w.textContent); } catch {}
      return { html: main.innerHTML, css, where };
    });
  pages.set(path, p);
  p.catch(() => pages.delete(path));
  return p;
}
const sheets = new Map();  // href -> Promise
function loadCss(href) {
  if (sheets.has(href)) return sheets.get(href);
  const want = new URL(href, location.href).href;
  const have = [...document.querySelectorAll('link[rel="stylesheet"]')].find((l) => l.href === want);
  const p = new Promise((resolve) => {
    if (have) { resolve(); return; }
    const l = document.createElement("link");
    l.rel = "stylesheet";
    l.href = href;
    l.onload = l.onerror = () => resolve();
    document.head.append(l);
  });
  sheets.set(href, p);
  return p;
}
/* Everything for one kind, so a link that looks about to be used costs
   nothing when it is. */
export function warm(kind, path = PANELS[kind] && PANELS[kind].path) {
  if (!PANELS[kind]) return;
  fetchPage(path).then((d) => Promise.all(d.css.map(loadCss))).catch(() => {});
  PANELS[kind].load().catch(() => {});
}

/* ---------------- the dialog ---------------- */

let dialog = null, titleEl = null, closeBtn = null, scroll = null, main = null;
function build() {
  if (dialog) return dialog;
  dialog = document.createElement("dialog");
  dialog.className = "gt-panel";
  dialog.id = "gt-panel";
  dialog.setAttribute("aria-labelledby", "gt-panel-title");
  dialog.innerHTML = `
    <div class="gt-panel__bar"><div class="gt-panel__bar-in">
      <p class="gt-panel__title" id="gt-panel-title" tabindex="-1"></p>
      <button type="button" class="gt-panel__close" id="gt-panel-close" aria-label="Close" data-tip="Close (Esc)" data-tip-placement="bottom">${icon("x")}</button>
    </div></div>
    <div class="gt-panel__scroll" data-panel-scroll>
      <div class="gt-panel__main site-main" data-panel-main></div>
    </div>`;
  titleEl = dialog.querySelector(".gt-panel__title");
  closeBtn = dialog.querySelector(".gt-panel__close");
  scroll = dialog.querySelector("[data-panel-scroll]");
  main = dialog.querySelector("[data-panel-main]");
  document.body.append(dialog);
  closeBtn.addEventListener("click", () => closePanel());
  /* Escape: the dialog would close itself; it is closed here instead, so
     the history entry and the focus are seen to. */
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); closePanel(); });
  /* Closed some other way (a browser's own gesture): tidy up all the same. */
  dialog.addEventListener("close", () => { if (current && !dialog.open) closePanel({ already: true }); });
  window.addEventListener("popstate", onPop, true);
  return dialog;
}

let current = null;   // { kind, back, ac, handle, token }
let token = 0;
let skipPop = 0;

/* Open the dialog for an address. `push` is false when the address is
   already in the history (Forward). Answers false when it did not open. */
export function openPanel(href, { opener = null, push = true } = {}) {
  const u = new URL(href, location.href);
  const kind = kindOf(u.pathname);
  if (!kind) return false;
  if (turnedAway(u.pathname + u.hash)) return true;
  build();
  /* The dialog that is open already: go to the part the link names, or
     to another page of Settings, in its place. */
  if (current && current.kind === kind) {
    /* An old address of Settings (/settings/#<id>) is another page. */
    const old = kind === "settings" && u.pathname === "/settings/" && u.hash.length > 1;
    if (u.pathname === current.path && !old) {
      if (u.hash) { addressHash(u.hash, main); goTo(u.hash); }
      return true;
    }
    empty();
    try { history.replaceState({ gtPanel: kind }, "", u.pathname + u.hash); } catch {}
    scroll.scrollTop = 0;
    current.path = u.pathname;
    current.token = ++token;
    current.ac = new AbortController();
    fill(kind, u.pathname, u.hash, current.token, { moved: true });
    return true;
  }
  const address = u.pathname + u.hash;
  titleEl.textContent = PANELS[kind].title;
  closeBtn.setAttribute("aria-label", "Close " + PANELS[kind].title);
  dialog.dataset.panel = kind;
  if (current) {
    /* Settings to Stats, or back: one dialog, one entry, new contents. */
    empty();
    try { history.replaceState({ gtPanel: kind }, "", address); } catch {}
    current.kind = kind;
    current.path = u.pathname;
    scroll.scrollTop = 0;
    titleEl.focus({ preventScroll: true });
  } else {
    current = { kind, path: u.pathname, back: returnTo(opener || document.activeElement) };
    if (push) { try { history.pushState({ gtPanel: kind }, "", address); } catch {} }
    show();
  }
  current.token = ++token;
  current.ac = new AbortController();
  document.documentElement.setAttribute("data-panel-open", kind);
  fill(kind, u.pathname, u.hash, current.token);
  return true;
}

function show() {
  /* The page's scrollbar would stay beside the dialog's; it goes, and
     where it took room, the room stays, so nothing underneath moves. */
  const root = document.documentElement;
  const gutter = window.innerWidth - root.clientWidth > 0;
  root.toggleAttribute("data-panel-gutter", gutter);
  /* The toast shows what a change did; in the dialog it has to be in
     the dialog, or it would be drawn under it. */
  const toast = document.getElementById("toast");
  if (toast) dialog.append(toast);
  scroll.scrollTop = 0;
  dialog.showModal();
  titleEl.focus({ preventScroll: true });
  window.dispatchEvent(new CustomEvent("gt:panel-open", { detail: { kind: current.kind } }));
}

function status(text, link, retry) {
  main.replaceChildren();
  const p = document.createElement("p");
  p.className = "gt-panel__status";
  p.setAttribute("role", "status");
  p.textContent = text;
  if (retry) {
    p.append(" ");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "btn btn--small";
    b.textContent = "Try again";
    b.addEventListener("click", retry);
    p.append(b);
  }
  if (link) {
    p.append(" ");
    const a = document.createElement("a");
    a.href = link.href;
    a.textContent = link.text;
    a.setAttribute("data-no-panel", "");
    p.append(a);
  }
  main.append(p);
}

async function fill(kind, path, hash, my, { moved = false } = {}) {
  const P = PANELS[kind];
  const stale = () => !current || current.token !== my;
  delete dialog.dataset.ready;
  status(`Loading ${P.title.toLowerCase()}…`);
  let page, mod;
  try {
    /* An old address of Settings, /settings/#<id>: the group's page that
       holds the id now, as /settings/ itself would send it on. */
    if (kind === "settings" && path === "/settings/" && hash.length > 1) {
      const hub = await fetchPage(path);
      const to = settingsTarget(hub.where, hash);
      if (to && !stale()) {
        if (turnedAway(to.path + to.hash)) return;
        path = current.path = to.path;
        hash = to.hash;
        moved = true;
        try { history.replaceState({ gtPanel: kind }, "", path + hash); } catch {}
      }
    }
    [page, mod] = await Promise.all([
      fetchPage(path).then(async (d) => { await Promise.all(d.css.map(loadCss)); return d; }),
      loadKind(kind),
    ]);
  } catch (e) {
    if (stale()) return;
    if (e && e.build) { location.href = path + hash; return; }
    console.warn("[panels]", kind, e);
    status(`${P.title} did not load, because part of it did not arrive. Check your connection, then`, { href: path + hash, text: `open ${P.title} as a page.` }, () => { if (!stale()) fill(kind, path, hash, my, { moved }); });
    dialog.dataset.failed = "true";
    return;
  }
  delete dialog.dataset.failed;
  if (stale()) return;
  /* A class the last page put on its root (Stats with no runs yet) goes. */
  main.className = "gt-panel__main site-main";
  main.innerHTML = page.html;
  holdIds();
  const signal = current.ac.signal;
  /* Settings is its list of groups, the same list the page has
     (plans/quiet.md, S1): one group shows at a time, and the list is
     the way between them, so nothing here is deeper than two levels.
     The page's two small scripts do not run in the dialog; this says
     what they say, so no group is drawn before settings-page.js has
     chosen the one to show. */
  const shell = main.querySelector("#settings-shell");
  if (shell) shell.setAttribute("data-ready", "");
  /* The contents beside Stats: mounted here, since its own script tag
     does not run in the dialog. */
  for (const bar of main.querySelectorAll("[data-contents]")) contentsOf(bar, { signal });
  try {
    current.handle = await P.mount(mod, main, signal);
  } catch (e) {
    console.warn("[panels]", kind, e);
  }
  if (stale()) return;
  /* Everything is drawn and wired (the gates wait for this). */
  dialog.dataset.ready = "true";
  /* A link to a part of the page: focus there. Settings puts it on the
     setting itself (settings-page.js); here, a section of Stats. */
  if (hash && (moved || (dialog.contains(document.activeElement) && document.activeElement === titleEl))) goTo(hash, { settle: true });
  else if (moved) {
    /* Another page of Settings: focus on its title (a group's first
       heading, or the list's h1). */
    const h = main.querySelector(".settings-section h2") || main.querySelector("h1");
    if (h) { if (!h.hasAttribute("tabindex")) h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }
}
/* Where an old address of Settings leads (the map /settings/ carries). */
function settingsTarget(where, hash) {
  if (!where || !where.ids) return null;
  let id = "";
  try { id = decodeURIComponent(hash.slice(1)); } catch { return null; }
  const ids = where.ids, aliases = where.aliases || {};
  const to = [id, aliases[id], id.replace(/-hint$/, ""), id.replace(/-hint$/, "-name")].find((x) => x && ids[x]);
  if (!to) return null;
  return { path: `/settings/${ids[to]}/`, hash: (where.groups || []).includes(to) ? "" : "#" + to };
}

/* Go to the part of the dialog an address names. */
function goTo(hash, { settle = false } = {}) {
  let el = null;
  try {
    const id = decodeURIComponent(hash.slice(1));
    el = document.getElementById(id);
    /* An id Stats gave up when two of its parts merged is kept as an
       alias by the part that took its place (stats/views.js, byId). */
    if ((!el || !main.contains(el)) && id) el = main.querySelector(`[data-alias~="${id.replace(/["\\]/g, "")}"]`);
  } catch {}
  if (!el || !main.contains(el)) return;
  const page = current && current.handle && current.handle.page;
  if (page && page.reveal) { page.reveal(el); return; }
  const bar = main.querySelector("[data-contents]");
  const contents = bar && bar.gtContents;
  const entry = contents && contents.links.find((a) => a.hash === hash);
  if (contents && (entry || el.closest(".stats-section, .settings-section"))) { contents.go(el, { keep: settle }); return; }
  const sc = scrollerOf(el);
  sc.to(el.getBoundingClientRect().top + sc.top - sc.coverBottom() - 12);
  if (!el.matches("a[href], button, input, select, textarea, summary, [tabindex]")) el.setAttribute("tabindex", "-1");
  el.focus({ preventScroll: true });
}

/* ---------------- ids ---------------- */

let held = [];
function holdIds() {
  const mine = new Set([...main.querySelectorAll("[id]")].map((el) => el.id));
  for (const el of document.querySelectorAll("[id]")) {
    if (dialog.contains(el) || !mine.has(el.id)) continue;
    held.push([el, el.id]);
    el.removeAttribute("id");
  }
}
function giveIdsBack() {
  /* A closing dialog still holds its copy of an id while it fades; the
     page's element takes it back all the same (plans/motion-2.md, fault 11). */
  for (const [el, id] of held) {
    const has = document.getElementById(id);
    if (!has || dialog.contains(has)) el.id = id;
  }
  held = [];
}

/* ---------------- closing ---------------- */

/* What the module started ends, and the page has its ids again. */
function stop() {
  if (current.ac) current.ac.abort();
  const h = current.handle;
  current.handle = null;
  try { if (h && h.unmount) h.unmount(); } catch {}
  giveIdsBack();
}
/* The markup goes too. */
function empty() {
  if (!current) return;
  stop();
  main.replaceChildren();
}

export function closePanel({ fromHistory = false, already = false } = {}) {
  if (!current) return;
  const { kind, back } = current;
  stop();
  current = null;
  delete dialog.dataset.ready;
  if (!already && dialog.open) dialog.close();
  /* The markup stays until the panel has faded, or it fades as a blank
     box; a panel opened again meanwhile is left alone (plans/motion-2.md, fault 11). */
  afterClose(dialog, () => { if (!dialog.open) main.replaceChildren(); });
  const root = document.documentElement;
  root.removeAttribute("data-panel-open");
  root.removeAttribute("data-panel-gutter");
  const toast = document.getElementById("toast");
  if (toast && toast.parentElement === dialog) document.body.append(toast);
  /* Back over the dialog's entry, so none is left behind. */
  if (!fromHistory && history.state && history.state.gtPanel) {
    skipPop++;
    history.back();
  }
  giveFocusBack(back);
  window.dispatchEvent(new CustomEvent("gt:panel-close", { detail: { kind } }));
}

function onPop(e) {
  if (skipPop) { skipPop--; e.stopImmediatePropagation(); return; }
  const state = history.state;
  if (current) {
    /* Still on the dialog's own address: nothing to do. */
    if (state && state.gtPanel && kindOf(location.pathname) === current.kind) { e.stopImmediatePropagation(); return; }
    /* Back: the page underneath is where it was, so it hears nothing. */
    e.stopImmediatePropagation();
    if (state && state.gtPanel && kindOf(location.pathname)) { openPanel(location.href, { push: false }); return; }
    closePanel({ fromHistory: true });
    return;
  }
  /* Forward, onto the dialog's entry. */
  if (state && state.gtPanel && kindOf(location.pathname)) {
    e.stopImmediatePropagation();
    openPanel(location.href, { push: false });
  }
}

/* Where focus goes back to, worked out as the dialog opens, since a
   menu may redraw or drop its links once it closes: the control itself,
   then the button of each menu or sheet it was in, innermost first. */
function returnTo(opener) {
  const list = [opener];
  for (let a = opener && opener.parentElement; a; a = a.parentElement) {
    if (!a.id) continue;
    const button = document.querySelector(`[aria-controls~="${CSS.escape(a.id)}"]`);
    if (button) list.push(button);
  }
  return list;
}
const focusable = (el) => !!el && el.isConnected && el.getClientRects().length > 0 && !el.closest("[inert], dialog:not([open]), [hidden]");
function giveFocusBack(list) {
  const el = list.find(focusable);
  if (!el) return;
  el.focus({ preventScroll: true });
  /* With reduced motion every transition lasts .01 ms (reset.css),
     visibility's too, so for a frame or two the page underneath is
     still hidden and cannot take focus: it is given again, a frame at a
     time, until it lands, for a dozen frames at most. */
  let tries = 0;
  const again = () => {
    const a = document.activeElement;
    if (a === el || !el.isConnected || (a && a !== document.body && !dialog.contains(a)) || ++tries > 12) return;
    el.focus({ preventScroll: true });
    if (document.activeElement !== el) requestAnimationFrame(again);
  };
  if (document.activeElement !== el) requestAnimationFrame(again);
}
