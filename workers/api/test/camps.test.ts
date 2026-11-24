import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { weekOf } from "../src/social/groups.js";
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
