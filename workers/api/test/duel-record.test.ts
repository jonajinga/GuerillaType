/* The duel record (release 417; src/social/duel-record.ts, migration
   0088). Each rule has a test:

   - a friends' duel adds one result to the pair when its second run is
     in, with the right winner, and each of the two reads the count from
     their own side; a tie is a tie;
   - an open duel's counted run records against its maker; a run not
     counted does not;
   - a block, or Keep my duel record turned off by either, records
     nothing; turning it off deletes every row the person is in;
   - only the last ten results are kept;
   - GET /duels/waiting lists a duel the caller has not typed, and not
     one they have. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { recordResult } from "../src/social/duel-record.js";

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM open_duel_logs").run();
  await env.DB.prepare("DELETE FROM open_duel_runs").run();
  await env.DB.prepare("DELETE FROM open_duels").run();
  await env.DB.prepare("DELETE FROM friend_invites").run();
  await clearAll();
});

type Who = Awaited<ReturnType<typeof signIn>>;
const befriend = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
async function pair() {
  const a = await signIn(), b = await signIn();
  await befriend(a, b);
  await call("PUT", "/inbox/prefs", a.h, { duels: true });
  await call("PUT", "/inbox/prefs", b.h, { duels: true });
  return { a, b };
}
const fast = (r: () => number) => 40 + Math.floor(r() * 80);
const slow = (r: () => number) => 180 + Math.floor(r() * 240);
const typeIt = (who: Who, duel: { id: string; board: string; seed: number }, gap = fast, seed = 3) =>
  call("POST", `/duels/${duel.id}/run`, who.h, { log: pack(typeRun(rankedText(duel.board, duel.seed), duel.board, { seed, gap, errRate: 0 })) });
const logFor = (d: { board: string; seed: number }, seed = 7) => pack(typeRun(rankedText(d.board, d.seed), d.board, { seed }));
const record = async (who: Who) => (await (await call("GET", "/duels/record", who.h)).json<any>()).rows as any[];

async function friendsDuel(a: Who, b: Who, gapA = fast, gapB = slow) {
  const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
  await typeIt(a, d, gapA);
  await typeIt(b, d, gapB, 5);
  return d;
}

describe("the duel record", () => {
  it("a friends' duel records once, with the right winner, from each side", async () => {
    const { a, b } = await pair();
    await friendsDuel(a, b);
    const ra = await record(a), rb = await record(b);
    expect(ra).toHaveLength(1);
    expect(ra[0]).toMatchObject({ handle: b.u.handle, mine: 1, theirs: 0, ties: 0 });
    expect(rb[0]).toMatchObject({ handle: a.u.handle, mine: 0, theirs: 1, ties: 0 });
    const detail = await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>();
    expect([detail.mine, detail.theirs, detail.ties]).toEqual([1, 0, 0]);
    expect(detail.results).toHaveLength(1);
    expect(detail.results[0].mine).toBeGreaterThan(detail.results[0].theirs);
    expect(detail.results[0].kind).toBe("duel");
    const back = await (await call("GET", `/duels/record/${a.u.handle}`, b.h)).json<any>();
    expect(back.results[0].mine).toBe(detail.results[0].theirs);
  });

  it("a tie is a tie", async () => {
    const { a, b } = await pair();
    const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    await typeIt(a, d, fast, 3);
    await typeIt(b, d, fast, 3);
    const ra = (await record(a))[0];
    expect([ra.mine, ra.theirs, ra.ties]).toEqual([0, 0, 1]);
  });

  it("an open duel's counted run records against its maker; an uncounted one does not", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    await call("POST", `/duels/open/${d.code}/run`, a.h, { log: logFor(d) });
    await call("POST", `/duels/open/${d.code}/run`, c.h, { log: logFor(d, 5), count: false });
    expect(await record(a)).toHaveLength(0);
    await call("POST", `/duels/open/${d.code}/run`, b.h, { log: logFor(d, 3), count: true });
    const ra = await record(a);
    expect(ra).toHaveLength(1);
    expect(ra[0].handle).toBe(b.u.handle);
    expect(ra[0].mine + ra[0].theirs + ra[0].ties).toBe(1);
    const rb = await record(b);
    expect([rb[0].mine, rb[0].theirs]).toEqual([ra[0].theirs, ra[0].mine]);
    expect((await (await call("GET", `/duels/record/${a.u.handle}`, b.h)).json<any>()).results[0].kind).toBe("open");
    expect(await record(c)).toHaveLength(0);
  });

  it("a block, or the switch off for either, records nothing", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    const at = new Date().toISOString();
    const put = (x: Who, y: Who) => recordResult(env as any, { a: x.u.id, b: y.u.id, aWpm: 80, bWpm: 70, winner: "a", kind: "duel", at });
    expect(await put(a, b)).toBe(true);
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    expect(await record(a)).toHaveLength(0);
    expect((await call("GET", `/duels/record/${b.u.handle}`, a.h)).status).toBe(404);
    expect(await put(a, b)).toBe(false);
    await call("PUT", "/duels/recording", c.h, { on: false });
    expect(await put(c, d)).toBe(false);
    expect(await put(d, c)).toBe(false);
    expect(await record(d)).toHaveLength(0);
  });

  it("turning the switch off deletes everything the person is in, and it starts on", async () => {
    const { a, b } = await pair();
    expect((await (await call("GET", "/duels/recording", a.h)).json<any>()).on).toBe(true);
    await friendsDuel(a, b);
    expect(await record(b)).toHaveLength(1);
    expect((await (await call("PUT", "/duels/recording", a.h, { on: false })).json<any>()).on).toBe(false);
    expect(await record(a)).toHaveLength(0);
    expect(await record(b)).toHaveLength(0);
    const left = await env.DB.prepare(`SELECT (SELECT COUNT(*) FROM duel_record) AS r, (SELECT COUNT(*) FROM duel_results) AS x`).first<any>();
    expect([left.r, left.x]).toEqual([0, 0]);
    await friendsDuel(a, b);
    expect(await record(a)).toHaveLength(0);
    await call("PUT", "/duels/recording", a.h, { on: true });
    await friendsDuel(a, b);
    expect(await record(a)).toHaveLength(1);
    expect((await call("PUT", "/duels/recording", a.h, { on: "yes" })).status).toBe(400);
  });

  it("keeps only the last ten results", async () => {
    const a = await signIn(), b = await signIn();
    for (let i = 1; i <= 12; i++) {
      await recordResult(env as any, { a: a.u.id, b: b.u.id, aWpm: 50 + i, bWpm: 40, winner: "a", kind: "duel", at: new Date(Date.UTC(2026, 11, i)).toISOString() });
    }
    const detail = await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>();
    expect(detail.mine).toBe(12);
    expect(detail.results).toHaveLength(10);
    expect(detail.results[0].mine).toBe(62);
    expect(detail.results[9].mine).toBe(53);
  });

  it("is signed in only, and shows only the caller's own pairs", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    await friendsDuel(a, b);
    expect((await call("GET", "/duels/record", {})).status).toBe(401);
    expect(await record(c)).toHaveLength(0);
    expect((await call("GET", `/duels/record/${a.u.handle}`, c.h)).status).toBe(404);
  });
});

describe("what waits for you", () => {
  it("lists a duel the caller has not typed, and not one they have", async () => {
    const { a, b } = await pair();
    const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    const wb = await (await call("GET", "/duels/waiting", b.h)).json<any>();
    expect(wb.duels).toHaveLength(1);
    expect(wb.duels[0]).toMatchObject({ id: d.id, with: a.u.handle, words: 25 });
    expect(wb.duels[0].rematch).toBe(undefined);
    const wa = await (await call("GET", "/duels/waiting", a.h)).json<any>();
    expect(wa.duels.map((x: any) => x.id)).toEqual([d.id]);
    await typeIt(a, d);
    expect((await (await call("GET", "/duels/waiting", a.h)).json<any>()).duels).toHaveLength(0);
    expect((await (await call("GET", "/duels/waiting", b.h)).json<any>()).duels).toHaveLength(1);
    await typeIt(b, d, slow, 5);
    expect((await (await call("GET", "/duels/waiting", b.h)).json<any>()).duels).toHaveLength(0);
    /* A rematch says so; a best of three says its round. */
    const re = await (await call("POST", `/duels/${d.id}/rematch`, b.h, {})).json<any>();
    const w = (await (await call("GET", "/duels/waiting", a.h)).json<any>()).duels;
    expect(w[0]).toMatchObject({ id: re.id, rematch: true });
    const best = await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3 })).status;
    expect([200, 409]).toContain(best);
    expect((await call("GET", "/duels/waiting", {})).status).toBe(401);
  });
});

