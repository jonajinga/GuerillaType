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
/* POST /live/race/<code>/ask { to } -> { ok }: one inbox notice to a friend. */
export const askLiveRace = (code, to) => apiFetch(`/live/race/${enc(code)}/ask`, { method: "POST", body: JSON.stringify({ to }) });
/* GET /live/race/<code> -> { open, kind, state, seats, cap, here, watching } */
export const getLiveFacts = (code) => apiFetch(`/live/race/${enc(code)}`, { quiet: true, anonymous: true });
/* POST /live/race/<code>/run { log } -> { ok, wpm, acc, ms } */
export const sendLiveRun = (code, log) => apiFetch(`/live/race/${enc(code)}/run`, { method: "POST", quiet: true, body: JSON.stringify({ log }) });

/* The socket's address. */
export function liveSocketUrl(code) {
  const meta = document.querySelector('meta[name="gt-api"]');
  const base = ((meta && meta.getAttribute("content")) || "").replace(/\/$/, "").replace(/^http/, "ws");
  return `${base}/live/race/${enc(code)}`;
}

/* Why a call failed, in the site's words. */
export function liveErrorText(e) {
  if (e && e.code === "daily_limit") return e.message || "You have made all the live races a day allows. Try again tomorrow.";
  if (e && e.offline) return "The account service could not be reached. Check your connection, then try again.";
  return (e && e.message) || "That did not work. Try again.";
}
