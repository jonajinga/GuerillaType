/* Missions and campaigns (plans/guerrilla-theme.md, item 3; the owner,
   22 November 2026: "Daily goals stay exactly as they are. Missions are
   added beside them: daily, weekly, monthly and annual, each a short set
   of tasks (for example "15 minutes, or three quotes at 95%"). A week of
   dailies completes a campaign.").

   A mission is two or three tasks. Doing every one of them completes it
   ("15 minutes, and three quotes at 95%"), from this day, week, month
   and year on (ALL_FROM: the owner, November 29, 2026, "Make both
   required" and "Same for this week and this month and this year").
   A period before ALL_FROM was done by any one task, and still is, so
   nothing earned then changes; a mission already banked
   (profile.depot.banked, engine/depot.js) stays done too, so coins
   already earned are never taken back. There is one mission for
   each day, week (Monday to Sunday), month and year, by the device's own
   calendar, as the daily goal and the streak count days. A campaign is a
   week: finishing the daily mission on all seven of its days completes
   it.

   Nothing is stored. Which mission a period has is worked out from its
   date alone, so everyone sees the same mission on the same day and a
   page drawn twice says the same thing; whether it is done, and how far
   each task has come, is counted from what the profile already holds:
     profile.daily     each day's runs, time and characters, the
                       games' rounds, time and characters, and the
                       ranked runs, duels and races (`ranked`, since
                       release 206)
                       (engine/session-recorder.js, games/shell.js);
     profile.sessions  the runs themselves (mode, speed, accuracy, when),
                       the last SESSIONS_CAP of them (engine/limits.js).
   So missions work in both builds, follow a profile through sync with an
   account as its runs do, and need nothing new on any server. A run that
   failed a rule is not saved and does not count; a run flagged as faster
   than a person types (suspect) counts toward nothing, as everywhere.

   Targets suit a beginner and a fast typist alike: time, runs, days, the
   kinds of practice and accuracy, which anyone can reach by slowing
   down. The one task about speed is measured against the person's own
   usual speed (the median of their last USUAL_RUNS runs before the
   period began), never a fixed number.

   Each mission and campaign has an id that never changes for its period
   ("daily:2026-11-23", "weekly:2026-11-23" for the week that starts on
   that Monday, "monthly:2026-11", "annual:2026", "campaign:2026-11-23"),
   so a later release can reward each once (plans/guerrilla-theme.md,
   item 5: GuerillaCoin, 10 for a daily, 50 a weekly, 200 a monthly,
   1,000 an annual and 100 a campaign) without changing anything here.

   Repeatable play (release 206; the owner's decision of November 29,
   2026, plans/coins.md, C1): games, ranked runs, duels and races pay
   only through missions, at the mission's usual reward, never per play.
   Games were in the pools from the start. Ranked runs, duels and races
   join the weekly and monthly pools from the week of November 30, 2026
   and from December 2026 (ERAS, below), so every period before keeps
   the mission it had. They are one task, since a profile records them
   alike (a run of the page's "ranked" context, counted in each day's
   `ranked`); who won a duel or a race is not recorded in a profile, so
   no task asks for a win. Each needs an account, so each such task
   names an equal one anyone can do (`instead`): shown in its place with
   accounts off or signed out (missionOf's `accounts`), and counted
   either way, so the period's mission, its reward and what completes it
   are the same for everyone, and the coins a period earns never depend
   on whether the page knew you were signed in.

   Pure: no DOM, no storage. scripts/check-missions.mjs tests it in node. */

import { localDayIso } from "../util/format.js";

export const KINDS = ["daily", "weekly", "monthly", "annual"];
/* The runs a usual speed is read from, and the fewest it needs. */
export const USUAL_RUNS = 20;
export const USUAL_MIN = 5;

/* ---------------------------------------------------------------- *
 * The calendar                                                       *
 * ---------------------------------------------------------------- */

const at0 = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayOf = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };

/* The Monday that starts the week of `d`. */
export function weekStart(d = new Date()) {
  const x = at0(d);
  return addDays(x, -((x.getDay() + 6) % 7));
}

/* The four periods that hold `now`: { kind, key, id, from, to } with
   `from` and `to` the first and last day, as YYYY-MM-DD. */
