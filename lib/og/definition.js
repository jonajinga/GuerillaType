/* One format for what is drawn of a person (plans/avatar-engine.md,
   2.2 and section 3; the owner chose it on December 13, 2026).

   A head and each thing worn were kept in shapes of their own: a head as
   lists of paths with a color's role (picture.js, characters.js), a worn
   thing as a record of markup with a layer and a place (depot-art.js).
   A definition is one shape for both, small on purpose: it describes
   only what is drawn today.

     {
       id       "head:chimpanzee", "head-boonie"
       v        1, the format's version
       kind     "head", "frame", "band", "gear", or "look"
       grid     512: every drawing is in the mark's own units
       layer    its layer in the one order (layers.js)
       at       the place on a head it moves with: "eye", "mouth", "cheek",
                "body", or null when it stays where the mark has it
       fits     the heads it is drawn on, or null for every head
       heads    the heads that have a drawing of their own for it
       sizes    the sizes drawn apart, largest first: 512 for the one
                drawing, then 48, 32, 16 where a smaller one exists
       colors   { roles: [...], fixed: [...] }: the roles it paints with,
                which follow the theme or the person ("ink", "paper",
                "hair", "skin", "band"), and the colors that are its own,
                each as #RRGGBB
       parts    a head's paths, each { id, role, d }; none for a worn thing
       markup   a worn thing's drawings by their names: draw, small, s32,
                s16, under, over, defs; none for a head
     }

   The kits still make every drawing (art/primates, art/depot). Here
   their output is read into the one shape, so one gate
   (scripts/check-definitions.mjs) can hold all of it to one set of rules,
   and what paints with which color is in the data: the ground for the
   rules of color (2.4).

   Plain ESM and nothing of the browser. */
import { CHARACTERS, MARK_HEAD, MARK_BANDANA, MARK_FACE } from "./picture.js";
import { CHARACTER_ART, WARM } from "./characters.js";
import { LAYERS } from "./layers.js";

export const DEFINITION_VERSION = 1;
export const GRID = 512;
export const KINDS = Object.freeze(["head", "frame", "band", "gear", "look"]);
export const ROLES = Object.freeze(["ink", "paper", "hair", "skin", "band"]);
export const PLACES = Object.freeze(["eye", "mouth", "cheek", "body"]);
export const MARKUP = Object.freeze(["draw", "small", "s32", "s16", "under", "over", "defs"]);
export const FIELDS = Object.freeze(["id", "v", "kind", "grid", "layer", "at", "fits", "heads", "sizes", "colors", "parts", "markup"]);
const WHO = CHARACTERS.map((c) => c.id);

/* A color as #RRGGBB, or "" for anything that is not one. */
export function sixHex(c) {
  const m = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(String(c || "").trim());
  if (!m) return "";
  const h = m[1].length === 3 ? [...m[1]].map((x) => x + x).join("") : m[1];
  return "#" + h.toUpperCase();
}

/* What a piece of markup paints with: the roles it names (the picture's
   ink and paper come to a worn thing as --ink-c and --paper-c) and the
   colors written into it. */
