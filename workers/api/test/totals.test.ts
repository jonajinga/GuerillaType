import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index.js";

const ORIGIN = "https://guerillatype.com";
/* Each record from an address of its own, so the rate limiter (30 a
   minute an address) never decides these tests. */
let sender = 0;
async function post(body: unknown, origin = ORIGIN) {
  const ip = `203.0.113.${(sender++ % 250) + 1}`;
  const req = new Request("https://api.guerillatype.com/totals/run", { method: "POST", headers: { "Content-Type": "text/plain", Origin: origin, "CF-Connecting-IP": ip }, body: typeof body === "string" ? body : JSON.stringify(body) });
  return worker.fetch(req, env as any, { waitUntil() {}, passThroughOnException() {} } as any);
}
async function get() {
  const req = new Request("https://api.guerillatype.com/totals", { headers: { Origin: ORIGIN } });
  return worker.fetch(req, env as any, { waitUntil() {}, passThroughOnException() {} } as any);
}
const REC = { o: "done", m: "time", l: "english", k: "qwerty", c: 300, x: 320, s: 60, w: "60", a: "97" };

describe("site totals", () => {
  it("adds a record to the day's counters and keeps nothing else", async () => {
    for (let i = 0; i < 12; i++) expect((await post(REC)).status).toBe(200);
    const rows = (await env.DB.prepare("SELECT k, n FROM site_totals ORDER BY k").all<any>()).results;
    expect(rows.find((r: any) => r.k === "run:done").n).toBe(12);
    expect(rows.find((r: any) => r.k === "chars").n).toBe(3600);
    const cols = (await env.DB.prepare("PRAGMA table_info(site_totals)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["day", "k", "n"]);
    const t = await (await get()).json<any>();
    expect(t.today.done).toBe(12);
    expect(t.today.early).toBe(null);
  });
  it("keeps a site text's speed bands, and gives its middle speed only from ten runs (release 51)", async () => {
    const KEY = "q:q-test-typical";
    const typical = async (key: string) => {
      const req = new Request(`https://api.guerillatype.com/totals/text/${encodeURIComponent(key)}`, { headers: { Origin: ORIGIN } });
      return worker.fetch(req, env as any, { waitUntil() {}, passThroughOnException() {} } as any);
    };
    for (let i = 0; i < 9; i++) expect((await post({ ...REC, t: KEY, w: i < 5 ? "50" : "70" })).status).toBe(200);
    let t = await (await typical(KEY)).json<any>();
    expect(t).toEqual({ text: KEY, runs: null, wpm: null });
    expect((await post({ ...REC, t: KEY, w: "70" })).status).toBe(200);
    const res = await typical(KEY);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    t = await res.json<any>();
    /* 5 runs at 50 to 59 and 5 at 70 to 79: the middle is the top of the
       lower band. */
    expect(t.runs).toBe(10);
    expect(t.wpm).toBe(60);
    const rows = (await env.DB.prepare("SELECT text, band, n FROM text_speeds WHERE text = ? ORDER BY band").bind(KEY).all<any>()).results;
    expect(rows).toEqual([{ text: KEY, band: 50, n: 5 }, { text: KEY, band: 70, n: 5 }]);
    const cols = (await env.DB.prepare("PRAGMA table_info(text_speeds)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["text", "band", "n"]);
    /* A record without a text adds to no text; a key that names no
       site text is refused, and asking for one finds nothing. */
    expect((await post(REC)).status).toBe(200);
    expect((await env.DB.prepare("SELECT SUM(n) AS n FROM text_speeds").first<any>()).n).toBe(10);
    expect((await post({ ...REC, t: "custom:c_1" })).status).toBe(400);
    expect((await post({ ...REC, o: "early", t: KEY })).status).toBe(400);
    expect((await typical("custom:c_1")).status).toBe(404);
  });
  it("counts the day's personal bests from the flag alone, and never says fewer than ten (release 52)", async () => {
    const pb = async () => {
      const req = new Request("https://api.guerillatype.com/totals/pb", { headers: { Origin: ORIGIN } });
      return worker.fetch(req, env as any, { waitUntil() {}, passThroughOnException() {} } as any);
    };
    const day = new Date().toISOString().slice(0, 10);
    expect(await (await pb()).json<any>()).toEqual({ day, pb: null });
    for (let i = 0; i < 9; i++) expect((await post({ ...REC, p: 1 })).status).toBe(200);
    expect((await post(REC)).status).toBe(200);
    expect(await (await pb()).json<any>()).toEqual({ day, pb: null });
    expect((await post({ ...REC, p: 1 })).status).toBe(200);
    const res = await pb();
    expect(res.headers.get("Cache-Control")).toBe("no-store");
    expect(await res.json<any>()).toEqual({ day, pb: 10 });
    const row = await env.DB.prepare("SELECT n FROM site_totals WHERE day = ? AND k = 'pb'").bind(day).first<any>();
    expect(row.n).toBe(10);
    /* The flag is 1 or absent, on a finished run only. */
    expect((await post({ ...REC, p: 2 })).status).toBe(400);
    expect((await post({ ...REC, p: true })).status).toBe(400);
    expect((await post({ ...REC, o: "early", p: 1 })).status).toBe(400);
  });
  it("refuses a record the site never sends, and another site's", async () => {
    expect((await post({ ...REC, extra: 1 })).status).toBe(400);
    expect((await post({ ...REC, c: 99999 })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect((await post(REC, "https://example.org")).status).toBe(403);
  });
});
