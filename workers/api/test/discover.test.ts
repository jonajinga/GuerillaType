/* Discover (release 203; src/social/discover.ts). Each rule has a test:
   a person two friends share is suggested, with how many and never
   which; a duel, a camp, a speed and a book each give their reason;
   never you, a friend, a request waiting either way, someone blocked
   either way, or someone who turned off Show me in Discover; a person
   is listed once, under the first reason; and at most 50 are sent. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { weekOf } from "../../../src/assets/js/engine/improved.js";

let ipSeq = 0;
const ip = () => `203.5.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), env as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM opt_outs").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => { throw new Error("unexpected outbound fetch: " + String(input)); });
});
afterEach(() => vi.unstubAllGlobals());

const at = () => new Date().toISOString();
const follow = (a: string, b: string) => env.DB.prepare(`INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?) ON CONFLICT DO NOTHING`).bind(a, b, at()).run();
const befriend = async (a: string, b: string) => { await follow(a, b); await follow(b, a); };
const found = async (h: Record<string, string>) => (await call("GET", "/friends/discover", { h })).body;
const handles = (b: any) => b.people.map((p: any) => p.handle);

/* me - f - x: x is a friend of a friend. */
async function trio() {
  const me = await signIn(), f = await signIn(), x = await signIn();
  await befriend(me.u.id, f.u.id);
  await befriend(f.u.id, x.u.id);
  return { me, f, x };
}

