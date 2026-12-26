import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { isQuoteBoard } from "../../../src/assets/js/engine/ranked.js";
import { call, clearAll, honestSubmission, signIn } from "./social-helpers.js";
import { OPEN_LIMIT, TEXTS } from "../src/comp/competitions.js";

beforeEach(clearAll);

const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/submit", h, body);
const make = async (h: Record<string, string>) => (await call("POST", "/comp", h, {})).json<any>();
const page = async (code: string, h?: Record<string, string>) => (await call("GET", `/codes/${code}`, h ?? {})).json<any>();

/* A run in a competition: the ticket is asked for with the code, then
   an honest run of that text is sent on a ticket of the same shape. */
async function run(who: { u: { id: string }; h: Record<string, string> }, code: string, board: string, seed?: number) {
  const { issueTicket } = await import("../src/lb/ticket.js");
  const { typeRun, pack, claimFor } = await import("./social-helpers.js");
  const { rankedText } = await import("../../../src/assets/js/engine/ranked.js");
  const t = await issueTicket(env, who.u.id, board, Date.now() - 600_000 + 5_000, code);
  const log = typeRun(rankedText(board, t.payload.s), board, { seed });
  return (await submit(who.h, { ticket: t.ticket, log: pack(log), claimed: claimFor(log, board, t.payload.s) })).json<any>();
}