export function periodsOf(now = new Date()) {
  const d = at0(now);
  const w = weekStart(d);
  const m0 = new Date(d.getFullYear(), d.getMonth(), 1);
  const m1 = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const y0 = new Date(d.getFullYear(), 0, 1);
  const y1 = new Date(d.getFullYear(), 11, 31);
  const iso = localDayIso;
  const make = (kind, key, from, to) => ({ kind, key, id: `${kind}:${key}`, from: iso(from), to: iso(to) });
  return {
    daily: make("daily", iso(d), d, d),
    weekly: make("weekly", iso(w), w, addDays(w, 6)),
    monthly: make("monthly", iso(d).slice(0, 7), m0, m1),
    annual: make("annual", String(d.getFullYear()), y0, y1),
  };
}

/* Every day from `from` to `to`, as YYYY-MM-DD. */
export function daysFrom(from, to) {
  const out = [];
  for (let d = dayOf(from), end = dayOf(to); d <= end; d = addDays(d, 1)) out.push(localDayIso(d));
  return out;
}

/* ---------------------------------------------------------------- *
 * The pools, written fresh for this site                             *
 * ---------------------------------------------------------------- */

/* A task: { t, n } and, for some, `mode` or `acc`.
     minutes   minutes of typing, the games' typing time included
     runs      runs finished, the games' rounds included
     words     words typed (five characters to a word)
     days      days with a run or a round
     games     rounds of the games
     mode      runs of one kind (`mode`), at `acc` percent or better if given
     acc       runs of any kind at `acc` percent accuracy or better
     usual     runs at your usual speed or faster
     kinds     different kinds of practice (each mode, and the games)
     dailies   days whose daily mission is done
     campaigns campaigns completed (weeks whose Sunday is in the period)
     ranked    ranked runs, duels and races (accounts only: each names its
               equal, `instead`, for everyone else)
   The daily pool's tasks are counted from the runs; the monthly and
   annual pools only from each day's totals, which a profile keeps for
   every day, so a long period never loses a run to the cap on runs. */
const T = (t, n, more = {}) => ({ t, n, ...more });
export const POOLS = {
  daily: [
    [T("minutes", 15), T("mode", 3, { mode: "quote", acc: 95 })],
    [T("mode", 1, { mode: "lesson" }), T("minutes", 10)],
    [T("runs", 5), T("usual", 1)],
    [T("games", 2), T("mode", 2, { mode: "quote" })],
    [T("acc", 3, { acc: 97 }), T("minutes", 15)],
    [T("mode", 1, { mode: "book" }), T("runs", 4)],
    [T("mode", 1, { mode: "poem" }), T("mode", 2, { mode: "time" })],
    [T("kinds", 3), T("minutes", 20)],
    [T("usual", 2), T("mode", 2, { mode: "lesson" })],
    [T("mode", 3, { mode: "words" }), T("games", 3)],
    [T("mode", 1, { mode: "parable" }), T("acc", 2, { acc: 98 })],
    [T("minutes", 10), T("mode", 2, { mode: "idiom" })],
  ],
  weekly: [
    [T("days", 4), T("minutes", 60)],
    [T("mode", 5, { mode: "lesson" }), T("mode", 10, { mode: "quote", acc: 95 })],
    [T("runs", 25), T("dailies", 4)],
    [T("games", 8), T("mode", 5, { mode: "book" })],
    [T("acc", 10, { acc: 97 }), T("minutes", 90)],
    [T("kinds", 5), T("days", 5)],
    [T("usual", 5), T("runs", 20)],
    [T("mode", 3, { mode: "poem" }), T("words", 2000)],
    /* From the week of November 30, 2026 (ERAS). */
    [T("ranked", 3, { instead: T("usual", 3) }), T("minutes", 60)],
    [T("games", 6), T("ranked", 5, { instead: T("kinds", 4) })],
  ],
  monthly: [
    [T("days", 12), T("minutes", 300)],
    [T("runs", 100), T("dailies", 10)],
    [T("campaigns", 1), T("days", 15)],
    [T("words", 10000), T("minutes", 240)],
    [T("games", 20), T("dailies", 12)],
    [T("minutes", 360), T("runs", 80)],
    /* From December 2026 (ERAS). */
    [T("ranked", 10, { instead: T("games", 15) }), T("days", 12)],
    [T("games", 25), T("ranked", 15, { instead: T("runs", 60) })],
  ],
  annual: [
    [T("days", 100), T("minutes", 1800), T("campaigns", 4)],
    [T("dailies", 60), T("runs", 1000), T("words", 100000)],
    [T("days", 120), T("minutes", 2400), T("campaigns", 6)],
  ],
};

