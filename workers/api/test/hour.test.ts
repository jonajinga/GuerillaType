import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { hourClock, hourSeed } from "../src/lb/hour.js";
import { boardSpec, periodFor, rankedText } from "../../../src/assets/js/engine/ranked.js";
import {
  LIST_MIN, HOUR_MS, LAST_START_MS, TOP, canStart, closesAt, counts, hourState, hourWeek, isClosed, lastClosedWeek,
  nextOpensAt, opensAt,
} from "../../../src/assets/js/engine/hour.js";
import { anonHeaders, call, claimFor, clearAll, pack, signIn, typeRun } from "./social-helpers.js";

/* The weekly typing hour (release 63; src/lb/hour.ts, engine/hour.js). */

/* Sunday, November 22, 2026, 16:00 UTC: the hour of 2026-W47. */
const WEEK = "2026-W47";
const OPEN = Date.UTC(2026, 10, 22, 16, 0, 0);
const CLOSE = OPEN + HOUR_MS;

let at = OPEN + 10 * 60000;
const setNow = (ms: number) => { at = ms; };

beforeEach(async () => {
  await clearAll();
  setNow(OPEN + 10 * 60000);
  hourClock.now = () => at;
});
afterEach(() => { hourClock.now = () => Date.now(); });

const ticket = (h: Record<string, string>) => call("POST", "/lb/ticket", h, { board: "hour" });
const getHour = (h: Record<string, string> = anonHeaders()) => call("GET", "/lb/hour", h);

/* A ranked run of the hour: a ticket now, an honest log of its text,
   sent a minute later. */
async function typeHour(p: { h: Record<string, string> }, opts: { seed?: number; sendAt?: number } = {}) {
  const res = await ticket(p.h);
  const t = await res.json<any>();
  if (res.status !== 200) return { status: res.status, body: t };
  const log = typeRun(rankedText("hour", t.seed), "hour", { seed: opts.seed });
  setNow(opts.sendAt ?? at + 61_000);
  const sub = await call("POST", "/lb/submit", p.h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "hour", t.seed), board: "hour" });
  return { status: sub.status, body: await sub.json<any>(), ticket: t };
}
const rowsOf = async (userId: string) =>
  (await env.DB.prepare("SELECT week, wpm FROM hour_runs WHERE user_id = ?").bind(userId).all<any>()).results ?? [];

describe("engine/hour.js", () => {
  it("opens every Sunday at 16:00 UTC for one hour (63.1 A)", () => {
    expect(new Date(opensAt(WEEK)!).toISOString()).toBe("2026-11-22T16:00:00.000Z");
    expect(new Date(closesAt(WEEK)!).toISOString()).toBe("2026-11-22T17:00:00.000Z");
    expect(new Date(opensAt("2027-W01")!).toISOString()).toBe("2027-01-10T16:00:00.000Z");
    expect(hourWeek(OPEN)).toBe(WEEK);
    expect(hourState(OPEN - 1).state).toBe("before");
    expect(hourState(OPEN).state).toBe("open");
    expect(hourState(CLOSE - 1).state).toBe("open");
    expect(hourState(CLOSE).state).toBe("closed");
  });

  it("starts a run only inside the hour with time to type it, and counts it only before the close", () => {
    expect(canStart(WEEK, OPEN - 1)).toBe(false);
    expect(canStart(WEEK, OPEN)).toBe(true);
    expect(canStart(WEEK, CLOSE - LAST_START_MS - 1)).toBe(true);
    expect(canStart(WEEK, CLOSE - LAST_START_MS)).toBe(false);
    expect(counts(WEEK, CLOSE - 1)).toBe(true);
    expect(counts(WEEK, CLOSE)).toBe(false);
    expect(counts(WEEK, OPEN - 1)).toBe(false);
    expect(isClosed(WEEK, CLOSE - 1)).toBe(false);
    expect(isClosed(WEEK, CLOSE)).toBe(true);
  });

  it("knows the latest closed hour and the next to open", () => {
    expect(lastClosedWeek(OPEN + 5)).toBe("2026-W46");
    expect(lastClosedWeek(CLOSE)).toBe(WEEK);
    expect(nextOpensAt(OPEN - 5)).toBe(OPEN);
    expect(nextOpensAt(OPEN + 5)).toBe(OPEN + 7 * 86400000);
  });

  it("is a 60-second run on the ranked words, with the week as its period (63.3 A), and on no list of boards", () => {
    const s = boardSpec("hour")!;
    expect(s.mode).toBe("time");
    expect(s.duration).toBe(60);
    expect(s.words).toBe(boardSpec("time-60")!.words);
    expect(periodFor("hour", OPEN)).toBe(WEEK);
    expect(TOP).toBe(10);
    expect(LIST_MIN).toBe(10);
  });
});

