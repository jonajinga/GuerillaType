/* The button that starts a gift, on a thing's card: signed in only, for a
   thing the Shop sells (engine/wishlist.js wishable: nothing earned,
   nothing of the room). The sheet answers the press (item-sheet.js, act
   "gift", with social/gift-sheet.js). */
import { signedIn, wishable } from "./wishlist-kept.js";
export const GIFT_EVENT = "gt:gift";
export const giftButton = (id, from) => (signedIn() && wishable(id) ? { label: from === "shop" ? "Buy for a friend" : "Give to a friend", act: "gift", icon: "gift", gift: { id, from } } : null);
