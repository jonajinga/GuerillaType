/* The field report (plans/guerrilla-theme.md, item 4; the owner, 22
   November 2026: "A weekly dispatch in the Field Post: what you typed,
   your best run, your rank's progress and one key to work on, written as
   a briefing.").

   The Field Post is the account's (src/you-inbox.njk, builds with
   accounts only), but everything a report says is in this browser's
   profile, which sync already carries to the account's other devices.
   So the report is written here, from the profile, and drawn in the
   Field Post among the dispatches the account service sends; nothing
   about it is sent anywhere, and the account service keeps nothing new.
   One report for each finished week (Monday to Sunday, by the device's
   calendar) with a run or a round in it, dated the Monday after, and
   kept as long as the Field Post keeps a dispatch (KEEP_DAYS).

   What a report says, each part only when the profile holds it:
     - the week: time typed and the days with a run, the runs as the
       missions count them (engine/missions.js, countedRuns: too short a
       run is left out), and the rounds of games apart, whose time is
       not typing time, as in Stats (release 243);
     - the best run: the fastest run of the week that counts as a run
       and whose speed is fair (engine/run-counts.js, countsAsRun and
       fairSpeed: not ended early, paused or modified), as Stats and the
       speed achievements choose one, with its accuracy, kind and day;
     - the rank: at the week's start and end, from the level of the
       track used most (engine/skill.js, skill.days; engine/rank.js), and
       where the next rank begins, with the measured speed never
       rounded up past it (util/speed-unit.js, floorText);
     - one key to work on: the key with the lowest accuracy of those
       pressed often enough, as Stats and a progress link name it
       (stats/progress-snapshot.js, weakestKeys);
     - the daily mission on how many of the seven days, and the
       campaign (engine/missions.js);
     - the Coach's result for the week (release 498), one line, only
       when the Coach closed that week's plan into its log: the plan's
       outcome in the Coach's own words (coach/words.js, lastWeekWords),
       with a link to the Coach. The Coach closes a week when its page
       is opened in the week after, so a week the Coach page was not
       opened after has no such line.

   Its switch, Field reports, under What can reach you, is a preference
   of the profile (preferences.fieldReport, on unless turned off), as
   are the reports deleted (fieldReportsGone, the weeks' keys) and the
   newest one seen (fieldReportSeen), so all three follow the profile
   through sync as any preference does (sync/merge.js).

   Pure: no DOM, no storage. scripts/check-missions.mjs tests it. */

import { localDayIso } from "../util/format.js";
import { weekStart, daysFrom, indexProfile, campaignOf, countedRuns } from "./missions.js";
import { countsAsRun, fairSpeed } from "./run-counts.js";
import { floorText, thresholdText } from "../util/speed-unit.js";
import { wpmText } from "../util/speed-figure.js";
import { rankOfLevel, nextRank, rankFloorWpm } from "./rank.js";
import { mainTrack } from "./skill-summary.js";
import { weakestKeys } from "../stats/progress-snapshot.js";
import { modeName } from "../stats/mode-names.js";
import { wholeAccuracy } from "../util/number-look.js";
import { coachState } from "./coach/plan.js";
import { lastWeekWords } from "./coach/words.js";

/* What the Coach's line starts with, before the plan's result. */
export const COACH_LABEL = "From the Coach: ";
export const FIELD_REPORT_KIND = "field_report";
/* As long as the Field Post keeps a dispatch (its help: "A dispatch is
   deleted after 30 days"). */
export const KEEP_DAYS = 30;
const GONE_KEEP = 8;

