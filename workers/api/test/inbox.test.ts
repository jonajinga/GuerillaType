import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DUEL_BOARD } from "../src/social/duels.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { canonicalQuery } from "../../../lib/og/r-meta.js";
import { encodeLog, toBase64Url } from "../../../src/assets/js/share/codec.js";

/* The inbox, race notices, phrases sent back, runs sent to a friend and
   duels (release 35; plans/boards.md, R1 to R10, and release 39's
   Limits). */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
const DAY = 86_400_000;

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const publicPage = (a: Who) => call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: {} });
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const tell = (from: Who, to: Who, body: Record<string, unknown> = {}) =>
  call("POST", "/inbox/race", from.h, { to: to.u.handle, wpm: 72.5, acc: 98, theirs: 68, ...body });
const prefs = (a: Who, p: Record<string, boolean>) => call("PUT", "/inbox/prefs", a.h, p);

const quoteLink = () => ({
  q: canonicalQuery("v=1&wpm=70&acc=97&mode=quote&src=q:q-emerson-friend"),
  f: "v=1&ru=" + toBase64Url(encodeLog([["a", 0], ["b", 120]], { quantum: 1 })),
});
const wordsLink = (words: string) => ({
  q: canonicalQuery("v=1&wpm=60&acc=95&mode=time&dur=15&lang=en-1k"),
  f: new URLSearchParams({ v: "1", t: words, ru: toBase64Url(encodeLog([["t", 0], ["h", 100]], { quantum: 1 })) }).toString(),
});

