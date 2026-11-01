/* The background picture behind every page (plans/parity.md, section
 * 10). look.js imports this only when a profile has a picture chosen,
 * so a visitor without one downloads neither this file nor any image.
 *
 * What it puts on the page:
 *   - <div class="backdrop"> as the first child of <body>: a <picture>
 *     with the AVIF and JPEG files for a wide and a tall screen, the
 *     browser picking one of each, and a layer of the page color over
 *     it (components/backdrop.css);
 *   - data-backdrop="<id>" on <html>, which makes <body> transparent so
 *     the layer shows through, and data-backdrop-dim with the dimming
 *     in use: "0" for None, which also gives the text on the page a thin
 *     edge of the page color (components/backdrop.css);
 *   - one <style id="backdrop-style">: the dimming, the blur, and the
 *     text colors that contrastPlan() (engine/backgrounds.js) moved so
 *     every kind of text keeps its contrast over any picture. They are
 *     !important because a theme built in Settings sets its colors on
 *     <html> itself (util/custom-theme.js), and they must win over it
 *     too. The colors are worked out again whenever the theme changes.
 *
 * Off removes all three. Nothing here is saved; the choice lives in the
 * profile (preferences.background, backgroundDim, backgroundBlur). */

import { backgroundById, backgroundFiles, dimValue, blurPx, contrastPlan, CHECKED_TOKENS, parseColor, toHex } from "./engine/backgrounds.js";

const root = document.documentElement;
const STYLE_ID = "backdrop-style";
let current = null;        // { id, dim, blur }
let observer = null;
let painting = 0;

/* The theme's own colors, read with this module's overrides switched
   off. A probe element resolves whatever form a token is written in
   (hex, rgb(), a color-mix) to rgb(). */
function readTokens() {
  const style = document.getElementById(STYLE_ID);
  if (style && style.sheet) style.sheet.disabled = true;
  const probe = document.createElement("span");
  probe.style.cssText = "position:absolute;visibility:hidden;pointer-events:none";
  document.body.appendChild(probe);
  const out = {};
  for (const name of ["bg-0", ...CHECKED_TOKENS.map(([n]) => n)]) {
    probe.style.color = "";
    probe.style.color = `var(--${name})`;
    const c = parseColor(getComputedStyle(probe).color);
    if (c) out[name] = toHex(c);
  }
  probe.remove();
  if (style && style.sheet) style.sheet.disabled = false;
  return out;
}

function styleEl() {
  let el = document.getElementById(STYLE_ID);
  if (!el) {
    el = document.createElement("style");
    el.id = STYLE_ID;
    document.head.appendChild(el);
  }
  return el;
}

function paint() {
  if (!current) return;
  const plan = contrastPlan(readTokens(), dimValue(current.dim));
  const px = blurPx(current.blur);
  const colors = Object.entries(plan.overrides).map(([k, v]) => `--${k}:${v} !important`).join(";");
  styleEl().textContent = `html[data-backdrop]{--backdrop-dim:${plan.dim};--backdrop-blur:${px}px${colors ? ";" + colors : ""}}`;
  root.setAttribute("data-backdrop-dim", String(plan.dim));
  if (px) root.setAttribute("data-backdrop-blur", String(px));
  else root.removeAttribute("data-backdrop-blur");
}

/* A theme change (the light and dark switch, a preset, a built theme
   painted on <html>) needs the colors worked out again: once per
   frame at most. */
function watchTheme() {
  if (observer) return;
  observer = new MutationObserver(() => {
    if (painting) return;
    painting = requestAnimationFrame(() => { painting = 0; paint(); });
  });
  observer.observe(root, { attributes: true, attributeFilter: ["data-theme", "style"] });
}

function layer() {
  let el = document.querySelector("body > .backdrop");
  if (!el) {
    el = document.createElement("div");
    el.className = "backdrop";
    el.setAttribute("aria-hidden", "true");
    document.body.prepend(el);
  }
  return el;
}

function showPicture(b) {
  const el = layer();
  if (el.dataset.picture === b.id) return;
  el.dataset.picture = b.id;
  const f = backgroundFiles(b);
  const picture = document.createElement("picture");
  const source = (type, media, src) => {
    const s = document.createElement("source");
    s.type = type;
    if (media) s.media = media;
    s.srcset = src;
    return s;
  };
  const img = document.createElement("img");
  img.className = "backdrop__img";
  img.alt = "";
  img.decoding = "async";
  img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
  /* The first source that matches wins: the tall cut on a screen taller
     than it is wide, then the wide one. A browser without AVIF takes the
     one JPEG, the wide cut, which the page crops to fit. */
  picture.append(
    source("image/avif", "(orientation: portrait)", f.tallAvif),
    source("image/avif", "", f.wideAvif),
    img,
  );
  img.src = f.wideJpg;
  el.replaceChildren(picture);
}

function clear() {
  current = null;
  if (observer) { observer.disconnect(); observer = null; }
  const el = document.querySelector("body > .backdrop");
  if (el) el.remove();
  const style = document.getElementById(STYLE_ID);
  if (style) style.remove();
  root.removeAttribute("data-backdrop");
  root.removeAttribute("data-backdrop-dim");
  root.removeAttribute("data-backdrop-blur");
}

/* prefs: the profile's preferences. An unknown id (a picture since
   removed, a value from an old backup) counts as none. */
export function applyBackdrop(prefs) {
  const b = backgroundById(prefs && prefs.background);
  if (!b || !document.body) { clear(); return; }
  current = { id: b.id, dim: prefs.backgroundDim, blur: prefs.backgroundBlur };
  root.setAttribute("data-backdrop", b.id);
  showPicture(b);
  paint();
  watchTheme();
}
