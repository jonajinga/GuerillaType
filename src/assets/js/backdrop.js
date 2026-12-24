/* The background picture behind every page (plans/options.md, section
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
 * profile (preferences.background, backgroundDim, backgroundBlur, and the
 * picture's brightness, saturation and opacity).
 *
 * Your own picture (background "own") is read from this browser's own
 * store (own-picture.js) and shown from a blob: address made here, so it
 * is never asked of any server. Its contrast plan fits the picture: the
 * lightest and darkest points of the pixels kept with it, through the
 * brightness and saturation chosen, take the place of white and black.
 * With no picture kept in this browser for the profile (a profile synced
 * from another device), there is no picture, as with None.
 *
 * A cover (background "cover:<key>", engine/backgrounds.js) is the one
 * AVIF its book's page shows, found by its version in
 * /data/cover-files.json (engine/cover-backgrounds.js). Like a museum
 * picture it may hold anything from white to black, so its text colors
 * are worked out the same way. A key the list does not have (a cover
 * since removed) counts as none.
 *
 * A picture of the library (background "pic:<id>-<v>") and the day's
 * picture (background "daily", put here by daily.js and never saved) are
 * found by their file's name on the data host, with no list read
 * (engine/daily-picture.js). Their colors are worked out as a museum
 * picture's are, for a picture that may hold anything from white to black.
 *
 * A picture from an address (background "url", the address in
 * backgroundUrl; the owner's decision of 9 November 2026) is loaded by
 * the browser straight from that site, with no referrer, only when the
 * person has chosen it, and only an https address. Its colors are
 * worked out as a cover's are. The fit (backgroundFit: cover, contain or
 * stretch) applies to every picture, through data-backdrop-fit. */

import { dimValue, blurPx, contrastPlan, CHECKED_TOKENS, parseColor, toHex, pictureFilters, pictureExtremes } from "./engine/picture-look.js";
import { isLibraryBackground, libraryKey, LIBRARY_DIR } from "./engine/daily-picture.js";
import { dataUrl } from "./engine/data-url.js";
import { getActiveId } from "./profiles.js";

/* engine/backgrounds.js OWN_BACKGROUND and COVER_PREFIX, written out so
   that a page with a daily or a library picture does not load the lists. */
const isOwnBackground = (id) => id === "own";
const isCoverBackground = (id) => typeof id === "string" && id.startsWith("cover:");

const root = document.documentElement;
const STYLE_ID = "backdrop-style";
let current = null;        // { id, dim, blur, filters, extremes }
let ownUrl = null;         // the blob: address of your own picture, while it shows
let asked = 0;             // the latest applyBackdrop call, so an older one that waited loses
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
  const f = current.filters;
  const plan = contrastPlan(readTokens(), dimValue(current.dim), { extremes: current.extremes, opacity: f.opacity / 100 });
  const px = blurPx(current.blur);
  const colors = Object.entries(plan.overrides).map(([k, v]) => `--${k}:${v} !important`).join(";");
  const look = `--backdrop-bright:${f.brightness / 100};--backdrop-sat:${f.saturation / 100};--backdrop-opacity:${f.opacity / 100}`;
  /* The picture's own values stand on its layer alone. On <html> every
     element would inherit them and be styled again; only colors that
     must move for the words' contrast go there. The early script
     (base.njk) takes a kept copy in this form only. */
  styleEl().textContent = `${colors ? `html[data-backdrop]{${colors}}` : ""}html[data-backdrop]>body>.backdrop{--backdrop-dim:${plan.dim};--backdrop-blur:${px}px;${look}}`;
  root.setAttribute("data-backdrop-dim", String(plan.dim));
  if (px) root.setAttribute("data-backdrop-blur", String(px));
  else root.removeAttribute("data-backdrop-blur");
  /* The filters cost the browser a little, so they are on only when one
     of them is not the picture as it is. */
  if (f.brightness !== 100 || f.saturation !== 100) root.setAttribute("data-backdrop-filter", "");
  else root.removeAttribute("data-backdrop-filter");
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
    /* Last in the page, not first: it is fixed behind everything either
       way, but a new first child makes the browser style every element
       again (4,600 on the Library, 0.15 s on a slow phone). */
    document.body.append(el);
  }
  return el;
}

function freeOwn() {
  if (ownUrl) { URL.revokeObjectURL(ownUrl); ownUrl = null; }
}
function pictureImg() {
  const img = document.createElement("img");
  img.className = "backdrop__img";
  img.alt = "";
  img.decoding = "async";
  img.addEventListener("load", () => img.classList.add("is-loaded"), { once: true });
  /* A picture the browser cannot show (an AVIF where AVIF is not read)
     leaves the theme's own background, with no broken image over it. */
  img.addEventListener("error", () => { img.hidden = true; }, { once: true });
  return img;
}
/* Your own picture, from its record (own-picture.js). `at` names the
   record, so choosing a new file shows the new one. */
