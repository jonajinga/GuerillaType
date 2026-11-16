import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { MIN_REPLAYED, shareOf, winnerOf } from "../../../src/assets/js/social/handicap.js";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";

/* Handicap duels (release 58; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58"): the score is each player's
   share over their own average, both must accept, the averages come from
   replayed runs where the server has them and the result says which,
   and a plain duel is unchanged. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const DAY = 86_400_000;

/* `n` leaderboard entries for an account, each a run the server
   replayed, at `wpm`. */
async function replayedRuns(who: Who, n: number, wpm: number) {
  for (let i = 0; i < n; i++) {
    await env.DB.prepare(
      `INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, seed) VALUES (?, 'all', ?, ?, ?, 98, 90, 30000, ?, 1)`,
    ).bind(`time-${i}`, who.u.id, wpm, wpm, new Date(Date.now() - (i + 1) * DAY).toISOString()).run();
  }
}

async function pair() {
  const a = await signIn(), b = await signIn();
  await friends(a, b);
  await call("PUT", "/inbox/prefs", b.h, { duels: true });
  return { a, b };
}
const startHandicap = (a: Who, b: Who, avg?: number) =>
  call("POST", "/duels", a.h, avg === undefined ? { to: b.u.handle, handicap: true } : { to: b.u.handle, handicap: true, avg });
const typeIt = async (who: Who, duel: any, seed: number) => {
  const text = rankedText(duel.board, duel.seed);
  return call("POST", `/duels/${duel.id}/run`, who.h, { log: pack(typeRun(text, duel.board, { seed })) });
};

describe("the score", () => {
  it("is each player's share over their own average, and within half a point is a draw", () => {
    expect(shareOf(56, 50)).toBe(12);
    expect(shareOf(45, 50)).toBe(-10);
    expect(winnerOf(12, 7)).toBe("mine");
    expect(winnerOf(7, 12)).toBe("theirs");
    expect(winnerOf(7.2, 7.6)).toBe("draw");
    expect(winnerOf(-3, -3.4)).toBe("draw");
  });
});

