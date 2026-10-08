/* Experience points and levels (M4).

   XP is a measure of practice, not of skill. It is worked out here, in
   the browser, from a run that has just been recorded, and kept in the
   profile beside the other lifetime totals: `lifetime.xp`, and per day
   in `daily[day].xp`. Nothing on a server computes it, and nothing on a
   server could check it, which is why a public profile labels it as
   recorded in the owner's browser.

   The rule, from the design (design-profiles-leaderboards-social.md):

     xp = round(correctChars / 5 * accuracy)          accuracy 0..1
          times a streak multiplier 1 + min(streakDays, 100) / 100
          plus 50 for the first run of a local day

   correctChars / 5 is the typing world's "word", so a run earns about
   one point per correct word, scaled down by the share of keystrokes
   that were wrong. Speed is deliberately absent: ten minutes at 30 wpm
   earns what five minutes at 60 earns, because what XP rewards is
   turning up and typing carefully. The streak multiplier reaches 2x at
   a hundred days and stops there. The daily bonus is what makes one
   short run on a busy day worth doing.

   Failed and suspect runs earn nothing. A failed run is not a session
   at all (session-recorder.js never records one), and a suspect run is
   one the engine itself did not believe; neither should move a number
   that is going to be shown to other people. The recorder also adds
   nothing for a run the browser had no room to save, which falls out
   of where it adds: inside the same write as the run.

   Pure. No storage, no DOM, no clock except the one handed in, so
   scripts/check-xp.mjs can hold every rule to its numbers in Node. */

import { localDayIso } from "../util/format.js";

/* The daily bonus, and the cap on the streak the multiplier counts. */
export const DAILY_BONUS = 50;
export const STREAK_CAP = 100;

/* XP to go from level L to L + 1: 100 for the first level, and 49 more
   for each level after it. Linear steps make the total quadratic, so
   early levels come in the first week and later ones take months
   without ever becoming a wall. */
export const xpToNext = (level) => 49 * (Math.max(1, level) - 1) + 100;

/* The streak a run typed `now` belongs to, read off the profile as it
   was BEFORE the run. The recorder's own streak rule, applied one run
   early: a run on the same day as the last one keeps the streak, a run
   the day after extends it, and anything else starts a new one at 1.
   Worked out here rather than read from lifetime.streakDays, because
   that number is only updated after the run is recorded, and a person
   who comes back after a week off should not be paid at the rate of
   the streak they broke. */
export function streakForRun(profile, now = new Date()) {
  const lt = (profile && profile.lifetime) || {};
  const today = localDayIso(now);
  const yesterday = localDayIso(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 1));
  const held = Math.max(0, Math.round(Number(lt.streakDays) || 0));
  if (lt.lastDay === today) return Math.max(1, held);
  if (lt.lastDay === yesterday) return held + 1;
  return 1;
}

/* The whole sum, so the results card can show where the number came
   from: { xp, base, multiplier, bonus, streakDays }.

   `result.accuracy` is a percentage, the way the engine reports it
   everywhere else (session-recorder.js stores it as `acc`); it is
   turned into 0..1 here and clamped, so a malformed result can neither
   earn negative points nor more than a perfect run.

   The bonus goes to the first run of the local day that EARNS anything.
   "First" is read from the day's own XP rather than its session count,
   so a suspect run that happened to come first does not use up the day's
   bonus, and a run that typed nothing correctly (base 0) earns no bonus
   either: fifty points for opening a test and closing it again would
   make the bonus the whole game. On two devices used on the same day
   before either has synced, each can pay the bonus once; after a sync
   the day's XP is the sum of both and neither pays it again. That is a
   bounded, honest overcount (at most one bonus per device per day) and
   cheaper than any scheme that would need a server to settle it. */
export function xpBreakdown(result, profile, now = new Date()) {
  const zero = { xp: 0, base: 0, multiplier: 1, bonus: 0, streakDays: 0 };
  if (!result || result.failed || result.suspect) return zero;
  const correct = Math.max(0, Number(result.correctChars) || 0);
  const acc = Math.min(1, Math.max(0, (Number(result.accuracy) || 0) / 100));
  const base = Math.round((correct / 5) * acc);
  const streakDays = streakForRun(profile, now);
  const multiplier = 1 + Math.min(streakDays, STREAK_CAP) / 100;
  const day = profile && profile.daily && profile.daily[localDayIso(now)];
  const firstToday = !(day && Number(day.xp) > 0);
  const bonus = firstToday && base > 0 ? DAILY_BONUS : 0;
  return { xp: Math.round(base * multiplier) + bonus, base, multiplier, bonus, streakDays };
}

/* What one recorded run earns. */
export function xpForRun(result, profile, now = new Date()) {
  return xpBreakdown(result, profile, now).xp;
}

/* Total XP -> { level, into, needed }: the level reached, how far into
   it, and how much the level takes in all. Level 1 starts at 0 XP.

   Solved rather than counted. The XP to reach level L is
     T(L) = 100 (L - 1) + 49 (L - 1)(L - 2) / 2
   so L comes from the quadratic and is then nudged by one either way to
   take care of floating point. A loop would do, but a profile at the
   server's ceiling (1e9 XP) is six thousand levels deep, and the menu
   card calls this on every page. */
export function levelFor(totalXp) {
  const xp = Math.max(0, Math.floor(Number(totalXp) || 0));
  const reach = (L) => 100 * (L - 1) + (49 * (L - 1) * (L - 2)) / 2;
  // 24.5 n^2 + 75.5 n - xp = 0, with n = L - 1.
  let level = 1 + Math.max(0, Math.floor((-75.5 + Math.sqrt(75.5 * 75.5 + 98 * xp)) / 49));
  while (level > 1 && reach(level) > xp) level--;
  while (reach(level + 1) <= xp) level++;
  return { level, into: xp - reach(level), needed: xpToNext(level) };
}
