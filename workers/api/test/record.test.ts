/* The record, Typing Race's ghost (plans/games.md, G15; src/live/record.ts):
   the fastest run on a text, who is passed over and why, what is sent, and
   that nothing is kept. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { API, ORIGIN, clearAll, putEntry, signIn } from "./social-helpers.js";
import { dropHeld, inOrder } from "../src/live/record.js";
import { ensureFairness } from "../src/lb/fairness.js";
import RANKED_QUOTES from "../../../src/assets/js/engine/ranked-quotes.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";

type P = Awaited<ReturnType<typeof signIn>>;
const SHORT = (RANKED_QUOTES as any).short as { id: string; text: string }[];
const now = () => new Date().toISOString();
async function call(method: string, path: string, o: { h?: Record<string, string>; ip?: string; body?: unknown; envOver?: Record<string, unknown> } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": o.ip || "198.51.100.8", "Content-Type": "application/json", ...(o.h || {}) };
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: o.body === undefined ? undefined : JSON.stringify(o.body) }), { ...env, SOCIAL_LIMIT: undefined, ...(o.envOver || {}) } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}
const ask = (who: P | null = null, body: unknown = {}, o: Record<string, unknown> = {}) => call("POST", "/live/record", { body, ...(who ? { h: who.h } : {}), ...o });
/* Somebody's posted run, with its log. */
let n = 0;
async function posted(wpm: number, o: { who?: P; board?: string; period?: string; seed?: number; at?: string; log?: boolean } = {}) {
  const p = o.who ?? await signIn();
  const key = `proof/${++n}`;
  if (o.log !== false) await env.SYNC.put(key, new Uint8Array([n & 255, wpm & 255]));
  await putEntry(p.u.id, o.board ?? "quote-short", o.period ?? "all", wpm, o.at ?? now(), key);
  await env.DB.prepare("UPDATE lb_entries SET seed = ? WHERE proof_key = ?").bind(o.seed ?? 3, key).run();
  dropHeld();
  return p;
}
const speed = async (who: P | null) => (await ask(who)).body.rec?.wpm ?? null;

beforeEach(async () => {
  await clearAll();
  await ensureFairness(env as any);
  for (const t of ["lb_entries", "lb_pending", "help_counts", "opt_outs"]) await env.DB.prepare(`DELETE FROM ${t}`).run().catch(() => {});
  dropHeld();
});

describe("the record on a text", () => {
  it("is the fastest run on it, with the text and only what the page needs to play it", async () => {
    await posted(70); const best = await posted(96.4); await posted(81);
    const me = await signIn();
    const r = await ask(me);
    expect(r.status).toBe(200);
    expect(r.body.text).toBe(SHORT[3]!.text);
    expect(Object.keys(r.body).sort()).toEqual(["key", "rec", "text"]);
    expect(Object.keys(r.body.rec).sort()).toEqual(["handle", "log", "mine", "ms", "wpm"]);
    expect(r.body.rec).toMatchObject({ handle: best.u.handle, wpm: 96.4, mine: false });
  });

  it("counts every run on the text: another seed for the same quote, the quote's own board, any window, any age", async () => {
    const q = SHORT[3]!;
    const me = await signIn();
    await posted(60);
    await posted(75, { seed: 3 + SHORT.length });
    expect(await speed(me)).toBe(75);
    await posted(82, { board: q.id, seed: 9 });
    expect(await speed(me)).toBe(82);
    await posted(90, { period: "2024-W10", at: "2024-03-05T10:00:00.000Z" });
    expect(await speed(me)).toBe(90);
    /* A faster run on another quote is another text's record. */
    const other = await posted(140, { seed: 4 });
    const seen = new Map<string, number>();
    for (let i = 0; i < 30; i++) { const b = (await ask(me)).body; seen.set(b.text, b.rec.wpm); }
    expect(seen.get(q.text)).toBe(90);
    expect([undefined, 140]).toContain(seen.get(SHORT[4]!.text));
    expect(other).toBeTruthy();
  });

  it("passes over a person who turned off Post my runs to the boards, for the next fastest", async () => {
    const a = await posted(100); await posted(80);
    const me = await signIn();
    expect(await speed(me)).toBe(100);
    await env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'boards', ?)").bind(a.u.id, now()).run();
    expect(await speed(me)).toBe(80);
  });

  it("passes over a person the racer blocked, and one who blocked the racer", async () => {
    const a = await posted(100), b = await posted(90); await posted(80);
    const me = await signIn();
    const block = (x: P, y: P) => env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(x.u.id, y.u.id, now()).run();
    await block(me, a);
    expect(await speed(me)).toBe(90);
    await block(b, me);
    expect(await speed(me)).toBe(80);
    expect(await speed(await signIn())).toBe(100);
  });

  it("keeps a run out of visitors' races alone by Let visitors race my recordings", async () => {
    const a = await posted(100); await posted(80);
    expect(await speed(null)).toBe(100);
    await call("PUT", "/live/visitors-switch", { h: a.h, body: { on: false } });
    expect(await speed(null)).toBe(80);
    expect(await speed(await signIn())).toBe(100);
  });

  it("keeps the day's Daily to those who let others duel it, and to today", async () => {
    const day = now().slice(0, 10), me = await signIn();
    const a = await posted(100, { board: "daily", period: day, seed: 11 });
    await posted(80, { board: "daily", period: day, seed: 11 });
    await posted(120, { board: "daily", period: "2025-01-01", seed: 11, at: "2025-01-01T09:00:00.000Z" });
    const r = await ask(me);
    expect([r.body.text, r.body.rec.wpm]).toEqual([rankedText("daily", 11), 100]);
    await env.DB.prepare("INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'daily_duel', ?)").bind(a.u.id, now()).run();
    expect(await speed(me)).toBe(80);
  });

  it("never plays a run that waits for review", async () => {
    const a = await signIn();
    await posted(80);
    await env.SYNC.put("proof/wait", new Uint8Array([1]));
    await env.DB.prepare(`INSERT INTO lb_pending (id, user_id, board, layout, seed, start_ms, wpm, raw, acc, consistency, ms, chars, correct, proof_key, at)
      VALUES ('w1', ?, 'quote-short', '', 3, 0, 240, 240, 99, 90, 5000, 70, 70, 'proof/wait', ?)`).bind(a.u.id, now()).run();
    dropHeld();
    expect(await speed(await signIn())).toBe(80);
  });

  it("never plays a run whose log is gone, as a refused run's is", async () => {
    await posted(100, { log: false }); await posted(80);
    expect(await speed(await signIn())).toBe(80);
    await env.DB.prepare("DELETE FROM lb_entries WHERE wpm = 80").run();
    expect((await ask(await signIn())).body).toEqual({ key: null, text: null, rec: null });
  });

  it("never plays a closed account's run, at once", async () => {
    const a = await posted(100); await posted(80);
    const me = await signIn();
    expect(await speed(me)).toBe(100);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect(await speed(me)).toBe(80);
  });

  it("names nobody who asked not to be named, and says when the record is the racer's own", async () => {
    const a = await posted(100);
    expect((await ask(a)).body.rec).toMatchObject({ handle: a.u.handle, mine: true });
    await call("PUT", "/live/names-switch", { h: a.h, body: { on: false } });
    expect((await ask(await signIn())).body.rec).toMatchObject({ handle: null, wpm: 100, mine: false });
  });
});

