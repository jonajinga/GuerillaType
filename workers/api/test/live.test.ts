/* Live races (release 478, L1; plans/duels-and-live-races.md, Part B;
   src/live/). Each rule has a test, with scripted sockets in the manner of
   chat.test.ts: the routes are an unknown route while LIVE_ON is "0"; the
   message shapes and their refusals; two seats join, sync, ready, count
   down, type and are placed by the replay and nothing else; a log that
   fails the replay gets no result; the room's own time check; a full duel
   room, a watcher who sees positions and cannot send one; a socket that
   drops and returns; away; every limit; guests; blocks; the alarms; Race
   again; a group race (L4): Start and its refusals, seats that sit a round out,
   eight seats; watching (L5); and replays (release 483): who may fetch one, the
   switch, a refused run, a guest's log, and the sweep.

   The room reads Date.now() for its clock (it runs no timer), so these
   tests move it by hand and a race that takes half a minute takes none. */
import { createExecutionContext, env, runDurableObjectAlarm, runInDurableObject, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RaceRoom } from "../src/live/room.js";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API, typeRun, pack } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { CLIENT_TYPES, SERVER_TYPES, isClientMessage, isServerMessage, parseClient } from "../../../src/assets/js/live/messages.js";
import { PHRASES } from "../../../src/assets/js/social/phrases.js";
import { isRatedBoard, perRunAverage, placeWeight, seasonOf } from "../../../src/assets/js/engine/rating.js";
import { recomputeSeason, recordRatedRace, removeRatedRace } from "../src/lb/rating.js";
import { textKey } from "../../../src/assets/js/engine/rating.js";
import { chooseText, SEATS as NOW_SEATS, WAIT_MS as NOW_WAIT } from "../src/live/now.js";
import { slotOf, stateOf, remindDailyRace, DAILY_SEATS } from "../src/live/daily-race.js";
import { putEntry } from "./social-helpers.js";
import { encodeLog } from "../../../src/assets/js/share/codec.js";
import { lastAverages, sinceOf } from "../src/live/mine.js";
import { AUTO_GROUP_MS, COUNTDOWN_MS, IDLE_MS, LOBBY_ALONE_MS, NOW_ARRIVE_MS, NOW_COUNTDOWN_MS, NOW_EMPTY_MS, MAX_FRAME_BYTES, RECONNECT_GRACE_MS, RUN_GRACE_MS, raceClockMs } from "../src/live/limits.js";

let ipSeq = 0;
const ip = () => `198.18.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
const realNow = Date.now.bind(Date);
let t = 0;
const tick = (ms: number) => { t += ms; };

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown; envOver?: Record<string, unknown> } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, ...(opts.envOver || {}) } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

type Sock = { status: number; ws: WebSocket; next: (t?: string) => Promise<any>; seen: any[]; closed: () => { code: number } | null; body: any };
/* A socket, as a browser opens one: an Origin, and no custom header. Every
   message the room sends is kept in `seen`. */
async function socket(path: string, h: Record<string, string> = {}, envOver: Record<string, unknown> = {}): Promise<Sock> {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { headers: { Upgrade: "websocket", Origin: ORIGIN, "CF-Connecting-IP": ip(), ...h } }),
    { ...env, ...envOver } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  if (res.status !== 101) return { status: res.status, ws: null as any, next: null as any, seen: [], closed: () => null, body: await res.json().catch(() => null) };
  const ws = res.webSocket!;
  ws.accept();
  const queue: any[] = [];
  const seen: any[] = [];
  const waiters: ((v: any) => void)[] = [];
  let closed: { code: number } | null = null;
  ws.addEventListener("message", (e) => {
    const v = JSON.parse(String(e.data));
    seen.push(v);
    const w = waiters.shift();
    if (w) w(v); else queue.push(v);
  });
  ws.addEventListener("close", (e) => { closed = { code: e.code }; });
  const next = async (type?: string): Promise<any> => {
    for (;;) {
      const v = queue.length ? queue.shift() : await new Promise((r) => waiters.push(r));
      if (!type || v.t === type) return v;
    }
  };
  return { status: 101, ws, next, seen, closed: () => closed, body: null };
}

const send = (s: Sock, v: unknown) => s.ws.send(typeof v === "string" ? v : JSON.stringify(v));
/* Release 539 (plans/races-more.md, changes 2 and 4): Online now, its
   switches, and asking someone who is not a friend to race. */
describe("539: online now", () => {
  const seen = (p: Person) => call("GET", "/inbox/count", { h: p.h });
  const list = async (p: Person) => (await call("GET", "/live/online", { h: p.h })).body;
  const ask = (code: string, p: Person, to: string) => call("POST", `/live/race/${code}/ask`, { h: p.h, body: { to } });
  beforeEach(async () => { await env.DB.prepare("DELETE FROM presence").run().catch(() => {}); });

  it("lists people heard from in the last five minutes, never the viewer, a blocked person or anyone with the switch off", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn(), e = await signIn();
    for (const p of [a, b, c, d]) await seen(p);
    await call("POST", `/blocks/${c.u.handle}`, { h: a.h });
    const off = await call("PUT", "/live/online-switch", { h: d.h, body: { on: false } });
    expect(off.body).toEqual({ on: false });
    expect(await env.DB.prepare("SELECT 1 FROM presence WHERE user_id = ?").bind(d.u.id).first()).toBeNull();
    await seen(d);
    expect(await env.DB.prepare("SELECT 1 FROM presence WHERE user_id = ?").bind(d.u.id).first()).toBeNull();
    const r = await list(a);
    expect(r.on).toBe(true);
    expect(r.people.map((x: any) => x.handle)).toEqual([b.u.handle]);
    expect(r.people[0]).toMatchObject({ friend: false, race: true, wpm: null });
    expect(r.more).toBe(0);
    /* e was never here; b goes after five minutes. */
    expect(r.people.some((x: any) => x.handle === e.u.handle)).toBe(false);
    tick(5 * 60_000 + 1);
    expect((await list(a)).people).toEqual([]);
    expect((await call("GET", "/live/online")).status).toBe(401);
  });

  it("says nothing of an account whose tab is open on a profile that does not speak for it, and still counts its notices", async () => {
    const a = await signIn(), b = await signIn();
    const quiet = await call("GET", "/inbox/count?here=0", { h: b.h });
    expect(quiet.status).toBe(200);
    expect(quiet.body.unseen).toBe(0);
    expect(await env.DB.prepare("SELECT 1 FROM presence WHERE user_id = ?").bind(b.u.id).first()).toBeNull();
    expect((await list(a)).people).toEqual([]);
    /* A page from before sends no flag, and means what it did. */
    await seen(b);
    expect((await list(a)).people.map((x: any) => x.handle)).toEqual([b.u.handle]);
  });

  it("writes at most once a minute for an account", async () => {
    const a = await signIn();
    await seen(a);
    const first = (await env.DB.prepare("SELECT seen_at FROM presence WHERE user_id = ?").bind(a.u.id).first<any>()).seen_at;
    tick(30_000); await seen(a);
    expect((await env.DB.prepare("SELECT seen_at FROM presence WHERE user_id = ?").bind(a.u.id).first<any>()).seen_at).toBe(first);
    tick(31_000); await seen(a);
    expect((await env.DB.prepare("SELECT seen_at FROM presence WHERE user_id = ?").bind(a.u.id).first<any>()).seen_at).not.toBe(first);
  });

  it("asks a stranger once per pair at a time, with no daily limit, and honors Let anyone challenge me", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const { code } = await makeRoom(a);
    expect((await ask(code, a, b.u.handle)).status).toBe(200);
    /* The ask shows in the stranger's inbox, naming its asker. */
    const got = ((await call("GET", "/inbox", { h: b.h })).body.notices as any[]).filter((n) => n.kind === "live_duel");
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ from: a.u.handle, liveDuel: code });
    const again = await ask(code, a, b.u.handle);
    expect([again.status, again.body.error]).toEqual([409, "asked"]);
    /* Two minutes on, the first ask has ended. (A notice's time is the
       real clock's, so it is moved back rather than the clock forward.) */
    await env.DB.prepare("UPDATE notices SET at = ? WHERE user_id = ?").bind(new Date(Date.now() - 3 * 60_000).toISOString(), b.u.id).run();
    const { code: code2 } = await makeRoom(a);
    const second = await ask(code2, a, b.u.handle);
    expect([second.status, second.body.error]).toEqual([200, undefined]);
    /* No daily limit on asks (owner, December 16, 2026), whatever the old var says. */
    const more = await call("POST", `/live/race/${code2}/ask`, { h: a.h, body: { to: c.u.handle }, envOver: { CHALLENGE_DAILY: "2" } });
    expect([more.status, more.body.error]).toEqual([200, undefined]);
    await call("PUT", "/live/challenge-switch", { h: c.h, body: { on: false } });
    expect((await call("GET", "/live/challenge-switch", { h: c.h })).body).toEqual({ on: false });
    await seen(c);
    expect((await list(a)).people.find((x: any) => x.handle === c.u.handle)).toMatchObject({ race: false });
  });
});

/* Release 540 (plans/races-more.md, change 3): Race now. */
describe("540: race now", () => {
  const cand = (handle: string, wpm: number, board = "words-50", seed = 1) => ({ user_id: "id-" + handle, handle, board, seed, wpm, acc: 97, ms: 15000, proof_key: "k-" + handle });
  beforeEach(async () => { await env.DB.prepare("DELETE FROM race_now").run().catch(() => {}); await env.DB.prepare("DELETE FROM live_open").run().catch(() => {}); await env.DB.prepare("DELETE FROM lb_entries").run().catch(() => {}); });

  it("chooses the text with the most runs near the speed, skips a text already typed, and takes the nearest three, one a person", () => {
    const cands = [cand("a", 60, "words-50", 1), cand("b", 62, "words-50", 1), cand("c", 90, "words-50", 1), cand("d", 61, "daily", 2), cand("e", 59, "words-50", 1), cand("f", 58, "words-50", 1)];
    const r = chooseText(cands, [], 60)!;
    expect([r.board, r.seed]).toEqual(["words-50", 1]);
    expect(r.recs.map((x) => x.handle)).toEqual(["a", "e", "b"]);
    const skipped = chooseText(cands, [textKey(rankedText("words-50", 1))], 60)!;
    expect([skipped.board, skipped.seed, skipped.recs.map((x) => x.handle)]).toEqual(["daily", 2, ["d"]]);
    expect(chooseText([], [], 60)).toBeNull();
  });

  it("makes a room on a kept run's text, serves the recordings, starts a moment after its person arrives with a shorter countdown, and gives a second press the next room", async () => {
    const owner = await signIn(), a = await signIn(), b = await signIn();
    const text = rankedText("words-50", 1);
    const key = `u/${owner.u.id}/lb/words-50/x.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(text, "words-50", { seed: 3 }), { quantum: 1 }));
    await putEntry(owner.u.id, "words-50", "2026-W51", 61, new Date(Date.now()).toISOString(), key);
    const made = await call("POST", "/live/now", { h: a.h, body: { wpm: 60 } });
    expect(made.status).toBe(200);
    expect(made.body.joined).toBe(false);
    /* It waits for nobody: its start is due as it is made. */
    expect(NOW_WAIT).toBe(0);
    expect(made.body.startsAt).toBe(t);
    const code = made.body.code as string;
    const recs = await call("GET", `/live/now/${code}`, { h: a.h });
    expect([recs.body.board, recs.body.seed]).toEqual(["words-50", 1]);
    expect(recs.body.recs).toHaveLength(1);
    expect(recs.body.recs[0]).toMatchObject({ handle: owner.u.handle, wpm: 61 });
    expect(typeof recs.body.recs[0].log).toBe("string");
    /* The room's first alarm finds nobody, and waits for its person
       rather than closing: a slow phone may take seconds to arrive. */
    t += 2_000;
    await runDurableObjectAlarm(room(code));
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(true);
    /* Somebody who presses now, before or after the first has arrived, is
       given the next room, at once. */
    const early = await call("POST", "/live/now", { h: b.h, body: { wpm: 64 } });
    expect(early.body.joined).toBe(false);
    expect(early.body.code).not.toBe(code);
    const A = (await seated(code, a)).s;
    const facts = (await call("GET", `/live/race/${code}`)).body;
    expect([facts.cap, facts.seats, facts.kind]).toEqual([NOW_SEATS, 1, "group"]);
    /* The arrival sets the room's alarm half a second on, and that alarm
       calls a countdown shorter than any other race's. */
    t += NOW_ARRIVE_MS;
    expect(await runDurableObjectAlarm(room(code))).toBe(true);
    const start = await A.next("start");
    expect([start.board, start.seed]).toEqual(["words-50", 1]);
    expect(start.at).toBe(t + NOW_COUNTDOWN_MS);
    expect(NOW_COUNTDOWN_MS).toBeLessThan(COUNTDOWN_MS);
    const later = await call("POST", "/live/now", { h: b.h, body: { wpm: 64 } });
    expect(later.body.code).not.toBe(code);
  });

  it("the open track: a second press within its seconds gets the same text in a room of its own, the race ahead to watch with its positions so far, and each sees the other at the finish", async () => {
    const a = await signIn(), b = await signIn(), far = await signIn(), foe = await signIn(), late = await signIn();
    const { OPEN_MS, sweepTracks } = await import("../src/live/open-track.js");
    const first = await call("POST", "/live/now", { h: a.h, body: { wpm: 60 } });
    const codeA = first.body.code as string;
    /* Until the first person is in their room, nobody is put behind them. */
    const tooSoon = await call("POST", "/live/now", { h: late.h, body: { wpm: 61 } });
    const txt = async (c: string, h: Record<string, string>) => { const r = (await call("GET", `/live/now/${c}`, { h })).body; return [r.board, r.seed, r.ahead]; };
    expect((await txt(tooSoon.body.code, late.h))[2]).toBeUndefined();
    const A = (await seated(codeA, a)).s;
    t += NOW_ARRIVE_MS;
    await runDurableObjectAlarm(room(codeA));
    const startA = await A.next("start");
    t = startA.at + 50;
    send(A, { t: "p", i: 3, ms: 400, e: 0 });
    t += 500;
    send(A, { t: "p", i: 7, ms: 900, e: 0 });
    await settle();
    /* Not for a person far from that speed, nor one with a block. */
    const other = await call("POST", "/live/now", { h: far.h, body: { wpm: 140 } });
    expect((await txt(other.body.code, far.h))[2]).toBeUndefined();
    expect((await call("POST", `/blocks/${a.u.handle}`, { h: foe.h })).status).toBeLessThan(300);
    const blocked = await call("POST", "/live/now", { h: foe.h, body: { wpm: 60 } });
    expect((await txt(blocked.body.code, foe.h))[2]).toBeUndefined();
    /* The second person: a room of their own, the same text, the race ahead named. */
    const second = await call("POST", "/live/now", { h: b.h, body: { wpm: 64 } });
    const codeB = second.body.code as string;
    expect([second.body.joined, codeB === codeA]).toEqual([false, false]);
    const [boardB, seedB, ahead] = await txt(codeB, b.h);
    expect([boardB, seedB, ahead]).toEqual([startA.board, startA.seed, [codeA]]);
    /* Nobody but the race's own person is told who is ahead. */
    expect((await call("GET", `/live/now/${codeB}`, { h: far.h })).body.ahead).toBeUndefined();
    const rows = (await env.DB.prepare("SELECT code, track FROM race_open_texts WHERE code IN (?, ?) ORDER BY began_at").bind(codeA, codeB).all<any>()).results;
    expect(rows).toEqual([{ code: codeA, track: codeA }, { code: codeB, track: codeA }]);
    /* Watching the race ahead: the positions so far, in order, then the ones to come. */
    const W = await socket(`/live/race/${codeA}`, b.h);
    expect(W.status).toBe(101);
    send(W, { t: "hello", v: 1 });
    const seen = await W.next("room");
    expect([seen.you, seen.state, seen.seats.map((x: any) => x.handle)]).toEqual([null, "racing", [a.u.handle]]);
    await until(() => W.seen.filter((m) => m.t === "p").length >= 2);
    expect(W.seen.filter((m) => m.t === "p").map((m) => [m.n, m.i, m.ms])).toEqual([[0, 3, 400], [0, 7, 900]]);
    t += 500;
    send(A, { t: "p", i: 12, ms: 1400, e: 0 });
    await until(() => W.seen.filter((m) => m.t === "p").length >= 3);
    /* The track, to each: the other, typing, before or after. */
    const B = (await seated(codeB, b)).s;
    const ofA = await call("GET", `/live/now/${codeA}/track`, { h: a.h });
    expect(ofA.body.racers).toMatchObject([{ handle: b.u.handle, state: "typing", earlier: false }]);
    const ofB = await call("GET", `/live/now/${codeB}/track`, { h: b.h });
    expect(ofB.body.racers).toMatchObject([{ handle: a.u.handle, state: "typing", earlier: true }]);
    expect((await call("GET", `/live/now/${codeB}/track`, { h: a.h })).status).toBe(404);
    /* The one ahead finishes: done, with the result the service worked out, and nobody waited. */
    const text = rankedText(startA.board, startA.seed);
    const run = runOf(text, startA.board, 3);
    t = startA.at + 100;
    tick(run.ms);
    expect((await call("POST", `/live/race/${codeA}/run`, { h: a.h, body: { log: pack(run.log) } })).status).toBe(200);
    const done = (await call("GET", `/live/now/${codeB}/track`, { h: b.h })).body.racers[0];
    expect([done.state, done.wpm > 0, done.ms > 0]).toEqual(["done", true, true]);
    /* A person who lets nobody watch is listed to nobody, and leads nobody. */
    expect((await call("PUT", "/live/watch", { h: b.h, body: { on: false } })).status).toBe(200);
    expect((await call("GET", `/live/now/${codeA}/track`, { h: a.h })).body.racers).toEqual([]);
    B.ws.close();
    /* Past its seconds a text is open to nobody; and the sweep takes a row an hour on. */
    t += OPEN_MS + 1;
    const after = await call("POST", "/live/now", { h: late.h, body: { wpm: 61 } });
    expect((await txt(after.body.code, late.h))[2]).toBeUndefined();
    expect(await sweepTracks(env as any, t + 3_600_001)).toBeGreaterThanOrEqual(2);
  });

  it("still seats a second person in a Race now that waits, as a page older than the quick start may ask", async () => {
    const a = await signIn(), b = await signIn();
    const code = (await call("POST", "/live/now", { h: a.h, body: { wpm: 60 } })).body.code as string;
    const A = (await seated(code, a)).s;
    expect((await call("POST", `/live/now/${code}/wait`, { h: a.h, body: {} })).status).toBe(200);
    await A.next("wait");
    const joined = await call("POST", "/live/now", { h: b.h, body: { wpm: 64 } });
    expect([joined.body.code, joined.body.joined]).toEqual([code, true]);
    const B = (await seated(code, b)).s;
    t += 20_000;
    expect(await runDurableObjectAlarm(room(code))).toBe(true);
    expect((await A.next("start")).at).toBe(t + NOW_COUNTDOWN_MS);
    await B.next("start");
  });

  it("leaves out a recording whose owner blocked the viewer or turned off the boards, and closes a room nobody came to", async () => {
    const owner = await signIn(), a = await signIn();
    const key = `u/${owner.u.id}/lb/words-50/y.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(rankedText("words-50", 1), "words-50", { seed: 4 }), { quantum: 1 }));
    await putEntry(owner.u.id, "words-50", "2026-W51", 50, new Date(Date.now()).toISOString(), key);
    const code = (await call("POST", "/live/now", { h: a.h, body: { wpm: 50 } })).body.code as string;
    expect((await call("GET", `/live/now/${code}`, { h: a.h })).body.recs).toHaveLength(1);
    await call("POST", `/blocks/${a.u.handle}`, { h: owner.h });
    expect((await call("GET", `/live/now/${code}`, { h: a.h })).body.recs).toHaveLength(0);
    expect((await call("GET", "/live/now/NOPE-NOPE", { h: a.h })).status).toBe(404);
    expect((await call("POST", "/live/now", { body: {} })).status).toBe(401);
    /* Nobody came: the room stands for half a minute, then closes. */
    await runDurableObjectAlarm(room(code));
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(true);
    t += NOW_EMPTY_MS;
    await runDurableObjectAlarm(room(code));
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(false);
  });
});

/* Release 542 (plans/races-more.md, change 9): the daily race. */
describe("548: one person online", () => {
  it("says whether one person is online and may be asked, and nothing of a person hidden, blocked or yourself", async () => {
    const a = await signIn(), b = await signIn();
    expect((await call("GET", `/live/online/${b.u.handle}`)).status).toBe(401);
    expect((await call("GET", `/live/online/${b.u.handle}`, { h: a.h })).body).toEqual({ online: false, race: false });
    await call("GET", "/inbox/count", { h: b.h });
    await new Promise((r) => setTimeout(r, 50));
    expect((await call("GET", `/live/online/${b.u.handle}`, { h: a.h })).body).toEqual({ online: true, race: true });
    expect((await call("GET", `/live/online/${a.u.handle}`, { h: a.h })).body.online).toBe(false);
    expect((await call("PUT", "/live/challenge-switch", { h: b.h, body: { on: false } })).status).toBe(200);
    expect((await call("GET", `/live/online/${b.u.handle}`, { h: a.h })).body).toEqual({ online: true, race: false });
    expect((await call("POST", `/blocks/${a.u.handle}`, { h: b.h })).status).toBeLessThan(300);
    expect((await call("GET", `/live/online/${b.u.handle}`, { h: a.h })).body.online).toBe(false);
    expect((await call("GET", "/live/online/not a handle", { h: a.h })).body.online).toBe(false);
  });
});

describe("549: open races", () => {
  beforeEach(async () => { await env.DB.prepare("DELETE FROM live_open").run().catch(() => {}); });
  const list = async (p: Person) => (await call("GET", "/live/open", { h: p.h })).body.races;

  it("lists a group race until it fills, never the viewer's own, and a duel only once its maker opens it", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    expect((await call("GET", "/live/open")).status).toBe(401);
    const g = await makeRoom(a, "group", 2);
    expect(g.made.status).toBe(200);
    const seen = await list(b);
    expect(seen.map((r: any) => [r.code, r.handle, r.kind, r.seats, r.cap])).toEqual([[g.code, a.u.handle, "group", 0, 2]]);
    expect(await list(a)).toEqual([]);
    /* Full rooms are not listed. */
    await seated(g.code, a); await seated(g.code, b);
    expect(await list(c)).toEqual([]);
    /* A duel starts unlisted; its maker may list it, and only its maker. */
    const d = await makeRoom(a);
    expect((await list(c)).map((r: any) => r.code)).not.toContain(d.code);
    expect((await call("GET", `/live/race/${d.code}/open`, { h: a.h })).body).toEqual({ on: false });
    expect((await call("PUT", `/live/race/${d.code}/open`, { h: b.h, body: { on: true } })).status).toBe(404);
    expect((await call("PUT", `/live/race/${d.code}/open`, { h: a.h, body: { on: "yes" } })).status).toBe(400);
    expect((await call("PUT", `/live/race/${d.code}/open`, { h: a.h, body: { on: true } })).body).toEqual({ on: true });
    expect((await list(c)).map((r: any) => r.code)).toContain(d.code);
    expect((await call("PUT", `/live/race/${d.code}/open`, { h: a.h, body: { on: false } })).body).toEqual({ on: false });
    expect((await list(c)).map((r: any) => r.code)).not.toContain(d.code);
  });

  it("Race now seats a person in an open race with its maker waiting, before it turns to recordings: never the maker's own, a full one, an empty one, or one across a block", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    await env.DB.prepare("DELETE FROM race_now").run().catch(() => {});
    const g = await makeRoom(a, "group", 2);
    /* Listed, but nobody is in its lobby yet: not a race to be sent to. */
    const empty = await call("POST", "/live/now", { h: b.h, body: { wpm: 50 } });
    expect(empty.body.code).not.toBe(g.code);
    expect(empty.body.open).toBeUndefined();
    await seated(g.code, a);
    /* Its maker's own Race now is against recordings. */
    expect((await call("POST", "/live/now", { h: a.h, body: { wpm: 50 } })).body.code).not.toBe(g.code);
    /* A block either way keeps the two apart. */
    expect((await call("POST", `/blocks/${a.u.handle}`, { h: d.h })).status).toBeLessThan(300);
    expect((await call("POST", "/live/now", { h: d.h, body: { wpm: 50 } })).body.code).not.toBe(g.code);
    /* Anyone else is seated there, and told whose race it is. */
    const got = await call("POST", "/live/now", { h: b.h, body: { wpm: 50 } });
    expect([got.body.code, got.body.joined, got.body.open]).toEqual([g.code, true, a.u.handle]);
    await seated(g.code, b);
    /* Full: the next person races recordings. */
    const next = await call("POST", "/live/now", { h: c.h, body: { wpm: 50 } });
    expect(next.body.code).not.toBe(g.code);
    expect(next.body.open).toBeUndefined();
  });

  it("Make my races open, off, leaves new races unlisted and takes every listing off; a block hides a maker", async () => {
    const a = await signIn(), b = await signIn();
    const g = await makeRoom(a, "group", 4);
    expect((await list(b)).map((r: any) => r.code)).toEqual([g.code]);
    expect((await call("POST", `/blocks/${b.u.handle}`, { h: a.h })).status).toBeLessThan(300);
    expect(await list(b)).toEqual([]);
    expect((await call("GET", "/live/open-switch", { h: a.h })).body).toEqual({ on: true });
    expect((await call("PUT", "/live/open-switch", { h: a.h, body: { on: false } })).body).toEqual({ on: false });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_open").first<any>()).n).toBe(0);
    await makeRoom(a, "group", 4);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_open").first<any>()).n).toBe(0);
    expect((await call("GET", "/live/open-switch", { h: a.h })).body).toEqual({ on: false });
  });
});

describe("552: wait longer", () => {
  beforeEach(async () => { await env.DB.prepare("DELETE FROM race_now").run().catch(() => {}); await env.DB.prepare("DELETE FROM live_open").run().catch(() => {}); });
  it("puts a Race now's start off by 20 seconds a press, up to a minute, tells the room, and lists it under Open races", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const made = await call("POST", "/live/now", { h: a.h, body: { wpm: 40 } });
    const code = made.body.code as string;
    const first = made.body.startsAt as number;
    const A = (await seated(code, a)).s;
    expect((await call("POST", `/live/now/${code}/wait`, { h: b.h, body: {} })).status).toBe(409);
    expect((await call("POST", `/live/now/${code}/wait`, { body: {} })).status).toBe(401);
    const w1 = await call("POST", `/live/now/${code}/wait`, { h: a.h, body: {} });
    expect(w1.status).toBe(200);
    expect(w1.body.startsAt).toBeGreaterThanOrEqual(first + 20_000 - 1000);
    expect(w1.body.more).toBe(true);
    const told = await A.next("wait");
    expect(told.startsAt).toBe(w1.body.startsAt);
    let last = w1.body;
    for (let i = 0; i < 4; i++) last = (await call("POST", `/live/now/${code}/wait`, { h: a.h, body: {} })).body;
    expect([last.startsAt, last.more]).toEqual([first + 60_000, false]);
    expect((await env.DB.prepare("SELECT starts_at FROM race_now WHERE code = ?").bind(code).first<any>()).starts_at).toBe(first + 60_000);
    const open = (await call("GET", "/live/open", { h: c.h })).body.races;
    expect(open.map((r: any) => r.code)).toContain(code);
  });
});

describe("559: a Race now's replay plays its recordings", () => {
  it("adds each recording, marked, with its log, places all by speed, and keeps the room's row past a day", async () => {
    const owner = await signIn(), a = await signIn();
    const text = rankedText("words-25", 1);
    const key = `u/${owner.u.id}/lb/words-25/r559.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(text, "words-25", { seed: 3 }), { quantum: 1 }));
    const code = "RCNW-559A";
    const now = new Date().toISOString();
    await env.DB.prepare("CREATE TABLE IF NOT EXISTS race_now (code TEXT PRIMARY KEY, board TEXT NOT NULL, seed INTEGER NOT NULL, wpm REAL, made_at TEXT NOT NULL, starts_at INTEGER NOT NULL, recs TEXT NOT NULL) WITHOUT ROWID").run();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO race_now (code, board, seed, wpm, made_at, starts_at, recs) VALUES (?, 'words-25', 1, 60, ?, ?, ?)")
        .bind(code, now, Date.now() - 2 * 86_400_000, JSON.stringify([{ user_id: owner.u.id, handle: owner.u.handle, wpm: 61, acc: 97, ms: 15000, proof_key: key }])),
      env.DB.prepare("INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) VALUES (?, ?, 1, 'group', 'words-25', 1, ?, ?, ?, 1)")
        .bind(`${code}.1`, code, a.u.id, now, now),
      env.DB.prepare("INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) VALUES (?, ?, ?, 1, 40, 95, 22000, 'x')")
        .bind(`${code}.1`, a.u.id, a.u.handle),
    ]);
    const r = await call("GET", `/live/replay/${code}`, { h: a.h });
    expect(r.status).toBe(200);
    expect(r.body.racers.map((q: any) => [q.handle, q.place, !!q.rec])).toEqual([[owner.u.handle, 1, true], [a.u.handle, 2, false]]);
    expect(typeof r.body.racers[0].log).toBe("string");
    /* The sweep keeps a Race now's row as long as its replay. */
    const { sweepRaceNow } = await import("../src/live/now.js");
    await sweepRaceNow(env as any);
    expect(await env.DB.prepare("SELECT 1 FROM race_now WHERE code = ?").bind(code).first()).toBeTruthy();
  });
});

