import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { weekOf } from "../src/social/groups.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { STAGES } from "../../../src/assets/js/engine/course.js";

/* Classes (release 75; plans/boards.md, "School features", S.2 A to
   S.6 A; src/social/classes.ts). A teacher's account makes a class after
   ticking the box; pupils join with its code and no account, under a
   name the site picks; a pupil's browser sends only the summary; the
   teacher sets one piece of work; a class is kept until closed or a
   year after its last visit, and a pupil can leave at any time. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const SUMMARY = {
  v: 1, lessons: 12, wpm: 31.26, acc: 94.44, mins: 25, done: null,
  keys: [{ k: "q", acc: 81.4, wpm: 20.25 }, { k: "z", acc: 85, wpm: null }],
};
async function makeClass(t: Who) {
  const r = await call("POST", "/classes", t.h, { adult: true });
  expect(r.status).toBe(201);
  return r.json<{ id: string; name: string; code: string }>();
}
async function joinClass(code: string) {
  const r = await call("POST", "/classes/join", anonHeaders(), { code });
  return { r, body: r.status === 201 ? await r.json<any>() : null };
}
const putMe = (p: { pupil: string; key: string }, summary?: unknown) =>
  call("PUT", "/pupils/me", anonHeaders(), { pupil: p.pupil, key: p.key, ...(summary === undefined ? {} : { summary }) });
const view = async (t: Who, id: string) => (await call("GET", `/classes/${id}`, t.h)).json<any>();

describe("making a class", () => {
  it("needs an account and the box ticked (S.2 A)", async () => {
    expect((await call("POST", "/classes", anonHeaders(), { adult: true })).status).toBe(401);
    const t = await signIn();
    const r = await call("POST", "/classes", t.h, {});
    expect(r.status).toBe(400);
    expect((await r.json<any>()).error).toBe("not_adult");
    const c = await makeClass(t);
    expect(c.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(c.code).toMatch(/^[ABCDEFGHJKMNPQRSTUVWXYZ]{3}-[2-9]{4}$/);
    const list = await (await call("GET", "/classes", t.h)).json<any>();
    expect(list.classes).toEqual([{ id: c.id, name: c.name, code: c.code, pupils: 0, work: null, done: 0 }]);
  });

  it("gives another name on asking, and only to the teacher", async () => {
    const t = await signIn(), o = await signIn();
    const c = await makeClass(t);
    expect((await call("POST", `/classes/${c.id}/name`, o.h)).status).toBe(404);
    const r = await call("POST", `/classes/${c.id}/name`, t.h);
    expect(r.status).toBe(200);
    expect((await r.json<any>()).name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
  });

  it("takes a name back only if the site could have made it", async () => {
    const t = await signIn(), o = await signIn();
    const c = await makeClass(t);
    await call("POST", `/classes/${c.id}/name`, t.h);
    const back = await call("POST", `/classes/${c.id}/name`, t.h, { back: c.name });
    expect(await back.json()).toEqual({ name: c.name });
    expect((await view(t, c.id)).name).toBe(c.name);
    for (const bad of ["Mrs Smith", "amber otter", "Amber", "Amber Otter Club", "", 7, null]) {
      expect((await call("POST", `/classes/${c.id}/name`, t.h, { back: bad })).status).toBe(422);
    }
    expect((await call("POST", `/classes/${c.id}/name`, o.h, { back: c.name })).status).toBe(404);
    expect((await view(t, c.id)).name).toBe(c.name);
  });

  it("keeps at most ten for one account", async () => {
    const t = await signIn();
    for (let i = 0; i < 10; i++) await makeClass(t);
    expect((await call("POST", "/classes", t.h, { adult: true })).status).toBe(409);
  });
});

describe("a pupil joins with the code and no account (S.3 A)", () => {
  it("finds the class by its code, however it is typed, and joins under a generated name", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const loose = c.code.toLowerCase().replace("-", " ");
    const f = await call("POST", "/classes/find", anonHeaders(), { code: loose });
    expect(f.status).toBe(200);
    expect(await f.json()).toEqual({ name: c.name });
    const { r, body } = await joinClass(loose);
    expect(r.status).toBe(201);
    expect(body.pupil).toMatch(/^[A-Za-z0-9_-]{16}$/);
    expect(body.key).toMatch(/^[A-Za-z0-9_-]{43}$/);
    expect(body.name).toBe(c.name);
    expect(body.me).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(body.work).toBe(null);
    const row = await env.DB.prepare("SELECT * FROM class_pupils WHERE id = ?").bind(body.pupil).first<any>();
    expect(Object.keys(row).sort()).toEqual(["at", "class_id", "id", "joined_at", "key_hash", "name", "summary", "week"]);
    expect(row.key_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(row.summary).toBe(null);
  });

  it("says plainly when no class has the code", async () => {
    const r = await call("POST", "/classes/join", anonHeaders(), { code: "ZZZ-9999" });
    expect(r.status).toBe(404);
    expect((await r.json<any>()).error).toBe("no_class");
    expect((await call("POST", "/classes/find", anonHeaders(), { code: "nonsense" })).status).toBe(404);
  });

  it("gives each pupil a name of their own in the class", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const names = new Set<string>();
    for (let i = 0; i < 12; i++) names.add((await joinClass(c.code)).body.me);
    expect(names.size).toBe(12);
  });
});

describe("the summary (S.4 A)", () => {
  it("keeps only the summary, and the teacher sees it with the pupil's name", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    const r = await putMe(p, SUMMARY);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ name: c.name, me: p.me, work: null });
    const v = await view(t, c.id);
    expect(v.pupils).toHaveLength(1);
    expect(v.pupils[0].name).toBe(p.me);
    expect(v.pupils[0].summary).toEqual({
      v: 1, wpm: 31.3, acc: 94.4, mins: 25, done: null, lessons: 12,
      keys: [{ k: "q", acc: 81, wpm: 20.3 }, { k: "z", acc: 85, wpm: null }],
    });
  });

  it("refuses anything more than the summary", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    for (const bad of [
      { ...SUMMARY, text: "the quick brown fox" },
      { ...SUMMARY, runs: [] },
      { ...SUMMARY, keys: [{ k: "ab", acc: 80, wpm: 20 }] },
      { ...SUMMARY, keys: Array.from("abcdef").map((k) => ({ k, acc: 80, wpm: 20 })) },
      { ...SUMMARY, wpm: 900 },
      { ...SUMMARY, wpm: null },
      { ...SUMMARY, mins: 99999 },
    ]) {
      const r = await putMe(p, bad);
      expect(r.status).toBe(422);
    }
    const v = await view(t, c.id);
    expect(v.pupils[0].summary).toBe(null);
  });

  it("counts minutes only in their own week", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    await putMe(p, SUMMARY);
    await env.DB.prepare("UPDATE class_pupils SET week = '2020-01-06' WHERE id = ?").bind(p.pupil).run();
    expect((await view(t, c.id)).pupils[0].summary.mins).toBe(0);
    await putMe(p, SUMMARY);
    expect((await env.DB.prepare("SELECT week FROM class_pupils WHERE id = ?").bind(p.pupil).first<any>()).week).toBe(weekOf());
  });

  it("is the teacher's alone: anyone else is told the class is gone", async () => {
    const t = await signIn(), o = await signIn();
    const c = await makeClass(t);
    expect((await call("GET", `/classes/${c.id}`, o.h)).status).toBe(404);
    expect((await call("GET", `/classes/${c.id}`, anonHeaders())).status).toBe(401);
  });

  it("needs the pupil's own key", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    const wrong = await putMe({ pupil: p.pupil, key: "A".repeat(43) }, SUMMARY);
    expect(wrong.status).toBe(404);
    expect((await wrong.json<any>()).error).toBe("gone");
    expect((await putMe({ pupil: "short", key: p.key }, SUMMARY)).status).toBe(400);
  });
});

describe("the work (S.5 A)", () => {
  it("is one piece at a time, of the kinds allowed, and says who has done it", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: a } = await joinClass(c.code);
    const { body: b } = await joinClass(c.code);
    for (const bad of [{ kind: "stage", stage: 0 }, { kind: "piece", piece: 0 }, { kind: "piece", piece: 99 }, { kind: "stage", stage: STAGES.length + 1 }, { kind: "test", mode: "time", n: 45 }, { kind: "book" }, { kind: "training", extra: 1 }]) {
      expect((await call("PUT", `/classes/${c.id}/work`, t.h, { work: bad })).status).toBe(422);
    }
    for (const ok of [{ kind: "training" }, { kind: "adaptive" }, { kind: "piece", piece: 2 }, { kind: "test", mode: "words", n: 25 }]) {
      expect((await call("PUT", `/classes/${c.id}/work`, t.h, { work: ok })).status).toBe(200);
    }
    const set = await (await call("PUT", `/classes/${c.id}/work`, t.h, { work: { kind: "stage", stage: 1 } })).json<any>();
    expect(set.work.work).toEqual({ kind: "stage", stage: 1 });
    expect(set.work.id).toMatch(/^[A-Za-z0-9_-]{16}$/);
    /* The pupil's browser is handed the work, and says when it is done. */
    expect((await (await putMe(a)).json<any>()).work).toEqual(set.work);
    await putMe(a, { ...SUMMARY, done: set.work.id });
    await putMe(b, SUMMARY);
    const list = await (await call("GET", "/classes", t.h)).json<any>();
    expect(list.classes[0]).toMatchObject({ pupils: 2, done: 1, work: set.work });
    /* New work starts the count again; clearing it leaves none. */
    const again = await (await call("PUT", `/classes/${c.id}/work`, t.h, { work: { kind: "training" } })).json<any>();
    expect(again.work.id).not.toBe(set.work.id);
    expect((await (await call("GET", "/classes", t.h)).json<any>()).classes[0].done).toBe(0);
    await call("DELETE", `/classes/${c.id}/work`, t.h);
    expect((await view(t, c.id)).work).toBe(null);
  });

  it("is set only by the teacher", async () => {
    const t = await signIn(), o = await signIn();
    const c = await makeClass(t);
    expect((await call("PUT", `/classes/${c.id}/work`, o.h, { work: { kind: "training" } })).status).toBe(404);
  });
});

