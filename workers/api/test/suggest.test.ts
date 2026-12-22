import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { SUGGEST_CAP } from "../../../src/assets/js/social/suggest-item.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Suggest to a friend (release 57; plans/social.md, section 6, and
   plans/boards.md, "Releases 57 and 58"): only site items, only to a
   mutual friend, within the daily cap, only while the friend's switch
   is on, and never across a block. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();
const prefs = (a: Who, p: Record<string, boolean>) => call("PUT", "/inbox/prefs", a.h, p);
const suggest = (from: Who, to: Who | string, item: unknown) =>
  call("POST", "/suggest", from.h, { to: typeof to === "string" ? to : to.u.handle, item });
const WALDEN = { kind: "book", id: "walden" };

async function pair() {
  const a = await signIn(), b = await signIn();
  await friends(a, b);
  await prefs(b, { suggestions: true });
  return { a, b };
}

describe("suggestions", () => {
  it("start on, and reach a friend only while their switch is on", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    // On from the start (the owner, 23 November 2026).
    expect((await inbox(b)).prefs.suggestions).toBe(true);
    expect((await prefs(b, { suggestions: false })).status).toBe(200);
    const off = await suggest(a, b, WALDEN);
    expect(off.status).toBe(409);
    expect((await off.json<any>()).error).toBe("off");
    expect((await prefs(b, { suggestions: true })).status).toBe(200);
    expect((await inbox(b)).prefs.suggestions).toBe(true);
    const ok = await suggest(a, b, WALDEN);
    expect(ok.status).toBe(200);
    expect(await ok.json()).toEqual({ ok: true, left: SUGGEST_CAP - 1 });
    const box = await inbox(b);
    expect(box.notices).toHaveLength(1);
    expect(box.notices[0]).toMatchObject({ kind: "suggest", from: a.u.handle, data: WALDEN });
  });

  it("hold only a site item, rebuilt from its own fields", async () => {
    const { a, b } = await pair();
    for (const bad of [
      null, "walden", { kind: "book" }, { kind: "book", id: "Walden Pond" }, { kind: "book", id: "x".repeat(121) },
      { kind: "note", id: "hello" }, { kind: "book", id: "<b>" },
      { kind: "test", mode: "time", n: 45, lang: "en-1k" }, { kind: "test", mode: "zen", n: 60, lang: "en-1k" },
      { kind: "test", mode: "words", n: 25, lang: "xx-1k" }, { kind: "test", mode: "words", n: 25, lang: "own-abc" },
    ]) {
      const r = await suggest(a, b, bad);
      expect(r.status, JSON.stringify(bad)).toBe(400);
    }
    expect((await suggest(a, b, { kind: "quote", id: "q-thousand-miles", note: "words of my own" })).status).toBe(200);
    expect((await suggest(a, b, { kind: "test", mode: "time", n: 60, lang: "en-1k", text: "words of my own" })).status).toBe(200);
    const box = await inbox(b);
    expect(box.notices.map((n: any) => n.data)).toEqual([
      { kind: "test", mode: "time", n: 60, lang: "en-1k" },
      { kind: "quote", id: "q-thousand-miles" },
    ]);
    expect(JSON.stringify(box)).not.toContain("words of my own");
  });

  it("reach only a mutual friend, and nobody across a block", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await prefs(b, { suggestions: true });
    await prefs(c, { suggestions: true });
    await call("POST", `/friends/${b.u.handle}`, a.h); // a follows b; b does not follow back
    expect((await suggest(a, b, WALDEN)).status).toBe(404);
    expect((await suggest(a, "NoSuchHandle000", WALDEN)).status).toBe(404);
    expect((await suggest(a, a, WALDEN)).status).toBe(400);
    await friends(a, c);
    expect((await suggest(a, c, WALDEN)).status).toBe(200);
    await call("POST", `/blocks/${a.u.handle}`, c.h);
    expect((await suggest(a, c, WALDEN)).status).toBe(404);
    expect((await inbox(c)).notices).toEqual([]);
    expect((await inbox(b)).notices).toEqual([]);
  });

  it("are capped at five a day in all, kept on the server", async () => {
    const { a, b } = await pair();
    const c = await signIn();
    await friends(a, c);
    await prefs(c, { suggestions: true });
    for (let i = 0; i < SUGGEST_CAP; i++) {
      expect((await suggest(a, i % 2 ? c : b, { kind: "theme", id: `theme-${i}` })).status).toBe(200);
    }
    const over = await suggest(a, b, { kind: "theme", id: "one-more" });
    expect(over.status).toBe(429);
    expect((await over.json<any>()).error).toBe("suggest_limit");
    const listed = await (await call("GET", "/suggest", a.h)).json<any>();
    expect(listed).toMatchObject({ cap: SUGGEST_CAP, left: 0 });
  });

  it("are one of the day's 20 sends, and give the count back when those are spent", async () => {
    const { a, b } = await pair();
    await env.DB.prepare("INSERT INTO send_budget (user_id, day, n) VALUES (?, ?, ?)")
      .bind(a.u.id, new Date().toISOString().slice(0, 10), DAILY_SENDS).run();
    const r = await suggest(a, b, WALDEN);
    expect(r.status).toBe(429);
    expect((await r.json<any>()).error).toBe("daily_limit");
    expect((await (await call("GET", "/suggest", a.h)).json<any>()).left).toBe(SUGGEST_CAP);
  });

  it("list every friend with whether they take suggestions, and no one else", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn(), d = await signIn();
    await friends(a, b);
    await friends(a, c);
    await prefs(c, { suggestions: false });
    await call("POST", `/friends/${d.u.handle}`, a.h); // not mutual
    const r = await (await call("GET", "/suggest", a.h)).json<any>();
    expect(r.friends.map((f: any) => [f.handle, f.open])).toEqual([[b.u.handle, true], [c.u.handle, false]]);
    expect((await call("GET", "/suggest", { Origin: "https://guerillatype.com" })).status).toBe(401);
  });

  it("show once when the same item is suggested again, and only from a friend", async () => {
    const { a, b } = await pair();
    expect((await suggest(a, b, WALDEN)).status).toBe(200);
    expect((await suggest(a, b, WALDEN)).status).toBe(200);
    expect((await inbox(b)).notices).toHaveLength(1);
    // No longer friends: the notice is left out.
    await call("DELETE", `/friends/${b.u.handle}`, a.h);
    expect((await inbox(b)).notices).toEqual([]);
  });

  it("go after 30 days, and the day's count after two", async () => {
    const { a, b } = await pair();
    await suggest(a, b, WALDEN);
    await env.DB.prepare("UPDATE notices SET at = ?").bind(new Date(Date.now() - 31 * 86_400_000).toISOString()).run();
    await env.DB.prepare("INSERT INTO suggest_budget (user_id, day, n) VALUES (?, '2020-01-01', 3)").bind(a.u.id).run();
    await runSweep(env);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM notices").first<any>()).n).toBe(0);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM suggest_budget WHERE day = '2020-01-01'").first<any>()).n).toBe(0);
  });

  it("refuse an untrusted origin", async () => {
    const { a, b } = await pair();
    const r = await call("POST", "/suggest", { Cookie: `__Host-gt_session=${a.token}`, Origin: "https://evil.example" }, { to: b.u.handle, item: WALDEN });
    expect(r.status).toBe(403);
  });
});
