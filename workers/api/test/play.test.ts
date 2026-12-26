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
import { LEAD_MS, MARK, TABLES } from "../src/play/room.js";
import { keyLog, readLog, MAX_LOG_KEYS } from "../../../src/assets/js/together/keylog.js";
import { randomInvite } from "../../../src/assets/js/social/invites.js";
import { NotKept } from "../src/play/seats.js";
import { ROOMS_EACH } from "../src/play/limits.js";
import { NO_MORE, isClientMessage, isServerMessage } from "../../../src/assets/js/together/messages.js";
import { strikeAt } from "../../../src/assets/js/games/raid-rules.js";
import { ARRIVE_MS } from "../../../src/assets/js/games/boss-rules.js";
import { BEAT_MS } from "../../../src/assets/js/games/tug-rules.js";
import { awayAfter, AWAY_ALONE_MS, mayLose, cardsFor, fit, lightOf, mostLogs, ROOM_CARDS, REST_MS, READY_MS, LIGHT } from "../../../src/assets/js/games/fire-room-rules.js";
import { makeFireRoom, fireState, layOut, wordsFor, shares, together, inReach, readBy, sideOf, logsFor, LEVELS, SETTLE_MS, CLAIM_MS, WAKE_MS, HOME, ALIVE, FLARED, BURNED, AWAY_MS, mostLost, LEAD_MS as LEAD_FIRE } from "../../../src/assets/js/games/fire-room-rules.js";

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
    /* The made-up game of "the round's proof" is in no page's list; its room is held to a real game's form. */
    if (!isServerMessage(m.t === "room" && m.game === "taps" ? { ...m, game: "raid" } : m)) throw new Error("the room sent what the page would drop: " + e.data);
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
  it("tells each seat how the others look, in a message of its own before the room, and names nobody who shows nothing", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a, "raid", 3);
    expect((await call("PUT", "/me/body", a.h, { body: "b1:oak:kkkkk:moss:-:-:ready" })).status).toBeLessThan(300);
    const A = await sit(code, a.h), B = await sit(code, b.h);
    const g = (await call("POST", "/play/guest", {}, { code })).body;
    const G = await sit(code, {}, { g: g.token });
    for (const s of [A, B, G]) {
      const look = s.last("look"), kinds = s.seen.map((m: any) => m.t);
      /* One row, for the one who has a body: the plain person and the guest are not named. */
      expect(look.list.map((r: any) => [r.handle, r.body])).toEqual([[a.u.handle, "b1:oak:kkkkk:moss:-:-:ready"]]);
      expect(kinds.lastIndexOf("look")).toBeLessThan(kinds.lastIndexOf("room"));
      /* The seat's row is what it was: a page from before the message reads the room as it did. */
      expect(Object.keys(s.last("room").seats[0]).sort()).toEqual(["away", "guest", "handle", "here", "n", "pace", "pic", "rank", "ready"]);
    }
    /* A room nobody has a look in sends none. */
    const c = await signIn(), other = await make(c), C = await sit(other, c.h);
    expect(C.last("look")).toBeUndefined();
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

/* Keep the Fire, one fire side by side (plans/games-together.md, F1): the
   rules by themselves, with the clock in hand, and then in the room. */
