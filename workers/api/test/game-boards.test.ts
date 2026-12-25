import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, signIn } from "./social-helpers.js";
import { issueGameTicket } from "../src/lb/games.js";
import { GAME_BOARDS } from "../../../src/assets/js/games/game-boards.js";
import { cipherPool, golfShortPool } from "../../../src/assets/js/games/pools.js";
import {
  GIVEN, NEXT_MS, MARK, board as cipherBoard, classicLines, dailyDispatch, dispatch, replayCiphers, seeded, sprintLines,
} from "../../../src/assets/js/games/ciphers-rules.js";
import { replayRace } from "../../../src/assets/js/games/game-check.js";
import { raceText } from "../../../src/assets/js/games/word-pool.js";
import { raceWords } from "../src/lb/race-words.js";
import { NEXT_MS as GOLF_NEXT, course, dailyCourse, dailyScore, replayGolf } from "../../../src/assets/js/games/golf-rules.js";
import { STORIES } from "../../../src/assets/js/games/constellations-lines.js";
import { figureOfDay } from "../../../src/assets/js/games/constellations-day.js";
import { fold } from "../../../src/assets/js/games/constellations-rules.js";
import { periodOf } from "../../../src/assets/js/engine/ranked.js";
import { paceWeight } from "../../../src/assets/js/games/pace.js";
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

  it("accepts a Sprint of 60 seconds, the pauses between dispatches among them, and refuses keys past them", async () => {
    const { u, h } = await signIn();
    const sprint = (seed: number, extra: number) => {
      const rand = seeded(seed);
      let lines = sprintLines(CIPHERS, rand);
      const events: Ev[] = [];
      let t = 0, n = 0;
      for (;;) {
        if (n >= lines.length) lines = lines.concat(sprintLines(CIPHERS, rand));
        const b = cipherBoard(dispatch(lines[n], GIVEN.sprint[0]!, rand));
        let done = true;
        for (const ch of b.rest()) {
          /* The key's own step, so an honest round never types past the bell. */
          const step = 110 + (events.length % 5) * 30;
          if (t + step >= 60_000 + extra) { done = false; break; }
          t += step;
          events.push([t, ch, "r"]);
        }
        if (!done) return { events, ms: t + 16 };
        n++;
        /* The bell may ring in the pause, before the next dispatch. */
        if (t + NEXT_MS + 16 >= 60_000 + extra) return { events, ms: 60_000 + extra + 16 };
        t += NEXT_MS + 16;
        events.push([t, MARK, "-"]);
      }
    };
    const a = await issueGameTicket(env, u.id, "ciphers-sprint", Date.now() - 10 * 60_000);
    const fair = sprint(a.seed, 0);
    const rep = replayCiphers({ mode: "sprint", seed: a.seed, day: "", pool: CIPHERS, events: fair.events.map(([x, k]) => [x, k]) });
    expect(fair.ms).toBeLessThanOrEqual(60_016);
    const ok = await (await submit(h, { ticket: a.ticket, log: pack(fair.events), claimed: { score: rep.points, ms: fair.ms } })).json<any>();
    expect(ok.accepted).toBe(true);
    const b = await issueGameTicket(env, u.id, "ciphers-sprint", Date.now() - 10 * 60_000);
    const long = sprint(b.seed, 5000);
    const over = await (await submit(h, { ticket: b.ticket, log: pack(long.events), claimed: { score: 1000, ms: long.ms } })).json<any>();
    expect(over.accepted).toBe(false);
    expect(over.flags).toContain("overtime");
  });

  /* REMOVE AFTER JANUARY 5, 2027, with oldClock (games/ciphers-rules.js). */
  describe("a Sprint from a page opened before its clock changed", () => {
    /* Its 60 seconds stop between dispatches. `most`: the typing time it runs to. */
    const oldSprint = (seed: number, most: number) => {
      const rand = seeded(seed);
      const lines = sprintLines(CIPHERS, rand);
      const events: Ev[] = [];
      let t = 0, used = 0;
      for (let n = 0; ; n++) {
        const b = cipherBoard(dispatch(lines[n], GIVEN.sprint[0]!, rand));
        const start = t;
        for (const ch of b.rest()) {
          const step = 110 + (events.length % 5) * 30;
          if (used + (t + step - start) >= most) return { events, ms: t + 16 };
          t += step;
          events.push([t, ch, "r"]);
        }
        used += t - start;
        t += NEXT_MS + 16;
        events.push([t, MARK, "-"]);
      }
    };
    const post = async (most: number, change: (score: number) => number = (s) => s) => {
      const { u, h } = await signIn();
      const tk = await issueGameTicket(env, u.id, "ciphers-sprint", Date.now() - 10 * 60_000);
      const round = oldSprint(tk.seed, most);
      const rep = replayCiphers({ mode: "sprint", seed: tk.seed, day: "", pool: CIPHERS, events: round.events.map(([x, k]) => [x, k]), oldClock: true });
      const res = await (await submit(h, { ticket: tk.ticket, log: pack(round.events), claimed: { score: change(rep.points), ms: round.ms } })).json<any>();
      return { res, rep, round, entries: (await (await call("GET", "/lb/games/ciphers-sprint", h)).json<any>()).entries };
    };

    it("is kept for the person and left off the board when it ran past 60 seconds", async () => {
      const { res, rep, round, entries } = await post(60_000);
      expect(round.ms).toBeGreaterThan(61_000);
      expect(res).toMatchObject({ accepted: false, kept: true, reason: "overtime", flags: [], computed: { score: rep.points } });
      expect(entries).toEqual([]);
    });
    it("goes on the board when it ended within 60 seconds, pauses and all", async () => {
      const { res, round, entries } = await post(30_000);
      expect(round.ms).toBeLessThan(60_000);
      expect(res.accepted).toBe(true);
      expect(entries).toHaveLength(1);
    });
    it("is refused when it typed past the old clock too, or claims more than it scored", async () => {
      const long = await post(65_000);
      expect(long.res.accepted).toBe(false);
      expect(long.res.kept).toBeUndefined();
      expect(long.res.flags).toContain("overtime");
      const more = await post(60_000, (s) => s + 5000);
      expect(more.res.kept).toBeUndefined();
      expect(more.res.flags).toEqual(["overtime", "mismatch"]);
      expect(more.entries).toEqual([]);
    });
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

/* A log says which rule it was typed under (games/log-rules.js). */
describe("Typing Golf's two rules for a slip", () => {
  const round = async (slip: [string, string][], v?: number) => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "golf-short", Date.now() - 10 * 60_000);
    const holes = course(GOLF, seeded(tk.seed)), gap = hand(11), events: Ev[] = [];
    let t = 0;
    holes.forEach((hole: any, i: number) => {
      if (i) { t += GOLF_NEXT + 20; events.push([t, MARK, "-"]); }
      const chars = [...hole.text].map((c) => ({ "‘": "'", "’": "'", "“": '"', "”": '"' } as Record<string, string>)[c] || c);
      chars.forEach((c, j) => {
        if (i === 0 && j === 2) for (const [k, r] of slip) { t += gap(); events.push([t, k === "right" ? c : k, r]); }
        t += gap(); events.push([t, c, "r"]);
      });
    });
    return (await submit(h, { ticket: tk.ticket, log: { ...pack(events), ...(v ? { v } : {}) }, claimed: { score: 26, ms: t + GOLF_NEXT } })).json<any>();
  };
  it("takes a slip put right by the right key alone, from a page of today", async () => {
    const res = await round([["#", "x"]], 2);
    expect([res.accepted, res.computed.score]).toEqual([true, 26]);
  });
  it("takes a right key that an older page held, and its Backspace", async () => {
    const res = await round([["#", "x"], ["right", "x"], ["\b", "-"]]);
    expect([res.accepted, res.computed.score]).toEqual([true, 26]);
  });
});

