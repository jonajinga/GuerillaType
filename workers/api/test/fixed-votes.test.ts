/* Votes with fixed answers (release 71; plans/boards.md, "Release 71").
   Each rule of src/votes/routes.ts has a test here: fixed answers only;
   one vote per account, from an account a day old, while the vote is
   open; a mark and a count with nothing joining them; a result after you
   vote or once the vote closes, however few voted; the marks go once the
   vote closes, the counts stay. */
import { createExecutionContext, env, waitOnExecutionContext } from "cloudflare:test";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { sweepVoteMarks, useVotes } from "../src/votes/routes.js";
import { VOTES } from "../../../src/assets/js/votes/list.js";
import { problems } from "../../../src/assets/js/votes/rules.js";
import { clearAll, signIn, ORIGIN, API } from "./social-helpers.js";

const DAY = 86_400_000;
let ipSeq = 0;
const ip = () => `198.51.${(ipSeq >> 8) & 255}.${ipSeq++ & 255}`;

async function call(method: string, path: string, opts: { h?: Record<string, string>; body?: unknown } = {}) {
  const headers: Record<string, string> = { Origin: ORIGIN, "CF-Connecting-IP": ip(), ...(opts.h || {}) };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const ctx = createExecutionContext();
  const res = await worker.fetch(new Request(API + path, { method, headers, body: opts.body === undefined ? undefined : JSON.stringify(opts.body) }), env as any, ctx);
  await waitOnExecutionContext(ctx);
  return { status: res.status, headers: res.headers, body: (await res.json().catch(() => null)) as any };
}

const day = (offset: number) => new Date(Date.now() + offset * DAY).toISOString().slice(0, 10);
const ANSWERS = [{ id: "qwerty", label: "QWERTY" }, { id: "dvorak", label: "Dvorak" }, { id: "colemak", label: "Colemak" }];
/* An open vote (from yesterday to tomorrow), unless `closed`, when it
   ran from ten days ago to two days ago and nothing has opened since. */
const setVote = (closed = false) => {
  const v = closed
    ? { id: "old-vote", question: "Which layout?", answers: ANSWERS, opens: day(-10), closes: day(-2) }
    : { id: "now-vote", question: "Which layout?", answers: ANSWERS, opens: day(-1), closes: day(1) };
  useVotes([v]);
  return v;
};
const vote = (h: Record<string, string>, answer: unknown, id = "now-vote") => call("POST", `/votes/${id}`, { h, body: { answer } });

beforeEach(async () => {
  await env.DB.batch([env.DB.prepare("DELETE FROM vote_marks"), env.DB.prepare("DELETE FROM vote_tallies")]);
  await clearAll();
});
afterEach(() => useVotes());

describe("the owner's list", () => {
  it("passes its own rules", () => {
    expect(problems(VOTES)).toEqual([]);
  });
  it("with no vote opened yet, there is none to show", async () => {
    useVotes([{ id: "later", question: "Which layout?", answers: ANSWERS, opens: day(3), closes: day(9) }]);
    const r = await call("GET", "/votes");
    expect(r.status).toBe(200);
    expect(r.body).toEqual({ vote: null, open: false, result: null });
  });
});

describe("a vote", () => {
  it("shows the question and the fixed answers to anyone, with no result while open", async () => {
    setVote();
    const r = await call("GET", "/votes");
    expect(r.status).toBe(200);
    expect(r.body.open).toBe(true);
    expect(r.body.vote.question).toBe("Which layout?");
    expect(r.body.vote.answers.map((a: any) => a.id)).toEqual(["qwerty", "dvorak", "colemak"]);
    expect(r.body.result).toBeNull();
    expect(r.headers.get("Cache-Control")).toContain("public");
  });

  it("takes fixed answers only", async () => {
    setVote();
    const a = await signIn();
    for (const bad of ["azerty", "", 3, null, "QWERTY"]) {
      const r = await vote(a.h, bad);
      expect(r.status).toBe(400);
      expect(r.body.error).toBe("bad_answer");
    }
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM vote_tallies").first<{ n: number }>())!.n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM vote_marks").first<{ n: number }>())!.n).toBe(0);
  });

  it("counts one vote per account, which cannot be changed", async () => {
    setVote();
    const a = await signIn();
    const first = await vote(a.h, "qwerty");
    expect(first.status).toBe(200);
    expect(first.body.voted).toBe(true);
    const again = await vote(a.h, "dvorak");
    expect(again.status).toBe(409);
    expect(again.body.error).toBe("already_voted");
    const same = await vote(a.h, "qwerty");
    expect(same.status).toBe(409);
    const rows = (await env.DB.prepare("SELECT answer, n FROM vote_tallies ORDER BY answer").all<{ answer: string; n: number }>()).results;
    expect(rows).toEqual([{ answer: "qwerty", n: 1 }]);
  });

  it("needs an account at least a day old, and signed in", async () => {
    setVote();
    const young = await signIn(3_600_000);
    const r = await vote(young.h, "qwerty");
    expect(r.status).toBe(403);
    expect(r.body.error).toBe("account_too_new");
    const me = await call("GET", "/votes/me", { h: young.h });
    expect(me.body.canVote).toBe(false);
    expect((await vote({}, "qwerty")).status).toBe(401);
    expect((await call("GET", "/votes/me")).status).toBe(401);
  });

  it("refuses a vote that is not the open one, or has closed", async () => {
    setVote();
    const a = await signIn();
    expect((await vote(a.h, "qwerty", "another-vote")).status).toBe(404);
    setVote(true);
    const r = await vote(a.h, "qwerty", "old-vote");
    expect(r.status).toBe(409);
    expect(r.body.error).toBe("vote_closed");
  });

  it("keeps a mark and a count with nothing joining them", async () => {
    setVote();
    const a = await signIn();
    await vote(a.h, "colemak");
    const cols = async (t: string) => ((await env.DB.prepare(`PRAGMA table_info(${t})`).all<{ name: string }>()).results ?? []).map((c) => c.name).sort();
    expect(await cols("vote_marks")).toEqual(["user_id", "vote_id"]);
    expect(await cols("vote_tallies")).toEqual(["answer", "n", "vote_id"]);
    const mark = await env.DB.prepare("SELECT * FROM vote_marks").first<Record<string, unknown>>();
    expect(Object.values(mark!)).not.toContain("colemak");
    /* The answer names no choice of this account's: only whether it
       voted, and the result, which from one vote is that vote's count
       (the owner, 22 November 2026: every result at its true size). */
    const me = await call("GET", "/votes/me", { h: a.h });
    expect(Object.keys(me.body).sort()).toEqual(["canVote", "open", "result", "vote", "voted"]);
    expect(me.body.result).toEqual({ total: 1, answers: [{ id: "qwerty", pct: 0 }, { id: "dvorak", pct: 0 }, { id: "colemak", pct: 100 }] });
  });
});

