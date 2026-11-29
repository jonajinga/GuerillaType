/* The Supply Depot's items that are not drawn in the picture (release
   196; art/depot/items1): backgrounds, cursors, nameplates and personal
   best effects. Each drawing is in lib/og/depot-art.js and its own file
   in lib/og/depot-items/; these functions set one in its own box, for the
   page that shows it:

     backgroundSvg   behind your picture and name, at the head of the You
                     page, and on its Depot card
     cursorSvg       the cursor in the typing test (practice), in a cell
                     24 by 48 whose baseline is at 38
     nameplateSvg    what your handle sits on, the rank and the handle in
                     the site's own fonts
     effectSvg       what plays on the results card at a new best: one
                     cycle when `play` is set, then the still frame

   Ink and paper are var(--ink-c) and var(--paper-c), which the page sets
   (a background's quiet colors are mixed toward the paper); every other
   color is light-dark(<light>, <dark>), by the theme's color-scheme.
   Plain ESM, no browser: the pages and the checks share it. */

import { SEED, EFFECT_CSS } from "./depot-anchors.js";
import { outfitSvgWith } from "./outfit-core.js";
export { EFFECT_CSS };

let n = 0;
const seeded = (s, seed) => String(s || "").split(SEED).join(`${seed || "v"}${++n}`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const a11y = (label) => (label ? `role="img" aria-label="${esc(label)}"` : `aria-hidden="true" focusable="false"`);

/* A background, 240 by 120, cut to the box it fills (slice). */
export function backgroundSvg(art, o = {}) {
  if (!art || art.kind !== "background") return "";
  const w = o.width || 240, h = o.height || Math.round(w / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 120" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" class="item-bg" ${a11y(o.label)}>${seeded(art.draw, o.seed)}</svg>`;
}

/* A cursor in its cell. `height` is the line's height in px. */
export function cursorSvg(art, o = {}) {
  if (!art || art.kind !== "cursor") return "";
  const h = o.height || 48, w = Math.round(h / 2);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 48" width="${w}" height="${h}" overflow="visible" class="item-cursor" ${a11y(o.label)}>${seeded(art.draw, o.seed)}</svg>`;
}
/* The same as a data URL, for a CSS background (the practice page's cursor).
   An image does not see the page's color-scheme, so each light-dark() is
   settled here: its dark color when `dark` is set, else its light one. */
export const cursorDataUrl = (art, o = {}) => {
  const svg = cursorSvg(art, { ...o, height: 48 }).replace(/\sclass="[^"]*"/, "")
    .replace(/light-dark\(([^,()]+),([^,()]+)\)/g, (m, l, d) => (o.dark ? d : l));
  return svg ? `url("data:image/svg+xml,${encodeURIComponent(svg)}")` : "";
};

/* A nameplate with your rank and handle on it. With `bars` the words are
   drawn as bars of their color and length, for a card too small to set
   them at a size that reads (the Depot, Your cache, the Trading Post). */
export function nameplateSvg(art, o = {}) {
  if (!art || art.kind !== "nameplate") return "";
  const w = o.width || 264, rank = String(o.rank || ""), handle = String(o.handle || "");
  const drawn = o.bars ? art.draw.replace(/<text([^>]*)>([\s\S]*?)<\/text>/g, (m, at, inner) => wordBars(at, inner, rank, handle)) : art.draw;
  const body = seeded(drawn, o.seed)
    .split("{{RANK}}").join(esc(rank.toUpperCase())).split("{{HANDLE}}").join(esc(handle.toUpperCase()))
    .split("{{rank}}").join(esc(rank)).split("{{handle}}").join(esc(handle));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 264 54" width="${w}" height="${Math.round((w * 54) / 264)}" class="item-plate" ${a11y(o.label)}>${body}</svg>`;
}

const attr = (at, n) => { const m = new RegExp(`\\s${n}="([^"]*)"`).exec(at); return m ? m[1] : ""; };
const fillOf = (at) => { const m = /fill:([^;"]*(?:\([^"]*?\))?[^;"]*)/.exec(attr(at, "style")); return m ? m[1] : "var(--ink-c)"; };
function wordBars(at, inner, rank, handle) {
  const fs = +attr(at, "font-size") || 14, x = +attr(at, "x") || 0, y = +attr(at, "y") || 0;
  const em = /font-mono/.test(at) ? 0.6 : 0.55, tf = attr(at, "transform");
  const parts = [...inner.matchAll(/<tspan([^>]*)>([^<]*)<\/tspan>/g)].map((t) => ({ fill: /fill:/.test(t[1]) ? fillOf(t[1]) : fillOf(at), n: /rank/i.test(t[2]) ? rank.length : handle.length }));
  let cx = x, out = "";
  const h = Math.round(fs * 0.62 * 10) / 10, top = Math.round((y - fs * 0.68) * 10) / 10;
  for (const p of parts) {
    const len = Math.round(p.n * em * fs * 10) / 10;
    out += `<rect x="${Math.round(cx * 10) / 10}" y="${top}" width="${len}" height="${h}" rx="${Math.round(h / 3 * 10) / 10}" style="fill:${p.fill}"/>`;
    cx += len + fs * 0.35;
  }
  return tf ? `<g transform="${tf}">${out}</g>` : out;
}

/* A personal best effect: its still frame, or one cycle with `play`. */
export function effectSvg(art, o = {}) {
  if (!art || art.kind !== "effect") return "";
  const w = o.width || 240;
  /* the motion's keyframes once a page (o.withCss), and the effect's own timings */
  const css = `${o.withCss ? `<style>${EFFECT_CSS}</style>` : ""}${art.css ? `<style>${art.css}</style>` : ""}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -18 240 148" width="${w}" height="${Math.round((w * 148) / 240)}" class="item-fx"${o.play ? ' data-fx="play"' : ""} ${a11y(o.label)}>${css}${seeded(art.draw, o.seed)}</svg>`;
}

/* One item on its card: a piece drawn in the picture, on the picture,
   as outfitSvgWith draws it; a background, a cursor, a nameplate or an
   effect in its own box, `size` wide (a nameplate carries `rank` and
   `handle`, its words as bars unless `words`; an effect shows its still
   frame). `artOf`: an item id to its drawing (DEPOT_ART in outfit.js;
   the loaded files in outfit-lazy.js). */
export function itemArtWith(artOf, id, opts = {}) {
  const a = artOf(id);
  const size = Math.max(16, Number(opts.size) || 96), seed = opts.seed || "ia";
  if (a && a.kind === "background") return backgroundSvg(a, { width: Math.round(size * 1.5), height: Math.round(size * 0.75), seed });
  if (a && a.kind === "cursor") return `<span class="item-cursor-line" style="--cursor-h:${Math.round(size * 0.5)}px">Aa${cursorSvg(a, { height: Math.round(size * 0.5), seed })}</span>`;
  if (a && a.kind === "nameplate") return nameplateSvg(a, { width: Math.round(size * 1.5), rank: opts.rank || "Recruit", handle: opts.handle || "Your handle", seed, bars: !opts.words });
  if (a && a.kind === "effect") return effectSvg(a, { width: Math.round(size * 1.4), seed });
  return outfitSvgWith(artOf, { ...opts, worn: [id] });
}

/* The kinds this file draws. */
export const VIEW_KINDS = Object.freeze(["background", "cursor", "nameplate", "effect"]);
