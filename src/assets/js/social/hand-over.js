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
import { keptPurse, purseStale, countHere, openTradingPost, refreshFromService } from "./trade-sync.js";
import { uid } from "./purse-kept.js";
import { speaks } from "./speaks.js";


const WAIT_MS = 3000;

/* A sync that ended with nothing failed and no question open. */
const clean = (r) => !!r && !(r.failed || []).length && !(r.offers || []).length;

/* A profile of the account, and one already folded with its other copies. */
const isOf = (p, uid) => !!(p && p.sync && p.sync.mode === "account" && p.sync.account === uid);
const folded = (p, uid) => isOf(p, uid) && !p.sync.joining;

/* May this browser hand over now? `result` is what the sync that just
   ended says of itself (gt:synced, detail.result), `here` countHere().
   Only after a sync with nothing failed and no question open; only when
   the open profile is the account's, already folded with its other
   copies, and the only one of that account here that speaks for it
   (social/speaks.js); and only with something to count. */
export function mayStart({ result, profile, profiles, uid, here, says = () => true }) {
  if (!uid || !clean(result) || !folded(profile, uid) || !says(profile.id)) return false;
  const mine = (p) => isOf(p, uid) && says(p.id);
  if ((profiles || []).filter(mine).length !== 1) return false;
  return here.earned.length > 0 || Object.keys(here.drops).length > 0 || Object.keys(here.bought).length > 0;
}

let user = null;
let timer = 0;
let busy = false;

async function handOver(result) {
  if (!user || busy || !clean(result)) return;
  const id = user.id;
  /* Another tab may have signed somebody else in: whatever is counted
     here is this account's, and goes under no other. */
  const still = () => !!user && user.id === id && uid() === id;
  if (!still()) return;
  busy = true;
  try {
    /* Once the account keeps the coins, its count is asked for again now
       and then, so what was earned elsewhere, and what has come since,
       shows wherever the balance does. */
    const kept = keptPurse();
    if (kept) { if (purseStale(kept) && folded(getActive(), id)) await refreshFromService({ still }); return; }
    /* openTradingPost takes up a purse another device started, and
       starts one only when there is none. */
    if (mayStart({ result, profile: getActive(), profiles: getProfiles(), uid: id, here: countHere(), says: (pid) => speaks(pid) === "yes" })) await openTradingPost({ still });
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
