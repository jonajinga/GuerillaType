import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";
import {
  FIRST_SEASON, HONORS_AFTER_MS, closeSeason, forgetHonorsTables, honorsOf, isHonorBoard, publicHonors, recordSeason, seasonToClose, topThree,
} from "../src/lb/honors.js";

/* Season honors (release 270; src/lb/honors.ts; plans/coins.md, C2). */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
const publish = (h: Record<string, string>) => call("PUT", "/me/public", h, { profileId: PROFILE, summary: { streakDays: 1, achievements: 0 } });
const closesAt = (season: string) => {
  const [y, q] = season.split("-Q").map(Number);
  return Date.UTC(y!, q! * 3, 1);
};

describe("which season closes, and when", () => {
  it("records a season a week after it closes, from fall 2026", () => {
    expect(FIRST_SEASON).toBe("2026-Q4");
    expect(HONORS_AFTER_MS).toBe(7 * 86_400_000);
    expect(seasonToClose(Date.UTC(2026, 11, 1))).toBe(null);
    expect(seasonToClose(Date.UTC(2027, 0, 7, 23))).toBe(null);
    expect(seasonToClose(closesAt("2026-Q4") + HONORS_AFTER_MS)).toBe("2026-Q4");
    expect(seasonToClose(Date.UTC(2027, 2, 30))).toBe("2026-Q4");
    expect(seasonToClose(Date.UTC(2027, 3, 8))).toBe("2027-Q1");
  });

  it("gives honors on the ranked boards, never a layout's, the year's, or a quote's own", () => {
    for (const b of ["time-15", "words-50", "daily", "daily-pl", "weekly", "quote-short", "code-js", "time-60-pn", "time-15-pl"]) expect(isHonorBoard(b)).toBe(true);
    for (const b of ["year", "hour", "time-15~qwerty", "q-anthony-failure", ""]) expect(isHonorBoard(b)).toBe(false);
  });
});