/* A small hash and generator, so a date picks the same mission
   everywhere: FNV-1a, then mulberry32. */
export function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* A pool shuffled anew for each round through it, seeded by the round,
   so every mission comes up once a round. Where one round ends and the
   next begins, a mission that would come twice in a row changes places
   with the one after it (every pool has three or more). */
function shuffled(kind, round, n) {
  const order = Array.from({ length: n }, (_, i) => i);
  const r = rng(hash(`${kind}:${round}`));
  for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  return order;
}
function inTurn(kind, index, n, before = null) {
  const round = Math.floor(index / n), at = index - round * n;
  const order = shuffled(kind, round, n);
  const last = round === 0 && before != null ? before : shuffled(kind, round - 1, n)[n - 1];
  if (order[0] === last) [order[0], order[1]] = [order[1], order[0]];
  return order[at];
}
/* Weeks counted from a Monday, months and years from year 0. */
const EPOCH_MONDAY = Date.UTC(2026, 0, 5);
const weekIndex = (key) => { const [y, m, d] = key.split("-").map(Number); return Math.round((Date.UTC(y, m - 1, d) - EPOCH_MONDAY) / (7 * 86400000)); };

/* When a pool grew. A period before `from` picks from the first `n`
   missions of its pool exactly as it always did (the pool only ever
   grows at its end, so those keep their places), and a period from
   `from` on picks from the whole pool, in its own turn counted from
   `from`, never the mission of the period before it. So a past week's
   or month's mission never changes when missions are added. */
export const ERAS = Object.freeze({
  weekly: Object.freeze([{ from: "2026-11-30", n: 8 }]),
  monthly: Object.freeze([{ from: "2026-12", n: 6 }]),
});
const indexOf = (kind, key) => {
  if (kind === "weekly") return weekIndex(key);
  if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return y * 12 + (m - 1); }
  return Number(key);
};
function pickIn(kind, index, eras, total) {
  /* The latest era that has begun by `index`, if any. */
  let e = -1;
  for (let i = 0; i < eras.length; i++) if (index >= eras[i].at) e = i;
  if (e < 0) return inTurn(kind, index, eras.length ? eras[0].n : total);
  const start = eras[e].at;
  const n = e + 1 < eras.length ? eras[e + 1].n : total;
  const before = pickIn(kind, start - 1, eras, total);
  return inTurn(`${kind}@${eras[e].from}`, index - start, n, before);
}

/* Which of its pool a period's mission is. A week's seven dailies are
   seven different missions: the daily pool shuffled by the week, one a
   day. A week's, a month's and a year's mission come in turn from their
   pools, so none is the same as the one before. */
export function pickOf(kind, key) {
  const pool = POOLS[kind];
  if (kind === "daily") {
    const w = localDayIso(weekStart(dayOf(key)));
    const order = shuffled("daily-week", w, pool.length);
    return order[(dayOf(key).getDay() + 6) % 7];
  }
  const eras = (ERAS[kind] || []).map((x) => ({ ...x, at: indexOf(kind, x.from) }));
  return pickIn(kind, indexOf(kind, key), eras, pool.length);
}

/* From when a mission needs every task, by kind: the day, the week
   (its Monday), the month and the year of release 206. Keys of these
   forms compare as strings. */
export const ALL_FROM = Object.freeze({ daily: "2026-11-29", weekly: "2026-11-23", monthly: "2026-11", annual: "2026" });
export const allNeeded = (kind, key) => !!ALL_FROM[kind] && String(key) >= ALL_FROM[kind];

/* Which runs count toward a mission's tasks, from the same start
   dates: one of 15 seconds, ten words, or a whole text
   (engine/run-counts.js, shared with the achievements). */
