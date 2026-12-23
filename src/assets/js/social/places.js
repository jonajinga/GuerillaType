/* A place kept in the profile: a pupil's in a class (release 75,
   social/class-place.js) and a member's in a family (release 70,
   social/family-place.js).

   Since release 249 (the owner, November 30, 2026: "sync all three") the
   place is the profile's, under `memberships`, so it travels with the
   profile to every device in its account (sync/merge.js, last writer
   per kind):

     memberships.class   { place, at }        joined, or the place as
     memberships.family  { place, at }        the service last said it
                         { at, left: true }   left, kept so that
                                              leaving travels too

   `at` is when the place was joined or left. The service's answers
   (the class's name, the work) change the place but not its time, so a
   device that only heard the latest work cannot undo a leave made on
   another device.

   Before release 249 each browser kept places on its own, under the
   store's old key, { v: 1, places: { <profile id>: <place> } }; the first
   read on each device moves them into their profiles and removes the
   key. A place moved in carries an old time, so a join or a leave made
   anywhere since wins over it. */

import { getActive, getActiveId, updateActive, getProfiles, saveProfiles, hasStoredProfiles } from "../profiles.js";
import { nowIso } from "../util/clock.js";

/* Older than any join or leave made since release 249. */
export const MOVED_AT = "2026-01-01T00:00:00.000Z";
const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
/* The parts that make a place the same place: the service's keys. */
const sameRoom = (a, b) => ["pupil", "key", "member", "family", "account"].every((k) => obj(a)[k] === obj(b)[k]);

/* A page the browser kept and shows again (Back) was drawn for the
   profile open then. When another is open now, it is drawn afresh. */
export function followProfile() {
  const id = getActiveId();
  window.addEventListener("pageshow", (e) => { if (e.persisted && getActiveId() !== id) location.reload(); });
}

export function placeStore(storeKey, kind) {
  /* Places kept by this browser before release 249, into their profiles. */
  const moveOnce = () => {
    let raw = null;
    try { raw = localStorage.getItem(storeKey); } catch { return; }
    if (!raw) return;
    let v = null;
    try { v = JSON.parse(raw); } catch { v = null; }
    const old = v && v.v === 1 ? obj(v.places) : {};
    if (Object.keys(old).length) {
      const list = getProfiles();
      const activeId = (getActive() || {}).id;
      let moved = false;
      for (const [pid, place] of Object.entries(old)) {
        const id = pid === "default" ? activeId : pid;
        const p = list.find((x) => x && x.id === id);
        if (!p || !place || typeof place !== "object") continue;
        const m = { ...obj(p.memberships) };
        if (m[kind]) continue;   // the profile already knows better
        m[kind] = { place, at: MOVED_AT };
        p.memberships = m;
        moved = true;
      }
      if (moved && !saveProfiles(list)) return;   // tried again on the next read
    }
    try { localStorage.removeItem(storeKey); } catch {}
  };
  const live = (p) => {
    const r = obj(obj(obj(p).memberships)[kind]);
    return !r.left && r.place && typeof r.place === "object" ? r.place : null;
  };
  return {
    /* Whether the open profile has a place: cheap, for main.js. */
    anyPlace() {
      try {
        if (localStorage.getItem(storeKey)) return true;
        return hasStoredProfiles() && !!live(getActive());
      } catch { return false; }
    },
    /* The open profile's place, or null. */
    keptPlace() {
      moveOnce();
      return live(getActive());
    },
    /* `id`: the profile the place is for, when an answer from the service
       comes back after another profile may have been opened. */
    keepPlace(place, id) {
      moveOnce();
      updateActive((p) => {
        const m = { ...obj(p.memberships) };
        const cur = m[kind];
        const was = live(p);
        if (!place) {
          if (!was) return p;
          m[kind] = { at: nowIso(), left: true };
        } else {
          m[kind] = { place, at: was && sameRoom(was, place) && cur && cur.at ? cur.at : nowIso() };
        }
        p.memberships = m;
        return p;
      }, id ? { id } : {});
    },
  };
}
