import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

/* The owner's decision of 22 November 2026: "Have friend requests auto
   approved for me and lift the limit." (social/friend-asks.ts, ask). A
   request to the account in OWNER_ACCOUNT makes the two friends at once;
   the owner's account has no limit of 100 friends and requests, on
   either side; everyone else keeps theirs, also when asking the owner. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
let owner = "";
async function call(method: string, path: string, h: Record<string, string>, body?: unknown) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, {
    method, headers: { ...h, Origin: ORIGIN, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), { ...env, OWNER_ACCOUNT: owner } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: await res.json<any>().catch(() => null) };
}
const ask = (a: Who, b: Who) => call("POST", `/friends/${b.u.handle}/ask`, a.h);
const stateOf = async (a: Who, b: Who) => (await call("GET", `/friends/state?h=${b.u.handle}`, a.h)).body.states[b.u.handle];
const asksTo = async (a: Who) => ((await call("GET", "/inbox", a.h)).body.notices || []).filter((n: any) => n.kind === "friend_ask");

/* `n` made-up accounts that `who` follows and that follow `who` back. */
async function friendsFor(who: string, n: number, tag: string) {
  const now = new Date().toISOString();
  const rows = [];
  for (let i = 0; i < n; i++) {
    const id = `${tag}-${i}`;
    rows.push(env.DB.prepare("INSERT INTO users (id, email, handle, created_at, updated_at) VALUES (?, ?, ?, ?, ?)").bind(id, `${id}@example.com`, `Filler${tag}${i}`, now, now));
    rows.push(env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(who, id, now));
    rows.push(env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(id, who, now));
  }
  await env.DB.batch(rows);
}

describe("friends with the owner", () => {
  it("a request to the owner is accepted at once: both are friends, and nothing waits in the owner's Field Post", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    const r = await ask(a, boss);
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ handle: boss.u.handle, state: "friends" });
    expect(await stateOf(a, boss)).toBe("friends");
    expect(await stateOf(boss, a)).toBe("friends");
    expect(await asksTo(boss)).toEqual([]);
  });

  it("a request already waiting for the owner goes through when pressed again", async () => {
    const boss = await signIn(), a = await signIn();
    owner = "";
    expect((await ask(a, boss)).body.state).toBe("asked");
    owner = boss.u.id;
    expect((await ask(a, boss)).body.state).toBe("friends");
    expect(await stateOf(boss, a)).toBe("friends");
    expect(await asksTo(boss)).toEqual([]);
  });

  it("a request to anyone else still waits for an answer", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn();
    owner = boss.u.id;
    expect((await ask(a, b)).body).toEqual({ handle: b.u.handle, state: "asked" });
    expect(await stateOf(b, a)).toBe("asks_you");
    expect(await asksTo(b)).toHaveLength(1);
    /* And the owner asking someone is an ordinary request too. */
    expect((await ask(boss, b)).body.state).toBe("asked");
  });

  it("the owner has no limit: past 100 friends, more can befriend the owner, and the owner can ask more", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn();
    owner = boss.u.id;
    await friendsFor(boss.u.id, 105, "of-owner");
    expect((await ask(a, boss)).body.state).toBe("friends");
    expect(await stateOf(boss, a)).toBe("friends");
    const r = await ask(boss, b);
    expect(r.status).toBe(200);
    expect(r.body.state).toBe("asked");
  });

  it("anyone else keeps the limit of 100, also when asking the owner", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn();
    owner = boss.u.id;
    await friendsFor(a.u.id, 100, "of-a");
    const toB = await ask(a, b);
    expect(toB.status).toBe(409);
    expect(toB.body.code ?? toB.body.error).toBeTruthy();
    const toBoss = await ask(a, boss);
    expect(toBoss.status).toBe(409);
    expect(await stateOf(a, boss)).toBe("none");
  });

  it("with no OWNER_ACCOUNT, nobody's request is accepted at once", async () => {
    const boss = await signIn(), a = await signIn();
    owner = "";
    expect((await ask(a, boss)).body.state).toBe("asked");
  });
});
