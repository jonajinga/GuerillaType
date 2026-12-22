/* The open profile's facts, for the totals from synced profiles (release
   61; engine/profile-totals.js says what they are, and
   workers/api/src/totals/people.ts what the service does with them).

   The service reads nothing of a synced profile for these, so this browser works the
   facts out and sends them: the profile's speed in each of its first
   five weeks, the achievements it holds, the books read to their end,
   and its five hardest letter pairs. No name, no date, nothing typed.
   The service keeps them only for a profile the account syncs.

   When. account.js loads this module only while somebody is signed in.
   After each sync cycle (gt:synced), the open profile's facts are sent
   when they differ from the ones this browser last sent for it, and no
   more than twice a day for one profile: the service works its answer
   out once a day. With Count my visits off, or Do Not Track or Global
   Privacy Control on, as for the anonymous end-of-run record
   (engine/site-totals.js, mayCount), nothing is sent, and the facts this
   browser sent before are deleted from the service. */

import { KEY_FACTS_SENT } from "../storage.js";
import { getActive } from "../profiles.js";
import { factsOf } from "../engine/profile-totals.js";
import { mayCount } from "../engine/site-totals.js";
import { readSessionCache } from "../util/session-cache.js";

const HALF_DAY = 12 * 3600 * 1000;
let user = null;
let timer = 0;
let busy = false;

function readSent(account) {
  try {
    const v = JSON.parse(localStorage.getItem(KEY_FACTS_SENT) || "null");
    return v && typeof v === "object" && v.account === account && v.sent && typeof v.sent === "object" ? v : { account, sent: {} };
  } catch { return { account, sent: {} }; }
}
function writeSent(v) {
  try {
    if (v && Object.keys(v.sent).length) localStorage.setItem(KEY_FACTS_SENT, JSON.stringify(v));
    else localStorage.removeItem(KEY_FACTS_SENT);
  } catch { /* a full disk costs a request next time, nothing more */ }
}

async function run() {
  timer = 0;
  if (!user || busy) return;
  /* The session is read again before anything is sent: another tab may
     have signed out, or signed somebody else in. */
  const s = readSessionCache();
  if (!s || !s.user || s.user.id !== user.id) return;
  busy = true;
  try {
    const api = await import("../net/api.js");
    const rec = readSent(user.id);
    if (!mayCount()) {
      for (const id of Object.keys(rec.sent)) {
        try { await api.deleteProfileFacts(id); delete rec.sent[id]; } catch { break; }
      }
      writeSent(rec);
      return;
    }
    const p = getActive();
    if (!p || !p.id) return;
    const json = JSON.stringify(factsOf(p));
    const was = rec.sent[p.id];
    if (was && (was.json === json || Date.now() - (Number(was.at) || 0) < HALF_DAY)) return;
    try {
      await api.putProfileFacts(p.id, JSON.parse(json));
      rec.sent[p.id] = { json, at: Date.now() };
      writeSent(rec);
    } catch {
      /* A profile kept on this device only (404), offline, or a service
         from before release 61: nothing to do until the next sync. */
    }
  } catch { /* the totals must never cost a page anything */ } finally {
    busy = false;
  }
}

function soon() {
  if (timer) clearTimeout(timer);
  timer = setTimeout(run, 2000);
}

export function startProfileFacts(u) {
  const first = !user;
  user = u && u.id ? u : null;
  if (!user) return;
  if (first) window.addEventListener("gt:synced", soon);
  soon();
}

export function stopProfileFacts() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener("gt:synced", soon);
}
