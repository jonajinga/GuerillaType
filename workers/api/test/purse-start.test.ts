import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { IMPORT_DAY_COINS, IMPORT_FROM, IMPORT_START_COINS, LISTING_CAP, OFFER_CAP, creditOf, importPlan } from "../../../src/assets/js/engine/trading-post.js";
import { ITEMS, PRICES, SOLD_GRADES } from "../../../src/assets/js/engine/depot.js";
import { ACHIEVEMENT_IDS } from "../../../src/assets/js/engine/achievement-ids.js";
import { MILESTONE_POINTS, serviceIdOf, shiftWeek, weekOf } from "../../../src/assets/js/engine/service.js";
import { API, ORIGIN, call, clearAll, signIn } from "./social-helpers.js";

/* Release 612b: the purse's first import and its earnings are checked
   (src/social/trading-post.ts; engine/trading-post.js importPlan).
   What the first count holds is what its credits pay for, an account's
   age paces what arrives, the caps hold, an answer says nothing of what
   somebody else owns, and room things wait while the room is away. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const ago = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const day = (n: number) => ago(n).slice(0, 10);
const dailies = (n: number, from = 1) => Array.from({ length: n }, (_, k) => `daily:${day(k + from)}`);
/* Achievements a browser alone counts: the ones for live races are the
   service's to check, and have a test of their own. */
const ACH = ACHIEVEMENT_IDS.filter((id: string) => !id.startsWith("live-race-")).map((id: string) => `ach:${id}`);
const post = async (w: Who, path: string, body: unknown = {}) => { const r = await call("POST", path, w.h, body); return { status: r.status, body: await r.json<any>() }; };
const view = async (w: Who) => (await call("GET", "/trade", w.h)).json<any>();
const purse = (w: Who) => env.DB.prepare("SELECT coins, imported_coins FROM trade_purses WHERE user_id = ?").bind(w.u.id).first<{ coins: number; imported_coins: number }>();
const held = async (w: Who) => (await env.DB.prepare("SELECT item FROM trade_holdings WHERE user_id = ? ORDER BY item").bind(w.u.id).all<{ item: string }>()).results.map((r) => r.item);
const older = (w: Who, days: number) => env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(ago(days), w.u.id).run();
/* The service with the room put away, as the site has it. */
async function away(w: Who, method: string, path: string, body?: unknown) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers: { Origin: ORIGIN, ...w.h, ...(body === undefined ? {} : { "Content-Type": "application/json" }) }, body: body === undefined ? undefined : JSON.stringify(body) }),
    { ...env, GT_QUARTERS: "0" } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json()) as any };
}

