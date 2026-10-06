/* Sign-in by emailed link. See src/auth/email.ts for the four things it
   is careful about; each has a test here. */
import { SELF, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { resolveUser } from "../src/db.js";
import { requestLink } from "../src/auth/email.js";

const APP = "https://guerillatype.com";
const API = "https://api.test";

interface Mail { to: string; link: string; subject: string; auth: string | null }
let outbox: Mail[] = [];
let mailStatus = 200;

/* /auth/* is rate limited per client address (20 a minute), and that
   limiter is live here. Every test gets its own address, as real
   visitors have, so the tests do not throttle one another; the limiter
   has its own test below that shares one address on purpose. */
let testNo = 0;
const ip = () => `198.51.100.${testNo}`;

beforeEach(async () => {
  testNo++;
  outbox = [];
  mailStatus = 200;
  await env.DB.batch([
    env.DB.prepare("DELETE FROM magic_links"),
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
  vi.stubGlobal("fetch", async (input: RequestInfo | URL, init?: RequestInit) => {
    const u = String(input instanceof Request ? input.url : input);
    if (u !== "https://api.resend.com/emails") throw new Error("unexpected outbound fetch: " + u);
    if (mailStatus !== 200) return new Response("no", { status: mailStatus });
    const body = JSON.parse(String(init!.body));
    const link = /https:\/\/api\.test\/auth\/callback\/email\?token=[A-Za-z0-9_%-]+/.exec(body.text)![0];
    outbox.push({ to: body.to[0], link, subject: body.subject, auth: new Headers(init!.headers).get("Authorization") });
    return Response.json({ id: "mail_1" });
  });
});
afterEach(() => vi.unstubAllGlobals());

const ask = (email: unknown, headers: Record<string, string> = { Origin: APP }) =>
  SELF.fetch(`${API}/auth/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip(), ...headers },
    body: JSON.stringify({ email, redirect: "/settings/" }),
  });

const submit = (link: string, origin: string | null = API) =>
  SELF.fetch(`${API}/auth/email/verify`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": ip(), ...(origin ? { Origin: origin } : {}) },
    body: new URLSearchParams({ token: new URL(link).searchParams.get("token")! }),
    redirect: "manual",
  });

const pair = (setCookie: string) => setCookie.split(";")[0]!;

describe("asking for a link", () => {
  it("mails a link and stores only the hash of its token", async () => {
    const r = await ask("Writer@Example.com");
    expect(r.status).toBe(200);
    // Production never hands the link back to the caller.
    expect(await r.json()).toEqual({ ok: true });

    expect(outbox).toHaveLength(1);
    expect(outbox[0]!.to).toBe("writer@example.com");
    expect(outbox[0]!.auth).toBe("Bearer test-resend-key");

    const token = new URL(outbox[0]!.link).searchParams.get("token")!;
    const row = await env.DB.prepare("SELECT * FROM magic_links").first<any>();
    expect(row.id).toMatch(/^[a-f0-9]{64}$/);
    expect(row.id).not.toBe(token);
    expect(JSON.stringify(row)).not.toContain(token);
    expect(row.email).toBe("writer@example.com");
    expect(row.used_at).toBeNull();
  });

  it("answers the same for a throttled address, and stops sending", async () => {
    for (let i = 0; i < 3; i++) expect((await ask("a@example.com")).status).toBe(200);
    expect(outbox).toHaveLength(3);
    const fourth = await ask("a@example.com");
    expect(fourth.status).toBe(200);
    expect(await fourth.json()).toEqual({ ok: true });
    expect(outbox).toHaveLength(3);
    // Somebody else is not caught by the first address's limit.
    await ask("b@example.com");
    expect(outbox).toHaveLength(4);
  });

  it("rejects something that is not an address", async () => {
    for (const bad of ["", "nope", "a@b", "a b@example.com", 42, null]) {
      const r = await ask(bad);
      expect(r.status, JSON.stringify(bad)).toBe(400);
      expect((await r.json<any>()).error).toBe("bad_email");
    }
    expect(outbox).toHaveLength(0);
  });

  it("is refused from an untrusted origin, and with no origin at all", async () => {
    expect((await ask("a@example.com", { Origin: "https://evil.example" })).status).toBe(403);
    expect((await ask("a@example.com", {})).status).toBe(403);
    expect(outbox).toHaveLength(0);
  });

  it("says so when the mail cannot be sent", async () => {
    mailStatus = 500;
    const r = await ask("a@example.com");
    expect(r.status).toBe(502);
    expect((await r.json<any>()).error).toBe("email_failed");
  });

  it("one client address is cut off after twenty requests a minute", async () => {
    // Different mailboxes each time, so this is the per-ADDRESS limiter
    // and not the per-mailbox throttle above.
    const statuses: number[] = [];
    for (let i = 0; i < 24; i++) statuses.push((await ask(`person${i}@example.com`)).status);
    expect(statuses.slice(0, 20).every((s) => s === 200)).toBe(true);
    expect(statuses.slice(20).every((s) => s === 429)).toBe(true);
    expect(outbox).toHaveLength(20);
  });

  it("never signs an off-site return path", async () => {
    await SELF.fetch(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "a@example.com", redirect: "//evil.example/" }),
    });
    const row = await env.DB.prepare("SELECT redirect FROM magic_links").first<any>();
    expect(row.redirect).toBe("/");
  });
});

describe("following the link", () => {
  it("opening it changes nothing: no session, the link still unused", async () => {
    await ask("a@example.com");
    const r = await SELF.fetch(outbox[0]!.link, { redirect: "manual" });
    expect(r.status).toBe(200);
    expect(r.headers.get("Content-Type")).toContain("text/html");
    expect(r.headers.getSetCookie()).toHaveLength(0);
    // 'self' for the post, and the app's origin for the redirect that
    // follows it: Chromium checks form-action on both.
    expect(r.headers.get("Content-Security-Policy")).toContain(`form-action 'self' ${APP};`);
    expect(r.headers.get("Content-Security-Policy")).toContain("default-src 'none'");
    expect(r.headers.get("X-Frame-Options")).toBe("DENY");
    // Not no-referrer: that makes a browser send `Origin: null` on the
    // page's own form post, which the same-origin check then refuses.
    // Only a real browser shows this; scripts/check-account-card.mjs does.
    expect(r.headers.get("Referrer-Policy")).toBe("same-origin");
    const html = await r.text();
    expect(html).toContain('action="/auth/email/verify"');
    expect(html).not.toContain("<script");

    // A mail scanner that fetched the page three times has spent nothing.
    await SELF.fetch(outbox[0]!.link);
    await SELF.fetch(outbox[0]!.link);
    const row = await env.DB.prepare("SELECT used_at FROM magic_links").first<any>();
    expect(row.used_at).toBeNull();
    const { results } = await env.DB.prepare("SELECT id FROM sessions").all();
    expect(results).toHaveLength(0);
  });

  it("pressing the button signs in and returns to the signed path", async () => {
    await ask("a@example.com");
    const r = await submit(outbox[0]!.link);
    expect(r.status).toBe(303);
    expect(r.headers.get("Location")).toBe(`${APP}/settings/?auth=ok`);
    const session = r.headers.getSetCookie().find((c) => c.startsWith("__Host-gt_session="))!;
    expect(session).toContain("HttpOnly");

    const me = await SELF.fetch(`${API}/auth/me`, { headers: { Cookie: pair(session) } });
    const body = await me.json<any>();
    expect(body.user.email).toBe("a@example.com");
    expect(body.user.providers).toEqual(["email"]);
    expect(body.user.handle).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/);
  });

  it("works once", async () => {
    await ask("a@example.com");
    expect((await submit(outbox[0]!.link)).status).toBe(303);
    const again = await submit(outbox[0]!.link);
    expect(again.headers.get("Location")).toBe(`${APP}/settings/?auth_error=expired_link`);
    expect(again.headers.getSetCookie()).toHaveLength(0);
    const { results } = await env.DB.prepare("SELECT id FROM sessions").all();
    expect(results).toHaveLength(1);
  });

  it("two submits racing for one link mint one session", async () => {
    await ask("a@example.com");
    const [a, b] = await Promise.all([submit(outbox[0]!.link), submit(outbox[0]!.link)]);
    const ok = [a, b].filter((r) => r.headers.get("Location") === `${APP}/settings/?auth=ok`);
    expect(ok).toHaveLength(1);
    const { results } = await env.DB.prepare("SELECT id FROM sessions").all();
    expect(results).toHaveLength(1);
  });

  it("is refused after it expires", async () => {
    await ask("a@example.com");
    await env.DB.prepare("UPDATE magic_links SET expires_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    const r = await submit(outbox[0]!.link);
    expect(r.headers.get("Location")).toBe(`${APP}/settings/?auth_error=expired_link`);
  });

  it("a made-up token is refused", async () => {
    const r = await submit(`${API}/auth/callback/email?token=not-a-real-token`);
    expect(r.headers.get("Location")).toBe(`${APP}/settings/?auth_error=expired_link`);
  });

  it("the form post is refused unless it comes from this API's own page", async () => {
    await ask("a@example.com");
    // Another site posting an attacker's token on a visitor's behalf.
    expect((await submit(outbox[0]!.link, "https://evil.example")).status).toBe(403);
    // Not even the app's origin: the form lives on the API's page.
    expect((await submit(outbox[0]!.link, APP)).status).toBe(403);
    expect((await submit(outbox[0]!.link, null)).status).toBe(403);
    expect((await submit(outbox[0]!.link, "null")).status).toBe(403);
    // And none of those attempts spent the link.
    expect((await submit(outbox[0]!.link)).status).toBe(303);
  });

  it("joins an existing account that has the same verified address", async () => {
    const g = await resolveUser(env, "google", { providerUserId: "g1", email: "a@example.com", name: "A", avatarUrl: null });
    await ask("A@example.com");
    const r = await submit(outbox[0]!.link);
    const session = r.headers.getSetCookie().find((c) => c.startsWith("__Host-gt_session="))!;
    const body = await (await SELF.fetch(`${API}/auth/me`, { headers: { Cookie: pair(session) } })).json<any>();
    expect(body.user.id).toBe(g.id);
    expect(body.user.handle).toBe(g.handle);
    expect(body.user.providers).toEqual(["email", "google"]);
    const { results } = await env.DB.prepare("SELECT id FROM users").all();
    expect(results).toHaveLength(1);
  });
});

describe("account deletion", () => {
  it("also removes unused links for the address", async () => {
    await ask("a@example.com");
    await ask("a@example.com");
    const r = await submit(outbox[0]!.link);
    const cookie = pair(r.headers.getSetCookie().find((c) => c.startsWith("__Host-gt_session="))!);
    const del = await SELF.fetch(`${API}/auth/account`, { method: "DELETE", headers: { Cookie: cookie, Origin: APP } });
    expect(del.status).toBe(200);
    const { results } = await env.DB.prepare("SELECT id FROM magic_links").all();
    expect(results).toHaveLength(0);
  });
});

describe("on a local http origin", () => {
  it("returns the link to the caller and sends no mail, so sign-in can be tested without a mail provider", async () => {
    const dev = { ...env, APP_ORIGIN: "http://localhost:8765", RESEND_API_KEY: undefined };
    const ctx = createExecutionContext();
    const r = await requestLink(new Request("http://localhost:8791/auth/email", {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:8765", "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "dev@example.com", redirect: "/settings/" }),
    }), dev, ctx);
    await waitOnExecutionContext(ctx);
    const body = await r.json<any>();
    expect(body.ok).toBe(true);
    expect(body.devLink).toMatch(/^http:\/\/localhost:8791\/auth\/callback\/email\?token=/);
    expect(outbox).toHaveLength(0);
  });

  it("production with no mail key answers 503 instead of pretending", async () => {
    const noKey = { ...env, RESEND_API_KEY: undefined };
    const ctx = createExecutionContext();
    await expect(requestLink(new Request(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "a@example.com" }),
    }), noKey, ctx)).rejects.toMatchObject({ status: 503, code: "email_unavailable" });
    await waitOnExecutionContext(ctx);
  });
});
