#!/usr/bin/env node
/* check-stats-now: the top of Stats, progress over time and each
   personal best's history (stats/now-view.js; release 20, and release
   255, where the timeline of records became each best's history).

   Node:
     A. This month and last month: speed and accuracy from each month's
        runs, flagged ones left out; time, words and days from the day
        buckets.
     B. The summary in words says only what the numbers say, and nothing
        with too few runs.
     C. Progress over time groups runs by day, week (from Monday) and
        month, and marks a period with a new personal best.
     D. The bests: each new best in order, a practice run or a flagged
        one never a best; each setup's history, newest first.
   Browser (BASE_URL):
     E. Stats shows a seeded profile's month; the summary is on until
        Settings turns it off (the owner, 23 November 2026); the progress table and its Day, Week and
        Month buttons; a personal best opens its own history, closed
        until it is opened, and the Records timeline is gone.

   Usage: node scripts/check-stats-now.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-now.mjs */

import { nowSummary, monthMoves, progressSeries, recordBests, bestHistories, mostMissedKey } from "../src/assets/js/stats/now-view.js";

const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};

/* A profile on 13 November 2026, local time: six runs this month, six
   last month, one flagged run, and day buckets. */
const NOW = new Date(2026, 10, 13, 12);
const at = (m, d, h = 10) => new Date(2026, m, d, h).toISOString();
const run = (id, m, d, wpm, acc, extra = {}) => ({ id, at: at(m, d), mode: "time", duration: 30, wpm, acc, chars: 200, correctChars: 190, errors: 5, lang: "en-1k", layout: "qwerty", ...extra });
const sessions = [
  run("a1", 9, 3, 50, 95), run("a2", 9, 5, 52, 95), run("a3", 9, 9, 51, 96), run("a4", 9, 12, 55, 94), run("a5", 9, 20, 49, 95), run("a6", 9, 28, 53, 96),
  run("b1", 10, 2, 56, 97), run("b2", 10, 3, 58, 97), run("b3", 10, 4, 54, 96), run("b4", 10, 9, 60, 98), run("b5", 10, 10, 57, 97), run("b6", 10, 11, 59, 97),
  run("x1", 10, 12, 300, 100, { suspect: true }),
  run("p1", 10, 12, 90, 99, { noBest: "practice" }),
].reverse();
const daily = { "2026-10-03": { sessions: 2, timeMs: 3600000, chars: 10000 }, "2026-11-02": { sessions: 3, timeMs: 1800000, chars: 6000 }, "2026-11-04": { sessions: 1, timeMs: 600000, chars: 1000, games: 1, gameMs: 60000, gameChars: 500 } };
const P = { sessions, daily, perKey: { e: { n: 400, errors: 40 }, t: { n: 300, errors: 3 }, q: { n: 10, errors: 9 } }, achievementDates: { "first-session": at(9, 3), "ten-k-chars": at(10, 4, 23) } };

console.log("\n## A. This month and last month");
const sum = nowSummary(P, NOW);
{
  chk(sum.month.runs === 7 && Math.abs(sum.month.wpm - (56 + 58 + 54 + 60 + 57 + 59 + 90) / 7) < 1e-9, "this month's speed is its runs' average, the flagged run left out", JSON.stringify(sum.month));
  chk(sum.last.runs === 6 && Math.abs(sum.last.wpm - 310 / 6) < 1e-9, "last month's is its own", String(sum.last.wpm));
  chk(sum.month.words === 1500 && Math.abs(sum.month.hours - 2460000 / 3600000) < 1e-9 && sum.month.days === 2, "time, words and days come from the day buckets", JSON.stringify(sum.month));
  chk(sum.last.words === 2000 && sum.last.days === 1, "and last month's from its own");
  const jan = nowSummary({ sessions: [run("j", 11, 30, 40, 90)], daily: {} }, new Date(2027, 0, 5));
  chk(jan.last.runs === 1 && jan.month.runs === 0, "in January, last month is December of the year before");
}

console.log("\n## B. How the month moved");
{
  const got = monthMoves(P, sum);
  chk(Math.abs(got.wpm - (sum.month.wpm - sum.last.wpm)) < 1e-9 && got.wpm > 0, "it says how far speed moved", String(got.wpm));
  chk(got.acc >= 0.5, "and accuracy", String(got.acc));
  chk(got.key && got.key.key === "e" && Math.round(got.key.rate * 100) === 10, "and the key missed most, a key typed under 50 times left out", JSON.stringify(got.key));
  chk(mostMissedKey({ perKey: { e: { n: 400, errors: 2 } } }) === null, "a key missed under 2 times in 100 is not named");
  const near = monthMoves(P, { month: { runs: 9, wpm: 50.4, acc: 95.2 }, last: { runs: 9, wpm: 50, acc: 95 } });
  chk(near.wpm === null && near.acc === null, "under 1 wpm, or half a point, is no move", JSON.stringify(near));
  const few = nowSummary({ sessions: sessions.slice(0, 3), daily: {} }, NOW), none = monthMoves(P, few);
  chk(none.wpm === null && none.acc === null && none.key === null, "with fewer than five runs this month it says nothing");
}

