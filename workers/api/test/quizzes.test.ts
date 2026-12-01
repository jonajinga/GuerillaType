import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, signIn } from "./social-helpers.js";
import { issueGameTicket } from "../src/lb/games.js";
import { seeded } from "../../../src/assets/js/games/ciphers-rules.js";
import { firstLetter, lastLetter, replayChain, wordSet } from "../../../src/assets/js/puzzles/chain.js";
import CHAIN_WORDS from "../../../src/data/quiz/chain-words.json";
import LADDERS from "../../../src/data/quiz/ladders.json";
import { LADDER_TOP, laddersOf, ladderOfDay, oneApart, replayLadder } from "../../../src/assets/js/puzzles/ladder.js";

/* Word chain's board (release quizzes; plans/boards.md, "Quiz modes";
   src/lb/games.ts, board "chain"): the first letter drawn from the
   ticket's seed, the keys typed again into words against the same
   dictionary, the Worker's own count on the board, and a gap of more
   than a minute refused. */

beforeEach(clearAll);

const WORDS = wordSet(CHAIN_WORDS);
const LIST = [...WORDS];
type Ev = [number, string, string];

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/games/submit", h, body);
function pack(events: Ev[]) {
  let last = 0;
  const t: number[] = [];
  for (const [at] of events) { t.push(at - last); last = at; }
  return { t, k: events.map((e) => e[1]).join(""), r: events.map((e) => e[2]).join("") };
}

/* A chain as a person types it: `n` words from the seed's letter, each
   a word of the dictionary not used before, its keys at a hand's uneven
   gaps, a pause between words. `pause` is the gap before the last word. */
function playChain(seed: number, n: number, { pause = 1800, extra = "" }: { pause?: number; extra?: string } = {}) {
  const rand = seeded(seed + 7);
  const used = new Set<string>();
  const words: string[] = [];
  let letter = firstLetter(seed);
  for (let i = 0; i < n; i++) {
    const w = LIST.find((x) => x[0] === letter && !used.has(x) && x.length >= 4 && x.length <= 8 && !x.includes("-") && "aeinorst".includes(lastLetter(x) || "?"))!;
    used.add(w);
    words.push(w);
    letter = lastLetter(w);
  }
  if (extra) words.push(extra);
  const events: Ev[] = [];
  let t = 900;
  words.forEach((w, i) => {
    if (i) t += i === words.length - 1 ? pause : 1200 + Math.floor(rand() * 900);
    for (const ch of w) { t += 110 + Math.floor(rand() * 160); events.push([t, ch, "r"]); }
    t += 200 + Math.floor(rand() * 100);
    events.push([t, "\n", "-"]);
  });
  return { words, events, ms: t };
}

describe("Word chain's board", () => {
  it("accepts a fair chain, with the Worker's own count, on this week's board and all time's", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "chain", Date.now() - 10 * 60_000);
    const run = playChain(tk.seed, 6);
    expect(replayChain({ seed: tk.seed, events: run.events.map(([a, k]) => [a, k]), words: WORDS }).count).toBe(6);
    const res = await (await submit(h, { ticket: tk.ticket, board: "chain", log: pack(run.events), claimed: { score: 6, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(6);
    expect(res.windows.map((w: any) => w.window)).toEqual(["week", "all"]);
    const b = await (await call("GET", "/lb/games/chain", h)).json<any>();
    expect(b.entries[0].score).toBe(6);
    const hub = await (await call("GET", "/lb/games/hub", h)).json<any>();
    expect(hub.boards.find((x: any) => x.board === "chain").me.rank).toBe(1);
  });

  it("counts only the words that count: a word not in the dictionary is not added", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "chain", Date.now() - 10 * 60_000);
    const fair = playChain(tk.seed, 4);
    const letter = lastLetter(fair.words[3]!);
    const run = playChain(tk.seed, 4, { extra: `${letter}zzqx` });
    const rep = replayChain({ seed: tk.seed, events: run.events.map(([a, k]) => [a, k]), words: WORDS });
    expect(rep.count).toBe(4);
    expect(rep.refused).toBe(1);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(run.events), claimed: { score: 5, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("mismatch");
    expect(res.computed.score).toBe(4);
  });

  it("refuses keys typed from another seed's letter", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "chain", Date.now() - 10 * 60_000);
    /* The ticket's seed is drawn at random, so which letter it needs
       differs on every run. The replay does not move on from a refused
       word: a later word of the other chain that starts with the
       ticket's letter would count. This test used to fail on those
       draws. Take another seed's chain none of whose words starts with it. */
    const need = firstLetter(tk.seed);
    let other = (tk.seed + 1) >>> 0;
    let run = playChain(other, 5);
    while (firstLetter(other) === need || run.words.some((w) => w[0] === need)) {
      other = (other + 1) >>> 0;
      run = playChain(other, 5);
    }
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(run.events), claimed: { score: 5, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.computed.score).toBe(0);
  });

  it("refuses a chain with more than a minute between two keys, since a minute with no key ends it", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "chain", Date.now() - 10 * 60_000);
    const run = playChain(tk.seed, 5, { pause: 65_000 });
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(run.events), claimed: { score: 5, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.flags).toContain("overtime");
  });

  it("does not post a word twice, and holds a short chain to ten right keys", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "chain", Date.now() - 10 * 60_000);
    const run = playChain(tk.seed, 1);
    const w = run.words[0]!;
    /* The same word again, if it ends with its own first letter, or a
       word of another letter: either way it does not count. */
    const t = run.events[run.events.length - 1]![0];
    const again: Ev[] = [...run.events, ...[...w].map((ch, i) => [t + 1500 + i * 140, ch, "x"] as Ev), [t + 1500 + w.length * 140 + 200, "\n", "-"]];
    const rep = replayChain({ seed: tk.seed, events: again.map(([a, k]) => [a, k]), words: WORDS });
    expect(rep.count).toBe(1);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(again), claimed: { score: 1, ms: again[again.length - 1]![0] } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.flags).toContain("short");
  });
});

