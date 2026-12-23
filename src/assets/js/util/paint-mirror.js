/* What the page looked like, kept for the next page's first frame.

   The theme, a theme built in Settings, the background picture and its
   dimming all live in the profile, which only the page's modules read,
   so a page used to open in the plain theme with no picture and switch
   a second or two later, longer on a phone opened from its home screen.
   This keeps a small copy of what is on screen in tt:paint, and the
   script at the top of base.njk puts it on before the first frame:

     { v: 1,
       theme: data-theme on <html>, the copy is used only when the theme
              read from tt:theme is the same, so tt:theme stays the one
              authority for the theme,
       bg:    the page color, for the window before the stylesheet and
              for the phone's status bar (meta theme-color),
       cs:    "dark" or "light", for meta color-scheme,
       c:     the tokens of a theme built in Settings, hex only,
       p:     the background picture, when it is one of the site's own
              files: { id, key, src, s: [[type, media, srcset]], d, b, f,
              fit, css, ph, day } }, where `day` is the day of a daily picture and ph is a small soft copy of a picture
              of your own (a data: URL of at most 4 KB) when src is empty

   It is read from the page itself, not from the profile, so every way a
   theme or picture changes (Settings, the header's switch, a sync, an
   import, a reset, a random pick after a run) is caught the same way:
   a watch on <html> writes the copy again shortly after any change. A
   picture of your own (kept in this browser, shown from a blob:) is
   kept as its small soft copy only; a picture from another site is not
   copied, and comes as before, once the modules run. */

import { dataUrl, dataBase } from "../engine/data-url.js";
import { KEY_PROFILES } from "../storage.js";

const KEY = "tt:paint";
const root = document.documentElement;
const HEX = /^#[0-9a-f]{3,8}$/i;
const PH = /^data:image\/(jpeg|webp);base64,[A-Za-z0-9+\/]+=*$/;
const PATH = /^\/(?!\/)[A-Za-z0-9._~\/-]+(\?[A-Za-z0-9=&._-]*)?$/;
/* A cover comes from the data host in production (engine/data-url.js),
   which the next page's first script also allows (base.njk). */
const COVERS = dataUrl("/assets/img/covers/"), ORIGIN = dataBase().origin;
const PICTURES = dataUrl("/assets/img/pictures/");
const okPath = (u) => PATH.test(u) || (!!ORIGIN && (u.startsWith(COVERS) || u.startsWith(PICTURES)) && PATH.test(u.slice(ORIGIN.length)));
let timer = 0;
let last = null;

function hex(rgb) {
  const m = String(rgb).match(/[\d.]+/g);
  if (!m || m.length < 3) return null;
  return "#" + m.slice(0, 3).map((n) => Math.max(0, Math.min(255, Math.round(+n))).toString(16).padStart(2, "0")).join("");
}

/* The page color as the browser resolves it, whatever form the token
   is written in. */
function pageColor() {
  const probe = document.createElement("i");
  probe.style.cssText = "display:none;color:var(--bg-0)";
  document.head.appendChild(probe);
  const c = hex(getComputedStyle(probe).color);
  probe.remove();
  return c;
}

/* A theme built in Settings: hex tokens painted inline on <html>. */
function builtTokens() {
  const out = {};
  let any = false;
  for (let i = 0; i < root.style.length; i++) {
    const name = root.style[i];
    if (!/^--[a-z0-9-]+$/.test(name)) continue;
    const v = root.style.getPropertyValue(name).trim();
    if (HEX.test(v)) { out[name] = v; any = true; }
  }
  return any ? out : null;
}

function picture() {
  const id = root.getAttribute("data-backdrop");
  const layer = document.querySelector("body > .backdrop");
  const img = layer && layer.querySelector("img.backdrop__img");
  const style = document.getElementById("backdrop-style");
  /* A page that is typed on shows no picture of the day (look.js), and
     leaves the copy the last page made for the next one. */
  if (!id && root.hasAttribute("data-daily-plain")) {
    try {
      const was = JSON.parse(localStorage.getItem(KEY) || "null");
      if (was && was.v === 1 && was.p && was.p.day && was.theme === root.getAttribute("data-theme")) return was.p;
    } catch {}
    return null;
  }
  if (!id || !img || !style) return null;
  /* The day's picture: kept with its day, and only in a browser that
     keeps a profile already, so a first visit still stores nothing. */
  const day = Number(root.getAttribute("data-backdrop-day")) || 0;
  if (day) { try { if (!localStorage.getItem(KEY_PROFILES)) return null; } catch { return null; } }
  const src = img.getAttribute("src") || "";
  /* Your own picture: only its small soft copy (backdrop.js), which the
     next page shows until the picture itself has loaded. */
  /* While only the soft copy shows, the layer is named "ph:" and the
     picture's own name (base.njk), so backdrop.js still loads the picture. */
  const named = layer.dataset.picture || id;
  const key = layer.dataset.phKey && named === "ph:" + layer.dataset.phKey ? layer.dataset.phKey : named;
  const ph = layer.dataset.phKey === key && PH.test(layer.dataset.ph || "") ? layer.dataset.ph : "";
  if (!okPath(src) && !ph) return null;
  const s = [...layer.querySelectorAll("source")]
    .map((el) => [el.type, el.media || "", el.getAttribute("srcset") || ""])
    .filter((x) => okPath(x[2]));
  return {
    ...(day ? { day } : {}),
    id,
    key,
    src: okPath(src) ? src : "",
    ph,
    s,
    d: root.getAttribute("data-backdrop-dim") || "",
    b: root.getAttribute("data-backdrop-blur") || "",
    f: root.hasAttribute("data-backdrop-filter") ? 1 : 0,
    fit: root.getAttribute("data-backdrop-fit") || "",
    css: style.textContent || "",
  };
}

export function savePaint() {
  clearTimeout(timer);
  timer = 0;
  const theme = root.getAttribute("data-theme") || "";
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(theme)) return;
  const copy = {
    v: 1,
    theme,
    bg: pageColor(),
    cs: getComputedStyle(root).colorScheme === "dark" ? "dark" : "light",
    c: builtTokens(),
    p: picture(),
  };
  /* The status bar of a phone follows the page as it changes. */
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && copy.bg) meta.setAttribute("content", copy.bg);
  /* The plain light theme with no built colors and no picture is what
     every page already paints in its first frame, so nothing is kept for
     it (and a first visit stores nothing, as Settings promises). */
  const empty = (x) => !x || (typeof x === "object" && !Object.keys(x).length);
  const json = theme === "light" && empty(copy.c) && empty(copy.p) ? "" : JSON.stringify(copy);
  if (json === last) return;
  last = json;
  try { if (json) localStorage.setItem(KEY, json); else localStorage.removeItem(KEY); } catch {}
}

function soon() {
  clearTimeout(timer);
  timer = setTimeout(savePaint, 300);
}

/* Started once by main.js. The first copy is taken once the modules
   have had time to put on the profile's theme and picture. */
export function watchPaint() {
  new MutationObserver(soon).observe(root, {
    attributes: true,
    attributeFilter: ["data-theme", "style", "data-backdrop", "data-backdrop-dim", "data-backdrop-blur", "data-backdrop-filter", "data-backdrop-fit", "data-backdrop-ph", "data-backdrop-day"],
  });
  addEventListener("pagehide", () => { if (timer) savePaint(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && timer) savePaint(); });
  soon();
}
