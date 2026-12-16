/* Open duels, part two (migration 0058): the maker's run as a ghost, a
   rematch between friends, a best of three, and the facts a link
   preview of /d/ and /f/ may show. Each rule has a test:

   - the ghost: the maker's log is kept and served to anyone who may see
     the duel, signed out too, never before the maker typed it, never to
     someone blocked, never once it closed; a duel with no log answers
     null, and the page keeps the maker's speed;
   - a preview: only the handle, the speed and the length; only for a
     duel typed and open or a live invite; nothing about a challenger,
     counted or not; cached briefly;
   - a rematch: either side, one press, only once the duel is over; a new
     duel on a fresh seed, the same kind; the other gets the usual
     notice; every rule of a new duel holds;
   - a best of three: plain duels only; each round opens the next on a
     fresh text with a notice to both; the first to two round wins takes
     it; each sees the other's speed in a round only once both typed it;
     a third party sees nothing; Block deletes it. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, anonHeaders, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { seriesState, roundWinner } from "../../../src/assets/js/social/best-of.js";
import { sweepSeries } from "../src/social/duel-series.js";
import { DUEL_LIST, textOfNumbers } from "../../../src/assets/js/engine/word-numbers.js";

beforeEach(async () => {
  await env.DB.prepare("DELETE FROM open_duel_logs").run();
  await env.DB.prepare("DELETE FROM open_duel_runs").run();
  await env.DB.prepare("DELETE FROM open_duels").run();
  await env.DB.prepare("DELETE FROM friend_invites").run();
  await clearAll();
});

type Who = Awaited<ReturnType<typeof signIn>>;
const befriend = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
async function pair() {
  const a = await signIn(), b = await signIn();
  await befriend(a, b);
  await call("PUT", "/inbox/prefs", a.h, { duels: true });
  await call("PUT", "/inbox/prefs", b.h, { duels: true });
  return { a, b };
}
const fast = (r: () => number) => 40 + Math.floor(r() * 80);
const slow = (r: () => number) => 180 + Math.floor(r() * 240);
const typeIt = (who: Who, duel: { id: string; board: string; seed: number }, gap = fast, seed = 3) =>
  call("POST", `/duels/${duel.id}/run`, who.h, { log: pack(typeRun(rankedText(duel.board, duel.seed), duel.board, { seed, gap, errRate: 0 })) });
const getDuel = async (who: Who, id: string) => (await call("GET", `/duels/${id}`, who.h)).json<any>();
const notices = async (who: Who) => ((await (await call("GET", "/inbox", who.h)).json<any>()).notices ?? []) as any[];
const logFor = (d: { board: string; seed: number }, seed = 7) => pack(typeRun(rankedText(d.board, d.seed), d.board, { seed }));

describe("the ghost of an open duel", () => {
  it("is the maker's own log, for anyone who may see the duel, signed out too", async () => {
    const a = await signIn(), b = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    expect((await call("GET", `/duels/open/${d.code}/ghost`, anonHeaders())).status).toBe(404);
    expect((await call("GET", `/duels/open/${d.code}/ghost`, b.h)).status).toBe(404);
    const log = logFor(d);
    expect((await call("POST", `/duels/open/${d.code}/run`, a.h, { log })).status).toBe(200);
    const g = await (await call("GET", `/duels/open/${d.code}/ghost`, anonHeaders())).json<any>();
    expect(g.log).toBe(log);
    expect(g.wpm).toBeGreaterThan(0);
    expect([g.board, g.seed]).toEqual([d.board, d.seed]);
    // A challenger's run, counted or not, is never anyone's ghost.
    await call("POST", `/duels/open/${d.code}/run`, b.h, { log: logFor(d, 3), count: true });
    expect((await (await call("GET", `/duels/open/${d.code}/ghost`, anonHeaders())).json<any>()).log).toBe(log);
  });

  it("is hidden from someone blocked, gone once the duel closes, and null for a duel kept without a log", async () => {
    const a = await signIn(), b = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    await call("POST", `/duels/open/${d.code}/run`, a.h, { log: logFor(d) });
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    expect((await call("GET", `/duels/open/${d.code}/ghost`, b.h)).status).toBe(404);
    await env.DB.prepare("DELETE FROM open_duel_logs WHERE code = ?").bind(d.code).run();
    const old = await (await call("GET", `/duels/open/${d.code}/ghost`, anonHeaders())).json<any>();
    expect(old.log).toBe(null);
    expect(old.wpm).toBeGreaterThan(0);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await call("GET", `/duels/open/${d.code}/ghost`, anonHeaders())).status).toBe(404);
  });

  it("goes with the duel and with the maker's account", async () => {
    const a = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    await call("POST", `/duels/open/${d.code}/run`, a.h, { log: logFor(d) });
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs").first<any>()).n).toBe(1);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM open_duel_logs").first<any>()).n).toBe(0);
  });
});

describe("link previews", () => {
  it("of an open duel: the maker's handle, speed and length, nothing else, and only while it is typed and open", async () => {
    const a = await signIn(), b = await signIn();
    const d = await (await call("POST", "/duels/open", a.h)).json<any>();
    expect((await call("GET", `/duels/open/${d.code}/preview`, anonHeaders())).status).toBe(404);
    await call("POST", `/duels/open/${d.code}/run`, a.h, { log: logFor(d) });
    await call("POST", `/duels/open/${d.code}/run`, b.h, { log: logFor(d, 3), count: true });
    const r = await call("GET", `/duels/open/${d.code}/preview`, anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=300");
    const p = await r.json<any>();
    expect(Object.keys(p).sort()).toEqual(["handle", "words", "wpm"]);
    expect(p.handle).toBe(a.u.handle);
    expect(p.words).toBe(25);
    expect(JSON.stringify(p)).not.toContain(b.u.handle);
    expect((await call("GET", "/duels/open/NOPE-NOPE/preview", anonHeaders())).status).toBe(404);
    await env.DB.prepare("UPDATE open_duels SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), d.code).run();
    expect((await call("GET", `/duels/open/${d.code}/preview`, anonHeaders())).status).toBe(404);
  });

  it("of a friend invite: the handle alone, only while the code is live", async () => {
    const a = await signIn();
    const inv = await (await call("POST", "/friends/invite", a.h)).json<any>();
    const code = inv.invite ? inv.invite.code : inv.code;
    const r = await call("GET", `/friends/invite/${code}/preview`, anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=300");
    expect(await r.json()).toEqual({ handle: a.u.handle });
    await call("DELETE", "/friends/invite", a.h);
    expect((await call("GET", `/friends/invite/${code}/preview`, anonHeaders())).status).toBe(404);
    expect((await call("GET", "/friends/invite/ABCD-EFGH/preview", anonHeaders())).status).toBe(404);
  });
});

describe("a rematch", () => {
  it("either side asks with one press once the duel is over; a fresh seed, and the other's usual notice", async () => {
    const { a, b } = await pair();
    const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    await typeIt(a, d);
    expect((await call("POST", `/duels/${d.id}/rematch`, b.h, {})).status).toBe(409);
    await typeIt(b, d, slow);
    const r = await call("POST", `/duels/${d.id}/rematch`, b.h, {});
    expect(r.status).toBe(200);
    const re = await r.json<any>();
    expect(re.id).not.toBe(d.id);
    expect(re.board).toBe(d.board);
    expect(re.handicap).toBe(false);
    const row = await env.DB.prepare("SELECT a_id, b_id, seed FROM duels WHERE id = ?").bind(re.id).first<any>();
    expect([row.a_id, row.b_id]).toEqual([b.u.id, a.u.id]);
    const ask = (await notices(a)).find((n) => n.kind === "duel" && n.duel === re.id);
    expect(ask).toBeTruthy();
    expect(ask.data.rematch).toBe(true);
    expect(ask.from).toBe(b.u.handle);
    // No limit on duels (owner, December 16, 2026): the other may ask for a second.
    expect((await call("POST", `/duels/${d.id}/rematch`, a.h, {})).status).toBe(200);
  });

  it("comes after a duel whose time ran out, and only between friends with duels on", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    expect((await call("POST", `/duels/${d.id}/rematch`, c.h, {})).status).toBe(404);
    await env.DB.prepare("UPDATE duels SET ends_at = ? WHERE id = ?").bind(new Date(Date.now() - 1000).toISOString(), d.id).run();
    await call("PUT", "/inbox/prefs", a.h, { duels: false });
    expect((await (await call("POST", `/duels/${d.id}/rematch`, b.h, {})).json<any>()).error).toBe("off");
    await call("PUT", "/inbox/prefs", a.h, { duels: true });
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    expect((await call("POST", `/duels/${d.id}/rematch`, b.h, {})).status).toBe(404);
  });
});

describe("the rules of a best of three", () => {
  it("first to two round wins; a tie goes to nobody; three rounds at most; a round cut short ends it", () => {
    expect(roundWinner(50, 40)).toBe("a");
    expect(roundWinner(40, 40.001)).toBe("tie");
    expect(roundWinner(null, 40)).toBe(null);
    expect(seriesState([{ a: 50, b: 40 }, { a: 50, b: 40 }])).toMatchObject({ a: 2, b: 0, done: true, winner: "a", next: false });
    expect(seriesState([{ a: 50, b: 40 }])).toMatchObject({ done: false, next: true });
    expect(seriesState([{ a: 50, b: 40 }, { a: null, b: 40 }])).toMatchObject({ done: false, next: false });
    expect(seriesState([{ a: 40, b: 40 }, { a: 40, b: 40 }, { a: 50, b: 40 }])).toMatchObject({ a: 1, b: 0, done: true, winner: "a" });
    expect(seriesState([{ a: 40, b: 40 }, { a: 40, b: 40 }, { a: 40, b: 40 }])).toMatchObject({ done: true, winner: "draw" });
    expect(seriesState([{ a: 50, b: 40 }, { a: null, b: 40, ended: true }])).toMatchObject({ done: true, winner: "a" });
  });
});

describe("a best of three", () => {
  it("is plain duels on fresh texts only", async () => {
    const { a, b } = await pair();
    expect((await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3, handicap: true, avg: 50 })).json<any>()).error).toBe("bad_best");
    expect((await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 5 })).json<any>()).error).toBe("bad_best");
  });

  it("opens each round on a fresh text, tells both, keeps the rounds and says who won", async () => {
    const { a, b } = await pair();
    const r1 = await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3 })).json<any>();
    expect(typeof r1.series).toBe("string");
    const ask = (await notices(b)).find((n) => n.kind === "duel" && n.duel === r1.id);
    expect(ask.data).toMatchObject({ best: 3, round: 1 });
    // Round 1: A faster. B sees nothing of A's speed until B has typed.
    await typeIt(a, r1, fast);
    const seen = await getDuel(b, r1.id);
    expect(seen.series.rounds[0].mine).toBe(null);
    expect(seen.series.rounds[0].theirs).toBe(null);
    const done1 = await (await typeIt(b, r1, slow)).json<any>();
    expect(done1.series.rounds[0].winner).toBe("them");
    expect(done1.series.score).toEqual({ mine: 0, theirs: 1 });
    expect(done1.series.rounds.length).toBe(2);
    const r2id = done1.series.rounds[1].duel;
    const r2 = await getDuel(a, r2id);
    expect(r2.open).toBe(true);
    expect(r2.seed).not.toBe(r1.seed);
    expect(r2.series.round).toBe(2);
    // Both are told round 2 is open.
    for (const who of [a, b]) {
      const n = (await notices(who)).find((x) => x.kind === "duel" && x.duel === r2id);
      expect(n && n.data).toMatchObject({ best: 3, round: 2 });
    }
    // A rematch waits for the series.
    expect((await (await call("POST", `/duels/${r1.id}/rematch`, b.h, {})).json<any>()).error).toBe("not_over");
    // Round 2: A again; A takes it 2 to 0 and there is no third round.
    await typeIt(b, r2, slow);
    const end = await (await typeIt(a, r2, fast)).json<any>();
    expect(end.series).toMatchObject({ done: true, winner: "you", score: { mine: 2, theirs: 0 } });
    expect(end.series.rounds.length).toBe(2);
    expect(end.series.rounds.every((r: any) => r.mine && r.theirs)).toBe(true);
    const result = (await notices(b)).find((n) => n.kind === "duel_result" && n.duel === r2id);
    expect(result.data.series).toMatchObject({ round: 2, done: true, winner: "them", score: { mine: 0, theirs: 2 } });
    // Now either may ask for a rematch, a new best of three.
    const re = await (await call("POST", `/duels/${r2id}/rematch`, b.h, {})).json<any>();
    expect(typeof re.series).toBe("string");
    expect(re.series).not.toBe(r1.series);
  });

  it("goes to three rounds at 1 to 1, and only its two see it", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    const r1 = await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3 })).json<any>();
    await typeIt(a, r1, fast);
    const s1 = (await (await typeIt(b, r1, slow)).json<any>()).series;
    const r2 = await getDuel(a, s1.rounds[1].duel);
    await typeIt(a, r2, slow);
    const s2 = (await (await typeIt(b, r2, fast)).json<any>()).series;
    expect(s2.score).toEqual({ mine: 1, theirs: 1 });
    expect(s2.rounds.length).toBe(3);
    expect((await call("GET", `/duels/${s2.rounds[2].duel}`, c.h)).status).toBe(404);
    const r3 = await getDuel(b, s2.rounds[2].duel);
    await typeIt(a, r3, slow);
    const s3 = (await (await typeIt(b, r3, fast)).json<any>()).series;
    expect(s3).toMatchObject({ done: true, winner: "you", score: { mine: 2, theirs: 1 } });
    expect(s3.rounds.map((r: any) => r.winner)).toEqual(["them", "you", "you"]);
  });

  it("is deleted by Block, with its rounds, and by the sweep after 30 days", async () => {
    const { a, b } = await pair();
    const r1 = await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3 })).json<any>();
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duel_series").first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duel_rounds").first<any>()).n).toBe(0);
    expect(r1.series).toBeTruthy();
    await befriend(a, b);
    await call("DELETE", `/blocks/${b.u.handle}`, a.h);
    await befriend(a, b);
    const r2 = await (await call("POST", "/duels", a.h, { to: b.u.handle, best: 3 })).json<any>();
    expect(r2.series).toBeTruthy();
    await env.DB.prepare("UPDATE duel_series SET created_at = ?").bind(new Date(Date.now() - 31 * 864e5).toISOString()).run();
    await sweepSeries(env as any, new Date(Date.now() - 30 * 864e5).toISOString(), 100);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duel_series").first<any>()).n).toBe(0);
  });
});

describe("the run just typed is the friends' duel (D5, migration 0090)", () => {
  const words = Array.from({ length: 10 }, (_, i) => (i * 5 + 3) % 300);
  const logOf = (nums: number[], seed = 7) => pack(typeRun(textOfNumbers(nums)!, `words-${nums.length}`, { seed }));

  it("records the sender's run, and the friend types the same text", async () => {
    const { a, b } = await pair();
    const res = await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: logOf(words) });
    expect(res.status).toBe(200);
    const made = await res.json<any>();
    expect(made).toMatchObject({ board: "words-10", seed: 0, made: true, text: textOfNumbers(words) });
    const mine = await getDuel(a, made.id);
    expect(mine.open).toBe(false);
    expect(mine.mine.wpm).toBeGreaterThan(0);
    expect(mine.text).toBe(textOfNumbers(words));
    expect(mine.words).toBeUndefined();
    const theirs = await getDuel(b, made.id);
    expect(theirs).toMatchObject({ open: true, text: textOfNumbers(words), mine: null, theyTyped: true });
    expect((await notices(b)).some((n) => n.kind === "duel")).toBe(true);
    const sent = await call("POST", `/duels/${made.id}/run`, b.h, { log: logOf(words, 3) });
    expect(sent.status).toBe(200);
    const after = await getDuel(b, made.id);
    /* The one who made it is told apart, so the friend alone is offered Report. */
    expect([mine.byMe, theirs.byMe]).toEqual([true, false]);
    /* Its result is in the duel record, as any friends' duel's is. */
    const rec = await (await call("GET", `/duels/record/${b.u.handle}`, a.h)).json<any>();
    expect(rec.results).toHaveLength(1);
    expect(rec.results[0].kind).toBe("duel");
    expect(after.theirs.wpm).toBe(mine.mine.wpm);
    expect(after.mine.wpm).toBeGreaterThan(0);
    /* The board's own text for seed 0 is another text. */
    const second = await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: logOf(words, 5) });
    const m2 = await second.json<any>();
    const wrong = await call("POST", `/duels/${m2.id}/run`, b.h, { log: pack(typeRun(rankedText("words-10", 0), "words-10", { seed: 3 })) });
    expect(wrong.status).toBe(422);
  });

  it("refuses a forged log, bad words, a handicap and a best of three, and spends nothing", async () => {
    const { a, b } = await pair();
    const forged = await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: pack(typeRun(textOfNumbers(words)!.slice(0, 20), "words-10", { seed: 7 })) });
    expect(forged.status).toBe(422);
    for (const w of [[...words.slice(0, 9), 99999], words.slice(0, 9), "the of", [...words.slice(0, 9), 0.5]]) {
      const r = await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words: w, log: logOf(words) });
      expect([r.status, (await r.json<any>()).error]).toEqual([400, "bad_words"]);
    }
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: logOf(words), handicap: true })).status).toBe(400);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: logOf(words), best: 3 })).status).toBe(400);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(0);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, list: DUEL_LIST, words, log: logOf(words) })).status).toBe(200);
  });

  it("answers 409 list when the word list is not the service's, and makes nothing", async () => {
    const { a, b } = await pair();
    for (const list of [undefined, "00000000"]) {
      const r = await call("POST", "/duels", a.h, { to: b.u.handle, list, words, log: logOf(words) });
      expect([r.status, (await r.json<any>()).error]).toEqual([409, "list"]);
    }
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(0);
  });

  it("is only for a friend", async () => {
    const a = await signIn(), s = await signIn();
    const r = await call("POST", "/duels", a.h, { to: s.u.handle, list: DUEL_LIST, words, log: logOf(words) });
    expect(r.status).toBe(404);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(0);
  });
});

