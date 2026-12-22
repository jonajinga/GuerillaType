/* The duel of the day (release 418; src/social/daily-duel.ts, migration
   0089). Each rule has a test:

   - the opponent is chosen from today's counted entries of the English
     daily board, in the band 1.03 to 1.08 times the person's average,
     else the nearest faster, else the nearest of any;
   - never the person, a blocked one, or one who turned off Let others
     duel my daily run; rows that already name them stay as they are;
   - the same opponent on a second ask; none, and nothing written, with
     nobody to race;
   - a run is replayed against the day's text and refused when forged,
     once a day, and is no leaderboard entry;
   - the totals for the record, and their deletion with Keep my duel
     record;
   - the sweep deletes rows 30 days old. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, pack, putEntry, signIn, typeRun } from "./social-helpers.js";
import { dailySeed, periodFor, rankedText } from "../../../src/assets/js/engine/ranked.js";
import { encodeLog } from "../../../src/assets/js/share/codec.js";
import { orderEntries, sweepDailyDuels } from "../src/social/daily-duel.js";

type Who = Awaited<ReturnType<typeof signIn>>;
const day = () => periodFor("daily", Date.now())!;
const TEXT = () => rankedText("daily", dailySeed(day()));

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM daily_duels").run();
  await env.DB.prepare("DELETE FROM daily_duel_totals").run();
  await clearAll();
});

/* A counted entry on today's daily board, with a kept log. */
async function entryAt(wpm: number, opts: { seed?: number } = {}) {
  const who = await signIn();
  const key = `u/${who.u.id}/lb/daily/${day()}.bin`;
  const log = typeRun(TEXT(), "daily", { seed: opts.seed ?? 7 });
  await env.SYNC.put(key, encodeLog(log, { quantum: 1 }));
  await putEntry(who.u.id, "daily", day(), wpm, new Date().toISOString(), key);
  return who;
}
const ask = async (who: Who, wpm = 60) => (await call("GET", `/duels/daily?wpm=${wpm}`, who.h)).json<any>();
const record = async (who: Who) => (await call("GET", "/duels/record", who.h)).json<any>();
const fast = (r: () => number) => 40 + Math.floor(r() * 80);
const slow = (r: () => number) => 180 + Math.floor(r() * 240);
const mine = (gap: (r: () => number) => number, seed = 3) => pack(typeRun(TEXT(), "daily", { seed, gap, errRate: 0 }));

describe("the duel of the day is rated (P5)", () => {
  it("rates a typed run of the Daily as Races and duels, once for that text", async () => {
    await entryAt(62.5);
    const me = await signIn();
    await ask(me, 60);
    const r = await call("POST", "/duels/daily/run", me.h, { log: mine(fast) });
    expect(r.status).toBe(200);
    const rows = (await env.DB.prepare("SELECT kind, board FROM rating_runs WHERE user_id = ?").bind(me.u.id).all<any>()).results ?? [];
    expect(rows).toEqual([{ kind: "races", board: "daily" }]);
  });
});

