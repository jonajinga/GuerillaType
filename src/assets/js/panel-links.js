/* Settings and Stats open over the page (the owner's request of 7
   November 2026): choosing either one inside the site opens it in a
   full-screen dialog over the page you are on, so a test, a lesson or a
   book page stays exactly as it was underneath. This file is the small
   part every page carries: it decides which clicks open the dialog and
   loads panels.js, which does the rest, the first time one does.

   Every link to /settings/ or /stats/ stays a real link. Only a plain
   left click (or Enter) on one is taken: a middle click, Ctrl, Cmd,
   Shift or Alt with the click, a link that opens elsewhere (target) or
   downloads, and any link on the page it points to, all go where the
   link goes, as before. So do a typed address, a bookmark, a shared
   link and a reload: those load the page itself. A link can opt out
   with data-no-panel. */

const V = window.__cssVersion ? "?v=" + window.__cssVersion : "";
const KINDS = { "/settings/": "settings", "/stats/": "stats" };
/* Settings is a page for each of its groups since release 128. */
const kindOfPath = (path) => (/^\/settings\/([a-z-]+\/)?$/.test(path) ? "settings" : KINDS[path] || null);
/* The page's own address, which the dialog's history entry hides while
   it is open. */
const PAGE_PATH = location.pathname;

/* Which dialog an address opens, or null when it should be followed
   as a link. */
export function panelKind(href) {
  let u;
  try { u = new URL(href, location.href); } catch { return null; }
  if (u.origin !== location.origin || u.search) return null;
  const kind = kindOfPath(u.pathname);
  if (!kind) return null;
  /* On the page itself, a link to it is the page's own business; and on
     a page of Settings, so is a link to another of them. */
  if (u.pathname === PAGE_PATH || kindOfPath(PAGE_PATH) === kind) return null;
  return kind;
}

let loading = null;
const load = () => loading || (loading = import("./panels.js" + V).catch((e) => { loading = null; throw e; }));

/* Open the dialog for an address. If its code cannot be had (offline,
   with this build not yet kept), the address is followed instead. */
export function openPanel(href, { opener = null } = {}) {
  return load()
    .then((m) => m.openPanel(href, { opener }))
    .catch((e) => { console.warn("[panels]", e); location.href = href; });
}
/* For the search and the shortcuts, which go places without a click. */
window.gtOpenPanel = (href, opener) => (panelKind(href) ? (openPanel(href, { opener }), true) : false);

document.addEventListener("click", (e) => {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
  const a = e.target.closest && e.target.closest("a[href]");
  if (!a || a.hasAttribute("download") || a.hasAttribute("data-no-panel")) return;
  if (a.target && a.target !== "_self") return;
  if (!panelKind(a.href)) return;
  e.preventDefault();
  openPanel(a.href, { opener: a });
});

/* A link that looks about to be used gets its code fetched, so the
   dialog opens at once when it is. */
const warm = (e) => {
  const a = e.target.closest && e.target.closest("a[href]");
  const kind = a && panelKind(a.href);
  if (kind) load().then((m) => m.warm(kind, new URL(a.href).pathname)).catch(() => {});
};
document.addEventListener("pointerover", warm, { passive: true });
document.addEventListener("focusin", warm);
document.addEventListener("touchstart", warm, { passive: true });