/* A round of golf: every hole clean but the first, with `slips` wrong
   keys there, each taken out, played for `upTo` holes. */
function playGolf(holes: any[], slips: number, seed = 9, upTo = 9) {
  const gap = hand(seed);
  const events: Ev[] = [];
  let t = 0;
  holes.slice(0, upTo).forEach((hole: any, i: number) => {
    if (i) { t += GOLF_NEXT + 20; events.push([t, MARK, "-"]); }
    const chars = [...hole.text].map((c) => ({ "‘": "'", "’": "'", "“": '"', "”": '"' } as Record<string, string>)[c] || c);
    chars.forEach((c, j) => {
      if (i === 0 && j < slips) { t += gap(); events.push([t, "#", "x"]); t += gap(); events.push([t, "\b", "-"]); }
      t += gap(); events.push([t, c, "r"]);
    });
  });
  const rep = replayGolf({ holes, events: events.map(([a, k]) => [a, k]) });
  return { events, ms: t + GOLF_NEXT, score: rep.points };
}
type Who = Awaited<ReturnType<typeof signIn>>;
const playDaily = async (w: Who, slips: number, upTo = 9) => {
  const tk = await issueGameTicket(env, w.u.id, "golf-daily", Date.now() - 10 * 60_000);
  const r = playGolf(dailyCourse(GOLF, tk.day), slips, 9 + slips, upTo);
  return (await submit(w.h, { ticket: tk.ticket, log: pack(r.events), claimed: { score: r.score, ms: r.ms } })).json<any>();
};
const golfCamps = async (w: Who) => (await call("GET", "/lb/games/golf-daily/camps", w.h)).json<any>();
const befriend = async (a: Who, b: Who) => { await call("POST", `/friends/${b.u.handle}`, a.h); await call("POST", `/friends/${a.u.handle}`, b.h); };
const joinCamp = async (maker: Who, id: string, b: Who) => {
  await befriend(maker, b);
  await call("POST", `/groups/${id}/invite`, maker.h, { to: b.u.handle });
  await call("POST", `/groups/${id}/join`, b.h);
};
const makeCamp = async (a: Who, ...others: Who[]) => {
  const { id } = await (await call("POST", "/groups", a.h)).json<any>();
  for (const o of others) await joinCamp(a, id, o);
  return id as string;
};

