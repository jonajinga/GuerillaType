import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { deliver } from "../src/social/gifts.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Gifts between friends (migration 0117; src/social/gifts.ts): given
   once, for good, by every check made twice; received once; a secret one
   names nobody until its giver or a right guess does; and what a block,
   the switch and a deleted account do. */

beforeEach(async () => { await clearAll(); await env.DB.batch(["gifts", "wishlists", "trade_new_coins"].map((t) => env.DB.prepare(`DELETE FROM ${t}`))); });

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const longAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const start = (w: Who, bought: string[] = []) => call("POST", "/trade/start", w.h, { bought: Object.fromEntries(bought.map((id) => [id, { at: longAgo(5) }])), earned: Array.from({ length: 60 }, (_, k) => `daily:${longAgo(k + 1).slice(0, 10)}`) });
const friends = (a: Who, b: Who, days = 2) => env.DB.batch([[a, b], [b, a]].map(([x, y]) => env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(x!.u.id, y!.u.id, longAgo(days))));
const age = (w: Who, days: number) => env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(longAgo(days), w.u.id).run();
const give = (a: Who, b: Who, item: string, over: object = {}) => call("POST", "/gifts", a.h, { to: b.u.handle, item, from: "mine", ...over });
const says = async (r: Response) => { const j = await r.json<any>(); return [r.status, j.error]; };
const held = async (w: Who) => (await env.DB.prepare("SELECT item FROM trade_holdings WHERE user_id = ? ORDER BY item").bind(w.u.id).all<any>()).results.map((r) => r.item);
const coins = async (w: Who) => (await env.DB.prepare("SELECT coins FROM trade_purses WHERE user_id = ?").bind(w.u.id).first<any>())?.coins;
const inbox = async (w: Who) => (await (await call("GET", "/inbox", w.h)).json<any>()).notices.filter((n: any) => /^gift/.test(n.kind));
async function pair(bought = ["head-boonie", "frame-rope"]) {
  const a = await signIn(), b = await signIn();
  await age(a, 60); await age(b, 60);
  await start(a, bought); await start(b);
  await friends(a, b);
  return { a, b };
}

