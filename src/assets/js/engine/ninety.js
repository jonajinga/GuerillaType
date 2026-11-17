/* Ninety minutes before any leaderboard (release 84; the owner, 15
   November 2026, built on the owner's word of 17 November; plans/
   boards.md, "Release 84, ninety minutes before any leaderboard").

   A person's runs go on a leaderboard, any board, only once they have
   typed for 90 minutes in all: every minute typed in the profiles in
   their account, in any mode. The runs that go on a board are still
   replayed by the account service, as before.

   Where the 90 minutes come from. The account service holds one copy
   of each profile in the account from each device (workers/api/src/
   sync/routes.ts), and each copy carries that device's own part of the
   profile's daily activity (sync/merge.js, ownOf): for each day, the
   time typed in runs (timeMs) and in games (gameMs). The profile's
   daily totals, the ones Stats shows, are the sum of the copies' parts,
   so the time typed in all is the sum, over every copy the account
   holds, of every day's timeMs and gameMs. The service reads that from
   the copies it already stores (workers/api/src/lb/ninety.ts); nothing
   is sent for it, and no figure the browser makes up at the moment of a
   ranked run is believed. A day counts for 24 hours at most.

   Pure, and shared: the Worker imports it to count, the site to say
   how much is left, so the two never drift. */

export const NINETY_MS = 90 * 60 * 1000;
export const DAY_MS = 24 * 60 * 60 * 1000;
const DAY_RE = /^\d{4}-\d{2}-\d{2}$/;
const ms = (v) => (typeof v === "number" && Number.isFinite(v) && v > 0 ? v : 0);

/* The time typed that one device's copy of a profile holds: its own
   part of every day, runs and games, each day at most 24 hours. A copy
   that is not one this site writes holds none. */
export function typedMsOfCopy(copy) {
  const own = copy && typeof copy === "object" ? copy.own : null;
  const daily = own && typeof own === "object" ? own.daily : null;
  if (!daily || typeof daily !== "object" || Array.isArray(daily)) return 0;
  let total = 0;
  for (const [day, b] of Object.entries(daily)) {
    if (!DAY_RE.test(day) || !b || typeof b !== "object") continue;
    total += Math.min(DAY_MS, ms(b.timeMs) + ms(b.gameMs));
  }
  return total;
}

/* Whole minutes still to type, rounded up: 0 once there. */
export const minutesLeft = (leftMs) => (ms(leftMs) > 0 ? Math.ceil(leftMs / 60000) : 0);

/* The one line a person who is not there yet reads: on the board, on
   the Ranked runs page and on a run's card. */
export function waitText(leftMs) {
  const n = Math.max(1, minutesLeft(leftMs));
  return `${n} ${n === 1 ? "minute" : "minutes"} more of any typing, and your runs go on the boards.`;
}

/* A ranked run typed before the 90 minutes is not placed, now or later
   (the plainer rule): its card says so, and how much is left once this
   run is counted. `leftMs` is what the service said before the run. */
export const NOT_PLACED = "Not submitted: this run counts toward your 90 minutes, not on a board.";
export function cardText(leftMs, runMs) {
  const after = ms(leftMs) - ms(runMs);
  return after > 0
    ? `${NOT_PLACED} ${waitText(after)}`
    : `${NOT_PLACED} That makes 90 minutes, so your next ranked run can go on the boards.`;
}

export default { NINETY_MS, typedMsOfCopy, minutesLeft, waitText, cardText, NOT_PLACED };
