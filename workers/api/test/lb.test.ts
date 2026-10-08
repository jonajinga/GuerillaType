import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { rankedText, utcDay, dailySeed } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { decodeLog, fromBase64Url } from "../../../src/assets/js/share/codec.js";
import { analyseRun } from "../../../src/assets/js/engine/metrics.js";
import {
  anonHeaders, call, claimFor, clearAll, honestSubmission, pack, putEntry, signIn, ticketFor, typeRun, type Entry,
} from "./social-helpers.js";

beforeEach(clearAll);

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);

describe("POST /lb/ticket", () => {
  it("issues a signed ticket with a seed, recorded as one nonce row", async () => {
    const { u, h } = await signIn();
    const r = await call("POST", "/lb/ticket", h, { board: "time-60" });
    expect(r.status).toBe(200);
    const t = await r.json<any>();
    expect(t.board).toBe("time-60");
    expect(t.period).toBe("all");
    expect(Number.isInteger(t.seed)).toBe(true);
    expect(Date.parse(t.expiresAt) - Date.parse(t.issuedAt)).toBe(600_000);
    expect(t.ticket).toMatch(/^[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+$/);
    const rows = await env.DB.prepare("SELECT * FROM lb_tickets WHERE user_id = ?").bind(u.id).all();
    expect(rows.results).toHaveLength(1);
  });

  it("gives the daily board the date's seed, the same for everyone", async () => {
    const a = await signIn();
    const b = await signIn();
    const ta = await (await call("POST", "/lb/ticket", a.h, { board: "daily" })).json<any>();
    const tb = await (await call("POST", "/lb/ticket", b.h, { board: "daily" })).json<any>();
    expect(ta.period).toBe(utcDay(Date.now()));
    expect(ta.seed).toBe(dailySeed(ta.period));
    expect(tb.seed).toBe(ta.seed);
  });

  it("needs a session, a trusted origin, a real board and an account a day old", async () => {
    expect((await call("POST", "/lb/ticket", { Origin: "https://guerillatype.com" }, { board: "time-15" })).status).toBe(401);
    const { token, h } = await signIn();
    const cookieOnly = { Cookie: `__Host-gt_session=${token}`, Origin: "https://evil.example" };
    expect((await call("POST", "/lb/ticket", cookieOnly, { board: "time-15" })).status).toBe(403);
    const bad = await call("POST", "/lb/ticket", h, { board: "time-30" });
    expect(bad.status).toBe(400);
    expect((await bad.json<any>()).error).toBe("bad_board");
    const young = await signIn(3_600_000);
    const r = await call("POST", "/lb/ticket", young.h, { board: "time-15" });
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("account_too_new");
  });
});

describe("tickets at submit", () => {
  it("refuses a tampered signature", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    const [body, sig] = s.t.ticket.split(".");
    const flipped = sig!.slice(0, -1) + (sig!.endsWith("A") ? "B" : "A");
    const r = await submit(h, { ...s.body, ticket: `${body}.${flipped}` });
    expect(r.status).toBe(400);
    expect((await r.json<any>()).error).toBe("bad_ticket");
  });

  it("refuses a ticket issued to someone else", async () => {
    const a = await signIn();
    const b = await signIn();
    const s = await honestSubmission(a.u.id, "words-50");
    const r = await submit(b.h, s.body);
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("wrong_ticket");
  });

  it("refuses an expired ticket", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50", { agoMs: 11 * 60_000 });
    const r = await submit(h, s.body);
    expect(r.status).toBe(410);
    expect((await r.json<any>()).error).toBe("ticket_expired");
  });

  it("is single use: the second submission of a ticket is refused", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    const again = await submit(h, s.body);
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("ticket_used");
    // And a refused run spends its ticket too.
    const s2 = await honestSubmission(u.id, "words-50", { seed: 3 });
    const r = await submit(h, { ...s2.body, claimed: { ...s2.body.claimed, wpm: s2.body.claimed.wpm + 10 } });
    expect((await r.json<any>()).accepted).toBe(false);
    expect((await submit(h, s2.body)).status).toBe(409);
  });

  it("is for one board: naming another board is refused, and a log typed for another board's text fails", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    const r = await submit(h, { ...s.body, board: "time-15" });
    expect(r.status).toBe(400);
    expect((await r.json<any>()).error).toBe("wrong_board");

    // A time-15 ticket spent on a words-50 run typed against words-50 text.
    const t = await ticketFor(u.id, "time-15");
    const other = await ticketFor(u.id, "words-50");
    const log = typeRun(rankedText("words-50", other.seed), "words-50");
    const res = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", other.seed) })).json<any>();
    expect(res.accepted).toBe(false);
  });

  it("an unspent ticket is swept an hour after it expired; a fresh one is not", async () => {
    const { u } = await signIn();
    await ticketFor(u.id, "time-15", 11 * 60_000);
    await ticketFor(u.id, "time-15", 0);
    await runSweep(env);
    const { results } = await env.DB.prepare("SELECT issued_at FROM lb_tickets").all<any>();
    expect(results).toHaveLength(1);
  });
});

