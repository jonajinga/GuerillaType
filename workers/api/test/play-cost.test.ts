/* What the games' rooms cost the service (plans/games.md, section 7,
   "Cost"): every game the room has, at every size it is played at, every
   seat a person, played through the room's own code with the clock moved
   by hand, at an ordinary pace and at the quickest, which sends the most.
   A game with no player here fails the first test, so none is added
   without its cost (plans/games-together.md, T3). The ceilings
   are a little over what was measured on December 22, 2026, so a change
   that writes on every message fails here and not on the bill.
   Requests: a message in counts a twentieth; a socket, a call and an alarm
   one each. Rows: what the database says it wrote, and one for each alarm
   set.
   A game whose round is counted as more than one (`counts` in GAMES) may
   cost that many times as much, and no more.
   Then the sum the day's limits stand on (src/play/limits.ts): every room
   and every round a day allows, each at its dearest, within half of what
   the service may do in a day. */
import { env, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import { ROUND_MESSAGES, ROUND_MS, ROUNDS_EACH, playCaps, roundOf, spendPlay } from "../src/play/limits.js";
import { GAMES } from "../../../src/assets/js/together/messages.js";

const inRoom = runInDurableObject as unknown as (stub: any, fn: (room: any) => any) => Promise<any>;
const DAY = { requests: 100_000, rows: 100_000 };
/* The most one count may cost, whatever the game. */
const COUNT = { requests: 115, rows: 100 };
/* What every person in a game does at each tenth of a second: its own
   messages, sent as its page would send them. One for each game in GAMES. */
type Turn = { r: any; rules: any; s: any; t: number; n: number; every: number; done: Record<string, unknown>; say(n: number, m: unknown): Promise<void> };
const PLAYERS: Record<string, (x: Turn) => Promise<void>> = {
  async raid({ rules, s, t, n, every, done, say }) {
    if (s.phase !== "fight") return;
    const k = `${s.at}.${s.strike}`;
    if (Math.floor(t / 100 + n) % every === 0) await say(n, { t: "hit", b: s.at, p: 5.5, h: 0 });
    if (done[n] !== k && t > rules.soon() - 1500 + n * 100) { done[n] = k; await say(n, { t: "safe", b: s.at, n: s.strike, c: false }); }
  },
  /* Keep the Fire: each person types the creature nearest the fire that is theirs to type, at their pace, and says so first when it is in the light. */
  async fire({ rules, s, t, n, every, done, say }) {
    const night = rules.night, w = night.waves[s.wave], ms = t - s.from, doing = done["i" + n] as number | undefined;
    /* Between waves each person begins a card and takes it: the first for the fire that nobody has, or the hands' own. */
    const r = (s as any).rest;
    if (r && t < s.from) {
      if (r.took[n] < 0 && t - r.at > 2500 + n * 700) {
        const c = r.cards.findIndex((name: string, i: number) => (name === "ember" ? (s as any).seats[n].ember < 1 : r.by[i] < 0));
        if (c >= 0) { await say(n, { t: "pick", c }); await say(n, { t: "card", c }); }
      }
      return;
    }
    if (doing !== undefined) {
      if (t < (done["t" + n] as number)) return;
      done["i" + n] = undefined;
      if (s.by[doing] === -1) await say(n, { t: "word", i: doing });
      return;
    }
    let best = -1, left = Infinity;
    for (let i = w.lo; i < w.hi; i++) {
      const c = night.list[i];
      if (s.by[i] !== -1 || ms < c.born + 250 || Object.values(done).includes(i)) continue;
      if (c.seat !== n && ms < c.ring) continue;
      if (c.home - ms < left) { left = c.home - ms; best = i; }
    }
    if (best < 0) return;
    const c = night.list[best];
    done["i" + n] = best; done["t" + n] = t + 180 + ((c.min + c.max) / 2) * every * (100 / 6);
    if (c.seat !== n || ms >= c.ring) await say(n, { t: "mine", i: best });
  },
  async tug({ rules, s, t, n, done, say }) {
    if (s.phase !== "pull") return;
    const k = `${s.pull}.${s.heave}`;
    if (done[n] !== k && t > rules.beat(s.heave) - 1500 + n * 100) { done[n] = k; await say(n, { t: "heave", p: s.pull, h: s.heave, g: (n * 7 + s.count * 3) % 5 ? 1 + ((n + s.count) % 2) : 0, k: 6, w: 500, ms: 1200 }); }
  },
};
const games = GAMES as unknown as Record<string, { sizes: number[]; seats(size: number): number; counts?: number }>;
const RUNS = Object.keys(games).flatMap((game) => games[game]!.sizes.map((size) => [game, size, games[game]!.seats(size)] as const));

it("every game in the room has its cost played here", () => {
  expect(Object.keys(games).sort()).toEqual(Object.keys(PLAYERS).sort());
});
/* A room's people coming, waiting and going, four of them twice over. */
const costs: string[] = [];
const ROOM = { requests: 40, rows: 60 };

function counted(r: any) {
  const c = { rows: 0, alarms: 0 };
  r.run = (q: string, ...b: unknown[]) => { const x = r.ctx.storage.sql.exec(q, ...b); x.toArray(); c.rows += x.rowsWritten; };
  r.wakeAt = async (x: number) => { if (Math.abs(x - r.alarmAt) >= 5) { c.rows++; r.alarmAt = x; } };
  return c;
}
const seat = (r: any, n: number, pace: number) => r.run(`INSERT INTO seat (n, key, user, handle, guest, token_hash, ready, pace) VALUES (?, ?, '', 'h', 0, '', 1, ?)`, n, "k" + n, pace);

for (const [game, size, people] of RUNS) for (const pace of [50, 130]) it(`a ${game} of ${people} at ${pace} wpm stays within its cost`, async () => {
  const code = `cost-${game}-${size}-${pace}`, stub: any = env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName(code)), round = roundOf(game);
  await stub.open({ code, game, size, maker: "u:x" });
  const cost = await inRoom(stub, async (r) => {
    let t = Date.now(), alarms = 0, msgs = 0;
    const ws = { send() {} }, t0 = t, done: Record<string, unknown> = {};
    /* A word of six letters lands so often, in tenths of a second. */
    const every = Math.max(3, Math.round(720 / pace));
    r.now = () => t;
    r.isHere = () => true;
    const c = counted(r);
    for (let n = 0; n < people; n++) seat(r, n, pace);
    c.rows = 0;
    await r.start();
    const rules = r.rules(), s = rules.s;
    const say = async (n: number, m: unknown) => { msgs++; await r.on(ws, { n }, m); };
    while (r.i.state === "play" && t - t0 < 400_000 * round.counts) {
      t += 100;
      if (r.alarmAt && t >= r.alarmAt) { alarms++; r.alarmAt = 0; await r.alarm(); }
      for (let n = 0; n < people && r.i.state === "play"; n++) await PLAYERS[game]!({ r, rules, s, t, n, every, done, say });
    }
    const seconds = Math.round((t - t0) / 1000), whole = Math.max(1, round.ms / 1000 / seconds);
    const requests = Math.ceil(msgs / 20) + people + alarms;
    /* `most`: had it gone on for as long as it was counted for. */
    return { seconds, over: s.over, msgs, alarms, requests, rows: c.rows, most: { requests: Math.ceil(requests * whole), rows: Math.ceil(c.rows * whole) } };
  });
  expect(cost.over, JSON.stringify(cost)).not.toBe("");
  expect(cost.most.requests, JSON.stringify(cost)).toBeLessThanOrEqual(COUNT.requests * round.counts);
  expect(cost.most.rows, JSON.stringify(cost)).toBeLessThanOrEqual(COUNT.rows * round.counts);
  expect(cost.msgs, JSON.stringify(cost)).toBeLessThan(round.messages);
  costs.push(`${game} ${people} ${pace}: ${JSON.stringify(cost)}`);
});

