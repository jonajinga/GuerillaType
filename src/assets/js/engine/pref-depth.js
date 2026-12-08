/* Preferences settled two levels down (release 248). Most preferences
   are one value, or a map of switches settled part by part (profiles.js
   stampChanges stamps "autoAdvance.book"). Your quarters hold maps
   inside the map: where each thing stands (places) and the style of
   each step (style). Two devices that each place a thing while apart
   must keep both, so each place and each step carries a stamp of its
   own, "quarters.places.desk" and "quarters.style.2", written by
   stampChanges and read by sync/merge.js mergeDeep. Pure, no imports,
   so profiles.js and merge.js can both read it. */
export const DEEP_PREFERENCES = ["quarters"];
/* Parts of those maps settled whole, with one stamp (plans/world.md, phase 2, part 5): where things stand inside,
   "quarters.layout", is one arrangement, and the arrangement made last wins as a whole. Arranging on two devices while they
   are apart is rare, and its kind, step and things belong together. */
export const WHOLE_PARTS = ["quarters.layout"];
