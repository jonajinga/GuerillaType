/* The handle a shared run carries, or null.

   The owner's rule (14 November 2026; nothing is public by default): a
   run you share names you only when you are signed in, your public
   profile is on, AND the run was typed in the local profile that page
   shows. A run from any other profile in this browser names nobody. Then its link carries your handle as `by`, the same
   key a run opened by Watch on a public profile carries, and the share
   page names you and links to /u/<handle>. Otherwise the link names
   nobody, exactly as before.

   Read from what this browser already knows, never from the network at
   share time:
     - the session cache (auth/session.js), which holds the handle;
     - the public-profile hint (KEY_PUBLIC, written by sync/publish.js
       when the switch is turned on or off, and corrected from GET
       /me/public each time the Account card or Your public page is
       opened). It must belong to the signed-in account, and its
       profileId is the local profile the public page is built from;
     - the run's profile: the caller's, or else the open one (KEY_ACTIVE,
       as profiles.js keeps it). An unknown profile names nobody.

   A build without accounts has no `gt-api` meta tag, and this answers
   null there whatever is stored. */

import { KEY_PUBLIC, KEY_ACTIVE, KEY_PROFILES } from "../storage.js";

/* The signed-in display profile, read straight from the key
   auth/session.js keeps (readSession there), so that a page which may
   name a run's sharer loads no account module in a build without
   accounts (check-account-card). Keep the two in step. */
const SESSION_KEY = "tt:session.v1";
function readSession() {
  try {
    const s = JSON.parse(localStorage.getItem(SESSION_KEY) || "null");
    return s && s.user ? s : null;
  } catch { return null; }
}

/* The shape every generated handle has (lib/og/u-meta.js HANDLE_RE). */
export const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

export function shareHandle(profileId) {
  try {
    if (typeof document === "undefined" || !document.querySelector('meta[name="gt-api"]')) return null;
    const s = readSession();
    const user = s && s.user;
    if (!user || !user.id || !HANDLE_RE.test(String(user.handle || ""))) return null;
    const hint = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
    if (!hint || hint.account !== user.id || hint.on !== true || !hint.profileId) return null;
    const runProfile = profileId || JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null");
    if (runProfile !== hint.profileId) return null;
    return user.handle;
  } catch {
    return null;
  }
}

/* The picture that goes with that handle (release 38): the one kept in
   the profile the public page shows, or "" for none. Asked only once
   shareHandle has named somebody, so it follows the same rule. */
export function sharePicture() {
  try {
    const hint = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
    const list = JSON.parse(localStorage.getItem(KEY_PROFILES) || "[]");
    const p = Array.isArray(list) && hint ? list.find((x) => x && x.id === hint.profileId) : null;
    const pic = p && p.preferences && p.preferences.picture;
    return typeof pic === "string" ? pic : "";
  } catch {
    return "";
  }
}

export default shareHandle;