describe("the text", () => {
  it("is a quote while one has a run, and the words when none has", async () => {
    const me = await signIn();
    await posted(60, { board: "words-50", seed: 7, period: "all" });
    expect((await ask(me)).body.text).toBe(rankedText("words-50", 7));
    await posted(50);
    for (let i = 0; i < 5; i++) expect((await ask(me)).body.text).toBe(SHORT[3]!.text);
  });

  it("is another than the last while there is one", async () => {
    await posted(60); await posted(61, { seed: 5 });
    const me = await signIn();
    let last = (await ask(me)).body.key;
    for (let i = 0; i < 6; i++) { const k = (await ask(me, { not: [last] })).body.key; expect(k).not.toBe(last); last = k; }
    const keys = [{ key: "a" }, { key: "b", quote: {} }, { key: "c", quote: {} }];
    expect(inOrder(keys, ["b"], () => 0.5).map((t) => t.key)).toEqual(["c", "a", "b"]);
  });

  it("goes to another when nobody on it may be raced", async () => {
    const a = await posted(60); await posted(61, { seed: 5 });
    const me = await signIn();
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(me.u.id, a.u.id, now()).run();
    for (let i = 0; i < 6; i++) expect((await ask(me)).body.text).toBe(SHORT[5]!.text);
  });
});

describe("the route", () => {
  it("answers plainly when no text has a record", async () => {
    const r = await ask();
    expect([r.status, r.body]).toEqual([200, { key: null, text: null, rec: null }]);
  });

  it("keeps nothing but a visitor's count, with no address in it, and holds a network to 60 a day", async () => {
    await posted(60);
    const me = await signIn();
    await ask(me);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM help_counts").first<{ n: number }>())!.n).toBe(0);
    for (let i = 0; i < 60; i++) expect((await ask()).status).toBe(200);
    const no = await ask();
    expect([no.status, no.body.error]).toEqual([429, "guest_limit"]);
    expect((await ask(null, {}, { ip: "203.0.113.4" })).status).toBe(200);
    expect(JSON.stringify((await env.DB.prepare("SELECT * FROM help_counts").all()).results)).not.toContain("198.51.100");
  });

  it("refuses another site and anything but a race, and is unknown while live races are off", async () => {
    await posted(60);
    expect((await call("POST", "/live/record", { body: {}, h: { Origin: "https://elsewhere.example" } })).status).toBe(403);
    expect((await ask(null, { board: "time-15" })).status).toBe(400);
    expect((await ask(null, {}, { envOver: { LIVE_ON: "0" } })).status).toBe(404);
    expect((await call("GET", "/live/record")).status).toBe(404);
  });
});
