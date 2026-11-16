import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { recordTeamRun, sweepTeams } from "../src/social/teams.js";
import { periodOf, rankedText, shiftPeriod } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { MIN_TYPISTS, TEAM_IDS, pickForMe, rankTeams, scoreOf } from "../../../src/assets/js/social/teams.js";
import { call, clearAll, honestSubmission, pack, signIn, typeRun } from "./social-helpers.js";

/* Teams by bandana color (release 65; plans/social.md, section 6, and
   plans/boards.md, "Release 65, teams by bandana color"): four teams; a
   person picks one or the site picks; a week's score is the characters
   typed correctly in runs the server replayed, divided by the members
   who typed, shown only once enough typed; no member list and no count
   of anyone; one change a season, and leaving and joining again is that
   change. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const week = () => periodOf("week", Date.now()) as string;
const getTeams = async (w: Who) => (await call("GET", "/teams", w.h)).json<any>();
const join = (w: Who, team: string) => call("PUT", "/teams/me", w.h, { team });
const leave = (w: Who) => call("DELETE", "/teams/me", w.h);
const typing = async (w: Who) => (await env.DB.prepare("SELECT week, team, chars, runs FROM team_typing WHERE user_id = ?").bind(w.u.id).all<any>()).results;

/* `chars` typed by `w` this week, as an accepted run would count them. */
const typed = (w: Who, chars: number, ms = Date.now()) => recordTeamRun(env, w.u.id, chars, ms);

/* A season gone by: as if every change on record was made last year. */
const anotherSeason = () => env.DB.prepare("UPDATE team_members SET season = '2000-Q1', changed = CASE WHEN changed IS NULL THEN NULL ELSE '2000-Q1' END").run();

describe("the rules", () => {
  it("four teams, each a bandana color", () => {
    expect(TEAM_IDS).toEqual(["red", "gold", "green", "blue"]);
  });

  it("a score is the characters over the members who typed, only once enough typed", () => {
    expect(scoreOf(1800, 3)).toBe(600);
    expect(scoreOf(1800, MIN_TYPISTS - 1)).toBeNull();
    const t = rankTeams([
      { team: "red", chars: 1800, typists: 3 },
      { team: "gold", chars: 6000, typists: 2 },
      { team: "blue", chars: 2400, typists: 4 },
      { team: "green", chars: 1800, typists: 3 },
    ]);
    // Equal scores share a place, in the teams' own order; gold had too few.
    expect(t).toEqual([
      { id: "red", score: 600, place: 1 },
      { id: "green", score: 600, place: 1 },
      { id: "blue", score: 600, place: 1 },
      { id: "gold", score: null, place: null },
    ]);
    expect(rankTeams([{ team: "red", chars: 900, typists: 3 }, { team: "blue", chars: 1200, typists: 3 }, { team: "gold", chars: 900, typists: 3 }])
      .map((x) => `${x.id} ${x.place}`)).toEqual(["blue 1", "red 2", "gold 2", "green null"]);
  });

  it("Choose for me picks among the teams with the fewest members", () => {
    expect(pickForMe({ red: 3, gold: 3, green: 3, blue: 2 }, () => 0.99)).toBe("blue");
    expect(pickForMe({ red: 1, gold: 1, green: 2, blue: 2 }, () => 0.99)).toBe("gold");
    expect(pickForMe({}, () => 0)).toBe("red");
  });
});

