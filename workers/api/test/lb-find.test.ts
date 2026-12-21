import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";
import { periodOf } from "../../../src/assets/js/engine/ranked.js";
import { seasonOf } from "../../../src/assets/js/engine/rating.js";
import { TIME_OPENS_ON } from "../../../src/assets/js/engine/time-skill.js";
import { SEQ_BOARD_IDS } from "../../../src/assets/js/sequences/sequences.js";

/* GET /lb/find (src/lb/find.ts; plans/race-and-replay-polish.md, S3):
   one person's place on one board and the four around it. */

beforeEach(async () => {
  await clearAll();
  await env.DB.batch(["service_points", "opt_outs", "game_entries", "seq_entries"].map((t) => env.DB.prepare(`DELETE FROM ${t}`)));
});

type Who = Awaited<ReturnType<typeof signIn>>;
const SPEED = "time-60";
const at = (i: number) => new Date(Date.UTC(2026, 10, 1, 10, i)).toISOString();
const people = async (n: number) => Promise.all(Array.from({ length: n }, () => signIn()));
/* Seven people on the speed board, the first the fastest: ranks 1 to 7. */
async function sevenOnSpeed() {
  const w = await people(7);
  for (let i = 0; i < 7; i++) await putEntry(w[i]!.u.id, SPEED, "all", 100 - i * 5, at(i));
  return w;
}
const find = async (q: string, h: Record<string, string> = anonHeaders()) => call("GET", `/lb/find?${q}`, h);
const handles = (j: any) => j.entries.map((e: any) => e.handle);
const ranks = (j: any) => j.entries.map((e: any) => e.rank);
const block = (a: Who, b: Who) => env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?)").bind(a.u.id, b.u.id, at(0)).run();

