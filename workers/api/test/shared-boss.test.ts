import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { recordBossDamage } from "../src/social/shared-boss.js";
import { weekOf } from "../src/social/groups.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import {
  BOSS_LIST, HEALTH_PER_MEMBER, RUN_CAP, firstWeek, weekOf as siteWeekOf,
} from "../../../src/assets/js/social/shared-boss.js";
import { call, clearAll, honestSubmission, pack, signIn, typeRun } from "./social-helpers.js";

/* A shared boss (release 69; plans/social.md, section 6, and
   plans/boards.md, "Release 69, a shared boss"): the maker starts one of
   Boss Battle's bosses, its health is set by the group's size, damage
   comes from counted runs only (runs this Worker replayed), capped at
   each run, members see the group's total and their own part and no
   ranking, a win leaves a mark, and the boss resets weekly. */

beforeEach(clearAll);

const DAY = 86_400_000;
const WEEK = 7 * DAY;
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
/* A group made by `maker`, with each of `others` invited and joined. */
async function groupOf(maker: Who, ...others: Who[]) {
  const g = await (await call("POST", "/groups", maker.h)).json<any>();
  for (const o of others) {
    await friends(maker, o);
    await call("POST", `/groups/${g.id}/invite`, maker.h, { to: o.u.handle });
    await call("POST", `/groups/${g.id}/join`, o.h);
  }
  return g as { id: string; name: string };
}
const start = (a: Who, groupId: string, boss = "typo") => call("POST", `/groups/${groupId}/boss`, a.h, { boss });
const view = async (a: Who, groupId: string) => (await call("GET", `/groups/${groupId}/boss`, a.h)).json<any>();
/* The boss out this week already, as it is once its first Monday comes. */
const outNow = (groupId: string) =>
  env.DB.prepare("UPDATE group_bosses SET from_week = ? WHERE group_id = ?").bind(weekOf(), groupId).run();
const hits = async (w: Who, n: number, correct = RUN_CAP, ms = Date.now()) => {
  for (let i = 0; i < n; i++) await recordBossDamage(env, w.u.id, correct, ms);
};

describe("the rules", () => {
  it("are the board's: Boss Battle's five, a health per member, a cap on each run", () => {
    expect(BOSS_LIST.map((b) => b.id)).toEqual(["typo", "slow-key", "stuck-shift", "backspace", "deadline"]);
    expect(HEALTH_PER_MEMBER).toBe(2000);
    expect(RUN_CAP).toBe(500);
    expect(siteWeekOf(Date.parse("2026-11-18T12:00:00Z"))).toBe(weekOf(Date.parse("2026-11-18T12:00:00Z")));
    expect(firstWeek(Date.parse("2026-11-18T12:00:00Z"))).toBe("2026-11-16");   // a Wednesday: this week
    expect(firstWeek(Date.parse("2026-11-23T05:00:00Z"))).toBe("2026-11-23");   // a Monday: today
    expect(firstWeek(Date.parse("2026-11-22T23:59:00Z"))).toBe("2026-11-16");   // a Sunday night: this week still
    expect(firstWeek(Date.parse("2026-11-18T12:00:00Z"), true)).toBe("2026-11-23");   // one beaten this week: Monday
  });
});

describe("starting a boss", () => {
  it("is the maker's, needs two people, a boss from the list, and one at a time", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a);
    expect((await (await start(a, g.id)).json<any>()).error).toBe("alone");
    await friends(a, b);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    expect((await start(b, g.id)).status).toBe(403);
    expect((await (await start(a, g.id, "dragon")).json<any>()).error).toBe("bad_boss");
    const r = await start(a, g.id, "deadline");
    expect(r.status).toBe(200);
    const v = await r.json<any>();
    expect(v.boss).toMatchObject({ id: "deadline", from: firstWeek(), health: 2 * HEALTH_PER_MEMBER, damage: 0, mine: 0, won: false });
    expect(v.boss.active).toBe(firstWeek() === weekOf());
    expect(v.group).toMatchObject({ id: g.id, name: g.name, mine: true, size: 2 });
    expect((await (await start(a, g.id, "typo")).json<any>()).error).toBe("open");
  });

  it("waits for Monday in a week the camp has beaten one", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id, "typo");
    await hits(a, 8);
    expect((await view(a, g.id)).boss.won).toBe(true);
    await call("DELETE", `/groups/${g.id}/boss`, a.h);
    expect((await view(a, g.id)).firstWeek).toBe(firstWeek(Date.now(), true));
    const v = await (await start(a, g.id, "deadline")).json<any>();
    expect(v.boss).toMatchObject({ id: "deadline", active: false, won: false, from: firstWeek(Date.now(), true) });
  });

  it("sends nobody anything", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    const box = await (await call("GET", "/inbox", b.h)).json<any>();
    expect(box.notices).toEqual([]);
    const spent = await env.DB.prepare("SELECT n FROM send_budget WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(spent?.n).toBe(1);   // the invitation only
  });
});

