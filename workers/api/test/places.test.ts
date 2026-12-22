import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { placeHistory, recordPlaces, sweepPlaceDays, PLACE_DAYS_KEEP } from "../src/lb/history.js";
import { anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";
import { periodOf, utcDay } from "../../../src/assets/js/engine/ranked.js";

/* Rank over time (release 36, the later part; migration 0018). */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
const DAY = 86_400_000;
const rows = async () => (await env.DB.prepare(
  `SELECT user_id, board, day, rank, total FROM place_days ORDER BY user_id, board, day`,
).all<any>()).results;
const show = (h: Record<string, string>, ranks: boolean) =>
  call("PUT", "/me/public", h, { profileId: PROFILE, summary: { show: { records: true, ranks } } });
const addDay = (userId: string, board: string, day: string, rank: number, total: number) =>
  env.DB.prepare(`INSERT INTO place_days (user_id, board, day, rank, total) VALUES (?, ?, ?, ?, ?)`)
    .bind(userId, board, day, rank, total).run();

describe("the daily record of places", () => {
  it("records only the profiles that show their places, counted as placesFor counts them", async () => {
    const me = await signIn(), other = await signIn(), quiet = await signIn();
    const now = Date.now(), wk = periodOf("week", now)!, at = new Date(now - 60_000).toISOString();
    await putEntry(me.u.id, "time-30", wk, 70, at);
    await putEntry(other.u.id, "time-30", wk, 90, at);
    await putEntry(quiet.u.id, "time-30", wk, 70, new Date(now - 30_000).toISOString());
    await putEntry(me.u.id, "time-30~dvorak", wk, 70, at);
    await putEntry(me.u.id, "time-30", "all", 70, at);
    await show(me.h, true);
    await show(quiet.h, false);

    await recordPlaces(env, now);
    expect(await rows()).toEqual([{ user_id: me.u.id, board: "time-30", day: utcDay(now), rank: 2, total: 3 }]);
    const shown = await (await call("GET", `/u/${me.u.handle}`, anonHeaders())).json<any>();
    expect(shown.ranks.map((r: any) => [r.board, r.rank, r.total])).toEqual([["time-30", 2, 3]]);

    // A later run the same day replaces the row: one row a day.
    await env.DB.prepare(`UPDATE lb_entries SET wpm = 95 WHERE user_id = ? AND board = 'time-30'`).bind(quiet.u.id).run();
    await recordPlaces(env, now + 1000);
    expect(await rows()).toEqual([{ user_id: me.u.id, board: "time-30", day: utcDay(now), rank: 3, total: 3 }]);
  });

  it("is deleted at once when the switch goes off, the profile is withdrawn, the entries or the account are deleted", async () => {
    const day = utcDay(Date.now());
    for (const end of ["switch", "withdraw", "entries", "account"]) {
      await clearAll();
      const me = await signIn(), other = await signIn();
      await show(me.h, true);
      await show(other.h, true);
      await addDay(me.u.id, "time-30", day, 1, 1);
      await addDay(other.u.id, "time-30", day, 1, 1);
      const r = end === "switch" ? await show(me.h, false)
        : end === "withdraw" ? await call("DELETE", "/me/public", me.h)
        : end === "entries" ? await call("DELETE", "/lb/me", me.h)
        : await call("DELETE", "/auth/account", me.h);
      expect(r.status, end).toBe(200);
      expect((await rows()).map((x: any) => x.user_id), end).toEqual([other.u.id]);
    }
  });

  it("keeps a row for a year after its day, and the sweep removes it after that", async () => {
    const me = await signIn();
    const now = Date.now();
    await addDay(me.u.id, "time-30", utcDay(now - (PLACE_DAYS_KEEP + 1) * DAY), 4, 9);
    await addDay(me.u.id, "time-30", utcDay(now - (PLACE_DAYS_KEEP - 1) * DAY), 3, 9);
    expect(await sweepPlaceDays(env, now, 500)).toBe(1);
    expect((await rows()).map((x: any) => x.rank)).toEqual([3]);
  });
});

describe("the profile's best place over time", () => {
  it("is the best place of each week, newest first, while the record is six weeks old or less", async () => {
    const me = await signIn();
    const now = Date.UTC(2026, 10, 15, 12); // a Sunday
    await addDay(me.u.id, "time-30", "2026-11-14", 5, 40);
    await addDay(me.u.id, "words-50", "2026-11-14", 3, 10);
    await addDay(me.u.id, "time-60", "2026-11-10", 3, 30);
    await addDay(me.u.id, "time-30", "2026-11-03", 7, 38);
    await addDay(me.u.id, "time-30", "2026-10-06", 9, 30);
    const h = await placeHistory(env, me.u.id, now);
    expect(h.by).toBe("week");
    // A tie on place goes to the larger board.
    expect(h.rows).toEqual([
      { from: "2026-11-09", board: "time-60", rank: 3, total: 30 },
      { from: "2026-11-02", board: "time-30", rank: 7, total: 38 },
      { from: "2026-10-05", board: "time-30", rank: 9, total: 30 },
    ]);
  });

  it("goes by month once the record is older, at most six rows", async () => {
    const me = await signIn();
    const now = Date.UTC(2026, 10, 15, 12);
    for (let m = 0; m < 9; m++) await addDay(me.u.id, "time-30", utcDay(Date.UTC(2026, 10 - m, 5)), 10 + m, 50);
    const h = await placeHistory(env, me.u.id, now);
    expect(h.by).toBe("month");
    expect(h.rows.map((r) => [r.from, r.rank])).toEqual([
      ["2026-11-01", 10], ["2026-10-01", 11], ["2026-09-01", 12], ["2026-08-01", 13], ["2026-07-01", 14], ["2026-06-01", 15],
    ]);
  });

  it("is on the public profile only with the places", async () => {
    const me = await signIn();
    await show(me.h, false);
    const off = await (await call("GET", `/u/${me.u.handle}`, anonHeaders())).json<any>();
    expect(off.placesOver).toBeUndefined();
    await show(me.h, true);
    await addDay(me.u.id, "time-30", utcDay(Date.now()), 2, 5);
    const on = await (await call("GET", `/u/${me.u.handle}`, anonHeaders())).json<any>();
    expect(on.placesOver.by).toBe("week");
    expect(on.placesOver.rows.map((r: any) => [r.board, r.rank, r.total])).toEqual([["time-30", 2, 5]]);
  });
});
