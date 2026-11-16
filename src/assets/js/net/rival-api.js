/* The rival routes of the account API, as functions
   (workers/api/src/social/rival.ts; release 60).

   Every call goes through apiFetch in net/api.js. Only parts that exist
   in builds with accounts import this, and only while somebody is
   signed in. Reads are `quiet`: a 401 from a page that was only looking
   must not sign anybody out.

   An account service from before release 60 answers 404 to all of
   these; the Rival page then says rivals are not ready, and the
   Compete page shows no rival row. */

import { apiFetch } from "./api.js";

/* GET /rival -> { on, rival: { handle, day, week, last, since } | null, mine: { week, last, runs } | null, min, ended } */
export const getRival = () => apiFetch("/rival", { quiet: true });
/* PUT /rival { on } -> the same */
export const setRival = (on) => apiFetch("/rival", { method: "PUT", body: JSON.stringify({ on: !!on }) });
/* DELETE /rival/pair -> the same: the pairing ends now, for both */
export const endRival = () => apiFetch("/rival/pair", { method: "DELETE" });
/* PUT /rival/day { day } -> { ok, kept }: this device typed on `day`, its own date */
export const putRivalDay = (day) => apiFetch("/rival/day", { method: "PUT", body: JSON.stringify({ day }), quiet: true });

/* An account service from before release 60: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";

/* An ApiError from these routes, as a sentence. */
export function rivalErrorText(err) {
  if (err && err.offline) return "The account service could not be reached. Check the connection and try again.";
  if (notReady(err)) return "Rivals are not ready yet. Try again later.";
  switch (err && err.code) {
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again to have a rival.";
    default: return "That did not work. Try again.";
  }
}
