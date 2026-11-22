import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { recordSkill } from "../src/lb/time-skill.js";
import { rankLevel, ranksByHandle } from "../src/social/ranks.js";
import { RANKS, rankOfLevel } from "../../../src/assets/js/engine/rank.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Ranks beside codenames (plans/guerrilla-theme.md, items 1 and 2):
   every answer that names a person carries `rankNo` beside the
   codename, from the skill this service measured (a Skill standing), or
   else the level a public profile publishes, or nothing. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const skillRun = (w: Who, raw: number, board = "time-60") =>
  recordSkill(env, w.u.id, board, "qwerty", { raw, acc: 100, consistency: 80, ms: 60_000, keys: 400 });
const levelOf = async (w: Who) =>
  (await env.DB.prepare("SELECT level FROM lb_skill WHERE user_id = ?").bind(w.u.id).first<{ level: number }>())?.level;
const publish = (w: Who, summary: unknown) =>
  env.DB.prepare("INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, 'p_abcd', ?, ?)")
    .bind(w.u.id, JSON.stringify(summary), new Date().toISOString()).run();

describe("where a rank comes from", () => {
  it("prefers the measured level, then the published one, else none", () => {
    expect(rankLevel(9, 20)).toBe(9);
    expect(rankLevel(null, 20)).toBe(20);
    expect(rankLevel(null, null)).toBeNull();
    expect(rankLevel(0, 0)).toBeNull();
    expect(rankLevel(undefined, "x")).toBeNull();
  });

  it("reads a Skill standing first, a public profile's level second", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    for (let i = 0; i < 3; i++) await skillRun(a, 42);          // level 9: Courier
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
  it("holds within 2 wpm or 3% of the floor, then follows the speed down and up", async () => {
    const a = await signIn();
    for (let i = 0; i < 3; i++) await skillRun(a, 41);
    expect(await levelOf(a)).toBe(9);                            // 41 wpm: level 9, Courier
    /* The mean falls to 39, under 40 but within 2 wpm: kept. */
    for (let i = 0; i < 3; i++) await skillRun(a, 37);
    expect(await levelOf(a)).toBe(9);
    /* Far under: the level, and so the rank, follow it down. */
    for (let i = 0; i < 20; i++) await skillRun(a, 30);
    expect(await levelOf(a)).toBe(7);                            // Scout
    for (let i = 0; i < 20; i++) await skillRun(a, 51);
    expect(await levelOf(a)).toBe(11);                           // Fighter
  });
});

describe("answers carry rankNo beside each codename", () => {
  it("on the Skill board, and the board's level is the kept one", async () => {
    const a = await signIn(), b = await signIn();
    for (let i = 0; i < 3; i++) await skillRun(a, 156);          // level 32: Legend
    for (let i = 0; i < 3; i++) await skillRun(b, 12);           // level 3: Recruit
    const out = await (await call("GET", "/lb/skill", anonHeaders())).json<any>();
    const row = (w: Who) => out.entries.find((e: any) => e.handle === w.u.handle);
    expect(row(a).rankNo).toBe(12);
    expect(row(a).level).toBe(32);
    expect(row(b).rankNo).toBe(1);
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
