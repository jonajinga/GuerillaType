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

   What you wear shows wherever this browser draws your own picture, and,
   with accounts, wherever anybody else sees it (social/worn.js). No
   picture id carries it, so a shared run's link names no gear. */

import { getActive, updateActive } from "../profiles.js";
import { wornWithDyes, dyeOf, dyeId, DYES, DYE_PARTS } from "../engine/dye.js";
import { cleanWorn, cleanKits, ownedIds, ledgerOf, bankInto, buy, toggleWorn, KITS_MAX, sellBack, sellable, withPurchase, depotOf, owns } from "../engine/depot.js";

export const OUTFIT_EVENT = "gt:outfit";
const announce = () => { try { window.dispatchEvent(new CustomEvent(OUTFIT_EVENT)); } catch { /* no window */ } };

/* What the open profile wears: only items it owns. */
export function myWorn(profile) {
  const p = profile || getActive();
  if (!p) return [];
  return cleanWorn(p.preferences && p.preferences.outfit, ownedIds(p));
}
/* A color on a part (og/dye.js): the bandana's, the cloth of a hat's, a
   scarf's. Each is one entry kept beside the things worn, in the same
   stored list, so that every place that already carries what you wear
   carries its colors. myWorn stays the things alone, for the pages that
   read each one as an item; myWornLook is the things and their colors,
   for a drawing of you. A color stays while it is free or you hold what
   gives it, and while its part is there to take it. */
const storedOutfit = (p) => (p && p.preferences && Array.isArray(p.preferences.outfit) ? p.preferences.outfit : []);
export function myWornLook(profile) {
  const p = profile || getActive();
  if (!p) return [];
  return wornWithDyes(storedOutfit(p), myWorn(p), ownedIds(p));
}
/* The things in `worn` (a try-on, say) with your colors on them. A list
   that names a color itself (a color being tried) stands as it is. */
export function withMyDyes(worn, profile) {
  const p = profile || getActive(), list = Array.isArray(worn) ? worn : [];
  return !p || list.some((id) => dyeOf(id)) ? list : wornWithDyes(storedOutfit(p), list, ownedIds(p));
}
/* The color each part has now: { band, head, neck }, each a color's id or "". */
export function myDyes(profile) {
  const out = Object.fromEntries(DYE_PARTS.map((part) => [part, ""]));
  for (const id of myWornLook(profile)) { const d = dyeOf(id); if (d) out[d.part] = d.color; }
  return out;
}
/* The colors as they are stored, and all of them set at once (a set that keeps a look, social/my-sets.js). */
export const storedDyes = (profile) => storedOutfit(profile || getActive()).filter((id) => dyeOf(id));
export function setDyes(list) {
  return savePrefs((p) => {
    const rest = storedOutfit(p).filter((id) => !dyeOf(id));
    return { outfit: wornWithDyes((Array.isArray(list) ? list : []).filter((id) => dyeOf(id)), cleanWorn(rest, ownedIds(p)), ownedIds(p)) };
  });
}
/* Give a part a color, or its own again with "". */
export function setDye(part, color) {
  if (!DYE_PARTS.includes(part) || (color && !DYES[color])) return false;
  return savePrefs((p) => {
    const rest = storedOutfit(p).filter((id) => { const d = dyeOf(id); return !d || d.part !== part; });
    const items = cleanWorn(rest, ownedIds(p));
    return { outfit: wornWithDyes(color ? [...rest, dyeId(part, color)] : rest, items, ownedIds(p)) };
  });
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

/* Show what I wear: whether others see your picture as you dressed it
   (social/worn.js, showWornOn). On unless turned off. */
export function setShowWorn(on) {
  return savePrefs(() => ({ showWorn: !!on }));
}

export function setWorn(list) {
  /* The colors chosen stay through a change of what is worn. */
  return savePrefs((p) => ({ outfit: wornWithDyes([...storedOutfit(p), ...(Array.isArray(list) ? list : [])], cleanWorn(list, ownedIds(p)), ownedIds(p)) }));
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
    if (owns(p, id)) return p;
    p.depot = withPurchase(depotOf(p), id, new Date(now).toISOString(), price);
    return p;
  });
  if (saved) announce();
  return !!saved;
}

/* The item off your picture and out of every kit (each kit keeps the
   rest), for a sale back or a trade. */
export function takeOffEverywhere(p, id) {
  const prefs = { ...(p.preferences || {}) };
  /* A color that this thing gave leaves every part it was on, that same
     moment: the color's own item, or the solid bandana of that color. */
  const gave = (x) => { const d = dyeOf(x); return !!d && !!DYES[d.color] && DYES[d.color].from === id; };
  if (Array.isArray(prefs.outfit)) prefs.outfit = prefs.outfit.filter((x) => x !== id && !gave(x));
  if (Array.isArray(prefs.kits)) prefs.kits = prefs.kits.map((k) => (k && Array.isArray(k.worn) ? { ...k, worn: k.worn.filter((x) => x !== id) } : k));
  p.preferences = prefs;
}

/* Sell an item back (the owner's answers B17 to B21): { ok, reason,
   coins, balance }. It leaves your Cache, your picture and your kits.
   Asking twice sells it once: the second ask finds it no longer yours. */
export function sellItem(id, now = new Date()) {
  let out = { ok: false, reason: "unknown" };
  const saved = updateActive((p) => {
    const r = sellBack(p, id, now);
    out = r;
    if (r.ok) { p.depot = r.profile.depot; takeOffEverywhere(p, id); }
    return p;
  });
  if (!saved && out.ok) return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, coins: out.coins, balance: out.balance, ready: out.ready };
}
/* What a sale back would give, without selling: sellable's answer. */
export const mySellable = (id, now = new Date()) => { const p = getActive(); return p ? sellable(p, id, now) : { ok: false, reason: "not-owned" }; };

/* Record a sale back the account service made (POST /trade/sell): the
   service moved the coins, so this browser's count only lets the item
   go, from your picture and your kits too. */
export function recordSold(id, coins, now = new Date()) {
  const saved = updateActive((p) => {
    const s = sellable(p, id, new Date(8.64e15));
    if (s.ok || s.reason === "cooldown") {
      const dep = depotOf(p);
      dep.sold[s.key || `t:svc:${id}`] = { item: id, at: new Date(now).toISOString(), ...(Number.isInteger(coins) ? { coins } : {}) };
      p.depot = dep;
    }
    takeOffEverywhere(p, id);
    return p;
  });
  if (saved) announce();
  return !!saved;
}

/* Call `fn` now and whenever the outfit may have changed. With
   { signal }, the listeners go when it aborts (a panel taken away). */
export function onMyOutfit(fn, { signal } = {}) {
  fn();
  for (const ev of [OUTFIT_EVENT, "gt:picture", "gt:profiles-saved", "gt:synced", "storage"]) window.addEventListener(ev, fn, signal ? { signal } : undefined);
}
