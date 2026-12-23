import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DUEL_BOARD } from "../src/social/duels.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { ROUND_DAYS } from "../../../src/assets/js/social/bracket.js";
import { RELAY_BOARD, TURN_HOURS, partsOf } from "../../../src/assets/js/social/relay.js";

/* Brackets and relays (release 68; plans/boards.md, "Release 68,
   brackets and relays"). The plan's gate: the bracket advances only on
   finished duels, and relay times are the sum of replayed parts. With
   it: members only, the maker starts each, random seeding and order,
   anyone can leave, a round's time (68.2), the handicap (68.4) and the
   next member taking a part (68.5). */

beforeEach(clearAll);

const DAY = 86_400_000;
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();

async function groupOf(maker: Who, ...others: Who[]) {
  const g = await (await call("POST", "/groups", maker.h)).json<any>();
  for (const o of others) {
    await friends(maker, o);
    await call("POST", `/groups/${g.id}/invite`, maker.h, { to: o.u.handle });
    await call("POST", `/groups/${g.id}/join`, o.h);
  }
  return g as { id: string; name: string };
}

/* Typing speeds: a fast hand and a slow one, both human. */
const FAST = (r: () => number) => 60 + Math.floor(r() * 60);
const SLOW = (r: () => number) => 200 + Math.floor(r() * 200);

/* ---- brackets ---- */
const startB = (a: Who, gid: string, body: unknown = {}) => call("POST", `/groups/${gid}/bracket`, a.h, body);
const viewB = async (a: Who, gid: string) => (await (await call("GET", `/groups/${gid}/bracket`, a.h)).json<any>()).bracket;
const matches = (b: any) => b.list.flatMap((r: any) => r.matches.map((m: any) => ({ ...m, round: r.round })));
const openOf = (b: any) => matches(b).find((m: any) => m.open);
async function typeMatch(who: Who, matchId: string, gap = FAST, extra: Record<string, unknown> = {}) {
  const m = await (await call("GET", `/bracket-matches/${matchId}`, who.h)).json<any>();
  return call("POST", `/bracket-matches/${matchId}/run`, who.h, { log: pack(typeRun(rankedText(m.board, m.seed), m.board, { seed: 3, gap })), ...extra });
}
const ids = (b: any) => matches(b).flatMap((m: any) => [m.a, m.b]).filter(Boolean);

