/* The exact time of a recorded duel (RR1; plans/race-results.md, section 2;
   migration 0113): each run typed keeps its time in whole milliseconds, the
   sum of its log's gaps, and each kind of duel answers it. A run typed
   before that has none, and its duel says so with null. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, pack, putEntry, signIn, typeRun } from "./social-helpers.js";
import { dailySeed, periodFor, rankedText } from "../../../src/assets/js/engine/ranked.js";
import { encodeLog } from "../../../src/assets/js/share/codec.js";

type Who = Awaited<ReturnType<typeof signIn>>;
beforeEach(async () => {
  for (const t of ["open_duel_logs", "open_duel_runs", "open_duels", "daily_duels", "lb_entries"]) await env.DB.prepare(`DELETE FROM ${t}`).run();
  await clearAll();
});
const runFor = (d: { board: string; seed: number }, seed: number) => {
  const log = typeRun(rankedText(d.board, d.seed), d.board, { seed, errRate: 0 });
  return { log: pack(log), ms: log.reduce((s: number, e: any) => s + e[1], 0) };
};
const body = async (r: Promise<Response>) => (await r).json<any>();

describe("a duel keeps its exact times", () => {
  it("a friends' duel answers both, and its replay too; one typed before has none", async () => {
    const a = await signIn(), b = await signIn();
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    const d = await body(call("POST", "/duels", a.h, { to: b.u.handle }));
    const ra = runFor(d, 3), rb = runFor(d, 8);
    const first = await body(call("POST", `/duels/${d.id}/run`, a.h, { log: ra.log }));
    expect([first.mine.ms, first.theirs]).toEqual([ra.ms, null]);
    const done = await body(call("POST", `/duels/${d.id}/run`, b.h, { log: rb.log }));
    expect([done.mine.ms, done.theirs.ms]).toEqual([rb.ms, ra.ms]);
    const rep = await body(call("GET", `/duels/${d.id}/replay`, a.h));
    expect(rep.racers.map((r: any) => r.ms).sort()).toEqual([ra.ms, rb.ms].sort());
    await env.DB.prepare(`UPDATE duels SET a_ms = NULL, b_ms = NULL WHERE id = ?`).bind(d.id).run();
    const old = await body(call("GET", `/duels/${d.id}`, a.h));
    expect([old.mine.ms, old.theirs.ms]).toEqual([null, null]);
  });

  it("an open duel answers the maker's and yours, a run not counted included, and a run passed on keeps its own", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await body(call("POST", "/duels/open", a.h));
    const ra = runFor(d, 3), rb = runFor(d, 8), rc = runFor(d, 5);
    expect((await body(call("POST", `/duels/open/${d.code}/run`, a.h, { log: ra.log }))).maker.ms).toBe(ra.ms);
    const took = await body(call("POST", `/duels/open/${d.code}/run`, b.h, { log: rb.log, count: true }));
    expect([took.maker.ms, took.me.ms]).toEqual([ra.ms, rb.ms]);
    const loose = await body(call("POST", `/duels/open/${d.code}/run`, c.h, { log: rc.log, count: false }));
    expect([loose.me.ms, loose.me.counted]).toEqual([rc.ms, false]);
    const on = await body(call("POST", `/duels/open/${d.code}/pass`, b.h));
    expect((await body(call("GET", `/duels/open/${on.code}`, c.h))).maker.ms).toBe(rb.ms);
    const rep = await body(call("GET", `/duels/open/${d.code}/replay`, b.h));
    expect(rep.racers.map((r: any) => r.ms).sort()).toEqual([ra.ms, rb.ms].sort());
  });

  it("today's duel answers the entry's time and yours", async () => {
    const day = periodFor("daily", Date.now())!;
    const opp: Who = await signIn(), me = await signIn();
    const key = `u/${opp.u.id}/daily.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(rankedText("daily", dailySeed(day)), "daily", { seed: 3 }), { quantum: 1 }));
    await putEntry(opp.u.id, "daily", day, 70, new Date().toISOString(), key);
    await env.DB.prepare(`UPDATE lb_entries SET ms = 41234 WHERE user_id = ?`).bind(opp.u.id).run();
    expect((await body(call("GET", "/duels/daily?wpm=60", me.h))).opponent.ms).toBe(41234);
    const run = runFor({ board: "daily", seed: dailySeed(day) }, 5);
    const out = await body(call("POST", "/duels/daily/run", me.h, { log: run.log }));
    expect([out.opponent.ms, out.me.ms]).toEqual([41234, run.ms]);
  });
});
