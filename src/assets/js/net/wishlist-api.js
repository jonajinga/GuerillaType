/* The wishlist's routes of the account API (workers/api/src/social/
   wishlist.ts). Every call goes through apiFetch in net/api.js; only a
   signed-in browser asks, but for the counts. */
import { apiFetch } from "./api.js";

const send = (path, method, body) => apiFetch(path, { method, body: JSON.stringify(body) });
/* Each -> { items: [{ item, tell }], shown } */
export const getWishlist = () => apiFetch("/wishlist", { quiet: true });
export const putWishlist = (items) => send("/wishlist", "PUT", { items });
export const tellOf = (item, on) => send("/wishlist/tell", "POST", { item, on });
export const showWishlist = (on) => send("/wishlist/shown", "POST", { on });
/* GET /wishlist/counts -> { counts: { item: n } }: how many people wish
   for a thing, from three up. Asked without credentials, once a page. */
let counts = null;
export const wishCounts = () => (counts ||= apiFetch("/wishlist/counts", { quiet: true, anonymous: true }).then((v) => (v && v.counts) || {}).catch(() => ({})));
