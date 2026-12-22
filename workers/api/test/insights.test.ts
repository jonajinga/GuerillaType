/* The desk's Stats (release 109): GET /desk/insights.
   - The owner gets the counts, the 30 days of new accounts, the active
     accounts by day, week and month, the totals and the newest handles,
     each right on a seeded database.
   - Anyone else, signed in or not, gets the desk's 404.
   - No email address and no provider's id appears anywhere in the
     answer, and it is never cached. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
let owner = "";
let ownerHandle = "";
let ownerH: Record<string, string> = {};

async function call(path: string, h: Record<string, string> = {}) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { headers: { Origin: ORIGIN, ...h } }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  const text = await res.text();
  return { status: res.status, cache: res.headers.get("Cache-Control"), text, body: JSON.parse(text || "null") as any };
}

beforeEach(async () => {
  await env.DB.batch([
    env.DB.prepare("DELETE FROM board_votes"),
    env.DB.prepare("DELETE FROM board_posts"),
    env.DB.prepare("DELETE FROM push_devices"),
    env.DB.prepare("DELETE FROM friend_invites"),
    env.DB.prepare("DELETE FROM open_duels"),
    env.DB.prepare("DELETE FROM profile_blobs"),
    env.DB.prepare("DELETE FROM account_blobs"),
    env.DB.prepare("DELETE FROM account_texts"),
  ]);
  await clearAll();
  const o = await signIn(2 * DAY);
  owner = o.u.id;
  ownerHandle = o.u.handle;
  ownerH = o.h;
});

describe("GET /desk/insights", () => {
  it("answers 404 to anyone but the owner, signed in or not", async () => {
    const other = await signIn();
    const r = await call("/desk/insights", other.h);
    expect(r.status).toBe(404);
    expect(r.body.error).toBe("not_found");
    expect(r.text).not.toMatch(/accounts|newest/);
    const anon = await call("/desk/insights");
    expect(anon.status).toBe(404);
    // With no OWNER_ACCOUNT set, not even the owner.
    const saved = owner;
    owner = "";
    expect((await call("/desk/insights", ownerH)).status).toBe(404);
    owner = saved;
  });

  it("counts right on a seeded database, and holds no email", async () => {
    // Joined 10 days ago, synced 3 days ago: active this week, not today.
    const b = await signIn(10 * DAY);
    // Joined 40 days ago, a ranked run 20 days ago: active this month.
    const c = await signIn(40 * DAY);
    // Joined 100 days ago, nothing since.
    const d = await signIn(100 * DAY);
    await env.DB.batch([
      env.DB.prepare("DELETE FROM sessions WHERE user_id IN (?, ?, ?)").bind(b.u.id, c.u.id, d.u.id),
      env.DB.prepare("INSERT INTO profile_blobs (user_id, profile_id, device_id, name, updated_at, bytes) VALUES (?, 'p1', 'd1', 'Main', ?, 10)").bind(b.u.id, ago(5 * DAY)),
      env.DB.prepare("INSERT INTO account_blobs (user_id, device_id, updated_at, bytes) VALUES (?, 'd1', ?, 10)").bind(b.u.id, ago(3 * DAY)),
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W44', 60, ?)").bind(c.u.id, ago(20 * DAY)),
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W47', 70, ?)").bind(owner, ago(DAY / 2)),
      // A duel 5 days old counts; one of 40 days is past the 30 days.
      env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('du1', ?, ?, 'time-30', 1, ?, ?)").bind(owner, b.u.id, ago(5 * DAY), ago(4 * DAY)),
      env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('du2', ?, ?, 'time-30', 1, ?, ?)").bind(owner, c.u.id, ago(40 * DAY), ago(39 * DAY)),
      env.DB.prepare("INSERT INTO open_duels (code, maker_id, board, seed, created_at, ends_at) VALUES ('od1', ?, 'time-30', 2, ?, ?)").bind(b.u.id, ago(DAY), ago(-6 * DAY)),
      env.DB.prepare("INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g1', 'Lunch', ?, ?)").bind(owner, ago(DAY)),
      env.DB.prepare("INSERT INTO friend_invites (code, user_id, created_at, ends_at, uses, max_uses) VALUES ('inv1', ?, ?, ?, 3, 10)").bind(owner, ago(DAY), ago(-6 * DAY)),
      env.DB.prepare("INSERT INTO friend_invites (code, user_id, created_at, ends_at, uses, max_uses) VALUES ('inv2', ?, ?, ?, 2, 10)").bind(b.u.id, ago(DAY), ago(-6 * DAY)),
      env.DB.prepare("INSERT INTO board_posts (id, board, title, summary, status, created_at, updated_at) VALUES (1, 'ideas', 'Dvorak', 'Lessons.', 'planned', ?, ?)").bind(ago(DAY), ago(DAY)),
      env.DB.prepare("INSERT INTO board_votes (post_id, user_id, at) VALUES (1, ?, ?)").bind(owner, ago(DAY)),
      env.DB.prepare("INSERT INTO board_votes (post_id, user_id, at) VALUES (1, ?, ?)").bind(b.u.id, ago(DAY)),
      // b saved its inbox before everything started on: Race off, Reactions on. Its other
      // switches held their old default of off, untouched, so they read as on now.
      env.DB.prepare("INSERT INTO inbox_prefs (user_id, race, reactions, runs, duels, at) VALUES (?, 0, 1, 0, 0, ?)").bind(b.u.id, ago(DAY)),
    ]);
    const sid = (await env.DB.prepare("SELECT id FROM sessions WHERE user_id = ?").bind(owner).first<{ id: string }>())!.id;
    await env.DB.prepare(
      "INSERT INTO push_devices (endpoint, user_id, session_id, p256dh, auth, kinds, quiet_on, quiet_from, quiet_to, created_at) VALUES ('https://push.test/1', ?, ?, 'k', 'a', '[]', 0, 0, 0, ?)",
    ).bind(owner, sid, ago(DAY)).run();

    const r = await call("/desk/insights", ownerH);
    expect(r.status).toBe(200);
    expect(r.cache).toBe("no-store");
    const x = r.body;
    expect(x.accounts).toBe(4);
    expect(x.joined).toHaveLength(30);
    expect(x.joined[29].day).toBe(new Date().toISOString().slice(0, 10));
    expect(x.joined.reduce((s: number, j: any) => s + j.n, 0)).toBe(2);
    expect(x.joined.find((j: any) => j.day === ago(2 * DAY).slice(0, 10)).n).toBe(1);
    expect(x.joined.find((j: any) => j.day === ago(10 * DAY).slice(0, 10)).n).toBe(1);
    expect(x.active).toEqual({ day: 1, week: 2, month: 3 });
    expect(x.totals).toEqual({
      runs: 2, duels: 1, openDuels: 1, groups: 1, invitesUsed: 5, pushDevices: 1, boardVotes: 2, leagues: 0,
      inbox: { race: 3, reactions: 4, runs: 4, duels: 4, suggestions: 4, posts: 4, boards: 4 },
    });
    // Newest first: the owner, b, c, d, each with the day it joined and its last sync.
    expect(x.newest.map((n: any) => n.handle)).toEqual([ownerHandle, b.u.handle, c.u.handle, d.u.handle]);
    expect(x.newest[1]).toEqual({ handle: b.u.handle, joined: ago(10 * DAY).slice(0, 10), synced: expect.stringMatching(/^\d{4}-\d\d-\d\dT/) });
    expect(Date.parse(x.newest[1].synced)).toBeGreaterThan(Date.now() - 3 * DAY - 60_000);
    expect(x.newest[0].synced).toBeNull();
    for (const n of x.newest) expect(Object.keys(n).sort()).toEqual(["handle", "joined", "synced"]);

    // No email and no provider's id anywhere in the answer.
    const ids = await env.DB.prepare("SELECT email, provider_user_id FROM identities").all<{ email: string; provider_user_id: string }>();
    expect(r.text).not.toMatch(/@|email/i);
    for (const i of ids.results ?? []) {
      expect(r.text).not.toContain(i.email);
      expect(r.text).not.toContain(i.provider_user_id);
    }
  });

  it("leaves out a count whose table is missing, rather than sending 0", async () => {
    await env.DB.prepare("DROP TABLE friend_invites").run();
    const r = await call("/desk/insights", ownerH);
    expect(r.status).toBe(200);
    expect("invitesUsed" in r.body.totals).toBe(false);
    expect(r.body.totals.groups).toBe(0);
  });
});

