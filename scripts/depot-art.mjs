// Writes the Supply Depot's drawings and catalog into the site from the
// approved board (art/depot/draw.mjs; plans/guerrilla-theme.md, "The
// Supply Depot's catalog", "Approvals of 22 November 2026", "Outfitting,
// kits and holidays" and "Decisions made in the owner's absence").
//
//   lib/og/depot-art.js               every item's drawing, as SVG
//                                     fragments in the mark's 512 units
//   src/assets/js/engine/depot-catalog.js
//                                     the catalog: each item's name,
//                                     slot, grade and season, no drawing
//
// Run: node scripts/depot-art.mjs. scripts/check-depot.mjs fails when
// either file is stale, so the items in the site are always the drawn ones.
//
// Ink and paper follow the theme: the board's classes (halo, i, p, ...)
// become inline fills of var(--ink-c) and var(--paper-c), which the
// picture that wears the item sets (lib/og/outfit.js). Every other color
// is the item's own and fixed (plans/boards.md, "GuerillaCoin and the
// Supply Depot", lists them).
import { writeFileSync, mkdirSync, readdirSync, rmSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../art/depot/draw.mjs";
import { lensesOn } from "../art/depot/glasses.mjs";
import { CHARACTERS as DRAWN } from "../art/primates/draw.mjs";
import { SITE_IDS } from "./character-art.mjs";
import { FLAG_PREFIX } from "../lib/og/flags.js";
import { Ctx, compactSvg } from "../art/parts/geom.mjs";
import { anchors as headAnchors } from "../art/phase1/heads.mjs";
import { FACE_ITEMS, HEADGEAR as HATS_1, HAT_SEAT } from "../art/phase1/items.mjs";
import { phase2 } from "./lib/depot-phase2.mjs";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ART_JS = join(ROOT, "lib/og/depot-art.js");
export const ANCHORS_JS = join(ROOT, "lib/og/depot-anchors.js");
export const ITEMS_DIR = join(ROOT, "lib/og/depot-items");
export const CATALOG_JS = join(ROOT, "src/assets/js/engine/depot-catalog.js");

/* The seed placeholder: every id in a fragment carries it, and the
   picture that draws the fragment puts its own seed in its place, so two
   pictures on one page never share a pattern or a gradient. */
const S = "§";

/* The board's classes, as inline styles. */
const CLASS_STYLE = {
  halo: "fill:var(--paper-c);stroke:var(--paper-c);stroke-linejoin:round;stroke-linecap:round",
  "halo-r": "fill:none;stroke:var(--paper-c);stroke-width:5.6;stroke-linejoin:round",
  i: "fill:var(--ink-c)", ink: "fill:var(--ink-c)",
  p: "fill:var(--paper-c)", paper: "fill:var(--paper-c)",
  disc: "fill:var(--paper-c)",
  patch: "fill:var(--paper-c);stroke:var(--ink-c);stroke-width:2.2;stroke-linejoin:round",
  brass: `fill:${D.BRASS}`,
};
function inline(svg) {
  let s = svg.replace(/<([a-zA-Z]+)((?:\s[^>]*?)?)\sclass="([\w-]+)"([^>]*?)(\/?)>/g, (all, tag, a, cls, b, close) => {
    const st = CLASS_STYLE[cls];
    if (!st) throw new Error(`depot-art: no style for class "${cls}"`);
    let rest = `${a} ${b}`.replace(/\s+/g, " ").trim();
    const m = /style="([^"]*)"/.exec(rest);
    if (m) rest = rest.replace(m[0], `style="${st};${m[1]}"`);
    else rest = `style="${st}"${rest ? " " + rest : ""}`;
    return `<${tag} ${rest}${close}>`;
  });
  /* Every id gets the seed, and every reference to it follows. */
  const ids = new Set([...s.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]).filter((id) => !id.includes(S)));
  for (const id of ids) {
    s = s.split(`id="${id}"`).join(`id="${id}-${S}"`).split(`url(#${id})`).join(`url(#${id}-${S})`);
  }
  if (/class="/.test(s)) throw new Error("depot-art: a class is left: " + s.slice(0, 200));
  return s;
}