describe("Typing Golf's daily course", () => {
  it("is the day's, scored by its strokes over par, on today's board and all time's", async () => {
    const a = await signIn();
    const res = await playDaily(a, 4);
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(dailyScore(4));
    expect(res.windows.map((w: any) => w.window)).toEqual(["day", "all"]);
  });

  it("ranks fewer strokes over par higher, past the point where points run out", async () => {
    const a = await signIn(), b = await signIn();
    await playDaily(a, 7);
    const res = await playDaily(b, 5);
    expect(res.rank).toBe(1);
  });

  it("refuses a course not played to its ninth hole", async () => {
    const a = await signIn();
    const res = await playDaily(a, 0, 5);
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("not_finished");
  });

  it("refuses the keys of another day's course", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "golf-daily", Date.now() - 10 * 60_000);
    const r = playGolf(dailyCourse(GOLF, "2026-01-05"), 0);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(r.events), claimed: { score: r.score, ms: r.ms } })).json<any>();
    expect(res.accepted).toBe(false);
  });

  it("gives an account one round a day, and spends no other daily's", async () => {
    const { h } = await signIn();
    expect((await ticketCall(h, "golf-daily")).status).toBe(200);
    const again = await ticketCall(h, "golf-daily");
    expect(again.status).toBe(409);
    const err = await again.json<any>();
    expect(err.error).toBe("played_today");
    expect(err.message).toContain("today's course");
    expect((await ticketCall(h, "ciphers-daily")).status).toBe(200);
  });
});

/* The day's story typed whole, with one wrong key in each of the first
   `slips` lines, then `look` ms at the picture before Enter. */
function tellStory(con: string, slips = 0, { seed = 3, look = 4000, lines = 99 } = {}) {
  const story = STORIES.find((s: any) => s.con === con)!, gap = hand(seed), events: Ev[] = [];
  let t = 0;
  story.lines.slice(0, lines).forEach(([, text]: any, i: number) => {
    if (i < slips) { t += gap(); events.push([t, text[0] === "x" ? "z" : "x", "x"]); }
    for (const ch of fold(text)) { t += gap(); events.push([t, ch, "r"]); }
  });
  const ms = t;
  events.push([t + look, "\n", "-"]);
  return { events, ms, end: t + look, clear: Math.min(lines, story.lines.length) - slips };
}
const starDay = async (w: Who, slips = 0, how: any = {}, con?: string) => {
  const tk = await issueGameTicket(env, w.u.id, "starbystar-daily", Date.now() - 10 * 60_000);
  const r = tellStory(con ?? figureOfDay(tk.day), slips, how);
  return { r, res: await (await submit(w.h, { ticket: tk.ticket, board: "starbystar-daily", log: pack(r.events), claimed: { score: r.clear, ms: r.end } })).json<any>() };
};