describe("who sees it", () => {
  it("is a member only; each sees the group's total and their own part, never another's", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), x = await signIn();
    const g = await groupOf(a, b, c);
    await start(a, g.id);
    await outNow(g.id);
    await hits(a, 2);
    await hits(b, 1, 120);
    const va = await view(a, g.id), vb = await view(b, g.id), vc = await view(c, g.id);
    expect(va.boss).toMatchObject({ active: true, health: 3 * HEALTH_PER_MEMBER, damage: 1120, mine: 1000 });
    expect(vb.boss).toMatchObject({ damage: 1120, mine: 120 });
    expect(vc.boss).toMatchObject({ damage: 1120, mine: 0 });
    for (const v of [va, vb, vc]) {
      const text = JSON.stringify(v);
      expect(text).not.toContain(a.u.handle);
      expect(text).not.toContain(b.u.handle);
      expect(text).not.toContain(c.u.handle);
    }
    expect((await call("GET", `/groups/${g.id}/boss`, x.h)).status).toBe(404);
    expect((await call("GET", `/groups/${g.id}/boss`)).status).toBe(401);
  });
});

describe("damage", () => {
  it("comes from a ranked run the Worker replayed: its correct characters, at most 500", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await outNow(g.id);
    const s = await honestSubmission(a.u.id, "words-10");
    const r = await (await call("POST", "/lb/submit", a.h, s.body)).json<any>();
    expect(r.accepted).toBe(true);
    const correct = verifyRun({ target: rankedText("words-10", s.t.seed), log: s.log, board: "words-10" }).correctChars;
    expect(correct).toBeGreaterThan(0);
    expect((await view(a, g.id)).boss.mine).toBe(Math.min(RUN_CAP, correct));
    await recordBossDamage(env, b.u.id, 9000);
    expect((await view(b, g.id)).boss.mine).toBe(RUN_CAP);
  });

  it("comes from a group race's run too", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await outNow(g.id);
    const race = await (await call("POST", `/groups/${g.id}/race`, a.h)).json<any>();
    const log = typeRun(rankedText(race.board, race.seed), race.board, { seed: 3 });
    expect((await call("POST", `/group-races/${race.id}/run`, b.h, { log: pack(log) })).status).toBe(200);
    const correct = verifyRun({ target: rankedText(race.board, race.seed), log, board: race.board }).correctChars;
    expect((await view(b, g.id)).boss.mine).toBe(Math.min(RUN_CAP, correct));
  });

  it("does nothing before the boss's first Monday, nor to a group the typist is not in", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await env.DB.prepare("UPDATE group_bosses SET from_week = ? WHERE group_id = ?").bind(weekOf(Date.now() + WEEK), g.id).run();
    await hits(a, 3);
    await outNow(g.id);
    await hits(c, 3);
    expect((await view(a, g.id)).boss).toMatchObject({ damage: 0, mine: 0 });
    const parts = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts").first<{ n: number }>();
    expect(parts?.n).toBe(0);
  });
});

