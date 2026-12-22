import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { SITE_BOOK, seasonKey } from "../../../src/assets/js/engine/site-book.js";

/* The site's book (release 64; src/assets/js/engine/site-book.js): only
   runs of the season's book, in its open chapter, add to it, and the
   progress is computed from the stored counts. */
const ORIGIN = "https://guerillatype.com";
const CTX = { waitUntil() {}, passThroughOnException() {} } as any;
let sender = 0;
async function post(body: unknown) {
  const ip = `198.51.100.${(sender++ % 250) + 1}`;
  const req = new Request("https://api.guerillatype.com/totals/run", { method: "POST", headers: { "Content-Type": "text/plain", Origin: ORIGIN, "CF-Connecting-IP": ip }, body: JSON.stringify(body) });
  return worker.fetch(req, env as any, CTX);
}
async function progress() {
  const req = new Request("https://api.guerillatype.com/totals/book", { headers: { Origin: ORIGIN } });
  return worker.fetch(req, env as any, CTX);
}
const book = SITE_BOOK!;
const KEY = seasonKey()!;
const run = (ch: number, c: number, extra: Record<string, unknown> = {}) =>
  ({ o: "done", m: "book", l: "english", k: "qwerty", c, x: c + 10, s: Math.ceil(c / 20) + 1, w: "50", a: "97", b: `${book.slug}:${ch}`, ...extra });
const stored = async () => (await env.DB.prepare("SELECT ch, n, runs FROM site_book WHERE season = ? ORDER BY ch").bind(KEY).all<any>()).results;

describe("the site's book", () => {
  it("is a book of the library with its chapters", () => {
    expect(book.slug).toBe("alice-in-wonderland");
    expect(book.chapters.length).toBe(12);
    expect(KEY).toBe(`${book.season}:${book.slug}`);
  });

  it("starts at the first chapter, counts only the open chapter of the season's book, and opens the next once it is typed once over", async () => {
    /* Each test has its own database (isolatedStorage), so the season is
       followed from its start in one test. */
    const res = await progress();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=60");
    const total = book.chapters.reduce((a: number, b: number) => a + b, 0);
    expect(await res.json<any>()).toEqual({ season: book.season, slug: book.slug, open: 0, typed: 0, total, pct: 0, chapterPct: 0 });

    /* Nine runs of 100 correct characters in chapter 1, one ended early. */
    for (let i = 0; i < 8; i++) {
      const r = await post(run(0, 100));
      expect(r.status).toBe(200);
      expect((await r.json<any>()).book).toEqual({ added: 100, ch: 0, open: 0, pct: Math.floor(((i + 1) * 100 * 100) / total) });
    }
    expect((await post(run(0, 100, { o: "early" }))).status).toBe(200);
    /* Another book, a chapter not yet open, and a run of another mode
       add nothing; a book key outside a book run is refused. */
    let r = await post(run(0, 500, { b: "alice-adams:0" }));
    expect(r.status).toBe(200);
    expect((await r.json<any>()).book).toEqual({ added: 0, ch: 0, open: 0, pct: Math.floor((900 * 100) / total) });
    r = await post(run(3, 500));
    expect((await r.json<any>()).book).toEqual({ added: 0, ch: 3, open: 0, pct: Math.floor((900 * 100) / total) });
    expect((await post(run(0, 500, { m: "time" }))).status).toBe(400);
    expect((await post(run(0, 500, { b: "Alice:0" }))).status).toBe(400);
    expect((await post(run(0, 0, { o: "restart" }))).status).toBe(400);
    /* A record without the field still counts on the site totals, and
       its answer says nothing of the book. */
    const plain = await post({ o: "done", m: "time", l: "english", k: "qwerty", c: 300, x: 320, s: 60, w: "60", a: "97" });
    expect(await plain.json<any>()).toEqual({ ok: true });
    expect(await stored()).toEqual([{ ch: 0, n: 900, runs: 9 }]);
    let p = await (await progress()).json<any>();
    /* From the first run, the true figures (the owner, 22 November 2026). */
    expect(p.typed).toBe(900);
    expect(p.chapterPct).toBe(Math.floor((900 * 100) / book.chapters[0]));
    /* The tenth run adds to them, computed from the counts. */
    r = await post(run(0, 100));
    expect((await r.json<any>()).book.added).toBe(100);
    p = await (await progress()).json<any>();
    expect(p.typed).toBe(1000);
    expect(p.pct).toBe(Math.floor((1000 * 100) / total));
    expect(p.chapterPct).toBe(Math.floor((1000 * 100) / book.chapters[0]));
    expect(p.open).toBe(0);

    /* A run adds at most its chapter's characters; the chapter is then
       typed once over, and the second one opens. */
    const rest = book.chapters[0] - 1000;
    r = await post(run(0, rest + 2000, { s: 600 }));
    const a = (await r.json<any>()).book;
    expect(a.added).toBe(Math.min(rest + 2000, book.chapters[0]));
    expect(a.open).toBe(1);
    p = await (await progress()).json<any>();
    expect(p.open).toBe(1);
    expect(p.typed).toBe(book.chapters[0]);
    expect(p.chapterPct).toBe(0);
    /* Chapter 1 is closed now: a run of it adds nothing. */
    const late = await (await post(run(0, 300))).json<any>();
    expect(late.book).toEqual({ added: 0, ch: 0, open: 1, pct: p.pct });
    expect((await stored())[0].n).toBeGreaterThanOrEqual(book.chapters[0]);
    const cols = (await env.DB.prepare("PRAGMA table_info(site_book)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["season", "ch", "n", "runs"]);
  });
});