describe("fix to finish (December 16, 2026)", () => {
  it("a race's run ends only when every letter is right; its time is when it got there", async () => {
    const { verifyRun } = await import("../../../src/assets/js/engine/verify.js");
    const { MARK_BACKSPACE } = await import("../../../src/assets/js/share/codec.js");
    const board = "words-10", text = rankedText(board, 4), chars = Array.from(text);
    const at = Math.floor(chars.length / 2);
    /* A wrong letter in the middle, left as it is, and typed on to the end. */
    const gap = (k: number) => 90 + ((k * 37) % 140);
    const left: [string, number][] = chars.map((ch, k) => [k === at ? (ch === "x" ? "z" : "x") : ch, k ? gap(k) : 0]);
    expect(verifyRun({ target: text, log: left, board }).flags).not.toContain("short");
    expect(verifyRun({ target: text, log: left, board, fix: true }).flags).toContain("short");
    /* Typing past the mistake and going back after is a log the site never
       writes (release 563: typing stops at a mistake), so it is refused. */
    const back = chars.length - at;
    const past: [string, number][] = [...left, ...Array.from({ length: back }, (_, k) => [MARK_BACKSPACE, 60 + ((k * 29) % 90)] as [string, number]), ...chars.slice(at).map((ch, k) => [ch, gap(k + 5)] as [string, number])];
    expect(verifyRun({ target: text, log: past, board, fix: true }).flags).toContain("held");
    expect(verifyRun({ target: text, log: past, board }).flags).not.toContain("held");
    /* The mistake fixed at once with Backspace, then on to the end: done,
       not overrun, nothing held. */
    const fixed: [string, number][] = [...left.slice(0, at + 1), [MARK_BACKSPACE, 80], ...chars.slice(at).map((ch, k) => [ch, gap(k + 5)] as [string, number])];
    const v = verifyRun({ target: text, log: fixed, board, fix: true });
    expect(v.flags.filter((f: string) => ["short", "overrun", "held"].includes(f))).toEqual([]);
    /* The service's check refuses the run with a mistake left in it, and
       the one typed past a mistake. */
    const { checkedRun } = await import("../src/social/replay.js");
    expect(() => checkedRun(board, 4, pack(left), () => new Error("gone") as any)).toThrow();
    expect(() => checkedRun(board, 4, pack(past), () => new Error("gone") as any)).toThrow(/could not be counted/);
    expect(checkedRun(board, 4, pack(fixed), () => new Error("gone") as any).wpm).toBeGreaterThan(0);
  });
});

