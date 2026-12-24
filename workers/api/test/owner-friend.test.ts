import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { befriendEveryone, befriendOwner } from "../src/social/owner-friend.js";
import { runSweep } from "../src/sweep.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

/* Friends with the owner (the owner, 22 November 2026: "I'd like
   everyone to start as friends with me automatically." and "yes all
   accounts should be added as my friend."; social/owner-friend.ts).

   A new account is the owner's friend as it is made, once; never when
   OWNER_ACCOUNT is unset, names no account, or is the account itself;
   removing the owner sticks through later sign-ins. The accounts made
   before become friends once, from the sweep, each with a dispatch;
   those that had ended it, or blocked, or been blocked, are left alone;
   nothing reaches the owner. */

beforeEach(clearAll);

let owner = "";
const withOwner = (o: string | undefined = owner) => ({ ...env, OWNER_ACCOUNT: o }) as any;
async function call(method: string, path: string, h: Record<string, string>, o: string | undefined = owner, body?: unknown) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, {
    method, headers: { ...h, Origin: ORIGIN, ...(body === undefined ? {} : { "Content-Type": "application/json" }) },
    body: body === undefined ? undefined : JSON.stringify(body),
  }), withOwner(o), ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: await res.json<any>().catch(() => null) };
}
const follows = async (a: string, b: string) =>
  !!(await env.DB.prepare("SELECT 1 FROM follows WHERE user_id = ? AND follows_id = ?").bind(a, b).first());
const friends = async (a: string, b: string) => (await follows(a, b)) && (await follows(b, a));
const noticesOf = async (id: string) =>
  ((await env.DB.prepare("SELECT kind, from_id FROM notices WHERE user_id = ? ORDER BY at").bind(id).all<{ kind: string; from_id: string }>()).results ?? []);
let seq = 0;
const profile = () => { seq++; return { providerUserId: `of-${Date.now()}-${seq}`, email: `of${Date.now()}-${seq}@example.com`, name: null, avatarUrl: null }; };
async function headersFor(id: string) {
  const { token } = await mintSession(env, id, "test");
  return { Authorization: `Bearer ${token}` };
}

describe("a new account and the owner", () => {
  it("are friends as the account is made, both ways, and the owner is told nothing", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const before = await noticesOf(boss.u.id);
    const u = await resolveUser(withOwner(), "google", profile());
    expect(await friends(u.id, boss.u.id)).toBe(true);
    expect(await noticesOf(boss.u.id)).toEqual(before);
    /* The friendship is the ordinary one: GET /friends says Friend. */
    const h = await headersFor(u.id);
    const list = await call("GET", "/friends", h);
    expect(list.body.following).toEqual([expect.objectContaining({ handle: boss.u.handle, mutual: true })]);
    const st = await call("GET", `/friends/state?h=${boss.u.handle}`, h);
    expect(st.body.states[boss.u.handle]).toBe("friends");
  });

  it("happens once: a second sign-in or a second way in writes nothing", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const p = profile();
    const u = await resolveUser(withOwner(), "google", p);
    const at = await env.DB.prepare("SELECT at FROM follows WHERE user_id = ? AND follows_id = ?").bind(u.id, boss.u.id).first<{ at: string }>();
    await resolveUser(withOwner(), "google", p);
    await resolveUser(withOwner(), "github", { ...p, providerUserId: p.providerUserId + "-gh" });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM follows WHERE (user_id = ?1 AND follows_id = ?2) OR (user_id = ?2 AND follows_id = ?1)").bind(u.id, boss.u.id).first<{ n: number }>();
    expect(n?.n).toBe(2);
    const again = await env.DB.prepare("SELECT at FROM follows WHERE user_id = ? AND follows_id = ?").bind(u.id, boss.u.id).first<{ at: string }>();
    expect(again?.at).toBe(at?.at);
  });

  it("not when OWNER_ACCOUNT is unset, names no account, or is the account itself", async () => {
    const boss = await signIn();
    const a = await resolveUser(withOwner(undefined), "google", profile());
    const b = await resolveUser(withOwner(""), "google", profile());
    const c = await resolveUser(withOwner("no-such-account"), "google", profile());
    for (const x of [a, b, c]) expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM follows WHERE user_id = ? OR follows_id = ?").bind(x.id, x.id).first<{ n: number }>()).toEqual({ n: 0 });
    expect(await follows(boss.u.id, a.id)).toBe(false);
    /* The owner's own account, made while OWNER_ACCOUNT already names it. */
    const self = await signIn();
    await befriendOwner(withOwner(self.u.id), self.u.id);
    expect(await follows(self.u.id, self.u.id)).toBe(false);
  });

  it("removing the owner sticks: signing in again does not bring the friendship back", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const p = profile();
    const u = await resolveUser(withOwner(), "google", p);
    const h = await headersFor(u.id);
    expect((await call("DELETE", `/friends/${boss.u.handle}`, h)).status).toBe(200);
    expect(await friends(u.id, boss.u.id)).toBe(false);
    await resolveUser(withOwner(), "google", p);
    await resolveUser(withOwner(), "github", { ...p, providerUserId: p.providerUserId + "-gh" });
    expect(await follows(u.id, boss.u.id)).toBe(false);
    /* Nor does the sweep's one run for older accounts: one follow is
       left, the owner's, so this account ended it and is left alone. */
    await befriendEveryone(withOwner());
    expect(await friends(u.id, boss.u.id)).toBe(false);
    expect((await noticesOf(u.id)).filter((n) => n.kind === "owner_friend")).toEqual([]);
  });
});

