import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { pairRivals, recordRivalRun } from "../src/social/rival.js";
import { weekOf } from "../src/social/groups.js";
import { MIN_RUNS, inBand } from "../../../src/assets/js/social/rival.js";
import { API, call, clearAll, honestSubmission, signIn } from "./social-helpers.js";

/* A rival (release 60; plans/social.md, section 6, and plans/boards.md,
   "Release 60, a rival" and "A rival for everyone"): every account is
   in unless it turned Find me a rival off, one rival each, nearest speed first, at once on
   turning the switch on and in every hourly sweep; with nobody else to
   pair, the site's owner stands in; each sees the other's handle,
   weekly speed and day typed, and nothing else; nothing can be sent
   between rivals; either ends it at once, and the other hears only that
   it ended. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const WEEK = 7 * DAY;
const now = Date.now();
let weekSeq = 0;
/* A week of its own, so its weekly step runs once there. */
const nextWeek = () => now + (++weekSeq) * WEEK * 10;

/* The Worker with the owner set, as production has it. */
let owner = "";
const ownerEnv = () => ({ ...env, OWNER_ACCOUNT: owner }) as any;
async function callO(method: string, path: string, h: Record<string, string>, body?: unknown) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, {
    method, headers: body === undefined ? h : { ...h, "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), ownerEnv(), ctx);
  await waitOnExecutionContext(ctx);
  return res;
}

const getRival = async (w: Who) => (await call("GET", "/rival", w.h)).json<any>();
const getRivalO = async (w: Who) => (await callO("GET", "/rival", w.h)).json<any>();
const turnOn = (w: Who, on = true) => call("PUT", "/rival", w.h, { on });
const turnOnO = (w: Who, on = true) => callO("PUT", "/rival", w.h, { on });

/* `n` ranked runs at `wpm`, counted in the week of `ms`, as POST
   /lb/submit counts them while the switch is on. */
async function runs(w: Who, n: number, wpm: number, ms = now) {
  for (let i = 0; i < n; i++) await recordRivalRun(env, w.u.id, wpm, ms);
}

/* Two people with the switch on and runs near `wpm`, paired. */
async function rivals(wpm = 60, ms = now) {
  const a = await signIn(), b = await signIn();
  await runs(a, MIN_RUNS, wpm, ms);
  await runs(b, MIN_RUNS, wpm + 2, ms);
  expect(await pairRivals(env, ms)).toBe(1);
  return { a, b, ms };
}
const rivalOf = async (w: Who) => (await env.DB.prepare(
  `SELECT CASE WHEN a_id = ?1 THEN b_id ELSE a_id END AS id FROM rival_pairs WHERE a_id = ?1 OR b_id = ?1`,
).bind(w.u.id).first<{ id: string }>())?.id ?? null;
const standsIn = async (w: Who) => !!(await env.DB.prepare(`SELECT 1 FROM rival_standins WHERE user_id = ?`).bind(w.u.id).first());
const follow = (a: Who, b: Who) => env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)`)
  .bind(a.u.id, b.u.id, new Date().toISOString()).run();
const block = (a: Who, b: Who) => env.DB.prepare(`INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)`)
  .bind(a.u.id, b.u.id, new Date().toISOString()).run();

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
  it("is on until you turn it off; off deletes your row and your speeds, and stays off", async () => {
    const a = await signIn();
    expect(await getRival(a)).toMatchObject({ on: true, rival: null, min: MIN_RUNS, mine: { runs: 0 } });
    await runs(a, 2, 50);
    expect((await getRival(a)).mine).toMatchObject({ runs: 2, week: 50 });
    const off = await (await turnOn(a, false)).json<any>();
    expect(off).toMatchObject({ on: false, rival: null });
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_optins WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
    await runs(a, 2, 50);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first("n")).toBe(0);
    expect(await getRival(a)).toMatchObject({ on: false, rival: null });
    expect(await (await turnOn(a)).json<any>()).toMatchObject({ on: true });
  });

  it("needs a session, and on or off", async () => {
    const a = await signIn();
    expect((await call("GET", "/rival", {})).status).toBe(401);
    expect((await call("PUT", "/rival", a.h, { on: "yes" })).status).toBe(400);
  });
});

describe("ranked runs", () => {
  it("count toward the week's speed unless the switch is off", async () => {
    const a = await signIn();
    const s = await honestSubmission(a.u.id, "words-50");
    const r = await call("POST", "/lb/submit", a.h, s.body);
    expect(r.status).toBe(200);
    const got = await r.json<any>();
    const row = await env.DB.prepare("SELECT week, n, sum FROM rival_speeds WHERE user_id = ?").bind(a.u.id).first<any>();
    expect(row).toMatchObject({ week: weekOf(), n: 1 });
    expect(row.sum).toBeCloseTo(got.computed.wpm, 2);
    await turnOn(a, false);
    await recordRivalRun(env, a.u.id, 70);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM rival_speeds").first("n")).toBe(0);
  });
});

describe("pairing at once", () => {
  it("opening the Rival page pairs you with the person waiting, however far apart", async () => {
    const a = await signIn(), b = await signIn();
    await runs(a, MIN_RUNS, 30);
    await runs(b, MIN_RUNS, 120);
    const seen = await getRival(a);
    expect(seen.rival).toMatchObject({ handle: b.u.handle });
    expect(await rivalOf(b)).toBe(a.u.id);
  });

  it("turning the switch back on pairs you at once", async () => {
    const a = await signIn(), b = await signIn();
    await turnOn(a, false);
    expect((await getRival(b)).rival).toBeNull();
    const seen = await (await turnOn(a)).json<any>();
    expect(seen.rival).toMatchObject({ handle: b.u.handle });
  });

  it("someone near your speed comes first", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await runs(a, MIN_RUNS, 30);
    await runs(b, MIN_RUNS, 80);
    // c's ranked runs on the boards stand in for a speed never counted.
    await env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'words-50', '2026-W01', 78, ?)`)
      .bind(c.u.id, new Date().toISOString()).run();
    await getRival(c);
    expect(await rivalOf(c)).toBe(b.u.id);
    expect(await rivalOf(a)).toBeNull();
  });
});

