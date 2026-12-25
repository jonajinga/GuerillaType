/* Sign-in by emailed link. See src/auth/email.ts for the four things it
   is careful about; each has a test here. */
import { SELF, createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { roomInMinute } from "./minute.js";
import { resolveUser } from "../src/db.js";
import { requestLink } from "../src/auth/email.js";
import { sha256Hex } from "../src/crypto.js";
import worker from "../src/index.js";

const APP = "https://guerillatype.com";
const API = "https://api.test";

interface Mail { to: string; link: string; subject: string; auth: string | null; replyTo?: string }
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
    env.DB.prepare("DELETE FROM mail_budget"),
    env.DB.prepare("DELETE FROM mail_networks"),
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
    const link = /https?:\/\/[^\s/]+\/auth\/callback\/email\?token=[A-Za-z0-9_%-]+/.exec(body.text)![0];
    outbox.push({ to: body.to[0], link, subject: body.subject, auth: new Headers(init!.headers).get("Authorization"), replyTo: body.reply_to });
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
    // No REPLY_TO secret is bound in tests, so the mail carries no Reply-To.
    expect(outbox[0]!.replyTo).toBeUndefined();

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
    await roomInMinute();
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

  it("a return path with a tab, LF or CR is stored as / and the button lands on the app", async () => {
    // Asked from curl, where Origin is only a header, then followed by the
    // victim from a genuine mail.
    for (const [i, evil] of ["/\t/evil.example/phish", "/\n/evil.example/phish", "/\r/evil.example/phish"].entries()) {
      await SELF.fetch(`${API}/auth/email`, {
        method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
        body: JSON.stringify({ email: `victim${i}@example.com`, redirect: evil }),
      });
      const row = await env.DB.prepare("SELECT redirect FROM magic_links WHERE email = ?").bind(`victim${i}@example.com`).first<any>();
      expect(row.redirect, JSON.stringify(evil)).toBe("/");
      const r = await submit(outbox[i]!.link);
      expect(r.status).toBe(303);
      expect(new URL(r.headers.get("Location")!).origin, JSON.stringify(evil)).toBe(APP);
    }
  });

  it("a link stored before the fix with an off-site path still lands on the app", async () => {
    for (const evil of ["/\t/evil.example/phish", "/\n/evil.example/phish", "/\r/evil.example/phish", "//evil.example/"]) {
      const token = `legacy-token-${evil.charCodeAt(1)}-abcdefghijklmnop`;
      await env.DB.prepare(
        "INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES (?, ?, ?, ?, ?)",
      ).bind(await sha256Hex(token), "victim@example.com", evil, new Date().toISOString(),
        new Date(Date.now() + 600_000).toISOString()).run();
      const r = await submit(`${API}/auth/callback/email?token=${token}`);
      expect(r.status).toBe(303);
      expect(new URL(r.headers.get("Location")!).origin, JSON.stringify(evil)).toBe(APP);
    }
  });

  it("refuses an oversized body before parsing it, declared or not", async () => {
    const big = JSON.stringify({ email: "a@example.com", redirect: "/" + "x".repeat(8000) });
    const r = await SELF.fetch(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() }, body: big,
    });
    expect(r.status).toBe(413);
    // No Content-Length: a stream that would go on for a megabyte is cut
    // off a few kilobytes in, not read to the end.
    let pulled = 0;
    const stream = new ReadableStream<Uint8Array>({
      pull(c) { if (pulled >= 256) { c.close(); return; } pulled++; c.enqueue(new Uint8Array(4096).fill(32)); },
    }, { highWaterMark: 0 });
    const s = await SELF.fetch(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
      body: stream, duplex: "half",
    } as any);
    expect(s.status).toBe(413);
    expect(pulled).toBeLessThan(16);
    const v = await SELF.fetch(`${API}/auth/email/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", Origin: API, "CF-Connecting-IP": ip() },
      body: "token=" + "x".repeat(8000),
    });
    expect(v.status).toBe(413);
    expect(outbox).toHaveLength(0);
  });
});

describe("what asking for links can cost", () => {
  const hoursAgo = (h: number) => new Date(Date.now() - h * 3_600_000).toISOString();
  const seedLink = (email: string, createdHoursAgo: number) => env.DB.prepare(
    "INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES (?, ?, '/', ?, ?)",
  ).bind(crypto.randomUUID(), email, hoursAgo(createdHoursAgo), hoursAgo(createdHoursAgo - 0.25)).run();

  it("one address gets at most five unused links a day, and the sixth answers as if sent", async () => {
    for (let i = 0; i < 5; i++) await seedLink("a@example.com", 2 + i);
    const r = await ask("a@example.com");
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(outbox).toHaveLength(0);
    // Somebody else is unaffected.
    await ask("b@example.com");
    expect(outbox).toHaveLength(1);
  });

  it("links that were followed do not count against the daily limit", async () => {
    // Someone who signed in on five devices today can still sign in on a
    // sixth: only unanswered links look like a flood.
    for (let i = 0; i < 5; i++) {
      await env.DB.prepare(
        "INSERT INTO magic_links (id, email, redirect, created_at, expires_at, used_at) VALUES (?, 'a@example.com', '/', ?, ?, ?)",
      ).bind(crypto.randomUUID(), hoursAgo(2 + i), hoursAgo(1.75 + i), hoursAgo(1.9 + i)).run();
    }
    await ask("a@example.com");
    expect(outbox).toHaveLength(1);
  });

  it("once the day's mail budget is spent, asking answers 503 and sends nothing", async () => {
    await env.DB.prepare("INSERT INTO mail_budget (day, sent) VALUES (?, 90)").bind(new Date().toISOString().slice(0, 10)).run();
    const r = await ask("a@example.com");
    expect(r.status).toBe(503);
    expect((await r.json<any>()).error).toBe("email_unavailable");
    expect(outbox).toHaveLength(0);
    const { results } = await env.DB.prepare("SELECT id FROM magic_links").all();
    expect(results).toHaveLength(0);
  });

  it("the budget counts every mail and is configurable", async () => {
    const small = { ...env, MAIL_DAILY_LIMIT: "2" };
    const statuses: number[] = [];
    for (const who of ["a", "b", "c"]) {
      const ctx = createExecutionContext();
      try {
        const r = await requestLink(new Request(`${API}/auth/email`, {
          method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
          body: JSON.stringify({ email: `${who}@example.com` }),
        }), small, ctx);
        statuses.push(r.status);
      } catch (e: any) { statuses.push(e.status); }
      await waitOnExecutionContext(ctx);
    }
    expect(statuses).toEqual([200, 200, 503]);
    expect(outbox).toHaveLength(2);
  });

  it("an IPv6 client is limited by its /64, not by each address in it", async () => {
    const net = `2001:db8:${testNo.toString(16)}:7`;
    const statuses: number[] = [];
    await roomInMinute();
    for (let i = 0; i < 22; i++) {
      const r = await ask(`v6person${i}@example.com`, { Origin: APP, "CF-Connecting-IP": `${net}::${(i + 1).toString(16)}` });
      statuses.push(r.status);
    }
    expect(statuses.slice(0, 20).every((s) => s === 200)).toBe(true);
    expect(statuses.slice(20)).toEqual([429, 429]);
  });

  it("asking sweeps old links through an index, in a bounded batch, and only when it adds one", async () => {
    await seedLink("old@example.com", 30);      // expired a day and more ago
    await seedLink("recent@example.com", 3);    // expired, but within the day
    const plan = await env.DB.prepare(
      `EXPLAIN QUERY PLAN DELETE FROM magic_links WHERE id IN (
         SELECT id FROM magic_links WHERE expires_at < ? AND (used_at IS NOT NULL OR expires_at < ?) LIMIT ?)`,
    ).bind(new Date().toISOString(), hoursAgo(24), 200).all<any>();
    expect(JSON.stringify(plan.results)).toContain("idx_magic_links_expires");

    // A throttled request adds nothing and sweeps nothing.
    for (let i = 0; i < 3; i++) await seedLink("t@example.com", 0.1);
    let ctx = createExecutionContext();
    await requestLink(new Request(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "t@example.com" }),
    }), env, ctx);
    await waitOnExecutionContext(ctx);
    expect(await env.DB.prepare("SELECT id FROM magic_links WHERE email = 'old@example.com'").first()).not.toBeNull();

    ctx = createExecutionContext();
    await requestLink(new Request(`${API}/auth/email`, {
      method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "new@example.com" }),
    }), env, ctx);
    await waitOnExecutionContext(ctx);
    const left = (await env.DB.prepare("SELECT email FROM magic_links ORDER BY email").all<any>()).results.map((r) => r.email);
    expect(left).not.toContain("old@example.com");
    expect(left).toContain("recent@example.com");
    expect(left).toContain("new@example.com");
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
    const dev = { ...env, APP_ORIGIN: "http://localhost:8765", DEV_LINKS: "1", RESEND_API_KEY: undefined };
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

  /* The link goes back to the caller only when all three hold: an http://
     app origin, DEV_LINKS=1, and a request that reached a loopback host.
     Any one alone used to be enough (the first), and that turned a
     deployed Worker with a staging config into one that signs anyone in. */
  const devAsk = (e: any, url = "http://localhost:8791/auth/email") => {
    const ctx = createExecutionContext();
    return requestLink(new Request(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Origin: "http://localhost:8765", "CF-Connecting-IP": ip() },
      body: JSON.stringify({ email: "someone-else@example.com", redirect: "/settings/" }),
    }), e, ctx).then(async (r) => { await waitOnExecutionContext(ctx); return r; });
  };

  it("an http origin WITHOUT DEV_LINKS=1 mails the link and never returns it", async () => {
    const r = await devAsk({ ...env, APP_ORIGIN: "http://localhost:8765" });
    expect(await r.json()).toEqual({ ok: true });
    expect(outbox).toHaveLength(1);
    // And with no mail key, it is not logged either: it is refused.
    await expect(devAsk({ ...env, APP_ORIGIN: "http://localhost:8765", RESEND_API_KEY: undefined }))
      .rejects.toMatchObject({ status: 503, code: "email_unavailable" });
  });

  it("DEV_LINKS=1 on a request to a real hostname does not return the link", async () => {
    const staging = { ...env, APP_ORIGIN: "http://staging.guerillatype.com", DEV_LINKS: "1" };
    const r = await devAsk(staging, "https://api.guerillatype.com/auth/email");
    expect(await r.json()).toEqual({ ok: true });
  });

  it("a Worker with an http origin refuses every request that did not arrive on localhost", async () => {
    // This is the deployed-with-a-local-config case end to end: nothing
    // runs at all, so the relaxed cookies and CORS list cannot either.
    const staging = { ...env, APP_ORIGIN: "http://staging.guerillatype.com", DEV_LINKS: "1" };
    for (const [method, path] of [["POST", "/auth/email"], ["GET", "/health"], ["OPTIONS", "/sync"]]) {
      const ctx = createExecutionContext();
      const r = await worker.fetch(new Request(`https://api.guerillatype.com${path}`, {
        method,
        headers: { "Content-Type": "application/json", Origin: "http://staging.guerillatype.com" },
        ...(method === "POST" ? { body: JSON.stringify({ email: "victim@example.com" }) } : {}),
      }), staging, ctx);
      await waitOnExecutionContext(ctx);
      expect(r.status, path).toBe(500);
      expect((await r.json<any>()).error, path).toBe("server_misconfigured");
    }
    expect(outbox).toHaveLength(0);
    // The same config on localhost is fine.
    const ctx = createExecutionContext();
    const ok = await worker.fetch(new Request("http://localhost:8791/health"), { ...env, APP_ORIGIN: "http://localhost:8765" }, ctx);
    expect(ok.status).toBe(200);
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

