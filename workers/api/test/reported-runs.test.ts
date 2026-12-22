/* Reported race runs and duel runs (P3 of the rating plan; lb/reported.ts,
   lb/routes.ts POST /lb/report, migration 0106):
   - a signed-in person reports another's race run or friends' duel run
     with one of three reasons, and the report is one row of lb_flags;
   - their own run, a codename that did not run it, an unknown id, a bad
     kind, a bad reason, a duel of two other people, and an eleventh
     report in a day are refused;
   - the desk lists a reported run with its kind and, for a race, the
     address of its replay; Clear takes it off the list and a new report
     brings it back; Remove marks it and takes it out of the race's
     replay, Race now's recordings, the next past race, the duel's view
     and replay, and the record, with its counts;
   - every desk route answers 404 to anyone but the owner. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { clearAll, signIn, ORIGIN, API, pack, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { ensureRaceNow } from "../src/live/now.js";
import { recordResult } from "../src/social/duel-record.js";

let ipSeq = 0;
const ip = () => `192.2.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;
let owner: Awaited<ReturnType<typeof signIn>>;
type Who = Awaited<ReturnType<typeof signIn>>;

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }),
    { ...env, OWNER_ACCOUNT: owner.u.id } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}

const AT = "2026-12-01T00:00:00.000Z";
const report = (who: Who, body: unknown) => call("POST", "/lb/report", { h: who.h, body });
const desk = async () => (await call("GET", "/desk/reports", { h: owner.h })).body.runs as any[];
const decide = (body: unknown) => call("POST", "/desk/reports", { h: owner.h, body });

/* A finished race of `kind` with a run for each racer, the first placed first. */
async function race(code: string, kind: string, racers: Who[], opts: { log?: string } = {}) {
  const id = `${code}.1`;
  await env.DB.prepare(
    `INSERT INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, ended_at, open_watch) VALUES (?, ?, 1, ?, 'words-25', 1, ?, ?, ?, 1)`,
  ).bind(id, code, kind, racers[0]!.u.id, AT, AT).run();
  let place = 0;
  for (const r of racers) {
    place++;
    await env.DB.prepare(
      `INSERT INTO live_race_runs (race_id, user_id, handle, place, wpm, acc, ms, log) VALUES (?, ?, ?, ?, ?, 96, 20000, ?)`,
    ).bind(id, r.u.id, r.u.handle, place, 100 - place * 10, opts.log ?? "x").run();
  }
  return id;
}

const befriend = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, { h: a.h });
  await call("POST", `/friends/${a.u.handle}`, { h: b.h });
};
const fast = (r: () => number) => 40 + Math.floor(r() * 80);
const slow = (r: () => number) => 180 + Math.floor(r() * 240);
async function friendsDuel(a: Who, b: Who, board?: string) {
  await befriend(a, b);
  const d = (await call("POST", "/duels", { h: a.h, body: { to: b.u.handle, ...(board ? { board } : {}) } })).body;
  const log = (gap: (r: () => number) => number, seed: number) =>
    pack(typeRun(rankedText(d.board, d.seed), d.board, { seed, gap, errRate: 0 }));
  expect((await call("POST", `/duels/${d.id}/run`, { h: a.h, body: { log: log(fast, 3) } })).status).toBe(200);
  expect((await call("POST", `/duels/${d.id}/run`, { h: b.h, body: { log: log(slow, 5) } })).status).toBe(200);
  return d.id as string;
}

beforeEach(async () => {
  await clearAll();
  await env.DB.prepare("DELETE FROM live_race_runs").run();
  await env.DB.prepare("DELETE FROM live_races").run();
  await env.DB.prepare("DELETE FROM duel_results").run().catch(() => {});
  await env.DB.prepare("DELETE FROM duel_record").run().catch(() => {});
  await env.DB.prepare("DELETE FROM duels").run();
  await env.DB.prepare("DELETE FROM open_duel_runs").run().catch(() => {});
  await env.DB.prepare("DELETE FROM open_duels").run().catch(() => {});
  await env.DB.prepare("DELETE FROM lb_flags").run();
  owner = await signIn();
});

