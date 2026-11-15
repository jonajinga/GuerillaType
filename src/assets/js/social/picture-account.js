/* The account's picture (release 41b; plans/boards.md, "Accounts keep
   more, and fewer words about privacy").

   The account service keeps one picture id for the account (PUT
   /me/picture; workers/api/src/social/pictures.ts), so friends see your
   picture always, wherever a friend is shown, and not only while your
   public page is on. It is the open profile's picture
   (social/my-picture.js): one short id from the site's own drawings and
   pictures, never a file.

   When it is sent: after sign-in, and whenever it changes, by a choice
   on the picture page, another profile opened, or a sync that brought
   one from another device. Only when it differs from the one this
   browser last sent for this account (KEY_PICTURE_SENT), so an
   unchanged picture costs no request. account.js loads this module only
   while somebody is signed in, so a signed-out visitor sends nothing. */

import { KEY_PICTURE_SENT } from "../storage.js";
import { myPicture, PICTURE_EVENT } from "./my-picture.js";
import { readSessionCache } from "../util/session-cache.js";

let user = null;
let timer = 0;
let sending = false;
let again = false;

function lastSent() {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_PICTURE_SENT) || "null");
    return v && typeof v === "object" ? v : null;
  } catch { return null; }
}

async function send() {
  timer = 0;
  if (!user) return;
  if (sending) { again = true; return; }
  /* The session is read again before anything is sent: another tab may
     have signed out, or signed somebody else in. */
  const s = readSessionCache();
  if (!s || !s.user || s.user.id !== user.id) return;
  const pic = myPicture();
  const was = lastSent();
  if (was && was.account === user.id && was.pic === pic) return;
  sending = true;
  try {
    const { putMyPicture } = await import("../net/api.js");
    await putMyPicture(pic);
    try { localStorage.setItem(KEY_PICTURE_SENT, JSON.stringify({ account: user.id, pic })); } catch { /* sent anyway */ }
  } catch {
    /* Offline, or a service from before release 41b: the next change,
       or the next page, tries again. */
  } finally {
    sending = false;
    if (again) { again = false; soon(); }
  }
}

function soon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(send, 400);
}

export function startPictureSync(u) {
  const first = !user;
  user = u && u.id ? u : null;
  if (!user) return;
  if (first) {
    window.addEventListener(PICTURE_EVENT, soon);
    window.addEventListener("gt:profiles-saved", soon);
    window.addEventListener("gt:synced", soon);
  }
  soon();
}

export function stopPictureSync() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener(PICTURE_EVENT, soon);
  window.removeEventListener("gt:profiles-saved", soon);
  window.removeEventListener("gt:synced", soon);
}