describe("POST /lb/submit", () => {
  it("accepts an honest words run and puts the SERVER's numbers on the board", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    const r = await submit(h, s.body);
    expect(r.status).toBe(200);
    const out = await r.json<any>();
    expect(out.accepted).toBe(true);
    expect(out.improved).toBe(true);
    expect(out.rank).toBe(1);
    expect(out.board).toBe("words-50");
    expect(out.period).toBe("all");
    expect(Math.abs(out.best.wpm - s.body.claimed.wpm)).toBeLessThan(0.01);
    expect(out.computed.wpm).toBe(out.best.wpm);
    const row = await env.DB.prepare("SELECT * FROM lb_entries WHERE user_id = ?").bind(u.id).first<any>();
    expect(row.seed).toBe(s.t.seed);
    expect(row.proof_key).toBe(`u/${u.id}/lb/words-50/all/${s.t.nonce}.bin`);
    const obj = await env.SYNC.get(row.proof_key);
    expect(obj).not.toBeNull();
    expect(decodeLog(new Uint8Array(await obj!.arrayBuffer())).entries).toEqual(s.log);
  });

  it("accepts an honest time run", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-15");
    const out = await (await submit(h, s.body)).json<any>();
    expect(out.accepted).toBe(true);
    expect(out.best.ms).toBe(15000);
  });

  it("accepts an honest daily run on today's board", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "daily", { agoMs: 60_000 });
    const out = await (await submit(h, s.body)).json<any>();
    expect(out.accepted).toBe(true);
    expect(out.period).toBe(utcDay(Date.now() - 60_000));
  });

  it("refuses a truncated run", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "words-50");
    const full = typeRun(rankedText("words-50", t.seed), "words-50");
    const cut = full.slice(0, Math.floor(full.length * 0.6));
    const out = await (await submit(h, { ticket: t.ticket, log: pack(cut), claimed: claimFor(cut, "words-50", t.seed) })).json<any>();
    expect(out.accepted).toBe(false);
    expect(out.reason).toBe("short");

    // A time run cut in half: claiming the full run's numbers is a
    // mismatch, and claiming the half's honest time is short.
    const tt = await ticketFor(u.id, "time-15");
    const whole = typeRun(rankedText("time-15", tt.seed), "time-15");
    const half = whole.slice(0, Math.floor(whole.length / 2));
    const a = await (await submit(h, { ticket: tt.ticket, log: pack(half), claimed: claimFor(whole, "time-15", tt.seed) })).json<any>();
    expect(a.accepted).toBe(false);
    expect(a.reason).toBe("mismatch");
    const tt2 = await ticketFor(u.id, "time-15");
    const half2 = typeRun(rankedText("time-15", tt2.seed), "time-15");
    const halfLog = half2.slice(0, Math.floor(half2.length / 2));
    const lastAt = halfLog.reduce((s, e) => s + e[1], 0);
    const v = analyseRun(halfLog, rankedText("time-15", tt2.seed), { ms: lastAt });
    const b = await (await submit(h, { ticket: tt2.ticket, log: pack(halfLog), claimed: { wpm: v.wpm, raw: v.raw, acc: v.accuracy, ms: lastAt } })).json<any>();
    expect(b.accepted).toBe(false);
    expect(b.reason).toBe("short");
  });

  it("refuses runs too fast to be human", async () => {
    const { u, h } = await signIn();
    // A metronome: every key exactly 60 ms apart, 200 wpm, under the
    // speed cap, so only the rhythm gives it away.
    const t = await ticketFor(u.id, "words-50");
    const even = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0, gap: () => 60 });
    const a = await (await submit(h, { ticket: t.ticket, log: pack(even), claimed: claimFor(even, "words-50", t.seed) })).json<any>();
    expect(a.accepted).toBe(false);
    expect(a.reason).toBe("bot");
    expect(a.flags).toContain("bot_even");

    const t2 = await ticketFor(u.id, "words-50");
    const blur = typeRun(rankedText("words-50", t2.seed), "words-50", { errRate: 0, gap: (r) => 5 + Math.floor(r() * 30) });
    const b = await (await submit(h, { ticket: t2.ticket, log: pack(blur), claimed: claimFor(blur, "words-50", t2.seed) })).json<any>();
    expect(b.accepted).toBe(false);
    expect(b.flags).toEqual(expect.arrayContaining(["bot_median", "speed"]));
  });

  it("refuses a log typed against the wrong text", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "words-50");
    const wrongSeed = (t.seed + 1) >>> 0;
    const log = typeRun(rankedText("words-50", wrongSeed), "words-50");
    const out = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", wrongSeed) })).json<any>();
    expect(out.accepted).toBe(false);
    expect(out.flags).toContain("accuracy");
  });

  it("refuses claimed numbers that do not match the replay", async () => {
    const { u, h } = await signIn();
    for (const [field, delta] of [["wpm", 1.5], ["raw", -2], ["acc", 3]] as const) {
      const s = await honestSubmission(u.id, "words-50");
      const claimed = { ...s.body.claimed, [field]: (s.body.claimed as any)[field] + delta };
      const out = await (await submit(h, { ...s.body, claimed })).json<any>();
      expect(out.accepted, field).toBe(false);
      expect(out.reason, field).toBe("mismatch");
    }
    // Within a word a minute is the same run.
    const s = await honestSubmission(u.id, "words-50");
    const ok = await (await submit(h, { ...s.body, claimed: { ...s.body.claimed, wpm: s.body.claimed.wpm + 0.4 } })).json<any>();
    expect(ok.accepted).toBe(true);
  });

  it("refuses settings that make a run easier", async () => {
    const { u, h } = await signIn();
    // Says so: a non-zero settings mask.
    const s = await honestSubmission(u.id, "words-50");
    const a = await (await submit(h, { ...s.body, prefs: 4 })).json<any>();
    expect(a.accepted).toBe(false);
    expect(a.reason).toBe("settings");

    // Does not say so: typed with "forgive errors", dropping a letter in
    // every other word and claiming what the forgiving engine showed.
    const t = await ticketFor(u.id, "words-50");
    const target = rankedText("words-50", t.seed);
    const log: Entry[] = [];
    let word = 0, dropped = false;
    for (const ch of Array.from(target)) {
      if (ch === " ") { word++; dropped = false; }
      else if (word % 2 === 0 && !dropped && log.length && log[log.length - 1]![0] !== " ") { dropped = true; continue; }
      log.push([ch, log.length ? 120 + (log.length * 37) % 90 : 0]);
    }
    const forgiving = analyseRun(log, target, { prefs: { forgiveErrors: true } });
    const b = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: { wpm: forgiving.wpm, raw: forgiving.raw, acc: forgiving.accuracy, ms: forgiving.ms } })).json<any>();
    expect(b.accepted).toBe(false);
    expect(["mismatch", "accuracy", "short"]).toContain(b.reason);
  });

  it("refuses an account younger than 24 hours", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(new Date().toISOString(), u.id).run();
    const r = await submit(h, s.body);
    expect(r.status).toBe(403);
    expect((await r.json<any>()).error).toBe("account_too_new");
  });

  it("refuses a run that took longer than its ticket has existed", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-15", { agoMs: 5_000 });
    const out = await (await submit(h, s.body)).json<any>();
    expect(out.accepted).toBe(false);
    expect(out.reason).toBe("too_quick");
  });

  it("refuses a malformed or coarse log, and a paused run", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    expect((await (await submit(h, { ...s.body, log: "@@@" })).json<any>()).reason).toBe("bad_log");
    const s2 = await honestSubmission(u.id, "words-50");
    const { encodeLog, toBase64Url } = await import("../../../src/assets/js/share/codec.js");
    const coarse = toBase64Url(encodeLog(s2.log, { quantum: 8 }));
    expect((await (await submit(h, { ...s2.body, log: coarse })).json<any>()).reason).toBe("bad_log");
    const s3 = await honestSubmission(u.id, "words-50");
    const paused: Entry[] = [...s3.log.slice(0, 40), ["\u0003", 300], ...s3.log.slice(40)];
    expect((await (await submit(h, { ...s3.body, log: pack(paused) })).json<any>()).reason).toBe("paused");
  });

  it("refuses a body over 64 KB and one without the parts", async () => {
    const { h } = await signIn();
    const big = await submit(h, JSON.stringify({ ticket: "x", log: "A".repeat(70 * 1024), claimed: {} }));
    expect(big.status).toBe(413);
    expect((await submit(h, { ticket: "x" })).status).toBe(400);
  });

  it("keeps the best run only, and its proof", async () => {
    const { u, h } = await signIn();
    const slowGap = (r: () => number) => 160 + Math.floor(r() * 120);
    const fastGap = (r: () => number) => 80 + Math.floor(r() * 100);
    const send = async (gap: (r: () => number) => number) => {
      const t = await ticketFor(u.id, "words-50");
      const log = typeRun(rankedText("words-50", t.seed), "words-50", { gap });
      return (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", t.seed) })).json<any>();
    };
    const first = await send(fastGap);
    expect(first.improved).toBe(true);
    const firstKey = (await env.DB.prepare("SELECT proof_key FROM lb_entries WHERE user_id = ?").bind(u.id).first<any>()).proof_key;

    const slower = await send(slowGap);
    expect(slower.accepted).toBe(true);
    expect(slower.improved).toBe(false);
    expect(slower.best.wpm).toBe(first.best.wpm);
    let listed = await env.SYNC.list({ prefix: `u/${u.id}/lb/` });
    expect(listed.objects.map((o) => o.key)).toEqual([firstKey]);

    const faster = await send(() => 70);
    // An even 70 ms rhythm is a metronome; use a fast but human rhythm.
    expect(faster.accepted).toBe(false);
    const quicker = await send((r) => 60 + Math.floor(r() * 80));
    expect(quicker.improved).toBe(true);
    expect(quicker.best.wpm).toBeGreaterThan(first.best.wpm);
    listed = await env.SYNC.list({ prefix: `u/${u.id}/lb/` });
    expect(listed.objects).toHaveLength(1);
    expect(listed.objects[0]!.key).not.toBe(firstKey);
    const rows = await env.DB.prepare("SELECT * FROM lb_entries WHERE user_id = ?").bind(u.id).all();
    expect(rows.results).toHaveLength(1);
  });

  it("ranks against the board", async () => {
    const { u, h } = await signIn();
    const other = await signIn();
    await putEntry(other.u.id, "words-50", "all", 400, "2026-01-01T00:00:00.000Z");
    const out = await (await submit(h, (await honestSubmission(u.id, "words-50")).body)).json<any>();
    expect(out.rank).toBe(2);
  });
});