describe("Discover", () => {
  it("needs a sign-in", async () => {
    expect((await call("GET", "/friends/discover")).status).toBe(401);
  });

  it("suggests a friend of a friend with how many friends, never which", async () => {
    const { me, f, x } = await trio();
    const b = await found(me.h);
    expect(b.on).toBe(true);
    expect(b.people).toHaveLength(1);
    expect(b.people[0]).toMatchObject({ handle: x.u.handle, reason: "friends", shared: 1 });
    expect(JSON.stringify(b)).not.toContain(f.u.handle);
  });

  it("never shows you, a friend, or a request waiting either way", async () => {
    const { me, f, x } = await trio();
    const b = await found(me.h);
    expect(handles(b)).not.toContain(me.u.handle);
    expect(handles(b)).not.toContain(f.u.handle);
    await follow(me.u.id, x.u.id);
    expect(handles(await found(me.h))).toEqual([]);
    await env.DB.prepare(`DELETE FROM follows WHERE user_id = ? AND follows_id = ?`).bind(me.u.id, x.u.id).run();
    await follow(x.u.id, me.u.id);
    expect(handles(await found(me.h))).toEqual([]);
  });

  it("never shows a blocked person, or anyone to someone they blocked", async () => {
    const { me, x } = await trio();
    await call("POST", `/blocks/${x.u.handle}`, { h: me.h });
    expect(handles(await found(me.h))).toEqual([]);
    expect(handles(await found(x.h))).toEqual([]);
    await call("DELETE", `/blocks/${x.u.handle}`, { h: me.h });
    await call("POST", `/blocks/${me.u.handle}`, { h: x.h });
    expect(handles(await found(me.h))).toEqual([]);
  });

  it("starts on, and Show me in Discover off takes a person out of everyone's list", async () => {
    const { me, x } = await trio();
    expect((await call("GET", "/friends/discover/pref", { h: x.h })).body).toEqual({ on: true });
    expect((await call("PUT", "/friends/discover/pref", { h: x.h, body: { on: false } })).body).toEqual({ on: false });
    expect((await found(x.h)).on).toBe(false);
    expect(handles(await found(me.h))).toEqual([]);
    await call("PUT", "/friends/discover/pref", { h: x.h, body: { on: true } });
    expect(handles(await found(me.h))).toEqual([x.u.handle]);
    expect((await call("PUT", "/friends/discover/pref", { h: x.h, body: { on: "no" } })).status).toBe(400);
  });

  it("people your friends know off, for either, drops the friends reason only", async () => {
    const { me, x } = await trio();
    await call("PUT", "/friends/known", { h: x.h, body: { on: false } });
    expect(handles(await found(me.h))).toEqual([]);
    await call("PUT", "/friends/known", { h: x.h, body: { on: true } });
    await call("PUT", "/friends/known", { h: me.h, body: { on: false } });
    expect(handles(await found(me.h))).toEqual([]);
  });

  it("gives a duel, a camp, a speed and a book their reasons", async () => {
    const me = await signIn(), d = await signIn(), c = await signIn(), s = await signIn(), r = await signIn(), far = await signIn();
    await env.DB.prepare(`INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('d1', ?, ?, 'words-25', 1, ?, ?)`).bind(me.u.id, d.u.id, at(), at()).run();
    await env.DB.prepare(`INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g1', 'Night Owls', ?, ?)`).bind(me.u.id, at()).run();
    for (const u of [me, c]) await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES ('g1', ?, 1, ?)`).bind(u.u.id, at()).run();
    const week = weekOf(Date.now()) as string;
    for (const [u, w] of [[me, 96], [s, 94], [far, 160]] as const) {
      await env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, ?, ?)`).bind(u.u.id, week, w, at()).run();
    }
    await env.DB.prepare(`INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g2', 'Readers', ?, ?)`).bind(r.u.id, at()).run();
    await env.DB.prepare(`INSERT INTO group_readings (id, group_id, starter_id, book, chapters, starts, created_at) VALUES ('r1', 'g1', ?, 'persuasion', 10, '2026-11-23', ?), ('r2', 'g2', ?, 'persuasion', 10, '2026-11-23', ?)`).bind(me.u.id, at(), r.u.id, at()).run();
    for (const [rid, u] of [["r1", me], ["r2", r]] as const) await env.DB.prepare(`INSERT INTO group_reading_progress (reading_id, user_id, ch, done, at) VALUES (?, ?, 1, 0, ?)`).bind(rid, u.u.id, at()).run();
    const by = Object.fromEntries((await found(me.h)).people.map((p: any) => [p.handle, p]));
    expect(by[d.u.handle]).toMatchObject({ reason: "duel" });
    expect(by[c.u.handle]).toMatchObject({ reason: "camp", camp: "Night Owls" });
    expect(by[s.u.handle]).toMatchObject({ reason: "speed", wpm: 94, mine: 96 });
    expect(by[r.u.handle]).toMatchObject({ reason: "reading", book: "persuasion" });
    expect(by[far.u.handle]).toBeUndefined();
  });

  it("lists a person once, under the first reason", async () => {
    const { me, x } = await trio();
    await env.DB.prepare(`INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('d1', ?, ?, 'words-25', 1, ?, ?)`).bind(me.u.id, x.u.id, at(), at()).run();
    const b = await found(me.h);
    expect(b.people).toHaveLength(1);
    expect(b.people[0].reason).toBe("friends");
  });

  it("sends at most 50 people", async () => {
    const me = await signIn();
    const week = weekOf(Date.now()) as string;
    await env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, 100, ?)`).bind(me.u.id, week, at()).run();
    const g = await signIn();
    await env.DB.prepare(`INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g1', 'Big', ?, ?)`).bind(g.u.id, at()).run();
    for (let i = 0; i < 14; i++) {
      const o = await signIn();
      await env.DB.prepare(`INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, ?, ?)`).bind(o.u.id, week, 95 + i / 2, at()).run();
      await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES ('g1', ?, 1, ?)`).bind(o.u.id, at()).run();
    }
    await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES ('g1', ?, 1, ?)`).bind(me.u.id, at()).run();
    const b = await found(me.h);
    expect(b.people.length).toBeLessThanOrEqual(50);
    /* Ten a reason: the camp has 14 and the speed the same 14, so 10 and 4. */
    expect(b.people.filter((p: any) => p.reason === "camp")).toHaveLength(10);
  });
});
