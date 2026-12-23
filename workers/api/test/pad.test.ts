/* A phone as a pad for the computer beside it (src/pad/).
   - An unknown route while PAD_ON is not "1"; signed in, from the site alone.
   - The two sides of one account hear each other, and nobody else's.
   - A newer socket takes the older one's place; what is too much ends it.
   - What it costs in a day, with every opening at its dearest. */
import { createExecutionContext, env, runInDurableObject, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { ORIGIN, API, clearAll, signIn } from "./social-helpers.js";
import { BYTES, MESSAGES, MINUTES } from "../src/pad/room.js";
import { DEFAULT_PAD_DAILY, OPENINGS_EACH, padDaily } from "../src/pad/routes.js";
import { playCaps } from "../src/play/limits.js";

type Who = Awaited<ReturnType<typeof signIn>>;
async function join(w: Who | null, as = "desk", more: Record<string, unknown> = {}, head: Record<string, string> = {}) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(`${API}/me/pad?as=${as}`, { headers: { Upgrade: "websocket", Origin: ORIGIN, ...(w ? w.h : {}), ...head } }), { ...env, ...more } as any, ctx);
  await waitOnExecutionContext(ctx);
  const ws = res.webSocket, seen: any[] = [], s = { status: res.status, ws: ws!, seen, closed: 0, async say(m: unknown) { ws!.send(typeof m === "string" ? m : JSON.stringify(m)); await tick(); } };
  if (ws) { ws.accept(); ws.addEventListener("message", (e) => seen.push(JSON.parse(String(e.data)))); ws.addEventListener("close", (e) => { s.closed = e.code; }); await soon(() => seen.length); }
  return s;
}
const tick = () => new Promise((r) => setTimeout(r, 25));
/* Wait for a thing to come, however busy the machine is, for two seconds at most. */
const soon = async (f: () => unknown) => { for (let i = 0; i < 80 && !f(); i++) await tick(); };
beforeEach(clearAll);

describe("the way in", () => {
  it("is shut unless PAD_ON is 1, and to anyone not signed in, or from elsewhere", async () => {
    const a = await signIn();
    for (const v of ["0", undefined]) expect((await join(a, "desk", { PAD_ON: v })).status).toBe(404);
    expect((await join(null)).status).toBe(401);
    expect((await join(a, "desk", {}, { Origin: "https://elsewhere.example" })).status).toBe(403);
    expect((await join(a, "both")).status).toBe(400);
  });
  it("counts each account's openings and the site's", async () => {
    const [a, b] = [await signIn(), await signIn()], two = { PAD_DAILY: "2" };
    expect((await join(a, "desk", two)).status).toBe(101); expect((await join(a, "phone", two)).status).toBe(101);
    expect((await join(b, "desk", two)).status).toBe(429);
    expect(padDaily({} as any)).toBe(DEFAULT_PAD_DAILY);
  });
});

describe("the room", () => {
  it("lets a person's two devices hear each other, and nobody else", async () => {
    const [a, b] = [await signIn(), await signIn()];
    const desk = await join(a), other = await join(b, "phone"); expect(desk.seen).toEqual([{ t: "room", there: false }]);
    const phone = await join(a, "phone"); await soon(() => desk.seen.length > 1); expect(phone.seen[0]).toEqual({ t: "room", there: true }); expect(desk.seen[1]).toEqual({ t: "room", there: true });
    await phone.say({ t: "do", job: "fresh" }); await desk.say({ t: "now", volume: 0.4 });
    await soon(() => desk.seen.at(-1).t === "do" && phone.seen.at(-1).t === "now");
    expect(desk.seen.at(-1)).toEqual({ t: "do", job: "fresh" }); expect(phone.seen.at(-1)).toEqual({ t: "now", volume: 0.4 }); expect(other.seen).toHaveLength(1);
    phone.ws.close(1000); await soon(() => desk.seen.at(-1).t === "room"); expect(desk.seen.at(-1)).toEqual({ t: "room", there: false });
  });
  it("gives a side to the newest, and the other side hears no parting", async () => {
    const a = await signIn(), desk = await join(a), one = await join(a, "phone"), two = await join(a, "phone"); await soon(() => one.closed);
    expect(one.closed).toBe(4409); await two.say({ t: "do", job: "mute" }); await soon(() => desk.seen.at(-1).t === "do"); expect(desk.seen.at(-1)).toEqual({ t: "do", job: "mute" });
    expect(desk.seen.filter((m) => m.t === "room" && !m.there)).toHaveLength(1);
  });
  it("ends on what it does not know, on too much, and after its time", async () => {
    const a = await signIn(), desk = await join(a);
    for (const m of ["not json", { t: "sql" }, { t: "do", job: "x".repeat(BYTES) }]) { const p = await join(a, "phone"), n = desk.seen.length; await p.say(m); await soon(() => p.closed); expect(p.closed).toBe(4400); expect(desk.seen.slice(n).filter((x) => x.t !== "room")).toHaveLength(0); }
    for (const late of [{ n: MESSAGES }, { at: Date.now() - MINUTES * 60_000 - 1000 }]) {
      const p = await join(a, "phone");
      await (runInDurableObject as any)(env.PAD_ROOM!.get(env.PAD_ROOM!.idFromName(a.u.id)), (_: unknown, st: DurableObjectState) => { for (const w of st.getWebSockets("phone")) w.serializeAttachment({ ...(w.deserializeAttachment() as object), ...late }); });
      await p.say({ t: "do", job: "mute" }); await soon(() => p.closed); expect(p.closed).toBe(4408);
    }
  });
  it("writes nothing, sets no alarm, and stays small beside the games", async () => {
    const a = await signIn(), desk = await join(a), phone = await join(a, "phone"); for (let i = 0; i < 40; i++) await phone.say({ t: "turn", what: "volume", v: i / 40 });
    await soon(() => desk.seen.length > 40);
    expect(desk.seen.length).toBeGreaterThan(40);
    const kept = await (runInDurableObject as any)(env.PAD_ROOM!.get(env.PAD_ROOM!.idFromName(a.u.id)), async (_: unknown, st: DurableObjectState) => ({ alarm: await st.storage.getAlarm(), keys: (await st.storage.list()).size, tables: st.storage.sql.exec("SELECT COUNT(*) AS n FROM sqlite_master WHERE name NOT LIKE '\\_cf%' ESCAPE '\\' AND name NOT LIKE 'sqlite%'").one().n }));
    expect(kept).toEqual({ alarm: null, keys: 0, tables: 0 });
    /* An opening costs a request, four rows of D1 (two counts, each a write and its index), and a twentieth of a request for each message in. */
    const most = { requests: DEFAULT_PAD_DAILY * (1 + MESSAGES / 20), rows: DEFAULT_PAD_DAILY * 4 }, caps = playCaps(env as any), games = { requests: caps.rooms * 40 + caps.rounds * 115, rows: caps.rooms * 60 + caps.rounds * 100 };
    expect(games.requests + most.requests).toBeLessThanOrEqual(50_000); expect(OPENINGS_EACH).toBeLessThan(DEFAULT_PAD_DAILY);
    expect(games.rows + most.rows).toBeLessThanOrEqual(50_000);
    console.log("pad, a day at its dearest:", JSON.stringify(most), "with the games:", games.requests + most.requests, games.rows + most.rows);
  });
});
