/* The gift exchange's routes of the account API (workers/api/src/social/
   exchanges.ts). Every call goes through apiFetch in net/api.js, signed in
   only. Each but the lists answers with the exchange as its asker may see
   it. */
import { apiFetch } from "./api.js";

const post = (path, body = {}) => apiFetch(path, { method: "POST", body: JSON.stringify(body) });
const at = (id, what = "") => `/exchanges/${encodeURIComponent(id)}${what}`;
export const getExchanges = () => apiFetch("/exchanges", { quiet: true });
export const getExchange = (id) => apiFetch(at(id), { quiet: true });
/* The friends who can be asked, and why one cannot be now. */
export const exchangeFriends = () => apiFetch("/gifts/friends", { quiet: true });
export const startExchange = (body) => post("/exchanges", body);
export const joinExchange = (id) => post(at(id, "/join"));
export const leaveExchange = (id) => post(at(id, "/leave"));
export const drawExchange = (id) => post(at(id, "/draw"));
export const givePresent = (id, body) => post(at(id, "/give"), body);
