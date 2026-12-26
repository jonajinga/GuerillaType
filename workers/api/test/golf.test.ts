import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { golfShortPool } from "../../../src/assets/js/games/pools.js";
import { NEXT_MS, course, replayGolf } from "../../../src/assets/js/games/golf-rules.js";
import { MARK } from "../../../src/assets/js/games/game-check.js";
import { seeded } from "../../../src/assets/js/games/ciphers-rules.js";
import { DAYS, KEPT_DAYS, MAKE_RULE, MOST, OPEN_LIMIT, sweepGolf } from "../src/play/golf.js";
import PROVERBS from "../../../src/data/proverbs.json";

/* A golf match by a link (src/play/golf.ts; plans/golf-match.md, G1). */

type H = Record<string, string>;
type Who = Awaited<ReturnType<typeof signIn>>;
const POOL = golfShortPool(PROVERBS);
const DAY = 86_400_000;
beforeEach(async () => { await env.DB.prepare("DELETE FROM play_codes").run(); await clearAll(); });

const post = async (path: string, h: H, body: unknown = {}) => { const r = await call("POST", path, h, body); return { status: r.status, body: await r.json<any>() }; };
const make = async (h: H, body: unknown = {}) => (await post("/golf", h, body)).body;
const seen = async (code: string, h: H = anonHeaders()) => (await call("GET", `/codes/${code}`, h)).json<any>();
const notices = async (h: H) => (await (await call("GET", "/inbox", h)).json<any>()).notices.filter((n: any) => n.kind.startsWith("golf"));
const befriend = (a: Who, b: Who) => env.DB.prepare("INSERT INTO follows (user_id, follows_id, at) VALUES (?, ?, ?), (?, ?, ?)").bind(a.u.id, b.u.id, "x", b.u.id, a.u.id, "x").run();

/* A round typed by an uneven hand: `slips` wrong keys on the first hole,
   each put right by the right key, for `upTo` holes. */
function round(seed: number, slips = 0, upTo = 9, hand = 9) {
  const r = seeded(hand), gap = () => 90 + Math.floor(r() * 140), events: [number, string, string][] = [];
  let t = 0;
  course(POOL, seeded(seed)).slice(0, upTo).forEach((hole: any, i: number) => {
    if (i) { t += NEXT_MS + 20; events.push([t, MARK, "-"]); }
    [...hole.text].map((c) => (({ "‘": "'", "’": "'", "“": '"', "”": '"' }) as Record<string, string>)[c] || c).forEach((c, j) => {
      if (i === 0 && j < slips) { t += gap(); events.push([t, "#", "x"]); }
      t += gap(); events.push([t, c, "r"]);
    });
  });
  const rep = replayGolf({ holes: course(POOL, seeded(seed)), events: events.map(([a, k]) => [a, k]) });
  let last = 0;
  const log = { v: 3, t: events.map(([a]) => { const d = a - last; last = a; return d; }), k: events.map((e) => e[1]).join(""), r: events.map((e) => e[2]).join("") };
  return { log, claimed: { score: rep.points, ms: t + NEXT_MS } };
}
/* As if the round had begun ten minutes ago. */
const ago = (code: string) => env.DB.prepare("UPDATE golf_rounds SET begun_at = ? WHERE code = ? AND in_at IS NULL").bind(new Date(Date.now() - 600_000).toISOString(), code).run();
async function play(who: Who, code: string, slips = 0) {
  const s = await post(`/golf/${code}/start`, who.h);
  expect(s.status).toBe(200);
  await ago(code);
  return (await post(`/golf/${code}/card`, who.h, round(s.body.seed, slips))).body;
}
/* A guest's round: its note is signed, so the clock is moved, not the note. */
async function guestStart(code: string, h: H, body: unknown = {}) {
  const now = Date.now, at = now() - 600_000;
  Date.now = () => at;
  try { return await post(`/golf/${code}/start`, h, body); } finally { Date.now = now; }
}