/* ---------------------------------------------------------------- *
 * The catalog                                                        *
 * ---------------------------------------------------------------- */

/* Grades as the board sets them (art/depot/sheets.mjs): Standard, Rare,
   Unique, Revolutionary. Standard, Rare and Unique are sold, all at
   once; Revolutionary is earned only (engine/depot.js, SOLD_GRADES). */
const GEAR_GRADE = {
  tags: "standard", compass: "rare", scarf: "standard", shemagh: "rare",
  "strap-olive": "standard", "strap-coyote": "standard", "antenna-whip": "rare", "antenna-pennant": "rare",
  "flag-green": "rare", "flag-red": "rare", "flag-blue": "rare",
  aviators: "rare", round: "rare", "monocle-brass": "unique", "monocle-silver": "rare",
  "paint-olive": "standard", "paint-ochre": "standard", "paint-blue": "standard", grass: "standard", toothpick: "standard",
};
const HAT_GRADE = { boonie: "rare", cap: "standard", headphones: "rare", headset: "rare" };
const FRAME_GRADE = { rope: "standard", bamboo: "rare", brass: "unique", woodland: "rare" };
const FABRIC_GRADE = { woodland: "standard", tiger: "rare", stars: "rare", night: "rare" };
const DETAIL_GRADE = { "tattoo-key": "rare", "tattoo-star": "standard", "tattoo-leaf": "standard", "scar-brow": "standard", "scar-cheek": "standard", "beard-short": "standard", "beard-full": "rare", goatee: "standard", "mustache-handlebar": "rare", "mustache-field": "standard", "mustache-thin": "standard", sideburns: "standard" };
/* Holiday items: their grade from the board's sets (HOLIDAY_SETS). */
const HOLIDAY = new Map();
for (const set of D.HOLIDAY_SETS) for (const [kind, k, grade] of set.items) HOLIDAY.set(`${kind}:${k}`, { season: set.season, grade });

/* Where each piece of gear sits, which pieces cannot be worn together
   (one of each group), and what it moves with on another character's
   head (anchor: the eye, the mouth or the cheek; none stays put). */
const GEAR_PLACE = {
  tags: ["neck", "neck"], compass: ["neck", "neck"], scarf: ["neck", "neck"], shemagh: ["neck", "neck"],
  "xmas-scarf": ["neck", "neck"], flannel: ["neck", "neck"],
  "strap-olive": ["back", "back"], "strap-coyote": ["back", "back"], "antenna-whip": ["back", "back"], "antenna-pennant": ["back", "back"],
  "flag-green": ["flag", "flag"], "flag-red": ["flag", "flag"], "flag-blue": ["flag", "flag"], lantern: ["flag", "flag"], papel: ["back", "back"],
  aviators: ["face", "eyes", "eye"], round: ["face", "eyes", "eye"], "monocle-brass": ["face", "eyes", "eye"], "monocle-silver": ["face", "eyes", "eye"],
  "glow-eyes": ["face", "eyes", "eye"],
  "paint-olive": ["face", "paint", "cheek"], "paint-ochre": ["face", "paint", "cheek"], "paint-blue": ["face", "paint", "cheek"],
  grass: ["face", "mouth", "mouth"], toothpick: ["face", "mouth", "mouth"], rose: ["face", "mouth", "mouth"],
};

const items = [];
const art = {};
const add = (it, drawing) => {
  items.push(it);
  art[it.id] = { ...drawing, ...(it.small ? { small: true } : {}), ...(it.fits ? { fits: it.fits } : {}) };
};

