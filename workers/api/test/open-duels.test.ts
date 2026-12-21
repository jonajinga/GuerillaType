/* Open duels (release 97; src/social/open-duels.ts, migration 0056).
   Each rule has a test: a duel is its maker's alone until they type it;
   then anyone signed in may type it once, counted by handle unless they
   chose not to be; a run is replayed, and a forged one refused; a
   blocked person sees no duel; the maker sees every counted run by
   handle, and anyone else only the maker and their own; at most three
   open at a time; after seven days it closes, and its maker hears once. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API, typeRun, pack } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { sweepOpenDuels } from "../src/social/open-duels.js";
import { numbersOf, textOfNumbers, boardOfNumbers, DUEL_LIST } from "../../../src/assets/js/engine/word-numbers.js";
import { DUEL_WORDS } from "../../../src/assets/js/engine/duel-words.js";

let ipSeq = 0;
const ip = () => `203.4.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), env as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM open_duel_runs").run().catch(() => {});
  await env.DB.prepare("DELETE FROM open_duels").run().catch(() => {});
  await clearAll();
  vi.stubGlobal("fetch", async (input: RequestInfo | URL) => { throw new Error("unexpected outbound fetch: " + String(input)); });
});
afterEach(() => vi.unstubAllGlobals());

const logFor = (d: { board: string; seed: number }, seed = 7) => pack(typeRun(rankedText(d.board, d.seed), d.board, { seed }));

describe("open duels", () => {
  it("are the maker's alone until they type it, then anyone's", async () => {
    const a = await signIn();
    const b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    expect(d.code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).status).toBe(404);
    expect((await call("GET", `/duels/open/${d.code}`)).status).toBe(404);
    const mine = (await call("GET", `/duels/open/${d.code}`, { h: a.h })).body;
    expect([mine.mine, mine.open, mine.made]).toEqual([true, true, false]);
    const sent = await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    expect(sent.status).toBe(200);
    expect(sent.body.maker.wpm).toBeGreaterThan(0);
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } })).body.error).toBe("typed");
    const pub = (await call("GET", `/duels/open/${d.code}`)).body;
    expect(pub.open).toBe(true);
    expect(pub.maker.handle).toBe(a.u.handle);
    expect(pub.runs).toBe(undefined);
  });

  it("a counted run shows the maker the handle; an uncounted one is not kept", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    const rb = (await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3), count: true } })).body;
    expect(rb.me.wpm).toBeGreaterThan(0);
    expect(rb.runs).toBe(undefined);
    const rc = (await call("POST", `/duels/open/${d.code}/run`, { h: c.h, body: { log: logFor(d, 5), count: false } })).body;
    expect(rc.me.counted).toBe(false);
    const maker = (await call("GET", `/duels/open/${d.code}`, { h: a.h })).body;
    expect(maker.takers).toBe(1);
    expect(maker.runs.map((r: any) => r.handle)).toEqual([b.u.handle]);
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } })).body.error).toBe("typed");
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).body.open).toBe(false);
  });

  it("refuses a forged run, and hides from someone blocked", async () => {
    const a = await signIn(), b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    const other = pack(typeRun(rankedText(d.board, d.seed + 1), d.board, { seed: 2 }));
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: other } })).status).toBe(422);
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).status).toBe(404);
  });

  it("any number open, seven days each, and one notice when it closes", async () => {
    const a = await signIn(), b = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    expect(Date.parse(d.endsAt) - Date.now()).toBeGreaterThan(6.9 * 864e5);
    await call("POST", "/duels/open", { h: a.h });
    await call("POST", "/duels/open", { h: a.h });
    expect((await call("POST", "/duels/open", { h: a.h })).status).toBe(200);
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } });
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } })).status).toBe(410);
    await sweepOpenDuels(env as any);
    await sweepOpenDuels(env as any);
    const n = (await env.DB.prepare("SELECT data FROM notices WHERE user_id = ? AND kind = 'open_duel'").bind(a.u.id).all<any>()).results ?? [];
    expect(n.length).toBe(1);
    expect(JSON.parse(n[0].data).takers).toBe(1);
  });
});

describe("the list of open duels (release 203)", () => {
  const typed = async (maker: { h: Record<string, string> }) => {
    const d = (await call("POST", "/duels/open", { h: maker.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: maker.h, body: { log: logFor(d) } });
    return d;
  };
  const codes = async (h?: Record<string, string>, q = "") => (await call("GET", `/duels/open${q}`, { h })).body.duels.map((x: any) => x.code);

  it("lists a typed duel, newest first, to anyone but its maker, with the speed to beat", async () => {
    const a = await signIn(), b = await signIn();
    const first = await typed(a);
    const untyped = (await call("POST", "/duels/open", { h: a.h })).body;
    const second = await typed(a);
    const seen = (await call("GET", "/duels/open", { h: b.h })).body.duels;
    expect(seen.map((x: any) => x.code)).toEqual([second.code, first.code]);
    expect(seen[0]).toMatchObject({ handle: a.u.handle, words: 25 });
    expect(seen[0].wpm).toBeGreaterThan(0);
    expect(seen.map((x: any) => x.code)).not.toContain(untyped.code);
    expect(await codes(a.h)).toEqual([]);
    expect(await codes()).toEqual([second.code, first.code]);
  });

  it("leaves out an ended duel and anyone blocked either way", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    expect(await codes(b.h)).toEqual([d.code]);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect(await codes(b.h)).toEqual([]);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() + 86400000).toISOString(), d.code).run();
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect(await codes(b.h)).toEqual([]);
    expect(await codes(c.h)).toEqual([d.code]);
    await call("DELETE", `/blocks/${b.u.handle}`, { h: a.h });
    await call("POST", `/blocks/${a.u.handle}`, { h: b.h });
    expect(await codes(b.h)).toEqual([]);
  });

  it("starts listed; List my open duels off, or one taken off, keeps the link and leaves the list", async () => {
    const a = await signIn(), b = await signIn();
    const one = await typed(a), two = await typed(a);
    expect((await call("GET", "/duels/listing", { h: a.h })).body).toEqual({ on: true });
    expect((await call("PUT", `/duels/open/${one.code}/listed`, { h: b.h, body: { listed: false } })).status).toBe(404);
    expect((await call("PUT", `/duels/open/${one.code}/listed`, { h: a.h, body: { listed: false } })).body.listed).toBe(false);
    expect(await codes(b.h)).toEqual([two.code]);
    expect((await call("GET", `/duels/open/${one.code}`, { h: b.h })).status).toBe(200);
    expect((await call("GET", `/duels/open/${one.code}`, { h: a.h })).body.listed).toBe(false);
    await call("PUT", `/duels/open/${one.code}/listed`, { h: a.h, body: { listed: true } });
    expect(await codes(b.h)).toEqual([two.code, one.code].sort((x, y) => (x === two.code ? -1 : 1)));
    await call("PUT", "/duels/listing", { h: a.h, body: { on: false } });
    expect(await codes(b.h)).toEqual([]);
    expect((await call("GET", `/duels/open/${two.code}`, { h: b.h })).status).toBe(200);
    expect((await call("GET", `/duels/open/${two.code}`, { h: a.h })).body).toMatchObject({ listed: true, listing: false });
    await call("PUT", "/duels/listing", { h: a.h, body: { on: true } });
    expect(await codes(b.h)).toHaveLength(2);
  });

  it("lists one person's, for their page (D8): at most three, newest first, by the list's own rules", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const by = async (h: Record<string, string> | undefined, handle = a.u.handle) => (await call("GET", `/duels/open/by/${handle}`, { h })).body.duels as any[];
    const first = await typed(a);
    const untyped = (await call("POST", "/duels/open", { h: a.h })).body;
    const second = await typed(a);
    const seen = await by(b.h);
    expect(seen.map((x) => x.code)).toEqual([second.code, first.code]);
    expect(Object.keys(seen[0]).sort()).toEqual(["at", "code", "endsAt", "words", "wpm"]);
    expect(seen[0]).toMatchObject({ words: 25 });
    expect(seen[0].wpm).toBeGreaterThan(0);
    expect(seen.map((x) => x.code)).not.toContain(untyped.code);
    /* Signed out sees what the list shows, and nobody sees their own. */
    expect((await by(undefined)).map((x) => x.code)).toEqual([second.code, first.code]);
    expect(await by(a.h)).toEqual([]);
    /* The same rows the list shows for that maker. */
    expect((await call("GET", "/duels/open", { h: b.h })).body.duels.map((x: any) => x.code)).toEqual(seen.map((x) => x.code));
    /* An unknown or malformed handle is an empty answer, not an error. */
    expect(await by(b.h, "NoSuchHandle999")).toEqual([]);
    expect((await call("GET", "/duels/open/by/x%20y", { h: b.h })).body.duels).toEqual([]);
    /* One taken off the list. */
    await call("PUT", `/duels/open/${first.code}/listed`, { h: a.h, body: { listed: false } });
    expect((await by(b.h)).map((x) => x.code)).toEqual([second.code]);
    await call("PUT", `/duels/open/${first.code}/listed`, { h: a.h, body: { listed: true } });
    /* List my open duels off. */
    await call("PUT", "/duels/listing", { h: a.h, body: { on: false } });
    expect(await by(b.h)).toEqual([]);
    await call("PUT", "/duels/listing", { h: a.h, body: { on: true } });
    expect(await by(b.h)).toHaveLength(2);
    /* Ended. */
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), second.code).run();
    expect((await by(b.h)).map((x) => x.code)).toEqual([first.code]);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() + 86400000).toISOString(), second.code).run();
    /* A block either way. */
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect(await by(b.h)).toEqual([]);
    expect(await by(c.h)).toHaveLength(2);
    await call("DELETE", `/blocks/${b.u.handle}`, { h: a.h });
    await call("POST", `/blocks/${a.u.handle}`, { h: b.h });
    expect(await by(b.h)).toEqual([]);
  });

  it("never lists more than three of one person's, though they may hold more", async () => {
    const a = await signIn(), b = await signIn();
    await typed(a); await typed(a); await typed(a);
    for (const code of ["ZZZ2-AAAA", "ZZZ3-AAAA"]) {
      await env.DB.prepare(
        `INSERT INTO open_duels (code, maker_id, board, seed, maker_wpm, maker_acc, maker_at, created_at, ends_at)
         SELECT ?, maker_id, board, seed, maker_wpm, maker_acc, maker_at, created_at, ends_at FROM open_duels LIMIT 1`,
      ).bind(code).run();
    }
    const n = (await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duels WHERE maker_id = (SELECT id FROM users WHERE handle = ?)").bind(a.u.handle).first<{ n: number }>())!.n;
    expect(n).toBeGreaterThan(3);
    expect((await call("GET", `/duels/open/by/${a.u.handle}`, { h: b.h })).body.duels).toHaveLength(3);
  });

  it("does not answer for one that its maker has not typed", async () => {
    const a = await signIn(), b = await signIn();
    await call("POST", "/duels/open", { h: a.h });
    expect((await call("GET", `/duels/open/by/${a.u.handle}`, { h: b.h })).body.duels).toEqual([]);
  });

  it("tells its maker their own open duels, typed or not, and whether each is listed", async () => {
    const a = await signIn(), b = await signIn();
    const typedOne = await typed(a);
    const untyped = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("PUT", `/duels/open/${typedOne.code}/listed`, { h: a.h, body: { listed: false } });
    const mine = (await call("GET", "/duels/open", { h: a.h })).body.mine;
    expect(mine).toHaveLength(2);
    const t = mine.find((x: any) => x.code === typedOne.code), u = mine.find((x: any) => x.code === untyped.code);
    expect(t).toMatchObject({ made: true, listed: false, words: 25 });
    expect(t.wpm).toBeGreaterThan(0);
    expect(u).toMatchObject({ made: false, wpm: null });
    expect((await call("GET", "/duels/open", { h: b.h })).body.mine).toEqual([]);
    expect((await call("GET", "/duels/open")).body.mine).toEqual([]);
  });

  it("filters to friends and to speeds near yours, and sends at most 50", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const da = await typed(a), dc = await typed(c);
    const wa = (await call("GET", "/duels/open", { h: b.h })).body.duels.find((x: any) => x.code === da.code).wpm;
    await env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?), (?, ?, ?)").bind(a.u.id, b.u.id, "x", b.u.id, a.u.id, "x").run();
    expect(await codes(b.h, "?show=friends")).toEqual([da.code]);
    expect(await codes(b.h, `?show=near&wpm=${Math.round(wa)}`)).toContain(da.code);
    expect(await codes(b.h, `?show=near&wpm=${Math.round(wa) + 300}`)).toEqual([]);
    expect(await codes(b.h, "?show=near")).toEqual([]);
    expect(dc.code).toBeTruthy();
    for (let i = 0; i < 52; i++) {
      await env.DB.prepare("INSERT INTO open_duels (code, maker_id, board, seed, maker_wpm, maker_acc, maker_at, created_at, ends_at) VALUES (?, ?, 'words-25', 1, 80, 100, ?, ?, ?)")
        .bind(`ZZ${String(i).padStart(2, "0")}-AAAA`, a.u.id, new Date(Date.now() + i).toISOString(), new Date().toISOString(), new Date(Date.now() + 86400000).toISOString()).run();
    }
    expect((await codes(b.h)).length).toBe(50);
  });
  it("may be 10, 25, 50 or 100 words, and says so in the list and the preview", async () => {
    const a = await signIn(), b = await signIn();
    expect((await call("POST", "/duels/open", { h: a.h })).body.board).toBe("words-25");
    for (const n of [10, 50, 100]) {
      const d = (await call("POST", "/duels/open", { h: n === 10 ? a.h : (await signIn()).h, body: { board: `words-${n}` } })).body;
      expect(d.board).toBe(`words-${n}`);
    }
    const c = await signIn(), x = await signIn();
    const d = (await call("POST", "/duels/open", { h: c.h, body: { board: "words-50" } })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: c.h, body: { log: logFor(d) } });
    expect((await call("GET", `/duels/open/${d.code}/preview`)).body.words).toBe(50);
    const l = (await call("GET", "/duels/open", { h: x.h })).body;
    expect(l.duels.find((y: any) => y.code === d.code).words).toBe(50);
    expect((await call("GET", "/duels/open", { h: c.h })).body.mine[0].words).toBe(50);
    const e = (await call("POST", "/duels/open", { h: b.h, body: { board: "words-25" } })).body;
    expect(e.board).toBe("words-25");
  });

  it("refuses a board that is not one of the four lengths", async () => {
    const a = await signIn();
    for (const board of ["words-200", "time-15", "q-nothing", 25]) {
      const r = await call("POST", "/duels/open", { h: a.h, body: { board } });
      expect([r.status, r.body.error]).toEqual([400, "bad_board"]);
    }
  });
});