describe("a golf match by a link", () => {
  it("is made in one press, for seven days, and opens on nothing but who is in it", async () => {
    const a = await signIn();
    const m = await make(a.h);
    expect(m.code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(Math.round((Date.parse(m.endsAt) - Date.now()) / DAY)).toBe(DAYS);
    expect(m.token).toBeUndefined();
    expect(await seen(m.code, a.h)).toMatchObject({ kind: "golf", maker: a.u.handle, mine: true, open: true, full: false, shown: false, rows: [], me: null });
    expect(await seen(m.code)).toMatchObject({ kind: "golf", maker: a.u.handle, mine: false, rows: [], me: null });
  });

  it("is the same nine holes for two, hides a score until yours is in, and gives level rounds one place", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const m = await make(a.h);
    const first = await play(a, m.code, 2);
    expect(first).toMatchObject({ accepted: true, match: { shown: true, rows: [{ handle: a.u.handle, you: true, done: true, place: 1, over: 2, holes: [2, 0, 0, 0, 0, 0, 0, 0, 0] }] } });

    const before = await seen(m.code, b.h);
    expect(before.shown).toBe(false);
    expect(before.rows).toEqual([expect.objectContaining({ handle: a.u.handle, done: true })]);
    for (const k of ["over", "holes", "place"]) expect(before.rows[0]).not.toHaveProperty(k);
    expect(JSON.stringify(await seen(m.code))).not.toContain("holes");

    /* The balls of those who have played, for the holes. */
    const s = await post(`/golf/${m.code}/start`, b.h);
    expect(s.body.others).toEqual([{ handle: a.u.handle, pic: null, holes: [2, 0, 0, 0, 0, 0, 0, 0, 0] }]);
    const second = await play(b, m.code, 0);
    expect(second.match.rows.map((r: any) => [r.handle, r.place, r.over])).toEqual([[b.u.handle, 1, 0], [a.u.handle, 2, 2]]);
    const third = await play(c, m.code, 0);
    expect(third.match.rows.map((r: any) => r.place)).toEqual([1, 1, 3]);
  });

  it("is one round each: the same one when asked again, and none after it is in", async () => {
    const a = await signIn();
    const m = await make(a.h);
    const one = (await post(`/golf/${m.code}/start`, a.h)).body, two = (await post(`/golf/${m.code}/start`, a.h)).body;
    expect(two).toEqual(one);
    expect((await seen(m.code, a.h)).rows).toEqual([expect.objectContaining({ done: false, you: true })]);
    await play(a, m.code);
    const more = await post(`/golf/${m.code}/start`, a.h);
    expect([more.status, more.body.error]).toEqual([409, "played"]);
    /* The same card sent twice, as after a lost answer, is one round. */
    const again = await post(`/golf/${m.code}/card`, a.h, round(one.seed, 3));
    expect(again.body).toMatchObject({ accepted: true, match: { rows: [{ over: 0 }] } });
  });

  it("holds four and no more, also when two take the last place at once", async () => {
    const all = await Promise.all([1, 2, 3, 4, 5].map(() => signIn()));
    const m = await make(all[0]!.h);
    for (const w of all.slice(0, 3)) expect((await post(`/golf/${m.code}/start`, w.h)).status).toBe(200);
    const last = await Promise.all(all.slice(3).map((w) => post(`/golf/${m.code}/start`, w.h)));
    expect(last.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(last.find((r) => r.status === 409)!.body.error).toBe("match_full");
    expect(await seen(m.code)).toMatchObject({ full: true, rows: { length: MOST } });
  });

  it("refuses a round of other holes, one that is not whole, one typed too quickly, and one never begun", async () => {
    const a = await signIn(), b = await signIn();
    const m = await make(a.h);
    const s = (await post(`/golf/${m.code}/start`, a.h)).body;
    const card = async (r: unknown) => (await post(`/golf/${m.code}/card`, a.h, r)).body;
    expect(await card(round(s.seed))).toEqual({ accepted: false, reason: "too_quick" });
    await ago(m.code);
    expect(await card(round(s.seed, 0, 5))).toEqual({ accepted: false, reason: "not_finished" });
    expect((await card(round((s.seed + 1) >>> 0))).accepted).toBe(false);
    expect((await post(`/golf/${m.code}/card`, b.h, round(s.seed))).status).toBe(400);
    expect((await seen(m.code, a.h)).rows[0].done).toBe(false);
    expect((await card(round(s.seed))).accepted).toBe(true);
  });

  it("closes: no round after it, its scores shown to all, and gone 30 days later", async () => {
    const a = await signIn(), b = await signIn();
    const m = await make(a.h);
    await play(a, m.code, 1);
    await post(`/golf/${m.code}/start`, b.h);
    await env.DB.prepare("UPDATE play_codes SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), m.code).run();
    expect((await post(`/golf/${m.code}/start`, b.h)).body.error).toBe("match_over");
    expect((await post(`/golf/${m.code}/card`, b.h, round(1))).body.error).toBe("match_over");
    const v = await seen(m.code);
    expect(v).toMatchObject({ open: false, shown: true });
    expect(v.rows.map((r: any) => [r.handle, r.done, r.over])).toEqual([[a.u.handle, true, 1], [b.u.handle, false, undefined]]);
    expect(await sweepGolf(env)).toBe(0);
    expect(await sweepGolf(env, Date.now() + (KEPT_DAYS + 1) * DAY)).toBeGreaterThan(0);
    expect(await seen(m.code)).toEqual({ kind: null });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM golf_rounds").first<any>()).n).toBe(0);
  });

  it("keeps no keys", async () => {
    const a = await signIn();
    const m = await make(a.h);
    await play(a, m.code);
    const row = await env.DB.prepare("SELECT * FROM golf_rounds").first<Record<string, unknown>>();
    expect(Object.keys(row!).sort()).toEqual(["begun_at", "code", "handle", "in_at", "over", "strokes", "user_id", "who"]);
  });
});

describe("the people in it", () => {
  it("asks a friend once, and nobody who is not one or has duels turned off", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await befriend(a, b); await befriend(b, c);
    const m = await make(a.h), ask = (h: H, friend: string) => post(`/golf/${m.code}/ask`, h, { friend });
    for (let i = 0; i < 2; i++) expect((await ask(a.h, b.u.handle)).body).toEqual({ asked: true });
    expect(await notices(b.h)).toEqual([expect.objectContaining({ kind: "golf_ask", from: a.u.handle, golf: m.code })]);
    expect((await ask(a.h, c.u.handle)).body.error).toBe("not_friend");
    expect((await ask(a.h, a.u.handle)).body.error).toBe("not_friend");
    expect((await ask(anonHeaders(), b.u.handle)).status).toBe(401);
    /* Only somebody in it may ask: b is, once they have begun. */
    expect((await ask(b.h, c.u.handle)).status).toBe(404);
    await post(`/golf/${m.code}/start`, b.h);
    expect((await ask(b.h, c.u.handle)).body).toEqual({ asked: true });
    await call("PUT", "/inbox/prefs", a.h, { duels: false });
    expect((await ask(b.h, a.u.handle)).body.error).toBe("off");
  });

  it("lists a person's own matches, and those they have a round in", async () => {
    const a = await signIn(), b = await signIn();
    const m = await make(a.h);
    await play(b, m.code);
    const list = async (h: H) => (await (await call("GET", "/golf", h)).json<any>()).matches;
    expect(await list(a.h)).toEqual([{ code: m.code, endsAt: m.endsAt, open: true, done: false, others: [b.u.handle], played: 1 }]);
    expect(await list(b.h)).toEqual([{ code: m.code, endsAt: m.endsAt, open: true, done: true, others: [], played: 1 }]);
    expect((await call("GET", "/golf", anonHeaders())).status).toBe(401);
  });

  it("tells the maker, and whoever played before, once for each round", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const m = await make(a.h);
    await play(b, m.code);
    expect((await notices(a.h)).map((n: any) => [n.kind, n.from])).toEqual([["golf_in", b.u.handle]]);
    await play(c, m.code);
    expect((await notices(a.h)).length).toBe(2);
    expect((await notices(b.h)).map((n: any) => n.from)).toEqual([c.u.handle]);
    expect(await notices(c.h)).toEqual([]);
  });

  it("Again makes other holes, and tells those who finished", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const m = await make(a.h);
    await play(a, m.code); await play(b, m.code);
    await post(`/golf/${m.code}/start`, c.h);
    expect((await post("/golf", c.h, { again: m.code })).status).toBe(404);
    const next = await make(b.h, { again: m.code });
    expect(next.code).not.toBe(m.code);
    expect((await notices(a.h)).filter((n: any) => n.kind === "golf_ask")).toEqual([expect.objectContaining({ from: b.u.handle, golf: next.code })]);
    expect((await notices(c.h)).filter((n: any) => n.kind === "golf_ask")).toEqual([]);
    const seeds = await env.DB.prepare("SELECT seed FROM golf_matches").all<any>();
    expect(new Set(seeds.results.map((r: any) => r.seed)).size).toBe(2);
  });

  it("hides people who blocked each other, and a match from a person its maker blocked", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const m = await make(a.h);
    await play(b, m.code);
    await env.DB.prepare("INSERT INTO blocks (user_id, blocked_id, at) VALUES (?, ?, ?), (?, ?, ?)").bind(b.u.id, c.u.id, "x", a.u.id, c.u.id, "x").run();
    expect(await seen(m.code, c.h)).toEqual({ kind: null });
    expect((await post(`/golf/${m.code}/start`, c.h)).status).toBe(404);
    await env.DB.prepare("DELETE FROM blocks WHERE user_id = ?").bind(a.u.id).run();
    expect((await seen(m.code, c.h)).rows).toEqual([]);
    expect((await post(`/golf/${m.code}/start`, c.h)).body.others).toEqual([]);
  });

  it("lets a person leave with their round, and a match its maker leaves empty is gone", async () => {
    const a = await signIn(), b = await signIn();
    const m = await make(a.h);
    await play(a, m.code); await play(b, m.code);
    expect((await post(`/golf/${m.code}/leave`, a.h)).body).toEqual({ left: true });
    expect((await seen(m.code)).rows.map((r: any) => r.handle)).toEqual([b.u.handle]);
    expect((await post(`/golf/${m.code}/leave`, b.h)).body).toEqual({ left: true });
    expect((await seen(m.code)).rows).toEqual([]);
    await post(`/golf/${m.code}/leave`, a.h);
    expect(await seen(m.code)).toEqual({ kind: null });
  });

  it("goes with an account that is deleted, and holds a person to ten open", async () => {
    const a = await signIn(), b = await signIn();
    const m = await make(a.h);
    await play(b, m.code);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(b.u.id).run();
    expect((await seen(m.code)).rows).toEqual([]);
    for (let i = 1; i < OPEN_LIMIT; i++) expect((await post("/golf", a.h)).status).toBe(200);
    expect((await post("/golf", a.h)).body.error).toBe("too_many");
  });

  it("needs an origin of the site's", async () => {
    const a = await signIn();
    expect((await call("POST", "/golf", { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" }, {})).status).toBe(403);
  });
});

describe("a guest", () => {
  it("plays with nothing written until the card is sent, and is then in it as Guest", async () => {
    const a = await signIn(), out = anonHeaders();
    const m = await make(a.h);
    const s = (await guestStart(m.code, out)).body;
    expect(s.handle).toMatch(/^[A-Za-z]+\d+$/);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM golf_rounds").first<any>()).n).toBe(0);
    /* Asked again with its token and note, it is the same guest and the same clock. */
    const twice = (await post(`/golf/${m.code}/start`, out, { token: s.token, note: s.note })).body;
    expect([twice.handle, twice.begunAt]).toEqual([s.handle, s.begunAt]);

    const r = (await post(`/golf/${m.code}/card`, out, { ...round(s.seed, 1), token: s.token, note: twice.note })).body;
    expect(r).toMatchObject({ accepted: true, match: { shown: true, rows: [{ handle: s.handle, guest: true, you: true, over: 1 }] } });
    expect(JSON.stringify(await env.DB.prepare("SELECT * FROM golf_rounds").first())).not.toContain(s.token.split(".")[0]);
    expect((await notices(a.h))).toEqual([expect.objectContaining({ kind: "golf_in", from: null, data: { handle: s.handle, guest: true } })]);

    expect((await seen(m.code, out)).shown).toBe(false);
    expect((await post(`/golf/${m.code}/see`, out, { token: s.token })).body).toMatchObject({ kind: "golf", shown: true });
    expect((await post(`/golf/${m.code}/start`, out, { token: s.token })).body.error).toBe("played");
    expect((await post(`/golf/${m.code}/leave`, out, { token: s.token })).body).toEqual({ left: true });
  });

  it("cannot send a card with another's note, another match's, or none", async () => {
    const a = await signIn(), out = anonHeaders();
    const m = await make(a.h), other = await make(a.h);
    const s = (await guestStart(m.code, out)).body, t = (await guestStart(m.code, out)).body, u = (await guestStart(other.code, out)).body;
    for (const [token, note] of [[s.token, t.note], [s.token, u.note], [u.token, s.note], [s.token, undefined], [undefined, s.note]]) {
      expect((await post(`/golf/${m.code}/card`, out, { ...round(s.seed), token, note })).status).toBe(400);
    }
  });

  it("is told that the match is full, before a round and after one", async () => {
    const all = await Promise.all([1, 2, 3, 4].map(() => signIn())), out = anonHeaders();
    const m = await make(all[0]!.h);
    const s = (await guestStart(m.code, out)).body;
    for (const w of all) await post(`/golf/${m.code}/start`, w.h);
    expect((await post(`/golf/${m.code}/card`, out, { ...round(s.seed), token: s.token, note: s.note })).body.error).toBe("match_full");
    expect((await post(`/golf/${m.code}/start`, anonHeaders())).body.error).toBe("match_full");
  });

  it("may make one, is its maker by the token, and meets the limits of a network", async () => {
    const out = anonHeaders();
    const m = await make(out);
    expect(m.handle).toMatch(/^[A-Za-z]+\d+$/);
    expect((await post(`/golf/${m.code}/see`, out, { token: m.token })).body).toMatchObject({ mine: true, maker: null });
    expect(await seen(m.code)).toMatchObject({ mine: false, maker: null });
    for (let i = 1; i < MAKE_RULE.free; i++) expect((await post("/golf", out)).status).toBe(200);
    expect([403, 429]).toContain((await post("/golf", out)).status);
    expect((await post(`/golf/${m.code}/leave`, out, { token: m.token })).body).toEqual({ left: true });
    expect(await seen(m.code)).toEqual({ kind: null });
  });
});
