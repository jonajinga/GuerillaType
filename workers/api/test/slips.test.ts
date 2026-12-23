import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { RANKED_LINES_FROM, RANKED_LINES_ONLY, periodOf, rankedText } from "../../../src/assets/js/engine/ranked.js";
import { MARK_RULE, encodeLog, toBase64Url, withoutRule } from "../../../src/assets/js/share/codec.js";
import { verifyRun } from "../../../src/assets/js/engine/verify.js";
import { buildJudge } from "../src/judge.js";
import { issueTicket } from "../src/lb/ticket.js";
import { fingerprint } from "../src/lb/fairness.js";
import { checkedRun } from "../src/social/replay.js";
import { HttpError } from "../src/http.js";
import { call, claimFor, clearAll, honestSubmission, pack, signIn, ticketFor, type Entry } from "./social-helpers.js";

/* A run that lined up at each space says so first in its log
   (plans/slips.md, section 4; share/codec.js, MARK_RULE). The service reads
   the mark, and never counts it. */

beforeEach(clearAll);
const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const mark = (log: Entry[]): Entry[] => [[MARK_RULE, 0], ...log];

describe("the mark of a run that lined up", () => {
  it("is no part of a log's fingerprint, so an old log cannot count twice with a mark in front", async () => {
    const { u } = await signIn();
    const s = await honestSubmission(u.id, "daily");
    const a = await fingerprint(s.log), b = await fingerprint(mark(s.log));
    expect(b).toEqual(a);
    expect(withoutRule(mark(s.log))).toEqual(s.log);
  });

  it("is refused on a ticket that named no rule, and nothing goes on the board", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "daily");
    const res = await (await submit(h, { ...s.body, log: pack(mark(s.log)) })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("rule");
  });

  it("leaves a run without it as it was: a page open from before is accepted", async () => {
    const { u, h } = await signIn();
    const s = await honestSubmission(u.id, "daily");
    expect((await (await submit(h, s.body)).json<any>()).accepted).toBe(true);
    const t = await ticketFor(u.id, "daily");
    const again = await (await submit(h, { ticket: t.ticket, log: pack(s.log), claimed: claimFor(s.log, "daily", t.seed) })).json<any>();
    expect(again.reason).toBe("copied");
  });

  it("is refused in a race or a duel, which stops at a mistake and never lines up", () => {
    let g = 0;
    const log: Entry[] = Array.from(rankedText("words-10", 5)).map((c, i) => { g = (g * 7 + 13) % 23; return [c, i ? 70 + g * 11 : 0]; });
    const wire = (l: Entry[]) => toBase64Url(encodeLog(l, { quantum: 1 }));
    const gone = () => new HttpError(410, "gone", "Gone.");
    expect(checkedRun("words-10", 5, wire(log), gone).acc).toBe(100);
    expect(() => checkedRun("words-10", 5, wire(mark(log)), gone)).toThrow(HttpError);
  });
});

/* S5: from 00:00 UTC on January 1, 2027 a ticket names the rule, and the
   run is typed and judged by it. */