describe("the maker hears at once, and may answer (D2)", () => {
  type W = Awaited<ReturnType<typeof signIn>>;
  const typed = async (maker: W) => {
    const d = (await call("POST", "/duels/open", { h: maker.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: maker.h, body: { log: logFor(d) } });
    return d;
  };
  const take = (who: W, d: { code: string; board: string; seed: number }, seed = 3, count?: boolean) =>
    call("POST", `/duels/open/${d.code}/run`, { h: who.h, body: { log: logFor(d, seed), ...(count === undefined ? {} : { count }) } });
  const notices = async (who: W, kind: string) =>
    ((await env.DB.prepare("SELECT data, from_id, ref FROM notices WHERE user_id = ? AND kind = ?").bind(who.u.id, kind).all<any>()).results ?? []);
  const DAY = 864e5;
  const age = (code: string, ms: number) => env.DB.prepare("UPDATE open_duels SET told_at = ? WHERE code = ?").bind(new Date(Date.now() - ms).toISOString(), code).run();
  const duelsOn = async (...ws: W[]) => { for (const w of ws) await call("PUT", "/inbox/prefs", { h: w.h, body: { duels: true } }); };

  it("tells the maker of the first counted take at once, from the challenger, and no later take", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    expect(await notices(a, "open_duel_taken")).toHaveLength(0);
    await take(b, d, 3);
    const n = await notices(a, "open_duel_taken");
    expect(n).toHaveLength(1);
    expect(n[0]).toMatchObject({ from_id: b.u.id, ref: d.code });
    const data = JSON.parse(n[0].data);
    expect(data.handle).toBe(b.u.handle);
    expect(data.wpm).toBeGreaterThan(0);
    expect(data.theirs).toBeGreaterThan(0);
    await take(c, d, 5);
    expect(await notices(a, "open_duel_taken")).toHaveLength(1);
    const row = await env.DB.prepare("SELECT told_takers FROM open_duels WHERE code = ?").bind(d.code).first<any>();
    expect(row.told_takers).toBe(1);
    const inbox = (await call("GET", "/inbox", { h: a.h })).body.notices.find((x: any) => x.kind === "open_duel_taken");
    expect(inbox).toMatchObject({ openDuel: d.code, data: { handle: b.u.handle } });
  });

  it("tells nobody of a run not counted, and nobody of the maker's own run", async () => {
    const a = await signIn(), b = await signIn();
    const d = await typed(a);
    await take(b, d, 3, false);
    expect(await notices(a, "open_duel_taken")).toHaveLength(0);
    expect((await env.DB.prepare("SELECT told_takers FROM open_duels WHERE code = ?").bind(d.code).first<any>()).told_takers).toBe(0);
  });

  it("tells nobody when a block stands: the blocked cannot take it", async () => {
    const a = await signIn(), b = await signIn();
    const d = await typed(a);
    await call("POST", `/blocks/${b.u.handle}`, { h: a.h });
    expect((await take(b, d)).status).toBe(404);
    expect(await notices(a, "open_duel_taken")).toHaveLength(0);
  });

  it("the sweep gathers the later takers into one notice, and not again within a day", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), x = await signIn(), y = await signIn();
    const d = await typed(a);
    await take(b, d, 3);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(0);
    await take(c, d, 5);
    await take(x, d, 7);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(0);
    await age(d.code, DAY + 1000);
    await sweepOpenDuels(env as any);
    const more = await notices(a, "open_duel_more");
    expect(more).toHaveLength(1);
    const data = JSON.parse(more[0].data);
    expect(data.more).toBe(2);
    expect([c.u.handle, x.u.handle]).toContain(data.best.handle);
    expect(data.best.wpm).toBeGreaterThan(0);
    expect(more[0].ref).toBe(d.code);
    expect((await env.DB.prepare("SELECT told_takers FROM open_duels WHERE code = ?").bind(d.code).first<any>()).told_takers).toBe(3);
    /* One more, but not yet a day on. */
    await take(y, d, 9);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(1);
    await age(d.code, DAY + 1000);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(2);
    /* Nothing new: nothing more, even after another day. */
    await age(d.code, DAY + 1000);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(2);
  });

  it("the sweep leaves out a taker blocked since, and keeps the closing notice as it was", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    await take(b, d, 3);
    await take(c, d, 5);
    await call("POST", `/blocks/${c.u.handle}`, { h: a.h });
    await age(d.code, DAY + 1000);
    await sweepOpenDuels(env as any);
    expect(await notices(a, "open_duel_more")).toHaveLength(0);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    await sweepOpenDuels(env as any);
    const closing = await notices(a, "open_duel");
    expect(closing).toHaveLength(1);
    expect(JSON.parse(closing[0].data).takers).toBe(2);
  });

  it("a rematch between two who are not friends works both ways, on a fresh text of the same board", async () => {
    const a = await signIn(), b = await signIn();
    await duelsOn(a, b);
    const d = await typed(a);
    await take(b, d, 3);
    const first = await call("POST", `/duels/open/${d.code}/rematch`, { h: b.h, body: { with: a.u.handle } });
    expect(first.status).toBe(200);
    expect(first.body.board).toBe(d.board);
    expect(first.body.seed).not.toBe(d.seed);
    const note = (await notices(a, "duel"))[0];
    expect(note).toMatchObject({ from_id: b.u.id, ref: first.body.id });
    expect(JSON.parse(note.data)).toMatchObject({ rematch: true, openRematch: true });
    const seen = (await call("GET", "/inbox", { h: a.h })).body.notices.find((x: any) => x.kind === "duel");
    expect(seen).toMatchObject({ from: b.u.handle, duel: first.body.id });
    /* Any number at a time (owner, December 16, 2026). */
    expect((await call("POST", `/duels/open/${d.code}/rematch`, { h: a.h, body: { with: b.u.handle } })).status).toBe(200);
    /* The maker asks a taker, once the first duel is gone. */
    await env.DB.prepare("DELETE FROM duels").run();
    const back = await call("POST", `/duels/open/${d.code}/rematch`, { h: a.h, body: { with: b.u.handle } });
    expect(back.status).toBe(200);
    /* The second rematch above was allowed too, so b holds two asks. */
    expect((await notices(b, "duel")).length).toBe(2);
  });

  it("is refused for a stranger, a run not counted, a block, the switch off, and Duels off", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), s = await signIn();
    await duelsOn(a, b, c, s);
    const d = await typed(a);
    await take(b, d, 3);
    await take(c, d, 5, false);
    const ask = (who: W, other: W) => call("POST", `/duels/open/${d.code}/rematch`, { h: who.h, body: { with: other.u.handle } });
    expect((await ask(s, a)).body.error).toBe("not_shared");
    expect((await ask(c, a)).body.error).toBe("not_shared");
    expect((await ask(a, c)).body.error).toBe("not_shared");
    /* Two takers of the same duel are not each other's. */
    const e = await signIn();
    await duelsOn(e);
    await take(e, d, 9);
    expect((await ask(b, e)).body.error).toBe("not_shared");
    /* The switch is the other's. */
    await call("PUT", "/duels/rematches", { h: a.h, body: { on: false } });
    expect((await call("GET", "/duels/rematches", { h: a.h })).body).toEqual({ on: false });
    expect((await ask(b, a)).body.error).toBe("rematch_off");
    expect((await ask(a, b)).status).toBe(200);
    await env.DB.prepare("DELETE FROM duels").run();
    await call("PUT", "/duels/rematches", { h: a.h, body: { on: true } });
    expect((await call("GET", "/duels/rematches", { h: a.h })).body).toEqual({ on: true });
    /* Friends need no switch. */
    await call("PUT", "/duels/rematches", { h: a.h, body: { on: false } });
    await call("POST", `/friends/${b.u.handle}`, { h: a.h });
    await call("POST", `/friends/${a.u.handle}`, { h: b.h });
    expect((await ask(b, a)).status).toBe(200);
    await env.DB.prepare("DELETE FROM duels").run();
    await call("PUT", "/duels/rematches", { h: a.h, body: { on: true } });
    /* Duels off. */
    await call("PUT", "/inbox/prefs", { h: a.h, body: { duels: false } });
    expect((await ask(e, a)).body.error).toBe("off");
    await call("PUT", "/inbox/prefs", { h: e.h, body: { duels: false } });
    expect((await ask(a, e)).body.error).toBe("off");
    await call("PUT", "/inbox/prefs", { h: e.h, body: { duels: true } });
    /* A block either way. */
    await call("POST", `/blocks/${e.u.handle}`, { h: a.h });
    expect((await ask(e, a)).status).toBe(404);
    expect((await ask(a, e)).status).toBe(404);
  });

  it("the duel's own Rematch works between two who shared an open duel, and not for strangers", async () => {
    const a = await signIn(), b = await signIn(), s = await signIn();
    await duelsOn(a, b, s);
    const d = await typed(a);
    await take(b, d, 3);
    const r = (await call("POST", `/duels/open/${d.code}/rematch`, { h: b.h, body: { with: a.u.handle } })).body;
    const log = (who: W, seed: number) => pack(typeRun(rankedText(r.board, r.seed), r.board, { seed }));
    expect((await call("POST", `/duels/${r.id}/run`, { h: a.h, body: { log: log(a, 11) } })).status).toBe(200);
    expect((await call("POST", `/duels/${r.id}/run`, { h: b.h, body: { log: log(b, 13) } })).status).toBe(200);
    const again = await call("POST", `/duels/${r.id}/rematch`, { h: a.h, body: {} });
    expect(again.status).toBe(200);
    /* No shared open duel, no rematch. */
    await env.DB.prepare("DELETE FROM open_duel_runs").run();
    await env.DB.prepare("DELETE FROM duels WHERE id != ?").bind(r.id).run();
    expect((await call("POST", `/duels/${r.id}/rematch`, { h: a.h, body: {} })).status).toBe(404);
  });
});