describe("POST /lb/report for a race run", () => {
  it("writes one report per reporter and run, and a second makes it anew", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await race("RPTK-2221", "group", [a, b, c]);
    expect((await report(b, { kind: "race", id, handle: a.u.handle, reason: "bot" })).status).toBe(200);
    expect((await report(b, { kind: "race", id, handle: a.u.handle, reason: "other" })).status).toBe(200);
    expect((await report(c, { kind: "race", id, handle: a.u.handle, reason: "impossible" })).status).toBe(200);
    const rows = (await env.DB.prepare("SELECT board, period, run_kind, run_id, reason FROM lb_flags WHERE user_id = ? ORDER BY reason").bind(a.u.id).all<any>()).results;
    expect(rows).toEqual([
      { board: "race", period: id, run_kind: "race", run_id: id, reason: "impossible" },
      { board: "race", period: id, run_kind: "race", run_id: id, reason: "other" },
    ]);
  });

  it("refuses your own run, a codename that did not run it, an unknown id, a bad kind and a bad reason", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await race("RPTK-2222", "group", [a, b]);
    expect((await report(a, { kind: "race", id, handle: a.u.handle, reason: "bot" })).status).toBe(400);
    expect((await report(c, { kind: "race", id, handle: c.u.handle, reason: "bot" })).status).toBe(400);
    expect((await report(c, { kind: "race", id, handle: c.u.handle === a.u.handle ? b.u.handle : "NoSuchHandle99", reason: "bot" })).status).toBe(404);
    expect((await report(b, { kind: "race", id: "NOPE.1", handle: a.u.handle, reason: "bot" })).status).toBe(404);
    expect((await report(a, { kind: "race", id, handle: b.u.handle, reason: "bot" })).status).toBe(200);
    expect((await report(b, { kind: "race", id, handle: a.u.handle, reason: "rude" })).status).toBe(400);
    expect((await report(b, { kind: "ghost", id, handle: a.u.handle, reason: "bot" })).status).toBe(400);
    expect((await report({ ...b, h: { Origin: ORIGIN } }, { kind: "race", id, handle: a.u.handle, reason: "bot" })).status).toBe(401);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_flags").first<any>()).n).toBe(1);
  });

  it("takes the room's code for the latest round that racer ran", async () => {
    const a = await signIn(), b = await signIn();
    const id = await race("RPTK-2230", "group", [a, b]);
    expect((await report(b, { kind: "race", id: "RPTK-2230", handle: a.u.handle, reason: "bot" })).status).toBe(200);
    expect((await env.DB.prepare("SELECT run_id FROM lb_flags").first<any>()).run_id).toBe(id);
  });

  it("counts toward the ten a day with every other report", async () => {
    const a = await signIn(), b = await signIn();
    const ids: string[] = [];
    for (let i = 0; i < 11; i++) ids.push(await race(`CAP${i}`, "group", [a, b]));
    for (let i = 0; i < 10; i++) expect((await report(b, { kind: "race", id: ids[i], handle: a.u.handle, reason: "bot" })).status).toBe(200);
    expect((await report(b, { kind: "race", id: ids[10], handle: a.u.handle, reason: "bot" })).status).toBe(429);
  });
});

describe("POST /lb/report for a duel run", () => {
  it("writes the report, and refuses yourself, a duel of two others, and an unknown duel", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await friendsDuel(a, b);
    expect((await report(a, { kind: "duel", id, handle: a.u.handle, reason: "bot" })).status).toBe(400);
    expect((await report(c, { kind: "duel", id, handle: a.u.handle, reason: "bot" })).status).toBe(404);
    expect((await report(a, { kind: "duel", id: "nope", handle: b.u.handle, reason: "bot" })).status).toBe(404);
    expect((await report(a, { kind: "duel", id, handle: b.u.handle, reason: "impossible" })).status).toBe(200);
    const row = await env.DB.prepare("SELECT board, period, run_kind, run_id, user_id, reporter_id FROM lb_flags").first<any>();
    expect(row).toEqual({ board: "duel", period: id, run_kind: "duel", run_id: id, user_id: b.u.id, reporter_id: a.u.id });
  });
});