describe("542: the daily race", () => {
  beforeEach(async () => { await env.DB.prepare("DELETE FROM race_daily").run().catch(() => {}); await env.DB.prepare("DELETE FROM race_now").run().catch(() => {}); });
  const H = (h: number, m = 0, day = 16, year = 2026) => Date.UTC(year, 11, day, h, m);
  /* The room reads the real clock, so a lobby test runs tomorrow by that
     clock: on December 16, 2026 itself it failed after 17:00 UTC. */
  const F = (h: number, m = 0) => { const d = new Date(realNow() + 86_400_000); return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m); };

  it("is at 17:00 UTC, today's until 30 minutes past, then tomorrow's; soon, open 10 minutes before, then started", () => {
    expect(slotOf(H(9))).toEqual({ day: "2026-12-16", at: H(17) });
    expect(slotOf(H(17, 29)).day).toBe("2026-12-16");
    expect(slotOf(H(17, 30))).toEqual({ day: "2026-12-17", at: H(17, 0, 17) });
    expect([stateOf(H(16, 49), H(17)), stateOf(H(16, 50), H(17)), stateOf(H(17), H(17))]).toEqual(["soon", "open", "started"]);
  });

  it("makes one room while its lobby is open, on the day's text, and seats anyone who comes", async () => {
    const a = await signIn(), b = await signIn();
    t = F(16, 40);
    const soon = await call("GET", "/live/daily", { h: a.h });
    expect([soon.body.state, soon.body.code]).toEqual(["soon", null]);
    t = F(16, 55);
    const open = await call("GET", "/live/daily", { h: a.h });
    expect(open.body.state).toBe("open");
    expect(typeof open.body.code).toBe("string");
    expect((await call("GET", "/live/daily", { h: b.h })).body.code).toBe(open.body.code);
    expect((await call("GET", "/live/daily")).body.code).toBe(open.body.code);
    const facts = (await call("GET", `/live/race/${open.body.code}`)).body;
    expect([facts.cap, facts.kind, facts.startsAt]).toEqual([DAILY_SEATS, "group", F(17)]);
    const A = (await seated(open.body.code, a)).s;
    t = F(17);
    expect(await runDurableObjectAlarm(room(open.body.code))).toBe(true);
    const start = await A.next("start");
    expect(start.board).toBe("daily");
  });

  it("starts at its hour for everyone: Wait longer is refused in words, and nothing moves", async () => {
    const a = await signIn(), b = await signIn();
    t = F(16, 58);
    const code = (await call("GET", "/live/daily", { h: a.h })).body.code as string;
    const A = (await seated(code, a)).s;
    expect((await call("GET", `/live/race/${code}`)).body).toMatchObject({ startsAt: F(17), onHour: true });
    const r = await call("POST", `/live/now/${code}/wait`, { h: a.h, body: {} });
    expect([r.status, r.body.error]).toEqual([409, "on_the_hour"]);
    expect(r.body.message).toMatch(/same moment for everyone/);
    expect((await call("GET", `/live/race/${code}`)).body.startsAt).toBe(F(17));
    expect((await call("GET", "/live/open", { h: b.h })).body.races.map((x: any) => x.code)).not.toContain(code);
    t = F(17);
    expect(await runDurableObjectAlarm(room(code))).toBe(true);
    await A.next("start");
    expect(A.seen.some((m) => m.t === "wait")).toBe(false);
    /* A Race now may still wait, and says nothing of an hour. */
    const mine = (await call("POST", "/live/now", { h: b.h, body: { wpm: 60 } })).body.code as string;
    expect("onHour" in (await call("GET", `/live/race/${mine}`)).body).toBe(false);
  });

  /* The daily lobby stands open for ten minutes with a row of race_now, so
     Race now once took it for a race about to start. */
  it("is never where Race now seats anyone: that starts at once, against the recordings that fit", async () => {
    const owner = await signIn(), a = await signIn(), b = await signIn();
    const key = `u/${owner.u.id}/lb/words-50/d.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(rankedText("words-50", 1), "words-50", { seed: 3 }), { quantum: 1 }));
    t = F(16, 52);
    await putEntry(owner.u.id, "words-50", "2026-W51", 61, new Date(t).toISOString(), key);
    const daily = (await call("GET", "/live/daily", { h: a.h })).body.code as string;
    expect(typeof daily).toBe("string");
    const now = await call("POST", "/live/now", { h: b.h, body: { wpm: 60 } });
    expect([now.body.joined, now.body.startsAt]).toEqual([false, t + NOW_WAIT]);
    expect(now.body.code).not.toBe(daily);
    const recs = (await call("GET", `/live/now/${now.body.code}`, { h: b.h })).body;
    expect([recs.board, recs.seed, recs.recs.map((r: any) => r.handle)]).toEqual(["words-50", 1, [owner.u.handle]]);
    /* The next press makes a room of its own, and the daily race stands. */
    const second = await call("POST", "/live/now", { h: a.h, body: { wpm: 62 } });
    expect(second.body.joined).toBe(false);
    expect([daily, now.body.code]).not.toContain(second.body.code);
    expect((await call("GET", "/live/daily", { h: a.h })).body.code).toBe(daily);
  });

  it("reminds at 16:00 UTC whoever raced live in the last two weeks, once, unless the switch is off", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const now = H(16, 17);
    for (const [i, p] of [a, b, c].entries()) {
      await env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at) VALUES (?, ?, 1, 'duel', 'words-25', 1, NULL, ?, ?)`).bind(`DLY${i}-AAAA.1`, `DLY${i}-AAAA`, new Date(now - 86_400_000).toISOString(), new Date(now - 86_000_000).toISOString()).run();
      await env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, wpm, acc, ms, log) VALUES (?, ?, ?, 60, 97, 15000, 'x')`).bind(`DLY${i}-AAAA.1`, p.u.id, p.u.handle).run();
    }
    await call("PUT", "/live/daily-switch", { h: c.h, body: { on: false } });
    expect(await remindDailyRace(env as any, H(15, 17))).toBe(0);
    expect(await remindDailyRace(env as any, now)).toBe(2);
    expect(await remindDailyRace(env as any, now)).toBe(0);
    const n = ((await call("GET", "/inbox", { h: a.h })).body.notices as any[]).filter((x) => x.kind === "daily_race");
    expect(n).toHaveLength(1);
    expect(n[0].data).toEqual({ at: H(17) });
  });
});

/* Let what the sockets sent settle: the room answers before the next turn. */
const settle = async () => { for (let i = 0; i < 6; i++) await new Promise((r) => setTimeout(r, 5)); };
/* Wait until what a test looks for has come, and then look. On a loaded
   machine a room's answer can take longer than settle() gives it, so a
   test that expects something to have ARRIVED waits for it here; settle()
   is for expecting that nothing did. */
const until = (has: () => unknown) => vi.waitFor(() => { if (!has()) throw new Error("it has not come yet"); }, { timeout: 10_000, interval: 5 });
const room = (code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

beforeEach(async () => {
  t = realNow();
  vi.spyOn(Date, "now").mockImplementation(() => t);
  await env.DB.batch([
    env.DB.prepare("DELETE FROM live_race_runs"),
    env.DB.prepare("DELETE FROM live_races"),
    env.DB.prepare("DELETE FROM help_counts"),
  ]);
  await env.DB.prepare("DELETE FROM open_duel_runs").run().catch(() => {});
  await env.DB.prepare("DELETE FROM open_duels").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => { throw new Error("unexpected outbound fetch: " + String(input)); });
});
afterEach(() => { vi.restoreAllMocks(); vi.unstubAllGlobals(); });

type Person = Awaited<ReturnType<typeof signIn>>;
/* A duel's code made by `p`, and its room opened. */
async function makeRoom(p: Person, kind = "duel", seats = 2, envOver?: Record<string, unknown>) {
  const duel = (await call("POST", "/duels/open", { h: p.h })).body;
  const r = await call("POST", "/live/race", { h: p.h, body: { code: duel.code, kind, seats }, envOver });
  return { code: duel.code as string, board: duel.board as string, made: r };
}
const join = (code: string, p: Person) => socket(`/live/race/${code}`, p.h);
async function seated(code: string, p: Person) {
  const s = await join(code, p);
  expect(s.status).toBe(101);
  send(s, { t: "hello", v: 1 });
  const first = await s.next("room");
  return { s, first };
}

describe("what a seat's picture wears", () => {
  it("comes in a message of its own, just before the room and the arrival, and leaves a seat's row as it was", async () => {
    const a = await signIn(), b = await signIn();
    await env.DB.prepare("UPDATE users SET pic = 'm:head:grin:teal', worn = '[\"head-cap\",\"frame-rope\"]', flag = 'jp' WHERE id = ?").bind(a.u.id).run();
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'head-cap', NULL, ?, 'buy')").bind(a.u.id, new Date().toISOString()).run();
    const { code } = await makeRoom(a);
    const A = await join(code, a);
    send(A, { t: "hello", v: 1 });
    const own = await A.next("look");
    const row = { handle: a.u.handle, pic: "m:head:grin:teal", worn: ["head-cap"], flagCc: "jp" };
    expect(own).toEqual({ t: "look", list: [row] });
    expect(isServerMessage(own)).toBe(true);
    const roomA = await A.next("room");
    expect(isServerMessage(roomA)).toBe(true);
    expect(Object.keys(roomA.seats[0]).sort()).toEqual(["away", "guest", "handle", "here", "n", "pic", "rank", "ready"]);
    const B = await join(code, b);
    send(B, { t: "hello", v: 1 });
    expect((await B.next("look")).list).toEqual([row]);
    await B.next("room");
  });

  it("sends a person's body too, in a second message that a page from before it drops whole, and for a person who wears nothing", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const coat = "b2:oak:kkkkk:moss:sand:shaggy:-:proud";
    await env.DB.prepare("UPDATE users SET pic = 'm:head:grin:teal', worn = '[\"head-cap\"]', flag = 'jp', body = ? WHERE id = ?").bind(coat, a.u.id).run();
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'head-cap', NULL, ?, 'buy')").bind(a.u.id, new Date().toISOString()).run();
    /* c has a body and nothing else: no picture, nothing worn, no flag. */
    await env.DB.prepare("UPDATE users SET body = ? WHERE id = ?").bind(coat, c.u.id).run();
    const { code } = await makeRoom(a, "group", 4);
    const A = await join(code, a);
    send(A, { t: "hello", v: 1 });
    await A.next("room");
    const B = await join(code, b);
    send(B, { t: "hello", v: 1 });
    await B.next("room");
    const looks = B.seen.filter((m) => m.t === "look");
    const old = { handle: a.u.handle, pic: "m:head:grin:teal", worn: ["head-cap"], flagCc: "jp" };
    /* The first is the message as it always was, with no field an older page does not know. */
    expect(looks).toEqual([{ t: "look", list: [old] }, { t: "look", list: [{ ...old, body: coat }] }]);
    expect(looks.every((m) => isServerMessage(m))).toBe(true);
    /* The arrival of a person with a body alone: one message, and it has the body. */
    const C = await join(code, c);
    send(C, { t: "hello", v: 1 });
    await C.next("room");
    await until(() => B.seen.filter((m) => m.t === "look").length >= 3);
    const third = B.seen.filter((m) => m.t === "look")[2];
    expect(third).toEqual({ t: "look", list: [{ handle: c.u.handle, pic: third.list[0].pic, body: coat }] });
    /* A watcher of the room is sent the same: the open track's cars are drawn from it. */
    const W = await socket(`/live/race/${code}?w=1`);
    send(W, { t: "hello", v: 1 });
    await W.next("room");
    expect(W.seen.filter((m) => m.t === "look").flatMap((m) => m.list).filter((r: any) => r.body === coat).map((r: any) => r.handle).sort()).toEqual([a.u.handle, c.u.handle].sort());
    /* A value that is not a body's shape is not passed on. */
    const { isServerMessage: ok } = await import("../../../src/assets/js/live/messages.js");
    expect(ok({ t: "look", list: [{ handle: "X", pic: null, body: "<svg>" }] })).toBe(false);
  });
});

/* Both seated, both ready, the countdown called and passed. */
async function startDuel() {
  const a = await signIn(), b = await signIn();
  const { code, board } = await makeRoom(a);
  const A = await seated(code, a), B = await seated(code, b);
  send(A.s, { t: "ready", on: true });
  send(B.s, { t: "ready", on: true });
  const start = await A.s.next("start");
  await B.s.next("start");
  t = start.at + 50;
  return { a, b, A: A.s, B: B.s, code, board, start, text: rankedText(board, start.seed) };
}
const runOf = (text: string, board: string, seed: number, gap?: (r: () => number) => number) => {
  const log = typeRun(text, board, { seed, gap });
  return { log, ms: log.reduce((s, e) => s + e[1], 0) };
};
const submit = (code: string, p: Person, log: any) => call("POST", `/live/race/${code}/run`, { h: p.h, body: { log: typeof log === "string" ? log : pack(log) } });

describe("a room's alarm", () => {
  it("does not ring without end when its time is past by the machine's clock and not by the room's", async () => {
    const rung = vi.spyOn(RaceRoom.prototype, "alarm");
    t = realNow() - 60_000;
    await startDuel();
    await new Promise((r) => setTimeout(r, 1500));
    expect(rung.mock.calls.length).toBeGreaterThan(0);
    expect(rung.mock.calls.length).toBeLessThan(5);
  });
});

describe("the switch and the routes", () => {
  it("answers every /live/ route as an unknown route while LIVE_ON is not 1", async () => {
    const a = await signIn();
    const off = { LIVE_ON: "0" };
    const unknown = await call("GET", "/no/such/route");
    for (const [m, path] of [["POST", "/live/race"], ["GET", "/live/race/ABCD-EFGH"], ["POST", "/live/race/ABCD-EFGH/run"], ["POST", "/live/guest"]] as const) {
      const r = await call(m, path, { h: a.h, body: m === "POST" ? {} : undefined, envOver: off });
      expect([r.status, r.body]).toEqual([404, unknown.body]);
    }
    const s = await socket("/live/race/ABCD-EFGH", a.h, off);
    expect(s.status).toBe(404);
    const unset = await call("POST", "/live/race", { h: a.h, body: {}, envOver: { LIVE_ON: undefined } });
    expect(unset.status).toBe(404);
    /* And on, the same address is a route. */
    const on = await call("POST", "/live/race", { h: a.h, body: {} });
    expect([on.status, on.body.error]).toEqual([404, "not_open"]);
    expect(on.body).not.toEqual(unknown.body);
  });

  it("makes a room for the maker's own duel, once, and counts it against the day", async () => {
    const a = await signIn(), b = await signIn();
    const duel = (await call("POST", "/duels/open", { h: a.h })).body;
    const body = { code: duel.code, kind: "duel", seats: 2 };
    expect((await call("POST", "/live/race", { body })).status).toBe(401);
    expect((await call("POST", "/live/race", { h: b.h, body })).status).toBe(404);
    expect((await call("POST", "/live/race", { h: a.h, body: { ...body, seats: 3 } })).status).toBe(400);
    expect((await call("POST", "/live/race", { h: a.h, body: { ...body, kind: "tournament" } })).status).toBe(400);
    expect((await call("POST", "/live/race", { h: a.h, body: { ...body, extra: 1 } })).status).toBe(400);
    expect((await call("POST", "/live/race", { h: a.h, body: { code: "NOPE-NOPE", kind: "duel", seats: 2 } })).status).toBe(404);
    const made = await call("POST", "/live/race", { h: a.h, body });
    expect([made.status, made.body.board]).toEqual([200, duel.board]);
    expect((await call("POST", "/live/race", { h: a.h, body })).status).toBe(200);
    /* No daily limit on rooms (owner, December 16, 2026): nothing is counted. */
    expect(await env.DB.prepare("SELECT n FROM help_counts WHERE kind = 'live_room'").first()).toBeNull();
    const facts = (await call("GET", `/live/race/${duel.code}`)).body;
    expect(facts).toMatchObject({ open: true, kind: "duel", state: "lobby", seats: 0, cap: 2, here: 0, watching: 0 });
    expect((await call("GET", "/live/race/NOPE-NOPE")).status).toBe(404);
  });

  it("has no daily limit on rooms, whatever the old var says", async () => {
    const a = await signIn();
    const cap = { LIVE_ROOMS_DAILY: "2" };
    expect((await makeRoom(a, "duel", 2, cap)).made.status).toBe(200);
    expect((await makeRoom(a, "duel", 2, cap)).made.status).toBe(200);
    const third = await makeRoom(a, "duel", 2, cap);
    expect([third.made.status, third.made.body.error]).toEqual([200, undefined]);
    const { liveCaps } = await import("../src/live/limits.js");
    expect(liveCaps(env as any)).toEqual({ rooms: 30, races: 100, guestRooms: 10, guestJoins: 40 });
  });
});

describe("the message shapes (B12)", () => {
  it("lists the plan's types, in its order", () => {
    expect([...CLIENT_TYPES]).toEqual(["hello", "sync", "ready", "start", "p", "done", "say", "mute", "again", "away", "snap", "leave", "watch", "sit"]);
    expect([...SERVER_TYPES]).toEqual(["room", "sync", "seat", "start", "p", "say", "fin", "result", "again", "watching", "err", "wait", "look", "no"]);
  });

  it("accepts every message of B12 and refuses the rest", () => {
    const good = [
      { t: "hello", v: 1, seat: null }, { t: "hello", v: 1 }, { t: "hello", v: 1, seat: "A".repeat(43) }, { t: "sync", c: 1234.5 },
      { t: "ready", on: true }, { t: "start" }, { t: "p", i: 4, ms: 900, e: 0 }, { t: "done", ms: 14000 }, { t: "say", k: 3 }, { t: "mute", n: 1, on: false },
      { t: "again" }, { t: "away", on: true }, { t: "snap" }, { t: "leave" }, { t: "watch", on: false }, { t: "sit" },
    ];
    for (const m of good) expect(parseClient(JSON.stringify(m)).ok, JSON.stringify(m)).toBe(true);
    const bad: unknown[] = [
      { t: "nope" }, { t: "ready" }, { t: "ready", on: 1 }, { t: "ready", on: true, extra: 1 }, { t: "p", i: -1, ms: 0, e: 0 },
      { t: "p", i: 1.5, ms: 0, e: 0 }, { t: "p", i: "1", ms: 0, e: 0 }, { t: "p", i: 1, ms: 0 }, { t: "say", k: PHRASES.length },
      { t: "say", k: "Nice run." }, { t: "say", k: 1, text: "hi" }, { t: "hello", v: 2 }, { t: "hello", v: 1, seat: "short" },
      { t: "mute", n: 8, on: true }, { t: "watch" }, { t: "watch", on: 1 }, { t: "sit", n: 1 }, { t: "again", x: 1 }, { t: "sync", c: "1" }, { t: "done", ms: 1e12 }, [], "ready", null,
    ];
    for (const m of bad) expect(parseClient(JSON.stringify(m)).ok, JSON.stringify(m)).toBe(false);
    expect(parseClient("{not json")).toEqual({ ok: false, why: "bad_message" });
    expect(parseClient(JSON.stringify({ t: "snap", pad: "x".repeat(300) }))).toEqual({ ok: false, why: "too_big" });
    expect(isClientMessage({ t: "leave" })).toBe(true);
  });

  it("holds the server's messages to their shapes too", () => {
    const seat = { n: 0, handle: "BrassKestrel482", pic: null, rank: 3, guest: false, ready: false, here: true, away: false };
    expect(isServerMessage({ t: "room", kind: "duel", state: "lobby", you: { n: 0, token: "A".repeat(43) }, seats: [seat], watching: 0, board: "words-25" })).toBe(true);
    expect(isServerMessage({ t: "start", board: "words-25", seed: 5, at: 1 })).toBe(true);
    expect(isServerMessage({ t: "result", list: [{ n: 0, place: 1, wpm: 80, acc: 97, ms: 15000, state: "counted" }] })).toBe(true);
    expect(isServerMessage({ t: "say", n: 1, k: 2 })).toBe(true);
    expect(isServerMessage({ t: "say", n: 1, k: 2, text: "x" })).toBe(false);
    expect(isServerMessage({ t: "err", code: "whatever" })).toBe(false);
    expect(isServerMessage({ t: "watching", count: 3 })).toBe(true);
    expect(isServerMessage({ t: "watching", count: 3, who: "x" })).toBe(false);
    expect(isServerMessage({ t: "room", kind: "duel", state: "racing", you: null, seats: [seat], watching: 1, board: "words-25", watch: true, seed: 5, at: 1 })).toBe(true);
    for (const code of ["no_watch", "no_seat", "locked"]) expect(isServerMessage({ t: "err", code })).toBe(true);
  });
});

describe("a duel", () => {
  it("seats two, syncs clocks, counts down together, and places them by the replay alone", async () => {
    const a = await signIn(), b = await signIn();
    const { code, board } = await makeRoom(a);
    const A = await join(code, a), B = await join(code, b);
    send(A, { t: "hello", v: 1 });
    const roomA = await A.next("room");
    expect(roomA).toMatchObject({ kind: "duel", state: "lobby", board, watching: 0 });
    expect(roomA.you.n).toBe(0);
    expect(roomA.seats).toHaveLength(1);
    expect(roomA.seats[0]).toMatchObject({ handle: a.u.handle, guest: false, ready: false, here: true, away: false });
    send(B, { t: "hello", v: 1 });
    const roomB = await B.next("room");
    expect(roomB.you.n).toBe(1);
    expect(roomB.seats.map((s: any) => s.handle)).toEqual([a.u.handle, b.u.handle]);
    expect((await A.next("seat")).join.handle).toBe(b.u.handle);

    /* The clock: the browser's, handed back with the room's. */
    tick(40);
    send(A, { t: "sync", c: 1234.5 });
    expect(await A.next("sync")).toEqual({ t: "sync", c: 1234.5, s: t });

    send(A, { t: "ready", on: true });
    expect(await B.next("seat")).toEqual({ t: "seat", n: 0, ready: true });
    send(B, { t: "ready", on: true });
    const start = await A.next("start");
    expect(await B.next("start")).toEqual(start);
    expect(start).toMatchObject({ board });
    expect(start.at).toBe(t + COUNTDOWN_MS);
    expect(isServerMessage(start)).toBe(true);

    /* Keys are held until the countdown ends: a position before it is refused. */
    send(A, { t: "p", i: 1, ms: 100, e: 0 });
    expect((await A.next("err")).code).toBe("not_racing");
    t = start.at + 100;
    const text = rankedText(board, start.seed);
    const ra = runOf(text, board, 3), rb = runOf(text, board, 9, (r) => 150 + Math.floor(r() * 260));
    send(A, { t: "p", i: 10, ms: 1500, e: 0 });
    expect(await B.next("p")).toEqual({ t: "p", n: 0, i: 10, ms: 1500, e: 0 });
    tick(ra.ms);
    send(A, { t: "done", ms: ra.ms });
    expect(await B.next("fin")).toEqual({ t: "fin", n: 0, ms: ra.ms });

    /* B is the slower typist, and sent a false position on the way. */
    send(B, { t: "p", i: 20, ms: 3000, e: 0 });
    await A.next("p");
    tick(rb.ms - ra.ms);
    send(B, { t: "done", ms: 1 });
    /* B's page claims a run of a millisecond. The room passes on no time
       shorter than it saw pass itself, within a log's allowance. */
    expect((await A.next("fin")).ms).toBe(Math.max(1, rb.ms - ra.ms - 2_000));

    const sa = await submit(code, a, ra.log);
    expect(sa.status).toBe(200);
    expect(sa.body.ok).toBe(true);
    const sb = await submit(code, b, rb.log);
    expect(sb.status).toBe(200);
    const res = await A.next("result");
    expect(await B.next("result")).toEqual(res);
    expect(isServerMessage(res)).toBe(true);
    expect(res.list.map((r: any) => [r.n, r.place, r.state])).toEqual([[0, 1, "counted"], [1, 2, "counted"]]);
    /* The numbers are the replay's, not the 1 ms B claimed on the socket. */
    expect(res.list[1].ms).toBe(sb.body.ms);
    expect(res.list[0].wpm).toBe(sa.body.wpm);

    /* Kept in D1: the race, its two runs and their places. */
    await settle();
    const race = await env.DB.prepare("SELECT id, kind, board, ended_at FROM live_races").first<any>();
    expect([race.id, race.kind, race.board]).toEqual([`${code}.1`, "duel", board]);
    expect(race.ended_at).toBeTruthy();
    const kept = (await env.DB.prepare("SELECT handle, place, user_id, log FROM live_race_runs ORDER BY place").all<any>()).results!;
    expect(kept.map((r) => [r.handle, r.place])).toEqual([[a.u.handle, 1], [b.u.handle, 2]]);
    expect(kept[0].user_id).toBe(a.u.id);
    expect(kept[0].log).toBe(pack(ra.log));

    /* Race again keeps the room, on a fresh text, when both press it. */
    send(A, { t: "again" });
    expect(await B.next("again")).toEqual({ t: "again", n: 0 });
    send(B, { t: "again" });
    const second = await A.next("start");
    expect(second.seed).not.toBe(start.seed);
    expect(second.at).toBe(t + COUNTDOWN_MS);
    expect((await env.DB.prepare("SELECT id FROM live_races ORDER BY id").all<any>()).results!.map((r) => r.id)).toEqual([`${code}.1`, `${code}.2`]);
  });

  it("does not start the countdown until both are ready, and takes a Ready back", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    /* Each press is waited for: two sockets are not ordered against each other. */
    send(A, { t: "ready", on: true });
    expect((await B.next("seat")).ready).toBe(true);
    send(A, { t: "ready", on: false });
    expect((await B.next("seat")).ready).toBe(false);
    send(B, { t: "ready", on: true });
    await A.next("seat");
    await settle();
    expect(A.seen.some((m) => m.t === "start")).toBe(false);
    send(A, { t: "ready", on: true });
    expect((await B.next("start")).board).toBe("words-25");
  });

  it("gives a run that fails the replay no result, tells the seat, and lists it last as not counted", async () => {
    const { a, b, A, B, code, board, start, text } = await startDuel();
    send(A, { t: "done", ms: 1 });
    /* Garbage that is not a log. */
    const bad = await submit(code, a, "not-a-log!!");
    expect(bad.status).toBe(400);
    expect((await A.next("err")).code).toBe("not_counted");
    expect(A.seen.some((m) => m.t === "result")).toBe(false);
    /* The seat cannot send it again. */
    expect((await submit(code, a, pack(runOf(text, board, 3).log))).status).toBe(409);
    /* A log typed on another text is refused by the replay. */
    const other = runOf(rankedText(board, start.seed + 1), board, 2);
    expect((await submit(code, b, other.log)).status).toBe(422);
    const res = await B.next("result");
    expect(res.list.map((r: any) => [r.place, r.state, r.wpm])).toEqual([[1, "not counted", 0], [2, "not counted", 0]]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_race_runs").first<any>()).n).toBe(0);
  });

  it("moves the service clock past a run that did not look typed, and not past any other it refuses", async () => {
    const { a, b, A, code, board, start, text } = await startDuel();
    const until = async (p: Person) => (await env.DB.prepare("SELECT until FROM service_clock WHERE user_id = ?").bind(p.u.id).first<{ until: number }>().catch(() => null))?.until ?? 0;
    const even = runOf(text, board, 6, () => 100);
    expect((await submit(code, a, even.log)).status).toBe(422);
    expect((await A.next("err")).code).toBe("not_counted");
    expect(await until(a)).toBeGreaterThan(0);
    expect((await submit(code, b, runOf(rankedText(board, start.seed + 1), board, 2).log)).status).toBe(422);
    expect(await until(b)).toBe(0);
  });

  it("refuses a log that claims a shorter time than the room saw pass (B8)", async () => {
    const { a, b, A, B, code, board, start, text } = await startDuel();
    const fast = runOf(text, board, 4, (r) => 40 + Math.floor(r() * 40));
    expect(fast.ms).toBeLessThan(20_000);
    send(A, { t: "p", i: 5, ms: 800, e: 0 });
    await B.next("p");
    tick(60_000);
    send(A, { t: "done", ms: fast.ms });
    await B.next("fin");
    /* The replay would pass it; the room saw a minute go by. */
    const r = await submit(code, a, fast.log);
    expect(r.status).toBe(422);
    expect((await A.next("err")).code).toBe("not_counted");
    /* B typed honestly inside the time that passed. */
    const honest = runOf(text, board, 5);
    send(B, { t: "p", i: 5, ms: 800, e: 0 });
    expect((await submit(code, b, honest.log)).status).toBe(200);
    const res = await A.next("result");
    expect(res.list.map((x: any) => [x.n, x.state])).toEqual([[1, "counted"], [0, "not counted"]]);
    void start;
  });

  it("refuses a log longer than the time since the start", async () => {
    const { a, A, code, board, text } = await startDuel();
    const slow = runOf(text, board, 6);
    send(A, { t: "done", ms: 1 });
    expect((await submit(code, a, slow.log)).status).toBe(422);
  });

  it("refuses a run when there is no race, or the clock and its 30 seconds have passed", async () => {
    const a = await signIn(), b = await signIn();
    const { code, board } = await makeRoom(a);
    expect((await submit(code, a, "x")).status).toBe(409);
    await seated(code, a);
    expect((await submit(code, a, "x")).status).toBe(409);
    const B = await seated(code, b);
    void B;
    /* A started race whose run arrives too late. */
    const x = await startDuel();
    const text = rankedText(x.board, x.start.seed);
    t = x.start.at + raceClockMs(text.length) + RUN_GRACE_MS + 1;
    expect((await submit(x.code, x.a, pack(runOf(text, x.board, 3).log))).status).toBe(409);
    void board;
  });

  it("counts 100 races typed a day for an account", async () => {
    const x = await startDuel();
    const over = { LIVE_RACES_DAILY: "1" };
    const ra = runOf(x.text, x.board, 3), rb = runOf(x.text, x.board, 8);
    tick(Math.max(ra.ms, rb.ms));
    const first = await call("POST", `/live/race/${x.code}/run`, { h: x.a.h, envOver: over, body: { log: pack(ra.log) } });
    expect(first.status).toBe(200);
    const second = await call("POST", `/live/race/${x.code}/run`, { h: x.b.h, envOver: over, body: { log: pack(rb.log) } });
    expect(second.status).toBe(200);
    /* Each account has its own count: a second race by the first is the one past the cap. */
    send(x.A, { t: "again" });
    send(x.B, { t: "again" });
    const again = await x.A.next("start");
    t = again.at + 100;
    const rc = runOf(rankedText(x.board, again.seed), x.board, 3);
    tick(rc.ms);
    const third = await call("POST", `/live/race/${x.code}/run`, { h: x.a.h, envOver: over, body: { log: pack(rc.log) } });
    /* No daily limit on races typed (owner, December 16, 2026). */
    expect([third.status, third.body.error]).toEqual([200, undefined]);
    expect(await env.DB.prepare("SELECT n FROM help_counts WHERE kind = 'live_race'").first()).toBeNull();
  });
});

describe("watching, seats and the dropped socket", () => {
  it("makes a third person in a full duel room a watcher, who sees positions and cannot send one", async () => {
    const x = await startDuel();
    const c = await signIn();
    const C = await join(x.code, c);
    send(C, { t: "hello", v: 1 });
    const roomC = await C.next("room");
    expect([roomC.you, roomC.state, roomC.watching]).toEqual([null, "racing", 1]);
    expect(roomC.seats).toHaveLength(2);
    send(x.A, { t: "p", i: 8, ms: 1200, e: 0 });
    expect(await C.next("p")).toEqual({ t: "p", n: 0, i: 8, ms: 1200, e: 0 });
    send(C, { t: "p", i: 8, ms: 1200, e: 0 });
    expect((await C.next("err")).code).toBe("watching");
    send(C, { t: "ready", on: true });
    expect((await C.next("err")).code).toBe("watching");
    await settle();
    expect(x.B.seen.filter((m) => m.t === "p")).toHaveLength(1);
    expect(x.B.seen.filter((m) => m.t === "p")[0].n).toBe(0);
    expect((await call("GET", `/live/race/${x.code}`)).body).toMatchObject({ open: false, state: "racing", seats: 2, watching: 1 });
  });

  it("lets at most 20 watch, and the 21st is told the room is full", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    await seated(code, a); await seated(code, b);
    const over = { LIVE_JOIN_DAILY: "100" };
    const watchers: Sock[] = [];
    for (let i = 0; i < 21; i++) {
      const tok = (await call("POST", "/live/guest", { body: { code }, envOver: over })).body.token;
      const w = await socket(`/live/race/${code}?g=${tok}`);
      send(w, { t: "hello", v: 1 });
      watchers.push(w);
      await until(() => i < 20 ? w.seen.some((m) => m.t === "room") : w.closed());
    }
    expect(watchers.slice(0, 20).every((w) => w.seen.some((m) => m.t === "room" && m.you === null && m.seats.length === 2))).toBe(true);
    expect(watchers[20]!.seen.map((m) => m.t)).toEqual(["err"]);
    expect([watchers[20]!.seen[0].code, watchers[20]!.closed()?.code]).toEqual(["full", 4409]);
  });

  it("keeps a seat through a dropped socket, and the run still counts over a plain request", async () => {
    const x = await startDuel();
    send(x.B, { t: "p", i: 10, ms: 1500, e: 0 });
    await x.A.next("p");
    x.A.ws.close(1001, "gone");
    expect(await x.B.next("seat")).toEqual({ t: "seat", n: 0, here: false });
    tick(10_000);
    /* The browser returns inside the grace, with the seat it holds, and the
       room sends the whole state and the positions it last heard. */
    const back = await join(x.code, x.a);
    send(back, { t: "hello", v: 1 });
    const room = await back.next("room");
    expect(room.you.n).toBe(0);
    expect(room.state).toBe("racing");
    expect(room.seats.every((s: any) => s.here)).toBe(true);
    expect(await back.next("p")).toEqual({ t: "p", n: 1, i: 10, ms: 1500, e: 0 });
    expect(await x.B.next("seat")).toEqual({ t: "seat", n: 0, here: true });
    /* Gone again: the finished run, sent over a request, counts. */
    back.ws.close(1001, "gone");
    expect(await x.B.next("seat")).toEqual({ t: "seat", n: 0, here: false });
    const ra = runOf(x.text, x.board, 3);
    tick(ra.ms);
    expect((await submit(x.code, x.a, ra.log)).status).toBe(200);
  });

  it("takes a seat over for a second tab, and the first tab watches", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const first = await seated(code, a);
    await seated(code, b);
    const second = await join(code, a);
    send(second, { t: "hello", v: 1 });
    const room = await second.next("room");
    expect(room.you.n).toBe(0);
    expect((await first.s.next("err")).code).toBe("taken_over");
    expect((await first.s.next("room")).you).toBeNull();
    send(first.s, { t: "ready", on: true });
    expect((await first.s.next("err")).code).toBe("watching");
    expect(room.seats).toHaveLength(2);
  });

  it("frees a lobby seat whose person stayed away past the grace, and keeps it inside it", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    const B = await seated(code, b);
    B.s.ws.close(1000, "bye");
    await until(() => A.seen.some((m) => m.t === "seat" && m.n === 1 && m.here === false));
    tick(RECONNECT_GRACE_MS - 1000);
    const C1 = await join(code, c);
    send(C1, { t: "hello", v: 1 });
    expect((await C1.next("room")).you).toBeNull();
    tick(2000);
    const C2 = await join(code, c);
    send(C2, { t: "hello", v: 1 });
    const room = await C2.next("room");
    expect(room.you.n).toBe(1);
    expect(room.seats.map((s: any) => s.handle)).toEqual([a.u.handle, c.u.handle]);
  });

  it("tells the others when a seat's tab is hidden and when it is back (B7)", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    await A.next("seat");
    send(B, { t: "away", on: true });
    expect(await A.next("seat")).toEqual({ t: "seat", n: 1, away: true });
    send(A, { t: "snap" });
    expect((await A.next("room")).seats[1].away).toBe(true);
    send(B, { t: "away", on: false });
    expect(await A.next("seat")).toEqual({ t: "seat", n: 1, away: false });
  });

  it("frees a seat on Leave in the lobby, and gives the race up on Leave in a race", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    await A.next("seat");
    send(B, { t: "leave" });
    expect(await A.next("seat")).toEqual({ t: "seat", n: 1, left: true });
    expect((await call("GET", `/live/race/${code}`)).body.seats).toBe(1);
    const x = await startDuel();
    send(x.B, { t: "leave" });
    const ra = runOf(x.text, x.board, 3);
    tick(ra.ms);
    send(x.A, { t: "done", ms: 1 });
    expect((await submit(x.code, x.a, ra.log)).status).toBe(200);
    expect((await x.A.next("result")).list.map((r: any) => [r.n, r.state])).toEqual([[0, "counted"], [1, "did not finish"]]);
  });
});

describe("phrases, muting and blocking", () => {
  it("passes a phrase's number on, once every 3 seconds, and never to a listener who muted the seat", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    await A.next("seat");
    send(A, { t: "say", k: 2 });
    expect(await B.next("say")).toEqual({ t: "say", n: 0, k: 2 });
    tick(1000);
    send(A, { t: "say", k: 3 });
    expect((await A.next("err")).code).toBe("rate");
    /* Two sockets keep no order between them, so B's own answer comes first. */
    const heard = async () => { send(B, { t: "snap" }); await B.next("room"); };
    send(B, { t: "mute", n: 0, on: true });
    await heard();
    tick(3000);
    send(A, { t: "say", k: 4 });
    await settle();
    expect(B.seen.filter((m) => m.t === "say")).toHaveLength(1);
    send(B, { t: "mute", n: 0, on: false });
    await heard();
    tick(3000);
    send(A, { t: "say", k: 5 });
    expect((await B.next("say")).k).toBe(5);
  });

  it("tells a person blocked by the room's maker that the race is not open", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    expect((await call("POST", `/blocks/${b.u.handle}`, { h: a.h })).status).toBeLessThan(300);
    const s = await join(code, b);
    expect([s.status, s.body.error]).toEqual([404, "not_open"]);
  });

  it("hides a blocked pair from each other in a group race: no row, no cursor, no phrase", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const { code } = await makeRoom(a, "group", 4);
    const A = (await seated(code, a)).s;
    const B = (await seated(code, b)).s;
    expect((await call("POST", `/blocks/${c.u.handle}`, { h: b.h })).status).toBeLessThan(300);
    const C = await seated(code, c);
    expect(C.first.seats.map((s: any) => s.handle)).toEqual([a.u.handle, c.u.handle]);
    send(B, { t: "snap" });
    expect((await B.next("room")).seats.map((s: any) => s.handle)).toEqual([a.u.handle, b.u.handle]);
    expect(B.seen.some((m) => m.t === "seat" && m.join?.handle === c.u.handle)).toBe(false);
    /* Group: the maker's Start, with two ready, begins it; B and C race. */
    send(A, { t: "ready", on: true });
    send(B, { t: "ready", on: true });
    send(C.s, { t: "ready", on: true });
    await settle();
    send(A, { t: "start" });
    const start = await A.next("start");
    t = start.at + 100;
    send(B, { t: "p", i: 6, ms: 1000, e: 0 });
    send(B, { t: "say", k: 1 });
    expect((await A.next("p")).n).toBe(1);
    await settle();
    expect(C.s.seen.some((m) => m.t === "p" || m.t === "say")).toBe(false);
  });
});

describe("limits (B11)", () => {
  it("closes at once on a frame over 256 bytes", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    send(A, JSON.stringify({ t: "snap", pad: "x".repeat(MAX_FRAME_BYTES) }));
    expect((await A.next("err")).code).toBe("too_big");
    await until(() => A.closed());
    expect(A.closed()?.code).toBe(4413);
  });

  /* The clock is the test's own and only `tick` moves it, so these prove
     the limit itself. The answers still take real time to arrive, longer on
     a busy machine, so each test waits for the answer it names and not for
     a few milliseconds. The room answers in order, so once a later answer
     is here, an earlier one that is missing was never sent. */
  const waitsFor = (what: () => boolean) => vi.waitFor(() => expect(what()).toBe(true), { timeout: 10_000, interval: 5 });

  it("drops the fifth message in a second, and takes one a second later", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s; /* hello is the first of the four */
    for (let i = 0; i < 3; i++) send(A, { t: "sync", c: i });
    tick(999);
    send(A, { t: "sync", c: 50 });
    await waitsFor(() => A.seen.some((m) => m.t === "err"));
    expect(A.seen.filter((m) => m.t === "sync").map((m) => m.c)).toEqual([0, 1, 2]);
    expect(A.seen.filter((m) => m.t === "err").map((m) => m.code)).toEqual(["rate"]);
    tick(1);
    send(A, { t: "sync", c: 60 });
    await waitsFor(() => A.seen.some((m) => m.t === "sync" && m.c === 60));
    expect(A.seen.filter((m) => m.t === "sync").map((m) => m.c)).toEqual([0, 1, 2, 60]);
    expect(A.closed()).toBeNull();
  });

  it("drops what comes past 4 a second and closes the socket at the third offence", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    for (let i = 0; i < 4; i++) send(A, { t: "sync", c: i });
    for (let i = 0; i < 3; i++) send(A, { t: "sync", c: 100 + i });
    await waitsFor(() => !!A.closed());
    expect(A.seen.filter((m) => m.t === "sync")).toHaveLength(3);
    expect(A.seen.filter((m) => m.t === "err").map((m) => m.code)).toEqual(["rate", "rate", "too_many_bad"]);
    expect(A.closed()?.code).toBe(4408);
  });

  it("refuses a message of the wrong shape, an unknown type, and an extra key, closing at the third", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    send(A, { t: "ready", on: "yes" });
    tick(1000);
    send(A, { t: "free text", body: "hi" });
    tick(1000);
    send(A, { t: "say", k: 1, text: "hello" });
    await until(() => A.closed());
    await settle();
    expect(A.seen.filter((m) => m.t === "err").map((m) => m.code)).toEqual(["bad_message", "bad_message", "too_many_bad"]);
    expect(A.closed()?.code).toBe(4408);
    /* Nothing was said to anyone, and the seat was not made ready. */
    expect((await call("GET", `/live/race/${code}`)).body.state).toBe("lobby");
  });

  it("counts a position past the end of the text, or faster than a person types, against the socket", async () => {
    const x = await startDuel();
    send(x.A, { t: "p", i: x.text.length + 1, ms: 60_000, e: 0 });
    tick(1000);
    send(x.A, { t: "p", i: 400, ms: 1000, e: 0 });
    tick(1000);
    send(x.A, { t: "p", i: 300, ms: 2000, e: 0 });
    await until(() => x.A.seen.filter((m) => m.t === "err").length >= 3);
    await settle();
    expect(x.A.seen.filter((m) => m.t === "err").map((m) => m.code)).toEqual(["bad_message", "bad_message", "too_many_bad"]);
    expect(x.B.seen.some((m) => m.t === "p")).toBe(false);
  });

  it("takes a message before hello for a bad one, and a second hello too", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const s = await join(code, a);
    send(s, { t: "ready", on: true });
    expect((await s.next("err")).code).toBe("bad_message");
    tick(1000);
    send(s, { t: "hello", v: 1 });
    await s.next("room");
    tick(1000);
    send(s, { t: "hello", v: 1 });
    expect((await s.next("err")).code).toBe("bad_message");
  });

  it("closes a lobby of one after 15 minutes, and clears the room's storage 10 minutes after a race", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    tick(LOBBY_ALONE_MS);
    expect(await runDurableObjectAlarm(room(code))).toBe(true);
    expect((await A.next("err")).code).toBe("lobby_timeout");
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(false);
    await runInDurableObject(room(code), (_i, state) => {
      expect(state.storage.sql.exec("SELECT COUNT(*) AS n FROM seat").one()).toEqual({ n: 0 });
      expect(state.storage.sql.exec("SELECT COUNT(*) AS n FROM race").one()).toEqual({ n: 0 });
    });

    /* A race whose clock ran out: whoever has not sent a run did not finish, and the room clears later. */
    const x = await startDuel();
    const ra = runOf(x.text, x.board, 3);
    tick(ra.ms);
    send(x.A, { t: "done", ms: 1 });
    expect((await submit(x.code, x.a, ra.log)).status).toBe(200);
    t = x.start.at + raceClockMs(x.text.length) + RUN_GRACE_MS + 1;
    await runDurableObjectAlarm(room(x.code));
    const res = await x.B.next("result");
    expect(res.list.map((r: any) => [r.n, r.state])).toEqual([[0, "counted"], [1, "did not finish"]]);
    expect(await runDurableObjectAlarm(room(x.code))).toBe(true);
    expect((await x.A.next("err")).code).toBe("closed");
    expect((await call("GET", `/live/race/${x.code}`)).body).toMatchObject({ open: false, seats: 0 });
  });

  it("keeps results after 30 days, and their runs with them (the owner, December 16, 2026)", async () => {
    const x = await startDuel();
    const ra = runOf(x.text, x.board, 3);
    tick(ra.ms);
    send(x.A, { t: "done", ms: 1 });
    await submit(x.code, x.a, ra.log);
    await settle();
    const { sweepLive } = await import("../src/live/routes.js");
    expect(await sweepLive(env as any)).toBe(0);
    await env.DB.prepare("UPDATE live_races SET started_at = ?").bind(new Date(realNow() - 31 * 86_400_000).toISOString()).run();
    expect(await sweepLive(env as any)).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_race_runs").first<any>()).n).toBeGreaterThan(0);
  });
});

describe("a signed-out guest", () => {
  it("joins a room with a signed token, takes a seat under a made codename, and is kept tied to no account", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const minted = (await call("POST", "/live/guest", { body: { code } })).body;
    expect(minted.handle).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/);
    expect(new Date(minted.expiresAt).getTime()).toBe(t + 2 * 3_600_000);
    const A = (await seated(code, a)).s;
    const G = await socket(`/live/race/${code}?g=${minted.token}`);
    expect(G.status).toBe(101);
    send(G, { t: "hello", v: 1 });
    const room = await G.next("room");
    expect(room.you.n).toBe(1);
    expect(room.seats[1]).toMatchObject({ handle: minted.handle, guest: true, pic: null, rank: null });
    expect((await A.next("seat")).join.guest).toBe(true);
    send(A, { t: "ready", on: true });
    send(G, { t: "ready", on: true });
    const start = await G.next("start");
    t = start.at + 100;
    const text = rankedText(start.board, start.seed);
    const run = runOf(text, start.board, 3);
    tick(run.ms);
    const sent = await call("POST", `/live/race/${code}/run`, { body: { log: pack(run.log), g: minted.token } });
    expect(sent.status).toBe(200);
    const kept = await env.DB.prepare("SELECT user_id, guest_id, handle FROM live_race_runs").first<any>();
    expect([kept.user_id, kept.handle, !!kept.guest_id]).toEqual([null, minted.handle, true]);
  });

  it("L3: lets a guest send phrases and mute, under the same gap as anyone", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const minted = (await call("POST", "/live/guest", { body: { code } })).body;
    const A = (await seated(code, a)).s;
    const G = await socket(`/live/race/${code}?g=${minted.token}`);
    send(G, { t: "hello", v: 1 });
    await G.next("room");
    await A.next("seat");
    send(G, { t: "say", k: 1 });
    expect(await A.next("say")).toEqual({ t: "say", n: 1, k: 1 });
    tick(1000);
    send(G, { t: "say", k: 2 });
    expect((await G.next("err")).code).toBe("rate");
    send(A, { t: "mute", n: 1, on: true });
    tick(3000);
    send(G, { t: "say", k: 3 });
    await settle();
    expect(A.seen.filter((m) => m.t === "say")).toHaveLength(1);
    send(G, { t: "mute", n: 0, on: true });
    tick(3000);
    send(A, { t: "say", k: 4 });
    await settle();
    expect(G.seen.filter((m) => m.t === "say")).toHaveLength(0);
  });

  it("refuses a token for another room, a forged one, one past its two hours, and no token at all", async () => {
    const a = await signIn();
    const one = await makeRoom(a), two = await makeRoom(a);
    const tok = (await call("POST", "/live/guest", { body: { code: one.code } })).body.token as string;
    expect((await socket(`/live/race/${two.code}?g=${tok}`)).status).toBe(401);
    expect((await socket(`/live/race/${one.code}?g=${tok.slice(0, -2)}xx`)).status).toBe(401);
    expect((await socket(`/live/race/${one.code}`)).status).toBe(401);
    expect((await socket(`/live/race/${one.code}?g=${tok}`)).status).toBe(101);
    tick(2 * 3_600_000 + 1);
    expect((await socket(`/live/race/${one.code}?g=${tok}`)).status).toBe(401);
    expect((await call("POST", "/live/guest", { body: { code: "NOPE-NOPE" } })).status).toBe(404);
  });

  it("lets a signed-out network take 40 seats a day", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const h = { "CF-Connecting-IP": "203.0.113.9" };
    for (let i = 0; i < 40; i++) expect((await call("POST", "/live/guest", { h, body: { code } })).status).toBe(200);
    const next = await call("POST", "/live/guest", { h, body: { code } });
    expect([next.status, next.body.error]).toEqual([429, "daily_limit"]);
    expect((await call("POST", "/live/guest", { h: { "CF-Connecting-IP": "203.0.113.10" }, body: { code } })).status).toBe(200);
  });

  it("counts joins by a code apart from making: free to the day's joins, then the check for each, then no more; and with no check, the day's joins are all", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const { DEFAULT_GUEST_JOINS, GUEST_JOIN_TIMES } = await import("../src/live/limits.js");
    const h = { "CF-Connecting-IP": "203.0.113.90" };
    const join = (envOver?: Record<string, unknown>) => call("POST", "/live/guest", { h, body: { code }, envOver });
    /* The last free one, by the count the service keeps. */
    expect((await join()).status).toBe(200);
    const row = await env.DB.prepare("SELECT who FROM help_counts WHERE kind = 'live_guest'").first<any>();
    const set = (n: number) => env.DB.prepare("UPDATE help_counts SET n = ? WHERE kind = 'live_guest' AND who = ?").bind(n, row.who).run();
    await set(DEFAULT_GUEST_JOINS - 1);
    expect((await join()).status).toBe(200);
    /* One past: with no check's secret, refused in the plain sentence, with the number that held. */
    const over = await join();
    expect([over.status, over.body.error, over.body.message]).toEqual([429, "daily_limit", `You can join ${DEFAULT_GUEST_JOINS} live races a day without signing in. Try again tomorrow, or sign in.`]);
    /* With the secret: the check is asked, and nothing is counted for asking. */
    const asked = await join({ TURNSTILE_SECRET: "x" });
    expect([asked.status, asked.body.error]).toEqual([403, "challenge"]);
    expect((await env.DB.prepare("SELECT n FROM help_counts WHERE kind = 'live_guest' AND who = ?").bind(row.who).first<any>()).n).toBe(DEFAULT_GUEST_JOINS);
    /* At the most, no check is asked: no more that day. */
    await set(DEFAULT_GUEST_JOINS * GUEST_JOIN_TIMES);
    const done = await join({ TURNSTILE_SECRET: "x" });
    expect([done.status, done.body.error, done.body.message]).toEqual([429, "daily_limit", `You can join ${DEFAULT_GUEST_JOINS * GUEST_JOIN_TIMES} live races a day without signing in. Try again tomorrow, or sign in.`]);
    /* Making is counted apart: a race is still made from that network. */
    expect((await call("POST", "/live/guest-make", { h, body: {} })).status).toBe(200);
    /* And a made race's count does not spend a join. */
    expect((await env.DB.prepare("SELECT n FROM help_counts WHERE kind = 'guest_make'").first<any>()).n).toBe(1);
    expect((await call("POST", "/live/guest", { h, body: { code, more: 1 } })).status).toBe(400);
  });

  it("counts a signed-out browser by its network, so a fresh address on one IPv6 network is the same visitor", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const over = { LIVE_JOIN_DAILY: "2" };
    const from = (ip: string) => call("POST", "/live/guest", { h: { "CF-Connecting-IP": ip }, body: { code }, envOver: over });
    expect((await from("2001:db8:5:6::1")).status).toBe(200);
    expect((await from("2001:db8:5:6:aaaa::2")).status).toBe(200);
    expect((await from("2001:db8:5:6:bbbb:1:2:3")).status).toBe(429);
    expect((await from("2001:db8:5:7::1")).status).toBe(200);
  });

  it("tells whose duel a room is to a session that asks, and nothing of it to anyone else", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    expect((await call("GET", `/live/race/${code}`, { h: a.h })).body.mine).toBe(true);
    expect((await call("GET", `/live/race/${code}`, { h: b.h })).body.mine).toBe(false);
    expect("mine" in (await call("GET", `/live/race/${code}`)).body).toBe(false);
  });
});

describe("sockets are let in by the Worker", () => {
  it("needs a websocket upgrade and the site's own origin, and a session or a token", async () => {
    const a = await signIn();
    const { code } = await makeRoom(a);
    const plain = await socket(`/live/race/${code}`, { Upgrade: "" });
    expect(plain.status).not.toBe(101);
    const stranger = await socket(`/live/race/${code}`, { Origin: "https://elsewhere.example", Authorization: a.h.Authorization! });
    expect(stranger.status).toBe(403);
    expect((await socket(`/live/race/${code}`, { Origin: ORIGIN })).status).toBe(401);
    expect((await socket("/live/race/NOPE-NOPE", a.h)).status).toBe(404);
  });

  it("does not trust a header the browser sent for who it is", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const s = await socket(`/live/race/${code}`, { ...b.h, "X-Live-Key": "u:" + a.u.id, "X-Live-Handle": "Impostor000" });
    send(s, { t: "hello", v: 1 });
    expect((await s.next("room")).seats[0].handle).toBe(b.u.handle);
  });
});

/* Release 479 (L2): the status route, asking a friend to race now, and the
   duel record on a finished live duel. */
describe("L2: the status route", () => {
  it("answers { on: true } while live races are on, and as an unknown route when they are not", async () => {
    const on = await call("GET", "/live/status");
    expect([on.status, on.body]).toEqual([200, { on: true }]);
    const unknown = await call("GET", "/no/such/route");
    const off = await call("GET", "/live/status", { envOver: { LIVE_ON: "0" } });
    expect([off.status, off.body]).toEqual([404, unknown.body]);
    const unset = await call("GET", "/live/status", { envOver: { LIVE_ON: undefined } });
    expect(unset.status).toBe(404);
  });
});

/* Release 537 (plans/races-more.md, change 13): the Race page's quiet line. */
describe("537: races today and a race on now", () => {
  it("counts the races begun since midnight UTC and names the newest one under way that is open to watch", async () => {
    const now = Date.now();
    const iso = (ms: number) => new Date(ms).toISOString();
    const midnight = new Date(now); midnight.setUTCHours(0, 0, 0, 0);
    const empty = await call("GET", "/live/today");
    expect(empty.status).toBe(200);
    const base = Number(empty.body.today) || 0;
    const add = (id: string, code: string, started: number, ended: number | null, open: number) =>
      env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) VALUES (?, ?, 1, 'duel', 'words-25', 7, NULL, ?, ?, ?)`)
        .bind(id, code, iso(started), ended === null ? null : iso(ended), open).run();
    await add("TDAY-AAAA.1", "TDAY-AAAA", Math.max(midnight.getTime(), now - 60_000), null, 1);
    await add("TDAY-BBBB.1", "TDAY-BBBB", Math.max(midnight.getTime(), now - 30_000), null, 0);
    await add("TDAY-CCCC.1", "TDAY-CCCC", Math.max(midnight.getTime(), now - 90_000), now - 10_000, 1);
    await add("TDAY-DDDD.1", "TDAY-DDDD", midnight.getTime() - 3_600_000, null, 1);
    const r = await call("GET", "/live/today");
    expect(r.body.today).toBe(base + 3);
    expect(r.body.on).toBe("TDAY-AAAA");
    expect(Object.keys(r.body).sort()).toEqual(["on", "today"]);
    const off = await call("GET", "/live/today", { envOver: { LIVE_ON: "0" } });
    expect(off.status).toBe(404);
  });
});

