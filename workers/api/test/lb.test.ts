import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { roomInMinute } from "./minute.js";
import { runSweep } from "../src/sweep.js";
import { rankedText, utcDay, dailySeed, periodOf, shiftPeriod, useRankedWords } from "../../../src/assets/js/engine/ranked.js";
import PL_WORDS from "../../../src/assets/js/engine/ranked-words/pl.js";
import RANKED_PASSAGES from "../../../src/assets/js/engine/ranked-passages.js";
import RANKED_FACTS from "../../../src/assets/js/engine/ranked-facts/all.js";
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

  it("needs a session, a trusted origin and a real board, and no account age", async () => {
    expect((await call("POST", "/lb/ticket", { Origin: "https://guerillatype.com" }, { board: "time-15" })).status).toBe(401);
    const { token, h } = await signIn();
    const cookieOnly = { Cookie: `__Host-gt_session=${token}`, Origin: "https://evil.example" };
    expect((await call("POST", "/lb/ticket", cookieOnly, { board: "time-15" })).status).toBe(403);
    const bad = await call("POST", "/lb/ticket", h, { board: "time-31" });
    expect(bad.status).toBe(400);
    expect((await bad.json<any>()).error).toBe("bad_board");
    /* Runs post themselves (23 November 2026): an account made a
       minute ago gets a ticket, and its answer carries no wait. */
    const young = await signIn(60_000);
    const r = await call("POST", "/lb/ticket", young.h, { board: "time-15" });
    expect(r.status).toBe(200);
    const t = await r.json<any>();
    expect(typeof t.ticket).toBe("string");
    expect(t.wait).toBeUndefined();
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

  it("an unspent ticket is swept once the longest ticket would have expired; a fresh one is not", async () => {
    const { u } = await signIn();
    await ticketFor(u.id, "time-15", 46 * 60_000);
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
    const row = await env.DB.prepare("SELECT * FROM lb_entries WHERE user_id = ? AND period = 'all'").bind(u.id).first<any>();
    expect(row.seed).toBe(s.t.seed);
    expect(row.proof_key).toBe(`u/${u.id}/lb/words-50/${s.t.nonce}.bin`);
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

  /* The flag limit is 285 wpm (engine/limits.js, FLAG_WPM; raised from
     250 on November 22, 2026): the boards refuse what the run flag flags.
     A run that fast is taken for the owner's review (release 246). The
     gaps cycle through four values so their spread is a hand's, not a
     metronome's (verify.js, bot_shape). */
  it("accepts a clean run just under 285 wpm and refuses one just over it", async () => {
    const { u, h } = await signIn();
    const cycle = (...g: number[]) => { let i = 0; return () => g[i++ % g.length]!; };
    const t = await ticketFor(u.id, "words-50");
    const under = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0, gap: cycle(27, 37, 49, 59) });
    const a = await (await submit(h, { ticket: t.ticket, log: pack(under), claimed: claimFor(under, "words-50", t.seed) })).json<any>();
    expect(a.accepted).toBe(true);
    expect(a.pending).toBe(true);
    expect(a.computed.wpm).toBeGreaterThan(250);
    expect(a.computed.wpm).toBeLessThanOrEqual(285);

    const t2 = await ticketFor(u.id, "words-50");
    const over = typeRun(rankedText("words-50", t2.seed), "words-50", { errRate: 0, gap: cycle(25, 35, 47, 57) });
    const b = await (await submit(h, { ticket: t2.ticket, log: pack(over), claimed: claimFor(over, "words-50", t2.seed) })).json<any>();
    expect(b.accepted).toBe(false);
    expect(b.reason).toBe("speed");
    expect(b.flags).toEqual(["speed"]);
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

  it("561: posts whole-word speed, and takes a claim made by the rule before from a page loaded earlier", async () => {
    const { u, h } = await signIn();
    const board = "time-15";
    const pick = async () => {
      for (let seed = 1; seed < 40; seed++) {
        const t = await ticketFor(u.id, board);
        const log = typeRun(rankedText(board, t.seed), board, { seed, errRate: 0 });
        const v = verifyRun({ target: rankedText(board, t.seed), log, board });
        /* The bell cut a word off, so the two rules differ. */
        if ("charsWpm" in v && v.charsWpm - v.wpm > 1.5) return { t, log, v, cw: v.charsWpm };
      }
      return null;
    };
    const a = await pick();
    expect(a).not.toBeNull();
    const old = { ...claimFor(a!.log, board, a!.t.seed), wpm: a!.cw };
    const out = await (await submit(h, { ticket: a!.t.ticket, log: pack(a!.log), claimed: old })).json<any>();
    expect(out.accepted).toBe(true);
    expect(out.computed.wpm).toBeCloseTo(a!.v.wpm, 1);
    expect(out.computed.wpm).toBeLessThan(a!.cw - 1);
  });

  it("keeps the consistency each age of page showed: the last word counts only where the claim says so", async () => {
    const { u, h } = await signIn();
    const now = await honestSubmission(u.id, "words-50");
    const target = rankedText("words-50", now.t.seed);
    const has = verifyRun({ target, log: now.log, board: "words-50" }).consistency!;
    const had = verifyRun({ target, log: now.log, board: "words-50", lastWord: false }).consistency!;
    expect(has).not.toBeCloseTo(had, 4);
    const a = await (await submit(h, { ...now.body, claimed: { ...now.body.claimed, lastWord: true } })).json<any>();
    expect(a.accepted).toBe(true);
    expect(a.computed.consistency).toBeCloseTo(has, 2);
    const { u: u2, h: h2 } = await signIn();
    const before = await honestSubmission(u2.id, "words-50");
    const t2 = rankedText("words-50", before.t.seed);
    const b = await (await submit(h2, before.body)).json<any>();
    expect(b.accepted).toBe(true);
    expect(b.computed.consistency).toBeCloseTo(verifyRun({ target: t2, log: before.log, board: "words-50", lastWord: false }).consistency!, 2);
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

  it("places the first run of an account made a moment ago, with nothing typed before", async () => {
    const { u, h } = await signIn(0);
    const s = await honestSubmission(u.id, "words-50");
    const out = await (await submit(h, s.body)).json<any>();
    expect(out.accepted).toBe(true);
    expect(out.rank).toBe(1);
    /* Sent again, the spent ticket is refused: a run is placed once. */
    const again = await submit(h, s.body);
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("ticket_used");
  });

  it("has no /lb/ready any more, and /lb/mine carries no wait", async () => {
    const { h } = await signIn(0);
    expect((await call("GET", "/lb/ready", h)).status).toBe(404);
    const mine = await (await call("GET", "/lb/mine", h)).json<any>();
    expect(mine.wait).toBeUndefined();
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

  it("refuses a body over 256 KB and one without the parts", async () => {
    const { h } = await signIn();
    const big = await submit(h, JSON.stringify({ ticket: "x", log: "A".repeat(260 * 1024), claimed: {} }));
    expect(big.status).toBe(413);
    expect((await submit(h, { ticket: "x" })).status).toBe(400);
  });

  it("keeps the best run only, and its proof", async () => {
    const { u, h } = await signIn();
    const slowGap = (r: () => number) => 140 + Math.floor(r() * 180);
    const fastGap = (r: () => number) => 80 + Math.floor(r() * 100);
    const send = async (gap: (r: () => number) => number) => {
      const t = await ticketFor(u.id, "words-50");
      const log = typeRun(rankedText("words-50", t.seed), "words-50", { gap });
      return (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", t.seed) })).json<any>();
    };
    const first = await send(fastGap);
    expect(first.improved).toBe(true);
    const firstKey = (await env.DB.prepare("SELECT proof_key FROM lb_entries WHERE user_id = ? AND period = 'all'").bind(u.id).first<any>()).proof_key;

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
    // One row in each of the four windows, all on the one proof.
    const rows = await env.DB.prepare("SELECT * FROM lb_entries WHERE user_id = ?").bind(u.id).all<any>();
    expect(rows.results).toHaveLength(4);
    expect(new Set(rows.results.map((x) => x.proof_key))).toEqual(new Set([listed.objects[0]!.key]));
  });

  it("ranks against the board", async () => {
    const { u, h } = await signIn();
    const other = await signIn();
    await putEntry(other.u.id, "words-50", "all", 400, "2026-01-01T00:00:00.000Z");
    const out = await (await submit(h, (await honestSubmission(u.id, "words-50")).body)).json<any>();
    expect(out.rank).toBe(2);
  });

  it("names the run just above on this week's board: the nearest ahead, never someone blocked, and nobody for first place", async () => {
    const { u, h } = await signIn();
    const far = await signIn(), near = await signIn(), behind = await signIn();
    const week = periodOf("week", Date.now())!;
    await putEntry(far.u.id, "words-50", week, 400, "2026-01-01T00:00:00.000Z");
    await putEntry(near.u.id, "words-50", week, 300, "2026-01-01T00:00:00.000Z");
    await putEntry(behind.u.id, "words-50", week, 5, "2026-01-01T00:00:00.000Z");
    const out = await (await submit(h, (await honestSubmission(u.id, "words-50")).body)).json<any>();
    const shown = out.windows.find((w: any) => w.window === "week");
    expect(shown.rank).toBe(3);
    expect(shown.above).toEqual({ handle: near.u.handle, wpm: 300 });
    /* Only the window the card shows carries it. */
    expect(out.windows.filter((w: any) => w.above)).toHaveLength(1);

    /* Someone the person blocked is never named: the next one ahead is. */
    const me = await signIn();
    await call("POST", `/blocks/${near.u.handle}`, me.h);
    const mine = await (await submit(me.h, (await honestSubmission(me.u.id, "words-50")).body)).json<any>();
    expect(mine.windows.find((w: any) => w.window === "week").above.handle).not.toBe(near.u.handle);

    /* First place has nobody above. */
    const top = await signIn();
    const first = await (await submit(top.h, (await honestSubmission(top.u.id, "time-15")).body)).json<any>();
    expect(first.windows.find((w: any) => w.window === "week").rank).toBe(1);
    expect(first.windows.find((w: any) => w.window === "week").above).toBeUndefined();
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
    expect(r.headers.get("Cache-Control")).toBe("private, max-age=60");
    const out = await r.json<any>();
    expect(out.period).toBe("all");
    expect(out.me).toBeUndefined();
    expect(out.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, b.u.handle], [2, c.u.handle], [3, a.u.handle]]);
    expect(out.entries[0].public).toBe(true);
    expect(out.entries[1].public).toBe(false);
    expect(out.entries[2].proof).toBe(`/lb/time-60/proof/${encodeURIComponent(a.u.handle)}?period=all`);
    expect(out.entries[0].proof).toBeNull();
    expect(Object.keys(out.entries[0]).sort()).toEqual(["acc", "at", "consistency", "handle", "layout", "ms", "pic", "proof", "public", "rank", "raw", "wpm"]);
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
    expect(r.headers.get("Cache-Control")).toBe("no-store");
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
    // Two runs, each kept in four windows: two runs removed.
    expect((await r.json<any>()).removed).toBe(2);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(me.u.id).first<any>()).n).toBe(0);
    expect((await env.SYNC.list({ prefix: `u/${me.u.id}/lb/` })).objects).toHaveLength(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(other.u.id).first<any>()).n).toBe(4);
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
    await roomInMinute();
    for (let i = 0; i < 61; i++) {
      last = (await call("POST", "/lb/report", me.h, { board: "time-60", period: "all", handle: "NoSuchHandle000", reason: "bot" })).status;
    }
    expect(last).toBe(429);
  });
});


/* Release 31: windows, a board for each language and layout, near me,
   and the spread behind "faster than N%" (plans/boards.md, L1 to L10). */
describe("release 31: windows, languages and layouts", () => {
  const now = () => Date.now();
  const week = () => periodOf("week", now())!;
  const month = () => periodOf("month", now())!;
  const season = () => periodOf("season", now())!;

  it("keeps a test's run in this week, this month, this season and all time", async () => {
    const { u, h } = await signIn();
    const out = await (await submit(h, (await honestSubmission(u.id, "time-15")).body)).json<any>();
    expect(out.accepted).toBe(true);
    expect(out.period).toBe("all");
    expect(out.windows.map((w: any) => [w.window, w.period, w.improved, w.rank])).toEqual([
      ["week", week(), true, 1], ["month", month(), true, 1], ["season", season(), true, 1], ["all", "all", true, 1],
    ]);
    const rows = await env.DB.prepare("SELECT period FROM lb_entries WHERE user_id = ? ORDER BY period").bind(u.id).all<any>();
    expect(rows.results.map((r) => r.period).sort()).toEqual(["all", month(), season(), week()].sort());
    // The daily board keeps its day only.
    const d = await (await submit(h, (await honestSubmission(u.id, "daily")).body)).json<any>();
    expect(d.windows.map((w: any) => w.window)).toEqual(["day"]);
  });

  it("serves each window by its period, with the reset and the first period that has an entry", async () => {
    const a = await signIn(), b = await signIn();
    await putEntry(a.u.id, "time-60", week(), 80, new Date().toISOString());
    await putEntry(b.u.id, "time-60", "all", 120, "2026-02-02T00:00:00.000Z");
    await putEntry(b.u.id, "time-60", "2026-W10", 120, "2026-03-03T00:00:00.000Z");
    const out = await (await call("GET", `/lb/time-60?period=${week()}`, anonHeaders())).json<any>();
    expect(out.period).toBe(week());
    expect(out.version).toBe(2);
    expect(out.entries.map((e: any) => e.handle)).toEqual([a.u.handle]);
    expect(out.first).toBe("2026-W10");
    expect(Date.parse(out.resetsAt)).toBeGreaterThan(Date.now());
    expect(new Date(out.resetsAt).getUTCDay()).toBe(1);   // a Monday
    expect(out.resetsAt.slice(11)).toBe("00:00:00.000Z");
    const closed = await (await call("GET", `/lb/time-60?period=${shiftPeriod(week(), -1)!}`, anonHeaders())).json<any>();
    expect(closed.resetsAt).toBeNull();
    expect((await (await call("GET", "/lb/time-60", anonHeaders())).json<any>()).period).toBe("all");
    for (const bad of ["2026-W60", "2025-W10", shiftPeriod(week(), 1)!, "2026-13", "2026-Q5", "2026-11-14", "week"]) {
      const r = await call("GET", `/lb/time-60?period=${bad}`, anonHeaders());
      expect(r.status, String(bad)).toBe(400);
    }
    expect((await call("GET", `/lb/time-60?period=${month()}`, anonHeaders())).status).toBe(200);
    expect((await call("GET", `/lb/time-60?period=${season()}`, anonHeaders())).status).toBe(200);
  });

  it("has a board for each test in each language, on that language's words", async () => {
    useRankedWords("pl", PL_WORDS as string[]);
    const { u, h } = await signIn();
    const t = await (await call("POST", "/lb/ticket", h, { board: "words-50-pl" })).json<any>();
    expect(t.board).toBe("words-50-pl");
    const s = await honestSubmission(u.id, "words-50-pl");
    expect(rankedText("words-50-pl", s.t.seed).split(" ").every((w) => (PL_WORDS as string[]).includes(w))).toBe(true);
    const out = await (await submit(h, s.body)).json<any>();
    expect(out.accepted).toBe(true);
    const pl = await (await call("GET", `/lb/words-50-pl?period=${week()}`, anonHeaders())).json<any>();
    expect(pl.entries.map((e: any) => e.handle)).toEqual([u.handle]);
    const en = await (await call("GET", `/lb/words-50?period=${week()}`, anonHeaders())).json<any>();
    expect(en.entries).toEqual([]);
  });

  it("states the run's layout on the entry and keeps a board for each layout", async () => {
    const a = await signIn(), b = await signIn();
    const sa = await honestSubmission(a.u.id, "words-50");
    expect((await (await submit(a.h, { ...sa.body, layout: "dvorak" })).json<any>()).layout).toBe("dvorak");
    const sb = await honestSubmission(b.u.id, "words-50", { seed: 9 });
    await submit(b.h, { ...sb.body, layout: "qwerty" });
    const all = await (await call("GET", `/lb/words-50?period=${week()}`, anonHeaders())).json<any>();
    expect(all.entries.map((e: any) => e.layout).sort()).toEqual(["dvorak", "qwerty"]);
    const dv = await (await call("GET", `/lb/words-50?period=${week()}&layout=dvorak`, anonHeaders())).json<any>();
    expect(dv.layout).toBe("dvorak");
    expect(dv.entries.map((e: any) => [e.handle, e.layout])).toEqual([[a.u.handle, "dvorak"]]);
    expect(dv.entries[0].proof).toBe(`/lb/words-50/proof/${encodeURIComponent(a.u.handle)}?period=${encodeURIComponent(week())}&layout=dvorak`);
    const p = await call("GET", dv.entries[0].proof, anonHeaders());
    expect(p.status).toBe(200);
    expect((await p.json<any>()).layout).toBe("dvorak");
    // A layout is an id from the site's list, never words.
    expect((await call("GET", "/lb/words-50?layout=my%20own", anonHeaders())).status).toBe(400);
    const sc = await honestSubmission(a.u.id, "time-15");
    expect((await (await submit(a.h, { ...sc.body, layout: "<b>hi</b>" })).json<any>()).layout).toBe("");
    // A slower run on another layout still makes that layout's board,
    // and the board itself keeps the faster one; the proofs both stay.
    const slow = await ticketFor(a.u.id, "words-50");
    const log = typeRun(rankedText("words-50", slow.seed), "words-50", { gap: (r) => 180 + Math.floor(r() * 200) });
    const res = await (await submit(a.h, { ticket: slow.ticket, log: pack(log), claimed: claimFor(log, "words-50", slow.seed), layout: "colemak" })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.improved).toBe(false);
    const cm = await (await call("GET", `/lb/words-50?period=all&layout=colemak`, anonHeaders())).json<any>();
    expect(cm.entries.map((e: any) => e.handle)).toEqual([a.u.handle]);
    expect((await (await call("GET", `/lb/words-50?period=all`, anonHeaders())).json<any>()).entries.find((e: any) => e.handle === a.u.handle).layout).toBe("dvorak");
    const keys = (await env.SYNC.list({ prefix: `u/${a.u.id}/lb/words-50/` })).objects;
    expect(keys).toHaveLength(2);
    // The public profile's verified bests leave the layout boards out.
    const prof = await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ? AND period = 'all' AND board NOT LIKE '%~%'").bind(a.u.id).first<any>();
    expect(prof.n).toBe(2);
  });

  it("lists the five places above mine and the five below with near=1", async () => {
    const me = await signIn();
    const others = [];
    for (let i = 0; i < 30; i++) {
      const o = await signIn();
      others.push(o);
      await putEntry(o.u.id, "time-15", "all", 200 - i, "2026-02-01T00:00:00.000Z");
    }
    await putEntry(me.u.id, "time-15", "all", 180.5, "2026-02-01T00:00:00.000Z");   // 21st
    const out = await (await call("GET", "/lb/time-15?period=all&near=1", me.h)).json<any>();
    expect(out.near).toBe(true);
    expect(out.me.rank).toBe(21);
    expect(out.entries.map((e: any) => e.rank)).toEqual([16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26]);
    expect(out.entries[5].handle).toBe(me.u.handle);
    // Signed out, or not on the board, near=1 is the top of the board.
    const anon = await (await call("GET", "/lb/time-15?period=all&near=1", anonHeaders())).json<any>();
    expect(anon.near).toBe(false);
    expect(anon.entries[0].rank).toBe(1);
  });

  it("gives the spread of speeds without anyone in it, at any number of entries", async () => {
    await putEntry((await signIn()).u.id, "time-60", "all", 50.4, "2026-02-01T00:00:00.000Z");
    const one = await call("GET", "/lb/time-60/spread?period=all", anonHeaders());
    expect(one.status).toBe(200);
    expect(one.headers.get("Cache-Control")).toBe("public, max-age=60");
    expect(await one.json<any>()).toEqual({ board: "time-60", period: "all", layout: null, total: 1, bands: [[50, 1]] });
    await putEntry((await signIn()).u.id, "time-60", "all", 61.2, "2026-02-01T00:00:00.000Z");
    const two = await (await call("GET", "/lb/time-60/spread?period=all", anonHeaders())).json<any>();
    expect(two).toEqual({ board: "time-60", period: "all", layout: null, total: 2, bands: [[50, 1], [61, 1]] });
    for (let i = 0; i < 8; i++) await putEntry((await signIn()).u.id, "time-60", "all", 50 + i * 10.4, "2026-02-01T00:00:00.000Z");
    const out = await (await call("GET", "/lb/time-60/spread?period=all", anonHeaders())).json<any>();
    expect(out.total).toBe(10);
    expect(out.bands[0]).toEqual([50, 2]);
    expect(out.bands.reduce((a: number, b: number[]) => a + b[1]!, 0)).toBe(10);
    expect(JSON.stringify(out)).not.toMatch(/handle|at"|user/);
    expect((await call("GET", "/lb/time-61/spread", anonHeaders())).status).toBe(404);
  });

  it("takes a report on an entry in any window", async () => {
    const me = await signIn(), other = await signIn();
    await putEntry(other.u.id, "time-15", week(), 99, new Date().toISOString());
    const r = await call("POST", "/lb/report", me.h, { board: "time-15", period: week(), handle: other.u.handle, reason: "bot" });
    expect(r.status).toBe(200);
  });
});

/* The owner's "More ranked runs" of 14 November 2026: six time runs,
   six word runs, quotes by length, the weekly challenge, a run with
   punctuation and numbers and a run of code; a 95% accuracy floor. */
describe("release 31: more ranked runs", () => {
  it("issues a ticket for every new board, in English and in a language where it has one", async () => {
    const { h } = await signIn();
    const boards = ["time-30", "time-120", "time-300", "time-600", "words-10", "words-25", "words-100", "words-200", "words-500",
      "quote-short", "quote-medium", "quote-long", "weekly", "time-60-pn", "time-60-pn-de", "code-js", "code-py", "code-csharp", "code-yaml", "time-600-fr"];
    for (const b of boards) {
      const r = await call("POST", "/lb/ticket", h, { board: b });
      expect(r.status, b).toBe(200);
    }
    // Quotes, the weekly challenge, code and the text of the year have no languages.
    for (const b of ["quote-short-pl", "weekly-pl", "code-js-pl", "code-cobol", "year-pl"]) {
      expect((await call("POST", "/lb/ticket", h, { board: b })).status, b).toBe(400);
    }
    // A long run's ticket lasts long enough for the run.
    const t = await (await call("POST", "/lb/ticket", h, { board: "time-600" })).json<any>();
    expect(Date.parse(t.expiresAt) - Date.parse(t.issuedAt)).toBe(21 * 60_000);
  });

  it("builds each board's text: fresh words, a quote of the length, code, punctuation and numbers", async () => {
    const quote = rankedText("quote-short", 12345);
    expect(quote.length).toBeLessThan(80);
    expect(quote).toMatch(/^[\x20-\x7e]+$/);
    expect(rankedText("quote-long", 7).length).toBeGreaterThanOrEqual(200);
    expect(rankedText("code-js", 3)).toMatch(/\b(function|const|return|let)\b/);
    expect(rankedText("code-py", 3)).toMatch(/\b(def|return|import|class)\b/);
    expect(rankedText("code-py", 3)).not.toBe(rankedText("code-js", 3));
    const pn = rankedText("time-60-pn", 99);
    expect(pn).toMatch(/[.,?!;:]/);
    expect(pn).toMatch(/\d/);
    expect(pn).toMatch(/^[A-Z0-9]/);
    expect(rankedText("words-500", 1).split(" ")).toHaveLength(500);
    expect(rankedText("time-600", 1).split(" ").length).toBeGreaterThanOrEqual(2500);
    // Two runs of a word test are two texts; the weekly challenge is one text for everyone all week.
    expect(rankedText("words-25", 1)).not.toBe(rankedText("words-25", 2));
    const a = await signIn(), b = await signIn();
    const ta = await (await call("POST", "/lb/ticket", a.h, { board: "weekly" })).json<any>();
    const tb = await (await call("POST", "/lb/ticket", b.h, { board: "weekly" })).json<any>();
    expect(ta.seed).toBe(tb.seed);
    expect(ta.period).toBe(periodOf("week", Date.now()));
    // A whole paragraph of a library book, 100 to 150 words, on plain keys.
    const weekly = rankedText("weekly", ta.seed);
    const n = weekly.split(" ").length;
    expect(n).toBeGreaterThanOrEqual(100);
    expect(n).toBeLessThanOrEqual(150);
    expect(weekly).toMatch(/^[A-Z][\x20-\x7e]+[.!?]$/);
    expect(RANKED_PASSAGES.some((p: any) => p.text === weekly)).toBe(true);
  });

  it("accepts an honest run on a new board, and keeps the weekly challenge by its week", async () => {
    const { u, h } = await signIn();
    for (const board of ["words-10", "quote-short", "time-60-pn", "weekly", "code-rust"]) {
      const out = await (await submit(h, (await honestSubmission(u.id, board)).body)).json<any>();
      expect(out.accepted, `${board} ${out.reason}`).toBe(true);
    }
    const weekly = await env.DB.prepare("SELECT period FROM lb_entries WHERE user_id = ? AND board = 'weekly'").bind(u.id).all<any>();
    expect(weekly.results.map((r) => r.period)).toEqual([periodOf("week", Date.now())]);
    const w = await (await call("GET", "/lb/weekly", anonHeaders())).json<any>();
    expect(w.period).toBe(periodOf("week", Date.now()));
    expect(w.entries).toHaveLength(1);
  });

  it("refuses a run under 95% accuracy", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "words-50");
    const log = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0.08 });
    const v = verifyRun({ target: rankedText("words-50", t.seed), log, board: "words-50" });
    expect(v.acc).toBeLessThan(95);
    expect(v.acc).toBeGreaterThan(75);
    const out = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", t.seed) })).json<any>();
    expect(out.accepted).toBe(false);
    expect(out.reason).toBe("accuracy");
  });

  it("replays a 10-minute run within the budget", async () => {
    const target = rankedText("time-600", 77);
    const log: Entry[] = Array.from(target).slice(0, 4500).map((ch, i) => [ch, i ? 60 + (i * 37) % 120 : 0]);
    const v = verifyRun({ target, log, board: "time-600" });
    expect(v.flags).not.toContain("too_long");
    const tick = () => env.DB.prepare("SELECT 1").first();
    await tick();
    const a0 = Date.now(); await tick(); const io = Date.now() - a0;
    const N = 20;
    const t0 = Date.now();
    for (let i = 0; i < N; i++) verifyRun({ target, log, board: "time-600" });
    await tick();
    const per = Math.max(0, Date.now() - t0 - io) / N;
    expect(per).toBeLessThan(10);
  });

  it("lists my entries in the period each board opens on, with places, in one request", async () => {
    const me = await signIn(), other = await signIn();
    const wk = periodOf("week", Date.now())!;
    await putEntry(me.u.id, "time-30", wk, 70, new Date().toISOString());
    await putEntry(other.u.id, "time-30", wk, 90, new Date().toISOString());
    await putEntry(me.u.id, "time-30", "all", 70, new Date().toISOString());
    await putEntry(me.u.id, "time-30~dvorak", wk, 70, new Date().toISOString());
    await putEntry(me.u.id, "daily", utcDay(Date.now()), 60, new Date().toISOString());
    await putEntry(me.u.id, "daily", "2026-01-02", 60, "2026-01-02T10:00:00.000Z");
    const r = await call("GET", "/lb/mine", me.h);
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    const out = await r.json<any>();
    expect(out.entries.map((e: any) => [e.board, e.period, e.rank, e.total]).sort()).toEqual([
      ["daily", utcDay(Date.now()), 1, 1], ["time-30", wk, 2, 2],
    ].sort());
    expect((await call("GET", "/lb/mine", anonHeaders())).status).toBe(401);
  });
});

