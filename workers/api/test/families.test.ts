import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Family groups (release 70; plans/boards.md, "School features", 70.6 A
   and 70.7 A, with 70.2 A to 70.5 A; src/social/families.ts). The rules
   of a class: the maker ticks the box; a member 13 or older joins with
   their account, a younger child with the code and no account; the
   maker alone sees each member's minutes, speed, accuracy and goal; the
   code works once and ends in seven days; one goal in minutes; the same
   work as a class; anyone can leave at any time. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const SUMMARY = { v: 1, wpm: 31.26, acc: 94.44, mins: 25, done: null };
async function makeFamily(t: Who) {
  const r = await call("POST", "/families", t.h, { adult: true });
  expect(r.status).toBe(201);
  return r.json<{ id: string; name: string; code: string; until: string; goal: number }>();
}
const newCode = async (t: Who, id: string) => (await call("POST", `/families/${id}/code`, t.h)).json<{ code: string; until: string }>();
const joinAnon = async (code: string) => {
  const r = await call("POST", "/families/join", anonHeaders(), { code });
  return { r, body: r.status === 201 ? await r.json<any>() : null };
};
const putKeyed = (p: { member: string; key: string }, summary?: unknown) =>
  call("PUT", "/family-members/me", anonHeaders(), { member: p.member, key: p.key, ...(summary === undefined ? {} : { summary }) });
const view = async (t: Who, id: string) => (await call("GET", `/families/${id}`, t.h)).json<any>();

describe("making a family", () => {
  it("needs an account and the box ticked (70.6 A), and starts with a goal and a code", async () => {
    expect((await call("POST", "/families", anonHeaders(), { adult: true })).status).toBe(401);
    const t = await signIn();
    const r = await call("POST", "/families", t.h, {});
    expect(r.status).toBe(400);
    expect((await r.json<any>()).error).toBe("not_adult");
    const f = await makeFamily(t);
    expect(f.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(f.code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ]{3}-[2-9]{4}$/);
    expect(f.goal).toBe(60);
    const days = (Date.parse(f.until) - Date.now()) / 86_400_000;
    expect(days).toBeGreaterThan(6.9);
    expect(days).toBeLessThan(7.1);
  });

  it("keeps at most three for one account", async () => {
    const t = await signIn();
    for (let i = 0; i < 3; i++) await makeFamily(t);
    expect((await call("POST", "/families", t.h, { adult: true })).status).toBe(409);
  });
});

describe("the code (70.4 A)", () => {
  it("works once", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    const find = await call("POST", "/families/find", anonHeaders(), { code: f.code.toLowerCase() });
    expect(await find.json()).toEqual({ name: f.name, goal: 60 });
    const a = await joinAnon(f.code);
    expect(a.r.status).toBe(201);
    const b = await joinAnon(f.code);
    expect(b.r.status).toBe(404);
    expect((await b.r.json<any>()).error).toBe("no_family");
    expect((await view(t, f.id)).code).toBe(null);
  });

  it("ends in seven days, and New code makes another", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    await env.DB.prepare("UPDATE families SET code_until = ? WHERE id = ?").bind(new Date(Date.now() - 1000).toISOString(), f.id).run();
    expect((await joinAnon(f.code)).r.status).toBe(404);
    expect((await view(t, f.id)).code).toBe(null);
    const c = await newCode(t, f.id);
    expect(c.code).toMatch(/^[A-Z]{3}-[2-9]{4}$/);
    expect((await joinAnon(c.code)).r.status).toBe(201);
  });
});

describe("joining (70.6 A)", () => {
  it("a child joins with the code and no account, and the browser keeps a key", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    const { body } = await joinAnon(f.code);
    expect(body.member).toMatch(/^[A-Za-z0-9_-]{16}$/);
    expect(body.key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body).toMatchObject({ family: f.id, name: f.name, goal: 60, work: null });
    const row = await env.DB.prepare("SELECT * FROM family_members WHERE id = ?").bind(body.member).first<any>();
    expect(row.user_id).toBe(null);
    expect(row.key_hash).toMatch(/^[0-9a-f]{64}$/);
  });

  it("a member 13 or older joins with their account, and no key is made", async () => {
    const t = await signIn(), m = await signIn();
    const f = await makeFamily(t);
    const r = await call("POST", "/families/join", m.h, { code: f.code });
    expect(r.status).toBe(201);
    const body = await r.json<any>();
    expect(body.key).toBeUndefined();
    expect(body.me).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    const row = await env.DB.prepare("SELECT user_id, key_hash FROM family_members WHERE family_id = ?").bind(f.id).first<any>();
    expect(row).toEqual({ user_id: m.u.id, key_hash: null });
    const list = await (await call("GET", "/families", m.h)).json<any>();
    expect(list.joined).toEqual([{ id: f.id, name: f.name, me: body.me, goal: 60, work: null }]);
    /* Their account sends their summary. */
    expect((await call("PUT", `/families/${f.id}/me`, m.h, { summary: SUMMARY })).status).toBe(200);
    expect((await view(t, f.id)).members[0].summary).toEqual({ v: 1, wpm: 31.3, acc: 94.4, mins: 25, done: null });
  });

  it("the maker cannot join their own family", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    const r = await call("POST", "/families/join", t.h, { code: f.code });
    expect(r.status).toBe(409);
  });
});

