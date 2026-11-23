/* Your picture (release 38, plans/boards.md, A5 to A10).

   Kept in the open profile, as preferences.picture: one short id from
   lib/og/picture.js ("m:head:grin:teal", "bg:twilight"), or "" for none,
   which keeps the letter disc (A7). A preference syncs on its own, with
   a time per key (profiles.js stampChanges; sync/merge.js), so the
   picture chosen last on any device is the one every device shows. It
   is not a setting: Reset leaves it, and the settings file leaves it
   out (profiles.js KEEP_ON_RESET, LEAVE_OUT_OF_FILE).

   Signed in, the account keeps its id too (release 41b,
   social/picture-account.js), and friends see it always, wherever a
   friend is shown. Anyone else sees it only while your public profile is
   on: the public summary carries it (engine/public-summary.js), and
   turning the profile off deletes the summary. A run you share carries
   it in its link (share/share-handle.js), in both builds. Without
   accounts it is shown elsewhere only in a run you share. */

import { getActive, updateActive } from "../profiles.js";
import { parsePicture, ownerPictureId } from "../og/picture.js";
import { readSessionCache } from "../util/session-cache.js";

export const PICTURE_EVENT = "gt:picture";

/* The open profile's picture id, or "" for none. */
export function myPicture(profile) {
  const p = profile || getActive();
  const id = p && p.preferences && p.preferences.picture;
  return parsePicture(id) ? id : "";
}

/* Whether the account signed in here is the owner's (22 November 2026):
   the account service says so in /auth/me (workers/api/src/auth/routes.ts)
   for the account in OWNER_ACCOUNT alone. Its own pages then show the
   owner's picture, the beret (lib/og/picture.js, ownerSvg), which no
   other account can have. A browser that changed its own copy of this
   would show itself a beret, and nobody else: what others see comes
   from the account service. */
export function isOwnerSession() {
  const s = readSessionCache();
  return !!(s && s.user && s.user.owner === true);
}

/* The picture to draw for yourself: for the owner, the beret over the
   head the owner chose; else the one you chose. */
export function shownPicture(profile) {
  return isOwnerSession() ? ownerPictureId(myPicture(profile)) : myPicture(profile);
}

/* Save a picture id ("" for none). Returns whether it was saved. */
export function setMyPicture(id) {
  const next = parsePicture(id) ? id : "";
  if (next === myPicture()) return true;
  const saved = updateActive((p) => {
    p.preferences = { ...(p.preferences || {}), picture: next };
    return p;
  });
  if (saved) {
    try { window.dispatchEvent(new CustomEvent(PICTURE_EVENT, { detail: { id: next } })); } catch { /* no window */ }
  }
  return !!saved;
}

/* Call `fn` now and whenever the picture may have changed: a choice on
   the picture page, another profile opened, or a sync that brought one
   from another device. */
export function onMyPicture(fn) {
  const run = () => fn(myPicture());
  run();
  window.addEventListener(PICTURE_EVENT, run);
  window.addEventListener("gt:profiles-saved", run);
  window.addEventListener("gt:synced", run);
  window.addEventListener("storage", run);
}
