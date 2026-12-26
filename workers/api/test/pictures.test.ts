import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, pack, signIn, typeRun } from "./social-helpers.js";
import { rankedText } from "../../../src/assets/js/engine/ranked.js";
import { DUEL_BOARD } from "../src/social/duels.js";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { parsePicture } from "../../../lib/og/picture.js";
import { servedPicture } from "../src/social/common.js";
import SEED_PINS from "../../../scripts/lib/seed-pins.json";

/* The account's picture (release 41b; plans/boards.md, "Accounts keep
   more, and fewer words about privacy"): the account keeps one picture
   id, friends see it always wherever a friend is shown, nobody blocked
   either way ever does, and anyone else sees only the public profile's,
   while that page is on (release 38's A10, as before). And a duel on a
   friend's run's text: a quote with a board of its own, nothing else. */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const setPic = (a: Who, pic: unknown) => call("PUT", "/me/picture", a.h, { pic });
const following = async (a: Who) => (await (await call("GET", "/friends", a.h)).json<any>()).following;
const followers = async (a: Who) => (await (await call("GET", "/friends", a.h)).json<any>()).followers;
const QUOTE = "q-anthony-failure";

describe("the account's picture", () => {
  it("keeps one picture id, and none for empty, and refuses anything else", async () => {
    const a = await signIn();
    const r = await setPic(a, "m:head:grin:teal");
    expect(r.status).toBe(200);
    expect(await r.json<any>()).toEqual({ pic: "m:head:grin:teal" });
    expect((await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first<any>()).pic).toBe("m:head:grin:teal");
    /* A character other than the gorilla, in a fifth field (plans/boards.md, "Characters"). */
    expect(await (await setPic(a, "m:head:grin:teal:chimpanzee")).json<any>()).toEqual({ pic: "m:head:grin:teal:chimpanzee" });
    expect((await setPic(a, "bg:cover:moby-dick")).status).toBe(200);
    for (const bad of ["https://evil.example/a.png", "m:head:grin", "m:head:grin:teal:chimpanzee:x", "m:head:grin:teal:Chimp", "bg:<script>", 7, { id: "x" }, ["m:head:grin:teal"]]) {
      expect((await setPic(a, bad)).status).toBe(400);
    }
    expect((await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first<any>()).pic).toBe("bg:cover:moby-dick");
    expect(await (await setPic(a, "")).json<any>()).toEqual({ pic: null });
    expect((await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first<any>()).pic).toBe("");
    expect((await setPic(a, null)).status).toBe(200);
  });

  it("needs a session", async () => {
    const a = await signIn();
    expect((await call("PUT", "/me/picture", { Origin: a.h.Origin! }, { pic: "m:head:grin:teal" })).status).toBe(401);
  });

  it("draws every pinned seed as the site's gate pins it (scripts/lib/seed-pins.json)", () => {
    const pins = Object.entries(SEED_PINS as Record<string, string>);
    expect(pins.length).toBeGreaterThan(100);
    for (const [seed, pic] of pins) expect(servedPicture(null, seed)).toBe(pic);
    expect(servedPicture("", "AnyName123")).toBeNull();
    expect(servedPicture("m:head:grin:teal", "AnyName123")).toBe("m:head:grin:teal");
  });

  it("an account that has sent no picture is the one its codename draws, and None stays none", async () => {
    const a = await signIn(), b = await signIn();
    await call("POST", `/friends/${a.u.handle}`, b.h);
    const want = seededPicture(a.u.handle);
    /* A picture the site can draw, from free parts, and the same each time. */
    expect(parsePicture(want)).toMatchObject({ kind: "mark", cut: "head" });
    expect((await following(b))[0].pic).toBe(want);
    expect((await following(b))[0].pic).toBe(want);
    expect((await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first<any>()).pic).toBeNull();
    /* A choice is kept exactly: a picture, and none. */
    await setPic(a, "m:head:grin:teal");
    expect((await following(b))[0].pic).toBe("m:head:grin:teal");
    await setPic(a, "");
    expect((await following(b))[0].pic).toBeNull();
    /* Blocked either way: nothing, as before. */
    const c = await signIn();
    await call("POST", `/friends/${c.u.handle}`, b.h);
    await call("POST", `/blocks/${b.u.handle}`, c.h);
    expect(((await following(b)).find((f: any) => f.handle === c.u.handle) || { pic: null }).pic).toBeNull();
  });

  it("everyone sees the account's own picture, friend or not, with no public page (release 554)", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await setPic(a, "m:head:grin:teal");
    await friends(a, b);
    await call("POST", `/friends/${a.u.handle}`, c.h);    // c follows a; not returned
    expect((await following(b))[0]).toMatchObject({ handle: a.u.handle, mutual: true, public: false, pic: "m:head:grin:teal" });
    expect((await following(c))[0]).toMatchObject({ handle: a.u.handle, mutual: false, pic: "m:head:grin:teal" });
    /* a's followers list: c follows a, a does not follow back, and a sees
       c's own picture. */
    await setPic(c, "m:head:calm:gold");
    expect((await followers(a))[0]).toMatchObject({ handle: c.u.handle, pic: "m:head:calm:gold" });

    /* A public page's picture does not stand in for the account's. */
    await call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: { pic: "m:whole:proud:gold" } });
    expect((await following(c))[0].pic).toBe("m:head:grin:teal");
    expect((await following(b))[0].pic).toBe("m:head:grin:teal");

    /* None is a choice: everyone sees the letter disc. */
    await setPic(a, "");
    expect((await following(b))[0].pic).toBeNull();
    expect((await following(c))[0].pic).toBeNull();
  });

  it("a friend whose browser has sent none yet shows the public page's", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: { pic: "m:whole:proud:gold" } });
    expect((await following(b))[0].pic).toBe("m:whole:proud:gold");
  });

  it("shows in the feed, the inbox, groups, books together, the study partner and duels, to friends only", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await setPic(a, "m:head:wink:red");
    await setPic(b, "m:head:calm:blue");
    await setPic(c, "m:head:sleepy:green");
    await friends(a, b);
    await friends(a, c);   // b and c are not friends of each other

    /* The feed. */
    await call("PUT", "/feed/prefs", a.h, { share: true });
    await call("POST", "/feed", a.h, { kind: "best", wpm: 90, mode: "time" });
    const ev = (await (await call("GET", "/feed", b.h)).json<any>()).events;
    expect(ev[0]).toMatchObject({ from: a.u.handle, pic: "m:head:wink:red" });

    /* The inbox: a phrase from a friend. */
    await call("PUT", "/inbox/prefs", b.h, { reactions: true, duels: true });
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 0 })).status).toBe(200);
    const box = (await (await call("GET", "/inbox", b.h)).json<any>()).notices;
    expect(box[0]).toMatchObject({ kind: "phrase", from: a.u.handle, pic: "m:head:wink:red" });

    /* A group: b sees a (a friend) with a's picture, and c (not b's
       friend, no public page) with c's own too (release 554). */
    const g = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: c.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    await call("POST", `/groups/${g.id}/join`, c.h);
    const members = (await (await call("GET", "/groups", b.h)).json<any>()).groups[0].members;
    const by = (h: string) => members.find((m: any) => m.handle === h);
    expect(by(a.u.handle).pic).toBe("m:head:wink:red");
    expect(by(b.u.handle).pic).toBe("m:head:calm:blue");
    expect(by(c.u.handle).pic).toBe("m:head:sleepy:green");

    /* Books together. */
    await call("POST", "/together", a.h, { book: "moby-dick", to: b.u.handle });
    const books = (await (await call("GET", "/together", b.h)).json<any>()).books;
    expect(books[0]).toMatchObject({ with: a.u.handle, pic: "m:head:wink:red" });

    /* A study partner. */
    await call("POST", "/partner", a.h, { to: b.u.handle });
    await call("POST", "/partner", b.h, { to: a.u.handle });
    const p = await (await call("GET", "/partner", b.h)).json<any>();
    expect(p.partner).toMatchObject({ handle: a.u.handle, pic: "m:head:wink:red" });

    /* A duel. */
    const d = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    const seen = await (await call("GET", `/duels/${d.id}`, b.h)).json<any>();
    expect(seen).toMatchObject({ with: a.u.handle, pic: "m:head:wink:red" });
  });

  it("is never shown to someone blocked, or to someone who blocked", async () => {
    const a = await signIn(), b = await signIn();
    await setPic(a, "m:head:grin:teal");
    await call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: { pic: "m:head:grin:teal" } });
    await friends(a, b);
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    /* The block ended the follows; b follows again (it is refused) and
       sees nothing of a's. */
    expect((await call("POST", `/friends/${a.u.handle}`, b.h)).status).toBe(404);
    expect(await following(b)).toEqual([]);
    const { picturesFor } = await import("../src/social/pictures.js");
    expect((await picturesFor(env, b.u.id, [a.u.handle])).get(a.u.handle)).toBeNull();
    expect((await picturesFor(env, a.u.id, [b.u.handle])).get(b.u.handle)).toBeNull();
    /* You always see your own. */
    expect((await picturesFor(env, a.u.id, [a.u.handle])).get(a.u.handle)).toBe("m:head:grin:teal");
  });

  it("goes with the account", async () => {
    const a = await signIn();
    await setPic(a, "m:head:grin:teal");
    expect((await call("DELETE", "/auth/account", a.h)).status).toBe(200);
    expect(await env.DB.prepare("SELECT pic FROM users WHERE id = ?").bind(a.u.id).first()).toBeNull();
  });
});

