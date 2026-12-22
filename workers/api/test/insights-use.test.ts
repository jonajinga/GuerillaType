/* How people use the site (release 190; src/messages/insights-use.ts):
   GET /desk/insights?days= on a seeded set, each new figure worked out
   by hand, the period honored, one failing query leaving out only its
   own figure, and no email, handle or provider's id in the answer. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { ensureActiveDays } from "../src/active-days.js";

const DAY = 86_400_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();
const dayAgo = (d: number) => ago(d * DAY).slice(0, 10);
let owner = "";
let ownerH: Record<string, string> = {};

async function get(days?: number) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + "/desk/insights" + (days ? `?days=${days}` : ""), { headers: { Origin: ORIGIN, ...ownerH } }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  const text = await res.text();
  return { status: res.status, text, body: JSON.parse(text) as any };
}

beforeEach(async () => {
  await ensureActiveDays(env);
  await clearAll();
  await env.DB.batch([
    "board_votes", "board_posts", "push_devices", "friend_invites", "open_duels", "duels", "follows", "group_members",
    "friend_groups", "lb_runs", "opt_outs", "league_members", "passkeys", "active_days", "identities",
  ].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
  await env.DB.prepare("DELETE FROM users").run();
  const o = await signIn(200 * DAY);
  owner = o.u.id;
  ownerH = o.h;
});

describe("desk insights: how people use the site", () => {
  it("counts new accounts, public pages and notifications", async () => {
    const a = await signIn(0.2 * DAY);
    const b = await signIn(3 * DAY);
    await signIn(20 * DAY);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'public_page', ?)").bind(b.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'rating', ?)").bind(b.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'rating', ?)").bind(a.u.id, ago(DAY)),
    ]);
    const sid = (await env.DB.prepare("SELECT id FROM sessions WHERE user_id = ?").bind(a.u.id).first<{ id: string }>())!.id;
    await env.DB.prepare(
      "INSERT INTO push_devices (endpoint, user_id, session_id, p256dh, auth, kinds, quiet_on, quiet_from, quiet_to, created_at) VALUES ('https://push.test/1', ?, ?, 'k', 'a', '[]', 0, 0, 0, ?)",
    ).bind(a.u.id, sid, ago(DAY)).run();
    const r = await get(30);
    expect(r.status).toBe(200);
    expect(r.body.days).toBe(30);
    // The new accounts since midnight UTC depend on the hour; a 0.2 day old one is today unless it is early.
    expect(r.body.accountsMore.newWeek).toBe(2);
    expect(r.body.accountsMore.newPeriod).toBe(3);
    expect(r.body.accountsMore.publicPage).toBe(3);
    expect(r.body.accountsMore.notifying).toBe(1);
    expect(r.body.off.optOuts).toEqual({ public_page: 1, rating: 2 });
    expect((await get(7)).body.accountsMore.newPeriod).toBe(2);
    expect((await get(7)).body.joined).toHaveLength(7);
    expect((await get(365)).body.joined).toHaveLength(365);
    // Anything but the four periods is the 30 days.
    expect((await get(11)).body.days).toBe(30);
  });

  it("counts active accounts in the period from the days each was active", async () => {
    const a = await signIn(60 * DAY);
    const b = await signIn(60 * DAY);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO active_days (user_id, day) VALUES (?, ?)").bind(a.u.id, dayAgo(2)),
      env.DB.prepare("INSERT INTO active_days (user_id, day) VALUES (?, ?)").bind(a.u.id, dayAgo(40)),
      env.DB.prepare("INSERT INTO active_days (user_id, day) VALUES (?, ?)").bind(b.u.id, dayAgo(40)),
    ]);
    expect((await get(7)).body.activePeriod).toBe(1);
    expect((await get(90)).body.activePeriod).toBe(2);
  });

  it("counts the ways in by account, and passkeys", async () => {
    const a = await signIn();
    await signIn();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO identities (provider, provider_user_id, user_id, email, created_at) VALUES ('github', 'g1', ?, 'x@example.com', ?)").bind(a.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO identities (provider, provider_user_id, user_id, email, created_at) VALUES ('email', 'e1', ?, 'y@example.com', ?)").bind(a.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO passkeys (id, user_id, public_key, alg, name, created_at) VALUES ('pk1', ?, 'k', -7, 'Laptop', ?)").bind(a.u.id, ago(DAY)),
    ]);
    const r = await get();
    // Three accounts with a Google identity (the owner and two), a GitHub, a link and a passkey on one.
    expect(r.body.signIn).toEqual({ google: 3, github: 1, link: 1, passkey: 1 });
    expect(r.text).not.toMatch(/@|email/i);
  });

  it("counts what a new account did in its first week", async () => {
    // Made 20 days ago: did a run on day 2, a friend on day 3, a duel on day 12 (too late).
    const a = await signIn(20 * DAY);
    // Made 20 days ago, did nothing.
    await signIn(20 * DAY);
    // Made 3 days ago: not yet a week old, so not counted.
    const c = await signIn(3 * DAY);
    await env.DB.batch([
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W44', 50, ?)").bind(a.u.id, ago(18 * DAY)),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, owner, ago(17 * DAY)),
      env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('d1', ?, ?, 'time-30', 1, ?, ?)").bind(a.u.id, owner, ago(8 * DAY), ago(7 * DAY)),
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W47', 50, ?)").bind(c.u.id, ago(DAY)),
    ]);
    const fw = (await get(30)).body.firstWeek;
    expect(fw.n).toBe(2);
    expect(fw.days).toBe(30);
    const by = Object.fromEntries(fw.items.map((i: any) => [i.key, i.n]));
    expect(by).toEqual({ run: 1, friend: 1, camp: 0, duel: 0, notifications: 0, vote: 0 });
    // A longer period still looks back 30 days only, as the runs are kept.
    expect((await get(365)).body.firstWeek.days).toBe(30);
    // With no account old enough, the section is not sent.
    await env.DB.prepare("DELETE FROM users WHERE id != ?").bind(owner).run();
    expect("firstWeek" in (await get(30)).body).toBe(false);
  });

  it("counts features used by the accounts active in the period", async () => {
    const a = await signIn(60 * DAY);
    const b = await signIn(60 * DAY);
    const idle = await signIn(60 * DAY);
    const g = "grp1";
    await env.DB.batch([
      env.DB.prepare("INSERT INTO active_days (user_id, day) VALUES (?, ?)").bind(a.u.id, dayAgo(1)),
      env.DB.prepare("INSERT INTO active_days (user_id, day) VALUES (?, ?)").bind(b.u.id, dayAgo(1)),
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W47', 50, ?)").bind(a.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W47', 55, ?)").bind(a.u.id, ago(2 * DAY)),
      // An account that was not active (no active_days row) is not counted.
      env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-30', '2026-W47', 55, ?)").bind(idle.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('d1', ?, ?, 'time-30', 1, ?, ?)").bind(a.u.id, b.u.id, ago(DAY), ago(-DAY)),
      env.DB.prepare("INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES (?, 'Lunch', ?, ?)").bind(g, b.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)").bind(g, b.u.id, ago(DAY)),
    ]);
    const f = (await get(30)).body.features;
    expect(f.n).toBe(2);
    expect(Object.fromEntries(f.items.map((i: any) => [i.key, i.n]))).toEqual({
      boards: 1, friends: 0, duels: 2, camps: 1, trading: 0, votes: 0,
    });
  });

  it("counts what is done together in the period", async () => {
    const a = await signIn(60 * DAY);
    const b = await signIn(60 * DAY);
    const c = await signIn(60 * DAY);
    await env.DB.batch([
      // a and b are friends since 5 days ago; a and c follow one way only; the owner and c were friends 50 days ago.
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, ago(6 * DAY)),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(b.u.id, a.u.id, ago(5 * DAY)),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, c.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(owner, c.u.id, ago(50 * DAY)),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(c.u.id, owner, ago(50 * DAY)),
      env.DB.prepare("INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g1', 'Lunch', ?, ?)").bind(a.u.id, ago(2 * DAY)),
      env.DB.prepare("INSERT INTO friend_groups (id, name, owner_id, created_at) VALUES ('g2', 'Old', ?, ?)").bind(a.u.id, ago(60 * DAY)),
      env.DB.prepare("INSERT INTO trade_log (id, listing_id, a_id, a_item, b_id, at, ok) VALUES ('t1', 'l1', ?, 'beret', ?, ?, 1)").bind(a.u.id, b.u.id, ago(3 * DAY)),
      env.DB.prepare("INSERT INTO trade_log (id, listing_id, a_id, a_item, b_id, at, ok) VALUES ('t2', 'l2', ?, 'beret', ?, ?, 1)").bind(a.u.id, b.u.id, ago(80 * DAY)),
      env.DB.prepare("INSERT INTO board_posts (id, board, title, summary, status, created_at, updated_at) VALUES (1, 'ideas', 'X', 'Y', 'planned', ?, ?)").bind(ago(DAY), ago(DAY)),
      env.DB.prepare("INSERT INTO board_votes (post_id, user_id, at) VALUES (1, ?, ?)").bind(a.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO board_votes (post_id, user_id, at) VALUES (1, ?, ?)").bind(b.u.id, ago(40 * DAY)),
    ]);
    expect((await get(30)).body.together).toEqual({ friendships: 1, camps: 1, trades: 1, votes: 1 });
    expect((await get(90)).body.together).toEqual({ friendships: 2, camps: 2, trades: 2, votes: 2 });
    expect((await get(7)).body.together).toEqual({ friendships: 1, camps: 1, trades: 1, votes: 1 });
  });

  it("counts the accounts in leagues and the inbox switches turned off", async () => {
    const a = await signIn();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO league_members (user_id, level, joined_at) VALUES (?, 0, ?)").bind(a.u.id, ago(DAY)),
      env.DB.prepare("INSERT INTO inbox_prefs (user_id, race, reactions, runs, duels, at) VALUES (?, 0, 1, 1, 1, ?)").bind(a.u.id, ago(DAY)),
    ]);
    const r = (await get()).body;
    expect(r.totals.leagues).toBe(1);
    expect(r.off.inbox.race).toBe(1);
    expect(r.off.inbox.posts).toBe(0);
  });

  it("tells the desk's board list which posts have a response", async () => {
    await env.DB.batch([
      env.DB.prepare("INSERT INTO board_posts (id, board, title, summary, status, response, created_at, updated_at) VALUES (1, 'ideas', 'A', 'a', 'planned', 'Soon.', ?, ?)").bind(ago(DAY), ago(DAY)),
      env.DB.prepare("INSERT INTO board_posts (id, board, title, summary, status, response, created_at, updated_at) VALUES (2, 'ideas', 'B', 'b', 'review', NULL, ?, ?)").bind(ago(DAY), ago(DAY)),
    ]);
    const ctx = createExecutionContext();
    const res = await worker.fetch(new Request(API + "/desk/board", { headers: { Origin: ORIGIN, ...ownerH } }), { ...env, OWNER_ACCOUNT: owner } as any, ctx);
    await waitOnExecutionContext(ctx);
    const posts = (await res.json<any>()).posts;
    expect(Object.fromEntries(posts.map((p: any) => [p.n, p.responded]))).toEqual({ 1: true, 2: false });
  });

  it("leaves out only the figure whose query fails", async () => {
    await env.DB.prepare("DROP TABLE trade_log").run();
    await env.DB.prepare("DROP TABLE passkeys").run();
    const r = (await get()).body;
    expect("trades" in r.together).toBe(false);
    expect(r.together.friendships).toBe(0);
    expect("passkey" in r.signIn).toBe(false);
    expect(r.signIn.google).toBe(1);
    expect(r.accountsMore.newPeriod).toBe(0);
  });
});
