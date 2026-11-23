import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { placeLeagues } from "../src/lb/leagues.js";
import { periodEnd, periodStart, shiftPeriod } from "../../../src/assets/js/engine/ranked.js";
import {
  DOWN, LEVELS, MIN_BOARD, SIZE, TOP_LEVEL, UP, buildBoards, moveCount, movedLevel, rankBoard, weekOf,
} from "../../../src/assets/js/engine/leagues.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Weekly leagues (release 55; src/lb/leagues.ts, engine/leagues.js). */

beforeEach(clearAll);

const THIS_WEEK = () => weekOf(Date.now()) as string;
const before = (n: number) => shiftPeriod(THIS_WEEK(), -n)!;
/* An hour into this week's Monday (UTC), when the placing runs. */
const MONDAY = () => periodStart(THIS_WEEK())! + 3_600_000;

async function putRuns(userId: string, week: string, speeds: number[], board = "time-60") {
  await env.DB.batch(speeds.map((wpm, i) => env.DB.prepare(
    `INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, ?, ?, ?, ?)`,
  ).bind(userId, board, week, wpm, new Date(Date.now() - (i + 1) * 60_000).toISOString())));
}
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
  it("has the rating's tiers as its leagues, Bronze to Diamond", () => {
    expect(LEVELS.map((l: any) => l.name)).toEqual(["Bronze", "Silver", "Gold", "Platinum", "Diamond"]);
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

  it("moves nobody up from Diamond or down from Bronze", () => {
    const top = rankBoard(Array.from({ length: 12 }, (_, i) => ({ id: `d${i}`, handle: `D${i}`, level: TOP_LEVEL, best: 90 - i, at: "" })));
    expect(top.some((x: any) => x.move === "up")).toBe(false);
    const low = rankBoard(Array.from({ length: 12 }, (_, i) => ({ id: `b${i}`, handle: `B${i}`, level: 0, best: 90 - i, at: "" })));
    expect(low.some((x: any) => x.move === "down")).toBe(false);
    expect([movedLevel(4, "up"), movedLevel(0, "down"), movedLevel(1, "up"), movedLevel(3, "down")]).toEqual([4, 0, 2, 2]);
  });

  it("cuts each league into boards of about 30, by speed", () => {
    const sixty = Array.from({ length: 60 }, (_, i) => ({ id: `p${i}`, level: 0, speed: 20 + i }));
    const b = buildBoards(sixty);
    expect(b.map((x: any) => x.ids.length)).toEqual([30, 30]);
    expect(b[0]!.ids).toContain("p0");
    expect(b[1]!.ids).toContain("p59");
    expect(buildBoards(sixty.slice(0, 44)).map((x: any) => x.ids.length)).toEqual([44]);
    expect(buildBoards(sixty.slice(0, 45)).map((x: any) => x.ids.length)).toEqual([23, 22]);
  });

  it("joins a board under 10 to the nearest in speed, and puts fewer than 10 in all on one board (55.5 A)", () => {
    const silver = Array.from({ length: 20 }, (_, i) => ({ id: `s${i}`, level: 1, speed: 70 + i }));
    const gold = Array.from({ length: 3 }, (_, i) => ({ id: `g${i}`, level: 2, speed: 95 + i }));
    const b = buildBoards([...silver, ...gold]);
    expect(b).toHaveLength(1);
    expect(b[0]!.ids).toHaveLength(23);
    expect(buildBoards(Array.from({ length: 9 }, (_, i) => ({ id: `x${i}`, level: 0, speed: 40 }))).map((x: any) => x.ids.length)).toEqual([9]);
    expect(buildBoards([{ id: "one", level: 3, speed: 80 }])).toEqual([{ level: 3, ids: ["one"] }]);
    expect(buildBoards([{ id: "a", level: 0, speed: 30 }, { id: "b", level: 4, speed: 120 }]).map((x: any) => x.ids.length)).toEqual([2]);
    /* From 10 in all, no board has fewer than 10. */
    for (let n = 10; n < 140; n += 7) {
      const people = Array.from({ length: n }, (_, i) => ({ id: `r${i}`, level: i % 5, speed: 20 + ((i * 37) % 120) }));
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
    expect(await view(me.h)).toMatchObject({ signedIn: true, on: true, level: "bronze", moved: null, board: null });
    const joined = await (await join(me.h)).json<any>();
    expect(joined).toMatchObject({ on: true, level: "bronze", moved: null, board: null });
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

  it("lists only the members with a run this week, by their best, and nothing but place, handle, speed and move", async () => {
    const people = await members(12);
    await placeLeagues(env, MONDAY());
    for (let i = 0; i < 6; i++) await putRuns(people[i]!.u.id, THIS_WEEK(), [50 + i, 30]);
    const out = await view(people[0]!.h);
    expect(out.board.members).toBe(12);
    expect(out.board.listed).toBe(true);
    expect(out.board.entries.map((e: any) => e.speed)).toEqual([55, 54, 53, 52, 51, 50]);
    expect(out.board.entries.map((e: any) => e.move)).toEqual(["up", "stay", "stay", "stay", "stay", "stay"]);
    for (const e of out.board.entries) expect(Object.keys(e).filter((k) => k !== "me").sort()).toEqual(["handle", "move", "rank", "speed"]);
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
    expect(up).toMatchObject({ level: "gold", moved: { dir: "up", from: "silver" } });
    const down = await view(people[0]!.h);
    expect(down).toMatchObject({ level: "bronze", moved: { dir: "down", from: "silver" } });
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
