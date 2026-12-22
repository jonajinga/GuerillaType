import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSwap, sweepArrivals } from "../src/social/trading-post.js";
import { HttpError } from "../src/http.js";
import { COOLDOWN_MS, LISTING_CAP, creditOf, importPlan, tradable } from "../../../src/assets/js/engine/trading-post.js";
import { dropCoinsOn, REWARDS } from "../../../src/assets/js/engine/depot.js";
import { ACHIEVEMENT_IDS } from "../../../src/assets/js/engine/achievement-ids.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* The Trading Post (migration 0065; src/social/trading-post.ts;
   plans/boards.md, "The Trading Post"): ownership the service checks,
   seeded once from the browser's count; listings for an item or coins,
   seen by everyone or by friends only; fixed offers, one counter; the
   swap in one batch; a cooldown on items just received; a cap on open
   listings; nothing outside the catalog traded. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const day = (ago: number) => new Date(Date.now() - ago * DAY).toISOString().slice(0, 10);
const longAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
/* `n` daily missions done, the last n days before today: 10 coins each. */
const dailies = (n: number, from = 1) => Array.from({ length: n }, (_, k) => `daily:${day(k + from)}`);

async function start(w: Who, body: Record<string, unknown> = {}) {
  const r = await call("POST", "/trade/start", w.h, body);
  expect(r.status).toBe(200);
  return r.json<any>();
}
const view = async (w: Who) => (await call("GET", "/trade", w.h)).json<any>();
const listIt = (w: Who, item: string, want: unknown, audience?: string) => call("POST", "/trade/listings", w.h, { item, want, ...(audience ? { audience } : {}) });
const offer = (w: Who, id: string, give: unknown) => call("POST", `/trade/listings/${id}/offer`, w.h, { give });
const answer = (w: Who, id: string, what: string, body?: unknown) => call("POST", `/trade/offers/${id}/${what}`, w.h, body ?? {});
const holdings = async (w: Who) => (await env.DB.prepare("SELECT item FROM trade_holdings WHERE user_id = ? ORDER BY item").bind(w.u.id).all<{ item: string }>()).results.map((r) => r.item);
const coins = async (w: Who) => (await env.DB.prepare("SELECT coins FROM trade_purses WHERE user_id = ?").bind(w.u.id).first<{ coins: number }>())?.coins;
const dispatches = async (w: Who) => (await env.DB.prepare("SELECT kind, data, from_id FROM notices WHERE user_id = ? AND kind = 'trade' ORDER BY at").bind(w.u.id).all<any>()).results.map((r) => JSON.parse(r.data).what);
const friends = (a: Who, b: Who) => env.DB.batch([
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, longAgo(1)),
  env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, longAgo(1)),
]);
/* Two traders, each started: A owns the rope frame and the field cap,
   B owns dog tags; each has 200 coins earned, less what was spent. */
async function traders() {
  const a = await signIn(), b = await signIn();
  await start(a, { bought: { "frame-rope": { at: longAgo(5) }, "head-cap": { at: longAgo(5) } }, earned: dailies(20) });
  await start(b, { bought: { "neck-tags": { at: longAgo(5) } }, earned: dailies(20) });
  return { a, b };
}

