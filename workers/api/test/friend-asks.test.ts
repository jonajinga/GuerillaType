import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Add friend, in plain sight (release 83; plans/boards.md, "Release 83,
   Add friend in plain sight"; src/social/friend-asks.ts). */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const ask = (a: Who, b: Who | string) => call("POST", `/friends/${typeof b === "string" ? b : b.u.handle}/ask`, a.h);
const decline = (a: Who, b: Who) => call("POST", `/friends/${b.u.handle}/decline`, a.h);
const states = async (a: Who, handles: string[]) => (await (await call("GET", `/friends/state?h=${handles.join(",")}`, a.h)).json<any>()).states;
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const asks = async (a: Who) => (await inbox(a)).notices.filter((n: any) => n.kind === "friend_ask");
const DAY = 86_400_000;

describe("Add friend", () => {
  it("sends a request: a follow, and a notice that names who asks", async () => {
    const a = await signIn(), b = await signIn();
    const r = await ask(a, b);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ handle: b.u.handle, state: "asked" });
    const [n] = await asks(b);
    expect(n).toMatchObject({ kind: "friend_ask", from: a.u.handle, seen: false });
    expect((await (await call("GET", "/inbox/count", b.h)).json<any>()).unseen).toBe(1);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "asked" });
    expect(await states(b, [a.u.handle])).toEqual({ [a.u.handle]: "asks_you" });
    // Pressing again sends nothing more.
    expect(await (await ask(a, b)).json()).toEqual({ handle: b.u.handle, state: "asked" });
    expect(await asks(b)).toHaveLength(1);
  });

  it("is accepted by the same press from the other side, and the notice goes", async () => {
    const a = await signIn(), b = await signIn();
    await ask(a, b);
    expect(await (await ask(b, a)).json()).toEqual({ handle: a.u.handle, state: "friends" });
    expect(await asks(b)).toEqual([]);
    expect(await asks(a)).toEqual([]);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "friends" });
    const f = await (await call("GET", "/friends", a.h)).json<any>();
    expect(f.following).toMatchObject([{ handle: b.u.handle, mutual: true }]);
    const row = await env.DB.prepare(`SELECT COUNT(*) AS n FROM friend_asks`).first<{ n: number }>();
    expect(row?.n).toBe(0);
  });

  it("is declined without a word: the asker still sees it sent, and cannot ask again for 30 days", async () => {
    const a = await signIn(), b = await signIn();
    await ask(a, b);
    expect((await decline(b, a)).status).toBe(200);
    expect(await asks(b)).toEqual([]);
    expect((await (await call("GET", "/friends", b.h)).json<any>()).followers).toEqual([]);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "asked" });
    expect(await states(b, [a.u.handle])).toEqual({ [a.u.handle]: "none" });
    expect(await (await ask(a, b)).json()).toEqual({ handle: b.u.handle, state: "asked" });
    expect(await asks(b)).toEqual([]);
    // B may still ask A, and A then sees Accept.
    await ask(b, a);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "asks_you" });
    // Declining a friend, or nothing, changes nothing.
    await ask(a, b);
    expect((await decline(b, a)).status).toBe(200);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "friends" });
  });

  it("reaches an inbox at most once in 30 days, however often it is withdrawn and sent", async () => {
    const a = await signIn(), b = await signIn();
    await ask(a, b);
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    expect(await asks(b)).toEqual([]);
    await ask(a, b);
    const again = await asks(b);
    expect(again).toHaveLength(1);
    // Thirty days on, the sweep forgets the request, and a new one may go.
    await env.DB.prepare(`UPDATE friend_asks SET at = ?`).bind(new Date(Date.now() - 31 * DAY).toISOString()).run();
    await env.DB.prepare(`DELETE FROM notices`).run();
    await runSweep(env);
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM friend_asks`).first<{ n: number }>())?.n).toBe(0);
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    await ask(a, b);
    expect(await asks(b)).toHaveLength(1);
  });

  it("is one of the day's sends", async () => {
    const a = await signIn();
    for (let i = 0; i < DAILY_SENDS; i++) expect((await ask(a, await signIn())).status).toBe(200);
    const r = await ask(a, await signIn());
    expect(r.status).toBe(429);
    expect((await r.json<any>()).error).toBe("daily_limit");
  });

  it("respects blocks either way, refuses yourself and unknown handles, and needs a session", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    expect((await ask(a, b)).status).toBe(404);
    expect((await ask(b, a)).status).toBe(404);
    expect(await states(a, [b.u.handle, c.u.handle, a.u.handle, "NoSuchHandle000", "bad handle!"])).toEqual({ [c.u.handle]: "none" });
    expect((await ask(a, a)).status).toBe(400);
    expect((await ask(a, "NoSuchHandle000")).status).toBe(404);
    expect((await call("POST", `/friends/${b.u.handle}/ask`, { Origin: "https://guerillatype.com" })).status).toBe(401);
    expect((await call("GET", `/friends/state?h=${b.u.handle}`)).status).toBe(401);
  });

  it("goes when either blocks the other, request, notice and the 30 days", async () => {
    const a = await signIn(), b = await signIn();
    await ask(a, b);
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    expect(await asks(b)).toEqual([]);
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM friend_asks`).first<{ n: number }>())?.n).toBe(0);
    await call("DELETE", `/blocks/${b.u.handle}`, a.h);
    expect(await states(a, [b.u.handle])).toEqual({ [b.u.handle]: "none" });
  });

  it("answers for at most 100 handles at a time", async () => {
    const a = await signIn();
    const many = Array.from({ length: 101 }, (_, i) => `Brass${i}Kestrel${100 + i}`);
    expect((await call("GET", `/friends/state?h=${many.join(",")}`, a.h)).status).toBe(400);
    expect(await states(a, [])).toEqual({});
  });
});
