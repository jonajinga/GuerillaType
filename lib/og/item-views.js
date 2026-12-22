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
   them at a size that reads (the Depot, Your cache, the Trading Post).

   The words always stay on the plate (owner, November 29, 2026: text is
   never cut off). Each plate's drawing sets its words at one size; a long
   rank and handle ("Field Commander", "WanderingCypress000") would run
   past its edge. So each <text> is fitted here, from an estimate of the
   line's width: the size steps down to FLOOR; if the line still does not
   fit, the rank goes on one line and the handle on the next, both inside
   the plate's face, and each is sized to fit (never under SMALLEST). The
   estimate alone keeps the words in on the first paint; fitPlateText
   then measures them in the browser and makes it exact. */
const FLOOR = 12, SMALLEST = 12;

/* Each plate's text box, keyed by the x its words started at in the
   drawing (whole number; the highlight copy a plate draws 0.6 beside its
   ink shares the key, so both copies get the same size and the same
   lines). The words are centered on the plate (owner, December 5, 2026:
   "the text on the nameplates should be centered"):
     cx     the middle of the face, where every line is centered
            (text-anchor middle; the highlight keeps its 0.6 offset)
     half   half the box: equal margins left and right, wide enough to
            clear the plate's ornament on the left (a screw, the disc, the
            red margin line and clip) and so the same on the right. A
            ribbon is measured against its band (20 to 232), not its tails.
     y      the baseline the drawing gave one line
     cy     the middle of the face, which two lines are centered on
     fh     half of the face's height that two lines may fill
   Read from the drawings in lib/og/depot-items/ (scripts/depot-art.mjs);
   the check, scripts/check-nameplate-fit.mjs, holds every plate to it. */
const PLATE_BOX = {
  32: { cx: 126, half: 94, y: 27, cy: 21, fh: 14 },    // brass: face 2 to 250, screws at 17 and 235
  40: { cx: 126, half: 86, y: 24, cy: 19, fh: 15 },    // ribbon: band 20 to 232
  22: { cx: 126, half: 104, y: 27, cy: 21, fh: 17 },   // crate: face 2 to 250, nails at 10 and 242
  36: { cx: 127, half: 91, y: 27, cy: 21, fh: 15 },    // dogtag: border 12 to 242, hole at 22
  16: { cx: 126, half: 110, y: 27, cy: 21, fh: 16 },   // stencil: face 2 to 250
  18: { cx: 127, half: 109, y: 28.5, cy: 22, fh: 16 }, // tape: torn ends, 3 to 252
  42: { cx: 126, half: 84, y: 26, cy: 21, fh: 15 },    // typewriter: red line at 34, clip at 12 to 24
};
const r1 = (x) => Math.round(x * 10) / 10;

/* How one <text> of a drawing is set for this rank and handle: its size,
   and its two lines if one line cannot hold them. null when the plate is
   not in the table. */
function plateLayout(at, inner, rank, handle) {
  const x = +attr(at, "x"), box = PLATE_BOX[Math.floor(x)];
  if (!box) return null;
  const fs0 = +attr(at, "font-size") || 14, ls = +attr(at, "letter-spacing") || 0;
  const mono = /font-mono/.test(at), caps = inner.includes("{{RANK}}");
  const r = caps ? rank.toUpperCase() : rank, h = caps ? handle.toUpperCase() : handle;
  /* a little wide on purpose: the mono face runs to 0.602 em */
  const emR = mono ? 0.61 : 0.56, emH = mono ? 0.61 : 0.6, sp = mono ? 0.61 : 0.28;
  const wide = (fs) => r.length * (emR * fs + ls) + (sp * fs + ls) + h.length * (emH * fs + ls);
  const avail = 2 * box.half;
  let fs = fs0;
  while (fs > FLOOR && wide(fs) > avail) fs = Math.max(FLOOR, r1(fs - 0.25));
  if (wide(fs) <= avail) return { box, x, avail, fs: Math.min(fs, fs0), two: false, r, h };
  /* two lines: as large as the face allows, as large as each line fits */
  const fitOf = (n, em) => (n ? (avail / n - ls) / em : fs0);
  const f2 = Math.max(SMALLEST, Math.floor(Math.min(fs0, box.fh / 1.12, fitOf(r.length, emR), fitOf(h.length, emH)) * 10) / 10);
  return { box, x, avail, fs: f2, two: true, r, h };
}

/* The <text> of a drawing, set to its layout (the two lines as two
   tspans, each placed by its own x and y). */
