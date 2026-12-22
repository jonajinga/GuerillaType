#!/usr/bin/env node
/* check-service: Service, the effort board (release 311; the owner,
   December 1, 2026: "Boards, ranked runs and Service" and "One measure
   of time typing, sitewide"; engine/service.js, engine/active-time.js,
   workers/api/src/lb/service.ts, pages/service-board.js,
   stats/service-view.js). The account service's side (the routes, the
   overlap clock, the sweep, Remove my entries, the season's top three,
   the Trading Post's check) is tested in workers/api/test/service.test.ts.

   Node, always:
     A. The points: a point for each second of active typing, a gap
        between keys counting one second at most and a pause nothing; a
        point off for each whole percent of accuracy under 100; nothing
        under 85%; nothing for timing no person could type (evenly timed
        keys, a speed over the flag, keystrokes faster than a person
        types at the service).
     B. The weeks: Monday 00:00 UTC, the boards' own weeks (ranked.js),
        across years; this week, last week and all time from a profile;
        the season a week belongs to; the UTC day (Today's board), its
        key and its end, apart from the weeks' keys.
     C. The milestones: 20 coins for every 3,600 points in a week, up to
        100 a week; the card's line; the coin ledger (depot.js) pays them
        once, with or without an account; sync adds a week's points up
        across devices; the Trading Post knows a milestone's week.
     D. One measure of time typing: site totals' records (a piece of a
        long run, a run left, a restart, each with its active seconds),
        the "typed" counter, and the days before it.
   The build (SITE_DIR, default _site), in whichever mode it was made:
     E. Accounts off: no Service board page, Stats' Service section, the
        guide's section without the board, What's new without a word of
        the board. Accounts on: the board page, its rules from the
        engine's own numbers, the picker, the guide, the privacy page.
   Browser (BASE_URL):
     F. Stats' Service section from a profile, in both builds: this week,
        last week, all time, the last run in plain words, the next
        milestone and its bar. Nothing cut off, no sideways scroll.
     G. Accounts on: the board page against a stand-in service. Signed
        out one request with no cookie, the table with its caption, the
        four windows (Today first, each label on one line at 390 px) and
        the address, an older service's one line and one for a service
        that does not know Today, your card (last run, week, place) from
        the profile. No sideways scroll at 390 and 1440 px, nothing cut
        off.
   Loose ends (release 317):
     H. Node: the dispatcher's typing time reaches Stats' totals (lifetime,
        the day, the hour) once, makes no run and no streak day, and sync
        still adds a day across devices. Browser, in both builds: a shared
        race (/r/, Type this test) begun again, left with Back, ended with
        Esc or left with the page counts its typing to Service once, a
        finished race once, never again when left or the page closes after,
        and its card has the milestone line when it lands one.
     I. Where people look (release 323): the one line, "+120 service points,
        1,840 this week", or why a run earned none; on a game's last
        screen, a race and a dispatcher call; the You page's
        link, your picture's menu and the public page's switch; the
        generator tag in every page's head. The results card has the
        Earned section's tally instead (release 346): all time, this week
        and the run's gain.
   SHOTS=<dir> saves the board and Stats' section at 390 and 1440 px.

   Usage: node scripts/check-service.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-service.mjs */

import { existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import {
  ACC_FLOOR, MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK,
  pointsOf, pointsText, breakdownText, weekOf, weekStart, shiftWeek, seasonOfWeek, milestonesOf, weekCoins, nextMilestone,
  milestoneLine, isServiceId, serviceIdsEarned, totalsOf, addTo, cleanPost, postPoints, serviceIdEnd,
  dayOf, isDayKey, dayEnd, isWeekKey, weeksOf, SERVICE_WINDOWS, SERVICE_WINDOW_NAMES,
} from "../src/assets/js/engine/service.js";
import { serviceText, headLine, weekLine, sentences } from "../src/assets/js/util/service-line.js";
import { GAP_CAP_MS, PIECE_MS, EVEN_KEYS, activeClock, readLog, activeMsOfLog } from "../src/assets/js/engine/active-time.js";
import { leftShort } from "../src/assets/js/lb/reset-text.js";
import { periodOf } from "../src/assets/js/engine/ranked.js";
import { FLAG_WPM } from "../src/assets/js/engine/limits.js";
import { GUIDE_ALL_FILE } from "./lib/guide/addresses.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SITE = resolve(ROOT, process.env.SITE_DIR || "_site");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const SHOTS = process.env.SHOTS || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + String(x).slice(0, 400)}`);
  ok ? pass++ : fail++;
};
const read = (p) => readFileSync(join(ROOT, p), "utf8").replace(/\r\n/g, "\n");
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
const DAY = 86_400_000;
const P = String.fromCharCode(3), END = String.fromCharCode(4);

/* ================================================================ A */
console.log("\n## A. The points");
{
  chk(same(pointsOf({ activeMs: 60_000, acc: 100 }), { points: 60, time: 60, off: 0, acc: 100, why: null }), "a point for each second of active typing: a minute at 100% is 60");
  chk(pointsOf({ activeMs: 60_999, acc: 100 }).points === 60, "whole seconds only: 60.999 seconds is 60 points");
  chk(pointsOf({ activeMs: 60_000, acc: 99 }).points === 59 && pointsOf({ activeMs: 60_000, acc: 90 }).points === 50, "a point off for each percent under 100: 99% is 59, 90% is 50");
  chk(pointsOf({ activeMs: 60_000, acc: 99.9 }).points === 59 && pointsOf({ activeMs: 60_000, acc: 99.9 }).acc === 99, "accuracy in whole percents, rounded down, as the card shows it");
  chk(pointsOf({ activeMs: 5_000, acc: 90 }).points === 0, "never under nothing: 5 seconds at 90% is 0");
  chk(ACC_FLOOR === 85 && pointsOf({ activeMs: 600_000, acc: 85 }).points === 585, "85% is the floor and earns: 10 minutes at 85% is 585");
  const under = pointsOf({ activeMs: 600_000, acc: 84.99 });
  chk(under.points === 0 && under.why === "accuracy", "under 85% earns nothing at all", JSON.stringify(under));
  chk(pointsOf({ activeMs: 600_000, acc: 100, suspect: true }).why === "timing" && pointsOf({ activeMs: 600_000, acc: 100, suspect: true }).points === 0, "a speed over the site's flag earns nothing");
  chk(pointsOf({ activeMs: 600_000, acc: 100, even: true }).why === "timing", "evenly timed keys earn nothing");
  chk(pointsOf({ activeMs: 500, acc: 100 }).why === "short", "under a second of typing earns nothing");
  chk(breakdownText(pointsOf({ activeMs: 27_400, acc: 99 })) === "+27 time typing, −1 accuracy at 99%", "the breakdown in plain words", breakdownText(pointsOf({ activeMs: 27_400, acc: 99 })));
  chk(breakdownText(pointsOf({ activeMs: 40_000, acc: 100 })) === "+40 time typing", "a run at 100% names the time alone");
  chk(breakdownText(under) === "No service points: accuracy 84% is under 85%.", "a run under the floor says why", breakdownText(under));
  chk(pointsText(1) === "1 service point" && pointsText(3600) === "3,600 service points", "the unit, one and many");

  /* Active time. */
  chk(GAP_CAP_MS === 1000, "a gap between keys counts one second at most");
  const log = [["a", 0], ["b", 200], ["c", 5000], [P, 700], ["d", 9000], ["e", 300], [END, 4000]];
  chk(activeMsOfLog(log) === 200 + 1000 + 300, "from a keystroke log: the first key counts nothing, a long gap one second, a pause and the end nothing", String(activeMsOfLog(log)));
  chk(readLog(log.slice(0, 3)).ms + readLog(log, 3).ms === activeMsOfLog(log), "read in two pieces, the sum is the whole");
  const c = activeClock();
  c.key(0); c.key(300); c.pause(); c.key(60_000); c.key(60_400);
  chk(c.ms === 700, "a game's clock: a pause counts nothing", String(c.ms));
  chk(c.take() === 700 && c.take() === 0, "a clock gives each piece once");
  const robot = activeClock();
  for (let i = 0; i <= EVEN_KEYS; i++) robot.key(i * 120);
  chk(robot.even === true, `${EVEN_KEYS} keys 120 ms apart are a machine's`);
  const person = activeClock();
  let t = 0;
  for (let i = 0; i <= EVEN_KEYS * 3; i++) { t += 120 + ((i * 37) % 80) - 40; person.key(t); }
  chk(person.even === false, "a person's keys, spread by a third of their mean, are not");

  /* What the account service believes. */
  const at = new Date().toISOString();
  const ok = cleanPost({ ms: 60_000, acc: 98, keys: 300, even: false, at });
  chk(!!ok && postPoints(ok).points === 58, "the service works the points out again: a minute at 98% is 58");
  const fast = cleanPost({ ms: 60_000, acc: 100, keys: 60 * 30, even: false, at });
  chk(!!fast && fast.tooFast && postPoints(fast).points === 0, "the service: 30 keys a second is no person's typing, and earns nothing");
  chk(FLAG_WPM < 25 * 60 / 5 + 20, "the service's limit sits just over the site's flag", String(FLAG_WPM));
  chk(cleanPost({ ms: PIECE_MS + 11 * 60_000, acc: 100, keys: 100, at }) === null, "a post longer than a piece can be is refused");
  chk(cleanPost({ ms: 60_000, acc: 101, keys: 100, at }) === null && cleanPost({ ms: 500, acc: 100, keys: 1, at }) === null, "an accuracy over 100 or under a second is refused");
  chk(cleanPost({ ms: 60_000, acc: 100, keys: 100, at: new Date(Date.now() + 3600_000).toISOString() }) === null, "a run that ends in the future is refused");
}