describe("the first count", () => {
  it("keeps items only while the credits pay for them, in the order bought", async () => {
    const all = Object.fromEntries(ITEMS.filter((it: any) => SOLD_GRADES.includes(it.grade)).map((it: any) => [it.id, { at: ago(3) }]));
    const a = await signIn();
    await post(a, "/trade/start", { bought: all });
    expect(await held(a)).toEqual([]);
    expect((await purse(a))!.coins).toBe(0);

    const b = await signIn(60 * DAY);
    /* 120 coins: the first two bought are paid for, the third is not. */
    await post(b, "/trade/start", { bought: { "head-cap": { at: ago(1) }, "frame-rope": { at: ago(3) }, "neck-tags": { at: ago(2) } }, earned: dailies(12) });
    expect(await held(b)).toEqual(["frame-rope", "neck-tags"]);
    expect((await purse(b))!.coins).toBe(20);
  });

  it("counts a room purchase and a sale back in the same order, and never keeps more than was earned", () => {
    const earned = dailies(40);
    const p = importPlan({ bought: { "q:step-2": { at: ago(5) }, "q:shelf-brass": { at: ago(4) }, "frame-rope": { at: ago(3) } }, earned });
    expect(p.quarters.map((q: any) => q.id)).toEqual(["q:step-2", "q:shelf-brass"]);
    expect(p.items).toEqual([]);
    expect(p).toMatchObject({ earned: 400, spent: 400, coins: 0 });
    const s = importPlan({ bought: { "frame-rope": { at: ago(3) } }, sold: [{ item: "head-cap" }], earned: dailies(7) });
    expect(s.items).toEqual([]);
    expect(s.coins).toBe(45);
  });

  it("reads no day from before the site's first release", () => {
    expect(IMPORT_FROM).toBe("2026-05-06");
    expect(creditOf("mission", "daily:2026-05-05")).toBeNull();
    expect(creditOf("mission", "annual:2025")).toBeNull();
    expect(creditOf("mission", "daily:2026-05-07")).toMatchObject({ coins: 10 });
  });

  it("an imported item waits, as the coins do, until the account's age covers it", async () => {
    const uniques = ITEMS.filter((it: any) => it.grade === "unique" && !it.season).slice(0, 5).map((it: any) => it.id);
    const a = await signIn(0), b = await signIn(60 * DAY);
    await post(b, "/trade/start", { earned: dailies(20) });
    /* 2,000 coins' worth, paid for, and 200 coins left over. */
    const bought = Object.fromEntries(uniques.map((id: string, i: number) => [id, { at: ago(9 - i) }]));
    const v = await post(a, "/trade/start", { bought, earned: [...dailies(20), ...ACH.slice(0, 200)] });
    expect(v.body.coins).toBe(200);
    expect(await held(a)).toEqual([...uniques].sort());
    /* 200 coins and the first two items fit in the 1,000 at the start. */
    const wait = Object.fromEntries(v.body.items.map((i: any) => [i.id, i.waits]));
    expect(uniques.map((id: string) => !!wait[id])).toEqual([false, false, true, true, true]);
    const sell = await post(a, "/trade/sell", { item: uniques[4] });
    expect(sell.status).toBe(409);
    expect(sell.body.error).toBe("import_wait");
    expect(sell.body.message).toMatch(/in 5 days/);
    expect((await post(a, "/trade/listings", { item: uniques[4], want: { coins: 1 } })).body.error).toBe("import_wait");
    expect((await post(a, "/trade/sell", { item: uniques[0] })).body.sold.coins).toBe(PRICES.unique / 2);
    /* Its day come, it goes as any other. */
    await env.DB.prepare("UPDATE trade_import_holds SET due = ? WHERE user_id = ?").bind(ago(0.01), a.u.id).run();
    expect((await post(a, "/trade/listings", { item: uniques[4], want: { coins: 1 } })).status).toBe(200);
    /* An account of some age has no wait at all. */
    const c = await signIn(60 * DAY);
    const cv = await post(c, "/trade/start", { bought, earned: [...dailies(20), ...ACH.slice(0, 200)] });
    expect(cv.body.items.every((i: any) => i.waits === null)).toBe(true);
  });

  it("what an account held before this release has no wait", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", {});
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'frame-brass', NULL, ?, 'import')").bind(a.u.id, ago(3)).run();
    expect((await post(a, "/trade/sell", { item: "frame-brass" })).body.sold.coins).toBe(200);
  });

  it("takes from the service's own records what they can say: races, their achievements, and this week's Service", async () => {
    const week = weekOf(Date.now());
    const a = await signIn(30 * DAY);
    const claims = [`race:${day(1)}:1`, `race:${day(1)}:2`, "ach:live-race-1", "ach:live-race-500", serviceIdOf(week, 1)!, serviceIdOf(week, 5)!];
    await env.DB.batch([
      env.DB.prepare("INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at) VALUES ('r612b', 'C', 1, 'open', 'words-25', 1, ?, ?)").bind(a.u.id, `${day(1)}T10:00:00.000Z`),
      env.DB.prepare("INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES ('r612b', ?, 'x', 60, 99, 20000, '')").bind(a.u.id),
      /* A second racer: a race one person ran is not counted as a live race. */
      env.DB.prepare("INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES ('r612b', NULL, 'y', 55, 98, 22000, '')"),
    ]);
    await post(a, "/trade/start", { earned: claims });
    const refs = (await env.DB.prepare("SELECT ref FROM trade_credits WHERE user_id = ? ORDER BY ref").bind(a.u.id).all<any>()).results.map((r) => r.ref);
    expect(refs).toEqual(["ach:live-race-1", `race:${day(1)}:1`]);
    /* Later the same: not until the records reach it. */
    expect((await post(a, "/trade/earn", { earned: ["ach:live-race-500", "ach:live-race-10"] })).body.credited).toBe(0);
  });

  it("Service milestones: this week and last by the week's count, older ones as far as the points in all cover them, each once", async () => {
    const week = weekOf(Date.now()), last = shiftWeek(week, -1)!, w2 = shiftWeek(week, -2)!, w3 = shiftWeek(week, -3)!;
    const a = await signIn(60 * DAY);
    await call("GET", "/service", a.h);
    const put = (period: string, pts: number) => env.DB.prepare("INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, ?, 0, 1, ?)").bind(period, a.u.id, pts, ago(0)).run();
    await put(week, MILESTONE_POINTS); await put(last, 2 * MILESTONE_POINTS); await put("all", 5 * MILESTONE_POINTS + 10);
    const all = [week, last, w2, w3].flatMap((w) => [1, 2, 3].map((n) => serviceIdOf(w, n)!));
    await post(a, "/trade/start", { earned: all });
    const refs = async () => (await env.DB.prepare("SELECT ref FROM trade_credits WHERE user_id = ? ORDER BY ref").bind(a.u.id).all<any>()).results.map((r) => r.ref);
    const want = [serviceIdOf(w3, 1), serviceIdOf(w3, 2), serviceIdOf(last, 1), serviceIdOf(last, 2), serviceIdOf(week, 1)].sort();
    expect(await refs()).toEqual(want);
    expect((await post(a, "/trade/earn", { earned: all })).body.credited).toBe(0);
    expect(await refs()).toEqual(want);
  });
});

