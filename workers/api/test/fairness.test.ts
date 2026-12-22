import { env, createExecutionContext, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { roomInMinute } from "./minute.js";
import worker from "../src/index.js";
import { placeLeagues } from "../src/lb/leagues.js";
import { correlation, REVIEW_WPM } from "../src/lb/fairness.js";
import { periodEnd, periodOf, periodStart, rankedText, utcDay } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { MARK_WORD_BACKSPACE, decodeLog, fromBase64Url } from "../../../src/assets/js/share/codec.js";
import { HOLD_DAYS, IMPORT_DAY_COINS, IMPORT_START_COINS, arrivesText } from "../../../src/assets/js/engine/trading-post.js";
import {
  API, ORIGIN, anonHeaders, call, claimFor, clearAll, honestSubmission, pack, putEntry, signIn, ticketFor, typeRun, type Entry,
} from "./social-helpers.js";

/* Release 246: fair boards and fair trades (the data audit of 30
   November 2026, F1, F2, F3, F7, F12 and F13). The audit's own scripts,
   v1.mjs (a jittered bot, and a run that types one word again and again)
   and v2.mjs (a daily board's proof, copied and sped up), are the first
   two groups. Every test here fails on the main of release 224. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const DAY = 86_400_000;
const today = () => utcDay(Date.now());
const timeRows = async (w: Who) =>
  (await env.DB.prepare("SELECT period, ms FROM lb_time WHERE user_id = ?").bind(w.u.id).all<any>()).results ?? [];

/* The audit's generator: a seeded uniform rand. */
function rng(seed: number) { let r = seed; return () => (r = (r * 16807) % 2147483647) / 2147483647; }

describe("v1.mjs: what a script can type", () => {
  it("refuses a jittered bot that looks like 261 wpm with no flags (uniform gaps of 36 to 56 ms)", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "time-60");
    const text = rankedText("time-60", t.seed);
    const rnd = rng(1);
    const log: Entry[] = [];
    let ms = 0;
    for (const ch of Array.from(text)) {
      const g = log.length ? Math.round(36 + rnd() * 20) : 0;
      if (ms + g > 60_000) break;
      ms += g;
      log.push([ch, g]);
    }
    const res = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "time-60", t.seed) })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("bot");
    expect(res.flags).toContain("bot_shape");
  });

  it("refuses a time run that types one word, erases it and types it again for a minute", async () => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "time-60");
    const text = rankedText("time-60", t.seed);
    const word = text.split(" ")[0]!;
    /* Gaps a hand could make, so only the cursor gives it away. */
    const rnd = rng(3);
    const gap = () => Math.round(60 + rnd() * 200);
    const log: Entry[] = [];
    let ms = 0;
    while (ms < 59_000) {
      for (const ch of word) { const g = log.length ? gap() : 0; ms += g; log.push([ch, g]); }
      const g = gap(); ms += g; log.push([MARK_WORD_BACKSPACE, g]);
    }
    const v = verifyRun({ target: text, log, board: "time-60" });
    expect(v.cursor).toBe(0);
    const res = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "time-60", t.seed) })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.flags).toContain("cursor");
  });

  it("still takes an honest time run", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-60");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
  });
});

