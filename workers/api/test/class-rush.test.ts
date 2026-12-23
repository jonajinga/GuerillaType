import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { MAX_PUPILS } from "../../../src/assets/js/social/classes.js";
import { API, anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* A whole class sits down at once, behind one address (the `class-rush`
   gate, scripts/check-class-rush.mjs). The test pool's limiter is not
   the real one, so a stand-in keeps the real numbers: 60 in 60 seconds
   for each key (wrangler.jsonc, SOCIAL_LIMIT). */

beforeEach(clearAll);

function limiter() {
  const used = new Map<string, number[]>();
  return {
    used,
    async limit({ key }: { key: string }) {
      const now = Date.now(), at = (used.get(key) ?? []).filter((t) => now - t < 60_000);
      const success = at.length < 60;
      if (success) at.push(now);
      used.set(key, at);
      return { success };
    },
  };
}

/* A request with no account, from one address, past the stand-in. */
async function from(ip: string, lim: ReturnType<typeof limiter>, path: string, body: unknown): Promise<Response> {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method: "POST", headers: { ...anonHeaders(), "CF-Connecting-IP": ip }, body: JSON.stringify(body) }),
    { ...env, SOCIAL_LIMIT: lim } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return res;
}

async function makeClass() {
  const t = await signIn();
  const r = await call("POST", "/classes", t.h, { adult: true });
  expect(r.status).toBe(201);
  return { t, c: await r.json<{ id: string; code: string }>() };
}
/* A code that no class has: the class's own with its last digit changed. */
const mistyped = (code: string) => code.slice(0, -1) + (code.endsWith("2") ? "3" : "2");

describe("a class joins at once from one address", () => {
  it("lets forty find and join within ten seconds, ten of them after a mistype, and tells the 41st it is full", async () => {
    const { t, c } = await makeClass();
    const lim = limiter(), ip = "203.0.113.7", started = Date.now();
    const pupils = await Promise.all(Array.from({ length: MAX_PUPILS }, async (_, i) => {
      if (i < 10) expect((await from(ip, lim, "/classes/find", { code: mistyped(c.code) })).status).toBe(404);
      expect((await from(ip, lim, "/classes/find", { code: c.code })).status).toBe(200);
      const r = await from(ip, lim, "/classes/join", { code: c.code });
      expect(r.status).toBe(201);
      return r.json<{ me: string }>();
    }));
    expect(Date.now() - started).toBeLessThan(10_000);
    expect(new Set(pupils.map((p) => p.me)).size).toBe(MAX_PUPILS);
    const late = await from(ip, lim, "/classes/join", { code: c.code });
    expect(late.status).toBe(409);
    expect((await late.json<any>()).error).toBe("full");
    const view = await (await call("GET", `/classes/${c.id}`, t.h)).json<any>();
    expect(view.pupils).toHaveLength(MAX_PUPILS);
  });

  it("counts wrong codes apart from the address's other use, and holds an address that goes on", async () => {
    const { c } = await makeClass();
    const lim = limiter(), ip = "203.0.113.8";
    /* Whatever else the address has used up is not the pupils'. */
    for (let i = 0; i < 60; i++) await lim.limit({ key: "ip:" + ip });
    for (let i = 0; i < 150; i++) expect((await from(ip, lim, "/classes/find", { code: mistyped(c.code) })).status).toBe(404);
    let refused = 0;
    for (let i = 0; i < 200 && !refused; i++) {
      const s = (await from(ip, lim, "/classes/find", { code: mistyped(c.code) })).status;
      if (s === 429) refused = s;
    }
    expect(refused).toBe(429);
    expect((await from(ip, lim, "/classes/find", { code: c.code })).status).toBe(429);
    expect((await from("203.0.113.9", lim, "/classes/find", { code: c.code })).status).toBe(200);
  });
});

describe("two who join in the same instant", () => {
  const seed = (id: string, n: number) => env.DB.batch(Array.from({ length: n }, (_, i) => env.DB.prepare(
    "INSERT INTO class_pupils (id, class_id, key_hash, name, joined_at) VALUES (?, ?, 'x', ?, '2026-01-01')",
  ).bind(`seed${i}`, id, `Name ${i}`)));

  it("draws again when another pupil takes the name between the check and the write", async () => {
    const { c } = await makeClass();
    /* The rival: written, under the name just drawn, as the pupil is about to be. */
    await env.DB.prepare(
      `CREATE TRIGGER rival BEFORE INSERT ON class_pupils
        WHEN NEW.id <> 'rival' AND NOT EXISTS (SELECT 1 FROM class_pupils WHERE id = 'rival')
        BEGIN INSERT INTO class_pupils (id, class_id, key_hash, name, joined_at)
          VALUES ('rival', NEW.class_id, 'x', NEW.name, '2026-01-01'); END`,
    ).run();
    try {
      const r = await from("203.0.113.10", limiter(), "/classes/join", { code: c.code });
      expect(r.status).toBe(201);
      const rows = await env.DB.prepare("SELECT name FROM class_pupils WHERE class_id = ?").bind(c.id).all<{ name: string }>();
      expect(new Set(rows.results.map((x) => x.name)).size).toBe(2);
    } finally {
      await env.DB.prepare("DROP TRIGGER rival").run();
    }
  });

  it("never passes forty", async () => {
    const { c } = await makeClass();
    await seed(c.id, MAX_PUPILS - 1);
    const lim = limiter();
    const got = await Promise.all(Array.from({ length: 5 }, () => from("203.0.113.11", lim, "/classes/join", { code: c.code })));
    expect(got.map((r) => r.status).sort()).toEqual([201, 409, 409, 409, 409]);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM class_pupils WHERE class_id = ?").bind(c.id).first<{ n: number }>();
    expect(n?.n).toBe(MAX_PUPILS);
  });
});
