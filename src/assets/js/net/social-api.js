/* The follow and block routes of the account API, as functions
   (workers/api/src/social/routes.ts; the contract is in the design under
   "Unit 1 as built").

   Same arrangement as net/lb-api.js: a file of its own, but every call
   goes through apiFetch in net/api.js, which is the one place that knows
   the API origin, the credentials and what a 401 means. Only the Account
   card imports this, and the card is only in builds with accounts and
   only asks while somebody is signed in, so a signed-out visitor never
   loads it and never sends any of these. */

import { keepMates } from "../foot/mates.js";
import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* GET /friends -> { following: [{ handle, mutual, public }], followers: [handle] }.
   `followers` are the people who follow you and whom you do not follow
   back (and have not blocked); the ones you follow back are in
   `following` with mutual: true. `quiet` because this is a read made
   when the card is drawn: a 401 here must not sign anybody out from a
   page that was only looking. */
export const getFriends = () => apiFetch("/friends", { quiet: true }).then(keepMates);

/* POST /friends/:handle -> { handle, mutual }. 404 for a handle that is
   not an account (or one either of you has blocked: the two look the
   same on purpose), 400 for your own, 409 too_many past 100. */
export const followHandle = (handle) => apiFetch(`/friends/${enc(handle)}`, { method: "POST" });

/* DELETE /friends/:handle -> { ok }. Idempotent. */
export const unfollowHandle = (handle) => apiFetch(`/friends/${enc(handle)}`, { method: "DELETE" });

/* GET /blocks -> { blocked: [handle] }. */
export const getBlocks = () => apiFetch("/blocks", { quiet: true });

/* POST /blocks/:handle -> { ok }. Ends any follow between you, both ways. */
export const blockHandle = (handle) => apiFetch(`/blocks/${enc(handle)}`, { method: "POST" });

/* DELETE /blocks/:handle -> { ok }. Does not restore the follows the
   block ended: following again is a separate, deliberate act. */
export const unblockHandle = (handle) => apiFetch(`/blocks/${enc(handle)}`, { method: "DELETE" });

/* Add friend, in plain sight (release 83; workers/api/src/social/
   friend-asks.ts). */

/* GET /friends/state?h=A,B -> { states: { A: "none" | "asked" | "asks_you" | "friends" } }.
   Your own handle, an unknown one and anyone blocked either way are
   left out. At most 100 at a time. `quiet`, as getFriends. */
export const getFriendStates = (handles) => apiFetch(`/friends/state?h=${handles.map(enc).join(",")}`, { quiet: true });

/* POST /friends/:handle/ask -> { handle, state }: Add friend, or Accept
   when they asked you. 404 for an unknown handle or a block either way,
   400 for your own, 409 too_many past 100, 429 daily_limit. */
export const askFriend = (handle) => apiFetch(`/friends/${enc(handle)}/ask`, { method: "POST" });

/* POST /friends/:handle/decline -> { ok }. Idempotent; they are not told. */
export const declineFriend = (handle) => apiFetch(`/friends/${enc(handle)}/decline`, { method: "POST" });

/* Finding friends (release 96; workers/api/src/social/invites.ts). */
export const getInvite = () => apiFetch("/friends/invite", { quiet: true });
export const makeInvite = () => apiFetch("/friends/invite", { method: "POST" });
export const cancelInvite = () => apiFetch("/friends/invite", { method: "DELETE" });
export const readInvite = (code) => apiFetch(`/friends/invite/${enc(code)}`, { quiet: true });
export const acceptInvite = (code) => apiFetch(`/friends/invite/${enc(code)}`, { method: "POST" });
export const getKnown = () => apiFetch("/friends/known", { quiet: true });
export const setKnown = (on) => apiFetch("/friends/known", { method: "PUT", body: JSON.stringify({ on: !!on }) });

/* Discover (release 203; workers/api/src/social/discover.ts).
   GET /friends/discover -> { on, people: [{ handle, pic, reason, ... }] }:
   at most 50, each with the reason the service has (friends, duel,
   camp, speed, reading). The switch, Show me in Discover, is on from
   the start: GET and PUT /friends/discover/pref -> { on }. */
export const getDiscover = () => apiFetch("/friends/discover", { quiet: true });
export const getDiscoverOn = () => apiFetch("/friends/discover/pref", { quiet: true });
export const setDiscoverOn = (on) => apiFetch("/friends/discover/pref", { method: "PUT", body: JSON.stringify({ on: !!on }) });