describe("Keep the Fire, one fire side by side", () => {
  const two = (seed = 7, paces = [40, 40], game = [false, false]) => makeFireRoom({ seed, start: 0, seats: paces.map((pace, i) => ({ pace, game: game[i] })), keysPerSec: 25 });
  /* The first creature of the first wave on a seat's side, and that wave's start. */
  const firstOf = (r: any, seat: number) => r.night.list.find((c: any) => c.seat === seat);
  it("lays the same night out from one seed, each side in its own part of the wood and sized to its own pace", () => {
    const a = layOut(11, [25, 90]), b = layOut(11, [25, 90]);
    expect(a).toEqual(b);
    expect(layOut(12, [25, 90]).list).not.toEqual(a.list);
    const mine = (seat: number) => a.list.filter((c: any) => c.seat === seat);
    /* The quicker side is sent more, in about the measure of its pace beside what each is asked for. */
    expect(mine(1).length).toBeGreaterThan(mine(0).length * 2);
    for (const c of a.list) {
      const side = sideOf(c.seat, 2), turn = (((c.at - side.from) % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
      expect(turn).toBeLessThan(side.span);
      expect(c.born).toBeLessThan(c.ring); expect(c.ring).toBeLessThan(c.home);
    }
    expect(a.waves.length).toBe(LEVELS.length);
    expect(a.waves[0]!.lo).toBe(0); expect(a.waves.at(-1)!.hi).toBe(a.list.length);
  });
  it("gives every creature a word, and no two that one person could have at once the same first letter, nor the flare's", () => {
    /* A made-up list with several words for each first letter and length, as the common words have. */
    const words = [..."abcdefghijklmnopqrstuvwxyz"].flatMap((l) => [..."aeiou"].flatMap((v) => Array.from({ length: 9 }, (_, k) => l + v.repeat(k + 1))));
    const clashes = (seed: number, paces: number[]) => {
      const night = layOut(seed, paces), texts = wordsFor(seed, night, words);
      expect(texts.length).toBe(night.list.length);
      let clash = 0;
      night.list.forEach((c: any, i: number) => {
        expect(texts[i]!.length).toBeGreaterThanOrEqual(c.min); expect(texts[i]!.length).toBeLessThanOrEqual(c.max);
        expect(texts[i]![0]).not.toBe("f");
        for (const o of night.list) if (o.i < c.i && shares(o, c) && texts[o.i]![0] === texts[i]![0]) clash++;
      });
      return clash / night.list.length;
    };
    expect(clashes(5, [40, 70])).toBe(0);
    expect(clashes(8, [15, 130])).toBe(0);
    /* With three or four, more pass through the light in one creature's time than there are letters, so
       some begin alike; a key then takes the seat's own first, and the nearer the fire (together/fire.js).
       Every creature still has a word of its kind's length that is not the flare's. */
    expect(clashes(7, [110, 110, 110, 110])).toBeGreaterThan(0);
    expect(wordsFor(5, layOut(5, [40, 70]), words)).toEqual(wordsFor(5, layOut(5, [40, 70]), words));
  });
  it("with four quick seats, puts no word in the wood twice at once, and none that begins another the same hand could be sent to", () => {
    /* A list in which every word begins a longer one ("ba", "baa", "baaa"), which is the hard case. */
    const words = [..."abcdefghijklmnopqrstuvwxyz"].flatMap((l) => [..."aeiou"].flatMap((v) => Array.from({ length: 9 }, (_, k) => l + v.repeat(k + 1))));
    for (const [seed, paces] of [[7, [60, 80, 100, 120]], [8, [130, 130, 130, 130]], [9, [25, 40, 110]]] as [number, number[]][]) {
      const night = layOut(seed, paces), texts = wordsFor(seed, night, words);
      let twice = 0, begins = 0;
      night.list.forEach((c: any) => {
        for (const o of night.list) {
          if (o.i >= c.i) break;
          if (together(o, c) && texts[o.i] === texts[c.i]) twice++;
          if (shares(o, c) && texts[o.i] !== texts[c.i] && (texts[o.i]!.startsWith(texts[c.i]!) || texts[c.i]!.startsWith(texts[o.i]!))) begins++;
        }
      });
      expect([twice, begins], paces.join()).toEqual([0, 0]);
    }
  });
  it("makes another side's creature anyone's at the ring and a little before it, by one measure for the room and the page", () => {
    const r = two(), theirs = firstOf(r, 1), from = r.s.from;
    let at = theirs.born;
    while (!inReach(theirs, at)) at += 10;
    expect(at).toBeLessThan(theirs.ring);
    expect(r.word(0, { i: theirs.i }, from + at - 20)).toBe(false);
    expect(r.word(0, { i: theirs.i }, from + at)).toBe(true);
  });
  it("takes a word on a seat's own side, and another side's only once it is in the light, where it counts as one for others", () => {
    const r = two(), mine = firstOf(r, 0), theirs = firstOf(r, 1), from = r.s.from;
    expect(r.word(0, { i: mine.i }, from + mine.born - 2000)).toBe(false);          // not yet out of the dark
    expect(r.word(0, { i: theirs.i }, from + theirs.born + 400)).toBe(false);        // on another side, among the trees
    expect(r.word(0, { i: mine.i }, from + mine.born + 600)).toBe(true);
    expect(r.word(0, { i: mine.i }, from + mine.born + 2600)).toBe(false);           // gone already
    expect(r.word(0, { i: theirs.i }, from + theirs.ring + 100)).toBe(true);         // in the light it is anyone's
    expect(fireState(r).seats.map((x: any) => x.slice(0, 4))).toEqual([[0, 2, 1, 0], [0, 0, 0, 0]]);
    expect(readBy(fireState(r).by).filter((x: number) => x === 0).length).toBe(2);
  });
  it("keeps a word begun for the seat that began it, for a moment, and refuses a word hands could not have typed", () => {
    const r = two(), theirs = firstOf(r, 1), t = r.s.from + theirs.ring + 100;
    expect(r.mine(0, { i: theirs.i }, t)).toBe(true);
    expect(fireState(r).held).toEqual([[theirs.i, 0, t + CLAIM_MS]]);
    expect(r.word(1, { i: theirs.i }, t + 500)).toBe(false);
    expect(r.mine(1, { i: theirs.i }, t + 500)).toBe(false);
    expect(r.word(1, { i: theirs.i }, t + CLAIM_MS + 1)).toBe(true);
    /* Two words from one seat, closer together than the second's letters allow. */
    const q = two(9), a = q.night.list.filter((c: any) => c.seat === 0), at = q.s.from + a[1].born + 400;
    expect(q.word(0, { i: a[0].i }, at)).toBe(true);
    expect(q.word(0, { i: a[1].i }, at + 20)).toBe(false);
    expect(q.word(0, { i: a[1].i }, at + 400)).toBe(true);
  });
  it("loses a log to a creature that reaches the fire, two to a boar, and is out with none", () => {
    const r = two(), first = r.night.list[0], logs = logsFor(2);
    expect(r.s.logs).toBe(logs);
    r.to(r.s.from + first.home + SETTLE_MS - 1);
    expect(r.s.logs).toBe(logs);
    r.to(r.s.from + first.home + SETTLE_MS);
    expect([r.s.logs, r.s.by[first.i], r.s.seats[first.seat].lost]).toEqual([logs - first.takes, HOME, first.takes]);
    expect(layOut(3, [70, 70]).list.some((c: any) => c.kind === "boar" && c.takes === 2)).toBe(true);
    /* Two people who are there and scatter nothing: each side costs its half, and the fire is out. */
    for (let t = r.s.now; !r.s.over && t < 1e6; t += 5000) { for (const x of r.s.seats) x.last = t; r.to(t); }
    expect([r.s.over, r.s.logs, r.s.seats.map((x: any) => x.lost <= mostLost(2))]).toEqual(["out", 0, [true, true]]);
    r.to(1e7);
    expect(r.wake()).toBeNull();
    expect(r.word(0, { i: 3 }, 1e7 + 1)).toBe(false);
  });
  it("lets no one side cost more than half the logs, so the fire is never out by one side's fault alone", () => {
    /* A person who never types, beside a seat the game plays. */
    const r = two(15, [40, 40], [false, true]);
    r.to(1e7);
    expect(mostLost(2)).toBe(Math.ceil(logsFor(2) / 2));
    expect([r.s.over, r.s.seats[0].lost <= mostLost(2), r.s.logs >= logsFor(2) - mostLost(2)]).toEqual(["dawn", true, true]);
    /* A person alone beside a seat the game plays has the whole stack to lose: the game's side costs nothing,
       so with half the logs safe the fire could never go out. One who is there and scatters nothing loses the night. */
    const q = two(15, [40, 40], [false, true]);
    for (let t = 0; !q.s.over && t < 1e6; t += 5000) { q.s.seats[0].last = t; q.to(t); }
    expect([q.s.over, q.s.seats[0].lost]).toEqual(["out", logsFor(2)]);
    expect([mayLose(2, 1), mayLose(2, 2), mayLose(4, 1), mayLose(4, 3)]).toEqual([logsFor(2), mostLost(2), logsFor(4), mostLost(4)]);
    expect(r.s.by.filter((x: number) => x === BURNED).length).toBeGreaterThan(0);
    expect(readBy(fireState(r).by).every((x: number) => x !== ALIVE)).toBe(true);
    for (const n of [2, 3, 4]) expect(mostLost(n)).toBeLessThan(logsFor(n));
  });
  it("counts a person as away after twenty seconds with nothing begun or done and a word of theirs in the light: nothing more is lost to their side, nothing new starts from it, and a word typed brings them back", () => {
    const r = two(15, [40, 40]), from = r.s.from, mine = r.night.list.filter((c: any) => c.seat === 0 && c.wave === 0);
    r.to(from + AWAY_MS - 1500 - 1);
    expect(r.s.seats[0].away).toBe(0);
    r.to(from + 60_000);
    const since = r.s.seats[0].away, lost = r.s.seats[0].lost;
    expect(since).toBeGreaterThanOrEqual(r.s.seats[0].last + AWAY_MS);
    expect(fireState(r).seats[0][6]).toBe(Math.round(since));
    /* What would have started after that did not, and is neither lost nor anyone's. */
    const late = mine.filter((c: any) => from + c.born >= since && from + c.born < from + 60_000);
    expect(late.length).toBeGreaterThan(0);
    expect(late.every((c: any) => r.s.by[c.i] === BURNED)).toBe(true);
    /* Through the rest of the night their side costs nothing more, and the fire sees dawn. */
    const q = two(15, [40, 40]); q.to(1e7);
    expect([q.s.over, q.s.seats[0].lost]).toEqual(["dawn", lost]);
    /* A person alone beside the game's seat has the whole stack to lose and nobody waiting on them, so they
       count as away sooner, by their pace: one who leaves the desk comes back to a fire still burning. */
    const lone = two(15, [40, 40], [false, true]); lone.to(1e7);
    expect([awayAfter(40, true), awayAfter(15, true), awayAfter(15, false), awayAfter(40, false)]).toEqual([AWAY_ALONE_MS, 14400, AWAY_MS, AWAY_MS]);
    expect(lone.s.seats[0].away).toBeLessThan(since);
    expect([lone.s.over, lone.s.seats[0].lost]).toEqual(["dawn", 0]);
    /* A word begun brings them back: the next of theirs starts as it would have. Beside a person who is
       there and lets theirs walk into the light, the one who was away begins one of those. */
    const b = two(15, [40, 40]);
    const awake = (t: number) => { b.s.seats[1].last = t; b.to(t); };
    for (let t = 0; t <= 30_000; t += 1000) awake(t);
    expect(b.s.seats[0].away).toBeGreaterThan(0);
    const lit = b.night.list.find((c: any) => c.seat === 1 && b.s.by[c.i] === ALIVE && inReach(c, 30_000 - b.s.from) && b.s.from + c.home > 30_500);
    expect(lit).toBeTruthy();
    expect(b.mine(0, { i: lit.i }, 30_100)).toBe(true);
    expect(b.s.seats[0].away).toBe(0);
    const next = b.night.list.find((c: any) => c.seat === 0 && c.wave === b.s.wave && b.s.from + c.born > 30_200);
    awake(b.s.from + next.born + 300);
    expect(b.s.by[next.i]).toBe(ALIVE);
    /* A seat the game plays is never away. */
    expect(lone.s.seats[1].away).toBe(0);
  });
  /* Both seats type every creature of the wave under way as soon as hands could, so the wave costs nothing. Returns the moment it ended. */
  const clearWave = (r: any, by = [0, 1]) => {
    const w = r.s.wave;
    for (let t = Math.max(r.s.now, r.s.from); t < r.s.from + 200_000; t += 100) {
      r.to(t);
      if (r.s.wave !== w || r.s.over) return r.s.rest ? r.s.rest.at : t;
      const span = r.night.waves[w];
      for (let i = span.lo; i < span.hi; i++) {
        const c = r.night.list[i];
        if (r.s.by[i] === ALIVE && by.includes(c.seat) && t - r.s.from > c.born + 300) r.word(c.seat, { i }, t);
        if (r.s.wave !== w) return r.s.rest.at;
      }
    }
    throw new Error("the wave did not end");
  };
  it("offers the same three cards between waves: a card for the fire to the first who finishes it, for all; one card each; and the wave does not wait once each has one", () => {
    const r = two(21, [60, 60]), at = clearWave(r), st = (fireState(r) as any).rest;
    expect(r.s.from - at).toBe(REST_MS);
    expect(st.cards).toEqual(cardsFor(21, 1, { has: {}, logs: r.s.logs, seats: 2, embers: [0, 0] } as any));
    expect(st.cards.length).toBe(3);
    expect(new Set(st.cards.map((c: string) => c[0])).size).toBe(3);
    expect([st.by, st.took, st.begun]).toEqual([[-1, -1, -1], [-1, -1], []]);
    const f = st.cards.findIndex((c: string) => ROOM_CARDS[c as keyof typeof ROOM_CARDS].fire), g = st.cards.findIndex((_c: string, i: number) => i !== f), name = st.cards[f];
    const was = { logs: r.s.logs, flares: r.s.flares, light: lightOf(r.s.has), home: r.night.list[r.night.waves[1]!.lo]!.home };
    /* Begun by the second seat: the others see who is at it, and nothing is held by it. */
    expect(r.pick(1, { c: f }, at + 400)).toBe(true);
    expect((fireState(r) as any).rest.begun).toEqual([[f, 1]]);
    /* Sooner after the rest began than hands could type it: refused. */
    expect(r.card(0, { c: f }, at + 50)).toBe(false);
    /* Both finish it; the room hears seat 0 first. */
    expect(r.card(0, { c: f }, at + 1500)).toBe(true);
    expect(r.card(1, { c: f }, at + 1501)).toBe(false);
    const now = (fireState(r) as any).rest;
    expect([now.by[f], now.took, now.begun]).toEqual([0, [f, -1], []]);
    if (name === "kindle") expect(r.s.logs).toBe(Math.min(mostLogs(2), was.logs + 1));
    if (name === "flare") expect(r.s.flares).toBe(was.flares + 1);
    if (name === "wider") expect(lightOf(r.s.has)).toBeGreaterThan(was.light);
    if (name === "steady") expect(r.night.list[r.night.waves[1]!.lo]!.home).toBeGreaterThan(was.home);
    /* One card each: the taker may take no other. The wave still waits for the second seat. */
    expect(r.card(0, { c: g }, at + 1600)).toBe(false);
    expect(r.s.from - at).toBe(REST_MS);
    /* The second seat is not shut out: it takes another, and the wave begins soon after. */
    expect(r.card(1, { c: g }, at + 2500)).toBe(true);
    expect(r.s.from).toBe(at + 2500 + READY_MS);
    expect((fireState(r) as any).rest.took).toEqual([f, g]);
    /* Once the wave is under way the rest is over, and no card is taken. */
    r.to(r.s.from + 10);
    expect((fireState(r) as any).rest).toBeUndefined();
    expect(r.card(1, { c: 0 }, r.s.from + 20)).toBe(false);
    /* Kept and taken up again, the room is where it was: the same cards held, the same moments. */
    const again = makeFireRoom({ seed: 21, start: 0, seats: [{ pace: 60, game: false }, { pace: 60, game: false }], keysPerSec: 25, saved: r.save() } as any);
    expect(fireState(again)).toEqual(fireState(r));
    expect(again.night.list.filter((c: any) => c.wave === 1).map((c: any) => [c.ring, c.home])).toEqual(r.night.list.filter((c: any) => c.wave === 1).map((c: any) => [c.ring, c.home]));
  });
  it("a seat the game plays takes no card, and a person alone beside it need not wait for it", () => {
    const r = two(21, [60, 60], [false, true]), at = clearWave(r, [0]);
    expect(r.card(1, { c: 0 }, at + 1500)).toBe(false);
    expect(r.card(0, { c: 0 }, at + 1500)).toBe(true);
    expect(r.s.from).toBe(at + 1500 + READY_MS);
  });
  it("what the cards give: a wider ring entered sooner, a slower step in the light, a log back only to a stack that has lost one, and a second spark from ember", () => {
    const night = layOut(5, [50, 50]), first = night.list.filter((c: any) => c.wave === 0).map((c: any) => [c.ring, c.home]);
    fit(night, 0, { wider: 1 });
    for (const [i, c] of night.list.filter((c: any) => c.wave === 0).entries()) { expect(c.ring).toBeLessThan(first[i]![0]); expect(c.light).toBeCloseTo(LIGHT + 0.05); expect(c.home - c.ring).toBeGreaterThan(first[i]![1] - first[i]![0]); }
    const wide = night.list.filter((c: any) => c.wave === 0).map((c: any) => [c.ring, c.home]);
    fit(night, 0, { wider: 1, steady: 2 });
    for (const [i, c] of night.list.filter((c: any) => c.wave === 0).entries()) { expect(c.ring).toBe(wide[i]![0]); expect(c.home).toBeGreaterThan(wide[i]![1]!); }
    /* Fitting again is fitting once, and with nothing held a wave is as it was laid out. */
    fit(night, 0, { wider: 1 }); expect(night.list.filter((c: any) => c.wave === 0).map((c: any) => [c.ring, c.home])).toEqual(wide);
    fit(night, 0, {}); expect(night.list.filter((c: any) => c.wave === 0).map((c: any) => [c.ring, c.home])).toEqual(first);
    /* Kindle is not offered to a stack that could not take both logs, and the hands' card only while someone can still take it. */
    expect(cardsFor(3, 1, { has: {}, logs: mostLogs(2), seats: 2, embers: [0, 0] } as any)).not.toContain("kindle");
    expect(cardsFor(3, 1, { has: { flare: 2, wider: 3 }, logs: mostLogs(2), seats: 2, embers: [1, 1] } as any)).toEqual(["steady"]);
    const r = two(21, [60, 60]);
    clearWave(r); r.to(r.s.from + 1);
    clearWave(r);
    /* Ember: with it held, every twenty-fourth word of that seat scatters one more of its own side that is out. */
    r.to(r.s.from + 1);
    const x = r.s.seats[0]; x.ember = 1; x.words = 23;
    const span = r.night.waves[r.s.wave]!, mine = r.night.list.slice(span.lo, span.hi).filter((c: any) => c.seat === 0), t = r.s.from + mine[1].born + 400, got = x.got;
    expect(r.word(0, { i: mine[0].i }, t)).toBe(true);
    expect([x.got - got, r.s.by[mine[0].i], r.s.by[mine[1].i]]).toEqual([2, 0, 0]);
    expect(r.word(0, { i: mine[2].i }, r.s.from + mine[2].born + 2000)).toBe(true);
    expect(x.got - got).toBe(3);
  });
  it("clears the light with the one flare, for everyone, and only once", () => {
    const r = two(), from = r.s.from, lit = (t: number) => r.night.list.filter((c: any) => c.wave === 0 && r.s.by[c.i] === ALIVE && t - from >= c.ring && t - from <= c.home + SETTLE_MS);
    const t = from + r.night.list[2].ring + 50, n = lit(t).length;
    expect(n).toBeGreaterThan(0);
    expect(r.flare(1, {}, t)).toBe(true);
    expect([lit(t).length, r.s.flares, r.s.by.filter((x: number) => x === FLARED).length]).toEqual([0, 0, n]);
    expect(r.flare(0, {}, t + 3000)).toBe(false);
  });
  it("the game keeps its own seats without losing a log, helps a person now and then, and sees dawn; a wave that cost nothing mends a log", () => {
    const all = two(21, [40, 40], [true, true]);
    all.to(1e7);
    expect([all.s.over, all.s.logs, all.s.seats.map((x: any) => x.lost)]).toEqual(["dawn", logsFor(2), [0, 0]]);
    expect(all.s.wave).toBe(LEVELS.length - 1);
    /* A person who never types beside the game: the game takes some of theirs in the light, and no more. */
    const one = two(21, [40, 40], [false, true]);
    one.to(1e7);
    expect(one.s.seats[1].helped).toBeGreaterThan(0);
    expect(one.s.over).toBe("dawn");
    /* Mending: a log lost in the first wave comes back after a second wave that costs none. */
    const r = two(33, [40, 40], [true, true]);
    r.s.logs = logsFor(2) - 1;
    r.to(1e7);
    expect(r.s.logs).toBe(logsFor(2));
  });
  it("starts a wave when the one before it has ended, and wakes on an even beat that a word does not move", () => {
    const r = two(4, [40, 40], [true, false]), w0 = r.night.waves[0]!, from = r.s.from;
    const wake = r.wake();
    /* Seat 1 types every one of its own as it comes; the game does the rest. */
    let last = 0;
    for (const c of r.night.list.slice(w0.lo, w0.hi)) if (c.seat === 1) { last = Math.max(last, from + c.born + 900); expect(r.word(1, { i: c.i }, Math.max(last, from + c.born + 900))).toBe(true); last += 900; }
    expect(r.wake()! % WAKE_MS).toBe(wake! % WAKE_MS);
    r.to(last + 60_000);
    expect(r.s.wave).toBeGreaterThanOrEqual(1);
    /* The next wave began a rest after the last creature of the first was gone, not at a set time. */
    const second = two(4, [40, 40], [true, true]); second.to(1e7);
    expect(r.s.from).not.toBe(second.s.from);
  });
  it("a person who leaves is played from that moment, and one who comes back takes the side again", () => {
    const r = two(), mine = r.night.list.filter((c: any) => c.seat === 0), from = r.s.from;
    r.give(0, true, from + mine[0].born + 100);
    expect(r.word(0, { i: mine[0].i }, from + mine[0].born + 300)).toBe(false);     // the game's now
    r.to(from + mine[0].home);
    expect(r.s.by[mine[0].i]).toBe(0);                                                // and the game scattered it
    r.give(0, false, from + mine[0].home + 10);
    const next = mine.find((c: any) => r.s.by[c.i] === ALIVE && from + c.born > r.s.now);
    expect(r.word(0, { i: next.i }, from + next.born + 700)).toBe(true);
  });
  it("in the room: a night counts as two rounds, a word is taken by its message, and everyone is told the same", async () => {
    const a = await signIn(), b = await signIn(), code = await make(a, "fire", 2);
    const A = await sit(code, a.h, { pace: 40 }), B = await sit(code, b.h, { pace: 70 });
    await B.say({ t: "ready", on: true });
    await A.say({ t: "start" });
    expect((await env.DB.prepare("SELECT n FROM help_counts WHERE who = 'all' AND kind = 'play_round'").first<{ n: number }>())!.n).toBe(2);
    const room = A.last("room"), night = layOut(room.seed, [40, 70]), first = night.list.find((c: any) => c.seat === 1)!;
    await until(code, room.at + LEAD_FIRE + first.born + 700);
    await B.say({ t: "word", i: first.i });
    const st = A.last("st").s;
    expect(st.seats.map((x: any) => [x[0], x[1], x[5]])).toEqual([[0, 0, 40], [0, 1, 70]]);
    expect(readBy(st.by)[first.i]).toBe(1);
    expect(B.last("st").s).toEqual(st);
    /* A word for another game's room is not this room's. */
    await A.say({ t: "heave", p: 0, h: 0, g: 1, k: 4, w: 100, ms: 900 });
    expect(A.closed).toBe(0);
    expect(A.last("st").s.seats[0][1]).toBe(0);
  });
});

/* The round's proof (plans/games-together.md, T1), with a small made-up
   game as its first user, since Boss raid and Tug of War have none. In
   "taps" a seat sends each letter it types; a round is five seconds; a
   seat's part is how many letters it sent and the sum of their codes;
   and one seat's letters change nothing for another, so its round is the
   seed alone. A "!" is no letter of the game, and a log that holds one
   does not play. */
const TAPS_MS = 5000;
const taps = {
  order: () => [],
  make({ seed, start, seats, saved }: any) {
    const s: any = saved ?? { version: 0, over: "", seed, seats: seats.map((x: any) => ({ game: !!x.game, person: !x.game, n: 0, sum: 0 })) };
    return {
      s, to(t: number) { if (!s.over && t >= start + TAPS_MS) { s.over = "done"; s.version++; } },
      wake: () => (s.over ? null : start + TAPS_MS), soon: () => null, woke() { s.version += 1000; }, save: () => structuredClone(s),
      give(n: number, game: boolean) { const x = s.seats[n]; if (!x) return; x.game = game; if (!game) x.person = true; s.version++; },
      round: () => ({ seed: s.seed }),
    };
  },
  state: (r: any) => ({ v: r.s.version, over: r.s.over, seats: r.s.seats.map((x: any) => [x.n]) }),
  act(r: any, n: number, m: any, t: number) {
    r.to(t);
    const x = r.s.seats[n];
    if (m.t !== "tap" || !x || x.game || r.s.over) return false;
    x.n++; x.sum += m.k; r.s.version++;
    return { k: m.k };
  },
  proof: {
    part: (r: any, n: number) => (r.s.seats[n].person ? { n: r.s.seats[n].n, sum: r.s.seats[n].sum } : null),
    replay(round: any, _n: number, log: [number, string][]) {
      if (typeof round.seed !== "number" || log.some(([t, ch]) => ch === "!" || t > TAPS_MS)) return null;
      return { n: log.length, sum: log.reduce((a, [, ch]) => a + ch.codePointAt(0)!, 0) };
    },
  },
};
describe("the round's proof", () => {
  beforeEach(() => { TABLES.acts.taps = taps as any; TABLES.games.taps = { sizes: [2], seats: (size) => size, side: () => 0 }; TABLES.plays.tap = "taps"; });
  afterEach(() => { delete TABLES.acts.taps; delete TABLES.games.taps; delete TABLES.plays.tap; });
  /* Two people seated in a room of the made-up game, and the round begun. */
  async function begun(people = 2) {
    const a = await signIn(), b = await signIn(), code = randomInvite();
    await stub(code).open({ code, game: "taps", size: 2, maker: "u:" + a.u.id });
    const A = await sit(code, a.h), B = people > 1 ? await sit(code, b.h) : null;
    if (B) await B.say({ t: "ready", on: true });
    await A.say({ t: "start" });
    const at = A.last("room").at;
    await until(code, at + 10);
    return { code, A, B: B as Sock, at, round: A.last("room").round as number };
  }
  /* A seat types `text`, a key each 100 ms, through the room's own door for a message. */
  async function type(code: string, n: number, text: string, at: number) {
    const log = keyLog();
    let k = 0;
    for (const ch of text) {
      t = at + 100 * ++k - real();
      await runInDurableObject(stub(code), (r: any) => r.on({ send() {} }, { n }, { t: "tap", k: ch.codePointAt(0) }));
      log.key(100 * k, ch);
    }
    await settle();
    return log.text();
  }
  const prove = (code: string, seat: string, round: number, keys: string) => call("POST", `/play/room/${code}/proof`, {}, { seat, round, keys });

  it("a log is read back as it was kept, and what is not a log is refused", () => {
    const log = keyLog();
    for (const [at, ch] of [[48, "a"], [123, "B"], [123, "\b"], [90, "."], [2000, "\n"], [2001, "é"], [2500, "\u{1F600}"]] as [number, string][]) log.key(at, ch);
    /* A key that would go back in time stands at the last. */
    expect(readLog(log.text())).toEqual([[48, "a"], [123, "B"], [123, "\b"], [123, "."], [2000, "\n"], [2001, "é"], [2500, "\u{1F600}"]]);
    expect(log.text().startsWith("1c.a23.B0.\b0..")).toBe(true);
    expect(readLog("")).toEqual([]);
    for (const bad of ["a", "1c", ".a", "1C.a", "1c.a.", "-1.a", "zzzzzzzz.a", 5, null]) expect(readLog(bad as any), String(bad)).toBeNull();
    expect(readLog("1.a".repeat(MAX_LOG_KEYS))!.length).toBe(MAX_LOG_KEYS);
    expect(readLog("1.a".repeat(MAX_LOG_KEYS + 1))).toBeNull();
    expect(readLog("1.a".repeat(11), 10)).toBeNull();
  });

  it("tells every seat what one did, its own too, at the room's time", async () => {
    const { code, A, B, at } = await begun();
    await type(code, 0, "ab", at);
    for (const s of [A, B]) expect(s.seen.filter((m: any) => m.t === "did").map((m: any) => [m.n, Math.floor((m.at - at) / 100) * 100, m.d])).toEqual([[0, 100, { k: 97 }], [0, 200, { k: 98 }]]);
  });

  it("marks a seat as typed by a person when its keys play to what the room took, once, and tells everyone", async () => {
    const { code, A, B, at, round } = await begun();
    const mine = await type(code, 0, "steady", at), theirs = await type(code, 1, "hands", at);
    /* Before the end there is nothing to prove. */
    expect((await prove(code, A.token, round, mine)).status).toBe(404);
    await until(code, at + TAPS_MS + 10);
    expect(A.last("room").state).toBe("finished");
    expect(B.last("marks")).toEqual({ t: "marks", r: round, m: [MARK.none, MARK.none] });
    expect((await prove(code, A.token, round, mine)).body).toEqual({ mark: MARK.person });
    await settle();
    expect(B.last("marks").m).toEqual([MARK.person, MARK.none]);
    /* The other seat sends keys that are not what it typed: the game's, and earning nothing. */
    expect((await prove(code, B.token, round, theirs.replace(".s", ".z"))).body).toEqual({ mark: MARK.unproved });
    /* Once a seat a round: a second log, the right one now, changes nothing. */
    expect((await prove(code, B.token, round, theirs)).body).toEqual({ mark: MARK.unproved });
    await settle();
    expect(A.last("marks").m).toEqual([MARK.person, MARK.unproved]);
  });

  it("names a seat the game played, and refuses a wrong token, a wrong round, and what is not a log", async () => {
    const { code, A, at, round } = await begun(1);
    const mine = await type(code, 0, "one", at);
    await until(code, at + TAPS_MS + 10);
    expect(A.last("marks").m).toEqual([MARK.none, MARK.game]);
    expect((await prove(code, "x".repeat(32), round, mine)).status).toBe(404);
    expect((await prove(code, A.token, round + 1, mine)).status).toBe(404);
    expect((await call("POST", `/play/room/${code}/proof`, {}, { seat: A.token, round, keys: mine, more: 1 })).status).toBe(400);
    expect((await call("POST", `/play/room/${code}/proof`, {}, { seat: A.token, round, keys: 5 })).status).toBe(400);
    expect((await call("POST", `/play/room/${code}/proof`, {}, { seat: A.token, round, keys: "1.a".repeat(30_000) })).status).toBeGreaterThanOrEqual(400);
    /* A log the game's rules refuse, and one that is no log at all, did not play. */
    expect((await prove(code, A.token, round, "2s.!")).body).toEqual({ mark: MARK.unproved });
  });

  it("gives the marks to a person who comes back after the end, and clears them for the next round", async () => {
    const { code, A, at, round } = await begun();
    const mine = await type(code, 0, "back", at);
    await until(code, at + TAPS_MS + 10);
    await prove(code, A.token, round, mine);
    const a2 = await sit(code, {}, { seat: A.token, hello: false });
    void a2;
    await runInDurableObject(stub(code), (r: any) => r.tellMarks());
    await settle();
    expect(A.last("marks").m).toEqual([MARK.person, MARK.none]);
    await A.say({ t: "start" });
    expect(await runInDurableObject(stub(code), (r: any) => r.read("marks"))).toBeNull();
  });

  it("proves nothing of a round it did not hold whole, and nothing of a game with no proof", async () => {
    const { code, A, at, round } = await begun();
    const mine = await type(code, 0, "lost", at);
    await sleep(code);
    await until(code, at + TAPS_MS + 10);
    expect(A.last("room").state).toBe("finished");
    expect(A.last("marks")).toBeUndefined();
    expect((await prove(code, A.token, round, mine)).status).toBe(404);
    /* Boss raid: no marks at its end, and nothing to post to. */
    const a = await signIn(), raid = await make(a), R = await sit(raid, a.h);
    await R.say({ t: "start" });
    await runInDurableObject(stub(raid), async (r: any) => { const rules = r.rules(); rules.s.over = "lost"; await r.finish(rules); });
    await settle();
    expect(R.last("room").state).toBe("finished");
    expect(R.last("marks")).toBeUndefined();
    expect((await prove(raid, R.token, R.last("room").round, "1.a")).status).toBe(404);
  });
});