describe("the hour's text, fixed by the server", () => {
  it("is the week's secret seed, the same for everyone, and new each week", async () => {
    const a = await signIn(), b = await signIn();
    const ta = await (await ticket(a.h)).json<any>();
    const tb = await (await ticket(b.h)).json<any>();
    const seed = await hourSeed(env, WEEK);
    expect(ta.seed).toBe(seed);
    expect(tb.seed).toBe(seed);
    expect(ta.period).toBe(WEEK);
    expect(await hourSeed(env, "2026-W48")).not.toBe(seed);
  });

  it("is given to anyone only while the hour is open", async () => {
    setNow(OPEN - 60_000);
    expect((await (await getHour()).json<any>()).seed).toBe(null);
    setNow(OPEN + 1000);
    const open = await (await getHour()).json<any>();
    expect(open.state).toBe("open");
    expect(open.seed).toBe(await hourSeed(env, WEEK));
    setNow(CLOSE);
    expect((await (await getHour()).json<any>()).seed).toBe(null);
  });
});

describe("runs count only inside the hour", () => {
  it("refuses a ticket before the hour and in its last two minutes", async () => {
    const p = await signIn();
    setNow(OPEN - 1000);
    const early = await ticket(p.h);
    expect(early.status).toBe(409);
    expect((await early.json<any>()).error).toBe("hour_closed");
    setNow(CLOSE - LAST_START_MS);
    expect((await ticket(p.h)).status).toBe(409);
    expect(await rowsOf(p.u.id)).toHaveLength(0);
  });

  it("takes one start a week: a second ticket is refused, submitted or not (63.2 A)", async () => {
    const p = await signIn();
    expect((await ticket(p.h)).status).toBe(200);
    const again = await ticket(p.h);
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("hour_typed");
  });

  it("needs an account, of any age (runs post themselves, 23 November 2026)", async () => {
    const young = await signIn();
    /* A minute old by the hour's clock. */
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(new Date(at - 60_000).toISOString(), young.u.id).run();
    expect((await ticket(young.h)).status).toBe(200);
    expect((await ticket(anonHeaders())).status).toBe(401);
  });

  it("keeps an honest run with the server's numbers and gives no place", async () => {
    const p = await signIn();
    const r = await typeHour(p);
    expect(r.status).toBe(200);
    expect(r.body.accepted).toBe(true);
    expect(r.body.rank).toBeUndefined();
    expect(r.body.hour.closesAt).toBe(new Date(CLOSE).toISOString());
    const rows = await rowsOf(p.u.id);
    expect(rows).toEqual([{ week: WEEK, wpm: r.body.computed.wpm }]);
    const entries = await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries").first<{ n: number }>();
    expect(entries!.n).toBe(0);
    /* Rated as a test (release 579; the rating plan's decision 12). */
    expect(r.body.rating.season).toBe("2026-Q4");
    expect(r.body.rating.runs).toBe(1);
    const rated = await env.DB.prepare("SELECT kind, board FROM rating_runs WHERE user_id = ?").bind(p.u.id).first<any>();
    expect(rated).toEqual({ kind: "tests", board: "hour" });
  });

  it("refuses a run sent after the close, and keeps no numbers", async () => {
    const p = await signIn();
    setNow(CLOSE - LAST_START_MS - 1000);
    const r = await typeHour(p, { sendAt: CLOSE });
    expect(r.status).toBe(409);
    expect(r.body.error).toBe("hour_closed");
    expect(await rowsOf(p.u.id)).toEqual([{ week: WEEK, wpm: null }]);
  });

  it("is a ticket for the hour only: the other boards and routes do not know it", async () => {
    expect((await call("GET", "/lb/hour/spread", anonHeaders())).status).toBe(404);
    expect((await call("GET", `/lb/hour/proof/someone?period=${WEEK}`, anonHeaders())).status).toBe(404);
    const p = await signIn();
    const rep = await call("POST", "/lb/report", p.h, { board: "hour", period: WEEK, handle: "someone", reason: "bot" });
    expect(rep.status).toBe(400);
  });
});

