#!/usr/bin/env node
/* check-stats-math: the arithmetic of Stats (release 242), from the
   audit of November 30, 2026. Each part failed before the release and
   passes after it.

   Node:
     A2. A day keeps the sums of its runs' speed and accuracy, sync adds
         them, and the summary averages past the 1,000 runs kept; a time
         before the sums and the runs says "From your last 1,000 runs.",
         and a comparison whose earlier time is not all kept is left out.
         The reports that read each run say the same when the cap cuts
         their time.
     A3. A range counts back by calendar days, so a change of the clocks
         neither adds a day nor drops an hour (America/New_York).
     A4. Endurance's best stretches leave out a part last minute, and a
         run of more than four hours keeps its later minutes.
     A5. The streak after flying west: a last day later than today is
         today.
     A6. A best's history (the timeline of records until release 255)
         starts from the bests the profile holds,
         and a run's own `pb` is read.
     B1. Progress and the summary chart draw every period, empty ones as
         a gap.
     B5. A comparison needs 5 runs each side.
     B6. People like you counts each week's typists, and says "up to"
         when a later week has fewer.
     B7. Habits names a fastest hour only with 10 runs and a 1 wpm lead.
     C2. Retired games are in the Games table, so its rounds add up to
         the Games row's.
   Browser (BASE_URL), in Los Angeles time:
     A5. A run typed after flying west keeps the streak.
     A7, A8, A9, B2, B3, B4, B5, C1, C3. What Stats shows: the day's
         panel, the missed words at the cap, "None yet" for speed, the
         Accuracy section's count, Totals' accuracy and days, the
         calendar's month, the change in points, the range names, one
         decimal.

   Usage: node scripts/check-stats-math.mjs
          BASE_URL=http://127.0.0.1:8765 node scripts/check-stats-math.mjs */

