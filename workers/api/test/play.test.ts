/* Games played together (plans/games.md, section 7; src/play/). The rules
   themselves are proved by scripts/check-together.mjs and the balance
   gate; here, the room: who may enter, what the service decides and what
   it refuses, a person who drops and returns, one who arrives in the
   middle, blocks, guests, the limits, a room that sleeps, and what a full
   room costs. The room reads Date.now() and runs no timer, so the clock
   is moved by hand and its alarm is rung when it falls due. */
import { createExecutionContext, env, runInDurableObject as inObject, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { API, ORIGIN, clearAll, signIn } from "./social-helpers.js";
import { CLEAR_AFTER_MS, LOBBY_ALONE_MS, RECONNECT_GRACE_MS } from "../src/live/limits.js";
import { LEAD_MS } from "../src/play/room.js";
import { NotKept } from "../src/play/seats.js";
import { ROOMS_EACH } from "../src/play/limits.js";
import { NO_MORE, isClientMessage, isServerMessage } from "../../../src/assets/js/together/messages.js";
import { strikeAt } from "../../../src/assets/js/games/raid-rules.js";
import { ARRIVE_MS } from "../../../src/assets/js/games/boss-rules.js";
import { BEAT_MS } from "../../../src/assets/js/games/tug-rules.js";

/* Untyped: the room's own type is too deep for the checker to follow. */
const runInDurableObject = inObject as unknown as (stub: any, fn: (room: any, st: any) => any) => Promise<any>;
const real = Date.now.bind(Date);
let t = 0, seq = 0;
const now = () => real() + t;
const ip = () => `198.19.${(seq >> 8) & 255}.${seq++ & 255}`;
type H = Record<string, string>;
async function fetchIt(path: string, init: RequestInit, over: Record<string, unknown> = {}) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, init), { ...env, ...over } as any, ctx);
  await waitOnExecutionContext(ctx);
  return res;
}
async function call(method: string, path: string, h: H = {}, body?: unknown, over = {}) {
  const res = await fetchIt(path, { method, headers: { Origin: ORIGIN, "CF-Connecting-IP": ip(), "Content-Type": "application/json", ...h }, body: body === undefined ? undefined : JSON.stringify(body) }, over);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}
type Sock = { ws: WebSocket; seen: any[]; closed: number; token: string; n: number; say(m: unknown): Promise<void>; last(type: string): any; status: number };
/* Until the room has gone quiet: it answers a call of its own, and no
   socket has heard anything new for four looks running. A set wait is too
   short on a busy machine. */
const socks: Sock[] = [];
let lastRoom = "";
const settle = async () => {
  for (let quiet = 0, was = -1; quiet < 4;) {
    await new Promise((r) => setTimeout(r, 6));
    if (lastRoom) await runInDurableObject(stub(lastRoom), () => 0);
    const heard = socks.reduce((n, s) => n + s.seen.length + (s.closed ? 1 : 0), 0);
    quiet = heard === was ? quiet + 1 : 0;
    was = heard;
  }
};
async function sit(code: string, h: H = {}, { g = "", seat = null as string | null, pace = 40, hello = true } = {}): Promise<Sock> {
  const res = await fetchIt(`/play/room/${code}${g ? `?g=${encodeURIComponent(g)}` : ""}`, { headers: { Upgrade: "websocket", Origin: ORIGIN, "CF-Connecting-IP": ip(), ...h } });
  const s: any = { ws: res.webSocket, seen: [], closed: 0, token: "", n: -1, status: res.status };
  if (res.status !== 101) return s;
  socks.push(s);
  lastRoom = code;
  s.ws.accept();
  s.ws.addEventListener("message", (e: MessageEvent) => {
    const m = JSON.parse(String(e.data));
    if (!isServerMessage(m)) throw new Error("the room sent what the page would drop: " + e.data);
    s.seen.push(m);
    if (m.t === "room") { s.token = m.you.token; s.n = m.you.n; }
  });
  s.ws.addEventListener("close", (e: CloseEvent) => { s.closed = e.code; });
  s.say = async (m: unknown) => { s.ws.send(JSON.stringify(m)); await settle(); };
  s.last = (type: string) => s.seen.filter((m: any) => m.t === type).at(-1);
  if (hello) await s.say({ t: "hello", v: 1, seat, pace });
  return s;
}
const stub = (code: string): any => env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName(code));
/* The clock moved to `at`, the room's alarm rung each time it falls due. */
async function until(code: string, at: number) {
  for (let i = 0; i < 400; i++) {
    const due = await runInDurableObject(stub(code), (_: any, st: any) => st.storage.getAlarm());
    if (due == null || due > at) break;
    t = Math.max(t, due - real());
    await runInDurableObject(stub(code), async (r: any, st: any) => { await st.storage.deleteAlarm(); await r.alarm(); });
  }
  t = Math.max(t, at - real());
  await settle();
}
/* The object forgotten, as when it is put to sleep: only what it stored
   and its sockets are left. */
