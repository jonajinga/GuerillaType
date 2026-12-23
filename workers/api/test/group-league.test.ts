import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { recordGroupLeagueRun, sweepGroupLeague } from "../src/social/group-league.js";
import { weekOf } from "../src/social/groups.js";
import { MAX_RUN_CHARS, MIN_MEMBERS, rankGroups, scoreOf } from "../../../src/assets/js/social/group-league.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { call, clearAll, honestSubmission, signIn } from "./social-helpers.js";

/* Group against group (release 67; plans/social.md, section 6, 67, and
   plans/boards.md, "Release 67, group against group"). The plan's gate:
   only groups that are on are placed (every group starts on since 23
   November 2026), and scores are fair to group
   size. Also: a group needs 5 members (67.1 A), the divisor is every
   member (67.2 A), one league (67.3 A), the name may be drawn again
   only until the group first enters (67.4 A), and the league shows no
   member and no size. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const DAY = 86_400_000;

/* A group of `n` people, its maker first, the rest joined straight in
   the database (an invitation needs friends, which is tested on its
   own in social.test.ts). */
async function group(n: number): Promise<{ id: string; name: string; maker: Who; members: Who[] }> {
  const maker = await signIn();
  const made = await (await call("POST", "/groups", maker.h)).json<{ id: string; name: string }>();
  const members = [maker];
  for (let i = 1; i < n; i++) {
    const w = await signIn();
    await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`)
      .bind(made.id, w.u.id, new Date().toISOString()).run();
    members.push(w);
  }
  return { ...made, maker, members };
}
const turn = (w: Who, id: string, on: boolean) => call("PUT", `/groups/${id}/league`, w.h, { on });
const league = async (w: Who) => (await call("GET", "/groups/league", w.h)).json<any>();
const typed = async (w: Who, week = weekOf()) => (await env.DB.prepare(
  `SELECT chars, runs FROM group_league_typing WHERE user_id = ? AND week = ?`,
).bind(w.u.id, week).first<{ chars: number; runs: number }>()) ?? null;

describe("the rules", () => {
  it("a score is the characters over every member, whole, and only from 5 members", () => {
    expect(MIN_MEMBERS).toBe(5);
    expect(scoreOf(5000, 5)).toBe(1000);
    expect(scoreOf(5000, 8)).toBe(625);
    expect(scoreOf(5000, 4)).toBe(null);
    expect(scoreOf(1001, 6)).toBe(167);
  });
  it("ranks highest first, equal scores share a place, and keeps nothing of size or characters", () => {
    const r = rankGroups([
      { id: "a", name: "Amber Fox", chars: 5000, size: 5 },
      { id: "b", name: "Blue Owl", chars: 8000, size: 8 },
      { id: "c", name: "Calm Elk", chars: 9000, size: 6 },
      { id: "d", name: "Dark Yak", chars: 9000, size: 4 },
    ]);
    expect(r.map((g) => [g.id, g.score, g.place])).toEqual([["c", 1500, 1], ["a", 1000, 2], ["b", 1000, 2]]);
    for (const g of r) expect(Object.keys(g).sort()).toEqual(["id", "name", "place", "score"]);
  });
});

describe("turning it on", () => {
  it("is on from the start, and only the maker can turn it off and on", async () => {
    const g = await group(5);
    // On from the start (the owner, 23 November 2026): placed once it has 5 members.
    expect((await league(g.maker)).groups).toEqual([{ name: g.name, score: 0, place: 1, yours: true }]);
    expect((await league(g.maker)).made).toEqual([{ id: g.id, name: g.name, on: true, named: true, enough: true, place: 1 }]);
    const other = await turn(g.members[1]!, g.id, false);
    expect(other.status).toBe(403);
    expect((await other.json<any>()).error).toBe("not_owner");
    const off = await (await turn(g.maker, g.id, false)).json<any>();
    expect(off.groups).toEqual([]);
    expect(off.made[0]).toMatchObject({ on: false, named: true, enough: true, place: null });
    const on = await turn(g.maker, g.id, true);
    expect(on.status).toBe(200);
    const v = await on.json<any>();
    expect(v.groups).toEqual([{ name: g.name, score: 0, place: 1, yours: true }]);
    expect(v.made[0]).toMatchObject({ on: true, named: true, enough: true, place: 1 });
  });

  it("places no group of fewer than 5 members (67.1 A), on or off", async () => {
    const g = await group(4);
    expect((await league(g.maker)).made[0]).toMatchObject({ on: true, named: false, enough: false, place: null });
    expect((await turn(g.maker, g.id, false)).status).toBe(200);
    expect((await league(g.maker)).made[0]).toMatchObject({ on: false, named: false, enough: false });
    const r = await turn(g.maker, g.id, true);
    expect(r.status).toBe(200);
    const v = await r.json<any>();
    expect(v.groups).toEqual([]);
    expect(v.made[0]).toMatchObject({ on: true, named: false, enough: false, place: null });
  });

  it("places every group that is on, in one league for every group (67.3 A)", async () => {
    const a = await group(5), b = await group(6), off = await group(7);
    await turn(off.maker, off.id, false);
    const outsider = await signIn();
    const v = await league(outsider);
    expect(v.groups.map((g: any) => g.name).sort()).toEqual([a.name, b.name].sort());
    expect(v.groups.every((g: any) => !g.yours)).toBe(true);
    expect(v.made).toEqual([]);
    expect((await league(off.maker)).made[0]).toMatchObject({ on: false, place: null });
  });

  it("a group that falls under 5 members stays on but is not placed", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    await call("DELETE", `/groups/${g.id}`, g.members[4]!.h);
    const v = await league(g.maker);
    expect(v.groups).toEqual([]);
    expect(v.made[0]).toMatchObject({ on: true, enough: false, place: null });
  });

  it("Groups says whether each group is in the league", async () => {
    const g = await group(5);
    let list = await (await call("GET", "/groups", g.members[2]!.h)).json<any>();
    expect(list.groups[0].league).toBe(true);
    await turn(g.maker, g.id, false);
    list = await (await call("GET", "/groups", g.members[2]!.h)).json<any>();
    expect(list.groups[0].league).toBe(false);
  });
});

describe("the score", () => {
  it("counts a ranked run by the replay's own characters, only for someone in a group in the league", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    const loner = await signIn();
    for (const w of [g.members[1]!, loner]) {
      const s = await honestSubmission(w.u.id, "words-50");
      const r = await (await call("POST", "/lb/submit", w.h, s.body)).json<any>();
      expect(r.accepted).toBe(true);
      if (w === loner) continue;
      const want = verifyRun({ target: rankedText("words-50", s.t.seed), log: s.log, board: "words-50" }).correctChars;
      expect(await typed(w)).toEqual({ chars: want, runs: 1 });
    }
    expect(await typed(loner)).toBe(null);
  });

  it("never counts a refused run", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    const w = g.members[1]!;
    const s = await honestSubmission(w.u.id, "words-50");
    const r = await (await call("POST", "/lb/submit", w.h, { ...s.body, claimed: { ...s.body.claimed, wpm: s.body.claimed.wpm + 40 } })).json<any>();
    expect(r.accepted).toBe(false);
    expect(await typed(w)).toBe(null);
  });

  it("refuses a run past the most a person types, and anything that is not a count", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    const w = g.members[1]!;
    await recordGroupLeagueRun(env, w.u.id, MAX_RUN_CHARS + 1);
    await recordGroupLeagueRun(env, w.u.id, Number.NaN);
    await recordGroupLeagueRun(env, w.u.id, -5);
    expect(await typed(w)).toBe(null);
    await recordGroupLeagueRun(env, w.u.id, 300);
    await recordGroupLeagueRun(env, w.u.id, 200);
    expect(await typed(w)).toEqual({ chars: 500, runs: 2 });
  });

  it("is fair to group size: every member is the divisor (67.2 A)", async () => {
    const small = await group(5), big = await group(8), quiet = await group(8);
    for (const g of [small, big, quiet]) await turn(g.maker, g.id, true);
    /* 1,000 characters for each member of small and big; in quiet, only
       five members type, the same 1,000 each. */
    for (const w of small.members) await recordGroupLeagueRun(env, w.u.id, 1000);
    for (const w of big.members) await recordGroupLeagueRun(env, w.u.id, 1000);
    for (const w of quiet.members.slice(0, 5)) await recordGroupLeagueRun(env, w.u.id, 1000);
    const v = await league(await signIn());
    const by = new Map(v.groups.map((g: any) => [g.name, g]));
    if (new Set([small.name, big.name, quiet.name]).size === 3) {
      expect(by.get(small.name)).toMatchObject({ score: 1000, place: 1 });
      expect(by.get(big.name)).toMatchObject({ score: 1000, place: 1 });
      expect(by.get(quiet.name)).toMatchObject({ score: 625, place: 3 });
    }
    expect(v.groups.map((g: any) => g.score).sort((a: number, b: number) => b - a)).toEqual([1000, 1000, 625]);
  });

  it("a member's typing counts for each of their groups in the league, and leaves with them", async () => {
    const a = await group(5), b = await group(5);
    const both = a.members[1]!;
    await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`)
      .bind(b.id, both.u.id, new Date().toISOString()).run();
    await turn(a.maker, a.id, true);
    await turn(b.maker, b.id, true);
    await recordGroupLeagueRun(env, both.u.id, 1200);
    /* a: 1,200 over 5; b: 1,200 over 6. */
    expect((await league(both)).groups.map((g: any) => [g.score, g.place, !!g.yours])).toEqual([[240, 1, true], [200, 2, true]]);
    /* Leaving a takes the typing out of a's score, and a, now 4, is not
       placed; b keeps it. */
    await call("DELETE", `/groups/${a.id}`, both.h);
    expect((await league(both)).groups.map((g: any) => [g.score, g.place, !!g.yours])).toEqual([[200, 1, true]]);
  });

  it("shows no member, no handle and no size", async () => {
    const g = await group(6);
    await turn(g.maker, g.id, true);
    for (const w of g.members) await recordGroupLeagueRun(env, w.u.id, 777);
    const res = await call("GET", "/groups/league", (await signIn()).h);
    const text = await res.text();
    const v = JSON.parse(text);
    expect(Object.keys(v).sort()).toEqual(["groups", "made", "min", "resetsAt", "version", "week"]);
    expect(Object.keys(v.groups[0]).sort()).toEqual(["name", "place", "score"]);
    for (const w of g.members) {
      expect(text).not.toContain(w.u.handle);
      expect(text).not.toContain(w.u.id);
    }
    expect(text).not.toContain(g.id);
    expect(text).not.toMatch(/size|members|chars|runs/);
  });

  it("needs a session", async () => {
    expect((await call("GET", "/groups/league")).status).toBe(401);
  });
});

