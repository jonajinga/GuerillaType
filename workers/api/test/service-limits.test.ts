/* Release 612: the limits on the totals and sign-in routes, asks that
   take each other's place, and the race tables. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterAll, afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "../src/index.js";
import { requestLink } from "../src/auth/email.js";
import { resolveUser } from "../src/db.js";
import { mintSession } from "../src/auth/session.js";
import { forgetKept } from "../src/kept.js";
import { forgetRacer } from "../src/live/forget.js";
import { runSweep } from "../src/sweep.js";

const APP = "https://guerillatype.com", API = "https://api.guerillatype.com";
const today = () => new Date().toISOString().slice(0, 10);
let no = 0;
const ip = () => `198.51.100.${(no % 250) + 1}`;

/* env whose database counts the statements it is asked to prepare. */
function counting(over: Record<string, unknown> = {}) {
  const seen = { n: 0, sql: [] as string[] };
  const DB = new Proxy(env.DB, { get(t, k) {
    const v = (t as any)[k];
    if (k === "prepare") return (sql: string) => { seen.n++; seen.sql.push(sql); return t.prepare(sql); };
    return typeof v === "function" ? v.bind(t) : v;
  } });
  return { e: { ...env, DB, ...over } as any, seen };
}
const call = async (path: string, e: any = env, init: RequestInit = {}) => {
  const ctx = createExecutionContext();
  const r = await worker.fetch(new Request(API + path, { ...init, headers: { Origin: APP, "CF-Connecting-IP": ip(), ...(init.headers as any) } }), e, ctx);
  await waitOnExecutionContext(ctx);
  return r;
};
const person = async (name: string) => {
  const u = await resolveUser(env, "email", { providerUserId: `${name}@example.com`, email: `${name}@example.com`, name: null, avatarUrl: null });
  const { token } = await mintSession(env, u.id, null);
  return { ...u, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" } };
};

beforeEach(async () => {
  no++;
  await env.DB.batch(["mail_budget", "mail_networks", "magic_links", "users"].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});

describe("public reads the same for everyone", () => {
  beforeEach(() => forgetKept(false));
  afterAll(() => forgetKept(true));
  const PATHS = ["/totals", "/totals?period=all", "/totals/ticker", "/totals/book", "/totals/words/en", "/totals/profiles", "/totals/passages/moby-dick",
    "/totals/text/q:q-abbott-but-the-very-fact-that-a-line-is-visible", "/ribbons/rarity", "/live/today"];

  it("are read from the database once, and then kept", async () => {
    for (const path of PATHS) {
      await call(path);
      const { e, seen } = counting();
      const r = await call(path, e);
      expect(r.status, path).toBe(200);
      expect(r.headers.get("Access-Control-Allow-Origin"), path).toBe(APP);
      expect(seen.sql, path).toEqual([]);
    }
  });
  it("keep the same answer whatever else the address says", async () => {
    await call("/totals?period=week");
    const { e, seen } = counting();
    for (const q of ["/totals?x=1", "/totals?period=week&x=2", "/totals?period=month&period=9", `/totals?from=${today()}&to=${today()}`, `/totals?from=1970-01-01&to=${today()}`]) {
      expect((await call(q, e)).status, q).toBe(200);
    }
    for (const q of ["/totals/text/q:q-no-such-quote-7", "/totals/passages/no-such-book-7"]) expect((await call(q, e)).status, q).toBe(200);
    expect((await call("/totals/words/zz", e)).status).toBe(404);
    expect(seen.sql).toEqual([]);
  });
  it("make every span from whole months, none read twice", async () => {
    const put = (day: string, n: number) => env.DB.prepare("INSERT INTO site_totals (day, k, n) VALUES (?, 'run:done', ?)").bind(day, n).run();
    await env.DB.prepare("DELETE FROM site_totals").run();
    await put("2026-01-31", 3); await put("2026-02-01", 4); await put("2026-02-28", 5); await put(today(), 1);
    const span = async (from: string, to: string, e: any = env) => (await (await call(`/totals?from=${from}&to=${to}`, e)).json<any>()).figures.done;
    expect(await span("2026-01-01", today())).toBe(13);
    const { e, seen } = counting();
    expect(await span("2026-02-01", "2026-02-27", e)).toBe(4);
    expect(await span("2026-01-31", "2026-02-28", e)).toBe(12);
    expect(await span("2026-02-02", "2026-02-03", e)).toBe(0);
    expect(seen.sql).toEqual([]);
  });
  it("count a read against its address only when nothing is kept", async () => {
    let asked = 0;
    const full = { ...env, READ_LIMIT: { limit: async () => { asked++; return { success: false }; } } } as any;
    for (const path of [...PATHS, "/totals/pb"]) expect((await call(path, full)).status, path).toBe(429);
    for (const path of PATHS) await call(path);
    asked = 0;
    for (const path of PATHS) expect((await call(path, full)).status, path).toBe(200);
    expect(asked).toBe(0);
  });
});

describe("a record's names", () => {
  const REC = { o: "done", m: "time", l: "en-1k", k: "qwerty", c: 300, x: 320, s: 60, w: "60", a: "97" };
  const post = (path: string, body: unknown) => call(path, env, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify(body) });
  it("are the site's own, or other", async () => {
    await env.DB.batch([env.DB.prepare("DELETE FROM site_totals"), env.DB.prepare("DELETE FROM text_speeds")]);
    expect((await post("/totals/run", REC)).status).toBe(200);
    for (let i = 0; i < 5; i++) expect((await post("/totals/run", { ...REC, m: `made-up-${i}`, l: `made-up-${i}`, k: `made-up-${i}`, t: `q:q-made-up-${i}` })).status).toBe(200);
    const ks = (await env.DB.prepare("SELECT k, n FROM site_totals WHERE k LIKE 'mode:%' OR k LIKE 'lang:%' OR k LIKE 'layout:%' ORDER BY k").all<any>()).results;
    expect(ks).toEqual([{ k: "lang:en-1k", n: 1 }, { k: "lang:other", n: 5 }, { k: "layout:other", n: 5 }, { k: "layout:qwerty", n: 1 }, { k: "mode:other", n: 5 }, { k: "mode:time", n: 1 }]);
    expect((await env.DB.prepare("SELECT n FROM site_totals WHERE k = 'run:done'").first<any>()).n).toBe(6);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM text_speeds").first<any>()).n).toBe(0);
  });
  it("name only passages and books the site has", async () => {
    await env.DB.batch([env.DB.prepare("DELETE FROM popular_passages"), env.DB.prepare("DELETE FROM ticker")]);
    for (const b of [{ b: "no-such-book", c: 0, p: [0] }, { b: "moby-dick", c: 4000, p: [0] }, { b: "moby-dick", c: 0, p: [19000] }]) expect((await post("/totals/passages", b)).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM popular_passages").first<any>()).n).toBe(0);
    expect((await post("/totals/passages", { b: "moby-dick", c: 0, p: [1, 19000] })).status).toBe(200);
    expect((await env.DB.prepare("SELECT para FROM popular_passages").all<any>()).results).toEqual([{ para: 1 }]);
    expect((await post("/totals/event", { e: "book", b: "no-such-book" })).status).toBe(200);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM ticker").first<any>()).n).toBe(0);
    expect((await post("/totals/event", { e: "book", b: "moby-dick" })).status).toBe(200);
    expect((await env.DB.prepare("SELECT book FROM ticker").all<any>()).results).toEqual([{ book: "moby-dick" }]);
  });
});

describe("asking for a sign-in link", () => {
  let mails: string[] = [], checks: any[] = [];
  beforeEach(() => {
    mails = []; checks = [];
    vi.stubGlobal("fetch", async (input: any, init?: RequestInit) => {
      const u = String(input instanceof Request ? input.url : input), body = JSON.parse(String(init!.body));
      if (u === "https://challenges.cloudflare.com/turnstile/v0/siteverify") { checks.push(body); return Response.json({ success: body.response === "pass" }); }
      if (u === "https://api.resend.com/emails") { mails.push(body.to[0]); return Response.json({ id: "m" }); }
      throw new Error("unexpected fetch " + u);
    });
  });
  afterEach(() => vi.unstubAllGlobals());
  const E = (over: Record<string, unknown> = {}) => ({ ...env, MAIL_NETWORK_DAILY: "15", ...over }) as any;
  async function ask(body: Record<string, unknown>, e = E(), from = ip()) {
    const ctx = createExecutionContext();
    let r: { status: number; body: any };
    try {
      const res = await requestLink(new Request(`${API}/auth/email`, { method: "POST", headers: { "Content-Type": "application/json", Origin: APP, "CF-Connecting-IP": from }, body: JSON.stringify(body) }), e, ctx);
      r = { status: res.status, body: await res.json() };
    } catch (x: any) { r = { status: x.status, body: { error: x.code, message: x.message } }; }
    await waitOnExecutionContext(ctx);
    return r;
  }
  const spend = (n: number) => env.DB.prepare("INSERT INTO mail_budget (day, sent) VALUES (?1, ?2) ON CONFLICT (day) DO UPDATE SET sent = ?2").bind(today(), n).run();

  it("asks for no check while its switch is off, whatever the page sends", async () => {
    for (const over of [{}, { TURNSTILE_SECRET: "s" }, { TURNSTILE_SECRET: "s", EMAIL_CHECK_ON: "0" }, { EMAIL_CHECK_ON: "1" }]) {
      mails = [];
      await env.DB.prepare("DELETE FROM magic_links").run();
      expect(await ask({ email: "a@example.com" }, E(over))).toEqual({ status: 200, body: { ok: true } });
      expect(await ask({ email: "a@example.com", token: "" }, E(over))).toEqual({ status: 200, body: { ok: true } });
      expect(mails).toHaveLength(2);
    }
    expect(checks).toEqual([]);
  });
  it("needs the check while its switch is on, and says what to do instead", async () => {
    const e = E({ TURNSTILE_SECRET: "s", EMAIL_CHECK_ON: "1" });
    for (const token of [undefined, "", 7, "fail"]) {
      const r = await ask({ email: "a@example.com", token }, e);
      expect([r.status, r.body.error]).toEqual([400, "challenge"]);
      expect(r.body.message).toContain("Reload the page and try again, or sign in with Google, GitHub or a passkey.");
    }
    expect(mails).toEqual([]);
    expect(await ask({ email: "a@example.com", token: "pass" }, e)).toEqual({ status: 200, body: { ok: true } });
    expect(mails).toEqual(["a@example.com"]);
    /* The address of whoever asked goes to nobody. */
    for (const c of checks) expect(Object.keys(c).sort()).toEqual(["response", "secret"]);
    expect((await ask({ email: "b@example.com" })).status).toBe(200);
  });
  it("counts a network's day under a hash, and refuses past it whatever the address", async () => {
    await person("known");
    const from = "203.0.113.77", who = Array.from({ length: 15 }, (_, i) => `p${i}@example.com`);
    const e = E({ AUTH_LIMIT: undefined });
    for (const email of who) expect((await ask({ email }, e, from)).status).toBe(200);
    for (const email of ["known@example.com", "p99@example.com"]) {
      const r = await ask({ email }, e, from);
      expect([r.status, r.body.error]).toEqual([403, "network_limit"]);
    }
    expect((await ask({ email: "other@example.com" }, e, "203.0.113.78")).status).toBe(200);
    const rows = (await env.DB.prepare("SELECT * FROM mail_networks").all<any>()).results;
    expect(rows).toHaveLength(2);
    expect(JSON.stringify(rows)).not.toContain("203.0.113");
    await env.DB.prepare("INSERT INTO mail_networks (day, who, n) VALUES ('2026-01-01', 'x', 1)").run();
    await runSweep(env);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM mail_networks WHERE day < ?").bind(today()).first<any>()).n).toBe(0);
  });
  it("keeps the last third of the day's mail for accounts, and answers everyone alike", async () => {
    await person("known");
    await spend(59);
    expect((await ask({ email: "new1@example.com" })).body).toEqual({ ok: true });
    expect(mails).toEqual(["new1@example.com"]);
    /* A page that cannot say it is told email sign-in is not available. */
    for (const email of ["known@example.com", "new2@example.com"]) expect((await ask({ email })).body.error).toBe("email_unavailable");
    const known = await ask({ email: "known@example.com", token: "" }), unknown = await ask({ email: "new2@example.com", token: "" });
    expect(known).toEqual(unknown);
    expect(known).toEqual({ status: 200, body: { ok: true, limited: true } });
    expect(mails).toEqual(["new1@example.com", "known@example.com"]);
    /* An address that asked too often is answered the same way. */
    for (let i = 0; i < 3; i++) await ask({ email: "known@example.com", token: "" });
    expect(await ask({ email: "known@example.com", token: "" })).toEqual(unknown);
    await spend(90);
    const a = await ask({ email: "known@example.com" }), b = await ask({ email: "new3@example.com" });
    expect(a).toEqual(b);
    expect([a.status, a.body.error]).toEqual([503, "email_unavailable"]);
  });
});

describe("a deleted account", () => {
  const seed = async (a: any, b: any) => {
    await forgetRacer(env, "nobody");
    const at = new Date().toISOString();
    const rec = (u: any) => ({ user_id: u.id, handle: u.handle, wpm: 60, acc: 99, ms: 1000, proof_key: "k" });
    await env.DB.batch([
      env.DB.prepare("DELETE FROM race_now"), env.DB.prepare("DELETE FROM race_past"), env.DB.prepare("DELETE FROM live_open"),
      env.DB.prepare("INSERT INTO race_now (code, board, seed, wpm, made_at, starts_at, recs) VALUES ('ONE', 'words-25', 1, 60, ?, 1, ?)").bind(at, JSON.stringify([rec(a), rec(b)])),
      env.DB.prepare("INSERT INTO race_now (code, board, seed, wpm, made_at, starts_at, recs) VALUES ('TWO', 'words-25', 1, 60, ?, 1, ?)").bind(at, JSON.stringify([rec(b)])),
      env.DB.prepare("INSERT INTO race_past (code, race_id, user_id, made_at, ghosts) VALUES ('P1', 'r', ?, ?, ?)").bind(a.id, at, JSON.stringify({ day: "2026-12-01", hidden: 0, recs: [{ user_id: b.id, wpm: 60 }] })),
      env.DB.prepare("INSERT INTO race_past (code, race_id, user_id, made_at, ghosts) VALUES ('P2', 'r', ?, ?, ?)").bind(b.id, at, JSON.stringify({ day: "2026-12-01", hidden: 1, recs: [{ user_id: a.id, wpm: 61 }, { user_id: b.id, wpm: 60 }] })),
      env.DB.prepare("INSERT INTO live_open (code, maker_id, made_at) VALUES ('O1', ?, ?)").bind(a.id, at),
    ]);
  };
  const all = async () => JSON.stringify([
    (await env.DB.prepare("SELECT * FROM race_now ORDER BY code").all()).results, (await env.DB.prepare("SELECT * FROM race_past ORDER BY code").all()).results,
    (await env.DB.prepare("SELECT * FROM live_open").all()).results]);
  const check = async (a: any, b: any) => {
    const s = await all();
    expect(s).not.toContain(a.id);
    expect(s).not.toContain(a.handle);
    const now = (await env.DB.prepare("SELECT code, recs FROM race_now ORDER BY code").all<any>()).results.map((r) => JSON.parse(r.recs).map((x: any) => x.handle));
    expect(now).toEqual([[b.handle], [b.handle]]);
    const p = (await env.DB.prepare("SELECT code, ghosts FROM race_past").all<any>()).results;
    expect(p.map((r) => r.code)).toEqual(["P2"]);
    expect(JSON.parse(p[0].ghosts)).toEqual({ day: "2026-12-01", hidden: 1, recs: [{ user_id: b.id, wpm: 60 }] });
  };
  it("takes its id and codename out of every race that kept them", async () => {
    const a = await person("a"), b = await person("b");
    await seed(a, b);
    expect((await call("/auth/account", env, { method: "DELETE", headers: a.headers })).status).toBe(200);
    await check(a, b);
  });
  it("is not named in a race table after the migration", async () => {
    const a = await person("a"), b = await person("b");
    await seed(a, b);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.id).run();
    const m = (env as any).TEST_MIGRATIONS.find((x: any) => x.name.startsWith("0109_"));
    for (const q of m.queries.filter((q: string) => !/^\s*(--[^\n]*\n\s*)*CREATE/.test(q))) await env.DB.prepare(q).run();
    await check(a, b);
  });
});
