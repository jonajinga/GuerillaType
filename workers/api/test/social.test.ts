import { env } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { call, clearAll, honestSubmission, signIn, ticketFor } from "./social-helpers.js";

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";

describe("follows", () => {
  it("a follow is one-way until it is returned, and then it is mutual", async () => {
    const a = await signIn(), b = await signIn();
    const r = await call("POST", `/friends/${b.u.handle}`, a.h);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ handle: b.u.handle, mutual: false });
    // Following twice is the same follow.
    expect((await (await call("POST", `/friends/${b.u.handle}`, a.h)).json<any>()).mutual).toBe(false);

    let mine = await (await call("GET", "/friends", a.h)).json<any>();
    expect(mine).toEqual({ following: [{ handle: b.u.handle, mutual: false, public: false, pic: seededPicture(b.u.handle) }], followers: [] });
    const theirs = await (await call("GET", "/friends", b.h)).json<any>();
    expect(theirs).toEqual({ following: [], followers: [{ handle: a.u.handle, public: false, pic: seededPicture(a.u.handle) }] });

    expect((await (await call("POST", `/friends/${a.u.handle}`, b.h)).json<any>()).mutual).toBe(true);
    mine = await (await call("GET", "/friends", a.h)).json<any>();
    expect(mine.following).toEqual([{ handle: b.u.handle, mutual: true, public: false, pic: seededPicture(b.u.handle) }]);
    expect(mine.followers).toEqual([]);

    // Unfollowing is idempotent, and ends the friendship both ways.
    expect((await call("DELETE", `/friends/${b.u.handle}`, a.h)).status).toBe(200);
    expect((await call("DELETE", `/friends/${b.u.handle}`, a.h)).status).toBe(200);
    expect((await (await call("GET", "/friends", b.h)).json<any>()).following).toEqual([{ handle: a.u.handle, mutual: false, public: false, pic: seededPicture(a.u.handle) }]);
  });

  it("shows whether a followed person has a public profile", async () => {
    const a = await signIn(), b = await signIn();
    await call("PUT", "/me/public", b.h, { profileId: PROFILE, summary: {} });
    await call("POST", `/friends/${b.u.handle}`, a.h);
    expect((await (await call("GET", "/friends", a.h)).json<any>()).following[0].public).toBe(true);
  });

  it("refuses unknown handles, yourself, no session and an untrusted origin", async () => {
    const a = await signIn();
    expect((await call("POST", "/friends/NoSuchHandle000", a.h)).status).toBe(404);
    expect((await call("POST", "/friends/../../x", a.h)).status).toBe(404);
    expect((await call("POST", `/friends/${a.u.handle}`, a.h)).status).toBe(400);
    expect((await call("GET", "/friends")).status).toBe(401);
    const b = await signIn();
    expect((await call("POST", `/friends/${b.u.handle}`, { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" })).status).toBe(403);
  });

  it("caps follows at 100", async () => {
    const a = await signIn();
    const stmts = [];
    for (let i = 0; i < 100; i++) {
      const id = `followed-${i}`;
      stmts.push(env.DB.prepare("INSERT INTO users (id, email, handle, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
        .bind(id, `${id}@x.test`, `Followed${i}`, "2026-01-01T00:00:00Z", "2026-01-01T00:00:00Z"));
      stmts.push(env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?)").bind(a.u.id, id, "2026-01-01T00:00:00Z"));
    }
    await env.DB.batch(stmts);
    const b = await signIn();
    const r = await call("POST", `/friends/${b.u.handle}`, a.h);
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("too_many");
    // An existing follow is still fine to repeat at the cap.
    expect((await call("POST", "/friends/Followed5", a.h)).status).toBe(200);
    await call("DELETE", "/friends/Followed5", a.h);
    expect((await call("POST", `/friends/${b.u.handle}`, a.h)).status).toBe(200);
  });
});

describe("blocks", () => {
  it("removes follows both ways, stops either following the other, and lifts cleanly", async () => {
    const a = await signIn(), b = await signIn();
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    expect((await call("POST", `/blocks/${b.u.handle}`, a.h)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM follows").first<any>()).n).toBe(0);
    expect(await (await call("GET", "/blocks", a.h)).json()).toEqual({ blocked: [b.u.handle] });

    // To the blocked person the blocker looks like an unknown handle.
    expect((await call("POST", `/friends/${a.u.handle}`, b.h)).status).toBe(404);
    expect((await call("POST", `/friends/${b.u.handle}`, a.h)).status).toBe(404);
    // And they do not show up as a follower either.
    expect((await (await call("GET", "/friends", a.h)).json<any>()).followers).toEqual([]);

    expect((await call("DELETE", `/blocks/${b.u.handle}`, a.h)).status).toBe(200);
    expect(await (await call("GET", "/blocks", a.h)).json()).toEqual({ blocked: [] });
    expect((await call("POST", `/friends/${a.u.handle}`, b.h)).status).toBe(200);
  });

  it("refuses unknown handles and yourself", async () => {
    const a = await signIn();
    expect((await call("POST", "/blocks/NoSuchHandle000", a.h)).status).toBe(404);
    expect((await call("POST", `/blocks/${a.u.handle}`, a.h)).status).toBe(400);
    expect((await call("GET", "/blocks")).status).toBe(401);
  });
});

describe("account deletion", () => {
  it("removes every new row and every leaderboard proof of the account", async () => {
    const me = await signIn(), other = await signIn();
    // A public profile, two board entries with proofs, an
    // unspent ticket, reports by and about me, follows and blocks both ways.
    await call("PUT", "/me/public", me.h, { profileId: PROFILE, summary: { xp: 5 } });
    for (const board of ["words-50", "daily"]) {
      const s = await honestSubmission(me.u.id, board, { agoMs: 60_000 });
      expect((await (await call("POST", "/lb/submit", me.h, s.body)).json<any>()).accepted).toBe(true);
    }
    await ticketFor(me.u.id, "time-60", 0);
    const s = await honestSubmission(other.u.id, "words-50");
    await call("POST", "/lb/submit", other.h, s.body);
    await call("POST", "/lb/report", me.h, { board: "words-50", period: "all", handle: other.u.handle, reason: "other" });
    await call("POST", "/lb/report", other.h, { board: "words-50", period: "all", handle: me.u.handle, reason: "bot" });
    await call("POST", `/friends/${other.u.handle}`, me.h);
    await call("POST", `/friends/${me.u.handle}`, other.h);
    const third = await signIn();
    await call("POST", `/blocks/${third.u.handle}`, me.h);
    await call("POST", `/blocks/${me.u.handle}`, other.h);
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/lb/` })).objects).toHaveLength(2);

    const r = await call("DELETE", "/auth/account", me.h);
    expect(r.status).toBe(200);

    const tables: [string, string][] = [
      ["public_profiles", "user_id = ?1"],
      ["lb_entries", "user_id = ?1"],
      ["lb_tickets", "user_id = ?1"],
      ["lb_flags", "user_id = ?1 OR reporter_id = ?1"],
      ["follows", "user_id = ?1 OR follows_id = ?1"],
      ["blocks", "user_id = ?1 OR blocked_id = ?1"],
    ];
    for (const [t, where] of tables) {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE ${where}`).bind(me.u.id).first<any>();
      expect(n.n, t).toBe(0);
    }
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/` })).objects).toHaveLength(0);
    // Everybody else's are untouched.
    // One run on a test's board is kept in four windows, one proof.
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(other.u.id).first<any>()).n).toBe(4);
    expect((await env.SYNC.list({ prefix: `u/${other.u.id}/lb/` })).objects).toHaveLength(1);
  });

  it("a proof that lands after the account is gone is swept by the hourly backstop", async () => {
    const me = await signIn();
    await call("DELETE", "/auth/account", me.h);
    // As if a submission had passed every check before the deletion and
    // wrote its object after the sweep in deleteAccount.
    await env.SYNC.put(`u/${me.u.id}/lb/words-50/all/late.bin`, new Uint8Array([1, 0, 0]));
    await runSweep(env);
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/` })).objects).toHaveLength(0);
  });
});