describe("giving", () => {
  it("a thing you own becomes your friend's at once, and they hear who gave it and the note", async () => {
    const { a, b } = await pair();
    const r = await (await give(a, b, "head-boonie", { note: 0 })).json<any>();
    expect(r.items.map((x: any) => x.id)).toEqual(["frame-rope"]);
    expect(r.trades[0]).toMatchObject({ out: ["head-boonie"], in: [], coins: 0, handle: b.u.handle, gift: "given" });
    expect(await held(b)).toEqual(["head-boonie"]);
    const [n] = await inbox(b);
    expect(n).toMatchObject({ kind: "gift", from: a.u.handle, gift: { item: "head-boonie", note: 0, opened: true, from: a.u.handle, canGuess: false } });
    const v = await (await call("GET", "/trade", b.h)).json<any>();
    expect(v.trades[0]).toMatchObject({ in: ["head-boonie"], coins: 0, handle: a.u.handle, gift: "got" });
  });

  it("one bought to give takes the Shop's price from the giver, and never enters their items", async () => {
    const { a, b } = await pair([]);
    const had = await coins(a);
    expect((await give(a, b, "head-boonie", { from: "shop" })).status).toBe(200);
    expect(await coins(a)).toBe(had - 150);
    expect([await held(a), await held(b)]).toEqual([[], ["head-boonie"]]);
    await env.DB.prepare("UPDATE trade_purses SET coins = 10 WHERE user_id = ?").bind(a.u.id).run();
    expect(await says(await give(a, b, "frame-rope", { from: "shop" }))).toEqual([409, "short"]);
  });

  it("refuses what is not yours, earned, listed, theirs already, or made up, and anyone not a friend", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    expect(await says(await give(a, b, "neck-tags"))).toEqual([409, "not_owned"]);
    expect(await says(await give(a, b, "frame-flare"))).toEqual([400, "bad_item"]);
    expect(await says(await give(a, b, "q:desk-mug"))).toEqual([400, "bad_item"]);
    expect(await says(await give(a, b, "head-boonie", { note: 99 }))).toEqual([400, "bad_note"]);
    expect(await says(await give(a, c, "head-boonie"))).toEqual([404, "not_friend"]);
    expect(await says(await give(a, a, "head-boonie"))).toEqual([404, "not_friend"]);
    await call("POST", "/trade/listings", a.h, { item: "head-boonie", want: { coins: 40 } });
    expect(await says(await give(a, b, "head-boonie"))).toEqual([409, "listed"]);
    await call("POST", "/trade/buy", b.h, { item: "frame-rope" });
    expect(await says(await give(a, b, "frame-rope"))).toEqual([409, "have_it"]);
    expect(await held(a)).toEqual(["frame-rope", "head-boonie"]);
  });

  it("a friend of a day, an account of a week, three a day given and five received", async () => {
    const { a, b } = await pair([]);
    const things = ["head-boonie", "frame-rope", "neck-tags", "head-cap", "neck-scarf", "face-aviators"];
    await env.DB.prepare("UPDATE trade_purses SET coins = 5000 WHERE user_id = ?").bind(a.u.id).run();
    await env.DB.prepare("UPDATE follows SET at = ?").bind(longAgo(0.5)).run();
    expect(await says(await give(a, b, things[0]!, { from: "shop" }))).toEqual([409, "new_friend"]);
    await env.DB.prepare("UPDATE follows SET at = ?").bind(longAgo(2)).run();
    await age(a, 3);
    const young = await (await give(a, b, things[0]!, { from: "shop" })).json<any>();
    expect([young.error, /^You can give once your account is 7 days old\. Try again on \w+ \d+, \d{4}\.$/.test(young.message)]).toEqual(["new_account", true]);
    await age(a, 60);
    for (const t of things.slice(0, 3)) expect((await give(a, b, t, { from: "shop" })).status).toBe(200);
    const more = await (await give(a, b, things[3]!, { from: "shop" })).json<any>();
    expect([more.error, more.message]).toEqual(["give_day", "You can give 3 things a day. Try again in 24 hours."]);
    const c = await signIn();
    await age(c, 60); await start(c); await friends(c, b);
    await env.DB.prepare("UPDATE trade_purses SET coins = 5000 WHERE user_id = ?").bind(c.u.id).run();
    for (const t of things.slice(3, 5)) expect((await give(c, b, t, { from: "shop" })).status).toBe(200);
    expect(await says(await give(c, b, things[5]!, { from: "shop" }))).toEqual([409, "get_day"]);
  });

  it("newer accounts give one person at most three things, and 1,600 coins' worth with their trades, in 30 days", async () => {
    const { b } = await pair([]);
    const fresh = [await signIn(), await signIn()];
    for (const w of fresh) { await age(w, 10); await start(w); await friends(w, b); await env.DB.prepare("UPDATE trade_purses SET coins = 5000 WHERE user_id = ?").bind(w.u.id).run(); }
    expect((await give(fresh[0]!, b, "head-boonie", { from: "shop" })).status).toBe(200);
    expect((await env.DB.prepare("SELECT SUM(coins) AS n FROM trade_new_coins WHERE user_id = ?").bind(b.u.id).first<any>()).n).toBe(150);
    await env.DB.prepare("UPDATE trade_new_coins SET coins = 1580").run();
    expect(await says(await give(fresh[0]!, b, "frame-rope", { from: "shop" }))).toEqual([409, "new_sum"]);
    await env.DB.prepare("UPDATE trade_new_coins SET coins = 150").run();
    expect((await give(fresh[0]!, b, "frame-rope", { from: "shop" })).status).toBe(200);
    expect((await give(fresh[1]!, b, "neck-tags", { from: "shop" })).status).toBe(200);
    expect(await says(await give(fresh[1]!, b, "head-cap", { from: "shop" }))).toEqual([409, "new_sum"]);
  });

  it("two presses at once give one thing once, and two friends cannot give the same thing twice", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    await age(c, 60); await start(c); await friends(a, c);
    const both = await Promise.all([give(a, b, "head-boonie"), give(a, c, "head-boonie")]);
    expect(both.map((r) => r.status).sort()).toEqual([200, 409]);
    expect([...(await held(b)), ...(await held(c))]).toEqual(["head-boonie"]);
    await friends(c, b);
    const same = await Promise.all([give(a, b, "face-aviators", { from: "shop", secret: true }), give(c, b, "face-aviators", { from: "shop", secret: true })]);
    expect(same.map((r) => r.status).sort()).toEqual([200, 409]);
  });

  it("the switch off, or a block, stops a gift; the list of friends says who and why before the press", async () => {
    const { a, b } = await pair();
    const list = async () => (await (await call("GET", "/gifts/friends?item=head-boonie", a.h)).json<any>()).friends;
    await call("PUT", "/wishlist", b.h, { items: ["head-boonie"] });
    expect(await list()).toMatchObject([{ handle: b.u.handle, wished: true, why: "" }]);
    await call("PUT", "/inbox/prefs", b.h, { gifts: false });
    expect((await list())[0].why).toBe("Gifts are off");
    expect(await says(await give(a, b, "head-boonie"))).toEqual([409, "off"]);
    await call("PUT", "/inbox/prefs", b.h, { gifts: true });
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, longAgo(0)).run();
    expect(await list()).toEqual([]);
    expect(await says(await give(a, b, "head-boonie"))).toEqual([404, "not_friend"]);
  });

  it("a gift is never sold back, though one bought is", async () => {
    const { a, b } = await pair();
    await give(a, b, "head-boonie");
    await env.DB.prepare("UPDATE gifts SET held_at = ?1").bind(longAgo(3)).run();
    await env.DB.prepare("UPDATE trade_holdings SET got_at = ?1 WHERE user_id = ?2").bind(longAgo(3), b.u.id).run();
    /* The same moment in both, as deliver() writes them. */
    await env.DB.prepare("UPDATE trade_holdings SET got_at = (SELECT held_at FROM gifts) WHERE user_id = ?").bind(b.u.id).run();
    expect(await says(await call("POST", "/trade/sell", b.h, { item: "head-boonie" }))).toEqual([409, "gift"]);
  });

  it("a friend with no count yet is given it with their first one; one they have already comes as what it sells back for", async () => {
    const { a } = await pair();
    const c = await signIn();
    await age(c, 60); await friends(a, c);
    expect((await give(a, c, "head-boonie")).status).toBe(200);
    expect(await held(c)).toEqual([]);
    await give(a, c, "frame-rope");
    await start(c, ["frame-rope"]);
    expect(await held(c)).toEqual(["frame-rope", "head-boonie"]);
    const paid = await env.DB.prepare("SELECT item, paid FROM gifts WHERE paid > 0").all<any>();
    expect(paid.results).toEqual([{ item: "frame-rope", paid: 25 }]);
    const before = await coins(c);
    await Promise.all([deliver(env, c.u.id), deliver(env, c.u.id)]);
    expect(await coins(c)).toBe(before);
  });
});