describe("a win", () => {
  it("comes when the total reaches the health, leaves a mark, and stops the damage", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id, "slow-key");
    await outNow(g.id);
    await hits(a, 5);
    await hits(b, 2);
    let v = await view(a, g.id);
    expect(v.boss).toMatchObject({ damage: 3500, won: false });
    expect(v.wins).toBe(0);
    await hits(b, 1);
    v = await view(b, g.id);
    expect(v.boss).toMatchObject({ health: 4000, damage: 4000, won: true });
    expect(v.wins).toBe(1);
    await hits(a, 2);
    expect((await view(a, g.id)).boss.damage).toBe(4000);
    const list = await (await call("GET", "/groups", a.h)).json<any>();
    expect(list.groups[0]).toMatchObject({ boss: { id: "slow-key", active: true, won: true }, bossWins: 1 });
    const mark = await env.DB.prepare("SELECT boss, week FROM group_boss_wins WHERE group_id = ?").bind(g.id).first<any>();
    expect(mark).toEqual({ boss: "slow-key", week: weekOf() });
  });

  it("is set by the size now: a member who leaves takes their part and their share of the health", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    await start(a, g.id);
    await outNow(g.id);
    await hits(a, 4);
    await hits(c, 1);
    expect((await view(a, g.id)).boss).toMatchObject({ health: 6000, damage: 2500 });
    await call("DELETE", `/groups/${g.id}`, c.h);
    expect((await view(a, g.id)).boss).toMatchObject({ health: 4000, damage: 2000, won: false });
    const left = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts WHERE user_id = ?").bind(c.u.id).first<{ n: number }>();
    expect(left?.n).toBe(0);
  });
});

describe("each week", () => {
  it("starts fresh: last week's damage counts for nothing, and the sweep deletes it", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await env.DB.prepare("UPDATE group_bosses SET from_week = ? WHERE group_id = ?").bind(weekOf(Date.now() - 2 * WEEK), g.id).run();
    await hits(a, 3, RUN_CAP, Date.now() - WEEK);
    expect((await view(a, g.id)).boss).toMatchObject({ damage: 0, mine: 0, won: false, health: 4000 });
    await runSweep(env);
    const old = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts").first<{ n: number }>();
    expect(old?.n).toBe(0);
    await hits(a, 1);
    expect((await view(a, g.id)).boss.damage).toBe(RUN_CAP);
  });

  it("keeps last week's mark, and a loss leaves none", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await env.DB.prepare("UPDATE group_bosses SET from_week = ? WHERE group_id = ?").bind(weekOf(Date.now() - 2 * WEEK), g.id).run();
    await hits(a, 8, RUN_CAP, Date.now() - WEEK);         // last week: it fell
    await hits(a, 1, RUN_CAP, Date.now() - 2 * WEEK);     // the week before: it stood
    await runSweep(env);
    const v = await view(a, g.id);
    expect(v.wins).toBe(1);
    expect(v.boss).toMatchObject({ won: false, damage: 0 });
  });
});

describe("stopping and leaving", () => {
  it("stop is the maker's; it ends the boss now and deletes its damage, and the marks stay", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await outNow(g.id);
    await hits(a, 8);
    expect((await call("DELETE", `/groups/${g.id}/boss`, b.h)).status).toBe(403);
    const v = await (await call("DELETE", `/groups/${g.id}/boss`, a.h)).json<any>();
    expect(v.boss).toBeNull();
    expect(v.wins).toBe(1);
    const parts = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts").first<{ n: number }>();
    expect(parts?.n).toBe(0);
    expect((await start(a, g.id, "backspace")).status).toBe(200);
  });

  it("closing the group deletes the boss, its damage and its marks", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await outNow(g.id);
    await hits(b, 8);
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(g.id).run();
    await call("DELETE", `/groups/${g.id}`, a.h);
    for (const t of ["group_bosses", "group_boss_parts", "group_boss_wins"]) {
      const r = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>();
      expect(r?.n).toBe(0);
    }
  });

  it("removing a member, or a block between a member and the maker, deletes that member's part", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    await start(a, g.id);
    await outNow(g.id);
    await hits(b, 1);
    await hits(c, 1);
    await call("DELETE", `/groups/${g.id}/members/${b.u.handle}`, a.h);
    await call("POST", `/blocks/${a.u.handle}`, c.h);
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts").first<{ n: number }>();
    expect(r?.n).toBe(0);
  });

  it("deleting a member's account deletes their part", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await start(a, g.id);
    await outNow(g.id);
    await hits(b, 1);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(b.u.id).run();
    const r = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_boss_parts").first<{ n: number }>();
    expect(r?.n).toBe(0);
  });
});