describe("the name (67.4 A)", () => {
  it("the maker may draw a new name until the group first enters", async () => {
    const g = await group(4);
    expect((await call("POST", `/groups/${g.id}/name`, g.members[1]!.h)).status).toBe(403);
    const r = await call("POST", `/groups/${g.id}/name`, g.maker.h);
    expect(r.status).toBe(200);
    const name = (await r.json<any>()).made[0].name;
    expect(name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    const row = await env.DB.prepare(`SELECT name FROM friend_groups WHERE id = ?`).bind(g.id).first<{ name: string }>();
    expect(row!.name).toBe(name);
    // Turned off and on while too small to enter: the name is not final yet.
    await turn(g.maker, g.id, false);
    await turn(g.maker, g.id, true);
    expect((await call("POST", `/groups/${g.id}/name`, g.maker.h)).status).toBe(200);
    const drawn = (await league(g.maker)).made[0].name;
    // A fifth member: the group enters by itself, and the name is final, even turned off.
    const fifth = await signIn();
    await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`)
      .bind(g.id, fifth.u.id, new Date().toISOString()).run();
    expect((await call("POST", `/groups/${g.id}/name`, g.maker.h)).status).toBe(409);
    await turn(g.maker, g.id, false);
    const late = await call("POST", `/groups/${g.id}/name`, g.maker.h);
    expect(late.status).toBe(409);
    expect((await late.json<any>()).error).toBe("named");
    expect((await league(g.maker)).made[0]).toMatchObject({ name: drawn, on: false, named: true });
  });
});

describe("turning it off and the sweep", () => {
  it("off deletes the week's typing of members in no other group in the league", async () => {
    const a = await group(5), b = await group(5);
    const both = a.members[2]!, only = a.members[3]!;
    await env.DB.prepare(`INSERT INTO group_members (group_id, user_id, joined, at) VALUES (?, ?, 1, ?)`)
      .bind(b.id, both.u.id, new Date().toISOString()).run();
    await turn(a.maker, a.id, true);
    await turn(b.maker, b.id, true);
    await recordGroupLeagueRun(env, both.u.id, 400);
    await recordGroupLeagueRun(env, only.u.id, 400);
    const v = await (await turn(a.maker, a.id, false)).json<any>();
    expect(v.made[0]).toMatchObject({ on: false, place: null });
    expect(v.groups.map((g: any) => g.name)).toEqual([b.name]);
    expect(await typed(only)).toBe(null);
    expect(await typed(both)).toEqual({ chars: 400, runs: 1 });
    await recordGroupLeagueRun(env, only.u.id, 400);
    expect(await typed(only)).toBe(null);
  });

  it("the sweep deletes a week once it has ended, and anyone in no group in the league", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    const w = g.members[1]!, gone = g.members[2]!;
    const last = weekOf(Date.now() - 7 * DAY);
    await env.DB.prepare(`INSERT INTO group_league_typing (user_id, week, chars, runs) VALUES (?, ?, 900, 3)`).bind(w.u.id, last).run();
    await recordGroupLeagueRun(env, w.u.id, 100);
    await recordGroupLeagueRun(env, gone.u.id, 100);
    await env.DB.prepare(`DELETE FROM group_members WHERE group_id = ? AND user_id = ?`).bind(g.id, gone.u.id).run();
    await sweepGroupLeague(env);
    expect(await typed(w, last)).toBe(null);
    expect(await typed(w)).toEqual({ chars: 100, runs: 1 });
    expect(await typed(gone)).toBe(null);
  });

  it("closing the group deletes its place in the league", async () => {
    const g = await group(5);
    await turn(g.maker, g.id, true);
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(g.id).run();
    await call("DELETE", `/groups/${g.id}`, g.maker.h);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM group_league`).first<{ n: number }>();
    expect(n!.n).toBe(0);
  });
});
