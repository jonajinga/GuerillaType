import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { seasonOf } from "../../../src/assets/js/engine/rating.js";

/* The Flags board (src/lb/flags.ts; owner, December 20, 2026): flags worn,
   by the people who wear one and have a rating this season. */

beforeEach(async () => {
  await clearAll();
  await env.DB.prepare("DELETE FROM opt_outs").run();
});

type Who = Awaited<ReturnType<typeof signIn>>;
const season = seasonOf(Date.now()) as string;
const at = (i: number) => new Date(Date.UTC(2026, 10, 1, 10, i)).toISOString();
/* A person who wears `flag` and has `points` this season. */
async function flyer(flag: string, points: number | null, i = 0): Promise<Who> {
  const w = await signIn();
  if (flag) await env.DB.prepare("UPDATE users SET flag = ? WHERE id = ?").bind(flag, w.u.id).run();
  if (points !== null) {
    await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, 12, ?)`).bind(season, w.u.id, points, at(i)).run();
  }
  return w;
}
const get = (path: string, h: Record<string, string> = anonHeaders()) => call("GET", path, h);

describe("GET /lb/flags", () => {
  it("counts people and averages their rating to one place, best average first, then people, then code", async () => {
    await flyer("fr", 100); await flyer("fr", 201);               // avg 150.5, 2
    await flyer("de", 150.5, 3);                                  // avg 150.5, 1: after fr on people
    await flyer("br", 150.5, 4); await flyer("br", 150.5, 5);     // avg 150.5, 2: before fr on code
    await flyer("jp", 300);                                       // best average
    await flyer("it", 90.04); await flyer("it", 90.05);           // avg 90.045 -> 90, 2
    const r = await get("/lb/flags");
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("private, max-age=60");
    const j = await r.json<any>();
    expect(j.season).toBe(season);
    expect(j.flags).toEqual([
      { cc: "jp", people: 1, avg: 300 },
      { cc: "br", people: 2, avg: 150.5 },
      { cc: "fr", people: 2, avg: 150.5 },
      { cc: "de", people: 1, avg: 150.5 },
      { cc: "it", people: 2, avg: 90 },
    ]);
    expect(j.total).toBe(5);
  });

  it("leaves out people with no flag, no rating this season, or Show my rating off", async () => {
    await flyer("fr", 100);
    await flyer("", 500);                   // wears nothing
    await flyer("fr", null);                // no rating at all
    const old = await flyer("fr", null);    // a rating in another season only
    await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES ('2026-Q3', ?, 900, 5, ?)`).bind(old.u.id, at(1)).run();
    const hidden = await flyer("fr", 700);
    await call("PUT", "/rating/public", hidden.h, { on: false });
    const j = await (await get("/lb/flags")).json<any>();
    expect(j.flags).toEqual([{ cc: "fr", people: 1, avg: 100 }]);
  });

  it("counts a flag only while it is held, and a flag taken off leaves at once", async () => {
    const a = await flyer("fr", 100);
    const b = await flyer("de", 100);
    const c = await flyer("it", 100);
    /* With a purse, a flag counts only while held (flagsByHandle's rule). */
    await env.DB.batch([a, b].map((w) => env.DB.prepare(
      `INSERT INTO trade_purses (user_id, coins, imported_at, imported_coins, imported_items, updated_at) VALUES (?, 0, ?, 0, 0, ?)`).bind(w.u.id, at(0), at(0))));
    await env.DB.prepare(`INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, 'flag-cc-fr', NULL, ?, 'buy')`).bind(a.u.id, at(0)).run();
    expect((await (await get("/lb/flags")).json<any>()).flags.map((f: any) => f.cc).sort()).toEqual(["fr", "it"]);
    /* Taking the flag off (PUT /me/flag, or the switch, which sends "") removes the person at once. */
    expect((await call("PUT", "/me/flag", a.h, { flag: "" })).status).toBe(200);
    expect((await (await get("/lb/flags")).json<any>()).flags.map((f: any) => f.cc)).toEqual(["it"]);
    expect(c.u.id).toBeTruthy();
  });

  it("is the same for a signed-in viewer who blocked someone, and takes a season that exists", async () => {
    const a = await flyer("fr", 100);
    const me = await signIn();
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(me.u.id, a.u.id, at(0)).run();
    const j = await (await get("/lb/flags", me.h)).json<any>();
    expect(j.flags).toEqual([{ cc: "fr", people: 1, avg: 100 }]);
    expect((await get("/lb/flags?season=2020-Q1")).status).toBe(400);
    expect((await get("/lb/flags?season=2026-Q3")).status).toBe(400);  // before the first season
    expect((await get(`/lb/flags?season=${season}`)).status).toBe(200);
  });
});

describe("GET /lb/flags/:cc", () => {
  it("lists the people flying one flag by rating, ranked among themselves, with rank and flag stamped", async () => {
    const a = await flyer("fr", 100, 1);
    const b = await flyer("fr", 300, 2);
    const c = await flyer("fr", 100, 0);        // ties with a, earlier rating first
    await flyer("de", 999);
    const r = await get("/lb/flags/fr");
    expect(r.status).toBe(200);
    const j = await r.json<any>();
    expect(j).toMatchObject({ season, cc: "fr", total: 3 });
    expect(j.entries.map((e: any) => [e.rank, e.handle, e.points, e.runs])).toEqual([
      [1, b.u.handle, 300, 12], [2, c.u.handle, 100, 12], [3, a.u.handle, 100, 12],
    ]);
    /* The codename carries its flag, as everywhere (withRanks). */
    expect(j.entries[0].flagCc).toBe("fr");
  });

  it("leaves out the people you blocked and keeps the places", async () => {
    const a = await flyer("fr", 300);
    const b = await flyer("fr", 200);
    const c = await flyer("fr", 100);
    const me = await signIn();
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(me.u.id, b.u.id, at(0)).run();
    const j = await (await get("/lb/flags/fr", me.h)).json<any>();
    expect(j.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, a.u.handle], [3, c.u.handle]]);
    expect(j.total).toBe(3);
    expect((await get("/lb/flags/fr", me.h)).headers.get("Cache-Control")).toBe("private, no-store");
  });

  it("drops a person who takes the flag off, and is empty for a flag no one flies", async () => {
    const a = await flyer("fr", 300);
    await flyer("fr", 200);
    expect((await (await get("/lb/flags/fr")).json<any>()).total).toBe(2);
    await call("PUT", "/me/flag", a.h, { flag: "" });
    const j = await (await get("/lb/flags/fr")).json<any>();
    expect(j.total).toBe(1);
    expect(j.entries.map((e: any) => e.rank)).toEqual([1]);
    expect(await (await get("/lb/flags/jp")).json<any>()).toEqual({ season, cc: "jp", entries: [], total: 0 });
  });

  it("answers 404 for a code that is not a flag", async () => {
    for (const cc of ["xx", "FR", "fra", "spread", "f"]) {
      const r = await get(`/lb/flags/${cc}`);
      expect(r.status, cc).toBe(404);
    }
    expect((await get("/lb/flags/fr?season=bogus")).status).toBe(400);
  });
});
