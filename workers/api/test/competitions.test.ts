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

/* A guest's note, aged as a run needs: the route's own would be a moment
   old, and no run can be shorter than its note has existed. */
async function agedNote(code: string, token: string, board: string, agoMs = 300_000) {
  const { signNote } = await import("../src/guests/rules.js");
  const { guestMark } = await import("../src/live/guest-token.js");
  const { textFromB64url } = await import("../src/crypto.js");
  const g = JSON.parse(textFromB64url(token.split(".")[0]!));
  return signNote(env, "comp", { c: code, b: board, g: await guestMark(g.id), i: Date.now() - agoMs }, 15 * 60_000);
}
async function guestLog(board: string, seed: number) {
  const { typeRun, pack } = await import("./social-helpers.js");
  const { rankedText } = await import("../../../src/assets/js/engine/ranked.js");
  return pack(typeRun(rankedText(board, 0), board, { seed }));
}
const OUT = { Origin: "https://guerillatype.com" };

describe("a competition, for someone with no account", () => {
  /* The day's counts by network are kept apart from the people. */
  beforeEach(async () => { await env.DB.prepare("DELETE FROM help_counts WHERE kind IN ('comp_make', 'comp_guest')").run(); });
  it("is made by a visitor in one call, who is in it as a guest, with no account kept", async () => {
    const r = await call("POST", "/comp/guest-make", OUT, {});
    expect(r.status).toBe(200);
    const made = await r.json<any>();
    expect(made.texts).toHaveLength(TEXTS);
    expect(made.handle).toMatch(/^[A-Z][a-z]+[A-Z][a-z]+\d{3}$/);
    expect(typeof made.token).toBe("string");
    const row = await env.DB.prepare("SELECT kind, maker_id, guest FROM play_codes WHERE code = ?").bind(made.code).first<any>();
    expect(row.kind).toBe("competition");
    expect(row.maker_id).toBeNull();
    expect(row.guest).toMatch(/^[0-9a-f]{32}$/);
    const seen = await page(made.code);
    expect(seen.visitor).toBe(true);
    expect(seen.maker).toBeNull();
    expect(seen.rows).toEqual([expect.objectContaining({ handle: made.handle, guest: true, made: true, typed: 0, place: 0, pic: null })]);
    expect(JSON.stringify(seen)).not.toContain(row.guest);
    /* Another guest in it did not make it. */
    const other = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0] })).json<any>();
    expect((await page(made.code)).rows.find((r: any) => r.handle === other.handle).made).toBeUndefined();
    /* The eleventh from one network in a day is refused where there is no check to ask. */
    for (let i = 0; i < 9; i++) expect((await call("POST", "/comp/guest-make", OUT, {})).status).toBe(200);
    const more = await call("POST", "/comp/guest-make", OUT, {});
    expect(more.status).toBe(429);
    expect((await more.json<any>()).error).toBe("guest_limit");
  });

  it("gives a guest a codename at the first text, the same one after, and refuses a text not in it and one that has ended", async () => {
    const a = await signIn();
    const made = await make(a.h);
    const t = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0] })).json<any>();
    expect(t.handle).toMatch(/^[A-Z]/);
    expect(t.best).toEqual({});
    expect(t.texts).toEqual(made.texts);
    const again = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[1], token: t.token })).json<any>();
    expect(again.handle).toBe(t.handle);
    expect((await page(made.code)).rows.filter((r: any) => r.guest)).toHaveLength(1);
    /* A token of another competition's is nobody here: a new guest. */
    const other = await make((await signIn()).h);
    const elsewhere = await (await call("POST", `/comp/${other.code}/guest-ticket`, OUT, { board: other.texts[0], token: t.token })).json<any>();
    expect(elsewhere.handle).not.toBe(t.handle);
    expect((await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: "time-15", token: t.token })).status).toBe(400);
    expect((await call("POST", `/comp/ZZZZ-ZZZZ/guest-ticket`, OUT, { board: made.texts[0] })).status).toBe(404);
    await env.DB.prepare("UPDATE competitions SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 1000).toISOString(), made.code).run();
    expect((await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0], token: t.token })).status).toBe(410);
  });

  it("lets forty guests a day join from one network with nothing asked, and where there is no check to ask, no more", async () => {
    const a = await signIn();
    const made = await make(a.h);
    const first = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0] })).json<any>();
    await env.DB.prepare("UPDATE help_counts SET n = 40 WHERE kind = 'comp_guest'").run();
    const more = await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0] });
    expect(more.status).toBe(429);
    expect((await more.json<any>()).error).toBe("guest_limit");
    /* A guest already in it is not counted again. */
    expect((await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[1], token: first.token })).status).toBe(200);
  });

  it("scores a guest's run by the same points, places guests and accounts together, and rates nobody", async () => {
    const a = await signIn();
    const made = await make(a.h);
    const first = await run(a, made.code, made.texts[0]);
    const t = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board: made.texts[0] })).json<any>();
    const sent = await call("POST", `/comp/${made.code}/guest-run`, OUT, { token: t.token, note: await agedNote(made.code, t.token, made.texts[0]), log: await guestLog(made.texts[0], 23) });
    expect(sent.status).toBe(200);
    const got = await sent.json<any>();
    expect(got.accepted).toBe(true);
    expect(got.comp.runPoints).toBeGreaterThan(0);
    expect(got.comp.points).toBe(got.comp.runPoints);
    expect(got.comp.of).toBe(2);
    expect([1, 2]).toContain(got.comp.place);
    const seen = await page(made.code, a.h);
    expect(seen.rows).toHaveLength(2);
    expect(seen.rows.map((r: any) => r.place).sort()).toEqual([1, 2]);
    expect(seen.rows.find((r: any) => r.guest)).toEqual(expect.objectContaining({ handle: t.handle, typed: 1, points: got.comp.points }));
    /* The account's place counts the guest too. */
    const second = await run(a, made.code, made.texts[1]);
    expect(second.comp.of).toBe(2);
    expect(first.accepted && second.accepted).toBe(true);
    /* Nothing of the guest is on a board or in the rating. */
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM rating_runs WHERE user_id != ?").bind(a.u.id).first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id != ?").bind(a.u.id).first<any>()).n).toBe(0);
  });

  it("refuses a guest's run that is a copy of a posted one, one shorter than its note has existed, and another guest's note", async () => {
    const a = await signIn();
    const made = await make(a.h);
    /* The account's run is on the quote's board, with its log public. */
    const { issueTicket } = await import("../src/lb/ticket.js");
    const { typeRun, pack, claimFor } = await import("./social-helpers.js");
    const { rankedText } = await import("../../../src/assets/js/engine/ranked.js");
    const board = made.texts[0];
    const tk = await issueTicket(env, a.u.id, board, Date.now() - 300_000, made.code);
    const log = typeRun(rankedText(board, 0), board, { seed: 5 });
    expect((await (await submit(a.h, { ticket: tk.ticket, log: pack(log), claimed: claimFor(log, board, 0) })).json<any>()).accepted).toBe(true);

    const t = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board })).json<any>();
    const copy = await (await call("POST", `/comp/${made.code}/guest-run`, OUT, { token: t.token, note: await agedNote(made.code, t.token, board), log: pack(log) })).json<any>();
    expect(copy).toEqual(expect.objectContaining({ accepted: false, reason: "copied" }));
    /* The route's own note is a moment old. */
    const quick = await (await call("POST", `/comp/${made.code}/guest-run`, OUT, { token: t.token, note: t.note, log: await guestLog(board, 31) })).json<any>();
    expect(quick).toEqual(expect.objectContaining({ accepted: false, reason: "too_quick" }));
    const u = await (await call("POST", `/comp/${made.code}/guest-ticket`, OUT, { board })).json<any>();
    const stolen = await call("POST", `/comp/${made.code}/guest-run`, OUT, { token: u.token, note: await agedNote(made.code, t.token, board), log: await guestLog(board, 37) });
    expect(stolen.status).toBe(400);
    expect((await page(made.code)).rows.filter((r: any) => r.guest).every((r: any) => r.typed === 0)).toBe(true);
  });

  it("takes a guest's row, and a visitor's competition whole, on the thirty-first day after its end, and leaves an account's", async () => {
    const { sweepCompetitions } = await import("../src/comp/guests.js");
    const a = await signIn();
    const kept = await make(a.h);
    await call("POST", `/comp/${kept.code}/guest-ticket`, OUT, { board: kept.texts[0] });
    const loose = await (await call("POST", "/comp/guest-make", OUT, {})).json<any>();
    const day = 86_400_000;
    for (const code of [kept.code, loose.code]) {
      await env.DB.prepare("UPDATE competitions SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 30 * day - 1000).toISOString(), code).run();
      await env.DB.prepare("UPDATE play_codes SET ends_at = ? WHERE code = ?").bind(new Date(Date.now() - 30 * day - 1000).toISOString(), code).run();
    }
    /* A day short of it, nothing goes. */
    expect(await sweepCompetitions(env, Date.now() - day)).toEqual({ guests: 0, made: 0 });
    expect((await sweepCompetitions(env)).guests).toBe(2);
    expect((await page(loose.code)).kind).toBeNull();
    const still = await page(kept.code, a.h);
    expect(still.kind).toBe("competition");
    expect(still.rows.map((r: any) => r.handle)).toEqual([a.u.handle]);
  });
});

