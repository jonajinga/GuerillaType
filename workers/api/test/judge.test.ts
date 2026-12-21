import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { buildJudge, judgeNumber } from "../src/judge.js";
import { issueGameTicket } from "../src/lb/games.js";
import { FLAG_WPM } from "../../../src/assets/js/engine/limits.js";
import { VERIFY_LIMITS } from "../../../src/assets/js/engine/verify.js";
import { GAME_LIMITS } from "../../../src/assets/js/games/game-check.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { API, claimFor, clearAll, pack as packLog, signIn, ticketFor, typeRun } from "./social-helpers.js";
import { seeded } from "../../../src/assets/js/games/ciphers-rules.js";

/* The numbers that set off suspicion are read from the Worker's private
   settings (src/judge.ts): unset means the code's defaults, a set value
   changes the verdict. */

beforeEach(clearAll);

/* A request to the Worker with some settings added to its env. */
async function post(path: string, headers: Record<string, string>, body: unknown, settings: Record<string, string> = {}) {
  const ctx = createExecutionContext();
  const res = await worker.fetch(
    new Request(API + path, { method: "POST", headers: { ...headers, "Content-Type": "application/json" }, body: JSON.stringify(body) }),
    { ...env, ...settings } as any, ctx,
  );
  await waitOnExecutionContext(ctx);
  return res.json<any>();
}

describe("reading the settings", () => {
  it("gives the code's defaults when nothing is set", () => {
    const j = buildJudge({});
    expect(j.flagWpm).toBe(FLAG_WPM);
    expect(j.verify.maxWpm).toBe(FLAG_WPM);
    expect(j.verify.medianMs).toBe(VERIFY_LIMITS.medianMs);
    expect(j.game.wallSlackMs).toBe(GAME_LIMITS.wallSlackMs);
  });

  it("falls back for a missing, empty, non-numeric or out of range value", () => {
    for (const raw of [undefined, "", "  ", "fast", "NaN", "Infinity", "-5", "0", "100000", null, 285]) {
      expect(judgeNumber(raw, "JUDGE_FLAG_WPM"), String(raw)).toBe(FLAG_WPM);
    }
    expect(judgeNumber("1.5", "JUDGE_SHAPE_RATIO")).toBe(VERIFY_LIMITS.shapeRatio);
  });

  it("takes a valid number", () => {
    expect(judgeNumber("200", "JUDGE_FLAG_WPM")).toBe(200);
    expect(buildJudge({ JUDGE_FLAG_WPM: "200" }).game.flagWpm).toBe(200);
    expect(judgeNumber("0.8", "JUDGE_SHAPE_RATIO")).toBe(0.8);
  });
});

describe("a ranked run", () => {
  const cycle = (...g: number[]) => { let i = 0; return () => g[i++ % g.length]!; };
  const run = async (settings: Record<string, string>) => {
    const { u, h } = await signIn();
    const t = await ticketFor(u.id, "words-50");
    const log = typeRun(rankedText("words-50", t.seed), "words-50", { errRate: 0, gap: cycle(27, 37, 49, 59) });
    return post("/lb/submit", h, { ticket: t.ticket, log: packLog(log), claimed: claimFor(log, "words-50", t.seed) }, settings);
  };

  it("with nothing set, is judged as the code's defaults say", async () => {
    const out = await run({});
    expect(out.accepted).toBe(true);
    expect(out.computed.wpm).toBeGreaterThan(250);
    expect(out.computed.wpm).toBeLessThanOrEqual(FLAG_WPM);
  });

  it("with a bad value set, is judged as the defaults say", async () => {
    expect((await run({ JUDGE_FLAG_WPM: "much" })).accepted).toBe(true);
  });

  it("with a lower JUDGE_FLAG_WPM, is refused for speed", async () => {
    const out = await run({ JUDGE_FLAG_WPM: "200" });
    expect(out.accepted).toBe(false);
    expect(out.reason).toBe("speed");
  });
});

describe("a game round", () => {
  const hand = (seed: number) => { const r = seeded(seed); return () => 90 + Math.floor(r() * 140); };
  /* 240 right keys over about 38 seconds, a hand's gaps. */
  const log = () => {
    const gap = hand(240);
    const events: [number, string, string][] = [];
    let t = 400;
    for (let i = 0; i < 240; i++) { t += gap(); events.push([t, "abcdefghij"[i % 10]!, "r"]); }
    return events;
  };
  const play = async (settings: Record<string, string>) => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "catch-sprint", Date.now() - 5 * 60_000);
    return post("/lb/games/submit", h, { ticket: tk.ticket, board: "catch-sprint", log: pack(log() as any), claimed: { score: 240 * 25, ms: 59_000, count: 40 } }, settings);
  };
  const pack = (events: [number, string, string][]) => {
    let last = 0;
    const t: number[] = [];
    for (const [at] of events) { t.push(at - last); last = at; }
    return { t, k: events.map((e) => e[1]).join(""), r: events.map((e) => e[2]).join("") };
  };

  it("with nothing set, is judged as the code's defaults say", async () => {
    const out = await play({});
    expect(out.accepted).toBe(true);
  });

  it("with a lower JUDGE_FLAG_WPM, is refused for speed", async () => {
    const out = await play({ JUDGE_FLAG_WPM: "40" });
    expect(out.accepted).toBe(false);
    expect(out.flags).toContain("too_fast");
  });
});