describe("race notices", () => {
  it("reach a sharer with a public page, name a friend and call anyone else Someone", async () => {
    const sharer = await signIn(), stranger = await signIn(), friend = await signIn();
    await publicPage(sharer);
    await friends(sharer, friend);
    expect((await tell(stranger, sharer)).status).toBe(200);
    expect((await tell(friend, sharer)).status).toBe(200);
    const box = await inbox(sharer);
    expect(box.unseen).toBe(2);
    // Every switch starts on (the owner, 23 November 2026).
    expect(box.prefs).toEqual({ race: true, reactions: true, runs: true, duels: true, suggestions: true, posts: true, boards: true, trades: true });
    const [fromFriend, fromStranger] = box.notices;
    expect(fromFriend).toMatchObject({ kind: "race", from: friend.u.handle, data: { wpm: 72.5, acc: 98, theirs: 68 }, canReply: true });
    expect(fromStranger).toMatchObject({ kind: "race", from: null, canReply: false });
    expect(JSON.stringify(fromStranger)).not.toContain(stranger.u.handle);
    expect((await (await call("GET", "/inbox/count", sharer.h)).json<any>()).unseen).toBe(2);
    await call("POST", "/inbox/seen", sharer.h);
    expect((await (await call("GET", "/inbox/count", sharer.h)).json<any>()).unseen).toBe(0);
  });

  it("are dropped without a word when the page is off, the switch is off or either has blocked the other", async () => {
    const sharer = await signIn(), racer = await signIn();
    // No public page: the racer is told nothing different.
    expect(await (await tell(racer, sharer)).json()).toEqual({ ok: true });
    await publicPage(sharer);
    await prefs(sharer, { race: false });
    expect(await (await tell(racer, sharer)).json()).toEqual({ ok: true });
    await prefs(sharer, { race: true });
    await call("POST", `/blocks/${racer.u.handle}`, sharer.h);
    expect(await (await tell(racer, sharer)).json()).toEqual({ ok: true });
    expect((await inbox(sharer)).notices).toEqual([]);
    // An unknown handle looks the same.
    expect(await (await call("POST", "/inbox/race", racer.h, { to: "NoSuchHandle000", wpm: 1, acc: 1, theirs: 1 })).json()).toEqual({ ok: true });
  });

  it("refuses numbers that are not a run, your own run, no session and an untrusted origin", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    expect((await tell(a, b, { wpm: 9999 })).status).toBe(400);
    expect((await tell(a, b, { acc: "x" })).status).toBe(400);
    expect((await tell(a, b, { to: a.u.handle })).status).toBe(400);
    expect((await call("POST", "/inbox/race", { Origin: "https://guerillatype.com" }, { to: b.u.handle, wpm: 1, acc: 1, theirs: 1 })).status).toBe(401);
    expect((await call("POST", "/inbox/race", { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" }, { to: b.u.handle, wpm: 1, acc: 1, theirs: 1 })).status).toBe(403);
  });

  it("hold no words: only numbers are kept", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    await tell(a, b, { note: "hello there", wpm: 50 });
    const row = await env.DB.prepare("SELECT data FROM notices").first<{ data: string }>();
    expect(JSON.parse(row!.data)).toEqual({ wpm: 50, acc: 98, theirs: 68 });
  });
});

describe("limits", () => {
  it(`one account sends at most ${DAILY_SENDS} a day`, async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    for (let i = 0; i < DAILY_SENDS; i++) expect((await tell(a, b)).status).toBe(200);
    const over = await tell(a, b);
    expect(over.status).toBe(429);
    expect((await over.json<any>()).error).toBe("daily_limit");
    expect((await inbox(b)).notices.length).toBe(DAILY_SENDS);
  });

  it("the sweep deletes notices after 30 days and old send counts, and keeps duels", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    await tell(a, b);
    await tell(a, b);
    const old = new Date(Date.now() - 31 * DAY).toISOString();
    await env.DB.prepare("UPDATE notices SET at = ? WHERE rowid = (SELECT MIN(rowid) FROM notices)").bind(old).run();
    await env.DB.prepare("INSERT INTO duels (id, a_id, b_id, board, seed, created_at, ends_at) VALUES ('old', ?, ?, ?, 1, ?, ?)")
      .bind(a.u.id, b.u.id, DUEL_BOARD, old, old).run();
    await env.DB.prepare("INSERT INTO send_budget (user_id, day, n) VALUES (?, '2020-01-01', 3)").bind(a.u.id).run();
    await runSweep(env);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices").first<any>()).n).toBe(1);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(1);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM send_budget WHERE day = '2020-01-01'").first<any>()).n).toBe(0);
  });

  it("deleting an account deletes its notices, both ways", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    await tell(a, b);
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices").first<any>()).n).toBe(0);
  });
});

describe("phrases sent back", () => {
  it("go to a friend once per notice, only from the site's list, and only with their switch on", async () => {
    const sharer = await signIn(), racer = await signIn();
    await publicPage(sharer);
    await friends(sharer, racer);
    await tell(racer, sharer);
    const [n] = (await inbox(sharer)).notices;
    expect((await call("POST", `/inbox/${n.id}/reply`, sharer.h, { phrase: 99 })).status).toBe(400);
    expect((await call("POST", `/inbox/${n.id}/reply`, sharer.h, { phrase: "Nice run!" })).status).toBe(400);
    // The racer turned reactions off: the phrase is kept as answered, and nothing arrives.
    await prefs(racer, { reactions: false });
    expect((await call("POST", `/inbox/${n.id}/reply`, sharer.h, { phrase: 0 })).status).toBe(200);
    expect((await inbox(racer)).notices).toEqual([]);
    expect((await call("POST", `/inbox/${n.id}/reply`, sharer.h, { phrase: 1 })).status).toBe(409);

    await prefs(racer, { reactions: true });
    await tell(racer, sharer);
    const [m] = (await inbox(sharer)).notices.filter((x: any) => x.reply == null);
    expect((await call("POST", `/inbox/${m.id}/reply`, sharer.h, { phrase: 3 })).status).toBe(200);
    const got = (await inbox(racer)).notices;
    expect(got).toHaveLength(1);
    expect(got[0]).toMatchObject({ kind: "reaction", from: sharer.u.handle, data: { phrase: 3, about: "race" }, canReply: false });
  });

  it("cannot go to someone who is not a friend, or on a notice that is not yours", async () => {
    const sharer = await signIn(), racer = await signIn(), other = await signIn();
    await publicPage(sharer);
    await tell(racer, sharer);
    const [n] = (await inbox(sharer)).notices;
    expect((await call("POST", `/inbox/${n.id}/reply`, sharer.h, { phrase: 0 })).status).toBe(404);
    expect((await call("POST", `/inbox/${n.id}/reply`, other.h, { phrase: 0 })).status).toBe(404);
  });
});