export function colorsOf(...markup) {
  const text = markup.filter((s) => typeof s === "string").join(" ");
  const roles = [];
  if (/var\(--ink-c\)|var\(--pic-ink/.test(text)) roles.push("ink");
  if (/var\(--paper-c\)|var\(--pic-paper/.test(text)) roles.push("paper");
  const fixed = new Set();
  for (const m of text.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-fA-F])/g)) {
    /* Not a reference to a part inside the drawing (url(#abc), href="#abc"). */
    const before = text.slice(Math.max(0, m.index - 6), m.index);
    if (/url\($|href="$|url\('$/.test(before)) continue;
    fixed.add(sixHex(m[0]));
  }
  return { roles, fixed: [...fixed].filter(Boolean).sort() };
}

const freeze = (d) => Object.freeze({ ...d, colors: Object.freeze({ roles: Object.freeze(d.colors.roles), fixed: Object.freeze(d.colors.fixed) }) });

/* A head as a definition. The gorilla is the mark's own drawing; the
   others are the heads drawn beside it. The role "band" is the bandana a
   person chose, and "hair" is ink, or the orangutans' own color. */
export function headDefinition(who) {
  if (!WHO.includes(who)) return null;
  const art = who === "gorilla" ? null : CHARACTER_ART[who];
  const role = (cls) => (cls === "band" ? "band" : ROLES.includes(cls) ? cls : cls === "skin" ? "skin" : "ink");
  const from = art ? [...art.head, ...MARK_BANDANA, ...art.face] : [...MARK_HEAD, ...MARK_BANDANA, ...MARK_FACE];
  const parts = from.map(([id, cls, d]) => Object.freeze({ id, role: role(cls), d }));
  const roles = ROLES.filter((r) => parts.some((p) => p.role === r));
  return freeze({
    id: `head:${who}`, v: DEFINITION_VERSION, kind: "head", grid: GRID, layer: "head", at: null, fits: null, heads: Object.freeze([who]), sizes: Object.freeze([GRID]),
    colors: { roles, fixed: art && art.warm ? [sixHex(WARM)] : [] }, parts: Object.freeze(parts), markup: null,
  });
}

/* A worn thing as a definition, from its record (depot-art.js, or its own
   file in depot-items/, which also carries the smaller drawings). */
export function wornDefinition(id, art) {
  if (typeof id !== "string" || !art || !KINDS.includes(art.kind) || art.kind === "head") return null;
  const layer = art.kind === "gear" ? art.layer : art.kind === "band" ? "band-over" : art.kind;
  const markup = {};
  for (const k of MARKUP) if (typeof art[k] === "string" && art[k]) markup[k] = art[k];
  const own = art.byWho && typeof art.byWho === "object" ? Object.keys(art.byWho) : [];
  const sizes = [GRID, ...(markup.small ? [48] : []), ...(markup.s32 ? [32] : []), ...(markup.s16 ? [16] : [])];
  const c = colorsOf(...Object.values(markup), ...own.map((w) => art.byWho[w]), art.fill, art.line);
  /* A bandana takes the band's place: it is the person's "band", in its own cloth. */
  if (art.kind === "band" && !c.roles.includes("band")) c.roles.push("band");
  return freeze({
    id, v: DEFINITION_VERSION, kind: art.kind, grid: GRID, layer, at: typeof art.at === "string" ? art.at : null,
    fits: Array.isArray(art.fits) ? Object.freeze([...art.fits]) : null, heads: Object.freeze(own), sizes: Object.freeze(sizes),
    colors: c, parts: null, markup: Object.freeze(markup),
  });
}

/* What is wrong with a definition: a list of plain sentences, empty when
   it is sound. The one set of rules for everything drawn of a person. */
export function definitionFaults(d) {
  const out = [], say = (ok, what) => { if (!ok) out.push(what); };
  if (!d || typeof d !== "object") return ["It is not a definition."];
  say(Object.keys(d).join() === FIELDS.join(), `Its fields are not the format's, in order: ${Object.keys(d).join(", ")}.`);
  say(typeof d.id === "string" && /^[a-z0-9:-]{2,64}$/.test(d.id), "Its id is not a short name in small letters.");
  say(d.v === DEFINITION_VERSION, "Its version is not this format's.");
  say(KINDS.includes(d.kind), `Its kind is not one of ${KINDS.join(", ")}.`);
  say(d.grid === GRID, `Its grid is not ${GRID}.`);
  say(LAYERS.some((l) => l.id === d.layer), `Its layer, ${d.layer}, is not in the one order of layers.`);
  say(d.at === null || PLACES.includes(d.at), `Its place, ${d.at}, is not one a head has.`);
  say(d.fits === null || (Array.isArray(d.fits) && d.fits.length > 0 && d.fits.every((w) => WHO.includes(w))), "It fits a head the site does not have.");
  say(Array.isArray(d.heads) && d.heads.every((w) => WHO.includes(w)), "It has a drawing for a head the site does not have.");
  say(Array.isArray(d.sizes) && d.sizes[0] === GRID && d.sizes.every((s, i) => !i || s < d.sizes[i - 1]), "Its sizes do not start at the grid and fall.");
  say(!!d.colors && Array.isArray(d.colors.roles) && d.colors.roles.every((r) => ROLES.includes(r)) && Array.isArray(d.colors.fixed) && d.colors.fixed.every((c) => sixHex(c) === c), "Its colors are not roles and #RRGGBB.");
  if (d.kind === "head") {
    say(Array.isArray(d.parts) && d.parts.length > 0 && d.parts.every((p) => p && /^[a-z0-9-]+$/.test(p.id) && ROLES.includes(p.role) && /^[Mm][0-9A-Za-z .,-]+$/.test(p.d)), "A head's parts are not paths with a role.");
    say(d.markup === null, "A head has markup.");
  } else {
    say(d.parts === null, "A worn thing has parts.");
    say(!!d.markup && Object.keys(d.markup).every((k) => MARKUP.includes(k)) && Object.values(d.markup).every((s) => typeof s === "string" && s.length > 0), "Its markup has a drawing with no name the format knows.");
    say(!!d.markup && (d.kind === "band" || !!d.markup.draw), "It has no drawing.");
    for (const s of Object.values(d.markup || {})) say(!/<script|\son[a-z]+\s*=|javascript:|<foreignObject|<image|<iframe/i.test(s) && !/href="(?!#)/.test(s), "Its markup holds something a drawing may not: a script, a handler, or a file from elsewhere.");
  }
  return out;
}