function fitText(at, inner, L) {
  const oy = (+attr(at, "y") || 0) - L.box.y, ox = L.x - Math.floor(L.x), mx = r1(L.box.cx + ox);
  let a = at.replace(/\sfont-size="[^"]*"/, ` font-size="${L.fs}"`).replace(/\sx="[^"]*"/, ` x="${mx}"`) + ` text-anchor="middle" data-fit="${L.avail}"`;
  if (!L.two) return `<text${a}>${inner}</text>`;
  const parts = [...inner.matchAll(/<tspan([^>]*)>([^<]*)<\/tspan>/g)];
  if (parts.length !== 2) return `<text${a}>${inner}</text>`;
  const lh = L.fs * 1.12, base = (k) => r1(L.box.cy + (k - 0.5) * lh + L.fs * 0.35 + oy);
  const lines = parts.map((t, k) => `<tspan${t[1]} x="${mx}" y="${base(k)}" data-line="${k}">${t[2]}</tspan>`).join("");
  return `<text${a} data-fit-lines="2">${lines}</text>`;
}

export function nameplateSvg(art, o = {}) {
  if (!art || art.kind !== "nameplate") return "";
  const w = o.width || 264, rank = String(o.rank || ""), handle = String(o.handle || "");
  const drawn = art.draw.replace(/<text([^>]*)>([\s\S]*?)<\/text>/g, (m, at, inner) => {
    const L = plateLayout(at, inner, rank, handle);
    return o.bars ? wordBars(at, inner, rank, handle, L) : L ? fitText(at, inner, L) : m;
  });
  const body = seeded(drawn, o.seed)
    .split("{{RANK}}").join(esc(rank.toUpperCase())).split("{{HANDLE}}").join(esc(handle.toUpperCase()))
    .split("{{rank}}").join(esc(rank)).split("{{handle}}").join(esc(handle));
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-6 -6 264 54" width="${w}" height="${Math.round((w * 54) / 264)}" class="item-plate" ${a11y(o.label)}>${body}</svg>`;
}

/* In the browser, once the plate's svg is in the page (and again when the
   fonts have loaded): measure each line and step the size down until every
   line fits its box. It starts from the estimate each time, so a font that
   turns out narrower gives the size back. Nothing is stretched. */
export function fitPlateText(svg) {
  if (!svg || !svg.querySelectorAll) return;
  const texts = [...svg.querySelectorAll("text[data-fit]")];
  if (!texts.length) return;
  for (const t of texts) {
    if (!t.hasAttribute("data-fs0")) t.setAttribute("data-fs0", t.getAttribute("font-size"));
    t.setAttribute("font-size", t.getAttribute("data-fs0"));
  }
  for (let pass = 0; pass < 4; pass++) {
    let worst = 1;
    for (const t of texts) {
      const lines = [...t.querySelectorAll("tspan[data-line]")], avail = +t.getAttribute("data-fit");
      for (const el of lines.length ? lines : [t]) worst = Math.max(worst, el.getComputedTextLength() / avail);
    }
    if (worst <= 1.0005) return;
    for (const t of texts) t.setAttribute("font-size", String(Math.max(SMALLEST, Math.floor((+t.getAttribute("font-size") / worst) * 100 - 1) / 100)));
  }
}

const attr = (at, n) => { const m = new RegExp(`\\s${n}="([^"]*)"`).exec(at); return m ? m[1] : ""; };
const fillOf = (at) => { const m = /fill:([^;"]*(?:\([^"]*?\))?[^;"]*)/.exec(attr(at, "style")); return m ? m[1] : "var(--ink-c)"; };
function wordBars(at, inner, rank, handle, L) {
  const fs = L ? L.fs : +attr(at, "font-size") || 14, x = +attr(at, "x") || 0, y = +attr(at, "y") || 0;
  const em = /font-mono/.test(at) ? 0.6 : 0.55, tf = attr(at, "transform");
  const parts = [...inner.matchAll(/<tspan([^>]*)>([^<]*)<\/tspan>/g)].map((t) => ({ fill: /fill:/.test(t[1]) ? fillOf(t[1]) : fillOf(at), n: /rank/i.test(t[2]) ? rank.length : handle.length }));
  const h = Math.round(fs * 0.62 * 10) / 10, top = (yy) => Math.round((yy - fs * 0.68) * 10) / 10;
  const two = L && L.two && parts.length === 2, lh = fs * 1.12;
  /* a bar never runs past the box (a bar is an estimate, not a word) */
  const room = L ? L.avail : Infinity;
  const lens = parts.map((p) => Math.min(Math.round(p.n * em * fs * 10) / 10, room)), gap = fs * 0.35;
  /* centered on the plate's face, as the words are */
  const mid = L ? L.box.cx + (x - Math.floor(x)) : null;
  const total = lens.reduce((t, n) => t + n, 0) + gap * Math.max(0, lens.length - 1);
  let cx = mid === null ? x : mid - total / 2, out = "";
  parts.forEach((p, k) => {
    const len = lens[k];
    if (two) cx = mid - len / 2;
    const yy = two ? L.box.cy + (k - 0.5) * lh + fs * 0.35 + (y - L.box.y) : y;
    out += `<rect x="${Math.round(cx * 10) / 10}" y="${top(yy)}" width="${len}" height="${h}" rx="${Math.round(h / 3 * 10) / 10}" style="fill:${p.fill}"/>`;
    cx += len + gap;
  });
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
