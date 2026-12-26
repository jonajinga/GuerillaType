/* Reporting a run's typing time (release 311): its Service points to the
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

import { pointsOf, addTo, totalsOf, milestoneLine, milestonesOf, MILESTONE_COINS } from "./engine/service.js";
import { addBoardTime } from "./engine/board-time.js";
import { updateActive, getActiveId } from "./profiles.js";
import { serviceText } from "./util/service-line.js";
import { todayIso, localHourKey } from "./util/format.js";

const hasApi = () => typeof document !== "undefined" && !!document.querySelector('meta[name="gt-api"]');

/* Add typing time to the profile's totals the way a run's save does
   (engine/session-recorder.js): lifetime.totalMs, today's bucket of
   profile.daily and this hour's of profile.hourly, each by the active
   time. No run is counted and no streak day is made, since a day's
   streak reads its runs. For a page that records no run of its own (the
   dispatcher), so Stats' time typed, the daily goal and Service agree.
   sync/merge.js adds these fields up across devices as it adds a run's.
   Changes `p` and returns it. */
export function addTypedTime(p, activeMs, at = new Date()) {
  const ms = Math.max(0, Math.round(Number(activeMs) || 0));
  if (!p || typeof p !== "object" || !(ms > 0)) return p;
  const lt = p.lifetime && typeof p.lifetime === "object" ? p.lifetime : { sessions: 0, chars: 0, correctChars: 0, totalMs: 0, bestTestWpm: 0, bestTestAcc: 0, streakDays: 0, lastDay: null };
  lt.totalMs = (Number(lt.totalMs) || 0) + ms;
  p.lifetime = lt;
  for (const [field, key] of [["daily", todayIso()], ["hourly", localHourKey(at)]]) {
    const map = p[field] && typeof p[field] === "object" ? p[field] : {};
    const b = map[key] || { sessions: 0, timeMs: 0, chars: 0 };
    b.timeMs = (Number(b.timeMs) || 0) + ms;
    map[key] = b;
    p[field] = map;
  }
  return p;
}

/* Add a run's (or a piece's) points to the profile, and post them with
   an account. `run` says it ends a run (a piece does not). `stats` says
   the page records no run of its own, so the time goes to Stats' totals
   too (addTypedTime), except timing no person could produce.
   -> { b, line, text }: pointsOf's breakdown, the card's milestone line
   ("Service milestone: +20 coins") when this landed one, else null, and
   the card's points line ("+120 service points, 1,840 this week",
   util/service-line.js), null when nothing was counted; and `coins`,
   what a milestone landed paid (0 with none), which the results card's
   earned line counts with the run's other coins; and `week` and `all`,
   the profile's points this week and all time after it (the results
   card's Earned section, release 346), null when nothing was counted.
   `at`: when the run ended, for one kept late. */
export function reportService({ activeMs, acc, keys, suspect = false, even = false, run = true, stats = false, profileId, runId = "", sentPts = 0, at = new Date() } = {}) {
  const ms = Math.max(0, Math.round(Number(activeMs) || 0));
  const b = pointsOf({ activeMs: ms, acc, suspect, even });
  if (!(ms > 0)) return { b, line: null, text: null, coins: 0, week: null, all: null };
  let before = 0, after = 0, all = 0, counted = false;
  try {
    updateActive((p) => {
      before = totalsOf(p).week.pts;
      addTo(p, b, { activeMs: ms, run, nowMs: at.getTime() });
      if (b.why !== "timing") addBoardTime(p, ms);
      /* The run's own points, kept with its record (release 349; the
         Service book lists them run by run): `runId` names the run the
         recorder just saved, and `sentPts` what its pieces sent before. */
      if (runId) withRunPoints(p, runId, sentPts + (b.why ? 0 : b.points));
      if (stats && b.why !== "timing") addTypedTime(p, ms);
      const t = totalsOf(p);
      after = t.week.pts;
      all = t.all.pts;
      counted = true;
      return p;
    }, profileId ? { id: profileId } : {});
  } catch {}
  /* With an account, the service counts it too. Timing no person could
     produce earns nothing and is not sent. */
  if (hasApi() && ms >= 1000 && b.why !== "timing") {
    const body = { ms, acc: Math.max(0, Math.min(100, Number(acc) || 0)), keys: Math.max(1, Math.round(Number(keys) || 0)), even: !!even, at: at.toISOString(), ...(run ? {} : { piece: true }) };
    import("./net/service-api.js").then((m) => m.postService(body, profileId || getActiveId())).catch(() => {});
  }
  return { b, line: milestoneLine(before, after), text: counted ? serviceText(b, after) : null, coins: Math.max(0, milestonesOf(after) - milestonesOf(before)) * MILESTONE_COINS, week: counted ? after : null, all: counted ? all : null };
}

/* A saved run's service points, kept with it as `svc` (release 349), so
   the Service book can list each run's points as they were credited; the
   points are never worked out again from the run, since the active time
   they came from is not kept with it (plans/service-mark-and-books.md).
   A whole number, 0 for a run that earned none. Changes `p`. */
export function withRunPoints(p, runId, pts) {
  const list = p && Array.isArray(p.sessions) ? p.sessions : null;
  const s = list && list.find((r) => r && r.id === runId);
  if (s) s.svc = Math.max(0, Math.round(Number(pts) || 0));
  return p;
}
/* The same for a run saved after its points were counted (a race against
   a shared run). */
export function markRunPoints(runId, pts, profileId) {
  if (!runId) return;
  try { updateActive((p) => withRunPoints(p, runId, pts), profileId ? { id: profileId } : {}); } catch {}
}

/* Time typed to site totals (release 311) for a page with no run record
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