describe("v2.mjs: someone else's run", () => {
  it("refuses another person's daily run, as it is and sped up by a tenth", async () => {
    const victim = await signIn(), thief = await signIn();
    const s = await honestSubmission(victim.u.id, "daily");
    expect((await (await submit(victim.h, s.body)).json<any>()).accepted).toBe(true);

    const t1 = await ticketFor(thief.u.id, "daily");
    const copy = await (await submit(thief.h, { ticket: t1.ticket, log: pack(s.log), claimed: claimFor(s.log, "daily", t1.seed) })).json<any>();
    expect(copy.accepted).toBe(false);
    expect(copy.reason).toBe("copied");

    const faster = s.log.map(([c, d]) => [c, Math.round(d * 0.9)] as Entry);
    const t2 = await ticketFor(thief.u.id, "daily");
    const quick = await (await submit(thief.h, { ticket: t2.ticket, log: pack(faster), claimed: claimFor(faster, "daily", t2.seed) })).json<any>();
    expect(quick.accepted).toBe(false);
    expect(quick.reason).toBe("copied");

    const board = await (await call("GET", `/lb/daily?period=${today()}`, anonHeaders())).json<any>();
    expect(board.entries.map((e: any) => e.handle)).toEqual([victim.u.handle]);
  });

  it("refuses one's own log sent again with a new ticket", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "daily");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    const t = await ticketFor(u.id, "daily");
    const again = await (await submit(h, { ticket: t.ticket, log: pack(s.log), claimed: claimFor(s.log, "daily", t.seed) })).json<any>();
    expect(again.reason).toBe("copied");
  });

  it("takes two people's own runs of the same daily text", async () => {
    const a = await signIn(), b = await signIn();
    for (const [w, seed] of [[a, 3], [b, 4]] as const) {
      const s = await honestSubmission(w.u.id, "daily", { seed });
      expect((await (await submit(w.h, s.body)).json<any>()).accepted).toBe(true);
    }
  });

  it("refuses a copy of a replay taken from the board while the day is open, as it is, sped up and nudged", async () => {
    /* Every proof is public at once (the owner, 30 November 2026), so
       the copy check is the whole defence: the thief takes the leader's
       replay from the board itself, today. */
    const victim = await signIn(), thief = await signIn();
    const s = await honestSubmission(victim.u.id, "daily");
    expect((await (await submit(victim.h, s.body)).json<any>()).accepted).toBe(true);
    const day = today();
    const board = await (await call("GET", `/lb/daily?period=${day}`, anonHeaders())).json<any>();
    expect(board.entries[0].proof).toBeTruthy();
    expect(board.entries[0].proofHeld).toBeUndefined();
    const proof = await (await call("GET", board.entries[0].proof, anonHeaders())).json<any>();
    const taken = decodeLog(fromBase64Url(proof.log)).entries as Entry[];
    expect(taken).toEqual(s.log);
    const rnd = rng(11);
    const copies: Entry[][] = [
      taken,
      taken.map(([c, d]) => [c, Math.round(d * 0.85)] as Entry),
      taken.map(([c, d], i) => [c, i ? Math.max(1, Math.round(d * 0.9 + (rnd() - 0.5) * 8)) : 0] as Entry),
    ];
    for (const log of copies) {
      const t = await ticketFor(thief.u.id, "daily");
      const res = await (await submit(thief.h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "daily", t.seed) })).json<any>();
      expect(res.accepted).toBe(false);
      expect(res.reason).toBe("copied");
    }
    const after = await (await call("GET", `/lb/daily?period=${day}`, anonHeaders())).json<any>();
    expect(after.entries.map((e: any) => e.handle)).toEqual([victim.u.handle]);
  });

  it("keeps a test's proof public at once, since its text was drawn for that ticket", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "words-50");
    await submit(h, s.body);
    const anon = await (await call("GET", "/lb/words-50", anonHeaders())).json<any>();
    expect(anon.entries[0].proof).toBeTruthy();
  });

  it("measures a copy by the correlation of its gaps", () => {
    const a = [0, 120, 80, 200, 95, 140, 60];
    expect(correlation(a, a.map((x) => Math.round(x * 0.9)))).toBeGreaterThan(0.99);
    expect(correlation(a, [0, 90, 150, 70, 180, 85, 130])).toBeLessThan(0.5);
  });
});