describe("starting a bracket", () => {
  it("is the maker's, needs two people, one at a time, and costs one send", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a);
    expect((await (await startB(a, g.id)).json<any>()).error).toBe("alone");
    await friends(a, b);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    expect((await startB(b, g.id)).status).toBe(403);
    expect((await startB(a, g.id, { handicap: "yes" })).status).toBe(400);
    const r = await startB(a, g.id);
    expect(r.status).toBe(200);
    const { bracket } = await r.json<any>();
    expect(bracket).toMatchObject({ round: 1, rounds: 1, ended: false, handicap: false, playing: true, group: { id: g.id, mine: true } });
    expect(Date.parse(bracket.endsAt) - Date.parse(bracket.startedAt)).toBe(ROUND_DAYS * DAY);
    expect((await (await startB(a, g.id)).json<any>()).error).toBe("open");
    const spent = await env.DB.prepare("SELECT n FROM send_budget WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(spent?.n).toBe(2);   // the invitation and the bracket
  });

  it("is refused once the day's sends are spent", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await env.DB.prepare("UPDATE send_budget SET n = ? WHERE user_id = ?").bind(DAILY_SENDS, a.u.id).run();
    expect((await startB(a, g.id)).status).toBe(429);
  });

  it("seeds every member, gives a bye to keep the bracket whole, and tells the others", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const { bracket } = await (await startB(a, g.id)).json<any>();
    expect(bracket.rounds).toBe(2);
    const first = matches(bracket).filter((m: any) => m.round === 1);
    expect(first).toHaveLength(2);
    const bye = first.find((m: any) => !m.a || !m.b);
    expect(bye).toMatchObject({ how: "bye" });
    expect(["a", "b"]).toContain(bye.winner);
    const real = first.find((m: any) => m.a && m.b);
    expect(real.winner).toBeNull();
    expect(new Set(ids(bracket).map((p: any) => p.handle))).toEqual(new Set([a.u.handle, b.u.handle, c.u.handle]));
    for (const who of [b, c]) {
      const n = (await inbox(who)).notices;
      expect(n).toHaveLength(1);
      expect(n[0]).toMatchObject({ kind: "bracket", from: a.u.handle, bracket: bracket.id, group: g.id, data: { name: g.name }, ended: false, seen: false });
    }
    // The maker's own, read already, so a later turn can bring it back.
    const own = (await inbox(a)).notices;
    expect(own).toHaveLength(1);
    expect(own[0]).toMatchObject({ kind: "bracket", data: { name: g.name, mine: true }, seen: true });
  });

  it("of five makes two duels and one bye, and the next bye goes to another", async () => {
    const people = [];
    for (let i = 0; i < 5; i++) people.push(await signIn());
    const [a, ...rest] = people;
    const g = await groupOf(a!, ...rest);
    const { bracket } = await (await startB(a!, g.id)).json<any>();
    expect(bracket.rounds).toBe(3);
    const first = matches(bracket).filter((m: any) => m.round === 1);
    expect(first.filter((m: any) => m.a && m.b)).toHaveLength(2);
    expect(first.filter((m: any) => !m.a || !m.b)).toHaveLength(1);
    const rested = first.find((m: any) => !m.a || !m.b);
    await env.DB.prepare("UPDATE brackets SET round_ends_at = ? WHERE id = ?").bind(new Date(Date.now() - 1000).toISOString(), bracket.id).run();
    const after = (await (await call("GET", `/groups/${g.id}/bracket`, a!.h)).json<any>()).bracket;
    const second = matches(after).filter((m: any) => m.round === 2);
    expect(second).toHaveLength(2);
    const bye = second.find((m: any) => !m.a || !m.b);
    expect((bye.a || bye.b).handle).not.toBe((rested.a || rested.b).handle);
  });

  it("is seen by members only", async () => {
    const a = await signIn(), b = await signIn(), outsider = await signIn();
    const g = await groupOf(a, b);
    const { bracket } = await (await startB(a, g.id)).json<any>();
    expect((await call("GET", `/groups/${g.id}/bracket`, outsider.h)).status).toBe(404);
    const m = matches(bracket)[0];
    expect((await call("GET", `/bracket-matches/${m.id}`, outsider.h)).status).toBe(404);
    const seed = (await (await call("GET", `/bracket-matches/${m.id}`, a.h)).json<any>()).seed;
    const log = pack(typeRun(rankedText(DUEL_BOARD, seed), DUEL_BOARD, { seed: 2 }));
    expect((await call("POST", `/bracket-matches/${m.id}/run`, outsider.h, { log })).status).toBe(404);
    expect((await call("POST", `/brackets/${bracket.id}/leave`, outsider.h)).status).toBe(404);
  });
});

