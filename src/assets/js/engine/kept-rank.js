/* The kept rank on a device (engine/rank.js says what it is).

   Three small jobs that need a profile, so they live apart from the pure
   rule in rank.js:

     keptReadings  the days' last readings of a profile, each with the
                   number of qualifying runs that day, for the backfill;
     backfillKept  the kept rank of a profile that has readings and none
                   kept yet, worked out once from what it stores;
     ownShown      what to show for the open profile: the kept rank, and
                   the pace's rank beside it.

   A visit stores nothing until its first save (release 191), so the
   backfill only touches a profile that already has readings; storage.js
   runs it once, quietly, on load. */

import { isLine } from "./run-counts.js";
import { keptFromReadings, shownRank, cleanKept } from "./rank.js";
import { mainTrack, runTrack } from "./skill-summary.js";
import { localDayIso } from "../util/format.js";

/* [[level, runs]] from the readings a profile keeps, one a day for each
   track (`skill.days`, at most 120 days). A day's runs are those the
   profile still lists for that day and track that were not flagged, and
   at least one, since the reading itself came from a run. The day's last
   level stands for every one of them: a slower run earlier that day
   would count for less, so this can only count more, never fewer. */
export function keptReadings(p) {
  const sk = p && p.skill && typeof p.skill === "object" ? p.skill : {};
  const days = sk.days && typeof sk.days === "object" ? sk.days : {};
  const count = {};
  for (const s of Array.isArray(p && p.sessions) ? p.sessions : []) {
    if (!s || s.suspect || isLine(s)) continue;
    const t = Date.parse(s.at);
    if (!Number.isFinite(t)) continue;
    const key = `${localDayIso(new Date(t))}|${runTrack(s)}`;
    count[key] = (count[key] || 0) + 1;
  }
  const out = [];
  for (const day of Object.keys(days)) {
    const m = days[day] && typeof days[day] === "object" ? days[day] : {};
    for (const tid of Object.keys(m)) {
      const e = m[tid];
      const level = Array.isArray(e) ? Number(e[2]) : NaN;
      if (Number.isFinite(level) && level >= 1) out.push([level, Math.max(1, count[`${day}|${tid}`] || 0)]);
    }
  }
  return out;
}

/* The level shown now: the main track's reading, or 0. */
export function levelNow(p) {
  const tid = p && mainTrack(p);
  const cur = tid && p.skill && p.skill.tracks && p.skill.tracks[tid] && p.skill.tracks[tid].cur;
  return cur && cur.l >= 1 ? cur.l : 0;
}

/* The kept rank for a profile with readings and none kept, or null when
   there is nothing to work out (no reading) or it already has one. The
   rank of the highest level ever shown counts too, so the rank the person
   held under the old rule is never lower after. */
export function backfillKept(p) {
  const sk = p && p.skill && typeof p.skill === "object" ? p.skill : null;
  if (!sk || (sk.kept && typeof sk.kept === "object")) return null;
  /* The highest level ever shown (skill.peak) where the profile has one:
     under the old rule a person who reached a rank's level held that rank
     then, so nobody loses it in the change. */
  const top = Math.max(levelNow(p), Math.floor(Number(sk.peak)) || 0);
  const readings = keptReadings(p);
  if (!top && !readings.length) return null;
  return keptFromReadings(readings, top);
}

/* What to show for a profile: { rank, pace, kept, level }, or null with
   no rank at all. */
export function ownShown(p) {
  const level = levelNow(p);
  const kept = cleanKept(p && p.skill && p.skill.kept);
  const s = shownRank(kept, level);
  return s.rank ? { ...s, level } : null;
}
