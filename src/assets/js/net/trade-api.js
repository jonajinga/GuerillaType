/* The Trading Post's routes of the account API, as functions
   (workers/api/src/social/trading-post.ts).

   Every call goes through apiFetch in net/api.js. Only the Trading Post
   page and the Depot's purchase import this, in builds with accounts and
   while somebody is signed in, but for getListed. Reads are `quiet`: a 401 from a page that
   was only looking must not sign anybody out.

   An account service from before the Trading Post answers 404 to all of
   these (notReady), and one whose database is not ready answers 503. */

import { apiFetch } from "./api.js";
import { loadPartnerKeyboards, noteRetiredKeyboards } from "./partner-keyboards.js";

const post = (path, body) => apiFetch(path, { method: "POST", body: JSON.stringify(body || {}) }).then(noteRetiredKeyboards);

/* GET /trade -> { started, coins, items, listings, mine, offersToMe, myOffers, trades, cap, offerCap, cooldownHours } */
/* The keyboards made with partners are read first (release 307), so what the view lists is known when it is folded in. */
export const getTrade = () => loadPartnerKeyboards().then(() => apiFetch("/trade", { quiet: true })).then(noteRetiredKeyboards);
/* GET /trade/listings -> { listings }: what a reader with no account may
   see, asked without credentials. */
export const getListed = () => loadPartnerKeyboards().then(() => apiFetch("/trade/listings", { quiet: true, anonymous: true }));
/* POST /trade/start { bought, earned, drops }: the one import, the first time. */
export const startTrade = (body) => post("/trade/start", body);
/* POST /trade/add { profile, bought, sold, earned, drops }: the count of a profile that joined later, once. */
export const addTrade = (body) => post("/trade/add", body);
/* POST /trade/earn { earned, drops } -> { coins, credited } */
export const earnTrade = (body) => post("/trade/earn", body);
/* POST /trade/buy { item }: a Depot purchase, checked by the service. */
export const buyTrade = (item) => post("/trade/buy", { item });
/* POST /trade/quarters { key }: a quarters purchase ("q:step-2",
   "q:<thing id>", "q:kind-<id>", "q:<style id>"), checked by the service. */
export const buyQuartersTrade = (key) => post("/trade/quarters", { key });
/* Sell an item back to the Depot (release 196): the view, with sold. */
export const sellTrade = (item) => post("/trade/sell", { item });
/* POST /trade/listings { item, want, audience } */
export const listItem = (item, want, audience) => post("/trade/listings", { item, want, audience });
/* POST /trade/listings/:id/price { want: { coins } } */
export const priceListing = (id, want) => post(`/trade/listings/${encodeURIComponent(id)}/price`, { want });
export const withdrawListing = (id) => post(`/trade/listings/${encodeURIComponent(id)}/withdraw`);
/* POST /trade/listings/:id/offer { give } -> the view, with `traded` or `offered` */
export const makeOffer = (id, give) => post(`/trade/listings/${encodeURIComponent(id)}/offer`, { give });
export const acceptOffer = (id) => post(`/trade/offers/${encodeURIComponent(id)}/accept`);
export const counterOffer = (id, ask) => post(`/trade/offers/${encodeURIComponent(id)}/counter`, { ask });
export const declineOffer = (id) => post(`/trade/offers/${encodeURIComponent(id)}/decline`);

/* An account service from before the Trading Post, or its tables not made yet. */
export const notReady = (err) => !!err && ((err.status === 404 && err.message === "No such endpoint.") || err.code === "not_ready");

/* An ApiError from these routes, as a sentence. */
export function tradeErrorText(err) {
  if (err && err.offline) return "The account service could not be reached. Check the connection and try again.";
  if (notReady(err)) return "Trades is not ready yet. Try again later.";
  if (err && err.code === "rate_limited") return "Too many requests just now. Wait a minute and try again.";
  if (err && err.code === "unauthenticated") return "You are signed out. Sign in again to trade.";
  /* The service's own refusals say what happened and what to do. */
  if (err && err.status >= 400 && err.status < 500 && err.message && err.message !== err.code) return err.message;
  return "That did not work. Try again.";
}