function showOwn(rec) {
  const el = layer();
  const key = "own:" + (rec.at || "");
  if (el.dataset.picture === key) return;
  freeOwn();
  delete el.dataset.early;
  delete el.dataset.drawn;
  el.dataset.picture = key;
  ownUrl = URL.createObjectURL(rec.blob);
  const img = pictureImg();
  /* The small soft copy laid in place before the first frame (base.njk)
     stays under the picture while it loads, and the picture fades in
     over it. A new picture gets a new copy, made once it has loaded. */
  const ph = el.dataset.phKey === key ? el.querySelector("img.backdrop__ph") : null;
  if (el.dataset.phKey !== key) { delete el.dataset.ph; delete el.dataset.phKey; }
  img.addEventListener("load", () => {
    if (ph) setTimeout(() => ph.remove(), 600);
    if (el.dataset.phKey !== key) {
      const url = placeholderOf(img);
      if (url && el.dataset.picture === key) { el.dataset.ph = url; el.dataset.phKey = key; root.setAttribute("data-backdrop-ph", key); }
    }
  }, { once: true });
  img.src = ownUrl;
  el.replaceChildren(...(ph ? [ph, img] : [img]));
}

/* A copy of your own picture small enough to keep with the page's look
   (util/paint-mirror.js, at most 4 KB): a few dozen pixels wide and
   blurred, so it reads as the picture's colors while the real one
   loads. WebP where the browser can write it, JPEG elsewhere. */
export const PLACEHOLDER_MAX = 4096;
function placeholderOf(img) {
  try {
    const w0 = img.naturalWidth, h0 = img.naturalHeight;
    if (!w0 || !h0) return null;
    for (const w of [32, 24, 16]) {
      const h = Math.max(1, Math.round((w * h0) / w0));
      const c = document.createElement("canvas");
      c.width = w; c.height = Math.min(h, 64);
      const ctx = c.getContext("2d");
      ctx.filter = "blur(1px)";
      ctx.drawImage(img, 0, 0, c.width, c.height);
      let url = c.toDataURL("image/webp", 0.5);
      if (!/^data:image\/webp;/.test(url)) url = c.toDataURL("image/jpeg", 0.5);
      if (/^data:image\/(jpeg|webp);base64,/.test(url) && url.length <= PLACEHOLDER_MAX) return url;
    }
  } catch {}
  return null;
}

/* The day's picture, drawn on a canvas over its own image, which stays
   in place unseen (backdrop.css, data-drawn). A browser leaves a picture
   that fills the window out of the page's largest paint, but where a
   scroll bar takes 15 pixels the picture no longer fills it and counts,
   later than any words (seen December 24, 2026). It is cut to the part
   beside the bar whatever its box, so a wider box does not help. A canvas
   is never counted, and is cropped, faded and dimmed as an image is. */
function drawDay(el, img) {
  const c = document.createElement("canvas");
  c.className = "backdrop__img";
  c.width = c.height = 0;
  el.dataset.drawn = "";
  /* At every load, since a turned screen brings the other cut. */
  img.addEventListener("load", async () => {
    try {
      /* By way of a bitmap, closed once drawn. Drawn from the image
         itself, the browser kept the image's decoded copy beside the
         canvas's, and taking the image away did not let it go. */
      const bitmap = await createImageBitmap(img);
      c.width = bitmap.width;
      c.height = bitmap.height;
      c.getContext("2d").drawImage(bitmap, 0, 0);
      bitmap.close();
      c.classList.add("is-loaded");
    } catch { delete el.dataset.drawn; }
  });
  return c;
}

function showPicture(b, f) {
  const el = layer();
  if (el.dataset.picture === b.id) return;
  freeOwn();
  delete el.dataset.early;
  delete el.dataset.drawn;
  el.dataset.picture = b.id;
  const picture = document.createElement("picture");
  const source = (type, media, src) => {
    const s = document.createElement("source");
    s.type = type;
    if (media) s.media = media;
    s.srcset = src;
    return s;
  };
  const img = pictureImg();
  /* The first source that matches wins: the tall cut on a screen taller
     than it is wide, then the wide one. A browser without AVIF fails on
     both and on the img's own wide AVIF, and the page keeps the theme's
     background (pictureImg). */
  picture.append(
    source("image/avif", "(orientation: portrait)", f.tallAvif),
    source("image/avif", "", f.wideAvif),
    img,
  );
  const drawn = b.day ? [drawDay(el, img)] : [];
  img.src = f.wideAvif;
  el.replaceChildren(picture, ...drawn);
}

/* A cover: one file, cut to fill the screen as any picture is. */
function showCover(id, url) {
  const el = layer();
  if (el.dataset.picture === id) return;
  freeOwn();
  delete el.dataset.early;
  delete el.dataset.drawn;
  el.dataset.picture = id;
  const img = pictureImg();
  img.src = url;
  el.replaceChildren(img);
}

