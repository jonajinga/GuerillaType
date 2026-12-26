/* A copy of lib/og/dye.js, written by scripts/depot-art.mjs; do not edit. */
/* A color on a part (plans/avatar-engine.md, section 8; the coordinating
   session in the owner's place, December 25, 2026).

   A color is a holding, not a thing worn. Each part that takes color
   names one, and the look carries that as one short entry among what is
   worn: dye-<part>-<color>, where the part is band (the bandana), head
   (the cloth of a hat) or neck (a scarf). A reader that does not know
   such an entry leaves it out, as it leaves out any id it does not know,
   and the part keeps its own color.

   A part that takes color says where its cloth is: `cloth`, the colors
   of that cloth in its drawing, the plain field first. dyed() gives the
   drawing with each of them moved to the same tone of the color chosen.
   A hat's band that would look like a mistake beside a new color is its
   `trim`: it takes the deep tone of the same color, so the hat is whole.
   Nothing else is touched, so a cuff, a badge and the outline stay as
   drawn. Whole numbers and strings only: the page, the service's
   pictures and the gates draw the same thing. */

const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (c) => "#" + c.map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("").toUpperCase();
const sum = (c) => c[0] + c[1] + c[2];

/* The tone `tone` has beside `field`, given to `color`: darker by the
   same share, or lighter by the same share of the way to white. */
export function toneOf(tone, field, color) {
  const t = rgb(tone), f = rgb(field), c = rgb(color), a = sum(t), b = sum(f);
  if (a === b) return hex(c);
  if (a < b) { const k = b ? a / b : 1; return hex(c.map((v) => v * k)); }
  const k = (a - b) / (765 - b);
  return hex(c.map((v) => v + (255 - v) * k));
}

/* The deep tone of a color, for a hat's band. */
const DEEP = 0.62;
const DYE_RE = /^dye-(band|head|neck)-([a-z][a-z-]{1,24})$/;
export const DYE_PARTS = Object.freeze(["band", "head", "neck"]);
export const dyeId = (part, color) => `dye-${part}-${color}`;
/* An entry of a look read as { part, color }, or null. */
export const dyeOf = (id) => { const m = typeof id === "string" && DYE_RE.exec(id); return m ? { part: m[1], color: m[2] } : null; };

/* A drawing's art with its cloth in `color`; the art itself when it has
   no cloth. Every string of it is read, so each head's drawing and each
   size's goes with it. */
export function dyed(art, color) {
  const HEX = /^#[0-9A-Fa-f]{6}$/;
  const cloth = art && Array.isArray(art.cloth) ? art.cloth.filter((h) => typeof h === "string" && HEX.test(h)) : [];
  if (!cloth.length || !HEX.test(color || "")) return art;
  const to = new Map(cloth.map((h) => [h.toUpperCase(), toneOf(h, cloth[0], color)]));
  const trim = Array.isArray(art.trim) ? art.trim.filter((h) => typeof h === "string" && HEX.test(h)) : [];
  const deep = hex(rgb(color).map((v) => v * DEEP));
  for (const h of trim) to.set(h.toUpperCase(), toneOf(h, trim[0], deep));
  const walk = (v) => (typeof v === "string" ? v.replace(/#[0-9A-Fa-f]{6}\b/g, (m) => to.get(m.toUpperCase()) || m)
    : Array.isArray(v) ? v.map(walk) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, k === "cloth" || k === "trim" ? x : walk(x)])) : v);
  return walk(art);
}

/* Every color a part may take: its id, the color, and what gives it. A
   free color (the eight of the picture's own bandana, lib/og/picture.js)
   is anyone's; a solid bandana sold in the Shop gives its color to
   whoever holds it; a color of the shelf is held as its own item. The
   rules each keeps are lib/og/palette.js (npm run palette, which also
   holds this list to its sources). */
const ROWS = [
  ["red", "#C8372D", ""], ["orange", "#C9661C", ""], ["gold", "#B08A12", ""], ["green", "#3E8E4F", ""],
  ["teal", "#1F8585", ""], ["blue", "#2F6FD0", ""], ["purple", "#8350C8", ""], ["pink", "#C94C78", ""],
  ["olive-drab", "#6E7D2C", "band-olive"], ["coyote", "#A57A43", "band-coyote"], ["rust", "#B9532A", "band-rust"], ["slate", "#5E7790", "band-slate"],
  ["indigo", "#5058C0", "band-indigo"], ["berry", "#AA3C6E", "band-berry"], ["jade", "#23906A", "band-jade"], ["plum", "#7D4A9A", "band-plum"],
  ["brick", "#BB6158", "color-brick"], ["moss", "#61611A", "color-moss"], ["fern", "#708F14", "color-fern"], ["clover", "#17A117", "color-clover"],
  ["denim", "#38618A", "color-denim"], ["cobalt", "#2050DF", "color-cobalt"], ["violet", "#7529E0", "color-violet"], ["lilac", "#A77CB6", "color-lilac"],
  ["magenta", "#DF20DF", "color-magenta"], ["mulberry", "#913B8A", "color-mulberry"], ["wine", "#894D66", "color-wine"], ["cherry", "#E02957", "color-cherry"],
];
export const DYES = Object.freeze(Object.fromEntries(ROWS.map(([id, color, from]) => [id, Object.freeze({ id, color, from })])));
/* The holdings that give a color, for the one query that reads them. */
export const DYE_SOURCES = Object.freeze(ROWS.map((r) => r[2]).filter(Boolean));
/* The line across a bandana in a color: a light tint of it. */
export const lineOf = (color) => hex(rgb(color).map((v) => v * 0.45 + 255 * 0.55));

