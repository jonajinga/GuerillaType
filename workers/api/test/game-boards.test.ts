import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, signIn } from "./social-helpers.js";
import { issueGameTicket } from "../src/lb/games.js";
import { cipherPool, golfShortPool } from "../../../src/assets/js/games/pools.js";
import {
  GIVEN, NEXT_MS, MARK, board as cipherBoard, classicLines, dailyDispatch, dispatch, replayCiphers, seeded, sprintLines,
} from "../../../src/assets/js/games/ciphers-rules.js";
import { NEXT_MS as GOLF_NEXT, course, replayGolf } from "../../../src/assets/js/games/golf-rules.js";
import PROVERBS from "../../../src/data/proverbs.json";

/* The game boards (plans/boards.md, "Game boards"; src/lb/games.ts):
   a ticket for each round, spent once; Ciphers and Typing Golf replayed
   from the ticket's seed; the action games held to their bounds; and
   Post my runs to the boards obeyed. */

beforeEach(clearAll);

const CIPHERS = cipherPool(PROVERBS);
const GOLF = golfShortPool(PROVERBS);
type Ev = [number, string, string];

const ticketCall = (h: Record<string, string>, board: string) => call("POST", "/lb/games/ticket", h, { board });
const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/games/submit", h, body);
const setPosting = (h: Record<string, string>, on: boolean) => call("PUT", "/lb/posting", h, { on });

/* The shell's log: the time since the event before, the keys, the results. */
function pack(events: Ev[]) {
  let last = 0;
  const t: number[] = [];
  for (const [at] of events) { t.push(at - last); last = at; }
  return { t, k: events.map((e) => e[1]).join(""), r: events.map((e) => e[2]).join("") };
}
/* A hand's gaps: uneven, and never a metronome. */
const hand = (seed: number) => { const r = seeded(seed); return () => 90 + Math.floor(r() * 140); };

/* An honest Classic round of Ciphers from a seed, as the page plays it:
   every key right, each dispatch after the first begun a frame after
   its pause. */
function playClassic(seed: number) {
  const rand = seeded(seed);
  const lines = classicLines(CIPHERS, rand);
  const gap = hand(seed + 1);
  const events: Ev[] = [];
  let t = 0, finish = 0;
  lines.forEach((line: any, n: number) => {
    if (n) { t = finish + NEXT_MS + 16; events.push([t, MARK, "-"]); }
    const b = cipherBoard(dispatch(line, GIVEN.classic[n]!, rand));
    for (const ch of b.rest()) { t += gap(); events.push([t, ch, "r"]); }
    finish = t;
  });
  const ms = finish + NEXT_MS + 16;
  const rep = replayCiphers({ mode: "classic", seed, day: "", pool: CIPHERS, events: events.map(([a, k]) => [a, k]) });
  return { events, ms, score: rep.points, rep };
}

/* A Sprint of an action game: `keys` right keys over `span` ms. */
function playAction(keys: number, span: number, even = false) {
  const gap = hand(keys);
  const events: Ev[] = [];
  let t = 400;
  for (let i = 0; i < keys; i++) {
    t += even ? Math.floor((span - 400) / keys) : Math.min(gap(), Math.max(40, span - t));
    events.push([Math.min(t, span), "abcdefghij"[i % 10]!, "r"]);
  }
  return events;
}

