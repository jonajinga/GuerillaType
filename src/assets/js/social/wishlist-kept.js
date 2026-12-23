/* Your wishlist in this browser (engine/wishlist.js holds the rules):
   what is on it, putting a thing on or taking one off, its order, and
   sending the list to the account service while you are signed in, which
   shows it on your public page and tells you when a thing on it is listed
   in Trades (net/wishlist-api.js; workers/api/src/social/wishlist.ts).

   The list is a preference, kept with the profile, so it follows you
   between devices as a setting does. What is on it is never counted. */
import { getActive } from "../profiles.js";
import { MAX_WISHES, moveWish, wishable, wishesOf, withWish, withoutWish } from "../engine/wishlist.js";
import { writePreference } from "../util/pref-write.js";
import { uid } from "./purse-kept.js";

export { MAX_WISHES, wishable };
export const myWishes = () => { const p = getActive(); return p ? wishesOf(p) : []; };
export const wishes = (id) => myWishes().includes(id);
const accounts = () => !!document.querySelector('meta[name="gt-api"]');
/* The service's side is here only with accounts and signed in. */
export const signedIn = () => accounts() && !!uid();
const loadApi = () => import("../net/wishlist-api.js");

let sending = Promise.resolve();
/* Send the list as it is now, one request after another, so the last one
   sent is the last one kept. Resolves to the service's view, or null. */
export function send() {
  if (!signedIn()) return Promise.resolve(null);
  sending = sending.then(async () => (await loadApi()).putWishlist(myWishes())).catch(() => null);
  return sending;
}
function save(list) {
  if (!writePreference("wishlist", list, { quiet: true })) return false;
  window.dispatchEvent(new CustomEvent("gt:wishlist"));
  send();
  return true;
}
/* Put a thing on, or take it off. { ok, on, text }: `text` says why not. */
export function toggleWish(id) {
  const list = myWishes(), on = !list.includes(id);
  if (on && list.length >= MAX_WISHES) return { ok: false, on: false, text: `A wishlist holds ${MAX_WISHES} things. Remove one first.` };
  const ok = save(on ? withWish(list, id) : withoutWish(list, id));
  return { ok, on: ok ? on : !on, text: ok ? "" : "This browser could not save that. Try again." };
}
export const moveMine = (id, by) => save(moveWish(myWishes(), id, by));

/* Signed in, on the Wishlist page: the service's view, after the two are
   made the same. This browser's list is the one kept, but for a browser
   that has never had one, which takes the service's. */
export async function settleWithService() {
  if (!signedIn()) return null;
  const api = await loadApi(), v = await api.getWishlist();
  const p = getActive(), mine = myWishes(), theirs = v.items.map((x) => x.item);
  if (!p || (p.preferences && p.preferences.wishlist === undefined && theirs.length)) {
    if (p) { writePreference("wishlist", theirs, { quiet: true }); window.dispatchEvent(new CustomEvent("gt:wishlist")); }
    return v;
  }
  return mine.join() === theirs.join() ? v : (await send()) || v;
}

/* The button a sheet shows for it, or null for a thing that cannot be on
   a list, or is yours. The sheet itself answers the press
   (social/item-sheet.js, act "wish"). */
export const wishButton = (id) => {
  if (!wishable(id)) return null;
  const on = wishes(id);
  return { label: on ? "On wishlist" : "Add to wishlist", act: "wish", wish: id, on };
};
