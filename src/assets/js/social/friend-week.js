/* What a friend did lately, in one short line for Friends (release 203).

   It is worked out from what the page already has: the friends feed
   (GET /feed), which holds only what a friend chose to share in the
   last 14 days (workers/api/src/social/feed.ts). So a friend who shares
   nothing has no line, and a line never says more than an item they
   shared: a personal best, a book finished, or an achievement earned,
   each of which means they were typing that day.

     "112 wpm best this week"        a personal best shared in the last 7 days
     "Typed today", "Typed yesterday"  the day of their newest item
     "Last typed 4 days ago"         an older one, up to 14 days */

import { isLine } from "../engine/run-counts.js";
import { speedText } from "../util/speed-unit.js";

const DAY = 86_400_000;
const dayStart = (ms) => { const d = new Date(ms); d.setHours(0, 0, 0, 0); return d.getTime(); };

/* How many calendar days ago, in this browser's day, or null. */
export function daysAgo(iso, now = Date.now()) {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.round((dayStart(now) - dayStart(t)) / DAY));
}

/* What each friend's items say: a Map of handle to { newest, best },
   from the feed's events. `newest` is days ago, `best` the fastest
   personal best of the last 7 days (wpm) or 0. */
export function weekFacts(events, now = Date.now()) {
  const out = new Map();
  for (const e of Array.isArray(events) ? events : []) {
    const who = e && e.from;
    if (!who) continue;
    const ago = daysAgo(e.at, now);
    if (ago === null) continue;
    const f = out.get(who) || { newest: ago, best: 0 };
    if (ago < f.newest) f.newest = ago;
    if (e.kind === "best" && ago < 7) {
      const w = Number(e.data && e.data.wpm);
      if (w > f.best) f.best = w;
    }
    out.set(who, f);
  }
  return out;
}

/* Your own fastest run of the last 7 days in this browser, or 0. */
export function weekBest(profile, now = Date.now()) {
  let best = 0;
  for (const s of (profile && profile.sessions) || []) {
    const ago = s && !s.suspect && !isLine(s) ? daysAgo(s.at, now) : null;
    if (ago !== null && ago < 7 && Number(s.wpm) > best) best = Number(s.wpm);
  }
  return best;
}

/* The line for one friend's facts, or "". `unit` is the person's. */
export function weekLine(f, unit) {
  if (!f) return "";
  if (f.best > 0) return `${speedText(f.best, unit)} best this week`;
  if (f.newest === 0) return "Typed today";
  if (f.newest === 1) return "Typed yesterday";
  return `Last typed ${f.newest} days ago`;
}

export default { daysAgo, weekBest, weekFacts, weekLine };