describe("what is earned later", () => {
  it("a new account's reports arrive with its age, each kept, and none lost", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", {});
    const many = ACH.slice(0, 300);
    const r = await post(a, "/trade/earn", { earned: many });
    expect(r.body).toMatchObject({ credited: 3000, waiting: 2000, coins: IMPORT_START_COINS });
    expect((await purse(a))!.coins).toBe(IMPORT_START_COINS);
    const v = await view(a);
    expect(v.carried).toMatchObject({ coins: 2000, perDay: IMPORT_DAY_COINS });
    /* Reported again, nothing more. */
    expect((await post(a, "/trade/earn", { earned: many })).body.credited).toBe(0);
    await older(a, 3);
    expect((await view(a)).coins).toBe(IMPORT_START_COINS + 3 * IMPORT_DAY_COINS);
    await older(a, 8);
    const all = await view(a);
    expect(all.coins).toBe(3000);
    expect(all.carried).toBeNull();
  });

  it("every achievement at once, on an account made this minute, comes within the allowance", async () => {
    const a = await signIn(60_000);
    await post(a, "/trade/start", {});
    const r = await post(a, "/trade/earn", { earned: ACHIEVEMENT_IDS.map((id: string) => `ach:${id}`) });
    expect(r.body.coins).toBe(IMPORT_START_COINS);
    await post(a, "/trade/earn", { earned: ACHIEVEMENT_IDS.map((id: string) => `ach:${id}`) });
    expect((await purse(a))!.coins).toBe(IMPORT_START_COINS);
  });

  it("the import and what comes after it share the one allowance", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", { earned: ACH.slice(0, 150) });
    expect((await purse(a))!.coins).toBe(1000);
    await post(a, "/trade/earn", { earned: ACH.slice(150, 250) });
    expect((await purse(a))!.coins).toBe(1000);
    expect((await view(a)).carried.coins).toBe(1500);
    await older(a, 6);
    expect((await view(a)).coins).toBe(2500);
    expect((await view(a)).carried).toBeNull();
  });

  it("today's mission and drop show at once, and count toward the allowance", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", { earned: ACH.slice(0, 200) });
    const r = await post(a, "/trade/earn", { earned: [`daily:${day(0)}`], drops: { [day(0)]: { n: 15 } } });
    expect(r.body).toMatchObject({ credited: 25, waiting: 1000, coins: 1025 });
    await older(a, 1);
    expect((await view(a)).coins).toBe(1250);
    await older(a, 9);
    expect((await view(a)).coins).toBe(2025);
  });

  it("an account of some age is paid at once, as before", async () => {
    const a = await signIn(60 * DAY);
    await post(a, "/trade/start", {});
    expect((await post(a, "/trade/earn", { earned: ACH.slice(0, 300) })).body).toMatchObject({ credited: 3000, waiting: 0, coins: 3000 });
    expect((await view(a)).carried).toBeNull();
  });

  it("the same report twice at once is paid once", async () => {
    const a = await signIn(0);
    await post(a, "/trade/start", {});
    await Promise.all([1, 2, 3].map(() => post(a, "/trade/earn", { earned: ACH.slice(0, 40) })));
    expect((await view(a)).coins).toBe(400);
  });
});

