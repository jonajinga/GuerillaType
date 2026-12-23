/* The parts of a keyboard (release K5, "Parts for your keyboard";
   plans/keyboards.md, "Coins" and "Data").

   A part is a Supply Depot item of the Keyboards part that gives a build
   one look or voice: a set of keycaps, a case material, a profile, an
   artisan key, a cable, a wrist rest, a mat or a voice. Nothing is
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

   THE BOARD is the first of them, and the one that is not a part: a whole
   keyboard (75 percent, split, a partner's), worn by its id in the same
   list. `boardIn` reads it and `withBoard` changes it. "board-plain" is the
   site's own keyboard chosen on purpose; a build that lists neither has
   never been asked. Because the id sits among the parts, a page or a device
   from before boards keeps it as it keeps any id it does not know, and the
   account service needs no new column.

   FROM THE OLD RECORD. Until December 2026 one keyboard was "in use" for
   every build, kept in the room's record (preferences.quarters.places.
   keyboard). settledKeyboard() is the step from that to this. It writes
   nothing. It reads the builds with the old choice laid into each one that
   names no board, so the first change a person makes keeps it for good,
   with everything they had. Nothing is stamped as new by the step itself,
   so a device that has only looked can never win over builds made on another.
   Running it twice gives what running it once gave.
   Every change writes the active build's board back to the old place too
   (mirrorBoard), so a tab or a device still on the old page shows the same
   keyboard. If that old page then chooses another, its choice carries a
   later stamp than the builds do, and it is taken up here as the active
   build's board. A part that was put there while parts still offered "Use
   this keyboard" becomes that part, fitted, where the build has none.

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
import { isPartnerKeyboard, partnerDef } from "../engine/partner-keyboards.js";
import { cleanKeyboard, defaultBuild, buildsOf } from "./build.js";
import { deskBuildOf } from "./desk-build.js";
import { isFreeId, knowAll, isKnown } from "../viz/free-board.js";

/* The order the workbench lists them in, and their names. */
export const PART_KINDS = ["keycaps", "case", "profile", "artisan", "cable", "rest", "mat", "voice"];
export const PART_NAMES = { lights: "Lights", keycaps: "Keycaps", case: "Case", profile: "Profile", artisan: "Artisan key", cable: "Cable", rest: "Wrist rest", mat: "Mat", voice: "Voice", board: "Board" };
/* What the build wears when it wears none of that kind: the site's own. */
export const OWN_NAMES = { lights: "Steady", keycaps: "Ink and paper", case: "No case", profile: "Low", artisan: "No artisan key", cable: "No cable", rest: "No wrist rest", mat: "No mat", voice: "The feel's own", board: "Plain" };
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

/* ---- the board ---- */
export const PLAIN_BOARD = "board-plain";
export const BOARDS = Object.freeze(KEYBOARDS.filter((k) => k.group === "boards").map((k) => Object.freeze({ id: k.id, kind: "board", name: k.name, grade: k.grade })));
const BOARD_IDS = new Set(BOARDS.map((b) => b.id));
/* A board of the person's own making is a board too (viz/free-board.js): it
   costs nothing and is theirs, while the profile holds it. */
export const isBoardId = (id) => BOARD_IDS.has(id) || isPartnerKeyboard(id) || (isFreeId(id) && isKnown(id));
/* An id that is none of the site's: a partner's keyboard, on a page the
   account service has not told of it yet. */
const maybePartner = (id) => typeof id === "string" && /^[a-z0-9-]{3,60}$/.test(id) && id !== PLAIN_BOARD && !BOARD_IDS.has(id) && !BY_ID.has(id);
const isAnyBoard = (id) => id === PLAIN_BOARD || isBoardId(id) || maybePartner(id);
/* The form a board is drawn in ("75", "split"), or "". */
const FORMS_OF = new Map(KEYBOARDS.filter((k) => k.group === "boards").map((k) => [k.id, String(k.def.form)]));
export const formOf = (id) => (isFreeId(id) ? (isKnown(id) ? id : "") : id ? FORMS_OF.get(id) || String((partnerDef(id) || {}).form || "") : "");
/* What an id is on a public build: a part, a board, or null. */
export const pieceOf = (id) => partOf(id) || (isBoardId(id) ? { id, kind: "board" } : null);

/* The board a build names: an id, "" for the plain one chosen on purpose,
   or undefined when it names none. Not whether it is owned. */
