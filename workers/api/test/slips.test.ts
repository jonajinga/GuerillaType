import { beforeEach, describe, expect, it } from "vitest";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { MARK_RULE, encodeLog, toBase64Url, withoutRule } from "../../../src/assets/js/share/codec.js";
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