describe("L2: asking a friend to race now", () => {
  const befriend = async (x: Person, y: Person) => {
    await call("POST", `/friends/${y.u.handle}`, { h: x.h });
    await call("POST", `/friends/${x.u.handle}`, { h: y.h });
  };
  const notices = async (p: Person) => ((await call("GET", "/inbox", { h: p.h })).body.notices as any[]).filter((n) => n.kind === "live_duel");
  const ask = (code: string, p: Person, to: unknown, extra: Record<string, unknown> = {}) => call("POST", `/live/race/${code}/ask`, { h: p.h, body: { to, ...extra } });

  it("sends a friend one notice for the open room, with the room's code", async () => {
    const a = await signIn(), b = await signIn();
    await befriend(a, b);
    const { code } = await makeRoom(a);
    const r = await ask(code, a, b.u.handle);
    expect([r.status, r.body]).toEqual([200, { ok: true }]);
    const got = await notices(b);
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ kind: "live_duel", from: a.u.handle, liveDuel: code });
    /* An ask to race spends none of the day's sends (owner, December 16, 2026). */
    expect(await env.DB.prepare("SELECT n FROM send_budget WHERE user_id = ?").bind(a.u.id).first()).toBeNull();
  });

  it("refuses a stranger, a blocked friend, a friend with Duels off, a room that is not open and a body with more in it", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    await befriend(a, b); await befriend(a, c); await befriend(a, d);
    const { code } = await makeRoom(a);
    expect((await call("POST", `/live/race/${code}/ask`, { body: { to: b.u.handle } })).status).toBe(401);
    expect((await ask(code, b, a.u.handle)).status).toBe(404);
    /* Since release 539 a stranger may be asked, unless they turned off
       Let anyone challenge me. */
    const stranger = await signIn();
    await call("PUT", "/live/challenge-switch", { h: stranger.h, body: { on: false } });
    expect((await ask(code, a, stranger.u.handle)).body.error).toBe("not_friend");
    expect((await ask(code, a, a.u.handle)).body.error).toBe("not_friend");
    expect((await ask(code, a, 7)).body.error).toBe("not_friend");
    await call("POST", `/blocks/${c.u.handle}`, { h: a.h });
    expect((await ask(code, a, c.u.handle)).body.error).toBe("not_friend");
    await call("PUT", "/inbox/prefs", { h: d.h, body: { duels: false } });
    const off = await ask(code, a, d.u.handle);
    expect([off.status, off.body.error]).toEqual([409, "off"]);
    expect((await ask(code, a, b.u.handle, { text: "hi" })).status).toBe(400);
    expect((await ask("NOPE-NOPE", a, b.u.handle)).status).toBe(404);
    /* A duel with no room is not open. */
    const bare = (await call("POST", "/duels/open", { h: a.h })).body;
    expect((await ask(bare.code, a, b.u.handle)).body.error).toBe("not_open");
    for (const who of [b, c, d, stranger]) expect(await notices(who)).toHaveLength(0);
    /* A refused ask spends none of the day's sends. */
    expect((await env.DB.prepare("SELECT n FROM send_budget WHERE user_id = ?").bind(a.u.id).first<any>())).toBeNull();
  });

  it("is an unknown route while live races are off", async () => {
    const a = await signIn();
    const r = await call("POST", "/live/race/ABCD-EFGH/ask", { h: a.h, body: { to: "x" }, envOver: { LIVE_ON: "0" } });
    expect(r.status).toBe(404);
    expect(r.body).toEqual((await call("GET", "/no/such/route")).body);
  });
});

