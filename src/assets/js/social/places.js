/* A place kept in this browser, for each profile: a pupil's in a class
   (release 75, social/class-place.js) and a member's in a family
   (release 70, social/family-place.js). One store under `storeKey`:

     { v: 1, places: { <profile id>: <place> } }

   The place is whatever its kind keeps (a key, the room's name, the
   member's name in it, the work as the service last said). A new
   visitor's Default profile is not written down until it is used, and
   its id is new on every page until then, so a place is kept under
   "default" while no profile is stored, and moves to the profile's id
   once there is one. */

import { getActive, hasStoredProfiles } from "../profiles.js";

export function placeStore(storeKey) {
  const profileId = () => {
    try { return hasStoredProfiles() ? ((getActive() || {}).id || "default") : "default"; } catch { return "default"; }
  };
  const readAll = () => {
    try {
      const v = JSON.parse(localStorage.getItem(storeKey) || "null");
      return v && v.v === 1 && v.places && typeof v.places === "object" ? v.places : {};
    } catch { return {}; }
  };
  const writeAll = (places) => {
    try {
      if (Object.keys(places).length) localStorage.setItem(storeKey, JSON.stringify({ v: 1, places }));
      else localStorage.removeItem(storeKey);
    } catch {}
  };
  return {
    /* Whether any profile here has a place: cheap, for main.js. */
    anyPlace() {
      try { return !!localStorage.getItem(storeKey); } catch { return false; }
    },
    /* The open profile's place, or null. */
    keptPlace(id = profileId()) {
      const all = readAll();
      if (!all[id] && id !== "default" && all.default) {
        all[id] = all.default;
        delete all.default;
        writeAll(all);
      }
      const p = all[id];
      return p && typeof p === "object" ? p : null;
    },
    keepPlace(place, id = profileId()) {
      const all = readAll();
      if (place) all[id] = place;
      else delete all[id];
      writeAll(all);
    },
  };
}
