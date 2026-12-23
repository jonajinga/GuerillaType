/* Preferences settled two levels down (release 248). Most preferences
   are one value, or a map of switches settled part by part (profiles.js
   stampChanges stamps "autoAdvance.book"). Your quarters hold maps
   inside the map: where each thing stands (places) and the style of
   each step (style). Two devices that each place a thing while apart
   must keep both, so each place and each step carries a stamp of its
   own, "quarters.places.desk" and "quarters.style.2", written by
   stampChanges and read by sync/merge.js mergeDeep. So has each choice
   on a chart ("charts.run.off", util/chart-choices.js): a line turned
   off on the phone and the table opened on the laptop both stay. Pure,
   no imports, so profiles.js, storage.js and merge.js can all read it. */
export const DEEP_PREFERENCES = ["quarters", "charts"];

/* Parts that no longer exist, dropped wherever they are met. "quarters.layout" was where the room's Arrange left each thing
   (plans/world.md, phase 2); the quarters went back to a flat picture on December 11, 2026 (plans/back-to-2d.md) and nothing
   reads or writes a layout now. A device still on the old build, a backup from before, or a stored copy on the account
   service may carry one: the merge (sync/merge.js mergeDeep) drops it, and so do the schema step and an import
   (storage.js), so it cannot come back. */
export const DROPPED_PARTS = ["quarters.layout"];

/* Every place a thing can stand: the room's twelve (engine/quarters.js PLACES) and the four outside (OUTSIDE). Kept here,
   with no imports, for the fresh start below; scripts/check-storage-migrations.mjs holds it equal to the engine's. */
export const QUARTERS_PLACE_IDS = ["shelf", "library", "desk", "keyboard", "wall", "wallpaper", "art", "window", "floor", "flooring", "light", "pet", "door", "roof", "yard", "flag"];

const isMap = (v) => !!v && typeof v === "object" && !Array.isArray(v);

/* The fresh start of December 11, 2026 (plans/back-to-2d.md, section 4), for one profile: the saved arrangement is deleted
   and every place is cleared. The kind, the style of each step, the pets and the first pet stay, and so does everything owned
   (depot.bought is not touched).

   Sync must carry it. A cleared place is settled like any other: by its stamp, in preferencesAt (profiles.js stampChanges,
   merge.js mergeDeep), and the stamp that wins is the later one. So each of the sixteen places is stamped `at`, the time of
   the step, whether or not it held a thing here: a place that is empty on this device and stamped `at` beats a copy of the
   same place on another device that was set before `at`, which is the whole of what an older arrangement is. A thing placed
   after `at`, on any device, carries a later stamp and wins, as it should. Only the stamps of the places are moved, never
   the stamp of "quarters" itself: the kind, the styles and the pets keep their own times (or the map's), so a choice made
   on another device after the owner last changed it here is not outdone by this step.

   A profile with no quarters at all has nothing to clear and is left as it is (no map is made for it). Returns whether it
   changed anything. `p.sync.base`, the copy as last uploaded, is cleared the same way, so the clearing is not taken for a
   change made by hand. */
export function freshQuarters(p, at) {
  if (!isMap(p) || !isMap(p.preferences) || !isMap(p.preferences.quarters)) return false;
  const q = p.preferences.quarters;
  delete q.layout;
  q.places = {};
  const ts = isMap(p.preferencesAt) ? p.preferencesAt : (p.preferencesAt = {});
  for (const k of Object.keys(ts)) if (k === "quarters.layout" || k.startsWith("quarters.layout.") || k.startsWith("quarters.places.")) delete ts[k];
  ts["quarters.places"] = at;
  for (const id of QUARTERS_PLACE_IDS) ts["quarters.places." + id] = at;
  const b = p.sync && p.sync.base;
  if (isMap(b) && isMap(b.preferences) && isMap(b.preferences.quarters)) { delete b.preferences.quarters.layout; b.preferences.quarters.places = {}; }
  return true;
}

/* An arrangement from before, in a backup or a copy from another device: dropped, nothing else touched. */
export function dropLayout(p) {
  if (!isMap(p) || !isMap(p.preferences) || !isMap(p.preferences.quarters) || !("layout" in p.preferences.quarters)) return false;
  delete p.preferences.quarters.layout;
  return true;
}