describe("finding a codename on a speed board", () => {
  it("finds the person and the four around them, with the board's ranks and rows", async () => {
    const w = await sevenOnSpeed();
    const r = await find(`board=${SPEED}&period=all&handle=${w[3]!.u.handle}`);
    expect(r.status).toBe(200);
    const j = await r.json<any>();
    expect(j).toMatchObject({ board: SPEED, period: "all", handle: w[3]!.u.handle, found: true, rank: 4, total: 7 });
    expect(handles(j)).toEqual([1, 2, 3, 4, 5].map((i) => w[i]!.u.handle));
    expect(ranks(j)).toEqual([2, 3, 4, 5, 6]);
    /* Exactly the rows the board's own GET gives. */
    const own = await (await call("GET", `/lb/${SPEED}?period=all`, anonHeaders())).json<any>();
    expect(j.entries).toEqual(own.entries.slice(1, 6));
  });

  it("matches the whole codename without regard to case, never a prefix", async () => {
    const w = await sevenOnSpeed();
    const h = w[2]!.u.handle;
    for (const q of [h.toLowerCase(), h.toUpperCase(), `  ${h}  `]) {
      const j = await (await find(`board=${SPEED}&period=all&handle=${encodeURIComponent(q)}`)).json<any>();
      expect(j).toMatchObject({ found: true, handle: h, rank: 3 });
    }
    for (const part of [h.slice(0, -1), h.slice(0, 4)]) {
      const j = await (await find(`board=${SPEED}&period=all&handle=${encodeURIComponent(part)}`)).json<any>();
      expect(j).toEqual({ board: SPEED, period: "all", handle: null, found: false, rank: null, entries: [], total: 0 });
    }
  });

  it("shows fewer above near the top and fewer below near the bottom", async () => {
    const w = await sevenOnSpeed();
    const top = await (await find(`board=${SPEED}&period=all&handle=${w[0]!.u.handle}`)).json<any>();
    expect(ranks(top)).toEqual([1, 2, 3]);
    const second = await (await find(`board=${SPEED}&period=all&handle=${w[1]!.u.handle}`)).json<any>();
    expect(ranks(second)).toEqual([1, 2, 3, 4]);
    const last = await (await find(`board=${SPEED}&period=all&handle=${w[6]!.u.handle}`)).json<any>();
    expect(ranks(last)).toEqual([5, 6, 7]);
  });

  it("says found: false for an unknown codename and for one with no entry here", async () => {
    const w = await sevenOnSpeed();
    const idle = await signIn();
    const none = await (await find(`board=${SPEED}&period=all&handle=Nobody-Here-1`)).json<any>();
    expect(none).toMatchObject({ handle: null, found: false, rank: null, entries: [] });
    const off = await (await find(`board=${SPEED}&period=all&handle=${idle.u.handle}`)).json<any>();
    expect(off).toMatchObject({ handle: idle.u.handle, found: false, rank: null, entries: [] });
    expect(w.length).toBe(7);
  });

  it("never finds a person the signed-in viewer blocked, and leaves them out of the four around", async () => {
    const w = await sevenOnSpeed();
    const me = await signIn();
    await block(me, w[3]!);
    const gone = await (await find(`board=${SPEED}&period=all&handle=${w[3]!.u.handle}`, me.h)).json<any>();
    expect(gone).toMatchObject({ handle: null, found: false, rank: null, entries: [] });
    const near = await (await find(`board=${SPEED}&period=all&handle=${w[2]!.u.handle}`, me.h)).json<any>();
    expect(near.found).toBe(true);
    expect(handles(near)).not.toContain(w[3]!.u.handle);
    expect(ranks(near)).toEqual([1, 2, 3, 5]);
    /* One direction only: the blocked person still finds the blocker. */
    const back = await (await find(`board=${SPEED}&period=all&handle=${me.u.handle}`, w[3]!.h)).json<any>();
    expect(back.found).toBe(false);
    const stranger = await (await find(`board=${SPEED}&period=all&handle=${w[3]!.u.handle}`)).json<any>();
    expect(stranger.found).toBe(true);
  });

  it("refuses a bad codename and an unknown board, and reads a layout board's rows", async () => {
    const w = await sevenOnSpeed();
    expect((await find(`board=${SPEED}&period=all&handle=a`)).status).toBe(400);
    expect((await find(`board=${SPEED}&period=all&handle=${encodeURIComponent("bad name!")}`)).status).toBe(400);
    expect((await find(`period=all&handle=${w[0]!.u.handle}`)).status).toBe(404);
    for (const b of ["nope", "game:nope", "seq:nope", "hour", "skill-zz", "find"]) {
      const r = await find(`board=${b}&handle=${w[0]!.u.handle}`);
      expect(r.status, b).toBe(404);
      expect((await r.json<any>()).error).toBe("no_board");
    }
    expect((await find(`board=${SPEED}&period=bogus&handle=${w[0]!.u.handle}`)).status).toBe(400);
    await env.DB.prepare(`INSERT INTO lb_entries (board, period, user_id, wpm, raw, acc, consistency, ms, at, proof_key, seed)
      VALUES (?, 'all', ?, 70, 72, 97, 80, 15000, ?, NULL, 1)`).bind(`${SPEED}~dvorak`, w[0]!.u.id, at(1)).run();
    const j = await (await find(`board=${SPEED}&period=all&layout=dvorak&handle=${w[0]!.u.handle}`)).json<any>();
    expect(j).toMatchObject({ found: true, rank: 1, total: 1 });
    expect(j.entries[0].layout).toBe(null);
  });
});

