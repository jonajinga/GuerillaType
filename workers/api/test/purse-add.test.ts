import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { IMPORT_DAY_COINS, IMPORT_START_COINS } from "../../../src/assets/js/engine/trading-post.js";
import { ACHIEVEMENT_IDS } from "../../../src/assets/js/engine/achievement-ids.js";
import { ORIGIN, call, clearAll, signIn } from "./social-helpers.js";

/* A late addition (POST /trade/add, migration 0116): a profile that
   joined the account after its purse had started adds its own count,
   once, checked and paced as the first count is. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const dailies = (n: number, from = 1) => Array.from({ length: n }, (_, k) => `daily:${ago(k + from).slice(0, 10)}`);
const ACH = ACHIEVEMENT_IDS.filter((id: string) => !id.startsWith("live-race-")).map((id: string) => `ach:${id}`);
const post = async (w: Who, path: string, body: unknown = {}) => { const r = await call("POST", path, w.h, body); return { status: r.status, body: await r.json<any>() }; };
const view = async (w: Who) => (await call("GET", "/trade", w.h)).json<any>();
const held = async (w: Who) => (await env.DB.prepare("SELECT item FROM trade_holdings WHERE user_id = ? ORDER BY item").bind(w.u.id).all<{ item: string }>()).results.map((r) => r.item);
const older = (w: Who, days: number) => env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(ago(days), w.u.id).run();
const bought = (...ids: string[]) => Object.fromEntries(ids.map((id, i) => [id, { at: ago(20 - i) }]));

describe("a late addition", () => {
  it("brings an older device's missions, drops and purchases, once", async () => {
    const a = await signIn(60 * DAY);
    await post(a, "/trade/start", { earned: dailies(5) });
    /* What /trade/earn no longer reads, from before the start. */
    expect((await post(a, "/trade/earn", { earned: dailies(10, 40) })).body.credited).toBe(0);
    const late = { profile: "p-laptop", bought: bought("frame-rope", "q:desk-mug", "q:kind-tree"), sold: [{ item: "head-cap", at: ago(30) }], earned: dailies(40, 20), drops: { [ago(50).slice(0, 10)]: { n: 20 } } };
    const r = await post(a, "/trade/add", late);
    expect(r.status).toBe(200);
    /* 50, then 400 and 20, less 50, 50 and 150 bought. What a sale lost
       is not charged: the service cannot tell this one from a sale it
       charged at the first count, and to charge one twice takes coins a
       person earned. */
    expect(r.body.coins).toBe(50 + 420 - 250);
    expect(await held(a)).toEqual(["frame-rope", "q:desk-mug"]);
    expect(r.body.quarters.map((q: any) => q.key).sort()).toEqual(["q:desk-mug", "q:kind-tree"]);
    const again = await post(a, "/trade/add", { ...late, earned: dailies(100, 20) });
    expect(again.body.coins).toBe(220);
  });

  it("pays nothing twice: a credit the account has buys nothing more, under any profile's name", async () => {
    const a = await signIn(60 * DAY);
    await post(a, "/trade/start", { bought: bought("frame-rope"), earned: dailies(20) });
    const coins = (await view(a)).coins;
    for (const profile of ["p-1", "p-2", "p-3"]) {
      const r = await post(a, "/trade/add", { profile, bought: bought("frame-rope", "neck-tags", "head-cap"), earned: dailies(20) });
      expect(r.status).toBe(200);
      expect(r.body.coins).toBe(coins);
    }
    expect(await held(a)).toEqual(["frame-rope"]);
    /* The new credits alone pay, and what is held is not charged again. */
    await post(a, "/trade/add", { profile: "p-4", bought: bought("frame-rope", "neck-tags", "head-cap"), earned: dailies(27) });
    expect(await held(a)).toEqual(["frame-rope", "neck-tags"]);
    expect((await view(a)).coins).toBe(coins + 20);
  });

  it("arrives within the new account's one allowance, and its items wait for it too", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", { earned: ACH.slice(0, 100) });
    expect((await view(a)).coins).toBe(IMPORT_START_COINS);
    const r = await post(a, "/trade/add", { profile: "p-laptop", bought: bought("frame-brass"), earned: ACH.slice(100, 200) });
    expect(r.body.coins).toBe(IMPORT_START_COINS);
    expect(r.body.carried).toMatchObject({ coins: 600, perDay: IMPORT_DAY_COINS });
    /* 1,000 credited before it, and 400: two days. */
    expect((await post(a, "/trade/sell", { item: "frame-brass" })).body).toMatchObject({ error: "import_wait", message: expect.stringMatching(/in 2 days/) });
    await older(a, 3);
    expect((await view(a)).coins).toBe(1600);
  });

  it("asks the service's own records, as the first count does", async () => {
    const a = await signIn(60 * DAY);
    await post(a, "/trade/start", {});
    const r = await post(a, "/trade/add", { profile: "p-laptop", earned: [`race:${ago(1).slice(0, 10)}:1`, "ach:live-race-100", "daily:2099-01-01", "daily:2026-01-01"] });
    expect(r.body.coins).toBe(0);
  });

  it("does not charge a sale back again: neither one the first count took, nor one the service made", async () => {
    const a = await signIn(60 * DAY);
    const sold = [{ item: "frame-rope", at: ago(3) }];
    await post(a, "/trade/start", { bought: bought("head-cap"), sold, earned: dailies(20) });
    expect((await view(a)).coins).toBe(125);
    await post(a, "/trade/add", { profile: "p-1", bought: bought("head-cap"), sold, earned: dailies(21) });
    expect((await view(a)).coins).toBe(135);
    expect((await post(a, "/trade/sell", { item: "head-cap" })).status).toBe(200);
    await post(a, "/trade/add", { profile: "p-2", sold: [...sold, { item: "head-cap", at: ago(0) }], earned: dailies(22) });
    expect((await view(a)).coins).toBe(170);
  });

  it("needs a started purse and a profile's id, and two at once add once", async () => {
    const a = await signIn(60 * DAY);
    expect((await post(a, "/trade/add", { profile: "p-1" })).status).toBe(409);
    await post(a, "/trade/start", {});
    for (const profile of [undefined, "", "a b", "x".repeat(65), 5]) expect((await post(a, "/trade/add", { profile })).status).toBe(400);
    expect((await call("POST", "/trade/add", { Origin: ORIGIN }, { profile: "p-1" })).status).toBe(401);
    const both = await Promise.all([1, 2, 3].map(() => post(a, "/trade/add", { profile: "p-1", bought: bought("frame-rope"), earned: dailies(10) })));
    expect(both.every((x) => x.status === 200)).toBe(true);
    expect((await view(a)).coins).toBe(50);
    expect(await held(a)).toEqual(["frame-rope"]);
  });
});
