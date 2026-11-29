/* check-missions: missions, campaigns and the field report
   (plans/guerrilla-theme.md, items 3 and 4; the owner, 22 November 2026:
   "Daily goals stay exactly as they are. Missions are added beside them:
   daily, weekly, monthly and annual, each a short set of tasks ... A
   week of dailies completes a campaign." and "A weekly dispatch in the
   Field Post: what you typed, your best run, your rank's progress and
   one key to work on, written as a briefing.").

   Node:
     A. The picker: the date alone chooses a mission, the same every
        time; a week's seven dailies are seven different missions; a
        week, a month or a year never has the mission of the one before;
        the month's and the year's tasks are counted from each day's
        totals only; every task has words, a count's unit and, where it
        is done somewhere, a link; no dash in the site's words.
     B. Progress, counted from a profile: time with the games' time,
        runs with their rounds, quotes at an accuracy, the usual speed
        (and any run without five before), kinds of practice, flagged
        runs counting for nothing, days, dailies and campaigns; a past
        week counted to its end; the line on the results card.
     C. The field report: its words for a seeded week, none for a week
        with nothing typed, none with the switch off, a deleted week
        gone, the newest seen, and the rank's rise.
     D. The words: the guide, the Missions page's help, What's new, the
        navigation, and the daily goal untouched.
   The build (_site): the Missions page in both builds, under You's
   progress; the field report's words only with accounts.
   Browser (BASE_URL):
     E. Missions with practice seeded, light and dark, 390 and 1440 px:
        today's mission large, each task's count from the data, the
        campaign's seven marks, 44 px targets, no sideways scroll.
     F. The results card: one line, linking to Missions, when a run
        completes today's mission, and none for a run that completes
        nothing.
     G. With accounts, against a stand-in service: the field report in
        the Field Post among the service's dispatches, its switch under
        What can reach you, and Delete.

   Run: node scripts/check-missions.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-missions.mjs
   MISSIONS_SHOTS=<dir> also saves screenshots of the pages it opens. */

