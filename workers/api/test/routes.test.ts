import { SELF, env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
});

const signIn = async () => {
  const u = await resolveUser(env, "google", { providerUserId: "1", email: "a@example.com", name: "A", avatarUrl: null });
  const { token } = await mintSession(env, u.id, "test");
  return { u, token };
};

describe("routes", () => {
  it("GET /health is public", async () => {
    const r = await SELF.fetch("https://api.test/health");
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
  });

  it("GET /auth/me is 401 without a session", async () => {
    const r = await SELF.fetch("https://api.test/auth/me");
    expect(r.status).toBe(401);
    expect((await r.json<any>()).error).toBe("unauthenticated");
  });

  it("GET /auth/me returns the user, providers and expiresAt", async () => {
    const { token } = await signIn();
    const r = await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${token}` } });
    expect(r.status).toBe(200);
    const body = await r.json<any>();
    expect(body.user.email).toBe("a@example.com");
    expect(body.user.providers).toEqual(["google"]);
    // Returned so the client sizes its offline grace from the truth
    // rather than assuming the default TTL.
    expect(typeof body.expiresAt).toBe("string");
  });

  it("a revoked session stops working immediately", async () => {
    const { token } = await signIn();
    await SELF.fetch("https://api.test/auth/logout", {
      method: "POST", headers: { Authorization: `Bearer ${token}` },
    });
    const r = await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${token}` } });
    expect(r.status).toBe(401);
  });

  it("logout is idempotent — signing out with no session still succeeds", async () => {
    // Browsers always send Origin on POST, so this is the real shape of
    // "already signed out, clicked sign out again".
    const r = await SELF.fetch("https://api.test/auth/logout", {
      method: "POST", headers: { Origin: "https://guerillatype.com" },
    });
    expect(r.status).toBe(200);
  });

  it("a state-changing request with NO Origin and no bearer token is refused", async () => {
    // Not a browser request. Fail closed rather than guess.
    const r = await SELF.fetch("https://api.test/auth/logout", { method: "POST" });
    expect(r.status).toBe(403);
  });

  it("logout-all revokes every session for the user", async () => {
    const { u } = await signIn();
    const a = await mintSession(env, u.id, "laptop");
    const b = await mintSession(env, u.id, "phone");
    await SELF.fetch("https://api.test/auth/logout-all", {
      method: "POST", headers: { Authorization: `Bearer ${a.token}` },
    });
    for (const t of [a.token, b.token]) {
      const r = await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${t}` } });
      expect(r.status).toBe(401);
    }
  });

  it("the raw session token is never stored", async () => {
    const { token } = await signIn();
    const row = await env.DB.prepare("SELECT id FROM sessions").first<any>();
    expect(row.id).not.toBe(token);
    expect(row.id).toMatch(/^[a-f0-9]{64}$/); // sha256 hex
  });

  it("rejects an unknown provider", async () => {
    const r = await SELF.fetch("https://api.test/auth/login?provider=facebook");
    expect(r.status).toBe(400);
  });

  it("404s an unknown path", async () => {
    expect((await SELF.fetch("https://api.test/nope")).status).toBe(404);
  });

  it("a local dev origin is NOT trusted by a production-configured Worker", async () => {
    // The origin list used to include the localhost ports unconditionally.
    for (const origin of ["http://localhost:8765", "http://localhost:8080", "http://127.0.0.1:8765"]) {
      const r = await SELF.fetch("https://api.test/auth/logout", { method: "POST", headers: { Origin: origin } });
      expect(r.status, origin).toBe(403);
      expect(r.headers.get("Access-Control-Allow-Origin"), origin).toBeNull();
    }
  });

  it("rerolls the handle to another generated one, and only for the signed-in user", async () => {
    const { u, token } = await signIn();
    const h = { Authorization: `Bearer ${token}`, Origin: "https://guerillatype.com" };
    const r = await SELF.fetch("https://api.test/auth/handle/reroll", { method: "POST", headers: h });
    expect(r.status).toBe(200);
    const { handle } = await r.json<any>();
    expect(handle).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}(-[a-f0-9]{4})?$/);
    expect(handle).not.toBe(u.handle);
    const me = await (await SELF.fetch("https://api.test/auth/me", { headers: h })).json<any>();
    expect(me.user.handle).toBe(handle);

    const anon = await SELF.fetch("https://api.test/auth/handle/reroll", {
      method: "POST", headers: { Origin: "https://guerillatype.com" },
    });
    expect(anon.status).toBe(401);
  });

  it("state-changing requests from an untrusted origin are refused", async () => {
    const r = await SELF.fetch("https://api.test/auth/logout", {
      method: "POST", headers: { Origin: "https://evil.example" },
    });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("forbidden_origin");
  });
});

describe("account deletion", () => {
  it("erases the user, their identities, sessions and sync index", async () => {
    const u = await resolveUser(env, "google", { providerUserId: "1", email: "a@example.com", name: null, avatarUrl: null });
    const { token } = await mintSession(env, u.id, "test");
    const h = { Authorization: `Bearer ${token}`, Origin: "https://guerillatype.com" };

    await SELF.fetch(`https://api.test/sync/11111111-2222-4333-8444-555555555555?device=aaaaaaaa-1111-4222-8333-444444444444`,
      { method: "PUT", headers: h, body: "bytes" });

    const del = await SELF.fetch("https://api.test/auth/account", { method: "DELETE", headers: h });
    expect(del.status).toBe(200);

    for (const t of ["users", "identities", "sessions", "profile_blobs"]) {
      const { results } = await env.DB.prepare(`SELECT * FROM ${t}`).all();
      expect(results, `${t} should be empty`).toHaveLength(0);
    }
    // And the session is dead immediately.
    expect((await SELF.fetch("https://api.test/auth/me", { headers: h })).status).toBe(401);
  });

  it("requires a session", async () => {
    const r = await SELF.fetch("https://api.test/auth/account", {
      method: "DELETE", headers: { Origin: "https://guerillatype.com" },
    });
    expect(r.status).toBe(401);
  });
});