const sleep = (code: string) => runInDurableObject(stub(code), (r: any) => { r.info = undefined; r.live = null; r.told = -1; r.alarmAt = 0; r.savedAt = 0; });
const make = async (p: any, game = "raid", size = 2) => (await call("POST", "/play/room", p.h, { game, size })).body.code as string;
async function befriend(a: any, b: any) {
  await env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?1, ?2, ?3), (?2, ?1, ?3)").bind(a.u.id, b.u.id, new Date().toISOString()).run();
}

beforeEach(async () => { t = 0; await env.DB.prepare("DELETE FROM help_counts").run(); socks.length = 0; lastRoom = ""; await clearAll(); vi.spyOn(Date, "now").mockImplementation(now); });
afterEach(() => { vi.restoreAllMocks(); });

describe("the way in", () => {
  it("is an unknown route while PLAY_ON is off, and needs an account to make a room", async () => {
    const a = await signIn();
    expect((await call("POST", "/play/room", a.h, { game: "raid", size: 2 }, { PLAY_ON: "0" })).status).toBe(404);
    expect((await call("POST", "/play/room", {}, { game: "raid", size: 2 })).status).toBe(401);
    expect((await call("POST", "/play/room", a.h, { game: "chess", size: 2 })).status).toBe(400);
    expect((await call("POST", "/play/room", a.h, { game: "raid", size: 5 })).status).toBe(400);
    expect((await call("POST", "/play/room", a.h, { game: "raid", size: 2, name: "x" })).status).toBe(400);
  });
  it("a guessed code opens nothing and stores nothing", async () => {
    expect((await call("GET", "/play/room/ABCD-EFGH")).status).toBe(404);
    expect((await call("POST", "/play/guest", {}, { code: "ABCD-EFGH" })).status).toBe(404);
    expect(await runInDurableObject(stub("ABCD-EFGH"), (_: any, st: any) => st.storage.sql.exec("SELECT name FROM sqlite_master WHERE name IN ('kv','seat')").toArray().length)).toBe(0);
  });
  it("seats the maker and a friend by the link, and a guest by a codename the service makes", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a, "raid", 3);
    expect((await call("GET", `/play/room/${code}`)).body).toEqual({ open: true, game: "raid", size: 3, free: 3 });
    const A = await sit(code, a.h, { pace: 25 }), Bs = await sit(code, b.h, { pace: 90 });
    const g = (await call("POST", "/play/guest", {}, { code })).body;
    const G = await sit(code, {}, { g: g.token });
    const r = A.last("room");
    expect(r.seats.map((s: any) => [s.n, s.handle, s.guest, s.pace])).toEqual([[0, a.u.handle, false, 25], [1, b.u.handle, false, 90], [2, g.handle, true, 40]]);
    expect([r.maker, Bs.n, G.n]).toEqual([0, 1, 2]);
    /* Full: told so, and never given a seat. A token for another room is no token. */
    const c = await signIn(), C = await sit(code, c.h);
    expect([C.last("err").code, C.n]).toEqual(["full", -1]);
    const other = await make(c);
    expect((await sit(other, {}, { g: g.token })).status).toBe(401);
    expect((await sit(code)).status).toBe(401);
  });
  it("counts a guest's rooms in a day", async () => {
    const a = await signIn(), code = await make(a), over = { LIVE_GUEST_DAILY: "1" }, h = { "CF-Connecting-IP": "198.18.9.9" };
    expect((await call("POST", "/play/guest", h, { code }, over)).status).toBe(200);
    expect((await call("POST", "/play/guest", h, { code }, over)).status).toBe(429);
  });
  it("counts the rooms opened in a day, for everyone and for one person, and says that playing alone still works", async () => {
    const a = await signIn(), b = await signIn(), body = { game: "raid", size: 2 };
    expect((await call("POST", "/play/room", a.h, body, { PLAY_ROOMS_DAILY: "1" })).status).toBe(200);
    const no = await call("POST", "/play/room", b.h, body, { PLAY_ROOMS_DAILY: "1" });
    expect([no.status, no.body.error, no.body.message]).toEqual([429, "daily_limit", NO_MORE]);
    await env.DB.prepare("UPDATE help_counts SET n = ? WHERE who = ? AND kind = 'play_room'").bind(ROOMS_EACH, "u:" + a.u.id).run();
    expect([(await call("POST", "/play/room", a.h, body)).status, (await call("POST", "/play/room", b.h, body)).status]).toEqual([429, 200]);
  });
  it("says so in words when the service has done all it may in a day", async () => {
    const a = await signIn(), full = { idFromName: () => "x", get: () => ({ facts: async () => { throw new Error("Exceeded allowed volume of requests in Durable Objects free tier."); }, open: async () => { throw new Error("Exceeded allowed rows written in Durable Objects free tier."); } }) };
    const seen = await call("GET", "/play/room/ABCD-EFGH", {}, undefined, { GAME_ROOM: full }), made = await call("POST", "/play/room", a.h, { game: "raid", size: 2 }, { GAME_ROOM: full });
    expect([seen, made].map((x) => [x.status, x.body.error, x.body.message])).toEqual([[503, "spent", NO_MORE], [503, "spent", NO_MORE]]);
  });
  it("holds a block, both ways, with anyone in the room, and says only that the room is not open", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), code = await make(a, "raid", 4);
    await sit(code, a.h); await sit(code, b.h);
    await call("POST", `/blocks/${b.u.handle}`, c.h);
    const C = await sit(code, c.h);
    expect([C.last("err").code, C.n]).toEqual(["not_open", -1]);
    expect((await call("GET", `/play/room/${code}`, c.h)).status).toBe(404);
  });
  it("a block made in the lobby holds from Start", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a), A = await sit(code, a.h), Bs = await sit(code, b.h);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    await A.say({ t: "start" });
    expect([Bs.last("err").code, A.last("room").seats.length, A.last("room").state]).toEqual(["not_open", 1, "play"]);
  });
  it("lets a seated person ask a friend and nobody else, one ask at a time", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), code = await make(a);
    const ask = (p: any, to: any) => call("POST", `/play/room/${code}/ask`, p.h, { to: to.u.handle });
    await befriend(a, b);
    expect((await ask(a, b)).status).toBe(404);          // not seated yet
    await sit(code, a.h);
    expect((await ask(a, c)).body.error).toBe("not_friend");
    expect((await ask(c, a)).status).toBe(404);
    expect((await ask(a, b)).status).toBe(200);
    expect((await ask(a, b)).status).toBe(200);
    const got = (await call("GET", "/inbox", b.h)).body.notices.filter((n: any) => n.kind === "play_ask");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ from: a.u.handle, playRoom: code, playGame: "raid" });
  });
});

