import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { NINETY_MS, DAY_MS, typedMsOfCopy, minutesLeft, waitText, cardText } from "../../../src/assets/js/engine/ninety.js";
import { readiness } from "../src/lb/ninety.js";
import { call, clearAll, honestSubmission, signIn } from "./social-helpers.js";

/* Ninety minutes before any leaderboard (release 84; src/lb/ninety.ts). */

beforeEach(async () => {
  await env.DB.batch([env.DB.prepare("DELETE FROM profile_tombstones"), env.DB.prepare("DELETE FROM profile_blobs")]);
  await clearAll();
});

const MIN = 60_000;
const P1 = "11111111-2222-4333-8444-555555555555";
const P2 = "99999999-8888-4777-8666-555555555555";
const DEV_A = "aaaaaaaa-1111-4222-8333-444444444444";
const DEV_B = "bbbbbbbb-1111-4222-8333-444444444444";

/* A device's copy as sync/merge.js toBlob writes it, cut to what counts:
   its own part of each day, in runs (timeMs) and in games (gameMs). */
const copyOf = (days: Record<string, { timeMs?: number; gameMs?: number }>) =>
  JSON.stringify({ id: "x", own: { daily: Object.fromEntries(Object.entries(days).map(([d, b]) => [d, { sessions: 1, chars: 100, ...b }])), lifetime: { totalMs: 999 * MIN } }, sessions: [] });

async function gzip(text: string): Promise<Uint8Array> {
  const buf = await new Response(new Blob([text]).stream().pipeThrough(new CompressionStream("gzip"))).arrayBuffer();
  return new Uint8Array(buf);
}

const put = (h: Record<string, string>, profile: string, device: string, body: string | Uint8Array) =>
  SELF.fetch(`https://api.test/sync/${profile}?device=${device}&name=Default`, { method: "PUT", headers: h, body });

describe("engine/ninety.js", () => {
  it("counts a copy's own part of every day, runs and games, at most 24 hours a day", () => {
    expect(typedMsOfCopy(JSON.parse(copyOf({ "2026-11-01": { timeMs: 10 * MIN }, "2026-11-02": { timeMs: 5 * MIN, gameMs: 3 * MIN } })))).toBe(18 * MIN);
    expect(typedMsOfCopy({ own: { daily: { "2026-11-01": { timeMs: 30 * DAY_MS } } } })).toBe(DAY_MS);
    expect(typedMsOfCopy({ own: { daily: { "not-a-day": { timeMs: 50 * MIN }, "2026-11-01": { timeMs: -5, gameMs: "9" } } } })).toBe(0);
    expect(typedMsOfCopy({ own: { daily: [] } })).toBe(0);
    expect(typedMsOfCopy(null)).toBe(0);
    // The lifetime figure is not what counts: the days are.
    expect(typedMsOfCopy({ own: { lifetime: { totalMs: 999 * MIN } } })).toBe(0);
  });

  it("says how much is left in whole minutes, rounded up", () => {
    expect(minutesLeft(NINETY_MS)).toBe(90);
    expect(minutesLeft(61_000)).toBe(2);
    expect(minutesLeft(0)).toBe(0);
    expect(waitText(12 * MIN)).toBe("12 minutes more of any typing, and your runs go on the boards.");
    expect(waitText(30_000)).toBe("1 minute more of any typing, and your runs go on the boards.");
    expect(cardText(12 * MIN, 2 * MIN)).toBe("Not submitted: this run counts toward your 90 minutes, not on a board. 10 minutes more of any typing, and your runs go on the boards.");
    expect(cardText(MIN, 2 * MIN)).toBe("Not submitted: this run counts toward your 90 minutes, not on a board. That makes 90 minutes, so your next ranked run can go on the boards.");
  });
});

