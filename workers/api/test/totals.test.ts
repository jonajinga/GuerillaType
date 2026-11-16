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
  it("counts a missed word only from the site's list, and builds the drill from ten runs a word (release 53)", async () => {
    const words = async (lang: string) => {
      const req = new Request(`https://api.guerillatype.com/totals/words/${lang}`, { headers: { Origin: ORIGIN } });
      return worker.fetch(req, env as any, { waitUntil() {}, passThroughOnException() {} } as any);
    };
    const RUN = { ...REC, l: "en-1k" };
    const day = new Date().toISOString().slice(0, 10);
    const misses = async () => (await env.DB.prepare("SELECT day, lang, word, n FROM word_misses ORDER BY word").all<any>()).results;
    /* A word of the English list is counted, by the day and language. */
    expect((await post({ ...RUN, v: "the" })).status).toBe(200);
    expect(await misses()).toEqual([{ day, lang: "en", word: "the", n: 1 }]);
    /* A word in no list of the site's, a list of no language, and a test
       that is not timed or of words: nothing is counted. */
    expect((await post({ ...RUN, v: "Pinocchio" })).status).toBe(200);
    expect((await post({ ...RUN, l: "code-js", v: "the" })).status).toBe(200);
    expect((await post({ ...RUN, l: "english", v: "the" })).status).toBe(200);
    expect(await misses()).toEqual([{ day, lang: "en", word: "the", n: 1 }]);
    expect((await post({ ...RUN, m: "quote", v: "the" })).status).toBe(400);
    expect((await post({ ...RUN, o: "early", v: "the" })).status).toBe(400);
    expect((await post({ ...RUN, v: "two words" })).status).toBe(400);
    expect((await post({ ...RUN, v: "x".repeat(40) })).status).toBe(400);
    const cols = (await env.DB.prepare("PRAGMA table_info(word_misses)").all<any>()).results.map((c: any) => c.name);
    expect(cols).toEqual(["day", "lang", "word", "n"]);

    /* Fewer than 20 words past ten runs: no drill and no word of the day. */
    let res = await words("en");
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=300");
    let j = await res.json<any>();
    expect(j.words).toBe(null);
    expect(j.hardest).toBe(null);
    /* Last week (Monday to Sunday before this week's Monday): 21 words
       of the list, 19 of them missed in 10 runs or more, then a 20th. */
    const dayMs = Date.UTC(+day.slice(0, 4), +day.slice(5, 7) - 1, +day.slice(8, 10));
    const monday = dayMs - ((new Date(dayMs).getUTCDay() + 6) % 7) * 86400000;
    const lastWeek = (i: number) => new Date(monday - (7 - i) * 86400000).toISOString().slice(0, 10);
    const LIST = ["of", "and", "to", "in", "that", "is", "was", "he", "for", "it", "with", "as", "his", "on", "be", "at", "by", "this", "had", "not", "are"];
    const put = (d: string, w: string | undefined, n: number) => env.DB.prepare("INSERT INTO word_misses (day, lang, word, n) VALUES (?, 'en', ?, ?)").bind(d, w as string, n).run();
    /* Monday to Saturday, so that on a Monday yesterday holds no word
       past ten runs. */
    for (let i = 0; i < 19; i++) await put(lastWeek(i % 6), LIST[i], 30 - i);
    await put(lastWeek(0), LIST[19], 5);
    await put(lastWeek(6), LIST[20], 9);
    j = await (await words("en")).json<any>();
    expect(j.words).toBe(null);
    await put(lastWeek(3), LIST[19], 5);
    j = await (await words("en")).json<any>();
    expect(j.words).toEqual(LIST.slice(0, 20));
    /* Today has no word past ten runs, and yesterday none: no word of the
       day yet. Ten runs today make "the" the word. */
    expect(j.hardest).toBe(null);
    for (let i = 0; i < 9; i++) expect((await post({ ...RUN, v: "the" })).status).toBe(200);
    j = await (await words("en")).json<any>();
    expect(j.hardest).toBe("the");
    expect(j.when).toBe("today");
    expect(j.week).toBe(new Date(monday).toISOString().slice(0, 10));
    /* A language the site has no list for is not one. */
    expect((await words("xx")).status).toBe(404);
    expect((await words("EN")).status).toBe(404);
  });
  it("refuses a record the site never sends, and another site's", async () => {
    expect((await post({ ...REC, extra: 1 })).status).toBe(400);
    expect((await post({ ...REC, c: 99999 })).status).toBe(400);
    expect((await post("not json")).status).toBe(400);
    expect((await post(REC, "https://example.org")).status).toBe(403);
  });
});