describe("CPU budget", () => {
  it("replays a 600-key run well under 5 ms", async () => {
    const target = rankedText("time-60", 4242);
    const log: Entry[] = Array.from(target).slice(0, 600).map((ch, i) => [ch, i ? 60 + (i * 37) % 120 : 0]);
    for (let i = 0; i < 10; i++) verifyRun({ target, log, board: "time-60" });
    /* Inside workerd the clock only moves across I/O, so time a batch of
       replays bracketed by a round trip to D1, and subtract a round trip
       on its own. */
    const tick = () => env.DB.prepare("SELECT 1").first();
    await tick();
    const a0 = Date.now(); await tick(); const io = Date.now() - a0;
    const N = 200;
    const t0 = Date.now();
    for (let i = 0; i < N; i++) verifyRun({ target, log, board: "time-60" });
    await tick();
    const total = Date.now() - t0;
    // The clock did move, so the figure below is a measurement.
    expect(total).toBeGreaterThan(0);
    const per = Math.max(0, total - io) / N;
    expect(per).toBeLessThan(2);
  });
});

describe("GET /lb/:board", () => {
  it("orders by speed, earlier run first on a tie, with ranks, handles and proof links; public and cached", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await putEntry(a.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z", "k");
    await putEntry(b.u.id, "time-60", "all", 120, "2026-02-02T00:00:00.000Z");
    await putEntry(c.u.id, "time-60", "all", 90, "2026-01-01T00:00:00.000Z");
    await env.DB.prepare("INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, 'p_abcd', '{}', ?)")
      .bind(b.u.id, new Date().toISOString()).run();
    const r = await call("GET", "/lb/time-60", anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=60");
    const out = await r.json<any>();
    expect(out.period).toBe("all");
    expect(out.me).toBeUndefined();
    expect(out.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, b.u.handle], [2, c.u.handle], [3, a.u.handle]]);
    expect(out.entries[0].public).toBe(true);
    expect(out.entries[1].public).toBe(false);
    expect(out.entries[2].proof).toBe(`/lb/time-60/proof/${encodeURIComponent(a.u.handle)}?period=all`);
    expect(out.entries[0].proof).toBeNull();
    expect(Object.keys(out.entries[0]).sort()).toEqual(["acc", "at", "consistency", "handle", "ms", "proof", "public", "rank", "raw", "wpm"]);
  });

  it("is private when signed in, and adds my entry and rank even outside the top 100", async () => {
    const me = await signIn();
    const stmts = [];
    for (let i = 0; i < 100; i++) {
      const id = `filler-${i}`;
      stmts.push(env.DB.prepare("INSERT INTO users (id, email, handle, created_at, updated_at) VALUES (?, ?, ?, ?, ?)")
        .bind(id, `${id}@x.test`, `Filler${i}`, "2026-01-01T00:00:00Z", "2026-01-01T00:00:00Z"));
      stmts.push(env.DB.prepare(`INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, seed)
        VALUES ('words-50', 'all', ?, ?, 0, 99, 80, 1000, '2026-01-01T00:00:00Z', 1)`).bind(id, 100 + i));
    }
    await env.DB.batch(stmts);
    await putEntry(me.u.id, "words-50", "all", 50, "2026-03-01T00:00:00.000Z");
    const r = await call("GET", "/lb/words-50", me.h);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    const out = await r.json<any>();
    expect(out.entries).toHaveLength(100);
    expect(out.me.rank).toBe(101);
    expect(out.me.handle).toBe(me.u.handle);
    const none = await signIn();
    expect((await (await call("GET", "/lb/words-50", none.h)).json<any>()).me).toBeNull();
  });

  it("serves the daily board by UTC date, today by default", async () => {
    const a = await signIn(), b = await signIn();
    const today = utcDay(Date.now());
    const yesterday = utcDay(Date.now() - 86_400_000);
    await putEntry(a.u.id, "daily", today, 80, new Date().toISOString());
    await putEntry(b.u.id, "daily", yesterday, 99, new Date().toISOString());
    const now = await (await call("GET", "/lb/daily", anonHeaders())).json<any>();
    expect(now.period).toBe(today);
    expect(now.entries.map((e: any) => e.handle)).toEqual([a.u.handle]);
    const past = await (await call("GET", `/lb/daily?period=${yesterday}`, anonHeaders())).json<any>();
    expect(past.entries.map((e: any) => e.handle)).toEqual([b.u.handle]);
    expect((await call("GET", "/lb/daily?period=all", anonHeaders())).status).toBe(400);
    expect((await call("GET", "/lb/daily?period=2026-02-30", anonHeaders())).status).toBe(400);
    expect((await call("GET", "/lb/time-60?period=2026-01-01", anonHeaders())).status).toBe(400);
    expect((await call("GET", "/lb/nope", anonHeaders())).status).toBe(404);
  });

  it("filters to me and my mutual follows with friends=1, which needs a session", async () => {
    const me = await signIn(), friend = await signIn(), fan = await signIn(), stranger = await signIn();
    for (const [x, w] of [[me, 70], [friend, 80], [fan, 90], [stranger, 100]] as const) {
      await putEntry(x.u.id, "time-15", "all", w, "2026-02-01T00:00:00.000Z");
    }
    await call("POST", `/friends/${friend.u.handle}`, me.h);
    await call("POST", `/friends/${me.u.handle}`, friend.h);
    await call("POST", `/friends/${me.u.handle}`, fan.h);          // not mutual
    expect((await call("GET", "/lb/time-15?friends=1", anonHeaders())).status).toBe(401);
    const out = await (await call("GET", "/lb/time-15?friends=1", me.h)).json<any>();
    expect(out.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, friend.u.handle], [2, me.u.handle]]);
    expect(out.me.rank).toBe(2);
  });

  it("hides the entries of people I blocked, for me only, keeping board ranks", async () => {
    const me = await signIn(), pest = await signIn(), other = await signIn();
    await putEntry(pest.u.id, "time-15", "all", 100, "2026-02-01T00:00:00.000Z");
    await putEntry(other.u.id, "time-15", "all", 90, "2026-02-01T00:00:00.000Z");
    await call("POST", `/blocks/${pest.u.handle}`, me.h);
    const mine = await (await call("GET", "/lb/time-15", me.h)).json<any>();
    expect(mine.entries.map((e: any) => [e.rank, e.handle])).toEqual([[2, other.u.handle]]);
    const theirs = await (await call("GET", "/lb/time-15", other.h)).json<any>();
    expect(theirs.entries).toHaveLength(2);
  });
});