describe("Star by Star's day, told again from its keys", () => {
  it("takes the day's constellation, by its clear stars and the time to the last of them, on today's board alone", async () => {
    const { r, res } = await starDay(await signIn(), 1);
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(r.clear);
    expect(res.computed.ms).toBe(r.ms);
    expect(res.windows.map((w: any) => w.window)).toEqual(["day"]);
  });

  it("puts clear stars before speed, and speed before nothing", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await starDay(a, 1, { seed: 5 });
    expect((await starDay(b, 0, { seed: 5, look: 60_000 })).res.rank).toBe(1);
    const slow = tellStory("Ori", 0, { seed: 5 }), quick = tellStory("Ori", 0, { seed: 8 });
    expect((await starDay(c, 0, { seed: 8 })).res.rank).toBe(quick.ms < slow.ms ? 1 : 2);
  });

  it("gives equal rounds one place, and the round after them the place after both", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    expect((await starDay(a, 0, { seed: 5 })).res.rank).toBe(1);
    expect((await starDay(b, 0, { seed: 5, look: 9000 })).res.rank).toBe(1);
    expect((await starDay(c, 1, { seed: 5 })).res.rank).toBe(3);
    const board = await (await call("GET", "/lb/games/starbystar-daily", c.h)).json<any>();
    expect(board.entries.map((e: any) => e.rank)).toEqual([1, 1, 3]);
    expect(board.me.rank).toBe(3);
  });

  it("is the only board that does: on every other the earlier of two equal rounds is first, as before", async () => {
    expect(Object.entries(GAME_BOARDS).filter(([, b]: any) => b.ties).map(([id]) => id)).toEqual(["starbystar-daily"]);
    /* Two equal entries on every board, the later one written first. */
    const early = await signIn(), late = await signIn();
    for (const [id, spec] of Object.entries(GAME_BOARDS) as any) {
      const period = periodOf(spec.windows[0], Date.now())!;
      for (const [w, at] of [[late, "2026-12-24T09:00:00.000Z"], [early, "2026-12-24T08:00:00.000Z"]] as const) {
        await env.DB.prepare(`INSERT INTO game_entries (board, period, user_id, score, ms, acc, at) VALUES (?, ?, ?, 5, 60000, 99, ?)`).bind(id, period, w.u.id, at).run();
      }
      const board = await (await call("GET", `/lb/games/${id}`, late.h)).json<any>();
      expect([id, board.entries.map((e: any) => [e.handle, e.rank]), board.me.rank]).toEqual([id, [[early.u.handle, 1], [late.u.handle, spec.ties ? 1 : 2]], spec.ties ? 1 : 2]);
    }
  });

  it("refuses another constellation, half of one, and more clear stars than the keys left", async () => {
    const other = STORIES.map((s: any) => s.con).find((x: string) => x !== figureOfDay(new Date().toISOString().slice(0, 10)))!;
    expect((await starDay(await signIn(), 0, {}, other)).res.accepted).toBe(false);
    expect((await starDay(await signIn(), 0, { lines: 3 })).res.reason).toBe("not_whole");
    const w = await signIn(), tk = await issueGameTicket(env, w.u.id, "starbystar-daily", Date.now() - 10 * 60_000), r = tellStory(figureOfDay(tk.day), 2);
    const res = await (await submit(w.h, { ticket: tk.ticket, log: pack(r.events), claimed: { score: r.clear + 1, ms: r.end } })).json<any>();
    expect(res.reason).toBe("mismatch");
  });

  it("gives an account one a day, and spends no other daily's", async () => {
    const { h } = await signIn();
    expect((await ticketCall(h, "starbystar-daily")).status).toBe(200);
    const again = await ticketCall(h, "starbystar-daily");
    expect(again.status).toBe(409);
    expect((await again.json<any>()).message).toContain("today's constellation");
    expect((await ticketCall(h, "golf-daily")).status).toBe(200);
  });
});

