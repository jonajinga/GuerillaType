/* Reporting a run's typing time (release 999): its Service points to the
   profile and, with an account, to the account service; and, for a run
   of the typing page, its active time to site totals. The rules are
   engine/service.js's and engine/active-time.js's; this file only keeps
   them in one place for every typing page:

     - the typing page (pages/practice-boot.js), which is also where
       lessons, endurance, dictation, the reader's runs, ranked runs,
       duels and the rest are typed;
     - the games (games/shell.js), each round;
     - a race against a shared run (share/ghost.js).

   A run reports once, when it ends, when it is begun again, or when the
   page is closed with it still going; a long run reports a piece about
   every half hour as it goes (active-time.js, PIECE_MS), and its end
   reports only the rest. */

import { pointsOf, addTo, totalsOf, milestoneLine } from "./engine/service.js";
import { updateActive } from "./profiles.js";

const hasApi = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');

/* Add a run's (or a piece's) points to the profile, and post them with
   an account. `run` says it ends a run (a piece does not).
   -> { b, line }: pointsOf's breakdown, and the card's milestone line
   ("Service milestone: +20 coins") when this landed one, else null. */
export function reportService({ activeMs, acc, keys, suspect = false, even = false, run = true, profileId } = {}) {
  const ms = Math.max(0, Math.round(Number(activeMs) || 0));
  const b = pointsOf({ activeMs: ms, acc, suspect, even });
  if (!(ms > 0)) return { b, line: null };
  let before = 0, after = 0;
  try {
    updateActive((p) => {
      before = totalsOf(p).week.pts;
      addTo(p, b, { activeMs: ms, run });
      after = totalsOf(p).week.pts;
      return p;
    }, profileId ? { id: profileId } : {});
  } catch {}
  /* With an account, the service counts it too. Timing no person could
     produce earns nothing and is not sent. */
  if (hasApi() && ms >= 1000 && b.why !== "timing") {
    const body = { ms, acc: Math.max(0, Math.min(100, Number(acc) || 0)), keys: Math.max(1, Math.round(Number(keys) || 0)), even: !!even, at: new Date().toISOString(), ...(run ? {} : { piece: true }) };
    import("./net/service-api.js").then((m) => m.postService(body)).catch(() => {});
  }
  return { b, line: milestoneLine(before, after) };
}

/* Time typed to site totals (release 999) for a page with no run record
   of its own: a game's round, a race against a shared run, a call in the
   dispatcher. Only its active seconds go (engine/site-totals.js,
   sendTypedTime), and only in a build with accounts, as every record
   does. Timing no person could produce is not sent. The module is
   fetched ahead (preloadTotals) so a round left with the page can still
   send. */
let totals = null;
export function preloadTotals() {
  if (!totals && hasApi()) totals = import("./engine/site-totals.js").then((m) => (totals = m)).catch(() => (totals = null));
}
export function reportTime(activeMs, { suspect = false, even = false } = {}) {
  if (suspect || even || !(Number(activeMs) >= 1000) || !hasApi()) return;
  preloadTotals();
  if (totals && typeof totals.sendTypedTime === "function") totals.sendTypedTime(activeMs);
  else if (totals && typeof totals.then === "function") totals.then((m) => m && m.sendTypedTime(activeMs)).catch(() => {});
}
