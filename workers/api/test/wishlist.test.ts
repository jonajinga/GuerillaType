import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { tellWishers } from "../src/social/wishlist.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* The wishlist (migration 0118; src/social/wishlist.ts): a person's own
   list, in order; shown on their public page unless turned off; one
   notice for each thing when one is listed that they may see; counts from
   three up, and never who; gone with the account. */

beforeEach(async () => { await clearAll(); await env.DB.batch([env.DB.prepare("DELETE FROM wishlists"), env.DB.prepare("DELETE FROM wishlist_off")]); });

type Who = Awaited<ReturnType<typeof signIn>>;
const longAgo = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
const put = (w: Who, items: unknown) => call("PUT", "/wishlist", w.h, { items });
const get = async (w: Who) => (await call("GET", "/wishlist", w.h)).json<any>();
const names = async (w: Who) => (await get(w)).items.map((x: any) => x.item);
const start = (w: Who, bought: string[]) => call("POST", "/trade/start", w.h, { bought: Object.fromEntries(bought.map((id) => [id, { at: longAgo(5) }])), earned: Array.from({ length: 20 }, (_, k) => `daily:${longAgo(k + 1).slice(0, 10)}`) });
const list = async (w: Who, item: string, audience = "everyone") => {
  const r = await (await call("POST", "/trade/listings", w.h, { item, want: { coins: 40 }, audience })).json<any>();
  const id = r.mine.find((l: any) => l.item === item).id;
  return id as string;
};
const told = async (w: Who) => (await (await call("GET", "/inbox", w.h)).json<any>()).notices.filter((n: any) => n.kind === "wish");
/* The notices are sent after the answer: ask until the list settles. */
const toldSoon = async (w: Who) => { for (let i = 0; i < 20; i++) { const n = await told(w); if (n.length) return n; await new Promise((r) => setTimeout(r, 50)); } return []; };

describe("a wishlist", () => {
  it("keeps the order it is given, once each, and nothing earned, of the room, or made up", async () => {
    const a = await signIn();
    const r = await (await put(a, ["frame-brass", "head-boonie", "frame-brass", "frame-flare", "q:desk-mug", "nothing-here"])).json<any>();
    expect(r).toEqual({ items: [{ item: "frame-brass", tell: true }, { item: "head-boonie", tell: true }], shown: true });
    await put(a, ["head-boonie", "frame-brass"]);
    expect(await names(a)).toEqual(["head-boonie", "frame-brass"]);
    expect((await put(a, "head-boonie")).status).toBe(400);
    expect((await put(a, Array(51).fill("head-boonie"))).status).toBe(400);
    expect((await call("GET", "/wishlist")).status).toBe(401);
  });

  it("a thing leaves it when it is owned", async () => {
    const a = await signIn();
    await start(a, []);
    await put(a, ["frame-rope", "head-boonie"]);
    expect((await call("POST", "/trade/buy", a.h, { item: "frame-rope" })).status).toBe(200);
    expect(await names(a)).toEqual(["head-boonie"]);
  });

  it("shows on the public page, unless it is turned off", async () => {
    const a = await signIn();
    await put(a, ["head-boonie", "frame-brass"]);
    const page = async () => (await call("GET", `/u/${a.u.handle}`)).json<any>();
    await env.DB.prepare("INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, 'p', '{}', ?)").bind(a.u.id, longAgo(0)).run();
    expect((await page()).wishlist).toEqual(["head-boonie", "frame-brass"]);
    expect((await (await call("POST", "/wishlist/shown", a.h, { on: false })).json<any>()).shown).toBe(false);
    expect((await page()).wishlist).toBeUndefined();
    await call("POST", "/wishlist/shown", a.h, { on: true });
    expect((await page()).wishlist).toHaveLength(2);
  });

  it("tells a person once when a thing on it is listed, and again only if they ask", async () => {
    const a = await signIn(), b = await signIn();
    await start(a, ["head-boonie"]);
    await put(b, ["head-boonie"]);
    const id = await list(a, "head-boonie");
    const n = await toldSoon(b);
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ from: null, data: { item: "head-boonie", coins: 40 }, trade: id });
    expect(JSON.stringify(n)).not.toContain(a.u.handle);
    expect((await get(b)).items).toEqual([{ item: "head-boonie", tell: false }]);
    expect(await tellWishers(env, id)).toBe(0);
    await call("POST", "/wishlist/tell", b.h, { item: "head-boonie", on: true });
    expect(await Promise.all([tellWishers(env, id), tellWishers(env, id)]).then((x) => x.sort())).toEqual([0, 1]);
    /* Taken down, its notices go too. */
    await call("POST", `/trade/listings/${id}/withdraw`, a.h, {});
    expect(await told(b)).toEqual([]);
  });

  it("tells nobody who is blocked, not a friend of a friends-only listing, the lister, or with the switch off", async () => {
    const a = await signIn(), blocked = await signIn(), stranger = await signIn(), friend = await signIn(), off = await signIn();
    await start(a, ["head-boonie"]);
    for (const w of [a, blocked, stranger, friend, off]) await put(w, ["head-boonie"]);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(blocked.u.id, a.u.id, longAgo(1)),
      ...[[a, friend], [friend, a], [a, off], [off, a]].map(([x, y]) => env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(x!.u.id, y!.u.id, longAgo(1))),
    ]);
    expect((await (await call("PUT", "/inbox/prefs", off.h, { wishes: false })).json<any>()).prefs.wishes).toBe(false);
    await list(a, "head-boonie", "friends");
    const heard = await toldSoon(friend);
    expect(heard).toHaveLength(1);
    expect(heard[0].from).toBeNull();
    for (const w of [a, blocked, stranger, off]) expect(await told(w)).toEqual([]);
    /* Those not told keep their place for the next. */
    expect((await get(stranger)).items[0].tell).toBe(true);
  });

  it("counts from three up, and never says who", async () => {
    const all = [await signIn(), await signIn(), await signIn()];
    for (const w of all) await put(w, ["head-boonie"]);
    await put(all[0]!, ["head-boonie", "frame-brass"]);
    expect(await (await call("GET", "/wishlist/counts")).json<any>()).toEqual({ counts: { "head-boonie": 3 } });
  });

  it("goes with the account", async () => {
    const a = await signIn();
    await put(a, ["head-boonie"]);
    await call("POST", "/wishlist/shown", a.h, { on: false });
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    for (const t of ["wishlists", "wishlist_off"]) expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<any>()).n).toBe(0);
  });
});