export { MIN_MS, MIN_CHARS, WHOLE_TEXT_MODES, countsAsRun as countsForMissions } from "./run-counts.js";
import { countsAsRun as countsForMissions } from "./run-counts.js";

/* ---------------------------------------------------------------- *
 * The words                                                          *
 * ---------------------------------------------------------------- */

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const num = (n) => (n >= 0 && n <= 10 && Number.isInteger(n) ? WORDS[n] : Math.floor(n).toLocaleString("en-US"));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, one, many) => (n === 1 ? one : many);
const MODE_WORDS = {
  quote: ["quote", "quotes"], lesson: ["lesson", "lessons"], book: ["page of a book", "pages of a book"],
  poem: ["poem", "poems"], idiom: ["idiom", "idioms"], parable: ["parable", "parables"],
  time: ["timed test", "timed tests"], words: ["word test", "word tests"],
};
/* Where each task is done: a plain link. None for days, dailies and
   campaigns, which are done by doing the others. */
const MODE_HREF = {
  quote: "/practice/?mode=quote", lesson: "/lessons/", book: "/library/", poem: "/poetry/",
  idiom: "/idioms/", parable: "/parables/", time: "/practice/?mode=time&duration=60", words: "/practice/?mode=words&words=25",
};
const hoursText = (min) => (min % 60 ? `${num(min)} minutes` : `${num(min / 60)} ${plural(min / 60, "hour", "hours")}`);

/* What a task asks, in a few words: "Type for 15 minutes", "Type three
   quotes at 95% accuracy or better". */
export function taskText(task) {
  const n = task.n;
  switch (task.t) {
    case "minutes": return `Type for ${n >= 120 ? hoursText(n) : `${num(n)} ${plural(n, "minute", "minutes")}`}`;
    case "runs": return `Finish ${num(n)} ${plural(n, "run", "runs")}`;
    case "words": return `Type ${num(n)} words`;
    case "days": return `Practice on ${num(n)} days`;
    case "games": return `Play ${num(n)} ${plural(n, "round", "rounds")} of a game`;
    case "mode": {
      const [one, many] = MODE_WORDS[task.mode] || [task.mode, task.mode];
      const what = n === 1 ? `${/^[aeiou]/.test(one) ? "an" : "a"} ${one}` : `${num(n)} ${many}`;
      return `Type ${what}${task.acc ? ` at ${task.acc}% accuracy or better` : ""}`;
    }
    case "acc": return `Finish ${n === 1 ? "a run" : `${num(n)} runs`} at ${task.acc}% accuracy or better`;
    case "usual": return `Finish ${n === 1 ? "a run" : `${num(n)} runs`} at your usual speed or faster`;
    case "kinds": return `Practice ${num(n)} kinds of typing`;
    case "dailies": return `Finish the daily mission on ${num(n)} days`;
    case "campaigns": return n === 1 ? "Complete a campaign" : `Complete ${num(n)} campaigns`;
    case "ranked": return n === 1 ? "Finish a ranked run, a duel, or a race" : `Finish ${num(n)} ranked runs, duels, or races`;
    default: return "";
  }
}

/* The unit a task's count is in, for "7 of 15 minutes". */
function unitOf(task, n) {
  switch (task.t) {
    case "minutes": return plural(n, "minute", "minutes");
    case "runs": case "acc": case "usual": case "ranked": return plural(n, "run", "runs");
    case "words": return "words";
    case "days": case "dailies": return plural(n, "day", "days");
    case "games": return plural(n, "round", "rounds");
    case "mode": return (MODE_WORDS[task.mode] || ["", ""])[n === 1 ? 0 : 1];
    case "kinds": return plural(n, "kind", "kinds");
    case "campaigns": return plural(n, "campaign", "campaigns");
    default: return "";
  }
}

export function taskHref(task) {
  if (task.t === "mode") return MODE_HREF[task.mode] || "/practice/";
  if (task.t === "games") return "/games/";
  if (task.t === "kinds") return "/modes/";
  if (task.t === "ranked") return "/ranked/";
  if (["minutes", "runs", "words", "acc", "usual"].includes(task.t)) return "/practice/";
  return "";
}

