import { env } from "cloudflare:test";
import { describe, expect, it } from "vitest";
import worker from "../src/index.js";

const ORIGIN = "https://guerillatype.com";
async function post(body: unknown, origin = ORIGIN) {
  const req = new Request("https://api.guerillatype.com/totals/run", { method: "POST", headers: { "Content-Type": "text/plain", Origin: origin }, body: typeof body === "string" ? body : JSON.stringify(body) });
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
  it("refuses a record the site never sends, and another site's", async () => {
    expect((await post({ ...REC, extra: 1 })).status).toBe(400);
    expect((await post({ ...REC, c: 99999 })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect((await post(REC, "https://example.org")).status).toBe(403);
  });
});