/* Frames. */
for (const [k, fr] of Object.entries(D.FRAMES)) {
  const h = HOLIDAY.get(`frame:${k}`);
  add({ id: `frame-${k}`, name: `${fr.name} frame`, slot: "frame", grade: h ? h.grade : FRAME_GRADE[k], season: h ? h.season : null },
    { kind: "frame", defs: fr.defs ? inline(fr.defs(S)) : "", draw: inline(fr.draw(S)) });
}
/* Bandanas: solid colors, then the cloths. */
for (const s of D.SOLIDS) {
  add({ id: `band-${s.id}`, name: `${s.name} bandana`, slot: "bandana", grade: "standard", season: null },
    { kind: "band", fill: s.color, line: s.line, defs: "" });
}
for (const [k, fa] of Object.entries(D.FABRICS)) {
  const h = HOLIDAY.get(`band:${k}`);
  const [w, hh] = fa.tile;
  const tr = `${fa.rotate ? `rotate(${fa.rotate}) ` : ""}scale(1)`;
  const def = `<pattern id="fab-${S}" patternUnits="userSpaceOnUse" width="${w}" height="${hh}" patternTransform="${tr}">${fa.body()}</pattern>`;
  add({ id: `band-${k}`, name: `${fa.name} bandana`, slot: "bandana", grade: h ? h.grade : FABRIC_GRADE[k], season: h ? h.season : null },
    { kind: "band", fill: `url(#fab-${S})`, line: null, defs: inline(def) });
}
/* Headgear. */
for (const [k, hat] of Object.entries(D.HEADGEAR)) {
  const h = HOLIDAY.get(`hat:${k}`);
  add({ id: `head-${k}`, name: hat.name, slot: "head", group: "hat", grade: h ? h.grade : HAT_GRADE[k], season: h ? h.season : null,
    /* Headphones sit on the mark's ear, which only the gorillas share. */
    ...(hat.under ? { fits: ["gorilla", "female", "female-tuft"] } : {}) },
    { kind: "gear", layer: "hat", under: hat.under ? inline(hat.under()) : "", defs: "", draw: inline(hat.draw()) });
}
/* Gear. */
for (const [k, g] of Object.entries(D.GEAR)) {
  const h = HOLIDAY.get(`gear:${k}`);
  const place = GEAR_PLACE[k];
  if (!place) throw new Error(`depot-art: no place for gear "${k}"`);
  add({ id: `${place[0]}-${k}`, name: g.name, slot: place[0], group: place[1], grade: h ? h.grade : GEAR_GRADE[k], season: h ? h.season : null,
    ...(g.list ? { small: true } : {}) },
    { kind: "gear", layer: g.layer, at: place[2] || null, defs: g.defs ? inline(g.defs(S)) : "", draw: inline(g.draw(S)) });
}
/* Face and body: part of the look, never counted as gear; one of each kind. */
/* Sideburns are ink fur at the side of the face; on the orangutans, whose
   faces are ringed with warm hair or cheek pads, they hang off the face as
   a dark patch, so they are not worn there (release 180). */
const DETAIL_FITS = { sideburns: ["gorilla", "female", "female-tuft", "chimpanzee"] };
for (const [k, d] of Object.entries(D.DETAILS)) {
  add({ id: `look-${k}`, name: d.name, slot: "look", group: d.kind.toLowerCase(), grade: DETAIL_GRADE[k], season: null, small: true, ...(DETAIL_FITS[k] ? { fits: DETAIL_FITS[k] } : {}) },
    { kind: "look", at: d.at, defs: "", draw: inline(d.draw()) });
}
for (const it of items) if (!it.grade) throw new Error(`depot-art: no grade for ${it.id}`);

/* Per-head drawings (release 180): glasses and glowing eyes on a head
   drawn with its own eyes (the orangutans and the chimpanzee), each lens
   on its own eye; lib/og/outfit.js uses byWho in place of the anchor's
   move there. Drawn after every other item, so the others' drawings stay
   exactly as they were. scripts/check-depot-fit.mjs measures them. */
for (const [k, g] of Object.entries(D.GEAR)) {
  if (!g.perHead) continue;
  const id = `${GEAR_PLACE[k][0]}-${k}`;
  const byWho = {};
  for (const [site, key] of SITE_IDS) {
    const eyes = DRAWN[key].eyes;
    if (Array.isArray(eyes) && eyes.length === 2) byWho[site] = inline(g.perHead(lensesOn(eyes), S));
  }
  /* The three gorillas have two eyes now (the mark's, L2): the second
     eye left of the first, an eye's width apart (lib/og/picture.js,
     FAR_EYES). */
  const gorillaEyes = (dy) => [{ cx: 362.93, cy: 154.84 + dy, w: 13.5, tilt: -8 }, { cx: 390.15, cy: 154.84 + dy, w: 14.85, tilt: -8 }];
  for (const [site, dy] of [["gorilla", 0], ["female", 0.5], ["female-tuft", 0.5]]) byWho[site] = inline(g.perHead(lensesOn(gorillaEyes(dy)), S));
  art[id] = { ...art[id], draw: byWho.gorilla, byWho };
}