describe("the accounts made before", () => {
  it("each becomes the owner's friend once, with one dispatch, and the owner is told nothing", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn();
    owner = boss.u.id;
    const n = await befriendEveryone(withOwner());
    expect(n).toBe(2);
    expect(await friends(a.u.id, boss.u.id)).toBe(true);
    expect(await friends(b.u.id, boss.u.id)).toBe(true);
    expect(await noticesOf(a.u.id)).toEqual([{ kind: "owner_friend", from_id: boss.u.id }]);
    expect(await noticesOf(boss.u.id)).toEqual([]);
    const box = await call("GET", "/inbox", a.h);
    const [d] = box.body.notices.filter((x: any) => x.kind === "owner_friend");
    expect(d.from).toBe(boss.u.handle);
    expect(d.ownerFriend.title).toBe(`You are now friends with ${boss.u.handle}`);
    expect(d.ownerFriend.body).toEqual([`I am ${boss.u.handle}, and I built this place. I have added you as a friend, so you can send me a duel. You can remove me from your friends at any time, the same as anyone, under You → Friends → People.`]);
    expect(d.ownerFriend.links).toEqual([{ action: "duel", handle: boss.u.handle, label: "Send a duel" }]);
    expect((await call("GET", "/inbox/count", a.h)).body.unseen).toBe(1);

    /* Once: a second run, and the sweep, do nothing, even for an
       account that removed the owner since or one made after. */
    await call("DELETE", `/friends/${boss.u.handle}`, a.h);
    await env.DB.prepare("DELETE FROM follows WHERE user_id = ? OR follows_id = ?").bind(a.u.id, a.u.id).run();
    const c = await signIn();
    expect(await befriendEveryone(withOwner())).toBe(-1);
    await runSweep(withOwner());
    expect(await follows(a.u.id, boss.u.id)).toBe(false);
    expect(await follows(c.u.id, boss.u.id)).toBe(false);
    expect((await noticesOf(a.u.id)).length).toBe(1);
    const done = await env.DB.prepare("SELECT n FROM owner_friend_done WHERE owner_id = ?").bind(boss.u.id).first<{ n: number }>();
    expect(done?.n).toBe(2);
  });

  it("runs from the hourly sweep", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    await runSweep(withOwner());
    expect(await friends(a.u.id, boss.u.id)).toBe(true);
  });

  it("leaves alone friends already, those who ended it, and blocks either way", async () => {
    const boss = await signIn();
    owner = boss.u.id;
    const already = await signIn(), leftOwner = await signIn(), ownerLeft = await signIn(), blockedOwner = await signIn(), blockedByOwner = await signIn();
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(already.u.id, boss.u.id, now),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(boss.u.id, already.u.id, now),
      /* They removed the owner: the owner's follow is left. */
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(boss.u.id, leftOwner.u.id, now),
      /* The owner removed them: theirs is left, and no request stands. */
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(ownerLeft.u.id, boss.u.id, now),
      env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(blockedOwner.u.id, boss.u.id, now),
      env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(boss.u.id, blockedByOwner.u.id, now),
    ]);
    expect(await befriendEveryone(withOwner())).toBe(0);
    expect(await friends(already.u.id, boss.u.id)).toBe(true);
    for (const x of [leftOwner, ownerLeft, blockedOwner, blockedByOwner]) expect(await friends(x.u.id, boss.u.id)).toBe(false);
    for (const x of [already, leftOwner, ownerLeft, blockedOwner, blockedByOwner]) expect(await noticesOf(x.u.id)).toEqual([]);
  });

  it("accepts a request to the owner that still stands, and clears it from the owner's Field Post", async () => {
    const boss = await signIn(), a = await signIn();
    owner = "";
    expect((await call("POST", `/friends/${boss.u.handle}/ask`, a.h, "")).body.state).toBe("asked");
    expect((await noticesOf(boss.u.id)).map((n) => n.kind)).toEqual(["friend_ask"]);
    owner = boss.u.id;
    expect(await befriendEveryone(withOwner())).toBe(1);
    expect(await friends(a.u.id, boss.u.id)).toBe(true);
    expect(await noticesOf(boss.u.id)).toEqual([]);
    expect(await env.DB.prepare("SELECT 1 FROM friend_asks WHERE from_id = ?").bind(a.u.id).first()).toBeNull();
  });

  it("does nothing, and records nothing, with no OWNER_ACCOUNT or one that names no account", async () => {
    await signIn();
    expect(await befriendEveryone(withOwner(undefined))).toBe(-1);
    expect(await befriendEveryone(withOwner("no-such-account"))).toBe(-1);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM follows").first<{ n: number }>()).toEqual({ n: 0 });
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM owner_friend_done").first<{ n: number }>()).toEqual({ n: 0 });
  });

  it("its dispatch shows only while the two are friends", async () => {
    const boss = await signIn(), a = await signIn();
    owner = boss.u.id;
    await befriendEveryone(withOwner());
    await call("DELETE", `/friends/${a.u.handle}`, boss.h);
    const box = await call("GET", "/inbox", a.h);
    expect(box.body.notices.filter((x: any) => x.kind === "owner_friend")).toEqual([]);
    expect((await call("GET", "/inbox/count", a.h)).body.unseen).toBe(0);
  });

  it("People your friends know never joins two people through the owner alone", async () => {
    const boss = await signIn(), a = await signIn(), b = await signIn(), c = await signIn();
    owner = boss.u.id;
    await befriendEveryone(withOwner());
    for (const x of [a, b, c]) expect((await call("PUT", "/friends/known", x.h, owner, { on: true })).status).toBe(200);
    expect((await call("GET", "/friends/known", a.h)).body.people).toEqual([]);
    /* A friend in common who is not the owner still counts, once. */
    const now = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, c.u.id, now),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(c.u.id, a.u.id, now),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(b.u.id, c.u.id, now),
      env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(c.u.id, b.u.id, now),
    ]);
    expect((await call("GET", "/friends/known", a.h)).body.people).toEqual([expect.objectContaining({ handle: b.u.handle, shared: 1 })]);
  });
});