describe("Pass it on (D4)", () => {
  type W = Awaited<ReturnType<typeof signIn>>;
  const typed = async (maker: W) => {
    const d = (await call("POST", "/duels/open", { h: maker.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: maker.h, body: { log: logFor(d) } });
    return d;
  };
  const take = (who: W, d: { code: string; board: string; seed: number }, seed = 3, count?: boolean) =>
    call("POST", `/duels/open/${d.code}/run`, { h: who.h, body: { log: logFor(d, seed), ...(count === undefined ? {} : { count }) } });
  const pass = (who: W, code: string) => call("POST", `/duels/open/${code}/pass`, { h: who.h });
  beforeEach(async () => { await env.DB.prepare("DELETE FROM open_duel_run_logs").run(); await env.DB.prepare("DELETE FROM open_duel_logs").run(); });

  it("makes the challenger's own duel on the same text, with their numbers and their log", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    const log = logFor(d, 3);
    await take(b, d, 3);
    const p = await pass(b, d.code);
    expect(p.status).toBe(200);
    expect(p.body).toMatchObject({ board: d.board, seed: d.seed, made: true });
    expect(p.body.code).toMatch(/^[A-Z2-9]{4}-[A-Z2-9]{4}$/);
    expect(p.body.code).not.toBe(d.code);
    expect(Date.parse(p.body.endsAt) - Date.now()).toBeGreaterThan(6.9 * 864e5);
    const mine = (await call("GET", `/duels/open/${p.body.code}`, { h: b.h })).body;
    const run = (await call("GET", `/duels/open/${d.code}`, { h: b.h })).body.me;
    expect(mine).toMatchObject({ mine: true, made: true, board: d.board, seed: d.seed });
    expect(mine.maker).toMatchObject({ handle: b.u.handle, wpm: run.wpm, acc: run.acc });
    expect(mine.from).toEqual({ handle: a.u.handle });
    expect(mine.passedOn).toBe(0);
    /* An ordinary open duel: anyone else takes it, and sees the challenger's log as the ghost. */
    const g = (await call("GET", `/duels/open/${p.body.code}/ghost`)).body;
    expect(g.log).toBe(log);
    expect(g.wpm).toBe(run.wpm);
    expect((await take(c, { ...d, code: p.body.code }, 5)).status).toBe(200);
    expect((await call("GET", "/duels/open", { h: c.h })).body.duels.map((x: any) => x.code)).toContain(p.body.code);
  });

  it("cannot be done with a run not counted, by the maker, or by someone who did not type it", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), s = await signIn();
    const d = await typed(a);
    await take(b, d, 3, false);
    await take(c, d, 5);
    expect((await pass(b, d.code)).status).toBe(404);
    expect((await pass(b, d.code)).body.error).toBe("not_passable");
    expect((await pass(s, d.code)).body.error).toBe("not_passable");
    expect((await pass(a, d.code)).status).toBe(404);
    expect((await call("POST", `/duels/open/${d.code}/pass`)).status).toBe(401);
    expect((await pass(c, d.code)).status).toBe(200);
    /* A counted run from before logs were kept has none to pass on. */
    await env.DB.prepare("DELETE FROM open_duel_run_logs WHERE user_id = ?").bind(c.u.id).run();
    await env.DB.prepare("DELETE FROM open_duels WHERE parent = ?").bind(d.code).run();
    expect((await pass(c, d.code)).body.error).toBe("not_passable");
  });

  it("twice answers the duel already made, and keeps one", async () => {
    const a = await signIn(), b = await signIn();
    const d = await typed(a);
    await take(b, d, 3);
    const first = (await pass(b, d.code)).body;
    const again = await pass(b, d.code);
    expect(again.status).toBe(200);
    expect(again.body).toMatchObject({ code: first.code, made: true });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duels WHERE parent = ?").bind(d.code).first<any>()).n).toBe(1);
  });

  it("has no limit on how many are open, and refuses across a block or once the duel has closed", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    await take(b, d, 3);
    await take(c, d, 5);
    for (let i = 0; i < 3; i++) await call("POST", "/duels/open", { h: b.h });
    /* No limit on how many are open (owner, December 16, 2026). */
    expect((await pass(b, d.code)).status).toBe(200);
    await call("POST", `/blocks/${c.u.handle}`, { h: a.h });
    expect((await pass(c, d.code)).status).toBe(404);
    await call("DELETE", `/blocks/${c.u.handle}`, { h: a.h });
    await call("POST", `/blocks/${a.u.handle}`, { h: c.h });
    expect((await pass(c, d.code)).status).toBe(404);
    await call("DELETE", `/blocks/${a.u.handle}`, { h: c.h });
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await pass(c, d.code)).status).toBe(410);
  });

  it("tells its maker how far it went, and says whose a passed-on duel came from, unless blocked", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), x = await signIn();
    const d = await typed(a);
    expect((await call("GET", `/duels/open/${d.code}`, { h: a.h })).body.passedOn).toBe(0);
    expect((await call("GET", `/duels/open/${d.code}`, { h: a.h })).body.from).toBeUndefined();
    await take(b, d, 3);
    await take(c, d, 5);
    const pb = (await pass(b, d.code)).body, pc = (await pass(c, d.code)).body;
    expect((await call("GET", `/duels/open/${d.code}`, { h: a.h })).body.passedOn).toBe(2);
    /* Not told to anyone else. */
    expect((await call("GET", `/duels/open/${d.code}`, { h: b.h })).body.passedOn).toBeUndefined();
    expect((await call("GET", `/duels/open/${pb.code}`)).body.from).toEqual({ handle: a.u.handle });
    expect((await call("GET", `/duels/open/${pb.code}`, { h: x.h })).body.from).toEqual({ handle: a.u.handle });
    await call("POST", `/blocks/${x.u.handle}`, { h: a.h });
    expect((await call("GET", `/duels/open/${pb.code}`, { h: x.h })).body.from).toBeUndefined();
    expect((await call("GET", `/duels/open/${pb.code}`, { h: x.h })).status).toBe(200);
    await call("POST", `/blocks/${c.u.handle}`, { h: a.h });
    expect((await call("GET", `/duels/open/${d.code}`, { h: a.h })).body.passedOn).toBe(1);
    expect(pc.code).toBeTruthy();
  });

  it("keeps a counted run's log with the duel, and the sweep keeps it for good (December 16, 2026)", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await typed(a);
    await take(b, d, 3);
    await take(c, d, 5, false);
    const n = async () => (await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_run_logs").first<any>()).n;
    expect(await n()).toBe(1);
    expect((await env.DB.prepare("SELECT log FROM open_duel_run_logs WHERE user_id = ?").bind(b.u.id).first<any>()).log).toBe(logFor(d, 3));
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 400 * 864e5).toISOString(), d.code).run();
    await sweepOpenDuels(env as any);
    expect(await n()).toBe(1);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duels WHERE code = ?").bind(d.code).first<any>()).n).toBe(1);
  });
});