/* Sign in, not Create an account (release 953): no account is made, so
   nobody gets one without the age question. */
describe("a link asked for only to sign in", () => {
  const only = (email: string) => SELF.fetch(`${API}/auth/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "CF-Connecting-IP": ip(), Origin: APP },
    body: JSON.stringify({ email, redirect: "/settings/", only: true }),
  });
  const press = async (link: string) => {
    const html = await (await SELF.fetch(link, { headers: { "CF-Connecting-IP": ip() } })).text();
    expect(html).toContain('name="only" value="1"');
    return SELF.fetch(`${API}/auth/email/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded", "CF-Connecting-IP": ip(), Origin: API },
      body: new URLSearchParams({ token: new URL(link).searchParams.get("token")!, only: "1" }),
      redirect: "manual",
    });
  };
  const full = () => outbox[0]!.link + "&only=1";
  it("makes no account, says so, and leaves the link unused", async () => {
    const a = await only("new@example.com");
    expect(await a.json()).toEqual({ ok: true });
    const r = await press(full());
    expect(r.headers.get("Location")).toBe(`${APP}/settings/?auth_error=no_account`);
    expect(r.headers.get("Set-Cookie")).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first<{ n: number }>())!.n).toBe(0);
    expect((await env.DB.prepare("SELECT used_at FROM magic_links").first<{ used_at: string | null }>())!.used_at).toBeNull();
  });
  it("signs in an account made with another way", async () => {
    await resolveUser(env, "google", { providerUserId: "g9", email: "old@example.com", name: null, avatarUrl: null });
    await only("old@example.com");
    const r = await press(full());
    expect(r.headers.get("Location")).toContain("auth=ok");
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM users").first<{ n: number }>())!.n).toBe(1);
  });
});
