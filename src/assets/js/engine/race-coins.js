/* GuerillaCoin for live races (release 543; plans/races-more.md, change
   10; the owner's answers of December 16, 2026).

   Two coins for each live race a person finishes, for at most ten races
   a UTC day, so racing is never a way to farm. Each is an id of its own,
   race:<YYYY-MM-DD>:<n>, n from 1 to RACE_DAY_MAX, counted from the
   profile's saved runs (a run of a live race carries vs: "live",
   engine/session-recorder.js) and banked by the ledger as missions are
   (engine/depot.js), so it pays once and follows the profile through
   sync. The account service credits one only when its own record of
   that day's counted live races reaches it (social/trading-post.ts).

   Pure: no DOM, no storage. */

export const RACE_COINS = 2;
export const RACE_DAY_MAX = 10;
const RE = /^race:(\d{4}-\d{2}-\d{2}):(\d{1,2})$/;
const DAY_MS = 86_400_000;

/* A race coin's id, checked: its shape, its count within the day's
   most, and a day no later than the day after `today` (a UTC day may be
   ahead of the device's own). */
export function isRaceId(id, today) {
  const m = RE.exec(String(id || ""));
  if (!m) return false;
  const n = Number(m[2]);
  if (!(n >= 1 && n <= RACE_DAY_MAX)) return false;
  const t = Date.parse(`${String(today || "").slice(0, 10)}T00:00:00Z`);
  const d = Date.parse(`${m[1]}T00:00:00Z`);
  return Number.isFinite(d) && (!Number.isFinite(t) || d <= t + DAY_MS);
}
export const raceIdDay = (id) => { const m = RE.exec(String(id || "")); return m ? m[1] : ""; };
export const raceIdN = (id) => { const m = RE.exec(String(id || "")); return m ? Number(m[2]) : 0; };

/* The ids a profile's saved runs earn: for each UTC day, one for each
   live race finished, up to the day's most. A run that earns nothing
   (engine/paid.js) is none. */
export function raceIdsEarned(profile) {
  const runs = profile && Array.isArray(profile.sessions) ? profile.sessions : [];
  const byDay = new Map();
  for (const s of runs) {
    if (!s || s.vs !== "live" || s.un === 1 || typeof s.at !== "string") continue;
    const day = s.at.slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) continue;
    byDay.set(day, (byDay.get(day) || 0) + 1);
  }
  const ids = new Set();
  for (const [day, n] of byDay) for (let k = 1; k <= Math.min(n, RACE_DAY_MAX); k++) ids.add(`race:${day}:${k}`);
  return ids;
}

export default { RACE_COINS, RACE_DAY_MAX, isRaceId, raceIdDay, raceIdN, raceIdsEarned };