describe("a run's words as numbers (engine/word-numbers.js)", () => {
  const some = (n: number) => Array.from({ length: n }, (_, i) => DUEL_WORDS[(i * 7) % 900]);
  it("round-trips a text of 10, 25, 50 or 100 words", () => {
    for (const n of [10, 25, 50, 100]) {
      const text = some(n).join(" ");
      const nums = numbersOf(text)!;
      expect(nums).toHaveLength(n);
      expect(textOfNumbers(nums)).toBe(text);
      expect(boardOfNumbers(nums)).toBe(`words-${n}`);
    }
  });
  it("is null for a word outside the list, a wrong count, anything but lowercase words, and bad numbers", () => {
    const ten = some(10);
    expect(numbersOf([...ten.slice(0, 9), "zzzqx"].join(" "))).toBeNull();
    expect(numbersOf(some(11).join(" "))).toBeNull();
    expect(numbersOf(some(9).join(" "))).toBeNull();
    expect(numbersOf(ten.join("  "))).toBeNull();
    expect(numbersOf(ten.join(" ") + " ")).toBeNull();
    expect(numbersOf([...ten.slice(0, 9), "The"].join(" "))).toBeNull();
    expect(numbersOf([...ten.slice(0, 9), "the,"].join(" "))).toBeNull();
    const nums = numbersOf(ten.join(" "))!;
    expect(textOfNumbers([...nums.slice(0, 9), 1.5])).toBeNull();
    expect(textOfNumbers([...nums.slice(0, 9), -1])).toBeNull();
    expect(textOfNumbers([...nums.slice(0, 9), DUEL_WORDS.length])).toBeNull();
    expect(textOfNumbers(nums.slice(0, 9))).toBeNull();
    expect(textOfNumbers(Array.from({ length: 101 }, () => 0))).toBeNull();
    expect(textOfNumbers("the of and" as any)).toBeNull();
    expect(boardOfNumbers(nums.slice(0, 3))).toBeNull();
  });
});