describe("an answer says nothing of what somebody else owns", () => {
  async function two() {
    const a = await signIn(60 * DAY), b = await signIn(60 * DAY);
    await post(a, "/trade/start", { bought: { "frame-rope": { at: ago(5) }, "head-cap": { at: ago(5) } }, earned: dailies(40) });
    await post(b, "/trade/start", { bought: { "head-cap": { at: ago(5) }, "neck-scarf": { at: ago(5) } }, earned: dailies(40) });
    return { a, b, lid: (await post(a, "/trade/listings", { item: "frame-rope", want: { coins: 100 } })).body.mine[0].id as string };
  }

  it("a counter answers the same held or not, and every one is the offer's one counter", async () => {
    const seen: any[] = [];
    for (const item of ["neck-scarf", "neck-tags"]) {
      await clearAll();
      const { a, b, lid } = await two();
      const oid = (await post(b, `/trade/listings/${lid}/offer`, { give: { coins: 10 } })).body.offered;
      const r = await post(a, `/trade/offers/${oid}/counter`, { ask: { item } });
      const o = r.body.offersToMe[0];
      seen.push({ status: r.status, keys: Object.keys(r.body).sort(), state: o.state, asked: o.counter.item === item });
      const again = await post(a, `/trade/offers/${oid}/counter`, { ask: { item: "face-grass" } });
      expect(again.status).toBe(409);
      expect(again.body.error).toBe("countered");
      /* Only the one asked is told. */
      const take = await post(b, `/trade/offers/${oid}/accept`);
      if (item === "neck-scarf") expect(typeof take.body.traded).toBe("string");
      else expect(take).toMatchObject({ status: 409, body: { error: "not_owned" } });
    }
    expect(seen[0]).toEqual({ status: 200, keys: seen[1].keys, state: "countered", asked: true });
    expect(seen[1]).toEqual(seen[0]);
  });

  it("an offer answers the same whether or not the trader has the item, and only the trader is told", async () => {
    const { a, b, lid } = await two();
    const r = await post(b, `/trade/listings/${lid}/offer`, { give: { item: "head-cap" } });
    expect(r.status).toBe(200);
    expect(await post(a, `/trade/offers/${r.body.offered}/accept`)).toMatchObject({ status: 409, body: { error: "have_it" } });
    expect(await held(a)).toEqual(["frame-rope", "head-cap"]);
    expect(await held(b)).toEqual(["head-cap", "neck-scarf"]);
  });
});