describe("Ciphers, replayed from the seed", () => {
  it("accepts a fair round, with the Worker's own score, on this week's board and all time's", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ciphers-classic", Date.now() - 10 * 60_000);
    const round = playClassic(tk.seed);
    expect(round.rep.flags).toEqual([]);
    expect(round.rep.decoded).toBe(5);
    const res = await (await submit(h, { ticket: tk.ticket, board: "ciphers-classic", log: pack(round.events), claimed: { score: round.score, ms: round.ms } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(round.score);
    expect(res.rank).toBe(1);
    expect(res.windows.map((w: any) => w.window)).toEqual(["week", "all"]);
    const b = await (await call("GET", "/lb/games/ciphers-classic", h)).json<any>();
    expect(b.entries[0].score).toBe(round.score);
    expect(b.me.rank).toBe(1);
    const hub = await (await call("GET", "/lb/games/hub", h)).json<any>();
    const row = hub.boards.find((x: any) => x.board === "ciphers-classic");
    expect(row.total).toBe(1);
    expect(row.me.rank).toBe(1);
  });

  it("refuses a round whose score is not what its keys earned", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ciphers-classic", Date.now() - 10 * 60_000);
    const round = playClassic(tk.seed);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(round.events), claimed: { score: round.score + 500, ms: round.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("mismatch");
  });

  it("refuses keys typed for another seed's round", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ciphers-classic", Date.now() - 10 * 60_000);
    const round = playClassic((tk.seed + 1) >>> 0);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(round.events), claimed: { score: round.score, ms: round.ms } })).json<any>();
    expect(res.accepted).toBe(false);
  });

  it("accepts a Sprint, whose clock stops between dispatches, and refuses keys past its 60 seconds", async () => {
    const { u, h } = await signIn();
    const sprint = (seed: number, extra: number) => {
      const rand = seeded(seed);
      let lines = sprintLines(CIPHERS, rand);
      const events: Ev[] = [];
      let t = 0, used = 0, n = 0;
      for (;;) {
        if (n >= lines.length) lines = lines.concat(sprintLines(CIPHERS, rand));
        const b = cipherBoard(dispatch(lines[n], GIVEN.sprint[0]!, rand));
        const start = t;
        let done = true;
        for (const ch of b.rest()) {
          if (used + (t + 150 - start) >= 60_000 + extra) { done = false; break; }
          t += 110 + (events.length % 5) * 30;
          events.push([t, ch, "r"]);
        }
        if (!done) return { events, ms: t + 16 };
        used += t - start; n++;
        t += NEXT_MS + 16;
        events.push([t, MARK, "-"]);
      }
    };
    const a = await issueGameTicket(env, u.id, "ciphers-sprint", Date.now() - 10 * 60_000);
    const fair = sprint(a.seed, 0);
    const rep = replayCiphers({ mode: "sprint", seed: a.seed, day: "", pool: CIPHERS, events: fair.events.map(([x, k]) => [x, k]) });
    expect(fair.ms).toBeGreaterThan(61_000);
    const ok = await (await submit(h, { ticket: a.ticket, log: pack(fair.events), claimed: { score: rep.points, ms: fair.ms } })).json<any>();
    expect(ok.accepted).toBe(true);
    const b = await issueGameTicket(env, u.id, "ciphers-sprint", Date.now() - 10 * 60_000);
    const long = sprint(b.seed, 5000);
    const over = await (await submit(h, { ticket: b.ticket, log: pack(long.events), claimed: { score: 1000, ms: long.ms } })).json<any>();
    expect(over.accepted).toBe(false);
    expect(over.flags).toContain("overtime");
  });

  it("gives each account one Daily ticket a day", async () => {
    const { h } = await signIn();
    const first = await ticketCall(h, "ciphers-daily");
    expect(first.status).toBe(200);
    expect((await first.json<any>()).day).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    const again = await ticketCall(h, "ciphers-daily");
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("played_today");
  });

  it("replays the Daily from the date", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ciphers-daily", Date.now() - 5 * 60_000);
    const b = cipherBoard(dailyDispatch(CIPHERS, tk.day));
    const gap = hand(3);
    let t = 0;
    const events: Ev[] = [...b.rest()].map((ch) => { t += gap(); return [t, ch, "r"] as Ev; });
    const rep = replayCiphers({ mode: "daily", seed: tk.seed, day: tk.day, pool: CIPHERS, events: events.map(([a, k]) => [a, k]) });
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(events), claimed: { score: rep.points, ms: t + NEXT_MS } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.windows.map((w: any) => w.window)).toEqual(["day", "all"]);
  });
});

describe("Typing Golf, replayed", () => {
  it("accepts the short course from the seed and scores its strokes", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "golf-short", Date.now() - 10 * 60_000);
    const holes = course(GOLF, seeded(tk.seed));
    const gap = hand(9);
    const events: Ev[] = [];
    let t = 0;
    holes.forEach((hole: any, i: number) => {
      if (i) { t += GOLF_NEXT + 20; events.push([t, MARK, "-"]); }
      const chars = [...hole.text].map((c) => ({ "‘": "'", "’": "'", "“": '"', "”": '"' } as Record<string, string>)[c] || c);
      chars.forEach((c, j) => {
        /* One slip on the first hole: a wrong key and its Backspace, a bogey. */
        if (i === 0 && j === 2) { t += gap(); events.push([t, "#", "x"]); t += gap(); events.push([t, "\b", "-"]); }
        t += gap(); events.push([t, c, "r"]);
      });
    });
    const rep = replayGolf({ holes, events: events.map(([a, k]) => [a, k]) });
    expect(rep.points).toBe(26);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(events), claimed: { score: 26, ms: t + GOLF_NEXT } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(26);
  });
});