describe("a quote with a board of its own is the friends' duel (release 476, D9)", () => {
  const QUOTE = "q-anthony-failure";
  const quoteLog = (seed = 7) => pack(typeRun(rankedText(QUOTE, 0), QUOTE, { seed }));

  it("records the sender's run, stores no text, and the friend types the frozen quote", async () => {
    const { a, b } = await pair();
    const res = await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE, log: quoteLog() });
    expect(res.status).toBe(200);
    const made = await res.json<any>();
    expect(made).toMatchObject({ board: QUOTE, seed: 0, made: true });
    expect(made.text).toBeUndefined();
    expect((await env.DB.prepare("SELECT words FROM duels WHERE id = ?").bind(made.id).first<any>()).words).toBeNull();
    const mine = await getDuel(a, made.id);
    expect([mine.open, mine.text]).toEqual([false, undefined]);
    expect(mine.mine.wpm).toBeGreaterThan(0);
    expect(await getDuel(b, made.id)).toMatchObject({ open: true, board: QUOTE, theyTyped: true });
    expect((await call("POST", `/duels/${made.id}/run`, b.h, { log: quoteLog(3) })).status).toBe(200);
    expect((await getDuel(b, made.id)).theirs.wpm).toBe(mine.mine.wpm);
  });

  it("is made without a run as before, and refuses a forged run, a handicap and a best of three", async () => {
    const { a, b } = await pair();
    const forged = await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE, log: pack(typeRun(rankedText(QUOTE, 0).slice(0, 12), QUOTE, { seed: 7 })) });
    expect(forged.status).toBe(422);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE, log: quoteLog(), handicap: true })).status).toBe(400);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE, best: 3 })).status).toBe(400);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, board: "words-25", log: quoteLog() })).status).toBe(400);
    expect((await call("POST", "/duels", a.h, { to: b.u.handle, log: quoteLog() })).status).toBe(400);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM duels").first<any>()).n).toBe(0);
    const bare = await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE });
    expect(bare.status).toBe(200);
    expect((await bare.json<any>()).made).toBeUndefined();
  });

  it("has a rematch on the same quote", async () => {
    const { a, b } = await pair();
    const made = await (await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE, log: quoteLog() })).json<any>();
    await call("POST", `/duels/${made.id}/run`, b.h, { log: quoteLog(3) });
    const re = await call("POST", `/duels/${made.id}/rematch`, a.h, {});
    expect(re.status).toBe(200);
    expect((await re.json<any>()).board).toBe(QUOTE);
  });
});
