/* The parts of a keyboard (release K5, "Parts for your keyboard";
   plans/keyboards.md, "Coins" and "Data").

   A part is a Supply Depot item of the Keyboards part that gives a build
   one look or voice: a set of keycaps, a case material, a profile, an
   artisan key, a cable, a wrist rest, a desk mat or a voice. Nothing is
   sold twice. The keycap sets, cases, artisan keys, cables and wrist rests
   that were whole keyboards on a 60 percent board are the parts, and a
   keyboard a person owns gives its part to every build: owning "Keycaps,
   olive and sand" lets any build wear olive caps. A form (60 percent, 75
   percent and the rest) stays a whole keyboard and is not a part.

   A build keeps the ids of the parts it wears in `parts`
   (keyboards/build.js). The ids are never deleted when a part is sold or
   traded away: they are checked against what the person owns each time the
   build is read, and a part not owned reads as the site's own (ink and
   paper caps, no case, Low, no artisan key, no cable, no rest, no mat, and
   the feel's own voice). A sold part that is bought again is worn again.

   What each part is, in the keyboard definition's own words (the catalog,
   engine/keyboard-catalog.js): keycaps the colorway, case the material,
   artisan the shape, cable and rest their kind, profile low, sculpted or
   round, mat a color, voice deep, quiet or typewriter.

   LIGHTS (release K6). Ripple, Wave and Color cycle are parts of kind
   "lights", sold in the Depot like a voice. They are worn the same way (the
   id in the build's list, checked against what is owned), but they are not
   a row of the Parts list: the build's light mode is the one choice, and the
   workbench's Lights row lists the sold modes with their price and a link to
   the Depot where they are not owned, so a mode is never chosen in two
   places. A sold mode a build names but does not wear reads as Steady
   (keyboards/build.js, resolveBuild). */

import { KEYBOARDS } from "../engine/keyboard-catalog.js";
import { ownedIds } from "../engine/depot.js";
import { cleanKeyboard, defaultBuild, buildsOf } from "./build.js";
import { deskBuildOf } from "./desk-build.js";

/* The order the workbench lists them in, and their names. */
export const PART_KINDS = ["keycaps", "case", "profile", "artisan", "cable", "rest", "mat", "voice"];
export const PART_NAMES = { lights: "Lights", keycaps: "Keycaps", case: "Case", profile: "Profile", artisan: "Artisan key", cable: "Cable", rest: "Wrist rest", mat: "Desk mat", voice: "Voice" };
/* What the build wears when it wears none of that kind: the site's own. */
export const OWN_NAMES = { lights: "Steady", keycaps: "Ink and paper", case: "No case", profile: "Low", artisan: "No artisan key", cable: "No cable", rest: "No wrist rest", mat: "No mat", voice: "The feel's own" };
/* The kinds that change how the keyboard under the typing text looks. */
export const LOOK_KINDS = ["keycaps", "case", "profile", "artisan"];

const KIND_OF_GROUP = { lights: "lights", keycaps: "keycaps", cases: "case", artisan: "artisan", cables: "cable", rests: "rest", profiles: "profile", voices: "voice", mats: "mat" };
const VALUE = {
  keycaps: (d) => d.keycaps && d.keycaps.colorway,
  case: (d) => d.case && d.case.material,
  profile: (d) => d.profile,
  artisan: (d) => d.artisan && d.artisan.shape,
  cable: (d) => d.cable,
  rest: (d) => d.rest,
  mat: (d) => d.mat,
  voice: (d) => d.voice,
  lights: (d) => d.lights && d.lights.mode,
};

/* Every part on sale: { id, kind, value, name, grade }, in the catalog's
   order. */
export const PARTS = Object.freeze(KEYBOARDS.flatMap((k) => {
  const kind = KIND_OF_GROUP[k.group];
  const value = kind && VALUE[kind](k.def);
  return kind && value ? [Object.freeze({ id: k.id, kind, value, name: k.name, grade: k.grade })] : [];
}));
const BY_ID = new Map(PARTS.map((p) => [p.id, p]));
export const partOf = (id) => BY_ID.get(id) || null;
export const partsOfKind = (kind) => PARTS.filter((p) => p.kind === kind);

/* The parts a build wears, as { kind: id }: each id in the build's list
   that is a part, owned, and the first of its kind. `owned` is a Set of ids
   or a function that returns one (asked only when the build wears any, so a
   person with none pays for nothing). */
export function wornIds(build, owned) {
  const list = build && Array.isArray(build.parts) ? build.parts : [];
  if (!list.length || !owned) return {};
  const have = typeof owned === "function" ? owned() : owned;
  const out = {};
  for (const id of list) {
    const p = BY_ID.get(id);
    if (p && !out[p.kind] && have.has(id)) out[p.kind] = id;
  }
  return out;
}
/* The same, as the values the drawing and the sound read:
   { keycaps: "olive", case: "walnut", ... }, with the ids under `ids`. */
export function wornOf(build, owned) {
  const ids = wornIds(build, owned), values = {};
  for (const [kind, id] of Object.entries(ids)) values[kind] = BY_ID.get(id).value;
  return { ids, values };
}

/* The active build's parts (or `build`'s), for a profile (the browser's own reading of
   what it owns, engine/depot.js). */
export function wornFor(profile, build) {
  const k = buildsOf((profile && profile.preferences) || {});
  const b = build || k.builds.find((x) => x.id === k.active) || k.builds[0];
  /* `desk` is what a partner keyboard on the desk lends to a build that
     leaves its voice and lights unset (release K9; keyboards/desk-build.js). */
  return { ...wornOf(b, () => new Set(ownedIds(profile))), desk: deskBuildOf(profile) };
}
export const ownedSet = (profile) => new Set(ownedIds(profile));

/* ---- changes, as new maps (the workbench keeps the old for Undo) ----
   Wearing a part puts its id in the build's list and takes out any other
   of its kind; wearing the site's own (id null) takes the kind's id out.
   Ids of kinds that are not parts, and of other builds, are untouched. */
export function withPart(kb, buildId, kind, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  const keep = (id2) => { const p = BY_ID.get(id2); return !p || p.kind !== kind; };
  return cleanKeyboard({
    active: k.active,
    builds: k.builds.map((b) => (b.id === buildId ? { ...b, parts: [...b.parts.filter(keep), ...(id && BY_ID.has(id) && BY_ID.get(id).kind === kind ? [id] : [])] } : b)),
  });
}

/* A keyboard's definition with the parts a build wears laid over it (release
   K7): the build's keycaps, case, profile, artisan key, cable, wrist rest and
   desk mat win over the keyboard's own, as they do under the typing text
   (keyboards/skin.js). `values` is wornOf().values. Pure; the desk of a room
   and the public page draw the result. */
export function wearDef(def, values) {
  const v = values || {}, out = { ...def };
  if (v.keycaps) out.keycaps = { ...(out.keycaps || {}), colorway: v.keycaps };
  if (v.case) out.case = { ...(out.case || {}), material: v.case };
  if (v.profile) out.profile = v.profile;
  if (v.artisan) out.artisan = { ...(out.artisan || {}), shape: v.artisan };
  for (const k of ["cable", "rest", "mat"]) if (v[k]) out[k] = v[k];
  return out;
}