describe("the inbox", () => {
  it("deletes a notice for good, only its owner's", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    await tell(a, b);
    const [n] = (await inbox(b)).notices;
    await call("DELETE", `/inbox/${n.id}`, a.h);
    expect((await inbox(b)).notices).toHaveLength(1);
    await call("DELETE", `/inbox/${n.id}`, b.h);
    expect((await inbox(b)).notices).toHaveLength(0);
  });

  it("keeps the switches, refusing anything that is not on or off", async () => {
    const a = await signIn();
    expect((await prefs(a, { duels: false })).status).toBe(200);
    expect((await prefs(a, { runs: "yes" } as any)).status).toBe(400);
    expect((await inbox(a)).prefs).toEqual({ race: true, reactions: true, runs: true, duels: false, suggestions: true, posts: true, boards: true, trades: true });
  });

  it("reads a switch saved before everything started on as on, unless the person set it", async () => {
    const a = await signIn();
    // A row from before: race and posts turned off by the person, the rest at their old defaults.
    await env.DB.prepare(
      `INSERT INTO inbox_prefs (user_id, race, reactions, runs, duels, suggestions, posts, boards, at) VALUES (?, 0, 0, 1, 0, 0, 0, 0, ?)`,
    ).bind(a.u.id, "2026-11-20T00:00:00.000Z").run();
    expect((await inbox(a)).prefs).toEqual({ race: false, reactions: true, runs: true, duels: true, suggestions: true, posts: false, boards: true, trades: true });
    // A switch turned off now stays off, and the row is the person's from then on.
    await prefs(a, { reactions: false });
    expect((await inbox(a)).prefs).toEqual({ race: false, reactions: false, runs: true, duels: true, suggestions: true, posts: false, boards: true, trades: true });
  });

  it("blocking deletes every notice and duel between the two", async () => {
    const a = await signIn(), b = await signIn();
    await publicPage(b);
    await friends(a, b);
    await prefs(b, { duels: true });
    await tell(a, b);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle })).status).toBe(200);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices").first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(0);
  });
});

describe("runs sent to a friend", () => {
  it("arrive only from a friend, with the switch on, and only for a public text", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    await prefs(b, { runs: false });
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...quoteLink() })).status).toBe(409);
    await prefs(b, { runs: true });
    expect((await call("POST", "/inbox/run", c.h, { to: b.u.handle, ...quoteLink() })).status).toBe(404);
    // A text of your own is never sent.
    const own = { q: canonicalQuery("v=1&wpm=70&mode=custom"), f: "v=1&t=my+own+words" };
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...own })).status).toBe(400);
    // Words not on the language's list are refused.
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...wordsLink("the zzqx of") })).status).toBe(400);
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...wordsLink("the, of and") })).status).toBe(200);
    // A list of more than 1,000 words is not one of them.
    const big = { q: canonicalQuery("v=1&wpm=60&mode=time&dur=15&lang=en-5k"), f: wordsLink("the of").f };
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...big })).status).toBe(400);
    expect((await call("POST", "/inbox/run", a.h, { to: b.u.handle, ...quoteLink() })).status).toBe(200);
    const got = (await inbox(b)).notices;
    expect(got.map((n: any) => n.kind)).toEqual(["run", "run"]);
    expect(got[0]).toMatchObject({ from: a.u.handle, data: { wpm: 70, mode: "quote" } });
    expect(got[0].data.q).toContain("src=q");
  });
});

