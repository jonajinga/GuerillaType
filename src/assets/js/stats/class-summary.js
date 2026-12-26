/* A pupil's summary for a class (release 75; social/classes.js says
   what it may hold and why), and a family member's (release 70), built
   in the browser from the open profile and from nothing else.

   - Lessons passed: the course's lessons with a passing best
     (lessonBests), as Learn counts them.
   - Speed and accuracy now: as a progress link has them
     (stats/progress-snapshot.js): the average of the last RECENT_RUNS
     runs that count, or null with none yet.
   - Minutes this week: the daily record from Monday to today
     (stats/week-time.js), as Groups count it.
   - The five weakest keys: as a progress link has them.
   - Done: the id of the work set, when this profile has done it
     (social/classes.js, workDone).

   Pure: no DOM, so the gate can test it in node. */

import { isLine } from "../engine/run-counts.js";
import { RECENT_RUNS, MAX_WPM } from "../social/progress-link.js";
import { weakestKeys } from "./progress-snapshot.js";
import { weekSecs } from "./week-time.js";
import { CLASS_FIELDS, MAX_LESSONS, MAX_MINS, checkSummary, workDone } from "../social/classes.js";

const counted = (s) => s && !s.suspect && !isLine(s) && Number.isFinite(Number(s.wpm)) && Number(s.chars) > 0 && s.at && Number.isFinite(Number(s.acc));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function lessonsPassed(profile) {
  return Object.keys((profile && profile.lessonBests) || {}).filter((k) => /^\d+$/.test(k)).length;
}

/* `work` is { id, at, work } as the service last said, or null. */
export function buildSummary(profile, work = null, fields = CLASS_FIELDS, now = new Date()) {
  const runs = ((profile && profile.sessions) || []).filter(counted)
    .slice().sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).slice(-RECENT_RUNS);
  const s = {
    v: 1,
    wpm: runs.length ? clamp(mean(runs.map((r) => Number(r.wpm))), 0, MAX_WPM) : null,
    acc: runs.length ? clamp(mean(runs.map((r) => Number(r.acc))), 0, 100) : null,
    mins: Math.min(MAX_MINS, Math.floor(weekSecs(profile, now) / 60)),
    done: work && work.id && workDone(work.work, work.at, profile) ? work.id : null,
  };
  if (fields.includes("lessons")) s.lessons = Math.min(MAX_LESSONS, lessonsPassed(profile));
  if (fields.includes("keys")) s.keys = weakestKeys(profile);
  return checkSummary(s, fields);
}
