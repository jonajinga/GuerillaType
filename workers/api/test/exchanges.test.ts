import { createExecutionContext, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { draw, get as getOne, leave, start, sweepExchanges } from "../src/social/exchanges.js";
import { drawNames as draw0 } from "../../../src/assets/js/engine/exchange.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* A gift exchange (migration 0121; src/social/exchanges.ts): the draw,
   the coins set aside, a present chosen and changed, the day it opens for
   all at once, and what a person leaving, a block, too few people, a
   deleted account and two openings at one moment do. Nothing is lost, and
   nothing is given twice. */

beforeEach(async () => { await clearAll(); await env.DB.batch(["gifts", "exchange_people", "exchanges", "wishlists", "trade_new_coins"].map((t) => env.DB.prepare(`DELETE FROM ${t}`))); });

const drawNames = draw0 as unknown as (ids: string[], o?: object) => Map<string, string> | null;
type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;
const longAgo = (days: number) => new Date(Date.now() - days * DAY).toISOString();
const inDays = (d: number) => new Date(Date.now() + d * DAY).toISOString().slice(0, 10);
const all = <T,>(sql: string, ...b: unknown[]) => env.DB.prepare(sql).bind(...b).all<T>().then((r) => r.results);
const coins = async (w: Who) => (await all<any>("SELECT coins FROM trade_purses WHERE user_id = ?", w.u.id))[0]?.coins;
const held = async (w: Who) => (await all<any>("SELECT item FROM trade_holdings WHERE user_id = ? ORDER BY item", w.u.id)).map((r) => r.item);
const get = async (w: Who, id: string) => (await call("GET", `/exchanges/${id}`, w.h)).json<any>();
const post = (w: Who, path: string, body: object = {}) => call("POST", path, w.h, body);
const said = async (w: Who) => (await (await call("GET", "/inbox", w.h)).json<any>()).notices.filter((n: any) => n.kind === "exchange").map((n: any) => n.data.what);

/* `n` people, all friends of the first, each with 1,000 coins. */
async function crowd(n: number, own: Record<number, string[]> = {}) {
  const w: Who[] = [];
  for (let i = 0; i < n; i++) {
    const x = await signIn();
    w.push(x);
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(longAgo(60), x.u.id).run();
    await post(x, "/trade/start", { bought: Object.fromEntries((own[i] ?? []).map((id) => [id, { at: longAgo(5) }])), earned: Array.from({ length: 60 }, (_, k) => `daily:${longAgo(k + 1).slice(0, 10)}`) });
    await env.DB.prepare("UPDATE trade_purses SET coins = 1000 WHERE user_id = ?").bind(x.u.id).run();
    if (i) await env.DB.batch([[w[0], x], [x, w[0]]].map(([a, b]) => env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a!.u.id, b!.u.id, longAgo(3))));
  }
  return w;
}
const startIt = async (w: Who[], over: object = {}) => (await (await post(w[0]!, "/exchanges", { friends: w.slice(1).map((x) => x.u.handle), most: 150, opens: inDays(5), ...over })).json<any>()).id as string;
async function drawn(n: number, own: Record<number, string[]> = {}) {
  const w = await crowd(n, own), id = await startIt(w);
  for (const x of w.slice(1)) expect((await post(x, `/exchanges/${id}/join`)).status).toBe(200);
  return { w, id };
}
const pairs = async (id: string) => Object.fromEntries((await all<any>("SELECT user_id, gives_to FROM exchange_people WHERE exchange_id = ?", id)).map((r) => [r.user_id, r.gives_to]));
const circle = (p: Record<string, string>) => { const s = Object.keys(p)[0]!; let x = s, n = 0; do { x = p[x]!; n++; } while (x && x !== s && n < 99); return n === Object.keys(p).length; };
const due = (id: string) => env.DB.prepare("UPDATE exchanges SET opens_at = ? WHERE id = ?").bind(longAgo(0.01), id).run();

