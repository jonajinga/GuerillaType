import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { recordSkill } from "../src/lb/time-skill.js";
import { rankLevel, ranksByHandle, keepRankStep, ensureKeptRanks } from "../src/social/ranks.js";
import { RANKS, rankOfLevel, KEPT_RUNS } from "../../../src/assets/js/engine/rank.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Ranks beside codenames (plans/guerrilla-theme.md, items 1 and 2):
   every answer that names a person carries `rankNo` beside the
   codename, from the skill this service measured (a Skill standing), or
   else the level a public profile publishes, or nothing. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const skillRun = (w: Who, raw: number, board = "time-60") =>
  recordSkill(env, w.u.id, board, "qwerty", { raw, acc: 100, consistency: 80, ms: 60_000, keys: 400 });
/* A track has no level before its third run, so the first two runs
   qualify for nothing: ten qualifying runs are twelve runs. */
const TEN = KEPT_RUNS + 2;
const levelOf = async (w: Who) =>
  (await env.DB.prepare("SELECT level FROM lb_skill WHERE user_id = ?").bind(w.u.id).first<{ level: number }>())?.level;
const publish = (w: Who, summary: unknown) =>
  env.DB.prepare("INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, 'p_abcd', ?, ?)")
    .bind(w.u.id, JSON.stringify(summary), new Date().toISOString()).run();

const keptOf = async (w: Who) =>
  env.DB.prepare("SELECT rank_no, held FROM kept_ranks WHERE user_id = ?").bind(w.u.id).first<{ rank_no: number; held: string }>();

describe("where a rank comes from", () => {
  it("prefers the measured level, then the published one, else none", () => {
    expect(rankLevel(9, 20)).toBe(9);
    expect(rankLevel(null, 20)).toBe(20);
    expect(rankLevel(null, null)).toBeNull();
    expect(rankLevel(0, 0)).toBeNull();
    expect(rankLevel(undefined, "x")).toBeNull();
  });

  it("reads the kept rank first, then a Skill standing, then a public profile's level", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    for (let i = 0; i < TEN; i++) await skillRun(a, 42);  // level 9, ten qualifying runs: Courier
    await publish(a, { skill: { level: 30, xp: 1, layout: "qwerty", input: "keyboard" } }); // not believed over the measure
    await publish(b, { skill: { level: 13, xp: 1, layout: "qwerty", input: "keyboard" } }); // Marksman
    await publish(c, { streakDays: 2 });                         // a page with no level
    const ranks = await ranksByHandle(env, [a.u.handle, b.u.handle, c.u.handle, d.u.handle, "Not-A-Handle!"]);
    expect(ranks.get(a.u.handle)).toBe(rankOfLevel(9)!.n);
    expect(ranks.get(b.u.handle)).toBe(6);
    expect(ranks.has(c.u.handle)).toBe(false);
    expect(ranks.has(d.u.handle)).toBe(false);
  });
});

describe("a Skill track's level keeps the level's grace", () => {
  it("holds within 2 wpm or 3% of the floor, then follows the speed down and up, and the rank stays", async () => {
    const a = await signIn();
    for (let i = 0; i < 3; i++) await skillRun(a, 41);
    expect(await levelOf(a)).toBe(9);                            // 41 wpm: level 9, Courier
    /* The mean falls to 39, under 40 but within 2 wpm: kept. */
    for (let i = 0; i < 3; i++) await skillRun(a, 37);
    expect(await levelOf(a)).toBe(9);
    /* Far under: the level, and so the rank, follow it down. */
    for (let i = 0; i < 20; i++) await skillRun(a, 30);
    expect(await levelOf(a)).toBe(7);                            // Scout
    const rankAfterSlump = (await keptOf(a))!.rank_no;
    for (let i = 0; i < 20; i++) await skillRun(a, 51);
    expect(await levelOf(a)).toBe(11);                           // Fighter
    /* A rank is kept: the level fell to 7 and rose to 11, and the rank
       never went down on the way. */
    expect((await keptOf(a))!.rank_no).toBeGreaterThanOrEqual(3);
    expect(rankAfterSlump).toBeLessThanOrEqual((await keptOf(a))!.rank_no);
  });
});

