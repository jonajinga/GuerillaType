/* A standing duel on a personal best (release 477; src/social/standing-duels.ts,
   migration 0093; plans/duels-and-live-races.md, D10). Each rule has a test:
   made on a first best; replaced in place by a faster run, the code kept and
   the takers cleared; a slower run changes nothing; one for each board; not
   counted toward the open duels a person may hold; never in the public list;
   on a person's page with takers and beaten counted; a block hides it; the
   switch off deletes and then answers off; a forged log is refused. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API, typeRun, pack } from "./social-helpers.js";
import { sweepOpenDuels } from "../src/social/open-duels.js";
import { textOfNumbers, boardOfNumbers, DUEL_LIST } from "../../../src/assets/js/engine/word-numbers.js";

let ipSeq = 0;
const ip = () => `203.9.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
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

const nums = (n = 25, at = 3) => Array.from({ length: n }, (_, i) => (i * 5 + at) % 300);
/* A run at a given pace: the gap between keys, in ms, with the small spread a person has. */
const logOf = (numbers: number[], gap = 150, seed = 7) =>
  pack(typeRun(textOfNumbers(numbers)!, boardOfNumbers(numbers)!, { seed, errRate: 0, gap: (r) => Math.floor(gap * (0.6 + r() * 0.8)) }));
type W = { h: Record<string, string>; u: { id: string; handle: string } };
const stand = (who: W, words: number[], gap = 150, seed = 7) => call("POST", "/duels/standing", { h: who.h, body: { list: DUEL_LIST, words, log: logOf(words, gap, seed) } });
const rows = async (id: string) => (await env.DB.prepare("SELECT * FROM open_duels WHERE maker_id = ? AND standing = 1").bind(id).all<any>()).results ?? [];