describe("the desk's reported runs", () => {
  it("lists a race run with its kind and replay address, and a duel run, and counts them", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const rid = await race("RPTK-2223", "group", [a, b]);
    const did = await friendsDuel(b, c);
    await report(b, { kind: "race", id: rid, handle: a.u.handle, reason: "bot" });
    await report(c, { kind: "duel", id: did, handle: b.u.handle, reason: "other" });
    const runs = await desk();
    expect(runs).toHaveLength(2);
    const r = runs.find((x) => x.kind === "race");
    expect(r).toMatchObject({ id: rid, handle: a.u.handle, wpm: 90, acc: 96, reports: 1, replay: true, watch: "/practice/?live=RPTK-2223&replay=1&round=1", reasons: { bot: 1, impossible: 0, other: 0 } });
    const d = runs.find((x) => x.kind === "duel");
    expect(d).toMatchObject({ id: did, handle: b.u.handle, reports: 1, replay: true, watch: null, reasons: { bot: 0, impossible: 0, other: 1 } });
    expect(d.wpm).toBeGreaterThan(0);
    expect((await call("GET", "/desk/count", { h: owner.h })).body.reports).toBe(2);
  });

  it("answers 404 to anyone but the owner", async () => {
    const a = await signIn();
    expect((await call("GET", "/desk/reports", { h: a.h })).status).toBe(404);
    expect((await call("POST", "/desk/reports", { h: a.h, body: { kind: "race", id: "x", handle: "y", action: "clear" } })).status).toBe(404);
  });

  it("Clear keeps a run and a new report brings it back", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const id = await race("RPTK-2224", "group", [a, b, c]);
    await report(b, { kind: "race", id, handle: a.u.handle, reason: "bot" });
    expect((await decide({ kind: "race", id, handle: a.u.handle, action: "clear" })).status).toBe(200);
    expect(await desk()).toEqual([]);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_flags").first<any>()).n).toBe(1);
    await report(c, { kind: "race", id, handle: a.u.handle, reason: "bot" });
    expect((await desk()).map((x) => x.reports)).toEqual([1]);
    expect((await env.DB.prepare("SELECT removed_at FROM live_race_runs WHERE user_id = ?").bind(a.u.id).first<any>()).removed_at).toBeNull();
  });

  it("refuses an unknown run and a bad action", async () => {
    const a = await signIn();
    expect((await decide({ kind: "race", id: "NOPE.1", handle: a.u.handle, action: "remove" })).status).toBe(404);
    expect((await decide({ kind: "duel", id: "nope", handle: a.u.handle, action: "remove" })).status).toBe(404);
    expect((await decide({ kind: "race", id: "x", handle: a.u.handle, action: "ban" })).status).toBe(400);
  });
});

describe("Remove on a race run", () => {
  it("takes the run out of the replay, the recordings and the next past race, and the reports from the list", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), viewer = await signIn();
    const id = await race("RPTK-2225", "group", [a, b, c]);
    expect((await call("GET", "/live/replay/RPTK-2225", { h: viewer.h })).body.racers.map((x: any) => x.handle)).toEqual([a.u.handle, b.u.handle, c.u.handle]);

    /* Race now's recordings of that race: a room that raced it. */
    await ensureRaceNow(env);
    const rec = (u: Who, wpm: number) => ({ user_id: u.u.id, handle: u.u.handle, wpm, acc: 96, ms: 20000, proof_key: "", race_id: id });
    await env.DB.prepare("INSERT INTO race_now (code, board, seed, wpm, made_at, starts_at, recs) VALUES (?, 'words-25', 1, 60, ?, ?, ?)")
      .bind("RPTK-2N25", AT, Date.now() + 60_000, JSON.stringify([rec(a, 90), rec(b, 80)])).run();
    const before = (await call("GET", "/live/now/RPTK-2N25", { h: viewer.h })).body;
    expect(before.recs.map((x: any) => x.wpm)).toEqual([90, 80]);

    await report(b, { kind: "race", id, handle: a.u.handle, reason: "bot" });
    expect((await decide({ kind: "race", id, handle: a.u.handle, action: "remove" })).status).toBe(200);

    expect(await desk()).toEqual([]);
    expect((await env.DB.prepare("SELECT removed_at, entry_gone_at FROM live_race_runs r, lb_flags f WHERE r.user_id = ? AND f.user_id = r.user_id").bind(a.u.id).first<any>()))
      .toMatchObject({ removed_at: expect.any(String), entry_gone_at: expect.any(String) });
    expect((await call("GET", "/live/replay/RPTK-2225", { h: viewer.h })).body.racers.map((x: any) => x.handle)).toEqual([b.u.handle, c.u.handle]);
    expect((await call("GET", "/live/now/RPTK-2N25", { h: viewer.h })).body.recs.map((x: any) => x.wpm)).toEqual([80]);
    /* A race of this race made now leaves the removed run out. */
    const past = await call("POST", "/live/past/RPTK-2225", { h: viewer.h, body: {} });
    expect(past.status).toBe(200);
    const made = await env.DB.prepare("SELECT recs FROM race_now WHERE code = ?").bind(past.body.code).first<any>();
    expect(JSON.parse(made.recs).map((x: any) => x.user_id).sort()).toEqual([b.u.id, c.u.id].sort());
    /* The run cannot be reported again, nor removed twice. */
    expect((await report(c, { kind: "race", id, handle: a.u.handle, reason: "bot" })).status).toBe(404);
    expect((await decide({ kind: "race", id, handle: a.u.handle, action: "remove" })).status).toBe(404);
  });

  it("takes a live duel's result out of the record and its counts", async () => {
    const a = await signIn(), b = await signIn();
    const id = await race("RPTK-2226", "duel", [a, b]);
    await recordResult(env, { a: a.u.id, b: b.u.id, aWpm: 90, bWpm: 80, winner: "a", kind: "duel", src: "live", ref: "RPTK-2226" });
    expect((await call("GET", `/duels/record/${b.u.handle}`, { h: a.h })).body).toMatchObject({ mine: 1, theirs: 0, ties: 0 });
    await report(b, { kind: "race", id, handle: a.u.handle, reason: "bot" });
    await decide({ kind: "race", id, handle: a.u.handle, action: "remove" });
    const rec = (await call("GET", `/duels/record/${b.u.handle}`, { h: a.h })).body;
    expect(rec).toMatchObject({ mine: 0, theirs: 0, ties: 0, results: [] });
  });
});

