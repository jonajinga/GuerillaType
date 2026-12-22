/* What is kept, and for how long. The privacy page states these periods,
   so each one has a test: a session that ended, a sign-in link nobody
   followed, a tombstone, a day's mail count, and the storage of an account
   that was deleted. See src/sweep.ts. */
import { SELF, createExecutionContext, createScheduledController, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { clientKey } from "../src/auth/routes.js";
import { runSweep } from "../src/sweep.js";
import worker from "../src/index.js";

const APP = "https://guerillatype.com";
const PROFILE = "11111111-2222-4333-8444-555555555555";
const DEV_A = "aaaaaaaa-1111-4222-8333-444444444444";
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const HOUR = 3_600_000;
const DAY = 24 * HOUR;

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM deleted_users"),
    env.DB.prepare("DELETE FROM mail_budget"),
    env.DB.prepare("DELETE FROM magic_links"),
    env.DB.prepare("DELETE FROM profile_tombstones"),
    env.DB.prepare("DELETE FROM profile_blobs"),
    env.DB.prepare("DELETE FROM sessions"),
    env.DB.prepare("DELETE FROM identities"),
    env.DB.prepare("DELETE FROM users"),
  ]);
});

const user = (n: number) =>
  resolveUser(env, "google", { providerUserId: String(n), email: `u${n}@example.com`, name: null, avatarUrl: null });
const sessionCount = async (userId?: string) => (await (userId
  ? env.DB.prepare("SELECT COUNT(*) AS n FROM sessions WHERE user_id = ?").bind(userId)
  : env.DB.prepare("SELECT COUNT(*) AS n FROM sessions")).first<any>()).n;

