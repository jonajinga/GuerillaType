import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { pairRivals, recordRivalRun } from "../src/social/rival.js";
import { weekOf } from "../src/social/groups.js";
import { MIN_RUNS, inBand } from "../../../src/assets/js/social/rival.js";
import { call, clearAll, honestSubmission, signIn } from "./social-helpers.js";

/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival"): only opted-in players are paired, near each
   other's speed, one rival each, once a week; each sees the other's
   handle, weekly speed and day typed, and nothing else; nothing can be
   sent between rivals; either ends it at once, and the other hears only
   that it ended. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const WEEK = 7 * DAY;
/* A moment well inside a UTC week, so "this week" and "last week" are
   plain in each test. */
const now = Date.now();
let weekSeq = 0;
/* Each pairing in a test runs in a week of its own, so the
   once-a-week claim never stops the next one. */
const nextWeek = () => now + (++weekSeq) * WEEK * 10;

const getRival = async (w: Who) => (await call("GET", "/rival", w.h)).json<any>();
const turnOn = (w: Who, on = true) => call("PUT", "/rival", w.h, { on });

/* `n` ranked runs at `wpm`, counted in the week of `ms`, as POST
   /lb/submit counts them while the switch is on. */
async function runs(w: Who, n: number, wpm: number, ms = now) {
  for (let i = 0; i < n; i++) await recordRivalRun(env, w.u.id, wpm, ms);
}

/* Two people with the switch on and enough runs near `wpm`, paired by
   the weekly pairing in the week of `ms`. */
async function rivals(wpm = 60, ms = nextWeek()) {
  const a = await signIn(), b = await signIn();
  await turnOn(a);
  await turnOn(b);
  await runs(a, MIN_RUNS, wpm, ms);
  await runs(b, MIN_RUNS, wpm + 2, ms);
  expect(await pairRivals(env, ms)).toBe(1);
  return { a, b, ms };
}
const rivalOf = async (w: Who) => (await env.DB.prepare(
  `SELECT CASE WHEN a_id = ?1 THEN b_id ELSE a_id END AS id FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1`,
).bind(w.u.id).first<{ id: string }>())?.id ?? null;

describe("the band", () => {
  it("is within a tenth of the faster speed, or 5 wpm, whichever is wider", () => {
    expect(inBand(60, 65)).toBe(true);
    expect(inBand(60, 66)).toBe(true);
    expect(inBand(60, 67)).toBe(false);
    expect(inBand(20, 25)).toBe(true);
    expect(inBand(20, 26)).toBe(false);
    expect(inBand(0, 3)).toBe(false);
  });
});

describe("the switch", () => {
  it("is off until you turn it on, and off deletes your row and your speeds", async () => {
    const a = await signIn();
    expect(await getRival(a)).toMatchObject({ on: false, rival: null });
    const on = await (await turnOn(a)).json<any>();
    expect(on).toMatchObject({ on: true, rival: null, min: MIN_RUNS, mine: { runs: 0 } });
    await runs(a, 2, 50);
    expect((await getRival(a)).mine).toMatchObject({ runs: 2, week: 50 });
    const off = await (await turnOn(a, false)).json<any>();
    expect(off).toMatchObject({ on: false, rival: null });
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_optins WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
  });

  it("needs a session, and on or off", async () => {
    const a = await signIn();
    expect((await call("GET", "/rival", {})).status).toBe(401);
    expect((await call("PUT", "/rival", a.h, { on: "yes" })).status).toBe(400);
  });
});