describe("a secret present", () => {
  it("says nothing of what it is before it is opened, and never who gave it, anywhere", async () => {
    const { a, b } = await pair();
    const { given: id } = await (await give(a, b, "head-boonie", { note: 0, secret: true })).json<any>();
    const seen = async () => JSON.stringify([await (await call("GET", "/inbox", b.h)).json(), await (await call("GET", "/trade", b.h)).json(), await (await call("GET", "/gifts", b.h)).json()]);
    let s = await seen();
    expect(s).not.toContain(a.u.handle);
    expect(s).not.toContain(a.u.id);
    expect((await inbox(b))[0]).toMatchObject({ from: null, pic: null, gift: { secret: true, opened: false, item: null, note: null, from: null } });
    expect(await held(b)).toEqual([]);
    const o = await (await call("POST", `/gifts/${id}/open`, b.h, {})).json<any>();
    expect(o.gift).toMatchObject({ item: "head-boonie", note: 0, from: null, canGuess: true });
    expect(await held(b)).toEqual(["head-boonie"]);
    s = await seen() + JSON.stringify(o);
    expect(s).not.toContain(a.u.handle);
    expect(s).not.toContain(a.u.id);
    /* Nobody else can open, guess, or show it. */
    for (const what of ["open", "guess", "thanks"]) expect((await call("POST", `/gifts/${id}/${what}`, a.h, { handle: a.u.handle })).status).toBe(404);
    expect((await call("POST", `/gifts/${id}/name`, b.h, {})).status).toBe(404);
  });

  it("one guess: a wrong one ends it, a right one shows the name and tells the giver", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    const one = (await (await give(a, b, "head-boonie", { secret: true })).json<any>()).given, two = (await (await give(a, b, "frame-rope", { secret: true })).json<any>()).given;
    const guess = async (id: string, w: Who) => { const r = await call("POST", `/gifts/${id}/guess`, b.h, { handle: w.u.handle }); return [r.status, await r.json<any>()] as const; };
    expect((await guess(one, a))[0]).toBe(409);
    for (const id of [one, two]) await call("POST", `/gifts/${id}/open`, b.h, {});
    expect((await guess(one, c))[1].gift).toMatchObject({ guessed: 2, from: null, canGuess: false });
    expect((await guess(one, a))[0]).toBe(409);
    expect((await guess(two, a))[1].gift).toMatchObject({ guessed: 1, from: a.u.handle });
    expect((await inbox(a)).map((n: any) => n.data.what)).toEqual(["guessed"]);
    /* The giver may show their name, though the guess was wrong. */
    expect((await call("POST", `/gifts/${one}/name`, a.h, {})).status).toBe(200);
    expect((await inbox(b)).find((n: any) => n.gift.id === one).from).toBe(a.u.handle);
  });

  it("thanks go once, to whoever gave it", async () => {
    const { a, b } = await pair();
    const { given: id } = await (await give(a, b, "head-boonie", { secret: true })).json<any>();
    expect((await call("POST", `/gifts/${id}/thanks`, b.h, {})).status).toBe(404);
    await call("POST", `/gifts/${id}/open`, b.h, {});
    for (let i = 0; i < 2; i++) expect((await (await call("POST", `/gifts/${id}/thanks`, b.h, {})).json<any>()).gift.thanked).toBe(true);
    expect((await inbox(a)).map((n: any) => [n.data.what, n.from])).toEqual([["thanks", b.u.handle]]);
  });

  it("left unopened, or after a block or the giver's account is gone, it goes among their things by itself", async () => {
    const { a, b } = await pair(["head-boonie", "frame-rope", "neck-tags"]);
    await give(a, b, "head-boonie", { secret: true });
    await deliver(env, b.u.id);
    expect(await held(b)).toEqual([]);
    await env.DB.prepare("UPDATE gifts SET at = ?").bind(longAgo(26)).run();
    await deliver(env, b.u.id);
    expect(await held(b)).toEqual(["head-boonie"]);
    await give(a, b, "frame-rope", { secret: true });
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, longAgo(0)).run();
    await deliver(env, b.u.id);
    expect(await held(b)).toEqual(["frame-rope", "head-boonie"]);
    await env.DB.prepare("DELETE FROM blocks").run();
    await give(a, b, "neck-tags", { secret: true });
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    await deliver(env, b.u.id);
    expect(await held(b)).toEqual(["frame-rope", "head-boonie", "neck-tags"]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM gifts WHERE from_id IS NOT NULL").first<any>()).n).toBe(0);
    expect((await call("DELETE", "/auth/account", b.h)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM gifts").first<any>()).n).toBe(0);
  });
});
