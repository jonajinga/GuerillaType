/* Open duels (release 97; src/social/open-duels.ts, migration 0056).
   Each rule has a test: a duel is its maker's alone until they type it;
   then anyone signed in may type it once, counted by handle unless they
   chose not to be; a run is replayed, and a forged one refused; a
   blocked person sees no duel; the maker sees every counted run by
   handle, and anyone else only the maker and their own; at most three
   open at a time; after seven days it closes, and its maker hears once. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API, typeRun, pack } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { sweepOpenDuels } from "../src/social/open-duels.js";

let ipSeq = 0;
const ip = () => `203.4.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), env as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM open_duel_runs").run().catch(() => {});
  await env.DB.prepare("DELETE FROM open_duels").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => { throw new Error("unexpected outbound fetch: " + String(input)); });
});
afterEach(() => vi.unstubAllGlobals());

const logFor = (d: { board: string; seed: number }, seed = 7) => pack(typeRun(rankedText(d.board, d.seed), d.board, { seed }));

describe("open duels", () => {
  it("are the maker's alone until they type it, then anyone's", async () => {
    const a = await signIn();
    const b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    expect(d.code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).status).toBe(404);
    expect((await call("GET", `/duels/open/${d.code}`)).status).toBe(404);
    const mine = (await call("GET", `/duels/open/${d.code}`, { h: a.h })).body;
    expect([mine.mine, mine.open, mine.made]).toEqual([true, true, false]);
    const sent = await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    expect(sent.status).toBe(200);
    expect(sent.body.maker.wpm).toBeGreaterThan(0);
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } })).body.error).toBe("typed");
    const pub = (await call("GET", `/duels/open/${d.code}`)).body;
    expect(pub.open).toBe(true);
    expect(pub.maker.handle).toBe(a.u.handle);
    expect(pub.runs).toBe(undefined);
  });

  it("a counted run shows the maker the handle; an uncounted one is not kept", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    const rb = (await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3), count: true } })).body;
    expect(rb.me.wpm).toBeGreaterThan(0);
    expect(rb.runs).toBe(undefined);
    const rc = (await call("POST", `/duels/open/${d.code}/run`, { h: c.h, body: { log: logFor(d, 5), count: false } })).body;
    expect(rc.me.counted).toBe(false);
    const maker = (await call("GET", `/duels/open/${d.code}`, { h: a.h })).body;
    expect(maker.takers).toBe(1);
    expect(maker.runs.map((r: any) => r.handle)).toEqual([b.u.handle]);
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } })).body.error).toBe("typed");
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).body.open).toBe(false);
  });

  it("refuses a forged run, and hides from someone blocked", async () => {
    const a = await signIn(), b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    const other = pack(typeRun(rankedText(d.board, d.seed + 1), d.board, { seed: 2 }));
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: other } })).status).toBe(422);
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).status).toBe(404);
  });

  it("three open at a time, seven days each, and one notice when it closes", async () => {
    const a = await signIn(), b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    expect(Date.parse(d.endsAt) - Date.now()).toBeGreaterThan(6.9 * 864e5);
    await call("POST", "/duels/open", { h: a.h });
    await call("POST", "/duels/open", { h: a.h });
    expect((await call("POST", "/duels/open", { h: a.h })).body.error).toBe("too_many");
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } });
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } })).status).toBe(410);
    await sweepOpenDuels(env as any);
    await sweepOpenDuels(env as any);
    const n = (await env.DB.prepare("SELECT data FROM notices WHERE user_id = ? AND kind = 'open_duel'").bind(a.u.id).all<any>()).results ?? [];
    expect(n.length).toBe(1);
    expect(JSON.parse(n[0].data).takers).toBe(1);
  });
});