/* A picture from an address: one img, no referrer sent with it. */
function showUrl(url) {
  const el = layer();
  const key = "url:" + url;
  if (el.dataset.picture === key) return;
  freeOwn();
  delete el.dataset.early;
  delete el.dataset.drawn;
  el.dataset.picture = key;
  const img = pictureImg();
  img.referrerPolicy = "no-referrer";
  img.crossOrigin = null;
  img.src = url;
  el.replaceChildren(img);
}
export function safeUrl(v) {
  try {
    const u = new URL(String(v || ""));
    return u.protocol === "https:" ? u.href : null;
  } catch { return null; }
}
function setFit(p) {
  const fit = p && (p.backgroundFit === "contain" || p.backgroundFit === "stretch") ? p.backgroundFit : "";
  if (fit) root.setAttribute("data-backdrop-fit", fit);
  else root.removeAttribute("data-backdrop-fit");
}

function clear() {
  current = null;
  root.removeAttribute("data-backdrop-fit");
  freeOwn();
  if (observer) { observer.disconnect(); observer = null; }
  const el = document.querySelector("body > .backdrop");
  if (el) el.remove();
  const style = document.getElementById(STYLE_ID);
  if (style) style.remove();
  root.removeAttribute("data-backdrop");
  root.removeAttribute("data-backdrop-dim");
  root.removeAttribute("data-backdrop-blur");
  root.removeAttribute("data-backdrop-filter");
  root.removeAttribute("data-backdrop-ph");
  root.removeAttribute("data-backdrop-day");
}

/* prefs: the profile's preferences. An unknown id (a picture since
   removed, a value from an old backup) counts as none, and so does your
   own picture when this browser keeps none for the profile. Resolves
   once the page shows what was asked. */
export async function applyBackdrop(prefs) {
  const call = ++asked;
  const p = prefs || {};
  setFit(p);
  /* The day's picture (daily.js passes its file's name, folder and day),
     or a picture of the library, both found by their file's name alone. */
  const day = p.background === "daily" && p.daily;
  if (day || isLibraryBackground(p.background)) {
    const key = day ? day.key : libraryKey(p.background);
    if (!document.body) { clear(); return; }
    const base = dataUrl((day ? day.dir : LIBRARY_DIR) + key);
    const filters = pictureFilters(p);
    current = { id: p.background, dim: p.backgroundDim, blur: p.backgroundBlur, filters, extremes: pictureExtremes(null, filters) };
    if (day) root.setAttribute("data-backdrop-day", String(day.day)); else root.removeAttribute("data-backdrop-day");
    root.setAttribute("data-backdrop", day ? "daily" : p.background);
    showPicture({ id: day ? "daily:" + key : p.background, day: !!day }, { wideAvif: base + "-wide.avif", tallAvif: base + "-tall.avif" });
    paint();
    watchTheme();
    return;
  }
  root.removeAttribute("data-backdrop-day");
  if (p.background === "url") {
    const url = safeUrl(p.backgroundUrl);
    if (!url || !document.body) { clear(); return; }
    const filters = pictureFilters(p);
    current = { id: "url", dim: p.backgroundDim, blur: p.backgroundBlur, filters, extremes: pictureExtremes(null, filters) };
    root.setAttribute("data-backdrop", "url");
    showUrl(url);
    paint();
    watchTheme();
    return;
  }
  if (isOwnBackground(p.background)) {
    const { loadOwnPicture } = await import("./own-picture.js");
    const rec = await loadOwnPicture(getActiveId());
    if (call !== asked) return;
    if (!rec || !document.body) { clear(); return; }
    /* Worked out once here, not at every theme change: the kept pixels
       through the filters chosen. */
    const filters = pictureFilters(p);
    current = { id: "own", dim: p.backgroundDim, blur: p.backgroundBlur, filters, extremes: pictureExtremes(rec.sample, filters) };
    root.setAttribute("data-backdrop", "own");
    showOwn(rec);
    paint();
    watchTheme();
    return;
  }
  if (isCoverBackground(p.background)) {
    const { coverFileOf } = await import("./engine/cover-backgrounds.js");
    const url = await coverFileOf(p.background);
    if (call !== asked) return;
    if (!url || !document.body) { clear(); return; }
    const filters = pictureFilters(p);
    current = { id: p.background, dim: p.backgroundDim, blur: p.backgroundBlur, filters, extremes: pictureExtremes(null, filters) };
    root.setAttribute("data-backdrop", p.background);
    showCover(p.background, url);
    paint();
    watchTheme();
    return;
  }
  const { backgroundById, backgroundFiles } = p.background ? await import("./engine/backgrounds.js") : {};
  if (call !== asked) return;
  const b = p.background && backgroundById(p.background);
  if (!b || !document.body) { clear(); return; }
  const filters = pictureFilters(p);
  current = { id: b.id, dim: p.backgroundDim, blur: p.backgroundBlur, filters, extremes: pictureExtremes(null, filters) };
  root.setAttribute("data-backdrop", b.id);
  showPicture(b, backgroundFiles(b));
  paint();
  watchTheme();
}
