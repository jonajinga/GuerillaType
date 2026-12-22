/* The public profile publisher (M4).

   A public profile is published BY THIS BROWSER, on purpose. The server
   never reads sync blobs, so it cannot work a profile page out from
   what sync uploads; what it shows is exactly what this file sends to
   PUT /me/public, built by engine/public-summary.js, and nothing else.

   When it runs. For somebody who is signed in and has not turned "Show
   a public profile" off. It starts on (the owner, 23 November 2026:
   every feature starts on, including what shows a person to others), so
   account.js imports this module for every signed-in person except one
   this browser knows turned it off; a signed-out visitor downloads none
   of it and sends none of these requests.

   What it does:
     - startByDefault(user): for a person whose page has never been
       published and was never turned off, publish the open profile, as
       the switch would. The account service refuses it once the person
       has turned the page off, from any device (`auto`, and `off` in its
       answer), and this browser then remembers it is off.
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
   account, whether the switch is on, whether the person turned it off
   (`off`), the profile id, and the summary last sent. That is a hint so this module knows whether to run; the
   Account card asks the server (GET /me/public) whenever it is opened
   and corrects the hint, so a switch turned off on the phone is off on
   the laptop the next time either looks. Nothing here is written into
   a profile, so a profile's data, its export and its sync blob are
   exactly what they were. */

import { KEY_PUBLIC } from "../storage.js";
import { getProfiles, getActiveId } from "../profiles.js";
import { getMyPublic, putMyPublic, deleteMyPublic } from "../net/api.js";
import { buildSummary } from "../engine/public-summary.js";
import { withQuarters } from "../engine/quarters-public.js";
import { readSession } from "../auth/session.js";
import { HANDS_OVER_EARLY } from "../social/hand-over.js";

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
  return p ? withQuarters(buildSummary(p, now), p) : null;
}
/* The summary with the ribbons worn (engine/ribbons-held.js), which
   needs the achievement catalog, so it is loaded only here, when a
   summary is sent, and only while Show my achievements is on. Should it
   fail to load, the page goes without ribbons rather than not at all. */
async function summaryToSend(profileId, now = new Date()) {
  const s = summaryFor(profileId, now);
  if (!s || !s.show || !s.show.achievements) return s;
  try {
    const p = getProfiles().find((x) => x && x.id === profileId);
    const [{ withRibbons }, { ACHIEVEMENTS, shownTo }] = await Promise.all([import("../engine/ribbons-held.js"), import("../engine/achievements.js")]);
    return withRibbons(s, p, shownTo(ACHIEVEMENTS, p), now);
  } catch { return s; }
}

/* Send the summary when it has changed. Resolves to "sent", "same",
   "missing" (no such profile here), "off", or "failed". Never throws:
   it runs in the background, and a failure here must never be what a
   person typing on the practice page finds out about. */
/* Does this summary show anything bought in the Supply Depot? */
const showsBought = (s) => !!(s && (s.keyboard || (s.build && s.build.parts && s.build.parts.length) || (s.quarters && s.quarters.places && (s.quarters.places.keyboard || s.quarters.places.flag))));
/* Then the service is handed this browser's items first, once, so it can
   tell they are yours (social/trade-sync.js, handOver). Whatever comes of
   it, the page is published. */
async function handOverFor(summary, afterSync) {
  if (!HANDS_OVER_EARLY || !showsBought(summary)) return;
  try { await (await import("../social/trade-sync.js")).handOver({ afterSync }); } catch { /* the page goes out all the same */ }
}

