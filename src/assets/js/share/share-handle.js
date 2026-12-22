/* Who a shared run names, and the picture it carries.

   The owner's rule since release 41b (plans/boards.md, "Accounts keep
   more, and fewer words about privacy", 15 November 2026; it replaces
   the rule of 14 November, which named you only with your public page
   on and only for the profile that page shows):

     - Signed in, a run you share names you by default: its link carries
       your handle as `by`, the key a run opened by Watch on a public
       profile carries, and your picture beside it as `pic`, whatever
       your public page and whichever local profile typed the run.
     - Share without my name, a switch on the share sheet (41b.2), off
       until you turn it on and remembered in this browser
       (KEY_SHARE_UNNAMED), leaves the handle out. The run then carries
       your picture alone, as it does signed out.
     - Signed out, and in a build without accounts, a run carries your
       picture, the default one if you never chose, and no name.

   A picture is one short id from the site's own drawings and pictures
   (lib/og/picture.js), the open profile's (social/my-picture.js), never
   a file. Beside a handle it is part of the link's canonical query, so
   a short link keeps it; alone it rides in the query as well, which the
   share page reads, but the canonical query (lib/og/r-meta.js) keeps a
   picture only beside a handle, so a short link drops a picture that
   has no handle beside it.

   Read from what this browser already knows, never from the network at
   share time: the session cache (util/session-cache.js) holds the
   handle, and the profiles in localStorage hold the picture. A build
   without accounts has no `gt-api` meta tag, and names nobody there
   whatever is stored. */

import { KEY_ACTIVE, KEY_PROFILES, KEY_SHARE_UNNAMED } from "../storage.js";
import { readSessionCache } from "../util/session-cache.js";
import { ownShown } from "../engine/kept-rank.js";
import { defaultPicture } from "../util/default-picture.js";
import { speaksNot } from "../social/speaks.js";

/* The shape every generated handle has (lib/og/u-meta.js HANDLE_RE). */
export const HANDLE_RE = /^[A-Za-z0-9-]{3,64}$/;

const accounts = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');

/* The signed-in handle, whatever the switch says, or null. For the
   share sheet, which shows who a run names and offers the switch. */
export function signedInShareHandle() {
  try {
    if (!accounts()) return null;
    const s = readSessionCache();
    const user = s && s.user;
    /* A run typed in a profile that does not speak for the account names nobody. */
    if (speaksNot()) return null;
    return user && user.id && HANDLE_RE.test(String(user.handle || "")) ? user.handle : null;
  } catch {
    return null;
  }
}

/* Share without my name: on or off, as this browser remembers it. */
export function shareUnnamed() {
  try { return localStorage.getItem(KEY_SHARE_UNNAMED) === "1"; } catch { return false; }
}
export function setShareUnnamed(on) {
  try {
    if (on) localStorage.setItem(KEY_SHARE_UNNAMED, "1");
    else localStorage.removeItem(KEY_SHARE_UNNAMED);
  } catch { /* the switch still applies to this share */ }
}

/* The handle a run you share carries, or null. The argument, the run's
   profile, is no longer asked: since release 41b a run names you
   whichever profile typed it. Kept so a caller from before still works. */
export function shareHandle(_profileId) {
  if (shareUnnamed()) return null;
  return signedInShareHandle();
}

/* Your picture, the open profile's, or "" for none: the default one
   (util/default-picture.js) for a profile that never chose. The caller
   checks it against lib/og/picture.js before it goes in a link. */
/* The open profile, parsed once for as long as the stored text and the
   active id stay the same: a link is built for each row of Stats'
   history, and parsing a year of runs for each one took most of a
   second (release 395). The text is compared whole, so any change to
   it is read afresh. */
let openCache = { raw: null, act: null, p: null };
function openProfile() {
  const raw = localStorage.getItem(KEY_PROFILES) || "[]";
  const act = localStorage.getItem(KEY_ACTIVE) || "null";
  if (raw === openCache.raw && act === openCache.act) return openCache.p;
  const list = JSON.parse(raw);
  const id = JSON.parse(act);
  const p = Array.isArray(list) ? (list.find((x) => x && x.id === id) || list[0]) : null;
  openCache = { raw, act, p };
  return p;
}
export function sharePicture() {
  try {
    const p = openProfile();
    const pic = p && p.preferences && p.preferences.picture;
    if (typeof pic === "string") return pic;
    return p && p.id ? defaultPicture(p.id) : "";
  } catch {
    return "";
  }
}

/* Your rank's number (engine/rank.js), from the open profile's level
   on the track used most lately (engine/skill-summary.js, mainTrack), or
   null with no level yet. A run you share with your name carries it as
   `rk`, beside `by`, so its card writes "typed by Scout
   BrassKestrel482" (plans/guerrilla-theme.md, items 1 and 2). */
export function shareRank() {
  try {
    const p = openProfile();
    const s = p ? ownShown(p) : null;
    return s ? s.rank.n : null;
  } catch {
    return null;
  }
}

export default shareHandle;