const addDays = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const dayOf = (iso) => { const [y, m, d] = String(iso).split("-").map(Number); return new Date(y, m - 1, d); };
const n0 = (v) => (Number.isFinite(Number(v)) && Number(v) > 0 ? Number(v) : 0);
const fmt = (n) => Math.floor(n).toLocaleString("en-US");
const WORDS = ["no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];
const num = (n) => (Number.isInteger(n) && n >= 0 && n <= 10 ? WORDS[n] : fmt(n));
const plural = (n, one, many) => (n === 1 ? one : many);
const longDay = (iso) => dayOf(iso).toLocaleDateString("en-US", { month: "long", day: "numeric" });
const weekday = (iso) => dayOf(iso).toLocaleDateString("en-US", { weekday: "long" });

/* "two hours and five minutes", "45 minutes", "under a minute". */
export function durationText(ms) {
  const mins = Math.floor(n0(ms) / 60000);
  if (mins < 1) return "under a minute";
  const h = Math.floor(mins / 60), m = mins % 60;
  const parts = [];
  if (h) parts.push(`${num(h)} ${plural(h, "hour", "hours")}`);
  if (m) parts.push(`${num(m)} ${plural(m, "minute", "minutes")}`);
  return parts.join(" and ");
}

export const reportOn = (profile) => !(profile && profile.preferences && profile.preferences.fieldReport === false);
const goneOf = (profile) => {
  const g = profile && profile.preferences && profile.preferences.fieldReportsGone;
  return new Set(Array.isArray(g) ? g.filter((x) => typeof x === "string") : []);
};

/* The level of `tid` as of the end of `day`: the newest reading on or
   before it in skill.days, or null. */
function levelAsOf(skill, tid, day) {
  const days = skill && skill.days && typeof skill.days === "object" ? skill.days : {};
  let best = null;
  for (const d of Object.keys(days)) {
    if (d > day || (best && d <= best)) continue;
    const e = days[d] && days[d][tid];
    if (Array.isArray(e) && Number(e[2]) >= 1) best = d;
  }
  return best ? { level: Number(days[best][tid][2]), wpm: Number(days[best][tid][1]) } : null;
}

/* The report for the week that starts on `monday`, or null for a week
   with nothing typed. `speed` writes a speed in the person's unit, and
   `unit` is that unit, for the rank's line. */
export function fieldReport(profile, monday, { speed = (w) => wpmText(w), unit = "wpm", now = new Date(), idx = null } = {}) {
  const p = profile && typeof profile === "object" ? profile : {};
  const days = daysFrom(monday, localDayIso(addDays(dayOf(monday), 6)));
  const daily = p.daily && typeof p.daily === "object" ? p.daily : {};
  const ix = idx || indexProfile(p, { all: true });
  let ms = 0, runs = 0, games = 0, active = 0;
  for (const d of days) {
    const b = daily[d];
    if (!b || typeof b !== "object") continue;
    ms += n0(b.timeMs);
    runs += countedRuns(ix, d);
    games += n0(b.games);
    if (n0(b.sessions) > 0) active++;
  }
  if (!active && !games) return null;
  const from = dayOf(days[0]).getTime(), to = dayOf(days[6]).getTime() + 86400000;
  let best = null;
  for (const s of Array.isArray(p.sessions) ? p.sessions : []) {
    if (!s || s.suspect || !(n0(s.chars) > 0) || !countsAsRun(s) || !fairSpeed(s)) continue;
    const t = Date.parse(s.at);
    if (!(t >= from && t < to)) continue;
    if (!best || Number(s.wpm) > Number(best.wpm)) best = s;
  }

  const body = [];
  /* What you typed. */
  const parts = [];
  if (runs) parts.push(`${num(runs)} ${plural(runs, "run", "runs")}`);
  if (games) parts.push(`${num(games)} ${plural(games, "round", "rounds")} of games`);
  /* A week of games alone says so, with no typing time. */
  body.push(active
    ? `You typed for ${durationText(ms)} on ${num(active)} ${plural(active, "day", "days")}${parts.length ? `: ${parts.join(" and ")}` : ""}.`
    : `You played ${parts.join(" and ")}.`);
  /* The best run. */
  if (best) {
    body.push(`Your best run was ${speed(Number(best.wpm))} at ${wholeAccuracy(Number(best.acc) || 0)}% accuracy, ${runKind(best.mode)}, on ${weekday(localDayIso(new Date(best.at)))}.`);
  }
  /* The rank. */
  const tid = mainTrack(p, to);
  if (tid) {
    const end = levelAsOf(p.skill, tid, days[6]);
    const start = levelAsOf(p.skill, tid, localDayIso(addDays(dayOf(days[0]), -1)));
    const r1 = end && rankOfLevel(end.level);
    const r0 = start && rankOfLevel(start.level);
    if (r1) {
      const next = nextRank(r1);
      const where = next ? ` ${next.name} begins at ${thresholdText(rankFloorWpm(next), unit)}. Your measured speed is ${floorText(end.wpm, unit)}.` : " It is the highest rank.";
      /* A rank is kept (engine/rank.js), so the report says where the
         pace was, not that a rank rose or fell. */
      const line = !r0 ? `Your first measured pace was ${r1.name}.`
        : r1.n > r0.n ? `Your pace rose from ${r0.name} to ${r1.name}.`
          : r1.n < r0.n ? `Your pace is ${r1.name} now, down from ${r0.name}. Your rank is kept.`
            : `Your pace held at ${r1.name}.`;
      body.push(line + where);
    }
  }
  /* One key to work on. */
  const weak = weakestKeys(p, 1)[0] || null;
  /* The missions. */
  const c = campaignOf(ix, days[0], now);
  const missions = c.done ? `You finished the daily mission on ${c.count === 7 ? "all seven days" : `${num(c.count)} days`}, so the week's campaign is complete.`
    : c.count ? `You finished the daily mission on ${num(c.count)} of the ${num(c.need)} days a campaign asks for.` : "";
  /* The Coach's result for this week, when its log holds one. */
  const logged = coachState(p).log.find((o) => o && o.week === days[0]);
  const coach = logged ? { text: lastWeekWords(logged, unit).title, href: "/coach/" } : null;
  const id = `fr-${days[0]}`;
  return {
    kind: FIELD_REPORT_KIND,
    id,
    week: days[0],
    /* Dated the Monday after the week, at midnight. */
    at: addDays(dayOf(days[0]), 7).toISOString(),
    title: `Field report: the week of ${longDay(days[0])}`,
    lead: `Briefing for ${longDay(days[0])} to ${days[0].slice(0, 7) === days[6].slice(0, 7) ? String(dayOf(days[6]).getDate()) : longDay(days[6])}.`,
    body,
    key: weak ? { k: weak.k, acc: weak.acc } : null,
    missions,
    coach,
    close: "This week's orders are on Missions.",
  };
}

const article = (word) => (/^[aeiou]/i.test(word) ? "an" : "a");
/* What kind of run the best one was, in a few words. */
const RUN_KINDS = {
  time: "a timed test", words: "a word test", quote: "a quote", lesson: "a lesson", book: "a page of a book",
  custom: "one of your texts", poem: "a poem", idiom: "an idiom", parable: "a parable", drill: "a drill",
  challenge: "a challenge", wikipedia: "a Wikipedia article", speech: "a speech", song: "a song", encyclopedia: "an encyclopedia article",
};
function runKind(mode) {
  if (RUN_KINDS[mode]) return RUN_KINDS[mode];
  const name = modeName(mode).toLowerCase();
  return `${article(name)} ${name} run`;
}

/* The reports the Field Post shows now: one for each finished week
   whose Monday after is within KEEP_DAYS, newest first, leaving out
   the weeks deleted, and none while the switch is off. */
export function fieldReports(profile, { speed, unit, now = new Date() } = {}) {
  if (!reportOn(profile)) return [];
  const gone = goneOf(profile);
  const idx = indexProfile(profile, { all: true });
  const out = [];
  const thisWeek = weekStart(now);
  for (let w = addDays(thisWeek, -7); (now - addDays(w, 7)) / 86400000 < KEEP_DAYS; w = addDays(w, -7)) {
    const key = localDayIso(w);
    if (gone.has(key)) continue;
    const r = fieldReport(profile, key, { speed, unit, now, idx });
    if (r) out.push(r);
  }
  return out;
}

/* How many reports are newer than the newest one seen. */
export function unseenReports(profile, now = new Date()) {
  const seen = profile && profile.preferences && profile.preferences.fieldReportSeen;
  return fieldReports(profile, { now }).filter((r) => typeof seen !== "string" || r.week > seen).length;
}

/* The preferences after a report is deleted, or after the Field Post
   was opened: for updateActive. */
export function markGone(p, week) {
  p.preferences = p.preferences || {};
  const g = [...goneOf(p)].filter((x) => x !== week);
  g.push(week);
  p.preferences.fieldReportsGone = g.sort().slice(-GONE_KEEP);
  return p;
}
export function markSeen(p, reports) {
  const newest = (reports || []).map((r) => r.week).sort().pop();
  if (!newest) return p;
  p.preferences = p.preferences || {};
  if (!(typeof p.preferences.fieldReportSeen === "string" && p.preferences.fieldReportSeen >= newest)) p.preferences.fieldReportSeen = newest;
  return p;
}

/* The whole report as plain text, in order, for a check. */
export function reportText(r) {
  if (!r) return "";
  return [r.title, r.lead, ...r.body, r.key ? `One key to work on: ${r.key.k}, typed right ${r.key.acc}% of the time.` : "", r.missions, r.coach ? `${COACH_LABEL}${r.coach.text}.` : "", r.close].filter(Boolean).join("\n");
}