describe("the caps hold when two ask at once", () => {
  const items = ["frame-rope", "head-cap", "neck-tags", "neck-scarf", "face-grass", "face-toothpick", "head-boonie", "head-beanie", "neck-compass", "frame-bamboo", "keyboard-form-60", "keyboard-mat-olive", "q:desk-mug", "q:frame-oak"];
  const own = (w: Who) => env.DB.batch(items.map((id) => env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')").bind(w.u.id, id, ago(5))));

  it(`${LISTING_CAP} listings`, async () => {
    const a = await signIn(60 * DAY);
    await post(a, "/trade/start", {});
    await own(a);
    const r = await Promise.all(items.map((item) => post(a, "/trade/listings", { item, want: { coins: 5 } })));
    expect(r.filter((x) => x.status === 200)).toHaveLength(LISTING_CAP);
    expect(r.filter((x) => x.status !== 200).every((x) => x.body.error === "cap")).toBe(true);
    expect((await view(a)).mine).toHaveLength(LISTING_CAP);
  });

  it(`${OFFER_CAP} offers, and one on each listing`, async () => {
    const a = await signIn(60 * DAY), c = await signIn(60 * DAY), d = await signIn(60 * DAY), b = await signIn(60 * DAY);
    for (const w of [a, c, d]) { await post(w, "/trade/start", {}); await own(w); }
    await post(b, "/trade/start", { earned: dailies(20) });
    const ids: string[] = [];
    for (const [w, some] of [[a, items.slice(0, 7)], [c, items.slice(0, 7)], [d, items.slice(0, 9)]] as const) for (const item of some) await post(w, "/trade/listings", { item, want: { coins: 90 } });
    for (const w of [a, c, d]) ids.push(...(await view(w)).mine.map((l: any) => l.id));
    const twice = await Promise.all([1, 2, 3].map(() => post(b, `/trade/listings/${ids[0]}/offer`, { give: { coins: 5 } })));
    expect(twice.filter((x) => x.status === 200)).toHaveLength(1);
    const r = await Promise.all(ids.slice(1).map((id) => post(b, `/trade/listings/${id}/offer`, { give: { coins: 5 } })));
    expect(r.filter((x) => x.status === 200)).toHaveLength(OFFER_CAP - 1);
    expect(r.filter((x) => x.status !== 200).every((x) => x.body.error === "offer_cap")).toBe(true);
  });
});

describe("while the room is put away", () => {
  it("sells no room thing, keeps what is owned, and sets room listings aside until it returns", async () => {
    const a = await signIn(60 * DAY), b = await signIn(60 * DAY);
    await post(a, "/trade/start", { bought: { "q:desk-mug": { at: ago(5) }, "frame-rope": { at: ago(5) }, "head-cap": { at: ago(5) } }, earned: dailies(80) });
    await post(b, "/trade/start", { bought: { "q:frame-oak": { at: ago(5) } }, earned: dailies(80) });
    const coins = (await purse(a))!.coins;
    await post(a, "/trade/listings", { item: "q:desk-mug", want: { coins: 20 } });
    await post(a, "/trade/listings", { item: "frame-rope", want: { item: "q:frame-oak" } });
    const open = (await view(a)).mine;
    expect(open).toHaveLength(2);
    const mug = open.find((l: any) => l.item === "q:desk-mug").id, rope = open.find((l: any) => l.item === "frame-rope").id;
    const oid = (await post(b, `/trade/listings/${mug}/offer`, { give: { coins: 5 } })).body.offered;

    for (const key of ["q:shelf-brass", "q:kind-tree", "q:step-2"]) {
      const r = await away(a, "POST", "/trade/quarters", { key });
      expect(r.status).toBe(409);
      expect(r.body.error).toBe("room_away");
    }
    expect((await purse(a))!.coins).toBe(coins);
    const v = (await away(a, "GET", "/trade")).body;
    expect(v.mine).toEqual([]);
    expect(v.offersToMe).toEqual([]);
    expect(v.things.map((t: any) => t.key)).toEqual(["q:desk-mug"]);
    expect((await away(b, "GET", "/trade")).body).toMatchObject({ listings: [], myOffers: [] });
    for (const id of [mug, rope]) expect((await away(b, "POST", `/trade/listings/${id}/offer`, { give: { coins: 20 } })).status).toBe(404);
    expect((await away(a, "POST", `/trade/offers/${oid}/accept`, {})).status).toBe(404);
    expect((await away(a, "POST", "/trade/listings", { item: "head-cap", want: { item: "q:frame-oak" } })).body.error).toBe("room_away");
    /* Aside, they take no place under the cap. */
    await env.DB.batch(Array.from({ length: LISTING_CAP - 2 }, (_, i) => env.DB.prepare("INSERT INTO trade_listings (id, user_id, item, want_coins, audience, created_at) VALUES (?, ?, ?, 5, 'everyone', ?)").bind(`filler${i}`, a.u.id, `neck-filler-${i}`, ago(1))));
    expect((await away(a, "POST", "/trade/listings", { item: "head-cap", want: { coins: 5 } })).status).toBe(200);
    /* Back with the room. */
    expect((await view(a)).mine.map((l: any) => l.id)).toEqual(expect.arrayContaining([mug, rope]));
    expect((await view(a)).offersToMe.map((o: any) => o.id)).toEqual([oid]);
  });
});