/* ---------------------------------------------------------------- *
 * Phase 1 (approved November 28, 2026; art/phase1, "The heads,       *
 * phase 1"): every face item and hat drawn anew for all six heads,   *
 * each on that head's own eyes, ear and mouth. Items people own keep *
 * their ids, grades and slots and take the new drawing; the new      *
 * items (the berets, decision C2; the quill and the earring on every *
 * head, C6; and the other new hats and glasses) join with their       *
 * grades. The drawings are on the art's 96 grid, set into the mark's *
 * 512 units here, in the picture's own ink and paper.                *
 * ---------------------------------------------------------------- */
/* The heads, and the art's head whose eyes, ear and mouth each one has
   (the two orangutans share their eyes in the site, as the two female
   gorillas share theirs). A head whose drawing would be another's points
   to it: "=<head>" (lib/og/outfit.js follows it). */
const HEAD_OF = { gorilla: "gorilla", female: "gorilla-female", "female-tuft": "gorilla-female-tuft", orangutan: "orangutan-warm", "orangutan-pads": "orangutan-warm", chimpanzee: "chimpanzee" };
const TO_512 = (body) => `<g transform="matrix(4.5 0 0 4.5 40.5 40)">${body}</g>`;
const INK_PAPER = { ink: "var(--ink-c)", paper: "var(--paper-c)", dark: false };
/* At the picture's large size (96 px across 268 of the mark's units) a
   unit of the art's grid is about 1.6 px. */
const PPU = 1.6;
function drawn(item, perHead = true) {
  const byWho = {};
  let defs = "";
  for (const [site, head] of Object.entries(perHead ? HEAD_OF : { gorilla: "gorilla" })) {
    const ctx = new Ctx(`p1${item.id.replace(/[^a-z0-9]/g, "")}`);
    const body = item.draw(ctx, { ...INK_PAPER, keyline: item.layer === "over" }, headAnchors(head), PPU);
    const svg = inline(compactSvg(`${ctx.defs.length ? `<defs>${ctx.defs.join("")}</defs>` : ""}${TO_512(body)}`, 2));
    const same = Object.entries(byWho).find(([, v]) => v.replace(/p1[a-z0-9]+\d+-/g, "") === svg.replace(/p1[a-z0-9]+\d+-/g, ""));
    byWho[site] = same ? `=${same[0]}` : svg;
  }
  return { draw: byWho.gorilla, defs, byWho: perHead ? byWho : undefined };
}
const NEW_GRADE = {
  halfmoon: "standard", hearts: "standard", quill: "standard", earring: "standard",
  jungle: "standard", helmet: "rare", goggles: "rare", eyeshade: "standard", straw: "standard", antlers: "standard",
  "beret-owner": "unique", "beret-olive": "rare", "beret-navy": "rare", "beret-sand": "rare",
};
const NEW_NAME = { "beret-owner": "Red beret with a gold star" };
const FACE_PLACE = { aviators: "eyes", round: "eyes", halfmoon: "eyes", hearts: "eyes", "monocle-brass": "eyes", "monocle-silver": "eyes", quill: "ear", earring: "ear" };
for (const it of FACE_ITEMS) {
  const id = `face-${it.id}`, d = drawn(it);
  const old = items.find((x) => x.id === id);
  if (!old) items.push({ id, name: NEW_NAME[it.id] || it.name, slot: "face", group: FACE_PLACE[it.id], grade: NEW_GRADE[it.id], season: it.season || null });
  art[id] = { kind: "gear", layer: it.layer === "over" ? "hat" : "face", at: null, defs: "", draw: d.draw, byWho: d.byWho };
}
/* A hat sits on the bandana's band, which every head shares, so one
   drawing fits all six; the headphones and the headset reach the ear
   and the mouth, and the party hat stands on each head's own crown
   (art/phase1/items.mjs, HAT_SEAT), so they are drawn for each head. */