it("a room's coming and going stays within its cost", async () => {
  const stub: any = env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName("cost-room"));
  await stub.open({ code: "cost-room", game: "tug", size: 4, maker: "u:x" });
  const rows = await inRoom(stub, async (r) => {
    const c = counted(r);
    c.rows = 4;   // the room itself: what it is, its first alarm, and both going
    for (let n = 0; n < 8; n++) { seat(r, n, 40); r.run(`UPDATE seat SET ready = 1 WHERE n = ?`, n); r.run(`UPDATE seat SET gone_at = 1 WHERE n = ?`, n); r.clearSeat(n); }
    return c.rows;
  });
  expect(rows).toBeLessThanOrEqual(ROOM.rows);
});

it("every room and round a day allows stays within half of the day", () => {
  const caps = playCaps(env);
  expect(caps.rooms).toBeGreaterThan(0);
  for (const k of ["requests", "rows"] as const) {
    /* A count is worth the same whatever the game, so the dearest day is every count at its most. */
    const most = caps.rooms * ROOM[k] + caps.rounds * COUNT[k];
    expect(most, `${k}; ${costs.join("; ")}`).toBeLessThanOrEqual(DAY[k] / 2);
  }
});

it("a round's limits follow from how many rounds its game counts as", () => {
  for (const game of Object.keys(games)) {
    const r = roundOf(game), counts = games[game]!.counts ?? 1;
    expect(r).toEqual({ counts, ms: counts * ROUND_MS, messages: counts * ROUND_MESSAGES });
  }
  expect(roundOf("no-such-game").counts).toBe(1);
});

