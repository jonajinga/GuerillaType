import { env } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { runSweep } from "../src/sweep.js";
import { weekOf } from "../src/social/groups.js";
import { closeFires } from "../src/social/camp-fire.js";
import { call, clearAll, signIn } from "./social-helpers.js";
import { CAMP_COLOR_IDS, defaultCampColor } from "../../../src/assets/js/social/camps.js";
import { BANDANAS } from "../../../lib/og/picture.js";

/* Camps (plans/guerrilla-theme.md, item 7; migration 0070): friend
   groups with a banner in a bandana color and quiet weekly totals. */

beforeEach(clearAll);

const DAY = 86_400_000;
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const camps = async (a: Who) => (await call("GET", "/groups", a.h)).json<any>();
const campOf = async (a: Who, b: Who) => {
  await friends(a, b);
  const { id } = await (await call("POST", "/groups", a.h)).json<any>();
  await call("POST", `/groups/${id}/invite`, a.h, { to: b.u.handle });
  await call("POST", `/groups/${id}/join`, b.h);
  return id as string;
};

describe("a camp's color", () => {
  it("is one of the free bandana colors, the site's pick until the maker chooses", async () => {
    const withColor = BANDANAS.filter((b) => b.color && !(b as any).tier).map((b) => b.id);
    expect([...CAMP_COLOR_IDS]).toEqual(withColor);
    const a = await signIn(), b = await signIn();
    const id = await campOf(a, b);
    expect((await camps(a)).groups[0].color).toBe(defaultCampColor(id));
    expect(CAMP_COLOR_IDS).toContain(defaultCampColor(id));

    // Only the maker chooses, and only a bandana color.
    expect((await call("PUT", `/groups/${id}/color`, b.h, { color: "teal" })).status).toBe(403);
    expect((await call("PUT", `/groups/${id}/color`, a.h, { color: "own" })).status).toBe(400);
    expect((await call("PUT", `/groups/${id}/color`, a.h, { color: "#ff0000" })).status).toBe(400);
    const set = await call("PUT", `/groups/${id}/color`, a.h, { color: "teal" });
    expect(set.status).toBe(200);
    expect(await set.json<any>()).toEqual({ ok: true, color: "teal" });
    expect((await camps(b)).groups[0].color).toBe("teal");

    // It goes with its camp.
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(id).run();
    await call("DELETE", `/groups/${id}`, a.h);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM camp_colors").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("says the camp is gone in the site's word", async () => {
    const a = await signIn();
    const r = await call("PUT", "/groups/nothere/color", a.h, { color: "red" });
    expect(r.status).toBe(404);
    expect((await r.json<any>()).message).toBe("That camp is gone.");
  });
});

describe("a camp's week", () => {
  it("adds up time, runs and the best run of the members who count, naming nobody", async () => {
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    await call("PUT", "/groups/time", a.h, { secs: 900, runs: 4, best: 61.27 });
    await call("PUT", "/groups/time", b.h, { secs: 1800, runs: 7, best: 84.5 });
    const seen = await camps(a);
    expect(seen.counting).toBe(true);
    expect(seen.week).toBe(weekOf());
    expect(seen.groups[0].totals).toEqual({ secs: 2700, runs: 11, best: 84.5 });
    // Members in codename order, never by time.
    const handles = seen.groups[0].members.map((m: any) => m.handle);
    expect(handles).toEqual([...handles].sort());

    // A browser from before camps sends time alone: it keeps no runs.
    const c = await signIn();
    await camps(c);
    expect((await call("PUT", "/groups/time", a.h, { secs: 1000 })).status).toBe(200);
    expect((await camps(a)).groups[0].totals.secs).toBe(2800);
    expect((await call("PUT", "/groups/time", a.h, { secs: 10, runs: -1 })).status).toBe(400);
    expect((await call("PUT", "/groups/time", a.h, { secs: 10, runs: 1, best: "fast" })).status).toBe(400);
  });

  it("leaves out a member who turns counting off, and keeps nothing of theirs", async () => {
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    await call("PUT", "/groups/time", a.h, { secs: 900, runs: 4, best: 61 });
    await call("PUT", "/groups/time", b.h, { secs: 1800, runs: 7, best: 84 });
    const off = await call("PUT", "/groups/counting", b.h, { on: false });
    expect(await off.json<any>()).toEqual({ ok: true, on: false });
    expect((await camps(b)).counting).toBe(false);
    const seen = await camps(a);
    expect(seen.groups[0].totals).toEqual({ secs: 900, runs: 4, best: 61 });
    expect(seen.groups[0].members.find((m: any) => m.handle === b.u.handle).secs).toBeNull();
    const kept = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM week_time WHERE user_id = ?1) + (SELECT COUNT(*) FROM camp_week WHERE user_id = ?1) AS n")
      .bind(b.u.id).first<{ n: number }>();
    expect(kept?.n).toBe(0);
    expect(await (await call("PUT", "/groups/time", b.h, { secs: 60, runs: 1, best: 50 })).json<any>()).toEqual({ ok: true, kept: false });

    await call("PUT", "/groups/counting", b.h, { on: true });
    await call("PUT", "/groups/time", b.h, { secs: 60, runs: 1, best: 50 });
    expect((await camps(a)).groups[0].totals).toEqual({ secs: 960, runs: 5, best: 61 });
    expect((await call("PUT", "/groups/counting", b.h, { on: "no" })).status).toBe(400);
  });

  it("sweeps a week's runs with its time, and drops them when the member leaves every camp", async () => {
    const a = await signIn(), b = await signIn();
    const id = await campOf(a, b);
    await call("PUT", "/groups/time", b.h, { secs: 60, runs: 2, best: 40 });
    await env.DB.prepare("INSERT INTO camp_week (user_id, week, runs, best_wpm, at) VALUES (?, ?, 1, 30, ?)")
      .bind(b.u.id, weekOf(Date.now() - 21 * DAY), new Date().toISOString()).run();
    await runSweep(env);
    const rows = await env.DB.prepare("SELECT week FROM camp_week WHERE user_id = ?").bind(b.u.id).all<{ week: string }>();
    expect(rows.results.map((r) => r.week)).toEqual([weekOf()]);
    await call("DELETE", `/groups/${id}`, b.h);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM camp_week WHERE user_id = ?").bind(b.u.id).first<{ n: number }>();
    expect(n?.n).toBe(0);
  });
});

