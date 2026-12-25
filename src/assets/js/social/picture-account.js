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
   while somebody is signed in, so a signed-out visitor sends nothing.

   The country flag shown beside the codename travels the same way
   (release flags; PUT /me/flag, workers/api/src/social/codename-flag.ts):
   the country flag worn, or none when nothing is worn or Show my flag
   beside my codename is off, sent when it differs from the last sent
   (KEY_FLAG_SENT). Wearing gear or turning the switch saves the profile,
   which is what wakes this. So does what the picture wears (PUT
   /me/worn, workers/api/src/social/worn.ts): the ids, or none while Show
   what I wear is off (KEY_WORN_SENT). And so does the body of the
   character (PUT /me/body, workers/api/src/social/body.ts), under the
   same switch (KEY_BODY_SENT). */

import { KEY_PICTURE_SENT, KEY_FLAG_SENT, KEY_WORN_SENT, KEY_BODY_SENT } from "../storage.js";
import { myBodyValue, BODY_EVENT } from "./my-picture.js";
import { childsPlace } from "../room.js";
import { myPicture, PICTURE_EVENT } from "./my-picture.js";
import { getActive } from "../profiles.js";
import { ownFlag } from "./name-flags.js";
import { ownWorn, showWornOn } from "./worn.js";
import { flagCode } from "../og/flags.js";
import { readSessionCache } from "../util/session-cache.js";
import { speaks, SPEAKS_EVENT } from "./speaks.js";

/* The plain body, which is sent as none (og/body-record.js DEFAULT_BODY). */
const PLAIN_BODY = "b1:oak:kkkkk:ink:-:-:ready";
let user = null;
let timer = 0;
let sending = false;
let again = false;

function lastSent(key = KEY_PICTURE_SENT) {
  try {
    const v = JSON.parse(localStorage.getItem(key) || "null");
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
  /* A profile that does not speak for the account leaves its picture as it is. */
  if (speaks() !== "yes") return;
  const pic = myPicture();
  const was = lastSent();
  /* The country flag beside the codename (release flags; social/name-
     flags.js): the one worn, or "" with none worn or the switch off. */
  let flag = "";
  try { flag = ownFlag(getActive()); } catch { flag = ""; }
  const wasFlag = lastSent(KEY_FLAG_SENT);
  const picDone = was && was.account === user.id && was.pic === pic;
  const flagDone = wasFlag && wasFlag.account === user.id && wasFlag.flag === flag;
  /* The country flag travels on its own, above. What is sent here is only
     a list of names: others see the things the account holds, which
     social/hand-over.js sees to by itself. */
  const worn = showWornOn() ? ownWorn().filter((id) => !flagCode(id)) : [];
  const wasWorn = lastSent(KEY_WORN_SENT);
  const wornDone = wasWorn && wasWorn.account === user.id && wasWorn.worn === worn.join(",");
  /* The body of the character (PUT /me/body, workers/api/src/social/
     body.ts): its value, or none for the plain body and while Show what I
     wear is off. A person who never chose one, on a browser that never
     sent one, sends nothing; and a child's place sends nothing, ever. */
  let body = "";
  try { body = showWornOn() ? myBodyValue() : ""; } catch { body = ""; }
  if (body === PLAIN_BODY) body = "";
  const wasBody = lastSent(KEY_BODY_SENT);
  const bodyDone = childsPlace() || (wasBody && wasBody.account === user.id ? wasBody.body === body : !body);
  if (picDone && flagDone && wornDone && bodyDone) return;
  sending = true;
  try {
    const api = await import("../net/api.js");
    if (!picDone) {
      await api.putMyPicture(pic);
      try { localStorage.setItem(KEY_PICTURE_SENT, JSON.stringify({ account: user.id, pic })); } catch { /* sent anyway */ }
    }
    if (!flagDone) {
      /* A refusal (a flag the account service does not see as yours) is
         an answer too: it is not asked again until the flag changes. */
      try { await api.putMyFlag(flag); } catch (e) { if (!(e && (e.status === 400 || e.status === 409))) throw e; }
      try { localStorage.setItem(KEY_FLAG_SENT, JSON.stringify({ account: user.id, flag })); } catch { /* sent anyway */ }
    }
    if (!wornDone) {
      try { await api.putMyWorn(worn); } catch (e) { if (!(e && e.status === 400)) throw e; }
      try { localStorage.setItem(KEY_WORN_SENT, JSON.stringify({ account: user.id, worn: worn.join(",") })); } catch { /* sent anyway */ }
    }
    if (!bodyDone) {
      /* A refusal is an answer too: it is not asked again until the body
         changes. A service from before it kept bodies has no such route;
         the next change, or the next page, tries again. */
      try { await api.putMyBody(body); } catch (e) { if (!(e && e.status === 400)) throw e; }
      try { localStorage.setItem(KEY_BODY_SENT, JSON.stringify({ account: user.id, body })); } catch { /* sent anyway */ }
    }
  } catch {
    /* Offline, or a service from before release 41b (or before release
       flags): the next change, or the next page, tries again. */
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
    window.addEventListener(BODY_EVENT, soon);
    window.addEventListener("gt:profiles-saved", soon);
    window.addEventListener("gt:synced", soon);
    window.addEventListener(SPEAKS_EVENT, soon);
  }
  soon();
}

export function stopPictureSync() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener(PICTURE_EVENT, soon);
  window.removeEventListener(BODY_EVENT, soon);
  window.removeEventListener("gt:profiles-saved", soon);
  window.removeEventListener("gt:synced", soon);
  window.removeEventListener(SPEAKS_EVENT, soon);
}