describe("a ticket that names the rule", () => {
  const T0 = RANKED_LINES_FROM;
  /* The service as it will be that day. */
  const then = Object.create(env, { JUDGE_LINES_FROM: { value: "1", enumerable: true } }) as typeof env;
  const ticketNow = async (userId: string, board: string) => {
    const t = await issueTicket(then, userId, board, Date.now() - 120_000);
    return { ticket: t.ticket, seed: t.payload.s, response: t.response };
  };
  let g = 0;
  const gap = () => { g = (g * 7 + 13) % 23; return 70 + g * 11; };
  /* The text with one letter too many in its second word, typed on. */
  const slipped = (text: string): Entry[] => {
    const words = text.split(" ");
    words[1] = words[1] + words[1]!.slice(-1);
    return Array.from(words.join(" ")).map((c, i) => [c, i ? gap() : 0]);
  };
  const claim = (log: Entry[], board: string, seed: number, lines: boolean) => {
    const v = verifyRun({ target: rankedText(board, seed), log, board, lines });
    return { wpm: v.wpm, raw: v.raw, acc: v.acc, ms: v.ms };
  };

  it("begins at the first moment of 2027, when the day, the month, the season and the year turn over", () => {
    const j = buildJudge({});
    expect(j.linesUp(T0 - 1)).toBe(false);
    expect(j.linesUp(T0)).toBe(true);
    expect(new Date(T0).toISOString()).toBe("2027-01-01T00:00:00.000Z");
    for (const w of ["day", "month", "season", "year"]) expect(periodOf(w, T0)).not.toBe(periodOf(w, T0 - 1));
  });

  it("says so in its answer, and before then says nothing", async () => {
    const { u } = await signIn();
    expect((await ticketNow(u.id, "words-25")).response).toMatchObject({ lines: true });
    expect("lines" in (await issueTicket(env, u.id, "words-25", T0 - 1)).response).toBe(false);
    expect((await issueTicket(env, u.id, "words-25", T0)).response).toMatchObject({ lines: true });
  });

  it("takes a run that lined up, with that rule's figures on the board", async () => {
    const { u, h } = await signIn();
    const t = await ticketNow(u.id, "words-50");
    const log = mark(slipped(rankedText("words-50", t.seed)));
    const claimed = claim(log, "words-50", t.seed, true);
    expect(claimed.acc).toBeGreaterThan(99);
    const res = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.wpm).toBeCloseTo(claimed.wpm, 1);
  });

  it("still takes a page open since before, judged one place at a time", async () => {
    const { u, h } = await signIn();
    const t = await ticketNow(u.id, "words-50");
    const clean: Entry[] = Array.from(rankedText("words-50", t.seed)).map((c, i) => [c, i ? gap() : 0]);
    expect((await (await submit(h, { ticket: t.ticket, log: pack(clean), claimed: claim(clean, "words-50", t.seed, false) })).json<any>()).accepted).toBe(true);
    /* With a slip typed past, that rule gives what it always gave: the run
       ends as many keys in as the text is long. */
    const t2 = await ticketNow(u.id, "words-50");
    const log = slipped(rankedText("words-50", t2.seed)).slice(0, -1);
    const res = await (await submit(h, { ticket: t2.ticket, log: pack(log), claimed: claim(log, "words-50", t2.seed, false) })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("accuracy");
  });

  it("cannot be made to take the other rule's figures", async () => {
    const { u, h } = await signIn();
    const t = await ticketNow(u.id, "words-50");
    const log = slipped(rankedText("words-50", t.seed));
    const res = await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claim(mark(log), "words-50", t.seed, true) })).json<any>();
    expect(res.accepted).toBe(false);
  });

  it("after 30 days, takes only a run typed by it", () => {
    const j = buildJudge({});
    expect(RANKED_LINES_ONLY - T0).toBe(30 * 86_400_000);
    expect(j.linesOnly(RANKED_LINES_ONLY - 1)).toBe(false);
    expect(j.linesOnly(RANKED_LINES_ONLY)).toBe(true);
    /* The way back: with the rule off, neither asks for anything. */
    expect(buildJudge({ JUDGE_LINES_FROM: "8640000000000000", JUDGE_LINES_ONLY: "8640000000000000" }).linesOnly(RANKED_LINES_ONLY)).toBe(false);
  });

  it("and tells a page from before to reload", async () => {
    const { u, h } = await signIn();
    const at = async (ms: number) => {
      const t = await issueTicket(env, u.id, "words-50", ms);
      const log: Entry[] = Array.from(rankedText("words-50", t.payload.s)).map((c, i) => [c, i ? gap() : 0]);
      return (await (await submit(h, { ticket: t.ticket, log: pack(log), claimed: claim(log, "words-50", t.payload.s, false) })).json<any>()).reason;
    };
    expect(await at(RANKED_LINES_ONLY + 1000)).toBe("rule");
    /* The day before, the same run is read (and is only too quick here,
       since its ticket is from a day that has not come). */
    expect(await at(RANKED_LINES_ONLY - 86_400_000)).toBe("too_quick");
  });
});