describe("the bracket advances only on finished duels (the plan's gate)", () => {
  it("waits while one of two has typed, decides when both have, and the final ends it", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const { bracket } = await (await startB(a, g.id)).json<any>();
    const m = matches(bracket)[0];

    const text = rankedText(DUEL_BOARD, (await (await call("GET", `/bracket-matches/${m.id}`, a.h)).json<any>()).seed);
    const short = await call("POST", `/bracket-matches/${m.id}/run`, a.h, { log: pack(typeRun(text.slice(0, 30), DUEL_BOARD, { seed: 1 })) });
    expect(short.status).toBe(422);

    const ra = await typeMatch(a, m.id, SLOW);
    expect(ra.status).toBe(200);
    const va = await ra.json<any>();
    expect(va).toMatchObject({ open: false, result: null, theirs: null });
    expect(va.mine.wpm).toBeGreaterThan(0);
    expect((await typeMatch(a, m.id)).status).toBe(409);
    let now = await viewB(b, g.id);
    expect(now).toMatchObject({ ended: false, round: 1 });
    expect(matches(now)[0].winner).toBeNull();          // one has typed: nothing moves

    const vb = await (await typeMatch(b, m.id, FAST)).json<any>();
    expect(vb).toMatchObject({ result: "you", how: "played" });
    expect(vb.theirs.wpm).toBe(va.mine.wpm);
    now = await viewB(a, g.id);
    expect(now).toMatchObject({ ended: true, winner: { handle: b.u.handle, me: false } });
    expect(matches(now)[0]).toMatchObject({ how: "played" });
    expect((await (await call("GET", `/bracket-matches/${m.id}`, a.h)).json<any>()).result).toBe("them");
    // Over: a new one may start.
    expect((await startB(a, g.id)).status).toBe(200);
  });

  it("opens the next round only once every match of this one is decided", async () => {
    const people = [await signIn(), await signIn(), await signIn(), await signIn()];
    const g = await groupOf(people[0]!, ...people.slice(1));
    const { bracket } = await (await startB(people[0]!, g.id)).json<any>();
    expect(bracket.rounds).toBe(2);
    const first = matches(bracket);
    expect(first).toHaveLength(2);
    const byHandle = new Map(people.map((p) => [p.u.handle, p]));
    // The first match, both typed: still one round.
    const [m1, m2] = first;
    await typeMatch(byHandle.get(m1.a.handle)!, m1.id, FAST);
    await typeMatch(byHandle.get(m1.b.handle)!, m1.id, SLOW);
    let now = await viewB(people[0]!, g.id);
    expect(now.round).toBe(1);
    expect(now.list).toHaveLength(1);
    // The second, one typed: still one round.
    await typeMatch(byHandle.get(m2.a.handle)!, m2.id, SLOW);
    now = await viewB(people[0]!, g.id);
    expect(now.list).toHaveLength(1);
    // Both: the final opens, between the two winners, with a fresh text.
    await typeMatch(byHandle.get(m2.b.handle)!, m2.id, FAST);
    now = await viewB(people[0]!, g.id);
    expect(now.round).toBe(2);
    const final = matches(now).find((x: any) => x.round === 2);
    expect([final.a.handle, final.b.handle].sort()).toEqual([m1.a.handle, m2.b.handle].sort());
    expect(Date.parse(now.endsAt)).toBeGreaterThan(Date.now() + (ROUND_DAYS * DAY) - 60_000);
    // Each finalist's notice came back unread.
    for (const h of [m1.a.handle, m2.b.handle]) {
      const who = byHandle.get(h)!;
      const n = (await inbox(who)).notices[0];
      expect(n).toMatchObject({ kind: "bracket", seen: false, match: final.id });
    }
  });

  it("when the round's time is up: the one who typed goes through, and if neither did, one at random", async () => {
    const people = [await signIn(), await signIn(), await signIn(), await signIn()];
    const g = await groupOf(people[0]!, ...people.slice(1));
    const { bracket } = await (await startB(people[0]!, g.id)).json<any>();
    const byHandle = new Map(people.map((p) => [p.u.handle, p]));
    const [m1, m2] = matches(bracket);
    await typeMatch(byHandle.get(m1.b.handle)!, m1.id);
    await env.DB.prepare("UPDATE brackets SET round_ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    const now = await viewB(people[0]!, g.id);
    const r1 = matches(now).filter((x: any) => x.round === 1);
    expect(r1.find((x: any) => x.id === m1.id)).toMatchObject({ winner: "b", how: "time" });
    expect(r1.find((x: any) => x.id === m2.id)).toMatchObject({ how: "random" });
    expect(now.round).toBe(2);
    // A late run is refused.
    expect((await typeMatch(byHandle.get(m2.a.handle)!, m2.id)).status).toBe(410);
    // Nobody types the final either: the bracket still ends.
    await env.DB.prepare("UPDATE brackets SET round_ends_at = ?").bind(new Date(Date.now() - 1000).toISOString()).run();
    const end = await viewB(people[0]!, g.id);
    expect(end.ended).toBe(true);
    expect(end.winner).not.toBeNull();
  });
});