describe("leaving and keeping (S.6 A)", () => {
  it("a pupil leaves at any time, and their summary goes at once", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    await putMe(p, SUMMARY);
    const r = await call("DELETE", "/pupils/me", anonHeaders(), { pupil: p.pupil, key: p.key });
    expect(r.status).toBe(204);
    expect(await env.DB.prepare("SELECT 1 FROM class_pupils WHERE id = ?").bind(p.pupil).first()).toBe(null);
    expect((await putMe(p, SUMMARY)).status).toBe(404);
  });

  it("the teacher can take a pupil out, and close the class, which deletes it", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: a } = await joinClass(c.code);
    const { body: b } = await joinClass(c.code);
    await call("DELETE", `/classes/${c.id}/pupils/${a.pupil}`, t.h);
    expect((await view(t, c.id)).pupils.map((p: any) => p.name)).toEqual([b.me]);
    expect((await putMe(a, SUMMARY)).status).toBe(404);
    await call("DELETE", `/classes/${c.id}`, t.h);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM class_pupils").first<any>()).toEqual({ n: 0 });
    expect((await call("GET", "/classes", t.h).then((r) => r.json<any>())).classes).toEqual([]);
    expect((await putMe(b)).status).toBe(404);
  });

  it("deleting the teacher's account deletes the class", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    await joinClass(c.code);
    expect((await call("DELETE", "/auth/account", t.h)).status).toBeLessThan(300);
    expect(await env.DB.prepare("SELECT 1 FROM classes WHERE id = ?").bind(c.id).first()).toBe(null);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM class_pupils").first<any>()).toEqual({ n: 0 });
  });

  it("the sweep deletes a class nobody has visited for a year, and a visit keeps it", async () => {
    const t = await signIn();
    const old = await makeClass(t);
    const kept = await makeClass(t);
    const { body: p } = await joinClass(kept.code);
    await joinClass(old.code);
    const long = new Date(Date.now() - 366 * 86_400_000).toISOString();
    await env.DB.prepare("UPDATE classes SET visited_at = ?").bind(long).run();
    await putMe(p, SUMMARY);
    await runSweep(env as any);
    const left = await env.DB.prepare("SELECT id FROM classes").all<any>();
    expect(left.results.map((r: any) => r.id)).toEqual([kept.id]);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM class_pupils").first<any>()).toEqual({ n: 1 });
  });

  it("writes the visit once a day, however often the class is read", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    const visited = async () => (await env.DB.prepare("SELECT visited_at FROM classes WHERE id = ?").bind(c.id).first<any>()).visited_at;
    const early = new Date().toISOString().slice(0, 10) + "T00:00:00.000Z";
    await env.DB.prepare("UPDATE classes SET visited_at = ?").bind(early).run();
    await view(t, c.id);
    await putMe(p, SUMMARY);
    expect(await visited()).toBe(early);
    for (const again of [() => view(t, c.id), () => putMe(p, SUMMARY)]) {
      await env.DB.prepare("UPDATE classes SET visited_at = '2026-01-01T00:00:00.000Z'").run();
      await again();
      expect((await visited()) > early).toBe(true);
    }
  });

  it("holds up to forty pupils", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    for (let i = 0; i < 40; i++) await env.DB.prepare(
      "INSERT INTO class_pupils (id, class_id, key_hash, name, joined_at) VALUES (?, ?, 'x', ?, '2026-01-01')",
    ).bind(`p${i}`, c.id, `Name ${i}`).run();
    const { r } = await joinClass(c.code);
    expect(r.status).toBe(409);
  });

  it("gives a page from before pieces the stage its piece is part of, under the same id", async () => {
    const t = await signIn();
    const c = await makeClass(t);
    const { body: p } = await joinClass(c.code);
    for (const [piece, stage] of [[2, 1], [11, 2]]) {
      const set = await (await call("PUT", `/classes/${c.id}/work`, t.h, { work: { kind: "piece", piece } })).json<any>();
      const ask = async (q: string) => (await (await call("PUT", `/pupils/me${q}`, anonHeaders(), { pupil: p.pupil, key: p.key })).json<any>()).work;
      expect(await ask("?pieces=1")).toEqual(set.work);
      expect(await ask("")).toEqual({ ...set.work, work: { kind: "stage", stage } });
    }
  });
});
