import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DUEL_BOARD } from "../src/social/duels.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";

/* A group race (release 41e; plans/boards.md, "Release 41e, a group
   race"): the maker starts it, each member types the Worker's text
   once within a day, the runs are replayed as a duel's, speeds stay
   hidden from a member until they have typed it or the race has ended,
   and each member gets one notice that follows the race. */

beforeEach(clearAll);

const DAY = 86_400_000;
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();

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
const start = (a: Who, groupId: string) => call("POST", `/groups/${groupId}/race`, a.h);
const typeIt = (a: Who, race: any, seed = 1) =>
  call("POST", `/group-races/${race.id}/run`, a.h, { log: pack(typeRun(rankedText(race.board, race.seed), race.board, { seed })) });
const raceOf = async (a: Who, id: string) => (await call("GET", `/group-races/${id}`, a.h)).json<any>();

describe("starting a group race", () => {
  it("is the maker's, needs two people and one race at a time, and costs one send", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a);
    expect((await (await start(a, g.id)).json<any>()).error).toBe("alone");
    await friends(a, b);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    expect((await start(a, g.id)).status).toBe(409);       // invited is not joined
    await call("POST", `/groups/${g.id}/join`, b.h);
    expect((await start(b, g.id)).status).toBe(403);       // only the maker
    const r = await start(a, g.id);
    expect(r.status).toBe(200);
    const race = await r.json<any>();
    expect(race).toMatchObject({ board: DUEL_BOARD, group: { id: g.id, name: g.name }, open: true, typed: false, ended: false });
    expect(Date.parse(race.endsAt) - Date.parse(race.startedAt)).toBe(DAY);
    expect(rankedText(race.board, race.seed).split(" ")).toHaveLength(25);
    expect((await (await start(a, g.id)).json<any>()).error).toBe("open");
    const spent = await env.DB.prepare("SELECT n FROM send_budget WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(spent?.n).toBe(2);   // the invitation and the one race; a refused start costs nothing
  });

  it("is refused once the day's sends are spent", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await env.DB.prepare("UPDATE send_budget SET n = ? WHERE user_id = ?").bind(DAILY_SENDS, a.u.id).run();
    expect((await start(a, g.id)).status).toBe(429);
  });

  it("leaves one notice in each other member's inbox, with Type it while open", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const race = await (await start(a, g.id)).json<any>();
    for (const who of [b, c]) {
      const box = await inbox(who);
      expect(box.notices).toHaveLength(1);
      expect(box.notices[0]).toMatchObject({ kind: "group_race", from: a.u.handle, race: race.id, data: { name: g.name }, open: true, typed: false, ended: false, seen: false });
    }
    expect((await inbox(a)).notices).toEqual([]);
    const count = await (await call("GET", "/inbox/count", b.h)).json<any>();
    expect(count).toEqual({ unseen: 1, groups: 1 });
  });

  it("names its maker in the notice even when the two are not friends", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    await call("DELETE", `/friends/${a.u.handle}`, c.h);
    await start(a, g.id);
    expect((await inbox(c)).notices[0]).toMatchObject({ kind: "group_race", from: a.u.handle });
  });
});

