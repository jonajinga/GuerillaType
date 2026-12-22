/* A theme's stylesheet, loaded when it is needed (1 November 2026).

   global.css holds only Light and Dark. Every other theme is a file of
   its own, /assets/css/themes/<id>.css (src/_data/themes.js,
   DEFAULT_THEMES). The pre-paint script in base.njk writes the link for
   the theme a page opens in; this module loads any other before it is
   put on, so a theme is never shown half-applied: the page keeps the
   theme it has until the new one's file has arrived, then switches in
   one step.

   A file loads once per page. Each <link> is marked data-theme-css="<id>",
   the pre-paint script's included, so a theme already on the page is
   ready at once. */

const DEFAULTS = new Set(["light", "dark"]);
const ID = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const pending = new Map();

export function themeCssUrl(id) {
  const v = typeof window !== "undefined" && window.__cssVersion ? "?v=" + window.__cssVersion : "";
  return `/assets/css/themes/${id}.css${v}`;
}

const linkFor = (id) => document.querySelector(`link[data-theme-css="${id}"]`);

/* Whether the theme can be put on now, with nothing to wait for. */
export function themeCssReady(id) {
  if (DEFAULTS.has(id)) return true;
  if (typeof id !== "string" || !ID.test(id)) return false;
  const link = linkFor(id);
  return !!(link && link.sheet);
}

/* Resolves true once the theme's rules are on the page, false if the
   file could not be had (an id that is not a theme, or offline with no
   copy kept). */
export function loadThemeCss(id) {
  if (themeCssReady(id)) return Promise.resolve(true);
  if (typeof id !== "string" || !ID.test(id)) return Promise.resolve(false);
  if (pending.has(id)) return pending.get(id);
  const p = new Promise((resolve) => {
    const old = linkFor(id);
    if (old) old.remove();   // a link that failed earlier, or one still unread
    const link = document.createElement("link");
    link.rel = "stylesheet";
    link.href = themeCssUrl(id);
    link.dataset.themeCss = id;
    link.onload = () => { pending.delete(id); resolve(true); };
    link.onerror = () => { pending.delete(id); link.remove(); resolve(false); };
    document.head.appendChild(link);
  });
  pending.set(id, p);
  return p;
}

/* Put a theme's name on the page with nothing easing in between
   (plans/motion-2.md, M6). A link or a button eases its color for a hover,
   and through a change of theme it kept the old theme's color for some
   70 ms, unreadable on the new ground. The new colors are read once while
   no transition may start; then every transition is as it was. */
export function setThemeAttr(id) {
  const root = document.documentElement;
  if (root.getAttribute("data-theme") === id) return;
  root.setAttribute("data-no-ease", "");
  root.setAttribute("data-theme", id);
  void getComputedStyle(root).color;
  requestAnimationFrame(() => requestAnimationFrame(() => root.removeAttribute("data-no-ease")));
}
