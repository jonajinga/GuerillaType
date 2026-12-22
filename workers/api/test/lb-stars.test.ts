/* Starred leaderboards (release 95; src/lb/stars.ts, migration 0054).
   Each rule has a test here: the stars are kept only while the inbox
   switch Starred boards reset is on, and forgotten when it goes off;
   only real boards, at most 12; the hourly sweep sends one notice per
   person in the hour after a reset, naming only the boards that reset,
   once however often it runs; nobody else's stars reach anyone. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { notifyResets, windowsOpened, resetWindow } from "../src/lb/stars.js";

let ipSeq = 0;
const ip = () => `203.2.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    env as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM lb_stars").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    throw new Error("unexpected outbound fetch: " + String(input instanceof Request ? input.url : input));
  });
});
afterEach(() => vi.unstubAllGlobals());

const notices = async (userId: string) =>
  (await env.DB.prepare("SELECT kind, data, ref FROM notices WHERE user_id = ? AND kind = 'lb_reset'").bind(userId).all<any>()).results ?? [];

const MONDAY_0017 = Date.parse("2026-11-23T00:17:00Z");
const TUESDAY_0017 = Date.parse("2026-11-24T00:17:00Z");
const TUESDAY_0517 = Date.parse("2026-11-24T05:17:00Z");

describe("starred leaderboards", () => {
  it("the switch starts on, and with it off nothing is kept", async () => {
    const a = await signIn();
    // On from the start (the owner, 23 November 2026).
    expect((await call("GET", "/inbox", { h: a.h })).body.prefs.boards).toBe(true);
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: false } });
    const put = await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["daily", "time-15"] } });
    expect(put.status).toBe(200);
    expect(put.body.boards).toEqual([]);
    expect((await call("GET", "/lb/stars", { h: a.h })).body.boards).toEqual([]);
  });

  it("with the switch on the list is kept, and forgotten when it goes off", async () => {
    const a = await signIn();
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: true } });
    expect((await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["daily", "time-15", "daily"] } })).body.boards).toEqual(["daily", "time-15"]);
    expect((await call("GET", "/lb/stars", { h: a.h })).body.boards).toEqual(["daily", "time-15"]);
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: false } });
    expect((await call("GET", "/lb/stars", { h: a.h })).body.boards).toEqual([]);
  });

  it("only real boards, at most twelve, and only signed in", async () => {
    const a = await signIn();
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: true } });
    expect((await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["no-such-board"] } })).body.error).toBe("bad_stars");
    expect((await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["hour"] } })).body.error).toBe("bad_stars");
    expect((await call("PUT", "/lb/stars", { h: a.h, body: { boards: Array(13).fill("daily") } })).body.error).toBe("bad_stars");
    expect((await call("PUT", "/lb/stars", { body: { boards: ["daily"] } })).status).toBe(401);
  });

  it("which windows a reset opens, and which window each board resets on", () => {
    expect([...windowsOpened(MONDAY_0017)].sort()).toEqual(["day", "week"]);
    expect([...windowsOpened(TUESDAY_0017)]).toEqual(["day"]);
    expect(windowsOpened(TUESDAY_0517).size).toBe(0);
    expect([...windowsOpened(Date.parse("2027-01-01T00:17:00Z"))].sort()).toEqual(["day", "year"]);
    expect(resetWindow("daily")).toBe("day");
    expect(resetWindow("time-15")).toBe("week");
    expect(resetWindow("year")).toBe("year");
  });

  it("one notice in the hour after a reset, naming only the boards that reset, once", async () => {
    const a = await signIn();
    const b = await signIn();
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: true } });
    await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["daily", "time-15"] } });
    /* b starred nothing the service keeps: b turned the switch off. */
    await call("PUT", "/inbox/prefs", { h: b.h, body: { boards: false } });
    await call("PUT", "/lb/stars", { h: b.h, body: { boards: ["daily"] } });

    expect(await notifyResets(env as any, TUESDAY_0517)).toBe(0);
    expect(await notices(a.u.id)).toEqual([]);

    expect(await notifyResets(env as any, TUESDAY_0017)).toBe(1);
    let n = await notices(a.u.id);
    expect(n.length).toBe(1);
    expect(JSON.parse(n[0].data).boards).toEqual(["daily"]);
    expect(await notices(b.u.id)).toEqual([]);

    /* A sweep run twice in the hour sends one. */
    await notifyResets(env as any, TUESDAY_0017 + 60_000);
    expect((await notices(a.u.id)).length).toBe(1);

    /* On a Monday the weekly boards reset too, in the same notice. */
    await notifyResets(env as any, MONDAY_0017);
    n = (await notices(a.u.id)).filter((x: any) => x.ref === "lb_reset:2026-11-23");
    expect(n.length).toBe(1);
    expect(JSON.parse(n[0].data).boards).toEqual(["daily", "time-15"]);
  });

  it("the notice is the person's own, shown in their inbox and to no one else", async () => {
    const a = await signIn();
    const b = await signIn();
    await call("PUT", "/inbox/prefs", { h: a.h, body: { boards: true } });
    await call("PUT", "/lb/stars", { h: a.h, body: { boards: ["daily"] } });
    await notifyResets(env as any, TUESDAY_0017);
    const box = (await call("GET", "/inbox", { h: a.h })).body.notices.filter((x: any) => x.kind === "lb_reset");
    expect(box.length).toBe(1);
    expect(box[0].from).toBe(null);
    expect(box[0].data.boards).toEqual(["daily"]);
    expect((await call("GET", "/inbox", { h: b.h })).body.notices.some((x: any) => x.kind === "lb_reset")).toBe(false);
  });
});