/* Word ladder's board (release 263; puzzles/ladder.js, board "ladder"):
   the day's ladder drawn again from the ticket's day, the keys typed
   again into steps against the same words, the score LADDER_TOP less the
   steps over the shortest, once a day an account, and Ciphers' Daily
   never spent by it. */
const LADDER_LIST = laddersOf(LADDERS);

/* A ladder as a person types it: each word of `words`, its keys at a
   hand's uneven gaps, Enter after each. */
function playLadder(words: string[], seed = 5) {
  const rand = seeded(seed);
  const events: Ev[] = [];
  let t = 900;
  for (const w of words) {
    t += 1100 + Math.floor(rand() * 800);
    for (const ch of w) { t += 120 + Math.floor(rand() * 150); events.push([t, ch, "r"]); }
    t += 220;
    events.push([t, "\n", "-"]);
  }
  return { events, ms: t };
}

describe("Word ladder's board", () => {
  it("accepts the day's ladder climbed in the fewest steps, scored by the Worker, on today's board", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ladder", Date.now() - 10 * 60_000);
    const L = ladderOfDay(LADDER_LIST, tk.day)!;
    expect(L.shortest).toBeGreaterThanOrEqual(3);
    const run = playLadder(L.path.slice(1));
    const res = await (await submit(h, { ticket: tk.ticket, board: "ladder", log: pack(run.events), claimed: { score: LADDER_TOP, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.score).toBe(LADDER_TOP);
    expect(res.windows.map((w: any) => w.window)).toEqual(["day", "all"]);
    const b = await (await call("GET", "/lb/games/ladder", h)).json<any>();
    expect(b.entries[0].score).toBe(LADDER_TOP);
  });

  it("counts a step over the shortest, and refuses a claim of fewer", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ladder", Date.now() - 10 * 60_000);
    const L = ladderOfDay(LADDER_LIST, tk.day)!;
    /* Out to a word one letter from the start and back, then the ladder: two steps more. */
    const aside = [...WORDS].find((w) => w.length === L.from.length && w !== L.path[1] && oneApart(w, L.from))!;
    const run = playLadder([aside, L.from, ...L.path.slice(1)]);
    expect(replayLadder({ ladder: L, events: run.events.map(([a, k]) => [a, k]), words: WORDS }).steps).toBe(L.shortest + 2);
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(run.events), claimed: { score: LADDER_TOP, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("mismatch");
    expect(res.computed.score).toBe(LADDER_TOP - 2);
  });

  it("refuses a ladder not climbed to its end", async () => {
    const { u, h } = await signIn();
    const tk = await issueGameTicket(env, u.id, "ladder", Date.now() - 10 * 60_000);
    const L = ladderOfDay(LADDER_LIST, tk.day)!;
    const run = playLadder(L.path.slice(1, -1));
    const res = await (await submit(h, { ticket: tk.ticket, log: pack(run.events), claimed: { score: LADDER_TOP, ms: run.ms } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.flags).toContain("not_solved");
  });

  it("gives one ticket a day an account, and leaves Ciphers' Daily its own", async () => {
    const { u } = await signIn();
    await issueGameTicket(env, u.id, "ladder", Date.now());
    await expect(issueGameTicket(env, u.id, "ladder", Date.now())).rejects.toMatchObject({ code: "played_today" });
    const c = await issueGameTicket(env, u.id, "ciphers-daily", Date.now());
    expect(typeof c.ticket).toBe("string");
  });
});
