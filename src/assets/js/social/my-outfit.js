/* What your picture wears, and your GuerillaCoin (plans/guerrilla-theme.md,
   items 5 and 6; engine/depot.js).

   Kept in the open profile, in both builds:
     preferences.outfit  the ids of the items worn, a list
     preferences.kits    saved outfits, [{ name, worn }]
     depot               what you bought, the missions seen done and the
                         supply drops (engine/depot.js)
   Preferences sync with a time per key, so the outfit chosen last on any
   device is the one every device shows; the depot record folds as a
   union (sync/merge.js). Like your picture, neither is a setting: Reset
   leaves them (profiles.js KEEP_ON_RESET).

   What you wear shows wherever this browser draws your own picture: the
   You button, the head of You, the picture page, the Cache. No picture id
   carries it in this release, so friends, a public page and a shared run
   see your picture without it (plans/boards.md says why). */

import { getActive, updateActive } from "../profiles.js";
import { cleanWorn, cleanKits, ownedIds, ledgerOf, bankInto, buy, toggleWorn, KITS_MAX } from "../engine/depot.js";

export const OUTFIT_EVENT = "gt:outfit";
const announce = () => { try { window.dispatchEvent(new CustomEvent(OUTFIT_EVENT)); } catch { /* no window */ } };

/* What the open profile wears: only items it owns. */
export function myWorn(profile) {
  const p = profile || getActive();
  if (!p) return [];
  return cleanWorn(p.preferences && p.preferences.outfit, ownedIds(p));
}
export function myKits(profile) {
  const p = profile || getActive();
  if (!p) return [];
  return cleanKits(p.preferences && p.preferences.kits, ownedIds(p));
}

function savePrefs(change) {
  const saved = updateActive((p) => {
    p.preferences = { ...(p.preferences || {}), ...change(p) };
    return p;
  });
  if (saved) announce();
  return !!saved;
}

/* Show my flag beside my codename (release flags; social/name-flags.js):
   on unless turned off, kept as preferences.codenameFlag (false when
   off) and synced with the other preferences. */
export const codenameFlagOn = (profile) => {
  const p = profile || getActive();
  return !(p && p.preferences && p.preferences.codenameFlag === false);
};
export function setCodenameFlag(on) {
  return savePrefs(() => ({ codenameFlag: !!on }));
}

export function setWorn(list) {
  return savePrefs((p) => ({ outfit: cleanWorn(list, ownedIds(p)) }));
}
/* Put an item on or take it off: { ok, worn, removed, full }. */
export function toggleItem(id) {
  const p = getActive();
  const r = toggleWorn(myWorn(p), id, ownedIds(p));
  if (r.full) return { ok: false, ...r };
  return { ok: setWorn(r.worn), ...r };
}
export function saveKit(name) {
  const p = getActive();
  const kits = myKits(p);
  const n = String(name || "").trim();
  if (!n) return false;
  const i = kits.findIndex((k) => k.name.toLowerCase() === n.toLowerCase());
  const kit = { name: n, worn: myWorn(p) };
  if (i >= 0) kits[i] = kit; else if (kits.length < KITS_MAX) kits.push(kit); else return false;
  return savePrefs(() => ({ kits }));
}
export function deleteKit(name) {
  const kits = myKits().filter((k) => k.name !== name);
  return savePrefs(() => ({ kits }));
}
export function wearKit(name) {
  const k = myKits().find((x) => x.name === name);
  return k ? setWorn(k.worn) : false;
}

/* The ledger of the open profile, with the missions seen done banked so
   the cap on runs never takes coins back. */
export function myLedger(now = new Date()) {
  const p = getActive();
  if (!p) return null;
  const banked = bankInto(p, now);
  if (banked) updateActive((q) => { q.depot = banked.depot; return q; });
  return ledgerOf(banked || p, now);
}

/* Buy an item: { ok, reason, balance }. Asking twice buys it once. */
export function buyItem(id, now = new Date()) {
  let out = { ok: false, reason: "unknown" };
  const saved = updateActive((p) => {
    const r = buy(p, id, now);
    out = r;
    if (r.ok && r.reason !== "owned") p.depot = r.profile.depot;
    return p;
  });
  if (!saved && out.ok && out.reason !== "owned") return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, balance: out.balance };
}

/* Record a purchase the account service made (the Trading Post's
   ledger, social/trade-sync.js): the service checked the coins, so this
   browser's count only keeps the item. */
export function recordBought(id, price, now = new Date()) {
  const saved = updateActive((p) => {
    const dep = { ...(p.depot || {}) };
    dep.bought = { ...(dep.bought || {}) };
    if (!dep.bought[id]) dep.bought[id] = { at: new Date(now).toISOString(), price };
    p.depot = dep;
    return p;
  });
  if (saved) announce();
  return !!saved;
}

/* Call `fn` now and whenever the outfit may have changed. */
export function onMyOutfit(fn) {
  fn();
  for (const ev of [OUTFIT_EVENT, "gt:picture", "gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, fn);
}