describe("the one import", () => {
  it("seeds holdings and coins from the browser's count, once, as release 153 counts them", async () => {
    const a = await signIn();
    const v = await start(a, {
      bought: { "frame-rope": { at: longAgo(3) }, "neck-tags": { at: longAgo(3) }, "frame-brass": { at: longAgo(3) }, "owner-beret": { at: longAgo(3) } },
      earned: [...dailies(10), "daily:2099-01-01", "bonus:1", "daily:2001-01-01"],
      drops: { [day(2)]: { n: 20 }, [day(3)]: { n: 900 } },
    });
    // 10 dailies (100) and a drop of 20 pay for two Standard items (100);
    // the brass frame, Unique at 400, they do not (release 612b).
    expect(v.started).toBe(true);
    expect(v.coins).toBe(20);
    expect(v.items.map((i: any) => i.id).sort()).toEqual(["frame-rope", "neck-tags"]);
    const p = await env.DB.prepare("SELECT imported_at, imported_coins, imported_items FROM trade_purses WHERE user_id = ?").bind(a.u.id).first<any>();
    expect(p.imported_coins).toBe(20);
    expect(p.imported_items).toBe(2);
    expect(typeof p.imported_at).toBe("string");
    // A second start reads nothing: the import trusted the browser once.
    const again = await start(a, { bought: { "head-cap": { at: longAgo(3) } }, earned: dailies(300) });
    expect(again.coins).toBe(20);
    expect(await holdings(a)).toEqual(["frame-rope", "neck-tags"]);
  });

  it("counts what your quarters cost, so the coins carried over are the device's (engine/quarters.js)", async () => {
    const a = await signIn();
    const v = await start(a, {
      /* A step built (the Hut, 250), a Rare thing (150) and a Standard
         one (50), at the quarters tables' prices whatever the body says,
         and an id that is no step or thing, which costs nothing. */
      bought: { "q:step-2": { at: longAgo(3), price: 1 }, "q:shelf-brass": { at: longAgo(3) }, "q:floor-rug-red": { at: longAgo(3) }, "q:nothing": { at: longAgo(3) }, "frame-rope": { at: longAgo(3) } },
      earned: dailies(50),
    });
    // 50 dailies (500), less the Hut (250), the shelf (150) and the rug (50), less a Standard item (50).
    expect(v.coins).toBe(0);
    const w = await start((await signIn()), { bought: { "q:floor-rug-red": { at: longAgo(3) } }, earned: dailies(20) });
    expect(w.coins).toBe(150);
    expect(v.items.map((i: any) => i.id)).toEqual(["frame-rope"]);
  });

  it("keeps what the quarters hold, and sells the rest of them once the coins are here (0074)", async () => {
    const a = await signIn();
    const v = await start(a, { bought: { "q:step-2": { at: longAgo(3) }, "q:nothing": { at: longAgo(3) } }, earned: dailies(80) });
    // 80 dailies (800), less the Hut (250).
    expect(v.coins).toBe(550);
    expect(v.quarters.map((q: any) => q.key)).toEqual(["q:step-2"]);
    const buyQ = (key: unknown) => call("POST", "/trade/quarters", a.h, { key });
    // A kind (Rare, 150), then the same again, which buys once.
    let r = await buyQ("q:kind-tree");
    expect(r.status).toBe(200);
    expect((await r.json<any>()).coins).toBe(400);
    expect((await (await buyQ("q:kind-tree")).json<any>()).coins).toBe(400);
    // The Airship is earned, never sold; a key that is no part of quarters is not sold either.
    expect((await buyQ("q:kind-airship")).status).toBe(409);
    expect((await buyQ("frame-rope")).status).toBe(409);
    // The Lodge waits for the Bungalow, and the Bungalow (1,000) for the coins.
    expect((await (await buyQ("q:step-4")).json<any>()).error).toBe("step_first");
    r = await buyQ("q:step-3");
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("short");
    // A style (Standard, 50) and a thing (Rare, 150).
    await buyQ("q:style-treehut");
    const w = await (await buyQ("q:shelf-brass")).json<any>();
    expect(w.coins).toBe(200);
    expect(w.quarters.map((q: any) => q.key).sort()).toEqual(["q:kind-tree", "q:shelf-brass", "q:step-2", "q:style-treehut"]);
    expect(await coins(a)).toBe(200);
    // A frame for the Art place (release 253): Standard, 50; the plain wood frame is everyone's, never sold.
    expect((await buyQ("q:frame-wood")).status).toBe(409);
    expect((await (await buyQ("q:frame-oak")).json<any>()).coins).toBe(150);
    // Pets (release 308): a Rare pet is bought at 150 as a q: key; the owl, panther and pup are earned and never sold, the first pet is a choice and no key.
    expect((await (await buyQ("q:animal-monkey")).json<any>()).coins).toBe(0);
    for (const earned of ["q:animal-owl", "q:animal-panther", "q:animal-pup"]) expect((await buyQ(earned)).status).toBe(409);
    // Not started: nothing is sold.
    expect((await call("POST", "/trade/quarters", (await signIn()).h, { key: "q:kind-tree" })).status).toBe(409);
  });

  it("every later credit is checked: once each, at the table's reward, and none from before the import", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(3) });
    expect(await coins(a)).toBe(30);
    const r = await (await call("POST", "/trade/earn", a.h, { earned: [`daily:${day(0)}`, `daily:${day(0)}`, `daily:${day(1)}`, `daily:${day(6)}`, "daily:2099-01-01"], drops: { [day(0)]: { n: 12 }, [day(1)]: { n: 99 } } })).json<any>();
    // Today's daily (10) and today's drop, as the table counts it. daily:yesterday was imported; six days ago is before the import.
    const all = 10 + (dropCoinsOn(day(0), 12) as number);
    expect(r.credited).toBe(all);
    expect(r.coins).toBe(30 + all);
    const twice = await (await call("POST", "/trade/earn", a.h, { earned: [`daily:${day(0)}`], drops: { [day(0)]: { n: 12 } } })).json<any>();
    expect(twice.credited).toBe(0);
    expect(twice.coins).toBe(30 + all);
  });

  it("a day's drop is the larger of those reported, topped up once (release 243)", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(3) });
    expect(await coins(a)).toBe(30);
    // Device B's 7 reaches the service first, then device A's 20 for the same day.
    const b = await (await call("POST", "/trade/earn", a.h, { drops: { [day(0)]: { n: 7 } } })).json<any>();
    const small = dropCoinsOn(day(0), 7) as number, big = dropCoinsOn(day(0), 20) as number;
    expect(b.credited).toBe(small);
    const up = await (await call("POST", "/trade/earn", a.h, { drops: { [day(0)]: { n: 20 } } })).json<any>();
    expect(up.credited).toBe(big - small);
    expect(up.coins).toBe(30 + big);
    // Reported again, or smaller, it changes nothing; past the largest drop it is refused.
    for (const n of [20, 7, 900]) {
      const again = await (await call("POST", "/trade/earn", a.h, { drops: { [day(0)]: { n } } })).json<any>();
      expect(again.credited).toBe(0);
      expect(again.coins).toBe(30 + big);
    }
  });

  it("from December 28, 2026 every drop is 15, whatever is reported; an older one keeps its own", () => {
    const of = (d: string, n: unknown) => creditOf("drop", d, { nowMs: Date.UTC(2027, 0, 5), coins: n })?.coins;
    expect([of("2026-12-27", 23), of("2026-12-28", 23), of("2027-01-04", 5), of("2027-01-04", 900), of("2027-01-04", undefined)]).toEqual([23, 15, 15, undefined, undefined]);
  });

  it("the first run finished pays 50, once, whenever it is reported", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(3) });
    for (const credited of [REWARDS.first, 0]) expect((await (await call("POST", "/trade/earn", a.h, { earned: ["first:run", "first:run", "first:two"] })).json<any>()).credited).toBe(credited);
    expect(await coins(a)).toBe(80);
    const b = await signIn();
    expect((await start(b, { earned: ["first:run"] })).coins).toBe(50);
    expect((await (await call("POST", "/trade/earn", b.h, { earned: ["first:run"] })).json<any>()).credited).toBe(0);
  });

  it("a year's mission is credited while a person's own year may still run", () => {
    const at = Date.UTC(2027, 5, 1);
    expect(creditOf("mission", "annual:2026", { from: "2027-05-01", nowMs: at })?.coins).toBe(1000);
    expect(creditOf("mission", "annual:2026", { from: "2028-01-01", nowMs: Date.UTC(2028, 0, 2) })).toBeNull();
    expect(creditOf("mission", "annual:2028", { nowMs: at })).toBeNull();
  });

  it("a purchase is checked: on sale, the coins there, bought once", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(6) });
    expect((await call("POST", "/trade/buy", a.h, { item: "frame-brass" })).status).toBe(409);
    const v = await (await call("POST", "/trade/buy", a.h, { item: "frame-rope" })).json<any>();
    expect(v.coins).toBe(10);
    expect(v.items.map((i: any) => i.id)).toEqual(["frame-rope"]);
    const again = await (await call("POST", "/trade/buy", a.h, { item: "frame-rope" })).json<any>();
    expect(again.coins).toBe(10);
    const short = await call("POST", "/trade/buy", a.h, { item: "neck-tags" });
    expect(short.status).toBe(409);
    expect((await short.json<any>()).error).toBe("short");
    expect(await coins(a)).toBe(10);
  });

  it("routes need an account and a start", async () => {
    const a = await signIn();
    expect((await call("GET", "/trade", {})).status).toBe(401);
    expect((await view(a)).started).toBe(false);
    expect((await listIt(a, "frame-rope", { coins: 5 })).status).toBe(409);
  });
});

