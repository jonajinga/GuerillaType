import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { runSweep } from "../src/sweep.js";

/* A private progress link (release 73; src/progress/routes.ts). No
   account: the key handed back when a link is made is the only thing
   that can update or withdraw it. The snapshot holds only what the
   board allowed (73.4 A), and the service refuses anything more. */

const ORIGIN = "https://guerillatype.com";
const API = "https://api.guerillatype.com";
const ctx = { waitUntil() {}, passThroughOnException() {} } as any;
/* Each request from an address of its own, so the limiter never decides
   these tests. */
let sender = 0;
async function call(method: string, path: string, body?: unknown, headers: Record<string, string> = {}) {
  const ip = `198.51.100.${(sender++ % 250) + 1}`;
  const req = new Request(API + path, {
    method,
    headers: { Origin: ORIGIN, "CF-Connecting-IP": ip, ...(body !== undefined ? { "Content-Type": "application/json" } : {}), ...headers },
    body: body === undefined ? undefined : typeof body === "string" ? body : JSON.stringify(body),
  });
  return worker.fetch(req, env as any, ctx);
}
const SNAP = {
  v: 1, wpm: 52.34, acc: 96.41, days: 41,
  keys: [{ k: "q", acc: 88.4, wpm: 31.25 }, { k: ";", acc: 90, wpm: null }, { k: "é", acc: 91, wpm: 40 }],
};
async function make(snapshot: unknown = SNAP) {
  const res = await call("POST", "/progress", { snapshot });
  return { res, body: res.status === 201 ? await res.json<any>() : null };
}
const row = (code: string) => env.DB.prepare("SELECT * FROM progress_links WHERE code = ?").bind(code).first<any>();