describe("handicap duels", () => {
  it("record each average from replayed runs when the server has enough, and else the browser's, marked so", async () => {
    const { a, b } = await pair();
    await replayedRuns(a, MIN_REPLAYED, 60);
    expect(await (await call("GET", "/duels/average", a.h)).json()).toMatchObject({ avg: 60, runs: MIN_REPLAYED });
    expect(await (await call("GET", "/duels/average", b.h)).json()).toMatchObject({ avg: null, runs: 0 });
    // The browser's figure is ignored while the server has replayed runs.
    const r = await startHandicap(a, b, 20);
    expect(r.status).toBe(200);
    const duel = await r.json<any>();
    expect(duel.handicap).toBe(true);
    const row = await env.DB.prepare("SELECT * FROM duels WHERE id = ?").bind(duel.id).first<any>();
    expect(row).toMatchObject({ handicap: 1, a_avg: 60, a_avg_replayed: 1, b_avg: null, b_ok: null });
    // B has no replayed runs: their browser's average, not replayed.
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 40 })).status).toBe(200);
    const after = await env.DB.prepare("SELECT * FROM duels WHERE id = ?").bind(duel.id).first<any>();
    expect(after).toMatchObject({ b_ok: 1, b_avg: 40, b_avg_replayed: 0 });
  });

  it("need an average to start, and an accept before the one asked can type", async () => {
    const { a, b } = await pair();
    const none = await startHandicap(a, b);
    expect(none.status).toBe(409);
    expect((await none.json<any>()).error).toBe("no_average");
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, handicap: "yes" })).status).toBe(400);
    const duel = await (await startHandicap(a, b, 50)).json<any>();
    const ask = (await inbox(b)).notices[0];
    expect(ask).toMatchObject({ kind: "duel", data: { handicap: true }, handicap: { accepted: false, mine: null } });
    const early = await typeIt(b, duel, 3);
    expect(early.status).toBe(409);
    expect((await early.json<any>()).error).toBe("accept_first");
    // The one who asked cannot answer for the other, and B's own average is needed.
    expect((await call("POST", `/duels/${duel.id}/accept`, a.h, { avg: 40 })).status).toBe(404);
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, {})).status).toBe(409);
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 40 })).status).toBe(200);
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 40 })).status).toBe(409);
    expect((await inbox(b)).notices[0].handicap).toEqual({ accepted: true, mine: { avg: 40, replayed: false } });
  });

  it("show the other's average only once both have typed it, and score by share", async () => {
    const { a, b } = await pair();
    const duel = await (await startHandicap(a, b, 30)).json<any>();
    await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 200 });
    const va = await (await typeIt(a, duel, 1)).json<any>();
    expect(va.handicap).toMatchObject({ asked: false, accepted: true, mine: { avg: 30, replayed: false }, theirs: null, shares: null });
    const vb = await (await typeIt(b, duel, 2)).json<any>();
    expect(vb.handicap.theirs).toEqual({ avg: 30, replayed: false });
    expect(vb.handicap.shares).toEqual({ mine: shareOf(vb.mine.wpm, 200), theirs: shareOf(vb.theirs.wpm, 30) });
    const resA = (await inbox(a)).notices.find((n: any) => n.kind === "duel_result");
    expect(resA.data.handicap).toEqual({
      mine: { avg: 30, replayed: false, share: shareOf(va.mine.wpm, 30) },
      theirs: { avg: 200, replayed: false, share: shareOf(vb.mine.wpm, 200) },
    });
    // A, against an average of 30, beat B, against 200.
    expect(winnerOf(resA.data.handicap.mine.share, resA.data.handicap.theirs.share)).toBe("mine");
  });

  it("end when the one asked declines, and tell the one who asked only that", async () => {
    const { a, b } = await pair();
    const duel = await (await startHandicap(a, b, 50)).json<any>();
    expect((await call("POST", `/duels/${duel.id}/decline`, a.h)).status).toBe(404);
    expect((await call("POST", `/duels/${duel.id}/decline`, b.h)).status).toBe(200);
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 40 })).status).toBe(409);
    expect((await inbox(b)).notices).toEqual([]);
    const told = (await inbox(a)).notices;
    expect(told).toHaveLength(1);
    expect(told[0]).toMatchObject({ kind: "duel_declined", from: b.u.handle, duel: duel.id, data: {} });
    const v = await (await call("GET", `/duels/${duel.id}`, a.h)).json<any>();
    expect(v).toMatchObject({ open: false, handicap: { declined: true, theirs: null } });
    expect((await typeIt(a, duel, 1)).status).toBe(410);
  });

  it("leave a plain duel as it was", async () => {
    const { a, b } = await pair();
    const r = await call("POST", "/duels", a.h, { to: b.u.handle });
    const duel = await r.json<any>();
    expect(duel.handicap).toBe(false);
    expect((await inbox(b)).notices[0]).toMatchObject({ kind: "duel", data: {} });
    expect((await inbox(b)).notices[0].handicap).toBeUndefined();
    expect((await typeIt(b, duel, 3)).status).toBe(200);
    const va = await (await typeIt(a, duel, 1)).json<any>();
    expect(va.handicap).toBeNull();
    const res = (await inbox(a)).notices.find((n: any) => n.kind === "duel_result");
    expect(res.data.handicap).toBeUndefined();
    expect((await call("POST", `/duels/${duel.id}/accept`, b.h, { avg: 40 })).status).toBe(404);
  });

  it("count a duel's and a group race's replayed runs toward the average", async () => {
    const { a, b } = await pair();
    await replayedRuns(a, MIN_REPLAYED - 1, 50);
    expect((await (await call("GET", "/duels/average", a.h)).json<any>()).avg).toBeNull();
    const plain = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    const va = await (await typeIt(a, plain, 1)).json<any>();
    const avg = await (await call("GET", "/duels/average", a.h)).json<any>();
    expect(avg.runs).toBe(MIN_REPLAYED);
    expect(avg.avg).toBeCloseTo((50 * (MIN_REPLAYED - 1) + va.mine.wpm) / MIN_REPLAYED, 1);
  });
});