describe("joining", () => {
  it("needs a session, and a team the site has", async () => {
    const a = await signIn();
    expect((await call("GET", "/teams", {})).status).toBe(401);
    expect((await join(a, "purple")).status).toBe(400);
    expect((await join(a, "")).status).toBe(400);
  });

  it("starts on no team, and every team is listed with no score", async () => {
    const a = await signIn();
    const v = await getTeams(a);
    expect(v.mine).toEqual({ team: null, picked: false, changeOpen: true });
    expect(v.teams.map((t: any) => t.id).sort()).toEqual([...TEAM_IDS].sort());
    expect(v.teams.every((t: any) => t.score === null && t.place === null)).toBe(true);
    expect(v.min).toBe(MIN_TYPISTS);
    expect(v.last).toEqual([]);
  });

  it("a color you pick, then one change a season", async () => {
    const a = await signIn();
    const r = await (await join(a, "red")).json<any>();
    expect(r.mine).toEqual({ team: "red", picked: false, changeOpen: true });
    // Your own team again changes nothing.
    expect((await (await join(a, "red")).json<any>()).mine.changeOpen).toBe(true);
    const moved = await (await join(a, "blue")).json<any>();
    expect(moved.mine).toEqual({ team: "blue", picked: false, changeOpen: false });
    const again = await join(a, "gold");
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("changed_already");
    expect((await getTeams(a)).mine.team).toBe("blue");
    // The next season opens the change again.
    await anotherSeason();
    expect((await getTeams(a)).mine.changeOpen).toBe(true);
    expect((await (await join(a, "gold")).json<any>()).mine).toEqual({ team: "gold", picked: false, changeOpen: false });
  });

  it("Choose for me: the site picks a team with the fewest members, and only for someone on none", async () => {
    const [a, b, c, d] = [await signIn(), await signIn(), await signIn(), await signIn()];
    await join(a, "red");
    await join(b, "gold");
    await join(c, "green");
    const r = await (await join(d, "any")).json<any>();
    expect(r.mine).toEqual({ team: "blue", picked: true, changeOpen: true });
    expect((await join(d, "any")).status).toBe(400);
  });

  it("leaving deletes your typing, and joining again is the season's change", async () => {
    const a = await signIn();
    await join(a, "red");
    await typed(a, 500);
    expect(await typing(a)).toHaveLength(1);
    const left = await (await leave(a)).json<any>();
    expect(left.mine).toEqual({ team: null, picked: false, changeOpen: true });
    expect(await typing(a)).toHaveLength(0);
    // Leaving twice is the same as once.
    expect((await leave(a)).status).toBe(200);
    expect((await (await join(a, "green")).json<any>()).mine).toEqual({ team: "green", picked: false, changeOpen: false });
    await leave(a);
    expect((await getTeams(a)).mine).toEqual({ team: null, picked: false, changeOpen: false });
    expect((await join(a, "green")).status).toBe(409);
    expect((await join(a, "any")).status).toBe(409);
  });
});

describe("counting", () => {
  it("counts only for someone on a team, under the team they are on", async () => {
    const a = await signIn();
    await typed(a, 400);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM team_typing").first("n")).toBe(0);
    await join(a, "red");
    await typed(a, 400);
    await typed(a, 100);
    expect(await typing(a)).toEqual([{ week: week(), team: "red", chars: 500, runs: 2 }]);
    await join(a, "gold");
    await typed(a, 50);
    const rows = (await typing(a)).sort((x: any, y: any) => x.team.localeCompare(y.team));
    expect(rows).toEqual([{ week: week(), team: "gold", chars: 50, runs: 1 }, { week: week(), team: "red", chars: 500, runs: 2 }]);
    // Nothing a person could not have typed in one run.
    await typed(a, 0);
    await typed(a, 1_000_000);
    expect((await typing(a)).find((r: any) => r.team === "gold").runs).toBe(1);
  });

  it("a ranked run the server accepted counts its characters typed correctly, by the server's own replay", async () => {
    const a = await signIn();
    await join(a, "green");
    const s = await honestSubmission(a.u.id, "words-50");
    const r = await call("POST", "/lb/submit", a.h, s.body);
    expect(r.status).toBe(200);
    expect((await r.json<any>()).accepted).toBe(true);
    const v = verifyRun({ target: rankedText("words-50", s.t.seed), log: s.log, board: "words-50" });
    expect(await typing(a)).toEqual([{ week: week(), team: "green", chars: v.correctChars, runs: 1 }]);
  });

  it("a duel's run counts by the server's replay, as a counted run", async () => {
    const a = await signIn(), b = await signIn();
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    await call("PUT", "/inbox/prefs", b.h, { duels: true });
    const duel = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    await join(a, "blue");
    const log = typeRun(rankedText(duel.board, duel.seed), duel.board, { seed: 1 });
    expect((await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(log) })).status).toBe(200);
    const v = verifyRun({ target: rankedText(duel.board, duel.seed), log, board: duel.board });
    expect(await typing(a)).toEqual([{ week: week(), team: "blue", chars: v.correctChars, runs: 1 }]);
    // b is on no team: their run counts for nobody.
    expect((await call("POST", `/duels/${duel.id}/run`, b.h, { log: pack(typeRun(rankedText(duel.board, duel.seed), duel.board, { seed: 2 })) })).status).toBe(200);
    expect(await typing(b)).toHaveLength(0);
  });

  it("a ranked run the server refused counts nothing", async () => {
    const a = await signIn();
    await join(a, "green");
    const s = await honestSubmission(a.u.id, "words-50");
    const r = await call("POST", "/lb/submit", a.h, { ...s.body, claimed: { ...s.body.claimed, wpm: s.body.claimed.wpm + 40 } });
    expect((await r.json<any>()).accepted).toBe(false);
    expect(await typing(a)).toHaveLength(0);
  });
});

