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
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import * as D from "../art/depot/draw.mjs";
import { lensesOn } from "../art/depot/glasses.mjs";
import { CHARACTERS as DRAWN } from "../art/primates/draw.mjs";
import { SITE_IDS } from "./character-art.mjs";
import { FLAG_PREFIX } from "../lib/og/flags.js";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
export const ART_JS = join(ROOT, "lib/og/depot-art.js");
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
   Unique, Revolutionary. Only Standard items are sold in this release;
   the others are drawn but not offered (plans/guerrilla-theme.md). */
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
  art[id] = { ...art[id], byWho };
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
   kind "look": at, draw (inside the circle, over the face). */
export const DEPOT_ART = Object.freeze(${j(art)});

export const ANCHORS = Object.freeze(${j(anchors)});

/* The coin and the four grade marks, inner SVG in 100 and 16 boxes. */
export const COIN_SVG = ${j(coin)};
export const GRADE_SVG = Object.freeze(${j(grades)});
`;
}

export function catalogSource() {
  return `/* The Supply Depot's catalog (plans/guerrilla-theme.md, "The Supply
   Depot's catalog" and "The Trading Post": four grades). Written by
   scripts/depot-art.mjs from the approved board, art/depot/; do not
   edit by hand, scripts/check-depot.mjs fails if it drifts.

   Each item: id, name, slot (frame, bandana, head, face, neck, back,
   flag or look), group (pieces of one group are not worn together),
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

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  writeFileSync(ART_JS, artSource());
  writeFileSync(CATALOG_JS, catalogSource());
  console.log("wrote", ART_JS, "and", CATALOG_JS, `(${items.length} drawn items, and the country flags of engine/countries.js)`);
}
