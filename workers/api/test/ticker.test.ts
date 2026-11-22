import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { sweepTicker } from "../src/totals/routes.js";

/* A quiet ticker (release 72; src/totals/routes.ts, engine/ticker.js). */
const ORIGIN = "https://guerillatype.com";
let sender = 0;
const ctx = { waitUntil() {}, passThroughOnException() {} } as any;
async function send(path: string, body: unknown, origin = ORIGIN) {
  const ip = `198.51.100.${(sender++ % 250) + 1}`;
  const req = new Request(`https://api.guerillatype.com${path}`, { method: "POST", headers: { "Content-Type": "text/plain", Origin: origin, "CF-Connecting-IP": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return worker.fetch(req, env as any, ctx);
}
async function ticker() {
  const req = new Request("https://api.guerillatype.com/totals/ticker", { headers: { Origin: ORIGIN } });
  return worker.fetch(req, env as any, ctx);
}
const REC = { o: "done", m: "time", l: "english", k: "qwerty", c: 300, x: 320, s: 60, w: "60", a: "97" };
const minute = () => Math.floor(Date.now() / 60000);
const today = () => new Date().toISOString().slice(0, 10);
async function rows() {
  return (await env.DB.prepare("SELECT m, kind, book FROM ticker ORDER BY m, kind").all<any>()).results;
}
async function setRuns(n: number) {
  await env.DB.prepare("INSERT INTO site_totals (day, k, n) VALUES (?, 'run:done', ?) ON CONFLICT (day, k) DO UPDATE SET n = excluded.n").bind(today(), n).run();
}

describe("a quiet ticker", () => {
  /* The tests of a file share one database: each starts from none. */
  beforeEach(async () => {
    await env.DB.batch([env.DB.prepare("DELETE FROM ticker"), env.DB.prepare("DELETE FROM site_totals")]);
  });
  it("keeps a book or a stage as one row a minute and kind, and nothing else", async () => {
    expect((await send("/totals/event", { e: "book", b: "moby-dick" })).status).toBe(200);
    expect((await send("/totals/event", { e: "book", b: "walden" })).status).toBe(200);
    expect((await send("/totals/event", { e: "stage" })).status).toBe(200);
    const r = await rows();
    const now = minute();
    /* The second book of the minute takes the first one's place. */
    expect(r.length).toBe(2);
    expect(r.every((x: any) => Math.abs(x.m - now) <= 1)).toBe(true);
    expect(r.map((x: any) => [x.kind, x.book]).sort()).toEqual([["book", "walden"], ["stage", ""]]);
    const cols = (await env.DB.prepare("PRAGMA table_info(ticker)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["m", "kind", "book"]);
  });

  it("takes a personal best from the run's record, with nothing more sent", async () => {
    expect((await send("/totals/run", REC)).status).toBe(200);
    expect(await rows()).toEqual([]);
    expect((await send("/totals/run", { ...REC, p: 1 })).status).toBe(200);
    const r = await rows();
    expect(r.length).toBe(1);
    expect(r[0].kind).toBe("pb");
    expect(r[0].book).toBe("");
  });

  it("refuses an event the site never sends, and another site's", async () => {
    for (const bad of [
      { e: "pb" },
      { e: "book" },
      { e: "book", b: "custom:c_1" },
      { e: "book", b: "Moby Dick" },
      { e: "book", b: "moby-dick", handle: "quiet-otter" },
      { e: "stage", n: 3 },
      { e: "stage", at: Date.now() },
      { e: "race" },
      [{ e: "stage" }],
      "not json",
    ]) {
      expect((await send("/totals/event", bad)).status).toBe(400);
    }
    expect((await send("/totals/event", { e: "stage" }, "https://example.org")).status).toBe(403);
    expect(await rows()).toEqual([]);
  });

  it("gives events five to fifteen minutes old, with no time, however quiet the day", async () => {
    const now = minute();
    const put = (m: number, kind: string, book = "") => env.DB.prepare("INSERT INTO ticker (m, kind, book) VALUES (?, ?, ?)").bind(m, kind, book).run();
    await put(now - 1, "pb");
    await put(now - 8, "book", "moby-dick");
    await put(now - 10, "stage");
    await put(now - 30, "pb");
    /* No finished run counted today: the events still show (the owner,
       22 November 2026, ended the floor of ten runs). */
    let res = await ticker();
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=60");
    let t = await res.json<any>();
    expect(t).toEqual({ events: [{ kind: "book", book: "moby-dick" }, { kind: "stage" }] });
    await setRuns(1);
    t = await (await ticker()).json<any>();
    expect(t).toEqual({ events: [{ kind: "book", book: "moby-dick" }, { kind: "stage" }] });
    /* Nothing in the answer but the kind and a book's slug. */
    expect(JSON.stringify(t)).not.toMatch(/"m"|"at"|"time"|"day"/);
  });

  it("deletes a row once it is too old to show", async () => {
    const now = minute();
    await env.DB.prepare("INSERT INTO ticker (m, kind, book) VALUES (?, 'pb', ''), (?, 'stage', '')").bind(now - 40, now - 10).run();
    await sweepTicker(env as any);
    expect((await rows()).map((x: any) => x.kind)).toEqual(["stage"]);
    await env.DB.prepare("INSERT INTO ticker (m, kind, book) VALUES (?, 'pb', '')").bind(now - 50).run();
    expect((await send("/totals/event", { e: "book", b: "walden" })).status).toBe(200);
    expect((await rows()).map((x: any) => x.kind).sort()).toEqual(["book", "stage"]);
  });

  it("says nothing before anything has been kept", async () => {
    await env.DB.prepare("DROP TABLE ticker").run();
    expect(await (await ticker()).json<any>()).toEqual({ events: [] });
  });
});