/* Release 37 (plans/boards.md, Q1 to Q3): a board for every quote on
   plain keys, whose id is the quote's id. Since release 246 a run of it
   needs a ticket, as every board's does, which the page asks for when
   the quote is shown. */
describe("a quote's own board", () => {
  const QUOTE = "q-anthony-failure";
  const quoteRun = async (userId: string, seed = 7, gap?: (r: () => number) => number) => {
    const t = await ticketFor(userId, QUOTE);
    const log = typeRun(rankedText(QUOTE, 0), QUOTE, { seed, gap });
    return { log, body: { ticket: t.ticket, board: QUOTE, log: pack(log), claimed: claimFor(log, QUOTE, 0), layout: "qwerty" } };
  };

  it("takes a run of the quote with a ticket and ranks it for all time", async () => {
    const { u, h } = await signIn();
    const r = await submit(h, (await quoteRun(u.id)).body);
    expect(r.status).toBe(200);
    const res = await r.json<any>();
    expect(res.accepted).toBe(true);
    expect(res.board).toBe(QUOTE);
    expect(res.period).toBe("all");
    expect(res.rank).toBe(1);
    expect(res.windows.map((w: any) => w.window)).toEqual(["all"]);
    const b = await (await call("GET", `/lb/${QUOTE}`, anonHeaders())).json<any>();
    expect(b.board).toBe(QUOTE);
    expect(b.entries.length).toBe(1);
    /* A quote's board never closes, and its proofs are public at once:
       the copy check guards it (the owner, 30 November 2026). */
    expect(b.entries[0].proof).toBeTruthy();
    expect(b.entries[0].proofHeld).toBeUndefined();
    expect((await call("GET", `${b.entries[0].proof}`, anonHeaders())).status).toBe(200);
    const mine = await (await call("GET", `/lb/${QUOTE}`, h)).json<any>();
    expect(mine.entries[0].proof).toBeTruthy();
  });

  it("keeps the person's best only", async () => {
    const { u, h } = await signIn();
    await submit(h, (await quoteRun(u.id, 7)).body);
    const slow = await quoteRun(u.id, 9, () => 300 + Math.floor(Math.random() * 300));
    const res = await (await submit(h, slow.body)).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.improved).toBe(false);
    const b = await (await call("GET", `/lb/${QUOTE}`, anonHeaders())).json<any>();
    expect(b.entries.length).toBe(1);
  });

  it("refuses a run without a ticket, a run of other text, and an unknown quote", async () => {
    const { u, h } = await signIn();
    const run = await quoteRun(u.id);
    const { ticket: _t, ...bare } = run.body;
    expect((await submit(h, bare)).status).toBe(400);
    const other = typeRun("Something else entirely.", QUOTE);
    const t = await ticketFor(u.id, QUOTE);
    const wrong = await (await submit(h, { ticket: t.ticket, board: QUOTE, log: pack(other), claimed: claimFor(other, QUOTE, 0) })).json<any>();
    expect(wrong.accepted).toBe(false);
    expect((await call("POST", "/lb/ticket", h, { board: "q-no-such-quote" })).status).toBe(400);
  });

  it("refuses a run longer than its ticket's age (too_quick)", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, QUOTE, 1_000);
    const log = typeRun(rankedText(QUOTE, 0), QUOTE, { seed: 7 });
    const res = await (await submit(h, { ticket: t.ticket, board: QUOTE, log: pack(log), claimed: claimFor(log, QUOTE, 0) })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("too_quick");
  });

  it("is open to an account made a minute ago, and closed to the signed out", async () => {
    const young = await signIn(60_000);
    expect((await submit(young.h, (await quoteRun(young.u.id)).body)).status).toBe(200);
    const other = await signIn();
    expect((await submit({ Origin: "https://guerillatype.com" }, (await quoteRun(other.u.id)).body)).status).toBe(401);
  });

  it("is a 404 for a quote with no board", async () => {
    expect((await call("GET", "/lb/q-no-such-quote", anonHeaders())).status).toBe(404);
  });
});

