/* The time by the account service's clock (release 245).

   Every change that travels by sync carries the time it was made, and
   the copy changed last wins (sync/merge.js). A device whose clock is a
   day fast would win every such choice for a day, and a "clear the list"
   made on it would drop what the other devices did in that day; a slow
   clock would lose to everything. So each answer from the account
   service is read for the time on its Date header (net/api.js), and the
   difference is kept here, in this browser. Stamps are made with
   nowIso() below, the device's own time corrected by it.

   A difference under a minute is taken as none: the header is to the
   second, a request takes a moment, and a stamp moved by a few seconds
   changes nothing a person would see. Signed out, nothing is ever
   learned and the device's own clock is used, as before. */

const KEY = "tt:clock-offset";
const NOISE_MS = 60 * 1000;
let offset = null;

function stored() {
  if (offset !== null) return offset;
  try { const v = Number(localStorage.getItem(KEY)); offset = Number.isFinite(v) ? v : 0; } catch { offset = 0; }
  return offset;
}

/* The Date header of an answer, and when the request went and came back
   by this device's clock. */
export function noteServerDate(header, sentAt, gotAt) {
  const t = Date.parse(header || "");
  if (!Number.isFinite(t) || !Number.isFinite(sentAt) || !Number.isFinite(gotAt) || gotAt < sentAt) return;
  /* The header is cut to the second, so the server's time lay up to a
     second after it; the answer was made about halfway through. */
  const diff = t + 500 - (sentAt + gotAt) / 2;
  const next = Math.abs(diff) < NOISE_MS ? 0 : Math.round(diff);
  if (next === stored()) return;
  offset = next;
  try { if (next) localStorage.setItem(KEY, String(next)); else localStorage.removeItem(KEY); } catch {}
}

export const clockOffset = () => stored();
export const nowMs = () => Date.now() + stored();
export const nowIso = () => new Date(nowMs()).toISOString();
