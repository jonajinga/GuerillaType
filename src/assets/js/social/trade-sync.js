/* This browser and the Trading Post's ledger (workers/api/src/social/
   trading-post.ts; engine/trading-post.js). Builds with accounts only,
   signed in; nothing here runs without accounts, where the Depot, the
   Cache and wearing gear stay in the browser as before.

   - start(): the one import, the first time the account opens the
     Trading Post: this browser's count, as release 153 makes it
     (engine/depot.js ledgerOf): what depot.bought holds, the mission and
     campaign ids the ledger counts, and the supply drops. The service
     takes it once; afterwards it checks everything itself.
   - earn(): each later mission and drop, and every achievement the
     ledger counts (ach:<id>, release 206), reported so the service can
     credit it (once each, at the table's reward). Only the missions the
     service can still credit are sent (a period still running the day
     before the import), so the achievements, about 500 at most, always
     fit in the 2,000 ids it reads.
   - fold(view): every finished trade the service lists comes into the
     profile's depot.trades (engine/depot.js), so the Cache, the Depot
     and your picture follow what moved, on every device, by sync.
   - The service's count of your coins is kept for this account in this
     browser (social/purse-kept.js), so the Depot can show it and buy through
     the service once the ledger has started. */

import { dyeOf, DYES } from "../engine/dye.js";
import { getActive, updateActive } from "../profiles.js";
import { depotOf, ledgerOf, cleanTrade, itemById, priceOf, ownedIds, owns, purchasesOf, withPurchase, FIRST_RUN } from "../engine/depot.js";
import { priceOfKey, isSellableKey, sellPriceOfKey, heldKeys, withKey, purchasesQ, salesQ } from "../engine/quarters.js";
import { comingOf, periodEnd, sinceImport } from "../engine/trading-post.js";
import { comingLine, forgetPurse, keepPurse, keptPurse, uid } from "./purse-kept.js";
import { OUTFIT_EVENT, takeOffEverywhere } from "./my-outfit.js";

export { purseStale, PURSE_EVENT } from "./purse-kept.js";
export { keptPurse, keepPurse, forgetPurse, comingLine };

/* What this browser counts, for the import and for each later credit:
   `earned` holds the missions, campaigns and achievements (ach:<id>)
   the ledger counts, counted now and banked. */
export const countHere = (now = new Date()) => countOf(getActive(), now);
/* The same of any profile (late-addition.js). */
export function countOf(p, now = new Date()) {
  if (!p) return { bought: {}, earned: [], drops: {} };
  const dep = depotOf(p);
  const l = ledgerOf(p, now);
  /* Each item held from a purchase, at its latest purchase, and each sale
     back (release 196): the import counts what each sale lost, so selling
     back before the Trading Post opens never makes coins. */
  const held = new Set(ownedIds(p));
  const bought = {};
  for (const b of purchasesOf(dep)) if (held.has(b.id) && (!bought[b.id] || b.at > bought[b.id].at)) bought[b.id] = { at: b.at };
  /* Your quarters (release 302): every step, kind, style, thing and
     frame bought, the things and frames still held at their latest
     purchase, and each thing or frame sold back, so the import counts
     what each sale lost as it does for gear. */
  const heldQ = heldKeys(p);
  for (const k of Object.keys(dep.bought)) if (priceOfKey(k) && !isSellableKey(k)) bought[k] = { at: typeof dep.bought[k].at === "string" ? dep.bought[k].at : "" };
  for (const b of purchasesQ(p)) if (heldQ.has(b.id) && (!bought[b.id] || b.at > bought[b.id].at)) bought[b.id] = { at: b.at };
  const sold = [...l.sold.map((x) => ({ item: x.id, at: x.at })), ...salesQ(p).map((x) => ({ item: x.id, at: x.at }))];
  const drops = {};
  for (const d of l.drops) drops[d.day] = { n: d.coins };
  return { bought, sold, earned: l.earned.map((e) => e.id), drops };
}

/* What to report after the import: the missions whose period the
   service can still credit, then the first run finished and every
   achievement counted, which have no period. */
export function earnable(here, view) {
  const from = view && typeof view.importedAt === "string" ? sinceImport(view.importedAt) : "";
  const once = (id) => id === FIRST_RUN || id.startsWith("ach:");
  const ach = here.earned.filter(once);
  const missions = here.earned.filter((id) => !once(id) && (!from || periodEnd(id) >= from));
  return [...missions, ...ach];
}