describe("the hourly pairing", () => {
  it("pairs two people far apart, and leaves one alone waiting", async () => {
    const ms = nextWeek();
    const a = await signIn();
    expect(await pairRivals(env, ms)).toBe(0);
    expect(await getRival(a)).toMatchObject({ on: true, rival: null });
    const b = await signIn();
    await runs(a, MIN_RUNS, 20, ms);
    await runs(b, MIN_RUNS, 120, ms);
    // The same week, an hour later: pairing is no longer once a week.
    expect(await pairRivals(env, ms + 3_600_000)).toBe(1);
    expect(await rivalOf(a)).toBe(b.u.id);
  });

  it("pairs near speeds first, then the nearest of the rest, then people with no speed together", async () => {
    const ms = nextWeek();
    const [a, b, c, d, x, y] = await Promise.all([signIn(), signIn(), signIn(), signIn(), signIn(), signIn()]);
    await runs(a, MIN_RUNS, 60, ms);
    await runs(b, MIN_RUNS, 62, ms);
    await runs(c, MIN_RUNS, 63, ms);
    await runs(d, MIN_RUNS, 120, ms);
    expect(await pairRivals(env, ms)).toBe(3);
    expect(await rivalOf(b)).toBe(c.u.id);
    expect(await rivalOf(a)).toBe(d.u.id);
    expect(await rivalOf(x)).toBe(y.u.id);
  });

  it("pairs by the Skill board's speed when no ranked run was counted", async () => {
    const ms = nextWeek();
    const [a, b, c, d] = await Promise.all([signIn(), signIn(), signIn(), signIn()]);
    const skill = (w: Who, wpm: number) => env.DB.prepare(
      `INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at) VALUES ('en', 'qwerty', ?, 10, ?, 5, ?)`,
    ).bind(w.u.id, wpm, new Date().toISOString()).run();
    await skill(a, 30);
    await skill(b, 90);
    await skill(c, 31);
    await skill(d, 91);
    expect(await pairRivals(env, ms)).toBe(2);
    expect(await rivalOf(a)).toBe(c.u.id);
    expect(await rivalOf(b)).toBe(d.u.id);
  });

  it("nobody who turned it off", async () => {
    const ms = nextWeek();
    const a = await signIn(), off = await signIn();
    await turnOn(off, false);
    expect(await pairRivals(env, ms)).toBe(0);
    expect(await rivalOf(off)).toBeNull();
  });

  it("never pairs two when either blocked the other", async () => {
    const ms = nextWeek();
    const a = await signIn(), b = await signIn();
    await block(a, b);
    expect(await pairRivals(env, ms)).toBe(0);
    expect(await rivalOf(a)).toBeNull();
    // Nor at once.
    await turnOn(a, false);
    await turnOn(a);
    expect(await rivalOf(a)).toBeNull();
  });

  it("pairs two who follow each other only as the last resort", async () => {
    const ms = nextWeek();
    const a = await signIn(), b = await signIn();
    await follow(a, b);
    await follow(b, a);
    // Nobody else, and no owner to stand in: they are paired.
    expect(await pairRivals(env, ms)).toBe(1);
    expect(await rivalOf(a)).toBe(b.u.id);
    await env.DB.prepare("DELETE FROM rival_pairs").run();
    // With someone else waiting, never each other.
    const c = await signIn();
    expect(await pairRivals(env, ms)).toBe(1);
    expect(await rivalOf(a)).not.toBe(b.u.id);
  });

  it("with the owner to stand in, two who follow each other are not paired", async () => {
    const o = await signIn();
    owner = o.u.id;
    await turnOnO(o, false);
    const a = await signIn(), b = await signIn();
    await follow(a, b);
    expect(await pairRivals(ownerEnv(), nextWeek())).toBe(0);
    expect(await standsIn(a)).toBe(true);
    expect(await standsIn(b)).toBe(true);
  });

  it("keeps a pairing while the speeds stay near; ends it when they part and someone near waits", async () => {
    const { a, b, ms } = await rivals(60, nextWeek());
    const c = await signIn();
    // A week later: a is still near b; c is new and near too, but a and b keep each other.
    const ms2 = ms + WEEK;
    await runs(a, MIN_RUNS, 60, ms2);
    await runs(b, MIN_RUNS, 61, ms2);
    expect(await pairRivals(env, ms2)).toBe(0);
    expect(await rivalOf(a)).toBe(b.u.id);
    // b speeds away, with nobody near a waiting: the pairing stays.
    const ms3 = ms2 + WEEK;
    await runs(b, 30, 110, ms3);
    await runs(a, MIN_RUNS, 60, ms3);
    expect(await pairRivals(env, ms3)).toBe(0);
    expect(await rivalOf(a)).toBe(b.u.id);
    // The next week, c waits near a: the pairing ends, and a gets c.
    const ms4 = ms3 + WEEK;
    await runs(c, MIN_RUNS, 61, ms4);
    await runs(a, MIN_RUNS, 60, ms4);
    await runs(b, 30, 110, ms4);
    expect(await pairRivals(env, ms4)).toBe(1);
    expect(await rivalOf(a)).toBe(c.u.id);
    expect(await rivalOf(b)).toBeNull();
  });
});

