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
   week: finishing the daily mission on any five of its seven days
   completes it (from the week of December 21, 2026, CAMPAIGN_FIVE_FROM;
   a week before it asked for all seven, and still does). The year's
   mission runs from a person's own first day (yearPeriod), so nobody who
   starts in the fall is asked for a year's typing in a few weeks.

   Nothing is stored. Which mission a period has is worked out from its
   date alone, so everyone sees the same mission on the same day and a
   page drawn twice says the same thing; whether it is done, and how far
   each task has come, is counted from what the profile already holds:
     profile.daily     each day's runs, time and characters, the
                       games' rounds, time and characters, and the
                       ranked runs, duels, and races (`ranked`, since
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
   2026, plans/coins.md, C1): games, ranked runs, duels, and races pay
   only through missions, at the mission's usual reward, never per play.
   Games were in the pools from the start. Ranked runs, duels, and races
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

   Release 223 (plans/missions.md, M1): the pools reach the whole
   library, from the dictionary to the games one by one, in step for the
   day, the week, the month, and the year (ERAS: every period before
   keeps the mission it had). Three tasks are measured against your own
   record: your weak keys' practice (`weak`), last week's accuracy
   (`lastacc`) and a new personal best (`pb`). With no record yet, the
   first two fall back to a fixed task and say so (`fallback`). Each
   period also has a second mission fixed by its date (altOf), the same
   for everyone; a person may swap to it once, for the same reward. The
   swap is the one thing a person chooses here, kept in
   profile.depot.swaps (engine/depot.js, withSwap), which follows the
   profile through sync as a union, so a swap on one device is a swap
   on all of them.

   Pure: no DOM, no storage. scripts/check-missions.mjs tests it in node. */

import { localDayIso } from "../util/format.js";
import { localSeasonOf, seasonDays, seasonTitle, shiftSeason, isSeasonKey } from "./seasons.js";

export const KINDS = ["daily", "weekly", "monthly", "annual"];
/* The runs a usual speed is read from, and the fewest it needs. */
export const USUAL_RUNS = 20;
export const USUAL_MIN = 5;
/* The games, one by one (src/_data/games.js, checked by
   scripts/check-missions.mjs): each one's name and page. A round of each
   is counted in each day's totals, `g_<id>` (games/shell.js, gameField),
   added up by sync (sync/merge.js, ADDITIVE), from release 223 on. */
export const GAMES = Object.freeze({
  catch: { name: "Catch the Word", href: "/practice/game/" },
  race: { name: "Typing Race", href: "/practice/race/" },
  boss: { name: "Boss Battle", href: "/practice/boss/" },
  storm: { name: "Punctuation Storm", href: "/practice/storm/" },
  stars: { name: "Star Shooter", href: "/practice/star-shooter/" },
  golf: { name: "Typing Golf", href: "/practice/typing-golf/" },
  skyline: { name: "Skyline Guard", href: "/practice/guard/" },
  ciphers: { name: "Ciphers", href: "/practice/ciphers/" },
  fireworks: { name: "Fireworks", href: "/practice/fireworks/" },
  fire: { name: "Keep the Fire", href: "/practice/keep-the-fire/" },
  starbystar: { name: "Star by Star", href: "/practice/star-by-star/" },
  worldbyworld: { name: "World by World", href: "/practice/world-by-world/" },
  offtheearth: { name: "Off the Earth", href: "/practice/off-the-earth/" },
  crew: { name: "All Hands", href: "/practice/all-hands/" },
  comingtolight: { name: "Coming to Light", href: "/practice/coming-to-light/" },
});
export const gameField = (id) => `g_${id}`;
export const GAME_FIELDS = Object.freeze(Object.keys(GAMES).map(gameField));
/* The accuracy a run needs for `lastacc` when last week has fewer than
   USUAL_MIN runs, and the most it ever asks (a week typed at 100% asks
   98%, which slowing down reaches). */
export const LASTACC_FIXED = 90;
export const LASTACC_MAX = 98;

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

/* The first day a profile keeps with a run in it, or null. */
export const firstDayOf = (idx) => {
  let first = null;
  for (const [d, t] of idx.days) if (t.runs > 0 && (!first || d < first)) first = d;
  return first;
};
/* A person's own year. It begins on the day of the year they first typed
   and ends the day before that day comes round again; its key is the
   year it begins in, so its id is the one it always had. 2026 began on
   January 1 for everyone, and runs on to a person's own day in 2027, so
   nothing counted toward it is lost; a year before it is the calendar's.
   With no run yet (`first` null) it is the calendar year. */
export const YEAR_OWN_FROM = 2026;
const yearDay = (y, first) => { const [, m, d] = first.split("-").map(Number); return new Date(y, m - 1, d); };
export function yearPeriod(key, first = null) {
  const y = Number(key);
  const own = !!first && y >= YEAR_OWN_FROM;
  const from = own && y > YEAR_OWN_FROM ? localDayIso(yearDay(y, first)) : `${y}-01-01`;
  const to = own ? localDayIso(addDays(yearDay(y + 1, first), -1)) : `${y}-12-31`;
  return { kind: "annual", key: String(y), id: `annual:${y}`, from, to };
}
/* The key of the year that holds a day. */
export function yearKeyOf(day, first = null) {
  const y = Number(String(day).slice(0, 4));
  return String(!first || y <= YEAR_OWN_FROM || day >= localDayIso(yearDay(y, first)) ? y : y - 1);
}

/* The four periods that hold `now`: { kind, key, id, from, to } with
   `from` and `to` the first and last day, as YYYY-MM-DD. `first` is the
   person's first day (firstDayOf), for the year. */
export function periodsOf(now = new Date(), first = null) {
  const d = at0(now);
  const w = weekStart(d);
  const m0 = new Date(d.getFullYear(), d.getMonth(), 1);
  const m1 = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const iso = localDayIso;
  const make = (kind, key, from, to) => ({ kind, key, id: `${kind}:${key}`, from: iso(from), to: iso(to) });
  return {
    daily: make("daily", iso(d), d, d),
    weekly: make("weekly", iso(w), w, addDays(w, 6)),
    monthly: make("monthly", iso(d).slice(0, 7), m0, m1),
    annual: yearPeriod(yearKeyOf(iso(d), first), first),
  };
}

/* Every day from `from` to `to`, as YYYY-MM-DD. Kept once written: a
   run's end counts each task of the year's mission several times over,
   and writing out the year each time took a slow phone longer than
   saving the run (plans/motion-2.md, M9). */
const spans = new Map();
function daysIn(from, to) {
  const key = `${from} ${to}`;
  let out = spans.get(key);
  if (!out) {
    out = [];
    for (let d = dayOf(from), end = dayOf(to); d <= end; d = addDays(d, 1)) out.push(localDayIso(d));
    if (spans.size > 400) spans.clear();
    spans.set(key, out);
  }
  return out;
}
export const daysFrom = (from, to) => daysIn(from, to).slice();

/* ---------------------------------------------------------------- *
 * The pools, written fresh for this site                             *
 * ---------------------------------------------------------------- */

