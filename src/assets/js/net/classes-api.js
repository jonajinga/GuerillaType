/* The class routes of the account API, as functions
   (workers/api/src/social/classes.ts; release 75).

   Every call goes through apiFetch in net/api.js. A teacher's are signed
   in; a pupil's go without a cookie, since a pupil needs no account
   (S.3 A) and the service is not told who asks. Only pages and parts
   built with accounts import this.

   An account service from before release 75 answers 404 "No such
   endpoint." to all of these; the pages then say classes are not ready. */

import { apiFetch } from "./api.js";
import { WORDS } from "../social/classes.js";

const enc = encodeURIComponent;
const anon = { quiet: true, anonymous: true };

/* The teacher's. */
/* GET /classes -> { classes: [{ id, name, code, pupils, work, done }], max } */
export const getClasses = () => apiFetch("/classes", { quiet: true });
/* POST /classes { adult: true } -> { id, name, code } */
export const makeClass = () => apiFetch("/classes", { method: "POST", body: JSON.stringify({ adult: true }) });
/* GET /classes/:id -> { id, name, code, work, pupils: [{ id, name, summary }], max } */
export const getClass = (id) => apiFetch(`/classes/${enc(id)}`, { quiet: true });
/* POST /classes/:id/name { back? } -> { name }: `back` is a name it had. */
export const renameClass = (id, back) => apiFetch(`/classes/${enc(id)}/name`, { method: "POST", ...(back ? { body: JSON.stringify({ back }) } : {}) });
/* PUT /classes/:id/work { work } -> { work } */
export const setWork = (id, work) => apiFetch(`/classes/${enc(id)}/work`, { method: "PUT", body: JSON.stringify({ work }) });
/* DELETE /classes/:id/work -> { work: null } */
export const clearWork = (id) => apiFetch(`/classes/${enc(id)}/work`, { method: "DELETE" });
/* DELETE /classes/:id/pupils/:pupil -> { ok } */
export const removePupil = (id, pupil) => apiFetch(`/classes/${enc(id)}/pupils/${enc(pupil)}`, { method: "DELETE" });
/* DELETE /classes/:id -> { ok } */
export const closeClass = (id) => apiFetch(`/classes/${enc(id)}`, { method: "DELETE" });

/* The pupil's, with no account. `pieces` says that this page knows work
   named for its keys (social/class-pieces.js); a page from before it is
   given the stage instead. */
/* POST /classes/find { code } -> { name } */
export const findClass = (code) => apiFetch("/classes/find", { ...anon, method: "POST", body: JSON.stringify({ code }) });
/* POST /classes/join { code } -> { pupil, key, name, me, work } */
export const joinClass = (code) => apiFetch("/classes/join?pieces=1", { ...anon, method: "POST", body: JSON.stringify({ code }) });
/* PUT /pupils/me { pupil, key, summary? } -> { name, me, work } */
export const putPupil = (place, summary, keepalive = false) => apiFetch("/pupils/me?pieces=1", {
  ...anon, keepalive, method: "PUT", body: JSON.stringify(summary ? { pupil: place.pupil, key: place.key, summary } : { pupil: place.pupil, key: place.key }),
});
/* DELETE /pupils/me { pupil, key } -> null (204) */
export const leaveClass = (place) => apiFetch("/pupils/me", { ...anon, method: "DELETE", body: JSON.stringify({ pupil: place.pupil, key: place.key }) });

/* An account service from before release 75: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";
/* The class was closed, or the pupil taken out of it. */
export const gone = (err) => !!err && err.status === 404 && err.code === "gone";

/* An ApiError from these routes, as a sentence. */
export function classErrorText(err) {
  if (err && err.offline) return WORDS.offline;
  if (notReady(err)) return WORDS.notReady;
  switch (err && err.code) {
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again to see your classes.";
    case "no_class": return WORDS.noClass;
    case "gone": return WORDS.gone;
    case "not_found": return "That class is gone.";
    default: return (err && err.message) || "That did not work. Try again.";
  }
}
