import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { duelFinished } from "../src/social/shared.js";
import { SHARED_IDS, bookAchievements, duelAchievements, wholeTimes } from "../../../src/assets/js/social/shared-achievements.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";

/* Shared achievements (release 62; plans/social.md, section 6, and
   plans/boards.md, "Release 62, shared achievements"): both friends earn
   one at the same moment, once, from real events only (a duel both
   finished, which the Worker replayed, and a book both typed after they
   joined it), and nothing takes one away. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const sharedOf = async (a: Who) => (await call("GET", "/shared-achievements", a.h)).json<any>();
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const rows = async (userId: string) =>
  (await env.DB.prepare("SELECT friend_id, tie, ach, at FROM shared_achievements WHERE user_id = ? ORDER BY ach").bind(userId).all<any>()).results ?? [];

async function pair() {
  const a = await signIn(), b = await signIn();
  await friends(a, b);
  await call("PUT", "/inbox/prefs", b.h, { duels: true });
  await call("PUT", "/inbox/prefs", a.h, { duels: true });
  return { a, b };
}
const startDuel = async (a: Who, b: Who) => (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
const typeIt = async (who: Who, duel: any, seed: number) =>
  (await call("POST", `/duels/${duel.id}/run`, who.h, { log: pack(typeRun(rankedText(duel.board, duel.seed), duel.board, { seed })) })).json<any>();

describe("the catalog", () => {
  it("has four, each defined once (62.2 A), and the rules are pure", () => {
    expect(SHARED_IDS).toEqual(["duel-first", "duel-ten", "book-chapter", "book-whole"]);
    expect(duelAchievements(0)).toEqual([]);
    expect(duelAchievements(1)).toEqual(["duel-first"]);
    expect(duelAchievements(9)).toEqual(["duel-first"]);
    expect(duelAchievements(10)).toEqual(["duel-first", "duel-ten"]);
    const at = "2026-11-10T00:00:00.000Z";
    expect(bookAchievements({ at, aWhole: "2026-11-11T00:00:00.000Z", bWhole: null, aDone: null, bDone: null })).toEqual([]);
    expect(bookAchievements({ at, aWhole: "2026-11-09T00:00:00.000Z", bWhole: "2026-11-11T00:00:00.000Z", aDone: null, bDone: null })).toEqual([]);
    expect(bookAchievements({ at, aWhole: "2026-11-11T00:00:00.000Z", bWhole: "2026-11-12T00:00:00.000Z", aDone: "2026-11-11T00:00:00.000Z", bDone: "2026-11-12T00:00:00.000Z" }))
      .toEqual(["book-chapter", "book-whole"]);
  });

  it("works out a whole chapter and a whole book from a profile's typed marks", () => {
    const chapters = [{ n: 2 }, { n: 1 }];
    expect(wholeTimes({}, chapters)).toEqual({ whole: null, done: null });
    const t = { "0:p0": { at: "2026-11-10T01:00:00.000Z" }, "0:p1": { at: "2026-11-10T03:00:00.000Z" } };
    expect(wholeTimes(t, chapters)).toEqual({ whole: "2026-11-10T03:00:00.000Z", done: null });
    expect(wholeTimes({ ...t, "1:p0": { at: "2026-11-10T02:00:00.000Z" } }, chapters)).toEqual({ whole: "2026-11-10T03:00:00.000Z", done: "2026-11-10T03:00:00.000Z" });
    expect(wholeTimes({ "0:p0": { at: "2026-11-10T01:00:00.000Z" } }, chapters)).toEqual({ whole: null, done: null });
  });
});

describe("from duels", () => {
  it("a duel both finished earns First duel for both, at one moment, once; the one there reads it, the other gets a notice", async () => {
    const { a, b } = await pair();
    const duel = await startDuel(a, b);
    const first = await typeIt(a, duel, 1);
    expect(first.shared).toEqual([]);
    expect(await rows(a.u.id)).toEqual([]);
    const last = await typeIt(b, duel, 2);
    expect(last.shared).toEqual(["duel-first"]);
    const ra = await rows(a.u.id), rb = await rows(b.u.id);
    expect(ra.map((r: any) => r.ach)).toEqual(["duel-first"]);
    expect(rb.map((r: any) => r.ach)).toEqual(["duel-first"]);
    expect(ra[0].at).toBe(rb[0].at);
    expect(ra[0].tie).toBe(rb[0].tie);
    expect(ra[0].friend_id).toBe(b.u.id);
    // 62.1 A: the one who was away hears in the inbox, once; the one
    // who finished it does not.
    const na = (await inbox(a)).notices.filter((n: any) => n.kind === "shared");
    expect(na).toHaveLength(1);
    expect(na[0]).toMatchObject({ from: b.u.handle, data: { ach: "duel-first" } });
    expect((await inbox(b)).notices.filter((n: any) => n.kind === "shared")).toHaveLength(0);
    // A second duel adds to the count and earns nothing new.
    const again = await startDuel(b, a);
    await typeIt(b, again, 3);
    expect((await typeIt(a, again, 4)).shared).toEqual([]);
    expect(await rows(a.u.id)).toHaveLength(1);
    const box = await sharedOf(a);
    expect(box.friends).toEqual([{ with: b.u.handle, open: true, duels: 2, earned: [{ id: "duel-first", at: ra[0].at }] }]);
  });

  it("a duel counts once, however often its finish is judged", async () => {
    const { a, b } = await pair();
    const duel = await startDuel(a, b);
    await typeIt(a, duel, 1);
    await typeIt(b, duel, 2);
    const d = await env.DB.prepare("SELECT id, a_id, b_id FROM duels WHERE id = ?").bind(duel.id).first<any>();
    expect(await duelFinished(env, d)).toEqual([]);
    expect(await duelFinished(env, d)).toEqual([]);
    expect((await env.DB.prepare("SELECT duels FROM shared_counts").first<any>()).duels).toBe(1);
  });

  it("a duel typed by one only, or never finished, earns nothing", async () => {
    const { a, b } = await pair();
    const duel = await startDuel(a, b);
    await typeIt(a, duel, 1);
    await env.DB.prepare("UPDATE duels SET ends_at = ? WHERE id = ?").bind(new Date(Date.now() - 1000).toISOString(), duel.id).run();
    expect((await call("POST", `/duels/${duel.id}/run`, b.h, { log: pack(typeRun(rankedText(duel.board, duel.seed), duel.board, { seed: 2 })) })).status).toBe(410);
    expect(await rows(a.u.id)).toEqual([]);
    expect(await rows(b.u.id)).toEqual([]);
    expect((await sharedOf(a)).friends).toEqual([]);
  });

  it("ten duels means ten with the same friend (62.3 A), and a handicap duel counts (62.5)", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    await friends(a, c);
    await call("PUT", "/inbox/prefs", c.h, { duels: true });
    // Nine finished with B already; five with C.
    const [lo, hi] = a.u.id < b.u.id ? [a.u.id, b.u.id] : [b.u.id, a.u.id];
    await env.DB.prepare("INSERT INTO shared_counts (lo_id, hi_id, duels) VALUES (?, ?, 9)").bind(lo, hi).run();
    const withC = await startDuel(a, c);
    await typeIt(a, withC, 5);
    expect((await typeIt(c, withC, 6)).shared).toEqual(["duel-first"]);
    expect((await rows(a.u.id)).filter((r: any) => r.friend_id === c.u.id).map((r: any) => r.ach)).toEqual(["duel-first"]);
    // The tenth with B is a handicap duel, accepted, typed by both.
    const now = new Date().toISOString(), ends = new Date(Date.now() + 3600_000).toISOString();
    await env.DB.prepare(
      `INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at, handicap, a_avg, a_avg_replayed, b_avg, b_avg_replayed, b_ok)
       VALUES ('hcap-duel-1', ?, ?, 'words-25', 77, ?, ?, 1, 40, 1, 50, 1, 1)`,
    ).bind(a.u.id, b.u.id, now, ends).run();
    const h = { id: "hcap-duel-1", board: "words-25", seed: 77 };
    await typeIt(b, h, 7);
    expect((await typeIt(a, h, 8)).shared).toEqual(["duel-first", "duel-ten"]);
    expect((await rows(b.u.id)).map((r: any) => r.ach)).toEqual(["duel-first", "duel-ten"]);
    const box = await sharedOf(a);
    expect(box.friends.find((f: any) => f.with === b.u.handle).duels).toBe(10);
    expect(box.friends.find((f: any) => f.with === c.u.handle).duels).toBe(1);
  });
});

describe("from a book typed together", () => {
  async function bookPair() {
    const { a, b } = await pair();
    const { id } = await (await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle })).json<any>();
    expect((await call("POST", `/together/${id}/join`, b.h)).status).toBe(200);
    const joinedAt = (await env.DB.prepare("SELECT at FROM book_pairs WHERE id = ?").bind(id).first<any>()).at as string;
    return { a, b, id, joinedAt };
  }
  const soon = (ms: number) => new Date(Date.now() + ms).toISOString();
  const progress = (who: Who, body: Record<string, unknown>) => call("PUT", "/together/progress", who.h, { book: "moby-dick", ch: 3, ...body });

  it("a chapter, then the book, each earned by both once both have typed it after they joined; both hear in the inbox", async () => {
    const { a, b } = await bookPair();
    expect((await progress(a, { whole: soon(1000), done: null })).status).toBe(200);
    expect(await rows(a.u.id)).toEqual([]);
    await progress(b, { whole: soon(2000), done: null });
    expect((await rows(a.u.id)).map((r: any) => r.ach)).toEqual(["book-chapter"]);
    expect((await rows(b.u.id)).map((r: any) => r.ach)).toEqual(["book-chapter"]);
    for (const who of [a, b]) {
      expect((await inbox(who)).notices.filter((n: any) => n.kind === "shared").map((n: any) => n.data.ach)).toEqual(["book-chapter"]);
    }
    // Sent again, nothing is earned twice.
    await progress(b, { whole: soon(2000), done: null });
    expect(await rows(b.u.id)).toHaveLength(1);
    // The whole book.
    await progress(a, { whole: soon(3000), done: soon(3000) });
    await progress(b, { done: soon(4000) });
    expect((await rows(a.u.id)).map((r: any) => r.ach)).toEqual(["book-chapter", "book-whole"]);
    expect((await (await call("GET", "/together", b.h)).json<any>()).books[0]).toMatchObject({ whole: expect.any(String), done: expect.any(String) });
    for (const who of [a, b]) {
      expect((await inbox(who)).notices.filter((n: any) => n.kind === "shared").map((n: any) => n.data.ach).sort()).toEqual(["book-chapter", "book-whole"]);
    }
  });

  it("a chapter one of them typed before both joined does not count", async () => {
    const { a, b, joinedAt } = await bookPair();
    const before = new Date(Date.parse(joinedAt) - 60_000).toISOString();
    await progress(a, { whole: before, done: before });
    await progress(b, { whole: soon(1000), done: soon(1000) });
    expect(await rows(a.u.id)).toEqual([]);
  });

  it("an ask not joined, a friend no longer, or a time that is not one, earns nothing", async () => {
    const { a, b } = await pair();
    await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle });
    await progress(a, { whole: soon(1000) });
    await progress(b, { whole: soon(1000) });
    expect(await rows(a.u.id)).toEqual([]);
    const j = await bookPair();
    await call("DELETE", `/friends/${j.b.u.handle}`, j.a.h);
    await progress(j.a, { whole: soon(1000) });
    await progress(j.b, { whole: soon(1000) });
    expect(await rows(j.a.u.id)).toEqual([]);
    expect((await progress(a, { whole: soon(3600_000) })).status).toBe(400);
    expect((await progress(a, { whole: "yesterday" })).status).toBe(400);
    // An older site sends the chapter alone, and that still works.
    expect((await call("PUT", "/together/progress", a.h, { book: "moby-dick", ch: 1 })).status).toBe(200);
  });
});

describe("nothing is taken away", () => {
  async function earned() {
    const { a, b } = await pair();
    const duel = await startDuel(a, b);
    await typeIt(a, duel, 1);
    await typeIt(b, duel, 2);
    return { a, b };
  }

  it("when the two stop being friends, both keep it, with the handle (62.4 A)", async () => {
    const { a, b } = await earned();
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    expect((await sharedOf(a)).friends).toEqual([{ with: b.u.handle, open: false, duels: null, earned: [expect.objectContaining({ id: "duel-first" })] }]);
    expect((await sharedOf(b)).friends[0]).toMatchObject({ with: a.u.handle, open: false });
  });

  it("a block hides the handle and deletes the count, and keeps what was earned", async () => {
    const { a, b } = await earned();
    expect((await call("POST", `/blocks/${b.u.handle}`, a.h)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM shared_counts").first<any>()).n).toBe(0);
    for (const who of [a, b]) {
      expect((await sharedOf(who)).friends).toEqual([{ with: null, open: false, duels: null, earned: [expect.objectContaining({ id: "duel-first" })] }]);
    }
  });

  it("when the friend deletes their account, it stays as a former friend's", async () => {
    const { a, b } = await earned();
    expect((await call("DELETE", "/auth/account", b.h)).status).toBe(200);
    const left = await rows(a.u.id);
    expect(left).toHaveLength(1);
    expect(left[0].friend_id).toBeNull();
    expect((await sharedOf(a)).friends).toEqual([{ with: null, open: false, duels: null, earned: [expect.objectContaining({ id: "duel-first" })] }]);
  });

  it("needs an account", async () => {
    expect((await call("GET", "/shared-achievements")).status).toBe(401);
  });
});
