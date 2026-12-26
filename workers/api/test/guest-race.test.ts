/* Race now for someone not signed in (release RR7; src/live/guest-race.ts
   and src/guests/rules.ts): the race and what it answers, the run and its
   place, the signed note, the two counts and the challenge, the switch, and
   that nothing is kept. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { API, ORIGIN, clearAll, pack, putEntry, signIn, typeRun } from "./social-helpers.js";
import { NOTE_MS, chooseFirst, dropHeld } from "../src/live/guest-race.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";

const realFetch = globalThis.fetch;
let passed = 0;
async function call(method: string, path: string, opts: { h?: Record<string, string>; ip?: string; body?: unknown; envOver?: Record<string, unknown> } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": opts.ip || "198.51.100.7", ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), { ...env, SOCIAL_LIMIT: undefined, ...(opts.envOver || {}) } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}
/* Somebody's posted run on words-50, with its proof. */
async function posted(wpm: number) {
  const p = await signIn();
  const key = `proof/${p.u.id}`;
  await env.SYNC.put(key, new Uint8Array([1, 2, 3, wpm & 255]));
  await putEntry(p.u.id, "words-50", "2026-W51", wpm, new Date().toISOString(), key);
  return p;
}
const race = (body: Record<string, unknown> = {}, o: Record<string, unknown> = {}) => call("POST", "/live/guest-race", { body, ...o });
const rowsIn = async (t: string) => (await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>().catch(() => ({ n: 0 })))!.n;

beforeEach(async () => {
  await clearAll();
  for (const t of ["lb_entries", "help_counts", "opt_outs"]) await env.DB.prepare(`DELETE FROM ${t}`).run().catch(() => {});
  dropHeld();
  passed = 0;
  vi.spyOn(globalThis, "fetch").mockImplementation(async (input: any, init?: any) => {
    const u = typeof input === "string" ? input : input.url;
    if (String(u).includes("siteverify")) { passed++; return Response.json({ success: JSON.parse(init.body).response === "good" }); }
    return realFetch(input, init);
  });
});
afterEach(() => { vi.restoreAllMocks(); });