it("a round that counts as two is counted as two, or not at all", async () => {
  const day = new Date().toISOString().slice(0, 10), n = async (who: string) => (await env.DB.prepare("SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = 'play_round'").bind(day, who).first<{ n: number }>())?.n ?? 0;
  const all = await n("all");
  await spendPlay(env, "u:two", "play_round", 2);
  expect(await n("u:two")).toBe(2);
  expect(await n("all")).toBe(all + 2);
  /* One short of the person's most: two do not fit, and nothing is counted. */
  await env.DB.prepare("UPDATE help_counts SET n = ? WHERE day = ? AND who = 'u:two' AND kind = 'play_round'").bind(ROUNDS_EACH - 1, day).run();
  await expect(spendPlay(env, "u:two", "play_round", 2)).rejects.toMatchObject({ status: 429 });
  expect(await n("u:two")).toBe(ROUNDS_EACH - 1);
  expect(await n("all")).toBe(all + 2);
  await spendPlay(env, "u:two", "play_round");
  expect(await n("u:two")).toBe(ROUNDS_EACH);
});

it("a room that waits is put to sleep with its people still connected, and wakes when spoken to", async () => {
  /* Real time: the platform sleeps a room after ten quiet seconds, if
     nothing in it is waiting. Asleep, it costs no running time. */
  const stub: any = env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName("cost-sleep")), nap = (ms: number) => new Promise((r) => setTimeout(r, ms));
  await stub.open({ code: "cost-sleep", game: "raid", size: 2, maker: "u:x" });
  const res = await stub.fetch("https://play.internal/room", { headers: { Upgrade: "websocket", "X-Live-Key": "u:x", "X-Live-Handle": "h", "X-Live-Guest": "0" } });
  const ws = res.webSocket!, heard: any[] = [];
  ws.accept(); ws.addEventListener("message", (e: MessageEvent) => heard.push(JSON.parse(String(e.data)).t));
  ws.send(JSON.stringify({ t: "hello", v: 1, seat: null, pace: 40 }));
  for (let i = 0; i < 50 && !heard.length; i++) await nap(50);
  await inRoom(stub, (r) => { r.mark = 1; });
  await nap(16_000);
  expect(await inRoom(stub, (r) => r.mark ?? "slept")).toBe("slept");
  ws.send(JSON.stringify({ t: "sync", c: 5 }));
  for (let i = 0; i < 50 && heard.length < 2; i++) await nap(50);
  expect(heard).toEqual(["room", "sync"]);
  ws.close(1000);
});