describe("answers carry rankNo beside each codename", () => {
  it("on the Skill board, and the board's level is the kept one", async () => {
    const a = await signIn(), b = await signIn();
    for (let i = 0; i < TEN; i++) await skillRun(a, 156);  // level 32, ten qualifying runs: Legend
    for (let i = 0; i < 3; i++) await skillRun(b, 12);           // level 3: Recruit
    const out = await (await call("GET", "/lb/skill", anonHeaders())).json<any>();
    const row = (w: Who) => out.entries.find((e: any) => e.handle === w.u.handle);
    expect(row(a).rankNo).toBe(12);
    expect(row(a).level).toBe(32);
    expect(row(b).rankNo).toBe(1);
  });

  it("a rank above Legend is earned by ten runs, and the board carries its number", async () => {
    const a = await signIn();
    for (let i = 0; i < TEN; i++) await skillRun(a, 171);  // level 35: Legend I, rank 13
    const out = await (await call("GET", "/lb/skill", anonHeaders())).json<any>();
    const row = out.entries.find((e: any) => e.handle === a.u.handle);
    expect(row.rankNo).toBe(13);
    expect((await keptOf(a))!.rank_no).toBe(13);
  });

  it("on a friends list, only for those with a known skill", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await publish(b, { skill: { level: 8, xp: 1, layout: "qwerty", input: "keyboard" } });
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${c.u.handle}`, a.h);
    const mine = await (await call("GET", "/friends", a.h)).json<any>();
    const f = (w: Who) => mine.following.find((x: any) => x.handle === w.u.handle);
    expect(f(b).rankNo).toBe(3);                                 // Scout
    expect("rankNo" in f(c)).toBe(false);                        // nothing known: the codename alone
  });

  it("sends only the rank's number, never the level or speed under it", async () => {
    const a = await signIn(), b = await signIn();
    await publish(b, { skill: { level: 17, xp: 1, layout: "qwerty", input: "keyboard" } });
    await call("POST", `/friends/${b.u.handle}`, a.h);
    const text = await (await call("GET", "/friends", a.h)).text();
    expect(text).toContain(`"rankNo":${RANKS.find((r) => r.name === "Platoon Leader")!.n}`);
    expect(text).not.toContain('"level"');
  });

  it("leaves an answer naming nobody as it was", async () => {
    const r = await call("GET", "/health");
    expect(await r.json()).toEqual({ ok: true });
  });
});

describe("a rank is earned and kept", () => {
  it("is earned by ten qualifying runs at its first level or above, not before", async () => {
    const a = await signIn();
    for (let i = 0; i < TEN - 1; i++) await skillRun(a, 42);         // level 9, nine qualifying runs
    expect((await keptOf(a))!.rank_no).toBe(1);                      // Recruit: nine are not ten
    expect((await ranksByHandle(env, [a.u.handle])).get(a.u.handle)).toBe(1);
    await skillRun(a, 42);
    const row = await keptOf(a);
    expect(row!.rank_no).toBe(4);                                    // Courier: levels 5, 7 and 9 each had ten
    expect(JSON.parse(row!.held)).toEqual({});
    expect((await ranksByHandle(env, [a.u.handle])).get(a.u.handle)).toBe(4);
  });

  it("counts toward the ranks above it, and a slower run never lowers any", async () => {
    const a = await signIn();
    for (let i = 0; i < 10; i++) await keepRankStep(env, a.u.id, 9);  // Courier
    expect((await keptOf(a))!.rank_no).toBe(4);
    for (let i = 0; i < 6; i++) await keepRankStep(env, a.u.id, 11);  // Fighter's first level
    expect(JSON.parse((await keptOf(a))!.held)).toEqual({ "5": 6 });
    for (let i = 0; i < 40; i++) await keepRankStep(env, a.u.id, 4);  // a slow stretch
    expect((await keptOf(a))!.rank_no).toBe(4);
    expect((await ranksByHandle(env, [a.u.handle])).get(a.u.handle)).toBe(4);
    for (let i = 0; i < 4; i++) await keepRankStep(env, a.u.id, 11);
    expect((await keptOf(a))!.rank_no).toBe(5);
  });

  it("takes an account's existing level as its rank on the first run, so nobody drops", async () => {
    const a = await signIn();
    await ensureKeptRanks(env);
    await env.DB.prepare("INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level) VALUES ('en','qwerty',?,1,62,5,?,13)")
      .bind(a.u.id, new Date().toISOString()).run();
    await keepRankStep(env, a.u.id, 5);                              // a slow run: it counts toward nothing
    expect((await keptOf(a))!.rank_no).toBe(6);                      // Marksman, from level 13
  });

  it("folds a device's rank in, the higher winning, and answers with the fold", async () => {
    const a = await signIn();
    const put = (body: unknown) => call("PUT", "/me/rank", a.h, body);
    let out = await (await put({ rankNo: 7, held: { "8": 4 } })).json<any>();
    expect(out).toEqual({ rankNo: 7, held: { "8": 4 } });
    /* A lower rank and different counts: the rank stays, the larger count stays. */
    out = await (await put({ rankNo: 3, held: { "8": 2, "9": 5 } })).json<any>();
    expect(out).toEqual({ rankNo: 7, held: { "8": 4, "9": 5 } });
    /* Counts of ten earn the rank. */
    out = await (await put({ rankNo: 7, held: { "8": 10 } })).json<any>();
    expect(out.rankNo).toBe(8);
    /* Nonsense folds to nothing and lowers nothing. */
    out = await (await put({ rankNo: "x", held: [1, 2] })).json<any>();
    expect(out.rankNo).toBe(8);
    expect((await ranksByHandle(env, [a.u.handle])).get(a.u.handle)).toBe(8);
  });

  it("needs a signed-in person", async () => {
    const r = await call("PUT", "/me/rank", anonHeaders(), { rankNo: 3 });
    expect(r.status).toBe(401);
  });

  it("is dropped with the account", async () => {
    const a = await signIn();
    await call("PUT", "/me/rank", a.h, { rankNo: 5 });
    expect(await keptOf(a)).not.toBeNull();
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect(await keptOf(a)).toBeNull();
  });
});

describe("migration 0081 keeps everyone's rank", () => {
  /* The statement the migration runs, as the test pool read it. */
  const migration = ((env as any).TEST_MIGRATIONS as { name: string; queries: string[] }[]).find((m) => m.name.startsWith("0081_"))!;
  const backfill = migration.queries.find((q) => q.includes("INSERT OR IGNORE"))!;

  /* The migration ran when Legend was the top rank (December 7, 2026 added
     Legend I to V), so it keeps nobody above Legend, number 12: the grades
     above it are earned by runs, as every rank is. */
  it("maps every level to engine/rank.js's rank, with Legend the top it knew", async () => {
    const a = await signIn();
    for (let level = 1; level <= 40; level++) {
      await env.DB.batch([
        env.DB.prepare("DELETE FROM kept_ranks WHERE user_id = ?").bind(a.u.id),
        env.DB.prepare("DELETE FROM lb_skill WHERE user_id = ?").bind(a.u.id),
        env.DB.prepare("INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level) VALUES ('en','qwerty',?,1,1,1,?,?)")
          .bind(a.u.id, new Date().toISOString(), level),
      ]);
      await env.DB.prepare(backfill).run();
      expect((await keptOf(a))!.rank_no, `level ${level}`).toBe(Math.min(12, rankOfLevel(level)!.n));
    }
  });

  it("keeps no peak on the server, so the best of a person's tracks stands in", async () => {
    const a = await signIn();
    const ins = (layout: string, level: number) => env.DB.prepare("INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level) VALUES ('en',?,?,1,1,1,?,?)")
      .bind(layout, a.u.id, new Date().toISOString(), level);
    await env.DB.batch([ins("qwerty", 5), ins("dvorak", 27)]);
    await env.DB.prepare(backfill).run();
    expect((await keptOf(a))!.rank_no).toBe(11);                     // Commander, from the higher track
  });

  it("gives a person the rank of their measured level, else their published one, and is safe to run twice", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    for (let i = 0; i < 3; i++) await skillRun(a, 42);               // measured: level 9, a run gives no row for Courier yet
    await env.DB.prepare("DELETE FROM kept_ranks").run();            // as before the migration
    await publish(b, { skill: { level: 17, xp: 1, layout: "qwerty", input: "keyboard" } });
    await env.DB.prepare(backfill).run();
    await env.DB.prepare(backfill).run();
    expect((await keptOf(a))!.rank_no).toBe(4);
    expect((await keptOf(b))!.rank_no).toBe(8);                      // Platoon Leader
    expect(await keptOf(c)).toBeNull();                              // no level, no row
    /* A row that rose since is not touched by a later run of the statement. */
    await env.DB.prepare("UPDATE kept_ranks SET rank_no = 9 WHERE user_id = ?").bind(a.u.id).run();
    await env.DB.prepare(backfill).run();
    expect((await keptOf(a))!.rank_no).toBe(9);
  });
});