describe("what the maker sees (70.2 A)", () => {
  it("only minutes, speed, accuracy and the work, and only the maker", async () => {
    const t = await signIn(), o = await signIn();
    const f = await makeFamily(t);
    const { body: c } = await joinAnon(f.code);
    for (const bad of [{ ...SUMMARY, lessons: 3 }, { ...SUMMARY, keys: [] }, { ...SUMMARY, text: "hi" }]) {
      expect((await putKeyed(c, bad)).status).toBe(422);
    }
    const ok = await putKeyed(c, SUMMARY);
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ family: f.id, name: f.name, me: c.me, goal: 60, work: null });
    const v = await view(t, f.id);
    expect(v.members).toEqual([{ id: c.member, name: c.me, summary: { v: 1, wpm: 31.3, acc: 94.4, mins: 25, done: null }, at: expect.any(String) }]);
    expect((await call("GET", `/families/${f.id}`, o.h)).status).toBe(404);
  });

  it("sets one goal, from the list (70.5 A)", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    expect((await call("PUT", `/families/${f.id}/goal`, t.h, { goal: 47 })).status).toBe(422);
    expect((await call("PUT", `/families/${f.id}/goal`, t.h, { goal: 30 })).status).toBe(200);
    expect((await view(t, f.id)).goal).toBe(30);
  });

  it("sets the same kinds of work as a teacher, and a member's browser is handed it", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    const { body: c } = await joinAnon(f.code);
    expect((await call("PUT", `/families/${f.id}/work`, t.h, { work: { kind: "book" } })).status).toBe(422);
    const set = await (await call("PUT", `/families/${f.id}/work`, t.h, { work: { kind: "adaptive" } })).json<any>();
    expect(set.work.work).toEqual({ kind: "adaptive" });
    expect((await (await putKeyed(c)).json<any>()).work).toEqual(set.work);
    await call("DELETE", `/families/${f.id}/work`, t.h);
    expect((await view(t, f.id)).work).toBe(null);
  });
});

describe("leaving and keeping", () => {
  it("anyone can leave at any time, and their summary goes at once", async () => {
    const t = await signIn(), m = await signIn();
    const f = await makeFamily(t);
    const { body: c } = await joinAnon(f.code);
    await putKeyed(c, SUMMARY);
    expect((await call("DELETE", "/family-members/me", anonHeaders(), { member: c.member, key: c.key })).status).toBe(204);
    expect((await putKeyed(c, SUMMARY)).status).toBe(404);
    const { code } = await newCode(t, f.id);
    await call("POST", "/families/join", m.h, { code });
    await call("DELETE", `/families/${f.id}/me`, m.h);
    expect((await view(t, f.id)).members).toEqual([]);
    expect((await call("PUT", `/families/${f.id}/me`, m.h, {})).status).toBe(404);
  });

  it("the maker can take a member out, and close the family, which deletes it", async () => {
    const t = await signIn();
    const f = await makeFamily(t);
    const { body: c } = await joinAnon(f.code);
    await call("DELETE", `/families/${f.id}/members/${c.member}`, t.h);
    expect((await putKeyed(c)).status).toBe(404);
    await call("DELETE", `/families/${f.id}`, t.h);
    expect(await env.DB.prepare("SELECT 1 FROM families WHERE id = ?").bind(f.id).first()).toBe(null);
  });

  it("a member's account deleted takes them out; the maker's takes the family", async () => {
    const t = await signIn(), m = await signIn();
    const f = await makeFamily(t);
    await call("POST", "/families/join", m.h, { code: f.code });
    await call("DELETE", "/auth/account", m.h);
    expect((await view(t, f.id)).members).toEqual([]);
    await call("DELETE", "/auth/account", t.h);
    expect(await env.DB.prepare("SELECT 1 FROM families WHERE id = ?").bind(f.id).first()).toBe(null);
  });

  it("the sweep deletes a family nobody has visited for a year", async () => {
    const t = await signIn();
    const old = await makeFamily(t);
    const kept = await makeFamily(t);
    await joinAnon(old.code);
    await env.DB.prepare("UPDATE families SET visited_at = ? WHERE id = ?").bind(new Date(Date.now() - 366 * 86_400_000).toISOString(), old.id).run();
    await runSweep(env as any);
    const left = await env.DB.prepare("SELECT id FROM families").all<any>();
    expect(left.results.map((r: any) => r.id)).toEqual([kept.id]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM family_members").first<any>()).toEqual({ n: 0 });
  });
});
