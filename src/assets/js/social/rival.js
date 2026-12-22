/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival" and "A rival for everyone"): the site pairs two
   typists who both turned on Find me a rival under Compete -> Your
   rival, as near each other's speed as it can. Each sees the other's
   generated handle, their speed this week, the change since last week,
   and whether they practiced today. Nothing can be sent between them.

   A person's speed for pairing is the average of the ranked runs the
   server replayed in the last SPEED_WEEKS weeks (this one included),
   counted only while the switch is on, once there are MIN_RUNS of them;
   until then, the ranked runs the server already keeps for the boards.
   Two speeds are near (inBand) when they are within BAND_SHARE of the
   faster, or BAND_MIN wpm, whichever is wider. Since 23 November 2026
   pairing never waits for a week: it runs when the switch is turned on
   and in every hourly sweep, nearest speed first, and with nobody else
   to pair, the site's owner stands in (workers/api/src/social/
   rival.ts). Where even that cannot be, the page shows a sparring rival
   (sparring, below), worked out here from this device's own runs and
   plainly not a person.

   Shared, unchanged, by the account service (workers/api/src/social/
   rival.ts, which pairs) and the site (pages/rival-page.js and
   lb/compete-values.js, which say it). Pure: no DOM. */
import { wpmText } from "../util/speed-figure.js";

export const MIN_RUNS = 3;
export const SPEED_WEEKS = 4;
export const KEEP_WEEKS = 5;
export const BAND_SHARE = 0.1;
export const BAND_MIN = 5;

/* Whether two speeds, in wpm, are near enough to pair. */
export function inBand(a, b) {
  const x = Number(a), y = Number(b);
  if (!Number.isFinite(x) || !Number.isFinite(y) || x <= 0 || y <= 0) return false;
  return Math.abs(x - y) <= Math.max(BAND_MIN, BAND_SHARE * Math.max(x, y));
}

/* The change since last week, in words: "Up 3 wpm", "Down 2 wpm", "The
   same", or "Not known yet" while either week has no ranked run.
   `fmt` writes a speed with its unit (util/speed-unit.js, speedText);
   the default is wpm, rounded once (util/speed-figure.js). */
export function changeText(now, before, fmt = (n) => wpmText(n)) {
  if (now == null || before == null) return "Not known yet";
  const d = Number(now) - Number(before);
  if (!Number.isFinite(d)) return "Not known yet";
  const shown = fmt(Math.abs(d));
  if (/^0(\.0+)?\s/.test(shown)) return "The same";
  return `${d > 0 ? "Up" : "Down"} ${shown}`;
}

/* A week's speed in words: the speed, or `none` ("No ranked runs
   yet"). */
export function weekText(wpm, fmt = (n) => wpmText(n), none = "No ranked runs yet") {
  return wpm == null || !Number.isFinite(Number(wpm)) ? none : fmt(Number(wpm));
}

/* Whether a rival's last day typed, in their device's own date, is
   `today`, this device's own date. */
export const practicedToday = (day, today) => typeof day === "string" && day === today;

/* The line the page shows when there is no rival. `box` is GET
   /rival's answer. */
export function waitingText(box) {
  if (!box || !box.on || box.rival) return "";
  if (box.ended) return "The pairing ended. I look for someone new every hour.";
  return "Nobody can be paired with you yet. I look every hour.";
}

/* The sparring rival (23 November 2026): shown only with the switch on
   and no rival, which since the owner stands in for everyone else
   means the owner, someone the owner cannot stand in for, or an
   account service without an owner. It is not a person, and it is
   worked out here from this device's own runs, so nothing leaves the
   browser for it and it needs no ranked run.

   Its speed in a week is your own average going into that week (the
   last SPAR_RUNS runs before the week began; with none, the first runs
   of the week; with no runs at all, SPAR_START wpm), a few percent
   faster or slower by the week (SPAR_SHARES, chosen by the week's
   date), so it pulls you on. Whether it practiced today is chosen by
   the date, about seven days in ten. Weeks begin on Monday, in this
   device's own time. */
export const SPAR_NAME = "Sparring rival";
export const SPAR_RUNS = 10;
export const SPAR_START = 40;
export const SPAR_SHARES = [-0.04, -0.03, 0.03, 0.04, 0.05, 0.06, 0.07, 0.08];

/* A small, steady hash of a string (FNV-1a, then mixed so the low
   bits vary too), for choosing by date. */
function hash(str) {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  h ^= h >>> 16;
  h = Math.imul(h, 0x85ebca6b);
  h ^= h >>> 13;
  h = Math.imul(h, 0xc2b2ae35);
  h ^= h >>> 16;
  return h >>> 0;
}
const pad = (n) => String(n).padStart(2, "0");
const dayKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
/* Local midnight of the Monday of the week that holds `d`. */
function mondayOf(d) {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}
const avg = (xs) => (xs.length ? xs.reduce((a, s) => a + s.wpm, 0) / xs.length : null);

/* The share faster (or slower, below 0) for the week that begins on
   `monday`, "YYYY-MM-DD". */
export const sparShare = (monday) => SPAR_SHARES[hash("spar:" + monday) % SPAR_SHARES.length];
/* Whether the sparring rival practiced on `day`, "YYYY-MM-DD". */
export const sparPracticed = (day) => hash("spar-day:" + day) % 10 < 7;

/* The sparring rival now, from `runs` ([{ wpm, at }], any order; `at`
   an ISO time), as { week, last, practiced, mine }: its speed this week
   and last week, whether it practiced today, and your own average this
   week on this device (null with no run this week). */
export function sparring(runs, now = new Date()) {
  const list = (Array.isArray(runs) ? runs : [])
    .map((s) => ({ wpm: Number(s && s.wpm), t: Date.parse(s && s.at) }))
    .filter((s) => Number.isFinite(s.wpm) && s.wpm > 0 && s.wpm <= 400 && Number.isFinite(s.t))
    .sort((x, y) => y.t - x.t);
  const thisMon = mondayOf(now);
  const lastMon = new Date(thisMon);
  lastMon.setDate(lastMon.getDate() - 7);
  const before = (m) => avg(list.filter((s) => s.t < m.getTime()).slice(0, SPAR_RUNS));
  const within = (m) => {
    const end = new Date(m);
    end.setDate(end.getDate() + 7);
    return list.filter((s) => s.t >= m.getTime() && s.t < end.getTime());
  };
  const thisBase = before(thisMon) ?? avg(within(thisMon).slice(-SPAR_RUNS)) ?? SPAR_START;
  const lastBase = before(lastMon) ?? thisBase;
  const at = (base, m) => Math.round(base * (1 + sparShare(dayKey(m))) * 100) / 100;
  return {
    week: at(thisBase, thisMon),
    last: at(lastBase, lastMon),
    practiced: sparPracticed(dayKey(now)),
    mine: avg(within(thisMon)),
  };
}

export default { MIN_RUNS, SPEED_WEEKS, KEEP_WEEKS, BAND_SHARE, BAND_MIN, SPAR_NAME, SPAR_RUNS, SPAR_START, SPAR_SHARES, inBand, changeText, weekText, practicedToday, waitingText, sparShare, sparPracticed, sparring };