describe("a run counts once (F2)", () => {
  it("a group race's log sent again by another member adds no time typed and no boss damage", async () => {
    const a = await signIn(), b = await signIn();
    await putEntry(a.u.id, "time-15", "all", 50, new Date().toISOString());
    await putEntry(b.u.id, "time-15", "all", 50, new Date().toISOString());
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    const g = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    const race = await (await call("POST", `/groups/${g.id}/race`, a.h)).json<any>();
    const log = pack(typeRun(rankedText(race.board, race.seed), race.board, { seed: 1 }));
    expect((await call("POST", `/group-races/${race.id}/run`, a.h, { log })).status).toBe(200);
    expect((await call("POST", `/group-races/${race.id}/run`, b.h, { log })).status).toBe(200);
    expect(await timeRows(a)).not.toHaveLength(0);
    expect(await timeRows(b)).toHaveLength(0);
  });

  it("a quote's run takes a ticket, so one log cannot be sent again and again", async () => {
    const { u, h } = await signIn();
    const QUOTE = "q-anthony-failure";
    const log = typeRun(rankedText(QUOTE, 0), QUOTE, { seed: 7 });
    const bare = { board: QUOTE, log: pack(log), claimed: claimFor(log, QUOTE, 0) };
    expect((await submit(h, bare)).status).toBe(400);
    const t1 = await ticketFor(u.id, QUOTE);
    expect((await (await submit(h, { ...bare, ticket: t1.ticket })).json<any>()).accepted).toBe(true);
    const t2 = await ticketFor(u.id, QUOTE);
    expect((await (await submit(h, { ...bare, ticket: t2.ticket })).json<any>()).reason).toBe("copied");
    const runs = await env.DB.prepare("SELECT COUNT(*) AS n FROM rating_runs WHERE user_id = ?").bind(u.id).first<any>();
    expect(runs.n).toBe(1);
  });
});

/* The desk's Runs to review, as the owner (desk.test.ts's way in). */
async function asOwner(owner: string, method: string, path: string, h: Record<string, string>, body?: unknown) {
  const headers: Record<string, string> = { Origin: ORIGIN, ...h };
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }),
    { ...env, OWNER_ACCOUNT: owner } as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, body: (await res.json().catch(() => null)) as any };
}
/* About 200 wpm, with a hand's spread of gaps. */
const quickGap = () => { let i = 0; const g = [40, 50, 65, 85]; return () => g[i++ % g.length]!; };

describe("a very fast run waits for review (F3)", () => {
  it("is pending for its typist, on no board, until the owner clears it on the desk", async () => {
    const typist = await signIn(), owner = await signIn();
    const t = await ticketFor(typist.u.id, "words-50");
    const log = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0, gap: quickGap() });
    const res = await (await submit(typist.h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", t.seed), layout: "qwerty" })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.pending).toBe(true);
    expect(res.computed.wpm).toBeGreaterThan(REVIEW_WPM);

    const anon = await (await call("GET", "/lb/words-50", anonHeaders())).json<any>();
    expect(anon.entries).toEqual([]);
    const own = await (await call("GET", "/lb/words-50", typist.h)).json<any>();
    expect(own.me).toBeNull();
    expect(own.pending).toEqual([{ wpm: res.computed.wpm, at: expect.any(String), layout: "qwerty" }]);

    expect((await asOwner(owner.u.id, "GET", "/desk/review", typist.h)).status).toBe(404);
    const q = await asOwner(owner.u.id, "GET", "/desk/review", owner.h);
    expect(q.status).toBe(200);
    expect(q.body.runs).toHaveLength(1);
    expect(q.body.runs[0]).toMatchObject({ handle: typist.u.handle, board: "words-50", wpm: res.computed.wpm });
    const proof = await asOwner(owner.u.id, "GET", `/desk/review/${q.body.runs[0].id}/proof`, owner.h);
    expect(decodeLog(fromBase64Url(proof.body.log)).entries).toHaveLength(log.length);

    const cleared = await asOwner(owner.u.id, "POST", `/desk/review/${q.body.runs[0].id}`, owner.h, { clear: true });
    expect(cleared.body).toEqual({ ok: true, cleared: true });
    const after = await (await call("GET", "/lb/words-50", anonHeaders())).json<any>();
    expect(after.entries.map((e: any) => [e.handle, e.wpm])).toEqual([[typist.u.handle, res.computed.wpm]]);
    expect((await (await call("GET", "/lb/words-50?layout=qwerty", anonHeaders())).json<any>()).entries).toHaveLength(1);
    expect((await asOwner(owner.u.id, "GET", "/desk/review", owner.h)).body.runs).toEqual([]);
  });

  it("is gone for good when the owner removes it, and its log cannot be sent again", async () => {
    const typist = await signIn(), owner = await signIn();
    const t = await ticketFor(typist.u.id, "words-50");
    const log = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0, gap: quickGap() });
    await submit(typist.h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, "words-50", t.seed) });
    const id = (await asOwner(owner.u.id, "GET", "/desk/review", owner.h)).body.runs[0].id;
    expect((await asOwner(owner.u.id, "POST", `/desk/review/${id}`, owner.h, { clear: false })).body).toEqual({ ok: true, cleared: false });
    expect((await asOwner(owner.u.id, "POST", `/desk/review/${id}`, owner.h, { clear: true })).status).toBe(404);
    expect((await (await call("GET", "/lb/words-50", anonHeaders())).json<any>()).entries).toEqual([]);
    expect((await (await call("GET", "/lb/words-50", typist.h)).json<any>()).pending).toEqual([]);
  });
});