describe("Remove on a rated run (P5)", () => {
  const rated = (u: Who) => env.DB.prepare("SELECT kind, wpm FROM rating_runs WHERE user_id = ?").bind(u.u.id).all<any>().then((r) => r.results ?? []);

  it("rates both runs of a friends' duel on 50 words, and Remove takes out only the reported person's", async () => {
    const a = await signIn(), b = await signIn();
    const id = await friendsDuel(a, b, "words-50");
    expect(await rated(a)).toMatchObject([{ kind: "races" }]);
    expect(await rated(b)).toMatchObject([{ kind: "races" }]);
    await report(b, { kind: "duel", id, handle: a.u.handle, reason: "impossible" });
    expect((await decide({ kind: "duel", id, handle: a.u.handle, action: "remove" })).status).toBe(200);
    expect(await rated(a)).toEqual([]);
    expect(await rated(b)).toMatchObject([{ kind: "races" }]);
  });

  it("rates nothing for a duel on a text no board rates", async () => {
    const a = await signIn(), b = await signIn();
    await friendsDuel(a, b);
    expect(await rated(a)).toEqual([]);
  });
});

describe("Report and Remove on an open duel's run (P5)", () => {
  const rated = (u: Who) => env.DB.prepare("SELECT wpm FROM rating_runs WHERE user_id = ?").bind(u.u.id).all<any>().then((r) => r.results ?? []);
  async function openDuel(maker: Who, takers: Who[]) {
    const d = (await call("POST", "/duels/open", { h: maker.h, body: { board: "words-50" } })).body;
    const log = (seed: number) => pack(typeRun(rankedText(d.board, d.seed), d.board, { seed, errRate: 0 }));
    expect((await call("POST", `/duels/open/${d.code}/run`, { h: maker.h, body: { log: log(3) } })).status).toBe(200);
    let k = 4;
    for (const t of takers) expect((await call("POST", `/duels/open/${d.code}/run`, { h: t.h, body: { log: log(k++) } })).status).toBe(200);
    return d.code as string;
  }

  it("takes a reported taker out of the maker's board, the record and the rating, and the maker stays", async () => {
    const m = await signIn(), t1 = await signIn(), t2 = await signIn();
    const code = await openDuel(m, [t1, t2]);
    expect((await report(m, { kind: "open", id: code, handle: t1.u.handle, reason: "bot" })).status).toBe(200);
    expect((await desk()).map((r) => [r.kind, r.handle, r.id])).toEqual([["open", t1.u.handle, code]]);
    expect((await decide({ kind: "open", id: code, handle: t1.u.handle, action: "remove" })).status).toBe(200);
    expect(await desk()).toEqual([]);
    const board = (await call("GET", `/duels/open/${code}`, { h: m.h })).body;
    expect(board.runs.map((r: any) => r.handle)).toEqual([t2.u.handle]);
    expect(await rated(t1)).toEqual([]);
    expect(await rated(t2)).toHaveLength(1);
    expect(await rated(m)).toHaveLength(1);
    expect((await call("GET", `/duels/record/${t1.u.handle}`, { h: m.h })).body).toMatchObject({ mine: 0, theirs: 0, results: [] });
    expect((await call("GET", `/duels/record/${t2.u.handle}`, { h: m.h })).body).toMatchObject({ results: [{ kind: "open" }] });
  });

  it("ends a duel whose maker's run is removed, with its results and the maker's rating", async () => {
    const m = await signIn(), t = await signIn();
    const code = await openDuel(m, [t]);
    await report(t, { kind: "open", id: code, handle: m.u.handle, reason: "impossible" });
    expect((await decide({ kind: "open", id: code, handle: m.u.handle, action: "remove" })).status).toBe(200);
    expect(await rated(m)).toEqual([]);
    expect(await rated(t)).toHaveLength(1);
    expect((await call("GET", `/duels/record/${m.u.handle}`, { h: t.h })).body).toMatchObject({ mine: 0, theirs: 0, results: [] });
    expect((await call("GET", `/duels/open/${code}`, { h: t.h })).status).toBe(404);
    expect((await decide({ kind: "open", id: code, handle: m.u.handle, action: "remove" })).status).toBe(404);
  });

  it("refuses a report by a stranger, of oneself, and of someone with no run there", async () => {
    const m = await signIn(), t = await signIn(), x = await signIn();
    const code = await openDuel(m, [t]);
    expect((await report(x, { kind: "open", id: code, handle: m.u.handle, reason: "bot" })).status).toBe(404);
    expect((await report(t, { kind: "open", id: code, handle: t.u.handle, reason: "bot" })).status).toBe(400);
    expect((await report(t, { kind: "open", id: code, handle: x.u.handle, reason: "bot" })).status).toBe(404);
  });
});