const HAT_PER_HEAD = new Set(["headphones", "headset"]);
for (const it of HATS_1) {
  const id = `head-${it.id}`, d = drawn(it, HAT_PER_HEAD.has(it.id) || HAT_SEAT[it.id] === "crown");
  const old = items.find((x) => x.id === id);
  if (old) delete old.fits;      // drawn for every head now, headphones too
  else items.push({ id, name: NEW_NAME[it.id] || it.name, slot: "head", group: "hat", grade: NEW_GRADE[it.id], season: it.season || null });
  art[id] = { kind: "gear", layer: "hat", under: "", defs: "", draw: d.draw, ...(d.byWho ? { byWho: d.byWho } : {}) };
}
for (const it of items) if (!it.grade) throw new Error(`depot-art: no grade for ${it.id}`);

/* ---------------------------------------------------------------- *
 * Phase 2 (approved November 28, 2026; art/depot/items1): every item *
 * that does not touch a face. Frames, bandanas and the back, neck    *
 * and flag pieces are drawn on the picture; backgrounds, cursors,    *
 * nameplates and personal best effects are slots of their own        *
 * (scripts/lib/depot-phase2.mjs). A redrawn item keeps its id, name, *
 * grade and season, so whoever owns it keeps it and sees the new     *
 * drawing; the new ones join at the art's grades. depot-art.js holds *
 * each drawing at the size the Depot's cards show it; each item's    *
 * own file (lib/og/depot-items/) holds every size, for the pictures.  *
 * ---------------------------------------------------------------- */
const P2 = phase2();
const FULL = {};
for (const it of P2.items) {
  if (!items.find((x) => x.id === it.id)) items.push(it);
  FULL[it.id] = P2.art[it.id];
  const { large, small, s32, s16, ...lean } = P2.art[it.id];
  art[it.id] = lean;
}
for (const it of items) if (!it.grade) throw new Error(`depot-art: no grade for ${it.id}`);

/* Colors (art/depot/draw.mjs, COLORS): each an item that is held and
   never worn, as a keyboard is. A part that takes color names it
   (lib/og/dye.js), so it has no drawing on the picture; its portrait in
   the Shop is a bottle of dye (src/assets/js/shop-art/). */
for (const c of D.COLORS) items.push({ id: `color-${c.id}`, name: c.name, slot: "color", group: "color", grade: "standard", season: null, color: c.color });

/* Cloth that takes color (lib/og/dye.js; the coordinating session in the
   owner's place, December 25, 2026): a part whose cloth is one plain
   field, and which still reads as itself in every color. Each names the
   colors of that cloth in its drawing, the field first, then its shade
   and its light; nothing else in the drawing moves. The berets keep
   their colors (the owner's rule), and a hat that is what it is by its
   color, or whose cloth is patterned, is not here. */
export const CLOTH = {
  "head-cap": ["#5F6B3A", "#50572F", "#7C845A"],
  "head-boonie": ["#98A257", "#7C8145", "#ABB172"],
  "head-jungle": ["#B8A57A", "#958460", "#C5B48F"],
  "head-beanie": ["#C8372D", "#A22E24", "#D25A4F"],
  "neck-scarf": ["#5F6B3A", "#4B552E", "#4A532D", "#3B4224", "#839350", "#728146"],
};
for (const [id, cloth] of Object.entries(CLOTH)) {
  for (const a of [art[id], FULL[id]].filter(Boolean)) {
    const text = JSON.stringify(a);
    for (const h of cloth) if (!text.includes(h)) throw new Error(`depot-art: ${id} has no cloth of ${h}`);
    a.cloth = cloth;
  }
  if (!art[id]) throw new Error(`depot-art: no drawing for ${id}, which takes color`);
}
/* A hat's band, which takes the deep tone of the color its cloth takes
   (the coordinating session in the owner's place, December 25, 2026): a
   green band on a blue hat looks like a mistake. In its own color the
   hat keeps the band it has. */
