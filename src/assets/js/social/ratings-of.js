/* The season rating beside a codename in a race or a duel (plans/
   rating-and-competition.md, P2).

   ratingFor(handle) is the points already known for a codename, or
   undefined. wantRatings(handles, onChange) asks the account service for
   the codenames not asked for yet (GET /rating/of, at most 12 to a
   request) and calls onChange once when any new rating has arrived, so
   the page redraws the list it already drew.

   Only real codenames are asked for: a guest or "A racer" is no
   codename and is never sent. The service answers only for people who
   have Show my rating on and a rated run this season; the rest are
   simply not in the answer, and their name shows without a rating. A
   failure is silent for the same reason: the names show without a
   rating. A codename asked for is not asked again on that page, whether
   or not it had a rating. With accounts off the site has no account
   service, and nothing here asks. */
import { apiConfigured } from "../net/api.js";

const CODENAME = /^[A-Za-z0-9-]{3,64}$/;
const MAX_PER_REQUEST = 12;

const known = new Map();
const asked = new Set();
let queue = [];
let waiters = [];
let scheduled = false;

export function ratingFor(handle) {
  return known.get(String(handle || ""));
}

export function wantRatings(handles, onChange) {
  if (!apiConfigured()) return;
  let added = false;
  for (const h of handles || []) {
    if (typeof h !== "string" || !CODENAME.test(h) || asked.has(h)) continue;
    asked.add(h);
    queue.push(h);
    added = true;
  }
  if (!added) return;
  if (typeof onChange === "function") waiters.push(onChange);
  if (scheduled) return;
  scheduled = true;
  /* One request a tick: a lobby and a finish list asked in the same
     breath share their requests. */
  Promise.resolve().then(flush);
}

async function flush() {
  scheduled = false;
  const names = queue, listeners = waiters;
  queue = []; waiters = [];
  let any = false;
  try {
    const { getRatingsOf } = await import("../net/lb-api.js");
    for (let i = 0; i < names.length; i += MAX_PER_REQUEST) {
      try {
        const res = await getRatingsOf(names.slice(i, i + MAX_PER_REQUEST));
        const map = res && typeof res.ratings === "object" && res.ratings ? res.ratings : {};
        for (const [h, v] of Object.entries(map)) {
          const n = Number(v);
          if (CODENAME.test(h) && Number.isFinite(n) && n > 0) { known.set(h, n); any = true; }
        }
      } catch { /* the names show without a rating */ }
    }
  } catch { /* the same */ }
  if (any) for (const f of new Set(listeners)) { try { f(); } catch { /* a redraw that fails leaves the list as it was */ } }
}