/* Release 37 (plans/boards.md, the owner's answer of 14 November):
   deleting an account removes everything at once, closed seasons'
   entries included, and its quote boards' entries with them. */
describe("deleting an account and closed seasons", () => {
  it("removes the entries of a closed season and of a quote's board at once", async () => {
    const me = await signIn();
    const other = await signIn();
    await putEntry(me.u.id, "time-60", "2026-Q2", 80, "2026-05-01T10:00:00.000Z");
    await putEntry(me.u.id, "time-60", "2026-Q3", 85, "2026-08-01T10:00:00.000Z");
    await putEntry(me.u.id, "q-anthony-failure", "all", 90, "2026-11-01T10:00:00.000Z");
    await putEntry(other.u.id, "time-60", "2026-Q3", 70, "2026-08-02T10:00:00.000Z");
    expect((await call("DELETE", "/auth/account", me.h)).status).toBe(200);
    const mine = await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(me.u.id).first<any>();
    expect(mine.n).toBe(0);
    const theirs = await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(other.u.id).first<any>();
    expect(theirs.n).toBe(1);
  });
});

/* The five facts of space-1 corrected on December 22, 2026, in the words
   their board had before. A page opened before the change types these. */
const OLD_SPACE = {
  "lf-space-0011": "In 2022, the Hubble Space Telescope measured the largest icy comet nucleus ever seen. The solid core of comet C/2014 UN271 is about 80 miles wide, bigger than the state of Rhode Island and about 50 times the size of a typical comet's heart. Its closest pass by the Sun, in 2031, will still be 1 billion miles away.",
  "lf-space-0016": "Cassini took a long and winding road to Saturn. After its launch from Florida on October 15, 1997, it swung past Venus twice and then past Earth on August 18, 1999, at a height of 727 miles. A pass by Jupiter on December 30, 2000, came next, and each flyby added speed. It finally reached Saturn on July 1, 2004, and on December 24 that year it let go of the Huygens probe, which landed on the hazy moon Titan on January 14, 2005.",
  "lf-space-0027": "On December 7, 1995, a probe released by the Galileo spacecraft fell into the atmosphere of Jupiter and opened a parachute. The probe weighed 743 pounds and had been let go by the main spacecraft on July 13, 1995, when the two were still about 50 million miles from Jupiter. It sent back data for 58 minutes. Just after it hit the air, it slowed so hard that it felt 228 times the pull of gravity at Earth's surface, and the heat outside reached about 16,000 degrees Celsius.",
  "lf-space-0038": "On September 26, 2022, NASA flew its DART spacecraft into Dimorphos, a small asteroid that circles a larger one called Didymos, to see whether a hit could change an asteroid's path. Before the crash, Dimorphos took 11 hours and 55 minutes to go around its partner. Afterward the trip took 11 hours and 23 minutes, a change of 32 minutes. NASA had set a change of 73 seconds as the mark of success, so DART beat it by more than 25 times.",
  "lf-space-0050": "Thousands of scientists, engineers, and technicians from 14 countries helped build and test the James Webb Space Telescope. Of the 258 companies, agencies, and universities that took part, 142 were American, 12 were Canadian, and 104 came from 12 nations in Europe."
};