describe("the camp's golf card", () => {
  it("shows each member's strokes over par, the fewest first, and who has no card", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await makeCamp(a, b, c);
    await playDaily(a, 3);
    await playDaily(b, 1);
    const r = await golfCamps(a);
    expect(r.camps).toHaveLength(1);
    expect(r.camps[0].members.map((m: any) => [m.handle, m.me, m.over])).toEqual([
      [b.u.handle, false, 1], [a.u.handle, true, 3], [c.u.handle, false, null],
    ]);
  });

  it("is for members alone: not signed out, not an invited friend, not someone who left", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    const id = await makeCamp(a, b);
    await befriend(a, c);
    await call("POST", `/groups/${id}/invite`, a.h, { to: c.u.handle });
    expect((await call("GET", "/lb/games/golf-daily/camps")).status).toBe(401);
    expect((await golfCamps(c)).camps).toEqual([]);
    expect((await golfCamps(d)).camps).toEqual([]);
    expect((await golfCamps(a)).camps[0].members).toHaveLength(2);
    await call("DELETE", `/groups/${id}`, b.h);
    expect((await golfCamps(b)).camps).toEqual([]);
    expect((await golfCamps(a)).camps).toEqual([]);
  });

  it("leaves out anyone blocked, either way", async () => {
    const maker = await signIn(), a = await signIn(), b = await signIn();
    await makeCamp(maker, a, b);
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, new Date().toISOString()).run();
    const seen = async (w: Who) => (await golfCamps(w)).camps[0].members.map((m: any) => m.handle).sort();
    expect(await seen(a)).toEqual([maker.u.handle, a.u.handle].sort());
    expect(await seen(b)).toEqual([maker.u.handle, b.u.handle].sort());
    expect(await seen(maker)).toHaveLength(3);
  });

  it("obeys Post my runs to the boards, and Remove my entries", async () => {
    const a = await signIn(), b = await signIn();
    await makeCamp(a, b);
    await setPosting(b.h, false);
    expect((await (await ticketCall(b.h, "golf-daily")).json<any>()).posting).toBe(false);
    await playDaily(a, 0);
    const over = async () => (await golfCamps(b)).camps[0].members.find((m: any) => m.handle === a.u.handle).over;
    expect(await over()).toBe(0);
    await call("DELETE", "/lb/me", a.h);
    expect(await over()).toBe(null);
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

  /* A race typed as a test is (games/running-line.js): its text comes from
     the ticket, and its speed from whole right words. */
  describe("typed as a test is", () => {
    const race = async (over: { lang?: string; text?: string; keys?: (text: string) => string[]; h?: unknown; score?: number; board?: string } = {}) => {
      const { u, h } = await signIn(), lang = over.lang ?? "en";
      const tk = await issueGameTicket(env, u.id, over.board ?? "race-easy", Date.now() - 5 * 60_000);
      const text = over.text ?? raceText(raceWords("en")!, seeded(tk.seed)), drawn = over.lang && !over.text ? raceText(raceWords(lang)!, seeded(tk.seed)) : text;
      const gap = hand(5), events: Ev[] = [];
      let t = 0;
      for (const k of over.keys ? over.keys(drawn) : [...drawn]) { t += gap(); events.push([t, k, k === "\b" ? "-" : "r"]); }
      const rep = replayRace({ text: drawn, events: events.map(([a, k]) => [a, k]), how: (over.h ?? {}) as any });
      const speed = Math.round(rep.credit / 5 / (rep.ms / 60000));
      return { rep, res: await (await submit(h, { ticket: tk.ticket, log: { ...pack(events), v: 3, h: over.h ?? {} }, claimed: { score: over.score ?? speed, ms: t, won: true, lang } })).json<any>(), speed };
    };
    it("takes a clean race on its ticket's own text, in English and in Spanish", async () => {
      for (const lang of ["en", "es"]) { const r = await race({ lang }); expect([r.res.accepted, r.res.computed.score]).toEqual([true, r.speed]); }
    });
    it("refuses a text the ticket did not give", async () => {
      const r = await race({ text: Array(40).fill("aaaa").join(" ") });
      expect(r.res.accepted).toBe(false);
    });
    it("counts a word left wrong for nothing, and one put right in full", async () => {
      const left = await race({ keys: (t) => ["#", ...[...t].slice(1)] }), fixed = await race({ keys: (t) => ["#", "\b", ...t] });
      expect(left.res.accepted).toBe(true);
      expect(left.rep.credit).toBeLessThan(left.rep.rights);
      expect(fixed.res.accepted).toBe(true);
      expect(fixed.rep.credit).toBe(fixed.rep.rights);
    });
    it("counts no win for a text typed on past the other car's finish", async () => {
      const r = await race({ board: "race-pro" });
      expect(r.rep.done && r.speed < 100).toBe(true);
      expect([r.res.accepted, r.res.reason]).toEqual([false, "not_won"]);
    });
    it("reads the keys by the person's own settings", async () => {
      const r = await race({ keys: (t) => ["#", ...t], h: { stop: "letter" } });
      expect([r.res.accepted, r.res.computed.score]).toEqual([true, r.speed]);
    });
    it("refuses a speed that is not the text's, and a language with no list", async () => {
      expect((await race({ score: 200 })).res.reason).toBe("mismatch");
      const { u, h } = await signIn(), tk = await issueGameTicket(env, u.id, "race-easy", Date.now() - 5 * 60_000);
      const none = await (await submit(h, { ticket: tk.ticket, log: { t: [900], k: "a", r: "r", v: 3 }, claimed: { score: 60, ms: 900, won: true, lang: "zz" } })).json<any>();
      expect(none.accepted).toBe(false);
    });
  });
});