describe("a keeper who deletes their account", () => {
  const count = async (sql: string, ...bind: unknown[]) =>
    (await env.DB.prepare(sql).bind(...bind).first<{ n: number }>())!.n;
  const join = async (keeper: Who, id: string, who: Who) => {
    await friends(keeper, who);
    await call("POST", `/groups/${id}/invite`, keeper.h, { to: who.u.handle });
    await call("POST", `/groups/${id}/join`, who.h);
  };
  const block = (a: Who, b: Who) =>
    env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, new Date().toISOString()).run();
  const gone = async (a: Who) => expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);

  it("passes the camp and what was started in it to another member", async () => {
    /* b joined first; c typed last week; so c keeps it. */
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await campOf(a, b);
    await join(a, id, c);
    await env.DB.prepare("INSERT INTO week_time (user_id, week, secs, at) VALUES (?, ?, 60, ?)")
      .bind(c.u.id, weekOf(Date.now() - 7 * DAY), new Date().toISOString()).run();
    expect((await call("PUT", `/groups/${id}/color`, a.h, { color: "teal" })).status).toBe(200);
    expect((await call("POST", `/groups/${id}/race`, a.h)).status).toBe(200);
    expect((await call("POST", `/groups/${id}/bracket`, a.h, {})).status).toBe(200);
    expect((await call("POST", `/groups/${id}/relay`, a.h)).status).toBe(200);
    const now = new Date().toISOString();
    await env.DB.prepare("INSERT INTO group_readings (id, group_id, starter_id, book, chapters, starts, created_at, finished_at) VALUES ('r1', ?, ?, 'a-book', 3, ?, ?, ?)")
      .bind(id, a.u.id, weekOf(), now, now).run();

    await gone(a);

    const g = await env.DB.prepare("SELECT owner_id FROM friend_groups WHERE id = ?").bind(id).first<{ owner_id: string }>();
    expect(g?.owner_id).toBe(c.u.id);
    for (const t of ["group_races", "group_readings", "brackets", "relays"]) {
      expect(await count(`SELECT COUNT(*) AS n FROM ${t} WHERE group_id = ? AND starter_id = ?`, id, c.u.id), t).toBe(1);
    }
    expect((await camps(c)).groups[0]).toMatchObject({ id, mine: true, color: "teal" });
    expect((await camps(b)).groups[0]).toMatchObject({ id, mine: false });
    /* b still has the notice of the bracket, now from the new keeper. */
    expect(await count("SELECT COUNT(*) AS n FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'bracket'", b.u.id, c.u.id)).toBe(1);
    expect(await count("SELECT COUNT(*) AS n FROM notices WHERE user_id = ? AND from_id = ? AND kind = 'camp_keeper'", c.u.id, c.u.id)).toBe(1);
    /* The new keeper can start a race once the old one is over. */
    await env.DB.prepare("UPDATE group_races SET ends_at = ? WHERE group_id = ?").bind(new Date(Date.now() - DAY).toISOString(), id).run();
    expect((await call("POST", `/groups/${id}/race`, c.h)).status).toBe(200);
  });

  it("passes over a blocked member unless everyone is, and ignores an invitation", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    const id = await campOf(a, b);
    await join(a, id, c);
    await join(a, id, d);
    await block(b, c);
    await gone(a);
    expect((await camps(d)).groups[0].mine).toBe(true);

    const e = await signIn(), f = await signIn(), h = await signIn();
    const two = await campOf(e, f);
    await join(e, two, h);
    await block(f, h);
    await gone(e);
    expect((await camps(f)).groups[0]).toMatchObject({ id: two, mine: true });
  });

  it("passes one camp on when its keeper leaves it, and leaves their others alone", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await campOf(a, b), other = await campOf(a, c);
    for (const x of [id, other]) expect((await call("POST", `/groups/${x}/race`, a.h)).status).toBe(200);
    /* A page from before the rule asked to close it for everyone. */
    const old = await call("DELETE", `/groups/${id}`, a.h);
    expect([old.status, (await old.json<any>()).error]).toEqual([409, "not_alone"]);
    expect((await camps(a)).groups.length).toBe(2);

    const r = await call("DELETE", `/groups/${id}?pass=1`, a.h);
    expect(await r.json<any>()).toEqual({ ok: true, to: b.u.handle });
    expect((await camps(b)).groups[0]).toMatchObject({ id, mine: true, members: [{ handle: b.u.handle }] });
    /* b is told, and not who left; nobody else is. */
    const box = async (w: Who) => (await (await call("GET", "/inbox", w.h)).json<any>()).notices.filter((n: any) => n.kind === "camp_keeper");
    const word = await box(b);
    expect(word.length).toBe(1);
    expect(word[0]).toMatchObject({ from: null, pic: null, data: { name: expect.any(String) } });
    expect(JSON.stringify(word)).not.toContain(a.u.handle);
    expect([await box(a), await box(c)]).toEqual([[], []]);
    const left = (await camps(a)).groups;
    expect(left.map((x: any) => [x.id, x.mine])).toEqual([[other, true]]);
    expect(await count("SELECT COUNT(*) AS n FROM group_races WHERE group_id = ? AND starter_id = ?", id, b.u.id)).toBe(1);
    expect(await count("SELECT COUNT(*) AS n FROM group_races WHERE group_id = ? AND starter_id = ?", other, a.u.id)).toBe(1);
    /* The last one out may close it. */
    expect((await call("DELETE", `/groups/${id}`, b.h)).status).toBe(200);
    expect(await count("SELECT COUNT(*) AS n FROM friend_groups WHERE id = ?", id)).toBe(0);
  });

  it("takes a camp with nobody else joined", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const { id } = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${id}/invite`, a.h, { to: b.u.handle });
    await gone(a);
    expect(await count("SELECT COUNT(*) AS n FROM friend_groups WHERE id = ?", id)).toBe(0);
    expect((await camps(b)).invites).toEqual([]);
  });
});

describe("a week's numbers", () => {
  afterEach(() => vi.useRealTimers());
  const at = (iso: string) => { vi.useFakeTimers({ toFake: ["Date"] }); vi.setSystemTime(new Date(iso)); };
  const put = async (who: Who, body: unknown) => (await call("PUT", "/groups/time", who.h, body)).status;
  const kept = async (who: Who) => (await env.DB.prepare(
    "SELECT w.week, w.secs, c.runs, c.best_wpm AS best FROM week_time w LEFT JOIN camp_week c ON c.user_id = w.user_id AND c.week = w.week WHERE w.user_id = ? ORDER BY w.week",
  ).bind(who.u.id).all()).results;

  it("are filed under the browser's own Monday", async () => {
    /* Berlin, Monday 00:30: still Sunday by the service's clock. */
    at("2026-12-27T23:30:00Z");
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    expect(await put(a, { week: "2026-12-28", secs: 60, runs: 1, best: 50 })).toBe(200);
    /* Los Angeles, Sunday evening: already Monday by the service's clock. */
    vi.setSystemTime(new Date("2026-12-28T04:00:00Z"));
    expect(await put(b, { week: "2026-12-21", secs: 90, runs: 2, best: 70 })).toBe(200);
    expect((await kept(a))).toEqual([{ week: "2026-12-28", secs: 60, runs: 1, best: 50 }]);
    expect((await kept(b))).toEqual([{ week: "2026-12-21", secs: 90, runs: 2, best: 70 }]);
    for (const week of ["2026-12-14", "2027-01-04", "2026-12-29", 5]) {
      expect(await put(a, { week, secs: 1 }), String(week)).toBe(400);
    }
  });

  it("only grow", async () => {
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    await put(a, { secs: 600, runs: 9, best: 80 });
    await put(a, { secs: 60, runs: 1, best: null });
    expect(await kept(a)).toEqual([{ week: weekOf(), secs: 600, runs: 9, best: 80 }]);
    await put(a, { secs: 700, runs: 10, best: 90 });
    expect(await kept(a)).toEqual([{ week: weekOf(), secs: 700, runs: 10, best: 90 }]);
    await put(b, { secs: 1, runs: 1, best: null });
    await put(b, { secs: 1, runs: 1, best: 40 });
    expect(await kept(b)).toEqual([{ week: weekOf(), secs: 1, runs: 1, best: 40 }]);
  });
});

describe("the camp's fire", () => {
  const fire = async (a: Who) => (await camps(a)).groups[0].fire;
  const row = () => env.DB.prepare("SELECT weeks_lit, w1, w2, closed FROM camp_fire").first<any>();
  const put = (id: string, week: string, secs: number) => env.DB.prepare("INSERT INTO week_time (user_id, week, secs, at) VALUES (?, ?, ?, 'x') ON CONFLICT (user_id, week) DO UPDATE SET secs = excluded.secs").bind(id, week, secs).run();

  it("is the camp's minutes, forty at most from anyone, the same whoever looks, and nobody else's own", async () => {
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    await call("PUT", "/groups/time", a.h, { secs: 600, runs: 4, best: 61 });
    await call("PUT", "/groups/time", b.h, { secs: 9000, runs: 7, best: 84 });
    const one = await fire(a);
    expect(one).toMatchObject({ mins: 50, goal: 40, lit: 0 });
    expect(one.founded).toMatch(/^\d{4}-\d\d-\d\d$/);
    expect(await fire(b)).toEqual(one);
    const seen = (await camps(a)).groups[0].members;
    expect(seen.find((m: any) => m.me).secs).toBe(600);
    expect(seen.find((m: any) => !m.me).secs).toBeNull();
  });

  it("closes a week once, a day after it ended, and weeks lit only rise", async () => {
    const a = await signIn(), b = await signIn();
    const id = await campOf(a, b);
    const tuesday = Date.parse("2027-01-12T06:00:00Z"), last = "2027-01-04";
    await put(a.u.id, last, 15 * 60);
    await put(b.u.id, last, 3 * 3600);
    expect(await closeFires(env as any, weekOf, Date.parse("2027-01-11T12:00:00Z"))).toBe(0);
    expect(await closeFires(env as any, weekOf, tuesday)).toBe(1);
    expect(await row()).toEqual({ weeks_lit: 1, w1: 55, w2: null, closed: last });
    expect(await closeFires(env as any, weekOf, tuesday)).toBe(0);
    /* A week under 20 minutes leaves embers and takes nothing away. */
    await put(a.u.id, "2027-01-11", 5 * 60);
    await put(b.u.id, "2027-01-11", 0);
    expect(await closeFires(env as any, weekOf, tuesday + 7 * DAY)).toBe(1);
    expect(await row()).toEqual({ weeks_lit: 1, w1: 5, w2: 55, closed: "2027-01-11" });
    /* A week with nothing typed writes nothing. */
    expect(await closeFires(env as any, weekOf, tuesday + 14 * DAY)).toBe(0);
    expect((await fire(a)).lit).toBe(1);
    /* It goes with its camp. */
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(id).run();
    await call("DELETE", `/groups/${id}`, a.h);
    expect(await row()).toBeNull();
  });

  it("closes a week without a member who turned counting off", async () => {
    const a = await signIn(), b = await signIn();
    await campOf(a, b);
    const last = "2027-01-04";
    await put(a.u.id, last, 25 * 60);
    await put(b.u.id, last, 30 * 60);
    await put(b.u.id, weekOf(), 30 * 60);
    expect((await call("PUT", "/groups/counting", b.h, { on: false })).status).toBe(200);
    expect(await closeFires(env as any, weekOf, Date.parse("2027-01-12T06:00:00Z"))).toBe(1);
    expect((await row()).w1).toBe(25);
    expect((await fire(a)).mins).toBe(0);
  });
});