/* ================================================================ B */
console.log("\n## B. The weeks");
{
  const sunday = Date.UTC(2026, 11, 13, 23, 59, 59, 999), monday = Date.UTC(2026, 11, 14);
  chk(weekOf(sunday) !== weekOf(monday) && weekStart(weekOf(monday)) === monday, "a week starts on Monday at 00:00 UTC", `${weekOf(sunday)} ${weekOf(monday)}`);
  chk(shiftWeek(weekOf(monday), -1) === weekOf(sunday), "last week is the week before");
  let bad = 0;
  for (const y of [2026, 2027, 2028, 2032]) for (let d = -3; d < 370; d++) {
    const ms = Date.UTC(y, 0, 1) + d * DAY + 12 * 3600_000;
    if (weekOf(ms) !== periodOf("week", ms)) bad++;
    if (weekStart(weekOf(ms)) > ms || weekStart(weekOf(ms)) + 7 * DAY <= ms) bad++;
  }
  chk(bad === 0, "every day of four years falls in the boards' own week (ranked.js), and inside it", String(bad));
  chk(shiftWeek("2026-W53", 1) === "2027-W01" && shiftWeek("2027-W01", -1) === "2026-W53", "the weeks run on across a year");
  chk(weekStart("2027-W53") === null && weekStart("nonsense") === null, "a week that does not exist is no week");
  chk(seasonOfWeek("2026-W40") === "2026-Q3" && seasonOfWeek("2026-W41") === "2026-Q4", "a week belongs to the season of its Monday");
  const now = Date.UTC(2026, 11, 9, 15);
  const p = {};
  addTo(p, pointsOf({ activeMs: 600_000, acc: 99 }), { activeMs: 600_000, nowMs: now - 7 * DAY });
  addTo(p, pointsOf({ activeMs: 120_000, acc: 100 }), { activeMs: 120_000, nowMs: now });
  addTo(p, pointsOf({ activeMs: 60_000, acc: 100 }), { activeMs: 60_000, run: false, nowMs: now });
  const tot = totalsOf(p, now);
  chk(tot.week.pts === 180 && tot.week.runs === 1 && tot.week.ms === 180_000, "this week: a run and a piece of a long run, the piece counted as no run", JSON.stringify(tot.week));
  chk(tot.last.pts === 599 && tot.all.pts === 779 && tot.all.ms === 780_000, "last week and all time", JSON.stringify([tot.last, tot.all]));
  chk(p.serviceLast && p.serviceLast.points === 120 && p.serviceLast.why === null, "the last run's breakdown is kept, and a piece leaves it be");
  chk(totalsOf(p, now + 14 * DAY).week.pts === 0, "a new week starts from nothing");
  /* The day (Today's board): the UTC date, and the next 00:00 UTC. */
  const late = Date.UTC(2026, 11, 13, 23, 59, 59, 999);
  chk(dayOf(late) === "2026-12-13" && dayOf(late + 1) === "2026-12-14", "a day is its UTC date and ends at 00:00 UTC", `${dayOf(late)} ${dayOf(late + 1)}`);
  chk(dayEnd("2026-12-13") === Date.UTC(2026, 11, 14) && dayEnd("2026-12-31") === Date.UTC(2027, 0, 1) && dayEnd("2028-02-28") === Date.UTC(2028, 1, 29), "a day ends at the next 00:00 UTC, across months, years and a leap day");
  chk(isDayKey("2026-12-13") && !isDayKey("2026-02-30") && !isDayKey("2026-W50") && !isDayKey("2026-Q4") && !isDayKey("all") && !isDayKey("") && dayEnd("2026-W50") === null, "a day key is a real date, and never a week, a season or all time");
  chk(!isWeekKey("2026-12-13") && !isWeekKey("2026-Q4") && !isDayKey(weekOf(now)) && !isDayKey(seasonOfWeek(weekOf(now))), "and a week's key is never a day's");
  chk(same(Object.keys(weeksOf({ service: { "2026-12-13": { pts: 5 }, [weekOf(now)]: { pts: 7 } } })), [weekOf(now)]), "the profile keeps weeks only: a day key in it is ignored");
  chk(same(SERVICE_WINDOWS, ["day", "week", "last", "all"]) && SERVICE_WINDOW_NAMES.day === "Today" && SERVICE_WINDOW_NAMES.week === "This week", "the board's windows: Today first, then this week, last week and all time");
  let dayBad = 0;
  for (let d = -400; d < 800; d++) { const ms = Date.UTC(2026, 0, 1) + d * DAY + 7 * 3600_000; const k = dayOf(ms); if (!isDayKey(k) || dayEnd(k) !== Date.parse(`${k}T00:00:00Z`) + DAY || dayEnd(k) <= ms || dayEnd(k) - ms > DAY) dayBad++; }
  chk(dayBad === 0, "every day of three years has a key, and ends within a day", String(dayBad));
}

