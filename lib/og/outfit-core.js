/* A picture wearing Supply Depot items (plans/guerrilla-theme.md,
   "Outfitting, kits and holidays"; plans/boards.md, "GuerillaCoin and the
   Supply Depot").

   outfitSvg draws a mark picture (lib/og/picture.js, markSvg) with what
   is worn on it: a frame, a Depot bandana in place of the picture's own,
   at most four pieces of gear (a hat, something on the face, at the neck,
   on the back, a camp flag), and the face-and-body details, which are
   part of the look and never count as gear. The drawings are
   lib/og/depot-art.js, in the mark's 512 units around the head's circle.

   This file draws; it holds no drawings (release 194). outfit.js draws
   with every item's drawing, for the pages that show the whole catalog
   (the Supply Depot, the Cache, the Trading Post) and the cards;
   outfit-lazy.js loads only the worn items' own files
   (lib/og/depot-items/), for a picture in the header or a person's
   picture, so a page that shows one picture never loads the catalog's
   drawings.

   Sizes: every size draws everything worn (the owner, December 22, 2026:
   the picture shows across the site as the person made it). Gear that
   breaks the circle takes the wide box at any size; it reads at 24 px.
   Until then a picture under LARGE_PX left hats and the rest off. A small
   picture that wears only a frame, a bandana or what lies on the face
   keeps the smaller boxes, and an item with a small drawing uses it.

   Other characters (release 142): every item is drawn on every head. A
   piece that sits on the face moves with that head's eye, mouth or cheek
   (ANCHORS); hats, frames, the neck and the back stay where the mark has
   them, since every head shares the mark's bandana and shoulders. An item
   with `fits` (headphones, on the mark's ear) is left off a head it does
   not fit, and the picture says nothing of it.

   Per-head drawings (release 180): a move cannot fit everything. The
   orangutans' and the chimpanzee's eyes sit about half as far apart as
   the mark's, so glasses moved by the far eye left the near lens on the
   fur. An item with `byWho` carries its own drawing for such a head,
   already in place, and that drawing is used as it is there; every other
   head takes `draw` and the anchor, as before. scripts/check-depot-fit.mjs
   measures every face piece on every head.

   Only the mark's head cut wears gear: the whole mark, a background
   picture or a book cover is drawn as it is. Worn items stay on this
   device and the profile's other devices; no picture id carries them in
   this release (plans/boards.md says why). Plain ESM, no browser.

   Country flags (release flags; plans/guerrilla-theme.md, "Country
   flags"): worn in the flag slot on the camp flag's pole, the flag's own
   drawing (lib/og/flags.js) set in the cloth's place by a <use> of its
   symbol in the flags' sprite. The pole, the
   halo and a faint fold are drawn here, in the picture's ink and paper
   and the board's brass, as the camp flags are. */

import { markSvg } from "./picture.js";
import { ANCHORS, SEED } from "./depot-anchors.js";
import { flagCode, flagSrc, FLAG_DIR } from "./flags.js";
import { OVER_HEAD } from "./layers.js";
import { dyesIn, dyePart, dyed, lineOf } from "./dye.js";

export const LARGE_PX = 96;
export const MAX_GEAR = 4;
/* The wide box, with room for gear that breaks the circle, and the box of
   the frame's ring for a small picture. */
const WIDE = [204, 20, 268, 268];
const RING = [234, 54, 208, 208];
const CIRCLE = [250, 70, 176, 176];

const r2 = (x) => Math.round(x * 100) / 100;
const moveTo = ([x0, y0], [dx, dy, k]) => `translate(${r2(x0 + dx)} ${r2(y0 + dy)}) scale(${k}) translate(${-x0} ${-y0})`;
const AT0 = { eye: [389, 155], mouth: [376, 196], cheek: [350, 175], body: [306, 214] };
let uid = 0;
/* An item's own drawing for a head; "=<head>" stands for another head's
   drawing, when the two are the same (scripts/depot-art.mjs). */
export const drawingFor = (art, who) => { const v = art.byWho && art.byWho[who]; return typeof v === "string" && v.startsWith("=") ? art.byWho[v.slice(1)] : v; };

/* The neck (the owner, November 29, 2026: "the neck items can be better
   aligned under the gorilla neck instead of to the right"). The
   drawings hang to the right of the jaw, where the whole mark's chest
   is; on the head cut each is moved left so its middle, a knot, a
   collar's fold or a pendant, hangs under the jaw near the picture's
   middle (x 338), over the edge of the head as a collar or a pendant
   would. A pendant's drawing is mostly the thing on the right end of
   its cord, so it moves further. Every head shares the mark's jaw line
   and shoulders, so one move serves all six. scripts/check-depot-fit.mjs
   judges each piece where it is drawn after this move. */
