/* Your quarters, kept in the open profile (engine/quarters.js), in both
   builds: the steps and things you bought in the depot record beside
   the gear, and where things stand in preferences.quarters. Without
   accounts that is all of it, on this device and backed up with the
   profile; with accounts both reach your other devices with the profile
   (sync/merge.js: the depot record as a union; where things stand
   place by place and step by step, each with its own time, mergeDeep,
   since release 248). Like your picture, neither is a setting: Reset leaves them
   (profiles.js KEEP_ON_RESET). */

import { getActive, updateActive } from "../profiles.js";
import { build, buyThing, setPlace, buyLook, setKind, setStyle, buyFrame, setArt, thingById, frameById, FREE_FRAME, PREFIX, chooseFirstPet, setPetLook } from "../engine/quarters.js";
import { myLedger } from "./my-outfit.js";
import { ownedIds, itemById, countryWorn } from "../engine/depot.js";

/* The keyboards the profile owns, from the Depot's own items: one
   purchase covers wearing it in the picture and placing it on the desk. */
export const myKeyboards = (p) => (p ? ownedIds(p).filter((id) => (itemById(id) || {}).slot === "keyboard") : []);

export const QUARTERS_EVENT = "gt:quarters";
const announce = () => { try { window.dispatchEvent(new CustomEvent(QUARTERS_EVENT)); } catch { /* no window */ } };

const balanceNow = () => (myLedger() || { balance: 0 }).balance;

/* Build the next step: { ok, reason, step, balance }. */
export function buildNext(now = new Date()) {
  const balance = balanceNow();
  let out = { ok: false, reason: "none" };
  const saved = updateActive((p) => {
    const r = build(p, balance, now);
    out = r;
    if (r.ok) p.depot = r.profile.depot;
    return p;
  });
  if (!saved && out.ok) return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, step: out.step, balance: out.balance };
}

/* Buy a thing: { ok, reason, balance, price }. Asking twice buys once. */
export function buyQuartersThing(id, now = new Date()) {
  const balance = balanceNow();
  let out = { ok: false, reason: "unknown" };
  const saved = updateActive((p) => {
    const r = buyThing(p, id, balance, now);
    out = r;
    if (r.ok && r.reason !== "owned") p.depot = r.profile.depot;
    return p;
  });
  if (!saved && out.ok && out.reason !== "owned") return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, balance: out.balance, price: out.price };
}

/* Put a thing in its place, or clear the place (id null). */
export function placeThing(place, id) {
  const p = getActive();
  if (!p) return false;
  const next = setPlace(p, place, id, myKeyboards(p), countryWorn(p));
  if (!next) return false;
  const saved = updateActive((q) => { q.preferences = { ...(q.preferences || {}), quarters: next }; return q; });
  if (saved) announce();
  return !!saved;
}

/* Keep where things stand inside (plans/world.md, phase 2): the layout the room's Arrange made, whole. The world's layout.js
   cleaned it against the catalog and what the profile owns before it came here. */
export function saveLayout(layout) {
  if (!layout || layout.v !== 1 || !Array.isArray(layout.things)) return false;
  const saved = updateActive((q) => {
    const prefs = q.preferences || {}, quarters = prefs.quarters && typeof prefs.quarters === "object" ? prefs.quarters : {};
    q.preferences = { ...prefs, quarters: { ...quarters, layout: { v: 1, kind: layout.kind, step: layout.step, things: layout.things.map((e) => ({ ...e })) } } };
    return q;
  });
  return !!saved;
}

/* Buy a kind of quarters or a style of a step ("kind-<id>" or the
   style's id): { ok, reason, balance, price }. Asking twice buys once. */
export function buyQuartersLook(key, now = new Date()) {
  const balance = balanceNow();
  let out = { ok: false, reason: "unknown" };
  const saved = updateActive((p) => {
    const r = buyLook(p, key, balance, now);
    out = r;
    if (r.ok && r.reason !== "owned") p.depot = r.profile.depot;
    return p;
  });
  if (!saved && out.ok && out.reason !== "owned") return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, balance: out.balance, price: out.price };
}
/* Live in a kind (decision 50: every step kept), or give a step of the
   field quarters a style (null: the look it came with). */
const savePrefsQ = (next) => {
  if (!next) return false;
  const saved = updateActive((q) => { q.preferences = { ...(q.preferences || {}), quarters: next }; return q; });
  if (saved) announce();
  return !!saved;
};
export const chooseKind = (id) => { const p = getActive(); return !!p && savePrefsQ(setKind(p, id)); };
export const chooseStyle = (step, id) => { const p = getActive(); return !!p && savePrefsQ(setStyle(p, step, id)); };

/* The Art place (release 253): buy a frame ({ ok, reason, balance,
   price }, asking twice buys once), or change the pieces, the frame or
   how often the art changes (`isPiece` from engine/quarters-art.js, so
   only the site's pictures are kept). */
export function buyQuartersFrame(id, now = new Date()) {
  const balance = balanceNow();
  let out = { ok: false, reason: "unknown" };
  const saved = updateActive((p) => {
    const r = buyFrame(p, id, balance, now);
    out = r;
    if (r.ok && r.reason !== "owned") p.depot = r.profile.depot;
    return p;
  });
  if (!saved && out.ok && out.reason !== "owned") return { ok: false, reason: "not-saved" };
  if (out.ok) announce();
  return { ok: out.ok, reason: out.reason, balance: out.balance, price: out.price };
}
/* The first pet, free, and its name (release 308, WQ9): kept in the
   preferences, never as a purchase. true when kept. */
export const chooseFirstPetNow = (animal, name) => { const p = getActive(); return !!p && savePrefsQ(chooseFirstPet(p, animal, name, myKeyboards(p), countryWorn(p))); };
/* Change a pet's name, coat, home, cloth or collar, each from the site's
   lists. true when kept. */
export const choosePetLook = (animal, patch) => { const p = getActive(); return !!p && savePrefsQ(setPetLook(p, animal, patch)); };

export const chooseArt = (patch, isPiece = null) => { const p = getActive(); return !!p && savePrefsQ(setArt(p, patch, isPiece)); };

/* A thing or frame sold back (release 302, WQ5) leaves the place it
   held: its place is cleared, or the Art place goes back to the plain
   wood frame. Only where it was; another thing's place is not touched.
   true when kept (or when nothing needed doing). */
export function clearPlacedKey(key) {
  const p = getActive();
  if (!p || typeof key !== "string" || !key.startsWith(PREFIX)) return false;
  const id = key.slice(PREFIX.length);
  const places = (p.preferences && p.preferences.quarters && p.preferences.quarters.places) || {};
  const t = thingById(id);
  if (t) return places[t.place] === id ? placeThing(t.place, null) : true;
  if (frameById(id)) return (places.art && places.art.frame) === id ? chooseArt({ frame: FREE_FRAME }) : true;
  return true;
}
