/* The family routes of the account API, as functions
   (workers/api/src/social/families.ts; release 70), on a class's
   pattern (net/classes-api.js).

   Every call goes through apiFetch in net/api.js. The maker's are signed
   in. Join goes signed in when there is a session, so a member 13 or
   older joins with their account (70.6 A), and without a cookie
   otherwise. A child's own routes go without a cookie, with the key
   their browser keeps. Only pages and parts built with accounts import
   this. An account service from before release 70 answers 404 "No such
   endpoint." to all of these; the pages then say families are not ready. */

import { apiFetch } from "./api.js";
import { WORDS } from "../social/families.js";

const enc = encodeURIComponent;
const anon = { quiet: true, anonymous: true };

/* The maker's, and an account member's list. */
/* GET /families -> { made: [{ id, name, members, goal, work }], joined: [{ id, name, me, goal, work }], max } */
export const getFamilies = () => apiFetch("/families?pieces=1", { quiet: true });
/* POST /families { adult: true } -> { id, name, code, until, goal } */
export const makeFamily = () => apiFetch("/families", { method: "POST", body: JSON.stringify({ adult: true }) });
/* GET /families/:id -> { id, name, code, until, goal, work, members: [{ id, name, summary, at }], max } */
export const getFamily = (id) => apiFetch(`/families/${enc(id)}`, { quiet: true });
/* POST /families/:id/code -> { code, until } */
export const newCode = (id) => apiFetch(`/families/${enc(id)}/code`, { method: "POST" });
/* PUT /families/:id/goal { goal } -> { goal } */
export const setGoal = (id, goal) => apiFetch(`/families/${enc(id)}/goal`, { method: "PUT", body: JSON.stringify({ goal }) });
/* PUT /families/:id/work { work } -> { work } */
export const setWork = (id, work) => apiFetch(`/families/${enc(id)}/work`, { method: "PUT", body: JSON.stringify({ work }) });
/* DELETE /families/:id/work -> { work: null } */
export const clearWork = (id) => apiFetch(`/families/${enc(id)}/work`, { method: "DELETE" });
/* DELETE /families/:id/members/:member -> { ok } */
export const removeMember = (id, member) => apiFetch(`/families/${enc(id)}/members/${enc(member)}`, { method: "DELETE" });
/* DELETE /families/:id -> { ok } */
export const closeFamily = (id) => apiFetch(`/families/${enc(id)}`, { method: "DELETE" });

/* A member's. */
/* POST /families/find { code } -> { name, goal } */
export const findFamily = (code) => apiFetch("/families/find", { ...anon, method: "POST", body: JSON.stringify({ code }) });
/* POST /families/join { code } -> { family, name, me, goal, work } (and { member, key } without an account) */
export const joinFamily = (code, signedIn) => apiFetch("/families/join?pieces=1", { ...(signedIn ? { quiet: true } : anon), method: "POST", body: JSON.stringify({ code }) });
/* PUT /families/:id/me { summary? } -> { family, name, me, goal, work }: with an account */
export const putMine = (id, summary, keepalive = false) => apiFetch(`/families/${enc(id)}/me?pieces=1`, { method: "PUT", quiet: true, keepalive, body: JSON.stringify(summary ? { summary } : {}) });
/* DELETE /families/:id/me -> { ok }: with an account */
export const leaveMine = (id) => apiFetch(`/families/${enc(id)}/me`, { method: "DELETE" });
/* PUT /family-members/me { member, key, summary? } -> the same: without an account */
export const putKeyed = (place, summary, keepalive = false) => apiFetch("/family-members/me?pieces=1", {
  ...anon, keepalive, method: "PUT", body: JSON.stringify(summary ? { member: place.member, key: place.key, summary } : { member: place.member, key: place.key }),
});
/* DELETE /family-members/me { member, key } -> null (204) */
export const leaveKeyed = (place) => apiFetch("/family-members/me", { ...anon, method: "DELETE", body: JSON.stringify({ member: place.member, key: place.key }) });

/* An account service from before release 70: it knows none of these. */
export const notReady = (err) => !!err && err.status === 404 && err.message === "No such endpoint.";
/* The family was closed, or the member taken out of it. */
export const gone = (err) => !!err && err.status === 404 && err.code === "gone";

/* An ApiError from these routes, as a sentence. */
export function familyErrorText(err) {
  if (err && err.offline) return WORDS.offline;
  if (notReady(err)) return WORDS.notReady;
  switch (err && err.code) {
    case "rate_limited": return "Too many requests just now. Wait a minute and try again.";
    case "unauthenticated": return "You are signed out. Sign in again to see your families.";
    case "no_family": return WORDS.noFamily;
    case "gone": return WORDS.gone;
    case "not_found": return "That family is gone.";
    default: return (err && err.message) || "That did not work. Try again.";
  }
}