describe("duels", () => {
  async function duelPair() {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await prefs(b, { duels: true });
    const r = await call("POST", "/duels", a.h, { to: b.u.handle });
    expect(r.status).toBe(200);
    return { a, b, duel: await r.json<any>() };
  }

  it("need a friend with duels turned on, and one at a time", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    await prefs(b, { duels: false });
    expect((await call("POST", "/duels", a.h, { to: b.u.handle })).status).toBe(409);
    expect((await call("POST", "/duels", a.h, { to: c.u.handle })).status).toBe(404);
    await prefs(b, { duels: true });
    expect((await call("POST", "/duels", a.h, { to: b.u.handle })).status).toBe(200);
    /* No limit on duels (owner, December 16, 2026): a second one is made too. */
    expect((await call("POST", "/duels", a.h, { to: b.u.handle })).status).toBe(200);
  });

  it("are typed once each on the Worker's text, replayed, and the result goes to both", async () => {
    const { a, b, duel } = await duelPair();
    expect(duel.board).toBe(DUEL_BOARD);
    const ask = (await inbox(b)).notices;
    expect(ask).toHaveLength(1);
    expect(ask[0]).toMatchObject({ kind: "duel", from: a.u.handle, duel: duel.id, open: true });

    const text = rankedText(duel.board, duel.seed);
    const ra = await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(typeRun(text, duel.board, { seed: 1 })) });
    expect(ra.status).toBe(200);
    const va = await ra.json<any>();
    expect(va.mine.wpm).toBeGreaterThan(0);
    expect(va.theirs).toBeNull();
    expect((await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(typeRun(text, duel.board, { seed: 2 })) })).status).toBe(409);
    // The other's numbers are not shown until both have typed it.
    expect((await (await call("GET", `/duels/${duel.id}`, b.h)).json<any>()).theirs).toBeNull();

    const rb = await call("POST", `/duels/${duel.id}/run`, b.h, { log: pack(typeRun(text, duel.board, { seed: 3 })) });
    expect(rb.status).toBe(200);
    const vb = await rb.json<any>();
    expect(vb.theirs.wpm).toBe(va.mine.wpm);

    const boxA = (await inbox(a)).notices;
    const resB = (await inbox(b)).notices;
    /* Release 62: the first duel the two finished earns First duel; A,
       who was away, hears of it here, and B read it on the result. */
    expect(vb.shared).toEqual(["duel-first"]);
    expect(boxA.filter((n: any) => n.kind === "shared").map((n: any) => n.data.ach)).toEqual(["duel-first"]);
    const resA = boxA.filter((n: any) => n.kind !== "shared");
    expect(resA.map((n: any) => n.kind)).toEqual(["duel_result"]);
    expect(resB.map((n: any) => n.kind)).toEqual(["duel_result"]);
    expect(resA[0].data.mine.wpm).toBe(va.mine.wpm);
    expect(resB[0].data.theirs.wpm).toBe(va.mine.wpm);
    expect(resA[0].canReply).toBe(true);
  });

  it("refuse a run that did not reach the end, a stranger and an ended duel", async () => {
    const { a, b, duel } = await duelPair();
    const c = await signIn();
    const text = rankedText(duel.board, duel.seed);
    const half = typeRun(text.slice(0, 20), duel.board, { seed: 1 });
    expect((await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(half) })).status).toBe(422);
    expect((await call("GET", `/duels/${duel.id}`, c.h)).status).toBe(404);
    await env.DB.prepare("UPDATE duels SET ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    expect((await call("POST", `/duels/${duel.id}/run`, b.h, { log: pack(typeRun(text, duel.board)) })).status).toBe(410);
  });
});
