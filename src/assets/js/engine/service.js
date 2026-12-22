/* Service, the effort board (release 311; the owner, December 1, 2026;
   plans/next-2026-12-07.md, "Boards, ranked runs and Service").

   Service counts effort, apart from ranks and levels. Its unit is the
   service point:

     - one point for each second of active typing, by the site's one
       measure of time typing (engine/active-time.js: a gap between keys
       counts one second at most, a pause nothing);
     - one point off for each percent of accuracy under 100, the
       accuracy read in whole percents, rounded down (99.6% is 99%, one
       point off), as the card shows it;
     - no points at all for a run under 85% accuracy;
     - no points for timing no person could produce (a speed over the
       site's flag limit, or keystrokes evenly timed for minutes:
       active-time.js, implausible);
     - every kind of typing counts, and there is no daily limit.

   The weeks run from Monday 00:00 UTC, as the boards' weeks do
   (engine/ranked.js, periodOf "week", "2026-W49"). The boards are this
   day, week, last week and all time; the top three of each season (a
   calendar quarter in UTC, a week belonging to the season of its
   Monday) earn an honor, as the boards' places do.

   Milestones pay GuerillaCoin through the coin ledger (engine/depot.js):
   20 coins for every 3,600 service points in a week, up to 100 coins a
   week. Each milestone is an id, service:<week>:<n> for n from 1 to 5, so
   it is counted once however often the ledger is read, follows the
   profile through sync as the missions' ids do, and is checked by the
   account service against its own count of the week before the Trading
   Post credits it (social/trading-post.ts). The board itself pays
   nothing.

   Where the points live. In the browser, in profile.service, a map of
   weeks, { "<week>": { pts, ms, runs } }, added up across devices by
   sync (sync/merge.js, ADDITIVE.service), and the last run's breakdown
   in profile.serviceLast, kept on this device. With an account each
   run's points are also sent to the account service (net/service-api.js,
   POST /service/run), which checks them and keeps the board
   (workers/api/src/lb/service.ts).

   Pure: no DOM, no storage. scripts/check-service.mjs tests it in node,
   and the account service uses the same rules. */

import { implausible, PIECE_MS } from "./active-time.js";

export const SERVICE_BOARD = "service";
export const UNIT = "service points";
export const ACC_FLOOR = 85;
export const MILESTONE_POINTS = 3600;
export const MILESTONE_COINS = 20;
export const WEEK_COIN_CAP = 100;
export const MILESTONES_A_WEEK = WEEK_COIN_CAP / MILESTONE_COINS;
/* The board's four windows, as the page names them. */
export const SERVICE_WINDOWS = Object.freeze(["day", "week", "last", "all"]);
export const SERVICE_WINDOW_NAMES = Object.freeze({ day: "Today", week: "This week", last: "Last week", all: "All time" });

/* ── Points ──────────────────────────────────────────────────────── */

/* Accuracy as Service reads it: whole percents, rounded down, 0 to 100. */
export function wholeAcc(acc) {
  const a = Number(acc);
  if (!Number.isFinite(a)) return 0;
  return Math.max(0, Math.min(100, Math.floor(a + 1e-9)));
}

/* A run's (or a piece's) points:
     { activeMs, acc, suspect, even }
   -> { points, time, off, acc, why }: `time` the seconds of active
   typing, `off` the points taken for accuracy, `acc` the whole percent,
   and `why` null when the run earned points by the rules, "accuracy"
   under the floor, "timing" for timing no person could produce, or
   "short" with no whole second of typing. */
export function pointsOf(run = {}) {
  const time = Math.max(0, Math.floor((Number(run.activeMs) || 0) / 1000));
  const acc = wholeAcc(run.acc);
  const off = 100 - acc;
  const base = { points: 0, time, off, acc, why: null };
  if (implausible(run)) return { ...base, why: "timing" };
  if (!(Number(run.acc) >= ACC_FLOOR)) return { ...base, why: "accuracy" };
  if (time < 1) return { ...base, why: "short" };
  return { ...base, points: Math.max(0, time - off) };
}