describe("the owner stands in", () => {
  let o: Who;
  /* The owner's switch off, so the owner only stands in. */
  beforeEach(async () => {
    o = await signIn();
    owner = o.u.id;
    await turnOnO(o, false);
  });

  it("for someone alone, at once, with the owner's switch off, and the owner's speeds from the boards", async () => {
    await env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'words-50', '2026-W01', 71, ?)`)
      .bind(o.u.id, new Date().toISOString()).run();
    const x = await signIn();
    const seen = await (await turnOnO(x)).json<any>();
    expect(seen.rival).toEqual({ handle: o.u.handle, day: null, week: 71, last: null, since: expect.any(String), standIn: true });
    const mine = await getRivalO(o);
    expect(mine).toMatchObject({ on: false, rival: null, standingIn: 1 });
    // The owner's day goes to every stand-in.
    const day = new Date().toISOString().slice(0, 10);
    expect(await (await callO("PUT", "/rival/day", o.h, { day })).json()).toEqual({ ok: true, kept: true });
    expect((await getRivalO(x)).rival.day).toBe(day);
    // Nobody else learns a count.
    expect((await getRivalO(x)).standingIn).toBeUndefined();
  });

  it("with no ranked run known, says so as for anyone", async () => {
    const x = await signIn();
    const seen = await (await turnOnO(x)).json<any>();
    expect(seen.rival).toMatchObject({ handle: o.u.handle, week: null, last: null, standIn: true });
  });

  it("for any number at once, and a person who turns up takes the owner's place", async () => {
    const x = await signIn(), y = await signIn();
    await block(x, y);
    await turnOnO(x);
    await turnOnO(y);
    expect(await standsIn(x)).toBe(true);
    expect(await standsIn(y)).toBe(true);
    expect((await getRivalO(o)).standingIn).toBe(2);
    const z = await signIn();
    await getRivalO(z);
    expect(await rivalOf(z)).toBe(x.u.id);
    expect(await standsIn(x)).toBe(false);
    expect((await getRivalO(o)).standingIn).toBe(1);
    const xs = await getRivalO(x);
    expect(xs.rival).toMatchObject({ handle: z.u.handle });
    expect(xs.rival.standIn).toBeUndefined();
  });

  it("in the hourly sweep, and a person replaces the owner there too", async () => {
    const ms = nextWeek();
    const x = await signIn();
    expect(await pairRivals(ownerEnv(), ms)).toBe(0);
    expect(await standsIn(x)).toBe(true);
    const y = await signIn();
    expect(await pairRivals(ownerEnv(), ms + 3_600_000)).toBe(1);
    expect(await rivalOf(x)).toBe(y.u.id);
    expect(await standsIn(x)).toBe(false);
  });

  it("never for someone who blocked the owner or whom the owner blocked", async () => {
    const x = await signIn(), y = await signIn();
    await block(x, o);
    await block(x, y);
    expect((await (await turnOnO(x)).json<any>()).rival).toBeNull();
    await turnOnO(y);
    expect(await standsIn(y)).toBe(true);
    expect((await callO("POST", `/blocks/${y.u.handle}`, o.h)).status).toBe(200);
    expect(await standsIn(y)).toBe(false);
    expect((await getRivalO(y)).rival).toBeNull();
    expect(await pairRivals(ownerEnv(), nextWeek())).toBe(0);
    expect(await standsIn(x)).toBe(false);
    expect(await standsIn(y)).toBe(false);
  });

  it("ends when you end it, and does not come back until you have had another rival", async () => {
    const x = await signIn();
    await getRivalO(x);
    const r = await (await callO("DELETE", "/rival/pair", x.h)).json<any>();
    expect(r).toMatchObject({ on: true, rival: null });
    expect(await pairRivals(ownerEnv(), nextWeek())).toBe(0);
    expect(await standsIn(x)).toBe(false);
    // Turning the switch off deletes the stand-in, too.
    await turnOnO(x, false);
    const y = await signIn();
    await turnOnO(y);
    await turnOnO(y, false);
    expect(await standsIn(y)).toBe(false);
  });

  it("the owner with the switch on: alone, none; a friend gets the stand-in; a person comes before the owner", async () => {
    const mine = await (await turnOnO(o)).json<any>();
    expect(mine).toMatchObject({ on: true, rival: null, standingIn: 0 });
    // Everyone is the owner's friend, so the owner stands in for them.
    const x = await signIn();
    await follow(x, o);
    await follow(o, x);
    await getRivalO(x);
    expect(await rivalOf(x)).toBeNull();
    expect(await standsIn(x)).toBe(true);
    // A new person is paired with x, not with the owner.
    const y = await signIn();
    await getRivalO(y);
    expect(await rivalOf(y)).toBe(x.u.id);
    expect(await standsIn(x)).toBe(false);
    // Someone who is not the owner's friend, with nobody else free: the owner's own rival.
    const z = await signIn();
    await getRivalO(z);
    expect(await rivalOf(z)).toBe(o.u.id);
    expect((await getRivalO(o)).rival).toMatchObject({ handle: z.u.handle });
  });

  it("without OWNER_ACCOUNT, nobody stands in, and the sweep clears what was", async () => {
    const x = await signIn();
    await turnOnO(x);
    expect(await standsIn(x)).toBe(true);
    expect(await pairRivals(env, nextWeek())).toBe(0);
    expect(await standsIn(x)).toBe(false);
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
  it("is at once, for both; the other hears only that it ended; the two are not paired again until the week turns", async () => {
    const { a, b, ms } = await rivals(60, nextWeek());
    const r = await (await call("DELETE", "/rival/pair", a.h)).json<any>();
    expect(r).toMatchObject({ on: true, rival: null, ended: false });
    expect(await getRival(b)).toMatchObject({ on: true, rival: null, ended: true });
    // Not at once, and not in the hours after.
    expect(await pairRivals(env, ms + 3_600_000)).toBe(0);
    expect(await rivalOf(a)).toBeNull();
    // The next week, with nobody else and no owner, the last resort pairs them.
    expect(await pairRivals(env, ms + WEEK)).toBe(1);
    expect(await rivalOf(a)).toBe(b.u.id);
  });

  it("pairs both again at once when someone else is waiting", async () => {
    const { a, b } = await rivals(60, nextWeek());
    const c = await signIn();
    await call("DELETE", "/rival/pair", a.h);
    expect([await rivalOf(a), await rivalOf(b)]).toContain(c.u.id);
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