let sending = null;
export async function publishIfChanged(user, { force = false, afterSync = false } = {}) {
  if (!user || !user.id) return "off";
  /* The session cache is re-read before anything is sent, as the sync
     engine does: another tab may have signed out, or signed somebody
     else in, and the cookie that would ride on this request is theirs. */
  const s = readSession();
  if (!s || !s.user || s.user.id !== user.id) return "off";
  const st = readPublic(user.id);
  if (!st || !st.on || !st.profileId) return "off";
  const summary = await summaryToSend(st.profileId);
  if (!summary) return "missing";
  const json = JSON.stringify(summary);
  await handOverFor(summary, afterSync);
  if (!force && json === st.sent) return "same";
  // One request at a time per tab; a second call waits for the first and
  // then compares against what it sent.
  if (sending) { await sending.catch(() => {}); return publishIfChanged(user, { force, afterSync }); }
  /* A republish is the browser's own (auto): the service refuses it once
     the person has turned the page off on another device, and this
     browser learns that it is off. */
  sending = putMyPublic(st.profileId, summary, { auto: true });
  try {
    const res = await sending;
    if (res && res.off) {
      writePublic({ account: user.id, on: false, off: true, profileId: null, sent: null, at: Date.now() });
      stopPublisher();
      return "off";
    }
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
  const summary = await summaryToSend(profileId);
  if (!summary) throw new Error("That profile is not in this browser.");
  const res = await putMyPublic(profileId, summary);
  writePublic({ account: user.id, on: true, profileId, sent: JSON.stringify(summary), at: Date.now() });
  startPublisher(user);
  return res;
}
export async function turnOff(user) {
  const res = await deleteMyPublic();
  writePublic({ account: user.id, on: false, off: true, profileId: null, sent: null, at: Date.now() });
  return res;
}

/* What the server said (GET /me/public), taken as the truth: on, off
   (turned off by the person), or neither (never published yet). */
export function adoptServerState(user, server) {
  const cur = readPublic(user.id);
  if (server && server.public) {
    const same = cur && cur.on && cur.profileId === server.profileId;
    writePublic({ account: user.id, on: true, profileId: server.profileId, sent: same ? cur.sent : null, at: Date.now() });
  } else {
    writePublic({ account: user.id, on: false, off: !!(server && server.off), profileId: null, sent: null, at: Date.now() });
  }
}

/* The page starts on. For a person whose page was never published and
   never turned off, publish the open profile now, as a press of the
   switch would, but as the browser's own publish, which the service
   refuses once the person has turned it off anywhere. Resolves to the
   server's state ({ public, off, profileId? }), or null when it could
   not be told; never throws. */
let starting = null;
export function startByDefault(user, server = null) {
  /* One at a time: the Account card and the publisher on the same page
     may both ask, and the page must be published once. */
  if (!starting) starting = startOnce(user, server).finally(() => { starting = null; });
  return starting;
}
async function startOnce(user, server) {
  if (!user || !user.id) return null;
  try {
    const st = server || await getMyPublic();
    /* An account service from before 23 November 2026 answers without
       `off`, and cannot keep a person's turn-off from another device:
       nothing is published by default until it can. */
    if (!st || st.public || st.off || typeof st.off !== "boolean") { if (st) adoptServerState(user, st); return st; }
    const profileId = getActiveId();
    const summary = profileId ? await summaryToSend(profileId) : null;
    if (!summary) return st;
    const s = readSession();
    if (!s || !s.user || s.user.id !== user.id) return null;
    const res = await putMyPublic(profileId, summary, { auto: true });
    if (res && res.off) {
      adoptServerState(user, { public: false, off: true });
      return { public: false, off: true };
    }
    writePublic({ account: user.id, on: true, profileId, sent: JSON.stringify(summary), at: Date.now() });
    return { public: true, handle: res && res.handle, profileId };
  } catch {
    return null;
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
  timer = setTimeout(() => { timer = null; if (current === who) publishIfChanged(who, { afterSync: true }); }, 1500);
}
export function startPublisher(user) {
  if (!user || !user.id) return;
  const first = !current;
  current = user;
  if (first && typeof window !== "undefined") window.addEventListener("gt:synced", onSynced);
  // Catch up once now: a run recorded while no page was open to publish
  // it (or before this module was loaded) is noticed here. A person this
  // browser has no word on yet gets the page that starts on.
  const st = readPublic(user.id);
  if (!st || (!st.on && !st.off)) startByDefault(user).then((r) => { if (r && r.public && current === user) publishIfChanged(user); });
  else publishIfChanged(user);
}
export function stopPublisher() {
  current = null;
  if (timer) { clearTimeout(timer); timer = null; }
  if (typeof window !== "undefined") window.removeEventListener("gt:synced", onSynced);
}