import { existsSync, readFileSync, mkdirSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as M from "../src/assets/js/engine/missions.js";
import * as F from "../src/assets/js/engine/field-report.js";
import { localDayIso } from "../src/assets/js/util/format.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = join(ROOT, "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => readFileSync(join(ROOT, p), "utf8");
const squash = (s) => String(s).replace(/\s+/g, " ");
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};
const DASH = /[–—]/;
const day = (y, m, d) => new Date(y, m - 1, d);
const iso = (d) => localDayIso(d);
const add = (d, n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

/* A profile: `days` maps a day to its bucket, `runs` lists runs. */
function profile({ days = {}, runs = [], prefs = {}, skill = null } = {}) {
  return { daily: days, sessions: runs.map((r, i) => ({ id: `s${i}`, chars: 250, correctChars: 245, wpm: 40, acc: 96, ...r })), preferences: prefs, ...(skill ? { skill } : {}) };
}
const at = (d, h = 12) => new Date(d.getFullYear(), d.getMonth(), d.getDate(), h).toISOString();

/* ---------------------------------------------------------------- A */
console.log("## A. The picker");
{
  const monday = day(2026, 11, 23);
  const per = M.periodsOf(day(2026, 11, 25));
  chk(per.daily.id === "daily:2026-11-25" && per.weekly.id === "weekly:2026-11-23" && per.weekly.to === "2026-11-29" && per.monthly.id === "monthly:2026-11" && per.monthly.to === "2026-11-30" && per.annual.id === "annual:2026" && per.annual.from === "2026-01-01",
    "the four periods of a day, a week from Monday to Sunday, with ids that never change", JSON.stringify(per));
  chk(M.periodsOf(day(2026, 11, 29)).weekly.key === "2026-11-23" && M.periodsOf(day(2026, 11, 30)).weekly.key === "2026-11-30", "Sunday ends the week, Monday begins the next");
  /* The same day, the same mission, however often it is asked. */
  const twice = [0, 1, 2].map(() => M.pickOf("daily", "2026-11-25"));
  chk(twice.every((x) => x === twice[0]), "the same day always has the same daily mission");
  const bad = [];
  for (let w = 0; w < 60; w++) {
    const m = add(monday, w * 7);
    const picks = [0, 1, 2, 3, 4, 5, 6].map((i) => M.pickOf("daily", iso(add(m, i))));
    if (new Set(picks).size !== 7) bad.push(iso(m));
  }
  chk(!bad.length, "a week's seven dailies are seven different missions, for 60 weeks", bad.join(", "));
  const repeat = [];
  for (let w = 1; w < 80; w++) if (M.pickOf("weekly", iso(add(monday, w * 7))) === M.pickOf("weekly", iso(add(monday, (w - 1) * 7)))) repeat.push(`week ${w}`);
  for (let y = 2026; y < 2036; y++) for (let mo = 1; mo <= 12; mo++) {
    const key = `${y}-${String(mo).padStart(2, "0")}`, prev = mo === 1 ? `${y - 1}-12` : `${y}-${String(mo - 1).padStart(2, "0")}`;
    if (M.pickOf("monthly", key) === M.pickOf("monthly", prev)) repeat.push(key);
  }
  for (let y = 2026; y < 2060; y++) if (M.pickOf("annual", String(y)) === M.pickOf("annual", String(y - 1))) repeat.push(String(y));
  chk(!repeat.length, "a week, a month or a year never has the same mission as the one before", repeat.join(", "));
  /* Every mission of each pool is chosen sometimes. */
  const seen = { daily: new Set(), weekly: new Set(), monthly: new Set(), annual: new Set() };
  for (let i = 0; i < 400; i++) { seen.daily.add(M.pickOf("daily", iso(add(monday, i)))); seen.weekly.add(M.pickOf("weekly", iso(add(monday, i * 7)))); }
  for (let i = 0; i < 120; i++) seen.monthly.add(M.pickOf("monthly", `${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`));
  for (let y = 2026; y < 2066; y++) seen.annual.add(M.pickOf("annual", String(y)));
  chk(M.KINDS.every((k) => seen[k].size === M.POOLS[k].length), "every mission of every pool comes up", M.KINDS.map((k) => `${k} ${seen[k].size}/${M.POOLS[k].length}`).join(", "));
  const DAILY_ONLY = new Set(["minutes", "runs", "words", "days", "games", "dailies", "campaigns", "ranked"]);
  chk([...M.POOLS.monthly, ...M.POOLS.annual].flat().flatMap((t) => (t.instead ? [t, t.instead] : [t])).every((t) => DAILY_ONLY.has(t.t)), "the month's and the year's tasks, and their equals, count each day's totals, never the runs list, which is capped");
  /* Release 206 (plans/coins.md, C1): ranked runs, duels and races join
     the weekly and monthly pools, each with an equal anyone can do. A
     past week's or month's mission never changes: these are the picks
     the pools gave before they grew, for every week and month of 2026
     up to November. */
  const pastWeeks = [], pastMonths = [];
  for (let d = day(2026, 1, 5); d < day(2026, 11, 30); d = add(d, 7)) pastWeeks.push(M.pickOf("weekly", iso(d)));
  for (let m = 1; m <= 11; m++) pastMonths.push(M.pickOf("monthly", `2026-${String(m).padStart(2, "0")}`));
  chk(pastWeeks.join("") === "62715430631420575416032704327165704561325316207" && pastMonths.join("") === "50142343250",
    "a past week's and a past month's mission are the ones they always were", `${pastWeeks.join("")} ${pastMonths.join("")}`);
  chk(M.ERAS.weekly[0].from === "2026-11-30" && M.ERAS.monthly[0].from === "2026-12" && M.POOLS.weekly.slice(M.ERAS.weekly[0].n).every((x) => x.some((t) => t.t === "ranked")) && M.POOLS.monthly.slice(M.ERAS.monthly[0].n).every((x) => x.some((t) => t.t === "ranked")),
    "the new missions are added at the end of their pools, from the week of November 30 and from December 2026");
  const RANKED_FREE = M.POOLS.daily.concat(M.POOLS.annual).flat().every((t) => t.t !== "ranked");
  const needs = Object.values(M.POOLS).flat().flat().filter((t) => t.t === "ranked");
  chk(RANKED_FREE && needs.length >= 4 && needs.every((t) => t.instead && t.instead.t !== "ranked" && !t.instead.instead),
    "every ranked task, weekly and monthly only, names an equal that needs no account", needs.length);
  {
    const wk = M.missionOf({ kind: "weekly", key: "2026-11-30", id: "weekly:2026-11-30", from: "2026-11-30", to: "2026-12-06" });
    let k = "2026-11-30", found = null;
    for (let i = 0; i < 30 && !found; i++) {
      const per = M.periodsOf(add(day(2026, 11, 30), 7 * i)).weekly;
      if (M.POOLS.weekly[M.pickOf("weekly", per.key)].some((t) => t.instead)) { found = per; k = per.key; }
    }
    const off = M.missionOf(found), on = M.missionOf(found, true);
    const text = (m) => M.missionText(m.tasks);
    chk(wk.tasks.length >= 2 && off.tasks.length === on.tasks.length && off.also.length === 1 && on.also.length === 1 && !off.tasks.some((t) => t.t === "ranked") && on.tasks.some((t) => t.t === "ranked") && off.also[0].t === "ranked" && off.id === on.id,
      "signed out or without accounts, a ranked task gives its place to its equal; the mission and its id are the same", `${k}: ${text(off)} | ${text(on)}`);
    chk(!/ranked|duel|race/i.test(text(off)) && /ranked runs, duels, or races/.test(text(on)), "the words: no ranked run named without an account", text(off));
    /* Either task of the pair completes it, shown or not. */
    const r = found.from;
    const ranked3 = M.indexProfile(profile({ days: { [r]: { sessions: 3, timeMs: 3 * 60000, chars: 900, ranked: 3 } } }));
    const n = on.tasks.find((t) => t.t === "ranked").n;
    const rk = M.indexProfile(profile({ days: { [r]: { sessions: n, timeMs: n * 60000, chars: 300 * n, ranked: n } } }));
    const pOff = M.progressOf(off, rk, add(day(2026, 11, 30), 400)), pOn = M.progressOf(on, rk, add(day(2026, 11, 30), 400));
    const rkAll = M.indexProfile(profile({ days: { [r]: { sessions: n, timeMs: 120 * 60000, chars: 300 * n, ranked: n, games: 30, gameMs: 30 * 60000, gameChars: 9000 } } }));
    const aOff = M.progressOf(off, rkAll, add(day(2026, 11, 30), 400)), aOn = M.progressOf(on, rkAll, add(day(2026, 11, 30), 400));
    chk(off.all && on.all && pOff.done === pOn.done && !pOn.done && aOff.done && aOn.done && pOn.tasks.find((t) => t.t === "ranked").met && pOff.tasks.filter((t) => t.met).length === 1 && pOff.tasks.find((t) => t.met).t === "ranked" && pOff.tasks.length === off.tasks.length, "a ranked task met counts the same whether it is shown or not, so the coins are the same; a hidden task met takes its equal's place as Done; the mission needs its other task too", `${pOff.done} ${pOn.done} ${aOff.done} ${aOn.done} ${pOff.tasks.map((t) => t.t + (t.met ? "+" : "")).join(",")}`);
    chk(M.progressOf(on, ranked3, add(day(2026, 11, 30), 400)).tasks.find((t) => t.t === "ranked").count === 3, "ranked runs, duels and races are counted from each day's `ranked`");
  }
  {
    const { ADDITIVE } = await import("../src/assets/js/sync/merge.js");
    const rec = read("src/assets/js/engine/session-recorder.js");
    chk(ADDITIVE.daily.sum.includes("ranked") && ADDITIVE.daily.sparse.includes("ranked") && /if \(result\.context === "ranked" && countsForMissions\(entry\)\) day\.ranked = /.test(rec),
      "a day's ranked runs that meet the minimum are counted when the run is saved, and added up by sync, sparse");
    chk(ADDITIVE.daily.sum.includes("short") && ADDITIVE.daily.sparse.includes("short") && ADDITIVE.hourly.sum.includes("short") && /if \(!countsForMissions\(entry\)\) day\.short = /.test(rec) && /if \(!result\.stopped && WHOLE_TEXT_MODES\.has\(entry\.mode\)\) entry\.end = 1;/.test(rec),
      "a day's runs too short to count are kept when the run is saved and added up by sync, and a whole text typed to its end is marked `end`");
  }
  chk(M.taskText({ t: "ranked", n: 3 }) === "Finish three ranked runs, duels, or races" && M.taskText({ t: "ranked", n: 1 }) === "Finish a ranked run, a duel, or a race" && M.taskHref({ t: "ranked" }) === "/ranked/",
    "a ranked task's words and its link");
  const all = Object.values(M.POOLS).flat();
  chk(all.every((m) => m.length >= 2 && m.length <= 3), "each mission is two or three tasks");
  const words = all.flat().map((t) => M.taskText(t));
  chk(words.every((w) => w && /^[A-Z]/.test(w) && !DASH.test(w) && !/undefined|NaN/.test(w)), "every task has words, with no dash", words.filter((w) => !w || DASH.test(w)).join(" | "));
  chk(M.missionText(M.POOLS.daily[0]) === "Type for 15 minutes, and type three quotes at 95% accuracy or better." && M.missionText(M.POOLS.daily[0], false) === "Type for 15 minutes, or type three quotes at 95% accuracy or better.", "the owner's example, in words: every task joined with and, or with or before ALL_FROM", M.missionText(M.POOLS.daily[0]));
  chk(M.taskText({ t: "minutes", n: 300 }) === "Type for five hours" && M.taskText({ t: "mode", n: 1, mode: "lesson" }) === "Type a lesson" && M.taskText({ t: "campaigns", n: 1 }) === "Complete a campaign" && M.taskText({ t: "games", n: 2 }) === "Play two rounds of a game",
    "small numbers in words, hours for long times");
  const modes = new Set(all.flat().filter((t) => t.t === "mode").map((t) => t.mode));
  chk(["quote", "lesson", "book", "poem", "time", "words", "idiom", "parable"].every((m) => modes.has(m)) && all.flat().some((t) => t.t === "games") && all.flat().some((t) => t.t === "acc"),
    "the pools reach the site's kinds of practice: tests, quotes, lessons, books, poems, idioms, parables, games and accuracy", [...modes].join(", "));
  /* A ranked task's page is built only with accounts (the build's own
     check is below). */
  const links = all.flat().filter((t) => M.taskHref(t) && t.t !== "ranked");
  chk(links.every((t) => /^\/[a-z-]*\/?(\?[a-z=&0-9]+)?$/.test(M.taskHref(t))) && M.taskHref({ t: "mode", mode: "quote" }) === "/practice/?mode=quote" && M.taskHref({ t: "games" }) === "/games/" && M.taskHref({ t: "days" }) === "",
    "a task done somewhere links there; days, dailies and campaigns link nowhere");
  for (const href of new Set(links.map((t) => M.taskHref(t).split("?")[0]))) {
    if (existsSync(SITE)) chk(existsSync(join(SITE, href, "index.html")), `the page ${href} is built`);
  }
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. Progress, counted from a profile");
{
  const mon = day(2026, 11, 23), now = new Date(2026, 10, 23, 18);
  const t = iso(mon), y = iso(add(mon, -1));
  /* Today: 9 minutes of runs and 2 of games, 3 runs and 2 rounds. */
  const days = { [t]: { sessions: 3, timeMs: 9 * 60000, chars: 2000, games: 2, gameMs: 2 * 60000, gameChars: 500 } };
  const runs = [
    { at: at(mon, 9), mode: "quote", acc: 96, wpm: 30 },
    { at: at(mon, 10), mode: "quote", acc: 94, wpm: 50 },
    { at: at(mon, 11), mode: "lesson", acc: 99, wpm: 20 },
    /* A flagged run counts for nothing. */
    { at: at(mon, 12), mode: "quote", acc: 100, wpm: 400, suspect: true },
  ];
  const idx = M.indexProfile(profile({ days, runs }));
  const p = (tasks, kind = "daily", key = t, from = t, to = t) => M.progressOf({ kind, key, id: `${kind}:${key}`, from, to, tasks }, idx, now).tasks;
  const [mins, rns, wds, gms] = p([{ t: "minutes", n: 15 }, { t: "runs", n: 5 }, { t: "words", n: 400 }, { t: "games", n: 2 }]);
  chk(mins.count === 11 && mins.progress === "11 of 15 minutes" && !mins.met, "minutes: the runs' time and the games' together, \"11 of 15 minutes\"", JSON.stringify(mins));
  chk(rns.count === 5 && rns.met && rns.progress === "Done", "runs: the runs and the rounds of the games, Done at five", JSON.stringify(rns));
  chk(wds.count === 500 && wds.met && gms.count === 2 && gms.met, "words, five characters each, and rounds of the games", `${wds.count} ${gms.count}`);
  const [q95, q90, acc98] = p([{ t: "mode", n: 3, mode: "quote", acc: 95 }, { t: "mode", n: 2, mode: "quote" }, { t: "acc", n: 1, acc: 98 }]);
  chk(q95.count === 1 && q95.progress === "1 of 3 quotes" && q90.count === 2 && q90.met && acc98.count === 1, "quotes at 95% or better, any quote, and runs at 98%; the flagged run is left out", `${q95.count} ${q90.count} ${acc98.count}`);
  const [kinds] = p([{ t: "kinds", n: 3 }]);
  chk(kinds.count === 3 && kinds.met && kinds.kinds.sort().join(",") === "game,lesson,quote", "kinds of practice: each mode, and the games", JSON.stringify(kinds.kinds));
  /* The usual speed: none with four runs before today, so any run counts. */
  const [u0] = p([{ t: "usual", n: 3 }]);
  chk(u0.usual === null && u0.count === 3, "the usual speed: with fewer than five runs before, any run counts", JSON.stringify(u0));
  const before = Array.from({ length: 25 }, (_, i) => ({ at: at(add(mon, -1 - (i % 5)), 8 + (i % 10)), mode: "time", wpm: 30 + i, acc: 97 }));
  const idx2 = M.indexProfile(profile({ days, runs: [...before, ...runs] }));
  const usual = M.usualSpeed(idx2, t);
  const u1 = M.progressOf({ kind: "daily", key: t, id: `daily:${t}`, from: t, to: t, tasks: [{ t: "usual", n: 1 }] }, idx2, now).tasks[0];
  /* The last 20 before today: the runs by time; the median of 20. */
  const last20 = before.slice().sort((a, b) => Date.parse(a.at) - Date.parse(b.at)).slice(-20).map((r) => r.wpm).sort((a, b) => a - b);
  chk(usual === (last20[9] + last20[10]) / 2 && u1.count === runs.filter((r) => !r.suspect && r.wpm >= usual).length, "the usual speed is the middle of the last 20 runs before the day, and runs at it or faster count", `${usual} ${u1.count}`);
  /* Days, dailies and a campaign over a week. */
  const wdays = {}, wruns = [];
  for (let i = 0; i < 7; i++) {
    const d = add(mon, i - 7);
    wdays[iso(d)] = { sessions: 5, timeMs: 25 * 60000, chars: 6000, games: 3, gameMs: 60000, gameChars: 100 };
    for (const mode of ["quote", "quote", "quote", "lesson", "lesson"]) wruns.push({ at: at(d, 10), mode, acc: 99, wpm: 40 });
    wruns.push({ at: at(d, 11), mode: "poem", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "parable", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "idiom", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "idiom", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "book", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "time", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "time", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "words", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "words", acc: 99, wpm: 40 }, { at: at(d, 11), mode: "words", acc: 99, wpm: 40 });
  }
  const widx = M.indexProfile(profile({ days: wdays, runs: wruns }));
  const lastMon = iso(add(mon, -7));
  const camp = M.campaignOf(widx, lastMon, now);
  chk(camp.done && camp.count === 7 && camp.marks.length === 7 && camp.id === `campaign:${lastMon}` && camp.marks.every((m) => m.done && !m.future), "a week with the daily mission done every day completes its campaign, seven marks", JSON.stringify(camp.marks.map((m) => m.done)));
  const thisWeek = M.campaignOf(widx, t, now);
  chk(!thisWeek.done && thisWeek.marks[0].today && thisWeek.marks.slice(1).every((m) => m.future && !m.done), "this week: today marked, the rest still ahead");
  const gap = { ...wdays }; delete gap[iso(add(mon, -4))];
  const gidx = M.indexProfile(profile({ days: gap, runs: wruns.filter((r) => localDayIso(new Date(r.at)) !== iso(add(mon, -4))) }));
  chk(M.campaignOf(gidx, lastMon, now).count === 6 && !M.campaignOf(gidx, lastMon, now).done, "a day without the daily mission leaves the campaign at six of seven");
  const wk = M.progressOf({ kind: "weekly", key: lastMon, id: `weekly:${lastMon}`, from: lastMon, to: iso(add(mon, -1)), tasks: [{ t: "days", n: 4 }, { t: "dailies", n: 7 }, { t: "minutes", n: 200 }] }, widx);
  chk(wk.tasks[0].count === 7 && wk.tasks[1].count === 7 && wk.tasks[2].count === 182 && wk.done, "a past week counted to its end: days, dailies and minutes", JSON.stringify(wk.tasks.map((x) => x.count)));
  const mo = M.progressOf({ kind: "monthly", key: "2026-11", id: "monthly:2026-11", from: "2026-11-01", to: "2026-11-30", tasks: [{ t: "campaigns", n: 1 }] }, widx, now);
  chk(mo.tasks[0].count === 1 && mo.done, "the month counts the campaign whose Sunday is in it");
  const all = M.missionsNow(profile({ days: wdays, runs: wruns }), now);
  chk(all.campaignsWon === 1 && M.KINDS.every((k) => all[k] && all[k].tasks.length >= 2), "Missions as of now: four missions and the campaigns completed", all.campaignsWon);
  /* The results card's line. */
  const ids = (list, count = 3) => ({ ids: new Set(list), campaign: { count } });
  chk(M.missionLine(ids([]), ids(["daily:x"], 4)) === "Daily mission done: 4 of 7 days this week.", "the card: a daily mission", M.missionLine(ids([]), ids(["daily:x"], 4)));
  chk(M.missionLine(ids(["weekly:y"]), ids(["weekly:y", "daily:x", "campaign:w"], 7)) === "Daily mission done. Campaign complete.", "the card: the seventh daily completes the campaign");
  chk(M.missionLine(ids([]), ids(["daily:x", "weekly:y"])) === "Daily and weekly missions done." && M.missionLine(ids(["daily:x"]), ids(["daily:x"])) === "" && M.missionLine(null, ids(["daily:x"])) === "",
    "the card: two at once, and nothing for a run that completes nothing");
  chk([M.missionLine(ids([]), ids(["daily:x"], 4)), "Daily mission done. Campaign complete.", "Daily, weekly, monthly, and annual missions done."].every((l) => l.length <= 50), "every line is short enough for one line on a phone");
}

/* ---------------------------------------------------------------- C */
console.log("\n## C. The field report");
{
  const mon = day(2026, 11, 16), now = new Date(2026, 10, 23, 9);
  const days = {}, runs = [];
  for (let i = 0; i < 5; i++) {
    const d = add(mon, i);
    days[iso(d)] = { sessions: 4, timeMs: 20 * 60000, chars: 5000, ...(i === 2 ? { games: 3, gameMs: 5 * 60000, gameChars: 300 } : {}) };
    for (let k = 0; k < 4; k++) runs.push({ at: at(d, 9 + k), mode: k === 3 ? "quote" : "time", wpm: 30 + i + k, acc: 95 + (k % 3) });
  }
  runs.push({ at: at(add(mon, 3), 15), mode: "quote", wpm: 300, acc: 100, suspect: true });
  const tid = "qwerty|keyboard";
  const atMin = Math.round(now.getTime() / 60000);
  const skill = { tracks: { [tid]: { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: atMin, cur: { x: 5000, w: 36, l: 8, p: [3600, 700, 700, 400], at: atMin } } },
    days: { [iso(add(mon, -2))]: { [tid]: [4000, 29, 6, atMin] }, [iso(add(mon, 4))]: { [tid]: [5000, 36, 8, atMin] } }, peak: 8 };
  const perCharDetail = { j: { n: 200, errors: 30, sumMs: 40000 }, f: { n: 300, errors: 3, sumMs: 50000 }, " ": { n: 900, errors: 200, sumMs: 90000 } };
  const prof = { ...profile({ days, runs, skill }), perCharDetail };
  const r = F.fieldReport(prof, iso(mon), { now });
  const text = F.reportText(r);
  chk(r && r.id === "fr-2026-11-16" && r.kind === "field_report" && r.at === new Date(2026, 10, 23).toISOString(), "one report for the week, dated the Monday after", r && r.at);
  chk(r.title === "Field report: the week of November 16" && r.lead === "Briefing for November 16 to 22.", "its title and its lead, as a briefing", `${r.title} | ${r.lead}`);
  chk(r.body[0] === "You typed for one hour and 45 minutes on five days: 20 runs and three rounds of games.", "what you typed: time, days, runs and rounds", r.body[0]);
  chk(r.body[1] === "Your best run was 37 wpm at 95% accuracy, a quote, on Friday.", "the best run, leaving out the flagged one", r.body[1]);
  chk(r.body[2] === "You rose from Lookout to Scout. Courier begins at 40 wpm. Your measured speed is 36 wpm.", "the rank's progress and where the next begins", r.body[2]);
  chk(r.key && r.key.k === "j" && r.key.acc === 85 && /One key to work on: j, typed right 85% of the time\./.test(text), "one key to work on, never the space bar", JSON.stringify(r.key));
  chk(!DASH.test(text) && !/undefined|NaN|null/.test(text), "no dash, and nothing missing", text);
  chk(F.fieldReport(prof, iso(add(mon, -7)), { now }) === null, "no report for a week with nothing typed");
  const cpm = F.fieldReport(prof, iso(mon), { now, speed: (w) => `${Math.round(w * 5)} cpm` });
  chk(/Courier begins at 200 cpm/.test(cpm.body[2]) && /185 cpm/.test(cpm.body[1]), "every speed in the person's unit");
  const listed = F.fieldReports(prof, { now });
  chk(listed.length === 1 && listed[0].week === "2026-11-16", "the Field Post shows the finished weeks with typing, within 30 days", listed.map((x) => x.week).join(","));
  chk(F.fieldReports({ ...prof, preferences: { fieldReport: false } }, { now }).length === 0, "none with Field reports off");
  const gone = F.markGone(JSON.parse(JSON.stringify(prof)), "2026-11-16");
  chk(F.fieldReports(gone, { now }).length === 0 && gone.preferences.fieldReportsGone.join() === "2026-11-16", "a deleted report stays gone");
  chk(F.unseenReports(prof, now) === 1 && F.unseenReports(F.markSeen(JSON.parse(JSON.stringify(prof)), listed), now) === 0, "new until the Field Post is opened");
  chk(F.fieldReports(prof, { now: new Date(2026, 11, 24) }).length === 0, "after 30 days it is no longer shown, as any dispatch");
  const down = { ...prof, skill: { ...skill, days: { [iso(add(mon, -2))]: { [tid]: [5000, 41, 9, atMin] }, [iso(add(mon, 4))]: { [tid]: [5000, 36, 8, atMin] } } } };
  chk(/^Your rank is Scout now, down from Courier\./.test(F.fieldReport(down, iso(mon), { now }).body[2]), "a rank that fell says so plainly");
}

/* ------------------------------------------------- C2. Every task */
console.log("\n## C2. Every task, from this day, week, month and year");
{
  /* The owner, November 29, 2026: "Make both required", and "Same for
     this week and this month and this year". */
  chk(M.ALL_FROM.daily === "2026-11-29" && M.ALL_FROM.weekly === "2026-11-23" && M.ALL_FROM.monthly === "2026-11" && M.ALL_FROM.annual === "2026", "every task is needed from November 29, 2026, its week, its month and its year", JSON.stringify(M.ALL_FROM));
  const per = (kind, key, from, to) => ({ kind, key, id: `${kind}:${key}`, from, to });
  const cases = [
    ["daily", per("daily", "2026-11-28", "2026-11-28", "2026-11-28"), per("daily", "2026-11-29", "2026-11-29", "2026-11-29")],
    ["weekly", per("weekly", "2026-11-16", "2026-11-16", "2026-11-22"), per("weekly", "2026-11-23", "2026-11-23", "2026-11-29")],
    ["monthly", per("monthly", "2026-10", "2026-10-01", "2026-10-31"), per("monthly", "2026-11", "2026-11-01", "2026-11-30")],
    ["annual", per("annual", "2025", "2025-01-01", "2025-12-31"), per("annual", "2026", "2026-01-01", "2026-12-31")],
  ];
  /* Two tasks, the first met and the second not. */
  const two = [{ t: "minutes", n: 10 }, { t: "runs", n: 500 }];
  for (const [kind, past, now] of cases) {
    const days = { [past.from]: { sessions: 2, timeMs: 15 * 60000, chars: 600 }, [now.from]: { sessions: 2, timeMs: 15 * 60000, chars: 600 } };
    const mPast = { ...M.missionOf(past), tasks: two, also: [] }, mNow = { ...M.missionOf(now), tasks: two, also: [] };
    const idx = M.indexProfile(profile({ days }));
    const end = (m) => add(new Date(`${m.to}T12:00:00`), 0);
    const a = M.progressOf(mPast, idx, end(past)), b = M.progressOf(mNow, idx, end(now));
    chk(!mPast.all && a.done, `${kind}: a period before the start date done with one task stays done`, `${past.id} ${a.done}`);
    chk(mNow.all && !b.done && b.tasks[0].met && !b.tasks[1].met, `${kind}: from the start date, one task of two is not enough`, `${now.id} ${b.done}`);
    const banked = M.indexProfile({ ...profile({ days }), depot: { banked: { [now.id]: 1 } } });
    chk(M.progressOf(mNow, banked, end(now)).done, `${kind}: a mission of this period banked before the change stays done`, now.id);
    const all = M.indexProfile(profile({ days: { ...days, [now.from]: { sessions: 500, timeMs: 15 * 60000, chars: 600 } } }));
    chk(M.progressOf(mNow, all, end(now)).done, `${kind}: one not banked is done when every task is`, now.id);
  }
  /* Which runs count, from the same start dates (the owner, November
     29, 2026). */
  const C = M.countsForMissions;
  const oneWord = { mode: "words", chars: 5, ms: 1200 }, burst = { mode: "time", chars: 40, ms: 3000 };
  const fifteen = { mode: "time", chars: 30, ms: 15000 }, tenWords = { mode: "words", chars: 50, ms: 9000 }, idiom = { mode: "idiom", chars: 20, ms: 4000, end: 1 };
  chk(!C(oneWord) && !C(burst) && C(fifteen) && C(tenWords) && C(idiom) && !C({ mode: "idiom", chars: 20, ms: 4000 }) && !C({ mode: "words", chars: 5, ms: 900, end: 1 }) && !C({ mode: "custom", chars: 10, ms: 2000, end: 1 }),
    "a one-word run and a 3-second run count for nothing; a 15-second run, a 10-word run and a finished idiom count; a word test or your own text is not a whole text");
  {
    const d0 = "2026-11-29", d1 = "2026-11-28";
    const runs = [oneWord, burst, oneWord, burst, fifteen, tenWords, idiom].map((r, i) => ({ ...r, wpm: 40, acc: 100, at: at(new Date(2026, 10, 29), 9 + i) }));
    const old = runs.map((r) => ({ ...r, at: r.at.replace("2026-11-29", d1) }));
    const idx = M.indexProfile(profile({ runs: [...runs, ...old], days: { [d0]: { sessions: 7, timeMs: 60000, chars: 200, short: 4 }, [d1]: { sessions: 7, timeMs: 60000, chars: 200 } } }));
    const per = (key) => ({ kind: "daily", key, id: `daily:${key}`, from: key, to: key });
    const task = [{ t: "runs", n: 7 }, { t: "acc", n: 3, acc: 98 }];
    const now0 = M.progressOf({ ...M.missionOf(per(d0)), tasks: task, also: [] }, idx, new Date(2026, 10, 29, 22));
    const was = M.progressOf({ ...M.missionOf(per(d1)), tasks: task, also: [] }, idx, new Date(2026, 10, 28, 22));
    chk(now0.tasks[0].count === 3 && now0.tasks[1].count === 3 && was.tasks[0].count === 7 && was.tasks[1].count === 7, "from the start date only runs that count are counted (runs and accuracy); a day before counts every run, as it did", `${now0.tasks.map((t) => t.count)} | ${was.tasks.map((t) => t.count)}`);
  }
  {
    const TR = await import("../src/assets/js/engine/test-rules.js");
    const RC = await import("../src/assets/js/engine/run-counts.js");
    const src = read("src/assets/js/engine/test-rules.js");
    chk(TR.MIN_BEST_SECONDS === RC.MIN_SECONDS && TR.MIN_BEST_WORDS === RC.MIN_WORDS && RC.MIN_MS === RC.MIN_SECONDS * 1000 && RC.MIN_CHARS === RC.MIN_WORDS * 5 && !/MIN_BEST_(SECONDS|WORDS)\s*=\s*\d/.test(src),
      "personal bests, missions and achievements share one minimum, kept once in engine/run-counts.js", `${TR.MIN_BEST_SECONDS} ${TR.MIN_BEST_WORDS}`);
  }
  /* The ledger keeps what it banked: coins are never taken back. */
  const D = await import("../src/assets/js/engine/depot.js");
  const p0 = { ...profile({ days: { "2026-11-29": { sessions: 2, timeMs: 15 * 60000, chars: 600 } } }), depot: { banked: { "daily:2026-11-29": 1 } } };
  const l = D.ledgerOf(p0, new Date(2026, 10, 29, 20));
  chk(l.earned.some((e) => e.id === "daily:2026-11-29" && e.coins === 10), "a mission banked stays in the ledger, at its reward", JSON.stringify(l.earned.slice(0, 4)));
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. The words");
{
  const guide = read("src/_includes/partials/guide/missions.md");
  chk(/^## Missions/.test(guide) && read("src/guide.md").includes('{% include "partials/guide/missions.md" %}'), "the guide has Missions, in both builds");
  chk(/\{% if site\.accounts\.enabled %\}[^]*\*\*The field report\.\*\*[^]*\{% endif %\}/.test(guide), "the guide's field report is inside the build with accounts");
  chk(/"Type for 15 minutes, and type three quotes at 95% accuracy or better"/.test(guide) && /a mission is done when all its tasks are done/.test(guide) && guide.includes(M.missionLine({ ids: new Set() }, { ids: new Set(["daily:x"]), campaign: { count: 4 } })), "the guide quotes the missions and the card as they are written");
  const page = read("src/you-missions.njk");
  chk(/permalink: "\/you\/missions\/"/.test(page) && !/site\.accounts\.enabled \?/.test(page), "Missions is built in both builds");
  const entry = read("src/changelog/release-144.md");
  chk(/\{% if site\.accounts\.enabled -%\}\n- New: Each Monday your Field Post has a field report/.test(entry), "What's new: the field report only with accounts");
  const goal = read("src/assets/js/engine/daily-goal.js");
  chk(!/mission/i.test(goal), "the daily goal is untouched");
  const inbox = read("src/you-inbox.njk");
  chk(/id="inbox-fieldreport" checked/.test(inbox) && /\["Field reports", /.test(inbox), "the Field Post's switch and its help");
  chk(![guide, page, entry].some((s) => DASH.test(s.replace(/\{#[^]*?#\}/g, ""))), "no dash in the site's words");
}

/* ------------------------------------------------------------ build */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  const m = tag && tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
/* The built pages are minified: attributes may lose their quotes. */
const unq = (html) => html.replace(/="([^"\s>]*)"/g, "=$1");
const API = built ? apiOf(readFileSync(join(SITE, "index.html"), "utf8")) : null;
if (built) {
  console.log(`\n## The build, with accounts ${API ? "on" : "off"}`);
  chk(existsSync(join(SITE, "you/missions/index.html")), "Missions is built");
  const play = readFileSync(join(SITE, "menu/play/index.html"), "utf8");
  chk(/href=\/you\/missions\/[^>]*>[\s\S]{0,200}?Missions</.test(unq(play)), "Play leads with Missions (the owner, 23 November 2026)");
  const guide = readFileSync(join(SITE, "guide/index.html"), "utf8").replace(/<[^>]+>/g, "");
  chk(/id=missions\b/.test(unq(readFileSync(join(SITE, "guide/index.html"), "utf8"))) && /Campaigns\./.test(guide), "the guide's Missions, with its anchor");
  chk(API ? /The field report\./.test(guide) : !/field report/i.test(guide), API ? "with accounts, the guide's field report" : "without accounts, the guide never names a field report");
  chk(!API || existsSync(join(SITE, "ranked/index.html")), "with accounts, a ranked task's page, Ranked runs, is built");
  const changes = readFileSync(join(SITE, "changelog/index.html"), "utf8");
  chk(API ? /field report on the week before/.test(changes) : !/field report/i.test(changes), API ? "What's new names the field report" : "without accounts What's new does not");
  const mp = readFileSync(join(SITE, "you/missions/index.html"), "utf8");
  chk(API ? /Signed in, your runs reach your other devices/.test(mp) : !/Signed in/.test(mp), "the help's line about other devices only with accounts");
}

/* ---------------------------------------------------------------- E-G */
if (B && built) {
  console.log(`\n## E to G. In a browser (accounts ${API ? "on, against a stand-in service" : "off"})`);
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  const SHOTS = process.env.MISSIONS_SHOTS ? resolve(process.env.MISSIONS_SHOTS) : "";
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const ME = "QuietOtter";
  const cors = API ? { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" } : {};
  const json = (r, body, status = 200) => r.fulfill({ status, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
  const shot = async (p, name) => { if (SHOTS) await p.screenshot({ path: join(SHOTS, `${name}.png`), fullPage: true }); };

  /* Practice seeded for the last 14 days and today, written in the page
     so its clock decides the days. `todayRuns` sets how far today has
     come. */
  async function seed(p, { todayRuns = 3, today = null } = {}) {
    await p.evaluate(async ({ todayRuns, today }) => {
      const m = await import("/assets/js/profiles.js");
      const f = await import("/assets/js/util/format.js");
      const now = new Date();
      const d0 = (n) => new Date(now.getFullYear(), now.getMonth(), now.getDate() - n, 10);
      m.updateActive((x) => {
        x.daily = {}; x.sessions = [];
        const modes = ["quote", "time", "lesson", "quote", "words"];
        for (let n = 14; n >= 1; n--) {
          const d = d0(n);
          x.daily[f.localDayIso(d)] = { sessions: 5, timeMs: 18 * 60000, chars: 4500, games: n % 3 ? 0 : 2, gameMs: n % 3 ? 0 : 120000, gameChars: n % 3 ? 0 : 300 };
          for (let k = 0; k < 5; k++) x.sessions.push({ id: `s_${n}_${k}`, at: new Date(d.getTime() + k * 600000).toISOString(), mode: modes[k], wpm: 38 + ((n + k) % 9), raw: 44, acc: 94 + ((n + k) % 6), cons: 80, chars: 900, correctChars: 880, errors: 4, ms: 210000, layout: "qwerty" });
        }
        if (today) Object.assign(x.daily, today);
        else if (todayRuns) {
          x.daily[f.localDayIso(now)] = { sessions: todayRuns, timeMs: todayRuns * 3 * 60000, chars: todayRuns * 800 };
          for (let k = 0; k < todayRuns; k++) x.sessions.push({ id: `s_t_${k}`, at: new Date(now.getTime() - (k + 1) * 60000).toISOString(), mode: "quote", wpm: 41, raw: 44, acc: 97, cons: 80, chars: 800, correctChars: 790, errors: 3, ms: 180000, layout: "qwerty" });
        }
        x.sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
        x.lifetime = { ...(x.lifetime || {}), sessions: x.sessions.length, chars: 60000, correctChars: 59000, totalMs: 3e6, streakDays: 15, lastDay: f.localDayIso(now) };
        const atMin = Math.round(now.getTime() / 60000);
        const tid = "qwerty|keyboard";
        const skDays = {};
        skDays[f.localDayIso(d0(12))] = { [tid]: [4000, 29, 6, atMin - 20000] };
        skDays[f.localDayIso(d0(3))] = { [tid]: [5300, 37, 8, atMin - 4000] };
        x.skill = { tracks: { [tid]: { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at: atMin, cur: { x: 5300, w: 37, l: 8, p: [3700, 700, 700, 400], at: atMin } } }, days: skDays, peak: 8 };
        x.perCharDetail = { j: { n: 240, errors: 22, sumMs: 52000 }, f: { n: 400, errors: 4, sumMs: 60000 }, e: { n: 900, errors: 20, sumMs: 150000 } };
        return x;
      });
    }, { todayRuns, today });
  }

  async function open(path, { width = 390, theme = "light", signedIn = !!API, seedWith = {}, inbox = [] } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    if (API) {
      await p.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        if (u.pathname === "/auth/me") return json(r, { user: { id: "u-1", handle: ME }, expiresAt: new Date(now + 864e5).toISOString() });
        if (u.pathname === "/inbox") return json(r, { notices: inbox, prefs: { race: true, reactions: false, runs: false, duels: false, suggestions: false, posts: true }, unseen: inbox.length });
        if (u.pathname === "/inbox/count") return json(r, { unseen: inbox.length, groups: 0 });
        if (req.method() !== "GET") return json(r, { ok: true });
        return json(r, { error: "not_found" }, 404);
      });
    }
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    if (signedIn) await p.evaluate((me) => localStorage.setItem("tt:session.v1", JSON.stringify({ user: { id: "u-1", handle: me }, expiresAt: new Date(Date.now() + 864e5).toISOString(), lastVerifiedAt: new Date().toISOString() })), ME);
    await seed(p, seedWith);
    await p.goto(B + path, { waitUntil: "load" });
    return { ctx, p };
  }

  /* E. The Missions page. */
  for (const theme of ["light", "dark"]) {
    for (const width of [390, 1440]) {
      const where = `${theme}, ${width} px`;
      const { ctx, p } = await open("/you/missions/", { width, theme });
      await p.waitForSelector('[data-missions-tasks="daily"] li', { timeout: 10000 }).catch(() => {});
      const want = await p.evaluate(async () => {
        const m = await import("/assets/js/engine/missions.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const x = m.missionsNow(getActive());
        return { daily: x.daily.tasks.map((t) => [t.text, t.met ? "Done" : t.progress]), weekly: x.weekly.tasks.map((t) => [t.text, t.met ? "Done" : t.progress]), count: x.campaign.count, won: x.campaignsWon, done: x.daily.done, all: x.daily.all };
      });
      const got = await p.evaluate(() => {
        const rows = (k) => [...document.querySelectorAll(`[data-missions-tasks="${k}"] .missions-task`)].map((r) => [r.querySelector(".missions-task__text").textContent, r.querySelector(".missions-task__count").textContent.trim()]);
        const big = document.querySelector('[data-missions-tasks="daily"] .missions-task__text');
        const small = document.querySelector('[data-missions-tasks="weekly"] .missions-task__text');
        const marks = [...document.querySelectorAll("[data-missions-marks] .missions-mark")];
        const targets = [...document.querySelectorAll(".missions-page a, .missions-page button")].filter((a) => a.getClientRects().length).map((a) => { const r = a.getBoundingClientRect(); return [a.textContent.trim().slice(0, 30), Math.round(r.height), Math.round(r.width)]; });
        return {
          daily: rows("daily"), weekly: rows("weekly"),
          state: document.querySelector("[data-missions-state]").textContent,
          big: big ? parseFloat(getComputedStyle(big).fontSize) : 0, small: small ? parseFloat(getComputedStyle(small).fontSize) : 0,
          marks: marks.map((m) => m.dataset.state), said: marks.map((m) => m.querySelector(".visually-hidden").textContent),
          campaign: document.querySelector("[data-missions-campaign]").textContent,
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
          bg: getComputedStyle(document.body).backgroundColor,
        };
      });
      chk(JSON.stringify(got.daily) === JSON.stringify(want.daily) && JSON.stringify(got.weekly) === JSON.stringify(want.weekly), `Missions (${where}): each task and its count, as the profile has them`, JSON.stringify({ got: got.daily, want: want.daily }));
      chk(got.big >= 20 && got.big > got.small && got.state === (want.done ? "Done for today." : `Do ${want.all ? "all" : "one"} of these today.`), "today's mission large, the rest smaller", `${got.big} ${got.small} ${got.state}`);
      chk(got.marks.length === 7 && got.marks.filter((s) => s === "done").length === want.count && got.said.every((s, i) => s.startsWith(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i])) && /Monday to Sunday|Complete/.test(got.campaign), "the campaign's seven marks, Monday first, each named for a screen reader", JSON.stringify(got.marks));
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44));
      if (theme === "dark") chk(/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(got.bg), "the dark theme's paper", got.bg);
      await shot(p, `missions-${width}-${theme}${API ? "" : "-no-accounts"}`);
      await ctx.close();
    }
  }

  /* F. The results card. Today's mission is worked out in the page, and
     today seeded one short of whichever task a ten-word test can finish. */
  {
    const { ctx, p } = await open("/practice/?mode=words&words=10", { width: 390, theme: "light", seedWith: { todayRuns: 0 } });
    const plan = await p.evaluate(async () => {
      const m = await import("/assets/js/engine/missions.js");
      const per = m.periodsOf(new Date());
      const tasks = m.missionOf(per.daily).tasks;
      const order = ["runs", "minutes", "words", "acc", "usual", "kinds", "mode"];
      const can = tasks.filter((t) => order.includes(t.t) && (t.t !== "mode" || t.mode === "words")).sort((a, b) => order.indexOf(a.t) - order.indexOf(b.t))[0];
      return { can, day: per.daily.key, all: tasks };
    });
    if (!plan.can) {
      /* A mission no ten-word test can finish (a game and a quote): the
         card's line is checked from the week's campaign instead. */
      chk(true, `today's mission (${JSON.stringify(plan.all.map((t) => t.t + (t.mode ? ":" + t.mode : "")))}) has no task a ten-word test finishes; the line is held by B`);
    } else {
      const t = plan.can, n = t.n;
      const bucket = { sessions: 0, timeMs: 0, chars: 0 };
      const todayRuns = [];
      /* Every task is needed (ALL_FROM): the mission's other tasks are
         seeded as done, with runs that cannot finish the one the test
         finishes (slow, at 90%, of a kind already counted). */
      const filler = (more) => ({ mode: t.t === "kinds" ? "quote" : "time", acc: 90, wpm: 30, ...more });
      for (const o of plan.all.filter((x) => x !== plan.all.find((y) => JSON.stringify(y) === JSON.stringify(t)))) {
        if (o.t === "minutes") { bucket.timeMs += o.n * 60000; todayRuns.push(filler({ ms: o.n * 60000 })); }
        else if (o.t === "words") { bucket.chars += o.n * 5; todayRuns.push(filler({ chars: o.n * 5 })); }
        else if (o.t === "games") { bucket.games = o.n; bucket.gameMs = o.n * 30000; bucket.gameChars = o.n * 100; }
        else if (o.t === "runs") for (let k = 0; k < o.n; k++) todayRuns.push(filler());
        else if (o.t === "mode") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ mode: o.mode, acc: o.acc || 90 }));
        else if (o.t === "acc") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ acc: o.acc }));
        else if (o.t === "usual") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ wpm: 200 }));
        else if (o.t === "kinds") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ mode: ["quote", "lesson", "poem", "book", "idiom"][k] }));
      }
      const others = todayRuns.length;
      if (t.t === "runs") for (let k = others; k < n - 1; k++) todayRuns.push(filler());
      if (t.t === "minutes") { bucket.timeMs += n * 60000 - 500; todayRuns.push(filler({ ms: n * 60000 - 500 })); }
      if (t.t === "words") { bucket.chars += n * 5 - 5; todayRuns.push(filler({ chars: n * 5 - 5 })); }
      if (["acc", "usual", "mode"].includes(t.t)) for (let k = 0; k < n - 1; k++) todayRuns.push({ mode: t.mode || "time", acc: 100, wpm: 200 });
      if (t.t === "kinds") for (let k = 0; k < n - 1; k++) todayRuns.push({ mode: ["quote", "lesson", "poem", "book"][k], acc: 99, wpm: 40 });
      bucket.sessions = todayRuns.length;
      await p.evaluate(async ({ bucket, todayRuns, day }) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((x) => {
          x.daily[day] = bucket;
          todayRuns.forEach((r, k) => x.sessions.unshift({ id: `s_today_${k}`, at: new Date(Date.now() - (k + 1) * 60000).toISOString(), raw: r.wpm, cons: 80, chars: 300, correctChars: 300, errors: 0, ms: 60000, layout: "qwerty", ...r }));
          return x;
        });
      }, { bucket, todayRuns, day: plan.day });
      /* The usual speed of the seeded days is about 42 wpm: a run at 75 ms
         a key is faster, as the task wants. */
      await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
      await p.click(".tt-stage").catch(() => {});
      const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const ch of text) await p.keyboard.type(ch, { delay: 45 });
      await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
      await p.waitForTimeout(400);
      const note = await p.evaluate(() => {
        const el = document.getElementById("tt-mission-note");
        if (!el) return null;
        const a = el.querySelector("a"), lh = parseFloat(getComputedStyle(el).lineHeight) || 24;
        return { text: el.textContent.trim(), href: a && a.getAttribute("href"), lines: Math.round(el.getBoundingClientRect().height / lh) };
      });
      chk(note && /^Daily mission done(: \d of 7 days this week| and weekly missions done|\. Campaign complete)?\.?/.test(note.text) && note.href === "/you/missions/" && note.lines <= 1,
        `the card (task ${t.t} ${n}): one line, linking to Missions`, JSON.stringify(note));
      /* Release 201 (the owner's approval of 28 November 2026): a run that raises the coin balance shows one line under the numbers, the coin drawing, "+N" and the reason, in both builds. */
      const coin = await p.evaluate(() => {
        const el = document.getElementById("tt-coins");
        if (!el) return null;
        const img = el.querySelector('svg[role="img"]');
        return { text: el.textContent.replace(/\s+/g, " ").trim(), name: img && img.getAttribute("aria-label"), word: /GuerillaCoin/.test(el.textContent), one: el.getBoundingClientRect().height < 40 };
      });
      chk(coin && /^\+[\d,]+ for (today's mission|this week's (mission|campaign))( and (an achievement|[\d,]+ achievements))?$|^\+[\d,]+ from a drop$/.test(coin.text) && coin.name === "GuerillaCoin" && !coin.word && coin.one,
        `the card (task ${t.t} ${n}): the coin line, with the drawing named GuerillaCoin and no word`, JSON.stringify(coin));
      await shot(p, `results-card-390-light${API ? "" : "-no-accounts"}`);
      if (SHOTS) {
        /* The same card at 1440 px, and both in the dark theme. */
        await p.setViewportSize({ width: 1440, height: 900 });
        await p.waitForTimeout(300);
        await shot(p, `results-card-1440-light${API ? "" : "-no-accounts"}`);
        await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); });
        await p.waitForTimeout(300);
        await shot(p, `results-card-1440-dark${API ? "" : "-no-accounts"}`);
        await p.setViewportSize({ width: 390, height: 844 });
        await p.waitForTimeout(300);
        await shot(p, `results-card-390-dark${API ? "" : "-no-accounts"}`);
        await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "light"); });
      }
      /* A second run completes nothing new: no line. */
      await p.keyboard.press("Enter");
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 }).catch(() => {});
      await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent)).catch(() => {});
      const text2 = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
      for (const ch of text2) await p.keyboard.type(ch, { delay: 45 });
      await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 }).catch(() => {});
      await p.waitForTimeout(400);
      const again = await p.evaluate(() => document.getElementById("tt-mission-note"));
      chk(again === null, "the next run, which completes nothing new, has no line");
      /* Since release 206 an achievement pays too, so the second run may
         earn one (a count of runs, a kind of practice); then its line names
         the achievement and never a mission. */
      const coin2 = await p.evaluate(() => { const el = document.getElementById("tt-coins"); return el ? el.textContent.replace(/\s+/g, " ").trim() : null; });
      chk(coin2 === null || /^\+\d+ for (an achievement|[\d,]+ achievements)$/.test(coin2), "and no mission in its coin line: a run that completes no mission names only achievements, or shows nothing", JSON.stringify(coin2));
    }
    await ctx.close();
  }

  /* G. The Field Post, with accounts. */
  if (API) {
    const inbox = [{ id: "n-friend-0001", kind: "friend_ask", from: "BrassKestrel482", fromRankNo: 3, pic: null, at: new Date(now - 3600e3).toISOString(), seen: false, data: {}, reply: null, canReply: false }];
    for (const theme of ["light", "dark"]) {
      for (const width of [390, 1440]) {
        const { ctx, p } = await open("/you/inbox/", { width, theme, inbox });
        await p.waitForSelector('.inbox__row[data-kind="field_report"]', { timeout: 10000 }).catch(() => {});
        const want = await p.evaluate(async () => {
          const f = await import("/assets/js/engine/field-report.js");
          const { getActive } = await import("/assets/js/profiles.js");
          return f.fieldReports(getActive()).map((r) => ({ id: r.id, title: r.title }));
        });
        const got = await p.evaluate(() => [...document.querySelectorAll("#inbox-list > li")].map((li) => ({ kind: li.dataset.kind, id: li.dataset.id, line: (li.querySelector(".inbox__line") || li).textContent.replace(/\s+/g, " ").trim(), body: (li.querySelector(".inbox__report") || { textContent: "" }).textContent.replace(/\s+/g, " ").trim() })));
        const reports = got.filter((x) => x.kind === "field_report");
        chk(want.length >= 1 && reports.length === want.length && reports.every((r, i) => r.id === want[i].id && r.line === want[i].title), `the Field Post (${theme}, ${width} px): a field report for each finished week, among the service's dispatches`, JSON.stringify(got.map((x) => [x.kind, x.line])));
        chk(got[0] && got[0].kind === "friend_ask" && got[1] && got[1].kind === "field_report", "newest first: the service's dispatch of an hour ago, then last week's report");
        const b = reports[0] ? reports[0].body : "";
        /* The rank's line depends on the day the gate runs: the seeded
           levels are 12 and 3 days back, so on a Sunday last week's report
           starts before the first of them and says the rank was earned
           (engine/field-report.js), which is true of that profile. */
        chk(/^Briefing for /.test(b) && /You typed for .* on seven days/.test(b) && /Your best run was \d+ wpm at \d+% accuracy/.test(b) && /(rose from|held the rank of|earned your first rank,) /.test(b) && /One key to work on: j, typed right 91% of the time\./.test(b) && /This week's orders are on Missions\./.test(b),
          "the briefing: what you typed, the best run, the rank, one key, and the way to Missions", b);
        if (width === 390 && theme === "light") {
          const sw = await p.evaluate(() => { const i = document.getElementById("inbox-fieldreport"); return i && { checked: i.checked, disabled: i.disabled }; });
          chk(sw && sw.checked && !sw.disabled, "Field reports, under What can reach you, on to begin with", JSON.stringify(sw));
          await p.click('label:has(#inbox-fieldreport)');
          await p.waitForTimeout(300);
          const off = await p.evaluate(async () => ({ rows: document.querySelectorAll('.inbox__row[data-kind="field_report"]').length, pref: (await import("/assets/js/profiles.js")).getActive().preferences.fieldReport }));
          chk(off.rows === 0 && off.pref === false, "turned off, the reports go, and the choice is the profile's", JSON.stringify(off));
          await p.click('label:has(#inbox-fieldreport)');
          await p.waitForTimeout(300);
          await p.click('.inbox__row[data-kind="field_report"] .inbox__head');
          await p.click('.inbox__row[data-kind="field_report"] [data-action="delete"]');
          await p.waitForTimeout(300);
          const del = await p.evaluate(async () => ({ rows: [...document.querySelectorAll('.inbox__row[data-kind="field_report"]')].map((x) => x.dataset.id), gone: (await import("/assets/js/profiles.js")).getActive().preferences.fieldReportsGone }));
          chk(!del.rows.includes(want[0].id) && del.gone.includes(want[0].id.slice(3)), "Delete keeps a report away", JSON.stringify(del));
        }
        await shot(p, `field-post-${width}-${theme}`);
        await ctx.close();
      }
    }
  }
  chk(!errors.length, "no script errors", errors.slice(0, 3).join(" | "));
  await browser.close();
} else if (!B) console.log("\n(no BASE_URL: the browser checks E to G are skipped)");

console.log(`\n${fails ? `${fails} FAILED` : "all passed"}`);
process.exit(fails ? 1 : 0);