describe("a fair trade", () => {
  it("an item for coins, taken as listed: swapped at once, and the trader told", async () => {
    const { a, b } = await traders();
    const listed = await (await listIt(a, "frame-rope", { coins: 30 })).json<any>();
    const lid = listed.mine[0].id;
    const seen = await view(b);
    const row = seen.listings.find((l: any) => l.id === lid);
    expect(row).toMatchObject({ item: "frame-rope", want: { coins: 30 }, audience: "everyone", handle: a.u.handle });
    const took = await offer(b, lid, { coins: 30 });
    expect(took.status).toBe(200);
    const after = await took.json<any>();
    expect(typeof after.traded).toBe("string");
    expect(await holdings(a)).toEqual(["head-cap"]);
    expect(await holdings(b)).toEqual(["frame-rope", "neck-tags"]);
    /* The coins leave B and reach A in the trade itself. */
    expect(await coins(b)).toBe(150 - 30);
    expect((await view(a)).coins).toBe(100 + 30);
    expect(await coins(a)).toBe(100 + 30);
    expect((await view(a)).arriving).toEqual([]);
    expect(after.trades[0]).toMatchObject({ in: ["frame-rope"], out: [], coins: -30, handle: a.u.handle });
    expect((await view(a)).trades[0]).toMatchObject({ in: [], out: ["frame-rope"], coins: 30, handle: b.u.handle });
    expect(await dispatches(a)).toEqual(["done"]);
    expect((await view(b)).listings.find((l: any) => l.id === lid)).toBeUndefined();
  });

  it("coins left waiting by an older trade arrive at the next request, whatever day they were due", async () => {
    const { a } = await traders();
    await view(a);
    await env.DB.prepare("INSERT INTO trade_arrivals (id, user_id, coins, due, ref, at) VALUES ('old1', ?1, 25, '2099-01-01T00:00:00Z', 'T', '2026-12-20T00:00:00Z'), ('old2', ?1, 5, '2099-01-01T00:00:00Z', 'T', '2026-12-20T00:00:00Z')").bind(a.u.id).run();
    expect(await Promise.all([view(a), view(a)]).then(() => coins(a))).toBe(130);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM trade_arrivals").first<any>()).n).toBe(0);
    await env.DB.prepare("INSERT INTO trade_arrivals (id, user_id, coins, due, ref, at) VALUES ('old3', ?1, 7, '2099-01-01T00:00:00Z', 'T', '2026-12-20T00:00:00Z')").bind(a.u.id).run();
    await sweepArrivals(env);
    expect(await coins(a)).toBe(137);
  });

  it("the sweep drops each count of coins from newer accounts after 30 days, for people who do not come back too", async () => {
    const { a, b } = await traders();
    const ago = (days: number) => new Date(Date.now() - days * 86_400_000).toISOString();
    await env.DB.prepare("INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES ('old', ?1, 60, ?3), ('kept', ?1, 40, ?4), ('other', ?2, 20, ?3)")
      .bind(a.u.id, b.u.id, ago(40), ago(29)).run();
    await sweepArrivals(env);
    expect((await env.DB.prepare("SELECT id FROM trade_new_coins").all<any>()).results).toEqual([{ id: "kept" }]);
  });

  it("anyone may read the listings for everyone, with no codename and none for friends", async () => {
    const { a } = await traders();
    await listIt(a, "frame-rope", { coins: 30 });
    await call("POST", "/trade/listings", a.h, { item: "head-cap", want: { item: "neck-tags" }, audience: "friends" });
    const r = await call("GET", "/trade/listings");
    expect(r.status).toBe(200);
    const text = await r.text();
    expect(JSON.parse(text).listings).toEqual([{ id: expect.any(String), item: "frame-rope", want: { coins: 30 }, at: expect.any(String) }]);
    expect(text).not.toContain(a.u.handle);
  });

  it("a trader changes the price of a listing, within the limit; nobody else can, and the old price no longer takes it", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 40 })).json<any>()).mine[0].id;
    const price = (w: Who, want: unknown) => call("POST", `/trade/listings/${lid}/price`, w.h, { want });
    expect((await price(b, { coins: 5 })).status).toBe(404);
    expect((await price(a, { coins: 101 })).status).toBe(400);
    expect((await price(a, { item: "neck-tags" })).status).toBe(400);
    const v = await (await price(a, { coins: 60 })).json<any>();
    expect(v.mine[0].want).toEqual({ coins: 60 });
    /* A press on the price it had becomes an offer, and trades nothing. */
    const r = await (await offer(b, lid, { coins: 40 })).json<any>();
    expect([!!r.offered, r.traded]).toEqual([true, undefined]);
    await expect(runSwap(env, { listingId: lid, offerId: null, expect: null, a: a.u.id, x: "frame-rope", b: b.u.id, y: null, n: 40 })).rejects.toMatchObject({ code: "changed" });
    expect(await holdings(a)).toContain("frame-rope");
  });

  it("a trade moves at most twice the Shop's price in coins, however it is made", async () => {
    const { a, b } = await traders();
    const over = async (r: Response) => { const j = await r.json<any>(); return [r.status, j.error, j.message]; };
    const said = [400, "over_cap", "The Shop price is 50. A trade can bring up to 100 coins for it."];
    expect(await over(await listIt(a, "frame-rope", { coins: 101 }))).toEqual(said);
    const lid = (await (await listIt(a, "frame-rope", { coins: 100 })).json<any>()).mine[0].id;
    expect(await over(await offer(b, lid, { coins: 101 }))).toEqual(said);
    const oid = (await (await offer(b, lid, { coins: 90 })).json<any>()).offered;
    expect(await over(await answer(a, oid, "counter", { ask: { coins: 101 } }))).toEqual(said);
    /* Terms agreed before there was a limit. */
    await env.DB.prepare("UPDATE trade_offers SET give_coins = 140 WHERE id = ?").bind(oid).run();
    expect(await over(await answer(a, oid, "accept"))).toEqual(said);
    expect(await holdings(a)).toEqual(["frame-rope", "head-cap"]);
    expect(await coins(b)).toBe(150);
  });

  it("newer accounts send one person at most 1,600 coins in 30 days, however many the trades", async () => {
    const { a, b } = await traders();
    const c = await signIn();
    await start(c, { bought: {}, earned: dailies(20) });
    await env.DB.prepare("INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES ('gone', ?1, 1600, ?2), ('old', ?1, 60, ?3), ('new', ?1, 1450, ?4)")
      .bind(a.u.id, longAgo(31), longAgo(20), longAgo(3)).run();
    const lid = (await (await listIt(a, "frame-rope", { coins: 80 })).json<any>()).mine[0].id;
    expect((await offer(b, lid, { coins: 80 })).status).toBe(200);
    expect((await env.DB.prepare("SELECT SUM(coins) AS n FROM trade_new_coins WHERE user_id = ?").bind(a.u.id).first<any>()).n).toBe(1590);
    const cap = (await (await listIt(a, "head-cap", { coins: 20 })).json<any>()).mine[0].id;
    const had = [await coins(a), await coins(b), await coins(c)];
    const r = await offer(c, cap, { coins: 20 }), j = await r.json<any>();
    expect([r.status, j.error]).toEqual([409, "new_sum"]);
    expect(j.message).toMatch(/^Accounts less than 30 days old can send one person only so many coins\. Offer an item instead, or try again on \w+ \d+, \d{4}, when yours is 30 days old\.$/);
    /* The trader's own answer, when they take an offer that would pass it. */
    const oid = (await (await offer(c, cap, { coins: 15 })).json<any>()).offered;
    const t = await answer(a, oid, "accept"), tj = await t.json<any>();
    expect([t.status, tj.error]).toEqual([409, "new_sum"]);
    const lifts = new Date(Date.parse(longAgo(20)) + 31 * DAY).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    expect(tj.message).toBe(`In 30 days you can take 1,600 coins from accounts less than 30 days old, and this would pass it. Ask for an item instead, or try again on ${lifts}.`);
    expect([await coins(a), await coins(b), await coins(c)]).toEqual(had);
    expect(await holdings(a)).toEqual(["head-cap"]);
    /* What still fits goes through; two at once cannot both. */
    expect((await answer(c, oid, "decline")).status).toBe(200);
    expect((await (await offer(c, cap, { coins: 10 })).json<any>()).offered).toBeTruthy();
  });

  it("two trades at once cannot together pass what newer accounts may send", async () => {
    const { a, b } = await traders();
    const c = await signIn();
    await start(c, { bought: {}, earned: dailies(20) });
    await view(a);
    await env.DB.prepare("INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES ('new', ?1, 1500, ?2)").bind(a.u.id, longAgo(3)).run();
    const one = (await (await listIt(a, "frame-rope", { coins: 70 })).json<any>()).mine[0].id;
    const two = (await (await listIt(a, "head-cap", { coins: 35 })).json<any>()).mine.find((l: any) => l.item === "head-cap").id;
    const got = await Promise.all([offer(b, one, { coins: 70 }), offer(c, two, { coins: 35 })]);
    expect(got.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await env.DB.prepare("SELECT SUM(coins) AS n FROM trade_new_coins WHERE user_id = ?").bind(a.u.id).first<any>()).n).toBeLessThanOrEqual(1600);
  });

  it("the count of coins from newer accounts names nobody, and goes with the account it is of", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 80 })).json<any>()).mine[0].id;
    expect((await offer(b, lid, { coins: 80 })).status).toBe(200);
    const rows = async () => (await env.DB.prepare("SELECT * FROM trade_new_coins").all<any>()).results;
    expect((await call("DELETE", "/auth/account", b.h)).status).toBe(200);
    expect(JSON.stringify(await rows())).not.toContain(b.u.id);
    expect((await rows()).map((r) => [Object.keys(r).sort().join(), r.user_id, r.coins])).toEqual([["at,coins,id,user_id", a.u.id, 80]]);
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect(await rows()).toEqual([]);
  });

  it("two older accounts trade as often as they like: the sum is never counted", async () => {
    const { a, b } = await traders();
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id IN (?, ?)").bind(longAgo(31), a.u.id, b.u.id).run();
    await env.DB.prepare("INSERT INTO trade_new_coins (id, user_id, coins, at) VALUES ('new', ?1, 1600, ?2)").bind(a.u.id, longAgo(3)).run();
    for (let i = 0; i < 3; i++) {
      const lid = (await (await listIt(a, "frame-rope", { coins: 30 })).json<any>()).mine.find((l: any) => l.item === "frame-rope").id;
      expect((await offer(b, lid, { coins: 30 })).status).toBe(200);
      const back = (await (await listIt(b, "frame-rope", { coins: 1 })).json<any>()).mine.find((l: any) => l.item === "frame-rope").id;
      expect((await offer(a, back, { coins: 1 })).status).toBe(200);
    }
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM trade_new_coins").first<any>()).n).toBe(1);
  });

  it("a listing or an offer from before the limit, asking more than a trade can bring, shows only to its owner", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 100 })).json<any>()).mine[0].id;
    const oid = (await (await offer(b, lid, { coins: 90 })).json<any>()).offered;
    await env.DB.prepare("UPDATE trade_listings SET want_coins = 300 WHERE id = ?").bind(lid).run();
    await env.DB.prepare("UPDATE trade_offers SET give_coins = 140 WHERE id = ?").bind(oid).run();
    expect((await view(b)).listings).toEqual([]);
    expect((await view(a)).mine[0].want).toEqual({ coins: 300 });
    expect((await view(a)).offersToMe).toEqual([]);
    expect((await view(b)).myOffers[0].id).toBe(oid);
  });

  it("the Trading Post switch off: the trade still happens, and no dispatch is made", async () => {
    const { a, b } = await traders();
    expect((await call("PUT", "/inbox/prefs", a.h, { trades: false })).status).toBe(200);
    const listed = await (await listIt(a, "frame-rope", { coins: 30 })).json<any>();
    expect((await offer(b, listed.mine[0].id, { coins: 30 })).status).toBe(200);
    expect(await holdings(b)).toEqual(["frame-rope", "neck-tags"]);
    expect(await dispatches(a)).toEqual([]);
  });

  it("an item for an item, offered, countered once and taken", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "head-cap", { coins: 80 })).json<any>()).mine[0].id;
    const made = await (await offer(b, lid, { item: "neck-tags" })).json<any>();
    const oid = made.offered;
    expect(typeof oid).toBe("string");
    expect(await dispatches(a)).toEqual(["offer"]);
    const toA = (await view(a)).offersToMe[0];
    expect(toA).toMatchObject({ id: oid, item: "head-cap", give: { item: "neck-tags" }, state: "open", handle: b.u.handle });
    // One counter, with coins.
    expect((await answer(a, oid, "counter", { ask: { coins: 40 } })).status).toBe(200);
    expect(await dispatches(b)).toEqual(["counter"]);
    const again = await answer(a, oid, "counter", { ask: { coins: 30 } });
    expect(again.status).toBe(409);
    // The trader cannot take their own counter; the offerer does.
    expect((await answer(a, oid, "accept")).status).toBe(404);
    const done = await (await answer(b, oid, "accept")).json<any>();
    expect(typeof done.traded).toBe("string");
    expect(await holdings(a)).toEqual(["frame-rope"]);
    expect(await holdings(b)).toEqual(["head-cap", "neck-tags"]);
    expect(await coins(b)).toBe(150 - 40);
    expect(await coins(a)).toBe(140);
    expect(await dispatches(a)).toEqual(["offer", "done"]);
  });

  it("an offer taken by the trader swaps the items, and decline ends one", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 100 })).json<any>()).mine[0].id;
    const oid = (await (await offer(b, lid, { item: "neck-tags" })).json<any>()).offered;
    const done = await (await answer(a, oid, "accept")).json<any>();
    expect(typeof done.traded).toBe("string");
    expect(await holdings(a)).toEqual(["head-cap", "neck-tags"]);
    expect(await holdings(b)).toEqual(["frame-rope"]);
    expect(await dispatches(b)).toEqual(["done"]);

    const lid2 = (await (await listIt(a, "head-cap", { coins: 100 })).json<any>()).mine[0].id;
    const oid2 = (await (await offer(b, lid2, { coins: 20 })).json<any>()).offered;
    expect((await answer(a, oid2, "decline")).status).toBe(200);
    expect((await answer(b, oid2, "accept")).status).toBe(404);
    expect(await holdings(a)).toEqual(["head-cap", "neck-tags"]);
  });
});

