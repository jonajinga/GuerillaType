/* The live races' routes of the account API (workers/api/src/live/
   routes.ts; plans/duels-and-live-races.md, B13), as functions, with the
   socket's address. Every request goes through apiFetch in net/api.js.
   Only the pages and parts that exist in builds with accounts import
   this. A service that answers 404 to any of them has live races off,
   and callers fall back to the recorded duel. */

import { apiFetch } from "./api.js";

const enc = encodeURIComponent;

/* GET /live/status -> { on: true }; 404 while live races are off. */
export const getLiveStatus = () => apiFetch("/live/status", { quiet: true });
/* POST /live/race { code, kind: "duel", seats: 2 } -> { code, kind, seats, board }:
   the room for an open duel's code. */
export const makeLiveRace = (code) => apiFetch("/live/race", { method: "POST", body: JSON.stringify({ code, kind: "duel", seats: 2 }) });
/* The same call for a group race (L4): up to eight seats, started by its maker. */
export const makeLiveGroup = (code) => apiFetch("/live/race", { method: "POST", body: JSON.stringify({ code, kind: "group", seats: 8 }) });
/* POST /live/race/<code>/ask { to } -> { ok }: one inbox notice to a friend. */
export const askLiveRace = (code, to) => apiFetch(`/live/race/${enc(code)}/ask`, { method: "POST", body: JSON.stringify({ to }) });
/* GET /live/race/<code> -> { open, kind, state, seats, cap, here, watching } */
export const getLiveFacts = (code) => apiFetch(`/live/race/${enc(code)}`, { quiet: true, anonymous: true });
/* POST /live/race/<code>/run { log, g? } -> { ok, wpm, acc, ms }; `g` is a
   guest's token (L3), for a signed-out visit. */
export const sendLiveRun = (code, log, g) => apiFetch(`/live/race/${enc(code)}/run`, { method: "POST", quiet: true, body: JSON.stringify(g ? { log, g } : { log }) });
/* POST /live/guest { code } -> { token, handle, expiresAt } (L3): a codename
   the service makes for a signed-out visit, and a token good for two hours
   for that room. 404 when the room is not open; 429 daily_limit past the
   day's joins for a signed-out browser. */
export const joinLiveAsGuest = (code) => apiFetch("/live/guest", { method: "POST", quiet: true, anonymous: true, body: JSON.stringify({ code }) });

/* The socket's address; a guest's token rides on it. */
export function liveSocketUrl(code, guestToken) {
  const meta = document.querySelector('meta[name="gt-api"]');
  const base = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws");
  return `${base}/live/race/${enc(code)}${guestToken ? `?g=${enc(guestToken)}` : ""}`;
}

/* Why a call failed, in the site's words. */
export function liveErrorText(e) {
  if (e && e.code === "daily_limit") return e.message || "You have made all the live races a day allows. Try again tomorrow.";
  if (e && e.offline) return "The account service could not be reached. Check your connection, then try again.";
  return (e && e.message) || "That did not work. Try again.";
}