describe("ranked runs", () => {
  it("count toward the week's speed only while the switch is on", async () => {
    const a = await signIn();
    await recordRivalRun(env, a.u.id, 70);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds").first("n")).toBe(0);
    await turnOn(a);
    const s = await honestSubmission(a.u.id, "words-50");
    const r = await call("POST", "/lb/submit", a.h, s.body);
    expect(r.status).toBe(200);
    const got = await r.json<any>();
    const row = await env.DB.prepare("SELECT week, n, sum FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first<any>();
    expect(row).toMatchObject({ week: weekOf(), n: 1 });
    expect(row.sum).toBeCloseTo(got.computed.wpm, 2);
  });
});

describe("the weekly pairing", () => {
  it("pairs only people who turned it on, near each other's speed, one rival each", async () => {
    const ms = nextWeek();
    const a = await signIn(), b = await signIn(), c = await signIn(), off = await signIn(), far = await signIn();
    for (const w of [a, b, c, far]) await turnOn(w);
    await runs(a, MIN_RUNS, 60, ms);
    await runs(b, MIN_RUNS, 62, ms);
    await runs(c, MIN_RUNS, 63, ms);
    await runs(far, MIN_RUNS, 120, ms);
    // Runs typed while the switch is off are never counted, so off has none.
    await runs(off, MIN_RUNS, 61, ms);
    expect(await pairRivals(env, ms)).toBe(1);
    expect(await rivalOf(a)).toBe(b.u.id);
    expect(await rivalOf(b)).toBe(a.u.id);
    expect(await rivalOf(c)).toBeNull();
    expect(await rivalOf(far)).toBeNull();
    expect(await rivalOf(off)).toBeNull();
    // Turned on, with runs, but too late for this week: nothing until the next.
    await turnOn(off);
    await runs(off, MIN_RUNS, 61, ms);
    expect(await pairRivals(env, ms)).toBeNull();
    expect(await rivalOf(off)).toBeNull();
  });

  it("needs a few ranked runs, and says so", async () => {
    const ms = nextWeek();
    const a = await signIn(), b = await signIn();
    await turnOn(a);
    await turnOn(b);
    await runs(a, MIN_RUNS - 1, 60, ms);
    await runs(b, MIN_RUNS, 60, ms);
    expect(await pairRivals(env, ms)).toBe(0);
    expect((await getRival(a)).mine.runs).toBe(MIN_RUNS - 1);
  });

  it("never pairs two who follow or block each other", async () => {
    const ms = nextWeek();
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    for (const w of [a, b, c, d]) await turnOn(w);
    for (const w of [a, b, c, d]) await runs(w, MIN_RUNS, 60, ms);
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/blocks/${d.u.handle}`, c.h);
    expect(await pairRivals(env, ms)).toBe(2);
    expect(await rivalOf(a)).not.toBe(b.u.id);
    expect(await rivalOf(c)).not.toBe(d.u.id);
  });

  it("keeps a pairing while the speeds stay near, and finds a new rival when they do not", async () => {
    const { a, b, ms } = await rivals(60);
    const c = await signIn();
    await turnOn(c);
    // A week later: a is still near b; c is new and near too, but a and b keep each other.
    const ms2 = ms + WEEK;
    await runs(c, MIN_RUNS, 61, ms2);
    expect(await pairRivals(env, ms2)).toBe(0);
    expect(await rivalOf(a)).toBe(b.u.id);
    // b speeds away: next week the pairing ends, and a gets c.
    const ms3 = ms2 + WEEK;
    await runs(b, 30, 110, ms3);
    await runs(a, MIN_RUNS, 60, ms3);
    await runs(c, MIN_RUNS, 61, ms3);
    expect(await pairRivals(env, ms3)).toBe(1);
    expect(await rivalOf(a)).toBe(c.u.id);
    expect(await rivalOf(b)).toBeNull();
  });
});

describe("what a rival sees", () => {
  it("is the handle, a weekly speed, the change and the day typed, and nothing else", async () => {
    const { a, b } = await rivals(60, now);
    // Last week, b typed slower.
    await runs(b, 2, 50, now - WEEK);
    const day = new Date().toISOString().slice(0, 10);
    expect(await (await call("PUT", "/rival/day", b.h, { day })).json()).toEqual({ ok: true, kept: true });
    const seen = await getRival(a);
    expect(seen.rival).toEqual({ handle: b.u.handle, day, week: 62, last: 50, since: expect.any(String) });
    expect(seen.mine).toMatchObject({ week: 60, runs: MIN_RUNS });
    expect(Object.keys(seen).sort()).toEqual(["ended", "min", "mine", "on", "rival"]);
  });

  it("keeps the day typed only while you have a rival", async () => {
    const a = await signIn();
    await turnOn(a);
    const day = new Date().toISOString().slice(0, 10);
    expect(await (await call("PUT", "/rival/day", a.h, { day })).json()).toEqual({ ok: true, kept: false });
    expect((await call("PUT", "/rival/day", a.h, { day: "2001-01-01" })).status).toBe(400);
  });
});

describe("nothing can be sent between rivals", () => {
  it("not a phrase, a run, a duel, a suggestion, a partner's ask, a book or a group's invitation", async () => {
    const { a, b } = await rivals();
    // Even with every switch of b's on.
    await call("PUT", "/inbox/prefs", b.h, { race: true, duels: true, runs: true, reactions: true, suggestions: true });
    const refused = async (r: Response) => {
      expect(r.status).toBe(404);
      expect((await r.json<any>()).error).toBe("not_friend");
    };
    await refused(await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 0 }));
    await refused(await call("POST", "/inbox/run", a.h, { to: b.u.handle, q: "x", f: "y" }));
    await refused(await call("POST", "/duels", a.h, { to: b.u.handle }));
    await refused(await call("POST", "/suggest", a.h, { to: b.u.handle, item: { kind: "book", id: "walden" } }));
    await refused(await call("POST", "/partner", a.h, { to: b.u.handle }));
    await refused(await call("POST", "/together", a.h, { to: b.u.handle, book: "walden" }));
    const g = await (await call("POST", "/groups", a.h, {})).json<any>();
    if (g && g.id) expect((await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle })).status).not.toBe(200);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM notices WHERE user_id = ?").bind(b.u.id).first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first("n")).toBe(0);
  });
});

describe("ending", () => {
  it("is at once, for both; the other hears only that it ended, and they are not paired again", async () => {
    const { a, b, ms } = await rivals();
    const r = await (await call("DELETE", "/rival/pair", a.h)).json<any>();
    expect(r).toMatchObject({ on: true, rival: null, ended: false });
    expect(await getRival(b)).toMatchObject({ on: true, rival: null, ended: true });
    // The next week: both still on and near, but not each other again.
    const ms2 = ms + WEEK;
    await runs(a, MIN_RUNS, 60, ms2);
    await runs(b, MIN_RUNS, 61, ms2);
    expect(await pairRivals(env, ms2)).toBe(0);
    expect(await getRival(b)).toMatchObject({ rival: null, ended: false });
  });

  it("turning the switch off ends it too", async () => {
    const { a, b } = await rivals();
    await turnOn(a, false);
    expect(await rivalOf(b)).toBeNull();
    expect(await getRival(b)).toMatchObject({ on: true, rival: null, ended: true });
  });

  it("a block deletes it, and neither is told", async () => {
    const { a, b } = await rivals();
    expect((await call("POST", `/blocks/${b.u.handle}`, a.h)).status).toBe(200);
    expect(await rivalOf(a)).toBeNull();
    expect(await getRival(b)).toMatchObject({ rival: null, ended: false });
  });

  it("deleting an account deletes its rows", async () => {
    const { a, b } = await rivals();
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect(await rivalOf(b)).toBeNull();
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
  });
});