describe("ownership the service checks", () => {
  it("refuses an item you do not own, to list or to offer", async () => {
    const { a, b } = await traders();
    const r = await listIt(b, "frame-rope", { coins: 5 });
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("not_owned");
    const lid = (await (await listIt(a, "frame-rope", { coins: 30 })).json<any>()).mine[0].id;
    const o = await offer(b, lid, { item: "head-cap" });
    expect(o.status).toBe(409);
    expect((await o.json<any>()).error).toBe("not_owned");
    await env.DB.prepare("UPDATE trade_purses SET coins = 40 WHERE user_id = ?").bind(b.u.id).run();
    const rich = await offer(b, lid, { coins: 100 });
    expect((await rich.json<any>()).error).toBe("short");
    expect(await holdings(a)).toEqual(["frame-rope", "head-cap"]);
  });

  it("the swap is all or nothing: a check that fails inside the batch rolls every part back", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 30 })).json<any>()).mine[0].id;
    const coinsA = await coins(a), coinsB = await coins(b);
    // B spends the coins elsewhere after the routes looked.
    await env.DB.prepare("UPDATE trade_purses SET coins = 10 WHERE user_id = ?").bind(b.u.id).run();
    await expect(runSwap(env, { listingId: lid, offerId: null, expect: null, a: a.u.id, x: "frame-rope", b: b.u.id, y: null, n: 30 }))
      .rejects.toSatisfy((e: unknown) => e instanceof HttpError && e.code === "changed");
    // B gives away the dog tags before an item-for-item swap.
    await env.DB.prepare("DELETE FROM trade_holdings WHERE user_id = ? AND item = 'neck-tags'").bind(b.u.id).run();
    await expect(runSwap(env, { listingId: lid, offerId: null, expect: null, a: a.u.id, x: "frame-rope", b: b.u.id, y: "neck-tags", n: null }))
      .rejects.toSatisfy((e: unknown) => e instanceof HttpError && e.code === "changed");
    expect(await holdings(a)).toEqual(["frame-rope", "head-cap"]);
    expect(await holdings(b)).toEqual([]);
    expect(await coins(a)).toBe(coinsA);
    expect(await coins(b)).toBe(10);
    expect(coinsB).toBe(150);
    const l = await env.DB.prepare("SELECT closed_at FROM trade_listings WHERE id = ?").bind(lid).first<any>();
    expect(l.closed_at).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM trade_log").first<any>()).n).toBe(0);
  });

  it("an item just received can be listed again at once (the owner, December 13, 2026)", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 30 })).json<any>()).mine[0].id;
    await offer(b, lid, { coins: 30 });
    expect((await listIt(b, "frame-rope", { coins: 50 })).status).toBe(200);
    // A Depot purchase can go at once too.
    await call("POST", "/trade/buy", a.h, { item: "neck-scarf" });
    expect((await listIt(a, "neck-scarf", { coins: 5 })).status).toBe(200);
  });

  it(`caps open listings at ${LISTING_CAP} a person`, async () => {
    const a = await signIn(60 * DAY);
    const six = ["frame-rope", "head-cap", "neck-tags", "neck-scarf", "face-grass", "face-toothpick", "frame-bamboo", "frame-brass", "head-boonie", "head-beanie", "neck-compass"];
    await start(a, { bought: Object.fromEntries(six.map((id) => [id, { at: longAgo(4) }])), earned: dailies(120) });
    for (const id of six.slice(0, LISTING_CAP)) expect((await listIt(a, id, { coins: 10 })).status).toBe(200);
    const sixth = await listIt(a, six[LISTING_CAP]!, { coins: 10 });
    expect(sixth.status).toBe(409);
    expect((await sixth.json<any>()).error).toBe("cap");
    expect((await listIt(a, "frame-rope", { coins: 12 })).status).toBe(409);
    const v = await view(a);
    expect((await call("POST", `/trade/listings/${v.mine[0].id}/withdraw`, a.h)).status).toBe(200);
    expect((await listIt(a, six[LISTING_CAP]!, { coins: 10 })).status).toBe(200);
  });

  it("a friends-only listing is seen and taken only by friends", async () => {
    const { a, b } = await traders();
    const c = await signIn();
    await start(c, { earned: dailies(20) });
    await friends(a, b);
    const listed = await (await listIt(a, "frame-rope", { coins: 30 }, "friends")).json<any>();
    const lid = listed.mine[0].id;
    expect(listed.mine[0].audience).toBe("friends");
    expect((await view(c)).listings.map((l: any) => l.id)).not.toContain(lid);
    expect((await offer(c, lid, { coins: 30 })).status).toBe(404);
    expect((await view(b)).listings.map((l: any) => l.id)).toContain(lid);
    // Everyone is the default.
    const open = await (await listIt(a, "head-cap", { coins: 30 })).json<any>();
    const capId = open.mine.find((l: any) => l.item === "head-cap").id;
    expect(open.mine.find((l: any) => l.item === "head-cap").audience).toBe("everyone");
    expect((await view(c)).listings.map((l: any) => l.id)).toContain(capId);
    expect((await offer(b, lid, { coins: 30 })).status).toBe(200);
  });

  it("refuses an item outside the catalog, whatever it is called", async () => {
    const a = await signIn();
    await start(a, { bought: { "owner-beret": { at: longAgo(3) }, "head-beret": { at: longAgo(3) } }, earned: dailies(5) });
    expect(await holdings(a)).toEqual([]);
    expect(tradable("owner-beret")).toBe(false);
    expect(tradable("head-beret")).toBe(false);
    expect(importPlan({ bought: { "beret": {} } }).items).toEqual([]);
    for (const item of ["owner-beret", "beret", "head-beret"]) {
      const r = await listIt(a, item, { coins: 5 });
      expect(r.status).toBe(400);
      expect((await r.json<any>()).error).toBe("not_tradable");
    }
    const { a: x } = await traders();
    const lid = (await (await listIt(x, "frame-rope", { coins: 30 })).json<any>()).mine[0].id;
    expect((await offer(a, lid, { item: "owner-beret" })).status).toBe(400);
    expect((await listIt(x, "head-cap", { item: "owner-beret" })).status).toBe(400);
  });
});