describe("leaving a bracket", () => {
  it("puts the opponent through, at any time, and leaving the group does the same", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    const g = await groupOf(a, b, c, d);
    const { bracket } = await (await startB(a, g.id)).json<any>();
    const byHandle = new Map([a, b, c, d].map((p) => [p.u.handle, p]));
    const [m1, m2] = matches(bracket);
    const leaver = byHandle.get(m1.a.handle)!;
    const left = await (await call("POST", `/brackets/${bracket.id}/leave`, leaver.h)).json<any>();
    expect(left.bracket).toMatchObject({ playing: false, left: true });
    expect(matches(left.bracket).find((x: any) => x.id === m1.id)).toMatchObject({ winner: "b", how: "left" });

    // In m2, one who did not make the group types, then leaves it: their
    // speed goes, and the other goes through.
    const side = byHandle.get(m2.a.handle) === a ? "b" : "a";
    const typer = byHandle.get(m2[side].handle)!;
    await typeMatch(typer, m2.id);
    await call("DELETE", `/groups/${g.id}`, typer.h);
    const now = await viewB(a, g.id);
    expect(matches(now).find((x: any) => x.id === m2.id)).toMatchObject({ how: "left", winner: side === "a" ? "b" : "a" });
    const row = await env.DB.prepare("SELECT a_wpm, b_wpm, a_at, b_at FROM bracket_matches WHERE id = ?").bind(m2.id).first<any>();
    expect(row[`${side}_wpm`]).toBeNull();
    expect(row[`${side}_at`]).not.toBeNull();
    expect(now.round).toBe(2);
  });

  it("names someone who left the group as a member who left, and hides someone blocked", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    const { bracket } = await (await startB(a, g.id)).json<any>();
    await call("POST", `/blocks/${c.u.handle}`, b.h);
    const seen = await viewB(b, g.id);
    const all = ids(seen);
    expect(all.find((p: any) => p.hidden)).toBeTruthy();
    expect(JSON.stringify(seen)).not.toContain(c.u.handle);
    await call("DELETE", `/groups/${g.id}`, b.h);
    const later = await viewB(a, g.id);
    expect(ids(later).some((p: any) => !p.me && !p.hidden && p.handle === null)).toBe(true);
    expect(JSON.stringify(later)).not.toContain(b.u.handle);
    expect(bracket.id).toBe(later.id);
  });
});

describe("the handicap (68.4)", () => {
  it("is off unless the maker turns it on, needs an average, and decides by shares", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const { bracket } = await (await startB(a, g.id, { handicap: true })).json<any>();
    expect(bracket.handicap).toBe(true);
    const m = matches(bracket)[0];
    expect((await (await typeMatch(a, m.id, SLOW)).json<any>()).error).toBe("no_average");
    // a is slow but far over a low average; b is fast but under a high one.
    const va = await (await typeMatch(a, m.id, SLOW, { avg: 10 })).json<any>();
    expect(va.handicap.mine).toEqual({ avg: 10, replayed: false });
    const vb = await (await typeMatch(b, m.id, FAST, { avg: 390 })).json<any>();
    expect(vb).toMatchObject({ result: "them", how: "played" });
    expect(vb.handicap.shares.mine).toBeLessThan(0);
    expect(vb.handicap.shares.theirs).toBeGreaterThan(0);
  });
});

/* ---- relays ---- */
const startR = (a: Who, gid: string) => call("POST", `/groups/${gid}/relay`, a.h);
const viewR = async (a: Who, gid: string) => (await (await call("GET", `/groups/${gid}/relay`, a.h)).json<any>()).relay;
async function typePart(who: Who, relayId: string, gap = FAST, seed = 5) {
  const r = await (await call("GET", `/relays/${relayId}`, who.h)).json<any>();
  const text = partsOf(rankedText(r.board, r.seed), r.parts)[r.part ?? 0]!;
  const log = typeRun(text, r.board, { seed, gap });
  const res = await call("POST", `/relays/${relayId}/run`, who.h, { log: pack(log) });
  return { res, ms: verifyRun({ target: text, log, board: r.board }).ms };
}

