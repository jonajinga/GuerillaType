/* Reported runs on the desk (P3 of the rating plan; lb/reported.ts):
   - the list groups the reports on one entry, counts their reasons, and
     puts the most reported first, then the latest report;
   - Clear takes a run off the list and keeps its reports, and a new
     report brings it back;
   - Remove takes the entry off its board, marks its reports, deletes the
     typist's rating run of that speed, and leaves the stored rating;
   - the count on GET /desk/count follows the list;
   - every route answers 404 to anyone but OWNER_ACCOUNT. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";
import { writeReport } from "../src/lb/reports.js";

let ipSeq = 0;
const ip = () => `192.0.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
let owner: Awaited<ReturnType<typeof signIn>>;

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, TURNSTILE_SECRET: "test-turnstile-secret", OWNER_ACCOUNT: owner.u.id } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

const AT = "2026-12-01T00:00:00.000Z";
async function entry(userId: string, board: string, period: string, wpm: number, proofKey: string | null = null) {
  await env.DB.prepare(
    `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed)
     VALUES (?, ?, ?, ?, ?, 97, 80, 15000, ?, ?, 1)`,
  ).bind(board, period, userId, wpm, wpm + 3, AT, proofKey).run();
}
const flag = (board: string, period: string, target: string, reporter: string, reason: string) =>
  writeReport(env, board, period, target, reporter, reason);
const list = async () => (await call("GET", "/desk/reports", { h: owner.h })).body.runs as any[];
const decide = (body: unknown) => call("POST", "/desk/reports", { h: owner.h, body });

beforeEach(async () => {
  await clearAll();
  owner = await signIn();
});

describe("GET /desk/reports", () => {
  it("groups the reports on an entry, counts reasons, and lists the most reported first, then the latest", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const r1 = await signIn(), r2 = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await entry(b.u.id, "time-60", "all", 130);
    await entry(c.u.id, "time-60", "all", 110, "u/x/proof.bin");
    await flag("time-60", "all", a.u.id, r1.u.id, "bot");
    await flag("time-60", "all", c.u.id, r1.u.id, "other");
    await flag("time-60", "all", b.u.id, r1.u.id, "bot");
    await flag("time-60", "all", b.u.id, r2.u.id, "impossible");
    const runs = await list();
    expect(runs.map((r) => r.handle)).toEqual([b.u.handle, c.u.handle, a.u.handle]);
    expect(runs[0]).toMatchObject({ board: "time-60", period: "all", wpm: 130, reports: 2, reasons: { bot: 1, impossible: 1, other: 0 }, proof: false });
    expect(runs[1]).toMatchObject({ reports: 1, proof: true, reasons: { bot: 0, impossible: 0, other: 1 } });
    expect(typeof runs[0].last).toBe("string");
  });

  it("keeps two entries whose last reports share an instant in a steady order, the later report first", async () => {
    const a = await signIn(), b = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await entry(b.u.id, "time-60", "all", 130);
    const at = "2026-12-22T00:00:00.000Z";
    const put = (target: string) => env.DB.prepare("INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES ('time-60', 'all', ?, ?, 'bot', ?)").bind(target, r.u.id, at).run();
    await put(a.u.id);
    await put(b.u.id);
    for (let i = 0; i < 3; i++) expect((await list()).map((x) => x.handle)).toEqual([b.u.handle, a.u.handle]);
  });

  it("leaves out a report whose entry is gone", async () => {
    const a = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await flag("time-60", "all", a.u.id, r.u.id, "bot");
    await env.DB.prepare("DELETE FROM lb_entries WHERE user_id = ?").bind(a.u.id).run();
    expect(await list()).toEqual([]);
    expect((await call("GET", "/desk/count", { h: owner.h })).body.reports).toBe(0);
  });

  it("counts for GET /desk/count", async () => {
    const a = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await flag("time-60", "all", a.u.id, r.u.id, "bot");
    expect((await call("GET", "/desk/count", { h: owner.h })).body.reports).toBe(1);
  });
});

describe("Clear", () => {
  it("takes the run off the list, keeps its reports, and a new report brings it back", async () => {
    const a = await signIn(), r1 = await signIn(), r2 = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await flag("time-60", "all", a.u.id, r1.u.id, "bot");
    const res = await decide({ board: "time-60", period: "all", handle: a.u.handle, action: "clear" });
    expect(res.body).toEqual({ ok: true, action: "clear" });
    expect(await list()).toEqual([]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_flags").first<any>()).n).toBe(1);
    expect((await env.DB.prepare("SELECT 1 FROM lb_entries WHERE user_id = ?").bind(a.u.id).first())).toBeTruthy();
    await flag("time-60", "all", a.u.id, r2.u.id, "impossible");
    const back = await list();
    expect(back).toHaveLength(1);
    expect(back[0].reports).toBe(1);
    expect(back[0].reasons.impossible).toBe(1);
  });

  it("is brought back too when the same reporter reports again", async () => {
    const a = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120);
    await flag("time-60", "all", a.u.id, r.u.id, "bot");
    await decide({ board: "time-60", period: "all", handle: a.u.handle, action: "clear" });
    await flag("time-60", "all", a.u.id, r.u.id, "other");
    expect(await list()).toHaveLength(1);
  });
});

describe("Remove", () => {
  it("takes the entry and its rating run, and leaves the stored rating", async () => {
    const a = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120.004, "u/test/lb/gone.bin");
    await env.SYNC.put("u/test/lb/gone.bin", new Uint8Array([1, 2, 3]));
    await flag("time-60", "all", a.u.id, r.u.id, "bot");
    const run = (key: string, wpm: number, season = "2026-12") => env.DB.prepare(
      `INSERT INTO rating_runs (season, user_id, text_key, kind, board, layout, wpm, acc, chars, prior, d, points, at)
       VALUES (?, ?, ?, 'test', 'time-60', '', ?, 97, 300, 1, 1, 50, ?)`,
    ).bind(season, a.u.id, key, wpm, AT).run();
    await run("k1", 120), await run("k2", 90), await run("k3", 120, "2026-11");
    await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES ('2026-12', ?, 100, 2, ?)`).bind(a.u.id, AT).run();

    const res = await decide({ board: "time-60", period: "all", handle: a.u.handle, action: "remove" });
    expect(res.body).toEqual({ ok: true, action: "remove" });
    expect(await env.DB.prepare("SELECT 1 FROM lb_entries WHERE user_id = ?").bind(a.u.id).first()).toBeNull();
    expect(await env.SYNC.get("u/test/lb/gone.bin")).toBeNull();
    const left = (await env.DB.prepare("SELECT text_key FROM rating_runs WHERE user_id = ?").bind(a.u.id).all<any>()).results.map((x) => x.text_key);
    expect(left).toEqual(["k2"]);
    expect((await env.DB.prepare("SELECT points FROM ratings WHERE user_id = ?").bind(a.u.id).first<any>()).points).toBe(100);
    const f = await env.DB.prepare("SELECT entry_gone_at FROM lb_flags WHERE user_id = ?").bind(a.u.id).first<any>();
    expect(f.entry_gone_at).toBeTruthy();
    expect(await list()).toEqual([]);
    const again = await decide({ board: "time-60", period: "all", handle: a.u.handle, action: "remove" });
    expect(again.status).toBe(404);
  });

  it("takes the run off every window where it stands, and only that run", async () => {
    const a = await signIn(), r = await signIn();
    await entry(a.u.id, "time-60", "all", 120, "u/test/lb/shared.bin");
    await entry(a.u.id, "time-60", "2026-W50", 120, "u/test/lb/shared.bin");
    await entry(a.u.id, "time-30", "all", 100, "u/test/lb/other.bin");
    await env.SYNC.put("u/test/lb/shared.bin", new Uint8Array([1]));
    await flag("time-60", "all", a.u.id, r.u.id, "bot");
    await flag("time-60", "2026-W50", a.u.id, r.u.id, "bot");
    await decide({ board: "time-60", period: "all", handle: a.u.handle, action: "remove" });
    const left = (await env.DB.prepare("SELECT board FROM lb_entries WHERE user_id = ?").bind(a.u.id).all<any>()).results;
    expect(left.map((x) => x.board)).toEqual(["time-30"]);
    expect(await env.SYNC.get("u/test/lb/shared.bin")).toBeNull();
    const gone = (await env.DB.prepare("SELECT entry_gone_at FROM lb_flags WHERE user_id = ?").bind(a.u.id).all<any>()).results;
    expect(gone.every((f) => f.entry_gone_at)).toBe(true);
  });
});

describe("who may ask", () => {
  it("answers 404 to anyone but the owner", async () => {
    const a = await signIn();
    expect((await call("GET", "/desk/reports", { h: a.h })).status).toBe(404);
    expect((await call("POST", "/desk/reports", { h: a.h, body: { board: "time-60", period: "all", handle: a.u.handle, action: "clear" } })).status).toBe(404);
    expect((await call("GET", "/desk/reports")).status).toBe(404);
  });
});
