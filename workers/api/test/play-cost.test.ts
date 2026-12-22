/* What one full round costs the service (plans/games.md, section 7,
   "Cost"): a raid of four and a match of eight, every seat a person,
   played through the room's own code with the clock moved by hand. The
   ceilings are a little over what was measured on December 22, 2026, so a
   change that writes on every message fails here and not on the bill.
   Requests: a message in counts a twentieth, a socket and an alarm one
   each. Rows: every write, with each alarm set counted as one. */
import { env, runInDurableObject } from "cloudflare:test";
import { expect, it } from "vitest";

const inRoom = runInDurableObject as unknown as (stub: any, fn: (room: any) => any) => Promise<any>;
const MOST = { raid: { requests: 90, rows: 125 }, tug: { requests: 60, rows: 100 } };

for (const [game, size, people] of [["raid", 4, 4], ["tug", 4, 8]] as const) it(`a full ${game} stays within its cost`, async () => {
  const stub: any = env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName("cost-" + game));
  await stub.open({ code: "COST-" + game, game, size, maker: "u:x" });
  const cost = await inRoom(stub, async (r) => {
    let t = Date.now(), alarms = 0, rows = 0, msgs = 0;
    const run = r.run.bind(r), ws = { send() {} }, t0 = t, done: Record<string, unknown> = {};
    r.now = () => t;
    r.isHere = () => true;
    for (let n = 0; n < people; n++) run(`INSERT INTO seat (n, key, user, handle, guest, token_hash, ready, pace) VALUES (?, ?, '', 'h', 0, '', 1, 50)`, n, "k" + n);
    r.run = (...a: unknown[]) => { rows++; return run(...a); };
    r.wakeAt = async (x: number) => { if (Math.abs(x - r.alarmAt) >= 5) { rows++; r.alarmAt = x; } };
    await r.start();
    const rules = r.rules(), s = rules.s;
    const say = (n: number, m: unknown) => { msgs++; return r.on(ws, { n }, m); };
    while (r.i.state === "play" && t - t0 < 400_000) {
      t += 100;
      if (r.alarmAt && t >= r.alarmAt) { alarms++; await r.alarm(); }
      for (let n = 0; n < people && r.i.state === "play"; n++) {
        if (game === "raid" && s.phase === "fight") {
          const k = `${s.at}.${s.strike}`;
          if (Math.floor(t / 100 + n) % 9 === 0) await say(n, { t: "hit", b: s.at, p: 5.5, h: 0 });
          if (done[n] !== k && t > rules.wake() - 3500) { done[n] = k; await say(n, { t: "safe", b: s.at, n: s.strike, c: false }); }
        }
        if (game === "tug" && s.phase === "pull") {
          const k = `${s.pull}.${s.heave}`;
          if (done[n] !== k && t > rules.beat(s.heave) - 1500 + n * 100) { done[n] = k; await say(n, { t: "heave", p: s.pull, h: s.heave, g: (n * 7 + s.count * 3) % 5 ? 1 + ((n + s.count) % 2) : 0, k: 6, w: 500, ms: 1200 }); }
        }
      }
    }
    return { seconds: Math.round((t - t0) / 1000), over: s.over, msgs, alarms, requests: Math.ceil(msgs / 20) + people + alarms, rows };
  });
  expect(cost.over, JSON.stringify(cost)).not.toBe("");
  expect(cost.requests, JSON.stringify(cost)).toBeLessThanOrEqual(MOST[game].requests);
  expect(cost.rows, JSON.stringify(cost)).toBeLessThanOrEqual(MOST[game].rows);
});
