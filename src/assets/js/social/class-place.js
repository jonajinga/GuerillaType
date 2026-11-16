/* A pupil's place in a class, kept in this browser (release 75;
   social/classes.js). A pupil has no account (S.3 A): joining hands the
   browser a key, and this keeps it, with the class's name, the pupil's
   own name in it and the work as the service last said, for each
   profile, under STORE_KEY. Only this browser can send the profile's
   summary or leave: clear its storage, and the place stays in the class,
   with no summary sent again, until the teacher takes it out.

   sendSummary() builds the open profile's summary (stats/class-
   summary.js) and sends it, and keeps what the service says back. It is
   called when the Classes pages and Practice open with a place kept, and
   after a run (main.js); a class that was closed, or a pupil taken out
   of it, forgets the place. Nothing here loads unless a place is kept,
   and the build without accounts has no way to make one. */

import { getActive, hasStoredProfiles } from "../profiles.js";
import { buildSummary } from "../stats/class-summary.js";
import { workDone } from "./classes.js";

export const STORE_KEY = "tt:classes";

/* The open profile's id, or "default" while this browser has stored no
   profile yet: a new visitor's Default is not written down until it is
   used, and its id is new on every page until then. A place kept under
   "default" moves to the profile's id once there is one. */
const profileId = () => {
  try { return hasStoredProfiles() ? ((getActive() || {}).id || "default") : "default"; } catch { return "default"; }
};

function readAll() {
  try {
    const v = JSON.parse(localStorage.getItem(STORE_KEY) || "null");
    return v && v.v === 1 && v.places && typeof v.places === "object" ? v.places : {};
  } catch { return {}; }
}
function writeAll(places) {
  try {
    if (Object.keys(places).length) localStorage.setItem(STORE_KEY, JSON.stringify({ v: 1, places }));
    else localStorage.removeItem(STORE_KEY);
  } catch {}
}

/* Whether any profile here has a place: cheap, for main.js. */
export function anyPlace() {
  try { return !!localStorage.getItem(STORE_KEY); } catch { return false; }
}

/* The open profile's place: { pupil, key, name, me, work }, or null. */
export function keptPlace(id = profileId()) {
  const all = readAll();
  if (!all[id] && id !== "default" && all.default) {
    all[id] = all.default;
    delete all.default;
    writeAll(all);
  }
  const p = all[id];
  return p && typeof p.pupil === "string" && typeof p.key === "string" ? p : null;
}
export function keepPlace(place, id = profileId()) {
  const all = readAll();
  if (place) all[id] = { pupil: place.pupil, key: place.key, name: place.name || "", me: place.me || "", work: place.work || null };
  else delete all[id];
  writeAll(all);
}

let api = null;
const loadApi = () => (api ||= import("../net/classes-api.js"));

/* Sends the open profile's summary, and returns the place as the
   service now says it, or { gone: true } when the class is gone, or
   null when nothing is kept or the service could not be asked. */
export async function sendSummary() {
  const place = keptPlace();
  if (!place) return null;
  const m = await loadApi();
  const profile = getActive();
  try {
    let r = await m.putPupil(place, buildSummary(profile, place.work));
    /* New work this profile has already done is said at once. */
    if (r && r.work && (!place.work || place.work.id !== r.work.id) && workDone(r.work.work, r.work.at, profile)) {
      r = await m.putPupil(place, buildSummary(profile, r.work));
    }
    const next = { ...place, name: r.name, me: r.me, work: r.work || null };
    keepPlace(next);
    return next;
  } catch (e) {
    if (m.gone(e)) { keepPlace(null); return { gone: true }; }
    throw e;
  }
}