/* The part of a look a worn thing is, if it takes color. */
export const dyePart = (id, art) => (art && Array.isArray(art.cloth) && art.cloth.length ? (String(id).startsWith("neck-") ? "neck" : "head") : "");

/* The entries of a list that name a color, one for each part, the last
   said standing: { band, head, neck }, each a row of DYES or absent. */
export function dyesIn(list) {
  const out = {};
  for (const id of Array.isArray(list) ? list : []) { const d = dyeOf(id); if (d && DYES[d.color]) out[d.part] = DYES[d.color]; }
  return out;
}

/* A list of what is worn with its colors made whole: one entry for each
   part, each a color in `may` (a function of a row of DYES; all, when not
   given), and each for a part that is there to take it: `takes(part)`
   says so when given (the bandana is always there). The other entries
   stand as they are, and the colors follow them in a fixed order. */
export function cleanDyes(list, may, takes) {
  const rest = (Array.isArray(list) ? list : []).filter((id) => !dyeOf(id));
  const d = dyesIn(list), out = [];
  for (const part of DYE_PARTS) {
    const row = d[part];
    if (row && (!may || may(row)) && (!takes || takes(part))) out.push(dyeId(part, row.id));
  }
  return [...rest, ...out];
}

/* The things worn that take color, and the part each is (scripts/
   depot-art.mjs, CLOTH, gives each its cloth; npm run dye holds the two
   lists together). */
/* The cloth's own color of each, for a swatch that says "as it is". */
export const CLOTH_OWN = Object.freeze({ "head-cap": "#5F6B3A", "head-boonie": "#98A257", "head-jungle": "#B8A57A", "head-beanie": "#C8372D", "neck-scarf": "#5F6B3A" });
export const TAKES = Object.freeze({ "head-cap": "head", "head-boonie": "head", "head-jungle": "head", "head-beanie": "head", "neck-scarf": "neck" });

/* What is worn, with its colors: `items` is the list already made whole
   by the wearing rules (engine/depot.js, cleanWorn), `list` what was
   asked for, and `held` the ids the person holds. A color stays while it
   is free or what gives it is held, so a color sold or given away leaves
   every part at once. It stays on a part that is bare, where it is drawn
   nowhere, so that a hat put back on has its color; `shown` leaves those
   out, for a list that goes to others. An entry is never a thing worn:
   it is not in `items`, and nothing that counts things counts it. */
export function wornWithDyes(list, items, held, shown = false) {
  const has = held instanceof Set ? held : new Set(held || []);
  const there = { band: !items.some((id) => id.startsWith("band-")), head: items.some((id) => TAKES[id] === "head"), neck: items.some((id) => TAKES[id] === "neck") };
  return cleanDyes([...items, ...(Array.isArray(list) ? list : []).filter(dyeOf)], (row) => !row.from || has.has(row.from), shown ? (part) => there[part] : null);
}
/* The things of a list, without its colors. */
export const thingsWorn = (list) => (Array.isArray(list) ? list : []).filter((id) => !dyeOf(id));

/* For whatever draws a person wearing `worn` (the round picture, the
   standing body, the camp's figure): `artOf` with each part that takes
   color given the color the list names for it. One call, so that a cap
   is the same blue wherever its wearer stands. */
export function artInColor(artOf, worn) {
  const dyes = dyesIn(worn), memo = new Map();
  if (!dyes.head && !dyes.neck) return artOf;
  return (id) => {
    const a = artOf(id), row = a && dyes[dyePart(id, a)];
    if (!row) return a;
    if (!memo.has(id)) memo.set(id, dyed(a, row.color));
    return memo.get(id);
  };
}
/* The bandana's own color in `worn`: { color, line }, or null when the
   list names none or a bandana of the Shop is worn over it. */
export function bandInColor(worn) {
  const list = Array.isArray(worn) ? worn : [], row = dyesIn(list).band;
  return row && !list.some((id) => typeof id === "string" && id.startsWith("band-")) ? { color: row.color, line: lineOf(row.color) } : null;
}