describe("selling back (release 196)", () => {
  it("gives half the grade's price, rounded down, once; buying again costs the full price", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(10) });
    await call("POST", "/trade/buy", a.h, { item: "frame-rope" });
    expect(await coins(a)).toBe(50);
    const r = await call("POST", "/trade/sell", a.h, { item: "frame-rope" });
    expect(r.status).toBe(200);
    const v = await r.json<any>();
    expect(v.sold).toEqual({ item: "frame-rope", coins: 25 });
    expect(v.coins).toBe(75);
    expect(await holdings(a)).toEqual([]);
    // Asked twice, sold once.
    const twice = await call("POST", "/trade/sell", a.h, { item: "frame-rope" });
    expect((await twice.json<any>()).error).toBe("not_held");
    expect(await coins(a)).toBe(75);
    // Buy and sell again: each loop loses coins.
    await call("POST", "/trade/buy", a.h, { item: "frame-rope" });
    await call("POST", "/trade/sell", a.h, { item: "frame-rope" });
    expect(await coins(a)).toBe(50);
  });

  it("refuses an item in its cooldown from a trade, listed, offered, earned or not held", async () => {
    const { a, b } = await traders();
    const lid = (await (await listIt(a, "frame-rope", { coins: 30 })).json<any>()).mine[0].id;
    expect((await (await call("POST", "/trade/sell", a.h, { item: "frame-rope" })).json<any>()).error).toBe("listed");
    const lb = (await (await listIt(b, "neck-tags", { coins: 40 })).json<any>()).mine[0].id;
    await offer(a, lb, { item: "head-cap" });
    expect((await (await call("POST", "/trade/sell", a.h, { item: "head-cap" })).json<any>()).error).toBe("offered");
    await offer(b, lid, { coins: 30 });
    // B received the rope frame in a trade just now.
    if ((await holdings(b)).includes("frame-rope")) {
      expect((await (await call("POST", "/trade/sell", b.h, { item: "frame-rope" })).json<any>()).error).toBe("cooldown");
    }
    expect((await (await call("POST", "/trade/sell", a.h, { item: "frame-flare" })).json<any>()).error).toBe("not_sellable");
    expect((await (await call("POST", "/trade/sell", a.h, { item: "neck-scarf" })).json<any>()).error).toBe("not_held");
  });

  it("the import counts sales back made in the browser, so they never make coins", () => {
    const now = Date.now();
    const plain = importPlan({ earned: dailies(20) }, now);
    const sold = importPlan({ earned: dailies(20), sold: [{ item: "frame-rope", at: longAgo(2) }, { item: "nothing-here", at: longAgo(2) }] }, now);
    expect(plain.coins - sold.coins).toBe(25);
  });
});

