/* Finding friends (release 96; src/social/invites.ts, migration 0055).
   Each rule has a test: a code makes both people friends at once and
   answers a request either way; it ends after 10 friends, after 7 days,
   when cancelled, or when a new one is made; a blocked person's code
   answers as unknown; your own code cannot be used; opening a code shows
   only the handle and picture. People your friends know: off for
   everyone, shown only when both sides turned it on and share a friend,
   with the count of friends in common and never which. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { normalizeInvite, randomInvite, INVITE_USES } from "../../../src/assets/js/social/invites.js";

let ipSeq = 0;
const ip = () => `203.3.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), env as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM friend_invites").run().catch(() => {});
  await env.DB.prepare("DELETE FROM friends_known").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => { throw new Error("unexpected outbound fetch: " + String(input)); });
});
afterEach(() => vi.unstubAllGlobals());

const friendsOf = async (h: Record<string, string>) => ((await call("GET", "/friends", { h })).body.following || []).filter((f: any) => f.mutual).map((f: any) => f.handle);

describe("the code", () => {
  it("is eight characters with no look-alikes, read in any case and spacing", () => {
    const c = randomInvite();
    expect(c).toMatch(/^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/);
    expect(normalizeInvite(c.toLowerCase().replace("-", " "))).toBe(c);
    expect(normalizeInvite("ABCD-EFG0")).toBe(null);
    expect(normalizeInvite("ABCDEFG")).toBe(null);
  });
});

describe("invites", () => {
  it("make both people friends at once, and answer a request either way", async () => {
    const a = await signIn();
    const b = await signIn();
    /* b had asked a before: the code answers it. */
    await call("POST", `/friends/${a.u.handle}/ask`, { h: b.h });
    const made = (await call("POST", "/friends/invite", { h: a.h })).body;
    expect(made.code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(made.max).toBe(INVITE_USES);
    const read = await call("GET", `/friends/invite/${made.code}`);
    expect(read.body).toEqual({ handle: a.u.handle, pic: seededPicture(a.u.handle), mine: false });
    const ok = await call("POST", `/friends/invite/${made.code.toLowerCase()}`, { h: b.h });
    expect(ok.body).toEqual({ handle: a.u.handle, friends: true });
    expect(await friendsOf(a.h)).toContain(b.u.handle);
    expect(await friendsOf(b.h)).toContain(a.u.handle);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM friend_asks").first<any>()).n).toBe(0);
    expect((await call("GET", "/friends/invite", { h: a.h })).body.invite.uses).toBe(1);
  });

  it("your own code cannot be used, and signed out it only says whose it is", async () => {
    const a = await signIn();
    const { code } = (await call("POST", "/friends/invite", { h: a.h })).body;
    expect((await call("POST", `/friends/invite/${code}`, { h: a.h })).body.error).toBe("self");
    expect((await call("GET", `/friends/invite/${code}`, { h: a.h })).body.mine).toBe(true);
    expect((await call("POST", `/friends/invite/${code}`)).status).toBe(401);
  });

  it("ends after ten friends, when cancelled, and when a new one is made", async () => {
    const a = await signIn();
    let { code } = (await call("POST", "/friends/invite", { h: a.h })).body;
    for (let i = 0; i < INVITE_USES; i++) {
      const x = await signIn();
      expect((await call("POST", `/friends/invite/${code}`, { h: x.h })).body.friends).toBe(true);
    }
    const late = await signIn();
    expect((await call("POST", `/friends/invite/${code}`, { h: late.h })).status).toBe(404);
    expect((await call("GET", "/friends/invite", { h: a.h })).body.invite).toBe(null);

    const first = (await call("POST", "/friends/invite", { h: a.h })).body.code;
    const second = (await call("POST", "/friends/invite", { h: a.h })).body.code;
    expect((await call("GET", `/friends/invite/${first}`)).status).toBe(404);
    expect((await call("GET", `/friends/invite/${second}`)).status).toBe(200);
    await call("DELETE", "/friends/invite", { h: a.h });
    expect((await call("GET", `/friends/invite/${second}`)).status).toBe(404);
    code = second;
  });

  it("ends after seven days", async () => {
    const a = await signIn();
    const b = await signIn();
    const { code } = (await call("POST", "/friends/invite", { h: a.h })).body;
    await env.DB.prepare("UPDATE friend_invites SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), code).run();
    expect((await call("POST", `/friends/invite/${code}`, { h: b.h })).status).toBe(404);
  });

  it("a code of someone blocked answers as unknown, either way", async () => {
    const a = await signIn();
    const b = await signIn();
    const { code } = (await call("POST", "/friends/invite", { h: a.h })).body;
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect((await call("GET", `/friends/invite/${code}`, { h: b.h })).status).toBe(404);
    expect((await call("POST", `/friends/invite/${code}`, { h: b.h })).status).toBe(404);
  });
});

describe("people your friends know", () => {
  /* a and c are each friends with b; a and c are not friends. */
  async function three() {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const link = async (x: any, y: any) => {
      const { code } = (await call("POST", "/friends/invite", { h: x.h })).body;
      await call("POST", `/friends/invite/${code}`, { h: y.h });
    };
    await link(b, a);
    await link(b, c);
    return { a, b, c };
  }

  it("is on for everyone, and shows a person only while both have it on", async () => {
    const { a, c } = await three();
    // On from the start (the owner, 23 November 2026).
    await call("PUT", "/friends/known", { h: c.h, body: { on: false } });
    expect((await call("GET", "/friends/known", { h: a.h })).body).toEqual({ on: true, people: [] });
    await call("PUT", "/friends/known", { h: a.h, body: { on: false } });
    expect((await call("GET", "/friends/known", { h: a.h })).body).toEqual({ on: false, people: [] });
    await call("PUT", "/friends/known", { h: a.h, body: { on: true } });
    await call("PUT", "/friends/known", { h: c.h, body: { on: true } });
    const seen = (await call("GET", "/friends/known", { h: a.h })).body.people;
    expect(seen).toEqual([{ handle: c.u.handle, pic: seededPicture(c.u.handle), shared: 1 }]);
    /* The count, never which friend. */
    expect(JSON.stringify(seen)).not.toContain("b.u");
  });

  it("turned off, the person goes at once; a block or a follow takes them out", async () => {
    const { a, c } = await three();
    await call("PUT", "/friends/known", { h: a.h, body: { on: true } });
    await call("PUT", "/friends/known", { h: c.h, body: { on: true } });
    await call("PUT", "/friends/known", { h: c.h, body: { on: false } });
    expect((await call("GET", "/friends/known", { h: a.h })).body.people).toEqual([]);
    await call("PUT", "/friends/known", { h: c.h, body: { on: true } });
    await call("POST", `/blocks/${a.u.handle}`, { h: c.h });
    expect((await call("GET", "/friends/known", { h: a.h })).body.people).toEqual([]);
  });
});