describe("the action games, held to their bounds", () => {
  it("accepts a score its keys could earn", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    const events = playAction(240, 59_000);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(events), claimed: { score: 240 * 25, ms: 60_010, count: 40 } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(6000);
  });

  it("refuses a score more than its keys could earn", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    const events = playAction(240, 59_000);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(events), claimed: { score: 240 * 60 + 1, ms: 60_010, count: 40 } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("score_bound");
    const b = await (await call("GET", "/lb/games/catch-sprint", h)).json<any>();
    expect(b.entries).toEqual([]);
  });

  it("refuses a Sprint that ran past its time, and keys typed like a metronome", async () => {
    const { u, h } = await signIn();
    const a = await issueGameTicket(env, u.id, "stars-sprint", Date.now() - 5 * 60_000);
    const long = await (await submit(h, { ticket: a.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 1000, ms: 75_000 } })).json<any>();
    expect(long.accepted).toBe(false);
    expect(long.reason).toBe("overtime");
    const b = await issueGameTicket(env, u.id, "stars-sprint", Date.now() - 5 * 60_000);
    const even = await (await submit(h, { ticket: b.ticket, log: pack(playAction(240, 59_000, true)), claimed: { score: 1000, ms: 60_000 } })).json<any>();
    expect(even.accepted).toBe(false);
    expect(even.reason).toBe("bot");
  });

  it("refuses a round longer than its ticket has existed", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 10_000);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 1000, ms: 60_000 } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("too_quick");
  });

  it("takes a Typing Race only as a win over its ghost, at the speed its keys show", async () => {
    const { u, h } = await signIn();
    /* 150 right keys in 30 seconds: 60 wpm. */
    /* Gaps of 130 to 270 ms in turn, a hand's spread (verify.js, bot_shape). */
    const G = [130, 170, 230, 270];
    let tt = 0;
    const events: Ev[] = Array.from({ length: 150 }, (_, i) => [(tt += G[i % 4]!), "a", "r"] as Ev);
    const at = events[events.length - 1]![0];
    const speed = Math.round((150 / 5) / (at / 60000));
    const a = await issueGameTicket(env, u.id, "race-easy", Date.now() - 5 * 60_000);
    const won = await (await submit(h, { ticket: a.ticket, log: pack(events), claimed: { score: speed, ms: at, won: true } })).json<any>();
    expect(won.accepted).toBe(true);
    const b = await issueGameTicket(env, u.id, "race-hard", Date.now() - 5 * 60_000);
    const lost = await (await submit(h, { ticket: b.ticket, log: pack(events), claimed: { score: speed, ms: at, won: true } })).json<any>();
    expect(lost.accepted).toBe(false);
    expect(lost.reason).toBe("not_won");
  });
});

describe("tickets and the switch", () => {
  it("spends a ticket once", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    const body = { ticket: tk.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 3000, ms: 60_000 } };
    expect((await (await submit(h, body)).json<any>()).accepted).toBe(true);
    const again = await submit(h, body);
    expect(again.status).toBe(409);
    expect((await again.json<any>()).error).toBe("ticket_used");
  });

  it("refuses another account's ticket", async () => {
    const a = await signIn();
    const b = await signIn();
    const tk = await issueGameTicket(env, a.u.id, "catch-sprint", Date.now() - 5 * 60_000);
    const res = await submit(b.h, { ticket: tk.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 3000, ms: 60_000 } });
    expect(res.status).toBe(403);
  });

  it("with posting off, issues no ticket and takes no round, and leaves the ticket unspent", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    await setPosting(h, false);
    expect(await (await ticketCall(h, "catch-sprint")).json<any>()).toEqual({ board: "catch-sprint", posting: false });
    const body = { ticket: tk.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 3000, ms: 60_000 } };
    const off = await (await submit(h, body)).json<any>();
    expect(off.accepted).toBe(false);
    expect(off.reason).toBe("posting_off");
    const left = await env.DB.prepare("SELECT COUNT(*) AS n FROM game_tickets WHERE user_id = ?").bind(u.id).first<any>();
    expect(left.n).toBe(1);
    expect(await env.DB.prepare("SELECT 1 FROM game_entries WHERE user_id = ?").bind(u.id).first()).toBeNull();
    await setPosting(h, true);
    expect((await (await submit(h, body)).json<any>()).accepted).toBe(true);
  });

  it("removes every game entry with Remove my entries", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    await submit(h, { ticket: tk.ticket, log: pack(playAction(240, 59_000)), claimed: { score: 3000, ms: 60_000 } });
    const res = await (await call("DELETE", "/lb/me", h)).json<any>();
    expect(res.removed).toBe(1);
    expect(await env.DB.prepare("SELECT 1 FROM game_entries WHERE user_id = ?").bind(u.id).first()).toBeNull();
  });
});

/* Release 277 (the owner, December 1, 2026: "two decimals"): a race's
   score is its speed to two places, kept in game_entries.exact
   (migration 0078) beside the whole score an older Worker reads. */
