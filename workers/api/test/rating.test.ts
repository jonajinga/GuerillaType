import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import {
  RATING_TEXTS, TIERS, isRatedBoard, nextTier, ratingOf, runPoints, seasonOf, textKey, tierOf,
} from "../../../src/assets/js/engine/rating.js";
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
async function putRating(userId: string, season: string, points: number, texts = RATING_TEXTS, at = "2026-11-01T10:00:00.000Z") {
  await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, ?, ?)`)
    .bind(season, userId, points, texts, at).run();
}
const turnOn = (h: Record<string, string>) => call("PUT", "/rating/public", h, { on: true });

describe("engine/rating.js", () => {
  it("rates quotes and passages only (Q6)", () => {
    for (const b of ["quote-short", "quote-medium", "quote-long", "weekly", "year", QUOTE]) expect(isRatedBoard(b)).toBe(true);
    for (const b of ["time-60", "words-50", "daily", "daily-pl", "time-60-pn", "code-js", "time-15-pl", "q-no-such-quote", ""]) {
      expect(isRatedBoard(b)).toBe(false);
    }
  });

  it("averages the ten best texts, counting a missing text as nothing", () => {
    expect(ratingOf([])).toBe(0);
    expect(ratingOf([80])).toBe(8);
    expect(ratingOf(Array(10).fill(60))).toBe(60);
    expect(ratingOf([...Array(10).fill(60), 10, 5])).toBe(60);
    expect(ratingOf([100, ...Array(9).fill(50)])).toBe(55);
    expect(runPoints({ wpm: 72.345 })).toBe(72.3);
    expect(runPoints({ wpm: -1 })).toBe(0);
  });

  it("has five tiers by fixed points, Bronze to Diamond (Q8, Q9)", () => {
    expect(TIERS.map((t) => t.name)).toEqual(["Bronze", "Silver", "Gold", "Platinum", "Diamond"]);
    const pts = TIERS.map((t) => t.points);
    expect([...pts].sort((a, b) => a - b)).toEqual(pts);
    expect(tierOf(0, 0)).toBe(null);
    expect(tierOf(0.1, 1)!.id).toBe("bronze");
    for (const t of TIERS.slice(1)) {
      expect(tierOf(t.points, 10)!.id).toBe(t.id);
      expect(tierOf(t.points - 0.1, 10)!.id).not.toBe(t.id);
    }
    expect(nextTier(TIERS[0])!.id).toBe("silver");
    expect(nextTier(TIERS[TIERS.length - 1])).toBe(null);
    expect(nextTier(null)!.id).toBe("bronze");
  });

  it("keeps seasons as calendar quarters and one key per text", () => {
    expect(seasonOf(Date.UTC(2026, 10, 15))).toBe("2026-Q4");
    expect(seasonOf(Date.UTC(2027, 0, 1))).toBe("2027-Q1");
    expect(textKey("a b c")).toBe(textKey("a b c"));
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
    expect(res.rating.runPoints).toBe(runPoints(res.computed));
    expect(res.rating.texts).toBe(1);
    expect(res.rating.points).toBe(ratingOf([res.rating.runPoints]));
    expect(res.rating.tier.id).toBe("bronze");
    const row = await env.DB.prepare(`SELECT * FROM ratings WHERE user_id = ?`).bind(u.id).first<any>();
    expect(row.points).toBe(res.rating.points);
    const me = await (await call("GET", "/rating/me", h)).json<any>();
    expect(me.points).toBe(res.rating.points);
    expect(me.texts).toBe(1);
    expect(me.full).toBe(RATING_TEXTS);
    expect(me.public).toBe(true);
    expect(me.next.id).toBe("silver");
  });

  it("keeps the best run on each text, and one text once whichever board it was typed on", async () => {
    const { u, h } = await signIn();
    const fast = await (await submit(h, await quoteRun(u.id, 7))).json<any>();
    const slow = await (await submit(h, await quoteRun(u.id, 9, () => 300 + Math.floor(Math.random() * 300)))).json<any>();
    expect(slow.accepted).toBe(true);
    expect(slow.rating.improved).toBe(false);
    expect(slow.rating.points).toBe(fast.rating.points);
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_texts WHERE user_id = ?`).bind(u.id).first<any>();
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
    expect(me.texts).toBe(2);
  });

  it("does not rate a timed test or the daily text", async () => {
    const { u, h } = await signIn();
    for (const board of ["words-10", "daily"]) {
      const s = await honestSubmission(u.id, board);
      const res = await (await submit(h, s.body)).json<any>();
      expect(res.accepted).toBe(true);
      expect(res.rating).toBeUndefined();
    }
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_texts`).first<any>();
    expect(n.n).toBe(0);
  });

  it("does not rate a refused run", async () => {
    const { u, h } = await signIn();
    const body = await quoteRun(u.id);
    const res = await (await submit(h, { ...body, claimed: { ...body.claimed, wpm: body.claimed.wpm + 20 } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.rating).toBeUndefined();
    const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM rating_texts`).first<any>();
    expect(n.n).toBe(0);
  });

  it("goes with the runs when the person removes their entries, and with the account", async () => {
    const a = await signIn();
    await submit(a.h, await quoteRun(a.u.id));
    await turnOn(a.h);
    const r = await call("DELETE", "/lb/me", a.h);
    expect(r.status).toBe(200);
    for (const t of ["rating_texts", "ratings"]) {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE user_id = ?`).bind(a.u.id).first<any>();
      expect(n.n).toBe(0);
    }
    const b = await signIn();
    await submit(b.h, await quoteRun(b.u.id, 11));
    await call("PUT", "/rating/public", b.h, { on: false });
    await env.DB.prepare(`DELETE FROM users WHERE id = ?`).bind(b.u.id).run();
    for (const t of ["rating_texts", "ratings", "rating_public", "opt_outs"]) {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t} WHERE user_id = ?`).bind(b.u.id).first<any>();
      expect(n.n).toBe(0);
    }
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
    expect(board.entries[0].tier.name).toBe("Bronze");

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
    expect(p.rating.tier.name).toBe("Bronze");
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
  it("orders the season's board, higher first and the earlier on a tie, public switches only", async () => {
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
    expect(r.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, b.u.handle], [2, c.u.handle], [3, a.u.handle]]);
    expect(r.entries[0].tier.name).toBe("Silver");
    expect(r.entries[1].tier.name).toBe("Bronze");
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