describe("a camp's room", () => {
  const camp = async (maker: any, ...members: any[]) => {
    const id = "camp-" + Math.random().toString(36).slice(2), at = new Date().toISOString();
    await env.DB.prepare("INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES (?, 'Walnut Ridge', ?, ?)").bind(id, maker.u.id, at).run();
    for (const p of [maker, ...members]) await env.DB.prepare("INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)").bind(id, p.u.id, at).run();
    return id;
  };
  it("is seen by the camp's members alone, one at a time, and goes when it closes", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), id = await camp(a, b);
    expect((await call("GET", `/play/camp/${id}`, a.h)).body).toEqual({ name: "Walnut Ridge", room: null });
    expect((await call("GET", `/play/camp/${id}`, c.h)).status).toBe(404);
    expect((await call("GET", `/play/camp/${id}`)).status).toBe(401);
    expect((await call("POST", "/play/room", c.h, { game: "tug", size: 1, camp: id })).status).toBe(404);
    const { code } = (await call("POST", "/play/room", a.h, { game: "tug", size: 1, camp: id })).body;
    const A = await sit(code, a.h);
    expect((await call("GET", `/play/camp/${id}`, b.h)).body.room).toEqual({ code, game: "tug", size: 1, free: 1 });
    /* A second one asked for is the first. */
    expect((await call("POST", "/play/room", b.h, { game: "raid", size: 2, camp: id })).body.code).toBe(code);
    await A.say({ t: "leave" });
    expect((await call("GET", `/play/camp/${id}`, b.h)).body.room).toBeNull();
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(id).run();
    await call("DELETE", `/groups/${id}`, a.h);
    expect(await env.DB.prepare("SELECT 1 FROM camp_rooms WHERE group_id = ?").bind(id).first()).toBeNull();
  });
  it("is not named to a member whom a block keeps from someone in it, nor when it is full, but its own people may go back", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn(), id = await camp(a, b, c, d);
    const { code } = (await call("POST", "/play/room", a.h, { game: "raid", size: 2, camp: id })).body;
    await sit(code, a.h);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    const seen = async (p: any) => !!(await call("GET", `/play/camp/${id}`, p.h)).body.room;
    expect([await seen(b), await seen(c)]).toEqual([false, true]);
    await sit(code, c.h);
    expect([await seen(d), await seen(c)]).toEqual([false, true]);
  });
});