/* ================================================================ C */
console.log("\n## C. The milestones");
{
  chk(MILESTONE_POINTS === 3600 && MILESTONE_COINS === 20 && WEEK_COIN_CAP === 100 && MILESTONES_A_WEEK === 5, "20 coins for every 3,600 points, up to 100 coins a week");
  chk(milestonesOf(3599) === 0 && milestonesOf(3600) === 1 && milestonesOf(17_999) === 4 && milestonesOf(18_000) === 5 && milestonesOf(1e9) === 5, "the milestones a week's points reach, five at most");
  chk(weekCoins(7200) === 40 && weekCoins(1e9) === WEEK_COIN_CAP, "a week's coins, never over the cap");
  chk(milestoneLine(3500, 3700) === "Service milestone: +20 coins" && milestoneLine(3700, 3800) === null, "the card's line, only when a run lands one");
  chk(milestoneLine(17_000, 40_000) === "Service milestone: +20 coins" && milestoneLine(18_000, 40_000) === null, "past the cap, no line");
  chk(same(nextMilestone(5400), { reached: 1, capped: false, next: 7200, left: 1800, pct: 50 }) && nextMilestone(18_000).capped, "the next milestone, and the week's coins all paid");
  chk(isServiceId("service:2026-W49:1", "2026-12-06") && !isServiceId("service:2026-W49:6", "2026-12-06") && !isServiceId("service:2027-W10:1", "2026-12-06"), "a milestone's id: a week begun, a number from 1 to 5");
  chk(serviceIdEnd("service:2026-W49:2") === "2026-12-06", "a milestone's week ends on its Sunday");

  const depot = await import("../src/assets/js/engine/depot.js");
  const now = new Date(Date.UTC(2026, 11, 9, 15));
  const wk = weekOf(now.getTime()), last = shiftWeek(wk, -1);
  const profile = { service: { [wk]: { pts: 7300, ms: 7_400_000, runs: 9 }, [last]: { pts: 50_000, ms: 51_000_000, runs: 40 }, junk: { pts: 99_999 } } };
  const ids = [...serviceIdsEarned(profile)].sort();
  chk(ids.length === 7 && ids.includes(`service:${wk}:2`) && !ids.includes(`service:${last}:6`), "a profile's weeks reach 2 and 5 milestones; a key that is no week reaches none", ids.join(" "));
  const l = depot.ledgerOf(profile, now);
  const svc = l.earned.filter((e) => e.kind === "service");
  chk(svc.length === 7 && svc.every((e) => e.coins === 20) && l.earnedTotal >= 140, "the coin ledger pays each once, 20 coins, from the profile alone (no account needed)", JSON.stringify(svc.slice(0, 2)));
  const before = depot.ledgerOf({ service: { [wk]: { pts: 3500, ms: 1, runs: 1 } } }, now);
  const after = depot.ledgerOf({ service: { [wk]: { pts: 3700, ms: 1, runs: 2 } } }, now);
  chk(after.earnedTotal - before.earnedTotal === 20 && depot.coinsEarned(before, after) === null, "a milestone adds 20 to the purse, with its own line on the card and not the coin line");
  chk(!JSON.stringify(depot.missionLog(profile, now)).includes("service:"), "the mission log leaves milestones out: they are no missions");
  const tp = await import("../src/assets/js/engine/trading-post.js");
  chk(tp.periodEnd(`service:${last}:1`) === serviceIdEnd(`service:${last}:1`), "Trades knows a milestone's week");

  /* Sync adds a week up across devices. */
  const { ADDITIVE, addMaps } = await import("../src/assets/js/sync/merge.js");
  const merged = addMaps({ [wk]: { pts: 2000, ms: 2_000_000, runs: 3 } }, { [wk]: { pts: 1700, ms: 1_700_000, runs: 2 }, bad: { pts: 5 } }, ADDITIVE.service);
  chk(merged[wk] && merged[wk].pts === 3700 && merged[wk].runs === 5 && !merged.bad, "sync adds a week typed on two devices, so its milestone is reached", JSON.stringify(merged));
}

/* ================================================================ D */
console.log("\n## D. One measure of time typing: site totals");
{
  const st = await import("../src/assets/js/engine/site-totals.js");
  const piece = st.makeRecord({ outcome: "piece", mode: "time", lang: "english", layout: "qwerty", chars: 9000, keys: 9400, seconds: 1900, active: 1800, wpm: 60, acc: 98 });
  chk(same(st.recordRows(piece), [["chars", 9000], ["keys", 9400], ["secs", 1900], ["typed", 1800]]), "a piece of a long run counts its characters, keys, seconds and active seconds, and no run", JSON.stringify(st.recordRows(piece)));
  chk(piece && piece.w === undefined && piece.a === undefined, "a piece carries no speed and no accuracy");
  chk(same(st.recordRows(st.makeRecord({ outcome: "time", active: 95.4 })), [["typed", 95]]), "a run left with the page counts its active seconds only");
  chk(same(st.recordRows(st.makeRecord({ outcome: "restart", active: 12 })), [["run:restart", 1], ["typed", 12]]) && same(st.recordRows({ o: "restart" }), [["run:restart", 1]]), "a restart counts its active seconds, and an older page's restart still counts");
  chk(st.recordRows({ o: "time", ta: 99_999 }) === null && st.recordRows({ o: "time", ta: 10, x: 1 }) === null, "a time record too long, or with more in it, is refused");
  const done = st.recordRows(st.makeRecord({ outcome: "done", mode: "time", lang: "english", layout: "qwerty", chars: 300, keys: 310, seconds: 60, active: 52, wpm: 60, acc: 98 }));
  chk(done && done.some(([k, n]) => k === "typed" && n === 52) && done.some(([k, n]) => k === "secs" && n === 60), "a finished run counts its seconds and its active seconds", JSON.stringify(done));
  const old = st.recordRows({ o: "done", m: "time", l: "english", k: "qwerty", c: 300, x: 310, s: 60, w: "60", a: "98" });
  chk(old && old.some(([k, n]) => k === "typed" && n === 60), "a finished run from an older page counts its seconds as typed");
  chk(typeof st.sendTypedTime === "function" && st.TIME_RECORD_SECS <= 2400, "games, races and the dispatcher send time in records of half an hour at most");
  const rows = [
    { day: "2026-12-01", k: "secs", n: 500 },
    { day: "2026-12-02", k: "secs", n: 900 }, { day: "2026-12-02", k: "typed", n: 700 },
  ];
  const sum = st.summarize(rows, "2026-12-03");
  chk(sum.all.typed === 1200 && sum.all.secs === 1400, "Time typed on /totals/: the typed counter, and a day's seconds before it was counted", JSON.stringify(sum.all));
}

/* ================================================================ H */
console.log("\n## H. Loose ends of release 311: a race left, the dispatcher's time in Stats");
{
  const rep = await import("../src/assets/js/service-report.js");
  const { recomputeStreak, ADDITIVE, addMaps } = await import("../src/assets/js/sync/merge.js");
  /* The dispatcher's typing time goes to Stats' totals in the three
     places a run's save puts it, and counts no run and no streak day. */
  const at = new Date(2026, 11, 6, 14, 30);
  const prof = { sessions: [], daily: { "2026-12-05": { sessions: 2, timeMs: 60_000, chars: 100 } } };
  rep.addTypedTime(prof, 5400, at);
  rep.addTypedTime(prof, 2600, at);
  const dayKey = Object.keys(prof.daily).find((k) => k !== "2026-12-05");
  chk(prof.lifetime.totalMs === 8000 && prof.daily[dayKey].timeMs === 8000 && Object.values(prof.hourly)[0].timeMs === 8000, "time typed in a call goes to lifetime, today's day and this hour, added up", JSON.stringify([prof.lifetime, prof.daily[dayKey]]));
  chk(prof.daily[dayKey].sessions === 0 && prof.lifetime.sessions === 0 && Object.keys(prof.hourly)[0].endsWith("T" + String(new Date().getHours()).padStart(2, "0")) === (new Date().getHours() === at.getHours()), "a call is no run: no run counted");
  chk(recomputeStreak(prof.daily).lastDay === "2026-12-05", "and no streak day: a day's streak is read from its runs");
  const before = JSON.stringify(prof);
  rep.addTypedTime(prof, 0); rep.addTypedTime(prof, NaN); rep.addTypedTime(prof, -50); rep.addTypedTime(null, 1000);
  chk(JSON.stringify(prof) === before, "no time, no number and no profile change nothing");
  const two = addMaps({ [dayKey]: { sessions: 0, timeMs: 8000, chars: 0 } }, { [dayKey]: { sessions: 1, timeMs: 3000, chars: 50 } }, ADDITIVE.daily);
  chk(two[dayKey] && two[dayKey].timeMs === 11_000 && two[dayKey].sessions === 1, "sync adds today's time across devices as before (release 248): a call here, a run there", JSON.stringify(two[dayKey]));

  /* The pages keep the one-count rule in their code. */
  const ghost = read("src/assets/js/share/ghost.js"), disp = read("src/assets/js/pages/dispatcher.js"), report = read("src/assets/js/service-report.js");
  chk(/stats && b\.why !== "timing"\) addTypedTime\(p, ms\)/.test(report) && /run: true, stats: true \}\)/.test(disp), "the dispatcher sends its time to Stats through Service's one save, never timing no person could make");
  chk(/start\(\) \{[^}]*?this\._reportLeft\(\);\s*this\._teardownRun\(\)/s.test(ghost) && /leave\(\) \{\s*this\._reportLeft\(\);/.test(ghost) && /destroy\(\) \{[^}]*?this\._reportLeft\(\)/s.test(ghost) && /addEventListener\("pagehide", this\._hide\)/.test(ghost), "a shared race reports when begun again, left, destroyed and left with the page");
  chk(/e\._svcDone/.test(ghost) && /this\.engine\._svcDone = true/.test(ghost) && /res\._serviceLine = got\.line/.test(ghost) && /id="tt-service"/.test(ghost), "once for an engine, and the card has the line from the one report");
}