/* A mission's tasks as one line: "Type for 15 minutes, and type three
   quotes at 95% accuracy or better." With `all` false (a period before
   ALL_FROM), joined with "or", as any one did it. */
export function missionText(tasks, all = true) {
  const w = all ? "and" : "or";
  const t = tasks.map((x, i) => (i ? taskText(x).charAt(0).toLowerCase() + taskText(x).slice(1) : taskText(x)));
  return `${t.length > 2 ? `${t.slice(0, -1).join(", ")}, ${w} ${t[t.length - 1]}` : t.join(`, ${w} `)}.`;
}

/* ---------------------------------------------------------------- *
 * Counting                                                           *
 * ---------------------------------------------------------------- */

const n0 = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const counted = (s) => s && typeof s === "object" && !s.suspect && typeof s.at === "string" && n0(s.chars) > 0;

/* What the profile holds, by day, read once: { days: Map(day -> totals),
   runs: Map(day -> [run]), sorted: [run] oldest first }. */
export function indexProfile(profile) {
  const p = profile && typeof profile === "object" ? profile : {};
  const days = new Map();
  const daily = p.daily && typeof p.daily === "object" ? p.daily : {};
  for (const [day, b] of Object.entries(daily)) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !b || typeof b !== "object") continue;
    days.set(day, {
      minutes: (n0(b.timeMs) + n0(b.gameMs)) / 60000,
      words: (n0(b.chars) + n0(b.gameChars)) / 5,
      runs: n0(b.sessions) + n0(b.games),
      games: n0(b.games),
      ranked: n0(b.ranked),
      sessions: n0(b.sessions),
      /* The runs too short to count (engine/run-counts.js), from
         release 206 on. */
      short: n0(b.short),
    });
  }
  const runs = new Map();
  const sorted = (Array.isArray(p.sessions) ? p.sessions : []).filter(counted)
    .map((s) => ({ at: Date.parse(s.at), day: localDayIso(new Date(s.at)), mode: String(s.mode || ""), acc: Number(s.acc), wpm: Number(s.wpm), ok: countsForMissions(s) }))
    .filter((s) => Number.isFinite(s.at))
    .sort((a, b) => a.at - b.at);
  for (const s of sorted) {
    if (!runs.has(s.day)) runs.set(s.day, []);
    runs.get(s.day).push(s);
  }
  /* Missions already banked stay done (ALL_FROM). */
  const dep = p.depot && typeof p.depot === "object" ? p.depot : {};
  const banked = new Set(dep.banked && typeof dep.banked === "object" ? Object.keys(dep.banked).filter((id) => dep.banked[id]) : []);
  return { days, runs, sorted, banked, cache: new Map() };
}

/* Your usual speed before a day began: the median of your last
   USUAL_RUNS counted runs before it, or null with fewer than USUAL_MIN. */
export function usualSpeed(idx, from) {
  const start = dayOf(from).getTime();
  const before = [];
  for (let i = idx.sorted.length - 1; i >= 0 && before.length < USUAL_RUNS; i--) {
    const s = idx.sorted[i];
    if (s.at < start && s.wpm > 0) before.push(s.wpm);
  }
  if (before.length < USUAL_MIN) return null;
  before.sort((a, b) => a - b);
  const m = before.length >> 1;
  return before.length % 2 ? before[m] : (before[m - 1] + before[m]) / 2;
}

/* The mission of a period: { kind, key, id, from, to, pick, tasks,
   also }. `tasks` are the ones shown: with `accounts` false (the build
   without accounts, or nobody signed in), a task that needs an account
   gives its place to its equal (`instead`). `also` holds the other of
   each such pair, counted but not shown, so the mission is done by the
   same tasks for everyone and the ledger (engine/depot.js) never
   depends on who the page thought was signed in. Each holds `at`, the
   place of the task it stands behind. */
const plain = (t) => { const { instead, ...rest } = t; return { ...rest }; };
export function missionOf(period, accounts = false) {
  const pick = pickOf(period.kind, period.key);
  const tasks = [], also = [];
  for (const t of POOLS[period.kind][pick]) {
    if (!t.instead) { tasks.push(plain(t)); continue; }
    const [shown, hidden] = accounts ? [plain(t), plain(t.instead)] : [plain(t.instead), plain(t)];
    also.push({ ...hidden, at: tasks.length });
    tasks.push(shown);
  }
  return { ...period, pick, tasks, also, all: allNeeded(period.kind, period.key) };
}

