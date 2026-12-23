/* Which profile speaks for the account (December 22, 2026).

   A browser can hold several profiles, one for each person who types
   there or one for each keyboard, and one account signed in. Each profile
   chooses whether it speaks for the account. One that does counts for it:
   its picture, rank and points are the account's, its runs post, and its
   coins go to the account. One that does not sends nothing that others
   see and nothing that counts. It still syncs, if its own sync switch is
   on, and keeps its own bests. The switches are on You, Account, and
   show with two profiles or more (pages/account-panel.js).

   The choice is a preference of the profile (`speaks`), so it goes where
   the profile goes: "yes" or "no" as the person said it, "auto-yes" or
   "auto-no" as the site settled it for them (social/speaks-settle.js).
   A profile that is the only one here says nothing and speaks.

   Everything that writes to the account service passes net/api.js, which
   asks here (mayGo) for each route that is the profile's
   (net/profile-routes.js). While the choice is not settled, what a run
   earns or posts is kept in this browser and sent once it is (HELD_KEY).

   Small on purpose: net/api.js is on every page with somebody signed in. */

import { getProfiles, getActiveId } from "../profiles.js";
import { readSessionCache } from "../util/session-cache.js";
import { KEY_ACTIVE, KEY_PUBLIC } from "../storage.js";

export const SPEAKS_EVENT = "gt:speaks";
export const HELD_KEY = "tt:held-for-account";
export const SPEAKS_HREF = "/you/account/#speaks";
const HELD_MAX = 200;

const choiceOf = (p) => { const v = p && p.preferences && p.preferences.speaks; return /^(auto-)?(yes|no)$/.test(v) ? v : ""; };
const saysYes = (p) => /yes$/.test(choiceOf(p));
/* A profile that is in another person's account on this browser. */
const elsewhere = (p, uid) => !!(p && p.sync && p.sync.mode === "account" && p.sync.account && p.sync.account !== uid);
/* A profile kept on this device only, as one made by Not you? is. */
const keptHere = (p) => !!(p && p.sync && p.sync.mode === "local");
/* A Default nobody has typed in or named: it is no person's yet. */
const unused = (p) => !p.nameAt && !((p.lifetime && p.lifetime.sessions) || (Array.isArray(p.sessions) && p.sessions.length));

/* The profiles here that could speak for this account. */
export const candidates = (list, uid) => (list || []).filter((p) => p && p.id && !elsewhere(p, uid));

/* "yes", "no" or "waiting" (not settled yet) for one profile. `page` is
   the profile the public page is published from, when this browser knows
   it: that one already speaks, whatever else is waiting. */
export function stateOf(p, list, uid, page = null) {
  if (!uid) return "yes";
  if (!p || elsewhere(p, uid)) return "no";
  const mine = candidates(list, uid), c = choiceOf(p);
  if (c === "yes") return "yes";
  if (/no$/.test(c)) return "no";
  if (c === "auto-yes") {
    /* Two devices may each have settled on one before they met: the
       earlier stands, and every device reads it so. */
    const at = (x) => String((x.preferencesAt && x.preferencesAt.speaks) || "~") + x.id;
    return mine.some((x) => x.id !== p.id && choiceOf(x) === "auto-yes" && at(x) < at(p)) ? "no" : "yes";
  }
  const others = mine.filter((x) => x.id !== p.id);
  if (others.some(saysYes)) return "no";
  if (!others.some((x) => !choiceOf(x) && !unused(x))) return "yes";
  return page === p.id ? "yes" : "waiting";
}

/* What to write once everything is known, as { id: "auto-yes" | "auto-no" }
   for the profiles that have said nothing; null when there is nothing to
   settle. `page` is the public page's profile, or null; `opened` the one
   open when the person first signed in here, or null. A profile kept on
   this device only is chosen by neither its runs nor being open while
   there is another: with a class or a family on a shared computer, it is
   a pupil's or a member's, and somebody else may sign in from it. */
export function settled(list, uid, { page = null, opened = null } = {}) {
  const mine = candidates(list, uid);
  const open = mine.filter((p) => !choiceOf(p) && !unused(p));
  const spoken = mine.some(saysYes);
  if (!open.length || (!spoken && open.length < 2)) return null;
  let who = null;
  if (!spoken) {
    const runs = (p) => Number(p.lifetime && p.lifetime.sessions) || 0;
    const own = open.filter((p) => !keptHere(p)), from = own.length ? own : open;
    who = open.find((p) => p.id === page) || from.find((p) => p.id === opened)
      || [...from].sort((a, b) => runs(b) - runs(a) || (a.id < b.id ? -1 : 1))[0];
  }
  return Object.fromEntries(open.map((p) => [p.id, p === who ? "auto-yes" : "auto-no"]));
}

export const accountId = () => { const s = readSessionCache(); return (s && s.user && s.user.id) || null; };
/* The public page's profile, as this browser last heard (sync/publish.js). */
export function pageProfile(uid = accountId()) {
  try { const v = JSON.parse(localStorage.getItem(KEY_PUBLIC) || "null"); return v && v.account === uid && v.on ? v.profileId || null : null; } catch { return null; }
}
/* How the open profile, or the one named, stands now. The profiles can
   be a few megabytes and a page may ask for every picture it draws, so
   an answer is kept until something here is saved. */
let kept = new Map();
const forget = () => { kept = new Map(); };
if (typeof window !== "undefined" && window.addEventListener) for (const ev of ["gt:profiles-saved", "storage"]) window.addEventListener(ev, forget, true);
export function speaks(id = null) {
  const uid = accountId();
  if (!uid) return "yes";
  let open = "";
  try { open = localStorage.getItem(KEY_ACTIVE) || ""; } catch { /* storage closed */ }
  const page = pageProfile(uid), key = `${uid}|${id || open}|${page}`;
  if (kept.has(key)) return kept.get(key);
  const list = getProfiles(), want = id || getActiveId(list);
  const s = stateOf(list.find((p) => p && p.id === want) || list[0], list, uid, page);
  kept.set(key, s);
  return s;
}
export const speaksNot = (id) => speaks(id) === "no";
/* The profile that does speak, to offer it: { id, name }, or null. */
export function speaker() {
  const uid = accountId(), list = getProfiles();
  const p = uid && candidates(list, uid).find((x) => stateOf(x, list, uid, pageProfile(uid)) === "yes");
  return p ? { id: p.id, name: p.name || "Default" } : null;
}
export const openName = () => { const list = getProfiles(), id = getActiveId(); return ((list.find((p) => p && p.id === id) || list[0]) || {}).name || "Default"; };
export const notText = () => `${openName()} does not speak for your account.`;

/* ---- what waits ---- */
export function readHeld() {
  try { const v = JSON.parse(localStorage.getItem(HELD_KEY) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
export function writeHeld(list) {
  try { if (list.length) localStorage.setItem(HELD_KEY, JSON.stringify(list)); else localStorage.removeItem(HELD_KEY); return true; } catch { return false; }
}
export const hold = (method, path, body, profile) => {
  const list = readHeld();
  return list.length < HELD_MAX && writeHeld([...list, { u: accountId(), p: profile || getActiveId(), m: method, path, body: body || "" }]);
};
/* Resolves when the choice is settled, or after `ms`. */
export function untilSettled(ms, id) {
  if (speaks(id) !== "waiting") return Promise.resolve(speaks(id));
  return new Promise((done) => {
    const end = () => { clearTimeout(t); window.removeEventListener(SPEAKS_EVENT, end); done(speaks(id)); };
    const t = setTimeout(end, ms);
    window.addEventListener(SPEAKS_EVENT, end);
  });
}