describe("GET /lb/:board/proof/:handle", () => {
  it("returns the stored log, seed and text, which replay to the entry's numbers", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-15");
    const accepted = await (await submit(h, s.body)).json<any>();
    const r = await call("GET", `/lb/time-15/proof/${u.handle}?period=all`, anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=60");
    const p = await r.json<any>();
    expect(p.seed).toBe(s.t.seed);
    expect(p.text).toBe(rankedText("time-15", s.t.seed));
    expect(p.prefs).toBe(0);
    const v = verifyRun({ target: p.text, log: decodeLog(fromBase64Url(p.log)).entries, board: "time-15" });
    expect(Math.round(v.wpm * 100) / 100).toBe(accepted.best.wpm);
    expect((await call("GET", `/lb/time-60/proof/${u.handle}`, anonHeaders())).status).toBe(404);
  });
});

describe("DELETE /lb/me", () => {
  it("removes every entry and proof of mine and nobody else's", async () => {
    const me = await signIn(), other = await signIn();
    await submit(me.h, (await honestSubmission(me.u.id, "words-50")).body);
    await submit(me.h, (await honestSubmission(me.u.id, "time-15")).body);
    await submit(other.h, (await honestSubmission(other.u.id, "words-50")).body);
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/lb/` })).objects).toHaveLength(2);
    const r = await call("DELETE", "/lb/me", me.h);
    expect(r.status).toBe(200);
    expect((await r.json<any>()).removed).toBe(2);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/lb/` })).objects).toHaveLength(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(other.u.id).first<any>()).n).toBe(1);
    expect((await env.SYNC.list({ prefix: `u/${other.u.id}/lb/` })).objects).toHaveLength(1);
    expect((await call("DELETE", "/lb/me", { Authorization: me.h.Authorization! })).status).toBe(200);
  });
});

