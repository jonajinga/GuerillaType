/* Active days (migration 0071; src/active-days.ts).
   - A session touch records the UTC day, once a day however often it
     touches, and a request inside the five minutes writes nothing.
   - The sweep deletes rows over 400 days old, and deleting an account
     deletes its rows.
   - GET /desk/insights `retention`: each figure on a small seeded set,
     with answers worked out by hand, empty cohorts included. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";
import { TOUCH_EVERY_MS } from "../src/auth/session.js";
import { call as callApi, clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
const dayOf = (ms: number) => new Date(ms).toISOString().slice(0, 10);
const ago = (days: number) => dayOf(Date.now() - days * DAY);
/* Monday of this week, and how many days today is after it. */
const since = (new Date().getUTCDay() + 6) % 7;
const monday = (weeksBack: number) => dayOf(Date.now() - (since + 7 * weeksBack) * DAY);
const mondayPlus = (weeksBack: number, plus: number) => dayOf(Date.parse(monday(weeksBack)) + plus * DAY);

let owner = "";
let ownerH: Record<string, string> = {};

async function seed(id: string, days: string[]) {
  await env.DB.batch(days.map((d) => env.DB.prepare("INSERT OR IGNORE INTO active_days (user_id, day) VALUES (?, ?)").bind(id, d)));
}
const rows = async (id?: string) => (await (id
  ? env.DB.prepare("SELECT day FROM active_days WHERE user_id = ? ORDER BY day").bind(id)
  : env.DB.prepare("SELECT day FROM active_days ORDER BY day")).all<{ day: string }>()).results.map((r) => r.day);
/* An account that joined `days` days ago. */
const mk = async (days: number) => (await signIn(days * DAY)).u.id;

async function retention() {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + "/desk/insights", { headers: { Origin: ORIGIN, ...ownerH } }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  expect(res.status).toBe(200);
  return (await res.json<any>()).retention;
}

beforeEach(async () => {
  await clearAll();
  await env.DB.prepare("DELETE FROM active_days").run();
  await env.DB.prepare("DELETE FROM users").run();
  const o = await signIn(400 * DAY);
  owner = o.u.id;
  ownerH = o.h;
});

describe("recording a day", () => {
  it("a touch records today once, however often the session is touched", async () => {
    const { u, h } = await signIn();
    const stale = async () => {
      await env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE user_id = ?")
        .bind(new Date(Date.now() - TOUCH_EVERY_MS - 1000).toISOString(), u.id).run();
    };
    expect(await rows(u.id)).toEqual([]);
    /* A fresh session is inside the five minutes: no write at all. */
    await callApi("GET", "/sync?rev=x", h);
    expect(await rows(u.id)).toEqual([]);
    for (let i = 0; i < 3; i++) {
      await stale();
      await callApi("GET", "/sync?rev=x", h);
      expect(await rows(u.id)).toEqual([ago(0)]);
    }
  });

  it("a touch adds the day to the days already there", async () => {
    const { u, h } = await signIn();
    await seed(u.id, [ago(3)]);
    await env.DB.prepare("UPDATE sessions SET last_seen_at = ? WHERE user_id = ?")
      .bind(new Date(Date.now() - TOUCH_EVERY_MS - 1000).toISOString(), u.id).run();
    await callApi("GET", "/sync?rev=x", h);
    expect(await rows(u.id)).toEqual([ago(3), ago(0)]);
  });
});

