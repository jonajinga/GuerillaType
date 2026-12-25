import { env } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { beforeEach, describe, expect, it } from "vitest";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { MAX_TOGETHER } from "../src/social/together.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Study partners and books typed together (release 39; plans/boards.md,
   F9, F10 and Limits). */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const partnerOf = async (a: Who) => (await call("GET", "/partner", a.h)).json<any>();
const askPartner = (a: Who, b: Who) => call("POST", "/partner", a.h, { to: b.u.handle });
const today = () => new Date().toISOString().slice(0, 10);
const booksOf = async (a: Who) => (await call("GET", "/together", a.h)).json<any>();

describe("study partners", () => {
  it("pairs two friends when the second asks back, and shows the day each typed", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    expect((await askPartner(a, c)).status).toBe(404);
    expect((await askPartner(a, b)).status).toBe(200);
    expect(await partnerOf(a)).toEqual({ partner: null, asks: [], asking: b.u.handle });
    expect(await partnerOf(b)).toEqual({ partner: null, asks: [a.u.handle], asking: null });

    // A day is kept only for someone with a partner.
    expect((await (await call("PUT", "/partner/day", a.h, { day: today() })).json<any>()).kept).toBe(false);
    expect((await (await askPartner(b, a)).json<any>()).joined).toBe(true);
    await call("PUT", "/partner/day", a.h, { day: today() });
    const seen = await partnerOf(b);
    expect(seen.partner).toMatchObject({ handle: a.u.handle, day: today() });
    expect(seen.asks).toEqual([]);
    expect((await partnerOf(a)).partner).toMatchObject({ handle: b.u.handle, day: null });
    expect((await call("PUT", "/partner/day", a.h, { day: "2001-01-01" })).status).toBe(400);
  });

  it("allows one partner each, and one ask out at a time", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b); await friends(a, c); await friends(b, c);
    await askPartner(a, b);
    await askPartner(a, c);
    expect((await partnerOf(b)).asks).toEqual([]);
    expect((await partnerOf(c)).asks).toEqual([a.u.handle]);
    await askPartner(c, a);
    const r = await askPartner(b, a);
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("has_partner");
    expect((await askPartner(a, b)).status).toBe(409);
  });

  it("ends for both on either's word, on a block, or when they stop being friends", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await askPartner(a, b); await askPartner(b, a);
    expect((await call("DELETE", `/partner/${a.u.handle}`, b.h)).status).toBe(200);
    expect((await partnerOf(a)).partner).toBeNull();

    await askPartner(a, b); await askPartner(b, a);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM study_partners").first<{ n: number }>();
    expect(n?.n).toBe(0);

    await call("DELETE", `/blocks/${a.u.handle}`, b.h);
    await friends(a, b);
    await askPartner(a, b); await askPartner(b, a);
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    expect((await partnerOf(b)).partner).toBeNull();
  });

  it("counts an ask as one of the day's 20 sends", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await env.DB.prepare("INSERT INTO send_budget (user_id, day, n) VALUES (?, ?, ?)").bind(a.u.id, today(), DAILY_SENDS).run();
    const r = await askPartner(a, b);
    expect(r.status).toBe(429);
    expect((await r.json<any>()).error).toBe("daily_limit");
  });
});

describe("books together", () => {
  it("asks a friend, who joins; each sees the other's chapter", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    expect((await call("POST", "/together", a.h, { book: "moby-dick", to: c.u.handle })).status).toBe(404);
    expect((await call("POST", "/together", a.h, { book: "Not a book!", to: b.u.handle })).status).toBe(400);
    const { id } = await (await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle })).json<any>();
    expect((await (await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle })).json<any>()).id).toBe(id);
    expect((await booksOf(b)).books).toEqual([{ id, book: "moby-dick", with: a.u.handle, pic: seededPicture(a.u.handle), joined: false, asked: false, me: null, them: null, whole: null, done: null }]);
    expect((await call("POST", `/together/${id}/join`, c.h)).status).toBe(404);
    expect((await call("POST", `/together/${id}/join`, b.h)).status).toBe(200);
    await call("PUT", "/together/progress", a.h, { book: "moby-dick", ch: 4 });
    await call("PUT", "/together/progress", b.h, { book: "moby-dick", ch: 2 });
    expect((await (await call("PUT", "/together/progress", b.h, { book: "emma", ch: 2 })).json<any>()).kept).toBe(false);
    expect((await call("PUT", "/together/progress", b.h, { book: "emma", ch: 1.5 })).status).toBe(400);
    expect((await booksOf(a)).books[0]).toMatchObject({ joined: true, asked: true, me: 4, them: 2 });
    expect((await booksOf(b)).books[0]).toMatchObject({ joined: true, asked: false, me: 2, them: 4 });
  });

  it("is deleted for both when either leaves, and on a block", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const one = await (await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle })).json<any>();
    await call("POST", "/together", a.h, { book: "emma", to: b.u.handle });
    await call("DELETE", `/together/${one.id}`, b.h);
    expect((await booksOf(a)).books.map((x: any) => x.book)).toEqual(["emma"]);
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM book_pairs").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it(`holds up to ${MAX_TOGETHER} at a time`, async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    for (let i = 0; i < MAX_TOGETHER; i++) {
      expect((await call("POST", "/together", a.h, { book: `book-${i}`, to: b.u.handle })).status).toBe(200);
    }
    const r = await call("POST", "/together", a.h, { book: "one-more", to: b.u.handle });
    expect(r.status).toBe(409);
  });

  it("goes when an account is deleted", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle });
    await askPartner(a, b);
    await env.DB.prepare("DELETE FROM users WHERE id = ?").bind(a.u.id).run();
    const p = await env.DB.prepare("SELECT COUNT(*) AS n FROM study_partners").first<{ n: number }>();
    const q = await env.DB.prepare("SELECT COUNT(*) AS n FROM book_pairs").first<{ n: number }>();
    expect([p?.n, q?.n]).toEqual([0, 0]);
  });
});