function dayPeriod(day) {
  return { kind: "daily", key: day, id: `daily:${day}`, from: day, to: day };
}

/* Is the daily mission of `day` done? Kept in the index's cache, since
   weeks, months and the year ask about the same days. */
export function dailyDone(idx, day) {
  const k = `d:${day}`;
  if (idx.cache.has(k)) return idx.cache.get(k);
  const done = progressOf(missionOf(dayPeriod(day)), idx).done;
  idx.cache.set(k, done);
  return done;
}

/* The campaign of the week that starts on `monday`: its seven marks
   ({ day, done, future, today }) and whether it is complete. */
export function campaignOf(idx, monday, now = new Date()) {
  const today = localDayIso(now);
  const days = daysFrom(monday, localDayIso(addDays(dayOf(monday), 6)));
  const marks = days.map((day) => ({ day, today: day === today, future: day > today, done: day <= today && dailyDone(idx, day) }));
  const count = marks.filter((m) => m.done).length;
  return { id: `campaign:${monday}`, key: monday, from: days[0], to: days[6], marks, count, done: count === 7 };
}

/* How many campaigns ended (on a Sunday) from `from` to `to` complete. */
function campaignsIn(idx, from, to, now) {
  let n = 0;
  const today = localDayIso(now);
  for (let w = weekStart(dayOf(from)); localDayIso(w) <= to; w = addDays(w, 7)) {
    const sun = localDayIso(addDays(w, 6));
    if (sun < from || sun > to || sun > today) continue;
    if (campaignOf(idx, localDayIso(w), now).done) n++;
  }
  return n;
}

/* How far one task has come over a period's days up to today. */
function countTask(task, period, idx, now) {
  const today = localDayIso(now);
  const days = daysFrom(period.from, period.to < today ? period.to : today);
  const sum = (f) => days.reduce((a, d) => a + (idx.days.has(d) ? f(idx.days.get(d)) : 0), 0);
  /* From the start dates (`all`), only the runs countsForMissions
     takes. Before, every run, as it always was. */
  const fair = !!period.all;
  const runsIn = () => days.flatMap((d) => idx.runs.get(d) || []).filter((s) => !fair || s.ok);
  /* A day's runs: from the runs themselves while the profile keeps all
     of that day's, else the day's runs less its short ones (`short`,
     kept from release 206 on). The games' rounds count as they are: a
     round is whole. */
  const dayRuns = (d) => {
    const b = idx.days.get(d);
    if (!b) return 0;
    if (!fair) return b.runs;
    const kept = idx.runs.get(d) || [];
    if (kept.length >= b.sessions) return kept.filter((s) => s.ok).length + b.games;
    return Math.max(0, b.sessions - b.short) + b.games;
  };
  switch (task.t) {
    case "minutes": return { count: sum((b) => b.minutes) };
    case "runs": return { count: days.reduce((a, d) => a + dayRuns(d), 0) };
    case "words": return { count: sum((b) => b.words) };
    case "games": return { count: sum((b) => b.games) };
    case "ranked": return { count: sum((b) => b.ranked) };
    case "days": return { count: days.filter((d) => idx.days.has(d) && idx.days.get(d).runs > 0).length };
    case "mode": return { count: runsIn().filter((s) => s.mode === task.mode && (!task.acc || s.acc >= task.acc)).length };
    case "acc": return { count: runsIn().filter((s) => s.acc >= task.acc).length };
    case "usual": {
      const usual = usualSpeed(idx, period.from);
      return { count: runsIn().filter((s) => usual == null || s.wpm >= usual).length, usual };
    }
    case "kinds": {
      const kinds = new Set(runsIn().map((s) => s.mode).filter(Boolean));
      if (sum((b) => b.games) > 0) kinds.add("game");
      return { count: kinds.size, kinds: [...kinds] };
    }
    case "dailies": return { count: days.filter((d) => dailyDone(idx, d)).length };
    case "campaigns": return { count: campaignsIn(idx, period.from, period.to, now) };
    default: return { count: 0 };
  }
}