describe("sessions", () => {
  it("signing out deletes the session row; it is not kept as revoked", async () => {
    const u = await user(1);
    const { token } = await mintSession(env, u.id, "Laptop UA");
    const other = await mintSession(env, u.id, "Phone UA");
    const r = await SELF.fetch("https://api.test/auth/logout", { method: "POST", headers: { Authorization: `Bearer ${token}` } });
    expect(r.status).toBe(200);
    const { results } = await env.DB.prepare("SELECT user_agent FROM sessions").all<any>();
    expect(results.map((x) => x.user_agent)).toEqual(["Phone UA"]);
    // And the other session still works.
    expect((await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${other.token}` } })).status).toBe(200);
  });

  it("signing out everywhere deletes every session row of the account, and nobody else's", async () => {
    const u = await user(1);
    const v = await user(2);
    const a = await mintSession(env, u.id, "laptop");
    await mintSession(env, u.id, "phone");
    await mintSession(env, v.id, "someone else");
    await SELF.fetch("https://api.test/auth/logout-all", { method: "POST", headers: { Authorization: `Bearer ${a.token}` } });
    expect(await sessionCount(u.id)).toBe(0);
    expect(await sessionCount(v.id)).toBe(1);
  });

  it("signing in again removes that account's expired sessions", async () => {
    const u = await user(1);
    await env.DB.prepare(
      "INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES ('old', ?, ?, ?, ?, 'Old UA')",
    ).bind(u.id, ago(40 * DAY), ago(10 * DAY), ago(11 * DAY)).run();
    await mintSession(env, u.id, "New UA");
    const { results } = await env.DB.prepare("SELECT user_agent FROM sessions").all<any>();
    expect(results.map((x) => x.user_agent)).toEqual(["New UA"]);
  });
});

describe("the hourly sweep", () => {
  it("is what the Cron Trigger runs", async () => {
    const u = await user(1);
    await env.DB.prepare(
      "INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES ('dead', ?, ?, ?, ?, 'x')",
    ).bind(u.id, ago(31 * DAY), ago(HOUR), ago(2 * DAY)).run();
    const ctx = createExecutionContext();
    await worker.scheduled(createScheduledController({ cron: "17 * * * *" }), env, ctx);
    await waitOnExecutionContext(ctx);
    expect(await sessionCount()).toBe(0);
  });

  it("deletes expired sessions and keeps live ones", async () => {
    const u = await user(1);
    const live = await mintSession(env, u.id, "live");
    await env.DB.prepare(
      "INSERT INTO sessions (id, user_id, created_at, expires_at, last_seen_at, user_agent) VALUES ('dead', ?, ?, ?, ?, 'x')",
    ).bind(u.id, ago(31 * DAY), ago(HOUR), ago(2 * DAY)).run();
    await runSweep(env);
    expect(await sessionCount()).toBe(1);
    expect((await SELF.fetch("https://api.test/auth/me", { headers: { Authorization: `Bearer ${live.token}` } })).status).toBe(200);
  });

  it("deletes a used sign-in link once it has expired, an unused one a day after", async () => {
    const seed = (id: string, createdAgo: number, used = false) => env.DB.prepare(
      "INSERT INTO magic_links (id, email, redirect, created_at, expires_at, used_at) VALUES (?, 'x@example.com', '/', ?, ?, ?)",
    ).bind(id, ago(createdAgo), ago(createdAgo - 15 * 60_000), used ? ago(createdAgo - 60_000) : null).run();
    await seed("old", 26 * HOUR);
    await seed("recent", 3 * HOUR);
    await seed("live", 60_000);
    await seed("used-expired", 16 * 60_000, true);
    await seed("used-live", 5 * 60_000, true);
    await runSweep(env);
    const { results } = await env.DB.prepare("SELECT id FROM magic_links ORDER BY id").all<any>();
    expect(results.map((r) => r.id)).toEqual(["live", "recent", "used-live"]);
  });

  it("a followed link is gone at the first sweep after it expires", async () => {
    // The whole path: the button marks it used, the sweep removes it.
    await env.DB.prepare(
      "INSERT INTO magic_links (id, email, redirect, created_at, expires_at) VALUES ('t', 'x@example.com', '/', ?, ?)",
    ).bind(ago(60_000), ago(-14 * 60_000)).run();
    await env.DB.prepare("UPDATE magic_links SET used_at = ?").bind(ago(0)).run();
    await runSweep(env);
    expect(await env.DB.prepare("SELECT id FROM magic_links").first()).not.toBeNull();
    await env.DB.prepare("UPDATE magic_links SET expires_at = ?").bind(ago(1000)).run();
    await runSweep(env);
    expect(await env.DB.prepare("SELECT id FROM magic_links").first()).toBeNull();
  });

  it("deletes tombstones older than a year and day counters older than a week", async () => {
    const u = await user(1);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO profile_tombstones (user_id, profile_id, deleted_at) VALUES (?, 'p_old0', ?)").bind(u.id, ago(366 * DAY)),
      env.DB.prepare("INSERT INTO profile_tombstones (user_id, profile_id, deleted_at) VALUES (?, 'p_new0', ?)").bind(u.id, ago(10 * DAY)),
      env.DB.prepare("INSERT INTO mail_budget (day, sent) VALUES (?, 5)").bind(ago(8 * DAY).slice(0, 10)),
      env.DB.prepare("INSERT INTO mail_budget (day, sent) VALUES (?, 5)").bind(ago(0).slice(0, 10)),
    ]);
    await runSweep(env);
    const tombs = (await env.DB.prepare("SELECT profile_id FROM profile_tombstones").all<any>()).results.map((r) => r.profile_id);
    expect(tombs).toEqual(["p_new0"]);
    const days = (await env.DB.prepare("SELECT day FROM mail_budget").all<any>()).results.map((r) => r.day);
    expect(days).toEqual([ago(0).slice(0, 10)]);
  });

  it("sweeps the storage of deleted accounts again, then forgets their ids after a day", async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO deleted_users (id, deleted_at) VALUES ('gone-recent', ?)").bind(ago(HOUR)),
      env.DB.prepare("INSERT INTO deleted_users (id, deleted_at) VALUES ('gone-older', ?)").bind(ago(25 * HOUR)),
    ]);
    // Objects that an upload landed after each account's own sweep.
    await env.SYNC.put("u/gone-recent/p/p_abcd/d/device-0001.json.gz", "late");
    await env.SYNC.put("u/gone-older/p/p_abcd/d/device-0001.json.gz", "late");
    await env.SYNC.put("u/still-here/p/p_abcd/d/device-0001.json.gz", "keep");
    await runSweep(env);
    expect((await env.SYNC.list({ prefix: "u/gone-" })).objects).toHaveLength(0);
    expect((await env.SYNC.list({ prefix: "u/still-here/" })).objects).toHaveLength(1);
    const ids = (await env.DB.prepare("SELECT id FROM deleted_users").all<any>()).results.map((r) => r.id);
    expect(ids).toEqual(["gone-recent"]);
  });
});

describe("account deletion", () => {
  it("records the id for the backstop sweep, and leaves nothing in R2", async () => {
    const u = await user(1);
    const { token } = await mintSession(env, u.id, "t");
    const h = { Authorization: `Bearer ${token}`, Origin: APP };
    await SELF.fetch(`https://api.test/sync/${PROFILE}?device=${DEV_A}`, { method: "PUT", headers: h, body: "bytes" });
    expect((await SELF.fetch("https://api.test/auth/account", { method: "DELETE", headers: h })).status).toBe(200);
    expect((await env.SYNC.list({ prefix: `u/${u.id}/` })).objects).toHaveLength(0);
    const row = await env.DB.prepare("SELECT id FROM deleted_users").first<any>();
    expect(row.id).toBe(u.id);
  });
});

describe("the auth limiter's key", () => {
  it("is the address for IPv4 and the /64 for IPv6", () => {
    expect(clientKey("198.51.100.7")).toBe("198.51.100.7");
    expect(clientKey(null)).toBe("anon");
    expect(clientKey("2001:db8:1:2::1")).toBe("2001:db8:1:2::/64");
    expect(clientKey("2001:0db8:0001:0002:ffff:eeee:dddd:cccc")).toBe("2001:db8:1:2::/64");
    expect(clientKey("2001:db8::5")).toBe("2001:db8:0:0::/64");
    expect(clientKey("::ffff:198.51.100.7")).toBe("198.51.100.7");
    // Something odd falls back to the whole address rather than a guess.
    expect(clientKey("64:ff9b::198.51.100.7")).toBe("64:ff9b::198.51.100.7");
  });
});