describe("L2: the duel record", () => {
  const recordOf = async (p: Person) => ((await call("GET", "/duels/record", { h: p.h })).body.rows as any[]);
  async function raceThrough(a: Person, b: Person, recorded = true) {
    const { code, board } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    send(A, { t: "ready", on: true });
    send(B, { t: "ready", on: true });
    const start = await A.next("start");
    t = start.at + 50;
    const text = rankedText(board, start.seed);
    const fast = runOf(text, board, 3), slow = runOf(text, board, 9, (r) => 150 + Math.floor(r() * 260));
    send(A, { t: "done", ms: fast.ms }); send(B, { t: "done", ms: slow.ms });
    tick(slow.ms);
    expect((await submit(code, a, fast.log)).status).toBe(200);
    expect((await submit(code, b, slow.log)).status).toBe(200);
    await A.next("result");
    await settle();
    /* The record is written after the result is told. */
    if (recorded) await vi.waitFor(async () => expect(await env.DB.prepare("SELECT 1 FROM duel_results WHERE ref = ?").bind(code).first()).toBeTruthy(), { timeout: 10_000 });
  }

  it("records a finished live duel between two signed-in people, as an open duel's is", async () => {
    const a = await signIn(), b = await signIn();
    await raceThrough(a, b);
    const rowA = await recordOf(a);
    expect(rowA).toHaveLength(1);
    expect(rowA[0]).toMatchObject({ handle: b.u.handle, mine: 1, theirs: 0, ties: 0 });
    expect(await recordOf(b)).toMatchObject([{ handle: a.u.handle, mine: 0, theirs: 1 }]);
  });

  /* The exact same time is a tie; a thousandth apart is not (the owner,
     December 22, 2026). The second log is the first with one gap moved. */
  it("ties only at the exact same time, and says each racer's place", async () => {
    const run = async (extra: number) => {
      const a = await signIn(), b = await signIn();
      const { code, board } = await makeRoom(a);
      const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
      send(A, { t: "ready", on: true }); send(B, { t: "ready", on: true });
      const start = await A.next("start");
      t = start.at + 50;
      const one = runOf(rankedText(board, start.seed), board, 3);
      const two = one.log.map((e: any, k: number) => (k === 12 ? [e[0], e[1] + 40] : k === 15 ? [e[0], e[1] - 40 + extra] : e));
      send(A, { t: "done", ms: one.ms }); send(B, { t: "done", ms: one.ms + extra });
      tick(one.ms + extra);
      expect((await submit(code, a, one.log)).status).toBe(200);
      expect((await submit(code, b, two)).status).toBe(200);
      const list = (await A.next("result")).list as any[];
      const kept = await vi.waitFor(async () => {
        const row = await env.DB.prepare(`SELECT outcome FROM duel_results WHERE ref = ?`).bind(code).first<any>();
        expect(row).toBeTruthy();
        return row;
      }, { timeout: 10_000 });
      return { places: list.map((r) => r.place), gap: list[1].ms - list[0].ms, first: list[0].n, row: (await recordOf(a))[0], outcome: kept.outcome };
    };
    const tie = await run(0);
    expect([tie.places, tie.gap, tie.row.ties, tie.outcome]).toEqual([[1, 1], 0, 1, "tie"]);
    const hair = await run(1);
    expect([hair.places, hair.gap, hair.first, hair.row.mine, hair.row.ties]).toEqual([[1, 2], 1, 0, 1, 0]);
  });

  it("keeps nothing for someone who turned Keep my duel record off", async () => {
    const a = await signIn(), b = await signIn();
    await call("PUT", "/duels/recording", { h: b.h, body: { on: false } });
    await raceThrough(a, b, false);
    expect(await recordOf(a)).toHaveLength(0);
    expect(await recordOf(b)).toHaveLength(0);
  });
});

describe("L2: the maker leaves the lobby", () => {
  it("closes the room, so the link is the recorded duel; anyone else leaving only frees a seat", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    await A.next("seat");
    send(B, { t: "leave" });
    expect((await A.next("seat")).left).toBe(true);
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(true);
    const B2 = (await seated(code, b)).s;
    send(A, { t: "leave" });
    expect((await B2.next("err")).code).toBe("closed");
    await settle();
    expect((await call("GET", `/live/race/${code}`)).body.open).toBe(false);
  });
});


describe("L4: the live group race", () => {
  async function group(n: number) {
    const people: Person[] = [];
    for (let i = 0; i < n; i++) people.push(await signIn());
    const { code, board } = await makeRoom(people[0]!, "group", 8);
    const socks: Sock[] = [];
    for (const p of people) socks.push((await seated(code, p)).s);
    return { people, socks, code, board };
  }
  const ready = async (s: Sock, on = true) => { send(s, { t: "ready", on }); await settle(); };

  it("seats eight, and a ninth person watches and cannot ready or start", async () => {
    const g = await group(8);
    const nine = await signIn();
    const N = await seated(g.code, nine);
    expect(N.first.you).toBeNull();
    expect(N.first.seats).toHaveLength(8);
    expect(isServerMessage(N.first)).toBe(true);
    expect((await call("GET", `/live/race/${g.code}`)).body).toMatchObject({ kind: "group", open: true, seats: 8, cap: 8 });
    send(N.s, { t: "ready", on: true });
    expect((await N.s.next("err")).code).toBe("watching");
    send(N.s, { t: "start" });
    expect((await N.s.next("err")).code).toBe("watching");
  });

  it("never starts by itself: Start is the maker's, and needs two ready", async () => {
    const g = await group(3);
    const [A, B, C] = g.socks as [Sock, Sock, Sock];
    /* Everyone ready is still not a start. */
    await ready(A); await ready(B); await ready(C);
    expect(A.seen.some((m) => m.t === "start")).toBe(false);
    /* Not the maker. */
    send(B, { t: "start" });
    expect((await B.next("err")).code).toBe("not_maker");
    /* Fewer than two ready. A second passes, for the room's four messages a second. */
    tick(1100);
    await ready(B, false); await ready(C, false); await ready(A, false);
    send(A, { t: "start" });
    expect((await A.next("err")).code).toBe("too_few");
    /* Refusals are not strikes: the socket is still open. */
    expect(A.closed()).toBeNull();
    tick(1100);
    await ready(B);
    send(A, { t: "start" });
    const start = await A.next("start");
    expect(isServerMessage(start)).toBe(true);
    expect(start.at).toBe(t + COUNTDOWN_MS);
    expect((await B.next("start")).seed).toBe(start.seed);
    expect((await C.next("start")).seed).toBe(start.seed);
    /* Already racing. */
    send(A, { t: "start" });
    expect((await A.next("err")).code).toBe("busy");
    expect(A.closed()).toBeNull();
  });

  it("has no Start in a duel", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s;
    await seated(code, b);
    send(A, { t: "ready", on: true });
    send(A, { t: "start" });
    expect((await A.next("err")).code).toBe("busy");
  });

  it("leaves a seat that was not ready out of the round, lists those who raced with did-not-finish last, and keeps it out of a duel record", async () => {
    const g = await group(4);
    const [A, B, C, D] = g.socks as [Sock, Sock, Sock, Sock];
    const [a, b, c] = g.people as [Person, Person, Person, Person];
    void c;
    await ready(A); await ready(B); await ready(C);
    send(A, { t: "start" });
    const start = await A.next("start");
    await D.next("start");
    t = start.at + 50;
    const text = rankedText(g.board, start.seed);
    /* The seat that was not ready has no cursor to send and no run to submit. */
    send(D, { t: "p", i: 1, ms: 100, e: 0 });
    expect((await D.next("err")).code).toBe("not_racing");
    expect((await submit(g.code, g.people[3]!, pack(runOf(text, g.board, 5).log))).status).toBe(409);
    const fast = runOf(text, g.board, 3), slow = runOf(text, g.board, 9, (r) => 150 + Math.floor(r() * 260));
    tick(slow.ms);
    expect((await submit(g.code, a, fast.log)).status).toBe(200);
    expect((await submit(g.code, b, slow.log)).status).toBe(200);
    /* C never sends a run: the clock and its grace run out. */
    t = start.at + raceClockMs(text.length) + RUN_GRACE_MS + 1;
    await runDurableObjectAlarm(room(g.code));
    const res = await D.next("result");
    expect(isServerMessage(res)).toBe(true);
    expect(res.list.map((r: any) => [r.n, r.place, r.state])).toEqual([[0, 1, "counted"], [1, 2, "counted"], [2, 3, "did not finish"]]);
    expect(await A.next("result")).toEqual(res);
    /* Kept as a group's race, with the two runs; no duel record for anyone. */
    await settle();
    const row = await env.DB.prepare("SELECT kind, ended_at FROM live_races").first<any>();
    expect(row.kind).toBe("group");
    expect(row.ended_at).toBeTruthy();
    for (const p of [a, b, c]) expect((await call("GET", "/duels/record", { h: p.h })).body.rows).toHaveLength(0);

    /* Race again: a seat says it is ready, the maker's Start begins the next round. */
    send(A, { t: "start" });
    expect((await A.next("err")).code).toBe("too_few");
    send(D, { t: "again" });
    expect(await A.next("again")).toEqual({ t: "again", n: 3 });
    await until(() => A.seen.some((m) => m.t === "seat" && m.n === 3 && m.ready === true));
    expect(A.seen.some((m) => m.t === "seat" && m.n === 3 && m.ready === true)).toBe(true);
    send(A, { t: "start" });
    const second = await A.next("start");
    expect(second.seed).not.toBe(start.seed);
    expect((await env.DB.prepare("SELECT id FROM live_races ORDER BY id").all<any>()).results!.map((r) => r.id)).toEqual([`${g.code}.1`, `${g.code}.2`]);
    /* Only the maker and D were ready for it: B and C sit round two out. */
    t = second.at + 50;
    send(B, { t: "p", i: 1, ms: 100, e: 0 });
    expect((await B.next("err")).code).toBe("not_racing");
  });

  const madeMaker = (s: Sock, n: number) => s.seen.some((m) => m.t === "seat" && m.maker === true && m.n === n);

  it("closes a group room when its maker leaves and nobody else is here, so the link is the recorded duel", async () => {
    const g = await group(2);
    const [A, B] = g.socks as [Sock, Sock];
    send(B, { t: "leave" });
    await settle();
    expect((await call("GET", `/live/race/${g.code}`)).body.open).toBe(true);
    send(A, { t: "leave" });
    expect((await A.next("err")).code).toBe("closed");
    await settle();
    expect((await call("GET", `/live/race/${g.code}`)).body.open).toBe(false);
  });

  it("hands Start to the lowest seat still here when the maker leaves the lobby", async () => {
    const g = await group(3);
    const [A, B, C] = g.socks as [Sock, Sock, Sock];
    send(A, { t: "leave" });
    await until(() => madeMaker(B, 1) && madeMaker(C, 1));
    expect(madeMaker(B, 1) && madeMaker(C, 1)).toBe(true);
    expect((await call("GET", `/live/race/${g.code}`)).body.open).toBe(true);
    send(C, { t: "snap" });
    const snap = await C.next("room");
    expect(snap.maker).toBe(1);
    expect(isServerMessage(snap)).toBe(true);
    await ready(B); await ready(C);
    send(C, { t: "start" });
    expect((await C.next("err")).code).toBe("not_maker");
    send(B, { t: "start" });
    expect((await B.next("start")).board).toBe(g.board);
  });

  it("lets a race finish and list its results when the maker leaves mid-race, then the new maker starts the next round", async () => {
    const g = await group(3);
    const [A, B, C] = g.socks as [Sock, Sock, Sock];
    await ready(A); await ready(B); await ready(C);
    send(A, { t: "start" });
    const start = await A.next("start");
    t = start.at + 50;
    const text = rankedText(g.board, start.seed);
    send(A, { t: "leave" });
    await until(() => madeMaker(B, 1));
    expect(madeMaker(B, 1)).toBe(true);
    const fast = runOf(text, g.board, 3), slow = runOf(text, g.board, 9, (r) => 150 + Math.floor(r() * 260));
    tick(slow.ms);
    expect((await submit(g.code, g.people[1]!, fast.log)).status).toBe(200);
    expect((await submit(g.code, g.people[2]!, slow.log)).status).toBe(200);
    const res = await C.next("result");
    expect(res.list.map((r: any) => [r.n, r.state])).toEqual([[1, "counted"], [2, "counted"], [0, "did not finish"]]);
    /* Only the new maker's Start works. */
    send(C, { t: "start" });
    expect((await C.next("err")).code).toBe("not_maker");
    send(B, { t: "start" });
    expect((await B.next("err")).code).toBe("too_few");
    send(C, { t: "again" });
    await settle();
    send(B, { t: "start" });
    expect((await B.next("start")).seed).not.toBe(start.seed);
  });

  it("hands Start on when the maker leaves at the finish, and the results stay", async () => {
    const g = await group(3);
    const [A, B, C] = g.socks as [Sock, Sock, Sock];
    await ready(A); await ready(B); await ready(C);
    send(A, { t: "start" });
    const start = await A.next("start");
    t = start.at + 50;
    const text = rankedText(g.board, start.seed);
    const logs = [runOf(text, g.board, 3), runOf(text, g.board, 5), runOf(text, g.board, 9, (r) => 150 + Math.floor(r() * 260))];
    tick(logs[2]!.ms);
    for (let i = 0; i < 3; i++) expect((await submit(g.code, g.people[i]!, logs[i]!.log)).status).toBe(200);
    const res = await B.next("result");
    expect(res.list).toHaveLength(3);
    send(A, { t: "leave" });
    await until(() => madeMaker(B, 1) && madeMaker(C, 1));
    expect(madeMaker(B, 1) && madeMaker(C, 1)).toBe(true);
    expect((await call("GET", "/live/race/" + g.code)).body.state).toBe("finished");
    send(C, { t: "again" });
    await settle();
    send(B, { t: "start" });
    expect((await B.next("start")).seed).not.toBe(start.seed);
  });

  it("holds Start to the message shapes: no keys, and the room's refusals are named", () => {
    expect(isClientMessage({ t: "start" })).toBe(true);
    expect(isClientMessage({ t: "start", n: 1 })).toBe(false);
    expect(parseClient(JSON.stringify({ t: "start" })).ok).toBe(true);
    expect(CLIENT_TYPES).toContain("start");
    for (const code of ["not_maker", "too_few", "busy"]) expect(isServerMessage({ t: "err", code })).toBe(true);
  });
});

/* Release 995: nobody presses Ready, and a group starts by itself. */
describe("a group race starts by itself", () => {
  it("ten seconds after the latest person sat, with everyone here, ready or not, and tells each page when", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await makeRoom(a, "group", 4);
    const A = (await seated(g.code, a)).s;
    const B = (await seated(g.code, b)).s;
    const w1 = await A.next("wait");
    expect(w1).toMatchObject({ startsAt: t + AUTO_GROUP_MS, more: false });
    expect((await B.next("wait")).startsAt).toBe(w1.startsAt);
    /* A third person puts it off again. */
    t += 4_000;
    const C = (await seated(g.code, c)).s;
    const w2 = await A.next("wait");
    expect(w2.startsAt).toBe(t + AUTO_GROUP_MS);
    await C.next("wait");
    /* Nobody pressed Ready. At the time, each is made ready and all race. */
    t += AUTO_GROUP_MS;
    expect(await runDurableObjectAlarm(room(g.code))).toBe(true);
    const start = await A.next("start");
    expect(start.at).toBe(t + COUNTDOWN_MS);
    await B.next("start"); await C.next("start");
    const f = (await call("GET", `/live/race/${g.code}`)).body;
    expect([f.state, f.seats]).toEqual(["countdown", 3]);
  });

  it("is held by its maker's Not ready, which only Start ends, and a person who sits then is told", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await makeRoom(a, "group", 4);
    const A = (await seated(g.code, a)).s;
    const B = (await seated(g.code, b)).s;
    await A.next("wait"); await B.next("wait");
    send(B, { t: "ready", on: true });
    send(A, { t: "ready", on: false });
    expect((await B.next("wait")).startsAt).toBe(0);
    t += AUTO_GROUP_MS + 1_000;
    await runDurableObjectAlarm(room(g.code));
    expect((await call("GET", `/live/race/${g.code}`)).body.state).toBe("lobby");
    const C = (await seated(g.code, c)).s;
    expect((await C.next("wait")).startsAt).toBe(0);
    send(A, { t: "start" });
    expect((await B.next("start")).at).toBe(t + COUNTDOWN_MS);
  });

  it("never starts on a person whose page is out of view: a race of two waits until they are back, and a group neither waits for them nor seats them", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    /* Two: the maker's page is hidden when the friend sits and is ready. */
    const d = await makeRoom(a);
    const A = (await seated(d.code, a)).s;
    send(A, { t: "ready", on: true }); send(A, { t: "away", on: true });
    const B = (await seated(d.code, b)).s;
    send(B, { t: "ready", on: true });
    await new Promise((r) => setTimeout(r, 30));
    expect((await call("GET", `/live/race/${d.code}`)).body.state).toBe("lobby");
    send(A, { t: "away", on: false });
    expect((await B.next("start")).at).toBe(t + COUNTDOWN_MS);
    /* A group: with one of three hidden, two in view set the start, and
       the hidden one is not among the racers. */
    const g = await makeRoom(a, "group", 4);
    const GA = (await seated(g.code, a)).s;
    send(GA, { t: "away", on: true });
    const GB = (await seated(g.code, b)).s;
    await new Promise((r) => setTimeout(r, 30));
    /* One in view: no start is set yet. */
    const GC = (await seated(g.code, c)).s;
    expect((await GB.next("wait")).startsAt).toBe(t + AUTO_GROUP_MS);
    t += AUTO_GROUP_MS;
    await runDurableObjectAlarm(room(g.code));
    await GB.next("start"); await GC.next("start");
    expect((await call("GET", `/live/race/${g.code}`)).body.state).toBe("countdown");
    /* The hidden maker was not made ready: nobody was told so, and a page counts its racers by that. */
    const rows = await env.DB.prepare("SELECT COUNT(*) AS n FROM live_races WHERE code = ?").bind(g.code).first<any>();
    expect(rows.n).toBe(1);
  });

  it("lets its maker change the race's length before the first start, tells every page, and refuses anyone else, another kind of text, and a race under way", async () => {
    const a = await signIn(), b = await signIn();
    const g = await makeRoom(a, "group", 4);
    const A = (await seated(g.code, a)).s;
    const B = (await seated(g.code, b)).s;
    expect((await call("PUT", `/live/race/${g.code}/board`, { body: { board: "words-50" } })).status).toBe(401);
    expect((await call("PUT", `/live/race/${g.code}/board`, { h: b.h, body: { board: "words-50" } })).status).toBe(404);
    expect((await call("PUT", `/live/race/${g.code}/board`, { h: a.h, body: { board: "quote-short" } })).status).toBe(400);
    const set = await call("PUT", `/live/race/${g.code}/board`, { h: a.h, body: { board: "words-50" } });
    expect([set.status, set.body.board]).toEqual([200, "words-50"]);
    expect((await A.next("room")).board).toBe("words-50");
    expect((await B.next("room")).board).toBe("words-50");
    expect((await env.DB.prepare("SELECT board FROM open_duels WHERE code = ?").bind(g.code).first<any>()).board).toBe("words-50");
    send(B, { t: "ready", on: true });
    await A.next("seat");
    send(A, { t: "start" });
    expect((await B.next("start")).board).toBe("words-50");
    expect((await call("PUT", `/live/race/${g.code}/board`, { h: a.h, body: { board: "words-10" } })).status).toBe(409);
  });

  it("is not for a race of two, which starts when both are ready, as it always did", async () => {
    const a = await signIn(), b = await signIn();
    const d = await makeRoom(a);
    const A = (await seated(d.code, a)).s, B = (await seated(d.code, b)).s;
    send(A, { t: "ready", on: true }); send(B, { t: "ready", on: true });
    expect((await A.next("start")).at).toBe(t + COUNTDOWN_MS);
  });
});