describe("Race now without an account", () => {
  it("answers a text, up to three recordings and a note, and places the run it is sent among them", async () => {
    const people = [await posted(34), await posted(52), await posted(66), await posted(140)];
    const r = await race();
    expect(r.status).toBe(200);
    expect(r.body).toMatchObject({ board: "words-50", seed: 1, note: expect.any(String), key: expect.stringMatching(/^t[0-9a-f]{8}$/) });
    /* A first race: one near 35, one near 50, one near 65. */
    expect(r.body.recs.map((x: any) => x.handle)).toEqual(people.slice(0, 3).map((p) => p.u.handle));
    expect(r.body.recs.every((x: any) => typeof x.log === "string" && x.log.length > 0 && !("user_id" in x))).toBe(true);
    const log = pack(typeRun(rankedText("words-50", 1), "words-50", { seed: 4 }));
    const done = await call("POST", "/live/guest-race/run", { body: { note: r.body.note, log } });
    expect(done.status).toBe(200);
    const faster = r.body.recs.filter((x: any) => x.wpm > done.body.wpm).length;
    expect(done.body).toMatchObject({ ok: true, wpm: expect.any(Number), acc: expect.any(Number), ms: expect.any(Number), place: faster + 1, of: 4 });
  });

  it("sends what a recording's picture wears, of what the account holds, beside the picture", async () => {
    const p = await posted(50);
    await env.DB.prepare("UPDATE users SET pic = 'm:head:grin:teal' WHERE id = ?").bind(p.u.id).run();
    await env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'head-cap', NULL, ?, 'buy')").bind(p.u.id, new Date().toISOString()).run();
    await call("PUT", "/me/worn", { h: p.h, body: { worn: ["head-cap", "head-beret"] } });
    expect((await race()).body.recs[0]).toMatchObject({ handle: p.u.handle, worn: ["head-cap"] });
    /* Show what I wear, turned off, sends an empty list. */
    await call("PUT", "/me/worn", { h: p.h, body: { worn: [] } });
    expect("worn" in (await race()).body.recs[0]).toBe(false);
  });

  it("keeps nothing but the two counts", async () => {
    await posted(50);
    const before = await Promise.all(["live_races", "live_race_runs", "open_duels", "race_now", "lb_runs", "rating_runs"].map(rowsIn));
    const r = await race();
    await call("POST", "/live/guest-race/run", { body: { note: r.body.note, log: pack(typeRun(rankedText("words-50", 1), "words-50", { seed: 5 })) } });
    expect(await Promise.all(["live_races", "live_race_runs", "open_duels", "race_now", "lb_runs", "rating_runs"].map(rowsIn))).toEqual(before);
    const counts = (await env.DB.prepare("SELECT who, kind, n FROM help_counts ORDER BY who").all<any>()).results!;
    expect(counts.map((c) => [c.kind, c.n])).toEqual([["guest_race", 1], ["guest_race", 1]]);
    expect(JSON.stringify(counts)).not.toContain("198.51.100");
  });

  it("matches a speed given, and leaves out a text just raced while there is another", async () => {
    await posted(40); await posted(90);
    const p = await signIn();
    await env.SYNC.put("proof/other", new Uint8Array([9]));
    await env.DB.prepare(`INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES ('words-50', '2026-W50', ?, 88, 90, 97, 80, 15000, ?, 'proof/other', 2)`).bind(p.u.id, new Date().toISOString()).run();
    const one = await race({ wpm: 89 });
    const two = await race({ wpm: 89, not: [one.body.key] });
    expect(two.status).toBe(200);
    expect(two.body.seed).not.toBe(one.body.seed);
    expect((await race({ wpm: 89, not: [one.body.key, two.body.key] })).status).toBe(200);
  });

  it("takes no note that is changed, for another text, or past its ten minutes", async () => {
    await posted(50);
    const r = await race();
    const log = pack(typeRun(rankedText("words-50", 1), "words-50", { seed: 6 }));
    const [b, s] = r.body.note.split(".");
    const forged = btoa(JSON.stringify({ b: "words-50", s: 1, r: [{ w: 1, m: 1 }], exp: Date.now() + 1e9 })).replace(/=+$/, "");
    for (const note of [`${forged}.${s}`, `${b}.x`, "", undefined, 5]) expect((await call("POST", "/live/guest-race/run", { body: { note, log } })).status).toBe(409);
    const now = Date.now();
    vi.spyOn(Date, "now").mockReturnValue(now + NOTE_MS + 1000);
    expect((await call("POST", "/live/guest-race/run", { body: { note: r.body.note, log } })).status).toBe(409);
  });

  it("refuses a run that is not that text's", async () => {
    await posted(50);
    const r = await race();
    const out = await call("POST", "/live/guest-race/run", { body: { note: r.body.note, log: pack(typeRun(rankedText("words-50", 99), "words-50", { seed: 1 })) } });
    expect(out.status).toBeGreaterThanOrEqual(400);
  });

  it("lets one network race 60 times a day, and says signing in lifts it", async () => {
    await posted(50);
    for (let i = 0; i < 60; i++) expect((await race()).status).toBe(200);
    const no = await race();
    expect([no.status, no.body.error]).toEqual([429, "guest_limit"]);
    expect(JSON.stringify(no.body)).toContain("Sign in to race on.");
    expect((await race({}, { ip: "203.0.113.9" })).status).toBe(200);
  });

  it("past the day's count asks each visitor for the challenge, and never closes", async () => {
    await posted(50);
    const over = { envOver: { GUEST_RACE_DAILY: "1", TURNSTILE_SECRET: "s" } };
    expect((await race({}, over)).status).toBe(200);
    const asked = await race({}, over);
    expect([asked.status, asked.body.error]).toEqual([403, "challenge"]);
    expect((await race({ token: "bad" }, over)).status).toBe(400);
    expect((await race({ token: "good" }, over)).status).toBe(200);
    expect(passed).toBe(2);
  });

  it("serves no run whose owner turned the switch off, at once, and names nobody who asked not to be named", async () => {
    const a = await posted(50), b = await posted(55);
    expect((await race()).body.recs.length).toBe(2);
    expect((await call("GET", "/live/visitors-switch", { h: a.h })).body).toEqual({ on: true });
    expect((await call("PUT", "/live/visitors-switch", { h: a.h, body: { on: false } })).body).toEqual({ on: false });
    await call("PUT", "/live/names-switch", { h: b.h, body: { on: false } });
    /* The candidates are held for five minutes; the switch is read each time. */
    const r = await race();
    expect(r.body.recs.map((x: any) => [x.handle, x.pic, x.wpm])).toEqual([[null, null, 55]]);
    expect((await call("PUT", "/live/visitors-switch", { h: b.h, body: { on: false } })).status).toBe(200);
    /* Nobody's run may be raced now: a fresh text and no recording, never a refusal. */
    const alone = await race();
    expect(alone.status).toBe(200);
    expect(alone.body.recs).toEqual([]);
    expect((await call("GET", "/live/visitors-switch")).status).toBe(401);
  });

  it("gives a race where no run is kept: a fresh text of 50 words, no recording, and a run that is worked out", async () => {
    const r = await race();
    expect(r.status).toBe(200);
    expect(r.body.board).toBe("words-50");
    expect(Number.isInteger(r.body.seed)).toBe(true);
    expect(r.body.recs).toEqual([]);
    expect(typeof r.body.note).toBe("string");
    expect(r.body.key).toMatch(/^t[0-9a-f]{8}$/);
    /* Another press, another text. */
    const again = await race();
    expect(again.body.seed).not.toBe(r.body.seed);
    const log = pack(typeRun(rankedText("words-50", r.body.seed), "words-50", { seed: 8 }));
    const done = await call("POST", "/live/guest-race/run", { body: { note: r.body.note, log } });
    expect(done.status).toBe(200);
    expect(done.body.ok).toBe(true);
    expect(done.body.of).toBe(1);
    expect(done.body.wpm).toBeGreaterThan(0);
    /* Nothing is kept of it, as of any race without an account. */
    const kept = await env.DB.prepare("SELECT COUNT(*) AS n FROM live_race_runs").first<{ n: number }>();
    expect(kept?.n ?? 0).toBe(0);
  });

  it("is an unknown route while live races are off, and refuses another site", async () => {
    await posted(50);
    expect((await race({}, { envOver: { LIVE_ON: "0" } })).status).toBe(404);
    expect((await call("POST", "/live/guest-race", { body: {}, h: { Origin: "https://elsewhere.example" } })).status).toBe(403);
  });
});

describe("the first race's recordings", () => {
  const c = (handle: string, wpm: number, seed = 1) => ({ user_id: "id-" + handle, handle, board: "words-50", seed, wpm, acc: 97, ms: 15000, proof_key: "k-" + handle });
  it("takes a slow, a middling and a quick run on one text, each a different person", () => {
    const pick = chooseFirst([c("a", 100), c("b", 36), c("c", 49), c("d", 64), c("e", 35, 2), c("f", 140, 2)])!;
    expect([pick.seed, pick.recs.map((r) => r.handle)]).toEqual([1, ["b", "c", "d"]]);
    expect(chooseFirst([c("a", 50)])!.recs.length).toBe(1);
    expect(chooseFirst([])).toBe(null);
  });
});