describe("the lobby", () => {
  it("only the maker starts, a seat can be changed for a free one, and phrases are numbers with a pause between", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a, "tug", 2), A = await sit(code, a.h), Bs = await sit(code, b.h);
    await Bs.say({ t: "start" }); expect(Bs.last("err").code).toBe("not_maker");
    await Bs.say({ t: "move", n: 0 }); expect(Bs.last("err").code).toBe("no_seat");
    await Bs.say({ t: "move", n: 3 }); expect([Bs.n, A.last("room").seats[1].n]).toEqual([3, 3]);
    await A.say({ t: "say", k: 1 }); await A.say({ t: "say", k: 2 });
    expect([Bs.seen.filter((m) => m.t === "say"), A.last("err").code]).toEqual([[{ t: "say", n: 0, k: 1 }], "rate"]);
    expect(isClientMessage({ t: "say", k: 1, text: "hello" })).toBe(false);
  });
  it("passes to the next person when the maker leaves, and closes behind the last", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a), A = await sit(code, a.h), Bs = await sit(code, b.h);
    await A.say({ t: "leave" });
    expect([Bs.last("room").maker, Bs.last("room").seats.length]).toEqual([1, 1]);
    await Bs.say({ t: "leave" });
    expect((await call("GET", `/play/room/${code}`)).status).toBe(404);
  });
  it("closes after a quarter of an hour with one person in it", async () => {
    const a = await signIn(), code = await make(a), A = await sit(code, a.h);
    await until(code, now() + LOBBY_ALONE_MS + 1000);
    expect(A.last("err").code).toBe("lobby_timeout");
  });
  it("closes a socket at the third bad message, and forgives a burst after a stall", async () => {
    const a = await signIn(), code = await make(a), A = await sit(code, a.h);
    for (let i = 0; i < 9; i++) A.ws.send(JSON.stringify({ t: "sync", c: i }));
    for (let i = 0; i < 40 && A.seen.filter((m) => m.t === "sync").length < 9; i++) await settle();
    expect([A.seen.filter((m) => m.t === "sync").length, A.last("err")]).toEqual([9, undefined]);
    for (let i = 0; i < 3; i++) await A.say({ t: "hit", b: 0, p: 5, h: 0, extra: 1 });
    expect([A.last("err").code, A.closed]).toEqual(["too_many_bad", 4408]);
  });
});

