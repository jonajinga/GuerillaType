import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { recordService, seasonPlaces, sweepService } from "../src/lb/service.js";
import { recordTime } from "../src/lb/time-skill.js";
import { recordSeason } from "../src/lb/honors.js";
import {
  ACC_FLOOR, MILESTONE_COINS, MILESTONE_POINTS, MILESTONES_A_WEEK, WEEK_COIN_CAP,
  breakdownText, cleanPost, dayEnd, dayOf, isDayKey, milestoneLine, milestonesOf, nextMilestone, pointsOf, seasonOfWeek, shiftWeek, weekOf, weekStart,
} from "../../../src/assets/js/engine/service.js";
import { activeClock, activeMsOfLog, readLog, EVEN_KEYS, GAP_CAP_MS } from "../../../src/assets/js/engine/active-time.js";
import { periodOf } from "../../../src/assets/js/engine/ranked.js";
import { typedMs } from "../../../src/assets/js/engine/time-skill.js";
import { anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";

/* Service, the effort board (release 311; engine/service.js): a point a
   second of active typing, a point off a percent of accuracy under 100,
   nothing under 85% or for timing no person could produce; weeks from
   Monday 00:00 UTC; milestones of 3,600 points paying 20 coins, up to
   100 a week, through the Trading Post's ledger. */

beforeEach(async () => {
  await clearAll();
  await env.DB.batch([env.DB.prepare("DELETE FROM service_points"), env.DB.prepare("DELETE FROM service_clock")]).catch(() => {});
});

type Who = Awaited<ReturnType<typeof signIn>>;
const iso = (ms: number) => new Date(ms).toISOString();
/* A post: `ms` of active time ending `ago` ms before now. */
const post = (ms: number, acc = 99, ago = 0, extra: Record<string, unknown> = {}) =>
  ({ ms, acc, keys: Math.round((ms / 1000) * 5), even: false, at: iso(Date.now() - ago), ...extra });
const send = async (w: Who, body: unknown) => {
  const r = await call("POST", "/service/run", w.h, body);
  return { status: r.status, out: await r.json<any>().catch(() => null) };
};
const board = async (win = "week", h: Record<string, string> = anonHeaders()) => {
  const r = await call("GET", `/service?window=${win}`, h);
  return { status: r.status, out: await r.json<any>().catch(() => null) };
};
const rows = async (w: Who) =>
  (await env.DB.prepare("SELECT period, pts, ms, runs FROM service_points WHERE user_id = ? ORDER BY period").bind(w.u.id).all<any>()).results;

describe("the points", () => {
  it("a point a second of active typing, a point off a percent under 100", () => {
    expect(pointsOf({ activeMs: 27_400, acc: 99 })).toEqual({ points: 26, time: 27, off: 1, acc: 99, why: null });
    expect(pointsOf({ activeMs: 60_000, acc: 100 }).points).toBe(60);
    expect(pointsOf({ activeMs: 60_000, acc: 99.6 }).points).toBe(59);   // whole percents, rounded down
    expect(pointsOf({ activeMs: 60_000, acc: 90 }).points).toBe(50);
    expect(pointsOf({ activeMs: 5_000, acc: 90 }).points).toBe(0);       // never below nothing
    expect(breakdownText(pointsOf({ activeMs: 27_400, acc: 99 }))).toBe("+27 time typing, −1 accuracy at 99%");
    expect(breakdownText(pointsOf({ activeMs: 40_000, acc: 100 }))).toBe("+40 time typing");
  });

  it("nothing at all under 85% accuracy", () => {
    expect(ACC_FLOOR).toBe(85);
    expect(pointsOf({ activeMs: 600_000, acc: 85 }).points).toBe(585);
    const under = pointsOf({ activeMs: 600_000, acc: 84.9 });
    expect(under.points).toBe(0);
    expect(under.why).toBe("accuracy");
  });

  it("nothing for timing no person could produce: evenly timed keys, or a speed over the flag", () => {
    expect(pointsOf({ activeMs: 600_000, acc: 100, even: true })).toMatchObject({ points: 0, why: "timing" });
    expect(pointsOf({ activeMs: 600_000, acc: 100, suspect: true })).toMatchObject({ points: 0, why: "timing" });
    /* A script's keys, 120 ms apart for EVEN_KEYS keys. */
    const robot = activeClock();
    for (let i = 0; i <= EVEN_KEYS; i++) robot.key(i * 120);
    expect(robot.even).toBe(true);
    /* A person's keys, spread by a third of their mean. */
    const person = activeClock();
    let t = 0;
    for (let i = 0; i <= EVEN_KEYS * 3; i++) { t += 120 + ((i * 37) % 80) - 40; person.key(t); }
    expect(person.even).toBe(false);
    /* The service: keystrokes faster than a person types count nothing. */
    const fast = cleanPost({ ms: 60_000, acc: 100, keys: 60 * 30, even: false, at: iso(Date.now()) })!;
    expect(fast.tooFast).toBe(true);
  });

  it("active time: a gap counts a second at most, a pause nothing", () => {
    expect(GAP_CAP_MS).toBe(1000);
    const P = String.fromCharCode(3);
    /* First key 0, then 200, 5,000 (counted as 1,000), a pause, and 300 after it. */
    const log: [string, number][] = [["a", 0], ["b", 200], ["c", 5000], [P, 700], ["d", 9000], ["e", 300]];
    expect(activeMsOfLog(log)).toBe(200 + 1000 + 300);
    /* Read in two pieces, the second reads on from the first's last key. */
    const one = readLog(log.slice(0, 3));
    const two = readLog(log, 3);
    expect(one.ms + two.ms).toBe(1500);
    /* The time-typed board counts the same: active time, never more than the run. */
    expect(typedMs({ board: "time-60", ms: 60_000, acc: 99, active: 52_000 })).toBe(52_000);
    expect(typedMs({ board: "time-60", ms: 60_000, acc: 99 })).toBe(60_000);
    expect(typedMs({ board: "time-60", ms: 60_000, acc: 99, active: 90_000 })).toBe(60_000);
  });
});

describe("weeks and milestones", () => {
  it("weeks run from Monday 00:00 UTC, as the boards' weeks do", () => {
    const sunday = Date.UTC(2026, 11, 6, 23, 59, 59);
    const monday = Date.UTC(2026, 11, 7, 0, 0, 0);
    expect(weekOf(sunday)).toBe(periodOf("week", sunday));
    expect(weekOf(monday)).toBe(periodOf("week", monday));
    expect(weekOf(monday)).not.toBe(weekOf(sunday));
    expect(weekStart(weekOf(monday))).toBe(monday);
    expect(shiftWeek(weekOf(monday), -1)).toBe(weekOf(sunday));
    for (const y of [2026, 2027, 2030]) for (let d = 0; d < 400; d += 3) {
      const t = Date.UTC(y, 0, 1) + d * 86_400_000;
      expect(weekOf(t)).toBe(periodOf("week", t));
    }
    expect(seasonOfWeek("2026-W40")).toBe("2026-Q3");   // its Monday is September 28
    expect(seasonOfWeek("2026-W41")).toBe("2026-Q4");
  });

  it("20 coins for every 3,600 points, up to 100 a week", () => {
    expect([MILESTONE_POINTS, MILESTONE_COINS, WEEK_COIN_CAP, MILESTONES_A_WEEK]).toEqual([3600, 20, 100, 5]);
    expect(milestonesOf(3599)).toBe(0);
    expect(milestonesOf(3600)).toBe(1);
    expect(milestonesOf(7300)).toBe(2);
    expect(milestonesOf(100_000)).toBe(5);
    expect(milestoneLine(3500, 3700)).toBe("Service milestone: +20 coins");
    expect(milestoneLine(3700, 3800)).toBeNull();
    expect(milestoneLine(17_000, 30_000)).toBe("Service milestone: +20 coins");   // the fifth, then the cap
    expect(milestoneLine(18_000, 30_000)).toBeNull();
    expect(nextMilestone(5400)).toEqual({ reached: 1, capped: false, next: 7200, left: 1800, pct: 50 });
    expect(nextMilestone(18_000).capped).toBe(true);
  });
});

describe("POST /service/run and the board", () => {
  it("counts a run's points by its own rules, by day, week, season and all time", async () => {
    const a = await signIn();
    const r = await send(a, post(60_000, 98, 300_000));
    expect(r.status).toBe(200);
    expect(r.out).toMatchObject({ ok: true, points: 58, week: weekOf(Date.now()), weekPoints: 58 });
    const week = weekOf(Date.now());
    expect(await rows(a)).toEqual(expect.arrayContaining([
      { period: dayOf(Date.now()), pts: 58, ms: 60_000, runs: 1 },
      { period: week, pts: 58, ms: 60_000, runs: 1 },
      { period: seasonOfWeek(week), pts: 58, ms: 60_000, runs: 1 },
      { period: "all", pts: 58, ms: 60_000, runs: 1 },
    ]));
    /* A run under the floor adds its time and no points. */
    const low = await send(a, post(30_000, 80, 180_000));
    expect(low.out).toMatchObject({ ok: true, points: 0, why: "accuracy" });
    /* A piece of a long run adds points and time, and no run. */
    await send(a, post(60_000, 100, 0, { piece: true }));
    const all = (await rows(a)).find((x: any) => x.period === "all");
    expect(all).toEqual({ period: "all", pts: 118, ms: 150_000, runs: 2 });
  });

  it("refuses a post that is not one the page sends, or whose time overlaps the last one", async () => {
    const a = await signIn();
    for (const bad of [{}, post(500), post(60_000, 101), post(3 * 3600_000), { ...post(60_000), keys: 0 }, { ...post(60_000), at: iso(Date.now() + 3600_000) }, { ...post(60_000), at: iso(Date.now() - 3 * 86_400_000) }]) {
      expect((await send(a, bad)).status).toBe(400);
    }
    expect((await send(a, post(60_000, 99, 0))).out.ok).toBe(true);
    /* A minute's run that ended 30 seconds ago began before the last one ended. */
    expect((await send(a, post(60_000, 99, 30_000))).out).toEqual({ ok: false, reason: "overlap" });
    /* So the time counted can never pass the time that passed. */
    const all = (await rows(a)).find((x: any) => x.period === "all");
    expect(all.ms).toBe(60_000);
    expect((await call("POST", "/service/run", anonHeaders(), post(60_000))).status).toBe(401);
  });

  it("the board: most points first, this week, last week and all time, without people who post nothing", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await send(a, post(120_000, 100));
    await send(b, post(300_000, 99));
    await send(c, post(60_000, 70));   // under the floor: no points, no row on the board
    const w = await board("week");
    expect(w.status).toBe(200);
    expect(w.out.entries.map((e: any) => [e.rank, e.handle, e.points, e.ms])).toEqual([[1, b.u.handle, 299, 300_000], [2, a.u.handle, 120, 120_000]]);
    expect(w.out.total).toBe(2);
    expect(Date.parse(w.out.resetsAt)).toBe(weekStart(shiftWeek(weekOf(Date.now()), 1)!));
    /* Signed in: your place, and your week whether or not you are on it. */
    const mine = await board("week", c.h);
    expect(mine.out.me).toBeNull();
    expect(mine.out.mine).toMatchObject({ points: 0, ms: 60_000, runs: 1, milestones: 0 });
    const own = await board("week", a.h);
    expect(own.out.me).toEqual({ rank: 2, points: 120, ms: 120_000 });
    expect((await board("all")).out.entries.length).toBe(2);
    expect((await board("last")).out.entries.length).toBe(0);
    expect((await board("month")).status).toBe(400);
    expect((await board("month")).out.message).toBe("Service shows today, this week, last week or all time.");
    /* Post my runs to the boards off: off the board, still counted for the coins. */
    await env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'boards', ?)").bind(b.u.id, iso(Date.now())).run();
    expect((await board("week")).out.entries.map((e: any) => e.handle)).toEqual([a.u.handle]);
  });

  it("a new week starts from nothing; last week is kept, and older weeks are swept", async () => {
    const a = await signIn();
    const now = Date.now();
    const lastWeek = now - 7 * 86_400_000;
    expect(await recordService(env, a.u.id, post(60_000, 100), now)).toMatchObject({ points: 60 });
    /* Written as last week's and an older week's rows. */
    const old = shiftWeek(weekOf(now), -3)!;
    await env.DB.batch([
      env.DB.prepare("INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, 500, 500000, 3, ?)").bind(weekOf(lastWeek), a.u.id, iso(lastWeek)),
      env.DB.prepare("INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, 900, 900000, 3, ?)").bind(old, a.u.id, iso(lastWeek)),
    ]);
    expect((await board("week")).out.entries[0].points).toBe(60);
    expect((await board("last")).out.entries[0].points).toBe(500);
    await sweepService(env, now);
    const periods = (await rows(a)).map((r: any) => r.period);
    expect(periods).toContain(weekOf(now));
    expect(periods).toContain(weekOf(lastWeek));
    expect(periods).not.toContain(old);
    expect(periods).toContain("all");
  });

  it("the day's board: a run counts in the day and the week, and it resets at the next 00:00 UTC", async () => {
    const a = await signIn(), b = await signIn();
    await send(a, post(60_000, 100, 300_000));
    await send(b, post(120_000, 100, 300_000));
    const now = Date.now();
    const d = await board("day", a.h);
    expect(d.status).toBe(200);
    expect(d.out).toMatchObject({ window: "day", period: dayOf(now), total: 2 });
    expect(d.out.entries.map((e: any) => [e.rank, e.handle, e.points])).toEqual([[1, b.u.handle, 120], [2, a.u.handle, 60]]);
    expect(Date.parse(d.out.resetsAt)).toBe(dayEnd(dayOf(now)));
    expect(Date.parse(d.out.resetsAt)).toBeGreaterThan(now);
    expect(Date.parse(d.out.resetsAt) % 86_400_000).toBe(0);
    expect(d.out.me).toEqual({ rank: 2, points: 60, ms: 60_000 });
    expect(d.out.mine).toEqual({ points: 60, ms: 60_000, runs: 1, milestones: null });
    expect((await board("week", a.h)).out.mine).toMatchObject({ points: 60, milestones: 0 });
    /* Public, with no cookie: no me, no mine. */
    const anon = await board("day");
    expect(anon.out.me).toBeUndefined();
    expect(anon.out.entries.length).toBe(2);
    expect(isDayKey(dayOf(now)) && !isDayKey("2026-02-30") && !isDayKey("2026-W49")).toBe(true);
  });

  it("a run from yesterday lands on yesterday's day, and the week's", async () => {
    vi.useFakeTimers({ toFake: ["Date"] });
    /* Midday, so a run ended 30 hours ago is two calendar days back at most. */
    vi.setSystemTime(Date.UTC(2026, 11, 9, 12));
    try {
      const a = await signIn();
      const ago = 20 * 3600_000;
      expect((await send(a, post(60_000, 100, ago))).out.ok).toBe(true);
      const yesterday = dayOf(Date.now() - ago);
      expect(yesterday).toBe("2026-12-08");
      const keys = (await rows(a)).map((x: any) => x.period);
      expect(keys).toContain("2026-12-08");
      expect(keys).not.toContain("2026-12-09");
      expect((await board("day", a.h)).out.entries.length).toBe(0);
    } finally { vi.useRealTimers(); }
  });

  it("the sweep keeps today and yesterday, drops older days, and leaves weeks, seasons and all time as they were", async () => {
    const a = await signIn();
    const now = Date.now();
    await recordService(env, a.u.id, post(60_000, 100), now);
    const ins = env.DB.prepare("INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, 5, 5000, 1, ?)");
    const days = [dayOf(now - 86_400_000), dayOf(now - 2 * 86_400_000), dayOf(now - 9 * 86_400_000)];
    await env.DB.batch(days.map((k) => ins.bind(k, a.u.id, iso(now))));
    await sweepService(env, now);
    const keys = (await rows(a)).map((x: any) => x.period);
    expect(keys).toContain(dayOf(now));
    expect(keys).toContain(days[0]);
    expect(keys).not.toContain(days[1]);
    expect(keys).not.toContain(days[2]);
    expect(keys).toContain(weekOf(now));
    expect(keys).toContain(seasonOfWeek(weekOf(now)));
    expect(keys).toContain("all");
    /* A week or a season key is never taken for a day, nor a day for them. */
    expect(isDayKey(weekOf(now))).toBe(false);
    expect(isDayKey(seasonOfWeek(weekOf(now)))).toBe(false);
  });

  it("Remove my entries takes Service's rows with it", async () => {
    const a = await signIn();
    await putEntry(a.u.id, "time-15", "all", 50, iso(Date.now() - 60_000));
    await send(a, post(60_000));
    expect((await rows(a)).length).toBe(4);
    expect((await call("DELETE", "/lb/me", a.h)).status).toBeLessThan(300);
    expect((await rows(a)).length).toBe(0);
  });

  it("the season's top three, for its honors", async () => {
    const people = [await signIn(), await signIn(), await signIn(), await signIn()];
    const season = seasonOfWeek(weekOf(Date.now()))!;
    for (const [i, w] of people.entries()) await send(w, post((i + 1) * 60_000, 100));
    const top = await seasonPlaces(env, season);
    expect(top.map((p) => [p.place, p.userId, p.wpm])).toEqual([[1, people[3]!.u.id, 240], [2, people[2]!.u.id, 180], [3, people[1]!.u.id, 120]]);
    expect(top.every((p) => p.board === "service")).toBe(true);
    /* The season's close records them with the ranked boards' places. */
    await env.DB.prepare("DELETE FROM season_closes WHERE season = ?").bind(season).run().catch(() => {});
    expect(await recordSeason(env, season)).toBe(3);
    const honors = (await env.DB.prepare("SELECT board, place, user_id FROM season_honors WHERE season = ? ORDER BY place").bind(season).all<any>()).results;
    expect(honors.map((h: any) => [h.board, h.place, h.user_id])).toEqual([["service", 1, people[3]!.u.id], ["service", 2, people[2]!.u.id], ["service", 3, people[1]!.u.id]]);
    /* Post my runs to the boards off keeps a person out of the places. */
    await env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'boards', ?)").bind(people[3]!.u.id, iso(Date.now())).run();
    expect((await seasonPlaces(env, season)).map((p) => p.userId)).toEqual([people[2]!.u.id, people[1]!.u.id, people[0]!.u.id]);
  });
});