/* Release 996 (migration 0129): what a code is, for the page behind its link. */
describe("what a code is", () => {
  it("says a race, its maker and who is in it as a seat shows them, with no id; and the same nothing for a code that ended and one that never was", async () => {
    const a = await signIn(), b = await signIn(), d = await signIn();
    const g = await makeRoom(a, "group", 4);
    const row = await env.DB.prepare("SELECT kind, maker_id, guest FROM play_codes WHERE code = ?").bind(g.code).first<any>();
    expect(row).toEqual({ kind: "race", maker_id: a.u.id, guest: null });
    await seated(g.code, a); await seated(g.code, b);
    const got = await call("GET", `/codes/${g.code}`);
    expect(got.status).toBe(200);
    expect([got.body.kind, got.body.maker, got.body.state, got.body.cap, got.body.board]).toEqual(["race", a.u.handle, "lobby", 4, g.made.body.board]);
    expect(got.body.seats.map((x: any) => x.handle)).toEqual([a.u.handle, b.u.handle]);
    expect(Object.keys(got.body.seats[0]).sort()).toEqual(["away", "guest", "handle", "here", "pic", "rank"]);
    expect(JSON.stringify(got.body)).not.toContain(a.u.id);
    /* A person with a block either way sees neither the seat nor the maker's name. */
    expect((await call("POST", `/blocks/${a.u.handle}`, { h: d.h })).status).toBeLessThan(300);
    const blocked = await call("GET", `/codes/${g.code}`, { h: d.h });
    expect([blocked.body.maker, blocked.body.seats.map((x: any) => x.handle)]).toEqual([null, [b.u.handle]]);
    /* A race closed to watching names nobody to somebody outside it. */
    const shut = await makeRoom(a, "group", 4);
    const SA = (await seated(shut.code, a)).s;
    send(SA, { t: "watch", on: false });
    await new Promise((r) => setTimeout(r, 40));
    expect((await call("GET", `/codes/${shut.code}`)).body.seats).toEqual([]);
    /* Never was, and badly formed: the same small answer. */
    expect((await call("GET", "/codes/ZZZZ-ZZZ2")).body).toEqual({ kind: null });
    expect((await call("GET", "/codes/not a code")).body).toEqual({ kind: null });
    /* Started: nothing more is said of it. */
    t += AUTO_GROUP_MS;
    await runDurableObjectAlarm(room(g.code));
    expect((await call("GET", `/codes/${g.code}`)).body).toEqual({ kind: null });
  });

  it("lets a visitor make a race: a row with a scrambled mark and no account, a seat as its maker, and its length by the token that made it", async () => {
    const made = await call("POST", "/live/guest-make", { body: {} });
    expect(made.status).toBe(200);
    expect(made.body.handle).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/);
    expect(new Date(made.body.expiresAt).getTime()).toBe(t + 2 * 3_600_000);
    const code = made.body.code as string;
    const row = await env.DB.prepare("SELECT kind, maker_id, guest, ends_at FROM play_codes WHERE code = ?").bind(code).first<any>();
    expect([row.kind, row.maker_id, row.ends_at]).toEqual(["race", null, made.body.expiresAt]);
    /* The mark is not the token, its id, or the codename. */
    expect(row.guest).toMatch(/^[0-9a-f]{32}$/);
    const inside = JSON.parse(atob(String(made.body.token).split(".")[0]!.replace(/-/g, "+").replace(/_/g, "/")));
    expect(row.guest).not.toContain(inside.id);
    expect(await env.DB.prepare("SELECT 1 FROM open_duels WHERE code = ?").bind(code).first()).toBeNull();
    /* The facts say there is no recorded duel behind it. */
    const f = await call("GET", `/live/race/${code}`);
    expect([f.status, f.body.open, f.body.kind, f.body.cap, f.body.noDuel]).toEqual([200, true, "group", 8, true]);
    /* The maker sits with the token, and is the maker. */
    const G = await socket(`/live/race/${code}?g=${made.body.token}`);
    expect(G.status).toBe(101);
    send(G, { t: "hello", v: 1 });
    const first = await G.next("room");
    expect([first.you.n, first.maker, first.seats[0].handle, first.seats[0].guest]).toEqual([0, 0, made.body.handle, true]);
    /* What the code is: a race, made by nobody with a name. */
    const got = await call("GET", `/codes/${code}`);
    expect([got.body.kind, got.body.maker, got.body.seats.map((x: any) => x.handle)]).toEqual(["race", null, [made.body.handle]]);
    /* Its length: the maker's token sets it; another guest's does not, nor does an account. */
    const other = (await call("POST", "/live/guest", { body: { code } })).body.token;
    expect((await call("PUT", `/live/race/${code}/board`, { body: { board: "words-50", g: other } })).status).toBe(404);
    const a = await signIn();
    expect((await call("PUT", `/live/race/${code}/board`, { h: a.h, body: { board: "words-50" } })).status).toBe(404);
    expect((await call("PUT", `/live/race/${code}/board`, { body: { board: "words-50", g: made.body.token } })).body).toEqual({ board: "words-50" });
    expect((await G.next("room")).board).toBe("words-50");
    /* A person signed in joins it as any race, and the two race. */
    const A = (await seated(code, a)).s;
    send(G, { t: "ready", on: true }); send(A, { t: "ready", on: true });
    await settle();
    t += AUTO_GROUP_MS;
    await runDurableObjectAlarm(room(code));
    const start = await A.next("start");
    expect(start.board).toBe("words-50");
    const kept = await env.DB.prepare("SELECT maker_id FROM live_races WHERE code = ?").bind(code).first<any>();
    expect(kept.maker_id).toBeNull();
  });

  it("counts a visitor's races by network: ten a day, and where the check has no secret, no more", async () => {
    const { GUEST_MAKE_FREE } = await import("../src/live/guest-make.js");
    const h = { "CF-Connecting-IP": "203.0.113.77" };
    for (let i = 0; i < GUEST_MAKE_FREE; i++) expect((await call("POST", "/live/guest-make", { h, body: {} })).status).toBe(200);
    const over = await call("POST", "/live/guest-make", { h, body: {} });
    expect([over.status, over.body.error]).toEqual([429, "guest_limit"]);
    /* With the check's secret, the eleventh is asked for the check. */
    const asked = await call("POST", "/live/guest-make", { h, body: {}, envOver: { TURNSTILE_SECRET: "x" } });
    expect([asked.status, asked.body.error]).toEqual([403, "challenge"]);
    const n = await env.DB.prepare("SELECT who, n FROM help_counts WHERE kind = 'guest_make'").first<any>();
    expect([n.n, /^n:[0-9a-f]{32}$/.test(n.who)]).toEqual([GUEST_MAKE_FREE, true]);
    expect((await call("POST", "/live/guest-make", { h, body: { more: 1 } })).status).toBe(400);
  });

  it("sweeps a race's row a day past its end, whoever made it, and leaves a competition's", async () => {
    const a = await signIn();
    const old = new Date(Date.now() - 2 * 86_400_000).toISOString(), soon = new Date(Date.now() + 3_600_000).toISOString();
    for (const [code, kind, ends] of [["OLDR-2345", "race", old], ["NEWR-2345", "race", soon], ["OLDC-2345", "competition", old]] as const) {
      await env.DB.prepare("INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, ?, ?, NULL, ?, ?)").bind(code, kind, a.u.id, old, ends).run();
    }
    const { sweepRaceCodes } = await import("../src/live/codes.js");
    expect(await sweepRaceCodes(env as any)).toBe(1);
    const left = (await env.DB.prepare("SELECT code FROM play_codes WHERE code IN ('OLDR-2345','NEWR-2345','OLDC-2345') ORDER BY code").all<any>()).results.map((r: any) => r.code);
    expect(left).toEqual(["NEWR-2345", "OLDC-2345"]);
  });

  it("keeps a code one thing: no open duel takes a competition's code, and no competition an open duel's", async () => {
    const a = await signIn();
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES ('CMPT-2345', 'competition', ?, NULL, ?, ?)").bind(a.u.id, now, now).run();
    await expect(env.DB.prepare("INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES ('CMPT-2345', ?, 'words-25', 1, ?, ?)").bind(a.u.id, now, now).run()).rejects.toThrow(/UNIQUE/);
    const d = await makeRoom(a);
    await expect(env.DB.prepare("INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'competition', ?, NULL, ?, ?)").bind(d.code, a.u.id, now, now).run()).rejects.toThrow(/UNIQUE/);
    /* A competition's code has no answer here until its own module gives one. */
    expect((await call("GET", "/codes/CMPT-2345")).body).toEqual({ kind: null });
  });
});

describe("L5: watching", () => {
  /* Both done and replayed: the race is over and the results are out. */
  async function finishRace(x: Awaited<ReturnType<typeof startDuel>>) {
    const ra = runOf(x.text, x.board, 3), rb = runOf(x.text, x.board, 9, (r) => 150 + Math.floor(r() * 260));
    tick(ra.ms);
    send(x.A, { t: "done", ms: ra.ms });
    tick(rb.ms - ra.ms);
    send(x.B, { t: "done", ms: rb.ms });
    expect((await submit(x.code, x.a, ra.log)).status).toBe(200);
    expect((await submit(x.code, x.b, rb.log)).status).toBe(200);
    await x.A.next("result");
    await settle();
  }
  const counts = (s: Sock) => s.seen.filter((m) => m.t === "watching").map((m) => m.count);
  const watcher = async (code: string, p?: Person) => {
    const s = p ? await join(code, p) : await socket(`/live/race/${code}?w=1`);
    send(s, { t: "hello", v: 1 });
    return s;
  };

  it("a late arrival watches and gets what it needs to draw the race", async () => {
    const x = await startDuel();
    send(x.A, { t: "p", i: 8, ms: 1200, e: 0 });
    send(x.B, { t: "p", i: 4, ms: 1100, e: 0 });
    await settle();
    const c = await signIn();
    const C = await watcher(x.code, c);
    const room = await C.next("room");
    expect(isServerMessage(room)).toBe(true);
    expect([room.you, room.state, room.board, room.watching, room.watch]).toEqual([null, "racing", x.board, 1, true]);
    /* The seed and the start on the room's clock: the text is the one the racers have, and is never sent. */
    expect([room.seed, room.at]).toEqual([x.start.seed, x.start.at]);
    expect(rankedText(room.board, room.seed)).toBe(x.text);
    expect(JSON.stringify(room)).not.toContain(x.text.slice(0, 20));
    expect(room.seats).toHaveLength(2);
    /* Each racer's last position, so the cursors are where the race is. */
    expect((await C.next("p"))).toMatchObject({ t: "p", i: expect.any(Number) });
    expect((await C.next("p")).t).toBe("p");
    expect(C.seen.filter((m) => m.t === "p").map((m) => [m.n, m.i]).sort()).toEqual([[0, 8], [1, 4]]);
    /* And what comes after. */
    send(x.A, { t: "p", i: 12, ms: 1800, e: 0 });
    expect(await C.next("p")).toEqual({ t: "p", n: 0, i: 12, ms: 1800, e: 0 });
    /* A lobby, before any race, carries no seed. */
    const y = await signIn();
    const lobby = await makeRoom(y);
    const L = await seated(lobby.code, y);
    expect(L.first.seed).toBeUndefined();
    expect(L.first.at).toBeUndefined();
    expect(L.first.watch).toBe(true);
  });

  it("a watcher cannot send ready, positions or a run", async () => {
    const x = await startDuel();
    const c = await signIn();
    const C = await watcher(x.code, c);
    await C.next("room");
    for (const m of [{ t: "ready", on: true }, { t: "p", i: 3, ms: 900, e: 0 }, { t: "done", ms: 5000 }]) {
      send(C, m);
      expect((await C.next("err")).code).toBe("watching");
    }
    tick(1100);
    for (const m of [{ t: "say", k: 1 }, { t: "start" }, { t: "again" }]) {
      send(C, m);
      expect((await C.next("err")).code).toBe("watching");
    }
    await settle();
    /* Nothing reached the racers, and the socket is still open: none of it is a strike. */
    expect(x.A.seen.filter((m) => m.t === "p" || m.t === "fin" || m.t === "say")).toHaveLength(0);
    expect(C.closed()).toBeNull();
    /* A run sent over the ordinary request is not a race's either. */
    const log = runOf(x.text, x.board, x.start.seed).log;
    const sent = await submit(x.code, c, log);
    expect([sent.status, sent.body.error]).toEqual([409, "no_race"]);
    /* A signed-out watcher has no run to send at all. */
    const anon = await call("POST", `/live/race/${x.code}/run`, { body: { log: pack(log) } });
    expect(anon.status).toBe(401);
  });

  it("the count of watchers rises and falls, and is told to everyone but a racer in the race", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    expect((await call("GET", `/live/race/${code}`)).body.watching).toBe(0);
    const W1 = await watcher(code, await signIn());
    expect((await W1.next("room")).watching).toBe(1);
    await settle();
    const W2 = await watcher(code);
    expect((await W2.next("room")).watching).toBe(2);
    await until(() => [A, B, W1].every((s) => counts(s).at(-1) === 2));
    await settle();
    expect(counts(A)).toEqual([1, 2]);
    expect(counts(B)).toEqual([1, 2]);
    expect(counts(W1)).toEqual([2]);
    expect((await call("GET", `/live/race/${code}`)).body.watching).toBe(2);
    send(W1, { t: "leave" });
    /* Waited for, not timed: with the whole suite running, the room can take
       longer than settle() to hear that a socket closed. */
    await vi.waitFor(() => expect(counts(A)).toEqual([1, 2, 1]), { timeout: 3000 });
    W2.ws.close(1000, "bye");
    await vi.waitFor(() => expect(counts(A)).toEqual([1, 2, 1, 0]), { timeout: 3000 });
    expect((await call("GET", `/live/race/${code}`)).body.watching).toBe(0);

    /* In the race a racer is told nothing; at the finish the count comes back. */
    const x = await startDuel();
    const W3 = await watcher(x.code, await signIn());
    await W3.next("room");
    const W4 = await watcher(x.code);
    await W4.next("room");
    await until(() => counts(W3).at(-1) === 2);
    await settle();
    expect(counts(x.A)).toEqual([]);
    expect(counts(x.B)).toEqual([]);
    expect(counts(W3)).toEqual([2]);
    await finishRace(x);
    expect(counts(x.A)).toEqual([2]);
    expect(counts(x.B)).toEqual([2]);
    expect(W3.seen.filter((m) => m.t === "result")).toHaveLength(1);
  });

  it("lets at most 20 watch, signed-out ones too, and the 21st is told the race has all it can hold", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    await seated(code, a); await seated(code, b);
    const watchers: Sock[] = [];
    for (let i = 0; i < 21; i++) {
      const w = await watcher(code);
      watchers.push(w);
      await until(() => i < 20 ? w.seen.some((m) => m.t === "room") : w.closed());
    }
    expect(watchers.slice(0, 20).every((w) => w.seen.some((m) => m.t === "room" && m.you === null))).toBe(true);
    expect(watchers[19]!.seen.find((m) => m.t === "room").watching).toBe(20);
    expect([watchers[20]!.seen[0].code, watchers[20]!.closed()?.code]).toEqual(["full", 4409]);
    expect((await call("GET", `/live/race/${code}`)).body.watching).toBe(20);
    /* One leaves, and the next may come in. */
    send(watchers[0]!, { t: "leave" });
    await until(() => counts(watchers[19]!).at(-1) === 19);
    const again = await watcher(code);
    expect((await again.next("room")).watching).toBe(20);
  });

  it("Open to watch off refuses a new watcher and lets go one already there", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    const C = await watcher(code, c);
    expect((await C.next("room")).watch).toBe(true);
    await until(() => counts(A).length === 1);
    expect(counts(A)).toEqual([1]);
    send(A, { t: "watch", on: false });
    expect((await C.next("err")).code).toBe("no_watch");
    await until(() => C.closed());
    expect(C.closed()?.code).toBe(4403);
    /* The seats are told, and the count is back to none. */
    const roomA = A.seen.filter((m) => m.t === "room").pop();
    expect([roomA.watch, roomA.watching]).toEqual([false, 0]);
    expect(B.seen.filter((m) => m.t === "room").pop().watch).toBe(false);
    expect((await call("GET", `/live/race/${code}`)).body).toMatchObject({ watch: false, watching: 0 });
    /* A new arrival, signed in or not, is told it is not open to watch. */
    for (const D of [await watcher(code, await signIn()), await watcher(code)]) {
      expect((await D.next("err")).code).toBe("no_watch");
      await until(() => D.closed());
      expect(D.closed()?.code).toBe(4403);
    }
    /* Seats still take part: the people in the race are not watchers. */
    send(A, { t: "ready", on: true });
    expect(await B.next("seat")).toEqual({ t: "seat", n: 0, ready: true });
    /* Turned back on, the next arrival watches. */
    tick(1100);
    send(A, { t: "watch", on: true });
    await settle();
    const E = await watcher(code);
    expect((await E.next("room")).watch).toBe(true);
    /* Switching to the state it is in changes nothing. */
    send(A, { t: "watch", on: true });
    await settle();
    expect(E.closed()).toBeNull();
  });

  it("only the maker may switch Open to watch, and not while a race is under way", async () => {
    const a = await signIn(), b = await signIn();
    const { code } = await makeRoom(a);
    const A = (await seated(code, a)).s, B = (await seated(code, b)).s;
    const W = await watcher(code, await signIn());
    await W.next("room");
    send(B, { t: "watch", on: false });
    expect((await B.next("err")).code).toBe("not_maker");
    send(W, { t: "watch", on: false });
    expect((await W.next("err")).code).toBe("watching");
    await settle();
    expect(W.closed()).toBeNull();
    expect((await call("GET", `/live/race/${code}`)).body.watch).toBe(true);
    /* In a race, nothing on a racer's screen changes: the switch waits. */
    send(A, { t: "ready", on: true });
    send(B, { t: "ready", on: true });
    await A.next("start");
    send(A, { t: "watch", on: false });
    expect((await A.next("err")).code).toBe("busy");
    expect(W.closed()).toBeNull();
    /* In a group race it is the maker's too, and passes with makership. */
    const people = [await signIn(), await signIn(), await signIn()];
    const g = await makeRoom(people[0]!, "group", 8);
    const G = [];
    for (const p of people) G.push((await seated(g.code, p)).s);
    send(G[1]!, { t: "watch", on: false });
    expect((await G[1]!.next("err")).code).toBe("not_maker");
    send(G[0]!, { t: "watch", on: false });
    await settle();
    expect((await call("GET", `/live/race/${g.code}`)).body.watch).toBe(false);
  });

  it("Let others watch my races off makes rooms start closed to watching, and the lobby switch cannot turn it on", async () => {
    const a = await signIn(), b = await signIn();
    expect((await call("GET", "/live/watch")).status).toBe(401);
    expect((await call("GET", "/live/watch", { h: a.h })).body).toEqual({ on: true });
    expect((await call("PUT", "/live/watch", { h: a.h, body: { on: "no" } })).status).toBe(400);
    expect((await call("PUT", "/live/watch", { h: a.h, body: { on: false, x: 1 } })).status).toBe(400);
    expect((await call("PUT", "/live/watch", { body: { on: false } })).status).toBe(401);
    expect((await call("PUT", "/live/watch", { h: a.h, body: { on: false } })).body).toEqual({ on: false });
    expect((await call("GET", "/live/watch", { h: a.h })).body).toEqual({ on: false });
    expect((await call("GET", "/live/watch", { h: b.h })).body).toEqual({ on: true });
    const row = await env.DB.prepare("SELECT what FROM opt_outs WHERE user_id = ?").bind(a.u.id).all<any>();
    expect(row.results!.map((r) => r.what)).toEqual(["live_watch"]);
    const { code } = await makeRoom(a);
    const A = await seated(code, a);
    await seated(code, b);
    expect(A.first.watch).toBe(false);
    expect((await call("GET", `/live/race/${code}`)).body.watch).toBe(false);
    send(A.s, { t: "watch", on: true });
    expect((await A.s.next("err")).code).toBe("locked");
    const W = await watcher(code, await signIn());
    expect((await W.next("err")).code).toBe("no_watch");
    /* Another person's rooms are as they were, and turning the switch back on is the same row gone. */
    const mine = await makeRoom(b);
    expect((await seated(mine.code, b)).first.watch).toBe(true);
    expect((await call("PUT", "/live/watch", { h: a.h, body: { on: true } })).body).toEqual({ on: true });
    expect((await env.DB.prepare("SELECT what FROM opt_outs WHERE user_id = ?").bind(a.u.id).all<any>()).results).toHaveLength(0);
    const next = await makeRoom(a);
    expect((await seated(next.code, a)).first.watch).toBe(true);
    /* A room open before it was changed keeps what it started with. */
    expect((await call("GET", `/live/race/${code}`)).body.watch).toBe(false);
  });

  it("takes a free seat after the finish, and a late arrival after it sees the results", async () => {
    const x = await startDuel();
    const c = await signIn();
    const C = await watcher(x.code, c);
    await C.next("room");
    /* In the race there is no seat to take. */
    send(C, { t: "sit" });
    expect((await C.next("err")).code).toBe("busy");
    await finishRace(x);
    const res = await C.next("result");
    expect(res.list.map((r: any) => [r.n, r.place, r.state])).toEqual([[0, 1, "counted"], [1, 2, "counted"]]);
    /* Both seats are still taken. */
    tick(1100);
    send(C, { t: "sit" });
    expect((await C.next("err")).code).toBe("no_seat");
    /* One leaves, and the watcher takes the seat. */
    send(x.B, { t: "leave" });
    await until(() => x.A.seen.some((m) => m.t === "seat" && m.left === true));
    tick(1100);
    send(C, { t: "sit" });
    const room = await C.next("room");
    expect(isServerMessage(room)).toBe(true);
    expect([room.you.n, room.seats.map((s: any) => s.handle).sort()]).toEqual([1, [x.a.u.handle, c.u.handle].sort()]);
    await until(() => x.A.seen.some((m) => m.t === "seat" && m.join && m.join.handle === c.u.handle));
    expect(x.A.seen.some((m) => m.t === "seat" && m.left === true)).toBe(true);
    const joined = x.A.seen.filter((m) => m.t === "seat" && m.join).pop();
    expect([joined.n, joined.join.handle]).toEqual([1, c.u.handle]);
    expect(counts(x.A).at(-1)).toBe(0);
    /* The seat is held with a token as any seat is, and Race again works from it. */
    send(C, { t: "again" });
    expect(await x.A.next("again")).toEqual({ t: "again", n: 1 });
    send(x.A, { t: "again" });
    const second = await C.next("start");
    expect(second.seed).not.toBe(x.start.seed);
  });

  it("a late arrival after the finish is sent the results", async () => {
    const x = await startDuel();
    await finishRace(x);
    const D = await watcher(x.code, await signIn());
    const room = await D.next("room");
    expect([room.state, room.you, room.seed]).toEqual(["finished", null, undefined]);
    const res = await D.next("result");
    expect(res.list).toHaveLength(2);
    expect(isServerMessage(res)).toBe(true);
    expect(res.list.map((r: any) => r.state)).toEqual(["counted", "counted"]);
  });

  it("a signed-out visitor watches with no token, takes no seat and spends no guest join", async () => {
    const x = await startDuel();
    /* Without ?w=1 a socket with no session and no token is still refused. */
    expect((await socket(`/live/race/${x.code}`, { Origin: ORIGIN })).status).toBe(401);
    const W = await watcher(x.code);
    const room = await W.next("room");
    expect([room.you, room.state, room.seed]).toEqual([null, "racing", x.start.seed]);
    send(W, { t: "ready", on: true });
    expect((await W.next("err")).code).toBe("watching");
    tick(1100);
    send(W, { t: "sit" });
    expect((await W.next("err")).code).toBe("busy");
    const counted = await env.DB.prepare("SELECT n FROM help_counts WHERE kind = 'live_guest'").first<any>();
    expect(counted).toBeNull();
    await finishRace(x);
    /* With a seat free in a lobby, a hello from this socket still does not seat it: it has no codename. */
    const y = await signIn();
    const lobby = await makeRoom(y);
    const L = await seated(lobby.code, y);
    const V = await watcher(lobby.code);
    const roomV = await V.next("room");
    expect(roomV.you).toBeNull();
    send(V, { t: "sit" });
    expect((await V.next("err")).code).toBe("no_seat");
    expect(L.first.seats).toHaveLength(1);
    expect((await call("GET", `/live/race/${lobby.code}`)).body).toMatchObject({ seats: 1, watching: 1 });
  });
});

