/* The gifts' routes of the account API (workers/api/src/social/gifts.ts).
   Every call goes through apiFetch in net/api.js, signed in only. */
import { apiFetch } from "./api.js";

const post = (path, body = {}) => apiFetch(path, { method: "POST", body: JSON.stringify(body) });
const one = (id, what, body) => post(`/gifts/${encodeURIComponent(id)}/${what}`, body);
/* GET /gifts/friends?item= -> { friends: [{ handle, pic, wished, why }] } */
export const giftFriends = (item) => apiFetch(`/gifts/friends?item=${encodeURIComponent(item)}`, { quiet: true });
/* POST /gifts { to, item, from, note, secret } -> the Trades view, with `given` */
export const giveGift = (body) => post("/gifts", body);
/* Each -> { gift } (open: with `trade`, the Trades view); name -> { given } */
export const openGift = (id) => one(id, "open");
export const guessGift = (id, handle) => one(id, "guess", { handle });
export const thankGift = (id) => one(id, "thanks");
export const nameGift = (id) => one(id, "name");