describe("choosing an opponent", () => {
  it("takes the entry nearest 1.05 times the average inside the band", async () => {
    const [a, b, c, d, e] = [await entryAt(40), await entryAt(62.5), await entryAt(64), await entryAt(70), await entryAt(90)];
    void a; void c; void d; void e;
    const me = await signIn();
    const out = await ask(me, 60);
    expect(out.opponent.handle).toBe(b.u.handle);
    expect(out).toMatchObject({ day: day(), board: "daily", seed: dailySeed(day()), typed: false });
    expect(out.opponent.wpm).toBe(62.5);
    expect(Date.parse(out.endsAt)).toBeGreaterThan(Date.now());
  });

  it("with none in the band, the nearest faster one", async () => {
    await entryAt(40); await entryAt(50);
    const nearer = await entryAt(70);
    await entryAt(90);
    expect((await ask(await signIn(), 60)).opponent.handle).toBe(nearer.u.handle);
  });

  it("with none faster, the nearest of any", async () => {
    await entryAt(30);
    const nearest = await entryAt(50);
    await entryAt(40);
    expect((await ask(await signIn(), 60)).opponent.handle).toBe(nearest.u.handle);
  });

  it("with no average at all, the median entry", async () => {
    await entryAt(30); const mid = await entryAt(55); await entryAt(110);
    const out = await (await call("GET", "/duels/daily", (await signIn()).h)).json<any>();
    expect(out.opponent.handle).toBe(mid.u.handle);
  });

  it("orders the band, then the faster, then the rest", () => {
    const e = (id: string, wpm: number) => ({ user_id: id, wpm, acc: 98, at: "2026-12-11T00:00:00.000Z", proof_key: id });
    const order = orderEntries([e("a", 40), e("b", 63), e("c", 80), e("d", 61.9)], 60).map((x) => x.user_id);
    expect(order).toEqual(["b", "d", "c", "a"]);
  });

  it("never the person, someone blocked either way, or someone who turned the switch off", async () => {
    const me = await signIn();
    const key = `u/${me.u.id}/own.bin`;
    await env.SYNC.put(key, encodeLog(typeRun(TEXT(), "daily"), { quantum: 1 }));
    await putEntry(me.u.id, "daily", day(), 63, new Date().toISOString(), key);
    const blockedByMe = await entryAt(63), blocksMe = await entryAt(63), off = await entryAt(63), ok = await entryAt(90);
    await call("POST", `/blocks/${blockedByMe.u.handle}`, me.h);
    await call("POST", `/blocks/${me.u.handle}`, blocksMe.h);
    expect((await call("PUT", "/duels/daily/sharing", off.h, { on: false })).status).toBe(200);
    expect((await call("GET", "/duels/daily/sharing", off.h)).status).toBe(200);
    expect((await (await call("GET", "/duels/daily/sharing", off.h)).json<any>()).on).toBe(false);
    expect((await (await call("GET", "/duels/daily/sharing", me.h)).json<any>()).on).toBe(true);
    expect((await ask(me, 60)).opponent.handle).toBe(ok.u.handle);
  });

  it("is the same opponent on a second ask, even when a nearer entry has come in", async () => {
    const first = await entryAt(70);
    const me = await signIn();
    expect((await ask(me, 60)).opponent.handle).toBe(first.u.handle);
    await entryAt(63);
    expect((await ask(me, 60)).opponent.handle).toBe(first.u.handle);
    expect((await ask(me, 90)).opponent.handle).toBe(first.u.handle);
  });

  it("a row that names someone stays when they turn the switch off", async () => {
    const opp = await entryAt(70);
    const me = await signIn();
    await ask(me, 60);
    await call("PUT", "/duels/daily/sharing", opp.h, { on: false });
    expect((await ask(me, 60)).opponent.handle).toBe(opp.u.handle);
  });

  it("answers none, and writes nothing, when nobody has an entry", async () => {
    const me = await signIn();
    const out = await ask(me);
    expect(out).toMatchObject({ none: true, day: day() });
    expect(typeof out.endsAt).toBe("string");
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duels").first<any>()).n).toBe(0);
    /* An entry with no kept log is not one to race. */
    const nolog = await signIn();
    await putEntry(nolog.u.id, "daily", day(), 70, new Date().toISOString(), null);
    expect((await ask(me)).none).toBe(true);
    /* Nor is one on another board, another day, or yesterday's. */
    const other = await signIn();
    await env.SYNC.put(`u/${other.u.id}/x.bin`, new Uint8Array([1]));
    await putEntry(other.u.id, "daily-pl", day(), 70, new Date().toISOString(), `u/${other.u.id}/x.bin`);
    await putEntry(other.u.id, "daily", "2026-01-02", 70, new Date().toISOString(), `u/${other.u.id}/x.bin`);
    expect((await ask(me)).none).toBe(true);
  });

  it("peeks without choosing", async () => {
    await entryAt(70);
    const me = await signIn();
    const p = await (await call("GET", "/duels/daily?peek=1", me.h)).json<any>();
    expect(p).toMatchObject({ day: day(), typed: false, chosen: false });
    expect(p.none).toBeUndefined();
    expect(p.won).toBeUndefined();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duels").first<any>()).n).toBe(0);
  });

  it("peeks at nobody to race, and still writes nothing", async () => {
    const me = await signIn();
    const p = await (await call("GET", "/duels/daily?peek=1", me.h)).json<any>();
    expect(p).toMatchObject({ day: day(), typed: false, chosen: false, none: true });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duels").first<any>()).n).toBe(0);
  });

  it("is for the signed in", async () => {
    expect((await call("GET", "/duels/daily")).status).toBe(401);
    expect((await call("GET", "/duels/daily/ghost")).status).toBe(401);
  });
});