describe("Remove on a duel run", () => {
  it("leaves the duel's result, replay and record", async () => {
    const a = await signIn(), b = await signIn();
    const id = await friendsDuel(a, b);
    const seen = (u: Who) => call("GET", `/duels/${id}`, { h: u.h });
    expect((await seen(a)).body.theirs).not.toBeNull();
    expect((await call("GET", `/duels/${id}/replay`, { h: a.h })).status).toBe(200);
    expect((await call("GET", `/duels/record/${b.u.handle}`, { h: a.h })).body).toMatchObject({ mine: 1, theirs: 0, results: [{ kind: "duel" }] });

    await report(b, { kind: "duel", id, handle: a.u.handle, reason: "impossible" });
    expect((await decide({ kind: "duel", id, handle: a.u.handle, action: "remove" })).status).toBe(200);

    expect(await desk()).toEqual([]);
    expect((await seen(a)).body).toMatchObject({ theirs: null });
    expect((await seen(b)).body).toMatchObject({ theirs: null });
    expect((await call("GET", `/duels/${id}/replay`, { h: b.h })).status).toBe(404);
    expect((await call("GET", `/duels/record/${b.u.handle}`, { h: a.h })).body).toMatchObject({ mine: 0, theirs: 0, ties: 0, results: [] });
    expect((await report(b, { kind: "duel", id, handle: a.u.handle, reason: "bot" })).status).toBe(404);
  });
});

describe("a reported public page", () => {
  const page = (who: Who, on = true) => on
    ? call("PUT", "/me/public", { h: who.h, body: { profileId: "11111111-2222-4333-8444-555555555555", summary: { streakDays: 1 } } })
    : call("DELETE", "/me/public", { h: who.h });
  it("is one report for each reporter, on the desk while the page is on, and Clear lets it stand", async () => {
    const [a, b, c] = [await signIn(), await signIn(), await signIn()];
    const send = (who: Who, reason = "bot", handle = a.u.handle) => report(who, { kind: "page", handle, reason });
    expect((await send(b)).status).toBe(404); // no page yet reads as no page
    await page(a);
    expect((await send(b)).status).toBe(200);
    expect((await send(b, "other")).status).toBe(200);
    expect((await send(c, "impossible")).status).toBe(200);
    expect((await send(a)).status).toBe(400);
    expect((await send(b, "words of my own")).status).toBe(400);
    expect((await send(b, "bot", "NoSuchPerson1")).status).toBe(404);
    const rows = await desk();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ kind: "page", handle: a.u.handle, watch: `/u/${a.u.handle}`, reports: 2, reasons: { bot: 0, impossible: 1, other: 1 } });
    expect((await call("GET", "/desk/count", { h: owner.h })).body.reports).toBe(1);
    await page(a, false);
    expect(await desk()).toHaveLength(0);
    await page(a);
    expect((await decide({ kind: "page", id: "page", handle: a.u.handle, action: "remove" })).status).toBe(400);
    expect((await decide({ kind: "page", id: "page", handle: a.u.handle, action: "clear" })).status).toBe(200);
    expect(await desk()).toHaveLength(0);
    await send(c, "bot");
    expect((await desk())[0]).toMatchObject({ reports: 1, reasons: { bot: 1 } });
  });
});
