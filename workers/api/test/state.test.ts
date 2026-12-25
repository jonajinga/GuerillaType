/* The OAuth state: signed, self-contained, and bound to one browser.
   See src/auth/state.ts for why it is not in a store. */
import { SELF, env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { mintState, verifyState, stateCookieName } from "../src/auth/state.js";
import { b64urlText, hmacSha256, textFromB64url } from "../src/crypto.js";
import { landing, safeRedirectPath } from "../src/auth/routes.js";

const SECRET = env.STATE_SECRET;

/* "name=value" out of a Set-Cookie line, which is what a browser sends back. */
const pair = (setCookie: string) => setCookie.split(";")[0]!;
const callbackRequest = (cookie?: string) =>
  new Request("https://api.test/auth/callback/google", { headers: cookie ? { Cookie: cookie } : {} });

async function sign(payload: object, secret = SECRET): Promise<string> {
  const body = b64urlText(JSON.stringify(payload));
  return `${body}.${await hmacSha256(secret, body)}`;
}
const payloadOf = (state: string) => JSON.parse(textFromB64url(state.slice(0, state.lastIndexOf("."))));

/* Return paths that must never leave the site. The tab, LF and CR ones
   are the reason safeRedirectPath parses instead of matching strings: the
   URL parser deletes those characters before it parses, so "/<TAB>/evil"
   becomes "//evil", which is another host. The dot-segment ones normalise
   to a path that itself starts with "//". */
const OFF_SITE = [
  "https://evil.example/", "//evil.example/", "/\\evil.example",
  "/\t/evil.example/phish", "/\n/evil.example/phish", "/\r/evil.example/phish",
  "/.//evil.example/phish", "/%2e//evil.example/phish", "/..//evil.example/phish",
];

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
});
afterEach(() => vi.unstubAllGlobals());

describe("oauth state", () => {
  it("round-trips: a state minted here verifies with its own cookie", async () => {
    const { state, cookie } = await mintState(env, "google", "/settings/");
    const r = await verifyState(env, callbackRequest(pair(cookie)), state, "google");
    expect(r).toEqual({ ok: true, redirect: "/settings/" });
  });

  it("the cookie is HttpOnly, Secure, SameSite=Lax and __Host- prefixed in production", async () => {
    const { cookie } = await mintState(env, "google", "/");
    expect(stateCookieName(env)).toBe("__Host-gt_oauth");
    expect(cookie).toMatch(/^__Host-gt_oauth=[A-Za-z0-9_-]+; Path=\/; HttpOnly; SameSite=Lax; Max-Age=600; Secure$/);
  });

  it("is refused in a browser that does not hold the cookie", async () => {
    // The login CSRF case: a state started in one browser and finished in
    // another. Nothing about the state itself is wrong.
    const { state } = await mintState(env, "google", "/settings/");
    const r = await verifyState(env, callbackRequest(), state, "google");
    expect(r).toEqual({ ok: false, reason: "expired_state" });
  });

  it("is refused when the cookie holds a different nonce", async () => {
    const a = await mintState(env, "google", "/");
    const b = await mintState(env, "google", "/");
    const r = await verifyState(env, callbackRequest(pair(b.cookie)), a.state, "google");
    expect(r).toEqual({ ok: false, reason: "state_mismatch" });
  });

  it("is refused when the payload is changed after signing", async () => {
    const { state, cookie } = await mintState(env, "google", "/settings/");
    const forgedBody = b64urlText(JSON.stringify({ ...payloadOf(state), r: "/somewhere-else/" }));
    const forged = `${forgedBody}.${state.slice(state.lastIndexOf(".") + 1)}`;
    const r = await verifyState(env, callbackRequest(pair(cookie)), forged, "google");
    expect(r).toEqual({ ok: false, reason: "state_mismatch" });
  });

  it("is refused when signed with another secret", async () => {
    const { state, cookie } = await mintState(env, "google", "/");
    const resigned = await sign(payloadOf(state), "not-the-real-secret-at-all");
    const r = await verifyState(env, callbackRequest(pair(cookie)), resigned, "google");
    expect(r).toEqual({ ok: false, reason: "state_mismatch" });
  });

  it("is refused for a provider it was not minted for", async () => {
    const { state, cookie } = await mintState(env, "google", "/");
    const r = await verifyState(env, callbackRequest(pair(cookie)), state, "github");
    expect(r).toEqual({ ok: false, reason: "state_mismatch" });
  });

  it("expires, even with a valid signature and the right cookie", async () => {
    const past = Math.floor(Date.now() / 1000) - 5;
    const state = await sign({ p: "google", r: "/", n: "nonce-nonce-nonce", e: past });
    const r = await verifyState(env, callbackRequest(`${stateCookieName(env)}=nonce-nonce-nonce`), state, "google");
    expect(r).toEqual({ ok: false, reason: "expired_state" });
  });

  it("is refused when it is not a state at all", async () => {
    for (const junk of ["", "nodot", ".", "a.b", "%%%.%%%"]) {
      const r = await verifyState(env, callbackRequest("__Host-gt_oauth=x"), junk, "google");
      expect(r.ok, JSON.stringify(junk)).toBe(false);
    }
  });

  it("fails closed when the secret is missing", async () => {
    await expect(mintState({ ...env, STATE_SECRET: "" }, "google", "/")).rejects.toMatchObject({ status: 500, code: "server_misconfigured" });
    await expect(mintState({ ...env, STATE_SECRET: "short" }, "google", "/")).rejects.toMatchObject({ status: 500 });
  });
});

