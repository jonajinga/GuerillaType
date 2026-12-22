/* The wishlist (the owner, December 22, 2026): the things a person would
   like, in their own order. One rule for the browser and the account
   service (workers/api/src/social/wishlist.ts).

   The list is kept with the profile, in preferences.wishlist, an array of
   item ids, so it follows its person between devices as a setting does.
   A thing leaves it once it is owned. Nothing earned can be on it, since
   it cannot be bought or given, and nothing of the room while the room is
   put away. */
import { itemById, ownedIds, priceOf } from "./depot.js";
import { tradable } from "./trading-post.js";
import { isQuartersId } from "../util/quarters-switch.js";

export const MAX_WISHES = 50;
/* A thing the Shop sells, in its season or out of it. */
export const wishable = (id) => typeof id === "string" && !isQuartersId(id) && !!itemById(id) && priceOf(itemById(id)) != null && tradable(id);
export const cleanWishes = (list) => [...new Set((Array.isArray(list) ? list : []).filter(wishable))].slice(0, MAX_WISHES);
/* A profile's list: what they would still like. */
export function wishesOf(p) {
  const own = new Set(ownedIds(p));
  return cleanWishes(p && p.preferences && p.preferences.wishlist).filter((id) => !own.has(id));
}
/* The list with a thing put on its end, taken off, or moved one place. */
export const withWish = (list, id) => (list.includes(id) || !wishable(id) || list.length >= MAX_WISHES ? list : [...list, id]);
export const withoutWish = (list, id) => list.filter((x) => x !== id);
export function moveWish(list, id, by) {
  const i = list.indexOf(id), j = i + by;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const out = [...list];
  [out[i], out[j]] = [out[j], out[i]];
  return out;
}