const n = (v) => Math.round(Number(v) || 0).toLocaleString("en-US");
/* "1 service point", "3,600 service points". */
export const pointsText = (p) => `${n(p)} ${Math.round(Number(p) || 0) === 1 ? "service point" : UNIT}`;

/* "4 h 12 min", "12 min 5 s", "45 s": time typed, as the time-typed
   board says it (engine/time-skill.js timeText, written again here so
   this file does not load the boards' word lists). */
export function typedText(ms) {
  const s = Math.max(0, Math.floor((Number(ms) || 0) / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  if (h) return `${h} h ${m} min`;
  if (m) return `${m} min ${sec} s`;
  return `${sec} s`;
}

/* The breakdown of a run in plain words, as the board and Stats show it:
   "+26 time typing, −1 accuracy at 99%", "+40 time typing", or why it
   earned nothing. */
export function breakdownText(b) {
  if (!b) return "";
  if (b.why === "timing") return "No service points: the timing was not a person's typing.";
  if (b.why === "accuracy") return `No service points: accuracy ${b.acc}% is under ${ACC_FLOOR}%.`;
  if (b.why === "short") return "No service points: under a second of typing.";
  const parts = [`+${n(b.time)} time typing`];
  if (b.off > 0) parts.push(`−${n(b.off)} accuracy at ${b.acc}%`);
  return parts.join(", ");
}

/* ── Weeks and seasons (UTC, as engine/ranked.js counts them) ──────── */

const DAY = 86400000;
const pad2 = (v) => String(v).padStart(2, "0");
/* The UTC day that holds `ms`, "2026-12-13" (the account service keeps
   a board for each day, apart from the profile, which keeps weeks). */
export const dayOf = (ms = Date.now()) => new Date(Number(ms)).toISOString().slice(0, 10);
const DAY_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
export function isDayKey(k) {
  const m = DAY_RE.exec(String(k || ""));
  if (!m) return false;
  const t = Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return Number.isFinite(t) && dayOf(t) === k;
}
/* The ms of the next 00:00 UTC after a day, or null for no day. */
export const dayEnd = (day) => (isDayKey(day) ? Date.parse(`${day}T00:00:00Z`) + DAY : null);
/* The Monday 00:00 UTC on or before `ms`. 1970-01-01 was a Thursday. */
function mondayOf(ms) {
  const d = Math.floor(ms / DAY);
  return (d - ((d + 3) % 7)) * DAY;
}
const WEEK_RE = /^(\d{4})-W(\d{2})$/;
/* "2026-W49": the ISO week that holds `ms`, as the boards name it. */
export function weekOf(ms = Date.now()) {
  const thu = mondayOf(Number(ms)) + 3 * DAY;
  const y = new Date(thu).getUTCFullYear();
  return `${y}-W${pad2(Math.floor((thu - Date.UTC(y, 0, 1)) / DAY / 7) + 1)}`;
}
/* The Monday 00:00 UTC a week starts, in ms, or null for no week. */
export function weekStart(week) {
  const m = WEEK_RE.exec(String(week || ""));
  if (!m) return null;
  const y = Number(m[1]), w = Number(m[2]);
  if (w < 1 || w > 53) return null;
  const start = mondayOf(Date.UTC(y, 0, 4)) + (w - 1) * 7 * DAY;
  return weekOf(start) === week ? start : null;
}
export const isWeekKey = (k) => weekStart(k) !== null;
export const weekEnd = (week) => { const s = weekStart(week); return s === null ? null : s + 7 * DAY; };
/* The week `k` after `week` (k < 0: before). */
export function shiftWeek(week, k) {
  const s = weekStart(week);
  return s === null ? null : weekOf(s + k * 7 * DAY);
}
/* The season ("2026-Q4") a week belongs to: its Monday's. */
export function seasonOfWeek(week) {
  const s = weekStart(week);
  if (s === null) return null;
  const d = new Date(s);
  return `${d.getUTCFullYear()}-Q${Math.floor(d.getUTCMonth() / 3) + 1}`;
}

/* ── Milestones ──────────────────────────────────────────────────── */

/* How many milestones a week's points reach, up to the week's cap. */
export const milestonesOf = (points) => Math.min(MILESTONES_A_WEEK, Math.floor(Math.max(0, Number(points) || 0) / MILESTONE_POINTS));
/* The coins a week's points pay. */
export const weekCoins = (points) => milestonesOf(points) * MILESTONE_COINS;
/* The next milestone of a week: { reached, capped, next, left, pct }:
   `next` the points it lands at, `left` how many points to go and `pct`
   how far along from the last one, 0 to 100; with the week's coins all
   paid, `capped` and no next. */
export function nextMilestone(points) {
  const p = Math.max(0, Math.round(Number(points) || 0));
  const reached = milestonesOf(p);
  if (reached >= MILESTONES_A_WEEK) return { reached, capped: true, next: null, left: 0, pct: 100 };
  const next = (reached + 1) * MILESTONE_POINTS;
  const from = reached * MILESTONE_POINTS;
  return { reached, capped: false, next, left: next - p, pct: Math.floor(((p - from) / MILESTONE_POINTS) * 100) };
}
/* The line the results card shows when a run lands a milestone, or null:
   "Service milestone: +20 coins". */
export function milestoneLine(before, after) {
  const k = milestonesOf(after) - milestonesOf(before);
  return k > 0 ? `Service milestone: +${n(k * MILESTONE_COINS)} coins` : null;
}

const SVC_RE = /^service:(\d{4}-W\d{2}):([1-9])$/;
/* A milestone's id, "service:2026-W49:3", checked: a real week that has
   begun by `today` (a day ahead of UTC is allowed, as a person's own day
   may be ahead of it), and a number from 1 to the week's cap. */
export function isServiceId(id, today) {
  const m = SVC_RE.exec(String(id || ""));
  if (!m) return false;
  const s = weekStart(m[1]);
  const k = Number(m[2]);
  if (s === null || k < 1 || k > MILESTONES_A_WEEK) return false;
  const t = Date.parse(`${String(today || "").slice(0, 10)}T00:00:00Z`);
  return Number.isFinite(t) ? s <= t + DAY : true;
}
export const serviceIdOf = (week, k) => `service:${week}:${k}`;
/* The week of a milestone's id, and its number. */
export function parseServiceId(id) {
  const m = SVC_RE.exec(String(id || ""));
  return m ? { week: m[1], n: Number(m[2]) } : null;
}
/* The last day of a milestone's week, YYYY-MM-DD (its Sunday). */
export function serviceIdEnd(id) {
  const p = parseServiceId(id);
  const s = p && weekStart(p.week);
  return s == null ? "" : new Date(s + 6 * DAY).toISOString().slice(0, 10);
}

/* ── The profile ─────────────────────────────────────────────────── */

const obj = (v) => (v && typeof v === "object" && !Array.isArray(v) ? v : {});
const whole = (v) => Math.max(0, Math.round(Number(v) || 0));
/* profile.service, cleaned: weeks only, each { pts, ms, runs }. */
export function weeksOf(profile) {
  const out = {};
  for (const [k, v] of Object.entries(obj(obj(profile).service))) {
    if (!isWeekKey(k)) continue;
    const e = obj(v);
    out[k] = { pts: whole(e.pts), ms: whole(e.ms), runs: whole(e.runs) };
  }
  return out;
}

/* Every milestone the profile's weeks reach, as ids: a Set. */
export function serviceIdsEarned(profile) {
  const ids = new Set();
  for (const [week, e] of Object.entries(weeksOf(profile))) {
    for (let k = 1; k <= milestonesOf(e.pts); k++) ids.add(serviceIdOf(week, k));
  }
  return ids;
}

/* The person's own totals: this week, last week and all time, each
   { pts, ms, runs }. */
export function totalsOf(profile, nowMs = Date.now()) {
  const weeks = weeksOf(profile);
  const week = weekOf(nowMs), last = shiftWeek(week, -1);
  const zero = { pts: 0, ms: 0, runs: 0 };
  const all = { ...zero };
  for (const e of Object.values(weeks)) { all.pts += e.pts; all.ms += e.ms; all.runs += e.runs; }
  return { week: weeks[week] || { ...zero }, last: weeks[last] || { ...zero }, all, weekKey: week, lastKey: last };
}

/* Add a run's (or a piece's) points to the profile, in the week of
   `nowMs`, and keep its breakdown as the last run's. `b` is pointsOf's
   answer, `activeMs` the run's active time, `run` whether it ends a run
   (a piece of a long run adds its points and time, and the run is
   counted once, at its end). Changes `p` and returns it. */
export function addTo(p, b, { activeMs = 0, run = true, nowMs = Date.now() } = {}) {
  if (!p || typeof p !== "object") return p;
  const week = weekOf(nowMs);
  const map = obj(p.service);
  const e = { ...obj(map[week]) };
  e.pts = whole(e.pts) + whole(b && b.points);
  e.ms = whole(e.ms) + whole(activeMs);
  e.runs = whole(e.runs) + (run ? 1 : 0);
  p.service = { ...map, [week]: e };
  if (run) p.serviceLast = { at: new Date(nowMs).toISOString(), points: whole(b && b.points), time: whole(b && b.time), off: whole(b && b.off), acc: whole(b && b.acc), why: (b && b.why) || null };
  return p;
}

/* ── What the account service accepts (POST /service/run) ──────────
   { ms, acc, keys, even, at } for one run or one piece of a long run:
   its active time in ms, its accuracy, its keystrokes, whether its
   timing came evenly (active-time.js), and when it ended (ISO). The
   service believes none of it beyond what it can check: the time fits
   what passed since the last post it counted (the clock it keeps, as
   Time typed's), a piece is no longer than a piece can be, the
   keystrokes fit a speed a person types, and it ended no later than
   now and no more than POST_LATE_MS ago. The points are worked out
   here again, never taken from the body. */
export const POST_MAX_MS = PIECE_MS + 10 * 60 * 1000;
export const POST_LATE_MS = 2 * DAY;
/* 25 keystrokes a second is 300 wpm, a little over FLAG_WPM (285),
   counted over active time, which is never longer than the run. */
export const MAX_KEYS_A_SECOND = 25;
export function cleanPost(body, nowMs = Date.now()) {
  const b = obj(body);
  const ms = Number(b.ms), acc = Number(b.acc), keys = Number(b.keys);
  if (!Number.isInteger(ms) || ms < 1000 || ms > POST_MAX_MS) return null;
  if (!Number.isFinite(acc) || acc < 0 || acc > 100) return null;
  if (!Number.isInteger(keys) || keys < 1 || keys > 200000) return null;
  if (b.even !== undefined && typeof b.even !== "boolean") return null;
  const at = typeof b.at === "string" ? Date.parse(b.at) : NaN;
  if (!Number.isFinite(at) || at > nowMs + 60000 || at < nowMs - POST_LATE_MS) return null;
  const tooFast = keys / (ms / 1000) > MAX_KEYS_A_SECOND;
  return { ms, acc, keys, even: b.even === true, at: Math.min(at, nowMs), tooFast };
}
/* The points a post is worth, by the same rules as the browser's. */
export const postPoints = (c) => pointsOf({ activeMs: c.ms, acc: c.acc, suspect: c.tooFast, even: c.even });

export default {
  SERVICE_BOARD, UNIT, ACC_FLOOR, MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK,
  pointsOf, pointsText, breakdownText, weekOf, weekStart, shiftWeek, seasonOfWeek, milestonesOf, weekCoins,
  nextMilestone, milestoneLine, isServiceId, serviceIdsEarned, totalsOf, addTo, cleanPost, postPoints,
};