/* What a trade took away and is still in the stored outfit or a kit:
   ids that went out in a trade and are not held now. The header, the You
   tab and the test read the outfit as stored, so a thing traded away
   leaves it, as a thing sold back does. An id this browser only does not
   know of yet is left alone: it may arrive with the next sync. */
function goneInTrades(p, dep) {
  const prefs = (p && p.preferences) || {};
  const stored = new Set([...(Array.isArray(prefs.outfit) ? prefs.outfit : []), ...(Array.isArray(prefs.kits) ? prefs.kits : []).flatMap((k) => (k && Array.isArray(k.worn) ? k.worn : []))]);
  /* A color on a part is stored as its entry; what gave it is what a trade takes (og/dye.js). */
  for (const x of [...stored]) { const d = dyeOf(x); if (d && DYES[d.color] && DYES[d.color].from) stored.add(DYES[d.color].from); }
  if (!stored.size) return [];
  const out = new Set(Object.entries(dep.trades).map(([id, t]) => cleanTrade(id, t)).filter(Boolean).flatMap((c) => c.out));
  const held = new Set(ownedIds({ ...p, depot: dep }));
  return [...stored].filter((id) => out.has(id) && !held.has(id));
}

/* Each finished trade, and each item the service sold this account,
   into the profile. A purchase made on another device is in the
   service's list at once, before that device's profile has synced, so
   it is taken from there. Returns true when one was new. */
export function fold(view) {
  const list = (view && Array.isArray(view.trades)) ? view.trades : [];
  const items = (view && Array.isArray(view.items)) ? view.items : [];
  /* Your quarters' purchases the service kept (plans/quarters.md, Q2b),
     each into depot.bought as the browser keeps them. */
  const quarters = (view && Array.isArray(view.quarters)) ? view.quarters : [];
  if (view && Number.isInteger(view.coins)) keepPurse(view.coins, {
    listed: [...items.filter((i) => i && i.listed).map((i) => i.id), ...(Array.isArray(view.things) ? view.things : []).filter((t) => t && t.listed).map((t) => t.key)],
    coming: comingOf(view),
  });
  const p = getActive();
  if (!p || (!list.length && !items.length && !quarters.length && !(view && Array.isArray(view.things) && view.things.length))) return false;
  const dep0 = depotOf(p);
  const fresh = list.map((t) => [t.id, cleanTrade(t.id, t)]).filter(([id, c]) => c && !dep0.trades[id]);
  const bought = items.filter((i) => i && i.how === "buy" && typeof i.id === "string" && itemById(i.id) && !owns(p, i.id));
  const builtHere = quarters.filter((k) => k && typeof k.key === "string" && priceOfKey(k.key) && !isSellableKey(k.key) && !dep0.bought[k.key]);
  /* A thing or frame bought through the service, here or on another
     device, that this browser does not hold: its purchase, as a gear
     purchase is (a later one after a sale back is its own record). */
  const things = (view && Array.isArray(view.things)) ? view.things : [];
  const heldQ = heldKeys(p);
  const boughtQ = things.filter((t) => t && t.how === "buy" && typeof t.key === "string" && isSellableKey(t.key) && !heldQ.has(t.key));
  if (!fresh.length && !bought.length && !builtHere.length && !boughtQ.length && !goneInTrades(p, dep0).length) return false;
  const saved = updateActive((q) => {
    const dep = depotOf(q);
    for (const [id, c] of fresh) dep.trades[id] = c;
    for (const i of bought) if (!owns({ ...q, depot: dep }, i.id)) withPurchase(dep, i.id, typeof i.gotAt === "string" ? i.gotAt : new Date().toISOString(), priceOf(itemById(i.id)));
    for (const t of boughtQ) if (!heldKeys({ ...q, depot: dep }).has(t.key)) withKey(dep, t.key, typeof t.gotAt === "string" ? t.gotAt : new Date().toISOString(), sellPriceOfKey(t.key));
    for (const k of builtHere) if (!dep.bought[k.key]) dep.bought[k.key] = { at: typeof k.at === "string" ? k.at : new Date().toISOString(), price: priceOfKey(k.key) };
    q.depot = dep;
    for (const id of goneInTrades(q, dep)) takeOffEverywhere(q, id);
    return q;
  });
  if (saved) { try { window.dispatchEvent(new CustomEvent(OUTFIT_EVENT)); } catch { /* no window */ } }
  return !!saved;
}