describe("the week's table", () => {
  it("shows each team's score once enough typed, and nothing about anyone", async () => {
    const people = [];
    for (let i = 0; i < 5; i++) people.push(await signIn());
    const [a, b, c, d, e] = people;
    for (const w of [a!, b!, c!]) await join(w, "red");
    for (const w of [d!, e!]) await join(w, "blue");
    await typed(a!, 300);
    await typed(b!, 600);
    await typed(c!, 900);
    await typed(d!, 5000);
    await typed(e!, 5000);
    const res = await call("GET", "/teams", a!.h);
    const text = await res.text();
    const v = JSON.parse(text);
    expect(v.teams[0]).toEqual({ id: "red", score: 600, place: 1 });
    expect(v.teams.find((t: any) => t.id === "blue")).toEqual({ id: "blue", score: null, place: null });
    expect(v.mine.team).toBe("red");
    // No member list, and no count of members or of typists.
    for (const w of people) {
      expect(text).not.toContain(w!.u.id);
      expect(text).not.toContain(w!.u.handle);
    }
    expect(text).not.toMatch(/typists|members|chars|runs|handle/);
    // Others see the same table, and only their own team.
    const other = await getTeams(d!);
    expect(other.teams).toEqual(v.teams);
    expect(other.mine.team).toBe("blue");
  });

  it("names last week's leaders", async () => {
    const people = [];
    for (let i = 0; i < 3; i++) people.push(await signIn());
    for (const w of people) await join(w, "gold");
    const last = Date.now() - 7 * 86_400_000;
    for (const w of people) await typed(w, 100, last);
    const v = await getTeams(people[0]!);
    expect(v.last).toEqual(["gold"]);
    expect(v.teams.every((t: any) => t.score === null)).toBe(true);
  });
});

describe("the sweep", () => {
  it("deletes a week once it is older than last week, and the rows of people who left in an earlier season", async () => {
    const a = await signIn(), b = await signIn();
    await join(a, "red");
    await join(b, "blue");
    const now = Date.now();
    await typed(a, 100, now);
    await typed(a, 100, now - 7 * 86_400_000);
    await typed(a, 100, now - 14 * 86_400_000);
    await leave(b);
    await sweepTeams(env, now);
    expect((await typing(a)).map((r: any) => r.week).sort()).toEqual([shiftPeriod(week(), -1), week()].sort());
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM team_members WHERE user_id = ?").bind(b.u.id).first("n")).toBe(1);
    await anotherSeason();
    await sweepTeams(env, now);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM team_members WHERE user_id = ?").bind(b.u.id).first("n")).toBe(0);
    // A person still on a team stays, whatever the season.
    expect(await env.DB.prepare("SELECT team FROM team_members WHERE user_id = ?").bind(a.u.id).first("team")).toBe("red");
  });

  it("deleting the account deletes its rows", async () => {
    const a = await signIn();
    await join(a, "red");
    await typed(a, 100);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM team_members").first("n")).toBe(0);
    expect(await env.DB.prepare("SELECT COUNT(*) AS n FROM team_typing").first("n")).toBe(0);
  });
});
