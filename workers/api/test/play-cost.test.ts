/* What the games' rooms cost the service (plans/games.md, section 7,
   "Cost"): a raid of four and a match of eight, every seat a person,
   played through the room's own code with the clock moved by hand, at an
   ordinary pace and at the quickest, which sends the most. The ceilings
   are a little over what was measured on December 22, 2026, so a change
   that writes on every message fails here and not on the bill.
   Requests: a message in counts a twentieth; a socket, a call and an alarm
   one each. Rows: what the database says it wrote, and one for each alarm
   set.
   Then the sum the day's limits stand on (src/play/limits.ts): every room
   and every round a day allows, each at its dearest, within half of what
   the service may do in a day. */
import { env, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";
import { ROUND_MESSAGES, ROUND_MS, playCaps } from "../src/play/limits.js";

const inRoom = runInDurableObject as unknown as (stub: any, fn: (room: any) => any) => Promise<any>;
const DAY = { requests: 100_000, rows: 100_000 };
const MOST = { raid: { requests: 115, rows: 100 }, tug: { requests: 115, rows: 100 } };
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

for (const [game, size, people] of [["raid", 4, 4], ["tug", 4, 8]] as const) for (const pace of [50, 130]) it(`a full ${game} at ${pace} wpm stays within its cost`, async () => {
  const code = `cost-${game}-${pace}`, stub: any = env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName(code));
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
    const say = (n: number, m: unknown) => { msgs++; return r.on(ws, { n }, m); };
    while (r.i.state === "play" && t - t0 < 400_000) {
      t += 100;
      if (r.alarmAt && t >= r.alarmAt) { alarms++; r.alarmAt = 0; await r.alarm(); }
      for (let n = 0; n < people && r.i.state === "play"; n++) {
        if (game === "raid" && s.phase === "fight") {
          const k = `${s.at}.${s.strike}`;
          if (Math.floor(t / 100 + n) % every === 0) await say(n, { t: "hit", b: s.at, p: 5.5, h: 0 });
          if (done[n] !== k && t > rules.soon() - 1500 + n * 100) { done[n] = k; await say(n, { t: "safe", b: s.at, n: s.strike, c: false }); }
        }
        if (game === "tug" && s.phase === "pull") {
          const k = `${s.pull}.${s.heave}`;
          if (done[n] !== k && t > rules.beat(s.heave) - 1500 + n * 100) { done[n] = k; await say(n, { t: "heave", p: s.pull, h: s.heave, g: (n * 7 + s.count * 3) % 5 ? 1 + ((n + s.count) % 2) : 0, k: 6, w: 500, ms: 1200 }); }
        }
      }
    }
    const seconds = Math.round((t - t0) / 1000), whole = Math.max(1, ROUND_MS / 1000 / seconds);
    const requests = Math.ceil(msgs / 20) + people + alarms;
    /* `most`: had it gone on for as long as one count allows. */
    return { seconds, over: s.over, msgs, alarms, requests, rows: c.rows, most: { requests: Math.ceil(requests * whole), rows: Math.ceil(c.rows * whole) } };
  });
  expect(cost.over, JSON.stringify(cost)).not.toBe("");
  expect(cost.most.requests, JSON.stringify(cost)).toBeLessThanOrEqual(MOST[game].requests);
  expect(cost.most.rows, JSON.stringify(cost)).toBeLessThanOrEqual(MOST[game].rows);
  expect(cost.msgs, JSON.stringify(cost)).toBeLessThan(ROUND_MESSAGES);
  costs.push(`${game} ${pace}: ${JSON.stringify(cost)}`);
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
    const most = caps.rooms * ROOM[k] + caps.rounds * Math.max(MOST.raid[k], MOST.tug[k]);
    expect(most, `${k}; ${costs.join("; ")}`).toBeLessThanOrEqual(DAY[k] / 2);
  }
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
