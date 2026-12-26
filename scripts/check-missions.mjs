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
        week, a month, or a year never has the mission of the one before;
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
     M1. Missions widened (release 223, plans/missions.md): the pools
        reach the whole library and the games one by one, past periods
        keep their missions, the tasks against your own record and their
        fixed tasks without one, the swap (fixed by the date, once, the
        same id, folded by sync), each game's rounds in the day's totals,
        the mission log, and each reward read from the rewards table.
     D. The words: the guide, the Missions page's help, What's new, the
        navigation, and the daily goal untouched.
   The build (_site): the Missions page in both builds, under You's
   progress; the field report's words only with accounts.
   Browser (BASE_URL):
     E. Missions with practice seeded, light and dark, 390 and 1440 px:
        today's mission large, each task's count from the data, the
        campaign's seven marks, 44 px targets, no sideways scroll; each
        reward beside its mission, and the swap (release 223).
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
import * as R from "../src/assets/js/engine/run-counts.js";
import * as F from "../src/assets/js/engine/field-report.js";
import { localDayIso } from "../src/assets/js/util/format.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";
import { whatsNew } from "./lib/whats-new.mjs";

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
  /* A person's own year. */
  {
    const y = (now, first) => { const p = M.periodsOf(now, first).annual; return `${p.key} ${p.from} ${p.to}`; };
    chk(y(day(2026, 12, 30), "2026-11-23") === "2026 2026-01-01 2027-11-22" && y(day(2027, 11, 22), "2026-11-23") === "2026 2026-01-01 2027-11-22" && y(day(2027, 11, 23), "2026-11-23") === "2027 2027-11-23 2028-11-22",
      "the year of 2026 counts from January 1 and runs on to a person's own day in 2027", y(day(2027, 11, 23), "2026-11-23"));
    chk(y(day(2027, 3, 1), "2027-03-01") === "2027 2027-03-01 2028-02-29" && y(day(2028, 2, 29), "2027-03-01") === "2027 2027-03-01 2028-02-29" && y(day(2028, 3, 1), "2027-03-01") === "2028 2028-03-01 2029-02-28",
      "someone who starts later has a whole year from their first day");
    let bad = 0;
    for (const first of ["2025-06-10", "2026-01-01", "2026-11-23", "2027-12-31", "2028-02-29"]) for (let i = 0; i < 1500; i += 7) { const d = add(day(2026, 1, 1), i); if (iso(d) < first) continue; const p = M.periodsOf(d, first).annual; if (!(p.from <= iso(d) && iso(d) <= p.to) || (iso(d) >= "2027-01-01" && M.periodsOf(add(new Date(`${p.to}T12:00:00`), 1), first).annual.key !== String(Number(p.key) + 1))) bad++; }
    chk(!bad, "every day is in one year, and each year follows the last", bad);
  }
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
  chk(!repeat.length, "a week, a month, or a year never has the same mission as the one before", repeat.join(", "));
  /* Every mission of each pool is chosen sometimes. */
  const seen = { daily: new Set(), weekly: new Set(), monthly: new Set(), annual: new Set() };
  for (let i = 0; i < 400; i++) { seen.daily.add(M.pickOf("daily", iso(add(monday, i)))); seen.weekly.add(M.pickOf("weekly", iso(add(monday, i * 7)))); }
  for (let i = 0; i < 120; i++) seen.monthly.add(M.pickOf("monthly", `${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`));
  for (let y = 2026; y < 2066; y++) seen.annual.add(M.pickOf("annual", String(y)));
  chk(M.KINDS.every((k) => seen[k].size === M.POOLS[k].length), "every mission of every pool comes up", M.KINDS.map((k) => `${k} ${seen[k].size}/${M.POOLS[k].length}`).join(", "));
  /* A game's rounds (release 223) are in each day's totals too, and a
     personal best in profile.testBests, which no cap trims. */
  const DAILY_ONLY = new Set(["minutes", "runs", "words", "days", "games", "dailies", "campaigns", "ranked", "game", "gameKinds", "pb"]);
  chk([...M.POOLS.monthly, ...M.POOLS.annual].flat().flatMap((t) => (t.instead ? [t, t.instead] : [t])).every((t) => DAILY_ONLY.has(t.t)), "the month's and the year's tasks, and their equals, count each day's totals, never the runs list, which is capped");
  /* Release 206 (plans/coins.md, C1): ranked runs, duels, and races join
     the weekly and monthly pools, each with an equal anyone can do. A
     past week's or month's mission never changes: these are the picks
     the pools gave before they grew, for every week and month of 2026
     up to November. */
  const pastWeeks = [], pastMonths = [];
  for (let d = day(2026, 1, 5); d < day(2026, 11, 30); d = add(d, 7)) pastWeeks.push(M.pickOf("weekly", iso(d)));
  for (let m = 1; m <= 11; m++) pastMonths.push(M.pickOf("monthly", `2026-${String(m).padStart(2, "0")}`));
  chk(pastWeeks.join("") === "62715430631420575416032704327165704561325316207" && pastMonths.join("") === "50142343250",
    "a past week's and a past month's mission are the ones they always were", `${pastWeeks.join("")} ${pastMonths.join("")}`);
  chk(M.ERAS.weekly[0].from === "2026-11-30" && M.ERAS.monthly[0].from === "2026-12" && M.POOLS.weekly.slice(M.ERAS.weekly[0].n, M.ERAS.weekly[1].n).every((x) => x.some((t) => t.t === "ranked")) && M.POOLS.monthly.slice(M.ERAS.monthly[0].n, M.ERAS.monthly[1].n).every((x) => x.some((t) => t.t === "ranked")),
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
    chk(M.progressOf(on, ranked3, add(day(2026, 11, 30), 400)).tasks.find((t) => t.t === "ranked").count === 3, "ranked runs, duels, and races are counted from each day's `ranked`");
  }
  {
    const { ADDITIVE } = await import("../src/assets/js/sync/merge.js");
    const rec = read("src/assets/js/engine/session-recorder.js");
    chk(ADDITIVE.daily.sum.includes("ranked") && ADDITIVE.daily.sparse.includes("ranked") && /if \(result\.context === "ranked" && countsForMissions\(entry\)\) day\.ranked = /.test(rec),
      "a day's ranked runs that meet the minimum are counted when the run is saved, and added up by sync, sparse");
    chk(ADDITIVE.daily.sum.includes("short") && ADDITIVE.daily.sparse.includes("short") && ADDITIVE.hourly.sum.includes("short") && /if \(!countsForMissions\(entry\)\) day\.short = /.test(rec) && /if \(!result\.stopped && WHOLE_TEXT_MODES\.has\(entry\.mode\)\) entry\.end = 1;/.test(rec),
      "a day's runs too short to count are kept when the run is saved and added up by sync, and a whole text typed to its end is marked `end`");
  }
  chk(M.taskLong({ t: "ranked", n: 3 }) === "Finish three ranked runs, duels, or races" && M.taskLong({ t: "ranked", n: 1 }) === "Finish a ranked run, a duel, or a race" && M.taskText({ t: "ranked", n: 3 }) === "Finish 3 ranked runs" && M.taskHref({ t: "ranked" }) === "/ranked/",
    "a ranked task's words and its link");
  const all = Object.values(M.POOLS).flat();
  chk(all.every((m) => m.length >= 2 && m.length <= 3), "each mission is two or three tasks");
  const words = all.flat().flatMap((t) => [M.taskText(t), M.taskLong(t)]);
  chk(words.every((w) => w && /^[A-Z]/.test(w) && !DASH.test(w) && !/undefined|NaN/.test(w)), "every task has words, short and in full, with no dash", words.filter((w) => !w || DASH.test(w)).join(" | "));
  /* The short names (the declutter, December 9, 2026): figures as figures,
     one line on a phone; the full wording is the row's tooltip. */
  const shortest = Math.max(...all.flat().map((t) => M.taskText(t).length));
  chk(shortest <= 34 && all.flat().every((t) => M.taskText(t).length < M.taskLong(t).length || M.taskText(t) === M.taskLong(t)),
    "every task's short name is 34 characters or fewer, and never longer than its full wording", `${shortest} ${all.flat().map((t) => M.taskText(t)).filter((w) => w.length > 30).join(" | ")}`);
  chk(M.missionText(M.POOLS.daily[0]) === "Type for 15 minutes, and type three quotes at 95% accuracy or better." && M.missionText(M.POOLS.daily[0], false) === "Type for 15 minutes, or type three quotes at 95% accuracy or better.", "the owner's example, in words: every task joined with and, or with or before ALL_FROM", M.missionText(M.POOLS.daily[0]));
  chk(M.taskLong({ t: "minutes", n: 300 }) === "Type for five hours" && M.taskLong({ t: "mode", n: 1, mode: "lesson" }) === "Type a lesson" && M.taskLong({ t: "campaigns", n: 1 }) === "Complete a campaign" && M.taskLong({ t: "games", n: 2 }) === "Play two rounds of a game",
    "in full, small numbers in words, hours for long times");
  chk(M.taskText({ t: "minutes", n: 300 }) === "Type 5 hours" && M.taskText({ t: "minutes", n: 10 }) === "Type 10 minutes" && M.taskText({ t: "mode", n: 1, mode: "lesson" }) === "Type a lesson" && M.taskText({ t: "campaigns", n: 1 }) === "Finish a campaign" && M.taskText({ t: "games", n: 2 }) === "Play 2 rounds" && M.taskText({ t: "game", n: 2, game: "stars" }) === "Star Shooter, 2 rounds" && M.taskText({ t: "gameKinds", n: 4 }) === "Play 4 games" && M.taskText({ t: "mode", n: 3, mode: "quote", acc: 95 }) === "Type 3 quotes at 95%",
    "the short names: figures as figures, the game first, hours for long times");
  const modes = new Set(all.flat().filter((t) => t.t === "mode").map((t) => t.mode));
  chk(["quote", "lesson", "book", "poem", "time", "words", "idiom", "parable"].every((m) => modes.has(m)) && all.flat().some((t) => t.t === "games") && all.flat().some((t) => t.t === "acc"),
    "the pools reach the site's kinds of practice: tests, quotes, lessons, books, poems, idioms, parables, games and accuracy", [...modes].join(", "));
  /* A ranked task's page is built only with accounts (the build's own
     check is below). */
  const links = all.flat().filter((t) => M.taskHref(t) && t.t !== "ranked");
  chk(links.every((t) => /^\/([a-z-]+\/)*(\?[a-z=&0-9-]+)?$/.test(M.taskHref(t))) && M.taskHref({ t: "mode", mode: "quote" }) === "/practice/?mode=quote" && M.taskHref({ t: "games" }) === "/games/" && M.taskHref({ t: "days" }) === "",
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
  chk(M.campaignOf(gidx, lastMon, now).count === 6 && !M.campaignOf(gidx, lastMon, now).done && M.campaignOf(gidx, lastMon, now).need === 7, "a week before December 21, 2026 asked for all seven, and still does");
  /* From the week of December 21, 2026, any five of the seven. */
  {
    const five = "2026-12-21", ends = new Date(2026, 11, 27, 23);
    const wk5 = (n) => M.campaignOf(M.indexProfile({ ...profile({ days: Object.fromEntries(Array.from({ length: 7 }, (_, i) => [iso(add(day(2026, 12, 21), i)), { sessions: 1 }])) }), depot: { banked: Object.fromEntries([6, 0, 3, 5, 1, 2, 4].slice(0, n).map((i) => [`daily:${iso(add(day(2026, 12, 21), i))}`, 1])) } }), five, ends);
    chk(M.CAMPAIGN_FIVE_FROM === five && wk5(5).done && wk5(5).need === 5 && wk5(5).count === 5 && wk5(7).done && !wk5(4).done && wk5(4).count === 4, "from the week of December 21, 2026, any five days complete it, and four do not", [4, 5, 7].map((n) => `${wk5(n).count}/${wk5(n).need} ${wk5(n).done}`).join(", "));
  }
  const wk = M.progressOf({ kind: "weekly", key: lastMon, id: `weekly:${lastMon}`, from: lastMon, to: iso(add(mon, -1)), tasks: [{ t: "days", n: 4 }, { t: "dailies", n: 7 }, { t: "minutes", n: 200 }] }, widx);
  chk(wk.tasks[0].count === 7 && wk.tasks[1].count === 7 && wk.tasks[2].count === 182 && wk.done, "a past week counted to its end: days, dailies and minutes", JSON.stringify(wk.tasks.map((x) => x.count)));
  const mo = M.progressOf({ kind: "monthly", key: "2026-11", id: "monthly:2026-11", from: "2026-11-01", to: "2026-11-30", tasks: [{ t: "campaigns", n: 1 }] }, widx, now);
  chk(mo.tasks[0].count === 1 && mo.done, "the month counts the campaign whose Sunday is in it");
  const all = M.missionsNow(profile({ days: wdays, runs: wruns }), now);
  chk(all.campaignsWon === 1 && M.KINDS.every((k) => all[k] && all[k].tasks.length >= 2), "Missions as of now: four missions and the campaigns completed", all.campaignsWon);
  /* The results card's line. */
  const ids = (list, count = 3, done = false) => ({ ids: new Set(list), campaign: { count, need: 5, done } });
  chk(M.missionLine(ids([]), ids(["daily:x"], 4)) === "Daily mission done: 4 of 5 days.", "the card: a daily mission", M.missionLine(ids([]), ids(["daily:x"], 4)));
  chk(M.missionLine(ids(["weekly:y"]), ids(["weekly:y", "daily:x", "campaign:w"], 5, true)) === "Daily mission done. Campaign complete.", "the card: the fifth daily completes the campaign");
  chk(M.missionLine(ids(["campaign:w"], 5, true), ids(["campaign:w", "daily:x"], 6, true)) === "Daily mission done." && M.campaignDayLine(ids(["campaign:w"], 5, true), ids(["campaign:w", "daily:2026-12-26"], 6, true)) === "", "the card: a sixth daily is a daily mission done, and nothing more of a campaign already complete");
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
  const v = (rep, id) => { const x = rep.rows.find((y) => y.id === id); return x ? `${x.label} = ${x.value}${x.sub ? ` | ${x.sub}` : ""}` : ""; };
  chk(r.title === "Field report: the week of November 16", "its title names the week", r.title);
  chk(r.rows.map((x) => x.id).slice(0, 7).join() === "time,days,runs,games,best,pace,measured" && r.rows.some((x) => x.id === "key"), "the week as rows, a name and its figure (the owner, December 22, 2026)", r.rows.map((x) => x.id).join());
  chk(v(r, "time") === "Time typed = 1 h 40 min" && v(r, "days") === "Days = 5 of 7" && v(r, "runs") === "Runs = 20" && v(r, "games") === "Rounds of games = 3", "what you typed: the time typed without the games' (release 243), days, runs and rounds", text);
  chk(v(r, "best") === "Best run = 37.00 wpm | Quote, Friday, 95%", "the best run, leaving out the flagged one", v(r, "best"));
  chk(v(r, "pace") === "Pace = Scout | Up from Lookout" && v(r, "measured") === "Measured speed = 36.00 wpm | Courier begins at 40 wpm", "the rank's progress and where the next begins, the speed never rounded up (release 243)", `${v(r, "pace")} / ${v(r, "measured")}`);
  chk(r.key && r.key.k === "j" && v(r, "key") === "Key to work on = 85% | Typed right" && /Key to work on: j 85%/.test(text), "one key to work on, never the space bar", JSON.stringify(r.key));
  chk(!DASH.test(text) && !/undefined|NaN|null/.test(text), "no dash, and nothing missing", text);
  chk(F.fieldReport(prof, iso(add(mon, -7)), { now }) === null, "no report for a week with nothing typed");
  const cpm = F.fieldReport(prof, iso(mon), { now, unit: "cpm", speed: (w) => `${Math.round(w * 5)} cpm` });
  chk(/Courier begins at 200 cpm/.test(v(cpm, "measured")) && /185 cpm/.test(v(cpm, "best")), "every speed in the person's unit");
  const listed = F.fieldReports(prof, { now });
  chk(listed.length === 1 && listed[0].week === "2026-11-16", "the inbox shows the finished weeks with typing, within 30 days", listed.map((x) => x.week).join(","));
  chk(F.fieldReports({ ...prof, preferences: { fieldReport: false } }, { now }).length === 0, "none with Field reports off");
  const gone = F.markGone(JSON.parse(JSON.stringify(prof)), "2026-11-16");
  chk(F.fieldReports(gone, { now }).length === 0 && gone.preferences.fieldReportsGone.join() === "2026-11-16", "a deleted report stays gone");
  chk(F.unseenReports(prof, now) === 1 && F.unseenReports(F.markSeen(JSON.parse(JSON.stringify(prof)), listed), now) === 0, "new until the inbox is opened");
  chk(F.fieldReports(prof, { now: new Date(2026, 11, 24) }).length === 0, "after 30 days it is no longer shown, as any dispatch");
  const down = { ...prof, skill: { ...skill, days: { [iso(add(mon, -2))]: { [tid]: [5000, 41, 9, atMin] }, [iso(add(mon, 4))]: { [tid]: [5000, 36, 8, atMin] } } } };
  chk(v(F.fieldReport(down, iso(mon), { now }), "pace") === "Pace = Scout | Down from Courier. Your rank is kept.", "a pace that fell says so plainly, and that the rank is kept");
  /* C4: the Coach's result for the week, one line, from its log. */
  const outcome = (week, over = {}) => ({ week, aim: "accuracy", sittings: { done: 3, of: 4 }, followed: true, measures: [{ id: "acc", finding: null, keys: [], before: 94, after: 95.2, better: true }], steps: ["test-accuracy"], ...over });
  chk(r.coach === null && !/From the Coach/.test(text), "C4. no Coach line when the Coach holds no result for the week", JSON.stringify(r.coach));
  const withCoach = { ...prof, coach: { aim: "accuracy", plan: null, log: [outcome("2026-11-16")] } };
  const rc = F.fieldReport(withCoach, iso(mon), { now });
  chk(rc.coach && rc.coach.text === "Accuracy went from 94.0% to 95.2%" && rc.coach.href === "/coach/", "C4. the Coach's line is the Coach's own words (lastWeekWords), linked to the Coach", JSON.stringify(rc.coach));
  chk(F.reportText(rc).split("\n").some((l) => l === "From the Coach: Accuracy went from 94.0% to 95.2%"), "C4. the report's text carries the line", F.reportText(rc));
  chk(JSON.stringify(rc.rows) === JSON.stringify(r.rows), "C4. the rest of the report is the same with the line");
  chk(F.fieldReport({ ...prof, coach: { aim: "auto", plan: null, log: [outcome("2026-11-09")] } }, iso(mon), { now }).coach === null, "C4. another week's result is not this week's line");
  const still = F.fieldReport({ ...prof, coach: { aim: "auto", plan: null, log: [outcome("2026-11-16", { followed: false, sittings: { done: 0, of: 4 } })] } }, iso(mon), { now });
  chk(still.coach.text === "Last week's plan is still good" && !DASH.test(F.reportText(still)), "C4. a week not followed says the plan is still good, with no dash", F.reportText(still));
  const spd = F.fieldReport({ ...prof, coach: { aim: "speed", plan: null, log: [outcome("2026-11-16", { measures: [{ id: "speed", finding: null, keys: [], before: 40, after: 46, better: true }] })] } }, iso(mon), { now, unit: "cpm" });
  chk(spd.coach.text === "Speed went from 200 cpm to 230 cpm", "C4. the Coach's line speaks in the person's unit", spd.coach.text);
  chk(F.fieldReports(withCoach, { now }).every((x) => !x.coach || x.coach.href === "/coach/") && F.fieldReports({ ...withCoach, preferences: { fieldReport: false } }, { now }).length === 0, "C4. the line is in no report when Field reports are off");
}

