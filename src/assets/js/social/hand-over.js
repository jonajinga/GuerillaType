/* The hand-over: a signed-in browser hands the gear and coins it counted
   to the account service by itself, soon after a sync, so the person need
   not open Trades first (the owner, December 22, 2026: "Yes they may do
   so automatically"). Until this release only opening Trades did it.

   The service takes it once for an account and never reads that history
   again, so it goes only when this browser holds all of it (mayStart),
   and is otherwise left for the person, who opens Trades with the
   profile they mean.

   account.js loads this only while somebody is signed in. RECORD_NEEDED
   (workers/api/src/social/holds.ts) waits four weeks from the day this
   went live: HANDS_OVER_SINCE, in hand-over-switch.js. */
import { getActive, getProfiles } from "../profiles.js";
import { HANDS_OVER_EARLY } from "./hand-over-switch.js";
import { keptPurse, countHere, openTradingPost } from "./trade-sync.js";


const WAIT_MS = 3000;

/* May this browser hand over now? `result` is what the sync that just
   ended says of itself (gt:synced, detail.result), `here` countHere().
   Only after a sync with nothing failed and no question open; only when
   the open profile is the account's, already folded with its other
   copies, and the only one of that account here; and only with something
   to count. */
export function mayStart({ result, profile, profiles, uid, here }) {
  if (!uid || !result || (result.failed || []).length || (result.offers || []).length) return false;
  const mine = (p) => !!(p && p.sync && p.sync.mode === "account" && p.sync.account === uid);
  if (!mine(profile) || profile.sync.joining) return false;
  if ((profiles || []).filter(mine).length !== 1) return false;
  return here.earned.length > 0 || Object.keys(here.drops).length > 0 || Object.keys(here.bought).length > 0;
}

let user = null;
let timer = 0;
let busy = false;

async function handOver(result) {
  if (!user || busy || keptPurse()) return;
  const uid = user.id;
  busy = true;
  try {
    /* openTradingPost takes up a purse another device started, and
       starts one only when there is none. */
    if (mayStart({ result, profile: getActive(), profiles: getProfiles(), uid, here: countHere() })) await openTradingPost();
  } catch { /* offline, or refused: the next sync tries again */ } finally { busy = false; }
}

function onSynced(ev) {
  const result = ev.detail && ev.detail.result;
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => { timer = 0; handOver(result); }, WAIT_MS);
}

export function startHandOver(u) {
  const first = !user;
  user = u && u.id ? u : null;
  if (user && first && HANDS_OVER_EARLY) window.addEventListener("gt:synced", onSynced);
}
export function stopHandOver() {
  user = null;
  if (timer) { clearTimeout(timer); timer = 0; }
  window.removeEventListener("gt:synced", onSynced);
}