describe("the 90 minutes, from the copies the account holds", () => {
  it("an account with nothing synced has all 90 minutes to go", async () => {
    const { h } = await signIn(undefined, { ready: false });
    const r = await call("GET", "/lb/ready", h);
    expect(r.status).toBe(200);
    expect(await r.json<any>()).toEqual({ ready: false, leftMs: NINETY_MS, minutes: 90 });
    expect((await call("GET", "/lb/ready", {})).status).toBe(401);
  });

  it("adds every device's copy of every profile in the account, gzipped or not", async () => {
    const { u, h } = await signIn(undefined, { ready: false });
    expect((await put(h, P1, DEV_A, await gzip(copyOf({ "2026-11-01": { timeMs: 30 * MIN } })))).status).toBe(200);
    expect((await put(h, P1, DEV_B, copyOf({ "2026-11-01": { timeMs: 10 * MIN }, "2026-11-02": { gameMs: 8 * MIN } }))).status).toBe(200);
    expect((await put(h, P2, DEV_A, "not a profile at all")).status).toBe(200);
    const r = await (await call("GET", "/lb/ready", h)).json<any>();
    expect(r).toEqual({ ready: false, leftMs: 42 * MIN, minutes: 42 });
    // Nothing is kept while it is under: no mark.
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_ready WHERE user_id = ?").bind(u.id).first("n")).toBe(0);
    // GET /lb/mine says the same, for the Ranked runs page.
    const mine = await (await call("GET", "/lb/mine", h)).json<any>();
    expect(mine.wait).toEqual({ leftMs: 42 * MIN, minutes: 42 });
  });

  it("only the account's own copies count", async () => {
    const a = await signIn(undefined, { ready: false });
    const b = await signIn(undefined, { ready: false });
    await put(a.h, P1, DEV_A, copyOf({ "2026-11-01": { timeMs: 95 * MIN } }));
    expect((await readiness(env, a.u.id)).ready).toBe(true);
    expect(await readiness(env, b.u.id)).toEqual({ ready: false, leftMs: NINETY_MS, minutes: 90 });
  });

  it("once reached, keeps one mark and stays reached when a profile leaves the account", async () => {
    const { u, h } = await signIn(undefined, { ready: false });
    await put(h, P1, DEV_A, await gzip(copyOf({ "2026-11-01": { timeMs: 50 * MIN }, "2026-11-03": { timeMs: 40 * MIN } })));
    expect(await (await call("GET", "/lb/ready", h)).json<any>()).toEqual({ ready: true });
    const row = await env.DB.prepare("SELECT * FROM lb_ready WHERE user_id = ?").bind(u.id).first<any>();
    expect(Object.keys(row)).toEqual(["user_id"]);
    expect((await SELF.fetch(`https://api.test/sync/${P1}`, { method: "DELETE", headers: h })).status).toBe(200);
    expect(await (await call("GET", "/lb/ready", h)).json<any>()).toEqual({ ready: true });
    const mine = await (await call("GET", "/lb/mine", h)).json<any>();
    expect(mine.wait).toBeUndefined();
    // And the mark goes with the account.
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(u.id).run();
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_ready").first("n")).toBe(0);
  });
});

describe("the rule at the boards", () => {
  it("gives the ticket of a board, with how much is left, so the run can be typed", async () => {
    const { h } = await signIn(undefined, { ready: false });
    await put(h, P1, DEV_A, copyOf({ "2026-11-01": { timeMs: 78 * MIN } }));
    const r = await call("POST", "/lb/ticket", h, { board: "time-15" });
    expect(r.status).toBe(200);
    const t = await r.json<any>();
    expect(t.wait).toEqual({ leftMs: 12 * MIN, minutes: 12 });
    expect(typeof t.ticket).toBe("string");
  });

  it("refuses the submission of a run typed before the 90 minutes, and leaves its ticket unspent", async () => {
    const { u, h } = await signIn(undefined, { ready: false });
    const s = await honestSubmission(u.id, "words-50");
    const r = await call("POST", "/lb/submit", h, s.body);
    expect(r.status).toBe(403);
    const body = await r.json<any>();
    expect(body.error).toBe("not_ninety");
    expect(body.minutes).toBe(90);
    expect(body.leftMs).toBe(NINETY_MS);
    expect(body.message).toBe("90 minutes more of any typing, and your runs go on the boards.");
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries").first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_runs").first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_tickets WHERE user_id = ?").bind(u.id).first("n")).toBe(1);
    // Not kept to be placed later: once the 90 minutes are typed, the
    // board holds only what is sent from then on.
    await put(h, P1, DEV_A, copyOf({ "2026-11-01": { timeMs: 90 * MIN } }));
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries").first("n")).toBe(0);
    const again = await (await call("POST", "/lb/submit", h, s.body)).json<any>();
    expect(again.accepted).toBe(true);
    const ticket = await (await call("POST", "/lb/ticket", h, { board: "time-15" })).json<any>();
    expect(ticket.wait).toBeUndefined();
  });

  it("refuses a run sent to a quote's own board, which has no ticket", async () => {
    const { h } = await signIn(undefined, { ready: false });
    const r = await call("POST", "/lb/submit", h, { board: "q-thoreau-you-can-hardly-convince-a-man-of-an-erro", log: "AA", claimed: { wpm: 1, raw: 1, acc: 100, ms: 1000 } });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("not_ninety");
  });

  it("refuses the weekly hour's ticket, so its one start a week is not spent", async () => {
    const { u, h } = await signIn(undefined, { ready: false });
    const r = await call("POST", "/lb/ticket", h, { board: "hour" });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("not_ninety");
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM hour_runs WHERE user_id = ?").bind(u.id).first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_tickets WHERE user_id = ?").bind(u.id).first("n")).toBe(0);
  });

  it("still asks an account to be a day old first", async () => {
    const { h } = await signIn(3_600_000, { ready: false });
    const r = await call("POST", "/lb/ticket", h, { board: "time-15" });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("account_too_new");
  });
});