export function boardIn(build) {
  const list = build && Array.isArray(build.parts) ? build.parts : [];
  const id = list.find((x) => x === PLAIN_BOARD || isBoardId(x)) || list.find(maybePartner);
  return id === undefined ? undefined : id === PLAIN_BOARD ? "" : id;
}
const boarded = (b, id) => ({ ...b, parts: [id || PLAIN_BOARD, ...b.parts.filter((x) => !isAnyBoard(x))] });
export function withBoard(kb, buildId, id) {
  const k = cleanKeyboard(kb) || { active: "b1", builds: [defaultBuild()] };
  return cleanKeyboard({ active: k.active, builds: k.builds.map((b) => (b.id === buildId ? boarded(b, id) : b)) });
}

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const placeOf = (prefs) => { const v = obj(obj(prefs.quarters).places).keyboard; return typeof v === "string" ? v : ""; };
/* A part in a keyboard's place: fitted where the build has none of its kind.
   A light is a mode the build chooses, so it is left alone. */
function fitted(b, part) {
  if (part.kind === "lights" || (part.kind === "keycaps" && b.settings.keycaps === "ink")) return b;
  if (b.parts.some((x) => { const p = BY_ID.get(x); return p && p.kind === part.kind; })) return b;
  return { ...b, parts: [...b.parts, part.id] };
}
/* Was the old place changed after the builds were? Only its own stamp says so. */
function placeIsLater(at) {
  const t = (k) => (typeof at[k] === "string" ? at[k] : "");
  const place = t("quarters.places.keyboard"), built = [t("keyboard.builds"), t("keyboard.active"), t("keyboard.builds") || t("keyboard.active") ? "" : t("keyboard")].sort().pop();
  return !!place && !!built && place > built;
}
function settledBuild(b, place, later) {
  const has = boardIn(b);
  if (has !== undefined && !(later && has !== place)) return b;
  const part = partOf(place);
  if (part) return fitted(b, part);
  return place || has !== undefined ? boarded(b, place) : b;
}
/* The person's builds with their boards, as they stand, or null for someone
   who has neither builds nor a keyboard in use. */
export function settledKeyboard(profile) {
  const p = obj(profile), prefs = obj(p.preferences), place = placeOf(prefs), kept = cleanKeyboard(prefs.keyboard);
  if (!kept && !place) return null;
  const k = kept || { active: "b1", builds: [defaultBuild()] }, later = placeIsLater(obj(p.preferencesAt));
  return { active: k.active, builds: k.builds.map((b) => settledBuild(b, place, later && b.id === k.active)) };
}
/* The active build's board, copied to where a page from before boards looks
   for it. Changes `prefs`; the caller is saving it. */
export function mirrorBoard(prefs) {
  const k = cleanKeyboard(prefs.keyboard), b = k && k.builds.find((x) => x.id === k.active);
  /* A board of the person's own is no keyboard of the Shop: the old place holds none. */
  const has = (b && boardIn(b)) || "", id = isFreeId(has) ? "" : has;
  if (placeOf(prefs) === id) return prefs;
  const q = obj(prefs.quarters), places = { ...obj(q.places) };
  if (id) places.keyboard = id; else delete places.keyboard;
  prefs.quarters = { ...q, places };
  return prefs;
}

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
    const p = pieceOf(id);
    if (p && !out[p.kind] && have.has(id)) out[p.kind] = id;
  }
  return out;
}
/* The same, as the values the drawing and the sound read:
   { keycaps: "olive", case: "walnut", ... }, with the ids under `ids`. A
   board's value is its id, and `form` is how it is drawn. */
export function wornOf(build, owned) {
  const ids = wornIds(build, owned), values = {};
  for (const [kind, id] of Object.entries(ids)) values[kind] = kind === "board" ? id : BY_ID.get(id).value;
  return { ids, values, form: formOf(ids.board) };
}

/* The active build's parts (or `build`'s), for a profile (the browser's own reading of
   what it owns, engine/depot.js). */
export function wornFor(profile, build) {
  const prefs = obj(profile && profile.preferences), kept = cleanKeyboard(prefs.keyboard);
  knowAll(prefs);
  const k = settledKeyboard(profile) || buildsOf(prefs);
  const b = build ? settledBuild(build, placeOf(prefs), placeIsLater(obj(profile && profile.preferencesAt)) && !!kept && kept.active === build.id)
    : k.builds.find((x) => x.id === k.active) || k.builds[0];
  const w = wornOf(b, () => ownedSet(profile));
  /* Use the plain keyboard (Settings) turns the board off, its form with its colors. */
  if (prefs.plainKeyboard === true) w.form = "";
  /* `desk` is what a partner keyboard lends to the build that has it as its
     board and leaves its voice and lights unset (release K9; keyboards/desk-build.js). */
  return { ...w, desk: deskBuildOf(profile, w.ids.board || "") };
}
export const ownedSet = (profile) => new Set([...ownedIds(profile), ...Object.keys(knowAll(profile && profile.preferences))]);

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
   mat win over the keyboard's own, as they do under the typing text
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
