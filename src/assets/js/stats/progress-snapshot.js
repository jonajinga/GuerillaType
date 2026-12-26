/* The snapshot a progress link shows (release 73; social/progress-
   link.js says what it may hold and why). Built in the browser from the
   open profile when Make a link or Update with my latest stats is
   pressed, and from nothing else: it reads the runs' speed and accuracy,
   the days with a run, and the press counts of each key, and never the
   text of a run, its keystrokes, its mode or its time of day.

   Pure: no DOM, so scripts/check-progress-link.mjs can test it in node.

   - Speed and accuracy now: the average of the last RECENT_RUNS runs
     that count (a run flagged as faster than a person types is left out,
     as everywhere on Stats).
   - Days practiced: the days with at least one run or game, as Stats'
     Days practiced counts them, over everything the profile keeps.
   - The weakest keys: the WEAK_KEYS keys with the lowest accuracy among
     those pressed MIN_PRESSES times or more, the slower first when two
     are the same; the space bar and anything that is not one character
     are left out. Their numbers are Stats' own (stats/key-numbers.js).

   Returns null when there is nothing to show yet: no run that counts. */

import { isLine } from "../engine/run-counts.js";
import { keyNumbers } from "./key-numbers.js";
import { RECENT_RUNS, WEAK_KEYS, MIN_PRESSES, MAX_WPM, checkSnapshot, isKeyChar } from "../social/progress-link.js";

const counted = (s) => s && !s.suspect && !isLine(s) && Number.isFinite(Number(s.wpm)) && Number(s.chars) > 0 && s.at && Number.isFinite(Number(s.acc));
const mean = (xs) => xs.reduce((a, b) => a + b, 0) / xs.length;
const clamp = (x, lo, hi) => Math.min(hi, Math.max(lo, x));

export function daysPracticed(profile) {
  const daily = (profile && profile.daily) || {};
  let days = 0;
  for (const b of Object.values(daily)) {
    if (!b || typeof b !== "object") continue;
    if ((Number(b.sessions) || 0) + (Number(b.games) || 0) > 0) days++;
  }
  return days;
}

export function weakestKeys(profile, max = WEAK_KEYS) {
  const keys = keyNumbers(profile && profile.perCharDetail, profile && profile.perKey);
  const rows = [];
  for (const [ch, k] of Object.entries(keys)) {
    if (!isKeyChar(ch) || !(k.n >= MIN_PRESSES)) continue;
    rows.push({ k: ch, rate: k.errorRate, ms: k.avgMs });
  }
  rows.sort((a, b) => b.rate - a.rate || b.ms - a.ms || (a.k < b.k ? -1 : a.k > b.k ? 1 : 0));
  return rows.slice(0, max).map((r) => ({
    k: r.k,
    acc: Math.round((1 - r.rate) * 100),
    wpm: r.ms > 0 ? Math.round(clamp(12000 / r.ms, 0, MAX_WPM) * 10) / 10 : null,
  }));
}

export function buildSnapshot(profile) {
  const runs = ((profile && profile.sessions) || []).filter(counted)
    .slice().sort((a, b) => (a.at < b.at ? -1 : a.at > b.at ? 1 : 0)).slice(-RECENT_RUNS);
  if (!runs.length) return null;
  const days = Math.max(1, daysPracticed(profile));
  return checkSnapshot({
    v: 1,
    wpm: clamp(mean(runs.map((s) => Number(s.wpm))), 0, MAX_WPM),
    acc: clamp(mean(runs.map((s) => Number(s.acc))), 0, 100),
    days,
    keys: weakestKeys(profile),
  });
}