describe("a long fact typed in the words it had before", () => {
  it("is refused with a sentence that asks for a reload, and the words of today are taken", async () => {
    const { u, h } = await signIn();
    for (const [id, text] of Object.entries(OLD_SPACE)) {
      const at = RANKED_FACTS["space-1"].findIndex((f: { id: string }) => f.id === id);
      const was = text.replace(/'/g, "\u2019");
      expect(rankedText("fact-space-1", at)).not.toBe(was);
      for (const errRate of [0, 0.01]) {
        /* A ticket's seed is drawn at random; here it is the fact's place. */
        const draw = crypto.getRandomValues.bind(crypto);
        const spy = vi.spyOn(crypto, "getRandomValues").mockImplementation(((a: Uint32Array) => (a instanceof Uint32Array && a.length === 1 ? a.fill(at) : draw(a))) as typeof crypto.getRandomValues);
        const t = await ticketFor(u.id, "fact-space-1");
        spy.mockRestore();
        expect(t.seed).toBe(at);
        const log = typeRun(was, "fact-space-1", { errRate });
        const v = verifyRun({ target: was, log, board: "fact-space-1" });
        expect(v.flags).toEqual([]);
        const r = await submit(h, { ticket: t.ticket, log: pack(log), claimed: { wpm: v.wpm, raw: v.raw, acc: v.acc, ms: v.ms } });
        const b = await r.json<any>();
        expect([id, r.status, b.error]).toEqual([id, 409, "old_text"]);
        expect(b.message).toBe("It was typed on a page from another version of the site. Reload the page and type it again.");
      }
    }
    /* Another person, since ten posts in a minute reach the limit. */
    const other = await signIn();
    const s = await honestSubmission(other.u.id, "fact-space-1");
    expect((await (await submit(other.h, s.body)).json<any>()).accepted).toBe(true);
  });
});