const NECK_PENDANT = new Set(["neck-tags", "neck-compass", "neck-binoculars"]);
const NECK_MEDAL = new Set(["neck-medal-star", "neck-medal-bronze"]);
export const neckShift = (id) => (NECK_PENDANT.has(id) ? -60 : NECK_MEDAL.has(id) ? -58 : id === "neck-collar-pins" ? -26 : -18);

/* A country flag as a piece of gear: on the camp flag's pole (x 238),
   its cloth 4 by 3 where the camp flag's flies. `dir` is where the
   drawings are served. */
const BRASS = "#A27A0C";
const CLOTH = { x: 240, y: 34, w: 64, h: 48 };
export function countryFlagArt(cc, dir = FLAG_DIR) {
  const src = flagSrc(cc, dir);
  if (!src) return null;
  const { x, y, w, h } = CLOTH;
  const box = `x="${x}" y="${y}" width="${w}" height="${h}"`;
  return {
    kind: "gear", layer: "behind", at: null, country: cc,
    defs: `<linearGradient id="flagfold-${SEED}" x1="0" x2="1" y1="0" y2="0">`
      + `<stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".3" stop-color="#fff" stop-opacity=".16"/>`
      + `<stop offset=".55" stop-color="#000" stop-opacity=".1"/><stop offset=".8" stop-color="#fff" stop-opacity=".1"/>`
      + `<stop offset="1" stop-color="#000" stop-opacity=".08"/></linearGradient>`,
    draw: `<path d="M238,30 V274" stroke="var(--paper-c)" stroke-width="9" stroke-linecap="round"/>`
      + `<rect ${box} rx="1.5" style="fill:var(--paper-c);stroke:var(--paper-c);stroke-width:6;stroke-linejoin:round"/>`
      + `<path d="M238,30 V274" stroke="#6B5434" stroke-width="4" stroke-linecap="round"/><circle cx="238" cy="28" r="4.4" fill="${BRASS}"/>`
      + `<use href="${src}" ${box} data-flag="${cc}"/>`
      + `<rect ${box} fill="url(#flagfold-${SEED})"/>`
      + `<rect ${box} fill="none" style="stroke:var(--ink-c)" stroke-opacity=".35" stroke-width="1"/>`,
  };
}

/* An item's drawing at a picture's size (phase 2, release 195): its own
   file may carry a drawing for 48 px and under (small), 32 and 16 px; the
   Depot's catalog holds only the one its cards show. `key` is the main
   drawing's field: draw, or a fabric band's over. */
export function sizedDrawing(a, size, key = "draw") {
  if (!a) return "";
  const main = a[key] || "";
  /* (an older piece's small is true: it shows on small pictures, drawn as it is) */
  if (size >= 64 || typeof a.small !== "string") return main;
  if (size > 32) return a.small;
  if (size > 16) return a.s32 || a.small;
  return a.s16 || a.s32 || a.small;
}
/* The kinds a picture wears; backgrounds, cursors, nameplates and effects
   are shown by the pages, not in the picture. */
const PICTURE_KINDS = new Set(["frame", "band", "gear", "look"]);

/* worn: a list of item ids (unknown ones are skipped). Returns the SVG
   string. options as markSvg's, plus `worn` and `seed`. artOf: an item
   id to its drawing (lib/og/depot-art.js, DEPOT_ART, in outfit.js; only
   the worn items' own files, in outfit-lazy.js). */