describe("starting a relay", () => {
  it("is the maker's, needs two people, one at a time, and splits the site's text into one part each", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a);
    expect((await (await startR(a, g.id)).json<any>()).error).toBe("alone");
    await friends(a, b); await friends(a, c);
    for (const o of [b, c]) {
      await call("POST", `/groups/${g.id}/invite`, a.h, { to: o.u.handle });
      await call("POST", `/groups/${g.id}/join`, o.h);
    }
    expect((await startR(b, g.id)).status).toBe(403);
    const { relay } = await (await startR(a, g.id)).json<any>();
    expect(relay).toMatchObject({ board: RELAY_BOARD, parts: 3, ended: false, totalMs: 0 });
    expect(relay.list.map((p: any) => p.idx)).toEqual([0, 1, 2]);
    expect(new Set(relay.list.map((p: any) => (p.holder.me ? a.u.handle : p.holder.handle)))).toEqual(new Set([a.u.handle, b.u.handle, c.u.handle]));
    expect(relay.list[0].turn).toBe(true);
    expect(partsOf(rankedText(relay.board, relay.seed), 3).join(" ")).toBe(rankedText(relay.board, relay.seed));
    expect((await (await startR(a, g.id)).json<any>()).error).toBe("open");
    for (const who of [b, c]) {
      const n = (await inbox(who)).notices[0];
      expect(n).toMatchObject({ kind: "relay", from: a.u.handle, relay: relay.id, group: g.id, ended: false });
    }
  });
});

describe("relay times are the sum of replayed parts (the plan's gate)", () => {
  it("takes each part in order, from its holder only, replayed against that part, and adds the times", async () => {
    const people = [await signIn(), await signIn(), await signIn()];
    const g = await groupOf(people[0]!, ...people.slice(1));
    const { relay } = await (await startR(people[0]!, g.id)).json<any>();
    const order = relay.list.map((p: any) => people.find((x) => (p.holder.me ? x === people[0] : x.u.handle === p.holder.handle))!);
    // Not your turn: refused.
    const r1 = await (await call("GET", `/relays/${relay.id}`, order[1].h)).json<any>();
    expect(r1).toMatchObject({ open: false, part: null });
    const text0 = partsOf(rankedText(relay.board, relay.seed), 3)[0]!;
    expect((await call("POST", `/relays/${relay.id}/run`, order[1].h, { log: pack(typeRun(text0, relay.board, { seed: 1 })) })).status).toBe(409);
    // A run stopped short of the part is refused.
    const whole = rankedText(relay.board, relay.seed);
    expect((await call("POST", `/relays/${relay.id}/run`, order[0].h, { log: pack(typeRun(whole.slice(0, 20), relay.board, { seed: 1 })) })).status).toBe(422);

    let sum = 0;
    for (let i = 0; i < 3; i++) {
      const before = await (await call("GET", `/relays/${relay.id}`, order[i].h)).json<any>();
      expect(before).toMatchObject({ open: true, part: i });
      const { res, ms } = await typePart(order[i], relay.id, i === 1 ? SLOW : FAST, i + 2);
      expect(res.status).toBe(200);
      sum += ms;
      const after = await res.json<any>();
      expect(after.list[i]).toMatchObject({ typed: true, ms });
      expect(after.totalMs).toBe(sum);
    }
    const done = await viewR(people[0]!, g.id);
    expect(done).toMatchObject({ ended: true, finished: true, totalMs: sum });
    const stored = await env.DB.prepare("SELECT SUM(ms) AS s FROM relay_parts WHERE relay_id = ?").bind(relay.id).first<{ s: number }>();
    expect(stored?.s).toBe(sum);
  });

  it("refuses a time the browser claims: only the log is read", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const { relay } = await (await startR(a, g.id)).json<any>();
    const first = relay.list[0].holder.me ? a : b;
    const r = await (await call("GET", `/relays/${relay.id}`, first.h)).json<any>();
    const text = partsOf(rankedText(r.board, r.seed), r.parts)[0]!;
    const log = typeRun(text, r.board, { seed: 9 });
    const res = await (await call("POST", `/relays/${relay.id}/run`, first.h, { log: pack(log), ms: 1 })).json<any>();
    expect(res.list[0].ms).toBe(Math.round(verifyRun({ target: text, log, board: r.board }).ms));
    expect(res.list[0].ms).toBeGreaterThan(1000);
  });
});