/* A task: { t, n } and, for some, `mode` or `acc`.
     minutes   minutes of typing, the games' typing time included
     runs      runs finished, the games' rounds included
     words     words typed (five characters to a word)
     days      days with a run (a day of games alone is not one)
     games     rounds of the games
     mode      runs of one kind (`mode`), at `acc` percent or better if given
     acc       runs of any kind at `acc` percent accuracy or better
     usual     runs at your usual speed or faster
     kinds     different kinds of practice (each mode, and the games)
     dailies   days whose daily mission is done
     campaigns campaigns completed (weeks whose Sunday is in the period)
     ranked    ranked runs, duels, and races (accounts only: each names its
               equal, `instead`, for everyone else)
   From release 223 (M1):
     dict      dictations (pages/dictation-run.js: the run's `dict`)
     code      timed or word tests on a code word list (`lang` code-...)
     game      rounds of one game (`game`), from each day's g_<id>
     gameKinds different games played, from each day's g_<id>
     weak      runs of adaptive practice, which draws your weak keys;
               any run while you have fewer than USUAL_MIN before the
               period (`fallback`)
     lastacc   runs at last week's accuracy or better (the middle of last
               week's runs, at most LASTACC_MAX); at LASTACC_FIXED while
               last week has fewer than USUAL_MIN runs (`fallback`)
     pb        runs that set a personal best (each day's `pbs`; before
               release 243, profile.testBests, each with its day)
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
    /* From December 7, 2026 (ERAS): the whole library, the games one
       by one, and three tasks against your own record. */
    [T("mode", 2, { mode: "dictionary" }), T("minutes", 10)],
    [T("mode", 3, { mode: "proverb" }), T("acc", 2, { acc: 96 })],
    [T("mode", 3, { mode: "riddle" }), T("runs", 5)],
    [T("mode", 1, { mode: "wikipedia" }), T("minutes", 10)],
    [T("dict", 2), T("minutes", 10)],
    [T("mode", 2, { mode: "numbers" }), T("runs", 4)],
    [T("code", 2), T("minutes", 10)],
    [T("mode", 2, { mode: "parable" }), T("usual", 1)],
    [T("mode", 2, { mode: "rhyme" }), T("games", 2)],
    [T("mode", 1, { mode: "numpad" }), T("minutes", 10)],
    [T("game", 2, { game: "catch" }), T("mode", 2, { mode: "quote" })],
    [T("game", 2, { game: "stars" }), T("minutes", 10)],
    [T("game", 1, { game: "golf" }), T("mode", 1, { mode: "proverb" })],
    [T("game", 1, { game: "ciphers" }), T("acc", 2, { acc: 97 })],
    [T("weak", 3), T("minutes", 10)],
    [T("lastacc", 3), T("runs", 5)],
    [T("pb", 1), T("minutes", 10)],
    [T("game", 1, { game: "skyline" }), T("mode", 2, { mode: "twister" })],
    /* From December 14, 2026 (ERAS; release 270, M2): the days the
       operations need, for a week of one kind (OPERATIONS). */
    [T("mode", 2, { mode: "fact" }), T("minutes", 10)],
    [T("mode", 2, { mode: "twister" }), T("acc", 2, { acc: 96 })],
    [T("game", 1, { game: "boss" }), T("runs", 4)],
    [T("game", 1, { game: "storm" }), T("minutes", 10)],
    [T("game", 1, { game: "race" }), T("mode", 1, { mode: "quote" })],
    [T("mode", 2, { mode: "poem" }), T("minutes", 10)],
    [T("mode", 2, { mode: "book" }), T("minutes", 15)],
    [T("mode", 3, { mode: "idiom" }), T("acc", 2, { acc: 97 })],
    [T("weak", 2), T("mode", 1, { mode: "lesson" })],
    [T("pb", 1), T("mode", 2, { mode: "words" })],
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
    /* From the week of December 7, 2026 (ERAS). */
    [T("mode", 5, { mode: "dictionary" }), T("days", 4)],
    [T("mode", 5, { mode: "proverb" }), T("mode", 5, { mode: "riddle" })],
    [T("mode", 3, { mode: "wikipedia" }), T("minutes", 60)],
    [T("dict", 5), T("days", 4)],
    [T("mode", 4, { mode: "numbers" }), T("mode", 3, { mode: "numpad" })],
    [T("code", 5), T("runs", 20)],
    [T("mode", 4, { mode: "parable" }), T("mode", 4, { mode: "rhyme" })],
    [T("game", 3, { game: "boss" }), T("game", 3, { game: "storm" })],
    [T("game", 3, { game: "race" }), T("games", 8)],
    [T("game", 3, { game: "skyline" }), T("game", 3, { game: "stars" })],
    [T("weak", 8), T("minutes", 60)],
    [T("lastacc", 10), T("days", 4)],
    [T("pb", 3), T("runs", 20)],
    [T("gameKinds", 4), T("minutes", 60)],
    [T("mode", 5, { mode: "fact" }), T("mode", 5, { mode: "twister" })],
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
    /* From January 2027 (ERAS). */
    [T("pb", 5), T("days", 12)],
    [T("game", 10, { game: "catch" }), T("minutes", 240)],
    [T("game", 8, { game: "ciphers" }), T("dailies", 10)],
    [T("gameKinds", 6), T("runs", 80)],
    [T("game", 6, { game: "golf" }), T("days", 12)],
    [T("game", 8, { game: "boss" }), T("words", 10000)],
    [T("game", 10, { game: "stars" }), T("campaigns", 1)],
    [T("pb", 8), T("minutes", 300)],
    [T("game", 8, { game: "skyline" }), T("game", 8, { game: "storm" })],
    [T("game", 10, { game: "race" }), T("days", 15)],
    /* From February 2027 (ERAS): the games that came in December 2026. */
    [T("game", 8, { game: "fireworks" }), T("days", 12)],
    [T("game", 8, { game: "fire" }), T("dailies", 10)],
    [T("game", 8, { game: "starbystar" }), T("runs", 80)],
    [T("game", 8, { game: "worldbyworld" }), T("minutes", 200)],
    /* A run of All Hands is six minutes, so six of them. */
    [T("game", 6, { game: "crew" }), T("minutes", 240)],
    [T("game", 8, { game: "comingtolight" }), T("minutes", 400)],
    [T("game", 5, { game: "offtheearth" }), T("runs", 100)],
  ],
  annual: [
    [T("days", 100), T("minutes", 1800), T("campaigns", 4)],
    [T("dailies", 60), T("runs", 1000), T("words", 100000)],
    [T("days", 120), T("minutes", 2400), T("campaigns", 6)],
    /* From 2027 (ERAS). */
    [T("days", 150), T("pb", 20), T("campaigns", 4)],
    [T("gameKinds", Object.keys(GAMES).length), T("minutes", 2100), T("dailies", 50)],
    [T("dailies", 100), T("games", 200)],
    [T("days", 100), T("campaigns", 8), T("words", 150000)],
    [T("pb", 30), T("runs", 1200), T("days", 120)],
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
   or month's mission never changes when missions are added. Several
   eras stand one after another: each `n` is the pool's size before its
   era began. */
export const ERAS = Object.freeze({
  /* The days from a Monday, so no week mixes two pools. */
  daily: Object.freeze([{ from: "2026-12-07", n: 12 }, { from: "2026-12-14", n: 30 }]),
  weekly: Object.freeze([{ from: "2026-11-30", n: 8 }, { from: "2026-12-07", n: 10 }]),
  monthly: Object.freeze([{ from: "2026-12", n: 6 }, { from: "2027-01", n: 8 }, { from: "2027-02", n: 18 }]),
  annual: Object.freeze([{ from: "2027", n: 3 }]),
});
const indexOf = (kind, key) => {
  if (kind === "weekly") return weekIndex(key);
  if (kind === "monthly") { const [y, m] = key.split("-").map(Number); return y * 12 + (m - 1); }
  return Number(key);
};
const erasOf = (kind) => (ERAS[kind] || []).map((x) => ({ ...x, at: indexOf(kind, x.from) }));
/* The latest era begun by `index`, or -1. */
const eraAt = (eras, index) => { let e = -1; for (let i = 0; i < eras.length; i++) if (index >= eras[i].at) e = i; return e; };
function pickIn(kind, index, eras, total) {
  const e = eraAt(eras, index);
  if (e < 0) return inTurn(kind, index, eras.length ? eras[0].n : total);
  const start = eras[e].at;
  const n = e + 1 < eras.length ? eras[e + 1].n : total;
  const before = pickIn(kind, start - 1, eras, total);
  return inTurn(`${kind}@${eras[e].from}`, index - start, n, before);
}

/* ---------------------------------------------------------------- *
 * Operations (release 270; plans/missions.md, M2, item 6)            *
 * ---------------------------------------------------------------- */

/* From the week of Monday, December 14, 2026, each week's campaign is an
   operation: a name and a shape, such as a different part of the
   library each day, and a short dispatch when the campaign is done.
   It is still seven dailies, any five of them for the campaign's coins (engine/depot.js,
   REWARDS), under the same id (campaign:<Monday>); the operation only
   chooses which seven. `days` are the week's dailies, Monday first, as
   places in POOLS.daily, so each is a mission of the pool with its
   swap and its reward. The week chooses its operation in turn, as a
   week chooses its weekly mission (inTurn), so no two weeks in a row
   share one and everyone has the same operation in the same week. A
   week before OPS_FROM keeps the dailies it always had. An operation
   added later goes at the end of the list, with an era of its own, as
   the pools grow. */
export const OPS_FROM = "2026-12-14";
const OP = (id, name, shape, days, dispatch) => Object.freeze({ id, name, shape, days: Object.freeze(days), dispatch });
export const OPERATIONS = Object.freeze([
  OP("bookshelf", "Operation Bookshelf", "A different part of the library each day.", [5, 6, 10, 11, 13, 14, 15],
    "Shelf after shelf. You typed your way across the library."),
  OP("arcade", "Operation Arcade", "A different game each day.", [22, 23, 24, 25, 29, 32, 33],
    "A different game each day, and you played your way through them."),
  OP("field-notes", "Operation Field Notes", "Facts, numbers, the dictionary, and dictation.", [30, 12, 15, 17, 16, 21, 4],
    "The notes are in. Facts, figures, and words, all typed and filed."),
  OP("steady-hands", "Operation Steady Hands", "Accuracy first, every day.", [4, 10, 13, 25, 31, 37, 27],
    "A week of careful typing. Speed follows accuracy."),
  OP("old-ground", "Operation Old Ground", "A week against your own record.", [26, 27, 28, 2, 8, 38, 39],
    "You met the one opponent who always shows up: yourself."),
  OP("night-watch", "Operation Night Watch", "Time on the keys, every day.", [0, 7, 11, 18, 21, 33, 35],
    "The watch is over. Your hands kept their hours on the keys."),
  OP("signal-corps", "Operation Signal Corps", "Numbers, code, and dictation.", [16, 17, 18, 21, 12, 39, 1],
    "Every signal sent and received: numbers, code, and dictation."),
  OP("quartermaster", "Operation Quartermaster", "A little of everything.", [7, 3, 9, 20, 34, 36, 19],
    "Supplies checked, every kind. The week is stocked."),
  OP("storyteller", "Operation Storyteller", "Fables, rhymes, poems, and books.", [19, 20, 35, 36, 10, 11, 6],
    "A week of stories. The tales are told."),
  OP("drill", "Operation Drill", "Lessons, word tests, and your weak keys.", [1, 8, 9, 26, 38, 6, 2],
    "Drill complete. The basics are sharper than they were on Monday."),
  OP("open-road", "Operation Open Road", "Quotes, riddles, and runs, mile after mile.", [0, 3, 22, 34, 14, 17, 5],
    "The road is behind you, and the miles are typed."),
  OP("wordsmith", "Operation Wordsmith", "Proverbs, idioms, twisters, and the dictionary.", [12, 13, 37, 31, 29, 20, 24],
    "Every word put to work. The forge is cool until next time."),
  OP("record-book", "Operation Record Book", "Personal bests and your usual speed.", [28, 39, 27, 2, 4, 34, 32],
    "The record book is up to date. Stats has every line of it."),
  OP("crossroads", "Operation Crossroads", "A new road each day.", [30, 23, 35, 38, 3, 15, 25],
    "A new road each day, and you took them as they came."),
]);

/* The operation of the week that starts on `monday` (YYYY-MM-DD), or
   null for a week before OPS_FROM. */
export function operationOf(monday) {
  const key = String(monday || "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(key) || key < OPS_FROM) return null;
  const at = weekIndex(key) - weekIndex(OPS_FROM);
  return OPERATIONS[inTurn("operation", at, OPERATIONS.length)];
}

/* How many of its pool a period picks from: the first `n` before an
   era, the whole pool after the last. */
export function poolSize(kind, key) {
  const total = POOLS[kind].length;
  if (kind === "daily") {
    const later = (ERAS.daily || []).filter((x) => String(key) < x.from);
    return later.length ? later[0].n : total;
  }
  const eras = erasOf(kind);
  const e = eraAt(eras, indexOf(kind, key));
  if (e < 0) return eras.length ? eras[0].n : total;
  return e + 1 < eras.length ? eras[e + 1].n : total;
}

/* Which of its pool a period's mission is. A week's seven dailies are
   seven different missions: the daily pool shuffled by the week, one a
   day. A week's, a month's and a year's mission come in turn from their
   pools, so none is the same as the one before. */
export function pickOf(kind, key) {
  if (kind === "daily") {
    const w = localDayIso(weekStart(dayOf(key)));
    const op = operationOf(w);
    if (op) return op.days[(dayOf(key).getDay() + 6) % 7];
    const order = shuffled("daily-week", w, poolSize("daily", key));
    return order[(dayOf(key).getDay() + 6) % 7];
  }
  return pickIn(kind, indexOf(kind, key), erasOf(kind), POOLS[kind].length);
}

/* The second mission of a period, fixed by its date as the first is,
   so everyone has the same pair (M1, item 3). A day's comes from the
   same shuffle of the week as its seven dailies, from the places after
   them, so it is never one of that week's dailies; a week's, a month's
   and a year's is another of the same pool, never the first. */
export function altOf(kind, key) {
  const n = poolSize(kind, key);
  if (kind === "daily") {
    const w = localDayIso(weekStart(dayOf(key)));
    const order = shuffled("daily-week", w, n);
    const d = (dayOf(key).getDay() + 6) % 7;
    /* In an operation's week: the same shuffle, less the operation's
       seven (release 270). */
    const op = operationOf(w);
    if (op) { const rest = order.filter((i) => !op.days.includes(i)); return rest[d % rest.length]; }
    return order[7 + (d % (n - 7))];
  }
  const main = pickOf(kind, key);
  return (main + 1 + (hash(`alt:${kind}:${key}`) % (n - 1))) % n;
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
import { countsAsRun as countsForMissions, isLine, MIN_SECONDS } from "./run-counts.js";
import { paidView } from "./paid.js";

/* ---------------------------------------------------------------- *
 * The words                                                          *
 * ---------------------------------------------------------------- */

const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const num = (n) => (n >= 0 && n <= 10 && Number.isInteger(n) ? WORDS[n] : Math.floor(n).toLocaleString("en-US"));
const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const plural = (n, one, many) => (n === 1 ? one : many);
const MODE_WORDS = {
  quote: ["quote", "quotes"], lesson: ["lesson", "lessons"], book: ["page of a book", "pages of a book"],
  poem: ["poem", "poems"], idiom: ["idiom", "idioms"], parable: ["fable or parable", "fables or parables"],
  time: ["timed test", "timed tests"], words: ["word test", "word tests"],
  dictionary: ["dictionary entry", "dictionary entries"], proverb: ["proverb", "proverbs"], riddle: ["riddle", "riddles"],
  wikipedia: ["part of a Wikipedia article", "parts of Wikipedia articles"], numbers: ["set of numbers and dates", "sets of numbers and dates"],
  numpad: ["number pad run", "number pad runs"], rhyme: ["rhyme", "rhymes"], twister: ["tongue twister", "tongue twisters"], fact: ["fact", "facts"],
};
/* Where each task is done: a plain link. None for days, dailies and
   campaigns, which are done by doing the others. */
const MODE_HREF = {
  quote: "/practice/?mode=quote", lesson: "/lessons/", book: "/library/", poem: "/poetry/",
  idiom: "/idioms/", parable: "/parables/", time: "/practice/?mode=time&duration=60", words: "/practice/?mode=words&words=25",
  dictionary: "/practice/?mode=dictionary", proverb: "/proverbs/", riddle: "/riddles/", wikipedia: "/wikipedia/",
  numbers: "/practice/?mode=numbers", numpad: "/practice/?mode=numpad", rhyme: "/rhymes/", twister: "/tongue-twisters/", fact: "/facts/",
  /* Adaptive practice, which draws your weak keys (the results card's
     Practice weak keys), and a timed test on a code list. */
  weak: "/practice/?mode=adaptive", code: "/practice/?mode=time&duration=60&lang=code-js",
};
const hoursText = (min) => (min % 60 ? `${num(min)} minutes` : `${num(min / 60)} ${plural(min / 60, "hour", "hours")}`);

/* What a task asks, in full: "Type for 15 minutes", "Type three quotes at
   95% accuracy or better". The Missions page shows the short name
   (taskText) and this as its tooltip, and the swap window and the guide
   say it whole (the declutter, December 9, 2026). */
export function taskLong(task) {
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
      /* A riddle's answer is what is typed. */
      if (task.mode === "riddle") return `Answer ${n === 1 ? "a riddle" : `${num(n)} riddles`}${task.acc ? ` at ${task.acc}% accuracy or better` : ""}`;
      return `Type ${what}${task.acc ? ` at ${task.acc}% accuracy or better` : ""}`;
    }
    case "dict": return `Type ${n === 1 ? "a dictation" : `${num(n)} dictations`}`;
    case "code": return `Finish ${n === 1 ? "a timed or word test" : `${num(n)} timed or word tests`} on a code word list`;
    case "game": return `Play ${n === 1 ? "a round" : `${num(n)} rounds`} of ${(GAMES[task.game] || { name: "a game" }).name}`;
    case "gameKinds": return n >= Object.keys(GAMES).length ? `Play all ${num(n)} games` : `Play ${num(n)} different games`;
    case "weak": return `Practice your weak keys ${n === 1 ? "once" : n === 2 ? "twice" : `${num(n)} times`}`;
    case "lastacc": return `Finish ${n === 1 ? "a run" : `${num(n)} runs`} at last week's accuracy or better`;
    case "pb": return n === 1 ? "Set a personal best" : `Set ${num(n)} personal bests`;
    case "acc": return `Finish ${n === 1 ? "a run" : `${num(n)} runs`} at ${task.acc}% accuracy or better`;
    case "usual": return `Finish ${n === 1 ? "a run" : `${num(n)} runs`} at your usual speed or faster`;
    case "kinds": return `Practice ${num(n)} kinds of typing`;
    case "dailies": return `Finish the daily mission on ${num(n)} days`;
    case "campaigns": return n === 1 ? "Complete a campaign" : `Complete ${num(n)} campaigns`;
    case "ranked": return n === 1 ? "Finish a ranked run, a duel, or a race" : `Finish ${num(n)} ranked runs, duels, or races`;
    default: return "";
  }
}

/* A task's name, short enough for one line on a phone (the declutter,
   December 9, 2026: "Star Shooter, 2 rounds", "Type 10 minutes"): figures
   as figures, no "or better". taskLong says it in full. */
const SHORT_MODE = {
  quote: ["quote", "quotes"], lesson: ["lesson", "lessons"], book: ["book page", "book pages"],
  poem: ["poem", "poems"], idiom: ["idiom", "idioms"], parable: ["fable", "fables"],
  time: ["timed test", "timed tests"], words: ["word test", "word tests"],
  dictionary: ["dictionary entry", "dictionary entries"], proverb: ["proverb", "proverbs"], riddle: ["riddle", "riddles"],
  wikipedia: ["Wikipedia part", "Wikipedia parts"], numbers: ["number set", "number sets"],
  numpad: ["number pad run", "number pad runs"], rhyme: ["rhyme", "rhymes"], twister: ["tongue twister", "tongue twisters"], fact: ["fact", "facts"],
};
/* One formatter for every figure: the same text as toLocaleString("en-US"),
   without building a formatter for each number (release 395). */
const NUM = new Intl.NumberFormat("en-US");
const fig = (n) => NUM.format(Math.floor(n));
export function taskText(task) {
  const n = task.n;
  switch (task.t) {
    case "minutes": return `Type ${n >= 120 && n % 60 === 0 ? `${fig(n / 60)} hours` : `${fig(n)} ${plural(n, "minute", "minutes")}`}`;
    case "runs": return `Finish ${fig(n)} ${plural(n, "run", "runs")}`;
    case "words": return `Type ${fig(n)} words`;
    case "days": return `Practice ${fig(n)} days`;
    case "games": return `Play ${fig(n)} ${plural(n, "round", "rounds")}`;
    case "mode": {
      const [one, many] = SHORT_MODE[task.mode] || [task.mode, task.mode];
      const what = n === 1 ? `${/^[aeiou]/i.test(one) ? "an" : "a"} ${one}` : `${fig(n)} ${many}`;
      const at = task.acc ? ` at ${task.acc}%` : "";
      return task.mode === "riddle" ? `Answer ${what}${at}` : `Type ${what}${at}`;
    }
    case "dict": return n === 1 ? "Type a dictation" : `Type ${fig(n)} dictations`;
    case "code": return `Finish ${fig(n)} code ${plural(n, "test", "tests")}`;
    case "game": return `${(GAMES[task.game] || { name: "A game" }).name}, ${fig(n)} ${plural(n, "round", "rounds")}`;
    case "gameKinds": return n >= Object.keys(GAMES).length ? `Play all ${fig(n)} games` : `Play ${fig(n)} games`;
    case "weak": return `Weak keys, ${n === 1 ? "once" : n === 2 ? "twice" : `${fig(n)} times`}`;
    case "lastacc": return `Last week's accuracy, ${fig(n)} ${plural(n, "run", "runs")}`;
    case "pb": return n === 1 ? "Set a personal best" : `Set ${fig(n)} personal bests`;
    case "acc": return `Finish ${fig(n)} ${plural(n, "run", "runs")} at ${task.acc}%`;
    case "usual": return `Usual speed, ${fig(n)} ${plural(n, "run", "runs")}`;
    case "kinds": return `Practice ${fig(n)} kinds`;
    case "dailies": return `Finish ${fig(n)} dailies`;
    case "campaigns": return n === 1 ? "Finish a campaign" : `Finish ${fig(n)} campaigns`;
    case "ranked": return `Finish ${fig(n)} ranked ${plural(n, "run", "runs")}`;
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
    case "dict": return plural(n, "dictation", "dictations");
    case "code": case "weak": case "lastacc": return plural(n, "run", "runs");
    case "game": return plural(n, "round", "rounds");
    case "gameKinds": return plural(n, "game", "games");
    case "pb": return plural(n, "best", "bests");
    default: return "";
  }
}

export function taskHref(task) {
  if (task.t === "mode") return MODE_HREF[task.mode] || "/practice/";
  if (task.t === "games") return "/games/";
  if (task.t === "kinds") return "/modes/";
  if (task.t === "ranked") return "/ranked/";
  if (task.t === "dict") return "/dictation/";
  if (task.t === "code" || task.t === "weak") return MODE_HREF[task.t];
  if (task.t === "game") return (GAMES[task.game] || { href: "/games/" }).href;
  if (task.t === "gameKinds") return "/games/";
  if (["minutes", "runs", "words", "acc", "usual", "lastacc", "pb"].includes(task.t)) return "/practice/";
  return "";
}

/* A mission's tasks as one line: "Type for 15 minutes, and type three
   quotes at 95% accuracy or better." With `all` false (a period before
   ALL_FROM), joined with "or", as any one did it. */
export function missionText(tasks, all = true) {
  const w = all ? "and" : "or";
  const t = tasks.map((x, i) => (i ? taskLong(x).charAt(0).toLowerCase() + taskLong(x).slice(1) : taskLong(x)));
  return `${t.length > 2 ? `${t.slice(0, -1).join(", ")}, ${w} ${t[t.length - 1]}` : t.join(`, ${w} `)}.`;
}

/* ---------------------------------------------------------------- *
 * Counting                                                           *
 * ---------------------------------------------------------------- */

const n0 = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const counted = (s) => s && typeof s === "object" && !s.suspect && !isLine(s) && typeof s.at === "string" && n0(s.chars) > 0;

/* What the profile holds, by day, read once: { days: Map(day -> totals),
   runs: Map(day -> [run]), sorted: [run] oldest first }. Without the
   runs that earn nothing (engine/paid.js), unless `all`, for a report. */
export function indexProfile(profile, { all = false } = {}) {
  const p = profile && typeof profile === "object" ? (all ? profile : paidView(profile)) : {};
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
      /* Each game's rounds, from release 223 on. */
      perGame: Object.fromEntries(Object.keys(GAMES).map((g) => [g, n0(b[gameField(g)])]).filter((x) => x[1] > 0)),
      /* The runs that set a personal best, from release 243 on (left
         out while none did, as `short` is). */
      pbs: n0(b.pbs),
    });
  }
  const runs = new Map();
  const sorted = (Array.isArray(p.sessions) ? p.sessions : []).filter(counted)
    .map((s) => ({ at: Date.parse(s.at), day: localDayIso(new Date(s.at)), mode: String(s.mode || ""), acc: Number(s.acc), wpm: Number(s.wpm), ok: countsForMissions(s), dict: !!s.dict, lang: String(s.lang || "") }))
    .filter((s) => Number.isFinite(s.at))
    .sort((a, b) => a.at - b.at);
  for (const s of sorted) {
    if (!runs.has(s.day)) runs.set(s.day, []);
    runs.get(s.day).push(s);
  }
  /* Missions already banked stay done (ALL_FROM). */
  const dep = p.depot && typeof p.depot === "object" ? p.depot : {};
  const banked = new Set(dep.banked && typeof dep.banked === "object" ? Object.keys(dep.banked).filter((id) => dep.banked[id]) : []);
  /* The missions swapped for the period's second one (altOf). */
  const swaps = new Set(dep.swaps && typeof dep.swaps === "object" ? Object.keys(dep.swaps).filter((id) => dep.swaps[id] && SWAP_ID.test(id)) : []);
  /* The day each standing personal best was set (profile.testBests:
     a test's setup and a quote of its own, each the run that set it). */
  const bests = new Map();
  const tb = p.testBests && typeof p.testBests === "object" ? p.testBests : {};
  for (const r of Object.values(tb)) {
    const t = r && typeof r.at === "string" ? Date.parse(r.at) : NaN;
    if (!Number.isFinite(t)) continue;
    const d = localDayIso(new Date(t));
    bests.set(d, (bests.get(d) || 0) + 1);
  }
  /* The kept runs marked as a best when they were saved (a shared
     run's `link.pb`), by day: the only such mark a run from before
     release 243 can carry. */
  const marked = new Map();
  for (const s of Array.isArray(p.sessions) ? p.sessions : []) {
    if (!counted(s) || !(s.link && (s.link.pb === 1 || s.link.pb === 2))) continue;
    const d = localDayIso(new Date(s.at));
    marked.set(d, (marked.get(d) || 0) + 1);
  }
  return { days, runs, sorted, banked, swaps, bests, marked, cache: new Map() };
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
   also, swapped }. `tasks` are the ones shown: with `accounts` false
   (the build without accounts, or nobody signed in), a task that needs
   an account gives its place to its equal (`instead`). `also` holds the
   other of each such pair, counted but not shown, so the mission is
   done by the same tasks for everyone and the ledger (engine/depot.js)
   never depends on who the page thought was signed in. Each holds `at`,
   the place of the task it stands behind.
   `idx` (indexProfile's answer) says whether the period was swapped for
   its second mission (altOf); `swapped`, when given, says which of the
   two to draw, as the Missions page does to name the other one. */
const plain = (t) => { const { instead, ...rest } = t; return { ...rest }; };
export const SWAP_ID = /^(daily|weekly|monthly|annual):\d{4}(-\d{2}){0,2}$/;
export function missionOf(period, accounts = false, idx = null, swapped = null) {
  const sw = swapped == null ? !!(idx && idx.swaps && idx.swaps.has(period.id)) : !!swapped;
  const pick = sw ? altOf(period.kind, period.key) : pickOf(period.kind, period.key);
  const tasks = [], also = [];
  for (const t of POOLS[period.kind][pick]) {
    if (!t.instead) { tasks.push(plain(t)); continue; }
    const [shown, hidden] = accounts ? [plain(t), plain(t.instead)] : [plain(t.instead), plain(t)];
    also.push({ ...hidden, at: tasks.length });
    tasks.push(shown);
  }
  return { ...period, pick, tasks, also, swapped: sw, all: allNeeded(period.kind, period.key) };
}

function dayPeriod(day) {
  return { kind: "daily", key: day, id: `daily:${day}`, from: day, to: day };
}

/* Is the daily mission of `day` done? Kept in the index's cache, since
   weeks, months and the year ask about the same days. */
export function dailyDone(idx, day) {
  const k = `d:${day}`;
  if (idx.cache.has(k)) return idx.cache.get(k);
  const done = doneOf(missionOf(dayPeriod(day), false, idx), idx);
  idx.cache.set(k, done);
  return done;
}

/* The campaign of the week that starts on `monday`: its seven marks
   ({ day, done, future, today }), how many are done, how many it asks
   for (`need`: any five from the week of December 21, 2026, all seven
   before it, with no back pay), and whether it is complete. */
export const CAMPAIGN_FIVE_FROM = "2026-12-21";
export function campaignOf(idx, monday, now = new Date()) {
  const today = localDayIso(now);
  const days = daysFrom(monday, localDayIso(addDays(dayOf(monday), 6)));
  const marks = days.map((day) => ({ day, today: day === today, future: day > today, done: day <= today && dailyDone(idx, day) }));
  const count = marks.filter((m) => m.done).length;
  const need = monday >= CAMPAIGN_FIVE_FROM ? 5 : 7;
  return { id: `campaign:${monday}`, key: monday, from: days[0], to: days[6], marks, count, need, done: count >= need, operation: operationOf(monday) };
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

/* The counted runs before a day began. */
function runsBefore(idx, from) {
  const start = dayOf(from).getTime();
  let n = 0;
  for (const s of idx.sorted) { if (s.at >= start) break; if (s.ok) n++; }
  return n;
}

/* The middle accuracy of the counted runs of the week before the one
   that holds `from`, or null with fewer than USUAL_MIN of them. */
export function lastWeekAccuracy(idx, from) {
  const mon = weekStart(dayOf(from));
  const a = addDays(mon, -7).getTime(), b = mon.getTime();
  const accs = idx.sorted.filter((s) => s.at >= a && s.at < b && s.ok && Number.isFinite(s.acc)).map((s) => s.acc).sort((x, y) => x - y);
  if (accs.length < USUAL_MIN) return null;
  const m = accs.length >> 1;
  return accs.length % 2 ? accs[m] : (accs[m - 1] + accs[m]) / 2;
}

/* The runs of a day that set a personal best: its `pbs` once the
   recorder kept it (release 243), else the larger of its kept runs
   marked as a best and the standing bests set on it. */
export function bestsOn(idx, d) {
  const b = idx.days.get(d);
  if (b && b.pbs > 0) return b.pbs;
  return Math.max(idx.marked ? idx.marked.get(d) || 0 : 0, idx.bests.get(d) || 0);
}

/* A day's runs that count (engine/run-counts.js), games apart: from
   the runs themselves while the profile keeps all of that day's, else
   the day's runs less its short ones (`short`, from release 206 on).
   The field report counts its runs by this too (release 243). */
export function countedRuns(idx, d) {
  const b = idx.days.get(d);
  if (!b) return 0;
  const kept = idx.runs.get(d) || [];
  if (kept.length >= b.sessions) return kept.filter((s) => s.ok).length;
  return Math.max(0, b.sessions - b.short);
}

/* How far one task has come over a period's days up to today. */
function countTask(task, period, idx, now) {
  const today = localDayIso(now);
  const every = daysIn(period.from, period.to < today ? period.to : today);
  /* Only the days that hold something, kept with the index: a year has
     365, and each task asks for them again. */
  const kept = `days ${period.from} ${every.length}`;
  let days = idx.cache.get(kept);
  if (!days) idx.cache.set(kept, days = every.filter((d) => idx.days.has(d) || idx.runs.has(d) || !idx.bests || idx.bests.has(d) || !idx.marked || idx.marked.has(d)));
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
    return countedRuns(idx, d) + b.games;
  };
  switch (task.t) {
    case "minutes": return { count: sum((b) => b.minutes) };
    case "runs": return { count: days.reduce((a, d) => a + dayRuns(d), 0) };
    case "words": return { count: sum((b) => b.words) };
    case "games": return { count: sum((b) => b.games) };
    case "ranked": return { count: sum((b) => b.ranked) };
    /* A day of practice is a day with a run, as the streak, the
       achievements and Quarters have it: a day of games alone is not
       one (release 243). */
    case "days": return { count: days.filter((d) => idx.days.has(d) && idx.days.get(d).sessions > 0).length };
    case "mode": return { count: runsIn().filter((s) => s.mode === task.mode && (!task.acc || s.acc >= task.acc)).length };
    case "acc": return { count: runsIn().filter((s) => s.acc >= task.acc).length };
    /* With fewer than USUAL_MIN runs before the period there is no
       usual speed yet: any run counts, and the task says so, as `weak`
       does (release 243). */
    case "usual": {
      const usual = usualSpeed(idx, period.from);
      if (usual == null) return { count: runsIn().length, usual, fallback: { t: "runs", n: task.n }, note: `Your usual speed shows after ${num(USUAL_MIN)} runs, so any run counts for now.` };
      return { count: runsIn().filter((s) => s.wpm >= usual).length, usual };
    }
    case "kinds": {
      const kinds = new Set(runsIn().map((s) => s.mode).filter(Boolean));
      if (sum((b) => b.games) > 0) kinds.add("game");
      return { count: kinds.size, kinds: [...kinds] };
    }
    case "dailies": return { count: every.filter((d) => dailyDone(idx, d)).length };
    case "campaigns": return { count: campaignsIn(idx, period.from, period.to, now) };
    case "dict": return { count: runsIn().filter((s) => s.dict).length };
    case "code": return { count: runsIn().filter((s) => (s.mode === "time" || s.mode === "words") && s.lang.startsWith("code-")).length };
    case "game": return { count: sum((b) => b.perGame[task.game] || 0) };
    case "gameKinds": {
      const games = new Set();
      for (const d of days) for (const g of Object.keys((idx.days.get(d) || { perGame: {} }).perGame)) games.add(g);
      return { count: games.size, games: [...games] };
    }
    /* Each run that set a best (the day's `pbs`, release 243), so three
       bests on one setup are three. A day from before has no `pbs`:
       its kept runs marked as a best, or else the standing bests set
       on it (profile.testBests), as it was counted until then. */
    case "pb": return { count: days.reduce((a, d) => a + bestsOn(idx, d), 0) };
    /* Your weak keys are known from your runs: with fewer than
       USUAL_MIN before the period began, any run counts, and the task
       says so (`fallback`). Read from the runs before the period, so the
       task stays the same all through it. */
    case "weak": {
      if (runsBefore(idx, period.from) < USUAL_MIN) return { count: runsIn().length, fallback: { t: "runs", n: task.n }, note: `Your weak keys show after ${num(USUAL_MIN)} runs, so any run counts for now.` };
      return { count: runsIn().filter((s) => s.mode === "adaptive").length };
    }
    /* Last week's accuracy: the middle of the runs of the week (Monday
       to Sunday) before the period's own, at most LASTACC_MAX, so a week
       typed at 100% asks 98%. With fewer than USUAL_MIN runs that week,
       LASTACC_FIXED, and the task says so. */
    case "lastacc": {
      const last = lastWeekAccuracy(idx, period.from);
      if (last == null) return { count: runsIn().filter((s) => s.acc >= LASTACC_FIXED).length, fallback: { t: "acc", n: task.n, acc: LASTACC_FIXED }, note: `Last week had fewer than ${num(USUAL_MIN)} runs, so ${LASTACC_FIXED}% counts.` };
      const bar = Math.min(LASTACC_MAX, Math.floor(last));
      return { count: runsIn().filter((s) => s.acc >= bar).length, last, bar };
    }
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
    /* A task against your own record with no record yet is shown as
       the fixed task it falls back to (`fallback`), with its `note`. */
    const shown = c.fallback || task;
    return {
      ...task, ...c, count, met,
      text: taskText(shown),
      /* The wording in full, for the row's tooltip, and the unit of
         its count, for the count said in full to a screen reader. */
      full: taskLong(shown),
      unit: unitOf(shown, task.n),
      href: taskHref(shown),
      progress: met ? "Done" : `${count.toLocaleString("en-US")} of ${task.n.toLocaleString("en-US")} ${unitOf(shown, task.n)}`,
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
  /* A task shown as its fallback that would then read as another task
     of the same mission ("Finish 5 runs" beside "Finish 1 run", the
     owner's report of December 10, 2026) keeps its own name instead,
     "Usual speed, 1 run", and its note still says what counts for now
     (release 391). Only the words change: the count and what meets it
     stay the fallback's. */
  const kindOf = (x) => { const s = x.fallback || x; return `${s.t}:${s.mode || ""}:${s.game || ""}`; };
  tasks.forEach((x, i) => {
    if (!x.fallback || !tasks.some((y, j) => j !== i && kindOf(y) === kindOf(x))) return;
    const own = { t: x.t, n: x.n, ...(x.mode ? { mode: x.mode } : {}), ...(x.acc ? { acc: x.acc } : {}), ...(x.game ? { game: x.game } : {}) };
    tasks[i] = { ...x, text: taskText(own), full: taskLong(own), unit: unitOf(own, x.n), href: taskHref(own),
      progress: x.met ? "Done" : `${x.count.toLocaleString("en-US")} of ${x.n.toLocaleString("en-US")} ${unitOf(own, x.n)}` };
  });
  const met = tasks.filter((t) => t.met).length;
  const banked = !!(idx.banked && idx.banked.has(mission.id));
  return { ...mission, tasks, done: mission.all ? met === tasks.length || banked : met > 0 || banked };
}

/* Whether a mission is done, exactly as progressOf's `done`, without the
   words for each task: the coin ledger asks it of every day, week, month
   and year a profile holds, and writing the words took most of that
   time (release 395). A banked mission is done without counting. */
export function doneOf(mission, idx, now = null) {
  if (idx.banked && idx.banked.has(mission.id)) return true;
  const at = now || dayOf(mission.to);
  const metOf = (task) => Math.floor(countTask(task, mission, idx, at).count) >= task.n;
  const met = mission.tasks.map(metOf);
  for (const task of mission.also || []) if (!met[task.at] && metOf(task)) met[task.at] = true;
  const n = met.filter(Boolean).length;
  return mission.all ? n === met.length : n > 0;
}

/* Everything the Missions page shows, as of `now`: the four missions,
   this week's campaign, and how many campaigns this profile has
   completed in the days it keeps. `accounts`: the build has accounts
   and someone is signed in, so a ranked task is shown as itself. */
export function missionsNow(profile, now = new Date(), { accounts = false } = {}) {
  const idx = indexProfile(profile);
  const per = periodsOf(now, firstDayOf(idx));
  const out = { idx, first: firstDayOf(idx) };
  for (const k of KINDS) {
    const m = progressOf(missionOf(per[k], accounts, idx), idx, now);
    /* The swap (M1, item 3): once a period, while its mission is not
       done, to the period's second mission, named in `other`. */
    m.canSwap = !m.swapped && !m.done;
    m.other = m.canSwap ? missionText(missionOf(per[k], accounts, idx, true).tasks) : "";
    out[k] = m;
  }
  out.campaign = campaignOf(idx, per.weekly.key, now);
  out.campaignsWon = campaignsWonOf(idx, now);
  /* The season's mission and the badges earned (release 270). */
  const sm = seasonMissionOf(seasonPeriodOf(now));
  out.season = sm ? progressOf(sm, idx, now) : null;
  out.badges = seasonBadgesOf(idx, now);
  return out;
}

/* ---------------------------------------------------------------- *
 * The season mission (release 270; plans/missions.md, M2, item 7)    *
 * ---------------------------------------------------------------- */

/* One mission for each season, a calendar quarter by the device's own
   calendar (engine/seasons.js), from the season of release 270 on. It is
   long, and it earns the season's badge, never coins: its id,
   season:<YYYY-Qn>, is no kind the ledger pays (engine/depot.js,
   idKind), so the yearly ceiling of coins stays where it is. It gives
   someone who never places on a board something for the season, and it
   works in both builds, counted here like every mission. Its tasks come
   from each day's totals only, which a profile keeps for every day, so
   a badge once earned is never lost to the cap on runs. The season
   chooses its mission in turn, as a year does; a mission added later
   goes at the end of the pool, with an era, as the others grow. */
export const SEASON_FROM = "2026-Q4";
export const SEASON_POOL = Object.freeze([
  [T("days", 40), T("minutes", 900)],
  [T("days", 45), T("words", 40000)],
  [T("runs", 400), T("days", 35)],
  [T("pb", 10), T("days", 40)],
  [T("gameKinds", 6), T("minutes", 720), T("days", 30)],
  [T("minutes", 1200), T("days", 30)],
  [T("words", 60000), T("pb", 8)],
]);
const seasonIndex = (key) => { const [y, q] = key.split("-Q").map(Number); return y * 4 + q - 1; };

/* The season that holds `now`, as a period: { kind: "season", key, id,
   from, to }. */
export function seasonPeriodOf(now = new Date()) {
  return seasonPeriod(localSeasonOf(now));
}
function seasonPeriod(key) {
  const d = seasonDays(key);
  return { kind: "season", key, id: `season:${key}`, from: d.from, to: d.to };
}

/* Which of SEASON_POOL a season's mission is; -1 before SEASON_FROM. */
export function seasonPick(key) {
  if (!isSeasonKey(key) || key < SEASON_FROM) return -1;
  return inTurn("season", seasonIndex(key) - seasonIndex(SEASON_FROM), SEASON_POOL.length);
}

/* The season's mission, as missionOf answers for the others: every task
   needed, nothing to swap, and its badge's name. Null before
   SEASON_FROM. */
export function seasonMissionOf(period) {
  const pick = seasonPick(period.key);
  if (pick < 0) return null;
  return { ...period, pick, tasks: SEASON_POOL[pick].map(plain), also: [], swapped: false, all: true, badge: `${seasonTitle(period.key)} season` };
}

/* The season badges a profile has earned, oldest first: [{ key, name }],
   one for each season from SEASON_FROM to the one that holds `now` whose
   mission is done. */
export function seasonBadgesOf(idx, now = new Date()) {
  const out = [];
  const last = localSeasonOf(now);
  for (let key = SEASON_FROM; key <= last; key = shiftSeason(key, 1)) {
    const m = seasonMissionOf(seasonPeriod(key));
    if (!m) continue;
    const p = progressOf(m, idx, key === last ? now : null);
    if (p.done) out.push({ key, name: m.badge });
  }
  return out;
}

/* Campaigns completed, every week from the first day the profile keeps
   to this one. */
export function campaignsWonOf(idx, now = new Date()) {
  const first = firstDayOf(idx);
  return first ? campaignsIn(idx, first, localDayIso(now), now) : 0;
}

/* The ids of every mission and campaign done as of `now`, for the
   results card, which compares the set before a run is saved with the
   set after it. */
export function doneIds(profile, now = new Date()) {
  const idx = indexProfile(profile);
  const per = periodsOf(now, firstDayOf(idx));
  const ids = new Set();
  for (const k of KINDS) if (doneOf(missionOf(per[k], false, idx), idx, now)) ids.add(per[k].id);
  const c = campaignOf(idx, per.weekly.key, now);
  if (c.done) ids.add(c.id);
  /* The season's mission (release 270), which pays a badge, not coins. */
  const sm = seasonMissionOf(seasonPeriodOf(now));
  if (sm && doneOf(sm, idx, now)) ids.add(sm.id);
  return { ids, campaign: c };
}

/* The ids a run completed: those done after it and not before. */
export function freshIds(before, after) {
  if (!before || !after) return [];
  return [...after.ids].filter((id) => !before.ids.has(id));
}

/* The one line on the results card for what a run completed, or "".
   Short enough for one line on a phone:
     "Daily mission done: 4 of 5 days."
     "Daily mission done. Campaign complete."
     "Daily and weekly missions done."
   `before` and `after` are doneIds' answers. */
export function missionLine(before, after) {
  if (!before || !after) return "";
  const fresh = [...after.ids].filter((id) => !before.ids.has(id));
  if (!fresh.length) return "";
  const kinds = [...KINDS, "season"].filter((k) => fresh.some((id) => id.startsWith(`${k}:`)));
  const campaign = fresh.some((id) => id.startsWith("campaign:"));
  const names = kinds.map((k, i) => (i ? k : cap(k)));
  const list = names.length > 2 ? `${names.slice(0, -1).join(", ")}, and ${names[names.length - 1]}` : names.join(" and ");
  const head = names.length ? `${list} ${names.length === 1 ? "mission" : "missions"} done` : "";
  if (campaign) return head ? `${head}. Campaign complete.` : "Campaign complete.";
  if (kinds.length === 1 && kinds[0] === "daily" && !after.campaign.done) return `${head}: ${after.campaign.count} of ${after.campaign.need} days.`;
  return `${head}.`;
}

/* The short names of the days, Monday first, for the campaign's marks. */
export const DAY_NAMES = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

/* ---------------------------------------------------------------- *
 * Missions on the results card (release 350; plans/missions-on-card.md) *
 * ---------------------------------------------------------------- */

/* The card's Missions section lists each task of a mission that the run
   moved forward, in the Missions page's own words: "Type for 60
   minutes", "40 of 60 minutes", "+1", on a bar. The page takes a snapshot before the
   run is saved (missionSnap) and another after it, and moves() sets the
   two side by side. A mission the run finished is left out: the face of
   the card says so (missionLine). */

/* How near is "nearly there". A task is close when the goal has at most
   20 percent left, never fewer than one to go, and never more than one
   run can add: a run adds one run, one quote, one day, one round, one
   best, and so on, so each of those is close at one to go. Only time and
   words take more than one run's worth: the longest timed test the site
   offers (src/_data/modes.js, five minutes) and a long test of words. */
export const CLOSE_SHARE = 0.2;
export const CLOSE_MORE = { minutes: 5, words: 100 };
export const CARD_LINES = 3;

/* Every mission of the four kinds, each task as { text, count, n, met,
   progress, ... }, with the games played in its period, as of `now`. */
export function missionSnap(profile, now = new Date(), { accounts = false } = {}) {
  const idx = indexProfile(profile);
  const per = periodsOf(now, firstDayOf(idx));
  const today = localDayIso(now);
  const list = KINDS.map((k) => {
    const m = progressOf(missionOf(per[k], accounts, idx), idx, now);
    const played = new Set();
    for (const d of daysIn(m.from, m.to < today ? m.to : today)) for (const g of Object.keys((idx.days.get(d) || { perGame: {} }).perGame)) played.add(g);
    return {
      id: m.id, kind: k, done: m.done, played: [...played],
      tasks: m.tasks.map((t) => ({ t: t.t, mode: t.mode, game: t.game, acc: t.acc, n: t.n, count: t.count, met: t.met, text: t.text, progress: t.progress })),
    };
  });
  return { list };
}

/* The task nearest its end, for a run that moved none: of today's mission and
   this week's, the task that has been begun and has the least left, by its
   share of the whole. If none has been begun, the first of today's not yet
   met. The month's, the year's, and the season's are left out: none of them is
   near. Its row is a row of moves(), with nothing gained, and it has a press
   only where one run finishes it. Null when both missions are done. */
export function nearestTask(snap) {
  let best = null;
  const list = ["daily", "weekly"].map((k) => ((snap && snap.list) || []).find((m) => m.kind === k)).filter((m) => m && !m.done);
  for (const m of list) {
    m.tasks.forEach((t, i) => {
      const left = t.n - t.count, share = left / t.n;
      if (t.met || !(t.count > 0) || !(left > 0) || (best && best.share <= share)) return;
      best = { m, t, i, left, share };
    });
  }
  if (!best) {
    const m = list.find((x) => x.kind === "daily"), i = m ? m.tasks.findIndex((t) => !t.met) : -1;
    if (i < 0) return null;
    best = { m, t: m.tasks[i], i, left: m.tasks[i].n - m.tasks[i].count };
  }
  const { m, t, i, left } = best, near = t.count > 0 && left <= closeAt(t);
  return { id: `${m.id}#${i}`, kind: m.kind, name: t.text, figure: t.progress, count: t.count, n: t.n, before: t.count, gain: 0, met: false, near, left,
    finish: near ? finishOf(t, left, m.played) : null,
    said: `${t.text}: ${t.progress}, ${left.toLocaleString("en-US")} to go.` };
}

const closeAt = (task) => {
  const cap = CLOSE_MORE[task.t] || 1;
  return Math.min(cap, Math.max(1, Math.floor(task.n * CLOSE_SHARE)));
};

/* The time a test must run to finish a time task, in whole seconds: what
   is left, to the second, rounded up, and never under the shortest run
   that counts (engine/run-counts.js). A little under a whole number of
   minutes is float noise from adding up milliseconds, so it is not
   counted as another second. */
export function secondsToFinish(leftMinutes) {
  const secs = Math.ceil(Number(leftMinutes) * 60 - 1e-6);
  return Math.max(MIN_SECONDS, Number.isFinite(secs) ? secs : MIN_SECONDS);
}

/* A test's length as the link says it: "3-minute", "2-minute 40-second",
   "45-second". */
export function testLengthWords(secs) {
  const m = Math.floor(secs / 60), s = secs % 60;
  return [m ? `${m}-minute` : "", s ? `${s}-second` : ""].filter(Boolean).join(" ");
}

/* The one run that would finish a nearly done task, as { text, href },
   or null where no run does it by itself. Opens a test for this run
   only (an address, never a saved setting). A time task opens a timed
   test of exactly the time still needed (release 355): the address
   names the seconds, which the test page takes as they are. */
function finishOf(task, left, played) {
  if (task.t === "minutes") {
    const secs = secondsToFinish(left);
    return { text: `Take a ${testLengthWords(secs)} test`, href: `/practice/?mode=time&duration=${secs}` };
  }
  if (task.acc && (task.t === "acc" || (task.t === "mode" && task.mode === "quote"))) return { text: `Type a quote at ${task.acc}% accuracy`, href: "/practice/?mode=quote" };
  if (task.t === "game" && GAMES[task.game]) return { text: `Play ${GAMES[task.game].name}`, href: GAMES[task.game].href };
  if (task.t === "games" || task.t === "gameKinds") {
    const next = Object.keys(GAMES).find((g) => !played.includes(g));
    return next ? { text: `Play ${GAMES[next].name}`, href: GAMES[next].href } : null;
  }
  return null;
}

/* The rows for the card's Missions section, from the snapshots either
   side of a run: { rows: [{ id, name, figure, count, n, before, gain,
   met, near, left, finish, said }], more } where `name` and `figure` are
   the Missions page's own words ("Type for 60 minutes", "40 of 60
   minutes"), `before` and `gain` how far the task had come and how far
   this run took it (for the bar and "+1"), and `finish` is set on one
   row only, the nearest done that has a link. A row is a task the run
   moved up in a mission it did not finish, or a close task of such a
   mission. Close ones come first, nearest first, and then the ones it
   finished. `more` counts the
   moved tasks past the limit. */
export function moves(before, after, limit = CARD_LINES) {
  if (!before || !after) return { rows: [], more: 0 };
  const all = [];
  const n = (v) => v.toLocaleString("en-US");
  for (const m of after.list) {
    const b = before.list.find((x) => x.id === m.id);
    if (!b || m.done) continue;
    const moved = m.tasks.map((t, i) => {
      const o = b.tasks[i];
      return o && o.text === t.text && !o.met && t.count > o.count ? t.count - o.count : 0;
    });
    if (!moved.some(Boolean)) continue;
    m.tasks.forEach((t, i) => {
      if (t.met && !moved[i]) return;
      const left = t.n - t.count;
      const near = !t.met && t.count > 0 && left <= closeAt(t);
      if (!moved[i] && !near) return;
      const figure = t.met ? "Done" : t.progress;
      const said = `${t.text}: ${figure}${moved[i] ? `, up ${n(moved[i])} this run` : ""}${near ? `, ${n(left)} to go` : ""}.`;
      all.push({ id: `${m.id}#${i}`, kind: m.kind, name: t.text, figure, count: t.count, n: t.n, before: t.count - moved[i], gain: moved[i], met: t.met, near, left, share: near ? left / t.n : 1, finish: near ? finishOf(t, left, m.played) : null, said, order: all.length });
    });
  }
  /* The nearest to its end first, then what this run finished, then the rest. */
  const rank = (r) => (r.near ? 0 : r.met ? 1 : 2);
  all.sort((a, b) => rank(a) - rank(b) || (a.near ? a.share - b.share : 0) || a.order - b.order);
  const nearest = all.find((r) => r.near);
  const rows = all.slice(0, limit).map(({ share, order, ...r }) => ({ ...r, finish: r.id === (nearest && nearest.id) ? r.finish : null }));
  return { rows, more: Math.max(0, all.length - limit) };
}

/* "Tuesday's campaign day done.": the line for the run that finished a
   day's daily mission, the day of the week's campaign, or "". Said once,
   by the first run that finishes it, since after that the mission was
   done before; and not at all once the campaign was complete already.
   `before` and `after` are doneIds' answers. */
export function campaignDayLine(before, after) {
  const id = freshIds(before, after).find((x) => x.startsWith("daily:"));
  if (!id || before.campaign.done) return "";
  return `${DAY_NAMES[(dayOf(id.slice(6)).getDay() + 6) % 7]}'s campaign day done.`;
}

/* The two notes on the card's face for what a run finished: { line, day }.
   Usually missionLine and campaignDayLine, each as they are. When the
   daily is the only mission finished, and the campaign is not, they would
   say the same thing twice, so there is one line, with the days so far:
   "Tuesday's campaign day done: 4 of 5." and no `day`. */
export function faceNotes(before, after) {
  const line = missionLine(before, after), day = campaignDayLine(before, after);
  const days = /^Daily mission done(: \d of \d) days\.$/.exec(line);
  if (day && days) return { line: day.replace(/\.$/, `${days[1]}.`), day: "" };
  return { line, day };
}