describe("the run just typed is the open duel (D5, migration 0090)", () => {
  const nums = (n = 10, at = 3) => Array.from({ length: n }, (_, i) => (i * 5 + at) % 300);
  const logOf = (numbers: number[], seed = 7) => {
    const text = textOfNumbers(numbers)!;
    return pack(typeRun(text, boardOfNumbers(numbers)!, { seed }));
  };
  const make = (who: { h: Record<string, string> }, body: unknown) => call("POST", "/duels/open", { h: who.h, body });

  it("is made already typed, with the maker's numbers, and a challenger replays the same text", async () => {
    const a = await signIn(), b = await signIn();
    const words = nums(10);
    const made = await make(a, { list: DUEL_LIST, words, log: logOf(words) });
    expect(made.status).toBe(200);
    expect(made.body).toMatchObject({ made: true, board: "words-10", seed: 0, text: textOfNumbers(words) });
    const row = await env.DB.prepare("SELECT maker_wpm, maker_acc, maker_at, words FROM open_duels WHERE code = ?").bind(made.body.code).first<any>();
    expect(row.maker_wpm).toBeGreaterThan(0);
    expect(row.maker_at).toBeTruthy();
    expect(row.words).toBe(textOfNumbers(words));
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs WHERE code = ?").bind(made.body.code).first<any>()).n).toBe(1);
    const seen = (await call("GET", `/duels/open/${made.body.code}`, { h: b.h })).body;
    expect(seen.text).toBe(textOfNumbers(words));
    expect(seen.words).toBeUndefined();
    expect(seen.maker.wpm).toBe(row.maker_wpm);
    expect((await call("GET", `/duels/open/${made.body.code}/ghost`)).body).toMatchObject({ text: textOfNumbers(words), wpm: row.maker_wpm });
    const took = await call("POST", `/duels/open/${made.body.code}/run`, { h: b.h, body: { log: logOf(words, 3) } });
    expect(took.status).toBe(200);
    expect(took.body.me.wpm).toBeGreaterThan(0);
    /* The board's own text for seed 0 is another text: this log would be refused on it. */
    const wrong = await call("POST", `/duels/open/${made.body.code}/run`, { h: (await signIn()).h, body: { log: pack(typeRun(rankedText("words-10", 0), "words-10", { seed: 3 })) } });
    expect(wrong.status).toBe(422);
  });

  it("refuses a forged log and a word list that is not one", async () => {
    const a = await signIn();
    const words = nums(10);
    const forged = pack(typeRun(textOfNumbers(words)!.slice(0, 20), "words-10", { seed: 7 }));
    const bad = await make(a, { list: DUEL_LIST, words, log: forged });
    expect([bad.status, bad.body.error]).toEqual([422, "refused"]);
    for (const w of [[...words.slice(0, 9), 99999], nums(11), nums(9), [...words.slice(0, 9), 1.5], [...words.slice(0, 9), -1], "the of", { 0: 1 }]) {
      const r = await make(a, { list: DUEL_LIST, words: w, log: logOf(words) });
      expect([r.status, r.body.error]).toEqual([400, "bad_words"]);
    }
    expect((await make(a, { list: DUEL_LIST, words, log: "!" })).body.error).toBe("bad_log");
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duels WHERE maker_id = ?").bind(a.u.id).first<any>()).n).toBe(0);
  });

  it("answers 409 list before anything else when the word list is not the service's", async () => {
    const a = await signIn();
    const words = nums(10);
    for (const list of [undefined, "00000000", 5]) {
      const r = await make(a, { list, words: "junk", log: "!" });
      expect([r.status, r.body.error]).toEqual([409, "list"]);
    }
    expect((await make(a, { list: DUEL_LIST, words, log: logOf(words) })).status).toBe(200);
  });

  it("has no limit on how many are open", async () => {
    const a = await signIn();
    const words = nums(25);
    for (let i = 0; i < 3; i++) expect((await make(a, { list: DUEL_LIST, words, log: logOf(words, i + 1) })).status).toBe(200);
    expect((await make(a, { list: DUEL_LIST, words, log: logOf(words, 9) })).status).toBe(200);
  });

  it("shows in Your duels with its length from its text, and records its result in the duel record", async () => {
    const a = await signIn(), b = await signIn();
    const words = nums(25);
    const d = (await make(a, { list: DUEL_LIST, words, log: logOf(words) })).body;
    const mine = (await call("GET", "/duels/open", { h: a.h })).body.mine;
    expect(mine.find((x: any) => x.code === d.code)).toMatchObject({ words: d.text.split(" ").length, made: true });
    expect((await call("GET", "/duels/record", { h: a.h })).body.rows).toHaveLength(0);
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logOf(words, 3) } })).status).toBe(200);
    const rows = (await call("GET", "/duels/record", { h: a.h })).body.rows;
    expect(rows).toHaveLength(1);
    const detail = (await call("GET", `/duels/record/${b.u.handle}`, { h: a.h })).body;
    expect(detail.results).toHaveLength(1);
    expect(detail.results[0].kind).toBe("open");
  });

  it("is passed on with its text", async () => {
    const a = await signIn(), b = await signIn();
    const words = nums(25);
    const d = (await make(a, { list: DUEL_LIST, words, log: logOf(words) })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logOf(words, 3) } });
    const p = await call("POST", `/duels/open/${d.code}/pass`, { h: b.h });
    expect(p.status).toBe(200);
    expect(p.body.text).toBe(textOfNumbers(words));
    const row = await env.DB.prepare("SELECT words FROM open_duels WHERE code = ?").bind(p.body.code).first<any>();
    expect(row.words).toBe(textOfNumbers(words));
    const c = await signIn();
    expect((await call("POST", `/duels/open/${p.body.code}/run`, { h: c.h, body: { log: logOf(words, 5) } })).status).toBe(200);
  });
});