/* ================================================================ I */
{
  console.log("\n## I. Service where people look (release 323)");
  const read = (f) => readFileSync(join(ROOT, f), "utf8");
  const run = (o) => ({ ...pointsOf(o) });
  chk(serviceText(run({ activeMs: 121_000, acc: 99.6 }), 1840) === "+120 service points, 1,840 this week", "a run's line: its points and the week's", serviceText(run({ activeMs: 121_000, acc: 99.6 }), 1840));
  chk(serviceText(run({ activeMs: 1000, acc: 100 }), 1) === "+1 service point, 1 this week", "one point is singular");
  chk(serviceText(run({ activeMs: 60_000, acc: 80 }), 1840) === breakdownText(run({ activeMs: 60_000, acc: 80 })) && serviceText(run({ activeMs: 60_000, acc: 80 }), 1840) === "No service points: accuracy 80% is under 85%.", "a run that earned none says why, in Stats' words");
  chk(serviceText(run({ activeMs: 400, acc: 100 }), 5) === "No service points: under a second of typing." && serviceText(run({ activeMs: 60_000, acc: 100, even: true }), 5).startsWith("No service points: the timing"), "too short and timing no person could produce say why");
  chk(serviceText(run({ activeMs: 5000, acc: 90 }), 4000) === "No service points this run, 4,000 this week", "points taken off to nothing say so");
  chk(serviceText(null, 5) === null, "no run, no line");
  chk(weekLine(1840) === "1,840 service points this week" && headLine(1840, 52300) === "1,840 service points this week, 52,300 all time", "the You page's line");
  chk(sentences("+120 service points, 1,840 this week", "Service milestone: +20 coins") === "+120 service points, 1,840 this week. Service milestone: +20 coins." && sentences("No service points: under a second of typing.", null) === "No service points: under a second of typing.", "one paragraph runs the lines as sentences, each with one period");
  /* The report hands each page the same text. */
  chk(/text: counted \? serviceText\(b, after\) : null/.test(read("src/assets/js/service-report.js")), "reportService answers the line from the profile it just changed, and none when nothing was counted");
  /* Release 346: the card's Service row is a tally (fx/tallies.js), all
     time and this week from the profile the report just changed, and the
     run's gain. */
  chk(/_serviceText = failed \? null : got\.text/.test(read("src/assets/js/pages/practice-boot.js")) && /_serviceAll = failed \? null : got\.all/.test(read("src/assets/js/pages/practice-boot.js")) && /id: "results-service-row"/.test(read("src/assets/js/fx/tallies.js")) && /week: counted \? after : null, all: counted \? all : null/.test(read("src/assets/js/service-report.js")), "the results card has the points tally, all time, this week and the run's gain, in Details, drawn with the card");
  chk(/sentences\(service\.text, service\.line\)/.test(read("src/assets/js/games/shell.js")), "a game's last screen says it");
  chk(/res\._serviceText = got\.text/.test(read("src/assets/js/share/ghost.js")) && /id="tt-service-points"/.test(read("src/assets/js/share/ghost.js")), "a race says it");
  chk(/sentences\(svc\.text, svc\.line\)/.test(read("src/assets/js/pages/dispatcher.js")) && /id="dispatcher-service"/.test(read("src/dispatcher.njk")), "a dispatcher call says it");
  chk(/headLine\(t\.week\.pts, t\.all\.pts\)/.test(read("src/assets/js/pages/you-head.js")) && /href="\/you\/service\/" data-you-service/.test(read("src/_includes/partials/you/header.njk")) && /depotArt\.logbook/.test(read("src/_includes/partials/you/header.njk")), "the You page's head links this week's and all time's to the Service book, with the logbook mark");
  chk(/weekLine\(t\.week\.pts\)/.test(read("src/assets/js/picture-menu-card.js")) && /data-pm-service/.test(read("src/_includes/partials/nav/picture-menu.njk")) && /depotArt\.logbook/.test(read("src/_includes/partials/nav/picture-menu.njk")), "your picture's menu has this week's points, with the logbook mark");
  chk(/paintStanding\(data, s, sh, label\)/.test(read("src/assets/js/pages/u-boot.js")) && /const v = sh\.service && data\.service && typeof data\.service === "object" \? data\.service : null;[\s\S]{0,200}\n  tile\("u-perf-service", week == null \|\| !all \? null/.test(read("src/assets/js/pages/u-boot.js")) && /data-pub-part="service"/.test(read("src/you-page.njk")) && /Show my service points/.test(read("src/privacy.md")), "the public page paints them, with a switch the privacy page names");
  chk(/<meta name="generator" content="Eleventy">/.test(read("src/_includes/layouts/base.njk")), "every page's head says Eleventy generated it");
}

/* ================================================================ E */
const built = existsSync(join(SITE, "index.html"));
const apiOf = (html) => {
  const tag = (html.match(/<meta\b[^>]*\bname=["']?gt-api["']?[^>]*>/i) || [])[0];
  if (!tag) return null;
  const m = tag.match(/\bcontent=(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
  const v = m && (m[1] ?? m[2] ?? m[3]);
  return v ? v.replace(/\/$/, "") : null;
};
let API = null;
if (!built) {
  console.log(`\n(no ${SITE}: the build checks E and the browser checks are skipped)`);
} else {
  const site = (p) => (existsSync(join(SITE, p)) ? readFileSync(join(SITE, p), "utf8") : "");
  API = apiOf(site("index.html"));
  console.log(`\n## E. The build, with accounts ${API ? "on" : "off"}`);
  const text = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<[^>]+>/g, " ").replace(/&#39;|&rsquo;|&#8217;/g, "'").replace(/&amp;/g, "&").replace(/\s+/g, " ");
  const guide = site(GUIDE_ALL_FILE), stats = site("stats/index.html"), privacy = site("privacy/index.html"), changes = site("changelog/index.html");
  chk(/id="?service"?/.test(stats) && /id="?service-tiles"?/.test(stats) && /data-svc="?week"?/.test(stats), "Stats has its Service section");
  chk(/<h2[^>]*id="?service"?/.test(guide) && text(guide).includes("One point for each second you type."), "the guide has its Service section");
  chk(text(guide).includes(`Every ${MILESTONE_POINTS.toLocaleString("en-US")} service points in a week`) && text(guide).includes(`up to ${WEEK_COIN_CAP} coins a week`), "the guide's numbers are the engine's");
  chk(text(changes).includes("Service, the effort board"), "What's new has the release");
  /* The minifier may write the tag's attributes in any order, unquoted. */
  const gens = (h) => (h.match(/<meta\b[^>]*\bname=["']?generator["']?[^>]*>/gi) || []).filter((t) => /content=["']?Eleventy["']?[\s>]/i.test(t)).length;
  chk(gens(site("index.html")) === 1 && gens(stats) === 1 && gens(privacy) === 1, "each page's head has the generator tag exactly once");
  chk(text(guide).includes("+120 service points, 1,840 this week") && text(guide).replace(/[\u2019]/g, "'").includes("Your You page shows this week's points and all time's"), "the guide says where the line shows");
  if (!API) {
    chk(!existsSync(join(SITE, "leaderboards", "service", "index.html")), "no Service board page");
    chk(!/leaderboards\/service/.test(guide + stats + changes), "nothing links to a board this build does not have");
    chk(!text(changes).includes("The Service board") && !text(privacy).includes("Service."), "What's new and the privacy page say nothing of the board");
  } else {
    const board = site("leaderboards/service/index.html");
    chk(!!board, "the Service board page is built");
    const t = text(board);
    chk(t.includes(`No points for a run under ${ACC_FLOOR}% accuracy.`) && t.includes(`Every ${MILESTONE_POINTS.toLocaleString("en-US")} service points in a week earn ${MILESTONE_COINS} GuerillaCoin, up to ${WEEK_COIN_CAP} a week.`), "its rules carry the engine's numbers");
    chk(/<table[^>]*id="?svc-table"?/.test(board) && /<th\b[^>]*\bscope="?col"?[^>]*>(?:<span\b[\s\S]*?<\/span>)?Service points</.test(board), "the board is a true table");
    chk(/<caption[^>]*id="?svc-caption"?/.test(board), "with a caption the page fills in");
    chk(/aria-pressed="?true"?[^>]*>This week</.test(board) || /data-win="?week"?[^>]*aria-pressed="?true"?/.test(board), "it opens on this week");
    const wins = [...board.matchAll(/<button\b[^>]*\bdata-win="?(\w+)"?[^>]*>([^<]*)</g)].map((m) => `${m[1]}:${m[2]}`);
    chk(same(wins, ["day:Today", "week:This week", "last:Last week", "all:All time"]), "its period control has four buttons, Today first", JSON.stringify(wins));
    chk(t.includes("How points are counted") && t.includes("Weeks start on Monday at 00:00 UTC, and days at 00:00 UTC."), "its rules say how points are counted, and when a day starts");
    chk(t.includes("Points for time spent typing with care, from any kind of typing. It measures effort, not skill, so it is apart from your rank and level."), "it says in a line what the board measures");
    chk(/<h2[^>]*id="?svc-mine-h"?[^>]*>Your last run</.test(board) && /id="?svc-last"?/.test(board) && /id="?svc-place"?/.test(board) && /data-svc-next/.test(board), "its card is Your last run, with the breakdown, the place and the next milestone");
    chk(/href="?\/leaderboards\/service\/"?/.test(guide), "the guide links to the board");
    chk(text(privacy).includes("Service. Your service points are counted in your browser") && text(privacy).includes("while that switch is off, the Service board leaves you out"), "the privacy page says what is kept and how to stay off the board");
    chk(/name: "Service", href: "\/leaderboards\/service\/"/.test(read("src/assets/js/lb/picker.js")), "the leaderboards page's first choice opens Service");
    chk(text(changes).includes("The Service board"), "What's new names the board in this build");
  }
}

/* ================================================================ browser */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
if (B && built) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  if (SHOTS) mkdirSync(SHOTS, { recursive: true });
  const now = Date.now();
  const wk = weekOf(now), last = shiftWeek(wk, -1);
  const seed = { [wk]: { pts: 5400, ms: 5_600_000, runs: 14 }, [last]: { pts: 3650, ms: 3_700_000, runs: 9 } };
  const seedLast = { at: new Date(now - 60_000).toISOString(), points: 26, time: 27, off: 1, acc: 99, why: null };
  /* Nothing cut off: no text clipped by its box, no ellipsis. */
  const cut = (p, sel) => p.evaluate((sel) => {
    const out = [];
    for (const el of document.querySelectorAll(`${sel} *`)) {
      /* Text kept only for a screen reader and a tooltip (.visually-hidden, the declutter of December 9, 2026) is clipped to a pixel on purpose; no one reads it on the page. */
      if (!el.childElementCount && el.textContent.trim() && el.getClientRects().length && !el.closest(".visually-hidden")) {
        const cs = getComputedStyle(el);
        if (cs.textOverflow === "ellipsis" && el.scrollWidth > el.clientWidth + 1) out.push(el.textContent.trim().slice(0, 40));
        if ((cs.overflowX === "hidden" || cs.overflowX === "clip") && el.scrollWidth > el.clientWidth + 1) out.push(el.textContent.trim().slice(0, 40));
      }
    }
    return out;
  }, sel);
  async function withProfile(ctx, path) {
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`${path}: ${String(e).slice(0, 200)}`));
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async ({ seed, seedLast }) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.service = seed; pr.serviceLast = seedLast; return pr; });
    }, { seed, seedLast });
    await p.goto(B + path, { waitUntil: "load" });
    return p;
  }

  console.log(`\n## F. Stats' Service section, accounts ${API ? "on" : "off"}`);
  for (const width of [390, 1440]) {
    const ctx = await browser.newContext({ viewport: { width, height: 900 }, serviceWorkers: "block", deviceScaleFactor: SHOTS ? 2 : 1 });
    const p = await withProfile(ctx, "/stats/#progress");
    await p.waitForFunction(() => { const e = document.querySelector('[data-svc="week"]'); return e && e.textContent !== "0 service points"; }, null, { timeout: 15000 }).catch(() => {});
    const s = await p.evaluate(() => {
      const v = (k) => (document.querySelector(`[data-svc="${k}"]`) || {}).textContent || "";
      const next = document.getElementById("service-next");
      return {
        week: v("week"), weekSub: v("weekSub"), last: v("last"), all: v("all"), allSub: v("allSub"), run: v("run"), runSub: v("runSub"),
        next: (next && next.querySelector("[data-svc-next]") || {}).textContent || "", share: next ? next.style.getPropertyValue("--goal-share") : "",
        wide: document.documentElement.scrollWidth - innerWidth,
      };
    });
    if (width === 390) {
      chk(s.week === "5,400 service points" && s.weekSub === "1 h 33 min typed", "this week, and its time typed", JSON.stringify([s.week, s.weekSub]));
      chk(s.last === "3,650 service points" && s.all === "9,050 service points" && s.allSub === "2 h 35 min typed", "last week and all time", JSON.stringify([s.last, s.all, s.allSub]));
      chk(s.run === "+26" && s.runSub === "+27 time typing, −1 accuracy at 99%", "your last run in plain words", JSON.stringify([s.run, s.runSub]));
      chk(s.next === "1,800 points to +20 coins." && s.share === "0.5", "the next milestone and its bar", JSON.stringify([s.next, s.share]));
    }
    chk(s.wide <= 0, `no sideways scroll at ${width} px`, String(s.wide));
    const c = await cut(p, "#service-points");
    chk(!c.length, `nothing cut off at ${width} px`, c.join(" | "));
    if (SHOTS) {
      await p.locator("#service-points").scrollIntoViewIfNeeded().catch(() => {});
      await sleep(300);
      await p.locator("#service-points").screenshot({ path: join(SHOTS, `stats-service-${API ? "on" : "off"}-${width}.png`) }).catch((e) => console.log("  (shot failed)", String(e).slice(0, 120)));
    }
    await ctx.close();
  }

  /* The You page and your picture's menu (release 323): this week's
     points, and all time's, from the profile, in both builds. */
  console.log(`\n## I2. The You page's head and your picture's menu, accounts ${API ? "on" : "off"}`);
  {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, serviceWorkers: "block" });
    const p = await withProfile(ctx, "/menu/you/");
    await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.lifetime = { ...(pr.lifetime || {}), sessions: 5 }; return pr; }); });
    await p.waitForFunction(() => /5,400 service points this week/.test((document.querySelector("[data-you-service]") || {}).getAttribute("aria-label") || ""), null, { timeout: 15000 }).catch(() => {});
    const h = await p.evaluate(() => {
      /* A profile this bare has no head (no level, streak or picture); open it to measure the line. */
      const head = document.querySelector("[data-you-head]");
      head.hidden = false;
      const a = document.querySelector("[data-you-service]"), r = a.getBoundingClientRect();
      return { text: a.getAttribute("aria-label"), visible: a.textContent.trim(), mark: !!a.querySelector("svg.logbook"), href: a.getAttribute("href"), shown: r.width > 0 && r.height >= 24, hasRuns: head.hasAttribute("data-runs"), wide: document.documentElement.scrollWidth - innerWidth };
    });
    chk(h.text === "5,400 service points this week, 9,050 all time" && h.visible === "5,400" && h.mark && h.href === "/you/service/", "the You page's head shows the logbook and this week's number, names this week's points and all time's, and links to the Service book", JSON.stringify(h));
    chk(h.hasRuns ? h.shown : true, "and it is drawn with the head's numbers", JSON.stringify(h));
    chk(h.wide <= 0, "with no sideways scroll", String(h.wide));
    /* In both builds since release 367: your picture's menu shows its
       card without accounts too (plans/menu-overhaul.md). */
    {
      const m = await p.evaluate(async () => {
        const mod = await import("/assets/js/picture-menu-card.js");
        mod.paintCard();
        const el = document.querySelector("[data-pm-service]");
        return { text: el.getAttribute("aria-label"), visible: el.textContent.trim(), mark: !!el.querySelector("svg.logbook"), tip: el.getAttribute("data-tip"), hidden: el.closest("[data-pm-service-row]").hidden, href: el.getAttribute("href") };
      });
      chk(m.text === "5,400 service points this week" && m.visible === "5,400" && m.mark && /service points this week/i.test(m.tip) && !m.hidden && m.href === "/you/service/", "your picture's menu shows the logbook and this week's number, says the words in its name and its tooltip, and opens the Service book", JSON.stringify(m));
      await p.evaluate(async () => { const m = await import("/assets/js/profiles.js"); m.updateActive((pr) => { pr.service = {}; pr.serviceLast = null; return pr; }); const mod = await import("/assets/js/picture-menu-card.js"); mod.paintCard(); });
      chk(await p.evaluate(() => document.querySelector("[data-pm-service-row]").hidden), "and says nothing before there are any");
    }
    await ctx.close();
  }

  if (API) {
    console.log("\n## G. The Service board, against a stand-in service");
    const cors = { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true", "access-control-allow-headers": "Content-Type", "access-control-allow-methods": "GET,POST,PUT,DELETE" };
    const HANDLES = ["BraveFinch", "CalmHeron", "SwiftWren", "KeenLynx", "BoldMarten", "QuietOtter", "GentleMoth", "BrightEel"];
    const ENTRIES = HANDLES.map((handle, i) => ({ rank: i + 1, handle, points: 30_000 - i * 3_100, ms: (30_000 - i * 3_000) * 1000 + 37_000, public: false, pic: null }));
    const NOW_ISO = new Date(now).toISOString();
    const dayEndMs = dayEnd(dayOf(now)), weekEndMs = weekStart(wk) + 7 * DAY;
    const DAY_ENTRIES = ENTRIES.slice(0, 3);
    async function open({ width = 390, mode = "ok", path = "/leaderboards/service/", colorScheme = "light" } = {}) {
      const ctx = await browser.newContext({ viewport: { width, height: width < 768 ? 844 : 900 }, serviceWorkers: "block", deviceScaleFactor: SHOTS ? 2 : 1, colorScheme });
      const asked = [];
      await ctx.route(`${API}/**`, async (r) => {
        const req = r.request();
        if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
        const u = new URL(req.url());
        const ok = (body) => r.fulfill({ status: 200, contentType: "application/json", headers: cors, body: JSON.stringify(body) });
        if (u.pathname === "/auth/me") return r.fulfill({ status: 401, contentType: "application/json", headers: cors, body: '{"error":"unauthenticated"}' });
        asked.push({ path: u.pathname + u.search, cookie: (await req.allHeaders()).cookie || "" });
        if (u.pathname === "/service") {
          if (mode === "old") return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
          const win = u.searchParams.get("window");
          /* A service from before Today: it answers 400 for the day. */
          if (mode === "nodays" && win === "day") return r.fulfill({ status: 400, contentType: "application/json", headers: cors, body: '{"error":"bad_window","message":"Service shows this week, last week or all time."}' });
          const body = { board: "service", window: win, period: win === "all" ? "all" : win === "last" ? last : win === "day" ? dayOf(now) : wk, entries: win === "last" ? [] : win === "day" ? DAY_ENTRIES : ENTRIES, total: win === "last" ? 0 : win === "day" ? DAY_ENTRIES.length : ENTRIES.length, now: NOW_ISO, version: 1 };
          if (win === "day") body.resetsAt = new Date(dayEndMs).toISOString();
          if (win === "week") body.resetsAt = new Date(weekEndMs).toISOString();
          /* A signed-in answer for the day, with your row and your day. */
          if (mode === "mine" && win === "day") { body.me = { rank: 3, points: 640, ms: 700_000 }; body.mine = { points: 640, ms: 700_000, runs: 4, milestones: null }; body.total = 41; }
          return ok(body);
        }
        return r.fulfill({ status: 404, contentType: "application/json", headers: cors, body: '{"error":"not_found"}' });
      });
      const p = await withProfile(ctx, path);
      return { ctx, p, asked };
    }
    const state = (p) => p.evaluate(() => {
      const $ = (id) => document.getElementById(id);
      return {
        big: $("svc-big").textContent, place: $("svc-place").textContent,
        last: [...$("svc-last").querySelectorAll("dt, dd")].map((e) => e.textContent.trim()).join(" ") || $("svc-last").textContent.trim(),
        caption: $("svc-caption").textContent.trim(), captionVisible: $("svc-caption").getClientRects().length > 0, captionAlign: getComputedStyle($("svc-caption")).textAlign,
        headingHidden: !!$("svc-heading").closest(".visually-hidden") || $("svc-heading").classList.contains("visually-hidden"),
        windows: [...document.querySelectorAll("#svc-win [data-win]")].map((b) => b.dataset.win + ":" + b.textContent.trim()).join(","),
        next: $("svc-next").querySelector("[data-svc-next]").textContent, heading: $("svc-heading").textContent,
        status: $("svc-status").hidden ? "" : $("svc-status").textContent, board: !$("svc-board").hidden,
        rows: [...document.querySelectorAll("#svc-rows tr")].map((tr) => [...tr.querySelectorAll("td")].map((td) => td.textContent.replace(/\s+/g, " ").trim()).join(" | ")),
        tableName: ($("svc-table").querySelector("caption") || {}).id, boardLabel: $("svc-board").getAttribute("aria-labelledby"),
        empty: $("svc-empty").hidden ? "" : $("svc-empty").textContent,
        pressed: [...document.querySelectorAll("#svc-win [aria-pressed=true]")].map((b) => b.dataset.win).join(","),
        wide: document.documentElement.scrollWidth - innerWidth, search: location.search,
      };
    });
    const wait = (p, f) => p.waitForFunction(f, null, { timeout: 5000 }).catch(() => {});
    const geo = (p) => p.evaluate(() => {
      const r = (sel) => { const e = document.querySelector(sel); const b = e.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, r: b.right, b: b.bottom }; };
      return { head: r(".svc__head"), mine: r("#svc-mine"), board: r("#svc-board"), rules: r(".svc__rulescard") };
    });
    for (const width of [390, 1440]) {
      const { ctx, p, asked } = await open({ width });
      await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
      await sleep(200);
      const s = await state(p);
      if (width === 390) {
        chk(s.big === "+26" && s.last === "time typing +27 accuracy, 99% \u22121" && s.next.startsWith("1,800 points to +20 coins"), "your card from the profile, signed out too: the last run's points, and its two rows", JSON.stringify([s.big, s.last, s.next]));
        chk(s.place === "This week: 5,400 service points. Signed in, your points go on the board too.", "signed out, the week's points, and one line says what an account adds", s.place);
        chk(s.board && s.heading === "This week" && s.headingHidden && s.boardLabel === "svc-heading" && s.pressed === "week", "the board opens on this week, its heading kept for a screen reader", JSON.stringify([s.heading, s.headingHidden, s.pressed]));
        chk(s.windows === "day:Today,week:This week,last:Last week,all:All time", "four periods, Today first", s.windows);
        chk(s.caption === `This week \u00b7 resets Monday 00:00 UTC, in ${leftShort(weekEndMs - now)} \u00b7 8 typists`, "the caption names the window, when it resets, and the typists", s.caption);
        chk(s.captionVisible && s.captionAlign === "left" && s.tableName === "svc-caption", "and it is seen, left aligned, the table's own caption", JSON.stringify([s.captionVisible, s.captionAlign]));
        chk(s.rows.length === 8 && /^1st \| .*BraveFinch.* \| 30,000 \| 8 h 20 min$/.test(s.rows[0]), "a row: the place, the handle, the points and the time typed", s.rows[0]);
        chk(asked.length === 1 && asked[0].path === "/service?window=week" && !asked[0].cookie, "one request, with no cookie", JSON.stringify(asked));
        const one = await p.evaluate(() => [...document.querySelectorAll("#svc-win .seg__opt")].map((b) => {
          const rg = document.createRange(); rg.selectNodeContents(b);
          return { t: b.textContent.trim(), lines: rg.getClientRects().length, fits: b.scrollWidth <= b.clientWidth + 1, over: document.getElementById("svc-win").scrollWidth - document.getElementById("svc-win").clientWidth };
        }));
        chk(one.length === 4 && one.every((o) => o.lines === 1 && o.fits && o.over <= 0), "each of the four period labels is on one line at 390 px, none cut off", JSON.stringify(one));
        const g = await geo(p);
        chk(g.head.y < g.mine.y && g.mine.y < g.board.y && g.board.y < g.rules.y, "one column: the period, your card, the board, the rules, in that order", JSON.stringify([g.head.y, g.mine.y, g.board.y, g.rules.y]));
        asked.length = 0;
        await p.click('#svc-win [data-win="day"]');
        await wait(p, () => document.getElementById("svc-caption").textContent.startsWith("Today"));
        await sleep(200);
        const d = await state(p);
        chk(asked.length === 1 && asked[0].path === "/service?window=day" && !asked[0].cookie && d.search === "?window=day" && d.pressed === "day", "Today asks for the day, and the address says so", JSON.stringify([asked, d.search]));
        chk(d.caption === `Today \u00b7 resets 00:00 UTC, in ${leftShort(dayEndMs - now)} \u00b7 3 typists` && d.heading === "Today" && d.rows.length === 3, "its caption says when the day resets, and its rows are the day's", JSON.stringify([d.caption, d.rows.length]));
        chk(d.place === "This week: 5,400 service points. Signed in, your points go on the board too.", "signed out, the card says nothing of the day", d.place);
        asked.length = 0;
        await p.click('#svc-win [data-win="last"]');
        await wait(p, () => document.getElementById("svc-caption").textContent.startsWith("Last week"));
        await sleep(200);
        const l = await state(p);
        chk(asked.length === 1 && asked[0].path === "/service?window=last" && l.search === "?window=last" && l.pressed === "last", "Last week asks for it, and the address says so", JSON.stringify([asked, l.search]));
        chk(l.rows.length === 0 && l.empty === "Nobody was on last week's board." && l.caption === "Last week", "an empty week says so, and its caption is its name", JSON.stringify([l.empty, l.caption]));
        await p.click('#svc-win [data-win="all"]');
        await wait(p, () => document.getElementById("svc-caption").textContent.startsWith("All time") && document.querySelectorAll("#svc-rows tr").length > 0);
        const a = await state(p);
        chk(a.rows.length === 8 && a.search === "?window=all" && a.caption === "All time \u00b7 8 typists" && a.heading === "All time", "All time asks for it, and the address says so", JSON.stringify([a.rows.length, a.search, a.caption]));
        await p.click('#svc-win [data-win="week"]');
        await wait(p, () => document.getElementById("svc-caption").textContent.startsWith("This week"));
        chk((await state(p)).search === "", "This week is the default: no parameter in the address");
        await p.goto(`${B}/leaderboards/service/?window=day`, { waitUntil: "load" });
        await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
        chk((await state(p)).pressed === "day", "an address with ?window=day opens on Today");
      } else {
        const g = await geo(p);
        chk(g.mine.x > g.board.r && g.rules.x > g.board.r && Math.abs(g.mine.w - 380) <= 2 && Math.abs(g.rules.w - 380) <= 2 && g.mine.y < g.rules.y, "two columns at 1440 px: the board on the left, your card and the rules on the right, 380 px wide", JSON.stringify(g));
      }
      chk(s.wide <= 0, `no sideways scroll at ${width} px`, String(s.wide));
      const c = await cut(p, "#svc");
      chk(!c.length, `nothing cut off at ${width} px`, c.join(" | "));
      if (SHOTS) {
        await p.goto(`${B}/leaderboards/service/`, { waitUntil: "load" });
        await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
        await sleep(400);
        await p.screenshot({ path: join(SHOTS, `service-board-${width}.png`), fullPage: true });
      }
      await ctx.close();
    }
    {
      /* A signed-in answer for the day: your row marked, and your day in the card. */
      const { ctx, p } = await open({ mode: "mine", path: "/leaderboards/service/?window=day" });
      await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
      await sleep(200);
      const s = await state(p);
      chk(s.place.startsWith("Today: 640 service points, 3rd of 41. This week: 5,400 service points."), "with your day from the service, the card's first sentence is Today's", s.place);
      const me = await p.evaluate(() => { const tr = document.querySelector("#svc-rows tr.is-me"); const who = tr && tr.querySelector("td.lb__who").cloneNode(true); if (who) who.querySelectorAll(".svc__sub").forEach((x) => x.remove()); /* the time typed, under the name on a phone */ return tr ? { n: document.querySelectorAll("#svc-rows tr.is-me").length, cur: tr.getAttribute("aria-current"), who: who.textContent.trim(), you: !!tr.querySelector(".lb__who .lb__you") } : null; });
      chk(me && me.n === 1 && me.cur === "true" && me.you && /\(you\)$/.test(me.who) && me.who.startsWith("SwiftWren"), "your row is marked: is-me, aria-current, and (you) after your name", JSON.stringify(me));
      await ctx.close();
    }
    {
      /* The card is the text color, so it turns with the theme: dark on
         the light page, light on the dark one, and its quieter text reads
         (4.5 to 1). The page picks its theme from the system as it loads
         (layouts/base.njk) and does not follow a later change unless
         Follow my system is on, so the scheme is set before the page
         opens, not after. */
      for (const scheme of ["light", "dark"]) {
        const { ctx, p } = await open({ width: 1440, colorScheme: scheme });
        chk(await p.evaluate(() => document.documentElement.dataset.theme) === scheme, `the page opens in the ${scheme} theme`, "");
        await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
        const k = await p.evaluate(() => {
          const px = (c) => { const cv = document.createElement("canvas"); cv.width = cv.height = 1; const x = cv.getContext("2d"); x.fillStyle = "#000"; x.fillStyle = c; x.fillRect(0, 0, 1, 1); return [...x.getImageData(0, 0, 1, 1).data].slice(0, 3); };
          const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
          const ratio = (a, b) => { const [x, y] = [lum(px(a)), lum(px(b))].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
          const card = getComputedStyle(document.getElementById("svc-mine")), page = getComputedStyle(document.body);
          const soft = getComputedStyle(document.getElementById("svc-place")).color, big = getComputedStyle(document.getElementById("svc-big")).color, label = getComputedStyle(document.getElementById("svc-mine-h")).color;
          return { soft: ratio(soft, card.backgroundColor), big: ratio(big, card.backgroundColor), label: ratio(label, card.backgroundColor), ink: lum(px(card.backgroundColor)) < lum(px(page.backgroundColor)) };
        });
        chk(k.soft >= 4.5 && k.big >= 4.5 && k.label >= 4.5, `your card reads in the ${scheme} theme (4.5 to 1)`, JSON.stringify(k));
        chk(k.ink === (scheme === "light"), `and it is the other way round from the page in the ${scheme} theme`, JSON.stringify(k));
        await ctx.close();
      }
    }
    {
      const { ctx, p } = await open({ mode: "old" });
      await p.waitForFunction(() => !document.getElementById("svc-status").hidden && !/Loading/.test(document.getElementById("svc-status").textContent), null, { timeout: 10000 }).catch(() => {});
      const s = await state(p);
      chk(!s.board && s.status === "The Service board is not open yet. Your points are kept, and go on it when it opens." && s.big === "+26", "an older service: one line, and your card still shows", JSON.stringify([s.status, s.board]));
      await ctx.close();
    }
    {
      /* A service from before Today answers 400 for the day: one line, the week still works. */
      const { ctx, p } = await open({ mode: "nodays" });
      await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
      await p.click('#svc-win [data-win="day"]');
      await p.waitForFunction(() => !document.getElementById("svc-status").hidden && !/Loading/.test(document.getElementById("svc-status").textContent), null, { timeout: 10000 }).catch(() => {});
      const s = await state(p);
      chk(!s.board && s.status === "Today's board is not open yet. Your points are kept." && s.pressed === "day", "a service that does not know Today: one line", JSON.stringify([s.status, s.board]));
      await p.click('#svc-win [data-win="week"]');
      await p.waitForSelector("#svc-board:not([hidden])", { timeout: 10000 }).catch(() => {});
      chk((await state(p)).rows.length === 8, "and the week still shows");
      await ctx.close();
    }
  }

  /* ============================================================ H, browser */
  console.log(`\n## H. A shared race: begun again, left, finished, accounts ${API ? "on" : "off"}`);
  {
    const LINK = `${B}/r/?v=1&wpm=62&raw=70&acc=96&con=88&dur=30&n=180&err=7&mode=words&lang=en-1k&lay=qwerty&d=2026-09-16#v=1&t=the%20quick%20brown%20fox%20jumps%20over%20it&o=3`;
    const TEXT = "the quick brown fox jumps over it";
    const ctx = await browser.newContext({ viewport: { width: 1000, height: 900 }, serviceWorkers: "block" });
    if (API) await ctx.route(`${API}/**`, (r) => r.fulfill({ status: 401, contentType: "application/json", body: '{"error":"unauthenticated"}', headers: { "access-control-allow-origin": new URL(B).origin, "access-control-allow-credentials": "true" } }));
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`race: ${String(e).slice(0, 200)}`));
    await p.goto(LINK, { waitUntil: "load" });
    await p.waitForSelector("#tt-type-this", { state: "visible", timeout: 15000 }).catch(() => {});
    const plain = await p.evaluate(() => localStorage.getItem("tt:profiles"));
    const week = weekOf(Date.now());
    const mine = () => p.evaluate((wk) => { const ps = JSON.parse(localStorage.getItem("tt:profiles") || "[]"); const e = ((ps[0] || {}).service || {})[wk] || {}; return { pts: e.pts || 0, ms: e.ms || 0, runs: e.runs || 0 }; }, week);
    const begin = async () => {
      await p.evaluate(() => { const b = document.getElementById("tt-type-this"); if (b && b.offsetParent) b.click(); else { const a = document.querySelector("[data-ghost-again]"); if (a) a.click(); else document.querySelector("[data-ghost-restart]").click(); } });
      await p.waitForSelector("#tt-ghost-input", { timeout: 8000 });
      await p.click("#tt-ghost-input", { force: true }).catch(() => {});
    };
    const type = async (n, gap = 120) => { for (let i = 0; i < n; i++) { await p.keyboard.type(TEXT[i]); await p.waitForTimeout(gap); } };
    await begin();
    chk(plain === null || !/service/.test(plain), "a plain visit to a shared run stores no Service count", String(plain).slice(0, 60));
    chk((await mine()).runs === 0 && (await mine()).ms === 0, "and nothing is counted before a key");

    /* Begun again. */
    await type(12);
    await p.click("[data-ghost-restart]");
    await p.waitForSelector("#tt-ghost-input", { timeout: 8000 });
    const a = await mine();
    chk(a.runs === 1 && a.ms >= 1000 && a.ms <= 3000, "a race begun again counts the typing it had, as one run", JSON.stringify(a));
    /* Left with Back to their run. */
    await p.click("#tt-ghost-input", { force: true }).catch(() => {});
    await type(12);
    await p.click("[data-ghost-leave]");
    await p.waitForTimeout(200);
    const b = await mine();
    chk(b.runs === 2 && b.ms > a.ms, "a race left with Back to their run counts too", JSON.stringify(b));
    /* Left with the page, twice: once. */
    await begin();
    await type(12);
    await p.evaluate(() => { dispatchEvent(new Event("pagehide")); dispatchEvent(new Event("pagehide")); });
    const c = await mine();
    chk(c.runs === 3 && c.ms > b.ms, "a race left with the page counts, and a second pagehide counts nothing more", JSON.stringify(c));
    await p.click("[data-ghost-restart]");
    await p.waitForSelector("#tt-ghost-input", { timeout: 8000 });
    await p.click("[data-ghost-leave]");
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    const d = await mine();
    chk(d.runs === 3 && d.ms === c.ms, "and begun again or left after that does not count it again", JSON.stringify([c, d]));
    /* Ended with Esc. */
    await begin();
    await type(12);
    await p.keyboard.press("Escape");
    await p.waitForTimeout(250);
    await p.evaluate(() => { const l = document.querySelector("[data-ghost-leave]"); if (l) l.click(); dispatchEvent(new Event("pagehide")); });
    const e1 = await mine();
    chk(e1.runs === 4 && e1.ms > d.ms, "a race ended with Esc counts once, however it is left after", JSON.stringify(e1));

    /* Finished: counted once, with the milestone line when it lands one. */
    await p.evaluate(async ({ wk }) => {
      const m = await import("/assets/js/profiles.js");
      m.updateActive((pr) => { pr.service[wk].pts = 3597; return pr; });
    }, { wk: week });
    await begin();
    await type(TEXT.length, 250);
    await p.waitForSelector("[data-ghost-vs]", { timeout: 15000 });
    const f = await mine();
    const line = await p.evaluate(() => (document.getElementById("tt-service") || {}).textContent || "");
    chk(f.runs === 5 && f.ms > e1.ms && f.pts >= 3600, "a finished race counts once", JSON.stringify(f));
    chk(line === milestoneLine(3597, 3610) && line === "Service milestone: +20 coins", "and the card shows the milestone line the solo card shows", line);
    const pts = await p.evaluate(() => (document.getElementById("tt-service-points") || {}).textContent || "");
    chk(/^\+\d[\d,]* service points?, 3,6\d\d this week$/.test(pts) || /^\+\d[\d,]* service points?, [\d,]+ this week$/.test(pts), "and the points line, with the week's total", pts);
    await p.click("[data-ghost-leave]");
    await p.evaluate(() => dispatchEvent(new Event("pagehide")));
    const g = await mine();
    chk(g.runs === 5 && g.ms === f.ms, "a finished race is not counted again when it is left or the page closes", JSON.stringify([f, g]));
    /* A race that lands no milestone has no line. */
    await begin();
    await type(TEXT.length);
    await p.waitForSelector("[data-ghost-vs]", { timeout: 15000 });
    chk(!(await p.$("#tt-service")), "a race that lands no milestone has no milestone line");
    chk(/^(\+[\d,]+ service points?, [\d,]+ this week|No service points.*)$/.test(await p.evaluate(() => (document.getElementById("tt-service-points") || {}).textContent || "")), "but it has its points line");
    await ctx.close();
  }
  chk(!errors.length, "no page errors", errors.join(" | "));
  await browser.close();
} else if (!B) {
  console.log("\n(BASE_URL not set: the browser checks F and G are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