describe("the second cursor", () => {
  it("gives the opponent's kept log for your row, and 404 without one", async () => {
    const opp = await entryAt(70);
    const me = await signIn();
    expect((await call("GET", "/duels/daily/ghost", me.h)).status).toBe(404);
    await ask(me, 60);
    const g = await (await call("GET", "/duels/daily/ghost", me.h)).json<any>();
    expect(typeof g.log).toBe("string");
    expect(g.wpm).toBe(70);
    const proof = await (await call("GET", `/lb/daily/proof/${opp.u.handle}?period=${day()}`, {})).json<any>();
    expect(g.log).toBe(proof.log);
  });

  it("chooses again when the opponent's entry has gone before it is typed", async () => {
    const opp = await entryAt(70);
    const other = await entryAt(100);
    const me = await signIn();
    expect((await ask(me, 60)).opponent.handle).toBe(opp.u.handle);
    await env.DB.prepare("DELETE FROM lb_entries WHERE user_id = ?").bind(opp.u.id).run();
    expect((await ask(me, 60)).opponent.handle).toBe(other.u.handle);
    expect((await call("GET", "/duels/daily/ghost", me.h)).status).toBe(200);
  });
});

describe("typing it", () => {
  it("replays the run, says who won, and leaves no entry", async () => {
    const opp = await entryAt(70);
    const me = await signIn();
    await ask(me, 60);
    const r = await call("POST", "/duels/daily/run", me.h, { log: mine(fast) });
    expect(r.status).toBe(200);
    const d = await r.json<any>();
    expect(d.typed).toBe(true);
    expect(d.me.won).toBe(true);
    expect(d.me.wpm).toBeGreaterThan(70);
    expect(d.opponent).toMatchObject({ handle: opp.u.handle, wpm: 70 });
    expect(d.opponent.acc).toBeGreaterThan(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_tickets WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    /* Asking again answers the result as it stands. */
    const again = await ask(me, 60);
    expect(again).toMatchObject({ typed: true, me: { won: true } });
    expect(again.opponent.handle).toBe(opp.u.handle);
    /* A peek says how it ended, and names nobody. */
    const p = await (await call("GET", "/duels/daily?peek=1", me.h)).json<any>();
    expect(p).toMatchObject({ typed: true, chosen: true, won: true, tie: false });
    expect(p.opponent).toBeUndefined();
  });

  it("is lost to a faster opponent, and a tie, at the same speed, is not a win", async () => {
    await entryAt(400);
    const me = await signIn();
    await ask(me, 60);
    const d = await (await call("POST", "/duels/daily/run", me.h, { log: mine(slow) })).json<any>();
    expect(d.me.won).toBe(false);
    expect(await (await call("GET", "/duels/daily?peek=1", me.h)).json<any>()).toMatchObject({ typed: true, won: false, tie: false });
    expect(d.me.tie).toBe(false);
    /* A tie: the opponent's own speed is set to the run's. */
    const tie = await signIn();
    const probe = await signIn();
    const typed = pack(typeRun(TEXT(), "daily", { seed: 9, gap: fast, errRate: 0 }));
    const entry = await entryAt(70);
    void entry;
    await env.DB.prepare("DELETE FROM lb_entries WHERE user_id != ?").bind(entry.u.id).run();
    await ask(probe, 60);
    const first = await (await call("POST", "/duels/daily/run", probe.h, { log: typed })).json<any>();
    await env.DB.prepare("UPDATE lb_entries SET wpm = ? WHERE user_id = ?").bind(first.me.wpm, entry.u.id).run();
    await ask(tie, 60);
    const t = await (await call("POST", "/duels/daily/run", tie.h, { log: typed })).json<any>();
    expect(t.me.won).toBe(false);
    expect(t.me.tie).toBe(true);
    expect(t.me.outcome).toBe("tie");
    /* A hundredth faster is a win now; one judged before outcomes were kept
       stays the tie it was, within half a wpm. */
    await env.DB.prepare("UPDATE lb_entries SET wpm = ? WHERE user_id = ?").bind(first.me.wpm - 0.01, entry.u.id).run();
    const hair = await signIn();
    await ask(hair, 60);
    expect((await (await call("POST", "/duels/daily/run", hair.h, { log: typed })).json<any>()).me).toMatchObject({ won: true, tie: false, outcome: "mine" });
    await env.DB.prepare("UPDATE daily_duels SET outcome = NULL, won = 0 WHERE user_id = ?").bind(hair.u.id).run();
    expect(await (await call("GET", "/duels/daily?peek=1", hair.h)).json<any>()).toMatchObject({ won: false, tie: true });
  });

  it("refuses a forged run, and one that is no log", async () => {
    await entryAt(70);
    const me = await signIn();
    await ask(me, 60);
    expect((await call("POST", "/duels/daily/run", me.h, { log: mine(() => 5) })).status).toBe(422);
    expect((await call("POST", "/duels/daily/run", me.h, { log: "not a log" })).status).toBe(400);
    expect((await call("POST", "/duels/daily/run", me.h, {})).status).toBe(400);
    expect((await env.DB.prepare("SELECT wpm FROM daily_duels WHERE user_id = ?").bind(me.u.id).first<any>()).wpm).toBeNull();
    /* A run that is honest still goes in afterwards. */
    expect((await call("POST", "/duels/daily/run", me.h, { log: mine(fast) })).status).toBe(200);
  });

  it("is once a day, and needs a duel to have been asked for", async () => {
    await entryAt(70);
    const me = await signIn();
    expect((await call("POST", "/duels/daily/run", me.h, { log: mine(fast) })).status).toBe(404);
    await ask(me, 60);
    expect((await call("POST", "/duels/daily/run", me.h, { log: mine(fast) })).status).toBe(200);
    expect((await call("POST", "/duels/daily/run", me.h, { log: mine(fast, 5) })).status).toBe(409);
  });
});

describe("the record", () => {
  it("adds daily duels, won of typed, only once typed", async () => {
    await entryAt(70);
    const me = await signIn();
    expect((await record(me)).daily).toBeUndefined();
    await ask(me, 60);
    expect((await record(me)).daily).toBeUndefined();
    await call("POST", "/duels/daily/run", me.h, { log: mine(fast) });
    expect((await record(me)).daily).toEqual({ typed: 1, won: 1 });
    /* The opponent's record has nothing of it: they did not choose it. */
    const [row] = (await env.DB.prepare("SELECT user_id FROM daily_duel_totals").all<any>()).results;
    expect(row.user_id).toBe(me.u.id);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duel_record").first<any>()).n).toBe(0);
  });

  it("keeps none while Keep my duel record is off, and turning it off deletes the row", async () => {
    await entryAt(70);
    const me = await signIn();
    await ask(me, 60);
    await call("POST", "/duels/daily/run", me.h, { log: mine(fast) });
    expect((await record(me)).daily).toEqual({ typed: 1, won: 1 });
    await call("PUT", "/duels/recording", me.h, { on: false });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duel_totals WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    expect((await record(me)).daily).toBeUndefined();
    /* Typing another day's, with it off, keeps nothing. */
    await env.DB.prepare("UPDATE daily_duels SET day = '2026-01-02', wpm = NULL, acc = NULL, won = NULL WHERE user_id = ?").bind(me.u.id).run();
    await ask(me, 60);
    await call("POST", "/duels/daily/run", me.h, { log: mine(fast, 4) });
    expect((await record(me)).daily).toBeUndefined();
    await call("PUT", "/duels/recording", me.h, { on: true });
    expect((await record(me)).daily).toBeUndefined();
  });

  it("goes with the account", async () => {
    const opp = await entryAt(70);
    const me = await signIn();
    await ask(me, 60);
    await call("POST", "/duels/daily/run", me.h, { log: mine(fast) });
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(opp.u.id).run();
    const kept = await env.DB.prepare("SELECT opp_id, wpm FROM daily_duels WHERE user_id = ?").bind(me.u.id).first<any>();
    expect(kept.opp_id).toBeNull();
    expect(kept.wpm).not.toBeNull();
    const d = await ask(me, 60);
    expect(d.typed).toBe(true);
    expect(d.opponent).toBeNull();
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(me.u.id).run();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duels").first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM daily_duel_totals").first<any>()).n).toBe(0);
  });
});

describe("the sweep", () => {
  it("deletes rows 30 days old and keeps the rest", async () => {
    await entryAt(70);
    const old = await signIn(), fresh = await signIn();
    await ask(old, 60); await ask(fresh, 60);
    await env.DB.prepare("UPDATE daily_duels SET at = ? WHERE user_id = ?").bind(new Date(Date.now() - 31 * 86_400_000).toISOString(), old.u.id).run();
    const n = await sweepDailyDuels(env as any, new Date(Date.now() - 30 * 86_400_000).toISOString(), 500);
    expect(n).toBe(1);
    const left = (await env.DB.prepare("SELECT user_id FROM daily_duels").all<any>()).results.map((r) => r.user_id);
    expect(left).toEqual([fresh.u.id]);
  });
});