/* Replays from the record (release 583, migration 0103): each result names
   the duel it came from, and the duel's two runs play back together for
   the two of them only, never when either turned off Let others replay my
   races. */
describe("replays from the record", () => {
  it("the migration adds the duel's columns and the friends' logs table", async () => {
    const cols = (await env.DB.prepare(`PRAGMA table_info(duel_results)`).all<any>()).results!.map((c) => c.name);
    expect(cols).toEqual(expect.arrayContaining(["src", "ref"]));
    const logs = (await env.DB.prepare(`PRAGMA table_info(duel_run_logs)`).all<any>()).results!.map((c) => c.name);
    expect(logs).toEqual(["duel_id", "user_id", "log"]);
  });

  it("a friends' duel is kept with its id, and both runs replay for the two", async () => {
    const { a, b } = await pair();
    const d = await friendsDuel(a, b);
    const row = await env.DB.prepare(`SELECT src, ref FROM duel_results`).first<any>();
    expect(row).toEqual({ src: "friend", ref: d.id });
    const detail = await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>();
    expect(detail.results[0]).toMatchObject({ src: "friend", ref: d.id });
    const kept = await env.DB.prepare(`SELECT COUNT(*) AS n FROM duel_run_logs WHERE duel_id = ?`).bind(d.id).first<any>();
    expect(kept.n).toBe(2);
    const r = await call("GET", `/duels/${d.id}/replay`, a.h);
    expect(r.status).toBe(200);
    const rep = await r.json<any>();
    expect(rep).toMatchObject({ id: d.id, board: d.board, seed: d.seed, round: 1 });
    expect(rep.racers).toHaveLength(2);
    expect(rep.racers.every((x: any) => typeof x.log === "string" && x.log.length > 0 && x.shown)).toBe(true);
    expect(rep.racers.find((x: any) => x.you).handle).toBe(a.u.handle);
    expect(rep.racers[0].place).toBe(1);
    expect(rep.racers[0].wpm).toBeGreaterThanOrEqual(rep.racers[1].wpm);
    expect((await call("GET", `/duels/${d.id}/replay`, b.h)).status).toBe(200);
    const c = await signIn();
    expect((await call("GET", `/duels/${d.id}/replay`, c.h)).status).toBe(404);
  });

  it("no replay while one has not typed, nor when either turned replays off", async () => {
    const { a, b } = await pair();
    const half = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    await typeIt(a, half);
    expect((await call("GET", `/duels/${half.id}/replay`, a.h)).status).toBe(404);
    const d = await friendsDuel(a, b);
    await call("PUT", "/live/replay-switch", b.h, { on: false });
    expect((await call("GET", `/duels/${d.id}/replay`, a.h)).status).toBe(404);
    expect((await call("GET", `/duels/${d.id}/replay`, b.h)).status).toBe(404);
    /* The row still names the duel, so it still opens it. */
    expect((await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>()).results[0].ref).toBe(d.id);
    await call("PUT", "/live/replay-switch", b.h, { on: true });
    expect((await call("GET", `/duels/${d.id}/replay`, a.h)).status).toBe(200);
  });

  it("an open duel is kept with its code, and the maker and the challenger replay it", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    await call("POST", `/duels/open/${d.code}/run`, a.h, { log: logFor(d) });
    await call("POST", `/duels/open/${d.code}/run`, b.h, { log: logFor(d, 3), count: true });
    expect((await (await call("GET", `/duels/record/${a.u.handle}`, b.h)).json<any>()).results[0]).toMatchObject({ src: "open", ref: d.code });
    const mine = await call("GET", `/duels/open/${d.code}/replay?with=${b.u.handle}`, a.h);
    expect(mine.status).toBe(200);
    const rep = await mine.json<any>();
    expect(rep.racers.map((x: any) => x.handle).sort()).toEqual([a.u.handle, b.u.handle].sort());
    expect(rep.racers.find((x: any) => x.you).handle).toBe(a.u.handle);
    expect((await call("GET", `/duels/open/${d.code}/replay`, b.h)).status).toBe(200);
    /* The maker must name a challenger who counted a run; anyone else gets nothing. */
    expect((await call("GET", `/duels/open/${d.code}/replay`, a.h)).status).toBe(404);
    expect((await call("GET", `/duels/open/${d.code}/replay?with=${c.u.handle}`, a.h)).status).toBe(404);
    expect((await call("GET", `/duels/open/${d.code}/replay`, c.h)).status).toBe(404);
    /* An ended duel still replays. */
    await env.DB.prepare(`UPDATE open_duels SET ends_at = ? WHERE code = ?`).bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await call("GET", `/duels/open/${d.code}/replay`, b.h)).status).toBe(200);
    await call("PUT", "/live/replay-switch", a.h, { on: false });
    expect((await call("GET", `/duels/open/${d.code}/replay`, b.h)).status).toBe(404);
  });

  it("a result kept without a duel has none, and a bad one is not kept", async () => {
    const a = await signIn(), b = await signIn();
    const at = new Date().toISOString();
    await recordResult(env as any, { a: a.u.id, b: b.u.id, aWpm: 80, bWpm: 70, winner: "a", kind: "duel", at });
    await recordResult(env as any, { a: a.u.id, b: b.u.id, aWpm: 80, bWpm: 70, winner: "a", kind: "duel", at, src: "live", ref: "not a code!" });
    await recordResult(env as any, { a: a.u.id, b: b.u.id, aWpm: 80, bWpm: 70, winner: "a", kind: "duel", at, src: "live", ref: "ABCD2345" });
    const res = (await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>()).results;
    expect(res).toHaveLength(3);
    expect(res[0]).toMatchObject({ src: "live", ref: "ABCD2345" });
    expect(res[1].src).toBeUndefined();
    expect(res[2].ref).toBeUndefined();
  });
});
