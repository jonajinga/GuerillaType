import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { placeLeagues } from "../src/lb/leagues.js";
import { recordRun } from "../src/lb/improved.js";
import { periodEnd, periodStart, shiftPeriod } from "../../../src/assets/js/engine/ranked.js";
import {
  DOWN, LEVELS, MIN_BOARD, SIZE, TOP_LEVEL, UP, buildBoards, inSeasonsFirstWeek, lastWeekOf, levelOfId, moveCount, movedLevel,
  placingRating, rankBoard, weekOf,
} from "../../../src/assets/js/engine/leagues.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Weekly leagues (release 55; src/lb/leagues.ts, engine/leagues.js). */

beforeEach(clearAll);

const THIS_WEEK = () => weekOf(Date.now()) as string;
const before = (n: number) => shiftPeriod(THIS_WEEK(), -n)!;
/* An hour into this week's Monday (UTC), when the placing runs. */
const MONDAY = () => periodStart(THIS_WEEK())! + 3_600_000;

/* Each run is kept with its points, as the Worker keeps a rated run; the
   points equal the speed unless a test says otherwise. */
async function putRuns(userId: string, week: string, speeds: number[], board = "time-60", points: (number | null)[] | null = null) {
  await env.DB.batch(speeds.map((wpm, i) => env.DB.prepare(
    `INSERT INTO lb_runs (user_id, board, week, wpm, at, points) VALUES (?, ?, ?, ?, ?, ?)`,
  ).bind(userId, board, week, wpm, new Date(Date.now() - (i + 1) * 60_000).toISOString(), points ? points[i] : wpm)));
}
const rate = (season: string, userId: string, points: number, texts: number) =>
  env.DB.prepare("INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, ?, ?)")
    .bind(season, userId, points, texts, "2027-01-01T00:00:00Z").run();
const gridOf = async (id: string, week: string) =>
  (await env.DB.prepare("SELECT grp FROM league_places WHERE week = ? AND user_id = ?").bind(week, id).first<any>())?.grp as number;
const join = (h: Record<string, string>) => call("PUT", "/leagues", h, { on: true });
const leave = (h: Record<string, string>) => call("PUT", "/leagues", h, { on: false });
const view = async (h: Record<string, string> = anonHeaders()) => (await call("GET", "/leagues", h)).json<any>();
const memberOf = (id: string) => env.DB.prepare("SELECT level, moved_week, moved_from FROM league_members WHERE user_id = ?").bind(id).first<any>();
const placesOf = async (id: string) =>
  (await env.DB.prepare("SELECT week, level, grp FROM league_places WHERE user_id = ? ORDER BY week").bind(id).all<any>()).results ?? [];

/* `n` people who joined, each with a run last week at `speed + i`. */
async function members(n: number, speed = 40, level = 0) {
  const out = [];
  for (let i = 0; i < n; i++) {
    const p = await signIn();
    expect((await join(p.h)).status).toBe(200);
    if (level) await env.DB.prepare("UPDATE league_members SET level = ? WHERE user_id = ?").bind(level, p.u.id).run();
    await putRuns(p.u.id, before(1), [speed + i]);
    out.push(p);
  }
  return out;
}