describe("a standing duel (D10, migration 0093)", () => {
  it("is made on a first best, already typed, and never closes", async () => {
    const a = await signIn() as W;
    const words = nums(25);
    const r = await stand(a, words);
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ board: "words-25", replaced: false, kept: false });
    expect(r.body.wpm).toBeGreaterThan(0);
    const [row] = await rows(a.u.id);
    expect(row).toMatchObject({ code: r.body.code, standing: 1, words: textOfNumbers(words), ends_at: "9999-12-31T00:00:00.000Z" });
    expect(row.maker_wpm).toBe(r.body.wpm);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs WHERE code = ?").bind(r.body.code).first<any>()).n).toBe(1);
    const seen = (await call("GET", `/duels/open/${r.body.code}`, { h: (await signIn()).h })).body;
    expect(seen).toMatchObject({ standing: true, ended: false, made: true, text: textOfNumbers(words) });
    expect(seen.endsAt).toBeUndefined();
    expect((await call("GET", `/duels/open/${r.body.code}/ghost`)).body).toMatchObject({ wpm: r.body.wpm });
    expect((await call("GET", `/duels/open/${r.body.code}/preview`)).body).toMatchObject({ handle: a.u.handle, words: 25 });
  });

  it("is replaced in place by a faster run: the code kept, the takers and their logs cleared", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    const words = nums(25);
    const first = (await stand(a, words, 200)).body;
    const took = await call("POST", `/duels/open/${first.code}/run`, { h: b.h, body: { log: logOf(words, 180, 3) } });
    expect(took.status).toBe(200);
    await env.DB.prepare("UPDATE open_duels SET told_takers = 1, told_at = ? WHERE code = ?").bind("2026-01-01T00:00:00.000Z", first.code).run();
    const next = nums(25, 11);
    const r = await stand(a, next, 120);
    expect(r.body).toMatchObject({ code: first.code, replaced: true, kept: false });
    expect(r.body.wpm).toBeGreaterThan(first.wpm);
    const [row] = await rows(a.u.id);
    expect(row).toMatchObject({ code: first.code, words: textOfNumbers(next), told_takers: 0, told_at: null });
    expect(row.maker_wpm).toBe(r.body.wpm);
    for (const t of ["open_duel_runs", "open_duel_run_logs"]) expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE code = ?`).bind(first.code).first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs WHERE code = ?").bind(first.code).first<any>()).n).toBe(1);
    /* The new text is what a taker types now. */
    expect((await call("GET", `/duels/open/${first.code}`, { h: b.h })).body.text).toBe(textOfNumbers(next));
    expect((await call("POST", `/duels/open/${first.code}/run`, { h: b.h, body: { log: logOf(next, 150, 3) } })).status).toBe(200);
  });

  it("is kept by a slower run or an equal one, and changes nothing", async () => {
    const a = await signIn() as W;
    const words = nums(25);
    const first = (await stand(a, words, 120)).body;
    const [before] = await rows(a.u.id);
    const slower = await stand(a, nums(25, 9), 220);
    expect(slower.body).toMatchObject({ code: first.code, wpm: first.wpm, replaced: false, kept: true });
    const same = await stand(a, words, 120);
    expect(same.body).toMatchObject({ code: first.code, replaced: false, kept: true });
    expect(await rows(a.u.id)).toEqual([before]);
  });

  it("is one for each board, and a person's own", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    const codes = new Set<string>();
    for (const n of [10, 25, 50, 100]) codes.add((await stand(a, nums(n))).body.code);
    codes.add((await stand(b, nums(25))).body.code);
    expect(codes.size).toBe(5);
    expect((await rows(a.u.id)).map((x: any) => x.board).sort()).toEqual(["words-10", "words-100", "words-25", "words-50"]);
    expect((await call("POST", "/duels/standing", { h: a.h, body: { list: DUEL_LIST, words: nums(12), log: "!" } })).body.error).toBe("bad_words");
  });

  it("does not count toward the open duels a person may hold, and is not in the public list", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    for (const n of [10, 25, 50, 100]) await stand(a, nums(n));
    for (let i = 0; i < 3; i++) {
      const w = nums(25, 20 + i);
      const r = await call("POST", "/duels/open", { h: a.h, body: { list: DUEL_LIST, words: w, log: logOf(w, 150, i + 1) } });
      expect(r.status).toBe(200);
    }
    const w = nums(25, 40);
    expect((await call("POST", "/duels/open", { h: a.h, body: { list: DUEL_LIST, words: w, log: logOf(w, 150, 9) } })).body.error).toBe("too_many");
    const seen = (await call("GET", "/duels/open", { h: b.h })).body;
    expect(seen.duels).toHaveLength(3);
    const own = (await call("GET", "/duels/open", { h: a.h })).body;
    expect(own.mine).toHaveLength(3);
    expect(own.standing.map((x: any) => x.words)).toEqual([10, 25, 50, 100]);
    expect((await call("GET", "/duels/open")).body.duels).toHaveLength(3);
  });

  it("shows on a person's page with takers and beaten counted, apart from their limit of three", async () => {
    const a = await signIn() as W, b = await signIn() as W, c = await signIn() as W, d = await signIn() as W;
    const words = nums(25);
    const made = (await stand(a, words, 150)).body;
    const by = async (h?: Record<string, string>) => (await call("GET", `/duels/open/by/${a.u.handle}`, { h })).body;
    expect((await by(b.h)).standing).toEqual([{ code: made.code, words: 25, wpm: made.wpm, takers: 0, beaten: 0 }]);
    await call("POST", `/duels/open/${made.code}/run`, { h: b.h, body: { log: logOf(words, 100, 3) } });
    await call("POST", `/duels/open/${made.code}/run`, { h: c.h, body: { log: logOf(words, 300, 4) } });
    await call("POST", `/duels/open/${made.code}/run`, { h: d.h, body: { log: logOf(words, 300, 5), count: false } });
    const seen = await by();
    expect(seen.duels).toEqual([]);
    expect(seen.standing[0]).toMatchObject({ code: made.code, takers: 2, beaten: 1 });
    /* Your own page lists none: Duels has them. */
    expect((await call("GET", `/duels/open/by/${a.u.handle}`, { h: a.h })).body.standing).toEqual([]);
    expect((await call("GET", "/duels/open", { h: a.h })).body.standing[0]).toMatchObject({ takers: 2, beaten: 1 });
    expect((await call("GET", "/duels/open/by/nobody-here")).body).toEqual({ duels: [], standing: [] });
  });

  it("is hidden from someone blocked, either way", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    const made = (await stand(a, nums(25))).body;
    const blocked = await call("POST", `/blocks/${a.u.handle}`, { h: b.h });
    expect([200, 201, 204]).toContain(blocked.status);
    expect((await call("GET", `/duels/open/by/${a.u.handle}`, { h: b.h })).body.standing).toEqual([]);
    expect((await call("GET", `/duels/open/${made.code}`, { h: b.h })).status).toBe(404);
  });

  it("keeps its first taker's notice, and the sweep neither gathers, closes nor deletes it", async () => {
    const a = await signIn() as W, b = await signIn() as W, c = await signIn() as W;
    await call("PUT", "/inbox/prefs", { h: a.h, body: { duels: true } });
    const words = nums(25);
    const made = (await stand(a, words)).body;
    await call("POST", `/duels/open/${made.code}/run`, { h: b.h, body: { log: logOf(words, 130, 3) } });
    expect((await env.DB.prepare("SELECT told_takers FROM open_duels WHERE code = ?").bind(made.code).first<any>()).told_takers).toBe(1);
    await call("POST", `/duels/open/${made.code}/run`, { h: c.h, body: { log: logOf(words, 130, 4) } });
    await env.DB.prepare("UPDATE open_duels SET told_at = ?, created_at = ? WHERE code = ?").bind("2020-01-01T00:00:00.000Z", "2020-01-01T00:00:00.000Z", made.code).run();
    await sweepOpenDuels(env as any);
    const row = await env.DB.prepare("SELECT told, told_takers FROM open_duels WHERE code = ?").bind(made.code).first<any>();
    expect(row).toEqual({ told: 0, told_takers: 1 });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_runs WHERE code = ?").bind(made.code).first<any>()).n).toBe(2);
  });

  it("can be passed on and rematched like any open duel, and the pass is an ordinary open duel", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    const words = nums(25);
    const made = (await stand(a, words)).body;
    await call("POST", `/duels/open/${made.code}/run`, { h: b.h, body: { log: logOf(words, 140, 3) } });
    const passed = await call("POST", `/duels/open/${made.code}/pass`, { h: b.h });
    expect(passed.status).toBe(200);
    expect(passed.body.code).not.toBe(made.code);
    const child = await call("GET", `/duels/open/${passed.body.code}`, { h: b.h });
    expect(child.body.standing).toBeUndefined();
    expect(child.body.endsAt).toBeTruthy();
  });

  it("turned off deletes the person's standing duels with their takers, makes no more, and answers off", async () => {
    const a = await signIn() as W, b = await signIn() as W;
    const words = nums(25);
    const made = (await stand(a, words)).body;
    await stand(a, nums(10));
    await call("POST", `/duels/open/${made.code}/run`, { h: b.h, body: { log: logOf(words, 140, 3) } });
    expect((await call("GET", "/duels/standing/switch", { h: a.h })).body).toEqual({ on: true });
    expect((await call("PUT", "/duels/standing/switch", { h: a.h, body: { on: "no" } })).status).toBe(400);
    expect((await call("PUT", "/duels/standing/switch", { h: a.h, body: { on: false } })).body).toEqual({ on: false });
    expect(await rows(a.u.id)).toEqual([]);
    for (const t of ["open_duel_runs", "open_duel_run_logs", "open_duel_logs"]) expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE code = ?`).bind(made.code).first<any>()).n).toBe(0);
    expect((await call("GET", `/duels/open/${made.code}`, { h: b.h })).status).toBe(404);
    expect((await stand(a, words, 100)).body).toEqual({ off: true });
    expect(await rows(a.u.id)).toEqual([]);
    expect((await call("GET", "/duels/standing/switch", { h: a.h })).body).toEqual({ on: false });
    await call("PUT", "/duels/standing/switch", { h: a.h, body: { on: true } });
    expect((await stand(a, words, 100)).body).toMatchObject({ replaced: false, kept: false });
  });

  it("refuses a forged log, a word list that is not the service's, and a signed-out sender", async () => {
    const a = await signIn() as W;
    const words = nums(25);
    const forged = pack(typeRun(textOfNumbers(words)!.slice(0, 20), "words-25", { seed: 7 }));
    const bad = await call("POST", "/duels/standing", { h: a.h, body: { list: DUEL_LIST, words, log: forged } });
    expect([bad.status, bad.body.error]).toEqual([422, "refused"]);
    expect((await call("POST", "/duels/standing", { h: a.h, body: { list: "00000000", words, log: "!" } })).body.error).toBe("list");
    expect((await call("POST", "/duels/standing", { h: a.h, body: { list: DUEL_LIST, words, log: "!" } })).body.error).toBe("bad_log");
    expect((await call("POST", "/duels/standing", { h: a.h, body: {} })).body.error).toBe("bad_words");
    expect((await call("POST", "/duels/standing", { body: { list: DUEL_LIST, words, log: logOf(words) } })).status).toBe(401);
    expect(await rows(a.u.id)).toEqual([]);
  });
});