describe("Typing Race to two decimal places", () => {
  /* 150 right keys with a hand's gaps, stretched so the last is at `at` ms. */
  function race(at: number): Ev[] {
    const G = [130, 170, 230, 270];
    let tt = 0;
    const base = Array.from({ length: 150 }, (_, i) => (tt += G[i % 4]!));
    return base.map((t, i) => [i === 149 ? at : Math.round((t * at) / tt), "a", "r"] as Ev);
  }
  const exact = (at: number) => (150 / 5) / (at / 60000);
  const two = (v: number) => Math.round(v * 100) / 100;
  const post = async (h: Record<string, string>, id: string, board: string, at: number, claim = exact(at)) => {
    const tk = await issueGameTicket(env, id, board, Date.now() - 5 * 60_000);
    return (await submit(h, { ticket: tk.ticket, log: pack(race(at)), claimed: { score: claim, ms: at, won: true } })).json<any>();
  };

  it("keeps and shows the speed to two places, from an exact claim or a whole one", async () => {
    const { u, h } = await signIn();
    /* 30 words in 29.9 seconds: 60.2006... wpm. */
    const res = await post(h, u.id, "race-easy", 29_900);
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(60.2);
    expect(res.windows[0].best.score).toBe(60.2);
    const row = await env.DB.prepare("SELECT score, exact FROM game_entries WHERE user_id = ? AND period = 'all'").bind(u.id).first<any>();
    expect(row).toEqual({ score: 60, exact: 60.2 });
    const b = await (await call("GET", "/lb/games/race-easy", h)).json<any>();
    expect(b.entries[0].score).toBe(60.2);
    expect(b.me.score).toBe(60.2);
    const hub = await (await call("GET", "/lb/games/hub", h)).json<any>();
    expect(hub.boards.find((x: any) => x.board === "race-easy").leader.score).toBe(60.2);
    /* A card from before claims the speed whole: the Worker's own speed is kept. */
    const other = await signIn();
    const old = await post(other.h, other.u.id, "race-easy", 27_700, Math.round(exact(27_700)));
    expect(old.accepted).toBe(true);
    expect(old.computed.score).toBe(two(exact(27_700)));
  });

  it("judges the ghost on the exact speed: 59.99 wpm does not beat a ghost at 60", async () => {
    const { u, h } = await signIn();
    const res = await post(h, u.id, "race-medium", 30_005);
    expect(two(exact(30_005))).toBe(59.99);
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("not_won");
  });

  it("ranks two speeds with the same whole number by their two places", async () => {
    const a = await signIn(), b = await signIn();
    /* 60.25 and 60.40 wpm: both 60 whole. */
    const ra = await post(a.h, a.u.id, "race-easy", Math.round(1_800_000 / 60.25));
    const rb = await post(b.h, b.u.id, "race-easy", Math.round(1_800_000 / 60.4));
    expect(ra.rank).toBe(1);
    expect(rb.rank).toBe(1);
    const board = await (await call("GET", "/lb/games/race-easy", a.h)).json<any>();
    expect(board.entries.map((e: any) => e.score)).toEqual([60.4, 60.25]);
    expect(board.me.rank).toBe(2);
    /* A slower round of the same whole speed does not replace a faster one. */
    const slower = await post(b.h, b.u.id, "race-easy", Math.round(1_800_000 / 60.1));
    expect(slower.windows[0].improved).toBe(false);
    expect(slower.windows[0].best.score).toBe(60.4);
    /* A faster one does. */
    const faster = await post(a.h, a.u.id, "race-easy", Math.round(1_800_000 / 60.45));
    expect(faster.windows[0].improved).toBe(true);
    expect(faster.rank).toBe(1);
  });

  it("reads an entry from before as its whole score to two places, and a stale exact as its whole score", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const at = new Date().toISOString();
    const put = (id: string, score: number, ex: number | null) => env.DB.prepare(
      "INSERT INTO game_entries (board, period, user_id, score, exact, ms, acc, at) VALUES ('race-pro', 'all', ?, ?, ?, 20000, 100, ?)",
    ).bind(id, score, ex, at).run();
    /* As migration 0078 leaves an old entry: its whole score copied. */
    await put(a.u.id, 101, 101);
    /* Written by an older Worker after the migration: no exact. */
    await put(b.u.id, 104, null);
    /* Raised by an older Worker after the migration: exact left behind. */
    await put(c.u.id, 107, 102.5);
    const board = await (await call("GET", "/lb/games/race-pro?window=all", a.h)).json<any>();
    expect(board.entries.map((e: any) => e.score)).toEqual([107, 104, 101]);
  });
});