export const TRIM = { "head-boonie": ["#5F6B3A"], "head-jungle": ["#8A6A3E", "#715632"] };
for (const [id, trim] of Object.entries(TRIM)) {
  for (const h of trim) if (!JSON.stringify(art[id]).includes(h)) throw new Error(`depot-art: ${id} has no trim of ${h}`);
  art[id].trim = trim;
}

/* The coin and the grade marks, for the Depot's cards. */
const coin = inline(D.coinSvg(16).replace(/^<svg[^>]*>|<\/svg>$/g, "").replace(/coin-\d+/g, "coin"));
const grades = Object.fromEntries(Object.keys(D.GRADES).map((g) => [g, inline(D.gradeSvg(g, 16).replace(/^<svg[^>]*>|<\/svg>$/g, ""))]));

/* Where each character's eye, mouth and cheek sit against the mark's,
   [dx, dy, scale], so a piece that moves with one lands on it. A head
   drawn with its own eyes takes the far eye (the one the mark shows). */
const anchors = { gorilla: { eye: [0, 0, 1], mouth: [0, 0, 1], cheek: [0, 0, 1], body: [0, 0, 1] } };
for (const [site, key] of SITE_IDS) {
  const c = DRAWN[key];
  const far = Array.isArray(c.eyes) && c.eyes.length ? c.eyes.reduce((a, b) => (b.cx > a.cx ? b : a)) : null;
  const eye = far ? [+(far.cx - 389).toFixed(2), +(far.cy - 155).toFixed(2), 1] : c.eyeAt;
  const mouth = [c.mouthAt[0], c.mouthAt[1], Math.max(0.78, c.mouthAt[2])];
  const cheek = [+((eye[0] + mouth[0]) / 2).toFixed(2), +((eye[1] + mouth[1]) / 2).toFixed(2), 1];
  anchors[site] = { eye, mouth, cheek, body: [0, 0, 1] };
}

const j = (v) => JSON.stringify(v);
const SEASONS = Object.fromEntries(Object.entries(D.SEASONS).map(([k, s]) => [k, s.name]));

export function artSource() {
  return `/* The Supply Depot's drawings (plans/guerrilla-theme.md, items 5 and 6;
   plans/boards.md, "GuerillaCoin and the Supply Depot"). Written by
   scripts/depot-art.mjs from the approved board, art/depot/draw.mjs; do
   not edit by hand, scripts/check-depot.mjs fails if this drifts from it.

   Each item is SVG in the mark's 512 units, around the head picture's
   circle (center 338, 158, radius 88). "${S}" stands for the seed the
   picture puts in each id. Ink and paper are var(--ink-c) and
   var(--paper-c), which lib/og/outfit.js sets from the picture's own ink
   and paper; every other color is the item's own, fixed.

   Plain ESM with no imports and nothing of the browser, like picture.js. */

export const SEED = ${j(S)};

/* kind "frame": defs and draw, a ring from r 88 to r 104.
   kind "band": fill (a color or a pattern) and line (the band line's
   color, or null for paper), with the pattern in defs.
   kind "gear": layer (behind, body, face, neck or hat), at (the anchor
   it moves with, or null), under (drawn under the head), defs, draw.
   kind "look": at, draw (inside the circle, over the face).
   Phase 2: a frame, a band's over (its fabric, drawn over the band) and a
   piece of gear may carry small (48 px and under), s32 and s16 in its own
   file, used at those sizes. kind "background": draw, in a 240 by 120
   box, behind your picture and name. kind "cursor": draw, in a cell 24
   by 48, the text's baseline at 38; behind, drawn behind the letter.
   kind "nameplate": draw, 252 by 42, with {{rank}} and {{handle}} (or, in
   capitals, {{RANK}} and {{HANDLE}}) where the site's words go. kind
   "effect": draw, in a box 240 by 148 from y -18, and css, its timings. */
export const DEPOT_ART = Object.freeze(${j(art)});

export const ANCHORS = Object.freeze(${j(anchors)});

/* The coin and the four grade marks, inner SVG in 100 and 16 boxes. */
export const COIN_SVG = ${j(coin)};
export const GRADE_SVG = Object.freeze(${j(grades)});
`;
}

/* The anchors and the seed alone, for outfit-core.js, which must not
   load every drawing. */