describe("the board publishes only after the hour closes", () => {
  async function crowd(n: number) {
    const people = [];
    for (let i = 0; i < n; i++) {
      const p = await signIn();
      setNow(OPEN + (i + 1) * 60_000);
      const r = await typeHour(p, { seed: i + 1 });
      expect(r.body.accepted).toBe(true);
      people.push({ ...p, wpm: r.body.computed.wpm });
    }
    return people;
  }

  it("shows nothing of this week's runs while the hour is open", async () => {
    const people = await crowd(LIST_MIN);
    setNow(CLOSE - 1);
    const d = await (await getHour()).json<any>();
    expect(d.state).toBe("open");
    expect(d.results.week).toBe("2026-W46");
    expect(d.results.entries).toEqual([]);
    expect(d.results.total).toBe(0);
    const mine = await (await getHour(people[0]!.h)).json<any>();
    expect(mine.me).toEqual({ started: true, submitted: true, result: null });
    expect((await call("GET", `/lb/hour?period=${WEEK}`, anonHeaders())).status).toBe(200);
    expect(JSON.stringify(mine)).not.toContain(people[1]!.u.handle);
  });

  it("publishes the top ten, the count and your place once it closes (63.4 A)", async () => {
    const people = await crowd(12);
    setNow(CLOSE);
    const d = await (await getHour()).json<any>();
    expect(d.state).toBe("closed");
    expect(d.results.week).toBe(WEEK);
    expect(d.results.total).toBe(12);
    expect(d.results.entries).toHaveLength(TOP);
    const sorted = [...people].sort((a, b) => b.wpm - a.wpm);
    expect(d.results.entries[0].handle).toBe(sorted[0]!.u.handle);
    expect(d.results.entries.map((e: any) => e.rank)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    const last = sorted[11]!;
    const mine = await (await getHour(last.h)).json<any>();
    expect(mine.me.result.rank).toBe(12);
    expect(mine.me.result.wpm).toBe(last.wpm);
  });

  it("under 10 typists shows the true count and your place, and no list of handles", async () => {
    const people = await crowd(3);
    setNow(CLOSE + 60_000);
    const d = await (await getHour()).json<any>();
    expect(d.results.entries).toEqual([]);
    expect(d.results.total).toBe(3);
    expect(JSON.stringify(d)).not.toContain(people[0]!.u.handle);
    const sorted = [...people].sort((a, b) => b.wpm - a.wpm);
    const mine = await (await getHour(sorted[2]!.h)).json<any>();
    expect(mine.me.result.rank).toBe(3);
    expect(mine.me.result.wpm).toBe(sorted[2]!.wpm);
  });

  it("an hour of one typist shows a count of 1 and first place", async () => {
    const people = await crowd(1);
    setNow(CLOSE + 60_000);
    const d = await (await getHour()).json<any>();
    expect(d.results.total).toBe(1);
    expect(d.results.entries).toEqual([]);
    const mine = await (await getHour(people[0]!.h)).json<any>();
    expect(mine.me.result.rank).toBe(1);
  });

  it("hides the people you blocked, and keeps the places", async () => {
    const people = await crowd(LIST_MIN);
    setNow(CLOSE);
    const top = (await (await getHour()).json<any>()).results.entries[0];
    const viewer = people.find((p) => p.u.handle !== top.handle)!;
    const target = people.find((p) => p.u.handle === top.handle)!;
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(viewer.u.id, target.u.id, new Date().toISOString()).run();
    const seen = await (await getHour(viewer.h)).json<any>();
    expect(seen.results.entries.some((e: any) => e.handle === top.handle)).toBe(false);
    expect(seen.results.entries[0].rank).toBe(2);
  });
});

describe("Remove my entries, the account and the sweep", () => {
  it("Remove my entries during the hour clears the numbers but keeps the start, so it is not a second try", async () => {
    const p = await signIn();
    await typeHour(p);
    expect((await call("DELETE", "/lb/me", p.h)).status).toBe(200);
    expect(await rowsOf(p.u.id)).toEqual([{ week: WEEK, wpm: null }]);
    expect((await ticket(p.h)).status).toBe(409);
  });

  it("Remove my entries after the close deletes the rows", async () => {
    const p = await signIn();
    await typeHour(p);
    setNow(CLOSE + 1000);
    expect((await call("DELETE", "/lb/me", p.h)).status).toBe(200);
    expect(await rowsOf(p.u.id)).toHaveLength(0);
  });

  it("goes with the account", async () => {
    const p = await signIn();
    await typeHour(p);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(p.u.id).run();
    expect(await rowsOf(p.u.id)).toHaveLength(0);
  });

  it("the sweep deletes a week older than the four before this one", async () => {
    const p = await signIn();
    await env.DB.batch(["2026-W40", "2026-W46"].map((w) => env.DB.prepare(
      "INSERT INTO hour_runs (week, user_id, started_at, wpm, at) VALUES (?, ?, ?, 50, ?)",
    ).bind(w, p.u.id, new Date().toISOString(), new Date().toISOString())));
    await runSweep(env);
    const weeks = (await rowsOf(p.u.id)).map((r: any) => r.week);
    expect(weeks).not.toContain("2026-W40");
  });
});