describe("typing a group race", () => {
  it("is for members only, once each, replayed, and refused when stopped short or late", async () => {
    const a = await signIn(), b = await signIn(), outsider = await signIn();
    const g = await groupOf(a, b);
    const race = await (await start(a, g.id)).json<any>();
    expect((await call("GET", `/group-races/${race.id}`, outsider.h)).status).toBe(404);
    expect((await typeIt(outsider, race)).status).toBe(404);

    const text = rankedText(race.board, race.seed);
    const half = typeRun(text.slice(0, 30), race.board, { seed: 1 });
    const stopped = await call("POST", `/group-races/${race.id}/run`, b.h, { log: pack(half) });
    expect(stopped.status).toBe(422);
    expect((await call("POST", `/group-races/${race.id}/run`, b.h, { log: "not a log" })).status).toBe(400);

    const ra = await typeIt(a, race, 1);
    expect(ra.status).toBe(200);
    const va = await ra.json<any>();
    expect(va).toMatchObject({ typed: true, open: false, place: 1, of: 1 });
    expect(va.mine.wpm).toBeGreaterThan(0);
    expect((await typeIt(a, race, 2)).status).toBe(409);

    await env.DB.prepare("UPDATE group_races SET ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    expect((await typeIt(b, race, 3)).status).toBe(410);
  });

  it("hides the others' speeds until you have typed it, and shows all once it ends", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const race = await (await start(a, g.id)).json<any>();
    await typeIt(a, race, 1);

    const before = await raceOf(b, race.id);
    const aRow = before.members.find((m: any) => m.handle === a.u.handle);
    expect(aRow).toMatchObject({ typed: true, wpm: null });
    expect(JSON.stringify(before)).not.toContain(String((await raceOf(a, race.id)).mine.wpm));

    const vb = await (await typeIt(b, race, 2)).json<any>();
    expect(vb.members.filter((m: any) => m.wpm != null)).toHaveLength(2);
    expect(vb.of).toBe(2);
    const speeds = vb.members.filter((m: any) => m.wpm != null).map((m: any) => m.wpm);
    expect(speeds).toEqual([...speeds].sort((x: number, y: number) => y - x));   // fastest first
    expect(vb.members.at(-1)).toMatchObject({ handle: c.u.handle, typed: false, wpm: null });

    // c has not typed it: speeds hidden; once the day is over, shown.
    expect((await raceOf(c, race.id)).members.every((m: any) => m.wpm == null)).toBe(true);
    await env.DB.prepare("UPDATE group_races SET ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    const after = await raceOf(c, race.id);
    expect(after).toMatchObject({ ended: true, open: false, typed: false });
    expect(after.members.filter((m: any) => m.wpm != null)).toHaveLength(2);
  });

  it("may be typed by someone who joined while it was open", async () => {
    const a = await signIn(), b = await signIn(), late = await signIn();
    const g = await groupOf(a, b);
    const race = await (await start(a, g.id)).json<any>();
    await friends(a, late);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: late.u.handle });
    expect((await call("GET", `/group-races/${race.id}`, late.h)).status).toBe(404);   // invited only
    await call("POST", `/groups/${g.id}/join`, late.h);
    expect((await typeIt(late, race)).status).toBe(200);
  });

  it("leaves out anyone the viewer has blocked, or who has blocked them", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const race = await (await start(a, g.id)).json<any>();
    await call("POST", `/blocks/${c.u.handle}`, b.h);
    const seen = await raceOf(b, race.id);
    expect(seen.members.map((m: any) => m.handle).sort()).toEqual([a.u.handle, b.u.handle].sort());
  });
});

describe("the notice and the race page", () => {
  it("follows the race: typed with your place, then ended, and goes when you leave", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const race = await (await start(a, g.id)).json<any>();
    await typeIt(a, race, 1);
    await typeIt(b, race, 2);
    let n = (await inbox(b)).notices[0];
    expect(n).toMatchObject({ kind: "group_race", open: false, typed: true, ended: false, of: 2, seen: true });
    expect([1, 2]).toContain(n.place);

    await env.DB.prepare("UPDATE group_races SET ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    n = (await inbox(c)).notices[0];
    expect(n).toMatchObject({ kind: "group_race", open: false, typed: false, ended: true });
    expect((await inbox(c)).notices).toHaveLength(1);   // no second notice when it ends

    await call("DELETE", `/groups/${g.id}`, c.h);       // c leaves
    expect((await inbox(c)).notices).toEqual([]);
    expect((await call("GET", `/group-races/${race.id}`, c.h)).status).toBe(404);
  });

  it("lists each of your groups with its latest race, and drops a member's run when they leave", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const empty = await (await call("GET", "/groups/races", b.h)).json<any>();
    expect(empty.races).toEqual([{ group: { id: g.id, name: g.name, mine: false, size: 2 }, race: null }]);
    const race = await (await start(a, g.id)).json<any>();
    await typeIt(b, race);
    const mine = await (await call("GET", "/groups/races", a.h)).json<any>();
    expect(mine.races[0]).toMatchObject({ group: { mine: true, size: 2 }, race: { id: race.id, open: true, of: 1 } });

    await call("DELETE", `/groups/${g.id}`, b.h);
    const runs = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_race_runs").first<{ n: number }>();
    expect(runs?.n).toBe(0);
    expect((await call("GET", "/inbox/count", b.h)).status).toBe(200);
    expect((await (await call("GET", "/inbox/count", b.h)).json<any>()).groups).toBe(0);
  });

  it("goes with its group when the group is closed", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const race = await (await start(a, g.id)).json<any>();
    await typeIt(a, race);
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(g.id).run();
    await call("DELETE", `/groups/${g.id}`, a.h);
    for (const t of ["group_races", "group_race_runs"]) {
      expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n).toBe(0);
    }
    expect((await inbox(b)).notices).toEqual([]);
  });

  it("is kept after 30 days, with its runs (the owner, December 16, 2026)", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const race = await (await start(a, g.id)).json<any>();
    await typeIt(a, race);
    const old = new Date(Date.now() - 31 * DAY).toISOString();
    await env.DB.prepare("UPDATE group_races SET created_at = ?, ends_at = ?").bind(old, old).run();
    await runSweep(env);
    for (const t of ["group_races", "group_race_runs"]) {
      expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n).toBe(1);
    }
  });
});