describe("a competition", () => {
  it("is made in one press, with five texts, a day, a name nobody typed, and its maker in it", async () => {
    const a = await signIn();
    const made = await make(a.h);
    expect(made.code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    expect(made.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect(made.texts).toHaveLength(TEXTS);
    expect(new Set(made.texts).size).toBe(TEXTS);
    for (const id of made.texts) expect(isQuoteBoard(id)).toBe(true);
    expect(Math.round((Date.parse(made.endsAt) - Date.now()) / 3_600_000)).toBe(24);
    const kind = await env.DB.prepare("SELECT kind, maker_id FROM play_codes WHERE code = ?").bind(made.code).first<any>();
    expect(kind).toEqual({ kind: "competition", maker_id: a.u.id });

    const seen = await page(made.code, a.h);
    expect(seen.kind).toBe("competition");
    expect(seen.name).toBe(made.name);
    expect(seen.maker).toBe(a.u.handle);
    expect(seen.mine).toBe(true);
    expect(seen.open).toBe(true);
    expect(seen.texts).toEqual(made.texts);
    /* The maker is in it, with no score and so no place. */
    expect(seen.rows).toEqual([expect.objectContaining({ handle: a.u.handle, points: 0, typed: 0, place: 0, you: true })]);
    expect(seen.me).toEqual({ points: 0, typed: 0, best: {} });

    /* Anyone with the link reads it, signed in or not. */
    const out = await page(made.code);
    expect(out.name).toBe(made.name);
    expect(out.me).toBeNull();
    expect(out.mine).toBe(false);
  });

  it("needs an account and a trusted origin, and holds a person to three open", async () => {
    expect((await call("POST", "/comp", { Origin: "https://guerillatype.com" }, {})).status).toBe(401);
    const a = await signIn();
    expect((await call("POST", "/comp", { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" }, {})).status).toBe(403);
    for (let i = 0; i < OPEN_LIMIT; i++) expect((await call("POST", "/comp", a.h, {})).status).toBe(200);
    const more = await call("POST", "/comp", a.h, {});
    expect(more.status).toBe(409);
    expect((await more.json<any>()).error).toBe("too_many");
    /* One that has ended makes room. */
    await env.DB.prepare("UPDATE competitions SET ends_at = ? WHERE maker_id = ? AND code = (SELECT MIN(code) FROM competitions WHERE maker_id = ?)")
      .bind(new Date(Date.now() - 1000).toISOString(), a.u.id, a.u.id).run();
    expect((await call("POST", "/comp", a.h, {})).status).toBe(200);
  });

  it("puts a person in at the ticket, and refuses a text that is not in it, one that has ended, one that is not there, and a blocked maker's", async () => {
    const a = await signIn(), b = await signIn();
    const made = await make(a.h);
    const t = await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code });
    expect(t.status).toBe(200);
    const got = await t.json<any>();
    expect(got.comp).toEqual({ code: made.code, texts: made.texts, best: {} });
    expect((await page(made.code, b.h)).rows.map((r: any) => r.handle).sort()).toEqual([a.u.handle, b.u.handle].sort());
    /* A second ticket does not put them in twice. */
    await call("POST", "/lb/ticket", b.h, { board: made.texts[1], comp: made.code });
    expect((await page(made.code)).people).toBe(2);

    const wrong = await call("POST", "/lb/ticket", b.h, { board: "time-15", comp: made.code });
    expect(wrong.status).toBe(400);
    expect((await wrong.json<any>()).error).toBe("wrong_text");
    expect((await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: "ZZZZ-ZZZZ" })).status).toBe(404);
    expect((await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: 7 })).status).toBe(404);

    const c = await signIn();
    await call("POST", `/blocks/${a.u.handle}`, c.h);
    expect((await call("POST", "/lb/ticket", c.h, { board: made.texts[0], comp: made.code })).status).toBe(404);
    /* The blocked maker's row is not shown to the one who blocked. */
    expect((await page(made.code, c.h)).rows.some((r: any) => r.handle === a.u.handle)).toBe(false);
    expect((await page(made.code, c.h)).maker).toBeNull();

    await env.DB.prepare("UPDATE competitions SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), made.code).run();
    const over = await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code });
    expect(over.status).toBe(410);
    expect((await over.json<any>()).error).toBe("competition_over");
    expect((await page(made.code)).open).toBe(false);
  });

  it("scores a run by the rating's points, keeps the best on each text, and sums them", async () => {
    const a = await signIn(), b = await signIn();
    const made = await make(a.h);
    const first = await run(a, made.code, made.texts[0]);
    expect(first.accepted).toBe(true);
    expect(first.rating.runPoints).toBeGreaterThan(0);
    expect(first.comp).toEqual(expect.objectContaining({ code: made.code, points: first.rating.runPoints, improved: true, place: 1, of: 1 }));
    expect(first.comp.best).toEqual({ [made.texts[0]]: first.rating.runPoints });

    const second = await run(a, made.code, made.texts[1]);
    expect(second.comp.points).toBeCloseTo(first.rating.runPoints + second.rating.runPoints, 1);

    /* Someone else, one text: behind on points, second of two. */
    await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code });
    const other = await run(b, made.code, made.texts[0], 11);
    expect(other.accepted).toBe(true);
    expect(other.comp.place).toBe(2);
    expect(other.comp.of).toBe(2);

    const seen = await page(made.code, b.h);
    expect(seen.rows.map((r: any) => [r.handle, r.typed, r.place])).toEqual([[a.u.handle, 2, 1], [b.u.handle, 1, 2]]);
    expect(seen.me.typed).toBe(1);
    expect(seen.me.best[made.texts[0]]).toBe(other.rating.runPoints);

    /* A run on the same quote outside the competition scores nothing in it. */
    const outside = await (await submit(a.h, (await honestSubmission(a.u.id, made.texts[2])).body)).json<any>();
    expect(outside.accepted).toBe(true);
    expect(outside.comp).toBeUndefined();
    expect((await page(made.code, a.h)).me.typed).toBe(2);
  });

  it("lets a person leave: the row and its score go, and joining again starts from nothing", async () => {
    const a = await signIn(), b = await signIn();
    const made = await make(a.h);
    await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code });
    expect((await run(b, made.code, made.texts[0], 11)).comp.points).toBeGreaterThan(0);
    expect((await call("POST", `/comp/${made.code}/leave`, { Origin: "https://guerillatype.com" }, {})).status).toBe(401);
    expect(await (await call("POST", `/comp/${made.code}/leave`, b.h, {})).json<any>()).toEqual({ left: true });
    expect(await (await call("POST", `/comp/${made.code}/leave`, b.h, {})).json<any>()).toEqual({ left: false });
    const seen = await page(made.code, b.h);
    expect(seen.me).toBeNull();
    expect(seen.rows.map((r: any) => r.handle)).toEqual([a.u.handle]);
    const back = await (await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code })).json<any>();
    expect(back.comp.best).toEqual({});
  });

  it("goes with its maker's account, standings and code and all", async () => {
    const a = await signIn(), b = await signIn();
    const made = await make(a.h);
    await call("POST", "/lb/ticket", b.h, { board: made.texts[0], comp: made.code });
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    expect((await page(made.code)).kind).toBeNull();
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM competition_scores WHERE code = ?").bind(made.code).first<any>()).n).toBe(0);
  });
});