export function outfitSvgWith(artOf, opts = {}) {
  const who = opts.who && ANCHORS[opts.who] ? opts.who : "gorilla";
  const size = Math.max(8, Math.round(Number(opts.size) || 40));
  const seed = `${opts.seed || "o"}${++uid}`;
  const flags = new Map();
  for (const id of Array.isArray(opts.worn) ? opts.worn : []) {
    const f = flagCode(id) && countryFlagArt(flagCode(id), opts.flagDir || FLAG_DIR);
    if (f) flags.set(id, f);
  }
  /* A color on a part (lib/og/dye.js): the cloth of a hat or a scarf
     that takes color is drawn in the color the look names for it, and
     the bandana in its color when no Depot bandana is worn. */
  const dyes = dyesIn(opts.worn), inColor = new Map();
  const art = (id) => {
    const a = artOf(id) || flags.get(id), row = a && dyes[dyePart(id, a)];
    if (!row) return a;
    if (!inColor.has(id)) inColor.set(id, dyed(a, row.color));
    return inColor.get(id);
  };
  const worn = (Array.isArray(opts.worn) ? opts.worn : []).filter((id) => art(id) && PICTURE_KINDS.has(art(id).kind));
  const sub = (s) => (s ? s.split(SEED).join(seed) : "");
  if (opts.cut === "whole" || (!worn.length && !dyes.band)) return markSvg({ ...opts, idSeed: `${seed}-` });

  const band = worn.map(art).find((a) => a.kind === "band") || (dyes.band ? { kind: "band", fill: dyes.band.color, line: lineOf(dyes.band.color), defs: "" } : undefined);
  const frameId = worn.find((id) => art(id).kind === "frame");
  let gearIds = worn.filter((id) => art(id).kind === "gear").slice(0, MAX_GEAR);
  gearIds = gearIds.filter((id) => !art(id).fits || art(id).fits.includes(who));
  /* The wide box: a large picture, or a small one wearing what breaks the circle. */
  const large = size >= LARGE_PX || gearIds.some((id) => !art(id).small);
  const looks = worn.filter((id) => art(id).kind === "look" && (!art(id).fits || art(id).fits.includes(who)));
  const A = ANCHORS[who];

  const ink = opts.ink || "var(--pic-ink, #111)";
  const paper = opts.paper || "var(--pic-paper, #fff)";
  /* The base: the picture without its rank patch (drawn last, over the gear). */
  let base = markSvg({ ...opts, who, size, rank: 0, label: "", idSeed: `${seed}-` });
  base = base.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
  if (band) {
    base = base.replace(/(<path data-part="(?:band|tail-upper|tail-lower)" fill=")[^"]*"/g, `$1${sub(band.fill)}"`);
    if (band.line) base = base.replace(/(<path data-part="band-line" fill=")[^"]*"/, `$1${band.line}"`);
  }
  const layer = (name) => gearIds.filter((id) => art(id).layer === name).map((id) => {
    const g = art(id);
    const drawn = g.byWho && g.byWho[who] ? sub(drawingFor(g, who))
      : g.at && A[g.at] ? `<g transform="${moveTo(AT0[g.at], A[g.at])}">${sub(sizedDrawing(g, size))}</g>` : sub(sizedDrawing(g, size));
    const dx = name === "neck" ? neckShift(id) : 0;
    /* data-gear names the piece, so a gate can find what it covers
       (scripts/check-gear-room.mjs). */
    return dx ? `<g data-gear="${id}" transform="translate(${dx} 0)">${drawn}</g>` : `<g data-gear="${id}">${drawn}</g>`;
  }).join("");
  const under = gearIds.map(art).filter((g) => g.under).map((g) => sub(g.under)).join("");
  const lookSvg = looks.map((id) => { const d = art(id); if (d.byWho && d.byWho[who]) return `<g data-look="${id}">${sub(drawingFor(d, who))}</g>`; return `<g data-look="${id}" transform="${moveTo(AT0[d.at], A[d.at] || [0, 0, 1])}">${sub(d.draw)}</g>`; }).join("");
  const defs = [band && band.defs, frameId && art(frameId).defs, ...gearIds.map((id) => art(id).defs)].filter(Boolean).map(sub).join("");

  /* Inside the circle's clip: what is under the head, the head, then the
     body layer and the face-and-body details over it. */
  const clipEnd = base.lastIndexOf("</g>");
  const clipOpen = base.indexOf(">", base.indexOf("<g clip-path=")) + 1;
  const rectEnd = base.indexOf("/>", clipOpen) + 2;
  /* A fabric band (phase 2) is a layer over the band, under the gear. */
  const bandOver = band && band.over ? `<g data-band-over="">${sub(sizedDrawing(band, size, "over"))}</g>` : "";
  base = base.slice(0, rectEnd) + under + base.slice(rectEnd, clipEnd) + bandOver + layer("body") + lookSvg + base.slice(clipEnd);

  let s = `<defs>${defs}</defs>` + layer("behind") + base;
  /* Over the head, in the one order of layers (layers.js). */
  for (const l of OVER_HEAD) s += l.kind === "frame" ? (frameId ? `<g data-gear="${frameId}">${sub(sizedDrawing(art(frameId), size))}</g>` : "") : layer(l.gear);
  /* The rank's patch, as markSvg places it, over everything. */
  if (opts.rank) {
    const withPatch = markSvg({ ...opts, who, size, label: "", idSeed: `${seed}-p` });
    const m = /<svg x="[^"]*" y="[^"]*"[^>]*data-rank-patch[\s\S]*<\/svg><\/svg>$/.exec(withPatch);
    if (m) s += m[0].replace(/<\/svg>$/, "");
  }
  /* `tight`: a card that shows one item uses the smallest box that holds
     what is drawn, so face paint or a beard is not lost in empty room. */
  const wide = large && !(opts.tight && gearIds.every((id) => art(id).small));
  const box = wide ? WIDE : frameId ? RING : CIRCLE;
  const boxName = wide ? "wide" : frameId ? "ring" : "circle";
  const a11y = opts.label ? `role="img" aria-label="${String(opts.label).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c])}"` : `aria-hidden="true" focusable="false"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(" ")}" width="${size}" height="${size}" style="--ink-c:${ink};--paper-c:${paper}" data-outfit="${boxName}" ${a11y}>${s}</svg>`;
}