describe("GET /auth/login", () => {
  it("redirects to the provider with a state that its own cookie verifies", async () => {
    const r = await SELF.fetch("https://api.test/auth/login?provider=github&redirect=/settings/", { redirect: "manual" });
    expect(r.status).toBe(302);
    const loc = new URL(r.headers.get("Location")!);
    expect(loc.origin + loc.pathname).toBe("https://github.com/login/oauth/authorize");
    const state = loc.searchParams.get("state")!;
    const cookie = r.headers.getSetCookie()[0]!;
    expect(cookie.startsWith("__Host-gt_oauth=")).toBe(true);
    const req = new Request("https://api.test/auth/callback/github", { headers: { Cookie: pair(cookie) } });
    expect(await verifyState(env, req, state, "github")).toEqual({ ok: true, redirect: "/settings/" });
  });
  it("carries only=1 in the signed state, and nothing without it", async () => {
    const r = await SELF.fetch("https://api.test/auth/login?provider=github&redirect=/settings/&only=1", { redirect: "manual" });
    const state = new URL(r.headers.get("Location")!).searchParams.get("state")!;
    const req = new Request("https://api.test/auth/callback/github", { headers: { Cookie: pair(r.headers.get("Set-Cookie")!) } });
    expect(await verifyState(env, req, state, "github")).toEqual({ ok: true, redirect: "/settings/", only: true });
  });

  it("never signs an off-site return path", async () => {
    for (const evil of OFF_SITE) {
      const r = await SELF.fetch(`https://api.test/auth/login?provider=google&redirect=${encodeURIComponent(evil)}`, { redirect: "manual" });
      const state = new URL(r.headers.get("Location")!).searchParams.get("state")!;
      expect(payloadOf(state).r, JSON.stringify(evil)).toBe("/");
    }
  });

  it("keeps an ordinary path, normalised, with its query and fragment", () => {
    expect(safeRedirectPath("/settings/")).toBe("/settings/");
    expect(safeRedirectPath("/./stats/?tab=keys#top")).toBe("/stats/?tab=keys#top");
    expect(safeRedirectPath(null)).toBe("/");
    expect(safeRedirectPath("settings/")).toBe("/");
  });
});

