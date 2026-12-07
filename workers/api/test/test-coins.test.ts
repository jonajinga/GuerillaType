/* Coins for testing (plans/test-coins.md; migration 0082;
   src/social/test-coins.ts), the owner's desk tool.
   - Owner only: 404 to anyone else, signed in or not.
   - A grant reaches the purse once; a second grant adds to the first;
     taking it away takes back what was put in.
   - It waits for an account that has not opened the Trading Post, and
     arrives with the import, outside the import allowance, once.
   - Coins the browser spent from it before the import are not given twice.
   - It changes no board or public count, and only the account itself
     is told of it, in its own /auth/me. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { ORIGIN, API, clearAll, signIn } from "./social-helpers.js";

type Who = Awaited<ReturnType<typeof signIn>>;
let owner: Who;
const DAY = 86_400_000;
const day = (ago: number) => new Date(Date.now() - ago * DAY).toISOString().slice(0, 10);
const dailies = (n: number) => Array.from({ length: n }, (_, k) => `daily:${day(k + 1)}`);

async function call(method: string, path: string, h: Record<string, string> = {}, body?: unknown) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    { ...env, OWNER_ACCOUNT: owner.u.id } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return res;
}
const json = async (r: Response) => (await r.json()) as any;
const grant = (handle: string, coins?: number, who: Who = owner) => call("POST", "/desk/test-coins", who.h, coins === undefined ? { handle } : { handle, coins });
const take = (handle: string, who: Who = owner) => call("POST", "/desk/test-coins/remove", who.h, { handle });
const start = (w: Who, body: unknown = {}) => call("POST", "/trade/start", w.h, body);
const view = async (w: Who) => json(await call("GET", "/trade", w.h));
const purse = async (w: Who) => (await env.DB.prepare("SELECT coins, imported_coins FROM trade_purses WHERE user_id = ?").bind(w.u.id).first<{ coins: number; imported_coins: number }>());
const me = async (w: Who) => (await json(await call("GET", "/auth/me", w.h))).user;

beforeEach(async () => {
  await clearAll();
  owner = await signIn();
});

describe("the desk's routes", () => {
  it("answer 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    for (const [m, p, b] of [["GET", "/desk/test-coins", undefined], ["POST", "/desk/test-coins", { handle: other.u.handle }], ["POST", "/desk/test-coins/remove", { handle: other.u.handle }]] as const) {
      expect((await call(m, p, other.h, b)).status).toBe(404);
      expect((await call(m, p, { Origin: ORIGIN }, b)).status).toBe(404);
    }
    expect(await purse(other)).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM test_grants").first<{ n: number }>())!.n).toBe(0);
  });

  it("grant a million by default, refuse a bad number or a handle nobody has, and list the holders", async () => {
    const a = await signIn();
    expect((await grant(a.u.handle, 0)).status).toBe(400);
    expect((await grant(a.u.handle, 10_000_001)).status).toBe(400);
    expect((await grant(a.u.handle, 1.5)).status).toBe(400);
    expect((await grant("Nobody-Here")).status).toBe(404);
    const r = await json(await grant(a.u.handle));
    expect(r.grants).toEqual([expect.objectContaining({ handle: a.u.handle, coins: 1_000_000 })]);
    expect((await json(await call("GET", "/desk/test-coins", owner.h))).grants.length).toBe(1);
  });
});

describe("the coins", () => {
  it("reach the purse once, a second grant adds to the first, and taking it away removes it", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(3) });
    const base = (await purse(a))!.coins;
    expect(base).toBeGreaterThan(0);
    await grant(a.u.handle, 1_000_000);
    expect((await purse(a))!.coins).toBe(base + 1_000_000);
    /* Every route settles first; asking again moves nothing more. */
    await view(a); await view(a);
    expect((await purse(a))!.coins).toBe(base + 1_000_000);
    expect((await view(a)).coins).toBe(base + 1_000_000);
    await grant(a.u.handle, 250_000);
    expect((await purse(a))!.coins).toBe(base + 1_250_000);
    expect((await json(await call("GET", "/desk/test-coins", owner.h))).grants[0].coins).toBe(1_250_000);
    await take(a.u.handle);
    expect((await purse(a))!.coins).toBe(base);
    expect((await json(await call("GET", "/desk/test-coins", owner.h))).grants).toEqual([]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM test_grants").first<{ n: number }>())!.n).toBe(0);
  });

  it("show in the Trading Post view as the account's coins", async () => {
    const a = await signIn();
    await start(a);
    await grant(a.u.handle, 5000);
    const items = (await json(await call("GET", "/trade", a.h)));
    expect(items.coins).toBe(5000);
  });

  it("wait for an account that has not opened the Trading Post, then arrive with the import, outside its allowance, once", async () => {
    const a = await signIn(2 * DAY);
    await grant(a.u.handle, 1_000_000);
    expect(await purse(a)).toBeNull();
    expect((await env.DB.prepare("SELECT applied FROM test_grants WHERE user_id = ?").bind(a.u.id).first<any>()).applied).toBe(0);
    /* Two days old: the import allowance is 1,500, and 60 dailies earn more than that. */
    const r = await json(await start(a, { earned: dailies(60) }));
    expect(r.started).toBe(true);
    const p = (await purse(a))!;
    expect(p.imported_coins).toBeLessThan(1_000_000);
    expect(p.coins).toBe(p.imported_coins + 1_000_000);
    await view(a); await start(a, { earned: dailies(60) });
    expect((await purse(a))!.coins).toBe(p.coins);
    expect((await env.DB.prepare("SELECT applied FROM test_grants WHERE user_id = ?").bind(a.u.id).first<any>()).applied).toBe(1_000_000);
  });

  it("are not given twice for coins the browser spent from them before the import", async () => {
    const a = await signIn();
    await grant(a.u.handle, 1000);
    /* An item bought with no earnings at all: the device balance was the grant. */
    const r = await json(await start(a, { bought: { "q:step-2": { at: day(1) + "T10:00:00.000Z" } }, earned: [] }));
    expect(r.started).toBe(true);
    const spent = (await env.DB.prepare("SELECT price FROM trade_quarters WHERE user_id = ?").bind(a.u.id).first<any>());
    expect(spent && spent.price).toBeGreaterThan(0);
    const p = (await purse(a))!;
    expect(p.coins).toBe(Math.max(0, 1000 - spent.price));
  });

  it("are taken back to nothing, never below zero, when they have been spent", async () => {
    const a = await signIn();
    await start(a);
    await grant(a.u.handle, 100);
    await env.DB.prepare("UPDATE trade_purses SET coins = 30 WHERE user_id = ?").bind(a.u.id).run();
    await take(a.u.handle);
    expect((await purse(a))!.coins).toBe(0);
  });

  it("are told only to the account itself, in its own /auth/me, and only while it holds them", async () => {
    const a = await signIn(), b = await signIn();
    expect((await me(a)).testCoins).toBeUndefined();
    await grant(a.u.handle, 700);
    expect((await me(a)).testCoins).toBe(700);
    expect((await me(b)).testCoins).toBeUndefined();
    await take(a.u.handle);
    expect((await me(a)).testCoins).toBeUndefined();
  });

  it("go with the account", async () => {
    const a = await signIn();
    await grant(a.u.handle, 10);
    await env.DB.prepare("PRAGMA foreign_keys = ON").run();
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM test_grants WHERE user_id = ?").bind(a.u.id).first<{ n: number }>())!.n).toBe(0);
  });
});

describe("what is public", () => {
  it("does not change a board, a rank or a public profile, which hold no coins", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(2) });
    const handle = a.u.handle;
    await call("PUT", "/me/public", a.h, { profileId: "p1", summary: { skill: { level: 3, xp: 100, layout: "qwerty", input: "keyboard" }, streakDays: 1, bests: {}, achievements: 2, activity: {} } });
    const read = async () => JSON.stringify([
      await json(await call("GET", `/u/${handle}`, { Origin: ORIGIN })),
      await json(await call("GET", "/leaderboard?board=time%3A60", a.h).catch(() => new Response("{}"))),
    ]);
    const before = await read();
    await grant(handle, 5_000_000);
    expect(await read()).toBe(before);
    expect(before).not.toMatch(/coin/i);
  });
});
