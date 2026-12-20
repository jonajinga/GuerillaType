import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import {
  BEST_RUNS, KIND_CAP, SHORT_CAP, countedRuns, isFreshBoard, isRatedBoard, kindOf, lengthFactor, placeText, placeWeight,
  priorOf, ratingOf, runPoints, seasonOf, textKey,
} from "../../../src/assets/js/engine/rating.js";
import { fillSeasonFromBoards } from "../src/lb/rating.js";
import { anonHeaders, call, claimFor, clearAll, honestSubmission, pack, signIn, ticketFor, typeRun } from "./social-helpers.js";

beforeEach(clearAll);

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const QUOTE = "q-anthony-failure";
/* A quote's run takes a ticket since release 246. */
const quoteRun = async (userId: string, seed = 7, gap?: () => number) => {
  const t = await ticketFor(userId, QUOTE);
  const log = typeRun(rankedText(QUOTE, 0), QUOTE, { seed, ...(gap ? { gap } : {}) });
  return { ticket: t.ticket, board: QUOTE, log: pack(log), claimed: claimFor(log, QUOTE, 0) };
};

/* Rows straight into the tables, for tests about the board's order. */
async function putRating(userId: string, season: string, points: number, runs = 10, at = "2026-11-01T10:00:00.000Z") {
  await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, ?, ?)`)
    .bind(season, userId, points, runs, at).run();
}
const turnOn = (h: Record<string, string>) => call("PUT", "/rating/public", h, { on: true });
const run = (points: number, kind = "quotes", short = false) => ({ points, kind, short });

describe("engine/rating.js (release 578)", () => {
  it("rates quotes and passages, tests, punctuation and numbers, and code, by kind", () => {
    for (const b of ["quote-short", "quote-medium", "quote-long", "year", QUOTE]) expect(kindOf(b)).toBe("quotes");
    for (const b of ["weekly", "time-15", "time-60", "words-50", "daily", "daily-pl", "time-15-pl", "hour"]) expect(kindOf(b)).toBe("tests");
    expect(kindOf("time-60-pn")).toBe("pn");
    expect(kindOf("code-js")).toBe("code");
    for (const b of ["time-30", "words-10", "words-100", "time-60-x", "q-no-such-quote", ""]) {
      expect(isRatedBoard(b)).toBe(false);
    }
    expect(isFreshBoard("time-60")).toBe(true);
    expect(isFreshBoard("quote-short")).toBe(false);
    expect(isFreshBoard("weekly")).toBe(false);
  });

  it("works a run's points out from speed, difficulty and length", () => {
    const d = priorOf("Failure is impossible.");
    expect(d.toFixed(2)).toBe("1.02");
    expect(runPoints({ wpm: 80, d, chars: 22 })).toBe(65.8);
    expect(lengthFactor(600)).toBe(1);
    expect(lengthFactor(0)).toBeCloseTo(0.8, 10);
    expect(runPoints({ wpm: -1 })).toBe(0);
    expect(priorOf("x")).toBeGreaterThan(0.99);
  });

  it("weighs place n by 0.97 to the n - 1, never under a hundredth", () => {
    expect(placeWeight(1)).toBe(1);
    expect(placeWeight(10)).toBeCloseTo(0.76, 2);
    expect(placeWeight(153)).toBe(0.01);
    expect(placeWeight(250)).toBe(0.01);
    const full = (n: number) => ratingOf(Array.from({ length: n }, (_, i) => run(67, ["quotes", "tests", "pn", "code"][i % 4]))).rating;
    expect([full(250), full(120), full(50), full(20)]).toEqual([2277, 2176, 1746, 1019]);
  });

  it("counts at most 250 runs, 75 of a kind and 15 of 15-second tests", () => {
    expect(countedRuns(Array.from({ length: 300 }, () => run(50, "quotes"))).length).toBe(KIND_CAP);
    const mixed = [...Array.from({ length: 40 }, () => run(90, "tests", true)), ...Array.from({ length: 40 }, () => run(60, "tests"))];
    const c = countedRuns(mixed);
    expect(c.filter((r) => r.short).length).toBe(SHORT_CAP);
    expect(c.length).toBe(SHORT_CAP + 40);
    const many = ["a", "b", "c", "d"].flatMap((k) => Array.from({ length: 80 }, () => run(50, k)));
    expect(countedRuns(many).length).toBe(BEST_RUNS);
    const r = ratingOf([run(60, "quotes"), run(50, "tests")]);
    expect(r.kinds.map((k) => [k.id, k.runs])).toEqual([["quotes", 1], ["tests", 1]]);
  });

  it("says a place as 12th of 19 under 30 people, then as a top share", () => {
    expect(placeText(12, 19)).toBe("12th of 19");
    expect(placeText(8, 100)).toBe("top 8%");
    expect(placeText(1, 1000)).toBe("top 1%");
    expect(placeText(0, 10)).toBe("");
  });

  it("keeps seasons as calendar quarters and one key per text", () => {
    expect(seasonOf(Date.UTC(2026, 10, 15))).toBe("2026-Q4");
    expect(seasonOf(Date.UTC(2027, 0, 1))).toBe("2027-Q1");
    expect(textKey("a b c")).not.toBe(textKey("a b d"));
    expect(textKey("x")).toMatch(/^t[0-9a-f]{8}$/);
  });
});

describe("the rating from submitted runs", () => {
  it("counts an accepted quote run, from the Worker's own numbers", async () => {
    const { u, h } = await signIn();
    const res = await (await submit(h, await quoteRun(u.id))).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.rating.season).toBe(seasonOf(Date.now()));
    expect(res.rating.runPoints).toBe(runPoints({ wpm: res.computed.wpm, d: priorOf(rankedText(QUOTE, 0)), chars: 22 }));
    expect(res.rating.runs).toBe(1);
    expect(res.rating.points).toBe(Math.round(res.rating.runPoints));
    expect(res.rating.place).toBe(1);
    expect(res.rating.placeText).toBe("1st of 1");
    const row = await env.DB.prepare(`SELECT * FROM rating_runs WHERE user_id = ?`).bind(u.id).first<any>();
    expect(row.kind).toBe("quotes");
    expect(row.chars).toBe(22);
    const me = await (await call("GET", "/rating/me", h)).json<any>();
    expect(me.points).toBe(res.rating.points);
    expect(me.runs).toBe(1);
    expect(me.full).toBe(BEST_RUNS);
    expect(me.placeText).toBe("1st of 1");
    expect(me.kinds).toEqual([{ id: "quotes", name: "Quotes and passages", runs: 1, points: me.points }]);
    expect(me.public).toBe(true);
  });

  it("keeps the best run on each text", async () => {
    const { u, h } = await signIn();
    const fast = await (await submit(h, await quoteRun(u.id, 7))).json<any>();
    const slow = await (await submit(h, await quoteRun(u.id, 9, () => 300 + Math.floor(Math.random() * 300)))).json<any>();
    expect(slow.accepted).toBe(true);
    expect(slow.rating.improved).toBe(false);
    expect(slow.rating.points).toBe(fast.rating.points);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_runs WHERE user_id = ?`).bind(u.id).first<any>();
    expect(n.n).toBe(1);
  });

  it("rates the weekly challenge and the quote boards by length", async () => {
    const { u, h } = await signIn();
    for (const board of ["weekly", "quote-short"]) {
      const s = await honestSubmission(u.id, board);
      const res = await (await submit(h, s.body)).json<any>();
      expect(res.accepted).toBe(true);
      expect(res.rating).toBeTruthy();
    }
    const me = await (await call("GET", "/rating/me", h)).json<any>();
    expect(me.runs).toBe(2);
    expect(me.kinds.map((k: any) => k.id)).toEqual(["quotes", "tests"]);
  });

  it("rates a fresh test's run as its own text, and the Daily as one text (release 579)", async () => {
    const { u, h } = await signIn();
    for (const board of ["time-15", "time-15", "code-js", "daily"]) {
      const res = await (await submit(h, (await honestSubmission(u.id, board)).body)).json<any>();
      expect(res.accepted).toBe(true);
      expect(res.rating).toBeTruthy();
    }
    const rows = (await env.DB.prepare(`SELECT board, kind, text_key, chars, prior, d FROM rating_runs WHERE user_id = ? ORDER BY board`).bind(u.id).all<any>()).results;
    expect(rows.map((r: any) => [r.board, r.kind])).toEqual([["code-js", "code"], ["daily", "tests"], ["time-15", "tests"], ["time-15", "tests"]]);
    for (const r of rows.filter((x: any) => x.board !== "daily")) expect(r.text_key).toMatch(/^r/);
    expect(rows.find((r: any) => r.board === "daily").text_key).toMatch(/^t[0-9a-f]{8}$/);
    for (const r of rows) expect(r.d).toBeCloseTo(r.prior, 10);
    const me = await (await call("GET", "/rating/me", h)).json<any>();
    expect(me.runs).toBe(4);
    expect(me.kinds.map((k: any) => [k.id, k.runs])).toEqual([["tests", 3], ["code", 1]]);
  });

  it("does not rate a board outside the rated kinds", async () => {
    const { u, h } = await signIn();
    for (const board of ["words-10", "time-30"]) {
      const s = await honestSubmission(u.id, board);
      const res = await (await submit(h, s.body)).json<any>();
      expect(res.accepted).toBe(true);
      expect(res.rating).toBeUndefined();
    }
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_runs`).first<any>();
    expect(n.n).toBe(0);
  });

  it("does not rate a refused run", async () => {
    const { u, h } = await signIn();
    const body = await quoteRun(u.id);
    const res = await (await submit(h, { ...body, claimed: { ...body.claimed, wpm: body.claimed.wpm + 20 } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.rating).toBeUndefined();
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_runs`).first<any>();
    expect(n.n).toBe(0);
  });

  it("goes with the runs when the person removes their entries, and with the account", async () => {
    const a = await signIn();
    await submit(a.h, await quoteRun(a.u.id));
    await turnOn(a.h);
    const r = await call("DELETE", "/lb/me", a.h);
    expect(r.status).toBe(200);
    for (const t of ["rating_runs", "ratings"]) {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE user_id = ?`).bind(a.u.id).first<any>();
      expect(n.n).toBe(0);
    }
    const b = await signIn();
    await submit(b.h, await quoteRun(b.u.id, 11));
    await call("PUT", "/rating/public", b.h, { on: false });
    await env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(b.u.id).run();
    for (const t of ["rating_runs", "ratings", "opt_outs"]) {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE user_id = ?`).bind(b.u.id).first<any>();
      expect(n.n).toBe(0);
    }
  });
});