describe("milestones pay through the Trading Post, once and as counted", () => {
  it("credits a week's milestones only as far as the service counted it, and never past the cap", async () => {
    /* The runs below are dated up to 93 minutes back, so the clock is
       held in the middle of a week: in a week's first hour and a half
       some of them would count in the week before. */
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(weekStart(weekOf(Date.now()))! + 3.5 * 86_400_000);
    try {
    const a = await signIn();
    const week = weekOf(Date.now());
    expect((await call("POST", "/trade/start", a.h, {})).status).toBe(200);
    /* The browser claims three milestones; the service has counted none. */
    const ids = [1, 2, 3].map((n) => `service:${week}:${n}`);
    const none = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(none.credited).toBe(0);
    /* Two hours of careful typing, counted: 7,200 points, two milestones. */
    for (let i = 0; i < 4; i++) await recordService(env, a.u.id, post(30 * 60_000, 100, (3 - i) * 31 * 60_000));
    const two = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(two.credited).toBe(2 * MILESTONE_COINS);
    const again = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(again.credited).toBe(0);
    /* A sixth milestone is no milestone: the week pays 100 at most. */
    await env.DB.prepare("UPDATE service_points SET pts = 100000 WHERE user_id = ? AND period = ?").bind(a.u.id, week).run();
    const capped = await (await call("POST", "/trade/earn", a.h, { earned: [1, 2, 3, 4, 5, 6, 7].map((n) => `service:${week}:${n}`) })).json<any>();
    expect(capped.credited).toBe(3 * MILESTONE_COINS);
    expect(two.credited + capped.credited).toBe(WEEK_COIN_CAP);
    } finally { vi.useRealTimers(); }
  });
});