describe("Keep the Fire's boards", () => {
  /* Before the pace's weight: 90 a right key, and 1,000 for each Elder. */
  const most = (keys: number, elders: number, pace: number) => Math.ceil((90 * keys + 1000 * elders) * paceWeight(pace));

  it("gives each account one ticket a day for Tonight", async () => {
    const { h } = await signIn();
    expect((await ticketCall(h, "fire-tonight")).status).toBe(200);
    const again = await ticketCall(h, "fire-tonight");
    expect(again.status).toBe(409);
    const body = await again.json<any>();
    expect(body.error).toBe("played_today");
    expect(body.message).toContain("today's night");
    /* And it spends no other daily's. */
    expect((await ticketCall(h, "ciphers-daily")).status).toBe(200);
  });

  it("takes Tonight at what its keys could earn at the pace, with two Elders at most, and no more", async () => {
    const { u, h } = await signIn();
    const events = playAction(600, 290_000);
    const a = await issueGameTicket(env, u.id, "fire-tonight", Date.now() - 10 * 60_000);
    const fair = await (await submit(h, { ticket: a.ticket, log: pack(events), claimed: { score: most(600, 2, 60), ms: 291_000, pace: 60, won: true } })).json<any>();
    expect(fair.accepted).toBe(true);
    const day = await (await call("GET", "/lb/games/fire-tonight", h)).json<any>();
    expect(day.entries.length).toBe(1);
    const other = await signIn();
    const b = await issueGameTicket(env, other.u.id, "fire-tonight", Date.now() - 10 * 60_000);
    const over = await (await submit(other.h, { ticket: b.ticket, log: pack(events), claimed: { score: most(600, 2, 60) + 1, ms: 291_000, pace: 60, won: true } })).json<any>();
    expect(over.accepted).toBe(false);
    expect(over.reason).toBe("score_bound");
  });

  it("lets the watch earn one Elder's worth, and one more for each 160 seconds it lasts", async () => {
    const { u, h } = await signIn();
    const a = await issueGameTicket(env, u.id, "fire-watch", Date.now() - 10 * 60_000);
    const long = await (await submit(h, { ticket: a.ticket, log: pack(playAction(300, 170_000)), claimed: { score: most(300, 2, 60), ms: 170_500, pace: 60 } })).json<any>();
    expect(long.accepted).toBe(true);
    const b = await issueGameTicket(env, u.id, "fire-watch", Date.now() - 10 * 60_000);
    const short = await (await submit(h, { ticket: b.ticket, log: pack(playAction(300, 150_000)), claimed: { score: most(300, 2, 60), ms: 150_500, pace: 60 } })).json<any>();
    expect(short.accepted).toBe(false);
    expect(short.reason).toBe("score_bound");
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

describe("a closed board: Star Shooter's Survival", () => {
  it("gives no ticket, stays out of the hub, and still shows its scores of all time", async () => {
    const { u, h } = await signIn();
    await call("GET", "/lb/games/hub", h);
    await env.DB.prepare("INSERT INTO game_entries (board, period, user_id, score, ms, acc, at) VALUES ('stars-survival', 'all', ?, 4321, 90000, 97, '2026-12-01T10:00:00.000Z')").bind(u.id).run();
    const t = await ticketCall(h, "stars-survival");
    expect(t.status).toBe(410);
    expect((await t.json<any>()).error).toBe("board_closed");
    const hub = await (await call("GET", "/lb/games/hub", h)).json<any>();
    expect(hub.boards.some((x: any) => x.board === "stars-survival")).toBe(false);
    const b = await (await call("GET", "/lb/games/stars-survival", h)).json<any>();
    expect(b.window).toBe("all");
    expect(b.entries.map((e: any) => [e.handle, e.score])).toEqual([[u.handle, 4321]]);
    expect(b.me.rank).toBe(1);
    expect((await call("GET", "/lb/games/stars-survival?window=week", h)).status).toBe(400);
  });
});