describe("a quote with a board of its own is an open duel (release 476, D9)", () => {
  const QUOTE = "q-anthony-failure";
  const make = (who: { h: Record<string, string> }, body: unknown) => call("POST", "/duels/open", { h: who.h, body });
  const quoteLog = (seed = 7) => pack(typeRun(rankedText(QUOTE, 0), QUOTE, { seed }));

  it("is made already typed from the run just typed, with only the board naming the quote", async () => {
    const a = await signIn(), b = await signIn();
    const made = await make(a, { board: QUOTE, log: quoteLog() });
    expect(made.status).toBe(200);
    expect(made.body).toMatchObject({ made: true, board: QUOTE, seed: 0 });
    expect(made.body.text).toBeUndefined();
    const row = await env.DB.prepare("SELECT maker_wpm, maker_at, words FROM open_duels WHERE code = ?").bind(made.body.code).first<any>();
    expect(row.maker_wpm).toBeGreaterThan(0);
    expect(row.maker_at).toBeTruthy();
    expect(row.words).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs WHERE code = ?").bind(made.body.code).first<any>()).n).toBe(1);
    /* A taker replays the same frozen quote, and the list and the preview name a quote. */
    const seen = (await call("GET", `/duels/open/${made.body.code}`, { h: b.h })).body;
    expect([seen.board, seen.text]).toEqual([QUOTE, undefined]);
    const listed = (await call("GET", "/duels/open", { h: b.h })).body.duels.find((x: any) => x.code === made.body.code);
    expect(listed).toMatchObject({ quote: true, words: rankedText(QUOTE, 0).split(" ").length });
    expect((await call("GET", `/duels/open/${made.body.code}/preview`)).body).toMatchObject({ quote: true });
    const took = await call("POST", `/duels/open/${made.body.code}/run`, { h: b.h, body: { log: quoteLog(3) } });
    expect(took.status).toBe(200);
    expect(took.body.me.wpm).toBeGreaterThan(0);
    /* A run of another text is refused. */
    const wrong = await call("POST", `/duels/open/${made.body.code}/run`, { h: (await signIn()).h, body: { log: pack(typeRun(rankedText("words-10", 0), "words-10", { seed: 3 })) } });
    expect(wrong.status).toBe(422);
  });

  it("is made without a run, and its maker types the quote afterward", async () => {
    const a = await signIn();
    const made = await make(a, { board: QUOTE });
    expect(made.status).toBe(200);
    expect(made.body.board).toBe(QUOTE);
    expect(made.body.made).toBeUndefined();
    const sent = await call("POST", `/duels/open/${made.body.code}/run`, { h: a.h, body: { log: quoteLog() } });
    expect(sent.status).toBe(200);
    expect(sent.body.maker.wpm).toBeGreaterThan(0);
  });

  it("refuses a board that is not a quote's, a log with no quote board, and a forged run", async () => {
    const a = await signIn();
    for (const board of ["q-no-such-quote", "daily", "weekly", "year", "time-60", "words-200", "q-"]) {
      expect([board, (await make(a, { board })).body.error]).toEqual([board, "bad_board"]);
    }
    expect((await make(a, { log: quoteLog() })).body.error).toBe("bad_words");
    expect((await make(a, { board: "words-25", log: quoteLog() })).body.error).toBe("bad_words");
    const forged = await make(a, { board: QUOTE, log: pack(typeRun(rankedText(QUOTE, 0).slice(0, 12), QUOTE, { seed: 7 })) });
    expect([forged.status, forged.body.error]).toEqual([422, "refused"]);
    expect((await make(a, { board: QUOTE, log: "!" })).body.error).toBe("bad_log");
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duels WHERE maker_id = ?").bind(a.u.id).first<any>()).n).toBe(0);
  });

  it("is passed on, and its rematch stays on the same quote", async () => {
    const a = await signIn(), b = await signIn();
    const d = (await make(a, { board: QUOTE, log: quoteLog() })).body;
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: quoteLog(3) } })).status).toBe(200);
    const p = await call("POST", `/duels/open/${d.code}/pass`, { h: b.h });
    expect(p.status).toBe(200);
    expect(p.body.board).toBe(QUOTE);
    const row = await env.DB.prepare("SELECT board, words, maker_wpm FROM open_duels WHERE code = ?").bind(p.body.code).first<any>();
    expect([row.board, row.words]).toEqual([QUOTE, null]);
    expect(row.maker_wpm).toBeGreaterThan(0);
    const c = await signIn();
    expect((await call("POST", `/duels/open/${p.body.code}/run`, { h: c.h, body: { log: quoteLog(5) } })).status).toBe(200);
    /* A rematch of the two who shared it asks for a duel on the same quote. */
    const re = await call("POST", `/duels/open/${d.code}/rematch`, { h: a.h, body: { with: b.u.handle } });
    expect(re.status).toBe(200);
    expect(re.body.board).toBe(QUOTE);
    const waiting = (await call("GET", "/duels/waiting", { h: b.h })).body.duels.find((x: any) => x.id === re.body.id);
    expect(waiting).toMatchObject({ quote: true });
  });
});

