/* A member's place in a family, kept in this browser (release 70;
   social/families.js), as a pupil's place in a class is
   (social/class-place.js; both keep their store with social/places.js).

   A child with no account joined with the code: the place holds the key
   the service handed back, and only this browser can send their summary
   or leave. A member 13 or older joined with their account: the place
   holds the account's id instead, and their summary goes with the
   session, only while that account is signed in here. Either way the
   place keeps the family's name, the member's name in it, the goal and
   the work as the service last said, for each profile, under STORE_KEY.

   sendSummary() builds the open profile's summary (stats/class-
   summary.js, with the family's smaller set of parts, FAMILY_FIELDS) and
   sends it, and keeps what the service says back. It is called when
   Join a family and Practice open with a place kept, and after a run
   (main.js); a family that was closed, or a member taken out of it,
   forgets the place, and keeps its name to say so once
   (social/closed-place.js). */

import { getActive } from "../profiles.js";
import { readSession } from "../auth/session.js";
import { buildSummary } from "../stats/class-summary.js";
import { FAMILY_FIELDS, workDone } from "./families.js";
import { placeStore } from "./places.js";
import { keepClosed } from "./closed-place.js";

export const STORE_KEY = "tt:families";
const store = placeStore(STORE_KEY, "family");

const uidNow = () => { try { const s = readSession(); return (s && s.user && s.user.id) || null; } catch { return null; } };

export const anyPlace = () => store.anyPlace();
/* The open profile's place, or null; an account's only while that
   account is signed in here. */
export function keptPlace() {
  const p = store.keptPlace();
  if (!p || typeof p.family !== "string") return null;
  if (p.account) return p.account === uidNow() ? p : null;
  return typeof p.member === "string" && typeof p.key === "string" ? p : null;
}
export function keepPlace(place, id) {
  store.keepPlace(place ? {
    family: place.family, ...(place.account ? { account: place.account } : { member: place.member, key: place.key }),
    name: place.name || "", me: place.me || "", goal: place.goal || null, work: place.work || null,
  } : null, id);
}

let api = null, loading = null;
/* Everything sending needs: a page being closed can fetch nothing more. */
export const load = () => (loading ||= import("../net/families-api.js").then((m) => (api = m), (e) => { loading = null; throw e; }));

/* Sends the open profile's summary, and returns the place as the
   service now says it, or { gone: true } when the family is gone, or
   null when nothing is kept. */
export async function sendSummary(keepalive = false) {
  const place = keptPlace();
  if (!place) return null;
  /* Read with the place, before anything is waited for: another profile
     may be open by the time the service's code or its answer is here. */
  const profile = getActive();
  const m = api || await load();
  const put = (work) => {
    const s = buildSummary(profile, work, FAMILY_FIELDS);
    return place.account ? m.putMine(place.family, s, keepalive) : m.putKeyed(place, s, keepalive);
  };
  try {
    let r = await put(place.work);
    /* New work this profile has already done is said at once. */
    if (r && r.work && (!place.work || place.work.id !== r.work.id) && workDone(r.work.work, r.work.at, profile)) r = await put(r.work);
    const next = { ...place, name: r.name, me: r.me, goal: r.goal, work: r.work || null };
    keepPlace(next, profile.id);
    return next;
  } catch (e) {
    if (m.gone(e)) { keepClosed("family", place.name, profile.id); keepPlace(null, profile.id); return { gone: true }; }
    throw e;
  }
}
