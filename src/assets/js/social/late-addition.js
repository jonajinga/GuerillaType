/* A profile that joins an account after its purse has started adds its
   own count, once (POST /trade/add; workers/api/src/social/
   trading-post.ts). Without it, the missions, supply drops and purchases
   of a device used signed out could never reach the purse, whose first
   count is taken once.

   A profile joins in one of two ways (sync/engine.js):
     - as a profile of its own: once a sync has finished cleanly and it
       is folded with its other copies, its count is sent under its id;
     - folded into the account's own profile, its copy then deleted
       (joinOffer): its count is taken in that moment, from the
       gt:profile-joined event, kept in this browser, and sent under the
       id it had.
   Every profile that speaks for the account (social/speaks.js) is sent,
   the one the purse started from too, since nothing says which that was: what the account was credited
   already pays nothing again, and what it holds is not charged again.

   One switch turns this on with the hand-over: HANDS_OVER_EARLY
   (hand-over-switch.js), which account.js reads before it fetches any of
   this. The owner approved both on December 22, 2026. Builds with
   accounts only, signed in. */

import { getProfiles } from "../profiles.js";
import { PROFILE_RE } from "../engine/trading-post.js";
import { countOf, fold, keptPurse } from "./trade-sync.js";
import { readSessionCache } from "../util/session-cache.js";
import { speaks } from "./speaks.js";

const signedInAs = () => { const s = readSessionCache(); return (s && s.user && s.user.id) || null; };
const KEY = "tt:trade-added.v1";
const read = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null") || {}; } catch { return {}; } };
const write = (v) => { try { localStorage.setItem(KEY, JSON.stringify(v)); return true; } catch { return false; } };
/* For one account: `done`, the ids sent; `wait`, counts kept to send. */
const of = (all, uid) => ({ done: [], wait: {}, ...((all && all[uid]) || {}) });
const isEmpty = (c) => !c || (!c.earned.length && !Object.keys(c.drops).length && !Object.keys(c.bought).length);

/* What to send now: [{ profile, count }], the counts kept first. */
export function lateNow({ result, profiles, uid, state, count = countOf, says = () => true }) {
  if (!uid || !result || (result.failed || []).length || (result.offers || []).length) return [];
  const st = of(state, uid), done = new Set(st.done);
  const out = Object.entries(st.wait).filter(([id]) => !done.has(id)).map(([profile, c]) => ({ profile, count: c }));
  for (const p of profiles || []) {
    if (!p || !p.sync || p.sync.mode !== "account" || p.sync.account !== uid || p.sync.joining) continue;
    if (done.has(p.id) || !PROFILE_RE.test(p.id) || !says(p.id)) continue;
    const c = count(p);
    if (!isEmpty(c)) out.push({ profile: p.id, count: c });
  }
  return out;
}

let user = null, timer = 0, busy = false;

async function send(result) {
  if (!user || busy || !keptPurse()) return;
  const uid = user.id;
  busy = true;
  try {
    const list = lateNow({ result, profiles: getProfiles(), uid, state: read(), says: (id) => speaks(id) === "yes" });
    if (!list.length) return;
    const { addTrade } = await import("../net/trade-api.js");
    for (const { profile, count } of list) {
      /* The session is read again before each is sent: another tab may
         have signed somebody else in, and the count would go to them. */
      if (!user || user.id !== uid || signedInAs() !== uid) return;
      let view;
      try { view = await addTrade({ profile, ...count }); } catch (e) {
        /* Refused, this one waits for the next sync and the others go on;
           with no answer at all, none would. */
        if (e && e.status >= 400 && e.status < 500 && e.status !== 401 && e.status !== 429) continue;
        throw e;
      }
      const all = read(), st = of(all, uid);
      delete st.wait[profile];
      write({ ...all, [uid]: { ...st, done: [...new Set([...st.done, profile])] } });
      /* And before the answer is kept, for the same reason. */
      if (signedInAs() === uid) fold(view);
    }
  } catch { /* offline, or a service from before this: the next sync tries again */ } finally { busy = false; }
}
const onSynced = (e) => {
  const result = e && e.detail && e.detail.result;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = 0; send(result); }, 3000);
};
/* A profile about to be folded into another and deleted. */
export function onJoined(e) {
  const p = e && e.detail && e.detail.profile;
  if (!user || !p || !PROFILE_RE.test(p.id)) return;
  const c = countOf(p);
  if (isEmpty(c)) return;
  const all = read(), st = of(all, user.id);
  st.wait[p.id] = c;
  write({ ...all, [user.id]: st });
}

export function startLateAddition(u) {
  const first = !user;
  user = u && u.id ? u : null;
  if (!user || !first) return;
  window.addEventListener("gt:synced", onSynced);
  window.addEventListener("gt:profile-joined", onJoined);
}
export function stopLateAddition() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener("gt:synced", onSynced);
  window.removeEventListener("gt:profile-joined", onJoined);
}