describe("submits are limited per account and board (F3)", () => {
  it("refuses the eleventh submit in a minute on one board and leaves its ticket unspent", async () => {
    const { u, h } = await signIn();
    let last: Response | null = null;
    let ticket = "";
    await roomInMinute();
    for (let i = 0; i < 11; i++) {
      const t = await ticketFor(u.id, "words-10");
      ticket = t.ticket;
      last = await submit(h, { ticket: t.ticket, log: pack([["x", 0]]), claimed: { wpm: 0, raw: 0, acc: 0, ms: 0 } });
      if (i < 10) expect(last.status).toBe(200);
    }
    expect(last!.status).toBe(429);
    const nonce = JSON.parse(atob(ticket.split(".")[0]!.replace(/-/g, "+").replace(/_/g, "/"))).n;
    expect(await env.DB.prepare("SELECT 1 AS x FROM lb_tickets WHERE nonce = ?").bind(nonce).first()).toBeTruthy();
    /* Another board is not held up. */
    const s = await honestSubmission(u.id, "words-25");
    expect((await submit(h, s.body)).status).toBe(200);
  });
});

describe("Post my runs to the boards keeps a person off every board (F7)", () => {
  it("a duel's run adds no time typed while the switch is off, and the boards leave the person out", async () => {
    const a = await signIn(), b = await signIn();
    await putEntry(a.u.id, "time-15", "all", 50, new Date().toISOString());
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    await call("PUT", "/inbox/prefs", b.h, { duels: true });
    expect((await call("PUT", "/lb/posting", a.h, { on: false })).status).toBe(200);
    const duel = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    const log = typeRun(rankedText(duel.board, duel.seed), duel.board, { seed: 1 });
    expect((await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(log) })).status).toBe(200);
    expect(await timeRows(a)).toHaveLength(0);
  });

  it("a group race's run adds no time typed while the switch is off", async () => {
    const a = await signIn(), b = await signIn();
    await putEntry(b.u.id, "time-15", "all", 50, new Date().toISOString());
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    const g = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    expect((await call("PUT", "/lb/posting", b.h, { on: false })).status).toBe(200);
    const race = await (await call("POST", `/groups/${g.id}/race`, a.h)).json<any>();
    const log = pack(typeRun(rankedText(race.board, race.seed), race.board, { seed: 2 }));
    expect((await call("POST", `/group-races/${race.id}/run`, b.h, { log })).status).toBe(200);
    expect(await timeRows(b)).toHaveLength(0);
  });

  it("Time typed and Skill leave out rows of someone who turned it off, and show them again when it is on", async () => {
    const a = await signIn(), b = await signIn();
    const week = periodOf("week", Date.now())!;
    const now = new Date().toISOString();
    for (const w of [a, b]) {
      await putEntry(w.u.id, "time-15", "all", 50, now);
      await env.DB.prepare("INSERT INTO lb_time (period, user_id, ms, runs, at) VALUES (?, ?, 60000, 1, ?)").bind(week, w.u.id, now).run();
      await env.DB.prepare("INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level) VALUES ('en', 'qwerty', ?, 100, 60, 5, ?, 13)").bind(w.u.id, now).run();
    }
    await call("PUT", "/lb/posting", a.h, { on: false });
    const time = await (await call("GET", "/lb/time-typed", anonHeaders())).json<any>();
    const skill = await (await call("GET", "/lb/skill", anonHeaders())).json<any>();
    expect(time.entries.map((e: any) => e.handle)).toEqual([b.u.handle]);
    expect(skill.entries.map((e: any) => e.handle)).toEqual([b.u.handle]);
    expect(time.total).toBe(1);
    await call("PUT", "/lb/posting", a.h, { on: true });
    expect((await (await call("GET", "/lb/time-typed", anonHeaders())).json<any>()).entries).toHaveLength(2);
  });
});