describe("the draw", () => {
  it("is one circle, with nobody drawn for themselves, or for one they are kept apart from", () => {
    for (const n of [3, 4, 7, 8, 21]) {
      const ids = Array.from({ length: n }, (_, i) => `p${i}`);
      for (let k = 0; k < 20; k++) expect(circle(Object.fromEntries(drawNames(ids)!))).toBe(true);
      const apart = (a: string, b: string) => [a, b].sort().join() === "p0,p1";
      const m = drawNames(ids, { apart });
      if (n === 3) expect(m).toBeNull(); else for (const [a, b] of m!) expect(apart(a, b)).toBe(false);
    }
    expect(drawNames(["a", "b"])).toBeNull();
  });
  it("drawn again, it keeps the names it can", () => {
    const ids = Array.from({ length: 12 }, (_, i) => `p${i}`), was = Object.fromEntries(ids.map((x, i) => [x, ids[(i + 1) % 12]!]));
    delete (was as any).p5; (was as any).p4 = "p6";
    const m = drawNames(ids.filter((x) => x !== "p5"), { was })!;
    expect([...m].filter(([a, b]) => (was as any)[a] !== b)).toEqual([]);
  });
});

describe("an exchange", () => {
  it("joining sets the coins aside; once all have answered, each alone knows who they have", async () => {
    const w = await crowd(4), id = await startIt(w);
    expect(await coins(w[0]!)).toBe(850);
    expect(await said(w[1]!)).toEqual(["invite"]);
    expect((await get(w[1]!, id)).people.map((p: any) => p.joined).sort()).toEqual([false, false, true]);
    await post(w[1]!, `/exchanges/${id}/join`); await post(w[1]!, `/exchanges/${id}/join`);
    expect(await coins(w[1]!)).toBe(850);
    await post(w[2]!, `/exchanges/${id}/join`);
    expect((await get(w[0]!, id)).state).toBe("open");
    await post(w[3]!, `/exchanges/${id}/join`);
    const p = await pairs(id);
    expect(circle(p)).toBe(true);
    for (const x of w) {
      const v = await get(x, id), to = w.find((y) => y.u.id === p[x.u.id])!;
      expect([v.state, v.to.handle]).toEqual(["drawn", to.u.handle]);
      expect(JSON.stringify({ ...v, to: null })).not.toContain("givesTo");
    }
    expect(await said(w[1]!)).toEqual(["drawn"]);
    const out = await signIn();
    expect((await call("GET", `/exchanges/${id}`, out.h)).status).toBe(404);
  });

  it("refuses too few friends, a day too near, a stranger, a switch turned off, and coins one does not have", async () => {
    const w = await crowd(4), s = await signIn();
    const err = async (over: object) => { const r = await post(w[0]!, "/exchanges", { friends: w.slice(1).map((x) => x.u.handle), most: 150, opens: inDays(5), ...over }); return (await r.json<any>()).error; };
    expect(await err({ friends: w.slice(1, 3).map((x) => x.u.handle) })).toBe("bad_friends");
    expect(await err({ opens: inDays(0) })).toBe("bad_day");
    expect(await err({ opens: "2026-02-31" })).toBe("bad_day");
    expect(await err({ most: 155 })).toBe("bad_most");
    expect(await err({ friends: [w[1]!.u.handle, w[2]!.u.handle, s.u.handle] })).toBe("not_friend");
    await call("PUT", "/inbox/prefs", w[1]!.h, { gifts: false });
    expect(await err({})).toBe("not_friend");
    await call("PUT", "/inbox/prefs", w[1]!.h, { gifts: true });
    await env.DB.prepare("UPDATE trade_purses SET coins = 100 WHERE user_id = ?").bind(w[0]!.u.id).run();
    expect(await err({})).toBe("short");
    expect(await all("SELECT 1 FROM exchanges")).toEqual([]);
  });

  it("opens for everyone at once: a thing of one's own, one bought, one from the wishlist, one from the Shop; the rest of the coins come back", async () => {
    const { w, id } = await drawn(4, { 0: ["head-cap"] });
    const p = await pairs(id), by = (u: string) => w.find((x) => x.u.id === u)!;
    const a = w[0]!, b = w[1]!, c = w[2]!, d = w[3]!;
    expect((await post(a, `/exchanges/${id}/give`, { item: "head-cap", from: "mine", note: 0 })).status).toBe(200);
    expect(await held(a)).toEqual([]);
    expect((await post(b, `/exchanges/${id}/give`, { item: "frame-rope", from: "shop" })).status).toBe(200);
    expect((await (await post(b, `/exchanges/${id}/give`, { item: "frame-brass", from: "shop" })).json<any>()).error).toBe("over_most");
    await call("PUT", "/wishlist", by(p[c.u.id]!).h, { items: ["frame-brass", "head-boonie"] });
    expect((await get(a, id)).ready).toBe(2);
    await due(id);
    /* Two services, and a person looking, at the same moment. */
    await Promise.all([sweepExchanges(env), sweepExchanges(env), get(d, id)]);
    const v = await get(a, id);
    expect([v.state, v.gifts.length]).toEqual(["done", 4]);
    expect(await held(by(p[a.u.id]!))).toContain("head-cap");
    expect(await held(by(p[b.u.id]!))).toContain("frame-rope");
    expect(await held(by(p[c.u.id]!))).toContain("head-boonie");
    for (const x of w) expect(await held(x)).toHaveLength(1);
    expect([await coins(a), await coins(b), await coins(c), await coins(d)]).toEqual([1000, 950, 850, 850]);
    const mine = await get(by(p[a.u.id]!), id);
    expect(mine.got).toMatchObject({ item: "head-cap", note: 0, from: a.u.handle });
    expect((await get(c, id)).gave).toMatchObject({ item: "head-boonie", chosen: false, price: 150 });
    expect(await said(a)).toEqual(["open", "drawn"]);
    await sweepExchanges(env);
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(4);
  });

  it("an opening that stopped half way goes on where it was, and gives nothing twice", async () => {
    const { w, id } = await drawn(4);
    await due(id);
    /* The third present fails once. */
    const people = (await all<any>("SELECT user_id FROM exchange_people WHERE exchange_id = ?", id)).map((r) => r.user_id);
    await env.DB.prepare(`CREATE TRIGGER stop_here BEFORE INSERT ON gifts WHEN (SELECT COUNT(*) FROM gifts) = 2 BEGIN SELECT RAISE(ABORT, 'stopped'); END`).run();
    await sweepExchanges(env);
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(2);
    await env.DB.prepare("DROP TRIGGER stop_here").run();
    /* Nobody can leave a half-opened one. */
    expect((await post(w[0]!, `/exchanges/${id}/leave`)).status).toBe(409);
    await sweepExchanges(env);
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(4);
    expect(new Set((await all<any>("SELECT to_id FROM gifts")).map((r) => r.to_id)).size).toBe(people.length);
    for (const x of w) expect(await coins(x)).toBe(850);
  });

  it("a person who leaves has everything back, and whoever had them has the one they had", async () => {
    const { w, id } = await drawn(5, { 1: ["head-cap"], 2: ["neck-tags"] });
    const was = await pairs(id), x = w[1]!, giver = w.find((y) => was[y.u.id] === x.u.id)!;
    await post(x, `/exchanges/${id}/give`, { item: "head-cap", from: "mine" });
    await post(giver, `/exchanges/${id}/give`, { item: "head-boonie", from: "shop" });
    expect((await post(x, `/exchanges/${id}/leave`)).status).toBe(200);
    expect([await coins(x), await held(x)]).toEqual([1000, ["head-cap"]]);
    const now = await pairs(id);
    expect(now[giver.u.id]).toBe(was[x.u.id]);
    expect(circle(now)).toBe(true);
    expect(Object.entries(now).filter(([k, v]) => was[k] !== v)).toHaveLength(1);
    expect((await get(giver, id)).present).toBeNull();
    expect((await said(giver))[0]).toBe("moved");
  });

  it("fewer than three left: it is off, and every coin and thing is back", async () => {
    const { w, id } = await drawn(4, { 0: ["head-cap"] });
    await post(w[0]!, `/exchanges/${id}/give`, { item: "head-cap", from: "mine" });
    await post(w[1]!, `/exchanges/${id}/leave`); await post(w[2]!, `/exchanges/${id}/leave`);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "off" }]);
    for (const x of w) expect(await coins(x)).toBe(1000);
    expect(await held(w[0]!)).toEqual(["head-cap"]);
    expect((await said(w[3]!))[0]).toBe("off");
  });

  it("invitations: No thanks from enough people calls it off; the starter may draw with three; and a day before, it draws itself", async () => {
    const w = await crowd(4), one = await startIt(w);
    await post(w[1]!, `/exchanges/${one}/leave`); await post(w[2]!, `/exchanges/${one}/leave`); await post(w[3]!, `/exchanges/${one}/join`);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "off" }]);
    expect([await coins(w[0]!), await coins(w[3]!)]).toEqual([1000, 1000]);
    const two = await startIt(w);
    await post(w[1]!, `/exchanges/${two}/join`);
    expect((await (await post(w[0]!, `/exchanges/${two}/draw`)).json<any>()).error).toBe("few");
    await post(w[2]!, `/exchanges/${two}/join`);
    expect((await post(w[1]!, `/exchanges/${two}/draw`)).status).toBe(404);
    expect((await (await post(w[0]!, `/exchanges/${two}/draw`)).json<any>()).state).toBe("drawn");
    expect((await post(w[3]!, `/exchanges/${two}/join`)).status).toBe(404);
    const three = await startIt(w);
    await post(w[1]!, `/exchanges/${three}/join`); await post(w[2]!, `/exchanges/${three}/join`);
    await env.DB.prepare("UPDATE exchanges SET opens_at = ? WHERE id = ?").bind(new Date(Date.now() + 0.9 * DAY).toISOString(), three).run();
    await sweepExchanges(env);
    expect(circle(await pairs(three))).toBe(true);
  });

  it("a block after the draw keeps the two apart, and says nothing of why", async () => {
    const { w, id } = await drawn(5);
    const was = await pairs(id), a = w[1]!, b = w.find((x) => x.u.id === was[a.u.id])!;
    await post(a, `/exchanges/${id}/give`, { item: "head-boonie", from: "shop" });
    expect((await call("POST", `/blocks/${b.u.handle}`, a.h)).status).toBeLessThan(300);
    const now = await pairs(id);
    expect(circle(now)).toBe(true);
    expect([now[a.u.id] === b.u.id, now[b.u.id] === a.u.id]).toEqual([false, false]);
    expect((await get(a, id)).present).toBeNull();
    const heard = (await (await call("GET", "/inbox", b.h)).json<any>()).notices.filter((n: any) => n.kind === "exchange");
    expect(JSON.stringify(heard)).not.toMatch(/block/i);
    expect(JSON.stringify(heard)).not.toContain(a.u.handle);
  });

  it("with three people and a block between two there is no circle, so it is off and all is back", async () => {
    const { w, id } = await drawn(4);
    await post(w[3]!, `/exchanges/${id}/leave`);
    await call("POST", `/blocks/${w[2]!.u.handle}`, w[1]!.h);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "off" }]);
    for (const x of w) expect(await coins(x)).toBe(1000);
  });

  it("an account deleted closes the circle behind it", async () => {
    const { w, id } = await drawn(5);
    expect((await call("DELETE", "/auth/account", w[2]!.h)).status).toBe(200);
    const now = await pairs(id);
    expect([Object.keys(now).length, circle(now)]).toEqual([4, true]);
    /* And one that went without that is found on the day. */
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(w[3]!.u.id).run();
    await due(id);
    await sweepExchanges(env);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "done" }]);
    for (const i of [0, 1, 4]) expect(await held(w[i]!)).toHaveLength(1);
  });

  it("a present can be changed: the first comes back, and a thing in it is in nothing else", async () => {
    const { w, id } = await drawn(4, { 0: ["head-cap", "neck-tags"] });
    const a = w[0]!;
    await post(a, `/exchanges/${id}/give`, { item: "head-cap", from: "mine" });
    expect((await (await post(a, "/trade/listings", { item: "head-cap", want: { coins: 20 } })).json<any>()).error).toBe("not_owned");
    await post(a, `/exchanges/${id}/give`, { item: "neck-tags", from: "mine" });
    expect(await held(a)).toEqual(["head-cap"]);
    await Promise.all([post(a, `/exchanges/${id}/give`, { item: "head-boonie", from: "shop" }), post(a, `/exchanges/${id}/leave`)]);
    expect([await held(a), await coins(a)]).toEqual([["head-cap", "neck-tags"], 1000]);
  });

  it("a chosen thing that costs more by the day, or has left the Shop: another goes in its place, and nobody's own coins are touched", async () => {
    const { w, id } = await drawn(4);
    const p = await pairs(id), a = w[0]!, b = w[1]!, c = w[2]!, of = (x: Who) => w.find((y) => y.u.id === p[x.u.id])!;
    await post(a, `/exchanges/${id}/give`, { item: "head-boonie", from: "shop", note: 0 });
    /* As the prices were when it was chosen: a dearer thing, one no longer sold, and one they have by now. */
    const set = (x: Who, item: string) => env.DB.prepare("UPDATE exchange_people SET item = ?, source = 'shop', note = 0 WHERE exchange_id = ? AND user_id = ?").bind(item, id, x.u.id).run();
    await set(a, "frame-brass"); await set(b, "head-beret-owner"); await set(c, "neck-tags");
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'neck-tags', NULL, ?, 'buy')").bind(of(c).u.id, longAgo(1)).run();
    await call("PUT", "/wishlist", of(a).h, { items: ["frame-rope"] });
    await due(id);
    await sweepExchanges(env);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "done" }]);
    const gifts = await all<any>("SELECT from_id, item, price, note FROM gifts");
    expect(gifts).toHaveLength(4);
    expect(gifts.find((g) => g.from_id === a.u.id)).toMatchObject({ item: "frame-rope", price: 50, note: null });
    for (const g of gifts) { expect(["frame-brass", "head-beret-owner", "neck-tags"]).not.toContain(g.item); expect(g.price).toBeLessThanOrEqual(150); }
    for (const x of w) expect(await coins(x)).toBe(1000 - gifts.find((g) => g.from_id === x.u.id).price);
  });

  it("two people with a block between them do not see each other in it, from the invitation to the end", async () => {
    const w = await crowd(6);
    const [a, b] = [w[1]!, w[2]!];
    expect((await call("POST", `/blocks/${b.u.handle}`, a.h)).status).toBeLessThan(300);
    const id = await startIt(w), sees = async (x: Who, y: Who) => JSON.stringify(await get(x, id)).includes(y.u.handle);
    const neither = async () => expect([await sees(a, b), await sees(b, a), await sees(w[3]!, a)]).toEqual([false, false, true]);
    await neither();
    for (const x of w.slice(1)) await post(x, `/exchanges/${id}/join`);
    expect((await get(a, id)).state).toBe("drawn");
    await neither();
    await due(id); await sweepExchanges(env);
    await neither();
    expect((await get(a, id)).got.item).toBeTruthy();
    /* A block made after it has opened hides the giver too. */
    const from = (await all<any>("SELECT from_id FROM gifts WHERE to_id = ?", w[0]!.u.id))[0].from_id, g = w.find((x) => x.u.id === from)!;
    await call("POST", `/blocks/${g.u.handle}`, w[0]!.h);
    expect((await get(w[0]!, id)).got.from).toBeNull();
    expect(await sees(g, w[0]!)).toBe(false);
  });

  it("the end is written with its notices: an opening cut short before them is finished by the next", async () => {
    const { w, id } = await drawn(4);
    await due(id);
    await env.DB.prepare(`CREATE TRIGGER stop_told BEFORE INSERT ON notices WHEN NEW.kind = 'exchange' BEGIN SELECT RAISE(ABORT, 'stopped'); END`).run();
    await sweepExchanges(env);
    expect([await all("SELECT state FROM exchanges"), (await all("SELECT 1 FROM gifts")).length]).toEqual([[{ state: "drawn" }], 4]);
    await env.DB.prepare("DROP TRIGGER stop_told").run();
    await sweepExchanges(env);
    expect(await all("SELECT state FROM exchanges")).toEqual([{ state: "done" }]);
    for (const x of w) expect((await said(x)).filter((s: string) => s === "open")).toHaveLength(1);
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(4);
  });
});