/* ------------------------------------------------- C2. Every task */
console.log("\n## C2. Every task, from this day, week, month, and year");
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
/* ------------------------------------------------ M1. Widened */
console.log("\n## M1. Missions widened (release 223, plans/missions.md)");
{
  const D = await import("../src/assets/js/engine/depot.js");
  const { ADDITIVE } = await import("../src/assets/js/sync/merge.js");
  const { MODE_NAMES } = await import("../src/assets/js/stats/mode-names.js");
  const { KINDS: PUZZLES } = await import("../src/assets/js/puzzles/kinds.js");
  const { WHOLE_TEXT_MODES } = await import("../src/assets/js/engine/run-counts.js");
  const GAMES_DATA = (await import("../src/_data/games.js")).default;
  const per = (kind, key, from, to) => ({ kind, key, id: `${kind}:${key}`, from, to });
  const flat = Object.values(M.POOLS).flat().flat().flatMap((t) => (t.instead ? [t, t.instead] : [t]));

  /* 1. The pools reach the whole library, in step. */
  chk(M.ERAS.daily[1].n >= 28 && M.ERAS.daily[1].n <= 32 && M.POOLS.daily.length >= 38 && M.POOLS.daily.length <= 42 && M.POOLS.weekly.length > 20 && M.POOLS.monthly.length > 15 && M.POOLS.annual.length > 5,
    "the pools: about 30 dailies (about 40 from the operations of release 270), and the week's, the month's, and the year's grown in step", M.KINDS.map((k) => `${k} ${M.POOLS[k].length}`).join(", "));
  const modes = new Set(flat.filter((t) => t.t === "mode").map((t) => t.mode));
  const LIB = ["dictionary", "proverb", "riddle", "wikipedia", "numbers", "parable", "rhyme", "numpad"];
  chk(LIB.every((m) => modes.has(m)) && flat.some((t) => t.t === "dict") && flat.some((t) => t.t === "code"), "the library: the dictionary, proverbs, riddles, Wikipedia, dictation, numbers, code, fables, rhymes and the number pad", [...modes].join(", "));
  chk([...modes].every((m) => MODE_NAMES[m] || PUZZLES[m] || WHOLE_TEXT_MODES.has(m)), "every mode a task names is a mode a run records", [...modes].filter((m) => !(MODE_NAMES[m] || PUZZLES[m] || WHOLE_TEXT_MODES.has(m))).join(", "));
  const gameIds = Object.keys(M.GAMES);
  chk(JSON.stringify(gameIds) === JSON.stringify(GAMES_DATA.map((g) => g.id)) && GAMES_DATA.every((g) => M.GAMES[g.id].name === g.title && M.GAMES[g.id].href === g.url),
    "the games one by one: each game of src/_data/games.js, by its name and its page", gameIds.join(", "));
  chk(gameIds.every((g) => flat.some((t) => t.t === "game" && t.game === g)), "every game has a mission of its own");
  chk(["weak", "lastacc", "pb"].every((k) => M.POOLS.daily.flat().some((t) => t.t === k) && M.POOLS.weekly.flat().some((t) => t.t === k)), "tasks against your own record, daily and weekly: weak keys, last week's accuracy, a personal best");
  chk(M.POOLS.monthly.concat(M.POOLS.annual).flat().every((t) => !["weak", "lastacc", "dict", "code", "mode"].includes(t.t)), "the month's and the year's never count from the runs list");
  /* Past periods pick as before (computed from release 222's picker). */
  const days = [], weeks = [], months = [];
  for (let d = day(2026, 11, 1); d < day(2026, 12, 7); d = add(d, 1)) days.push(M.pickOf("daily", iso(d)).toString(36));
  for (let d = day(2026, 1, 5); d < day(2026, 12, 7); d = add(d, 7)) weeks.push(M.pickOf("weekly", iso(d)).toString(36));
  for (let m = 1; m <= 12; m++) months.push(M.pickOf("monthly", `2026-${String(m).padStart(2, "0")}`).toString(36));
  const years = [2020, 2021, 2022, 2023, 2024, 2025, 2026].map((y) => M.pickOf("annual", String(y))).join("");
  chk(days.join("") === "354902ba598a672a231894268a03b806b4a9" && weeks.join("") === "627154306314205754160327043271657045613253162072" && months.join("") === "501423432502" && years === "0120101",
    "every day to December 6, every week to the week of November 30, every month of 2026 and every year to 2026 keeps its mission", `${days.join("")} ${weeks.join("")} ${months.join("")} ${years}`);
  chk(M.ERAS.daily[0].from === "2026-12-07" && M.ERAS.daily[0].n === 12 && M.ERAS.weekly[1].from === "2026-12-07" && M.ERAS.monthly[1].from === "2027-01" && M.ERAS.annual[0].from === "2027" && new Date(2026, 11, 7).getDay() === 1,
    "the new missions from Monday, December 7, 2026, January 2027 and 2027");
  const after = { daily: new Set(), weekly: new Set(), monthly: new Set(), annual: new Set() };
  for (let i = 0; i < 700; i++) after.daily.add(M.pickOf("daily", iso(add(day(2026, 12, 7), i))));
  for (let i = 0; i < 300; i++) after.weekly.add(M.pickOf("weekly", iso(add(day(2026, 12, 7), 7 * i))));
  for (let i = 0; i < 200; i++) after.monthly.add(M.pickOf("monthly", `${2027 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`));
  for (let y = 2027; y < 2080; y++) after.annual.add(M.pickOf("annual", String(y)));
  chk(M.KINDS.every((k) => after[k].size === M.POOLS[k].length), "from then on, every mission of the grown pools comes up", M.KINDS.map((k) => `${k} ${after[k].size}`).join(", "));

  /* 3. The swap: a second mission, fixed by the date. */
  const altBad = [];
  for (let i = 0; i < 400; i++) {
    const k = iso(add(day(2026, 11, 23), i));
    const w = iso(M.weekStart(add(day(2026, 11, 23), i)));
    const week = [0, 1, 2, 3, 4, 5, 6].map((j) => M.pickOf("daily", iso(add(new Date(`${w}T12:00:00`), j))));
    const a = M.altOf("daily", k);
    if (a === M.pickOf("daily", k) || week.includes(a) || a == null || a >= M.poolSize("daily", k) || a !== M.altOf("daily", k)) altBad.push(k);
  }
  for (let i = 0; i < 120; i++) { const k = iso(add(day(2026, 11, 23), 7 * i)); if (M.altOf("weekly", k) === M.pickOf("weekly", k) || M.altOf("weekly", k) >= M.poolSize("weekly", k)) altBad.push(k); }
  for (let i = 0; i < 60; i++) { const k = `${2026 + Math.floor(i / 12)}-${String((i % 12) + 1).padStart(2, "0")}`; if (M.altOf("monthly", k) === M.pickOf("monthly", k)) altBad.push(k); }
  for (let y = 2026; y < 2040; y++) if (M.altOf("annual", String(y)) === M.pickOf("annual", String(y))) altBad.push(String(y));
  chk(!altBad.length, "each period's second mission is fixed by its date, never its first, and a day's is none of its week's seven dailies", altBad.slice(0, 5).join(", "));
  {
    const now = new Date(2026, 11, 8, 9);
    const P = M.periodsOf(now);
    const prof = profile({ days: { [P.daily.key]: { sessions: 1, timeMs: 60000, chars: 300 } }, runs: [{ at: at(now, 8), mode: "time", ms: 60000 }] });
    const dep = D.withSwap(prof, "daily", now);
    chk(dep && typeof dep.swaps[P.daily.id] === "string" && Object.keys(dep.swaps).length === 1, "Swap marks today's mission, once", JSON.stringify(dep && dep.swaps));
    const swapped = { ...prof, depot: dep };
    const a = M.missionsNow(prof, now), b = M.missionsNow(swapped, now);
    chk(a.daily.canSwap && a.daily.other === M.missionText(b.daily.tasks) && b.daily.swapped && !b.daily.canSwap && b.daily.id === a.daily.id && b.daily.pick === M.altOf("daily", P.daily.key),
      "swapped, the page shows the second mission it named, under the same id (the same reward), and offers no second swap", `${M.missionText(a.daily.tasks)} -> ${M.missionText(b.daily.tasks)}`);
    chk(D.withSwap(swapped, "daily", now) === null, "a swap is made once");
    chk(D.withSwap({ ...prof, depot: { banked: { [P.daily.id]: 1 } } }, "daily", now) === null, "a mission done (banked) cannot be swapped, so nothing earned is taken back");
    const W = D.withSwap(prof, "weekly", now), Mo = D.withSwap(prof, "monthly", now), An = D.withSwap(prof, "annual", now);
    chk(W && Mo && An && W.swaps[P.weekly.id] && Mo.swaps[P.monthly.id] && An.swaps[P.annual.id], "the week's, the month's, and the year's mission swap the same way");
    /* The ledger counts the swapped mission's tasks. */
    const alt = M.POOLS.daily[M.altOf("daily", P.daily.key)];
    chk(M.missionOf(P.daily, false, M.indexProfile(swapped)).tasks.map((t) => t.t).join() === alt.map((t) => (t.instead || t).t).join(), "the ledger and the campaign count the mission swapped to (missionOf reads the swap)");
    /* Sync: a union, the earlier time kept; idempotent and commutative. */
    const A1 = { swaps: { [P.daily.id]: "2026-12-08T09:00:00.000Z", bad: "x" } }, A2 = { swaps: { [P.daily.id]: "2026-12-08T08:00:00.000Z", [P.weekly.id]: "2026-12-08T07:00:00.000Z" } };
    const m12 = D.mergeDepot(A1, A2), m21 = D.mergeDepot(A2, A1);
    chk(JSON.stringify(m12.swaps) === JSON.stringify(Object.fromEntries(Object.entries(m21.swaps).sort())) || (m12.swaps[P.daily.id] === m21.swaps[P.daily.id] && Object.keys(m12.swaps).length === 2 && Object.keys(m21.swaps).length === 2), "a swap folds as a union across devices, in any order", JSON.stringify(m12.swaps));
    chk(m12.swaps[P.daily.id] === "2026-12-08T08:00:00.000Z" && !("bad" in m12.swaps) && JSON.stringify(D.mergeDepot(m12, m12).swaps) === JSON.stringify(m12.swaps) && !D.emptyDepot({ swaps: m12.swaps }), "the earlier time is kept, a malformed id dropped, and folding twice changes nothing");
    const { mergeRemote } = await import("../src/assets/js/sync/merge.js");
    const merged = mergeRemote({ ...prof, id: "p1" }, [{ v: 2, deviceId: "dev-b", id: "p1", depot: dep, sessions: [], preferences: {}, preferencesAt: {} }], { deviceId: "dev-a" });
    chk(merged && merged.depot && merged.depot.swaps && merged.depot.swaps[P.daily.id] === dep.swaps[P.daily.id], "sync/merge.js brings another device's swap into this one");
  }

  /* 2. Tasks against your own record, fair to anyone, honest without one. */
  {
    const mon = day(2026, 12, 14), now = new Date(2026, 11, 14, 20), k = iso(mon);
    const P = per("daily", k, k, k);
    const last = Array.from({ length: 8 }, (_, i) => ({ at: at(add(mon, -7 + (i % 7)), 9 + i), mode: "time", acc: 90 + i, wpm: 30, ms: 60000 }));
    const today = [
      { at: at(mon, 9), mode: "adaptive", acc: 95, ms: 60000 },
      { at: at(mon, 10), mode: "adaptive", acc: 99, ms: 60000 },
      { at: at(mon, 11), mode: "adaptive", acc: 99, ms: 2000, chars: 20 },
      { at: at(mon, 12), mode: "time", lang: "code-py", acc: 99, ms: 60000 },
      { at: at(mon, 13), mode: "quote", lang: "code-js", acc: 99, ms: 60000, end: 1 },
      { at: at(mon, 14), mode: "quote", dict: "s", acc: 99, ms: 60000, end: 1 },
    ];
    const idx = M.indexProfile(profile({ runs: [...last, ...today], days: { [k]: { sessions: 6, timeMs: 6e5, chars: 2000, games: 4, gameMs: 6e4, gameChars: 300, g_catch: 3, g_golf: 1 } } }));
    const t = (task) => M.progressOf({ ...M.missionOf(P), tasks: [task], also: [] }, idx, now).tasks[0];
    const weak = t({ t: "weak", n: 3 }), lacc = t({ t: "lastacc", n: 3 }), code = t({ t: "code", n: 1 }), dict = t({ t: "dict", n: 1 });
    chk(weak.count === 2 && !weak.fallback && weak.text === "Weak keys, 3 times" && weak.full === "Practice your weak keys three times" && weak.href === "/practice/?mode=adaptive", "weak keys: runs of adaptive practice, which draws them; a run too short counts for nothing", JSON.stringify([weak.count, weak.text]));
    chk(lacc.last === 93.5 && lacc.bar === 93 && lacc.count === 5 && /last week's accuracy/.test(lacc.full) && lacc.text === "Last week's accuracy, 3 runs", "last week's accuracy: the middle of last week's runs, and runs at it or better", JSON.stringify([lacc.last, lacc.bar, lacc.count]));
    chk(code.count === 1 && dict.count === 1 && M.taskHref({ t: "dict" }) === "/dictation/", "code: a timed or word test on a code list (a quote is not); a dictation, from the run's mark", `${code.count} ${dict.count}`);
    const g = t({ t: "game", n: 3, game: "catch" }), gk = t({ t: "gameKinds", n: 2 });
    chk(g.count === 3 && g.met && g.text === "Catch the Word, 3 rounds" && g.full === "Play three rounds of Catch the Word" && g.href === "/practice/game/" && gk.count === 2, "one game's rounds, and different games, from each day's totals", `${g.count} ${gk.count}`);
    /* No record yet: a fixed task, and the words say so. */
    const fresh = M.indexProfile(profile({ runs: today.slice(0, 2) }));
    const tf = (task) => M.progressOf({ ...M.missionOf(P), tasks: [task], also: [] }, fresh, now).tasks[0];
    const w0 = tf({ t: "weak", n: 3 }), l0 = tf({ t: "lastacc", n: 2 });
    chk(w0.fallback && w0.text === "Finish 3 runs" && w0.count === 2 && /after five runs/.test(w0.note), "weak keys with fewer than five runs before: any run counts, and the task says so", JSON.stringify([w0.text, w0.note]));
    chk(l0.fallback && l0.text === "Finish 2 runs at 90%" && l0.count === 2 && l0.met && /fewer than five runs, so 90% counts/.test(l0.note), "last week's accuracy with no week to measure: 90%, and the task says so", JSON.stringify([l0.text, l0.note]));
    /* A fast typist at 100% is asked 98%, which slowing down reaches. */
    const perfect = M.indexProfile(profile({ runs: Array.from({ length: 6 }, (_, i) => ({ at: at(add(mon, -6), 9 + i), mode: "time", acc: 100, ms: 60000 })) }));
    chk(M.progressOf({ ...M.missionOf(P), tasks: [{ t: "lastacc", n: 1 }], also: [] }, perfect, now).tasks[0].bar === M.LASTACC_MAX, "last week at 100% asks 98%");
    /* A personal best: each standing best by the day it was set. */
    const pbi = M.indexProfile({ ...profile(), testBests: { "time:60": { wpm: 50, at: at(mon, 9) }, "q:abc": { wpm: 40, at: at(mon, 10) }, "words:25": { wpm: 30, at: at(add(mon, -3), 9) } } });
    const pb = M.progressOf({ ...M.missionOf(P), tasks: [{ t: "pb", n: 2 }], also: [] }, pbi, now).tasks[0];
    chk(pb.count === 2 && pb.met && M.taskText({ t: "pb", n: 1 }) === "Set a personal best", "a personal best: the bests set in the period, a quote's own included", pb.count);
  }

  /* Each day's game rounds are kept and summed by sync. */
  {
    const shell = read("src/assets/js/games/shell.js");
    chk(M.GAME_FIELDS.every((f) => ADDITIVE.daily.sum.includes(f) && ADDITIVE.daily.sparse.includes(f)) && /const gf = gameField\(game\.id\);\s*if \(GAME_FIELDS\.includes\(gf\)\) b\[gf\] = /.test(shell),
      "a round of a game is counted for that game in the day's totals, and added up by sync, sparse");
  }

  /* 4. The mission log. */
  {
    const wdays = {}, wruns = [];
    const mon = day(2026, 11, 16);
    for (let i = 0; i < 14; i++) {
      const d = add(mon, i);
      wdays[iso(d)] = { sessions: 12, timeMs: 40 * 60000, chars: 9000, games: 6, gameMs: 6e5, gameChars: 900 };
      for (const mode of ["quote", "quote", "quote", "lesson", "lesson", "poem", "parable", "idiom", "idiom", "book", "time", "words"]) wruns.push({ at: at(d, 10), mode, acc: 99, wpm: 40, ms: 60000 });
    }
    const prof = profile({ days: wdays, runs: wruns });
    const log = D.missionLog(prof, new Date(2026, 10, 29, 22));
    const ledger = D.ledgerOf(prof, new Date(2026, 10, 29, 22)).earned.filter((e) => e.kind !== "achievement" && e.kind !== "first");
    chk(log.total === ledger.filter((e) => e.kind !== "campaign").length && log.campaigns === ledger.filter((e) => e.kind === "campaign").length && log.months.length === 1 && log.months[0].month === "2026-11" && log.months[0].total === log.total,
      "the log: missions done and campaigns finished, by month, from the same count as the coins", JSON.stringify(log));
    const dailies = ledger.filter((e) => e.kind === "daily").map((e) => e.id.slice(6)).sort();
    let best = 0, run = 0;
    for (let i = 0; i < dailies.length; i++) { run = i && iso(add(new Date(`${dailies[i - 1]}T12:00:00`), 1)) === dailies[i] ? run + 1 : 1; best = Math.max(best, run); }
    chk(log.longest === best && best >= 1, "the longest run of days with the daily mission done", `${log.longest} ${best}`);
    const banked = D.missionLog({ ...prof, sessions: [], daily: {}, depot: { banked: { "daily:2026-10-01": 1, "daily:2026-10-02": 1, "daily:2026-10-03": 1, "campaign:2026-09-28": 1 } } }, new Date(2026, 10, 29, 22));
    chk(banked.total === 3 && banked.longest === 3 && banked.campaigns === 1 && banked.months.map((m) => m.month).join() === "2026-10", "missions banked stay in the log, and another device's banked ones join it through sync", JSON.stringify(banked));
  }

  /* 6. Each mission shows its reward, from the rewards table. */
  {
    const page = read("src/you-missions.njk"), guide = read("src/_includes/partials/guide/missions.md"), data = read("src/_data/rewards.js");
    chk(/import \{ REWARDS, DROP_COINS \} from "\.\.\/assets\/js\/engine\/depot\.js";\s*export default \{ \.\.\.REWARDS, drop: DROP_COINS \};/.test(data), "the pages read the rewards table itself (src/_data/rewards.js)");
    const marks = page.match(/depotArt\.coin\(16, "GuerillaCoin"\) \| safe \}\}<span>\{\{ rewards[.[]/g) || [];
    chk(marks.length === 3 && /rewards\.daily/.test(page) && /rewards\.campaign/.test(page) && /rewards\[m\[0\]\]/.test(page) && !/>\s*(10|50|200|1,000|100)\s*</.test(page),
      "Missions: the coin drawing and the number beside today's mission, the campaign, and the week's, the month's, and the year's, none written by hand", marks.length);
    chk(["daily", "weekly", "monthly", "annual", "campaign"].every((k) => guide.includes(`{{ rewards.${k} | num }}`)) && (guide.match(/depotArt\.coin\(16, "GuerillaCoin"\)/g) || []).length === 5,
      "the guide's table: the drawing and the number of each, from the table");
    chk(/freshIds\(missionsBefore, after\)\.reduce\(\(n, id\) => n \+ \(REWARDS\[id\.split\(":"\)\[0\]\] \|\| 0\), 0\)/.test(read("src/assets/js/pages/practice-boot.js")), "the results card's mission line: what it earns, from the table");
  }

  /* The words. */
  {
    const words = flat.flatMap((t) => [M.taskText(t), M.taskLong(t)]);
    chk(words.every((w) => w && /^[A-Z]/.test(w) && !DASH.test(w) && !/undefined|NaN|a game\b.*Catch/.test(w)) && M.taskLong({ t: "gameKinds", n: gameIds.length }) === `Play all ${["eight", "nine", "ten"][gameIds.length - 8] || gameIds.length} games` && M.taskLong({ t: "mode", n: 3, mode: "riddle" }) === "Answer three riddles" && M.taskText({ t: "gameKinds", n: gameIds.length }) === `Play all ${gameIds.length} games` && M.taskText({ t: "mode", n: 3, mode: "riddle" }) === "Answer 3 riddles",
      "every new task has words, with no dash; a count of games is counted", words.filter((w) => !w || DASH.test(w)).join(" | "));
    chk(flat.filter((t) => t.t !== "days" && t.t !== "dailies" && t.t !== "campaigns").every((t) => M.taskHref(t)), "every task done somewhere links there");
  }
}

/* ------------------------------------------------ M2. Operations */
console.log("\n## M2. Operations and the season mission (release 270, plans/missions.md)");
{
  const D = await import("../src/assets/js/engine/depot.js");
  const S = await import("../src/assets/js/engine/seasons.js");
  const OPS = M.OPERATIONS;
  const n = M.POOLS.daily.length;
  /* The operations: 12 to 20, written fresh, each seven different
     dailies of the pool, all of the pool between them. */
  chk(OPS.length >= 12 && OPS.length <= 20 && new Set(OPS.map((o) => o.id)).size === OPS.length && new Set(OPS.map((o) => o.name)).size === OPS.length,
    "12 to 20 operations, each with its own id and name", OPS.length);
  chk(OPS.every((o) => o.days.length === 7 && new Set(o.days).size === 7 && o.days.every((i) => Number.isInteger(i) && i >= 0 && i < n)),
    "each operation is seven different dailies of the pool, Monday first");
  chk(new Set(OPS.flatMap((o) => o.days)).size === n, "between them, the operations use every daily of the pool", `${new Set(OPS.flatMap((o) => o.days)).size} of ${n}`);
  chk(OPS.every((o) => /^Operation [A-Z]/.test(o.name) && /^[A-Z][^]*\.$/.test(o.shape) && /^[A-Z][^]*[.!]$/.test(o.dispatch) && o.dispatch.length <= 90 && ![o.name, o.shape, o.dispatch].some((w) => DASH.test(w) || /!|&|\+/.test(w))),
    "each has a name, a shape and a short dispatch in the site's words: no dash, no exclamation, no ampersand", OPS.filter((o) => o.dispatch.length > 90).map((o) => o.id).join(", "));
  /* Determinism: the week alone chooses, the same every time, and no
     two weeks in a row share one; every operation comes up in turn. */
  const mon0 = day(2026, 12, 14);
  chk(M.OPS_FROM === "2026-12-14" && mon0.getDay() === 1 && M.OPS_FROM > "2026-12-07", "operations begin on Monday, December 14, 2026, after the era of release 223");
  const weeks = Array.from({ length: 260 }, (_, i) => iso(add(mon0, 7 * i)));
  const ids = weeks.map((w) => M.operationOf(w).id);
  chk(weeks.every((w, i) => [0, 1, 2].every(() => M.operationOf(w).id === ids[i])), "the same week always has the same operation");
  chk(ids.every((x, i) => !i || x !== ids[i - 1]), "no two weeks in a row share an operation", ids.slice(0, 16).join(" "));
  chk(OPS.every((o) => ids.slice(0, OPS.length).includes(o.id)), "every operation comes up once in its first round of weeks");
  chk(ids.slice(0, 6).join(" ") === "field-notes crossroads storyteller signal-corps old-ground record-book", "the first weeks' operations are pinned, so a change to the picker shows here", ids.slice(0, 6).join(" "));
  const shapeBad = [];
  for (const w of weeks.slice(0, 80)) {
    const op = M.operationOf(w);
    for (let i = 0; i < 7; i++) {
      const k = iso(add(new Date(`${w}T12:00:00`), i));
      if (M.pickOf("daily", k) !== op.days[i]) shapeBad.push(k);
      const alt = M.altOf("daily", k);
      if (op.days.includes(alt) || alt == null || alt >= n || alt !== M.altOf("daily", k)) shapeBad.push(`alt ${k}`);
    }
    const c = M.campaignOf(M.indexProfile({}), w, new Date(2027, 0, 1));
    if (!c.operation || c.operation.id !== op.id || c.id !== `campaign:${w}`) shapeBad.push(`campaign ${w}`);
  }
  chk(!shapeBad.length, "an operation's week has its seven dailies in order, a second mission outside them, and the campaign under its own id", shapeBad.slice(0, 5).join(", "));
  chk(D.REWARDS.campaign === 100 && D.idKind("campaign:2026-12-14", "2026-12-31") === "campaign", "an operation's campaign is still a campaign, for the rewards table's 100 coins");
  /* Past weeks keep their missions: every day from November 1 to
     December 13, 2026, and each one's second, as release 269 picked
     them (the week of December 7 is release 223's era). */
  const days = [], alts = [];
  for (let d = day(2026, 11, 1); d < mon0; d = add(d, 1)) { days.push(M.pickOf("daily", iso(d)).toString(36)); alts.push(M.altOf("daily", iso(d)).toString(36)); }
  chk(days.join("") === "354902ba598a672a231894268a03b806b4a9s0n2hoi" && alts.join("") === "08631786b3041b360b75605147951237512387eac1m",
    "every day before December 14, 2026 keeps its daily mission and its second", `${days.join("")} ${alts.join("")}`);
  chk([day(2026, 11, 30), day(2026, 12, 7)].every((d) => M.operationOf(iso(d)) === null && M.campaignOf(M.indexProfile({}), iso(d), new Date(2026, 11, 1)).operation === null),
    "a week before December 14 has no operation, and its campaign is as it was");
  chk(M.ERAS.daily[1].from === M.OPS_FROM && M.poolSize("daily", "2026-12-08") === M.ERAS.daily[1].n && M.poolSize("daily", "2026-12-15") === n, "the week of December 7 picks from the pool of release 223, the operations from the whole pool");

  /* The season mission: long, a badge, never coins. */
  chk(M.SEASON_FROM === "2026-Q4" && M.seasonPick("2026-Q3") === -1 && M.seasonMissionOf({ kind: "season", key: "2026-Q3", id: "season:2026-Q3", from: "2026-07-01", to: "2026-09-30" }) === null, "the season mission begins with fall 2026");
  const qs = Array.from({ length: 60 }, (_, i) => S.shiftSeason("2026-Q4", i));
  const picks = qs.map((q) => M.seasonPick(q));
  chk(qs.every((q, i) => M.seasonPick(q) === picks[i]) && picks.every((x, i) => !i || x !== picks[i - 1]) && new Set(picks).size === M.SEASON_POOL.length, "the season alone chooses its mission, never the one before, each in turn", picks.slice(0, 8).join(""));
  const TOTALS = new Set(["minutes", "runs", "words", "days", "games", "game", "gameKinds", "pb"]);
  chk(M.SEASON_POOL.every((x) => x.every((t) => TOTALS.has(t.t))) && M.SEASON_POOL.every((x) => x.some((t) => (t.t === "days" && t.n >= 30) || (t.t === "minutes" && t.n >= 900) || (t.t === "words" && t.n >= 40000))),
    "a season mission is long, and counted from each day's totals only, so a badge is never lost to the cap on runs");
  chk(S.seasonName("2026-Q4") === "fall 2026" && S.seasonTitle("2027-Q1") === "Winter 2027" && S.seasonMonths("2027-Q2") === "April to June 2027" && JSON.stringify(S.seasonDays("2026-Q4")) === '{"from":"2026-10-01","to":"2026-12-31"}' && S.localSeasonOf(new Date(2026, 11, 31, 23)) === "2026-Q4",
    "seasons: winter is January to March, fall October to December, by the device's calendar");
  {
    const now = new Date(2026, 11, 20, 12);
    const P = M.seasonPeriodOf(now);
    const m = M.seasonMissionOf(P);
    const need = Object.fromEntries(m.tasks.map((t) => [t.t, t.n]));
    /* A profile that does exactly what the season asks, by its totals,
       and a day outside the season that must not count. */
    const daysOf = {};
    const nDays = need.days || 30;
    const perDay = (k, total) => Math.ceil(total / nDays);
    for (let i = 0; i < nDays; i++) {
      const d = add(day(2026, 10, 1), i);
      daysOf[iso(d)] = { sessions: perDay("runs", need.runs || nDays), timeMs: perDay("m", need.minutes || 10) * 60000, chars: perDay("w", need.words || 50) * 5, pbs: perDay("pb", need.pb || 1), games: 6, gameMs: 1, gameChars: 0, g_catch: 1, g_race: 1, g_boss: 1, g_storm: 1, g_stars: 1, g_golf: 1 };
    }
    const outside = { ...daysOf, "2026-09-30": { sessions: 900, timeMs: 9e7, chars: 9e6, pbs: 90 } };
    const full = M.missionsNow(profile({ days: daysOf }), now);
    chk(full.season && full.season.id === "season:2026-Q4" && full.season.done && full.season.tasks.every((t) => t.met) && full.badges.length === 1 && full.badges[0].key === "2026-Q4" && full.badges[0].name === "Fall 2026 season",
      "the season's mission, done, earns the Fall 2026 season badge", JSON.stringify(full.season && full.season.tasks.map((t) => t.progress)));
    const less = { ...daysOf }; delete less[iso(day(2026, 10, 1))];
    const short = M.missionsNow(profile({ days: less }), now);
    chk(!short.season.done && !short.badges.length && short.season.tasks.some((t) => !t.met && / of /.test(t.progress)), "a day short, it is not done, and the progress says how far", JSON.stringify(short.season.tasks.map((t) => t.progress)));
    const before = M.missionsNow(profile({ days: { "2026-09-30": outside["2026-09-30"] } }), now);
    chk(before.season.tasks.every((t) => t.count === 0), "a day before the season counts for nothing in it");
    /* Kept: the next season still shows last season's badge, from each
       day's totals, with the runs list empty. */
    const later = M.missionsNow(profile({ days: daysOf }), new Date(2027, 1, 10, 12));
    chk(later.season.id === "season:2027-Q1" && later.badges.map((b) => b.key).join() === "2026-Q4", "a badge earned stays, the next season with its own mission", later.badges.map((b) => b.key).join());
    /* Never coins: the ledger pays no season id, and the card names it. */
    const prof = profile({ days: daysOf });
    const led = D.ledgerOf({ ...prof, depot: { banked: { "season:2026-Q4": 1 } } }, now);
    chk(D.idKind("season:2026-Q4", "2026-12-31") === "" && !led.earned.some((e) => e.id.startsWith("season:")) && !("season" in D.REWARDS), "the season mission pays no coins: the ledger does not count it, even banked");
    const a = M.doneIds(profile({ days: less }), now), b = M.doneIds(prof, now);
    chk(!a.ids.has("season:2026-Q4") && b.ids.has("season:2026-Q4") && M.freshIds(a, b).includes("season:2026-Q4") && /Season mission done\.$/.test(M.missionLine(a, b)),
      "the run that completes it says so on its results card", M.missionLine(a, b));
    chk(m.tasks.map((t) => M.taskText(t)).every((w) => w && !DASH.test(w)), "its tasks have words, with no dash", M.missionText(m.tasks));
    const guide = read("src/_includes/partials/guide/the-season-mission.md") + read("src/_includes/partials/guide/campaigns-and-operations.md");
    chk(guide.includes(`"${M.missionText(m.tasks)}"`) && guide.includes(`the ${m.badge} badge`) && guide.includes("From December 14, 2026, each week's campaign is an operation") && guide.includes(M.OPERATIONS.find((o) => o.id === "bookshelf").name),
      "the guide quotes fall 2026's season mission, its badge and an operation as they are", M.missionText(m.tasks));
  }
}

console.log("\n## D. The words");
{
  const guide = read("src/_includes/partials/guide/missions.md");
  chk(/^## Missions/.test(guide) && read("src/guide.md").includes('{% include "partials/guide/missions.md" %}'), "the guide has Missions, in both builds");
  chk(/\{% if site\.accounts\.enabled %\}[^]*### The field report[^]*\{% endif %\}/.test(guide), "the guide's field report is inside the build with accounts");
  chk(/"Type for 15 minutes, and type three quotes at 95% accuracy or better"/.test(guide) && /a mission is done when all its tasks are done/.test(guide) && guide.includes(M.missionLine({ ids: new Set() }, { ids: new Set(["weekly:x"]), campaign: { count: 4, need: 5 } })) && guide.includes(M.faceNotes({ ids: new Set(), campaign: { count: 3, need: 5 } }, { ids: new Set(["daily:2026-12-08"]), campaign: { count: 4, need: 5 } }).line), "the guide quotes the missions and the card as they are written");
  const page = read("src/you-missions.njk");
  chk(/permalink: "\/you\/missions\/"/.test(page) && !/site\.accounts\.enabled \?/.test(page), "Missions is built in both builds");
  const entry = read("src/changelog/release-144.md");
  chk(/\{% if site\.accounts\.enabled -%\}\n- New: Each Monday your Field Post has a field report/.test(entry), "What's new: the field report only with accounts");
  const goal = read("src/assets/js/engine/daily-goal.js");
  chk(!/mission/i.test(goal), "the daily goal is untouched");
  const inbox = read("src/you-inbox.njk");
  chk(/id="inbox-fieldreport" checked/.test(inbox) && /\["Field reports", /.test(inbox), "the inbox's switch and its help");
  chk(![guide, page, entry].some((s) => DASH.test(s.replace(/\{#[^]*?#\}/g, ""))), "no dash in the site's words");
}

/* ------------------------------------------------ R350. On the card */
console.log("## R350. Missions on the results card (release 350)");
{
  /* Snapshots made by hand, so each rule is tested alone. */
  const task = (t, n, count, more = {}) => {
    const tk = { t, n, ...more };
    const met = count >= n;
    const unit = { minutes: "minutes", runs: "runs", words: "words", game: "rounds", games: "rounds", gameKinds: "games", mode: "quotes", acc: "runs", days: "days" }[t];
    return { ...tk, count, met, text: M.taskText(tk), progress: met ? "Done" : `${count.toLocaleString("en-US")} of ${n.toLocaleString("en-US")} ${unit}` };
  };
  const mission = (kind, tasks, more = {}) => ({ id: `${kind}:x`, kind, done: false, played: [], tasks, ...more });
  const snap = (...list) => ({ list });
  const rowsOf = (b, a) => M.moves(snap(...b), snap(...a));
  /* A row as the card says it: the name, the figures, the gain and the tag. */
  const say = (r) => `${r.name}: ${r.figure}${r.gain ? `, up ${r.gain}` : ""}${r.near ? `, ${r.left} to go` : ""}`;

  let r = rowsOf([mission("weekly", [task("minutes", 60, 40), task("days", 4, 1)])], [mission("weekly", [task("minutes", 60, 41), task("days", 4, 1)])]);
  chk(r.rows.length === 1 && say(r.rows[0]) === "Type 60 minutes: 41 of 60 minutes, up 1" && r.rows[0].before === 40 && r.rows[0].gain === 1 && r.rows[0].n === 60 && !r.rows[0].near && r.more === 0, "a task the run moved: the Missions page's own name and figures, what it had and what this run added", JSON.stringify(r));
  r = rowsOf([mission("annual", [task("runs", 1000, 411)])], [mission("annual", [task("runs", 1000, 412)])]);
  chk(say(r.rows[0]) === "Finish 1,000 runs: 412 of 1,000 runs, up 1", "with thousands, as the page writes them", say(r.rows[0]));
  chk(rowsOf([mission("weekly", [task("minutes", 60, 40)])], [mission("weekly", [task("minutes", 60, 40)])]).rows.length === 0, "a task the run did not move shows nothing");
  chk(rowsOf([mission("weekly", [task("minutes", 60, 40)])], [mission("weekly", [task("minutes", 60, 42)], { done: true })]).rows.length === 0, "a mission the run finished is left to the face, not repeated in the section");
  chk(rowsOf([mission("weekly", [task("minutes", 60, 61)], { done: true })], [mission("weekly", [task("minutes", 60, 63)], { done: true })]).rows.length === 0, "a mission done before the run shows nothing either");
  r = rowsOf([mission("weekly", [task("minutes", 60, 59), task("runs", 30, 3)])], [mission("weekly", [task("minutes", 60, 60), task("runs", 30, 4)])]);
  chk(r.rows.some((x) => x.name === "Type 60 minutes" && x.figure === "Done" && x.gain === 1) && r.rows.some((x) => say(x) === "Finish 30 runs: 4 of 30 runs, up 1"), "a task the run met, in a mission not yet done, says Done", JSON.stringify(r.rows.map(say)));
  chk(rowsOf([mission("daily", [task("minutes", 15, 2)])], []).rows.length === 0 && M.moves(null, snap()).rows.length === 0, "nothing from a missing snapshot");

  /* Close: at most 20 percent left, at least one to go, never more than a run adds. */
  const near = (t, n, count, more = {}) => rowsOf([mission("weekly", [task(t, n, count - 1, more)])], [mission("weekly", [task(t, n, count, more)])]).rows[0];
  chk(near("minutes", 15, 13).near && near("minutes", 15, 13).left === 2 && say(near("minutes", 15, 13)) === "Type 15 minutes: 13 of 15 minutes, up 1, 2 to go", "close: 13 of 15 minutes is 2 to go", say(near("minutes", 15, 13)));
  chk(!near("minutes", 15, 11).near, "not close: 4 minutes left of 15 is more than 20 percent");
  chk(near("minutes", 300, 296).near && !near("minutes", 300, 290).near, "at most five minutes left, though 20 percent of 300 is 60");
  chk(near("mode", 3, 2, { mode: "quote", acc: 95 }).near && near("mode", 3, 2, { mode: "quote", acc: 95 }).left === 1, "one quote to go of three is close, though 20 percent of three is under one");
  chk(!near("runs", 1000, 990).near && near("runs", 1000, 999).near, "runs: close only at one to go, since a run adds one");
  chk(!near("words", 2000, 1500).near && near("words", 2000, 1950).near && !near("words", 2000, 1850).near, "words: close at 100 words left");

  /* One finishing link, under the nearest done. */
  const three = [
    mission("daily", [task("minutes", 15, 12), task("mode", 3, 1, { mode: "quote", acc: 95 })]),
    mission("weekly", [task("gameKinds", 4, 2)], { played: ["catch", "race", "boss", "storm", "stars"] }),
    mission("monthly", [task("minutes", 300, 100), task("game", 6, 3, { game: "golf" })]),
  ];
  const upd = (m, ...counts) => ({ ...m, tasks: m.tasks.map((t, i) => (counts[i] == null ? t : task(t.t, t.n, counts[i], t))) });
  r = rowsOf(three, [upd(three[0], 14, 2), upd(three[1], 3), upd(three[2], 101)]);
  const fin = r.rows.filter((x) => x.finish);
  chk(r.rows.length === 3 && r.more === 1, "three rows at most, then how many more moved", JSON.stringify(r));
  chk(r.rows[0].near && r.rows[0].name === "Type 15 minutes" && r.rows.slice(0, 3).every((x) => x.near), "the close ones come first, nearest first", JSON.stringify(r.rows.map(say)));
  chk(fin.length === 1 && fin[0] === r.rows[0] && fin[0].finish.text === "Take a 1-minute test" && fin[0].finish.href === "/practice/?mode=time&duration=60", "exactly one finishing link, on the nearest done", JSON.stringify(fin));
  const one = (t, n, count, more, played = []) => rowsOf([mission("weekly", [task(t, n, count - 1, more)], { played })], [mission("weekly", [task(t, n, count, more)], { played })]).rows[0];
  chk(one("minutes", 15, 13).finish.text === "Take a 2-minute test" && one("minutes", 15, 13).finish.href === "/practice/?mode=time&duration=120", "a time mission: the test is the minutes left, to the second (release 357)", JSON.stringify(one("minutes", 15, 13).finish));
  /* Release 357 (the owner, December 9, 2026): the test is exactly the time still needed, not the next length the site offers. */
  chk(one("minutes", 15, 12).finish.text === "Take a 3-minute test" && one("minutes", 15, 12).finish.href === "/practice/?mode=time&duration=180" && one("minutes", 15, 14).finish.text === "Take a 1-minute test", "exact whole minutes: three minutes left is a 3-minute test, not a 5-minute one; one left is a 1-minute test", JSON.stringify(one("minutes", 15, 12).finish));
  chk(one("minutes", 300, 297).finish.text === "Take a 3-minute test" && one("minutes", 300, 296).finish.text === "Take a 4-minute test" && one("minutes", 300, 295).finish.text === "Take a 5-minute test" && one("minutes", 300, 295).finish.href === "/practice/?mode=time&duration=300", "four minutes left is a 4-minute test, which the site does not offer as a preset", JSON.stringify(one("minutes", 300, 296).finish));
  const frac = (left) => one("minutes", 15, 15 - left).finish;
  chk(frac(2 + 40 / 60).text === "Take a 2-minute 40-second test" && frac(2 + 40 / 60).href === "/practice/?mode=time&duration=160", "minutes and seconds: 2 minutes 40 seconds left is a 2-minute 40-second test", JSON.stringify(frac(2 + 40 / 60)));
  chk(frac(2 + 40.2 / 60).text === "Take a 2-minute 41-second test" && frac(2 + 40.2 / 60).href === "/practice/?mode=time&duration=161", "a part of a second is rounded up to the next whole second", JSON.stringify(frac(2 + 40.2 / 60)));
  chk(frac(0.75).text === "Take a 45-second test" && frac(0.75).href === "/practice/?mode=time&duration=45" && frac(1 + 1 / 60).text === "Take a 1-minute 1-second test", "under a minute says only seconds; a minute and a second says both", JSON.stringify([frac(0.75), frac(1 + 1 / 60)]));
  chk(frac(0.01).text === `Take a ${R.MIN_SECONDS}-second test` && frac(0.01).href === `/practice/?mode=time&duration=${R.MIN_SECONDS}` && frac(0.0001).href === `/practice/?mode=time&duration=${R.MIN_SECONDS}`, "a time left under the shortest counted run takes that minimum, so the run counts", JSON.stringify([frac(0.01), frac(0.0001)]));
  chk(!/[–—]/.test(JSON.stringify([frac(2 + 40 / 60), frac(0.75)])) && M.testLengthWords(180) === "3-minute" && M.testLengthWords(160) === "2-minute 40-second" && M.secondsToFinish(3) === 180 && M.secondsToFinish(2 + 40 / 60) === 160, "the words and the seconds come from one place, with no dash");
  chk(one("mode", 3, 2, { mode: "quote", acc: 95 }).finish.text === "Type a quote at 95% accuracy" && one("mode", 3, 2, { mode: "quote", acc: 95 }).finish.href === "/practice/?mode=quote", "a quote mission names its own accuracy");
  chk(one("acc", 10, 9, { acc: 97 }).finish.text === "Type a quote at 97% accuracy", "and so does a mission of runs at an accuracy");
  chk(one("game", 6, 5, { game: "golf" }).finish.text === "Play Typing Golf" && one("game", 6, 5, { game: "golf" }).finish.href === "/practice/typing-golf/", "a game mission names its game, with nothing after the name");
  chk(one("gameKinds", 4, 3, {}, ["catch", "race", "boss", "storm", "stars"]).finish.text === "Play Typing Golf", "a mission of different games names the next one not yet played in its period");
  chk(one("runs", 20, 19).finish === null && one("days", 4, 3).finish === null && one("mode", 3, 2, { mode: "lesson" }).finish === null, "a kind with no sensible run has no link");
  chk(!("TEST_LENGTHS" in M) && R.MIN_SECONDS >= 5 && R.MIN_SECONDS <= 15, "no list of offered lengths is left to round up to; the shortest length a link names is the shortest counted run (and one the test page takes, 5 seconds or more)");
  chk(!/[–—]/.test(JSON.stringify(r)) && r.rows.every((x) => !/\bcoin|money|\$/i.test(say(x))), "no dash and no money in the rows");

  /* The rows as HTML (util/results-missions.js). */
  const H = await import("../src/assets/js/util/results-missions.js");
  const html = H.missionRowsHtml({ rows: r.rows, arrow: "<svg></svg>" });
  chk((html.match(/results__mission-finish/g) || []).length === 1 && (html.match(/class="results__row results__mission"/g) || []).length === 3 && (html.match(/role="img"/g) || []).length === 3 && /<a class="btn [^"]*" href="\/you\/missions\/">All missions<\/a>/.test(html), "the HTML: three rows, each bar a picture with a label, one finishing link, and the foot button to Missions");
  chk(/aria-label="Type 15 minutes: 14 of 15 minutes, up 2 this run, 1 to go\."/.test(html) && /results__mission-gain" aria-hidden="true">\+2</.test(html) && /1 to go<\/span>/.test(html), "a bar's label says the figures, this run's part and how many are left; +N and the tag are drawn", html.slice(0, 700));
  const figs = [...html.matchAll(/results__mission-fig">([^<]*)</g)].map((m) => m[1]);
  chk(figs.length === r.rows.length && figs.every((f) => f === "Done" || /^\d[\d,]*\/\d[\d,]*$/.test(f)) && figs.includes("14/15"), "every figure is whole digits in the count form, \"14/15\", with no decimal point", JSON.stringify(figs));
  chk(!/\d\.\d/.test(html.replace(/style="[^"]*"/g, "")) && !/\d\.\d/.test(H.missionRowsHtml({ rows: [{ ...r.rows[0], count: 12.333333333333334 }] }).replace(/style="[^"]*"/g, "")), "no figure on the card prints a decimal point, even from a fractional count");
  chk(html.split('class="results__row results__mission"').slice(1).every((row) => /results__mission-of">(Today|This week|This month|This year)(<\/span>| <span class="results__mission-left">)/.test(row) && /to go</.test(row) === /, [\d,]+ to go\.$/.test((/aria-label="([^"]*)"/.exec(row) || [])[1])), "every row names the mission it belongs to, and a close one says how much is left, in words and not on a chip");
  chk(/results__mission-of">Today 10 coins</.test(H.missionRowsHtml({ rows: [{ ...r.rows[0], kind: "daily", near: false }], pays: () => "10 coins" })), "and what that mission pays, as the page draws it");
  const bar = (rr) => { const m = H.missionRowsHtml({ rows: [rr] }).match(/bar-before" style="width:([\d.]+)%"><\/span>(?:<span class="results__mission-bar-gain" style="width:([\d.]+)%)?/); return m && [Number(m[1]), Number(m[2] || 0)]; };
  const bb = bar({ id: "x", name: "a", figure: "b", n: 60, before: 40, gain: 1, said: "s" }), b2 = bar({ id: "x", name: "a", figure: "b", n: 10, before: 9, gain: 3, said: "s" });
  chk(bb && Math.abs(bb[0] - 66.7) < 0.1 && Math.abs(bb[1] - 1.7) < 0.1 && b2 && b2[0] + b2[1] <= 100.01, "the bar: what was done, this run's part after it, never past the end", JSON.stringify([bb, b2]));

  /* From real profiles: a day, a run, the rows and the campaign day. */
  const now = new Date(2026, 11, 9, 15);
  const base = (extra = []) => profile({ days: { "2026-12-09": { sessions: 1 + extra.length, timeMs: 180000 + extra.length * 120000, chars: 400 + extra.length * 300 } }, runs: [{ mode: "quote", at: at(now, 9), ms: 180000, chars: 400 }, ...extra.map((e) => ({ at: at(now, 14), mode: "time", ms: 120000, chars: 300, ...e }))] });
  const b0 = M.missionSnap(base(), now), a0 = M.missionSnap(base([{}]), now);
  const real = M.moves(b0, a0);
  chk(real.rows.length >= 1 && real.rows.length <= 3 && real.rows.every((x) => /^.+: (\d[\d,]* of \d[\d,]*(?: [a-z ]+)?|Done)(, up \d[\d,]*)?(, \d[\d,]* to go)?$/.test(say(x)) && x.before + x.gain === x.count) && real.rows.filter((x) => x.finish).length <= 1, "a real profile and a run: rows in the page's words, three at most, one link at most", JSON.stringify(real));
  chk(M.moves(a0, M.missionSnap(base([{}]), now)).rows.length === 0, "the same profile twice moves nothing");
  const dBefore = M.doneIds(profile(), now), dDone = { ids: new Set(["daily:2026-12-09"]), campaign: { count: 3 } };
  chk(M.campaignDayLine(dBefore, dDone) === "Wednesday's campaign day done.", "the campaign day, named by its weekday", M.campaignDayLine(dBefore, dDone));
  chk(M.campaignDayLine({ ids: new Set(["daily:2026-12-08"]), campaign: {} }, { ids: new Set(["daily:2026-12-08"]), campaign: {} }) === "" && M.campaignDayLine(dBefore, { ids: new Set(["weekly:2026-12-07"]), campaign: {} }) === "" && M.campaignDayLine(null, dDone) === "", "said once, by the first run that finishes it, and by no other mission");
  chk(["2026-12-07", "2026-12-08", "2026-12-13"].map((d) => M.campaignDayLine(dBefore, { ids: new Set([`daily:${d}`]), campaign: {} })).join(" ") === "Monday's campaign day done. Tuesday's campaign day done. Sunday's campaign day done.", "Monday first, Sunday last");
  /* The face: one line when the daily alone was finished, both when more was. */
  const fb = { ids: new Set(), campaign: { count: 3, need: 5 } };
  const fa = (...ids) => ({ ids: new Set(ids), campaign: { count: 4, need: 5 } });
  const one1 = M.faceNotes(fb, fa("daily:2026-12-08"));
  chk(one1.line === "Tuesday's campaign day done: 4 of 5." && one1.day === "", "the daily alone finished: one line, the campaign day with the days so far, and no second line", JSON.stringify(one1));
  const two = M.faceNotes(fb, fa("daily:2026-12-08", "weekly:2026-12-07"));
  chk(two.line === "Daily and weekly missions done." && two.day === "Tuesday's campaign day done.", "the daily and another mission: both lines as before", JSON.stringify(two));
  const cmp = M.faceNotes(fb, fa("daily:2026-12-13", "campaign:2026-12-07"));
  chk(cmp.line === "Daily mission done. Campaign complete." && cmp.day === "Sunday's campaign day done.", "the campaign complete: both lines as before", JSON.stringify(cmp));
  const wk = M.faceNotes(fb, fa("weekly:2026-12-07"));
  chk(wk.line === "Weekly mission done." && wk.day === "", "a mission other than the daily: its own line and no campaign day", JSON.stringify(wk));
  const css = read("src/assets/css/partials/pages/profile.css");
  chk(/\.missions-head--rows\{padding-right:0\}/.test(css) && /\.missions-head--rows > \.glist__title\{padding-inline:0\}/.test(css), "Missions: This week and This month line up with Today and the campaign");
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/missionsSnapBefore = missionSnap\(getActive\(\)/.test(boot) && /!result\.failed && rec\.saved !== false/.test(boot) && /const saved = !r\.failed && !r\._notSaved;/.test(boot) && /r\._campaignDay && saved \?/.test(boot) && /const missions = earnedOk && [^\n]*r\._missionMoves/.test(boot), "the page takes the snapshot before the run is saved, and shows nothing for a failed or unsaved run");
  const lay = await import("../src/assets/js/util/results-layout.js");
  chk(lay.SECTIONS.join() === "coaching,compared,chart,words,replay,earned,missions,run" && lay.SECTION_PARTS.missions.join() === "missions" && lay.hiddenParts({ cardSections: ["missions"] }).has("missions") && lay.hiddenSections({ cardSections: ["missions"] }).join() === "missions" && /RESULT_SECTIONS\b.*from "\.\.\/util\/results-card-view\.js"/.test(read("src/assets/js/pages/practice-end.js")) && /pref-cardSection-earned/.test(read("src/_includes/partials/settings/after-a-run.njk")) && /pref-cardSection-missions/.test(read("src/_includes/partials/settings/after-a-run.njk")), "Missions is a section of its own (the owner, December 23, 2026), with its own switch, and a person who had hidden Missions still has them hidden");
}

/* Release 391 (the owner, December 10, 2026: "Finish 5 runs" and
   "Finish 1 run" on one day): over two years of days from December 7,
   2026, with no runs, with three, and with a month of practice, no
   mission of a day, a week, a month, a year or a season shows two tasks
   of the same kind, or two that read alike once their numbers are set
   aside; a task shown as its fallback beside a task of that kind keeps
   its own name and its note. */
{
  const month = [];
  for (let n = 1; n <= 30; n++) for (let k = 0; k < 3; k++) month.push({ at: at(add(day(2026, 12, 7), -n), 9 + k), mode: ["quote", "time", "lesson"][k] });
  const profiles = { "no runs": profile(), "three runs": profile({ runs: [0, 1, 2].map((k) => ({ at: at(day(2026, 12, 6), 9 + k), mode: "quote" })) }), "a month of practice": profile({ runs: month }) };
  const alike = (t) => t.replace(/\d[\d,]*/g, "N").replace(/\b(a|an|one|two|three|four|five|six|seven|eight|nine|ten)\b/g, "N").replace(/\bruns\b/g, "run");
  const bad = [];
  let named = null;
  for (const [who, prof] of Object.entries(profiles)) {
    for (let i = 0; i < 731; i++) {
      const x = M.missionsNow(prof, new Date(2026, 11, 7 + i, 12));
      for (const k of ["daily", "weekly", "monthly", "annual", "season"]) {
        const m = x[k];
        if (!m) continue;
        const kinds = m.tasks.map((t) => `${t.t}:${t.mode || ""}:${t.game || ""}`), words = m.tasks.map((t) => alike(t.text));
        if (new Set(kinds).size < kinds.length || new Set(words).size < words.length) bad.push(`${who}, ${iso(new Date(2026, 11, 7 + i))} ${k}: ${m.tasks.map((t) => t.text).join(" + ")}`);
      }
      if (!named && who === "no runs" && x.daily.pick === 2) named = x.daily.tasks;
    }
  }
  chk(!bad.length, "over two years of days, no mission shows two tasks of one kind or two that read alike", `${bad.length}: ${bad.slice(0, 4).join(" | ")}`);
  chk(!!named && named[0].text === "Finish 5 runs" && named[1].text === "Usual speed, 1 run" && /any run counts/.test(named[1].note) && named[1].progress === "0 of 1 run",
    "with no usual speed yet, the usual-speed task beside Finish 5 runs keeps its own name, and its note says any run counts", JSON.stringify(named && named.map((t) => [t.text, t.progress, t.note])));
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
  /* Release 407 (the menus' contents, the owner, December 10, 2026):
     Missions left Compete's Games and Play's Games and the top of the
     Games page. It is You's, in Progress (your picture's menu and You's
     page), and the first step of Practice's menu, in its panel and on
     its page. Its page's way back reads You. With accounts there is no
     Play panel; without, there is one, with no Missions in it. */
  const MISSIONS = /href=\/you\/missions\//;
  const main = (h) => (h.match(/<main\b[\s\S]*?<\/main>/) || [""])[0];
  const panelOf = (h, id) => { const at = h.search(new RegExp(`id=section-panel-${id}\\b`)); if (at < 0) return ""; const next = h.indexOf("data-section-panel", h.indexOf(">", at)); return h.slice(at, next > 0 ? next : h.indexOf("</nav>", at)); };
  const page = (path) => unq(readFileSync(join(SITE, path, "index.html"), "utf8"));
  const home = unq(readFileSync(join(SITE, "index.html"), "utf8"));
  const games = page("games"), youPage = page("menu/you"), practicePage = page("menu/practice"), missionsPage = page("you/missions");
  const firstLink = (h) => (h.match(/<a\b[^>]*>/) || [""])[0];
  const pmMenu = home.slice(home.search(/id=picture-menu\b/));
  const pmProgress = (pmMenu.match(/id=pm-group-progress>[\s\S]*?<\/section>/) || [""])[0];
  chk(MISSIONS.test(pmProgress) && /<a href=\/you\/missions\/[^>]*>[\s\S]*?Missions<\/span>/.test(pmProgress) && MISSIONS.test(main(youPage)),
    "Missions is in You's Progress: in your picture's menu, and on /menu/you/ (release 407)");
  const practicePanel = panelOf(home, "practice"), practiceFirst = (main(practicePage).match(/<div class=mc-first>[\s\S]*?<a\b[^>]*>/) || [""])[0];
  chk(/<div class=mc-first>\s*<a href=\/you\/missions\/[^>]*data-menu-first=mission/.test(practicePanel.slice(practicePanel.indexOf("<div class=mc-first>"))) && /<a href=\/you\/missions\/[^>]*data-menu-first=mission/.test(practiceFirst) && /data-mission-count/.test(practicePanel) && /data-mission-count/.test(main(practicePage)),
    "Missions is the first step of Practice's menu, in its panel and on /menu/practice/, with its count spot (release 407)");
  chk(!MISSIONS.test(main(games)) && !MISSIONS.test(panelOf(home, "compete")) && !MISSIONS.test(panelOf(home, "play")) && (!API || !MISSIONS.test(main(page("menu/compete")))),
    "Missions is not in Compete's Games or Play's, not in Compete's page, and not on /games/ (release 407)");
  chk(new RegExp("<a href=/menu/you/ class=page-title__back>[\\s\\S]{0,1500}?You<").test(main(missionsPage)) && !/href=\/games\/ class=page-title__back/.test(missionsPage),
    "Missions' page's way back reads You and goes to /menu/you/ (release 407)", (main(missionsPage).match(/<a href=[^>]* class=page-title__back>[\s\S]*?<\/a>/) || [""])[0].replace(/<svg[\s\S]*?<\/svg>/, "").slice(0, 120));
  chk(API ? !/id=section-panel-play\b/.test(home) && !/id=section-panel-play\b/.test(games) : /id=section-panel-play\b/.test(home) && !MISSIONS.test(panelOf(home, "play")),
    API ? "with accounts, there is no Play panel (release 385)" : "without accounts, there is a Play panel, with no Missions in it (release 407)");
  const guide = readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8").replace(/<[^>]+>/g, "");
  chk(/id=missions\b/.test(unq(readFileSync(join(SITE, GUIDE_ALL_FILE), "utf8"))) && /Finish the daily mission on any five days of a week/.test(guide), "the guide's Missions, with its anchor");
  chk(API ? /The field report/.test(guide) : !/field report/i.test(guide), API ? "with accounts, the guide's field report" : "without accounts, the guide never names a field report");
  chk(!API || existsSync(join(SITE, "ranked/index.html")), "with accounts, a ranked task's page, Ranked runs, is built");
  const changes = whatsNew(SITE);
  chk(API ? /field report on the week before/.test(changes) : !/field report/i.test(changes), API ? "What's new names the field report" : "without accounts What's new does not");
  const mp = readFileSync(join(SITE, "you/missions/index.html"), "utf8");
  /* Release 391: the page asks for its modules at once, and the swap's
     code is not among them; the inline script reads the parts the panel
     keeps. */
  {
    const want = (await import("../src/_data/pageModules.js")).default.missions;
    const pre = [...mp.matchAll(/<link\b[^>]*rel=["']?modulepreload["']?[^>]*>/g)].map((m) => (m[0].match(/href=["']?([^"'\s>?]+)/) || [])[1]);
    const panel = read("src/assets/js/panels/missions.js");
    const slots = (panel.match(/const SLOTS = "([^"]+)"/) || [])[1];
    chk(want.length > 20 && want.every((m) => pre.includes(m)) && !want.includes("/assets/js/engine/depot.js") && !/^import[^\n]*engine\/depot\.js/m.test(panel),
      "Missions asks for every module of its script at once, and loads the swap's code (engine/depot.js) only for a swap", `${pre.length} of ${want.length}`);
    chk(!!slots && read("src/you-missions.njk").includes(`querySelectorAll("${slots}")`), "the page's first-paint script reads the same parts the panel keeps");
  }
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

  async function open(path, { width = 390, theme = "light", signedIn = !!API, seedWith = {}, inbox = [], fixedTime = null } = {}) {
    const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, deviceScaleFactor: 2, serviceWorkers: "block" });
    await ctx.addInitScript((t) => { try { localStorage.setItem("tt:theme", t); } catch {} }, theme);
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    if (fixedTime) await p.clock.setFixedTime(fixedTime);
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

  /* Release 350: the card's Missions row, read from the page and set
     against what the engine says the run moved (the snapshot is taken
     in the page before the run, as the card's own is). */
  const snapBefore = (p) => p.evaluate(async () => {
    const m = await import("/assets/js/engine/missions.js");
    const { getActive } = await import("/assets/js/profiles.js");
    const accounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
    window.__m350 = m.missionSnap(getActive(), new Date(), { accounts });
  });
  const cardRow = (p) => p.evaluate(async () => {
    const m = await import("/assets/js/engine/missions.js");
    const { getActive } = await import("/assets/js/profiles.js");
    const accounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
    const now = m.missionSnap(getActive(), new Date(), { accounts }), expected = m.moves(window.__m350, now);
    /* A run that moved none shows the task nearest its end. */
    const near = expected.rows.length ? null : m.nearestTask(now);
    if (near) expected.rows = [near];
    const sec = document.getElementById("results-missions"), earned = sec && sec.closest(".results__section");
    /* Opened, so its parts have a size. */
    if (sec) { const d = document.getElementById("tt-results-details"); if (d) d.open = true; earned.open = true; await new Promise((r) => setTimeout(r, 250)); }
    const t = (e) => (e ? e.textContent.replace(/\s+/g, " ").trim() : "");
    const day = document.getElementById("tt-campaign-day");
    const rows = sec ? [...sec.querySelectorAll(".results__mission")] : [];
    return {
      expected: { rows: expected.rows.map((r) => ({ name: r.name, figure: r.met ? r.figure : `${Math.floor(r.count).toLocaleString("en-US")}/${r.n.toLocaleString("en-US")}`, gain: r.gain, said: r.said })), finish: expected.rows.filter((r) => r.finish).map((r) => r.finish), more: expected.more },
      got: sec ? {
        hidden: earned.hidden || !sec.getClientRects().length,
        ownSection: earned.id === "results-sec-missions" && earned.previousElementSibling && earned.previousElementSibling.id === "results-sec-earned",
        title: t(earned.querySelector(".results__section-title")),
        rows: rows.map((r) => ({ name: t(r.querySelector(".results__mission-name")), figure: t(r.querySelector(".results__mission-fig")), gain: (t(r.querySelector(".results__mission-gain")).match(/\d+/) || [0])[0] * 1, said: (r.querySelector('[role="img"]') || { getAttribute: () => "" }).getAttribute("aria-label"), tag: t(r.querySelector(".results__mission-tag")), gainBar: !!r.querySelector(".results__mission-bar-gain"), barH: Math.round(r.querySelector(".results__mission-bar").getBoundingClientRect().height) })),
        finish: [...sec.querySelectorAll(".results__mission-finish")].map((a) => ({ text: t(a), href: a.getAttribute("href"), arrow: !!a.querySelector("svg"), under: !!a.closest(".results__mission") })),
        foot: sec.querySelector(".results__mission-foot a") ? sec.querySelector(".results__mission-foot a").getAttribute("href") + " " + t(sec.querySelector(".results__mission-foot a")) : "",
        links: [...sec.querySelectorAll("a")].map((a) => a.getAttribute("href")),
      } : null,
      day: day ? { text: t(day), href: day.querySelector("a") && day.querySelector("a").getAttribute("href") } : null,
      note: !!document.getElementById("tt-mission-note"),
      noteText: t(document.getElementById("tt-mission-note")),
    };
  });
  const typeRun = async (p, url) => {
    await p.goto(B + url, { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await p.waitForFunction(() => window.__tt && window.__tt.target && !/^Loading/.test(document.getElementById("tt-hint").textContent));
    await snapBefore(p);
    await p.click(".tt-stage").catch(() => {});
    const text = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    for (const ch of text) await p.keyboard.type(ch, { delay: 45 });
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 15000 });
    await p.waitForTimeout(400);
  };

  /* Release 407: the count beside today's mission in Practice's menu,
     written once the page is idle, as "<done>/<tasks>" with " tasks done"
     said to a screen reader, and equal to what the engine counts. */
  for (const [path, width] of [["/menu/practice/", 390], ["/", 1440]]) {
    const { ctx, p } = await open(path, { width, seedWith: { todayRuns: 1 } });
    await p.waitForFunction(() => [...document.querySelectorAll("[data-mission-count]")].some((e) => !e.hidden && /\d+\/\d+/.test(e.textContent)), null, { timeout: 15000 }).catch(() => {});
    const got = await p.evaluate(async () => {
      const m = await import("/assets/js/engine/missions.js");
      const { getActive } = await import("/assets/js/profiles.js");
      const accounts = !!document.querySelector('meta[name="gt-api"]') && document.documentElement.hasAttribute("data-signed-in");
      const d = m.missionsNow(getActive(), new Date(), { accounts }).daily;
      const spots = document.querySelectorAll("[data-mission-count]");
      const inMenu = document.querySelector(`${location.pathname === "/" ? "#section-panel-practice" : ".mc--page"} [data-mission-count]`);
      return { want: `${d.tasks.filter((t) => t.met).length}/${d.tasks.length}`, text: inMenu ? inMenu.textContent.replace(/\s+/g, " ").trim() : null, hidden: inMenu ? inMenu.hidden : null, said: inMenu ? (inMenu.querySelector(".visually-hidden") || {}).textContent : null, n: spots.length };
    });
    chk(got.text === `${got.want} tasks done` && got.hidden === false && got.said === " tasks done" && /^\d+\/\d+$/.test(got.want),
      `Practice's menu (${path === "/" ? "the panel" : "its page"}, ${width} px) says today's mission's count as <done>/<tasks> once the page is idle (release 407)`, JSON.stringify(got));
    await ctx.close();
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
        return { daily: x.daily.tasks.map((t) => [t.text, t.met ? "Done" : t.progress]), weekly: x.weekly.tasks.map((t) => [t.text, t.met ? "Done" : t.progress]), count: x.campaign.count, campaignDone: x.campaign.done, won: x.campaignsWon, done: x.daily.done, all: x.daily.all };
      });
      const got = await p.evaluate(() => {
        const rows = (k) => [...document.querySelectorAll(`[data-missions-tasks="${k}"] .missions-task`)].map((r) => [r.querySelector(".missions-task__text").textContent, (r.querySelector(".missions-task__count .visually-hidden") || r.querySelector(".missions-task__count")).textContent.trim()]);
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
          notes: [...document.querySelectorAll("[data-missions-note]")].map((n) => n.textContent),
          small44: targets.filter((t) => t[1] < 44 || t[2] < 44),
          wide: document.documentElement.scrollWidth > window.innerWidth + 1,
          /* With a picture behind the page the body is clear, and <html> has the paper. */
          bg: getComputedStyle(document.documentElement.hasAttribute("data-backdrop") ? document.documentElement : document.body).backgroundColor,
        };
      });
      chk(JSON.stringify(got.daily) === JSON.stringify(want.daily) && JSON.stringify(got.weekly) === JSON.stringify(want.weekly), `Missions (${where}): each task and its count, as the profile has them`, JSON.stringify({ got: got.daily, want: want.daily }));
      const marked = await p.evaluate(() => [...document.querySelectorAll(".missions-task__count:not([data-met])")].filter((e) => e.checkVisibility()).map((e) => { const m = /^([\d,]+) of ([\d,]+)/.exec(e.querySelector(".visually-hidden").textContent), n = (x) => Number(x.replace(/,/g, "")); return { c: n(m[1]), n: n(m[2]), marks: e.querySelectorAll(".fig-marks > i").length, on: e.querySelectorAll(".fig-marks > .is-on").length }; }));
      chk(marked.every((x) => (x.n <= 7 ? x.marks === x.n && x.on === x.c : x.marks === 0)), `Missions (${where}): a count of seven or fewer is as many marks, those done filled; a larger one is figures`, JSON.stringify(marked));
      chk(got.big >= 20 && got.big > got.small && got.state === (want.done ? "Done for today." : want.all ? "" : "Do one of these today."), "today's mission large, the rest smaller; no line says again that every task completes it (release 258)", `${got.big} ${got.small} ${got.state}`);
      chk(got.marks.length === 7 && got.marks.filter((s) => s === "done").length === want.count && got.said.every((s, i) => s.startsWith(["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"][i])) && got.campaign === (want.campaignDone ? "Complete." : want.count ? `${want.count}/5${want.count} of 5 days done` : "") && !/Finish the daily mission/.test(got.campaign) && got.notes.every((t) => !/^Do all of these/.test(t)),
        "the campaign's seven marks, Monday first, each named for a screen reader; under them the days done of the five that complete it, and nothing before the first", JSON.stringify({ marks: got.marks, campaign: got.campaign, notes: got.notes }));
      chk(!got.small44.length && !got.wide, "every target 44 px or more, and no sideways scroll", JSON.stringify(got.small44));
      if (theme === "dark") chk(/rgb\((\d{1,2}), (\d{1,2}), (\d{1,2})\)/.test(got.bg), "the dark theme's paper", got.bg);
      /* Release 223: each mission's and the campaign's reward, the
         drawing and the number from the rewards table; the swap row,
         naming the second mission. */
      const m1 = await p.evaluate(async () => {
        const D = await import("/assets/js/engine/depot.js");
        const m = await import("/assets/js/engine/missions.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const x = m.missionsNow(getActive());
        const head = (sel) => { const r = document.querySelector(sel).closest(".missions-head").querySelector("[data-missions-reward]"); const img = r.querySelector('svg[role="img"]'); return { n: r.textContent.trim(), name: img && img.getAttribute("aria-label"), word: /coin/i.test(r.textContent), top: Math.round(r.getBoundingClientRect().top - document.querySelector(sel).getBoundingClientRect().top) }; };
        const swaps = [...document.querySelectorAll("[data-swap]")].map((b) => [b.dataset.swap, (b.getAttribute("aria-label") || "").trim(), b.getAttribute("aria-haspopup"), Math.round(b.getBoundingClientRect().height)]);
        return {
          want: { daily: D.REWARDS.daily, campaign: D.REWARDS.campaign, weekly: D.REWARDS.weekly, monthly: D.REWARDS.monthly, annual: D.REWARDS.annual },
          got: { daily: head("#missions-today-h"), campaign: head("#missions-campaign-h"), weekly: head("#missions-weekly-h"), monthly: head("#missions-monthly-h"), annual: head("#missions-annual-h") },
          swaps, other: Object.fromEntries(["daily", "weekly", "monthly", "annual"].map((k) => [k, x[k].canSwap ? x[k].other : null])),
        };
      });
      chk(Object.keys(m1.want).every((k) => m1.got[k].n === m1.want[k].toLocaleString("en-US") && m1.got[k].name === "GuerillaCoin" && !m1.got[k].word && Math.abs(m1.got[k].top) < 12),
        `Missions (${where}): beside each mission and the campaign, the coin drawing and its reward from the table, never the word`, JSON.stringify(m1.got));
      /* Release 350: This week and This month line up with Today and the campaign: the headings' text at one left edge, the coins at one right edge. */
      const al = await p.evaluate(() => [...document.querySelectorAll(".missions-head")].map((h) => { const g = document.createRange(); g.selectNodeContents(h.querySelector("h2")); return [Math.round(g.getBoundingClientRect().left), Math.round(h.querySelector(".missions-reward").getBoundingClientRect().right)]; }));
      chk(al.length >= 5 && al.every((x) => x[0] === al[0][0] && x[1] === al[0][1]), `Missions (${where}): every heading starts at one left edge and every coin amount ends at one right edge`, JSON.stringify(al));
      const FOR = { daily: "for today", weekly: "for this week", monthly: "for this month", annual: "for your year" };
      chk(m1.swaps.length === Object.values(m1.other).filter(Boolean).length && m1.swaps.every(([k, t, pop, h]) => m1.other[k] && t === `Swap mission ${FOR[k]}` && pop === "dialog" && h <= 60),
        "at the heading of each mission not done, one shuffle button, Swap mission, named for its period and opening a window (the declutter, December 9, 2026)", JSON.stringify(m1.swaps));
      /* Release 270 (M2): the week's operation, when the week has one,
         under the campaign's heading, and its dispatch only once the
         seven days are done; the season's mission with its badge beside
         it in place of coins, its tasks as the profile has them. */
      const m2 = await p.evaluate(async () => {
        const m = await import("/assets/js/engine/missions.js");
        const { getActive } = await import("/assets/js/profiles.js");
        const x = m.missionsNow(getActive());
        const op = document.querySelector("[data-missions-op]"), dis = document.querySelector("[data-missions-dispatch]");
        const sec = document.querySelector("[data-missions-season]");
        const badge = sec.querySelector("[data-missions-badge]");
        return {
          want: { op: x.campaign.operation ? `${x.campaign.operation.name}. ${x.campaign.operation.shape}` : "", dispatch: x.campaign.operation && x.campaign.done ? `Dispatch: ${x.campaign.operation.dispatch}` : "",
            season: x.season ? x.season.tasks.map((t) => [t.text, t.met ? "Done" : t.progress]) : null, badge: x.season ? x.season.badge : "" },
          got: { op: op.hidden ? "" : op.textContent, dispatch: dis.hidden ? "" : dis.textContent,
            season: sec.hidden ? null : [...sec.querySelectorAll(".missions-task")].map((r) => [r.querySelector(".missions-task__text").textContent, (r.querySelector(".missions-task__count .visually-hidden") || r.querySelector(".missions-task__count")).textContent.trim()]),
            badge: badge.textContent.trim(), icon: !!badge.querySelector("svg"), coin: !!sec.querySelector(".coin"), note: sec.querySelector("[data-missions-season-note]").textContent },
          over: document.documentElement.scrollWidth - window.innerWidth,
        };
      });
      chk(m2.got.op === m2.want.op && m2.got.dispatch === m2.want.dispatch, `Missions (${where}): the week's operation and, once done, its dispatch (release 270)`, JSON.stringify({ got: m2.got.op, want: m2.want.op }));
      chk(JSON.stringify(m2.got.season) === JSON.stringify(m2.want.season) && m2.got.badge === m2.want.badge && m2.got.icon && !m2.got.coin && /badge/.test(m2.got.note) && m2.over <= 1,
        "the season's mission, its tasks as the profile has them, its badge beside it and no coins", JSON.stringify(m2.got));
      if (width === 390 && theme === "light") {
        /* The window: opened from the keyboard, it names the second
           mission and says a swap is final; Escape and Cancel change
           nothing and give focus back to the row; Swap swaps. */
        const state = () => p.evaluate(async () => {
          const m = await import("/assets/js/engine/missions.js");
          const { getActive } = await import("/assets/js/profiles.js");
          const x = m.missionsNow(getActive());
          const d = document.getElementById("missions-swap-confirm");
          const a = document.activeElement;
          const lab = d && document.getElementById(d.getAttribute("aria-labelledby"));
          return {
            open: !!(d && d.open), title: lab ? lab.textContent : "", other: (document.getElementById("missions-swap-other") || {}).textContent || "",
            text: (document.getElementById("missions-swap-text") || {}).textContent || "", describedby: d && d.getAttribute("aria-describedby"),
            focus: a ? (a.dataset.swap ? `row:${a.dataset.swap}` : a.id || a.textContent.trim()) : "", swapped: x.daily.swapped, now: m.missionText(x.daily.tasks), want: x.daily.other,
            kept: Object.keys((getActive().depot || {}).swaps || {}), row: !!document.querySelector('[data-swap="daily"]'),
            note: (document.querySelector('[data-missions-swapbtn="daily"]') || { textContent: "" }).textContent.trim(),
            rows: document.querySelectorAll('[data-missions-tasks="daily"] .missions-task__text').length,
          };
        });
        const before = await state();
        await p.focus('[data-swap="daily"]');
        await p.keyboard.press("Enter");
        await p.waitForTimeout(200);
        const opened = await state();
        chk(opened.open && opened.title === "Swap today's mission?" && opened.other === before.want && /^A swap is final for today\. The reward stays the same\.$/.test(opened.text) && opened.focus === "missions-swap-go" && opened.describedby === "missions-swap-other missions-swap-text",
          "Swap mission opens a window from the keyboard: named Swap today's mission?, the second mission, that a swap is final, focus on Swap", JSON.stringify(opened));
        await p.keyboard.press("Escape");
        await p.waitForTimeout(200);
        const esc = await state();
        chk(!esc.open && esc.focus === "row:daily" && !esc.swapped && esc.now === before.now && !esc.kept.length, "Escape closes it, nothing changes, and focus is back on the row", JSON.stringify(esc));
        await p.click('[data-swap="daily"]');
        await p.waitForTimeout(200);
        await p.click('#missions-swap-confirm .missions-confirm__actions [data-swap-cancel]');
        await p.waitForTimeout(200);
        const can = await state();
        chk(!can.open && can.focus === "row:daily" && !can.swapped && can.now === before.now && !can.kept.length, "Cancel does the same", JSON.stringify(can));
        await p.click('[data-swap="daily"]');
        await p.waitForTimeout(200);
        if (SHOTS) await p.screenshot({ path: join(SHOTS, `missions-390-swap-window${API ? "" : "-no-accounts"}.png`) });
        await p.click("#missions-swap-go");
        await p.waitForTimeout(400);
        const done = await state();
        chk(!done.open && done.swapped && done.now === before.want && !done.row && done.note === "Swapped for the second mission." && done.focus === "missions-today-h" && done.kept.length === 1 && done.rows >= 2,
          "Swap: today's mission becomes the one the window named, the row goes, the page says so, focus moves to Today, and the profile keeps it", JSON.stringify(done));
      }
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
      let pbs = 0;
      for (const o of plan.all.filter((x) => x !== plan.all.find((y) => JSON.stringify(y) === JSON.stringify(t)))) {
        if (o.t === "minutes") { bucket.timeMs += o.n * 60000; todayRuns.push(filler({ ms: o.n * 60000 })); }
        else if (o.t === "words") { bucket.chars += o.n * 5; todayRuns.push(filler({ chars: o.n * 5 })); }
        else if (o.t === "games") { bucket.games = o.n; bucket.gameMs = o.n * 30000; bucket.gameChars = o.n * 100; }
        else if (o.t === "runs") for (let k = 0; k < o.n; k++) todayRuns.push(filler());
        else if (o.t === "mode") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ mode: o.mode, acc: o.acc || 90 }));
        else if (o.t === "acc") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ acc: o.acc }));
        else if (o.t === "usual") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ wpm: 200 }));
        else if (o.t === "kinds") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ mode: ["quote", "lesson", "poem", "book", "idiom"][k] }));
        /* Release 223's kinds. */
        else if (o.t === "game") { bucket.games = (bucket.games || 0) + o.n; bucket.gameMs = (bucket.gameMs || 0) + o.n * 30000; bucket.gameChars = (bucket.gameChars || 0) + o.n * 100; bucket[`g_${o.game}`] = o.n; }
        else if (o.t === "gameKinds") Object.keys(M.GAMES).slice(0, o.n).forEach((g) => { bucket.games = (bucket.games || 0) + 1; bucket[`g_${g}`] = 1; });
        else if (o.t === "dict") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ dict: "s" }));
        else if (o.t === "code") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ lang: "code-js" }));
        else if (o.t === "weak") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ mode: "adaptive" }));
        else if (o.t === "lastacc") for (let k = 0; k < o.n; k++) todayRuns.push(filler({ acc: 100 }));
        else if (o.t === "pb") pbs = o.n;
      }
      const others = todayRuns.length;
      if (t.t === "runs") for (let k = others; k < n - 1; k++) todayRuns.push(filler());
      /* The games already seeded count as minutes and words too (minutes and words add the games' time and characters). */
      if (t.t === "minutes") { bucket.timeMs += n * 60000 - 500 - (bucket.gameMs || 0); todayRuns.push(filler({ ms: n * 60000 - 500 })); }
      if (t.t === "words") { bucket.chars += n * 5 - 5 - (bucket.gameChars || 0); todayRuns.push(filler({ chars: n * 5 - 5 })); }
      if (["acc", "usual", "mode"].includes(t.t)) for (let k = 0; k < n - 1; k++) todayRuns.push({ mode: t.mode || "time", acc: 100, wpm: 200 });
      if (t.t === "kinds") for (let k = 0; k < n - 1; k++) todayRuns.push({ mode: ["quote", "lesson", "poem", "book"][k], acc: 99, wpm: 40 });
      bucket.sessions = todayRuns.length;
      await p.evaluate(async ({ bucket, todayRuns, day, pbs }) => {
        const m = await import("/assets/js/profiles.js");
        m.updateActive((x) => {
          x.daily[day] = bucket;
          for (let k = 0; k < pbs; k++) { x.testBests = x.testBests || {}; x.testBests[`time:seeded${k}`] = { wpm: 30, acc: 95, at: new Date(Date.now() - 120000).toISOString() }; }
          todayRuns.forEach((r, k) => x.sessions.unshift({ id: `s_today_${k}`, at: new Date(Date.now() - (k + 1) * 60000).toISOString(), raw: r.wpm, cons: 80, chars: 300, correctChars: 300, errors: 0, ms: 60000, layout: "qwerty", ...r }));
          return x;
        });
      }, { bucket, todayRuns, day: plan.day, pbs });
      /* The usual speed of the seeded days is about 42 wpm: a run at 75 ms
         a key is faster, as the task wants. */
      await typeRun(p, "/practice/?mode=words&words=10");
      /* Release 350: the first run that finishes the day says so, by its weekday, in a note of its own; the row lists no mission this run finished. */
      const cr = await cardRow(p);
      const weekday = await p.evaluate(() => new Date().toLocaleDateString("en-US", { weekday: "long" }));
      /* One line when the daily alone was finished ("Wednesday's campaign day done: 1 of 5."); both lines when other missions finished too, or the campaign did. */
      const only = new RegExp(`^${weekday}'s campaign day done: \\d of 5\\.`).test(cr.noteText);
      chk(only ? !cr.day : cr.day && cr.day.text === `${weekday}'s campaign day done.` && cr.day.href === "/you/missions/" && /^Daily and |Campaign complete/.test(cr.noteText), `the card: the daily alone finished is one line, "${weekday}'s campaign day done: 1 of 5.", and no second line; with other missions or the campaign finished, both lines`, JSON.stringify([cr.noteText, cr.day]));
      chk(JSON.stringify(cr.got ? cr.got.rows.map((x) => [x.name, x.figure, x.gain, x.said]) : []) === JSON.stringify(cr.expected.rows.slice(0, 3).map((x) => [x.name, x.figure, x.gain, x.said])) && (!cr.got || (cr.got.rows.length <= 3 && cr.got.finish.length <= 1 && cr.got.title === "Missions" && cr.got.ownSection)) && (cr.expected.rows.length > 0) === !!cr.got,
        "the card: Missions, after Earned, has the engine's rows, three at most, with one link at most, and the nearest task when the run moved none", JSON.stringify(cr));
      const note = await p.evaluate(() => {
        const el = document.getElementById("tt-mission-note");
        if (!el) return null;
        const a = el.querySelector("a");
        const img = el.querySelector('.results__coins svg[role="img"]');
        return { text: el.textContent.trim(), link: a && a.textContent.trim(), href: a && a.getAttribute("href"), lines: (() => { const s = a && a.querySelector("span"), rg = document.createRange(); if (!s) return 9; rg.selectNodeContents(s); return new Set([...rg.getClientRects()].map((x) => Math.round(x.top))).size; })(), row: a ? Math.round(a.getBoundingClientRect().height) : 0, chevron: !!(a && a.querySelector(".icon")), whole: !!a && a.contains(img), coin: img && img.getAttribute("aria-label"), n: (el.querySelector(".results__coins") || { textContent: "" }).textContent.trim() };
      });
      /* Release 223 (M1, item 6): beside the line, the coins it earns,
         the drawing and the number, from the rewards table. */
      const rewards = await p.evaluate(async () => (await import("/assets/js/engine/depot.js")).REWARDS);
      chk(note && note.coin === "GuerillaCoin" && Number(note.n.replace(/,/g, "")) >= rewards.daily && Number(note.n.replace(/,/g, "")) % 10 === 0 && !/coin/i.test(note.text.replace(note.link, "")),
        `the card's mission line: the coin drawing and what the missions earn, from the table`, JSON.stringify(note));
      chk(note && /^(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)'s campaign day done(: \d of 5)?\.|^Daily (and weekly )?missions? done|^Daily mission done\. Campaign complete/.test(note.text) && !/^Daily mission done: \d of 7 days/.test(note.text) && note.href === "/you/missions/" && note.lines <= 1 && note.row >= 44 && note.chevron && note.whole,
        `the card (task ${t.t} ${n}): one line, the whole of it a row to press that leads to Missions`, JSON.stringify(note));
      /* Release 201 (the owner's approval of 28 November 2026): a run that raises the coin balance shows one line under the numbers, the coin drawing, "+N" and the reason, in both builds. */
      const coin = await p.evaluate(() => {
        const el = document.getElementById("tt-coins");
        /* A supply drop's crate holds its own coins (release 229). */
        if (!el) return document.getElementById("tt-drop") ? { drop: true } : null;
        const b = el.querySelector(".results__earned-link");
        const figs = [...el.querySelectorAll(".results__fig")].map((f) => ({ tip: f.getAttribute("data-tip"), said: f.textContent.replace(/\s+/g, " ").trim() }));
        const c = el.cloneNode(true); c.querySelectorAll(".visually-hidden").forEach((e) => e.remove());
        return { text: b && b.getAttribute("aria-label"), figs, shown: c.textContent.replace(/\s+/g, " ").trim() };
      });
      chk(coin && coin.drop || coin && /^Earned (1 coin|[\d,]+ coins)((, | and |, and )([\d,]+ (service points?|achievements?)|[\d.,]+ [a-z]+ measured speed))*\.$/.test(coin.text) && /^[\d,]+ GuerillaCoin$/.test((coin.figs[0] || {}).tip || "") && coin.figs.every((f) => f.said === f.tip) && /^Earned/.test(coin.shown) && !/GuerillaCoin/.test(coin.shown),
        `the card (task ${t.t} ${n}): the earned row, the coin's figure named "N GuerillaCoin" for a screen reader and a tooltip, and the one word Earned written before the figures`, JSON.stringify(coin));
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
      chk(await p.evaluate(() => !document.getElementById("tt-campaign-day")), "and no campaign day line either: it is said once");
      /* Since release 206 an achievement pays too, so the second run may
         earn one (a count of runs, a kind of practice); then its line names
         the achievement and never a mission. */
      const coin2 = await p.evaluate(() => { const el = document.getElementById("tt-coins"); const b = el && el.querySelector(".results__earned-link"); return b ? b.getAttribute("aria-label") : null; });
      chk(coin2 === null || /^Earned ((1 coin|[\d,]+ coins)((, | and |, and )([\d,]+ (service points?|achievements?)|[\d.,]+ [a-z]+ measured speed))*|([\d,]+ (service points?|achievements?)|[\d.,]+ [a-z]+ measured speed)((, | and |, and )([\d,]+ (service points?|achievements?)|[\d.,]+ [a-z]+ measured speed))*)\.$/.test(coin2), "and a run that completes no mission still has a well-formed earned line, or none", JSON.stringify(coin2));
    }
    await ctx.close();
  }

  /* F2. Missions on the card (release 350), on a fixed day (Monday,
     December 14, 2026) whose missions are known: a daily of ten minutes,
     a week of 20 runs and three bests, and a year of 1,000 runs and
     100,000 words. Today is seeded so a ten-word test takes the
     minutes to nine of ten. */
  {
    const fixedTime = new Date(2026, 11, 14, 12);
    const day = "2026-12-14";
    const seedWith = { today: { [day]: { sessions: 17, timeMs: 538500, chars: 3000 } } };
    const { ctx, p } = await open("/practice/?mode=words&words=10", { width: 390, theme: "light", seedWith, fixedTime });
    const known = await p.evaluate(async () => { const m = await import("/assets/js/engine/missions.js"); const per = m.periodsOf(new Date()); return { day: per.daily.key, daily: m.missionOf(per.daily).tasks.map((t) => m.taskText(t)), weekly: m.missionOf(per.weekly).tasks.map((t) => m.taskText(t)) }; });
    chk(known.day === day && known.daily.includes("Type 10 minutes") && known.weekly.includes("Finish 20 runs"), "the fixed day has the missions the scenario needs", JSON.stringify(known));
    const settingsOf = () => p.evaluate(async () => JSON.stringify([localStorage.getItem("tt:first-test"), (await import("/assets/js/profiles.js")).getActive().settings || null]));
    const settingsBefore = await settingsOf();
    await typeRun(p, "/practice/?mode=words&words=25");
    const cr = await cardRow(p);
    const g = cr.got;
    chk(g && !g.hidden && g.ownSection && g.title === "Missions" && g.rows.length === 3 && g.foot === "/you/missions/ All missions" && g.rows.every((x) => x.barH === 6 && x.said),
      "a run that moves missions: Missions is a section after Earned, with three rows each with a slim bar, and the foot link to Missions", JSON.stringify(cr));
    chk(g && g.rows[0].name === "Type 10 minutes" && g.rows[0].figure === "9/10" && g.rows[0].gain === 1 && !g.rows[0].tag && g.rows[0].said === "Type 10 minutes: 9 of 10 minutes, up 1 this run, 1 to go." && g.rows[1].name === "Set 3 personal bests" && g.rows[1].figure === "1/3" && g.rows[1].gain === 1 && !g.rows[1].tag && g.rows[2].name === "Finish 20 runs" && g.rows[2].figure === "18/20" && g.rows.every((x) => x.gainBar),
      "the rows: the close one first, with the finishing link, each in the page's words and units, each with a +N and this run's part on its bar", JSON.stringify(g && g.rows));
    chk(g && g.finish.length === 1 && g.finish[0].text === "Take a 1-minute test" && g.finish[0].href === "/practice/?mode=time&duration=60" && g.finish[0].arrow && g.finish[0].under, "exactly one finishing link, a small button with an arrow under the nearest done, for a test of a minute", JSON.stringify(g && g.finish));
    chk(JSON.stringify(g && g.rows.map((x) => [x.name, x.figure, x.gain, x.said])) === JSON.stringify(cr.expected.rows.slice(0, 3).map((x) => [x.name, x.figure, x.gain, x.said])) && cr.expected.more === 2 && !cr.day && !cr.note, "the section is what the engine says (two more moved), and the run finished no mission, so no face note and no campaign day");
    const order = await p.evaluate(() => { const r = document.querySelector(".results__mission"), f = document.querySelector(".results__mission-finish"); return !!f && f.closest(".results__mission") === r && r.querySelector(".results__mission-bar").compareDocumentPosition(f) & Node.DOCUMENT_POSITION_FOLLOWING; });
    chk(order, "the link sits under the row's bar");
    /* The fuller card: such a run adds no section. */
    const secs = await p.evaluate(() => [...document.querySelectorAll("#tt-results-details .results__section-title")].filter((e) => e.closest("details").getClientRects().length).map((e) => e.textContent.trim()));
    /* No section to stand against yet: this test was typed once. */
    chk(secs.join() === "Speed,Words,Replay,Earned,Missions,Run log", "the sections are in the order of a person's questions, Missions among them", secs.join());
    /* Opening and closing the section is remembered, as the other sections are (release 342). */
    await p.evaluate(() => { const d = document.getElementById("tt-results-details"); d.open = true; document.getElementById("results-sec-missions").open = true; });
    await p.waitForTimeout(200);
    const kept = await p.evaluate(async () => (await import("/assets/js/profiles.js")).getActive().preferences.resultSections);
    chk(kept && kept.missions === true, "the section's open state is remembered with the others", JSON.stringify(kept));
    await p.evaluate(() => { document.getElementById("results-missions").scrollIntoView({ block: "start" }); });
    await shot(p, `results-missions-390-light${API ? "" : "-no-accounts"}`);
    if (SHOTS) {
      await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "dark"); });
      await p.waitForTimeout(300);
      await shot(p, `results-missions-390-dark${API ? "" : "-no-accounts"}`);
      await p.setViewportSize({ width: 1440, height: 900 });
      await p.evaluate(() => { document.documentElement.setAttribute("data-theme", "light"); });
      await p.waitForTimeout(300);
      await shot(p, `results-missions-1440-light${API ? "" : "-no-accounts"}`);
      await p.setViewportSize({ width: 390, height: 844 });
    }
    /* The link opens that test for this run only: nothing saved changes. */
    await p.click(".results__mission-finish");
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    const opened = await p.evaluate(() => { const on = (sel) => [...document.querySelectorAll(sel)].find((b) => b.getAttribute("aria-checked") === "true"); const d = on("[data-duration]"); return { url: location.pathname + location.search, duration: d && d.dataset.duration, mode: document.getElementById("tt-mode-bar").dataset.mode }; });
    chk(opened.url === "/practice/?mode=time&duration=60" && opened.duration === "60" && opened.mode === "time", "the link opens a one-minute timed test", JSON.stringify(opened));
    chk(await settingsOf() === settingsBefore, "and changes none of the saved settings");
    /* Release 357: the address names the exact seconds still needed, which the test page takes as they are (a custom length), for this visit only. */
    for (const [secs, said] of [[180, "3-minute"], [160, "2-minute 40-second"], [45, "45-second"], [R.MIN_SECONDS, `${R.MIN_SECONDS}-second`]]) {
      chk(M.testLengthWords(secs) === said, `${secs} seconds is said as a ${said} test`);
      await p.goto(B + `/practice/?mode=time&duration=${secs}`, { waitUntil: "networkidle" });
      await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
      const exact = await p.evaluate(() => { const inp = document.querySelector('.mode-bar__custom[data-custom="duration"]'); const on = [...document.querySelectorAll("[data-duration][aria-checked]")].filter((b) => b.getAttribute("aria-checked") === "true").map((b) => b.dataset.duration); return { secs: window.__tt && window.__tt.duration / 1000, custom: inp ? inp.value : null, preset: on, mode: document.getElementById("tt-mode-bar").dataset.mode }; });
      const preset = [15, 30, 60, 120].includes(secs);
      chk(exact.secs === secs && exact.mode === "time" && (preset ? exact.preset.includes(String(secs)) : exact.custom === String(secs) && exact.preset.length === 0), `the address's ${secs} seconds is the test's exact length, not a length rounded to an offered one`, JSON.stringify(exact));
      chk(await settingsOf() === settingsBefore, `and following it for ${secs} seconds leaves the saved settings and the remembered test as they were`);
    }
    /* A failed run shows none of it. */
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.preferences = pr.preferences || {}; pr.preferences.difficulty = "master"; return pr; }); });
    await p.goto(B + "/practice/?mode=words&words=10", { waitUntil: "networkidle" });
    await p.waitForSelector('#tt-stage[data-state="ready"]', { timeout: 15000 });
    await p.click(".tt-stage").catch(() => {});
    const t = await p.$$eval("#tt-text .tt-char", (els) => els.map((e) => (e.classList.contains("tt-char--space") ? " " : e.textContent)).join(""));
    await p.keyboard.type(t.slice(0, 8), { delay: 90 });
    await p.keyboard.type(t[8] === "x" ? "q" : "x");
    await p.waitForSelector("#tt-results:not([hidden]):not([data-guard])", { timeout: 8000 }).catch(() => {});
    const failed = await p.evaluate(() => ({ failed: !!document.getElementById("tt-failed") && !document.getElementById("tt-failed").classList.contains("sr-only"), row: !!document.getElementById("results-missions"), day: !!document.getElementById("tt-campaign-day"), note: !!document.getElementById("tt-mission-note"), earned: !!document.getElementById("results-sec-earned") }));
    chk(failed.failed && !failed.row && !failed.day && !failed.note && !failed.earned, "a failed run shows no Missions section, no face note and no campaign day", JSON.stringify(failed));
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
           starts before the first of them and says the first measured pace
           (engine/field-report.js), which is true of that profile. */
        chk(/^Time typed\d+ h|^Time typed\d+ min/.test(b) && /Days7 of 7/.test(b) && /Best run.*\d+\.\d\d wpm/.test(b) && /Pace(Up from|Held at|Your first measured pace)/.test(b) && /Key to work onTyped rightj 91%/.test(b),
          "the ledger: what you typed, the best run, the pace, and one key", b);
        chk(await p.evaluate(() => { const a = document.querySelector('.inbox__row[data-kind="field_report"] [data-action="open"]'); return !!a && a.textContent === "This week's missions" && a.getAttribute("href") === "/you/missions/"; }), "and the way to Missions");
        if (width === 390 && theme === "light") {
          const sw = await p.evaluate(() => { const i = document.getElementById("inbox-fieldreport"); return i && { checked: i.checked, disabled: i.disabled }; });
          chk(sw && sw.checked && !sw.disabled, "Field reports, in What can reach you, on to begin with", JSON.stringify(sw));
          /* The switch is in the sheet the button by the title opens
             (release 231). */
          await p.click("#inbox-switches-open");
          await p.waitForSelector("#inbox-switches-sheet[open]");
          await p.click('label:has(#inbox-fieldreport)');
          await p.waitForTimeout(300);
          const off = await p.evaluate(async () => ({ rows: document.querySelectorAll('.inbox__row[data-kind="field_report"]').length, pref: (await import("/assets/js/profiles.js")).getActive().preferences.fieldReport }));
          chk(off.rows === 0 && off.pref === false, "turned off, the reports go, and the choice is the profile's", JSON.stringify(off));
          await p.click('label:has(#inbox-fieldreport)');
          await p.waitForTimeout(300);
          await p.keyboard.press("Escape");
          await p.click('.inbox__row[data-kind="field_report"] .inbox__head');
          await p.click('.inbox__row[data-kind="field_report"] [data-action="delete"]');
          await p.waitForTimeout(300);
          const del = await p.evaluate(async () => ({ rows: [...document.querySelectorAll('.inbox__row[data-kind="field_report"]')].map((x) => x.dataset.id), gone: (await import("/assets/js/profiles.js")).getActive().preferences.fieldReportsGone }));
          chk(!del.rows.includes(want[0].id) && del.gone.includes(want[0].id.slice(3)), "Delete keeps a report away", JSON.stringify(del));
        }
        if (width === 390 && theme === "light") {
          /* C4: the Coach's result for the newest report's week, one row, linked to the Coach. */
          const week = want[0].id.slice(3);
          await p.evaluate(async (w) => {
            const { updateActive } = await import("/assets/js/profiles.js");
            updateActive((x) => { x.preferences.fieldReportsGone = []; x.coach = { aim: "accuracy", plan: null, log: [{ week: w, aim: "accuracy", sittings: { done: 3, of: 4 }, followed: true, measures: [{ id: "acc", finding: null, keys: [], before: 94, after: 95.2, better: true }], steps: ["test-accuracy"] }] }; return x; });
          }, week);
          await p.reload();
          await p.waitForSelector('.inbox__row[data-kind="field_report"]', { timeout: 10000 });
          await p.click('.inbox__row[data-kind="field_report"] .inbox__head').catch(() => {});
          const line = await p.evaluate(() => {
            const li = document.querySelector('.inbox__row[data-kind="field_report"]');
            const a = li && li.querySelector('.inbox__report a[href="/coach/"]');
            return { text: a ? a.textContent : "" };
          });
          chk(line.text === "From the CoachAccuracy went from 94.0% to 95.2%", "C4. the Field Post draws the Coach's row, linked to the Coach", JSON.stringify(line));
          await shot(p, `field-post-coach-${width}-${theme}`);
        }
        await shot(p, `field-post-${width}-${theme}`);
        await ctx.close();
      }
    }
  }
  /* L. The load (release 391; the owner, December 10, 2026: "the
     missions page loads slowly and shifts a lot"), with the processor
     slowed four times, at 390 and 1440 px, signed out and (with
     accounts) signed in. Each width is opened twice in one browser:
     the first visit, with no drawing kept on the device, holds the three
     parts unseen in their place until the panel draws them; the second
     puts in the drawing kept from the first before the first paint. Both
     loads shift the page by 0.02 at most, the content is final within
     LOAD_LIMIT ms, and on the second visit the parts stand where the
     first frame put them. Measured on December 10, 2026 in a cloud
     container, the gate alone: shifts of 0.25 and 0.06 before, 0 after;
     content final in 0.6 to 0.9 s on a first visit (1.0 to 1.2 s
     before) and 0.25 to 0.3 s on the second. Every load's shift is
     checked; the time is the fastest of up to three tries, since
     release-check runs six browsers at once and a busy machine is not
     the page. */
  const LOAD_LIMIT = Number(process.env.MISSIONS_LOAD_LIMIT || 1500);
  const watchLoad = () => {
    const W = (window.__load = { shifts: [], states: [], frame: null });
    new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput) W.shifts.push([+e.value.toFixed(4), e.sources.map((x) => (x.node && x.node.className) || (x.node && x.node.nodeName) || "?").join(",")]); }).observe({ type: "layout-shift", buffered: true });
    const PARTS = [".missions-today", ".missions-campaign", ".missions-rest"];
    const seen = () => { const r = document.querySelector("[data-missions]"); if (!r) return ""; return r.hasAttribute("data-missions-pending") ? "" : PARTS.map((s) => { const e = r.querySelector(s); return e ? e.innerHTML : ""; }).join("|"); };
    const snap = () => { const t = seen(), L = W.states[W.states.length - 1]; if (!L || L[1] !== t) W.states.push([performance.now(), t]); };
    new MutationObserver(snap).observe(document, { childList: true, subtree: true, characterData: true, attributes: true });
    W.place = () => { const r = document.querySelector("[data-missions]"); return [...PARTS, "#missions-weekly-h", "#missions-monthly-h", "#missions-annual-h"].map((s) => { const e = r.querySelector(s); const b = e.getBoundingClientRect(); return [s, Math.round(b.top), Math.round(b.height), getComputedStyle(e).visibility]; }); };
    /* The first frame drawn once the page is parsed past the parts. */
    const first = () => { if (document.querySelector("#missions-swap-confirm")) { const r = document.querySelector("[data-missions]"); W.frame = { at: performance.now(), pending: r.hasAttribute("data-missions-pending"), place: W.place(), text: seen() }; } else requestAnimationFrame(first); };
    requestAnimationFrame(first);
  };
  for (const signedIn of API ? [false, true] : [false]) {
    for (const width of [390, 1440]) {
      const where = `${width} px, ${API ? (signedIn ? "signed in" : "signed out") : "without accounts"}`;
      const { ctx, p } = await open("/privacy/", { width, signedIn });
      await p.evaluate(() => localStorage.removeItem("gt:missions-paint"));
      await ctx.addInitScript(watchLoad);
      const cdp = await ctx.newCDPSession(p);
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const rounds = [];
      for (let round = 0; round < 3; round++) {
      if (round) await p.evaluate(() => localStorage.removeItem("gt:missions-paint"));
      const loads = [];
      rounds.push(loads);
      for (const visit of ["first visit", "second visit"]) {
        await p.goto(`${B}/you/missions/`, { waitUntil: "load" });
        await p.waitForFunction(() => !document.querySelector("[data-missions][data-missions-pending]") && document.querySelector('[data-missions-tasks="daily"] li'), null, { timeout: 15000 }).catch(() => {});
        await p.waitForTimeout(1500);
        const L = await p.evaluate(() => {
          const W = window.__load, fin = W.states.length ? W.states[W.states.length - 1][1] : "";
          const fcp = (performance.getEntriesByName("first-contentful-paint")[0] || {}).startTime || 0;
          return { shown: W.states.filter((x) => x[1]).length, fcp: Math.round(fcp), final: Math.round((W.states.find((x) => x[1] === fin) || [0])[0]), cls: +W.shifts.reduce((a, x) => a + x[0], 0).toFixed(4), shifts: W.shifts, frame: W.frame, place: W.place(), filled: !!fin, kept: (localStorage.getItem("gt:missions-paint") || "").length };
        });
        loads.push(L);
        console.log(`    ${where}, ${visit}: first paint ${L.fcp} ms, content final ${L.final} ms, shift ${L.cls}, kept ${L.kept} bytes`);
        chk(L.cls <= 0.02, `Missions load (${where}, ${visit}${round ? `, try ${round + 1}` : ""}): the page shifts by 0.02 at most`, JSON.stringify(L.shifts));
      }
      if (loads.every((L) => L.filled && L.final <= LOAD_LIMIT)) break;
      }
      ["first visit", "second visit"].forEach((visit, i) => {
        const best = Math.min(...rounds.map((r) => (r[i].filled ? r[i].final : Infinity)));
        chk(best <= LOAD_LIMIT, `Missions load (${where}, ${visit}): the content is final within ${LOAD_LIMIT} ms with the processor slowed four times`, `${best} ms, fastest of ${rounds.length}`);
      });
      const [a, b2] = rounds[0];
      chk(a.shown === 1 && a.frame && a.frame.pending && a.frame.place.slice(0, 3).every((x) => x[3] === "hidden") && a.place.every((x) => x[3] === "visible"),
        `Missions load (${where}): with nothing kept, the three parts hold their place unseen until drawn, then show`, JSON.stringify({ first: a.frame, end: a.place }));
      chk(a.kept > 0 && a.kept < 30000, `Missions load (${where}): the drawing is kept on the device, and small`, `${a.kept} bytes`);
      chk(b2.frame && !b2.frame.pending && b2.frame.text && b2.shown === 1 && JSON.stringify(b2.frame.place) === JSON.stringify(b2.place),
        `Missions load (${where}): on the next visit the kept drawing is in the first frame drawn after the page is read, it is shown once and never redrawn, and every part and heading stands where that frame put it`, JSON.stringify({ shown: b2.shown, final: b2.final, fcp: b2.fcp, first: b2.frame && b2.frame.place, end: b2.place }));
      await ctx.close();
    }
  }

  chk(!errors.length, "no script errors", errors.slice(0, 3).join(" | "));
  await browser.close();
}
const skipped = B && built ? "" : `SKIPPED: the browser checks, E to G, ${B ? "since there is no _site here: build the site first" : "since BASE_URL is not set"}`;

console.log(`\n${fails ? `${fails} FAILED` : skipped ? "all that ran passed" : "all passed"}`);
if (skipped) console.log(skipped);
process.exit(fails ? 1 : 0);