let api = null;
const loadApi = () => (api ||= import("../net/trade-api.js"));

/* The service's coins and items, asked for when the Depot or the Cache
   opens or comes back into view, so a purchase or a trade made on
   another device shows here at once. Signed in, once the ledger has
   started; otherwise nothing is asked and nothing changes. Returns the
   view, or null. */
export async function refreshFromService({ still = () => true } = {}) {
  if (!uid()) return null;
  try {
    const m = await loadApi();
    let view = await m.getTrade();
    if (!still()) return null;
    if (!view || !view.started) { forgetPurse(); return null; }
    /* This browser's new missions and drops, credited once each by the
       service, as opening the Trading Post does. */
    view = await reportHere(m, view, still);
    if (!still()) return null;
    fold(view);
    return view;
  } catch { return null; }
}

/* Who keeps this account's coins, settled before anything is bought or
   sold back (release 612b). Signed out, or before the first count, this
   browser does: { where: "here" }. Once the count is made the service
   does: { where: "service", purse }. Signed in with no answer yet kept
   here, the service is asked, and `waiting` (optional) is called first,
   so the page can say so; when it cannot answer, { where: "unknown",
   text }, and nothing should be bought, since this browser alone would
   record what the service never sold. */
export async function whereCoinsAre(waiting) {
  if (!uid()) return { where: "here" };
  const kept = keptPurse();
  if (kept) return { where: "service", purse: kept };
  if (waiting) waiting(PURSE_WAIT);
  let m = null;
  try {
    m = await loadApi();
    const view = await m.getTrade();
    if (!view || !view.started) return { where: "here" };
    fold(view);
    return { where: "service", purse: keptPurse() || { coins: view.coins, coming: comingOf(view) } };
  } catch (e) {
    /* A service from before Trades keeps no coins. */
    if (e && e.status === 404) return { where: "here" };
    return { where: "unknown", text: m ? m.tradeErrorText(e) : "The service could not be reached. Check your connection and try again." };
  }
}
export const PURSE_WAIT = "Asking your account how many coins you have. One moment.";

/* This browser's new credits, reported once the ledger has started, and
   the view again when any was credited. The service credits at most 400
   new ids a call, so a first report of every achievement (the back pay)
   is sent again while it still credits, three times at most. */
async function reportHere(m, view, still) {
  const here = countHere();
  const earned = earnable(here, view);
  if (!earned.length && !Object.keys(here.drops).length) return view;
  let credited = false;
  for (let i = 0; i < 3; i++) {
    /* Each part goes only while the same account is signed in. */
    if (!still()) return view;
    const r = await m.earnTrade({ earned, drops: here.drops }).catch(() => null);
    if (!r || !r.credited) break;
    credited = true;
    if (earned.length <= 400) break;
  }
  return credited ? m.getTrade() : view;
}

/* A quarters purchase through the service, once it keeps this
   account's coins: { ok, reason, balance, text }. The service checks
   the price and the coins; the purchase comes into depot.bought from
   its answer, as a gear purchase does. */
export async function buyQuartersHere(key) {
  try {
    const m = await loadApi();
    try {
      const v = await m.buyQuartersTrade(key);
      fold(v);
      return { ok: true, reason: "", balance: v.coins };
    } catch (e) {
      return { ok: false, reason: e && e.code === "short" ? "short" : "service", text: m.tradeErrorText(e) };
    }
  } catch {
    return { ok: false, reason: "service", text: "The service could not be reached. Check your connection and try again." };
  }
}

/* Open the Trading Post: the import the first time, then this browser's
   new credits, then the view. Returns the view. `still` says whether the
   account it is for is still the one signed in, in any tab: it is asked
   after each answer, before anything more is sent or kept, and null is
   returned once it is not (social/hand-over.js). */
export async function openTradingPost({ still = () => true } = {}) {
  const m = await loadApi();
  let view = await m.getTrade();
  if (!still()) return null;
  if (!view.started) view = await m.startTrade(countHere());
  if (!still()) return null;
  view = await reportHere(m, view, still);
  if (!still()) return null;
  fold(view);
  return view;
}
