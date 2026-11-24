/* This browser and the Trading Post's ledger (workers/api/src/social/
   trading-post.ts; engine/trading-post.js). Builds with accounts only,
   signed in; nothing here runs without accounts, where the Depot, the
   Cache and wearing gear stay in the browser as before.

   - start(): the one import, the first time the account opens the
     Trading Post: this browser's count, as release 153 makes it
     (engine/depot.js ledgerOf): what depot.bought holds, the mission and
     campaign ids the ledger counts, and the supply drops. The service
     takes it once; afterwards it checks everything itself.
   - earn(): each later mission and drop, reported so the service can
     credit it (once each, at the table's reward).
   - fold(view): every finished trade the service lists comes into the
     profile's depot.trades (engine/depot.js), so the Cache, the Depot
     and your picture follow what moved, on every device, by sync.
   - The service's count of your coins is kept for this account in this
     browser (tt:trade-purse), so the Depot can show it and buy through
     the service once the ledger has started. */

import { getActive, updateActive } from "../profiles.js";
import { depotOf, ledgerOf, cleanTrade } from "../engine/depot.js";
import { readSessionCache } from "../util/session-cache.js";
import { OUTFIT_EVENT } from "./my-outfit.js";

const KEY = "tt:trade-purse";
const uid = () => { const s = readSessionCache(); return (s && s.user && s.user.id) || null; };

/* The service's coins for the signed-in account, as last seen, or null
   while it has not started (or nobody is signed in). */
export function keptPurse() {
  const id = uid();
  if (!id) return null;
  try {
    const v = JSON.parse(localStorage.getItem(KEY) || "null");
    return v && v.uid === id && Number.isInteger(v.coins) ? v : null;
  } catch { return null; }
}
export function keepPurse(coins) {
  const id = uid();
  if (!id || !Number.isInteger(coins)) return;
  try { localStorage.setItem(KEY, JSON.stringify({ uid: id, coins, at: new Date().toISOString() })); } catch { /* storage full or off */ }
}
export function forgetPurse() { try { localStorage.removeItem(KEY); } catch { /* storage off */ } }

/* What this browser counts, for the import and for each later credit. */
export function countHere(now = new Date()) {
  const p = getActive();
  if (!p) return { bought: {}, earned: [], drops: {} };
  const dep = depotOf(p);
  const l = ledgerOf(p, now);
  const bought = {};
  for (const [id, b] of Object.entries(dep.bought)) bought[id] = { at: b && typeof b.at === "string" ? b.at : "" };
  const drops = {};
  for (const d of l.drops) drops[d.day] = { n: d.coins };
  return { bought, earned: l.earned.map((e) => e.id), drops };
}

/* Each finished trade into the profile. Returns true when one was new. */
export function fold(view) {
  const list = (view && Array.isArray(view.trades)) ? view.trades : [];
  if (view && Number.isInteger(view.coins)) keepPurse(view.coins);
  const p = getActive();
  if (!p || !list.length) return false;
  const have = depotOf(p).trades;
  const fresh = list.map((t) => [t.id, cleanTrade(t.id, t)]).filter(([id, c]) => c && !have[id]);
  if (!fresh.length) return false;
  const saved = updateActive((q) => {
    const dep = depotOf(q);
    for (const [id, c] of fresh) dep.trades[id] = c;
    q.depot = dep;
    return q;
  });
  if (saved) { try { window.dispatchEvent(new CustomEvent(OUTFIT_EVENT)); } catch { /* no window */ } }
  return !!saved;
}

let api = null;
const loadApi = () => (api ||= import("../net/trade-api.js"));

/* Open the Trading Post: the import the first time, then this browser's
   new credits, then the view. Returns the view. */
export async function openTradingPost() {
  const m = await loadApi();
  let view = await m.getTrade();
  if (!view.started) view = await m.startTrade(countHere());
  const here = countHere();
  if (here.earned.length || Object.keys(here.drops).length) {
    const r = await m.earnTrade({ earned: here.earned, drops: here.drops }).catch(() => null);
    if (r && r.credited) view = await m.getTrade();
  }
  fold(view);
  return view;
}