/* A mission with each task's count: tasks [{ ...task, text, href,
   count, met, progress }], and `done` once every task is met (`all`,
   from ALL_FROM), or any one before it, or once the mission is banked.
   A task and its equal are one task: either meets it. `progress`
   is the words for the count: "7 of 15 minutes", "Done". */
export function progressOf(mission, idx, now = null) {
  /* A past period is counted to its end; today's up to now. */
  const at = now || dayOf(mission.to);
  const count1 = (task) => {
    const c = countTask(task, mission, idx, at);
    const count = Math.floor(c.count);
    const met = count >= task.n;
    return {
      ...task, ...c, count, met,
      text: taskText(task),
      href: taskHref(task),
      progress: met ? "Done" : `${count.toLocaleString("en-US")} of ${task.n.toLocaleString("en-US")} ${unitOf(task, task.n)}`,
    };
  };
  const tasks = mission.tasks.map(count1);
  /* The equal of a task shown is counted too (missionOf). When it is met
     and the task shown is not, it takes that place, shown as Done, so a
     mission done never shows no task done. */
  for (const task of mission.also || []) {
    const c = count1(task);
    if (c.met && !tasks[task.at].met) tasks[task.at] = c;
  }
  const met = tasks.filter((t) => t.met).length;
  const banked = !!(idx.banked && idx.banked.has(mission.id));
  return { ...mission, tasks, done: mission.all ? met === tasks.length || banked : met > 0 || banked };
}

/* Everything the Missions page shows, as of `now`: the four missions,
   this week's campaign, and how many campaigns this profile has
   completed in the days it keeps. `accounts`: the build has accounts
   and someone is signed in, so a ranked task is shown as itself. */
export function missionsNow(profile, now = new Date(), { accounts = false } = {}) {
  const idx = indexProfile(profile);
  const per = periodsOf(now);
  const out = { idx };
  for (const k of KINDS) out[k] = progressOf(missionOf(per[k], accounts), idx, now);
  out.campaign = campaignOf(idx, per.weekly.key, now);
  out.campaignsWon = campaignsWonOf(idx, now);
  return out;
}

/* Campaigns completed, every week from the first day the profile keeps
   to this one. */
export function campaignsWonOf(idx, now = new Date()) {
  const first = [...idx.days.keys()].filter((d) => idx.days.get(d).runs > 0).sort()[0];
  return first ? campaignsIn(idx, first, localDayIso(now), now) : 0;
}

/* The ids of every mission and campaign done as of `now`, for the
   results card, which compares the set before a run is saved with the
   set after it. */
export function doneIds(profile, now = new Date()) {
  const idx = indexProfile(profile);
  const per = periodsOf(now);
  const ids = new Set();
  for (const k of KINDS) if (progressOf(missionOf(per[k]), idx, now).done) ids.add(per[k].id);
  const c = campaignOf(idx, per.weekly.key, now);
  if (c.done) ids.add(c.id);
  return { ids, campaign: c };
}

/* The one line on the results card for what a run completed, or "".
   Short enough for one line on a phone:
     "Daily mission done: 4 of 7 days this week."
     "Daily mission done. Campaign complete."
     "Daily and weekly missions done."
   `before` and `after` are doneIds' answers. */
export function missionLine(before, after) {
  if (!before || !after) return "";
  const fresh = [...after.ids].filter((id) => !before.ids.has(id));
  if (!fresh.length) return "";
  const kinds = KINDS.filter((k) => fresh.some((id) => id.startsWith(`${k}:`)));
  const campaign = fresh.some((id) => id.startsWith("campaign:"));
  const names = kinds.map((k, i) => (i ? k : cap(k)));
  const list = names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and ");
  const head = names.length ? `${list} ${names.length === 1 ? "mission" : "missions"} done` : "";
  if (campaign) return head ? `${head}. Campaign complete.` : "Campaign complete.";
  if (kinds.length === 1 && kinds[0] === "daily") return `${head}: ${after.campaign.count} of 7 days this week.`;
  return `${head}.`;
}

/* The short names of the days, Monday first, for the campaign's marks. */
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