describe("a private progress link", () => {
  it("says how long a link lasts", async () => {
    const res = await call("GET", "/progress");
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ days: 30 });
  });

  it("makes a link under a random code, keeping only the snapshot, the day, the end and the key's hash", async () => {
    const { res, body } = await make();
    expect(res.status).toBe(201);
    expect(body.code).toMatch(/^[23456789abcdefghjkmnpqrstuvwxyz]{12}$/);
    expect(body.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
    const today = new Date().toISOString().slice(0, 10);
    expect(body.taken).toBe(today);
    expect(body.expires).toBe(new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
    const cols = (await env.DB.prepare("PRAGMA table_info(progress_links)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["code", "token_hash", "snapshot", "taken", "expires_at"]);
    const r = await row(body.code);
    expect(r.token_hash).toMatch(/^[0-9a-f]{64}$/);
    expect(r.token_hash).not.toContain(body.token);
    expect(JSON.parse(r.snapshot)).toEqual({
      v: 1, wpm: 52.3, acc: 96.4, days: 41,
      keys: [{ k: "q", acc: 88, wpm: 31.3 }, { k: ";", acc: 90, wpm: null }, { k: "é", acc: 91, wpm: 40 }],
    });
    /* Two links are two codes. */
    const again = await make();
    expect(again.body.code).not.toBe(body.code);
  });

  it("refuses anything more than the snapshot: text, keystrokes, a name, a long key, a sixth key", async () => {
    const bad = [
      { ...SNAP, text: "the quick brown fox" },
      { ...SNAP, keystrokes: [1, 2, 3] },
      { ...SNAP, name: "AmberFox123" },
      { ...SNAP, runs: [{ wpm: 50 }] },
      { ...SNAP, keys: [{ k: "th", acc: 80, wpm: 30 }] },
      { ...SNAP, keys: [{ k: " ", acc: 80, wpm: 30 }] },
      { ...SNAP, keys: [{ k: "q", acc: 80, wpm: 30, text: "qu" }] },
      { ...SNAP, keys: [{ k: "q", acc: 80, wpm: 30 }, { k: "q", acc: 70, wpm: 30 }] },
      { ...SNAP, keys: "abcdef".split("").map((k) => ({ k, acc: 80, wpm: 30 })) },
      { ...SNAP, wpm: 9000 },
      { ...SNAP, acc: 101 },
      { ...SNAP, days: 0 },
      { ...SNAP, days: 2.5 },
      { ...SNAP, v: 2 },
      null,
      "a snapshot",
    ];
    const count = async () => (await env.DB.prepare("SELECT COUNT(*) AS n FROM progress_links").first<any>()).n;
    const before = await count();
    for (const s of bad) expect((await make(s)).res.status, JSON.stringify(s)).toBe(422);
    expect((await call("POST", "/progress", "not json")).status).toBe(400);
    expect((await call("POST", "/progress", { snapshot: SNAP, pad: "x".repeat(4000) })).status).toBe(413);
    expect(await count()).toBe(before);
  });

  it("refuses a write from another site, or with no origin at all", async () => {
    expect((await call("POST", "/progress", { snapshot: SNAP }, { Origin: "https://elsewhere.example" })).status).toBe(403);
    const req = new Request(API + "/progress", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ snapshot: SNAP }) });
    expect((await worker.fetch(req, env as any, ctx)).status).toBe(403);
  });

  it("shows the snapshot to anyone with the code, never cached, and nothing else", async () => {
    const { body } = await make();
    const res = await call("GET", `/progress/${body.code}`, undefined, { Cookie: "__Host-gt_session=whatever" });
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(res.headers.get("X-Robots-Tag")).toBe("noindex");
    const got = await res.json<any>();
    expect(Object.keys(got).sort()).toEqual(["expires", "snapshot", "taken"]);
    expect(got.snapshot.wpm).toBe(52.3);
    expect(JSON.stringify(got)).not.toContain(body.token);
    expect(JSON.stringify(got)).not.toMatch(/token|hash/);
    /* A code nobody made, and something that is not a code at all. */
    for (const c of ["abcdefghjkmn", "short", "ABCDEFGHJKMN", "abcdefghjkm0"]) {
      const r = await call("GET", `/progress/${c}`);
      expect(r.status).toBe(404);
      expect((await r.json<any>()).error).toBe("gone");
    }
  });

  it("updates with the key only, and the days start again", async () => {
    const { body } = await make();
    const soon = new Date(Date.now() + 2 * 86_400_000).toISOString();
    await env.DB.prepare("UPDATE progress_links SET expires_at = ?, taken = '2026-01-01' WHERE code = ?").bind(soon, body.code).run();
    const newer = { ...SNAP, wpm: 60, keys: [] };
    const wrong = await call("PUT", `/progress/${body.code}`, { token: "A".repeat(43), snapshot: newer });
    expect(wrong.status).toBe(403);
    expect((await call("PUT", `/progress/${body.code}`, { token: "short", snapshot: newer })).status).toBe(400);
    expect((await call("PUT", `/progress/${body.code}`, { token: body.token, snapshot: { ...newer, text: "x" } })).status).toBe(422);
    expect(JSON.parse((await row(body.code)).snapshot).wpm).toBe(52.3);
    const ok = await call("PUT", `/progress/${body.code}`, { token: body.token, snapshot: newer });
    expect(ok.status).toBe(200);
    const up = await ok.json<any>();
    expect(up.code).toBe(body.code);
    expect(up.taken).toBe(new Date().toISOString().slice(0, 10));
    expect(up.expires).toBe(new Date(Date.now() + 30 * 86_400_000).toISOString().slice(0, 10));
    const seen = await (await call("GET", `/progress/${body.code}`)).json<any>();
    expect(seen.snapshot).toEqual({ v: 1, wpm: 60, acc: 96.4, days: 41, keys: [] });
  });

  it("withdraws with the key only, at once and for good", async () => {
    const { body } = await make();
    expect((await call("DELETE", `/progress/${body.code}`, { token: "B".repeat(43) })).status).toBe(403);
    expect((await call("DELETE", `/progress/${body.code}`, { token: body.token }, { Origin: "https://elsewhere.example" })).status).toBe(403);
    expect(await row(body.code)).not.toBe(null);
    const res = await call("DELETE", `/progress/${body.code}`, { token: body.token });
    expect(res.status).toBe(204);
    expect(await row(body.code)).toBe(null);
    expect((await call("GET", `/progress/${body.code}`)).status).toBe(404);
    /* Withdrawn twice, or updated after: it has ended. */
    expect((await call("DELETE", `/progress/${body.code}`, { token: body.token })).status).toBe(404);
    expect((await call("PUT", `/progress/${body.code}`, { token: body.token, snapshot: SNAP })).status).toBe(404);
  });

  it("ends on its date: gone at once, and deleted by the hourly sweep", async () => {
    const { body } = await make();
    const kept = await make();
    await env.DB.prepare("UPDATE progress_links SET expires_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), body.code).run();
    expect((await call("GET", `/progress/${body.code}`)).status).toBe(404);
    expect((await call("PUT", `/progress/${body.code}`, { token: body.token, snapshot: SNAP })).status).toBe(404);
    await runSweep(env as any);
    expect(await row(body.code)).toBe(null);
    expect(await row(kept.body.code)).not.toBe(null);
  });
});