describe("a duel on a friend's run's text", () => {
  it("is on a quote's own board, typed as that quote, and nothing else can be asked for", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    await call("PUT", "/inbox/prefs", b.h, { duels: true });
    await call("PUT", "/inbox/prefs", c.h, { duels: true });
    for (const board of ["time-15", "q-not-a-quote", "../x", 7, ""]) {
      expect((await call("POST", "/duels", a.h, { to: b.u.handle, board })).status).toBe(400);
    }
    /* A stranger still cannot be asked, whatever the text. */
    expect((await call("POST", "/duels", a.h, { to: c.u.handle, board: QUOTE })).status).toBe(404);
    const r = await call("POST", "/duels", a.h, { to: b.u.handle, board: QUOTE });
    expect(r.status).toBe(200);
    const duel = await r.json<any>();
    expect(duel.board).toBe(QUOTE);
    const text = rankedText(QUOTE, duel.seed);
    expect(text).toBe("Failure is impossible.");
    const ra = await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(typeRun(text, QUOTE, { seed: 4, errRate: 0 })) });
    expect(ra.status).toBe(200);
    expect((await ra.json<any>()).mine.wpm).toBeGreaterThan(0);
  });

  it("without a text is on the duel's own board, as before", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("PUT", "/inbox/prefs", b.h, { duels: true });
    const duel = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    expect(duel.board).toBe(DUEL_BOARD);
  });
});