describe("keeping 400 days", () => {
  it("the sweep deletes rows older than 400 days and keeps the rest", async () => {
    const a = await mk(500);
    await seed(a, [ago(401), ago(400), ago(399), ago(1)]);
    await runSweep(env);
    expect(await rows(a)).toEqual([ago(400), ago(399), ago(1)]);
  });

  it("deleting an account deletes its days, and only its own", async () => {
    const a = await signIn(5 * DAY), b = await signIn(5 * DAY);
    await seed(a.u.id, [ago(1), ago(2)]);
    await seed(b.u.id, [ago(1)]);
    expect((await callApi("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect(await rows(a.u.id)).toEqual([]);
    expect(await rows(b.u.id)).toEqual([ago(1)]);
  });
});

describe("retention: counts", () => {
  it("is all zeros and nulls with nothing recorded", async () => {
    const r = await retention();
    expect(r.daily).toHaveLength(90);
    expect(r.daily.every((d: any) => d.n === 0)).toBe(true);
    expect(r.daily[89].day).toBe(ago(0));
    expect(r.daily[0].day).toBe(ago(89));
    expect(r.weekly).toHaveLength(13);
    expect(r.weekly.every((w: any) => w.n === 0)).toBe(true);
    expect(r.weekly[12].week).toBe(monday(0));
    expect(r.weekly[0].week).toBe(monday(12));
    expect(r.back).toEqual({ nextDay: { n: 0, share: null }, week: { n: 0, share: null }, after30: { n: 0, share: null } });
    expect(r.daysPerWeek).toBeNull();
    expect(r.cohorts).toHaveLength(8);
    for (const c of r.cohorts) {
      expect(c.n).toBe(0);
      expect(c.shares).toEqual(Array(8).fill(null));
    }
  });

  it("daily counts distinct accounts for each of the last 90 days", async () => {
    const a = await mk(100), b = await mk(100);
    await seed(a, [ago(0), ago(1), ago(90)]);
    await seed(b, [ago(0), ago(89)]);
    const { daily } = await retention();
    expect(daily[89].n).toBe(2);
    expect(daily[88].n).toBe(1);
    expect(daily[0]).toEqual({ day: ago(89), n: 1 });
    expect(daily.reduce((t: number, d: any) => t + d.n, 0)).toBe(4);
  });

  it("weekly counts an account once for the week however many days it was active", async () => {
    const a = await mk(200), b = await mk(200), c = await mk(200), d = await mk(200);
    await seed(a, [mondayPlus(1, 0), mondayPlus(1, 6), mondayPlus(0, 0)]);
    await seed(b, [mondayPlus(1, 6)]);
    await seed(c, [monday(12)]);
    await seed(d, [mondayPlus(13, 6)]);
    const { weekly } = await retention();
    expect(weekly[12]).toEqual({ week: monday(0), n: 1 });
    expect(weekly[11]).toEqual({ week: monday(1), n: 2 });
    expect(weekly[0]).toEqual({ week: monday(12), n: 1 });
    expect(weekly.reduce((t: number, w: any) => t + w.n, 0)).toBe(4);
  });

  it("daysPerWeek is the median of active days in the last 7 days among those active", async () => {
    const a = await mk(100), b = await mk(100), c = await mk(100), d = await mk(100), e = await mk(100);
    await seed(a, [ago(0), ago(1), ago(2)]);
    await seed(b, [ago(0), ago(6), ago(7)]);
    await seed(c, [ago(0), ago(1), ago(2), ago(3), ago(4)]);
    await seed(d, [ago(7), ago(8)]);
    expect((await retention()).daysPerWeek).toBe(3);
    await seed(e, [ago(2)]);
    expect((await retention()).daysPerWeek).toBe(2.5);
  });
});

describe("retention: coming back", () => {
  it("nextDay: accounts 2 to 31 days old active the day after joining", async () => {
    const a = await mk(5), b = await mk(10), c = await mk(31), d = await mk(32), e = await mk(1);
    await seed(a, [ago(4)]);
    await seed(b, [ago(7)]);
    await seed(c, [ago(30)]);
    await seed(d, [ago(31)]);
    await seed(e, [ago(0)]);
    expect((await retention()).back.nextDay).toEqual({ n: 3, share: 0.6667 });
  });

  it("week: accounts 8 to 37 days old active on any of days 1 to 7 after joining", async () => {
    const a = await mk(10), b = await mk(20), c = await mk(37), d = await mk(38), e = await mk(7);
    await seed(a, [ago(10), ago(3)]);
    await seed(b, [ago(12)]);
    await seed(c, [ago(36)]);
    await seed(d, [ago(37)]);
    await seed(e, [ago(6)]);
    expect((await retention()).back.week).toEqual({ n: 3, share: 0.6667 });
  });

  it("after30: accounts 31 to 120 days old active on any day from day 30 on", async () => {
    const a = await mk(31), b = await mk(60), c = await mk(120), d = await mk(121), e = await mk(30);
    await seed(a, [ago(1)]);
    await seed(b, [ago(31)]);
    await seed(c, [ago(20)]);
    await seed(d, [ago(0)]);
    await seed(e, [ago(0)]);
    expect((await retention()).back.after30).toEqual({ n: 3, share: 0.6667 });
  });
});

describe("retention: cohorts", () => {
  it("shares of each joining week active in each week after, null where the week is not reached or no one joined", async () => {
    /* Week M-2: x joined its Monday, y on its Saturday... as days since
       that Monday: x on 0, y on 5. Week M-1: z on its Monday. */
    const join = (weeksBack: number, plus: number) => since + 7 * weeksBack - plus;
    const x = await mk(join(2, 0)), y = await mk(join(2, 5)), z = await mk(join(1, 0));
    await seed(x, [mondayPlus(2, 0), mondayPlus(2, 3), mondayPlus(1, 1), monday(0)]);
    await seed(y, [mondayPlus(1, 6)]);
    await seed(z, [mondayPlus(1, 0)]);
    const { cohorts } = await retention();
    expect(cohorts.map((c: any) => c.week)).toEqual(Array.from({ length: 8 }, (_, i) => monday(7 - i)));
    const byWeek = Object.fromEntries(cohorts.map((c: any) => [c.week, c]));
    expect(byWeek[monday(2)]).toEqual({ week: monday(2), n: 2, shares: [0.5, 1, 0.5, null, null, null, null, null] });
    expect(byWeek[monday(1)]).toEqual({ week: monday(1), n: 1, shares: [1, 0, null, null, null, null, null, null] });
    expect(byWeek[monday(3)].n).toBe(0);
    expect(byWeek[monday(3)].shares).toEqual(Array(8).fill(null));
    expect(byWeek[monday(0)].n).toBe(0);
    expect(byWeek[monday(0)].shares).toEqual(Array(8).fill(null));
  });
});