describe("a member who leaves a relay (68.5)", () => {
  it("hands the part to the next member, who then types two", async () => {
    const people = [await signIn(), await signIn(), await signIn()];
    const g = await groupOf(people[0]!, ...people.slice(1));
    const { relay } = await (await startR(people[0]!, g.id)).json<any>();
    const order: Who[] = relay.list.map((p: any) => people.find((x) => (p.holder.me ? x === people[0] : x.u.handle === p.holder.handle))!);
    const left = await (await call("POST", `/relays/${relay.id}/leave`, order[0]!.h)).json<any>();
    expect(left.relay.playing).toBe(false);
    const now = await viewR(order[1]!, g.id);
    expect(now.list[0]).toMatchObject({ turn: true, holder: { me: true } });
    expect(now.list[1]).toMatchObject({ turn: false, holder: { me: true } });
    const n = (await inbox(order[1]!)).notices.find((x: any) => x.kind === "relay");
    expect(n).toMatchObject({ turn: true, seen: false });
    await typePart(order[1]!, relay.id);
    const next = await (await call("GET", `/relays/${relay.id}`, order[1]!.h)).json<any>();
    expect(next).toMatchObject({ open: true, part: 1 });
  });

  it("passes over a member whose time runs out, and ends unfinished when nobody is left", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const { relay } = await (await startR(a, g.id)).json<any>();
    const first = relay.list[0].holder.me ? a : b, second = first === a ? b : a;
    await env.DB.prepare("UPDATE relays SET turn_at = ?").bind(new Date(Date.now() - TURN_HOURS * 3600_000 - 1000).toISOString()).run();
    const now = await (await call("GET", `/relays/${relay.id}`, second.h)).json<any>();
    expect(now).toMatchObject({ open: true, part: 0 });
    await env.DB.prepare("UPDATE relays SET turn_at = ?").bind(new Date(Date.now() - TURN_HOURS * 3600_000 - 1000).toISOString()).run();
    const end = await viewR(first, g.id);
    expect(end).toMatchObject({ ended: true, finished: false, totalMs: 0 });
    expect((await (await call("POST", `/relays/${relay.id}/run`, second.h, { log: "x" })).json<any>()).error).toBe("ended");
  });
});

describe("Groups, closing and the sweep", () => {
  it("GET /groups says where each group's bracket and relay stand for you", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    let row = (await (await call("GET", "/groups", b.h)).json<any>()).groups[0];
    expect(row).toMatchObject({ bracket: "none", relay: "none" });
    await startB(a, g.id);
    const { relay } = await (await startR(a, g.id)).json<any>();
    row = (await (await call("GET", "/groups", b.h)).json<any>()).groups[0];
    expect(row.bracket).toBe("turn");
    expect(row.relay).toBe(relay.list[0].holder.me ? "open" : "turn");
  });

  it("goes with its group when the group is closed, and is kept until then", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await startB(a, g.id);
    await startR(a, g.id);
    const old = new Date(Date.now() - 31 * DAY).toISOString();
    await env.DB.prepare("UPDATE brackets SET created_at = ?").bind(old).run();
    await env.DB.prepare("UPDATE relays SET created_at = ?").bind(old).run();
    await runSweep(env);
    /* Kept until the camp is closed (the owner, December 16, 2026). */
    for (const t of ["brackets", "relays"]) {
      expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n).toBe(1);
    }

    await startB(a, g.id);
    await startR(a, g.id);
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(g.id).run();
    await call("DELETE", `/groups/${g.id}`, a.h);
    for (const t of ["brackets", "bracket_players", "bracket_matches", "relays", "relay_members", "relay_parts"]) {
      expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM ${t}`).first<{ n: number }>())?.n).toBe(0);
    }
  });
});