import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const mod = (p) => import(join(ROOT, p));
const B = process.env.BASE_URL || "";
let pass = 0, fail = 0;
const chk = (ok, n, x = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${n}${ok || !x ? "" : "  -- " + x}`);
  ok ? pass++ : fail++;
};
/* A part that throws (on main, a module or a function it needs is not
   there yet) fails as one check rather than stopping the gate. */
async function part(fn) {
  try { await fn(); } catch (e) { chk(false, "the part ran", String(e && e.message || e).slice(0, 200)); }
}
const near = (a, b, e = 1e-6) => a != null && b != null && Math.abs(a - b) < e;

const { rangeSummary } = await mod("src/assets/js/stats/summary-view.js");
const K = await mod("src/assets/js/stats/kept-range.js").catch(() => ({}));
const R = await mod("src/assets/js/stats/reports-view.js");
const { ADDITIVE, addMaps } = await mod("src/assets/js/sync/merge.js");
const { SESSIONS_CAP } = await mod("src/assets/js/engine/limits.js");

const pad = (n) => String(n).padStart(2, "0");
const ld = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

console.log("\n## A2. Speed and accuracy past the runs kept");
await part(async () => {
  /* 40 runs a day for 60 days, a day i days back at 100 - i wpm; the
     runs kept are the newest 1,000. */
  const now = new Date(2026, 10, 30, 12);
  const build = (sums) => {
    const sessions = [], daily = {};
    for (let i = 0; i < 60; i++) {
      const day = new Date(2026, 10, 30 - i);
      daily[ld(day)] = { sessions: 40, timeMs: 40 * 60000, chars: 40 * 300, ...(sums ? { ws: 40 * (100 - i) * 10, as: 40 * 950, wn: 40 } : {}) };
      for (let k = 0; k < 40; k++) sessions.push({ id: `r${i}-${k}`, at: new Date(2026, 10, 30 - i, 8, k).toISOString(), mode: "time", wpm: 100 - i, acc: 95, chars: 300 });
    }
    sessions.sort((a, b) => (a.at < b.at ? 1 : -1));
    sessions.length = SESSIONS_CAP;
    return { sessions, daily, lifetime: { sessions: 2400, totalMs: 2400 * 60000 } };
  };
  const P = build(true);
  const m = rangeSummary(P, "30", now), a = rangeSummary(P, "all", now);
  chk(near(m.speed, 85.5) && m.runs === 1200 && !m.cut, "30 days: the mean of all 1,200 runs, from the day sums past the runs kept", JSON.stringify({ speed: m.speed, runs: m.runs, cut: m.cut }));
  chk(near(m.speedChange, 30) && near(m.accChange, 0), "and the comparison with the 30 days before, wholly from the sums", String(m.speedChange));
  chk(near(a.speed, 70.5) && !a.cut, "all time: the mean of all 2,400 runs", String(a.speed));
  const O = build(false);
  const om = rangeSummary(O, "30", now), oa = rangeSummary(O, "all", now);
  chk(om.cut && oa.cut && om.speedChange == null, "with no sums the range is cut, and a comparison with a part of the 30 days before is left out", JSON.stringify({ cut: om.cut, change: om.speedChange }));
  chk(K.capNote(O) === "From your last 1,000 runs.", "the note names the cap", K.capNote(O));
  const w = rangeSummary(O, "7", now);
  chk(!w.cut && w.speedChange != null, "7 days and the 7 before them, all kept, still compare");
  chk(R.reportCut(O, "all", now) && !R.reportCut(O, "7", now) && R.reportCut(O, "30", now), "a report that reads each run is cut on all time and 30 days, not on 7");
  chk(!K.rangeCut({ sessions: P.sessions.slice(0, 10), daily: {}, lifetime: { sessions: 10 } }), "a profile with every run kept is never cut");
  /* Sync adds the sums, which stay whole numbers. */
  chk(["ws", "as", "wn"].every((f) => ADDITIVE.daily.sum.includes(f) && ADDITIVE.daily.sparse.includes(f)), "sync adds a day's ws, as and wn, and leaves them out at zero");
  const sum = addMaps({ "2026-11-30": { sessions: 2, timeMs: 1, chars: 1, ws: 1234, as: 1900, wn: 2 } }, { "2026-11-30": { sessions: 1, timeMs: 1, chars: 1, ws: 617, as: 950, wn: 1 } }, ADDITIVE.daily)["2026-11-30"];
  chk(sum.ws === 1851 && sum.as === 2850 && sum.wn === 3, "two devices' sums add", JSON.stringify(sum));
  const old = addMaps({ "2026-11-01": { sessions: 1, timeMs: 1, chars: 1 } }, {}, ADDITIVE.daily)["2026-11-01"];
  chk(!("ws" in old) && !("wn" in old), "a day from before has none", JSON.stringify(old));
});

console.log("\n## A3. Ranges by calendar days across a change of the clocks");
await part(async () => {
  const was = process.env.TZ;
  process.env.TZ = "America/New_York";
  const now = new Date(2026, 2, 10, 12); // after spring forward, March 8
  const from = new Date(K.rangeStart("7", now));
  chk(from.getDate() === 4 && from.getHours() === 0, "7 days back from March 10 starts at midnight on March 4", from.toString());
  const daily = {}, sessions = [];
  for (let i = 0; i < 12; i++) { const d = new Date(2026, 2, 10 - i); daily[ld(d)] = { sessions: 1, timeMs: 60000, chars: 300 }; }
  for (let i = 1; i < 12; i++) sessions.push({ at: new Date(2026, 2, 10 - i, 23, 30).toISOString(), wpm: 50 + i, acc: 95, chars: 300 });
  const r = rangeSummary({ daily, sessions, lifetime: {} }, "7", now);
  chk(r.runs === 7 && r.series.length === 7 && r.series[0].key === "2026-03-04", "the week holds 7 days, not 8", JSON.stringify({ runs: r.runs, first: r.series[0] && r.series[0].key, n: r.series.length }));
  const now2 = new Date(2026, 10, 3, 12); // after fall back, November 1
  const s2 = [];
  for (let i = 0; i < 12; i++) s2.push({ at: new Date(2026, 10, 3 - i, 0, 30).toISOString(), wpm: 50 + i, acc: 95, chars: 300 });
  const r2 = rangeSummary({ sessions: s2, daily: {}, lifetime: {} }, "7", now2);
  chk(r2.speedRuns === 7, "after the clocks go back, the half hour after midnight on the first day is kept", String(r2.speedRuns));
  const E = await mod("src/assets/js/stats/training-view.js");
  chk(E.rangeFirstDay("7", now) === "2026-03-04", "Training's range counts the same days", E.rangeFirstDay("7", now));
  if (was === undefined) delete process.env.TZ; else process.env.TZ = was;
});

console.log("\n## A4. Endurance's best stretches");
await part(async () => {
  const E = await mod("src/assets/js/engine/endurance-analysis.js");
  const at = new Date(2026, 10, 20).toISOString();
  /* 4 minutes 35 seconds: four whole minutes at 60 and a part one at 90. */
  const packed = E.packSplits([{ wpm: 60, acc: 98 }, { wpm: 60, acc: 98 }, { wpm: 60, acc: 98 }, { wpm: 60, acc: 98 }, { wpm: 90, acc: 98 }], { partial: true });
  chk(packed.partial && packed.sp.length === 5, "the recorder learns the last minute is a part one", JSON.stringify(packed));
  const run = { id: "e1", at, mode: "time", rule: "standard", sp: packed.sp, en: { pl: 1 } };
  const best = E.speedByLength([run]);
  chk(best[0].wpm === 60 && best[1].wpm == null, "35 seconds never stand for a minute, and 4 minutes 35 seconds give no best 5 minutes", JSON.stringify(best.slice(0, 2)));
  const day = Array.from({ length: 300 }, (_, i) => ({ wpm: i < 240 ? 50 : 80, acc: 97 }));
  const p5 = E.packSplits(day);
  chk(p5.spm === 5 && p5.sp.length === 60 && p5.sp[59][0] === 80 && !p5.partial, "a run of 5 hours keeps its fifth hour, five minutes to a split", JSON.stringify({ spm: p5.spm, n: p5.sp.length, last: p5.sp[59] }));
  const odd = E.packSplits([...day, day[0], day[0]]);
  chk(odd.partial, "a short last group of five is a part split too");
});

console.log("\n## A5. The streak after flying west");
await part(async () => {
  const { currentStreak } = await mod("src/assets/js/engine/public-summary.js");
  const now = new Date(2026, 11, 1, 16);
  const daily = {};
  for (let i = 0; i < 10; i++) daily[ld(new Date(2026, 11, 2 - i))] = { sessions: 1 };
  const p = { daily, lifetime: { streakDays: 10, lastDay: "2026-12-02" } };
  chk(currentStreak(p, now) === 10, "a last day of tomorrow keeps the streak", String(currentStreak(p, now)));
  chk(currentStreak({ lifetime: { streakDays: 4, lastDay: "2026-12-02" } }, now) === 4, "and so does a profile without day buckets");
  chk(currentStreak({ daily: { "2026-11-28": { sessions: 1 } }, lifetime: { streakDays: 1, lastDay: "2026-11-28" } }, now) === 0, "a streak that lapsed is still 0");
});

console.log("\n## A6. A best's history past the cap (the timeline of records until release 255)");
await part(async () => {
  const { recordBests, progressSeries } = await mod("src/assets/js/stats/now-view.js");
  const { testKey, setupOfRun } = await mod("src/assets/js/engine/test-rules.js");
  const mk = (id, at, wpm, extra = {}) => ({ id, at, mode: "time", duration: 60, lang: "en-1k", layout: "qwerty", rule: "standard", wpm, acc: 96, chars: 400, ...extra });
  const runs = [mk("b", "2026-11-02T10:00:00Z", 70), mk("c", "2026-11-09T10:00:00Z", 75)];
  const key = testKey(setupOfRun(runs[0]));
  const p = { sessions: runs, testBests: { [key]: { wpm: 80, at: "2026-01-05T10:00:00Z", id: "a" } }, lifetime: { sessions: 1500 } };
  chk(recordBests(p).length === 0, "an 80 wpm best no longer kept means 70 and 75 were no bests", JSON.stringify(recordBests(p)));
  const told = { sessions: [mk("d", "2026-11-02T10:00:00Z", 90, { pb: 0 }), mk("e", "2026-11-09T10:00:00Z", 95, { pb: 1 })], testBests: {}, lifetime: { sessions: 1500 } };
  const tb = recordBests(told);
  chk(tb.length === 1 && tb[0].id === "e" && !tb[0].first, "a run that says it set no best is none, one that says it did is", JSON.stringify(tb));
  const first = recordBests({ sessions: [mk("f", "2026-11-02T10:00:00Z", 40, { pb: 2 })], lifetime: { sessions: 1500 } });
  chk(first.length === 1 && first[0].first, "a run that says it was the first best is");
  const untold = recordBests({ sessions: [mk("g", "2026-11-02T10:00:00Z", 40)], lifetime: { sessions: 1500 } });
  chk(untold.length === 1 && !untold[0].first, "past the cap, an older run is not called a first best");
  const weeks = progressSeries(p, "week", 26, new Date(2026, 10, 30, 12));
  chk(!weeks.some((w) => w.best), "and Progress rings none of them");
});

console.log("\n## B1. Every period in its place");
await part(async () => {
  const { progressSeries } = await mod("src/assets/js/stats/now-view.js");
  const now = new Date(2026, 10, 30, 12);
  const sessions = [];
  for (let i = 0; i < 88; i += 3) sessions.push({ id: `t${i}`, at: new Date(2026, 10, 30 - i, 10).toISOString(), mode: "time", duration: 30, wpm: 60, acc: 96, chars: 300 });
  const days = progressSeries({ sessions }, "day", 30, now);
  chk(days.length === 30 && days[0].key === "2026-11-01" && days.filter((d) => d.runs).length === 10 && days.filter((d) => d.wpm == null).length === 20, "Progress by day: the last 30 days, empty ones as gaps", JSON.stringify({ n: days.length, first: days[0] && days[0].key }));
  const fresh = progressSeries({ sessions: sessions.slice(0, 3) }, "day", 30, now);
  chk(fresh.length === 7 && fresh[0].key === "2026-11-24", "a profile whose first run is 6 days old draws from that day", JSON.stringify({ n: fresh.length, first: fresh[0] && fresh[0].key }));
  const s = rangeSummary({ sessions, daily: {}, lifetime: {} }, "30", now);
  chk(s.series.length === 30 && s.series.filter((x) => x.wpm == null).length === 20, "the summary chart draws all 30 days", String(s.series.length));
  const { segments } = await mod("src/assets/js/stats/line-chart.js");
  chk(JSON.stringify(segments([{ v: 1 }, { v: null }, { v: 2 }, { v: 3 }])) === "[[0],[2,3]]", "the line breaks at an empty period");
});

console.log("\n## B5. A comparison needs 5 runs each side");
await part(async () => {
  const now = new Date(2026, 10, 30, 12);
  const mk = (d, wpm) => ({ at: new Date(2026, 10, 30 - d, 10).toISOString(), wpm, acc: 95, chars: 300 });
  const one = rangeSummary({ sessions: [mk(1, 60), mk(9, 53)], daily: {}, lifetime: {} }, "7", now);
  chk(one.speedChange == null && one.accChange == null, "one run against one says nothing", String(one.speedChange));
  const five = rangeSummary({ sessions: [1, 2, 3, 4, 5, 8, 9, 10, 11, 12].map((d) => mk(d, d < 7 ? 60 : 53)), daily: {}, lifetime: {} }, "7", now);
  chk(near(five.speedChange, 7), "five against five compares", String(five.speedChange));
});

console.log("\n## B6. People like you: each week's typists");
await part(async () => {
  const { answerOf } = await mod("src/assets/js/engine/profile-totals.js");
  const { peopleLines } = await mod("src/assets/js/stats/people-view.js");
  const rows = [
    { user: "a", facts: { weeks: [35, 37, 39, 40, 42], ach: [], books: [], pairs: [] } },
    { user: "b", facts: { weeks: [33, 34, null, null, null], ach: [], books: [], pairs: [] } },
  ];
  const ans = { day: "2026-11-30", ...answerOf(rows) };
  const g = ans.groups[0];
  chk(JSON.stringify(g.n) === "[2,2,1,1,1]", "each week counts the typists its middle speed is from", JSON.stringify(g.n));
  const line = peopleLines({ answer: ans, band: 30 }).line;
  chk(/From up to 2 typists, with no names\.$/.test(line), "the line says up to the group's number", line);
  const whole = { day: "x", ...answerOf([{ user: "a", facts: { weeks: [35, 36, 37, 38, 39], ach: [], books: [], pairs: [] } }, { user: "b", facts: { weeks: [31, 32, 33, 34, 35], ach: [], books: [], pairs: [] } }]) };
  chk(/From 2 typists, with no names\.$/.test(peopleLines({ answer: whole, band: 30 }).line), "and the number itself when every week has them all");
});

console.log("\n## B7. A fastest hour needs 10 runs and a lead");
await part(async () => {
  const now = new Date(2026, 10, 30, 23);
  const runs = (h, n, wpm) => Array.from({ length: n }, (_, i) => ({ at: new Date(2026, 10, 29 - i, h, 5).toISOString(), wpm, acc: 95, chars: 300, ms: 30000 }));
  const few = R.habitsReport({ sessions: [...runs(9, 3, 60.1), ...runs(21, 3, 60)] }, "30", now);
  chk(few.fastestHour == null, "3 runs an hour, 0.1 wpm apart, name no hour");
  const close = R.habitsReport({ sessions: [...runs(9, 10, 60.5), ...runs(21, 10, 60)] }, "30", now);
  chk(close.fastestHour == null, "10 runs an hour, half a wpm apart, name none");
  const clear = R.habitsReport({ sessions: [...runs(9, 10, 62), ...runs(21, 10, 60)] }, "30", now);
  chk(clear.fastestHour && clear.fastestHour.i === 9, "10 runs and 2 wpm ahead name 9 am", JSON.stringify(clear.fastestHour));
});

console.log("\n## C2. Retired games add up");
await part(async () => {
  const G = await mod("src/assets/js/stats/games-view.js");
  const { gameRounds } = await mod("src/assets/js/stats/summary-view.js");
  const games = [{ id: "catch", title: "Catch the Word", url: "/practice/game/", modes: [{ key: "catch-classic", label: "Classic" }] }];
  const profile = { gameStats: { byMode: { "catch-classic": { rounds: 4, highScore: 10 }, "stack-classic": { rounds: 3, highScore: 7 }, "catch-endless": { rounds: 2, highScore: 5 } } } };
  const shown = G.gameRows(profile, games).flatMap((g) => g.rows).reduce((n, r) => n + r.row.rounds, 0) + G.retiredRows(profile, games).reduce((n, r) => n + r.row.rounds, 0);
  chk(shown === gameRounds(profile) && shown === 9, "the table's rounds, Retired included, are the Games row's", `${shown} against ${gameRounds(profile)}`);
  chk(JSON.stringify(G.retiredRows(profile, games).map((r) => r.label)) === '["Catch the Word, endless","Word Stack, classic"]', "each retired mode by its game's name", JSON.stringify(G.retiredRows(profile, games).map((r) => r.label)));
});

if (B) {
  const { chromium } = await import("./lib/gate-browser.mjs");
  const b = await chromium.launch();
  const errors = [];
  const ctx = await b.newContext({ viewport: { width: 1280, height: 1000 }, serviceWorkers: "block", timezoneId: "America/Los_Angeles" });
  /* The page's clock is pinned, so no check turns on today's date or on
     the gate's own time zone: noon on November 18, 2026, in Los Angeles. */
  const NOW = new Date("2026-11-18T20:00:00Z");
  await ctx.clock.setFixedTime(NOW);
  const p = await ctx.newPage();
  p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));

  console.log("\n## A5 and A6. Recording a run after flying west");
  await p.goto(B + "/privacy/", { waitUntil: "domcontentloaded" });
  const rec = await p.evaluate(async () => {
    localStorage.clear();
    const pad = (n) => String(n).padStart(2, "0");
    const ld = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    const now = new Date();
    const tomorrow = ld(new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1));
    const daily = {};
    for (let i = -1; i < 9; i++) daily[ld(new Date(now.getFullYear(), now.getMonth(), now.getDate() - i))] = { sessions: 1, timeMs: 60000, chars: 300 };
    const prof = await import("/assets/js/profiles.js");
    prof.updateActive((x) => { x.daily = daily; x.lifetime = { ...(x.lifetime || {}), sessions: 10, streakDays: 10, lastDay: tomorrow }; return x; });
    const r = await import("/assets/js/engine/session-recorder.js");
    const base = { mode: "time", duration: 60, wpm: 61.25, raw: 62, accuracy: 96.44, consistency: 80, chars: 330, correctChars: 320, errors: 3, ms: 60000, rule: "standard", target: "a b c", lang: "en-1k", layout: "qwerty" };
    r.recordSession({ ...base }, null);
    r.recordSession({ ...base, wpm: 50 }, null);
    const p = prof.getActive();
    const day = p.daily[ld(now)];
    return { streak: p.lifetime.streakDays, last: p.lifetime.lastDay, tomorrow, day, pb: p.sessions.map((s) => s.pb) };
  });
  chk(rec.streak === 10 && rec.last === rec.tomorrow, "a run typed while the last day is tomorrow keeps the streak and the last day", JSON.stringify({ streak: rec.streak, last: rec.last }));
  chk(rec.day && rec.day.ws === 613 + 500 && rec.day.as === 964 * 2 && rec.day.wn === 2, "the day keeps its runs' speed and accuracy sums, in tenths", JSON.stringify(rec.day));
  chk(JSON.stringify(rec.pb) === "[0,2]", "a run says whether it set a best: 2 for the first, 0 for none", JSON.stringify(rec.pb));

  /* A profile for the page: today, 3 runs at 61, 55 and 58.4 wpm, one
     flagged run; a day of 5 runs past the runs kept; 500 missed words;
     a retired game. */
  async function seed(fill) {
    await p.goto(B + "/stats/", { waitUntil: "domcontentloaded" });
    await p.evaluate(async (src) => {
      localStorage.clear();
      const fill = new Function("x", "now", src);
      const prof = await import("/assets/js/profiles.js");
      prof.updateActive((x) => { fill(x, new Date()); return x; });
    }, fill);
    await p.reload({ waitUntil: "networkidle" });
    await p.waitForTimeout(800);
  }
  const FILL = `
    const pad = (n) => String(n).padStart(2, "0");
    const ld = (d) => d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate());
    const mk = (id, minsAgo, wpm, acc, extra) => Object.assign({ id, at: new Date(now.getTime() - minsAgo * 60000).toISOString(), mode: "time", duration: 30, wpm, acc, chars: 200, correctChars: 190, errors: 5, lang: "en-1k", layout: "qwerty", ms: 30000 }, extra || {});
    x.sessions = [mk("r1", 1, 61, 96.25), mk("r2", 2, 55, 97.5), mk("x1", 3, 320, 100, { suspect: true }), mk("r3", 4, 58.4, 95.1)];
    const today = ld(now), old = ld(new Date(now.getFullYear(), now.getMonth(), 1)) === today ? null : ld(new Date(now.getFullYear(), now.getMonth(), 1));
    x.daily = { [today]: { sessions: 3, timeMs: 90000, chars: 600 } };
    if (old) x.daily[old] = { sessions: 5, timeMs: 300000, chars: 1500 };
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: old ? 8 : 3, chars: 2100, totalMs: 390000 });
    x.missedWords = {};
    for (let i = 0; i < 500; i++) x.missedWords["w" + i] = { n: 1 + (i % 7), last: Date.now() - i * 1000, since: Date.now() - 9e8 };
    x.gameStats = { byMode: { "stack-classic": { rounds: 3, highScore: 70, lastPlayedAt: now.toISOString() } } };
  `;
  await seed(FILL);
  console.log("\n## The summary");
  let got = await p.evaluate(() => ({
    labels: [...document.querySelectorAll("#stats-range [data-range]")].map((b) => b.textContent.trim()),
    reportLabels: [...document.querySelectorAll('[data-report-range="habits"] [data-range]')].map((b) => b.textContent.trim()),
    acc: document.querySelector('[data-sum="acc"]').textContent,
  }));
  chk(JSON.stringify(got.labels) === '["7 days","30 days","12 months","All time"]' && JSON.stringify(got.reportLabels) === JSON.stringify(got.labels), "C1. the switch is 7 days, 30 days, 12 months and All time, in the summary and the reports", JSON.stringify(got));
  chk(got.acc === "96.2%", "accuracy to one decimal, rounded down", got.acc);
  /* A9: 7 days with no runs. */
  await seed(FILL.replace(/minsAgo \* 60000/, "(minsAgo + 60 * 24 * 20) * 60000"));
  await p.click('#stats-range [data-range="7"]');
  await p.waitForTimeout(300);
  got = await p.evaluate(() => {
    const sp = document.querySelector('[data-sum="speed"]');
    const unit = sp.parentElement.querySelector("[data-speed-unit]");
    return { speed: sp.textContent, unitHidden: !!(unit && unit.hidden), acc: document.querySelector('[data-sum="acc"]').textContent };
  });
  chk(got.speed === "None yet" && got.unitHidden && got.acc === "None yet", "A9. a time with no runs shows None yet for speed, without its unit, as for accuracy", JSON.stringify(got));

  /* B5: the change in accuracy is in points. */
  await seed(`
    const mk = (id, daysAgo, wpm, acc) => ({ id, at: new Date(now.getTime() - daysAgo * 86400000).toISOString(), mode: "time", duration: 30, wpm, acc, chars: 200, correctChars: 190, errors: 5, lang: "en-1k", layout: "qwerty" });
    x.sessions = [0, 1, 2, 3, 4].map((d) => mk("a" + d, d, 60, 96)).concat([8, 9, 10, 11, 12].map((d) => mk("b" + d, d, 50, 95.5)));
    x.lifetime = Object.assign(x.lifetime || {}, { sessions: 10 });
  `);
  await p.click('#stats-range [data-range="7"]');
  await p.waitForTimeout(300);
  got = await p.evaluate(() => ({ acc: document.querySelector('[data-sum="accChange"]').textContent.replace(/\s+/g, " ").trim(), speed: document.querySelector('[data-sum="speedChange"]').textContent.replace(/\s+/g, " ").trim() }));
  chk(got.acc === "Up 0.5 points" && /^Up 10\.00 wpm against the 7 days before$/.test(got.speed), "B5. the change in accuracy is in points", JSON.stringify(got));

  await seed(FILL);
  console.log("\n## Progress");
  await p.goto(B + "/stats/#progress", { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  got = await p.evaluate(() => ({
    accNote: document.getElementById("accuracy-note").textContent,
    accSub: document.querySelector('[data-acc="averageSub"]').textContent,
    accAvg: document.querySelector('[data-acc="average"]').textContent,
    month: document.getElementById("contrib-summary").textContent,
    nowHead: document.getElementById("now-title").textContent,
  }));
  chk(got.accNote === "Last 3 runs" && got.accSub === "Last 3 runs.", "B2. the Accuracy section names the runs it is from", JSON.stringify(got));
  chk(got.nowHead === "This month (November)", "C1. Progress names its calendar month", got.nowHead);
  /* The page's today, November 18 in Los Angeles, as a local date here. */
  const today = new Date(2026, 10, 18, 12);
  const wantDays = 2;
  chk(got.month === `${wantDays} ${wantDays === 1 ? "day" : "days"} this month`, "B4. the calendar's note counts the month shown", got.month);
  /* A7: today's panel leaves the flagged run out (three runs of 30
     seconds: 2 min); the first of the
     month, past the runs kept, says so. */
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  await p.click(`#contrib-month [data-day="${iso(today)}"]`);
  await p.waitForTimeout(300);
  got = await p.evaluate(() => ({ sum: document.getElementById("contrib-detail-sum").textContent, rows: document.querySelectorAll("#contrib-detail-sessions > li").length }));
  chk(/^3 runs, 600 characters, 2 min, best 61\.00 wpm, 96% accuracy on average$/.test(got.sum) && got.rows === 4, "A7. a day's figures leave its flagged run out, which is still listed", JSON.stringify(got));
  if (today.getDate() !== 1) {
    await p.click(`#contrib-month [data-day="${iso(new Date(today.getFullYear(), today.getMonth(), 1))}"]`);
    await p.waitForTimeout(300);
    got = await p.evaluate(() => document.getElementById("contrib-detail-sessions").textContent.trim());
    chk(got === "Runs from this day are no longer kept in detail.", "A7. a day whose runs are past the ones kept says so", got);
  }

  console.log("\n## Totals, missed words and games");
  await p.goto(B + "/stats/#runs-and-bests", { waitUntil: "networkidle" });
  await p.waitForTimeout(600);
  got = await p.evaluate(() => ({
    label: document.getElementById("totals-acc-label").textContent,
    acc: document.querySelector('[data-tile="avgAcc"]').textContent,
    days: document.querySelector('[data-tile="days"]').textContent,
    section: document.querySelector('[data-acc="average"]').textContent,
    missed: [...document.querySelectorAll('[data-preview="letters-and-words"]')].map((e) => e.textContent)[0],
    games: [...document.querySelectorAll("#game-stats-root .game-stats__title")].map((e) => e.textContent),
    gameRow: [...document.querySelectorAll('[data-preview="games"]')].map((e) => e.textContent)[0],
  }));
  chk(got.label === "Accuracy, last 3 runs" && got.acc === "96.2%" && got.acc === got.section, "B3 and C3. Totals' accuracy names its runs and shows the Accuracy section's figure to one decimal", JSON.stringify(got));
  chk(got.days === String(today.getDate() === 1 ? 1 : 2), "B4. Totals keeps the days of all time", got.days);
  chk(got.missed === "Your 500 most-missed words", "A8. at the cap the row names the 500 most-missed words", got.missed);
  chk(got.games.includes("Retired") && got.gameRow === "3 rounds", "C2. a retired game is under Retired, and its rounds are the Games row's", JSON.stringify(got));
  await p.goto(B + "/stats/#letters-and-words", { waitUntil: "networkidle" });
  await p.waitForTimeout(800);
  got = await p.evaluate(() => document.getElementById("missed-words-summary").textContent);
  chk(/^Your 500 most-missed words · /.test(got), "A8. and so does the list's head", got);

  chk(!errors.length, "no page errors", errors.join(" | "));
  await b.close();
} else {
  console.log("\n(BASE_URL not set: the browser checks are skipped)");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