describe("open duels are rated (P5)", () => {
  const rated = (u: { u: { id: string } }) => env.DB.prepare("SELECT kind, board, wpm FROM rating_runs WHERE user_id = ?").bind(u.u.id).all<any>().then((r) => r.results ?? []);

  it("rates the maker's and each counted taker's run on 50 words, as Races and duels, and not a run not counted", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h, body: { board: "words-50" } })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    await call("POST", `/duels/open/${d.code}/run`, { h: b.h, body: { log: logFor(d, 3) } });
    await call("POST", `/duels/open/${d.code}/run`, { h: c.h, body: { log: logFor(d, 5), count: false } });
    expect(await rated(a)).toMatchObject([{ kind: "races", board: "words-50" }]);
    expect(await rated(b)).toMatchObject([{ kind: "races", board: "words-50" }]);
    expect(await rated(c)).toEqual([]);
  });

  it("rates nothing on a length no board rates", async () => {
    const a = await signIn();
    const d = (await call("POST", "/duels/open", { h: a.h })).body;
    await call("POST", `/duels/open/${d.code}/run`, { h: a.h, body: { log: logFor(d) } });
    expect(await rated(a)).toEqual([]);
  });

  it("rates a run just typed on a quote's own board", async () => {
    const a = await signIn();
    const board = "q-anthony-failure";
    const d = (await call("POST", "/duels/open", { h: a.h, body: { board, log: pack(typeRun(rankedText(board, 0), board, { seed: 7 })) } })).body;
    expect(d.made).toBe(true);
    expect(await rated(a)).toMatchObject([{ kind: "races", board }]);
  });
});
