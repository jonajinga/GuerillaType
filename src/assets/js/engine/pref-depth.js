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
