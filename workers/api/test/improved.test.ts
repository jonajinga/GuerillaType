import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { periodEnd, shiftPeriod } from "../../../src/assets/js/engine/ranked.js";
import {
  MIN_RUNS, TOP, WEEKS_BEFORE, gainOf, gainPercent, isImprovedBoard, isListed, rankImproved, weekOf, weeksBefore,
} from "../../../src/assets/js/engine/improved.js";
import { anonHeaders, call, clearAll, honestSubmission, putEntry, signIn } from "./social-helpers.js";

/* Most improved (release 54; src/lb/improved.ts, engine/improved.js). */

beforeEach(clearAll);

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const THIS_WEEK = () => weekOf(Date.now()) as string;
const before = (n: number) => shiftPeriod(THIS_WEEK(), -n)!;

/* Runs straight into the table, for tests about the board's rules. */
async function putRuns(userId: string, board: string, week: string, speeds: number[]) {
  await env.DB.batch(speeds.map((wpm, i) => env.DB.prepare(
    `INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, ?, ?, ?, ?)`,
  ).bind(userId, board, week, wpm, new Date(Date.now() - i * 1000).toISOString())));
}
/* A person on the board with five runs at `avg` the week before and
   five this week, the best at `best`. */
async function typist(board: string, avg: number, best: number, opts: { entry?: boolean; runsWeek?: number; runsBefore?: number } = {}) {
  const p = await signIn();
  await putRuns(p.u.id, board, before(1), Array(opts.runsBefore ?? MIN_RUNS).fill(avg));
  await putRuns(p.u.id, board, THIS_WEEK(), [best, ...Array(Math.max(0, (opts.runsWeek ?? MIN_RUNS) - 1)).fill(Math.min(best, avg))].slice(0, opts.runsWeek ?? MIN_RUNS));
  if (opts.entry !== false) await putEntry(p.u.id, board, "all", best, new Date().toISOString());
  return p;
}
const getBoard = (board: string, h: Record<string, string> = anonHeaders()) => call("GET", `/lb/improved?board=${board}`, h);
const runsOf = async (userId: string) =>
  (await env.DB.prepare("SELECT board, week, wpm FROM lb_runs WHERE user_id = ? ORDER BY at").bind(userId).all<any>()).results ?? [];

describe("engine/improved.js", () => {
  it("counts the windowed tests only: never the Daily, the Weekly challenge, the text of the year or a quote's own board", () => {
    for (const b of ["time-15", "time-60", "time-600", "words-10", "words-500", "quote-short", "quote-long", "time-60-pn", "code-js", "time-60-pl", "words-50-de"]) {
      expect(isImprovedBoard(b)).toBe(true);
    }
    for (const b of ["daily", "daily-pl", "weekly", "year", "q-anthony-failure", "time-31", "", "improved"]) expect(isImprovedBoard(b)).toBe(false);
  });

  it("needs 5 runs in each period, over four weeks before, and lists the top 20 (54.1 A, 54.5 A)", () => {
    expect(MIN_RUNS).toBe(5);
    expect(WEEKS_BEFORE).toBe(4);
    expect(TOP).toBe(20);
    expect(weeksBefore("2026-W47")).toEqual(["2026-W46", "2026-W45", "2026-W44", "2026-W43"]);
    expect(weeksBefore("2027-W02")).toEqual(["2027-W01", "2026-W53", "2026-W52", "2026-W51"]);
  });

  it("measures the gain in percent, the best this week over the average before (54.2 A)", () => {
    expect(gainOf(66, 60)).toBeCloseTo(10, 10);
    expect(gainOf(30, 20)).toBeCloseTo(50, 10);
    expect(gainOf(50, 60)! < 0).toBe(true);
    expect(gainOf(60, 0)).toBe(null);
    expect(gainOf(null as unknown as number, 50)).toBe(null);
    expect(gainPercent(12.5)).toBe(13);
    expect(gainPercent(null)).toBe(null);
  });

  it("leaves off anyone without enough runs, and any gain under 1%", () => {
    const row = { runsWeek: 5, runsBefore: 5, best: 66, average: 60 };
    expect(isListed(row)).toBe(true);
    expect(isListed({ ...row, runsWeek: 4 })).toBe(false);
    expect(isListed({ ...row, runsBefore: 4 })).toBe(false);
    expect(isListed({ ...row, best: 60.2 })).toBe(false);
    expect(isListed({ ...row, best: 60.4 })).toBe(true);
    expect(isListed({ ...row, best: 55 })).toBe(false);
  });

  it("ranks the largest gain first, so a beginner can win; a tie goes to the faster best", () => {
    const ranked = rankImproved([
      { id: "a", handle: "Fast", runsWeek: 9, runsBefore: 20, best: 132, average: 120 },
      { id: "b", handle: "New", runsWeek: 5, runsBefore: 5, best: 30, average: 20 },
      { id: "c", handle: "Few", runsWeek: 3, runsBefore: 5, best: 90, average: 20 },
      { id: "d", handle: "Mid", runsWeek: 5, runsBefore: 5, best: 66, average: 60 },
    ]);
    expect(ranked.map((r: any) => [r.rank, r.handle])).toEqual([[1, "New"], [2, "Fast"], [3, "Mid"]]);
  });
});