describe("leagues wait for last week's longest ticket (F12)", () => {
  it("places nobody in the first 45 minutes of the week, and places once they have passed", async () => {
    const a = await signIn();
    const nowWeek = periodOf("week", Date.now())!;
    const last = (await import("../../../src/assets/js/engine/ranked.js")).shiftPeriod(nowWeek, -1)!;
    await env.DB.prepare("INSERT INTO lb_runs (user_id, board, week, wpm, at) VALUES (?, 'time-60', ?, 60, ?)")
      .bind(a.u.id, last, new Date().toISOString()).run();
    const start = periodStart(nowWeek)!;
    expect(await placeLeagues(env, start + 17 * 60_000)).toBeNull();
    expect(await placeLeagues(env, start + 30 * 60_000)).toBeNull();
    expect(await placeLeagues(env, start + 77 * 60_000)).not.toBeNull();
  });
});

describe("fair trades (F13)", () => {
  const dailies = (n: number) => Array.from({ length: n }, (_, k) => `daily:${new Date(Date.UTC(2026, 4, 7 + k)).toISOString().slice(0, 10)}`);
  /* 2,500 coins: 150 days' missions and five months'. */
  const long = [...dailies(150), ...["06", "07", "08", "09", "10"].map((m) => `monthly:2026-${m}`)];
  const start = (w: Who, body: unknown) => call("POST", "/trade/start", w.h, body);
  const purse = async (w: Who) => (await env.DB.prepare("SELECT coins FROM trade_purses WHERE user_id = ?").bind(w.u.id).first<any>())?.coins;

  it("gives a new account as much of its imported coins as its age allows, and the rest day by day", async () => {
    const fresh = await signIn(60_000);
    const v = await (await start(fresh, { earned: long })).json<any>();
    expect(v.coins).toBe(IMPORT_START_COINS);
    expect(v.carried).toMatchObject({ coins: 2500 - IMPORT_START_COINS, perDay: IMPORT_DAY_COINS });
    const days = Math.ceil((2500 - IMPORT_START_COINS) / IMPORT_DAY_COINS);
    expect(arrivesText(v.carried.due, Date.now())).toBe(`Arrives in ${days} days`);
    /* Three days on, three days' more. */
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(new Date(Date.now() - 3 * DAY - 60_000).toISOString(), fresh.u.id).run();
    expect((await (await call("GET", "/trade", fresh.h)).json<any>()).coins).toBe(IMPORT_START_COINS + 3 * IMPORT_DAY_COINS);
    /* Old enough: all of it, once. */
    await env.DB.prepare("UPDATE users SET created_at = ? WHERE id = ?").bind(new Date(Date.now() - 30 * DAY).toISOString(), fresh.u.id).run();
    const all = await (await call("GET", "/trade", fresh.h)).json<any>();
    expect(all.coins).toBe(2500);
    expect(all.carried).toBeNull();
    expect((await (await call("GET", "/trade", fresh.h)).json<any>()).coins).toBe(2500);
    /* An old account gets it all at once. */
    const old = await signIn(30 * DAY);
    expect((await (await start(old, { earned: long })).json<any>()).coins).toBe(2500);
  });

  it("holds a trade's coins three days, so they cannot be spent or traded again before", async () => {
    const a = await signIn(60 * DAY), b = await signIn(60 * DAY), c = await signIn(60 * DAY);
    await start(a, { bought: { "frame-rope": { at: new Date(Date.now() - 5 * DAY).toISOString() } }, earned: dailies(5) });
    await start(b, { earned: dailies(40) });
    await start(c, { bought: { "head-cap": { at: new Date(Date.now() - 5 * DAY).toISOString() } }, earned: dailies(5) });
    expect(HOLD_DAYS).toBe(3);
    const lid = (await (await call("POST", "/trade/listings", a.h, { item: "frame-rope", want: { coins: 300 } })).json<any>()).mine[0].id;
    expect((await call("POST", `/trade/listings/${lid}/offer`, b.h, { give: { coins: 300 } })).status).toBe(200);
    const coinsA = await purse(a);
    expect(coinsA).toBe(0);
    const view = await (await call("GET", "/trade", a.h)).json<any>();
    expect(view.arriving).toHaveLength(1);
    expect(arrivesText(view.arriving[0].due, Date.now())).toBe("Arrives in 3 days");
    /* Not spendable on C's listing yet. */
    const cl = (await (await call("POST", "/trade/listings", c.h, { item: "head-cap", want: { coins: 200 } })).json<any>()).mine[0].id;
    const tooSoon = await call("POST", `/trade/listings/${cl}/offer`, a.h, { give: { coins: 200 } });
    expect(tooSoon.status).toBe(409);
    expect((await tooSoon.json<any>()).error).toBe("short");
    /* Three days on, they are there. */
    await env.DB.prepare("UPDATE trade_arrivals SET due = ? WHERE user_id = ?").bind(new Date(Date.now() - 1).toISOString(), a.u.id).run();
    expect((await call("POST", `/trade/listings/${cl}/offer`, a.h, { give: { coins: 200 } })).status).toBe(200);
    expect(await purse(a)).toBe(100);
  });
});

