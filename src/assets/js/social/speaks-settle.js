/* Settling which profile speaks for the account (social/speaks.js), for
   somebody who already has several and has not said.

   Once this browser has read the account (a sync with nothing failed) and
   asked the service which profile the public page is published from, that
   profile speaks and the others wait; with no page, the one open when the
   person first signed in here, or else the one with the most runs. It is
   written into the profiles, so it is settled once, for every device. If
   the account cannot be read, the page's profile goes on speaking and the
   others go on waiting.

   Then what was kept is sent, for the profiles that speak, and one notice
   says who speaks, with a switch for each of the others. It shows once
   for each person, never over a page where somebody types, and not on
   You, Account, where the switches themselves are.

   account.js loads this only while somebody is signed in. */

import { getProfiles, updateActive } from "../profiles.js";
import { KEY_ACTIVE } from "../storage.js";
import { SPEAKS_EVENT, accountId, candidates, pageProfile, readHeld, settled, speaks, stateOf, writeHeld } from "./speaks.js";

const OPENED_KEY = "tt:first-open";
let user = null, busy = false;

/* The choice for one profile, as the person says it. */
export function setSpeaks(id, on) {
  const ok = updateActive((p) => { p.preferences = { ...(p.preferences || {}), speaks: on ? "yes" : "no" }; return p; }, { id });
  tell();
  return !!ok;
}
function tell() { try { window.dispatchEvent(new CustomEvent(SPEAKS_EVENT)); } catch { /* no window */ } }

/* A new profile has just been made: `mine` says it is for the same person.
   Whoever spoke until now by being the only one goes on doing so. */
export function noteNew(id, mine) {
  const uid = accountId();
  if (uid) {
    const list = getProfiles().filter((p) => p.id !== id);
    for (const p of candidates(list, uid)) {
      if (stateOf(p, list, uid, pageProfile(uid)) === "yes" && !(p.preferences || {}).speaks) updateActive((q) => { q.preferences = { ...(q.preferences || {}), speaks: "yes" }; return q; }, { id: p.id });
    }
  }
  return setSpeaks(id, mine);
}

const opened = (uid) => { try { const v = JSON.parse(localStorage.getItem(OPENED_KEY) || "null"); return v && v.u === uid ? v.p : null; } catch { return null; } };

async function settle(clean) {
  if (!user || busy) return;
  const uid = user.id;
  if (accountId() !== uid || !clean) return;
  if (!settled(getProfiles(), uid)) return;
  busy = true;
  try {
    let page = null;
    try {
      const st = await (await import("../net/api.js")).getMyPublic();
      page = st && st.public ? st.profileId || null : null;
    } catch { return; /* asked again after the next sync */ }
    if (!user || user.id !== uid || accountId() !== uid) return;
    const say = settled(getProfiles(), uid, { page, opened: opened(uid) });
    if (!say) return;
    for (const [id, v] of Object.entries(say)) updateActive((p) => { p.preferences = { ...(p.preferences || {}), speaks: v }; return p; }, { id });
    try { localStorage.removeItem(OPENED_KEY); } catch { /* storage closed */ }
    tell();
  } finally { busy = false; }
}

/* What was kept while nothing was settled: sent for a profile that
   speaks, let go for one that does not. Offline, it stays. */
let sending = false;
async function sendHeld() {
  if (!user || sending || !readHeld().length) return;
  const uid = user.id;
  sending = true;
  try {
    const { apiFetch } = await import("../net/api.js");
    for (;;) {
      const mine = readHeld().filter((h) => h.u === uid && speaks(h.p) !== "waiting")[0];
      if (!mine || accountId() !== uid) return;
      if (speaks(mine.p) === "yes") {
        try { await apiFetch(mine.path, { method: mine.m, body: mine.body || undefined, quiet: true, settled: true }); } catch (e) {
          if (!e || e.offline || e.status >= 500 || e.status === 429 || e.status === 401) return;
        }
      }
      const key = JSON.stringify(mine), list = readHeld(), i = list.findIndex((h) => JSON.stringify(h) === key);
      if (i >= 0) list.splice(i, 1);
      if (!writeHeld(list)) return;
    }
  } finally { sending = false; }
}

/* The notice, once: a person who chose for every profile never sees it. */
let shown = false;
async function notice() {
  if (!user || shown || document.getElementById("tt-text") || document.getElementById("speaks") || document.querySelector("dialog[open]")) return;
  const uid = user.id, list = getProfiles(), mine = candidates(list, uid);
  const auto = mine.filter((p) => /^auto-/.test((p.preferences || {}).speaks || ""));
  if (mine.length < 2 || !auto.length || auto.every((p) => (p.preferences || {}).speaksTold)) return;
  shown = true;
  const m = await import("./speaks-notice.js");
  m.showNotice(() => { for (const p of auto) updateActive((q) => { q.preferences = { ...(q.preferences || {}), speaksTold: true }; return q; }, { id: p.id }); });
}

const onSynced = (e) => {
  const r = e && e.detail && e.detail.result;
  settle(!!r && !(r.failed || []).length).then(sendHeld).then(notice).catch(() => {});
};
const onSpeaks = () => { sendHeld().catch(() => {}); };

/* `fresh`: the person has just signed in here, so the open profile is
   remembered as theirs until the choice is settled. */
export function startSpeaks(u, { fresh = false } = {}) {
  const first = !user;
  user = u && u.id ? u : null;
  if (!user) return;
  if (fresh && !opened(user.id)) {
    try { localStorage.setItem(OPENED_KEY, JSON.stringify({ u: user.id, p: JSON.parse(localStorage.getItem(KEY_ACTIVE) || "null") })); } catch { /* storage closed */ }
  }
  if (first) { window.addEventListener("gt:synced", onSynced); window.addEventListener(SPEAKS_EVENT, onSpeaks); }
  import("./speaks-notice.js").then((m) => { if (speaks() === "no") m.mountLine(); }).catch(() => {});
}
export function stopSpeaks() {
  user = null;
  window.removeEventListener("gt:synced", onSynced);
  window.removeEventListener(SPEAKS_EVENT, onSpeaks);
}
