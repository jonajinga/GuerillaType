/* Family groups (release 70; plans/social.md, section 6, 70; plans/
   boards.md, "School features", 70.6 A and 70.7 A, and the tier 10
   board's 70.2 A to 70.5 A as the school features board repeats them).
   A family follows the rules of a class (release 75, social/classes.js),
   and this module takes its codes, its work and its summary from there
   rather than having its own:

   - the maker ticks "I am an adult in this household" (70.6 A);
   - a member 13 or older joins with their account, and a younger child
     by the code with no account, as a pupil joins a class (70.6 A);
   - the maker sees each member's minutes typed this week, speed and
     accuracy, and whether the family's goal is met (70.2 A): the
     summary's FAMILY_FIELDS, with whether the work is done;
   - every member is told so, above Join and at the top of the family's
     page (70.3 A);
   - the code works once and ends in seven days (70.4 A);
   - one goal for the family, in minutes a week each (70.5 A);
   - the maker can set the same kinds of work as a teacher (the owner,
     16 November 2026);
   - anyone can leave at any time, and the family is kept until its maker
     closes it, or a year after anyone last visited it.

   Shared, unchanged, by the account service (workers/api/src/social/
   families.ts) and the site. Pure: no DOM. */

import { FAMILY_FIELDS, KEEP_DAYS, checkSummary, checkWork, normalizeCode, startHref, workDone, workHref, workText } from "./classes.js";

import { wholeAccuracy } from "../util/number-look.js";
export { FAMILY_FIELDS, KEEP_DAYS, checkSummary, checkWork, normalizeCode, startHref, workDone, workHref, workText };

export const MAX_MEMBERS = 12;    // in one family, the maker apart
export const MAX_FAMILIES = 3;    // made by one account
export const CODE_DAYS = 7;       // a code ends this many days after it is made
export const GOALS = [15, 30, 45, 60, 90, 120];
export const DEFAULT_GOAL = 60;
export const isGoal = (g) => GOALS.includes(g);
export const MEMBER_RE = /^[A-Za-z0-9_-]{16}$/;

/* "60 minutes a week each". */
export const goalText = (g) => `${g} minutes a week each`;

/* A member's line on the maker's page: "25 min, goal met" or "10 min,
   50 to go", and "31 wpm, 94%". `sp(wpm)` writes a speed in the
   reader's unit. */
export function memberLines(s, goal, sp) {
  if (!s) return { sub: "Nothing sent yet", value: "" };
  const mins = Math.max(0, Math.round(Number(s.mins) || 0));
  const left = goal - mins;
  return {
    sub: `${mins} min, ${left <= 0 ? "goal met" : `${left} to go`}`,
    value: s.wpm == null ? "No runs yet" : `${sp(s.wpm)}, ${wholeAccuracy(s.acc)}%`,
  };
}

/* A member's own week, on Join a family: "25 of 60 min", or "Goal met:
   75 min". `short` is what is drawn: "25/60 min" (owner, December 9,
   2026); the words are for a screen reader. */
export function weekLine(mins, goal, short = false) {
  const m = Math.max(0, Math.floor(Number(mins) || 0));
  return goal && m >= goal ? `Goal met: ${m} min` : short ? `${m}/${goal} min` : `${m} of ${goal} min`;
}

/* "Ends November 23". */
export function untilText(iso) {
  const t = Date.parse(iso || "");
  if (!Number.isFinite(t)) return "";
  return `Ends ${new Date(t).toLocaleDateString("en-US", { month: "long", day: "numeric", timeZone: "UTC" })}`;
}

/* What the pages say. */
export const WORDS = {
  notReady: "Families are not ready yet. Try again later.",
  offline: "The service could not be reached. Check the connection and try again.",
  noFamily: "That code does not work. A code works once and ends in seven days. Ask for a new one.",
  own: "You made this family with this account. To add someone else who types here, press Join without my account.",
  gone: "This family was closed, or you were taken out of it.",
  told: "The person who made this family will see your minutes typed this week, your speed and accuracy, and whether you met the family's goal. Nothing you type. You can leave at any time.",
  toldMaker: "Everyone here was told that you see their minutes, speed and accuracy, and whether they met the goal.",
};

/* A member's summary, as the service keeps it. */
export const checkFamilySummary = (s) => checkSummary(s, FAMILY_FIELDS);
