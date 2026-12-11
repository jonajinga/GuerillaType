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
              fit, css } }

   It is read from the page itself, not from the profile, so every way a
   theme or picture changes (Settings, the header's switch, a sync, an
   import, a reset, a random pick after a run) is caught the same way:
   a watch on <html> writes the copy again shortly after any change. A
   picture of your own (kept in this browser, shown from a blob:) or from
   another site is not copied; it comes as before, once the modules run. */

const KEY = "tt:paint";
const root = document.documentElement;
const HEX = /^#[0-9a-f]{3,8}$/i;
const PATH = /^\/(?!\/)[A-Za-z0-9._~\/-]+(\?[A-Za-z0-9=&._-]*)?$/;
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
  if (!id || !img || !style) return null;
  const src = img.getAttribute("src") || "";
  if (!PATH.test(src)) return null;
  const s = [...layer.querySelectorAll("source")]
    .map((el) => [el.type, el.media || "", el.getAttribute("srcset") || ""])
    .filter((x) => PATH.test(x[2]));
  return {
    id,
    key: layer.dataset.picture || id,
    src,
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
  const json = JSON.stringify(copy);
  if (json === last) return;
  last = json;
  try { localStorage.setItem(KEY, json); } catch {}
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
    attributeFilter: ["data-theme", "style", "data-backdrop", "data-backdrop-dim", "data-backdrop-blur", "data-backdrop-filter", "data-backdrop-fit"],
  });
  addEventListener("pagehide", () => { if (timer) savePaint(); });
  document.addEventListener("visibilitychange", () => { if (document.visibilityState === "hidden" && timer) savePaint(); });
  soon();
}