console.log("\n## C. Progress over time");
{
  const weeks = progressSeries(P, "week", 99, NOW);
  chk(weeks.every((w) => new Date(w.key + "T12:00:00").getDay() === 1), "each week starts on a Monday", weeks.map((w) => w.key).join(" "));
  chk(weeks.reduce((n, w) => n + w.runs, 0) === 13, "every counted run is in one week, the flagged one in none");
  const months = progressSeries(P, "month", 99, NOW);
  chk(months.length === 2 && months[0].key === "2026-10" && months[1].runs === 7, "months, oldest first", JSON.stringify(months.map((m) => [m.key, m.runs])));
  chk(months.every((m) => m.best), "a month with a new best is marked");
  /* Every period of the window, an empty one too (release 242). */
  const three = progressSeries(P, "day", 3, NOW);
  chk(three.length === 3 && three[0].key === "2026-11-11" && three[2].key === "2026-11-13" && three[2].runs === 0 && three[2].wpm == null, "the latest periods asked for, each in its place, an empty one with no speed", JSON.stringify(three.map((d) => [d.key, d.runs])));
}

console.log("\n## D. The bests, and each one's history");
{
  const bests = recordBests(P);
  chk(JSON.stringify(bests.map((b) => b.id)) === '["a1","a2","a4","b1","b2","b4"]', "each run faster than every earlier one of its setup, in order", bests.map((b) => b.id).join(" "));
  chk(bests[0].first && !bests[1].first, "the first run of a setup is its first best");
  const h = bestHistories(P);
  const only = [...h.values()];
  chk(h.size === 1 && only[0].length === 6, "one setup, so one history of six bests", JSON.stringify([...h].map(([k, v]) => [k, v.length])));
  chk(JSON.stringify(only[0].map((b) => b.id)) === '["b4","b2","b1","a4","a2","a1"]', "newest first", only[0].map((b) => b.id).join(" "));
  chk(only[0][5].first && only[0].slice(0, 5).every((b) => !b.first), "the oldest is the first best, and only it");
  const two = bestHistories({ sessions: [run("w1", 10, 1, 40, 95, { mode: "words", duration: undefined, len: "w:25" }), ...sessions] });
  chk(two.size === 2 && [...two.values()].some((v) => v.length === 1 && v[0].id === "w1"), "a second setup has a history of its own", JSON.stringify([...two].map(([k, v]) => [k, v.map((b) => b.id)])));
}

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const errors = [];
  /* The page's clock is pinned to noon on November 18, 2026 (UTC), so
     runs a few minutes old never fall into last month. */
  const now = new Date("2026-11-18T12:00:00Z");
  const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block", timezoneId: "UTC" });
  await ctx.clock.setFixedTime(now);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
  const mk = (id, minsAgo, wpm) => { const d = new Date(now.getTime() - minsAgo * 60000); return { id, at: d.toISOString(), mode: "time", duration: 30, wpm, acc: 96, chars: 200, correctChars: 190, errors: 5, lang: "en-1k", layout: "qwerty" }; };
  const runs = [mk("r1", 1, 61), mk("r2", 2, 58), mk("r3", 3, 55)];
  async function seed(prefs, runs) {
    await p.goto(B + "/stats/#progress", { waitUntil: "domcontentloaded" });
    await p.evaluate(async ({ runs, prefs }) => {
      localStorage.clear();
      const prof = await import("/assets/js/profiles.js");
      const T = await import("/assets/js/engine/test-rules.js");
      prof.updateActive((x) => {
        x.sessions = runs;
        /* The best the profile holds for their setup, as the recorder
           keeps it: Personal bests draws a card from it, and the card
           opens its history. */
        const top = runs.reduce((a, b) => (b.wpm > a.wpm ? b : a));
        x.testBests = { [T.testKey(T.setupOfRun(top))]: { wpm: top.wpm, acc: top.acc, at: top.at, id: top.id } };
        x.achievementDates = { "first-session": runs[2].at };
        x.achievements = ["first-session"];
        x.preferences = { ...(x.preferences || {}), ...prefs };
        return x;
      });
    }, { runs, prefs });
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForTimeout(700);
  }

  console.log("\n## E. The stats page");
  await seed({}, runs);
  let got = await p.evaluate(() => ({
    wpm: document.querySelector('[data-now="wpm"]').textContent,
    words: !!document.querySelector("#now .stats-move") || !document.getElementById("now-key").hidden,
    rows: [...document.querySelectorAll("#progress-rows tr")].map((r) => r.textContent),
    pressed: document.querySelector('#speed-by [aria-pressed="true"]').textContent,
    records: [...document.querySelectorAll("#mode-bests .mode-best__history li")].map((li) => li.textContent.trim()),
    histories: [...document.querySelectorAll("#mode-bests .mode-best__history")].map((d) => ({ open: d.open, summary: d.querySelector("summary").textContent.replace(/\s+/g, " ").trim() })),
    timeline: !!document.getElementById("records-list"),
    alias: (document.querySelector('[data-alias~="records-list"]') || {}).id || "",
    toc: document.querySelector("#now-title") && document.querySelector("#now-title").textContent,
  }));
  chk(got.wpm === "58.00 wpm", "this month's average speed", got.wpm);
  chk(!got.words, "the comparison, on at first, says nothing with three runs this month");
  chk(got.pressed === "Week" && got.rows.length === 1 && /New best|Yes$/.test(got.rows[0]), "progress is by week at first, with its best marked", got.rows.join(" | "));
  chk(got.histories.length === 1 && !got.histories[0].open && /^Its history 3 bests$/.test(got.histories[0].summary), "the 30-second best has its history, closed, saying how many bests it holds", JSON.stringify(got.histories));
  chk(got.records.length === 3 && /New best: 61.00 wpm at 96%$/.test(got.records[0].replace(/\s+/g, " ")) && /First best: 55.00 wpm at 96%$/.test(got.records[2].replace(/\s+/g, " ")), "it lists each best, newest first, the oldest the first", got.records.join(" | "));
  chk(!got.records.some((r) => /Achievement/.test(r)), "and no achievement, which is under Achievements", got.records.join(" | "));
  chk(!got.timeline && got.alias === "personal-bests", "the Records timeline is gone, and its address leads to Personal bests", JSON.stringify({ timeline: got.timeline, alias: got.alias }));
  /* Day is pressed while Progress is shown; #records-list then leaves
     for Runs and bests, where the buttons are out of sight. */
  await p.click('#speed-by [data-unit="day"]');
  const pressed = await p.evaluate(() => document.querySelector('#speed-by [aria-pressed="true"]').textContent);
  chk(pressed === "Day", "Day groups by day");
  await p.goto(B + "/stats/#records-list", { waitUntil: "domcontentloaded" });
  await p.waitForTimeout(500);
  const shown = await p.evaluate(() => document.getElementById("stats-main").dataset.view);
  chk(shown === "runs-and-bests", "/stats/#records-list opens Runs and bests", shown);
  await seed({ statsSummary: true }, runs);
  got = await p.evaluate(() => ({ shown: !!document.querySelector("#now .stats-move"), text: document.querySelector('[data-now="wpm"]').textContent }));
  chk(!got.shown, "with the comparison on, three runs this month are too few", got.text);
  await seed({ statsSummary: true }, [...runs, mk("r4", 4, 52), mk("r5", 5, 54)]);
  got = await p.evaluate(() => ({ shown: !!document.querySelector("#now .stats-move"), text: document.querySelector('[data-now="wpm"]').textContent }));
  chk(!got.shown, "with five runs this month and none last month it says nothing", got.text);
  /* Five runs on the 15th of last month give it something to compare. */
  const ago = Math.round((now.getTime() - new Date(now.getFullYear(), now.getMonth() - 1, 15, 12).getTime()) / 60000);
  const lastMonth = [1, 2, 3, 4, 5].map((i) => mk(`l${i}`, ago + i, 50));
  await seed({ statsSummary: true }, [...runs, mk("r4", 4, 52), mk("r5", 5, 54), ...lastMonth]);
  got = await p.evaluate(() => ({ shown: !!document.querySelector("#now .stats-move"), text: document.querySelector('[data-now="wpm"]').textContent }));
  chk(got.shown && got.text.replace(/\s+/g, " ") === "6.006.00 wpm higher than last month, at 56.00 wpm", "with five runs each month it says how the average moved, and a screen reader hears it in words", got.text);
  await seed({}, [...runs, mk("r4", 4, 52), mk("r5", 5, 54), ...lastMonth]);
  got = await p.evaluate(() => ({ shown: !!document.querySelector("#now .stats-move") }));
  chk(got.shown, "a profile that never touched the switch has it on (23 November 2026)");
  await seed({ statsSummary: false }, [...runs, mk("r4", 4, 52), mk("r5", 5, 54), ...lastMonth]);
  got = await p.evaluate(() => ({ shown: !!document.querySelector("#now .stats-move") }));
  chk(!got.shown, "and one turned off stays off");
  chk(!errors.length, "no page errors", errors.join(" | "));
  await b.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks E are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