describe("POST /lb/report", () => {
  it("records one report per reporter per entry, and caps reports per day", async () => {
    const me = await signIn();
    const targets = [];
    for (let i = 0; i < 11; i++) {
      const t = await signIn();
      await putEntry(t.u.id, "time-60", "all", 100 + i, "2026-02-01T00:00:00.000Z");
      targets.push(t);
    }
    const rep = (handle: string, reason = "bot") => call("POST", "/lb/report", me.h, { board: "time-60", period: "all", handle, reason });
    expect((await rep(targets[0]!.u.handle)).status).toBe(200);
    expect((await rep(targets[0]!.u.handle, "impossible")).status).toBe(200);
    const rows = await env.DB.prepare("SELECT * FROM lb_flags").all<any>();
    expect(rows.results).toHaveLength(1);
    expect(rows.results[0].reason).toBe("impossible");
    for (let i = 1; i < 10; i++) expect((await rep(targets[i]!.u.handle)).status).toBe(200);
    const capped = await rep(targets[10]!.u.handle);
    expect(capped.status).toBe(429);
    expect((await capped.json<any>()).error).toBe("rate_limited");
  });

  it("refuses bad input, unknown entries and reporting yourself", async () => {
    const me = await signIn(), t = await signIn();
    await putEntry(me.u.id, "time-60", "all", 50, "2026-02-01T00:00:00.000Z");
    const rep = (b: any) => call("POST", "/lb/report", me.h, b);
    expect((await rep({ board: "time-60", period: "all", handle: t.u.handle, reason: "bot" })).status).toBe(404);
    expect((await rep({ board: "time-60", period: "all", handle: me.u.handle, reason: "bot" })).status).toBe(400);
    expect((await rep({ board: "time-60", period: "all", handle: t.u.handle, reason: "rude words" })).status).toBe(400);
    expect((await rep({ board: "x", period: "all", handle: t.u.handle, reason: "bot" })).status).toBe(400);
    expect((await call("POST", "/lb/report", { Origin: "https://guerillatype.com" }, { board: "time-60", period: "all", handle: t.u.handle, reason: "bot" })).status).toBe(401);
  });

  it("is behind the per-account request limiter", async () => {
    const me = await signIn();
    let last = 0;
    for (let i = 0; i < 61; i++) {
      last = (await call("POST", "/lb/report", me.h, { board: "time-60", period: "all", handle: "NoSuchHandle000", reason: "bot" })).status;
    }
    expect(last).toBe(429);
  });
});