describe("filling this season from the boards", () => {
  it("counts each rated best that stands, once, and leaves out the rest", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "quote-short");
    await submit(h, s.body);
    const posted = await env.DB.prepare(`SELECT points FROM rating_runs WHERE user_id = ?`).bind(u.id).first<any>();
    /* As if the run had been posted before release 578. */
    await env.DB.prepare(`DELETE FROM rating_runs`).run();
    await env.DB.prepare(`DELETE FROM ratings`).run();
    const other = await signIn();
    await submit(other.h, (await honestSubmission(other.u.id, "words-10")).body);
    expect(await fillSeasonFromBoards(env, "test-fill")).toBe(1);
    expect(await fillSeasonFromBoards(env, "test-fill")).toBe(null);
    const rows = await env.DB.prepare(`SELECT user_id, points FROM rating_runs`).all<any>();
    expect(rows.results.length).toBe(1);
    expect(rows.results[0].points).toBe(posted.points);
    const me = await (await call("GET", "/rating/me", h)).json<any>();
    expect(me.points).toBe(Math.round(posted.points));
  });
});

describe("the switch on Your public page (Q10)", () => {
  it("is on by default, and nobody sees the rating once it is off", async () => {
    const { u, h } = await signIn();
    await submit(h, await quoteRun(u.id));
    // On from the start (the owner, 23 November 2026).
    expect((await (await call("GET", "/rating/me", h)).json<any>()).public).toBe(true);
    await call("PUT", "/rating/public", h, { on: false });
    let board = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(board.entries).toEqual([]);
    expect((await (await call("GET", "/rating/me", h)).json<any>()).public).toBe(false);

    const on = await turnOn(h);
    expect(on.status).toBe(200);
    expect((await on.json<any>()).public).toBe(true);
    board = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(board.entries.map((e: any) => e.handle)).toEqual([u.handle]);
    expect(board.entries[0].runs).toBe(1);

    await call("PUT", "/rating/public", h, { on: false });
    board = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(board.entries).toEqual([]);
  });

  it("puts the rating on the public profile only while it is on", async () => {
    const { u, h } = await signIn();
    await submit(h, await quoteRun(u.id));
    const put = await call("PUT", "/me/public", h, { profileId: "11111111-2222-4333-8444-555555555555", summary: {} });
    expect(put.status).toBeLessThan(300);
    await call("PUT", "/rating/public", h, { on: false });
    let p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.rating).toBeUndefined();
    await turnOn(h);
    p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.rating.runs).toBe(1);
    expect(p.rating.placeText).toBe("1st of 1");
    expect(p.rating.tier).toBeUndefined();
  });

  it("needs a session, a trusted origin and a true or false", async () => {
    expect((await call("PUT", "/rating/public", { Origin: "https://guerillatype.com" }, { on: true })).status).toBe(401);
    const { token, h } = await signIn();
    const cookieOnly = { Cookie: `__Host-gt_session=${token}`, Origin: "https://evil.example" };
    expect((await call("PUT", "/rating/public", cookieOnly, { on: true })).status).toBe(403);
    expect((await call("PUT", "/rating/public", h, { on: "yes" })).status).toBe(400);
    expect((await call("GET", "/rating/me", anonHeaders())).status).toBe(401);
  });
});