describe("Time typed counts the same measure", () => {
  it("adds a replayed run's active time, not its length", async () => {
    const a = await signIn();
    await putEntry(a.u.id, "time-15", "all", 50, iso(Date.now() - 60_000));
    const added = await recordTime(env, a.u.id, { board: "time-60", ms: 60_000, acc: 99, active: 48_000 });
    expect(added).toBe(48_000);
    const row = await env.DB.prepare("SELECT ms FROM lb_time WHERE user_id = ? AND period = ?").bind(a.u.id, periodOf("week", Date.now())).first<any>();
    expect(row.ms).toBe(48_000);
  });
});

/* Release 543 (plans/races-more.md, change 10): a live race's coins. */
describe("a live race's coins pay through the Trading Post, as the service counted them", () => {
  it("credits race:<day>:<n> only up to the day's counted live races, and never past ten", async () => {
    const a = await signIn();
    expect((await call("POST", "/trade/start", a.h, {})).status).toBe(200);
    const day = new Date().toISOString().slice(0, 10);
    const ids = [1, 2, 3].map((n) => `race:${day}:${n}`);
    const none = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(none.credited).toBe(0);
    for (let i = 0; i < 2; i++) {
      await env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at) VALUES (?, ?, 1, 'duel', 'words-25', 1, NULL, ?, ?)`).bind(`COIN-${i}AAA.1`, `COIN-${i}AAA`, new Date().toISOString(), new Date().toISOString()).run();
      await env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES (?, ?, ?, 60, 97, 15000, 'x')`).bind(`COIN-${i}AAA.1`, a.u.id, a.u.handle).run();
    }
    /* A race one person ran earns nothing: there are two races here, each with one run. */
    const alone = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(alone.credited).toBe(0);
    /* A second racer in each, and they count. */
    for (let i = 0; i < 2; i++) await env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES (?, NULL, 'AnotherRacer', 50, 96, 18000, 'x')`).bind(`COIN-${i}AAA.1`).run();
    const two = await (await call("POST", "/trade/earn", a.h, { earned: ids })).json<any>();
    expect(two.credited).toBe(4);
    const again = await (await call("POST", "/trade/earn", a.h, { earned: [...ids, `race:${day}:11`] })).json<any>();
    expect(again.credited).toBe(0);
  });
});