describe("engine/leagues.js", () => {
  it("has five leagues, Lowland to Summit, and reads an id from before the rename as the same league", () => {
    expect(LEVELS.map((l: any) => l.name)).toEqual(["Lowland", "Foothill", "Ridge", "Highland", "Summit"]);
    expect(LEVELS.map((l: any) => l.id)).toEqual(["lowland", "foothill", "ridge", "highland", "summit"]);
    for (const [old, now] of [["bronze", "lowland"], ["silver", "foothill"], ["gold", "ridge"], ["platinum", "highland"], ["diamond", "summit"]]) {
      expect(levelOfId(old)!.id).toBe(now);
      expect(levelOfId(now)!.id).toBe(now);
    }
    expect(levelOfId("nope")).toBeNull();
    expect(TOP_LEVEL).toBe(4);
    expect([SIZE, MIN_BOARD, UP, DOWN]).toEqual([30, 10, 5, 5]);
  });

  it("moves the top 5 and the bottom 5, one in six on a smaller list, and nobody alone (55.1 A)", () => {
    expect([30, 40, 25, 24, 12, 7, 6, 2, 1, 0].map(moveCount)).toEqual([5, 5, 5, 4, 2, 2, 1, 1, 0, 0]);
  });

  it("ranks the listed by their best of the week, the earlier best first on a tie, and marks the moves", () => {
    const rows = Array.from({ length: 30 }, (_, i) => ({ id: `u${i}`, handle: `H${String(i).padStart(2, "0")}`, level: 2, best: 100 - i, at: "2026-11-16T10:00:00Z" }));
    rows.push({ id: "none", handle: "Idle", level: 2, best: null as unknown as number, at: null as unknown as string });
    const r = rankBoard(rows);
    expect(r).toHaveLength(30);
    expect(r.filter((x: any) => x.move === "up").map((x: any) => x.rank)).toEqual([1, 2, 3, 4, 5]);
    expect(r.filter((x: any) => x.move === "down").map((x: any) => x.rank)).toEqual([26, 27, 28, 29, 30]);
    const tie = rankBoard([
      { id: "a", handle: "A", level: 0, best: 50, at: "2026-11-16T12:00:00Z" },
      { id: "b", handle: "B", level: 0, best: 50, at: "2026-11-16T09:00:00Z" },
    ]);
    expect(tie.map((x: any) => x.id)).toEqual(["b", "a"]);
  });

  it("moves nobody up from Summit or down from Lowland", () => {
    const top = rankBoard(Array.from({ length: 12 }, (_, i) => ({ id: `d${i}`, handle: `D${i}`, level: TOP_LEVEL, best: 90 - i, at: "" })));
    expect(top.some((x: any) => x.move === "up")).toBe(false);
    const low = rankBoard(Array.from({ length: 12 }, (_, i) => ({ id: `b${i}`, handle: `B${i}`, level: 0, best: 90 - i, at: "" })));
    expect(low.some((x: any) => x.move === "down")).toBe(false);
    expect([movedLevel(4, "up"), movedLevel(0, "down"), movedLevel(1, "up"), movedLevel(3, "down")]).toEqual([4, 0, 2, 2]);
  });

  it("cuts each league into boards of about 30, by rating", () => {
    const sixty = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, level: 0, rating: 20 + i }));
    const b = buildBoards(sixty);
    expect(b.map((x: any) => x.ids.length)).toEqual([30, 30]);
    expect(b[0]!.ids).toContain("p0");
    expect(b[1]!.ids).toContain("p59");
    expect(buildBoards(sixty.slice(0, 44)).map((x: any) => x.ids.length)).toEqual([44]);
    expect(buildBoards(sixty.slice(0, 45)).map((x: any) => x.ids.length)).toEqual([23, 22]);
  });

  it("joins a board under 10 to the nearest in rating, and puts fewer than 10 in all on one board (55.5 A)", () => {
    const silver = Array.from({ length: 20 }, (_, i) => ({ id: `s${i}`, level: 1, rating: 70 + i }));
    const gold = Array.from({ length: 3 }, (_, i) => ({ id: `g${i}`, level: 2, rating: 95 + i }));
    const b = buildBoards([...silver, ...gold]);
    expect(b).toHaveLength(1);
    expect(b[0]!.ids).toHaveLength(23);
    expect(buildBoards(Array.from({ length: 9 }, (_, i) => ({ id: `x${i}`, level: 0, rating: 40 }))).map((x: any) => x.ids.length)).toEqual([9]);
    expect(buildBoards([{ id: "one", level: 3, rating: 80 }])).toEqual([{ level: 3, ids: ["one"] }]);
    expect(buildBoards([{ id: "a", level: 0, rating: 30 }, { id: "b", level: 4, rating: 120 }]).map((x: any) => x.ids.length)).toEqual([2]);
    /* From 10 in all, no board has fewer than 10. */
    for (let n = 10; n < 140; n += 7) {
      const people = Array.from({ length: n }, (_, i) => ({ id: `r${i}`, level: i % 5, rating: 20 + ((i * 37) % 120) }));
      const boards = buildBoards(people);
      expect(boards.every((x: any) => x.ids.length >= MIN_BOARD)).toBe(true);
      expect(boards.reduce((s: number, x: any) => s + x.ids.length, 0)).toBe(n);
    }
  });
});