/* Quarters things join gear (release 302, WQ5; the owner's answer 5 of
   December 5, 2026): a bought thing or frame is held under its "q:" key
   in trade_holdings (no migration), sells back for half, and is listed
   and traded like gear; a step, a kind, a style, the plain frame and
   anything earned never is. */
describe("quarters things (release 302)", () => {
  const buyQ = (w: Who, key: unknown) => call("POST", "/trade/quarters", w.h, { key });
  const sell = (w: Who, item: unknown) => call("POST", "/trade/sell", w.h, { item });
  const quarterRows = async (w: Who) => (await env.DB.prepare("SELECT key FROM trade_quarters WHERE user_id = ? ORDER BY key").bind(w.u.id).all<{ key: string }>()).results.map((r) => r.key);

  it("holds a bought thing as gear is held, and sells it back for half, once; buying again costs the full price", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(10) });
    const bought = await (await buyQ(a, "q:desk-mug")).json<any>();
    expect(bought.coins).toBe(50);
    expect(await holdings(a)).toEqual(["q:desk-mug"]);
    expect(await quarterRows(a)).toEqual([]);
    expect(bought.things.map((t: any) => t.key)).toEqual(["q:desk-mug"]);
    expect(bought.quarters.map((q: any) => q.key)).toEqual(["q:desk-mug"]);
    // Asking twice buys once.
    expect((await (await buyQ(a, "q:desk-mug")).json<any>()).coins).toBe(50);
    const r = await sell(a, "q:desk-mug");
    expect(r.status).toBe(200);
    const v = await r.json<any>();
    expect(v.sold).toEqual({ item: "q:desk-mug", coins: 25 });
    expect(v.coins).toBe(75);
    expect(v.things).toEqual([]);
    expect(v.quarters).toEqual([]);
    expect(await holdings(a)).toEqual([]);
    // Asked twice, sold once.
    expect((await (await sell(a, "q:desk-mug")).json<any>()).error).toBe("not_held");
    expect(await coins(a)).toBe(75);
    // Buy and sell again: each loop loses coins, the Rare and Unique grades too.
    await buyQ(a, "q:desk-mug");
    await sell(a, "q:desk-mug");
    expect(await coins(a)).toBe(50);
    await start(a, {});
    const rare = await signIn();
    await start(rare, { earned: dailies(30) });
    await buyQ(rare, "q:shelf-brass");
    expect(await coins(rare)).toBe(150);
    expect((await (await sell(rare, "q:shelf-brass")).json<any>()).sold.coins).toBe(75);
    // A frame is a thing too.
    await buyQ(rare, "q:frame-oak");
    expect((await (await sell(rare, "q:frame-oak")).json<any>()).coins).toBe(200);
  });

  it("moves what the import counted, and what was bought before this release, into holdings", async () => {
    const a = await signIn();
    const v = await start(a, { bought: { "q:step-2": { at: longAgo(3) }, "q:shelf-brass": { at: longAgo(3) }, "q:kind-tree": { at: longAgo(3) } }, earned: dailies(80) });
    expect(await holdings(a)).toEqual(["q:shelf-brass"]);
    expect(await quarterRows(a)).toEqual(["q:kind-tree", "q:step-2"]);
    expect(v.quarters.map((q: any) => q.key).sort()).toEqual(["q:kind-tree", "q:shelf-brass", "q:step-2"]);
    // A row left in trade_quarters by an older service is moved on the next request.
    await env.DB.prepare("INSERT INTO trade_quarters (user_id, key, price, at, how) VALUES (?, 'q:desk-mug', 50, ?, 'buy')").bind(a.u.id, longAgo(2)).run();
    expect((await (await sell(a, "q:desk-mug")).json<any>()).sold.coins).toBe(25);
    expect(await quarterRows(a)).toEqual(["q:kind-tree", "q:step-2"]);
    expect(await holdings(a)).toEqual(["q:shelf-brass"]);
  });

  it("never sells back, lists or trades a step, a kind, a style, the plain frame or anything earned", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(80) });
    for (const key of ["q:kind-tree", "q:style-treehut", "q:step-2"]) {
      await buyQ(a, key);
      expect((await (await sell(a, key)).json<any>()).error).toBe("not_sellable");
      expect((await (await listIt(a, key, { coins: 30 })).json<any>()).error).toBe("not_tradable");
    }
    for (const key of ["q:kind-airship", "q:style-lighthouse-hq", "q:frame-wood", "q:nothing", "q:"]) {
      expect((await sell(a, key)).status).toBe(409);
      expect((await listIt(a, key, { coins: 30 })).status).toBe(400);
    }
    expect(importPlan({ bought: { "q:kind-tree": { at: longAgo(1) } }, earned: dailies(15) }, Date.now()).quarters.map((q: any) => q.id)).toEqual(["q:kind-tree"]);
    expect(tradable("q:desk-mug") && tradable("q:frame-oak") && !tradable("q:kind-tree") && !tradable("q:step-2") && !tradable("q:frame-wood")).toBe(true);
    // Wanting one that cannot change hands is refused.
    await buyQ(a, "q:desk-mug");
    expect((await listIt(a, "q:desk-mug", { item: "q:kind-tree" })).status).toBe(400);
  });

  it("lists a quarters thing, keeps it from being sold back while listed, and trades it like gear", async () => {
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { "q:shelf-brass": { at: longAgo(5) } }, earned: dailies(20) });
    await start(b, { earned: dailies(20) });
    const lr = await listIt(a, "q:shelf-brass", { coins: 60 });
    expect(lr.status).toBe(200);
    const lv = await lr.json<any>();
    expect(lv.mine.map((l: any) => l.item)).toEqual(["q:shelf-brass"]);
    expect((await (await sell(a, "q:shelf-brass")).json<any>()).error).toBe("listed");
    // Another account sees it, and cannot list what it does not hold.
    expect((await view(b)).listings.map((l: any) => l.item)).toEqual(["q:shelf-brass"]);
    expect((await (await listIt(b, "q:desk-mug", { coins: 30 })).json<any>()).error).toBe("not_owned");
    const lid = lv.mine[0].id;
    const taken = await (await offer(b, lid, { coins: 60 })).json<any>();
    expect(typeof taken.traded).toBe("string");
    expect(await holdings(a)).toEqual([]);
    expect(await holdings(b)).toEqual(["q:shelf-brass"]);
    const bv = await view(b);
    expect(bv.things.map((t: any) => t.key)).toEqual(["q:shelf-brass"]);
    expect(bv.trades[0]).toMatchObject({ in: ["q:shelf-brass"], out: [], coins: -60 });
    expect(bv.coins).toBe(140);
    // It just came to B in a trade: it waits a day before it can be sold back.
    expect((await (await sell(b, "q:shelf-brass")).json<any>()).error).toBe("cooldown");
    expect((await view(a)).quarters.map((q: any) => q.key)).toEqual([]);
  });

  it("swaps a quarters thing for gear, or for another thing, when both sides hold what they give", async () => {
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { "q:shelf-brass": { at: longAgo(5) } }, earned: dailies(20) });
    await start(b, { bought: { "frame-rope": { at: longAgo(5) }, "q:desk-mug": { at: longAgo(5) } }, earned: dailies(20) });
    const lid = (await (await listIt(a, "q:shelf-brass", { item: "frame-rope" })).json<any>()).mine[0].id;
    expect(typeof (await (await offer(b, lid, { item: "frame-rope" })).json<any>()).traded).toBe("string");
    expect(await holdings(a)).toEqual(["frame-rope"]);
    expect(await holdings(b)).toEqual(["q:desk-mug", "q:shelf-brass"]);
  });
});