describe("runs kept from POST /lb/submit", () => {
  it("keeps every accepted run of a windowed test with the server's speed and this week, best or not", async () => {
    const { u, h } = await signIn();
    const one = await (await submit(h, (await honestSubmission(u.id, "words-10")).body)).json<any>();
    const two = await (await submit(h, (await honestSubmission(u.id, "words-10", { seed: 11 })).body)).json<any>();
    expect(one.accepted && two.accepted).toBe(true);
    const runs = await runsOf(u.id);
    expect(runs).toHaveLength(2);
    expect(runs.map((r: any) => r.wpm)).toEqual([one.computed.wpm, two.computed.wpm]);
    expect(runs.every((r: any) => r.board === "words-10" && r.week === THIS_WEEK())).toBe(true);
  });

  it("keeps nothing of a refused run, the Daily or a quote's own board", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-10");
    const refused = await (await submit(h, { ...s.body, claimed: { ...s.body.claimed, wpm: s.body.claimed.wpm + 10 } })).json<any>();
    expect(refused.accepted).toBe(false);
    const daily = await (await submit(h, (await honestSubmission(u.id, "daily")).body)).json<any>();
    expect(daily.accepted).toBe(true);
    expect(await runsOf(u.id)).toHaveLength(0);
  });

  it("goes with Remove my entries, and nobody else's", async () => {
    const me = await signIn(), other = await signIn();
    await submit(me.h, (await honestSubmission(me.u.id, "words-10")).body);
    await submit(other.h, (await honestSubmission(other.u.id, "words-10")).body);
    expect((await call("DELETE", "/lb/me", me.h)).status).toBe(200);
    expect(await runsOf(me.u.id)).toHaveLength(0);
    expect(await runsOf(other.u.id)).toHaveLength(1);
  });

  it("goes with the account", async () => {
    const { u } = await signIn();
    await putRuns(u.id, "time-60", THIS_WEEK(), [50]);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(u.id).run();
    expect(await runsOf(u.id)).toHaveLength(0);
  });

  it("is swept once its week is older than the four before this one", async () => {
    const { u } = await signIn();
    await putRuns(u.id, "time-60", THIS_WEEK(), [50]);
    await putRuns(u.id, "time-60", before(4), [51]);
    await putRuns(u.id, "time-60", before(5), [52]);
    await putRuns(u.id, "time-60", before(9), [53]);
    await runSweep(env);
    expect((await runsOf(u.id)).map((r: any) => r.week).sort()).toEqual([before(4), THIS_WEEK()].sort());
  });
});