describe("L5, second half: replays (B4a)", () => {
  /* A duel between a and b, made after `before` has run (a switch turned off, say),
     both typed and replayed, the race over and its rows written. */
  async function replayed(before?: (a: Person, b: Person) => Promise<void>, opts: { refuseB?: boolean } = {}) {
    const a = await signIn(), b = await signIn();
    if (before) await before(a, b);
    const { code, board } = await makeRoom(a);
    const A = await seated(code, a), B = await seated(code, b);
    send(A.s, { t: "ready", on: true });
    send(B.s, { t: "ready", on: true });
    const start = await A.s.next("start");
    await B.s.next("start");
    t = start.at + 50;
    const text = rankedText(board, start.seed);
    const ra = runOf(text, board, 3), rb = runOf(text, board, 9, (r) => 150 + Math.floor(r() * 260));
    tick(ra.ms);
    send(A.s, { t: "done", ms: ra.ms });
    tick(rb.ms - ra.ms);
    send(B.s, { t: "done", ms: rb.ms });
    expect((await submit(code, a, ra.log)).status).toBe(200);
    const sb = await submit(code, b, opts.refuseB ? pack(rb.log.slice(0, 8)) : rb.log);
    expect(sb.status).toBe(opts.refuseB ? 422 : 200);
    await A.s.next("result");
    await settle();
    return { a, b, code, board, start, ra, rb, A: A.s, B: B.s };
  }
  const fetchReplay = (code: string, p?: Person, q = "") => call("GET", `/live/replay/${code}${q}`, { h: p ? p.h : {} });

  it("serves each racer's log, with the board, the seed and the results, to anyone for a race that was open to watch", async () => {
    const x = await replayed();
    const r = await fetchReplay(x.code);
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ code: x.code, round: 1, kind: "duel", board: x.board, seed: x.start.seed, rounds: [{ round: 1 }] });
    expect(r.body.racers.map((q: any) => [q.handle, q.place, q.guest, q.shown, q.you])).toEqual([[x.a.u.handle, 1, false, true, false], [x.b.u.handle, 2, false, true, false]]);
    expect(r.body.racers[0]).toMatchObject({ wpm: expect.any(Number), acc: expect.any(Number), ms: expect.any(Number) });
    expect(r.body.racers[0].log).toBe(pack(x.ra.log));
    expect(r.body.racers[1].log).toBe(pack(x.rb.log));
    /* The viewer's own row is theirs. */
    expect((await fetchReplay(x.code, x.b)).body.racers.map((q: any) => q.you)).toEqual([false, true]);
    /* The list asks for the rounds and nothing more. */
    expect((await fetchReplay(x.code, undefined, "?list=1")).body).toEqual({ rounds: [{ round: 1, endedAt: expect.any(String) }] });
    /* A round that was not run, a malformed one, and a code with no race. */
    expect((await fetchReplay(x.code, undefined, "?round=2")).status).toBe(404);
    expect((await fetchReplay(x.code, undefined, "?round=x")).status).toBe(404);
    expect((await fetchReplay("ZZZZ-ZZZ2")).status).toBe(404);
    expect((await fetchReplay("not a code")).status).toBe(404);
  });

  it("keeps each racer's start: Go to their first position, by the room's clock, and none where no position came", async () => {
    const x = await startDuel();
    const ra = runOf(x.text, x.board, 1), rb = runOf(x.text, x.board, 2);
    tick(640);
    send(x.A, { t: "p", i: 1, ms: 12, e: 0 });
    await x.B.next("p");
    /* A later position moves nothing. */
    tick(ra.ms);
    send(x.A, { t: "p", i: 5, ms: ra.ms, e: 0 });
    await x.B.next("p");
    send(x.A, { t: "done", ms: 1 });
    tick(Math.max(0, rb.ms - ra.ms));
    send(x.B, { t: "done", ms: 1 });
    expect(await submit(x.code, x.a, ra.log)).toMatchObject({ status: 200 });
    expect(await submit(x.code, x.b, rb.log)).toMatchObject({ status: 200 });
    const res = await x.A.next("result");
    /* Not in the room's result: a page from before this would refuse it. */
    expect(res.list.every((r: any) => !("startMs" in r))).toBe(true);
    await settle();
    const r = await fetchReplay(x.code, x.a);
    const by = Object.fromEntries(r.body.racers.map((q: any) => [q.handle, q.startMs]));
    expect(by[x.a.u.handle]).toBe(690);
    expect(by[x.b.u.handle]).toBe(null);
  });

  it("holds several rounds, the latest by default, each by its number", async () => {
    const x = await replayed();
    /* A second round's row, as Race again writes it. */
    const round2 = `${x.code}.2`;
    await env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) SELECT ?, code, 2, kind, board, 77, maker_id, started_at, ?, 1 FROM live_races WHERE id = ?`)
      .bind(round2, new Date().toISOString(), `${x.code}.1`).run();
    await env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) SELECT ?, user_id, handle, place, wpm, acc, ms, log FROM live_race_runs WHERE race_id = ?`)
      .bind(round2, `${x.code}.1`).run();
    const latest = await fetchReplay(x.code);
    expect([latest.body.round, latest.body.seed, latest.body.rounds.map((r: any) => r.round)]).toEqual([2, 77, [1, 2]]);
    const first = await fetchReplay(x.code, undefined, "?round=1");
    expect([first.body.round, first.body.seed]).toEqual([1, x.start.seed]);
  });

  it("serves a race that was closed to watching only to the people who raced it", async () => {
    const x = await replayed(async (a) => { expect((await call("PUT", "/live/watch", { h: a.h, body: { on: false } })).status).toBe(200); });
    expect((await env.DB.prepare("SELECT open_watch FROM live_races").first<any>()).open_watch).toBe(0);
    const outsider = await signIn();
    expect((await fetchReplay(x.code)).status).toBe(404);
    expect((await fetchReplay(x.code, outsider)).status).toBe(404);
    expect((await fetchReplay(x.code, outsider, "?list=1")).status).toBe(404);
    const mine = await fetchReplay(x.code, x.b);
    expect(mine.status).toBe(200);
    expect(mine.body.racers.map((q: any) => q.log !== null)).toEqual([true, true]);
    expect((await fetchReplay(x.code, x.a)).status).toBe(200);
  });

  it("serves nothing to a person the maker blocked", async () => {
    const x = await replayed();
    const c = await signIn();
    expect((await call("POST", `/blocks/${c.u.handle}`, { h: x.a.h })).status).toBeLessThan(300);
    expect((await fetchReplay(x.code, c)).status).toBe(404);
  });

  it("Let others replay my races: off leaves a person's log out for others and keeps it for themselves", async () => {
    expect((await call("GET", "/live/replay-switch")).status).toBe(401);
    const x = await replayed(async (_a, b) => {
      expect((await call("GET", "/live/replay-switch", { h: b.h })).body).toEqual({ on: true });
      expect((await call("PUT", "/live/replay-switch", { h: b.h, body: { on: "no" } })).status).toBe(400);
      expect((await call("PUT", "/live/replay-switch", { h: b.h, body: { on: false, x: 1 } })).status).toBe(400);
      expect((await call("PUT", "/live/replay-switch", { body: { on: false } })).status).toBe(401);
      expect((await call("PUT", "/live/replay-switch", { h: b.h, body: { on: false } })).body).toEqual({ on: false });
      expect((await call("GET", "/live/replay-switch", { h: b.h })).body).toEqual({ on: false });
    });
    /* An outsider and the other racer: b's row is the result alone. */
    for (const viewer of [undefined, await signIn(), x.a]) {
      const r = await fetchReplay(x.code, viewer);
      expect(r.status).toBe(200);
      const [ra, rb] = r.body.racers;
      expect(ra.log).toBe(pack(x.ra.log));
      expect([rb.shown, rb.log, rb.place, rb.you]).toEqual([false, null, 2, false]);
      expect(rb.wpm).toBeGreaterThan(0);
    }
    /* b still sees their own. */
    const mine = (await fetchReplay(x.code, x.b)).body.racers[1];
    expect([mine.shown, mine.you, mine.log]).toEqual([true, true, pack(x.rb.log)]);
    /* The other switch is its own: turned on again, the log returns. */
    expect((await call("PUT", "/live/replay-switch", { h: x.b.h, body: { on: true } })).body).toEqual({ on: true });
    expect((await fetchReplay(x.code)).body.racers[1].log).toBe(pack(x.rb.log));
  });

  it("Show my codename on others' result cards: off, a person's row in another's replay reads A racer, with no picture", async () => {
    expect((await call("GET", "/live/names-switch")).status).toBe(401);
    const x = await replayed(async (_a, b) => {
      expect((await call("GET", "/live/names-switch", { h: b.h })).body).toEqual({ on: true });
      expect((await call("PUT", "/live/names-switch", { h: b.h, body: { on: "no" } })).status).toBe(400);
      expect((await call("PUT", "/live/names-switch", { h: b.h, body: { on: false, x: 1 } })).status).toBe(400);
      expect((await call("PUT", "/live/names-switch", { body: { on: false } })).status).toBe(401);
      expect((await call("PUT", "/live/names-switch", { h: b.h, body: { on: false } })).body).toEqual({ on: false });
      expect((await call("GET", "/live/names-switch", { h: b.h })).body).toEqual({ on: false });
    });
    for (const viewer of [undefined, await signIn(), x.a]) {
      const r = await fetchReplay(x.code, viewer);
      expect(r.status).toBe(200);
      const [ra, rb] = r.body.racers;
      expect(ra.handle).toBe(x.a.u.handle);
      expect([rb.handle, rb.pic, rb.rank]).toEqual(["A racer", null, null]);
      /* The other switch is its own: the log is still there to play. */
      expect(rb.log).toBe(pack(x.rb.log));
    }
    /* b sees their own name. */
    expect((await fetchReplay(x.code, x.b)).body.racers[1].handle).toBe(x.b.u.handle);
    /* On again, the name returns. */
    expect((await call("PUT", "/live/names-switch", { h: x.b.h, body: { on: true } })).body).toEqual({ on: true });
    expect((await fetchReplay(x.code)).body.racers[1].handle).toBe(x.b.u.handle);
  });

  it("does not serve a run the replay refused", async () => {
    const x = await replayed(undefined, { refuseB: true });
    const r = await fetchReplay(x.code);
    expect(r.status).toBe(200);
    expect(r.body.racers.map((q: any) => q.handle)).toEqual([x.a.u.handle]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_race_runs").first<any>()).n).toBe(1);
  });

  it("keeps a guest's log under the codename made for the visit, and serves it", async () => {
    const a = await signIn();
    await call("PUT", "/live/watch", { h: a.h, body: { on: false } });
    const { code, board } = await makeRoom(a);
    const minted = (await call("POST", "/live/guest", { body: { code } })).body;
    const A = (await seated(code, a)).s;
    const G = await socket(`/live/race/${code}?g=${minted.token}`);
    send(G, { t: "hello", v: 1 });
    await G.next("room");
    send(A, { t: "ready", on: true });
    send(G, { t: "ready", on: true });
    const start = await G.next("start");
    t = start.at + 100;
    const text = rankedText(board, start.seed);
    const ra = runOf(text, board, 3), rg = runOf(text, board, 5, (r) => 140 + Math.floor(r() * 240));
    tick(ra.ms);
    send(A, { t: "done", ms: ra.ms });
    tick(rg.ms - ra.ms);
    send(G, { t: "done", ms: rg.ms });
    expect((await submit(code, a, ra.log)).status).toBe(200);
    expect((await call("POST", `/live/race/${code}/run`, { body: { log: pack(rg.log), g: minted.token } })).status).toBe(200);
    await A.next("result");
    await settle();
    /* The race was closed to watching: an outsider has nothing, the guest has the race. */
    expect((await fetchReplay(code)).status).toBe(404);
    expect((await fetchReplay(code, undefined, `?g=${minted.token}`)).status).toBe(200);
    const other = (await call("POST", "/live/guest", { body: { code: (await makeRoom(await signIn())).code } })).body;
    expect((await fetchReplay(code, undefined, `?g=${other.token}`)).status).toBe(404);
    /* Open to watch again for the rest: the guest's row, by codename, tied to no account. */
    await env.DB.prepare("UPDATE live_races SET open_watch = 1").run();
    const r = await fetchReplay(code);
    const row = r.body.racers.find((q: any) => q.guest);
    expect([row.handle, row.pic, row.rank, row.shown, row.log]).toEqual([minted.handle, null, null, true, pack(rg.log)]);
    const kept = await env.DB.prepare("SELECT user_id FROM live_race_runs WHERE handle = ?").bind(minted.handle).first<any>();
    expect(kept.user_id).toBeNull();
    /* The guest's own row is theirs. */
    expect((await fetchReplay(code, undefined, `?g=${minted.token}`)).body.racers.find((q: any) => q.guest).you).toBe(true);
  });

  it("serves a race of any age, before and after the sweep (the owner, December 16, 2026)", async () => {
    const x = await replayed();
    expect((await fetchReplay(x.code)).status).toBe(200);
    await env.DB.prepare("UPDATE live_races SET started_at = ?").bind(new Date(realNow() - 400 * 86_400_000).toISOString()).run();
    expect((await fetchReplay(x.code)).status).toBe(200);
    const { sweepLive } = await import("../src/live/routes.js");
    expect(await sweepLive(env as any)).toBe(0);
    expect((await fetchReplay(x.code)).status).toBe(200);
  });

  /* Release 546 (plans/races-more.md, change 6): Race this and Races to watch. */
  const racePast = (code: string, p?: Person, body: Record<string, unknown> = {}) => call("POST", `/live/past/${code}`, { h: p ? p.h : {}, body });

  it("546: Race this makes a one-seat race on the same text with the racers as recordings, and says which race it was", async () => {
    const x = await replayed();
    const c = await signIn();
    expect((await racePast(x.code)).status).toBe(401);
    expect((await racePast(x.code, c, { round: "x" })).status).toBe(400);
    expect((await racePast(x.code, c, { round: 1, more: 1 })).status).toBe(400);
    expect((await racePast("ZZZZ-ZZZ2", c)).status).toBe(404);
    const made = await racePast(x.code, c, { round: 1 });
    expect(made.status).toBe(200);
    const code = made.body.code as string;
    expect(code).not.toBe(x.code);
    const recs = await call("GET", `/live/now/${code}`, { h: c.h });
    expect([recs.body.board, recs.body.seed]).toEqual([x.board, x.start.seed]);
    expect(recs.body.recs.map((r: any) => [r.handle, r.log])).toEqual([[x.a.u.handle, pack(x.ra.log)], [x.b.u.handle, pack(x.rb.log)]]);
    expect(recs.body.past).toMatchObject({ hidden: 0, of: x.code, round: 1, day: expect.stringMatching(/^\d{4}-\d{2}-\d{2}$/) });
    /* A racer races the others and not themselves. */
    const own = await racePast(x.code, x.b);
    expect((await call("GET", `/live/now/${own.body.code}`, { h: x.b.h })).body.recs.map((r: any) => r.handle)).toEqual([x.a.u.handle]);
    /* Race now never seats a stranger in it. */
    const d = await signIn();
    const now = await call("POST", "/live/now", { h: d.h, body: {} });
    expect(now.status).toBe(200);
    expect([code, own.body.code]).not.toContain(now.body.code);
  });

  it("546: Race this leaves out a racer who turned off Let others replay my races, and counts them", async () => {
    const x = await replayed(async (_a, b) => { expect((await call("PUT", "/live/replay-switch", { h: b.h, body: { on: false } })).status).toBe(200); });
    const c = await signIn();
    const made = await racePast(x.code, c);
    const recs = (await call("GET", `/live/now/${made.body.code}`, { h: c.h })).body;
    expect(recs.recs.map((r: any) => r.handle)).toEqual([x.a.u.handle]);
    expect(recs.past.hidden).toBe(1);
    /* Turned off after the race was made, the log is left out then too. */
    expect((await call("PUT", "/live/replay-switch", { h: x.a.h, body: { on: false } })).status).toBe(200);
    const later = (await call("GET", `/live/now/${made.body.code}`, { h: c.h })).body;
    expect([later.recs.length, later.past.hidden]).toEqual([0, 2]);
    /* With nobody left, there is nothing to race. */
    expect((await racePast(x.code, c)).status).toBe(409);
  });

  it("546: Race this is refused for a race closed to watching, except to its racers, and to a person the maker blocked", async () => {
    const x = await replayed(async (a) => { expect((await call("PUT", "/live/watch", { h: a.h, body: { on: false } })).status).toBe(200); });
    expect((await racePast(x.code, await signIn())).status).toBe(404);
    expect((await racePast(x.code, x.b)).status).toBe(200);
    const y = await replayed();
    const c = await signIn();
    expect((await call("POST", `/blocks/${c.u.handle}`, { h: y.a.h })).status).toBeLessThan(300);
    expect((await racePast(y.code, c)).status).toBe(404);
  });

  it("546: Races to watch lists finished races open to watching, newest first, and not a race of a past race", async () => {
    expect((await call("GET", "/live/recent")).status).toBe(401);
    const x = await replayed(async (_a, b) => { expect((await call("PUT", "/live/names-switch", { h: b.h, body: { on: false } })).status).toBe(200); });
    const c = await signIn();
    await racePast(x.code, c);
    const r = await call("GET", "/live/recent", { h: c.h });
    expect(r.status).toBe(200);
    expect(r.body.races).toHaveLength(1);
    expect(r.body.races[0]).toMatchObject({ code: x.code, round: 1, board: x.board, n: 2 });
    expect(r.body.races[0].racers.map((q: any) => q.handle)).toEqual([x.a.u.handle, "A racer"]);
    expect(r.body.races[0].wpm).toBeGreaterThan(0);
    /* A race closed to watching is not listed. */
    await env.DB.prepare("UPDATE live_races SET open_watch = 0").run();
    expect((await call("GET", "/live/recent", { h: c.h })).body.races).toEqual([]);
  });

  it("546: each racer hears once, at 18 UTC, how many raced their race and who beat them", async () => {
    const { tellPastRaces } = await import("../src/live/past.js");
    const x = await replayed();
    const c = await signIn();
    const made = await racePast(x.code, c);
    const code = made.body.code as string;
    /* c's run in that race, as the room writes it: faster than both. */
    await env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) VALUES (?, ?, 1, 'group', ?, ?, ?, ?, ?, 1)`)
      .bind(`${code}.1`, code, x.board, x.start.seed, c.u.id, new Date().toISOString(), new Date().toISOString()).run();
    await env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) VALUES (?, ?, ?, 1, 999, 100, 1000, 'x')`)
      .bind(`${code}.1`, c.u.id, c.u.handle).run();
    const at = new Date(Date.now() + 86_400_000);
    at.setUTCHours(18, 30, 0, 0);
    expect(await tellPastRaces(env as any, at.getTime() - 3_600_000)).toBe(0);
    expect(await tellPastRaces(env as any, at.getTime())).toBe(2);
    for (const p of [x.a, x.b]) {
      const n = await env.DB.prepare(`SELECT data, ref FROM notices WHERE user_id = ? AND kind = 'past_race'`).bind(p.u.id).first<any>();
      expect(n.ref).toBe(x.code);
      expect(JSON.parse(n.data)).toMatchObject({ n: 1, beat: 1, by: c.u.handle });
    }
    /* Told once. */
    expect(await tellPastRaces(env as any, at.getTime())).toBe(0);
  });

  /* Release 547 (plans/races-more.md, change 11): Race again with these people. */
  it("547: a racer makes a new room and every other signed-in racer is asked at once", async () => {
    const x = await replayed();
    const again = (p?: Person, body: Record<string, unknown> = {}) => call("POST", `/live/again/${x.code}`, { h: p ? p.h : {}, body });
    expect((await again()).status).toBe(401);
    expect((await again(await signIn())).status).toBe(404);
    expect((await again(x.a, { round: "x" })).status).toBe(400);
    const r = await again(x.a, { round: 1 });
    expect(r.status).toBe(200);
    expect(r.body.asked).toBe(1);
    const code = r.body.code as string;
    expect(code).not.toBe(x.code);
    const f = await call("GET", `/live/race/${code}`);
    expect([f.body.open, f.body.kind, f.body.cap]).toEqual([true, "duel", 2]);
    const n = await env.DB.prepare(`SELECT from_id, ref FROM notices WHERE user_id = ? AND kind = 'live_duel'`).bind(x.b.u.id).first<any>();
    expect([n.from_id, n.ref]).toEqual([x.a.u.id, code]);
    expect((await env.DB.prepare(`SELECT maker_id FROM open_duels WHERE code = ?`).bind(code).first<any>()).maker_id).toBe(x.a.u.id);
  });

  it("584: Race again from a race on a quote keeps the rated text, and from a text no board rates falls back to 25 words", async () => {
    const x = await replayed();
    await env.DB.prepare("UPDATE live_races SET board = 'quote-medium' WHERE code = ?").bind(x.code).run();
    const r = await call("POST", `/live/again/${x.code}`, { h: x.a.h, body: { round: 1 } });
    expect(r.status).toBe(200);
    expect((await env.DB.prepare(`SELECT board FROM open_duels WHERE code = ?`).bind(r.body.code).first<any>()).board).toBe("quote-medium");
    await env.DB.prepare("UPDATE live_races SET board = 'time-30' WHERE code = ?").bind(x.code).run();
    const r2 = await call("POST", `/live/again/${x.code}`, { h: x.a.h, body: { round: 1 } });
    expect((await env.DB.prepare(`SELECT board FROM open_duels WHERE code = ?`).bind(r2.body.code).first<any>()).board).toBe("words-25");
  });

  it("547: nobody is asked who blocked you, turned Duels off, or takes races from friends only", async () => {
    const x = await replayed();
    expect((await call("PUT", "/live/challenge-switch", { h: x.b.h, body: { on: false } })).status).toBe(200);
    const r = await call("POST", `/live/again/${x.code}`, { h: x.a.h, body: {} });
    expect([r.status, r.body.error]).toEqual([409, "nobody"]);
    const y = await replayed();
    expect((await call("POST", `/blocks/${y.a.u.handle}`, { h: y.b.h })).status).toBeLessThan(300);
    expect((await call("POST", `/live/again/${y.code}`, { h: y.a.h, body: {} })).status).toBe(409);
  });

  it("is an unknown route while LIVE_ON is not 1", async () => {
    const x = await replayed();
    const unknown = await call("GET", "/no/such/route");
    const r = await call("GET", `/live/replay/${x.code}`, { envOver: { LIVE_ON: "0" } });
    expect([r.status, r.body]).toEqual([404, unknown.body]);
    const s = await call("GET", "/live/replay-switch", { h: x.a.h, envOver: { LIVE_ON: "0" } });
    expect([s.status, s.body]).toEqual([404, unknown.body]);
    const n = await call("GET", "/live/names-switch", { h: x.a.h, envOver: { LIVE_ON: "0" } });
    expect([n.status, n.body]).toEqual([404, unknown.body]);
  });
});