describe("a run that is not counted brings no service points", () => {
  const post = (h: Record<string, string>, ms: number, at: number) => call("POST", "/service/run", h, { ms, acc: 98, keys: Math.round(ms / 200), even: false, at: new Date(at).toISOString() });
  const points = async (id: string) => (await env.DB.prepare("SELECT pts FROM service_points WHERE period = 'all' AND user_id = ?").bind(id).first<{ pts: number }>())?.pts ?? 0;

  it("for the time up to the refusal, and the next run's count", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "daily");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    const t = await ticketFor(u.id, "daily");
    const again = await (await submit(h, { ticket: t.ticket, log: pack(s.log), claimed: claimFor(s.log, "daily", t.seed) })).json<any>();
    expect(again.reason).toBe("copied");
    expect(await (await post(h, 30_000, Date.now())).json<any>()).toMatchObject({ ok: false, reason: "overlap" });
    expect(await points(u.id)).toBe(0);
    await env.DB.prepare("UPDATE service_clock SET until = until - 60000 WHERE user_id = ?").bind(u.id).run();
    expect((await (await post(h, 30_000, Date.now())).json<any>()).ok).toBe(true);
    expect(await points(u.id)).toBeGreaterThan(0);
  });

  it("but one refused for any other reason leaves the clock alone", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "time-60");
    const res = await (await submit(h, { ...s.body, prefs: 1 })).json<any>();
    expect(res.reason).toBe("settings");
    expect((await (await post(h, 30_000, Date.now())).json<any>()).ok).toBe(true);
  });
});
