import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";

/* Popular passages (release 74; src/totals/passages.ts,
   engine/popular-passages.js). */
const ORIGIN = "https://guerillatype.com";
let sender = 0;
const ctx = { waitUntil() {}, passThroughOnException() {} } as any;
async function send(body: unknown, origin = ORIGIN) {
  const ip = `198.51.100.${(sender++ % 250) + 1}`;
  const req = new Request("https://api.guerillatype.com/totals/passages", { method: "POST", headers: { "Content-Type": "text/plain", Origin: origin, "CF-Connecting-IP": ip, Cookie: "__Host-gt_session=abc" }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return worker.fetch(req, env as any, ctx);
}
async function top(book: string) {
  const req = new Request(`https://api.guerillatype.com/totals/passages/${book}`, { headers: { Origin: ORIGIN } });
  return worker.fetch(req, env as any, ctx);
}
async function rows() {
  return (await env.DB.prepare("SELECT book, ch, para, n FROM popular_passages ORDER BY book, ch, para").all<any>()).results;
}
const put = (book: string, ch: number, para: number, n: number) =>
  env.DB.prepare("INSERT INTO popular_passages (book, ch, para, n) VALUES (?, ?, ?, ?)").bind(book, ch, para, n).run();

describe("popular passages", () => {
  /* The tests of a file share one database: each starts from none. */
  beforeEach(async () => {
    await env.DB.prepare("DELETE FROM popular_passages").run();
  });

  it("adds one to each passage a count names, and keeps nothing else", async () => {
    expect((await send({ b: "moby-dick", c: 0, p: [0] })).status).toBe(200);
    expect((await send({ b: "moby-dick", c: 0, p: [0, 3, 4] })).status).toBe(200);
    expect((await send({ b: "walden", c: 2, p: [7] })).status).toBe(200);
    expect(await rows()).toEqual([
      { book: "moby-dick", ch: 0, para: 0, n: 2 },
      { book: "moby-dick", ch: 0, para: 3, n: 1 },
      { book: "moby-dick", ch: 0, para: 4, n: 1 },
      { book: "walden", ch: 2, para: 7, n: 1 },
    ]);
    /* No column for a person, a device, a time or an address. */
    const cols = (await env.DB.prepare("PRAGMA table_info(popular_passages)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["book", "ch", "para", "n"]);
  });

  it("refuses a count the site never sends, and another site's", async () => {
    for (const bad of [
      { b: "moby-dick", c: 0 },
      { b: "moby-dick", c: 0, p: [] },
      { b: "moby-dick", c: 0, p: 3 },
      { b: "moby-dick", c: 0, p: [3, 3] },
      { b: "moby-dick", c: -1, p: [3] },
      { b: "moby-dick", c: 0, p: [1.5] },
      { b: "moby-dick", c: 0, p: Array.from({ length: 41 }, (_, i) => i) },
      { b: "custom:c_1", c: 0, p: [0] },
      { b: "wiki:en:123", c: 0, p: [0] },
      { b: "Moby Dick", c: 0, p: [0] },
      { b: "moby-dick", c: 0, p: [0], text: "Call me Ishmael." },
      { b: "moby-dick", c: 0, p: [0], handle: "quiet-otter" },
      { b: "moby-dick", c: 0, p: [0], at: Date.now() },
      [{ b: "moby-dick", c: 0, p: [0] }],
      "not json",
    ]) {
      expect((await send(bad)).status).toBe(400);
    }
    expect((await send({ b: "moby-dick", c: 0, p: [0] }, "https://example.org")).status).toBe(403);
    expect(await rows()).toEqual([]);
  });

  it("shows a book's three highest counts, at any size, with nothing else", async () => {
    await put("moby-dick", 0, 0, 40);
    await put("moby-dick", 0, 1, 9);
    await put("moby-dick", 3, 2, 12);
    await put("moby-dick", 1, 5, 12);
    await put("moby-dick", 9, 9, 10);
    await put("walden", 0, 0, 99);
    const res = await top("moby-dick");
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    const t = await res.json<any>();
    expect(t).toEqual({ passages: [{ c: 0, p: 0, n: 40 }, { c: 1, p: 5, n: 12 }, { c: 3, p: 2, n: 12 }] });
    /* Under ten, the true counts: one passage typed nine times. */
    await env.DB.prepare("DELETE FROM popular_passages WHERE n >= 10 AND book = 'moby-dick'").run();
    expect(await (await top("moby-dick")).json<any>()).toEqual({ passages: [{ c: 0, p: 1, n: 9 }] });
    /* A passage typed once, and one typed twice. */
    await put("walden", 2, 3, 1);
    await put("walden", 4, 4, 2);
    await env.DB.prepare("DELETE FROM popular_passages WHERE n > 2 AND book = 'walden'").run();
    expect(await (await top("walden")).json<any>()).toEqual({ passages: [{ c: 4, p: 4, n: 2 }, { c: 2, p: 3, n: 1 }] });
  });

  it("answers no book but a site book's", async () => {
    expect((await top("custom:c_1")).status).toBe(404);
    expect((await top("Moby%20Dick")).status).toBe(404);
  });

  it("says nothing before anything has been counted", async () => {
    await env.DB.prepare("DROP TABLE popular_passages").run();
    expect(await (await top("moby-dick")).json<any>()).toEqual({ passages: [] });
    /* And makes the table on first use. */
    expect((await send({ b: "moby-dick", c: 0, p: [1] })).status).toBe(200);
  });
});
