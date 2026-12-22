import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { hourClock } from "../src/lb/hour.js";
import { mintSession } from "../src/auth/session.js";
import { anonHeaders, call, claimFor, clearAll, honestSubmission, pack, signIn, ticketFor, typeRun } from "./social-helpers.js";

/* Post my runs to the boards (24 November 2026; src/lb/posting.ts):
   on unless turned off, kept in opt_outs (what = 'boards'), and with it
   off the service takes no run from the account, from any device. */

beforeEach(clearAll);

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const getPosting = async (h: Record<string, string>) => (await call("GET", "/lb/posting", h)).json<any>();
const setPosting = (h: Record<string, string>, on: unknown) => call("PUT", "/lb/posting", h, { on });
const entriesOf = async (userId: string) =>
  (await env.DB.prepare("SELECT board, period FROM lb_entries WHERE user_id = ?").bind(userId).all<any>()).results ?? [];

const QUOTE = "q-anthony-failure";
/* A quote's run takes a ticket since release 246. */
const quoteRun = async (userId: string) => {
  const t = await ticketFor(userId, QUOTE);
  const log = typeRun(rankedText(QUOTE, 0), QUOTE, { seed: 7 });
  return { ticket: t.ticket, board: QUOTE, log: pack(log), claimed: claimFor(log, QUOTE, 0), layout: "qwerty" };
};

describe("the switch", () => {
  it("starts on, turns off and on, and is kept as an opt-out row", async () => {
    const { u, h } = await signIn();
    expect(await getPosting(h)).toEqual({ on: true });
    const off = await setPosting(h, false);
    expect(off.status).toBe(200);
    expect(await off.json<any>()).toEqual({ on: false });
    expect(await getPosting(h)).toEqual({ on: false });
    const row = await env.DB.prepare("SELECT what FROM opt_outs WHERE user_id = ?").bind(u.id).first<any>();
    expect(row.what).toBe("boards");
    await setPosting(h, true);
    expect(await getPosting(h)).toEqual({ on: true });
    expect(await env.DB.prepare("SELECT 1 FROM opt_outs WHERE user_id = ?").bind(u.id).first()).toBeNull();
  });

  it("needs a session, a trusted origin and a boolean", async () => {
    expect((await call("GET", "/lb/posting", anonHeaders())).status).toBe(401);
    const { token, h } = await signIn();
    const cookieOnly = { Cookie: `__Host-gt_session=${token}`, Origin: "https://evil.example" };
    expect((await call("PUT", "/lb/posting", cookieOnly, { on: false })).status).toBe(403);
    expect((await setPosting(h, "no")).status).toBe(400);
    expect(await getPosting(h)).toEqual({ on: true });
  });

  it("is one person's: another account still posts", async () => {
    const a = await signIn();
    const b = await signIn();
    await setPosting(a.h, false);
    const s = await honestSubmission(b.u.id, "time-15");
    expect((await (await submit(b.h, s.body)).json<any>()).accepted).toBe(true);
  });
});

describe("with posting off", () => {
  it("refuses a ranked run, leaves its ticket unspent, and writes nothing", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-15");
    await setPosting(h, false);
    const r = await submit(h, s.body);
    expect(r.status).toBe(200);
    const res = await r.json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("posting_off");
    expect(await entriesOf(u.id)).toEqual([]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_runs WHERE user_id = ?").bind(u.id).first<any>()).n).toBe(0);
    /* Turned on again, the same run posts: nothing was spent. */
    await setPosting(h, true);
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    expect((await entriesOf(u.id)).length).toBeGreaterThan(0);
  });

  it("refuses a quote run", async () => {
    const { u, h } = await signIn();
    await setPosting(h, false);
    const res = await (await submit(h, await quoteRun(u.id))).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("posting_off");
    expect(res.board).toBe(QUOTE);
    expect(await entriesOf(u.id)).toEqual([]);
  });

  it("refuses a run sent from another device of the same account", async () => {
    const { u, h } = await signIn();
    await setPosting(h, false);
    /* A second session: the device that never heard of the switch. */
    const { token } = await mintSession(env, u.id, "phone");
    const other = { h: { Authorization: `Bearer ${token}`, Origin: h.Origin! } };
    const s = await honestSubmission(u.id, "words-50");
    const res = await (await submit(other.h, s.body)).json<any>();
    expect(res.reason).toBe("posting_off");
    expect(await entriesOf(u.id)).toEqual([]);
  });

  it("still gives a ranked run its ticket, which says it will not be posted", async () => {
    const { h } = await signIn();
    const on = await (await call("POST", "/lb/ticket", h, { board: "time-60" })).json<any>();
    expect(on.posting).toBe(true);
    await setPosting(h, false);
    const r = await call("POST", "/lb/ticket", h, { board: "time-60" });
    expect(r.status).toBe(200);
    const t = await r.json<any>();
    expect(typeof t.ticket).toBe("string");
    expect(t.posting).toBe(false);
  });

  it("keeps what is already on a board", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-15");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    const before = await entriesOf(u.id);
    await setPosting(h, false);
    expect(await entriesOf(u.id)).toEqual(before);
  });
});

describe("the weekly hour, with posting off", () => {
  const OPEN = Date.UTC(2026, 10, 22, 16, 0, 0);
  beforeEach(() => { hourClock.now = () => OPEN + 10 * 60000; });
  afterEach(() => { hourClock.now = () => Date.now(); });

  it("refuses the hour's ticket before its one start is spent", async () => {
    const { u, h } = await signIn();
    await setPosting(h, false);
    const r = await call("POST", "/lb/ticket", h, { board: "hour" });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("posting_off");
    await setPosting(h, true);
    const again = await call("POST", "/lb/ticket", h, { board: "hour" });
    expect(again.status).toBe(200);
    expect(u.id).toBeTruthy();
  });
});
