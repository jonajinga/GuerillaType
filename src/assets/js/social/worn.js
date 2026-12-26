/* What a person's picture wears: the one answer for every place that
   draws a person (social/person.js, social/you-button.js).

   Your own comes from this browser, at once: the open profile's stored
   outfit, which holds only things the profile owned when it was saved
   (a sale or a trade takes the thing out of it; social/my-outfit.js).
   Everybody else's comes from the account service, which puts `worn`
   beside a person's picture in its answers (`fromWorn` beside a `from`,
   `withWorn` beside a `with`; workers/api/src/social/worn.ts), only
   things the account holds and only while Show what I wear is on.
   net/api.js hands every answer here, as it does for the country flags
   (social/name-flags.js).

   A small file on purpose: the header is on every page, and this loads
   no catalog. A country flag is not in what is noted of others: it
   travels with the codename and flies on its pole. */

import { getActive } from "../profiles.js";
import { readSessionCache } from "../util/session-cache.js";
import { speaksNot } from "./speaks.js";

const ID = /^[a-z0-9-]{1,64}$/;
/* A picture wears frames, bandanas, gear and looks. The rest of what is
   chosen in Your items (a cursor, an effect, a nameplate, a background)
   is shown by the pages. */
const NOT_IN_PICTURE = /^(?:background|cursor|nameplate|effect|keyboard)-/;
export const pictureIds = (list) => (Array.isArray(list) ? list : []).filter((id) => typeof id === "string" && ID.test(id) && !NOT_IN_PICTURE.test(id)).slice(0, 24);

/* The open profile's body as it is kept, or "": what
   social/my-picture.js's myBodyValue gives, here for a caller that every
   page loads (share/share.js), which must not bring the picture's own
   modules into a first load for one short value. */
export function ownBody(profile = getActive()) {
  const v = profile && profile.preferences && profile.preferences.body;
  return typeof v === "string" ? v : "";
}

/* What the open profile's picture wears. */
export function ownWorn(profile = getActive()) {
  return pictureIds(profile && profile.preferences && profile.preferences.outfit);
}

/* Show what I wear (accounts): on unless turned off, kept as
   preferences.showWorn (false when off) and synced as the rest are. */
export const showWornOn = (profile = getActive()) => !(profile && profile.preferences && profile.preferences.showWorn === false);

const seen = new Map();
const KEYS = { handle: "worn", from: "fromWorn", with: "withWorn" };
/* Each person's body, as an answer gave it beside their picture
   (workers/api/src/social/body.ts): one short value, read where it is
   drawn (og/picture.js, og/body-record.js). */
const bodies = new Map();
const BODY_KEYS = { handle: "body", from: "fromBody", with: "withBody" };

/* Remember what an answer says its people wear. An answer that names a
   person without it says they show nothing (any more). */
export function noteWorn(data, depth = 0) {
  if (!data || typeof data !== "object" || depth > 12) return;
  if (Array.isArray(data)) { for (const x of data) noteWorn(x, depth + 1); return; }
  for (const key in KEYS) {
    const h = data[key];
    if (typeof h !== "string" || !h || !("pic" in data)) continue;
    const list = pictureIds(data[KEYS[key]]);
    if (list.length) seen.set(h, list); else seen.delete(h);
    const b = data[BODY_KEYS[key]];
    if (typeof b === "string" && b && b.length <= 64) bodies.set(h, b); else bodies.delete(h);
  }
  for (const k in data) if (data[k] && typeof data[k] === "object") noteWorn(data[k], depth + 1);
}

export function myCodename() {
  try { const s = readSessionCache(); return (s && s.user && s.user.handle && !speaksNot() && s.user.handle) || ""; } catch { return ""; }
}
/* What the person of this codename wears in their picture. */
export function wornBy(codename) {
  const h = String(codename || "");
  if (!h) return [];
  return h === myCodename() ? ownWorn() : seen.get(h) || [];
}

/* The body of the person of this codename, as the account service last
   gave it; "" for none, and for yourself, whose body is this browser's
   (social/my-picture.js). */
export const bodyBy = (codename) => bodies.get(String(codename || "")) || "";