/* Achievements pay (release 206; plans/coins.md, C1): each one in the
   catalog 10 coins, once, whenever it is reported, so an account that
   started before they paid gets its back pay; a made-up id pays nothing,
   and the amount is never the browser's. */
describe("achievements earn coins (release 206)", () => {
  const ach = (i: number) => `ach:${ACHIEVEMENT_IDS[i]}`;

  it("a real achievement pays 10, once; a repeat and a made-up id pay nothing", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(3) });
    expect(await coins(a)).toBe(30);
    const r = await (await call("POST", "/trade/earn", a.h, { earned: [ach(0), ach(0), "ach:made-up-feat", "ach:", "achievement:first-session", { coins: 9999 }], coins: 9999 })).json<any>();
    expect(r.credited).toBe(10);
    expect(r.coins).toBe(40);
    const again = await (await call("POST", "/trade/earn", a.h, { earned: [ach(0)] })).json<any>();
    expect(again.credited).toBe(0);
    expect(again.coins).toBe(40);
    const ref = await env.DB.prepare("SELECT coins FROM trade_credits WHERE user_id = ? AND ref = ?").bind(a.u.id, ach(0)).first<{ coins: number }>();
    expect(ref?.coins).toBe(10);
  });

  it("pays an achievement earned long before the import, and one in the import only once", async () => {
    const a = await signIn();
    // Imported with one achievement: 10 coins, and the ledger's record of it.
    const v = await start(a, { earned: [ach(1)] });
    expect(v.coins).toBe(10);
    // An achievement has no period, so the day of the import rules none out.
    const r = await (await call("POST", "/trade/earn", a.h, { earned: [ach(1), ach(2), ach(3)] })).json<any>();
    expect(r.credited).toBe(20);
    expect(r.coins).toBe(30);
  });

  it("reads only the first 2,000 ids", async () => {
    const a = await signIn();
    await start(a, {});
    const filler = Array.from({ length: 2000 }, (_, k) => `ach:not-real-${k}`);
    const r = await (await call("POST", "/trade/earn", a.h, { earned: [...filler, ach(4)] })).json<any>();
    expect(r.credited).toBe(0);
    const r2 = await (await call("POST", "/trade/earn", a.h, { earned: [ach(4)] })).json<any>();
    expect(r2.credited).toBe(10);
  });

  it("the import takes each real achievement at 10, and nothing else", () => {
    const plan = importPlan({ earned: [ach(0), ach(1), ach(1), "ach:made-up-feat", "ach:"] }, Date.now());
    expect(plan.earned).toBe(20);
    expect(plan.credits.map((c: any) => c.ref).sort()).toEqual([ach(0), ach(1)].sort());
  });
});