describe("the result", () => {
  it("shows the true result from one vote, and from two, to a voter and once closed", async () => {
    setVote();
    const a = await signIn(), b = await signIn();
    expect((await vote(a.h, "qwerty")).status).toBe(200);
    const one = await call("GET", "/votes/me", { h: a.h });
    expect(one.body.voted).toBe(true);
    expect(one.body.result).toEqual({ total: 1, answers: [{ id: "qwerty", pct: 100 }, { id: "dvorak", pct: 0 }, { id: "colemak", pct: 0 }] });
    expect((await vote(b.h, "dvorak")).status).toBe(200);
    const two = await call("GET", "/votes/me", { h: b.h });
    expect(two.body.result).toEqual({ total: 2, answers: [{ id: "qwerty", pct: 50 }, { id: "dvorak", pct: 50 }, { id: "colemak", pct: 0 }] });
    setVote(true);
    await env.DB.prepare("UPDATE vote_tallies SET vote_id = 'old-vote'").run();
    expect((await call("GET", "/votes")).body.result).toEqual(two.body.result);
  });

  it("shows no result when nobody voted", async () => {
    setVote(true);
    expect((await call("GET", "/votes")).body.result).toBeNull();
  });

  it("shows percentages after you vote, and not before", async () => {
    setVote();
    const people = [];
    for (let i = 0; i < 10; i++) people.push(await signIn());
    const answers = ["qwerty", "qwerty", "qwerty", "qwerty", "qwerty", "qwerty", "dvorak", "dvorak", "colemak", "colemak"];
    for (let i = 0; i < 9; i++) await vote(people[i]!.h, answers[i]);
    const last = await vote(people[9]!.h, answers[9]);
    expect(last.body.result).toEqual({ total: 10, answers: [{ id: "qwerty", pct: 60 }, { id: "dvorak", pct: 20 }, { id: "colemak", pct: 20 }] });
    const other = await signIn();
    const notYet = await call("GET", "/votes/me", { h: other.h });
    expect(notYet.body.voted).toBe(false);
    expect(notYet.body.result).toBeNull();
    expect((await call("GET", "/votes")).body.result).toBeNull();
  });

  it("shows to everyone once the vote has closed", async () => {
    await env.DB.batch(["qwerty", "dvorak", "colemak"].map((a, i) =>
      env.DB.prepare("INSERT INTO vote_tallies (vote_id, answer, n) VALUES ('old-vote', ?, ?)").bind(a, [5, 4, 3][i]!)));
    setVote(true);
    const r = await call("GET", "/votes");
    expect(r.body.open).toBe(false);
    expect(r.body.result).toEqual({ total: 12, answers: [{ id: "qwerty", pct: 42 }, { id: "dvorak", pct: 33 }, { id: "colemak", pct: 25 }] });
  });
});

describe("the sweep", () => {
  it("deletes the marks once a vote closes, and keeps the counts", async () => {
    setVote();
    const a = await signIn();
    await vote(a.h, "qwerty");
    expect(await sweepVoteMarks(env as any)).toBe(0);
    expect(await sweepVoteMarks(env as any, Date.now() + 3 * DAY)).toBe(1);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM vote_marks").first<{ n: number }>())!.n).toBe(0);
    expect((await env.DB.prepare("SELECT n FROM vote_tallies WHERE answer = 'qwerty'").first<{ n: number }>())!.n).toBe(1);
  });
});
