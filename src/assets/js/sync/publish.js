/* The public profile publisher (M4).

   A public profile is published BY THIS BROWSER, on purpose. The server
   never reads sync blobs, so it cannot work a profile page out from
   what sync uploads; what it shows is exactly what this file sends to
   PUT /me/public, built by engine/public-summary.js, and nothing else.

   When it runs. Only for somebody who is signed in AND has turned "Show
   a public profile" on. account.js imports this module in that case and
   no other, so a signed-out visitor, and a signed-in one who never
   turned it on, download none of it and send none of these requests.

   What it does:
     - turnOn(user, profileId): publish the open profile now and remember
       that it is on (the Account card's switch).
     - turnOff(user): DELETE /me/public, and remember that it is off.
     - startPublisher(user): after every sync cycle (the engine's
       `gt:synced` event), build the summary again and send it if, and
       only if, it differs from the last one sent. A run typed on this
       device, or on another one and synced in, changes the summary;
       nothing else costs a request.

   Which profile. The one that was open when the switch was turned on,
   by id. A browser can hold several profiles, and a profile page that
   quietly swapped to whichever profile somebody opened last would be
   publishing something they did not choose. The Account card offers
   "Show this profile instead" when the open one is a different one.
   A browser that does not hold that profile (it was never synced here)
   publishes nothing; whichever device does hold it keeps it current.

   What it remembers, in localStorage (KEY_PUBLIC, storage.js): the
   account, whether the switch is on, the profile id, and the summary
   last sent. That is a hint so this module knows whether to run; the
   Account card asks the server (GET /me/public) whenever it is opened
   and corrects the hint, so a switch turned off on the phone is off on
   the laptop the next time either looks. Nothing here is written into
   a profile, so a profile's data, its export and its sync blob are
   exactly what they were. */

import { KEY_PUBLIC } from "../storage.js";
import { getProfiles } from "../profiles.js";
import { putMyPublic, deleteMyPublic } from "../net/api.js";
import { buildSummary } from "../engine/public-summary.js";
import { readSession } from "../auth/session.js";

export function readPublic(accountId) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null");
    return v && typeof v === "object" && v.account === accountId ? v : null;
  } catch { return null; }
}
export function writePublic(v) {
  try {
    if (v) localStorage.setItem(KEY_PUBLIC, JSON.stringify(v));
    else localStorage.removeItem(KEY_PUBLIC);
  } catch { /* a full disk costs the hint, not the profile page */ }
}

/* The summary for one profile id, or null when this browser does not
   hold that profile. */
export function summaryFor(profileId, now = new Date()) {
  const p = getProfiles().find((x) => x && x.id === profileId);
  return p ? buildSummary(p, now) : null;
}

/* Send the summary when it has changed. Resolves to "sent", "same",
   "missing" (no such profile here), "off", or "failed". Never throws:
   it runs in the background, and a failure here must never be what a
   person typing on the practice page finds out about. */
let sending = null;
export async function publishIfChanged(user, { force = false } = {}) {
  if (!user || !user.id) return "off";
  /* The session cache is re-read before anything is sent, as the sync
     engine does: another tab may have signed out, or signed somebody
     else in, and the cookie that would ride on this request is theirs. */
  const s = readSession();
  if (!s || !s.user || s.user.id !== user.id) return "off";
  const st = readPublic(user.id);
  if (!st || !st.on || !st.profileId) return "off";
  const summary = summaryFor(st.profileId);
  if (!summary) return "missing";
  const json = JSON.stringify(summary);
  if (!force && json === st.sent) return "same";
  // One request at a time per tab; a second call waits for the first and
  // then compares against what it sent.
  if (sending) { await sending.catch(() => {}); return publishIfChanged(user, { force }); }
  sending = putMyPublic(st.profileId, summary);
  try {
    await sending;
    const now = readPublic(user.id);
    // Turned off (or switched profile) while the request was out: the
    // newer decision stands and is not overwritten with this one.
    if (now && now.on && now.profileId === st.profileId) writePublic({ ...now, sent: json, at: Date.now() });
    return "sent";
  } catch {
    return "failed";
  } finally {
    sending = null;
  }
}

/* The switch. Both wait for the server and only then record the new
   state: a switch that says "on" while nothing was published, or "off"
   while the page is still up, would be the one lie this card cannot
   tell. They throw what the API threw, for the card to explain. */
export async function turnOn(user, profileId) {
  const summary = summaryFor(profileId);
  if (!summary) throw new Error("That profile is not in this browser.");
  const res = await putMyPublic(profileId, summary);
  writePublic({ account: user.id, on: true, profileId, sent: JSON.stringify(summary), at: Date.now() });
  startPublisher(user);
  return res;
}
export async function turnOff(user) {
  const res = await deleteMyPublic();
  writePublic({ account: user.id, on: false, profileId: null, sent: null, at: Date.now() });
  return res;
}

/* What the server said (GET /me/public), taken as the truth. */
export function adoptServerState(user, server) {
  const cur = readPublic(user.id);
  if (server && server.public) {
    const same = cur && cur.on && cur.profileId === server.profileId;
    writePublic({ account: user.id, on: true, profileId: server.profileId, sent: same ? cur.sent : null, at: Date.now() });
  } else {
    writePublic({ account: user.id, on: false, profileId: null, sent: null, at: Date.now() });
  }
}

/* Follow sync. A small delay after each cycle so several cycles in a row
   (a page load, then an upload) make one comparison, not three. */
let current = null;
let timer = null;
function onSynced() {
  if (!current) return;
  if (timer) clearTimeout(timer);
  const who = current;
  timer = setTimeout(() => { timer = null; if (current === who) publishIfChanged(who); }, 1500);
}
export function startPublisher(user) {
  if (!user || !user.id) return;
  const first = !current;
  current = user;
  if (first && typeof window !== "undefined") window.addEventListener("gt:synced", onSynced);
  // Catch up once now: a run recorded while no page was open to publish
  // it (or before this module was loaded) is noticed here.
  publishIfChanged(user);
}
export function stopPublisher() {
  current = null;
  if (timer) { clearTimeout(timer); timer = null; }
  if (typeof window !== "undefined") window.removeEventListener("gt:synced", onSynced);
}
