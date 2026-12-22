/* The progress link routes of the account API, as functions
   (workers/api/src/progress/routes.ts; release 73).

   Every call goes through apiFetch in net/api.js, without a cookie: a
   progress link needs no account (73.2 A), and the service is not told
   who asks. Only the two pages built with accounts import this.

   An account service from before release 73 answers 404 to all of
   these; the pages then say progress links are not ready. */

import { apiFetch } from "./api.js";

const anon = { quiet: true, anonymous: true };
const path = (code) => "/progress/" + encodeURIComponent(code);

/* GET /progress -> { days } */
export const aboutLinks = () => apiFetch("/progress", anon);
/* POST /progress { snapshot } -> { code, token, taken, expires } */
export const makeLink = (snapshot) => apiFetch("/progress", { ...anon, method: "POST", body: JSON.stringify({ snapshot }) });
/* GET /progress/:code -> { snapshot, taken, expires } */
export const readLink = (code) => apiFetch(path(code), anon);
/* PUT /progress/:code { token, snapshot } -> { code, taken, expires } */
export const updateLink = (code, token, snapshot) => apiFetch(path(code), { ...anon, method: "PUT", body: JSON.stringify({ token, snapshot }) });
/* DELETE /progress/:code { token } -> null (204) */
export const withdrawLink = (code, token) => apiFetch(path(code), { ...anon, method: "DELETE", body: JSON.stringify({ token }) });

/* An account service from before release 73: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";
/* The link was withdrawn, ran out, or never was. */
export const ended = (err) => !!err && err.status === 404 && err.code === "gone";

/* An ApiError from these routes, as a sentence. */
export function progressErrorText(err) {
  if (err && err.offline) return "The service could not be reached. Check the connection and try again.";
  if (notReady(err)) return "Progress links are not ready yet. Try again later.";
  switch (err && err.code) {
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "gone": return "This link has ended. You can make a new one.";
    case "wrong_token": return "This browser does not hold the key to that link, so it cannot change it.";
    default: return "That did not work. Try again.";
  }
}
