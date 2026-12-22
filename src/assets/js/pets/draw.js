/* Drawing a pet (release 308, WQ9; plans/wave-quarters.md).

   A pet is a quarters thing (engine/quarters.js, "animal-<id>"), and the
   approved drawing code (pets/art, written by scripts/pets-art.mjs) draws
   it: in its bed or home in the room (quarters/art/room.js, o.pet), alone
   on a card in the Supply Depot, Your cache, the Trading Post and the
   item sheet, and at home for a visitor on a public page. That code loads
   only when a page asks for a drawing, so no other page carries it.

   A pet is the theme's ink and paper, like the mascot; its bed, home and
   cloth keep their own colors, as things do, and the cloth and the collar
   are CSS variables on the group that holds the drawing, so one drawing
   takes any of them. A print is a pattern in the drawing's own defs.
   A name is chosen from the site's list (engine/pet-names.js). */

import { petById, homeById, petAsleep, petLook, PET_ANIMALS, PET_HOMES } from "../engine/quarters.js";

let mods = null, loading = null;
export const loadPetArt = () => (loading ||= Promise.all([import("./art/compose.js"), import("./art/homes.js"), import("../quarters/art/kit.js")]).then(([C, H, K]) => (mods = { C, H, K })));
export const petArtLoaded = () => !!mods;

/* The variables of a cloth and a collar, as a style attribute. */
const style = (look) => { const { H } = mods; return H.varsStyle({ ...H.fabricVars(look.cloth), ...H.collarVars(look.collar) }); };
const defs = (look) => { const { H } = mods; return H.PRINTS[look.cloth] ? `<defs>${H.printDefs([look.cloth])}</defs>` : ""; };

/* The pet at home as one drawing on the 48 square, for the room
   (roomBody's o.pet: { id, slot, body }), asleep or awake by the clock.
   The owl keeps one book on its ledge (the high place holds one). The bat
   shows its wrapped pose by day and its open wings by night. */
export function roomPet(animal, look, now = new Date()) {
  const a = petById(animal);
  if (!mods || !a) return null;
  const l = petLook(look, animal);
  const home = l.home === "books" ? "book" : l.home;
  const asleep = petAsleep(a, now);
  const body = mods.C.atHome(animal, { home, coat: l.coat, state: asleep ? "asleep" : "awake", initial: l.name[0], name: l.name, lettering: "plain", band: l.collar, only: animal === "bat" ? (asleep ? "day" : "night") : undefined });
  const h = homeById(l.home);
  return { id: `animal-${animal}`, slot: (h && h.slot) || "floor", body: `${defs(l)}<g style="${style(l)}">${body}</g>` };
}

/* On a card a pet's inner lines are drawn heavier, so they survive the size (plans/shop-items.md, release E). */
const CARD_LINES = 1.7;
/* A pet by itself, for a card: the drawing on the 48 square with its
   keyline, awake, in the default cloth. */
export function petThumb(animal, look = {}) {
  const a = petById(animal);
  if (!mods || !a) return "";
  const l = petLook(look, animal);
  return mods.K.keyed(() => `<g style="${style(l)}">${mods.C.alone(animal, { coat: l.coat, initial: l.name[0], name: l.name, lettering: "plain", band: l.collar, lines: CARD_LINES })}</g>`);
}
/* A bed or home by itself, in a cloth. */
export function homeThumb(homeId, cloth = "teal") {
  const h = homeById(homeId);
  if (!mods || !h) return "";
  const l = petLook({ cloth }, PET_ANIMALS[0].id);
  const home = mods.H.homeOf(homeId);
  return `${defs(l)}` + mods.K.keyed(() => `<g style="${style(l)}">${home.back({})}${home.front({})}</g>`);
}
/* Is this pet asleep on this clock? (The drawing and the words agree.) */
export const petAsleepNow = (animal, now = new Date()) => petAsleep(petById(animal), now);
export { PET_ANIMALS, PET_HOMES };
