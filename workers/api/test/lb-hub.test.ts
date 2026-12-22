import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";
import { TESTS, periodOf, shiftPeriod, utcDay } from "../../../src/assets/js/engine/ranked.js";
import { hubBoards } from "../src/lb/hub.js";

/* The leaderboards hub (release 81): GET /lb/hub?lang=, every board of a
   language with its leader, its count and, signed in, your place, in
   the period each board opens on. */

beforeEach(clearAll);

const at = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();
const hubOf = async (q = "", h: Record<string, string> = anonHeaders()) => {
  const r = await call("GET", `/lb/hub${q}`, h);
  return { r, out: r.status === 200 ? await r.json<any>() : null };
};
const byBoard = (out: any) => Object.fromEntries(out.boards.map((b: any) => [b.board, b]));

describe("GET /lb/hub", () => {
  it("lists every board of the language, empty ones with no leader, cached for a minute signed out", async () => {
    const { r, out } = await hubOf();
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("private, max-age=60");
    expect(out.lang).toBe("en");
    expect(out.version).toBe(1);
    expect(out.boards.map((b: any) => b.board)).toEqual([...Object.keys(TESTS), "time-typed", "skill"]);
    for (const b of out.boards) {
      expect(b.total).toBe(0);
      expect(b.leader).toBeNull();
      expect("me" in b).toBe(false);
    }
    const now = Date.now();
    const p = byBoard(out);
    expect(p["time-15"].period).toBe(periodOf("week", now));
    expect(p["daily"].period).toBe(utcDay(now));
    expect(p["weekly"].period).toBe(periodOf("week", now));
    expect(p["year"].period).toBe(utcDay(now).slice(0, 4));
  });

  it("names each board's leader and counts its entries, in its own period only", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const now = Date.now(), wk = periodOf("week", now)!, day = utcDay(now);
    await putEntry(a.u.id, "time-15", wk, 80, at(60_000));
    await putEntry(b.u.id, "time-15", wk, 95, at(50_000));
    await putEntry(c.u.id, "time-15", wk, 95, at(40_000));        // as fast, later: second
    await putEntry(a.u.id, "time-15", "all", 150, at(60_000));    // all time: not this week
    await putEntry(c.u.id, "time-15", shiftPeriod(wk, -1)!, 160, at(8 * 86_400_000));
    await putEntry(a.u.id, "time-15~dvorak", wk, 200, at(60_000)); // a layout's board: not the board
    await putEntry(a.u.id, "daily", day, 70, at(60_000));
    await putEntry(b.u.id, "daily", utcDay(now - 86_400_000), 99, at(86_400_000));
    await putEntry(a.u.id, "year", day.slice(0, 4), 61.5, at(60_000));

    const p = byBoard((await hubOf()).out);
    expect(p["time-15"].total).toBe(3);
    expect(p["time-15"].leader).toEqual({ rank: 1, handle: b.u.handle, wpm: 95, acc: 97, runMs: 15000 });
    expect(p["daily"]).toMatchObject({ total: 1, leader: { rank: 1, handle: a.u.handle, wpm: 70 } });
    expect(p["year"]).toMatchObject({ total: 1, leader: { rank: 1, handle: a.u.handle, wpm: 61.5 } });
    expect(p["time-30"]).toMatchObject({ total: 0, leader: null });
    /* A leader is a place, a handle, a speed, and the run's accuracy and time: nothing else. */
    expect(Object.keys(p["time-15"].leader).sort()).toEqual(["acc", "handle", "rank", "runMs", "wpm"]);
  });

  it("answers a language with that language's boards and the English-only ones", async () => {
    const a = await signIn();
    const now = Date.now();
    await putEntry(a.u.id, "time-15-pl", periodOf("week", now)!, 77, at(60_000));
    await putEntry(a.u.id, "time-15", periodOf("week", now)!, 66, at(60_000));
    await putEntry(a.u.id, "daily-pl", utcDay(now), 55, at(60_000));
    const { out } = await hubOf("?lang=pl");
    expect(out.lang).toBe("pl");
    expect(out.boards.map((b: any) => b.board)).toEqual([...hubBoards("pl"), "time-typed", "skill-pl"]);
    const p = byBoard(out);
    expect(p["time-15-pl"].leader.wpm).toBe(77);
    expect(p["daily-pl"].leader.wpm).toBe(55);
    expect(p["time-15"]).toBeUndefined();
    expect(p["quote-short"]).toBeDefined();
    expect(p["code-py"]).toBeDefined();
    expect(p["weekly"]).toBeDefined();
    expect((await call("GET", "/lb/hub?lang=xx", anonHeaders())).status).toBe(400);
    expect((await call("GET", "/lb/hub?lang=", anonHeaders())).status).toBe(400);
  });

  it("signed in: private, with my own place, and the people I blocked passed over for the leader", async () => {
    const me = await signIn(), pest = await signIn(), other = await signIn();
    const wk = periodOf("week", Date.now())!;
    await putEntry(pest.u.id, "words-50", wk, 120, at(60_000));
    await putEntry(other.u.id, "words-50", wk, 100, at(60_000));
    await putEntry(me.u.id, "words-50", wk, 90, at(60_000));
    await call("POST", `/blocks/${pest.u.handle}`, me.h);

    const { r, out } = await hubOf("", me.h);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    const p = byBoard(out);
    expect(p["words-50"].leader).toEqual({ rank: 2, handle: other.u.handle, wpm: 100, acc: 97, runMs: 15000 });
    expect(p["words-50"].total).toBe(3);
    expect(p["words-50"].me).toEqual({ rank: 3, wpm: 90 });
    expect(p["time-15"].me).toBeNull();

    const theirs = byBoard((await hubOf("", other.h)).out);
    expect(theirs["words-50"].leader.handle).toBe(pest.u.handle);
    expect(theirs["words-50"].me).toEqual({ rank: 2, wpm: 100 });

    /* My own entry, first, is the leader too. */
    await putEntry(me.u.id, "time-60", wk, 140, at(60_000));
    const mine = byBoard((await hubOf("", me.h)).out);
    expect(mine["time-60"].leader).toEqual({ rank: 1, handle: me.u.handle, wpm: 140, acc: 97, runMs: 15000 });
    expect(mine["time-60"].me).toEqual({ rank: 1, wpm: 140 });
  });

  it("is a fixed path: not taken for a board", async () => {
    expect((await call("GET", "/lb/hub", anonHeaders())).status).toBe(200);
    expect((await call("GET", "/lb/hubs", anonHeaders())).status).toBe(404);
    expect((await call("POST", "/lb/hub", anonHeaders())).status).toBe(404);
  });
});
