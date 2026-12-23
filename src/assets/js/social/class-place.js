/* A pupil's place in a class, kept in this browser (release 75;
   social/classes.js). A pupil has no account (S.3 A): joining hands the
   browser a key, and this keeps it, with the class's name, the pupil's
   own name in it and the work as the service last said, for each
   profile, under STORE_KEY (social/places.js keeps the store, as it
   keeps a family's, release 70). Only this browser can send the
   profile's summary or leave: clear its storage, and the place stays in
   the class, with no summary sent again, until the teacher takes it out.

   sendSummary() builds the open profile's summary (stats/class-
   summary.js) and sends it, and keeps what the service says back. It is
   called when the Classes pages and Practice open with a place kept, and
   after a run (main.js); a class that was closed, or a pupil taken out
   of it, forgets the place, and keeps its name to say so once
   (social/closed-place.js). Nothing here loads unless a place is kept,
   and the build without accounts has no way to make one. */

import { getActive } from "../profiles.js";
import { buildSummary } from "../stats/class-summary.js";
import { workDone } from "./classes.js";
import { placeStore } from "./places.js";
import { keepClosed } from "./closed-place.js";

export const STORE_KEY = "tt:classes";
const store = placeStore(STORE_KEY, "class");

export const anyPlace = () => store.anyPlace();
/* The open profile's place: { pupil, key, name, me, work }, or null. */
export function keptPlace() {
  const p = store.keptPlace();
  return p && typeof p.pupil === "string" && typeof p.key === "string" ? p : null;
}
export function keepPlace(place, id) {
  store.keepPlace(place ? { pupil: place.pupil, key: place.key, name: place.name || "", me: place.me || "", work: place.work || null } : null, id);
}

let api = null, loading = null;
/* Everything sending needs: a page being closed can fetch nothing more. */
export const load = () => (loading ||= import("../net/classes-api.js").then((m) => (api = m), (e) => { loading = null; throw e; }));

/* Sends the open profile's summary, and returns the place as the
   service now says it, or { gone: true } when the class is gone, or
   null when nothing is kept or the service could not be asked. */
export async function sendSummary(keepalive = false) {
  const place = keptPlace();
  if (!place) return null;
  /* Read with the place, before anything is waited for: another profile
     may be open by the time the service's code or its answer is here. */
  const profile = getActive();
  const m = api || await load();
  try {
    let r = await m.putPupil(place, buildSummary(profile, place.work), keepalive);
    /* New work this profile has already done is said at once. */
    if (r && r.work && (!place.work || place.work.id !== r.work.id) && workDone(r.work.work, r.work.at, profile)) {
      r = await m.putPupil(place, buildSummary(profile, r.work), keepalive);
    }
    const next = { ...place, name: r.name, me: r.me, work: r.work || null };
    keepPlace(next, profile.id);
    return next;
  } catch (e) {
    if (m.gone(e)) { keepClosed("class", place.name, profile.id); keepPlace(null, profile.id); return { gone: true }; }
    throw e;
  }
}