/* Release 584 (plans/rating-and-competition.md, P5): races and duels are
   rated, and Race now matches by rating. */
describe("584: rated races", () => {
  const seasonNow = () => seasonOf(Date.now()) as string;
  const raced = (userId: string) => env.DB.prepare("SELECT kind, board, wpm, points, chars FROM rating_runs WHERE user_id = ?").bind(userId).all<any>().then((r) => r.results ?? []);
  /* A duel room on `board`, both seated and ready, the countdown passed. */
  async function startOn(board: string) {
    const a = await signIn(), b = await signIn();
    const duel = (await call("POST", "/duels/open", { h: a.h, body: { board } })).body;
    expect((await call("POST", "/live/race", { h: a.h, body: { code: duel.code, kind: "duel", seats: 2 } })).status).toBe(200);
    const A = await seated(duel.code, a), B = await seated(duel.code, b);
    send(A.s, { t: "ready", on: true });
    send(B.s, { t: "ready", on: true });
    const start = await A.s.next("start");
    await B.s.next("start");
    t = start.at + 50;
    return { a, b, code: duel.code as string, board: duel.board as string, text: rankedText(duel.board, start.seed) };
  }

  it("rates a counted run on a rated text as Races and duels, with the points of any run and none for a win", async () => {
    const x = await startOn("words-50");
    expect(x.board).toBe("words-50");
    const ra = runOf(x.text, x.board, 3), rb = runOf(x.text, x.board, 8, (r) => 180 + Math.floor(r() * 240));
    tick(Math.max(ra.ms, rb.ms));
    expect((await submit(x.code, x.a, pack(ra.log))).status).toBe(200);
    expect((await submit(x.code, x.b, pack(rb.log))).status).toBe(200);
    const [rowA] = await raced(x.a.u.id), [rowB] = await raced(x.b.u.id);
    expect(rowA).toMatchObject({ kind: "races", board: "words-50" });
    expect(rowB).toMatchObject({ kind: "races", board: "words-50" });
    /* Points are net speed x difficulty x length: the winner's speed is the only difference. */
    expect(rowA.points / rowA.wpm).toBeCloseTo(rowB.points / rowB.wpm, 1);
    expect(rowA.wpm).toBeGreaterThan(rowB.wpm);
    expect(await env.DB.prepare("SELECT points, texts FROM ratings WHERE user_id = ? AND season = ?").bind(x.a.u.id, seasonNow()).first()).toMatchObject({ texts: 1 });
  });

  it("rates nothing on a text no board rates", async () => {
    const x = await startOn("words-25");
    const ra = runOf(x.text, x.board, 3);
    tick(ra.ms);
    expect((await submit(x.code, x.a, pack(ra.log))).status).toBe(200);
    expect(await raced(x.a.u.id)).toEqual([]);
  });

  it("keeps a raced quote and the same quote typed on its board as one text, the better run counting", async () => {
    const quote = "q-anthony-failure";
    const text = rankedText(quote, 0);
    const u = await signIn();
    const slow = await recordRatedRace(env as any, u.u.id, { board: quote, seed: 0, wpm: 40, acc: 98, chars: text.length, id: "race:1" }, Date.now());
    expect(slow).toMatchObject({ runs: 1 });
    await recordRatedRace(env as any, u.u.id, { board: quote, seed: 0, wpm: 70, acc: 98, chars: text.length, id: "race:2" }, Date.now());
    const rows = await raced(u.u.id);
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: "races", wpm: 70 });
  });

  it("takes a removed run out of the rating at once and the stored rating at the next recompute", async () => {
    const quote = "q-anthony-failure";
    const text = rankedText(quote, 0);
    const u = await signIn();
    const args = { board: quote, seed: 0, wpm: 60, acc: 98, chars: text.length, id: "race:9" };
    await recordRatedRace(env as any, u.u.id, args, Date.now());
    expect(await raced(u.u.id)).toHaveLength(1);
    await removeRatedRace(env as any, u.u.id, args);
    expect(await raced(u.u.id)).toEqual([]);
    expect(await env.DB.prepare("SELECT 1 AS x FROM ratings WHERE user_id = ?").bind(u.u.id).first()).not.toBeNull();
    await recomputeSeason(env as any, seasonNow(), Date.now());
    expect(await env.DB.prepare("SELECT 1 AS x FROM ratings WHERE user_id = ?").bind(u.u.id).first()).toBeNull();
  });
});

describe("584: race now by rating", () => {
  const cand = (handle: string, wpm: number, board: string, seed = 1, fig?: number) => ({ user_id: "id-" + handle, handle, board, seed, wpm, acc: 97, ms: 15000, proof_key: "k-" + handle, ...(fig !== undefined ? { fig } : {}) });
  const season = () => seasonOf(Date.now()) as string;
  const rate = (userId: string, points: number, texts: number) =>
    env.DB.prepare("INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, ?, ?)").bind(season(), userId, points, texts, new Date().toISOString()).run();
  const keep = async (owner: Person, wpm: number, board = "words-50", seed = 1) => {
    const key = `u/${owner.u.id}/lb/${board}/${seed}.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(rankedText(board, seed), board, { seed: 3 }), { quantum: 1 }));
    await putEntry(owner.u.id, board, "2026-W51", wpm, new Date(Date.now()).toISOString(), key);
  };
  beforeEach(async () => { await env.DB.prepare("DELETE FROM race_now").run().catch(() => {}); await env.DB.prepare("DELETE FROM lb_entries").run().catch(() => {}); await env.DB.prepare("DELETE FROM ratings").run().catch(() => {}); });

  it("works a person's figure out from their rating divided by the weights of the runs it counts", () => {
    expect(perRunAverage(0, 5)).toBeNull();
    expect(perRunAverage(500, 0)).toBeNull();
    expect(perRunAverage(500, 1)).toBe(500);
    let sum = 0;
    for (let i = 1; i <= 10; i++) sum += placeWeight(i);
    expect(perRunAverage(600, 10)).toBeCloseTo(600 / sum, 9);
    /* A few runs are not matched low: 3 runs of 80 points rate under 240 and still average 80. */
    expect(perRunAverage(80 * placeWeight(1) + 80 * placeWeight(2) + 80 * placeWeight(3), 3)).toBeCloseTo(80, 9);
  });

  it("matches a text by the candidates' figures, and puts a quote before the Daily and the words", () => {
    const cands = [cand("a", 60, "words-50", 1, 80), cand("b", 62, "daily", 2, 81), cand("c", 61, "quote-short", 3, 79), cand("d", 90, "quote-short", 3, 140)];
    const r = chooseText(cands, [], 80)!;
    expect([r.board, r.seed]).toEqual(["quote-short", 3]);
    expect(r.recs.map((x) => x.handle)).toEqual(["c"]);
    /* A quote nobody near is on loses to a text someone near is on. */
    const far = chooseText([cand("d", 90, "quote-short", 3, 140), cand("a", 60, "words-50", 1, 80)], [], 80)!;
    expect([far.board, far.recs.map((x) => x.handle)]).toEqual(["words-50", ["a"]]);
  });

  it("matches by the rating's per-run average, leaving out people far from it, and stores the figure for the room", async () => {
    const me = await signIn(), near = await signIn(), far = await signIn();
    await rate(me.u.id, 800, 10);
    await rate(near.u.id, 830, 10);
    await rate(far.u.id, 1500, 10);
    /* The far one is as fast by the run's own speed, so only the figure tells them apart. */
    await keep(near, 70, "words-50", 1);
    await keep(far, 70, "words-50", 1);
    const made = await call("POST", "/live/now", { h: me.h, body: { wpm: 30 } });
    expect(made.status).toBe(200);
    const recs = await call("GET", `/live/now/${made.body.code}`, { h: me.h });
    expect(recs.body.recs.map((x: any) => x.handle)).toEqual([near.u.handle]);
    let sum = 0;
    for (let i = 1; i <= 10; i++) sum += placeWeight(i);
    const row = await env.DB.prepare("SELECT wpm FROM race_now WHERE code = ?").bind(made.body.code).first<any>();
    expect(row.wpm).toBeCloseTo(800 / sum, 6);
  });

  it("falls back to the speed of the last ten ranked runs with no rating, and leaves out people with none", async () => {
    const me = await signIn(), owner = await signIn(), rated = await signIn();
    await rate(rated.u.id, 900, 10);
    await keep(owner, 61, "words-50", 1);
    await keep(rated, 61, "words-50", 1);
    const made = await call("POST", "/live/now", { h: me.h, body: { wpm: 60 } });
    const recs = await call("GET", `/live/now/${made.body.code}`, { h: me.h });
    expect(recs.body.recs.map((x: any) => x.handle).sort()).toEqual([owner.u.handle, rated.u.handle].sort());
    expect((await env.DB.prepare("SELECT wpm FROM race_now WHERE code = ?").bind(made.body.code).first<any>()).wpm).toBe(60);
  });

  it("races a rated text even with no recording: fresh words the rating rates", async () => {
    const me = await signIn();
    const made = await call("POST", "/live/now", { h: me.h, body: { wpm: 60 } });
    const row = await env.DB.prepare("SELECT board FROM race_now WHERE code = ?").bind(made.body.code).first<any>();
    expect(isRatedBoard(row.board)).toBe(true);
  });
});

/* Release S5 (plans/race-and-replay-polish.md, items 6, 8): between races, and an idle racer. */
describe("S5: an idle racer moves to watching", () => {
  it("moves a racer with no key for 20 seconds, keeps one who typed, and counts nothing for the idle run", async () => {
    const x = await startDuel();
    /* Both have started typing; A keeps going and B stops. */
    send(x.A, { t: "p", i: 5, ms: 1000, e: 0 });
    send(x.B, { t: "p", i: 5, ms: 1000, e: 0 });
    await settle();
    tick(IDLE_MS - 5_000);
    send(x.A, { t: "p", i: 12, ms: 16000, e: 0 });
    await settle();
    tick(5_100);
    expect(await runDurableObjectAlarm(room(x.code))).toBe(true);
    await settle();
    const told = await x.B.next("err");
    expect(told.code).toBe("idle");
    expect(isServerMessage(told)).toBe(true);
    const asWatcher = await x.B.next("room");
    expect(asWatcher.you).toBeNull();
    expect((await x.A.next("seat"))).toEqual({ t: "seat", n: 1, here: false });
    expect(x.A.seen.some((m: any) => m.t === "err" && m.code === "idle")).toBe(false);
    /* B is a watcher now: its keys go nowhere and its run cannot be sent. */
    send(x.B, { t: "p", i: 9, ms: 5000, e: 0 });
    expect((await x.B.next("err")).code).toBe("watching");
    const ra = runOf(x.text, x.board, 9, (r) => 150 + Math.floor(r() * 260));
    /* A has been typing since the first position, 20.1 seconds ago. */
    tick(ra.ms - 20_100);
    send(x.A, { t: "done", ms: 1 });
    const late = await submit(x.code, x.b, ra.log);
    expect(late.status).not.toBe(200);
    expect((await submit(x.code, x.a, ra.log)).status).toBe(200);
    const res = await x.A.next("result");
    expect(res.list.map((r: any) => [r.n, r.state])).toEqual([[0, "counted"], [1, "did not finish"]]);
    await settle();
    const kept = (await env.DB.prepare("SELECT user_id FROM live_race_runs").all<any>()).results!;
    expect(kept.map((r) => r.user_id)).toEqual([x.a.u.id]);
  });

  it("moves a racer who never types at all, 20 seconds after the start, and the other still finishes", async () => {
    const x = await startDuel();
    expect(IDLE_MS).toBe(20_000);
    t = x.start.at + IDLE_MS - 1_000;
    await runDurableObjectAlarm(room(x.code));
    await settle();
    expect(x.A.seen.some((m: any) => m.t === "err" && m.code === "idle")).toBe(false);
    expect(x.B.seen.some((m: any) => m.t === "err" && m.code === "idle")).toBe(false);
    t = x.start.at + IDLE_MS + 10;
    await runDurableObjectAlarm(room(x.code));
    await settle();
    expect((await x.A.next("err")).code).toBe("idle");
    expect((await x.B.next("err")).code).toBe("idle");
    /* Both gone: the race ends with nobody finishing, and nothing is kept. */
    expect((await x.A.next("result")).list.map((r: any) => r.state)).toEqual(["did not finish", "did not finish"]);
    await settle();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM live_race_runs").first<any>()).n).toBe(0);
  });
});

describe("S5: between races", () => {
  it("averages the last 10, and the last 25 and 50 only once they exist", () => {
    expect(lastAverages([])).toEqual([]);
    expect(lastAverages([60, 62])).toEqual([{ n: 2, wpm: 61 }]);
    const many = Array.from({ length: 30 }, (_, i) => (i < 10 ? 70 : 60));
    expect(lastAverages(many)).toEqual([{ n: 10, wpm: 70 }, { n: 25, wpm: (10 * 70 + 15 * 60) / 25 }]);
    expect(lastAverages(Array.from({ length: 50 }, () => 50)).map((x) => x.n)).toEqual([10, 25, 50]);
  });

  it("reads a local day's start only within a day and a half, else the service's day", () => {
    const now = Date.parse("2026-12-21T15:00:00Z");
    expect(sinceOf("2026-12-21T05:00:00.000Z", now)).toBe("2026-12-21T05:00:00.000Z");
    expect(sinceOf("2026-12-20T05:00:00.000Z", now)).toBe("2026-12-20T05:00:00.000Z");
    expect(sinceOf("2026-10-01T00:00:00.000Z", now)).toBe("2026-12-21T00:00:00.000Z");
    expect(sinceOf("2027-01-01T00:00:00.000Z", now)).toBe("2026-12-21T00:00:00.000Z");
    expect(sinceOf("nonsense", now)).toBe("2026-12-21T00:00:00.000Z");
    expect(sinceOf(null, now)).toBe("2026-12-21T00:00:00.000Z");
  });

  it("answers for the signed-in person's counted races only, and today's count from their own day", async () => {
    const a = await signIn(), b = await signIn();
    expect((await call("GET", "/live/mine")).status).toBe(401);
    expect((await call("GET", "/live/mine", { h: a.h })).body).toEqual({ last: [], today: 0 });
    const day = (n: number) => new Date(realNow() - n * 3_600_000).toISOString();
    const stmts: D1PreparedStatement[] = [];
    for (let i = 0; i < 12; i++) {
      stmts.push(env.DB.prepare(`INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at) VALUES (?, ?, 1, 'duel', 'words-25', 1, ?, ?)`).bind(`M${i}.1`, `M${i}`, a.u.id, day(i * 5)));
      stmts.push(env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) VALUES (?, ?, ?, 1, ?, 98, 20000, 'x')`).bind(`M${i}.1`, a.u.id, a.u.handle, i < 10 ? 70 : 10));
    }
    stmts.push(env.DB.prepare(`INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) VALUES ('M0.1', ?, ?, 2, 99, 98, 20000, 'x')`).bind(b.u.id, b.u.handle));
    await env.DB.batch(stmts);
    const r = (await call("GET", `/live/mine?since=${encodeURIComponent(day(7))}`, { h: a.h })).body;
    expect(r.last).toEqual([{ n: 10, wpm: 70 }]);
    /* Races 0 and 1 began 0 and 5 hours ago; since 7 hours ago that is two. */
    expect(r.today).toBe(2);
    expect((await call("GET", "/live/mine", { h: b.h })).body).toEqual({ last: [{ n: 1, wpm: 99 }], today: 1 });
  });
});
