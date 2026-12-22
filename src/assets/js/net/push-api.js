/* This device's notifications, as functions (release 78;
   workers/api/src/push/routes.ts). Every call goes through apiFetch in
   net/api.js. Only the build with accounts has a page that imports this,
   and only while somebody is signed in.

   An account service from before release 78 answers 404 "No such
   endpoint."; one without the key pair answers 503 push_not_ready. Both
   mean notifications are not ready, and the site offers nothing. */

import { apiFetch } from "./api.js";

/* GET /push/subscription -> { key, owner, device, defaults } */
export const getPush = () => apiFetch("/push/subscription", { quiet: true });
/* PUT /push/subscription { endpoint, keys, groups, quiet, tz, offset } -> { device } */
export const putPush = (body) => apiFetch("/push/subscription", { method: "PUT", body: JSON.stringify(body) });
/* DELETE /push/subscription -> { ok } */
export const deletePush = () => apiFetch("/push/subscription", { method: "DELETE" });

export const pushNotReady = (err) => !!err && ((err.status === 404 && err.message === "No such endpoint.") || err.code === "push_not_ready");