describe("GET /lb/improved", () => {
  it("ranks gains in percent from runs this week and the four weeks before; public and cached", async () => {
    const slow = await typist("time-60", 20, 30);     // +50%
    const fast = await typist("time-60", 100, 110);   // +10%
    const r = await getBoard("time-60");
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("private, max-age=60");
    const out = await r.json<any>();
    expect(out.board).toBe("time-60");
    expect(out.week).toBe(THIS_WEEK());
    expect(out.resetsAt).toBe(new Date(periodEnd(THIS_WEEK())!).toISOString());
    expect([out.need, out.weeksBefore, out.top, out.version]).toEqual([5, 4, 20, 1]);
    expect(out.me).toBeUndefined();
    expect(out.entries).toEqual([{ rank: 1, handle: slow.u.handle, gain: 50 }, { rank: 2, handle: fast.u.handle, gain: 10 }]);
  });

  it("averages every run before, across the four weeks, and takes the best this week", async () => {
    const p = await signIn();
    await putRuns(p.u.id, "time-30", before(1), [40, 40]);
    await putRuns(p.u.id, "time-30", before(4), [60, 60, 60]);   // average 52
    await putRuns(p.u.id, "time-30", THIS_WEEK(), [50, 65, 40, 45, 52]);
    await putEntry(p.u.id, "time-30", "all", 65, new Date().toISOString());
    const out = await (await getBoard("time-30")).json<any>();
    expect(out.entries).toEqual([{ rank: 1, handle: p.u.handle, gain: 25 }]);
  });

  it("leaves off anyone with fewer than 5 runs in either period, and runs older than four weeks before", async () => {
    await typist("words-25", 40, 60, { runsWeek: 4 });
    await typist("words-25", 40, 60, { runsBefore: 4 });
    const old = await signIn();
    await putRuns(old.u.id, "words-25", before(5), [40, 40, 40, 40, 40]);
    await putRuns(old.u.id, "words-25", THIS_WEEK(), [60, 60, 60, 60, 60]);
    await putEntry(old.u.id, "words-25", "all", 60, new Date().toISOString());
    expect((await (await getBoard("words-25")).json<any>()).entries).toEqual([]);
  });

  it("lists only people on the boards: a run is counted only while its typist holds an entry there", async () => {
    await typist("time-15", 40, 60, { entry: false });
    const on = await typist("time-15", 40, 50);
    expect((await (await getBoard("time-15")).json<any>()).entries.map((e: any) => e.handle)).toEqual([on.u.handle]);
  });

  it("keeps each board apart, and lists no one whose best this week is not 1% over their average", async () => {
    await typist("time-60", 50, 50.2);
    await typist("time-60", 50, 45);
    const other = await typist("words-50", 40, 60);
    expect((await (await getBoard("time-60")).json<any>()).entries).toEqual([]);
    expect((await (await getBoard("words-50")).json<any>()).entries.map((e: any) => e.handle)).toEqual([other.u.handle]);
  });

  it("shows only handles, places and gains: no one's speeds or counts", async () => {
    await typist("time-60", 40, 60);
    const out = await (await getBoard("time-60")).json<any>();
    expect(Object.keys(out.entries[0]).sort()).toEqual(["gain", "handle", "rank"]);
  });

  it("lists the top 20 (54.5 A)", async () => {
    const stmts = [];
    for (let i = 0; i < 23; i++) {
      const id = `filler-${i}`;
      stmts.push(env.DB.prepare("INSERT INTO users (id, email, handle, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
        .bind(id, `${id}@x.test`, `Filler${i}`, "2026-01-01T00:00:00Z", "2026-01-01T00:00:00Z"));
      stmts.push(env.DB.prepare(`INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, seed)
        VALUES ('time-60', 'all', ?, 90, 0, 99, 80, 1000, '2026-01-01T00:00:00Z', 1)`).bind(id));
      for (let k = 0; k < 5; k++) {
        stmts.push(env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, 50, '2026-01-01T00:00:00Z')`).bind(id, before(2)));
        stmts.push(env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, ?, '2026-01-01T00:00:00Z')`).bind(id, THIS_WEEK(), 51 + i));
      }
    }
    await env.DB.batch(stmts);
    const out = await (await getBoard("time-60")).json<any>();
    expect(out.entries).toHaveLength(20);
    expect(out.entries[0]).toEqual({ rank: 1, handle: "Filler22", gain: 46 });
    expect(out.entries[19].rank).toBe(20);
  });

  it("refuses a board that does not count, and a missing one", async () => {
    for (const b of ["daily", "weekly", "year", "q-anthony-failure", "nope", ""]) {
      const r = await getBoard(b);
      expect(r.status).toBe(400);
      expect((await r.json<any>()).error).toBe("bad_board");
    }
  });
});

describe("GET /lb/improved, signed in", () => {
  it("is private and says what is missing: your runs in each period (54.4 A)", async () => {
    const me = await signIn();
    await putRuns(me.u.id, "time-60", THIS_WEEK(), [60, 55]);
    await putRuns(me.u.id, "time-60", before(3), [50, 50, 50, 50, 50, 50, 50]);
    const r = await getBoard("time-60", me.h);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    const out = await r.json<any>();
    expect(out.me).toEqual({ runsWeek: 2, runsBefore: 7, best: 60, average: 50, gain: null, listed: false, rank: null });
  });

  it("gives your own gain, best, average and place once you are on the board", async () => {
    await typist("time-60", 20, 30);
    const me = await typist("time-60", 50, 55);
    const out = await (await getBoard("time-60", me.h)).json<any>();
    expect(out.me).toEqual({ runsWeek: 5, runsBefore: 5, best: 55, average: 50, gain: 10, listed: true, rank: 2 });
  });

  it("gives your gain without a place when it is under 1%", async () => {
    const me = await typist("time-60", 50, 49);
    const out = await (await getBoard("time-60", me.h)).json<any>();
    expect(out.me).toMatchObject({ gain: -2, listed: false, rank: null });
  });

  it("hides the people I blocked, for me only, keeping the board's places", async () => {
    const pest = await typist("time-60", 20, 40);
    const other = await typist("time-60", 20, 30);
    const me = await signIn();
    await call("POST", `/blocks/${pest.u.handle}`, me.h);
    const mine = await (await getBoard("time-60", me.h)).json<any>();
    expect(mine.entries.map((e: any) => [e.rank, e.handle])).toEqual([[2, other.u.handle]]);
    const theirs = await (await getBoard("time-60", other.h)).json<any>();
    expect(theirs.entries).toHaveLength(2);
  });
});