describe("GET and PUT /leagues", () => {
  it("signed out: the rules only, public and cached", async () => {
    const r = await call("GET", "/leagues", anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=60");
    const out = await r.json<any>();
    expect(out).toMatchObject({ signedIn: false, on: false, up: 5, down: 5, size: 30, min: 10, week: THIS_WEEK(), version: 1 });
    expect(out.resetsAt).toBe(new Date(periodEnd(THIS_WEEK())!).toISOString());
  });

  it("is on from the start, in Bronze, and off in one step that deletes it all and stays off", async () => {
    const me = await signIn();
    // On from the start (the owner, 23 November 2026), before any placing.
    expect(await view(me.h)).toMatchObject({ signedIn: true, on: true, level: "lowland", moved: null, board: null });
    const joined = await (await join(me.h)).json<any>();
    expect(joined).toMatchObject({ on: true, level: "lowland", moved: null, board: null });
    await env.DB.prepare("INSERT INTO league_places (week, user_id, level, grp) VALUES (?, ?, 0, 1)").bind(THIS_WEEK(), me.u.id).run();
    const left = await (await leave(me.h)).json<any>();
    expect(left).toMatchObject({ on: false });
    expect(await memberOf(me.u.id)).toBeNull();
    expect(await placesOf(me.u.id)).toEqual([]);
    expect(await view(me.h)).toMatchObject({ signedIn: true, on: false });
  });

  it("needs a sign-in to join, and on: true or false", async () => {
    expect((await call("PUT", "/leagues", anonHeaders(), { on: true })).status).toBe(401);
    expect((await call("PUT", "/leagues", { Origin: "https://elsewhere.test" }, { on: true })).status).toBe(403);
    const me = await signIn();
    expect((await call("PUT", "/leagues", me.h, { on: "yes" })).status).toBe(400);
  });

  it("goes with the account", async () => {
    const me = await signIn();
    await join(me.h);
    await env.DB.prepare("INSERT INTO league_places (week, user_id, level, grp) VALUES (?, ?, 0, 1)").bind(THIS_WEEK(), me.u.id).run();
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(me.u.id).run();
    expect(await memberOf(me.u.id)).toBeNull();
    expect(await placesOf(me.u.id)).toEqual([]);
  });
});

describe("the weekly placing", () => {
  it("places everyone who ran last week and has not turned the leagues off, once a week, and nobody else", async () => {
    const people = await members(12);
    const idle = await signIn();
    await join(idle.h);
    // Never joined, but on by default: made a member and placed.
    const newcomer = await signIn();
    await putRuns(newcomer.u.id, before(1), [60]);
    // Turned the leagues off: never placed.
    const away = await signIn();
    await leave(away.h);
    await putRuns(away.u.id, before(1), [61]);
    const done = await placeLeagues(env, MONDAY());
    expect(done).toEqual({ moved: 0, placed: 13, boards: 1 });
    expect(await placeLeagues(env, MONDAY())).toBeNull();
    expect((await placesOf(people[0]!.u.id)).map((p: any) => p.week)).toEqual([THIS_WEEK()]);
    expect((await placesOf(newcomer.u.id)).map((p: any) => p.week)).toEqual([THIS_WEEK()]);
    expect(await memberOf(newcomer.u.id)).not.toBeNull();
    expect(await placesOf(idle.u.id)).toEqual([]);
    expect(await placesOf(away.u.id)).toEqual([]);
    expect(await memberOf(away.u.id)).toBeNull();
    expect(await view(idle.h)).toMatchObject({ on: true, board: null });
  });

  it("puts fewer than 10 on one board, however few (55.5 A, the owner's real counts)", async () => {
    await members(9);
    expect(await placeLeagues(env, MONDAY())).toEqual({ moved: 0, placed: 9, boards: 1 });
  });

  it("places a lone member on a board of one", async () => {
    const [only] = await members(1);
    expect(await placeLeagues(env, MONDAY())).toEqual({ moved: 0, placed: 1, boards: 1 });
    expect((await view(only!.h)).board.members).toBe(1);
  });

  it("lists only the members with a run this week, by their best, and nothing but place, handle, points and move", async () => {
    const people = await members(12);
    await placeLeagues(env, MONDAY());
    for (let i = 0; i < 6; i++) await putRuns(people[i]!.u.id, THIS_WEEK(), [50 + i, 30]);
    const out = await view(people[0]!.h);
    expect(out.board.members).toBe(12);
    expect(out.board.listed).toBe(true);
    expect(out.board.entries.map((e: any) => e.points)).toEqual([55, 54, 53, 52, 51, 50]);
    expect(out.board.entries.map((e: any) => e.move)).toEqual(["up", "stay", "stay", "stay", "stay", "stay"]);
    for (const e of out.board.entries) expect(Object.keys(e).filter((k) => k !== "me").sort()).toEqual(["handle", "move", "points", "rank"]);
    expect(out.board.entries.find((e: any) => e.me).handle).toBe(people[0]!.u.handle);
    const quiet = await view(people[11]!.h);
    expect(quiet.board.listed).toBe(false);
  });

  it("counts only the runs the server kept: nothing claimed, nothing from another week", async () => {
    const people = await members(10);
    await placeLeagues(env, MONDAY());
    await putRuns(people[0]!.u.id, before(2), [150]);
    const out = await view(people[0]!.h);
    expect(out.board.entries).toEqual([]);
  });

  it("moves last week's top up and bottom down, keeps those with no run, and says so once (55.3 A, 55.4 A)", async () => {
    const people = await members(12, 40, 1);
    const last = before(1);
    await env.DB.batch(people.map((p) => env.DB.prepare(
      "INSERT INTO league_places (week, user_id, level, grp) VALUES (?, ?, 1, 1)").bind(last, p.u.id)));
    /* People 0 to 9 ran last week (speeds 40 to 49), 10 and 11 did not. */
    await env.DB.prepare("DELETE FROM lb_runs WHERE user_id IN (?, ?)").bind(people[10]!.u.id, people[11]!.u.id).run();
    const done = await placeLeagues(env, MONDAY());
    expect(done!.moved).toBe(4);
    expect((await memberOf(people[9]!.u.id)).level).toBe(2);
    expect((await memberOf(people[8]!.u.id)).level).toBe(2);
    expect((await memberOf(people[5]!.u.id)).level).toBe(1);
    expect((await memberOf(people[0]!.u.id)).level).toBe(0);
    expect((await memberOf(people[10]!.u.id)).level).toBe(1);
    const up = await view(people[9]!.h);
    expect(up).toMatchObject({ level: "ridge", moved: { dir: "up", from: "foothill" } });
    const down = await view(people[0]!.h);
    expect(down).toMatchObject({ level: "lowland", moved: { dir: "down", from: "foothill" } });
    expect((await view(people[5]!.h)).moved).toBeNull();
  });

  it("hides the people I blocked, for me only, keeping the board's places", async () => {
    const people = await members(10);
    await placeLeagues(env, MONDAY());
    for (let i = 0; i < 3; i++) await putRuns(people[i]!.u.id, THIS_WEEK(), [60 - i]);
    await call("POST", `/blocks/${people[0]!.u.handle}`, people[1]!.h);
    const mine = await view(people[1]!.h);
    expect(mine.board.entries.map((e: any) => [e.rank, e.handle])).toEqual([[2, people[1]!.u.handle], [3, people[2]!.u.handle]]);
    expect((await view(people[2]!.h)).board.entries).toHaveLength(3);
  });

  it("places only on the week's Monday, so a Worker deployed later waits for the next", async () => {
    await members(10);
    expect(await placeLeagues(env, MONDAY() + 26 * 3_600_000)).toBeNull();
    expect((await placeLeagues(env, MONDAY()))!.placed).toBe(10);
  });

  it("keeps this week's and last week's places, and the hourly sweep deletes older ones", async () => {
    const people = await members(10);
    await placeLeagues(env, MONDAY());
    await env.DB.batch([before(1), before(3)].map((w) =>
      env.DB.prepare("INSERT INTO league_places (week, user_id, level, grp) VALUES (?, ?, 0, 1)").bind(w, people[0]!.u.id)));
    await runSweep(env);
    expect((await placesOf(people[0]!.u.id)).map((p: any) => p.week)).toEqual([before(1), THIS_WEEK()]);
  });
});

describe("placed by rating, scored by points (P4)", () => {
  const FIRST_MONDAY = Date.UTC(2027, 0, 4, 1); // 2027-W01, in the first week of 2027-Q1
  const LATER_MONDAY = Date.UTC(2027, 1, 1, 1); // 2027-W05, well into the season
  const runWeekOf = (now: number) => lastWeekOf(weekOf(now) as string) as string;

  /* `n` members, each with one run in the week before `now`. */
  async function crowd(n: number, now: number) {
    const out = [];
    for (let i = 0; i < n; i++) {
      const p = await signIn();
      expect((await join(p.h)).status).toBe(200);
      await putRuns(p.u.id, runWeekOf(now), [50]);
      out.push(p);
    }
    return out;
  }

  it("knows a season's first week", () => {
    expect(inSeasonsFirstWeek(FIRST_MONDAY)).toBe(true);
    expect(inSeasonsFirstWeek(LATER_MONDAY)).toBe(false);
    expect(placingRating(2000, 8, 5000, true)).toBe(2000);
    expect(placingRating(2000, 4, 5000, true)).toBe(5000);
    expect(placingRating(2000, 4, 5000, false)).toBe(2000);
    expect(placingRating(null, null, null, true)).toBe(0);
    expect(placingRating(null, null, 700, false)).toBe(700);
  });

  it("cuts each league's boards by rating this season, the unrated after everyone with one", async () => {
    const people = await crowd(60, LATER_MONDAY);
    // The first ten have no rating; the others rise with their number.
    for (let i = 10; i < 60; i++) await rate("2027-Q1", people[i]!.u.id, 1000 + i * 10, 40);
    await placeLeagues(env, LATER_MONDAY);
    const week = weekOf(LATER_MONDAY) as string;
    expect(await gridOf(people[0]!.u.id, week)).toBe(1);
    expect(await gridOf(people[9]!.u.id, week)).toBe(1);
    expect(await gridOf(people[29]!.u.id, week)).toBe(1);
    expect(await gridOf(people[30]!.u.id, week)).toBe(2);
    expect(await gridOf(people[59]!.u.id, week)).toBe(2);
  });

  it("uses last season's final rating in a season's first week for someone with fewer than five rated runs", async () => {
    const people = await crowd(60, FIRST_MONDAY);
    // This season's rating rises with the number, on 2 runs; last season's falls.
    for (let i = 0; i < 60; i++) {
      await rate("2027-Q1", people[i]!.u.id, 1000 + i * 10, 2);
      await rate("2026-Q4", people[i]!.u.id, 5000 - i * 10, 90);
    }
    await placeLeagues(env, FIRST_MONDAY);
    const week = weekOf(FIRST_MONDAY) as string;
    // By last season's, the highest numbers are the lowest ratings: board 1.
    expect(await gridOf(people[59]!.u.id, week)).toBe(1);
    expect(await gridOf(people[0]!.u.id, week)).toBe(2);
  });

  it("keeps this season's rating in the first week once it has five rated runs", async () => {
    const people = await crowd(60, FIRST_MONDAY);
    for (let i = 0; i < 60; i++) {
      await rate("2027-Q1", people[i]!.u.id, 1000 + i * 10, 5);
      await rate("2026-Q4", people[i]!.u.id, 5000 - i * 10, 90);
    }
    await placeLeagues(env, FIRST_MONDAY);
    const week = weekOf(FIRST_MONDAY) as string;
    expect(await gridOf(people[0]!.u.id, week)).toBe(1);
    expect(await gridOf(people[59]!.u.id, week)).toBe(2);
  });

  it("scores a week by the best points, not the speed, and a run without points does not score", async () => {
    const people = await members(10);
    await placeLeagues(env, MONDAY());
    const [a, b, c] = people as [any, any, any];
    // a types faster but on an easy text; b's points are higher.
    await putRuns(a.u.id, THIS_WEEK(), [120, 90], "time-60", [70.04, 60]);
    await putRuns(b.u.id, THIS_WEEK(), [80], "time-60", [80.26]);
    // c has only a run from a board that is not rated.
    await putRuns(c.u.id, THIS_WEEK(), [150], "daily", [null]);
    const out = await view(a.h);
    expect(out.board.entries.map((e: any) => [e.handle, e.points])).toEqual([[b.u.handle, 80.3], [a.u.handle, 70]]);
    expect(out.board.entries.every((e: any) => !("speed" in e))).toBe(true);
    expect((await view(c.h)).board.listed).toBe(false);
  });

  it("keeps a run's rated points, and none for a board that is not rated", async () => {
    const who = await signIn();
    const now = Date.now();
    expect(await recordRun(env, who.u.id, "time-60", 70, now, now, 66.6)).toBe(true);
    expect(await recordRun(env, who.u.id, "time-60", 71, now, now, null)).toBe(true);
    const rows = (await env.DB.prepare("SELECT wpm, points FROM lb_runs WHERE user_id = ? ORDER BY wpm").bind(who.u.id).all<any>()).results;
    expect(rows).toEqual([{ wpm: 70, points: 66.6 }, { wpm: 71, points: null }]);
  });
});