describe("GET /rating", () => {
  it("orders the season's board, higher first and the earlier on a tie, places counted among everyone", async () => {
    const season = seasonOf(Date.now())!;
    const a = await signIn();
    const b = await signIn();
    const c = await signIn();
    const d = await signIn();
    await putRating(a.u.id, season, 55, 10, "2026-11-02T10:00:00.000Z");
    await putRating(b.u.id, season, 72);
    await putRating(c.u.id, season, 55, 10, "2026-11-01T10:00:00.000Z");
    await putRating(d.u.id, season, 99);
    await call("PUT", "/rating/public", d.h, { on: false });
    const r = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(r.season).toBe(season);
    expect(r.current).toBe(true);
    /* d is first but hidden: the place still counts them, and names nobody. */
    expect(r.entries.map((e: any) => [e.rank, e.handle])).toEqual([[2, b.u.handle], [3, c.u.handle], [4, a.u.handle]]);
    expect(r.of).toBe(4);
    const mine = await (await call("GET", "/rating/me", c.h)).json<any>();
    expect([mine.place, mine.of, mine.placeText]).toEqual([3, 4, "3rd of 4"]);
  });

  it("takes a season that has begun and refuses any other", async () => {
    expect((await call("GET", "/rating?season=2026-Q4", anonHeaders())).status).toBe(200);
    for (const s of ["2026-Q3", "2999-Q1", "2026-Q5", "all", "2026-11"]) {
      const r = await call("GET", `/rating?season=${s}`, anonHeaders());
      expect(r.status).toBe(400);
      expect((await r.json<any>()).error).toBe("bad_season");
    }
  });
});
