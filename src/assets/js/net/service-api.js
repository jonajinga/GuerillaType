/* Service's routes of the account API (release 311; workers/api/src/lb/
   service.ts; engine/service.js says what a point is).

   POST /service/run { ms, acc, keys, even, at } -> { ok, points, week }
     one run's (or one piece of a long run's) active time, accuracy,
     keystrokes, whether its timing came evenly, and when it ended. The
     service works the points out again and checks what it can (the
     time fits the time that passed, the speed is a person's), then adds
     them to the board. Sent with the session, so the points are this
     account's; nothing typed, no text, no speed.
   GET /service?window=week|last|all -> the board (lb/service.ts).

   Every call goes through net/api.js. Nothing here is loaded in a build
   without accounts, and nothing is sent signed out: the points then stay
   in the browser (profile.service), where Stats shows them.

   A post that cannot be sent (offline, the service down) waits in this
   browser, a few at most, and goes with the next one, oldest first, so a
   run typed on a train still counts. The service takes each once and in
   order (its clock), so one sent twice adds nothing. */

import { apiFetch, apiConfigured } from "./api.js";

const OUTBOX = "gt:service-outbox";
const OUTBOX_MAX = 24;

function readOutbox() {
  try { const v = JSON.parse(localStorage.getItem(OUTBOX) || "[]"); return Array.isArray(v) ? v : []; } catch { return []; }
}
function writeOutbox(list) {
  try {
    if (list.length) localStorage.setItem(OUTBOX, JSON.stringify(list.slice(-OUTBOX_MAX)));
    else localStorage.removeItem(OUTBOX);
  } catch {}
}

async function signedIn() {
  try {
    const account = await import("../account.js");
    if (account.getAccount()) return true;
    const st = await account.bootAccount();
    return !!(st && st.state === "signed-in");
  } catch { return false; }
}

const send = (body, more) => apiFetch("/service/run", { method: "POST", quiet: true, keepalive: true, body: JSON.stringify(body), ...more });

/* Post one run's points, and any that waited. `profile` is the one the
   run was typed in: only a profile that speaks for the account posts
   (social/speaks.js), and what waited here has passed that already.
   Never throws; resolves to the service's answer for this run, or null. */
let chain = Promise.resolve(null);
export function postService(body, profile) {
  if (!apiConfigured()) return Promise.resolve(null);
  chain = chain.then(async () => {
    if (!(await signedIn())) return null;
    const list = [...readOutbox(), body];
    let answer = null;
    while (list.length) {
      const next = list[0];
      try {
        const res = await send(next, next === body ? { profile } : { settled: true });
        if (next === body) answer = res;
        list.shift();
      } catch (err) {
        /* Offline or the service down: keep it for the next run. Any
           other refusal (a post the service will never take) is let go. */
        if (err && (err.offline || err.status >= 500 || err.status === 429)) break;
        list.shift();
      }
    }
    writeOutbox(list);
    return answer;
  }).catch(() => null);
  return chain;
}

/* GET /service?window= -> { board, window, period, entries: [{ rank,
   handle, points, ms, public, pic }], total, now, resetsAt, me?, next? }.
   Public; signed out it goes without a cookie. */
export const getServiceBoard = (win, { anonymous } = {}) =>
  apiFetch(`/service?window=${encodeURIComponent(win || "week")}`, { quiet: true, ...(anonymous ? { anonymous: true } : {}) });