describe("the season's close", () => {
  it("records the top three of each board once, in the board's own order, ties by the earlier run", async () => {
    const [a, b, c, d] = [await signIn(), await signIn(), await signIn(), await signIn()];
    /* A test's board keeps its season: a tie at 90 goes to the earlier run. */
    await putEntry(a.u.id, "time-15", "2026-Q4", 90, "2026-11-02T10:00:00.000Z");
    await putEntry(b.u.id, "time-15", "2026-Q4", 90, "2026-11-01T10:00:00.000Z");
    await putEntry(c.u.id, "time-15", "2026-Q4", 80, "2026-10-05T10:00:00.000Z");
    await putEntry(d.u.id, "time-15", "2026-Q4", 70, "2026-10-05T10:00:00.000Z");
    /* Other periods of the same board never count. */
    await putEntry(d.u.id, "time-15", "all", 200, "2026-10-05T10:00:00.000Z");
    await putEntry(d.u.id, "time-15", "2027-Q1", 200, "2027-01-05T10:00:00.000Z");
    await putEntry(d.u.id, "time-15~qwerty", "2026-Q4", 200, "2026-10-05T10:00:00.000Z");
    /* The Daily: each person's fastest day of the season, once. */
    await putEntry(a.u.id, "daily", "2026-10-01", 60, "2026-10-01T10:00:00.000Z");
    await putEntry(a.u.id, "daily", "2026-12-31", 75, "2026-12-31T10:00:00.000Z");
    await putEntry(b.u.id, "daily", "2026-11-11", 70, "2026-11-11T10:00:00.000Z");
    await putEntry(c.u.id, "daily", "2026-09-30", 99, "2026-09-30T10:00:00.000Z");
    await putEntry(c.u.id, "daily", "2027-01-01", 99, "2027-01-01T10:00:00.000Z");
    /* The Weekly challenge: a week whose Monday is in the season. */
    await putEntry(b.u.id, "weekly", "2026-W40", 55, "2026-09-30T10:00:00.000Z");
    await putEntry(c.u.id, "weekly", "2026-W41", 50, "2026-10-06T10:00:00.000Z");
    await putEntry(d.u.id, "weekly", "2026-W53", 65, "2026-12-29T10:00:00.000Z");
    /* The text of the year holds no season. */
    await putEntry(a.u.id, "year", "2026", 99, "2026-11-01T10:00:00.000Z");

    const top = await topThree(env, "2026-Q4");
    const on = (board: string) => top.filter((p) => p.board === board).map((p) => [p.place, p.userId, p.wpm]);
    expect(on("time-15")).toEqual([[1, b.u.id, 90], [2, a.u.id, 90], [3, c.u.id, 80]]);
    expect(on("daily")).toEqual([[1, a.u.id, 75], [2, b.u.id, 70]]);
    expect(on("weekly")).toEqual([[1, d.u.id, 65], [2, c.u.id, 50]]);
    expect(on("year")).toEqual([]);
    expect(top.some((p) => p.board.includes("~"))).toBe(false);

    const n = await closeSeason(env, closesAt("2026-Q4") + HONORS_AFTER_MS);
    expect(n).toBe(7);
    const rows = await env.DB.prepare(`SELECT season, board, place, user_id FROM season_honors ORDER BY board, place`).all<any>();
    expect(rows.results.length).toBe(7);
    expect(rows.results.every((r: any) => r.season === "2026-Q4")).toBe(true);

    /* Once: a later sweep, or the same season asked for again, records nothing. */
    await putEntry(d.u.id, "time-30", "2026-Q4", 99, "2026-11-01T10:00:00.000Z");
    expect(await closeSeason(env, closesAt("2026-Q4") + HONORS_AFTER_MS + 3_600_000)).toBe(null);
    expect(await recordSeason(env, "2026-Q4")).toBe(null);
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM season_honors`).first<any>()).n).toBe(7);
    expect((await env.DB.prepare(`SELECT season, places FROM season_closes`).all<any>()).results).toEqual([{ season: "2026-Q4", places: 7 }]);

    /* A sweep before the week is out records nothing at all. */
    expect(await closeSeason(env, closesAt("2027-Q1") + HONORS_AFTER_MS - 1)).toBe(null);
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM season_closes`).first<any>()).n).toBe(1);

    /* A person's own, newest first, then by place. */
    expect((await honorsOf(env, b.u.id)).map((h) => [h.board, h.place])).toEqual([["time-15", 1], ["daily", 2]]);
  });

  it("records a season with nobody on its boards once, with no places", async () => {
    expect(await recordSeason(env, "2026-Q4")).toBe(0);
    expect(await recordSeason(env, "2026-Q4")).toBe(null);
  });

  it("goes with the account", async () => {
    const a = await signIn();
    await putEntry(a.u.id, "time-60", "2026-Q4", 70, "2026-11-01T10:00:00.000Z");
    await recordSeason(env, "2026-Q4");
    expect((await honorsOf(env, a.u.id)).length).toBe(1);
    await env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(a.u.id).run();
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM season_honors`).first<any>()).n).toBe(0);
  });
});

describe("the tables", () => {
  it("has the migration's tables, and makes them when they are missing", async () => {
    const names = async () => (await env.DB.prepare(`SELECT name FROM sqlite_master WHERE type = 'table' AND name IN ('season_honors', 'season_closes') ORDER BY name`).all<any>()).results.map((r: any) => r.name);
    expect(await names()).toEqual(["season_closes", "season_honors"]);
    await env.DB.prepare("DROP TABLE season_honors").run();
    await env.DB.prepare("DROP TABLE season_closes").run();
    expect(await names()).toEqual([]);
    forgetHonorsTables();
    const a = await signIn();
    await putEntry(a.u.id, "words-25", "2026-Q4", 70, "2026-11-01T10:00:00.000Z");
    expect(await recordSeason(env, "2026-Q4")).toBe(1);
    expect(await names()).toEqual(["season_closes", "season_honors"]);
    /* A service whose tables are missing still answers GET /honors/me. */
    await env.DB.prepare("DROP TABLE season_honors").run();
    forgetHonorsTables();
    const r = await call("GET", "/honors/me", a.h);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ on: true, honors: [] });
  });
});

describe("Show my season honors", () => {
  it("starts on, and the server leaves honors out of the public page while it is off", async () => {
    const a = await signIn();
    await putEntry(a.u.id, "time-15", "2026-Q4", 95, "2026-11-01T10:00:00.000Z");
    await putEntry(a.u.id, "daily", "2026-11-03", 80, "2026-11-03T10:00:00.000Z");
    await recordSeason(env, "2026-Q4");
    expect((await publish(a.h)).status).toBe(200);

    const me = await (await call("GET", "/honors/me", a.h)).json<any>();
    expect(me.on).toBe(true);
    expect(me.honors.map((h: any) => [h.season, h.board, h.place])).toEqual([["2026-Q4", "daily", 1], ["2026-Q4", "time-15", 1]]);

    const shown = await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>();
    expect(shown.honors.map((h: any) => h.board)).toEqual(["daily", "time-15"]);
    expect(shown.honorsTotal).toBe(2);
    expect(Object.keys(shown.honors[0]).sort()).toEqual(["board", "place", "season", "wpm"]);

    const off = await call("PUT", "/honors/public", a.h, { on: false });
    expect(off.status).toBe(200);
    expect(await off.json()).toEqual({ on: false });
    const hidden = await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>();
    expect("honors" in hidden).toBe(false);
    expect("honorsTotal" in hidden).toBe(false);
    expect(await publicHonors(env, a.u.id)).toBe(null);
    /* Hidden from others, never from you. */
    const mine = await (await call("GET", "/honors/me", a.h)).json<any>();
    expect(mine.on).toBe(false);
    expect(mine.honors.length).toBe(2);

    await call("PUT", "/honors/public", a.h, { on: true });
    expect((await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>()).honors.length).toBe(2);
  });

  it("sends nothing for an account with no honors", async () => {
    const a = await signIn();
    await publish(a.h);
    const p = await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>();
    expect("honors" in p).toBe(false);
  });

  it("needs a session, a trusted origin and a yes or no", async () => {
    const a = await signIn();
    expect((await call("GET", "/honors/me", anonHeaders())).status).toBe(401);
    expect((await call("PUT", "/honors/public", { Origin: "https://guerillatype.com" }, { on: false })).status).toBe(401);
    expect((await call("PUT", "/honors/public", { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" }, { on: false })).status).toBe(403);
    expect((await call("PUT", "/honors/public", a.h, { on: "no" })).status).toBe(400);
  });
});
