/* check-progress-math: the numbers of progress, rewards and competition
   add up (release 243; the progression audit of November 30, 2026, and
   the planner's decisions on it).

   Node:
     A. Rank speeds never round up past the next rank: a measured speed
        is floored (util/speed-unit.js floorText), the next rank's start
        written as it is (thresholdText), and the way to it worked out
        from the two numbers shown (gapText), on the Ranks page and in
        the field report.
     B. "Set N personal bests" counts each run that set one: the day's
        `pbs` (engine/run-counts.js, tallyRun), summed by sync; a day
        from before has its standing bests, as before.
     C. The results card's coin line names every kind that paid.
     D. One countdown: "1 d 23 h", "5 h 12 min", "12 min"
        (lb/reset-text.js), in resetText, leftShort and the hub's lines.
     E. The usual-speed task with fewer than five runs before: any run,
        and the task says so.
     F. The field report counts runs as the missions do, chooses its best
        run as Stats does, and leaves the games' time out of the time
        typed.
     G. Achievements that count runs read the larger of the kept runs and
        the day's tallies, so the cap on runs never holds one back, and a
        count never falls below the kept runs.
     H. A day of practice is a day with a run: a day of games alone does
        not count for "Practice on N days".
     I. Sync keeps the larger drop of a day, so a balance never falls on
        sync, with two devices.
     J. The activity grid's weeks run Monday to Sunday.
     K. The words: "60 up to 65 wpm", and one name, measured speed.
     L. Ten achievements, chosen with a fixed seed, read against their
        tests; a flagged run sets no lesson best.
     N. The owner's answers on the audit's four questions: the account
        service tops a day's drop up to the larger, the challenges' days
        count days with a run ("Type on 20 days"), every level band reads
        "60 up to 65 wpm", and the speed achievements need a run of 100
        characters or more.
   Browser (BASE_URL):
     M. The Ranks page at 29.6 wpm: "Level 6, at 29.6 wpm." and "Scout
        begins at level 7, 30 wpm: 0.4 wpm to go."

   Run: node scripts/check-progress-math.mjs
        BASE_URL=http://127.0.0.1:8765 node scripts/check-progress-math.mjs */

import { readFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import * as U from "../src/assets/js/util/speed-unit.js";
import * as M from "../src/assets/js/engine/missions.js";
import * as F from "../src/assets/js/engine/field-report.js";
import * as D from "../src/assets/js/engine/depot.js";
import * as RC from "../src/assets/js/engine/run-counts.js";
import * as BO from "../src/assets/js/lb/boards.js";
import * as PU from "../src/assets/js/lb/picker-ui.js";
import * as CD from "../src/assets/js/lb/countdown.js";
import { ALL_ACHIEVEMENTS } from "../src/assets/js/engine/achievements.js";
import { mergeRemote, toBlob } from "../src/assets/js/sync/merge.js";
import { localDayIso } from "../src/assets/js/util/format.js";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const B = (process.env.BASE_URL || "").replace(/\/$/, "");
const read = (p) => { try { return readFileSync(join(ROOT, p), "utf8"); } catch { return ""; } };
let fails = 0;
const chk = (ok, name, extra = "") => {
  console.log(`  ${ok ? "PASS" : "FAIL"}  ${name}${extra !== "" && extra != null ? "  " + String(extra).slice(0, 400) : ""}`);
  if (!ok) fails++;
};
const tryIt = (f) => { try { return f(); } catch (e) { return `threw: ${String(e && e.message || e).slice(0, 120)}`; } };
const ach = (id) => ALL_ACHIEVEMENTS.find((a) => a.id === id);
const run = (at, more = {}) => ({ id: `r${Math.random().toString(36).slice(2, 9)}`, at, mode: "time", wpm: 50, acc: 97, chars: 300, ms: 60000, ...more });
const atDay = (y, m, d, h = 10, mi = 0) => new Date(y, m - 1, d, h, mi).toISOString();

/* ---------------------------------------------------------------- A */
console.log("## A. Rank speeds never round up");
{
  const has = typeof U.floorText === "function" && typeof U.gapText === "function" && typeof U.thresholdText === "function";
  chk(has && U.floorText(29.996) === "29.99 wpm" && U.floorText(29.96) === "29.96 wpm" && U.floorText(29.6) === "29.60 wpm" && U.floorText(64.9) === "64.90 wpm" && U.floorText(36) === "36.00 wpm" && U.floorText(29.996, "wpm", 0) === "29 wpm",
    "a measured speed is floored to two places (whole with Show decimals off), never rounded up", has ? [U.floorText(29.96), U.floorText(64.9)].join(" | ") : "no floorText");
  chk(has && U.gapText(29.6, 30) === "0.40 wpm" && U.gapText(25.6, 30) === "4.40 wpm" && U.gapText(29.96, 30) === "0.04 wpm" && U.gapText(29.996, 30) === "0.01 wpm" && U.gapText(30, 30) === "" && U.gapText(29.6, 30, "wpm", 0) === "1 wpm",
    "the way to the next rank comes from the two numbers shown: 29.60 to 30 is 0.40 wpm", has ? [U.gapText(29.6, 30), U.gapText(25.6, 30)].join(" | ") : "");
  chk(has && U.thresholdText(30) === "30 wpm" && U.thresholdText(30, "wps") === "0.5 wps" && U.thresholdText(35, "cps") === "2.92 cps" && U.floorText(34.9, "cps") === "2.90 cps" && U.gapText(34.9, 35, "cps") === "0.02 cps",
    "in another unit the two numbers are written to the same place, so they still add up", has ? [U.thresholdText(35, "cps"), U.floorText(34.9, "cps"), U.gapText(34.9, 35, "cps")].join(" | ") : "");
  const tid = "qwerty|keyboard";
  const p = {
    sessions: [run(atDay(2026, 11, 24))],
    daily: { "2026-11-24": { sessions: 1, timeMs: 60000, chars: 300 } },
    skill: { tracks: { [tid]: { cur: { l: 6, w: 29.6, at: 1 } } }, days: { "2026-11-20": { [tid]: [0, 28.4, 6] }, "2026-11-24": { [tid]: [0, 29.6, 6] } } },
  };
  const r = F.fieldReport(p, "2026-11-23", { now: new Date(2026, 11, 1), speed: (w) => U.speedText(w) });
  const line = r && r.body.find((x) => /begins at/.test(x));
  chk(line === "You held the rank of Lookout. Scout begins at 30 wpm. Your measured speed is 29.60 wpm.", "the field report at 29.6 wpm says 29.60, not 30, beside Scout's 30", line);
  const src = read("src/assets/js/pages/ranks-page.js");
  chk(/floorText\(wpm, unit\)/.test(src) && /gapText\(wpm, floor, unit\)/.test(src) && !/Math\.ceil\(floor - wpm\)/.test(src), "the Ranks page writes your speed with floorText and the way to go with gapText");
}

/* ---------------------------------------------------------------- B */
console.log("\n## B. Each run that set a personal best counts");
{
  /* Three bests in a row on one 30-second test, Monday to Wednesday: the
     setup's record is Wednesday's alone, but three runs set a best. */
  const key = "time:30|en-1k||standard|qwerty";
  const days = { "2026-11-23": { sessions: 1, timeMs: 30000, chars: 150, pbs: 1 }, "2026-11-24": { sessions: 1, timeMs: 30000, chars: 160, pbs: 1 }, "2026-11-25": { sessions: 1, timeMs: 30000, chars: 170, pbs: 1 } };
  const p = { daily: days, sessions: [], testBests: { [key]: { wpm: 68, at: atDay(2026, 11, 25) } } };
  const m = { kind: "weekly", key: "2026-11-23", id: "weekly:2026-11-23", from: "2026-11-23", to: "2026-11-29", tasks: [{ t: "pb", n: 3 }], all: true };
  const got = M.progressOf(m, M.indexProfile(p), new Date(2026, 10, 29, 12)).tasks[0];
  chk(got.count === 3 && got.met, "three bests on one setup in three days are three of three", got.progress);
  /* A day from before the counter: its standing bests, as before. */
  const old = { daily: { "2026-11-02": { sessions: 2, timeMs: 60000, chars: 300 } }, sessions: [], testBests: { a: { wpm: 50, at: atDay(2026, 11, 2) }, b: { wpm: 40, at: atDay(2026, 11, 2, 11) } } };
  const mo = { kind: "monthly", key: "2026-11", id: "monthly:2026-11", from: "2026-11-01", to: "2026-11-30", tasks: [{ t: "pb", n: 5 }], all: true };
  chk(M.progressOf(mo, M.indexProfile(old), new Date(2026, 10, 30, 12)).tasks[0].count === 2, "a day from before release 243 counts its standing bests");
  /* The recorder keeps the tally, and sync adds it up. */
  const day = { sessions: 1 };
  const t = tryIt(() => (RC.tallyRun ? RC.tallyRun(day, run(atDay(2026, 11, 25), { acc: 100 }), true) : null));
  chk(t && t.pbs === 1 && t.perfect === 1, "a run that set a best adds one to its day's pbs", JSON.stringify(t));
  const rec = read("src/assets/js/engine/session-recorder.js");
  chk(/tallyRun\(day, entry, meta\.newBest \|\| meta\.newQuoteBest\)/.test(rec), "the recorder tallies each saved run, a best of a test or of a quote alike");
  const prof = (daily) => ({ id: "p1", name: "Me", version: 9, daily, sessions: [], lifetime: {}, settings: {}, preferences: {} });
  const A = prof({ "2026-11-25": { sessions: 2, timeMs: 1, chars: 1, pbs: 1, perfect: 2 } });
  const Bp = prof({ "2026-11-25": { sessions: 1, timeMs: 1, chars: 1, pbs: 2, dictation: 1, p_morse: 1 } });
  const merged = tryIt(() => mergeRemote(A, [toBlob(Bp, "devB", "2026-11-25T12:00:00.000Z")], { deviceId: "devA" }));
  const d = merged && merged.daily && merged.daily["2026-11-25"];
  chk(d && d.pbs === 3 && d.perfect === 2 && d.dictation === 1 && d.p_morse === 1 && d.sessions === 3, "sync adds up the day's tallies from two devices", JSON.stringify(d));
}

/* ---------------------------------------------------------------- C */
console.log("\n## C. The coin line names every kind that paid");
{
  const before = { earned: [], drops: [] };
  const a = D.coinsEarned(before, { earned: [{ id: "daily:2026-11-30", kind: "daily", coins: 10 }], drops: [{ day: "2026-11-30", coins: 17 }] });
  chk(a && a.n === 27 && a.reason === "for today's mission and a drop", "a daily mission and a drop on one run", JSON.stringify(a));
  const b = D.coinsEarned(before, { earned: [{ id: "daily:2026-11-30", kind: "daily", coins: 10 }, { id: "weekly:2026-11-30", kind: "weekly", coins: 50 }], drops: [] });
  chk(b && b.n === 60 && b.reason === "for today's and this week's missions", "daily and weekly together", JSON.stringify(b));
  const c = D.coinsEarned(before, { earned: [{ id: "weekly:2026-11-30", kind: "weekly", coins: 50 }, { id: "campaign:2026-11-30", kind: "campaign", coins: 50 }, { id: "ach:x", kind: "achievement", coins: 10 }], drops: [] });
  chk(c && c.n === 110 && c.reason === "for this week's mission, this week's campaign, and an achievement", "three kinds, with the serial comma", JSON.stringify(c));
  const e = D.coinsEarned(before, { earned: [], drops: [{ day: "2026-11-30", coins: 7 }] });
  chk(e && e.reason === "from a drop", "a drop alone, as it was", JSON.stringify(e));
}

/* ---------------------------------------------------------------- D */
console.log("\n## D. One countdown format");
{
  const left = 47.9 * 3600000;
  chk(BO.resetText(left) === "Resets in 1 d 23 h" && PU.leftShort(left) === "1 d 23 h", "47.9 hours is 1 d 23 h on every board, never \"1 day\"", `${BO.resetText(left)} | ${PU.leftShort(left)}`);
  chk(BO.resetText(5 * 3600e3 + 12 * 60e3) === "Resets in 5 h 12 min" && BO.resetText(12 * 60e3) === "Resets in 12 min" && BO.resetText(49 * 864e5) === "Resets in 49 d 0 h" && BO.resetText(0) === "",
    "5 h 12 min, 12 min, and the days with their hours", BO.resetText(49 * 864e5));
  const lines = CD.hubLines(Date.parse("2026-11-21T10:00:00Z"));
  chk(lines.every((l) => /resets? in (\d+ d \d+ h|\d+ h \d+ min|\d+ min), /.test(l.live)), "the hub's lines say it the same way", lines.map((l) => l.live).join(" | "));
  const rt = read("src/assets/js/lb/reset-text.js");
  chk(/export function leftShort/.test(rt) && /export \{ resetText \} from "\.\/reset-text\.js"/.test(read("src/assets/js/lb/boards.js")) && /export \{ leftShort \} from "\.\/reset-text\.js"/.test(read("src/assets/js/lb/picker-ui.js")), "one helper, lb/reset-text.js, behind both names");
}

/* ---------------------------------------------------------------- E */
console.log("\n## E. The usual speed, with fewer than five runs before");
{
  const p = { daily: { "2026-11-30": { sessions: 1, timeMs: 60000, chars: 300 } }, sessions: [run(atDay(2026, 11, 30), { wpm: 20 })] };
  const m = { kind: "daily", key: "2026-11-30", id: "daily:2026-11-30", from: "2026-11-30", to: "2026-11-30", tasks: [{ t: "usual", n: 1 }], all: true };
  const t = M.progressOf(m, M.indexProfile(p), new Date(2026, 10, 30, 12)).tasks[0];
  chk(t.met && t.fallback && t.fallback.t === "runs" && t.text === "Finish one run" && /usual speed shows after five runs, so any run counts for now/.test(t.note || ""), "the task falls back to any run and says so, as the weak-keys task does", `${t.text} | ${t.note}`);
}

/* ---------------------------------------------------------------- F */
console.log("\n## F. The field report counts as missions and Stats do");
{
  const at = (h) => atDay(2026, 11, 23, h);
  const sessions = [];
  for (let i = 0; i < 6; i++) sessions.push(run(at(9 + i), { wpm: 46, acc: 96 }));
  /* A timed test ended after 3 seconds, a modified run, and three runs too short to count. */
  sessions.push(run(at(16), { wpm: 110, acc: 100, chars: 25, ms: 3000, noBest: "early" }));
  sessions.push(run(at(16), { wpm: 90, acc: 100, mods: "mirror" }));
  for (let i = 0; i < 3; i++) sessions.push(run(at(17 + i), { wpm: 40, acc: 90, chars: 20, ms: 4000 }));
  const p = { sessions, daily: { "2026-11-23": { sessions: 11, short: 4, timeMs: 7 * 60000 + 15000, chars: 2185, games: 3, gameMs: 10 * 60000, gameChars: 400 } } };
  const r = F.fieldReport(p, "2026-11-23", { now: new Date(2026, 11, 1) });
  chk(r && r.body[0] === "You typed for seven minutes on one day: seven runs and three rounds of games.", "seven runs that count, the games' rounds apart, and no game time in the time typed", r && r.body[0]);
  chk(r && r.body[1] === "Your best run was 46.00 wpm at 96% accuracy, a timed test, on Monday.", "the best run leaves out the early end and the modified run", r && r.body[1]);
  const games = F.fieldReport({ sessions: [], daily: { "2026-11-24": { sessions: 0, timeMs: 0, chars: 0, games: 2, gameMs: 120000, gameChars: 100 } } }, "2026-11-23", { now: new Date(2026, 11, 1) });
  chk(games && games.body[0] === "You played two rounds of games.", "a week of games alone says so", games && games.body[0]);
}

/* ---------------------------------------------------------------- G */
console.log("\n## G. Achievements read uncapped totals");
{
  const sessions = [];
  for (let i = 0; i < 1000; i++) sessions.push(run(new Date(2026, 10, 1 + (i % 29), 10, i % 60).toISOString(), i < 60 ? { noBest: "ranked" } : {}));
  const daily = {};
  for (let d = 1; d <= 29; d++) daily[`2026-11-${String(d).padStart(2, "0")}`] = { sessions: 60, timeMs: 3600000, chars: 18000, ranked: d <= 24 ? 5 : 0 };
  const p = { sessions, daily, lifetime: { sessions: 1740 } };
  chk(ach("ranked-100").test(p) === true && ach("ranked-50").test(p) === true, "120 ranked runs in the day's totals earn A hundred ranked runs, with only 60 kept");
  const tally = (field, n) => ({ sessions: [run(atDay(2026, 11, 2))], daily: { "2026-11-01": { sessions: n, timeMs: 1, chars: 1, [field]: n } } });
  const cases = [["acc100-runs-50", "perfect", 50], ["dictation-25", "dictation", 25], ["missed-drill-25", "missed", 25], ["puzzle-morse-25", "p_morse", 25], ["puzzle-math-25", "p_math", 25], ["puzzle-proverb-25", "p_proverb", 25]];
  const bad = cases.filter(([id, f, n]) => !(ach(id).test(tally(f, n)) === true && ach(id).test(tally(f, n - 1)) === false)).map((c) => c[0]);
  chk(!bad.length, "Fifty perfect runs and the 25-run counters read the day's tallies, at their numbers and not one under", bad.join(", "));
  const kept = { sessions: Array.from({ length: 50 }, (_, i) => run(atDay(2026, 10, 1, 10, i), { acc: 100 })), daily: { "2026-11-01": { sessions: 3, timeMs: 1, chars: 1, perfect: 3 } } };
  chk(ach("acc100-runs-50").test(kept) === true, "the kept runs still count when the tallies, new, hold fewer");
}

/* ---------------------------------------------------------------- H */
console.log("\n## H. A day of practice is a day with a run");
{
  const p = { daily: { "2026-11-24": { sessions: 0, timeMs: 0, chars: 0, games: 4, gameMs: 60000, gameChars: 200 }, "2026-11-25": { sessions: 1, timeMs: 60000, chars: 300 } }, sessions: [run(atDay(2026, 11, 25))] };
  const m = { kind: "weekly", key: "2026-11-23", id: "weekly:2026-11-23", from: "2026-11-23", to: "2026-11-29", tasks: [{ t: "days", n: 4 }], all: true };
  const t = M.progressOf(m, M.indexProfile(p), new Date(2026, 10, 29, 12)).tasks[0];
  chk(t.count === 1, "a day of games alone does not count toward Practice on N days, as the streak and the achievements have it", t.progress);
}

/* ---------------------------------------------------------------- I */
console.log("\n## I. Sync keeps the larger drop of a day");
{
  const prof = (drops) => ({ id: "p1", name: "Me", version: 9, daily: {}, sessions: [], lifetime: {}, settings: {}, preferences: {}, depot: { drops } });
  const A = prof({ "2026-11-30": { n: 20, at: "2026-11-30T10:00:00.000Z" } });
  const Bp = prof({ "2026-11-30": { n: 7, at: "2026-11-30T09:00:00.000Z" } });
  const now = new Date(2026, 10, 30, 12);
  const before = D.ledgerOf(A, now).balance;
  const onA = tryIt(() => mergeRemote(A, [toBlob(Bp, "devB", "2026-11-30T12:00:00.000Z")], { deviceId: "devA" }));
  const onB = tryIt(() => mergeRemote(Bp, [toBlob(A, "devA", "2026-11-30T12:00:00.000Z")], { deviceId: "devB" }));
  const a = onA && onA.depot ? D.ledgerOf(onA, now).balance : NaN, b = onB && onB.depot ? D.ledgerOf(onB, now).balance : NaN;
  chk(before === 20 && a === 20 && b === 20, "device A's 20 stays 20 after it syncs with device B's 7, and B rises to 20", `${before} -> A ${a}, B ${b}`);
  const m = D.mergeDepot({ drops: { d: { n: 9, at: "2026-11-30T09:00:00.000Z" } } }, { drops: { d: { n: 9, at: "2026-11-30T08:00:00.000Z" } } });
  chk(m.drops.d && m.drops.d.n === 9 && m.drops.d.at === "2026-11-30T08:00:00.000Z", "a tie keeps the earlier time");
}

/* ---------------------------------------------------------------- J */
console.log("\n## J. The activity grid runs Monday to Sunday");
{
  const made = [];
  const mk = (tag) => { const e = { tag, attrs: {}, style: {}, textContent: "", setAttribute(k, v) { this.attrs[k] = String(v); }, getAttribute(k) { return this.attrs[k]; }, appendChild(c) { made.push(c); return c; } }; return e; };
  globalThis.document = { createElementNS: (ns, tag) => mk(tag) };
  const svg = mk("svg");
  svg.querySelectorAll = () => [];
  Object.defineProperty(svg, "innerHTML", { set() { made.length = 0; }, get() { return ""; } });
  const { renderContribution } = await import("../src/assets/js/stats/viz-contribution.js");
  renderContribution(svg, {}, { view: "week", anchorIso: "2026-11-26" });
  const cells = made.filter((e) => e.tag === "rect").map((e) => e.attrs["data-iso"]);
  const first = cells[0] ? new Date(`${cells[0]}T12:00:00`).getDay() : -1;
  const labels = made.filter((e) => e.tag === "text").map((e) => e.textContent);
  chk(first === 1 && cells[7] === "2026-11-23", "each column begins on a Monday", cells.slice(0, 8).join(","));
  chk(labels.join(" ") === "Mon Tue Wed Thu Fri Sat Sun", "its rows are named Mon to Sun", labels.join(" "));
  delete globalThis.document;
}

/* ---------------------------------------------------------------- K */
console.log("\n## K. The words");
{
  const guide = read("src/_includes/partials/guide/xp-and-levels.md"), ranks = read("src/ranks.njk");
  chk(/Level 13 is 60 up to 65 wpm\./.test(guide) && /is \{\{ rankRules\.example\.from \}\} up to \{\{ rankRules\.example\.to \}\} wpm\./.test(ranks), "level 13 is 60 up to 65 wpm, in the guide and on the Ranks page");
  const said = [guide, ranks, read("src/assets/js/stats/skill-view.js").split("\n").filter((l) => /line:/.test(l)).join("\n"), ALL_ACHIEVEMENTS.map((a) => a.desc).join("\n")].join("\n");
  chk(!/effective speed/i.test(said) && /measured speed/.test(guide) && /<th scope="row">Speed<\/th><td>How fast you type/.test(ranks), "one name for the number: measured speed", (said.match(/.{0,40}effective speed.{0,20}/i) || [""])[0]);
}

/* ---------------------------------------------------------------- L */
console.log("\n## L. Ten achievements against their tests");
{
  /* Chosen once with a fixed seed (243) and read by hand: each
     description says what its test asks. Listed, so the sample is the
     same for whoever reads it again. */
  let seed = 243;
  const rnd = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  const list = ALL_ACHIEVEMENTS.filter((a) => !a.retired);
  const picked = new Set();
  while (picked.size < 10) picked.add(list[Math.floor(rnd() * list.length)].id);
  console.log(`  (sample: ${[...picked].join(", ")})`);
  const t = (id, p) => ach(id).test({ sessions: [], daily: {}, lifetime: {}, ...p });
  const ok = [
    t("mods-15", { sessions: Array.from({ length: 15 }, (_, i) => run(atDay(2026, 11, 1, 10, i), { mods: `m${i}` })) }) && !t("mods-15", { sessions: Array.from({ length: 14 }, (_, i) => run(atDay(2026, 11, 1, 10, i), { mods: `m${i}` })) }),
    t("runs-morning-50", { hourly: { "2026-11-01T05": { sessions: 25 }, "2026-11-01T11": { sessions: 25 } } }) && !t("runs-morning-50", { hourly: { "2026-11-01T12": { sessions: 50 } } }),
    t("lesson-wpm-80", { lessonBests: { 3: { wpm: 80 } } }) && !t("lesson-wpm-80", { lessonBests: { 3: { wpm: 79.9 } } }),
    t("clean-120-100", { sessions: [run(atDay(2026, 11, 1), { wpm: 120, acc: 100, chars: 100 })] }) && !t("clean-120-100", { sessions: [run(atDay(2026, 11, 1), { wpm: 120, acc: 100, chars: 99 })] }),
    t("speed-and-acc", { sessions: [run(atDay(2026, 11, 1), { wpm: 80, acc: 98 })] }) && !t("speed-and-acc", { sessions: [run(atDay(2026, 11, 1), { wpm: 80, acc: 98, noBest: "early" })] }),
  ];
  chk(ok.every(Boolean), "the sample's countable ones pass at their number and fail under it", ok.join(","));
  const boot = read("src/assets/js/pages/practice-boot.js");
  chk(/if \(passed && !result\.suspect && \(!best \|\| result\.wpm > best\.wpm\)\) \{\s*setLessonBest/.test(boot), "a flagged run sets no lesson best, so Clear a lesson at 80 wpm is never earned by one");
}

/* ---------------------------------------------------------------- N */
console.log("\n## N. The four answers");
{
  const tp = read("workers/api/src/social/trading-post.ts");
  chk(/c\.ref\.startsWith\("drop:"\) && have\.has\(c\.ref\) && c\.coins > /.test(tp) && /UPDATE trade_credits SET coins = \?, at = \? WHERE user_id = \? AND ref = \? AND coins = \?/.test(tp)
    && /topped up once \(release 243\)/.test(read("workers/api/test/trading-post.test.ts")),
    "the account service tops a day's drop up to the larger reported, once, with a Worker test");
  chk(/\{% if site\.accounts\.enabled %\} If two of your devices each find a crate on the same day, the larger one is kept\.\{% endif %\}/.test(read("src/_includes/partials/guide/supply-depot.md")), "the guide says so, with accounts only");
  const P = await import("../src/assets/js/engine/periodic.js");
  const t = P.totalsFor({ daily: { "2026-11-01": { sessions: 1, timeMs: 60000, chars: 300 }, "2026-11-02": { sessions: 0, games: 3, gameMs: 60000, gameChars: 200 } } }, "2026-11");
  chk(t.days === 1 && t.words === 100 && P.goalText({ kind: "days", amount: 20 }) === "Type on 20 days" && ach("year-days-100").desc === "Type on 100 days in one calendar year.",
    "a challenge's day is a day with a run, and it says \"Type on 20 days\"; the games' words still count", JSON.stringify(t));
  const XV = await import("../src/assets/js/stats/xp-view.js");
  chk(XV.bandWords(13, "wpm") === "60 up to 65 wpm", "every level band reads 60 up to 65 wpm, Stats' line and the results card's alike", XV.bandWords(13, "wpm"));
  const fast = (chars) => ({ sessions: [run(atDay(2026, 11, 1), { wpm: 85, acc: 99, cons: 92, chars, lang: "punctuation", rule: "master" })], daily: {}, lifetime: {} });
  const ids = ["speed-and-acc", "punctuation-master", "cons-90-80", "master-60"];
  const bad = ids.filter((id) => !(ach(id).test(fast(100)) && !ach(id).test(fast(99)) && /100 characters or more/.test(ach(id).desc)));
  chk(!bad.length, "a speed achievement needs a run of 100 characters or more, and its description says so", bad.join(", "));
}

/* ---------------------------------------------------------------- M */
if (B) {
  console.log("\n## M. The Ranks page in a browser");
  const { chromium } = await import("./lib/gate-browser.mjs");
  const browser = await chromium.launch();
  const errors = [];
  try {
    const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: "block" });
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(String(e).slice(0, 200)));
    await p.goto(`${B}/privacy/`, { waitUntil: "load" });
    await p.evaluate(async () => {
      const m = await import("/assets/js/profiles.js");
      const at = Math.round(Date.now() / 60000);
      m.updateActive((x) => {
        x.skill = { tracks: { "qwerty|keyboard": { pace: [0, 0, 0, 0, 0, 0], keys: {}, bg: {}, runs: [0, 0, 0], at, cur: { x: 4000, w: 29.6, l: 6, p: [2960, 500, 500, 40], at } } }, days: {}, peak: 6 };
        x.sessions = [{ id: "s_pm1", at: new Date().toISOString(), mode: "time", wpm: 31, raw: 32, acc: 98, chars: 250, correctChars: 245, errors: 5, ms: 60000, layout: "qwerty" }];
        return x;
      });
    });
    await p.goto(`${B}/ranks/`, { waitUntil: "load" });
    await p.waitForFunction(() => { const c = document.querySelector("[data-ranks-you]"); return c && !c.hidden; }, null, { timeout: 8000 }).catch(() => {});
    const got = await p.evaluate(() => ({ level: (document.querySelector("[data-ranks-you-level]") || {}).textContent, next: (document.querySelector("[data-ranks-you-next]") || {}).textContent }));
    chk(got.level === "Level 6, at 29.60 wpm." && got.next === "Scout begins at level 7, 30 wpm: 0.40 wpm to go.", "29.6 wpm reads 29.60, with 0.40 wpm to go to Scout", JSON.stringify(got));
    await ctx.close();
  } finally { await browser.close(); }
  chk(!errors.length, "no page errors", errors.join(" | "));
}

console.log(`\n${fails ? `${fails} FAILED` : "all passed"}`);
process.exit(fails ? 1 : 0);