describe("GET /auth/callback/:provider", () => {
  const stubGoogle = () => vi.stubGlobal("fetch", async (input: RequestInfo | URL) => {
    const u = String(input instanceof Request ? input.url : input);
    if (u.startsWith("https://oauth2.googleapis.com/token")) return Response.json({ access_token: "tok" });
    if (u.startsWith("https://openidconnect.googleapis.com/")) {
      return Response.json({ sub: "g1", email: "a@example.com", email_verified: true, name: "A" });
    }
    throw new Error("unexpected outbound fetch: " + u);
  });

  async function begin() {
    const r = await SELF.fetch("https://api.test/auth/login?provider=google&redirect=/settings/", { redirect: "manual" });
    return {
      state: new URL(r.headers.get("Location")!).searchParams.get("state")!,
      cookie: pair(r.headers.getSetCookie()[0]!),
    };
  }

  it("signs in, returns to the signed path, sets the session and clears the nonce", async () => {
    stubGoogle();
    const { state, cookie } = await begin();
    const r = await SELF.fetch(`https://api.test/auth/callback/google?code=abc&state=${encodeURIComponent(state)}`,
      { headers: { Cookie: cookie }, redirect: "manual" });
    expect(r.status).toBe(302);
    expect(r.headers.get("Location")).toBe("https://guerillatype.com/settings/?auth=ok");
    const set = r.headers.getSetCookie();
    const session = set.find((c) => c.startsWith("__Host-gt_session="))!;
    expect(session).toContain("HttpOnly");
    expect(set.some((c) => c.startsWith("__Host-gt_oauth=;") && c.includes("Max-Age=0"))).toBe(true);

    const me = await SELF.fetch("https://api.test/auth/me", { headers: { Cookie: pair(session) } });
    expect((await me.json<any>()).user.email).toBe("a@example.com");
  });

  it("the same callback URL in a browser without the cookie signs nobody in", async () => {
    stubGoogle();
    const { state } = await begin();
    const r = await SELF.fetch(`https://api.test/auth/callback/google?code=abc&state=${encodeURIComponent(state)}`,
      { redirect: "manual" });
    expect(r.status).toBe(302);
    expect(r.headers.get("Location")).toBe("https://guerillatype.com/settings/?auth_error=expired_state");
    expect(r.headers.getSetCookie().some((c) => c.startsWith("__Host-gt_session="))).toBe(false);
    const { results } = await env.DB.prepare("SELECT id FROM sessions").all();
    expect(results).toHaveLength(0);
  });

  it("a forged state lands on the settings page with a reason and mints no session", async () => {
    stubGoogle();
    const forged = await sign({ p: "google", r: "/settings/", n: "attacker-nonce-123", e: Math.floor(Date.now() / 1000) + 300 }, "guessed-secret-guessed-secret");
    const r = await SELF.fetch(`https://api.test/auth/callback/google?code=abc&state=${encodeURIComponent(forged)}`,
      { headers: { Cookie: "__Host-gt_oauth=attacker-nonce-123" }, redirect: "manual" });
    expect(r.headers.get("Location")).toBe("https://guerillatype.com/settings/?auth_error=state_mismatch");
    const { results } = await env.DB.prepare("SELECT id FROM sessions").all();
    expect(results).toHaveLength(0);
  });

  it("a return path with a tab, LF or CR lands on the app, not on another host", async () => {
    // The whole flow, as an attacker would send it: a login link with the
    // character percent-encoded in redirect, then the real callback.
    for (const ch of ["%09", "%0A", "%0D"]) {
      stubGoogle();
      // Its own client address: /auth/* is rate limited and the limiter
      // outlives a single test.
      const ip = { "CF-Connecting-IP": `192.0.2.1${ch.slice(1)}` };
      const login = await SELF.fetch(`https://api.test/auth/login?provider=google&redirect=%2F${ch}%2Fevil.example%2Fphish`, { headers: ip, redirect: "manual" });
      const state = new URL(login.headers.get("Location")!).searchParams.get("state")!;
      const cookie = pair(login.headers.getSetCookie()[0]!);
      const r = await SELF.fetch(`https://api.test/auth/callback/google?code=abc&state=${encodeURIComponent(state)}`,
        { headers: { Cookie: cookie, ...ip }, redirect: "manual" });
      expect(r.status, ch).toBe(302);
      expect(r.headers.getSetCookie().some((c) => c.startsWith("__Host-gt_session=")), ch).toBe(true);
      expect(new URL(r.headers.get("Location")!).origin, ch).toBe("https://guerillatype.com");
    }
  });

  it("a state signed before the fix, carrying an off-site path, still lands on the app", async () => {
    // States live ten minutes and some were signed under the older, weaker
    // check, so landing() has to hold the line on its own.
    for (const evil of ["/\t/evil.example/phish", "/\n/evil.example/phish", "/\r/evil.example/phish", "//evil.example/"]) {
      stubGoogle();
      const nonce = "legacy-nonce-0123456789";
      const state = await sign({ p: "google", r: evil, n: nonce, e: Math.floor(Date.now() / 1000) + 300 });
      const r = await SELF.fetch(`https://api.test/auth/callback/google?code=abc&state=${encodeURIComponent(state)}`,
        { headers: { Cookie: `__Host-gt_oauth=${nonce}`, "CF-Connecting-IP": "192.0.2.50" }, redirect: "manual" });
      expect(r.status, JSON.stringify(evil)).toBe(302);
      expect(new URL(r.headers.get("Location")!).origin, JSON.stringify(evil)).toBe("https://guerillatype.com");
    }
  });

  it("landing() never builds a URL on another origin, whatever it is given", () => {
    for (const evil of OFF_SITE) {
      const u = new URL(landing(env, evil));
      expect(u.origin, JSON.stringify(evil)).toBe("https://guerillatype.com");
      expect(u.searchParams.get("auth")).toBe("ok");
    }
  });

  it("a missing code or state is reported, not thrown", async () => {
    const r = await SELF.fetch("https://api.test/auth/callback/google", { redirect: "manual" });
    expect(r.headers.get("Location")).toBe("https://guerillatype.com/settings/?auth_error=missing_code");
  });
});