export function anchorsSource() {
  return `/* Where each character's eye, mouth and cheek sit against the mark's,
   and the seed placeholder: lib/og/depot-art.js's ANCHORS and SEED, alone,
   for lib/og/outfit-core.js. Written by scripts/depot-art.mjs; do not edit
   by hand, scripts/check-depot.mjs fails if this drifts. */

export const SEED = ${j(S)};

export const ANCHORS = Object.freeze(${j(anchors)});

/* The personal best effects' motion, played once (release 195): kept here,
   with the anchors, so the results card and lib/og/item-views.js need not
   load the catalog's drawings. */
export const EFFECT_CSS = ${j(P2.effectCss)};
`;
}

/* Each item's drawing as its own file, for lib/og/outfit-lazy.js: a
   picture loads only what it wears. */
export function itemSources() {
  return Object.fromEntries(Object.entries({ ...art, ...FULL }).map(([id, a]) => [`${id}.js`, `/* ${id}: its drawing, as in lib/og/depot-art.js, at every size it is drawn. Written by scripts/depot-art.mjs. */
export default Object.freeze(${j(a)});
`]));
}

export function catalogSource() {
  return `/* The Supply Depot's catalog (plans/guerrilla-theme.md, "The Supply
   Depot's catalog" and "The Trading Post": four grades). Written by
   scripts/depot-art.mjs from the approved board, art/depot/; do not
   edit by hand, scripts/check-depot.mjs fails if it drifts.

   Each item: id, name, slot (frame, bandana, head, face, neck, back,
   flag, look, background, cursor, nameplate or effect), group (pieces of one group are not worn together),
   grade (standard, rare, unique or revolutionary), season (a holiday's
   id, or null), small (shows on small pictures too), fits (the
   characters it is drawn on, when not every one). The drawings are
   lib/og/depot-art.js. Pure data.

   Then a flag of every country and territory in ISO 3166-1
   (engine/countries.js; plans/guerrilla-theme.md, "Country flags"):
   Standard, sold the year round, worn in the flag slot in place of a
   camp flag. Each carries its code as \`country\`; its drawing is the
   flag's own file (lib/og/flags.js), not a fragment in depot-art.js. */

import { COUNTRIES } from "./countries.js";

const DRAWN = ${j(items).replace(/\},\{/g, "},\n  {")};

const FLAGS = COUNTRIES.map(([cc, name, the]) => ({ id: \`${FLAG_PREFIX}\${cc}\`, name: \`Flag of \${the ? "the " : ""}\${name}\`, slot: "flag", group: "flag", grade: "standard", season: null, country: cc }));

export const ITEMS = Object.freeze([...DRAWN, ...FLAGS]);

export const SEASON_NAMES = Object.freeze(${j(SEASONS)});
`;
}

/* The engine's copy of lib/og/dye.js. The pages' own modules that the
   Node gates load (social/my-outfit.js, social/trade-sync.js) cannot
   reach lib/og from the source tree, where it is not yet beside them, so
   the same text is kept in the engine, word for word under a line that
   says so; npm run dye fails if the two differ. */
export const DYE_JS = join(ROOT, "lib/og/dye.js"), DYE_ENGINE_JS = join(ROOT, "src/assets/js/engine/dye.js");
export const dyeEngineSource = () => `/* A copy of lib/og/dye.js, written by scripts/depot-art.mjs; do not edit. */\n${readFileSync(DYE_JS, "utf8")}`;

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(DYE_ENGINE_JS, dyeEngineSource());
  writeFileSync(ART_JS, artSource());
  writeFileSync(CATALOG_JS, catalogSource());
  writeFileSync(ANCHORS_JS, anchorsSource());
  mkdirSync(ITEMS_DIR, { recursive: true });
  const files = itemSources();
  for (const f of readdirSync(ITEMS_DIR)) if (!files[f]) rmSync(join(ITEMS_DIR, f));
  for (const [f, src] of Object.entries(files)) writeFileSync(join(ITEMS_DIR, f), src);
  console.log("wrote", ART_JS, "and", CATALOG_JS, `(${items.length} drawn items, and the country flags of engine/countries.js)`);
}