describe("finding a codename on the other boards", () => {
  it("rating: finds by the season's order and honors Show my rating", async () => {
    const w = await people(6);
    const season = seasonOf(Date.now()) as string;
    for (let i = 0; i < 6; i++) {
      await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, 10, ?)`).bind(season, w[i]!.u.id, 600 - i * 10, at(i)).run();
    }
    const j = await (await find(`board=rating&handle=${w[2]!.u.handle.toLowerCase()}`)).json<any>();
    expect(j).toMatchObject({ board: "rating", period: season, found: true, rank: 3, total: 6 });
    expect(j.entries).toEqual([0, 1, 2, 3, 4].map((i) => ({ rank: i + 1, handle: w[i]!.u.handle, points: 600 - i * 10, runs: 10 })));
    const listed = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(j.entries).toEqual(listed.entries.slice(0, 5));

    /* Opted out: not found, and not among the four around the others. */
    await call("PUT", "/rating/public", w[3]!.h, { on: false });
    const off = await (await find(`board=rating&handle=${w[3]!.u.handle}`)).json<any>();
    expect(off).toMatchObject({ handle: w[3]!.u.handle, found: false, rank: null, entries: [] });
    const near = await (await find(`board=rating&handle=${w[2]!.u.handle}`)).json<any>();
    expect(ranks(near)).toEqual([1, 2, 3, 5]);
    expect((await find(`board=rating&period=2020-Q1&handle=${w[2]!.u.handle}`)).status).toBe(400);
  });

  it("time-typed, skill and service", async () => {
    const w = await people(5);
    const week = periodOf(TIME_OPENS_ON, Date.now())!;
    await call("GET", "/lb/time-typed", anonHeaders());
    for (let i = 0; i < 5; i++) {
      await env.DB.prepare(`INSERT INTO lb_time (period, user_id, ms, runs, at) VALUES (?, ?, ?, 3, ?)`).bind(week, w[i]!.u.id, (50 - i * 5) * 60_000, at(i)).run();
      await env.DB.prepare(`INSERT INTO lb_skill (lang, layout, user_id, xp, wpm, runs, at, level) VALUES ('en', 'qwerty', ?, ?, ?, 9, ?, 4)`)
        .bind(w[i]!.u.id, 900 - i * 100, 60 - i, at(i)).run();
      await env.DB.prepare(`INSERT INTO service_points (period, user_id, pts, ms, runs, at) VALUES ('all', ?, ?, 1000, 2, ?)`).bind(w[i]!.u.id, 80 - i * 10, at(i)).run();
    }
    const h = w[1]!.u.handle;
    const t = await (await find(`board=time-typed&handle=${h}`)).json<any>();
    expect(t).toMatchObject({ board: "time-typed", period: week, found: true, rank: 2, total: 5 });
    expect(t.entries.length).toBe(4);
    expect(t.entries[1]).toMatchObject({ rank: 2, handle: h, ms: 45 * 60_000, runs: 3 });
    const tb = await (await call("GET", "/lb/time-typed", anonHeaders())).json<any>();
    expect(t.entries).toEqual(tb.entries.slice(0, 4));

    const s = await (await find(`board=skill&layout=qwerty&handle=${h}`)).json<any>();
    expect(s).toMatchObject({ board: "skill", period: "now", found: true, rank: 2, total: 5 });
    expect(s.entries[1]).toMatchObject({ handle: h, xp: 800, wpm: 59, level: 4, layout: "qwerty" });
    expect(handles(s)).toEqual(handles(t));
    const sb = await (await call("GET", "/lb/skill?layout=qwerty", anonHeaders())).json<any>();
    expect(s.entries).toEqual(sb.entries.slice(0, 4));
    expect((await (await find(`board=skill-fr&handle=${h}`)).json<any>()).found).toBe(false);

    const v = await (await find(`board=service&period=all&handle=${h}`)).json<any>();
    expect(v).toMatchObject({ board: "service", period: "all", found: true, rank: 2, total: 5 });
    expect(v.entries[1]).toMatchObject({ handle: h, points: 70, ms: 1000 });
    const vb = await (await call("GET", "/service?window=all", anonHeaders())).json<any>();
    expect(v.entries).toEqual(vb.entries.slice(0, 4));

    /* Post my runs to the boards off keeps a person off all three. */
    await env.DB.prepare(`INSERT INTO opt_outs (user_id, what, at) VALUES (?, 'boards', ?)`).bind(w[1]!.u.id, at(0)).run();
    for (const q of [`board=time-typed`, `board=skill`, `board=service&window=all`]) {
      expect((await (await find(`${q}&handle=${h}`)).json<any>()).found, q).toBe(false);
    }
    const near = await (await find(`board=service&window=all&handle=${w[2]!.u.handle}`)).json<any>();
    /* These boards number only the people on them, so the places close up. */
    expect(near).toMatchObject({ found: true, rank: 2, total: 4 });
    expect(handles(near)).toEqual([0, 2, 3, 4].map((i) => w[i]!.u.handle));
  });

  it("game and seq boards, with a blocked person left out", async () => {
    const w = await people(5);
    const week = periodOf("week", Date.now())!;
    const seq = SEQ_BOARD_IDS[0]!;
    for (let i = 0; i < 5; i++) {
      await env.DB.prepare(`INSERT INTO game_entries (board, period, user_id, score, ms, acc, at) VALUES ('ciphers-classic', ?, ?, ?, 60000, 97, ?)`)
        .bind(week, w[i]!.u.id, 500 - i * 50, at(i)).run();
      await env.DB.prepare(`INSERT INTO seq_entries (board, period, user_id, score, ms, chars, errors, at) VALUES (?, ?, ?, ?, 60000, 100, 1, ?)`)
        .bind(seq, week, w[i]!.u.id, 90 - i * 10, at(i)).run();
    }
    const g = await (await find(`board=game:ciphers-classic&handle=${w[2]!.u.handle}`)).json<any>();
    expect(g).toMatchObject({ board: "game:ciphers-classic", period: week, found: true, rank: 3, total: 5 });
    const gb = await (await call("GET", "/lb/games/ciphers-classic", anonHeaders())).json<any>();
    expect(g.entries).toEqual(gb.entries);
    const q = await (await find(`board=seq:${seq}&window=week&handle=${w[0]!.u.handle}`)).json<any>();
    expect(q).toMatchObject({ found: true, rank: 1, total: 5 });
    expect(ranks(q)).toEqual([1, 2, 3]);
    const qb = await (await call("GET", `/lb/sequences/${seq}`, anonHeaders())).json<any>();
    expect(q.entries).toEqual(qb.entries.slice(0, 3));

    const me = await signIn();
    await block(me, w[1]!);
    const gq = await (await find(`board=game:ciphers-classic&handle=${w[2]!.u.handle}`, me.h)).json<any>();
    expect(ranks(gq)).toEqual([1, 3, 4, 5]);
    const sq = await (await find(`board=seq:${seq}&handle=${w[1]!.u.handle}`, me.h)).json<any>();
    expect(sq.found).toBe(false);
    const none = await (await find(`board=game:ciphers-classic&handle=${me.u.handle}`)).json<any>();
    expect(none.found).toBe(false);
  });
});

describe("the rating board hides the people you blocked", () => {
  it("leaves them out, keeps the board's places and the 100", async () => {
    const w = await people(4);
    const me = await signIn();
    const season = seasonOf(Date.now()) as string;
    for (let i = 0; i < 4; i++) {
      await env.DB.prepare(`INSERT INTO ratings (season, user_id, points, texts, at) VALUES (?, ?, ?, 10, ?)`).bind(season, w[i]!.u.id, 400 - i * 10, at(i)).run();
    }
    await block(me, w[1]!);
    const mine = await (await call("GET", "/rating", me.h)).json<any>();
    expect(mine.entries.map((e: any) => [e.rank, e.handle])).toEqual([[1, w[0]!.u.handle], [3, w[2]!.u.handle], [4, w[3]!.u.handle]]);
    expect(mine.of).toBe(4);
    const open = await (await call("GET", "/rating", anonHeaders())).json<any>();
    expect(open.entries.length).toBe(4);
  });
});