/* Keyboards join gear (release 303, WQ6): a keyboard is a Depot item of the
   Keyboard slot, so it is held in trade_holdings under its own id, sells
   back for half and is listed and traded as gear is (no new route). */
describe("keyboards (release 303)", () => {
  const buy = (w: Who, item: unknown) => call("POST", "/trade/buy", w.h, { item });
  const sell = (w: Who, item: unknown) => call("POST", "/trade/sell", w.h, { item });

  it("sells a keyboard by its grade, holds it, and sells it back for half, once", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(80) });
    const std = await (await buy(a, "keyboard-form-60")).json<any>();
    expect(typeof std.coins).toBe("number");
    const before = (await coins(a))!;
    expect(await holdings(a)).toEqual(["keyboard-form-60"]);
    // Asking twice buys once.
    await buy(a, "keyboard-form-60");
    expect(await coins(a)).toBe(before);
    const r = await (await sell(a, "keyboard-form-60")).json<any>();
    expect(r.sold).toEqual({ item: "keyboard-form-60", coins: 25 });
    expect(await coins(a)).toBe(before + 25);
    expect((await (await sell(a, "keyboard-form-60")).json<any>()).error).toBe("not_held");
    // Rare and Unique: 150 and 400, half back, and buying again always loses coins.
    await buy(a, "keyboard-form-75");
    await buy(a, "keyboard-form-split");
    const at = (await coins(a))!;
    expect((await (await sell(a, "keyboard-form-75")).json<any>()).sold.coins).toBe(75);
    expect((await (await sell(a, "keyboard-form-split")).json<any>()).sold.coins).toBe(200);
    expect(await coins(a)).toBe(at + 275);
    expect(await holdings(a)).toEqual([]);
    // A made-up keyboard is no item.
    expect((await buy(a, "keyboard-nothing")).status).toBe(409);
  });

  it("lists a keyboard and trades it for coins, as gear is; one you do not hold is not listed", async () => {
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { "keyboard-form-60": { at: longAgo(5) } }, earned: dailies(20) });
    await start(b, { earned: dailies(20) });
    expect(await holdings(a)).toEqual(["keyboard-form-60"]);
    const lid = (await (await listIt(a, "keyboard-form-60", { coins: 30 })).json<any>()).mine[0].id;
    expect((await listIt(b, "keyboard-form-60", { coins: 30 })).status).toBe(409);
    expect((await offer(b, lid, { coins: 30 })).status).toBe(200);
    expect(await holdings(a)).toEqual([]);
    expect(await holdings(b)).toEqual(["keyboard-form-60"]);
  });

  /* Parts of a keyboard (release K5): profiles, voices and desk mats are
     Depot items of the same slot, so they need no route and no migration. */
  it("sells the parts of a keyboard at their grades and sells them back for half", async () => {
    const a = await signIn();
    await start(a, { earned: dailies(80) });
    const before = (await coins(a))!;
    await buy(a, "keyboard-profile-sculpted");
    await buy(a, "keyboard-voice-deep");
    await buy(a, "keyboard-mat-olive");
    expect(await coins(a)).toBe(before - 150 - 150 - 50);
    expect((await holdings(a)).sort()).toEqual(["keyboard-mat-olive", "keyboard-profile-sculpted", "keyboard-voice-deep"]);
    expect((await (await sell(a, "keyboard-mat-olive")).json<any>()).sold).toEqual({ item: "keyboard-mat-olive", coins: 25 });
    expect((await (await sell(a, "keyboard-voice-deep")).json<any>()).sold.coins).toBe(75);
    // A made-up part is no item.
    expect((await buy(a, "keyboard-voice-loud")).status).toBe(409);
  });

  it("lists a part and trades it for coins, as gear is", async () => {
    const a = await signIn(), b = await signIn();
    await start(a, { bought: { "keyboard-profile-sculpted": { at: longAgo(5) } }, earned: dailies(20) });
    await start(b, { earned: dailies(20) });
    const lid = (await (await listIt(a, "keyboard-profile-sculpted", { coins: 100 })).json<any>()).mine[0].id;
    expect((await offer(b, lid, { coins: 100 })).status).toBe(200);
    expect(await holdings(a)).toEqual([]);
    expect(await holdings(b)).toEqual(["keyboard-profile-sculpted"]);
  });
});