/* 50 queries a request on the free plan, a batch counting as one. These
   go straight to the routes, with a database that counts; 30 leaves room
   for telling devices and the rest of a request. */
describe("the queries of 21 people", () => {
  const counted = () => {
    let n = 0;
    const st = (s: any): any => new Proxy(s, { get: (t, k) => (k === "bind" ? (...a: unknown[]) => st(t.bind(...a)) : k === "raw_" ? t : typeof t[k] === "function" ? (...a: unknown[]) => { n++; return t[k](...a); } : t[k]) });
    const DB = new Proxy(env.DB, { get: (t: any, k) => (k === "prepare" ? (sql: string) => st(t.prepare(sql)) : k === "batch" ? (list: any[]) => { n++; return t.batch(list.map((x) => x.raw_ ?? x)); } : typeof t[k] === "function" ? t[k].bind(t) : t[k]) });
    return { env: { ...env, DB } as any, n: () => { const was = n; n = 0; return was; } };
  };
  it("start, draw, open, and call off stay well under what a request may make", async () => {
    const w = await crowd(21), c = counted(), ctx = createExecutionContext(), most = 30;
    const req = (x: Who, method: string, path: string, body?: object) => new Request(`https://api.test${path}`, { method, headers: { ...x.h, ...(body ? { "content-type": "application/json" } : {}) }, body: body ? JSON.stringify(body) : undefined });
    const begin = async () => (await (await start(req(w[0]!, "POST", "/exchanges", { friends: w.slice(1).map((x) => x.u.handle), most: 150, opens: inDays(5) }), c.env, ctx)).json<any>()).id as string;
    const joined = (id: string) => env.DB.prepare("UPDATE exchange_people SET joined = 1, aside = 150 WHERE exchange_id = ?").bind(id).run();
    const id = await begin(), used: Record<string, number> = { start: c.n() };
    await joined(id);
    expect((await (await draw(req(w[0]!, "POST", `/exchanges/${id}/draw`, {}), c.env, ctx, id)).json<any>()).state).toBe("drawn");
    used.draw = c.n();
    await due(id);
    expect((await (await getOne(req(w[5]!, "GET", `/exchanges/${id}`), c.env, ctx, id)).json<any>()).state).toBe("done");
    used.open = c.n();
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(21);
    for (const x of w) expect((await said(x))[0]).toBe("open");
    /* Opened without having been drawn, by the sweep. */
    const two = await begin(); await joined(two); await due(two); c.n();
    await sweepExchanges(c.env); used.sweep = c.n();
    expect(await all("SELECT 1 FROM gifts")).toHaveLength(42);
    /* Called off: a circle that cannot keep two apart. */
    const three = await begin(); await joined(three);
    await env.DB.prepare("DELETE FROM exchange_people WHERE exchange_id = ? AND user_id NOT IN (?, ?, ?)").bind(three, w[0]!.u.id, w[1]!.u.id, w[2]!.u.id).run(); c.n();
    await leave(req(w[2]!, "POST", `/exchanges/${three}/leave`, {}), c.env, ctx, three); used.off = c.n();
    expect(await all("SELECT state FROM exchanges WHERE id = ?", three)).toEqual([{ state: "off" }]);
    expect(Object.fromEntries(Object.entries(used).filter(([, k]) => k >= most))).toEqual({});
  });
});