describe("a Boss raid", () => {
  const fight = async (size = 2, two = true) => {
    const a = await signIn(), b = await signIn(), code = await make(a, "raid", size), A = await sit(code, a.h, { pace: 50 }), Bs = two ? await sit(code, b.h, { pace: 50 }) : (null as any);
    if (two) await Bs.say({ t: "ready", on: true });
    await A.say({ t: "start" });
    const r = A.last("room"), from = r.at + ARRIVE_MS;
    return { a, b, code, A, Bs, r, from, strike: (n: number) => from + strikeAt(r.seed, r.order[0], n) };
  };
  it("starts everyone from one seed and one moment, and fills the empty seats", async () => {
    const f = await fight(3);
    expect(f.r.at - now()).toBeGreaterThan(LEAD_MS - 1500);
    expect([f.Bs.last("room").seed, f.Bs.last("room").at]).toEqual([f.r.seed, f.r.at]);
    expect(f.A.last("st").s.seats.map((x: number[]) => x[1])).toEqual([0, 0, 1]);
  });
  it("takes an honest hit, refuses one past a person's hands without a strike, and sends how things stand", async () => {
    const f = await fight(); await until(f.code, f.from + 1500);
    await f.A.say({ t: "hit", b: 0, p: 12, h: 0 });
    const st = f.Bs.last("st").s;
    expect(st.max - st.hp).toBeCloseTo(12, 0);
    const n = f.A.seen.length;
    await f.A.say({ t: "hit", b: 0, p: 90000, h: 0 }); await f.A.say({ t: "hit", b: 3, p: 1, h: 0 }); await f.A.say({ t: "heave", p: 0, h: 0, g: 1, k: 3, w: 1, ms: 1 });
    expect([f.A.last("st").s.hp, f.A.last("err"), f.A.seen.length - n]).toEqual([st.hp, undefined, 3]);
  });
  it("settles a strike by itself, against whoever was not safe", async () => {
    const f = await fight(); await until(f.code, f.strike(0) - 300);
    await f.A.say({ t: "safe", b: 0, n: 0, c: false });
    await until(f.code, f.strike(0) + 2100);
    expect(f.A.last("st").s.seats.map((x: number[]) => x[0])).toEqual([3, 2]);
  });
  it("plays the seat of a person who dropped, and gives it back when they return", async () => {
    const f = await fight(); await until(f.code, f.from + 500);
    f.Bs.ws.close(1001); await settle();
    expect([f.A.last("st").s.seats[1][1], f.A.last("room").seats[1].here]).toEqual([1, false]);
    await until(f.code, now() + 8000);
    const back = await sit(f.code, f.b.h, { seat: f.Bs.token });
    expect([back.n, back.last("room").state, back.last("room").seed, back.last("st").s.seats[1][1]]).toEqual([1, "play", f.r.seed, 0]);
    /* Another's token is not a way in. */
    const wrong = await sit(f.code, f.b.h, { seat: f.A.token });
    expect([wrong.n, wrong.last("err").code]).toEqual([-1, "bad_message"]);
  });
  it("lets a second window take the seat over, without a break in the round", async () => {
    const f = await fight(); await until(f.code, f.from + 500);
    const two = await sit(f.code, f.b.h, { seat: f.Bs.token });
    expect([f.Bs.last("err").code, two.n, two.last("st").s.seats[1][1]]).toEqual(["taken_over", 1, 0]);
    await f.Bs.say({ t: "leave" }).catch(() => {});
    expect(f.A.last("room").seats).toHaveLength(2);
  });
  it("lets a friend in during the round, in a seat the game was playing", async () => {
    const f = await fight(2, false); await until(f.code, f.from + 500);
    const late = await sit(f.code, f.b.h, { pace: 95 });
    expect(late.last("st").s.seats[1][1]).toBe(1);
    await late.say({ t: "ready", on: true });
    expect(late.last("st").s.seats[1][1]).toBe(0);
  });
  it("wakes from sleep where it was, and ends, and can be played again, and clears itself", async () => {
    const f = await fight(); await until(f.code, f.from + 1500);
    await f.A.say({ t: "hit", b: 0, p: 12, h: 0 });
    await until(f.code, f.strike(0) + 2100);
    const was = f.A.last("st").s;
    await sleep(f.code);
    await f.A.say({ t: "hit", b: 0, p: 3, h: 0 });
    const is = f.A.last("st").s;
    /* The same boss and strike, no heart lost for the time it slept, and
       told as news to pages that hold a later copy than its own. */
    expect([is.at, is.strike]).toEqual([was.at, was.strike]);
    is.seats.forEach((x: number[], n: number) => expect(x[0]).toBeGreaterThanOrEqual(was.seats[n][0]));
    expect(is.v).toBeGreaterThan(was.v);
    expect(is.hp).toBeLessThan(is.max);
    await until(f.code, now() + 60_000);
    expect([f.A.last("st").s.over, f.A.last("room").state, f.A.last("room").seats[0].ready]).toEqual(["lost", "finished", false]);
    await f.A.say({ t: "start" });
    expect([f.A.last("room").round, f.A.last("room").state]).toEqual([2, "play"]);
    /* One seat the game plays may carry it for minutes. */
    for (let i = 0; i < 40 && f.A.last("room").state === "play"; i++) await until(f.code, now() + 30_000);
    expect(f.A.last("room").state).toBe("finished");
    await until(f.code, now() + CLEAR_AFTER_MS + 1000);
    expect([f.A.last("err").code, (await call("GET", `/play/room/${f.code}`)).status]).toEqual(["closed", 404]);
    expect(await runInDurableObject(stub(f.code), (_: any, st: any) => st.storage.sql.exec("SELECT name FROM sqlite_master WHERE name IN ('kv','seat')").toArray().length)).toBe(0);
  });
  it("starts no round past the day's count, says so, and stays open", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a), A = await sit(code, a.h), Bs = await sit(code, b.h);
    await env.DB.prepare("INSERT INTO help_counts (day, who, kind, n) VALUES (?, 'all', 'play_round', 100000)").bind(new Date(now()).toISOString().slice(0, 10)).run();
    await A.say({ t: "start" });
    expect([A.last("err").code, A.last("room").state, A.closed, Bs.last("err")]).toEqual(["spent", "lobby", 0, undefined]);
    await env.DB.prepare("DELETE FROM help_counts").run();
    await A.say({ t: "start" });
    expect(A.last("room").state).toBe("play");
  });
  it("counts a long round again, and ends it with a word when the day has no more", async () => {
    const f = await fight(), rounds = () => env.DB.prepare("SELECT n FROM help_counts WHERE who = 'all' AND kind = 'play_round'").first<{ n: number }>();
    expect((await rounds())!.n).toBe(1);
    const long = () => runInDurableObject(stub(f.code), (r: any) => { r.paidTo = 1; });
    await long(); await f.A.say({ t: "hit", b: 0, p: 5, h: 0 });
    expect([(await rounds())!.n, f.A.closed]).toEqual([2, 0]);
    await env.DB.prepare("UPDATE help_counts SET n = 100000 WHERE kind = 'play_round'").run();
    await long(); await f.A.say({ t: "hit", b: 0, p: 5, h: 0 });
    expect([f.A.last("err").code, f.Bs.last("err").code, (await call("GET", `/play/room/${f.code}`)).status]).toEqual(["spent", "spent", 404]);
  });
  it("tells everyone and closes when it can no longer keep the round, on a message and on its alarm", async () => {
    for (const [by, says, code] of [["say", "Exceeded allowed rows written in Durable Objects free tier.", "spent"], ["alarm", "disk I/O error", "broke"]] as const) {
      const f = await fight(); await until(f.code, f.from + 500);
      await runInDurableObject(stub(f.code), (r: any) => { r.savedAt = 0; r.put = () => { throw new NotKept(says); }; });
      if (by === "say") await f.A.say({ t: "hit", b: 0, p: 5, h: 0 }); else await until(f.code, f.strike(0) + 2100);
      expect([f.A.last("err").code, f.Bs.last("err").code, f.A.closed]).toEqual([code, code, 4429]);
    }
  });
  it("rings once for a strike everyone was safe from", async () => {
    const f = await fight(); await until(f.code, f.from + 500);
    const due = () => runInDurableObject(stub(f.code), (r: any) => r.alarmAt);
    const first = await due();
    expect(Math.abs(first - f.strike(0))).toBeLessThan(5);
    await until(f.code, f.strike(0) - 800);
    await f.A.say({ t: "safe", b: 0, n: 0, c: false }); await f.Bs.say({ t: "safe", b: 0, n: 0, c: false });
    expect(await due()).toBe(first);
    await until(f.code, f.strike(0) + 50);
    expect([f.A.last("st").s.strike, f.A.last("st").s.seats.map((x: number[]) => x[0])]).toEqual([1, [3, 3]]);
  });
  it("closes when everyone has gone", async () => {
    const f = await fight(); await until(f.code, f.from + 500);
    f.A.ws.close(1001); f.Bs.ws.close(1001); await settle();
    await until(f.code, now() + RECONNECT_GRACE_MS + 12_000);
    expect((await call("GET", `/play/room/${f.code}`)).status).toBe(404);
  });
});

describe("a Tug of War", () => {
  it("moves the rope on the beat by what each side landed, and counts nothing after the grace", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a, "tug", 1), A = await sit(code, a.h), Bs = await sit(code, b.h);
    await Bs.say({ t: "ready", on: true }); await A.say({ t: "start" });
    const at = A.last("room").at, heave = (h: number, g: number) => ({ t: "heave", p: 0, h, g, k: 6, w: 500, ms: 1200 });
    for (let h = 0; h < 4; h++) {
      await until(code, at + (h + 0.6) * BEAT_MS);
      await A.say(heave(h, 2)); await Bs.say(heave(h, 1));
      await until(code, at + (h + 1) * BEAT_MS + 40);
      expect([A.last("st").s.heave, A.last("st").s.rope]).toEqual([h + 1, h < 3 ? 0 : 1]);
    }
    await until(code, at + 5 * BEAT_MS + 1000);
    await Bs.say(heave(4, 2));
    expect([Bs.last("st").s.heave, Bs.last("st").s.seats[1][2]]).toEqual([5, 1]);
    /* And a match left to itself comes to an end. */
    await until(code, now() + 400_000);
    expect(A.last("room").state).toBe("finished");
  });
});
