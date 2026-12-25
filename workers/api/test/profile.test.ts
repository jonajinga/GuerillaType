import { env } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { beforeEach, describe, expect, it } from "vitest";
import worker from "../src/index.js";
import { cleanSummary } from "../src/profile/routes.js";
import { BACKGROUNDS } from "../../../src/assets/js/engine/backgrounds.js";
import { API, anonHeaders, call, clearAll, putEntry, signIn } from "./social-helpers.js";
import { periodOf } from "../../../src/assets/js/engine/ranked.js";

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
const day = (offset: number) => new Date(Date.now() + offset * 86_400_000).toISOString().slice(0, 10);

describe("public profile: opt-in", () => {
  it("is not there until the browser publishes it: GET /me/public says so, not off, and GET /u/:handle is 404", async () => {
    const { u, h } = await signIn();
    const mine = await (await call("GET", "/me/public", h)).json<any>();
    // It starts on (the owner, 23 November 2026): not published yet, and not turned off.
    expect(mine).toEqual({ public: false, off: false, handle: u.handle });
    const r = await call("GET", `/u/${u.handle}`, anonHeaders());
    expect(r.status).toBe(404);
    // Unknown handles look exactly the same.
    const unknown = await call("GET", "/u/NoSuchHandle000", anonHeaders());
    expect(unknown.status).toBe(404);
    expect(await unknown.json()).toEqual(await r.json());
  });

  it("publishes, serves publicly with a minute of cache, and withdraws by deleting the row", async () => {
    const { u, h } = await signIn();
    const summary = { skill: { level: 13, xp: 7400, layout: "qwerty", input: "keyboard" }, streakDays: 3, bests: { "time:60": { wpm: 88.456, acc: 97.1 } }, achievements: 7, activity: { [day(0)]: 4 } };
    const put = await call("PUT", "/me/public", h, { profileId: PROFILE, summary });
    expect(put.status).toBe(200);
    const pr = await put.json<any>();
    expect(pr.public).toBe(true);
    expect(pr.summary.bests["time:60"]).toEqual({ wpm: 88.46, acc: 97.1 });

    const r = await call("GET", `/u/${u.handle}`, anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=60");
    const p = await r.json<any>();
    /* No rank from the level the page publishes (src/social/ranks.ts). */
    expect(Object.keys(p).sort()).toEqual(["badges", "handle", "pic", "since", "summary", "updatedAt", "verified"]);
    expect(p.pic).toBeNull();
    expect(p.handle).toBe(u.handle);
    expect(p.since).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(p.summary.skill).toEqual({ level: 13, xp: 7400, layout: "qwerty", input: "keyboard" });
    expect(p.summary.activity).toEqual({ [day(0)]: 4 });
    expect(p.verified).toEqual({});
    expect(JSON.stringify(p)).not.toContain(PROFILE);

    /* The rank by practice beside the codename, and the one ranked runs
       earned, once the account has them. */
    await env.DB.prepare("INSERT INTO kept_ranks (user_id, rank_no, updated_at, proven_no) VALUES (?, 11, '', 3)").bind(u.id).run();
    const both = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect([both.rankNo, both.provenNo]).toEqual([11, 3]);
    await env.DB.prepare("DELETE FROM kept_ranks WHERE user_id = ?").bind(u.id).run();

    const mine = await (await call("GET", "/me/public", h)).json<any>();
    expect(mine.public).toBe(true);
    expect(mine.profileId).toBe(PROFILE);

    const del = await call("DELETE", "/me/public", h);
    expect(del.status).toBe(200);
    expect((await call("GET", `/u/${u.handle}`, anonHeaders())).status).toBe(404);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM public_profiles").first<any>()).n).toBe(0);
    expect(await (await call("GET", "/me/public", h)).json<any>()).toEqual({ public: false, off: true, handle: u.handle });
  });

  it("stays off once turned off: a browser's own publish is refused until the switch is pressed", async () => {
    const { u, h } = await signIn();
    // A browser publishes a page that starts on by itself.
    expect((await (await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {}, auto: true })).json<any>()).public).toBe(true);
    await call("DELETE", "/me/public", h);
    const again = await (await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {}, auto: true })).json<any>();
    expect(again).toEqual({ public: false, off: true, handle: u.handle });
    expect((await call("GET", `/u/${u.handle}`, anonHeaders())).status).toBe(404);
    // A press of the switch turns it back on, and the browser's own publishes follow.
    expect((await (await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} })).json<any>()).public).toBe(true);
    expect((await (await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {}, auto: true })).json<any>()).public).toBe(true);
    expect((await call("GET", `/u/${u.handle}`, anonHeaders())).status).toBe(200);
  });

  it("follows a handle reroll: the old handle 404s at once", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} });
    const next = await (await call("POST", "/auth/handle/reroll", { ...h, "CF-Connecting-IP": "203.0.113.77" })).json<any>();
    expect((await call("GET", `/u/${u.handle}`, anonHeaders())).status).toBe(404);
    expect((await call("GET", `/u/${next.handle}`, anonHeaders())).status).toBe(200);
  });

  it("needs a session and a trusted origin to publish", async () => {
    const { token } = await signIn();
    expect((await call("PUT", "/me/public", { Origin: "https://guerillatype.com" }, { profileId: PROFILE, summary: {} })).status).toBe(401);
    const r = await call("PUT", "/me/public", { Cookie: `__Host-gt_session=${token}`, Origin: "https://evil.example" }, { profileId: PROFILE, summary: {} });
    expect(r.status).toBe(403);
    const d = await call("DELETE", "/me/public", { Cookie: `__Host-gt_session=${token}` });
    expect(d.status).toBe(403);
  });
});

describe("public profile: the summary is validated and clamped", () => {
  it("drops unknown keys, keeps no free text, clamps numbers and drops wrong types", () => {
    const s = cleanSummary({
      xp: 1234, level: 6, skill: { level: 1e9, xp: -5, layout: "colemak", input: "touch", note: "x" }, streakDays: 12.6, achievements: "12",
      name: "Jonathan", profileName: "Work laptop", lists: ["my list"], bio: "hello",
      bests: {
        "time:60": { wpm: 9999, acc: 150, note: "fast" },
        "words:50": { wpm: "80", acc: 90 },
        "quote:custom": { wpm: 50, acc: 90 },
        "time:15": { wpm: 70.123, acc: 99.999 },
        "__proto__": { wpm: 1, acc: 1 },
      },
      activity: { [day(0)]: 3, [day(-400)]: 9, [day(5)]: 2, "2026-02-30": 1, "not a day": 4, [day(-1)]: "5", [day(-2)]: 0 },
    });
    expect(s).toEqual({
      skill: { level: 1000, xp: 0, layout: "colemak", input: "touch" }, streakDays: 13, achievements: 0,
      bests: { "time:60": { wpm: 400, acc: 100 }, "time:15": { wpm: 70.12, acc: 100 } },
      activity: { [day(0)]: 3 },
    });
    expect(cleanSummary(null)).toEqual({ streakDays: 0, bests: {}, achievements: 0, activity: {} });
    /* The old XP and level, a count of practice, were removed: a summary
       that still carries them keeps neither. A level needs a layout from
       the site's list and a known kind of input. */
    expect(cleanSummary({ xp: 1234, level: 6 })).toEqual(cleanSummary({}));
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "<b>evil</b>", input: "keyboard" } }).skill).toBeUndefined();
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "qwerty", input: "pen" } }).skill).toBeUndefined();
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "numpad", input: "keyboard" } }).skill).toEqual({ level: 5, xp: 10, layout: "numpad", input: "keyboard" });
    /* A level in Cyrillic or Greek letters names its alphabet; any other value is no level at all. */
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "qwerty", input: "keyboard", script: "cyrl" } }).skill).toEqual({ level: 5, xp: 10, layout: "qwerty", input: "keyboard", script: "cyrl" });
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "qwerty", input: "keyboard", script: "latn" } }).skill).toBeUndefined();
    const wpmOf = (wpm: unknown) => cleanSummary({ skill: { level: 5, xp: 10, layout: "qwerty", input: "keyboard", wpm } }).skill;
    expect(wpmOf(61.26)?.wpm).toBe(61.3);
    expect(wpmOf(400)?.wpm).toBe(400);
    for (const bad of [0, -3, 400.5, 9999, NaN, "60", null]) expect(wpmOf(bad)).toEqual({ level: 5, xp: 10, layout: "qwerty", input: "keyboard" });
    expect(cleanSummary({ skill: { level: 5, xp: 10, layout: "qwerty", input: "keyboard", script: "<b>" } }).skill).toBeUndefined();
    expect(cleanSummary([1, 2])).toEqual(cleanSummary({}));
  });

  it("keeps a full year of activity and no more than sixteen bests", () => {
    const activity: Record<string, number> = {};
    for (let i = 0; i < 400; i++) activity[day(-i)] = 1;
    const bests: Record<string, unknown> = {};
    for (let i = 1; i <= 30; i++) bests[`time:${i}`] = { wpm: 50, acc: 90 };
    const s = cleanSummary({ activity, bests });
    expect(Object.keys(s.activity)).toHaveLength(366);
    expect(Object.keys(s.bests)).toHaveLength(16);
  });

  it("is what the server stores and serves, not what was sent", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: { xp: 10, secret: "do not keep", bests: { "time:60": { wpm: 1000, acc: 99 } } } });
    const row = await env.DB.prepare("SELECT summary FROM public_profiles WHERE user_id = ?").bind(u.id).first<any>();
    expect(row.summary).not.toContain("do not keep");
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.summary.bests["time:60"].wpm).toBe(400);
    expect(p.summary.secret).toBeUndefined();
  });

  it("refuses more than 16 KB, a malformed profile id and a missing summary", async () => {
    const { h } = await signIn();
    const big = { profileId: PROFILE, summary: { xp: 1, pad: "x".repeat(17 * 1024) } };
    const r = await call("PUT", "/me/public", h, big);
    expect(r.status).toBe(413);
    expect((await call("PUT", "/me/public", h, { profileId: "../../etc", summary: {} })).status).toBe(400);
    expect((await call("PUT", "/me/public", h, { profileId: PROFILE })).status).toBe(400);
    expect((await call("PUT", "/me/public", h, "not json")).status).toBe(400);
  });
});

describe("public profile: verified bests and badges", () => {
  it("shows the leaderboard bests the server verified, with proof links", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} });
    await putEntry(u.id, "time-60", "all", 91.5, "2026-02-01T00:00:00.000Z", "u/x/lb/k.bin");
    await putEntry(u.id, "daily", "2026-02-01", 70, "2026-02-01T00:00:00.000Z");
    await putEntry(u.id, "daily", "2026-02-02", 80, "2026-02-02T00:00:00.000Z");
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(Object.keys(p.verified).sort()).toEqual(["daily", "time-60"]);
    expect(p.verified["time-60"].wpm).toBe(91.5);
    expect(p.verified["time-60"].proof).toBe(`/lb/time-60/proof/${u.handle}?period=all`);
    expect(p.verified.daily).toMatchObject({ wpm: 80, period: "2026-02-02", proof: null });
  });

  it("adds the difficulty and length of a best run from the rating's kept run, and nothing without one", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} });
    await putEntry(u.id, "time-60", "all", 91.5, "2026-02-01T00:00:00.000Z", "u/x/lb/k.bin");
    await putEntry(u.id, "words-50", "all", 70, "2026-02-01T00:00:00.000Z");
    await env.DB.prepare(
      `INSERT INTO rating_runs (season, user_id, text_key, kind, board, layout, wpm, acc, chars, prior, d, points, at) VALUES ('2026-12', ?, 'k1', 'time', 'time-60', '', 91.5, 98, 272, 1.04, 1.0412, 90, '2026-02-01T00:00:00.000Z')`,
    ).bind(u.id).run();
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.verified["time-60"]).toMatchObject({ difficulty: 1.04, chars: 272 });
    expect(p.verified["words-50"].difficulty).toBeUndefined();
    expect(p.verified["words-50"].chars).toBeUndefined();
  });

  it("never gives a best run another run's difficulty: a kept run of another text on the same board adds nothing", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} });
    await putEntry(u.id, "time-60", "all", 95, "2026-03-01T00:00:00.000Z", "u/x/lb/k.bin");
    /* A higher-scoring kept run of another text, slower and a month
       earlier: it is not the best run, so its numbers are not shown. */
    await env.DB.prepare(
      `INSERT INTO rating_runs (season, user_id, text_key, kind, board, layout, wpm, acc, chars, prior, d, points, at) VALUES ('2026-12', ?, 'k2', 'time', 'time-60', '', 88, 99, 300, 1.2, 1.2, 120, '2026-02-01T00:00:00.000Z')`,
    ).bind(u.id).run();
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.verified["time-60"].wpm).toBe(95);
    expect(p.verified["time-60"].difficulty).toBeUndefined();
    expect(p.verified["time-60"].chars).toBeUndefined();
  });

  it("shows Early adopter, worked out from the account's age, and no other badge", async () => {
    const { u, h } = await signIn();
    await call("PUT", "/me/public", h, { profileId: PROFILE, summary: {} });
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    // wrangler.jsonc sets EARLY_ADOPTER_BEFORE in the future, so a new
    // account is an early adopter.
    expect(p.badges.map((b: any) => b.id)).toEqual(["early-adopter"]);
    const mine = await (await call("GET", "/me/badges", h)).json<any>();
    expect(mine.badges.map((b: any) => b.id)).toEqual(["early-adopter"]);

    // With the cutoff in the past, nobody new is, and the account holds none.
    const late = { ...env, EARLY_ADOPTER_BEFORE: "2020-01-01T00:00:00Z" };
    const ctx = { waitUntil() {}, passThroughOnException() {}, props: {} } as unknown as ExecutionContext;
    const r = await worker.fetch(new Request(`${API}/me/badges`, { headers: h }), late, ctx);
    expect((await r.json<any>()).badges).toEqual([]);
  });

  it("has no table of badges granted by hand (migration 0010)", async () => {
    const t = await env.DB.prepare("SELECT name FROM sqlite_master WHERE type = 'table' AND name = 'user_badges'").first();
    expect(t).toBeNull();
  });
});

describe("public profile: the parts a person chooses (release 23)", () => {
  it("keeps only the parts that are on, as ids and numbers", () => {
    const s = cleanSummary({
      show: { records: false, activity: true, library: true, achievements: true, favorites: true, extra: true },
      bests: { "time:60": { wpm: 80, acc: 97 } },
      library: [{ s: "emma", n: 12, r: true }, { s: "Not A Slug!", n: 3 }, { s: "persuasion", n: -4 }],
      ach: ["first-session", "first-session", "<b>", "ten-k-chars"],
      pinned: ["ten-k-chars", "not-earned"],
      fav: { book: "emma", layout: "dvorak", lang: "pl", mods: ["backward", "a b"], note: "hello" },
    });
    expect(s.show).toEqual({ level: true, records: false, activity: true, library: true, achievements: true, favorites: true, curve: false, ranks: false, quarters: false, keyboard: false, shelf: false, service: false });
    expect(s.bests).toEqual({});
    expect(s.library).toEqual([{ s: "emma", n: 12, r: true }, { s: "persuasion", n: 0 }]);
    expect(s.ach).toEqual(["first-session", "ten-k-chars"]);
    expect(s.pinned).toEqual(["ten-k-chars"]);
    expect(s.fav).toEqual({ book: "emma", layout: "dvorak", lang: "pl", mods: ["backward"] });
  });
  it("sends nothing of a part that is off", () => {
    const s = cleanSummary({ show: { library: false, achievements: false, favorites: false, records: true, activity: true }, library: [{ s: "emma", n: 1 }], ach: ["first-session"], fav: { book: "emma" } });
    expect(s.library).toBeUndefined();
    expect(s.ach).toBeUndefined();
    expect(s.fav).toBeUndefined();
    expect(cleanSummary({ show: { achievements: false }, achievements: 367 })).not.toHaveProperty("achievements");
    expect(cleanSummary({ show: { achievements: true }, achievements: 367 }).achievements).toBe(367);
  });
  it("sends no level, measured speed or streak while Show my level and streak is off, and shows them on a page kept from before the switch", () => {
    const sent = { skill: { level: 13, xp: 7400, layout: "qwerty", input: "keyboard", wpm: 61.2 }, streakDays: 9 };
    const off = cleanSummary({ ...sent, show: { level: false, records: true } });
    expect(off).not.toHaveProperty("skill");
    expect(off).not.toHaveProperty("streakDays");
    expect(cleanSummary({ ...sent, show: { records: true } })).toMatchObject(sent);
    expect(cleanSummary(sent)).toMatchObject(sent);
  });
});

describe("public profile: the picture (release 38)", () => {
  it("keeps a picture id of the right shape and drops anything else", () => {
    expect(cleanSummary({ pic: "m:head:grin:teal" }).pic).toBe("m:head:grin:teal");
    expect(cleanSummary({ pic: "bg:twilight" }).pic).toBe("bg:twilight");
    expect(cleanSummary({ pic: "bg:cover:moby-dick" }).pic).toBe("bg:cover:moby-dick");
    expect(cleanSummary({ pic: "m:head:calm:gold:orangutan-pads" }).pic).toBe("m:head:calm:gold:orangutan-pads");
    for (const bad of ["", "hello", "m:head:grin", "https://evil.example/a.png", "bg:<script>", "m:HEAD:grin:teal", 7, null, { id: "x" }]) {
      expect(cleanSummary({ pic: bad }).pic).toBeUndefined();
    }
  });

  it("is served with the profile, shows on its leaderboard rows and friends' lists, and goes when the profile is turned off", async () => {
    const a = await signIn(), b = await signIn();
    await call("PUT", "/me/public", a.h, { profileId: PROFILE, summary: { pic: "m:whole:proud:gold" } });
    const p = await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>();
    expect(p.pic).toBe("m:whole:proud:gold");
    expect(p.summary.pic).toBe("m:whole:proud:gold");
    const row = await env.DB.prepare("SELECT pic FROM public_profiles WHERE user_id = ?").bind(a.u.id).first<any>();
    expect(row.pic).toBe("m:whole:proud:gold");

    await putEntry(a.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z");
    await putEntry(b.u.id, "time-60", "all", 80, "2026-02-01T00:00:00.000Z");
    const board = await (await call("GET", "/lb/time-60", anonHeaders())).json<any>();
    expect(board.entries.map((e: any) => e.pic)).toEqual(["m:whole:proud:gold", null]);

    await call("POST", `/friends/${a.u.handle}`, b.h);
    const fr = await (await call("GET", "/friends", b.h)).json<any>();
    expect(fr.following[0].pic).toBe("m:whole:proud:gold");

    /* Off: the row goes, and the picture with it (A10). */
    await call("DELETE", "/me/public", a.h);
    const after = await (await call("GET", "/lb/time-60", anonHeaders())).json<any>();
    expect(after.entries.map((e: any) => e.pic)).toEqual([null, null]);
    const fr2 = await (await call("GET", "/friends", b.h)).json<any>();
    /* The public page's picture goes; a friend sees the one the codename draws. */
    expect(fr2.following[0].pic).toBe(seededPicture(a.u.handle));
  });

  it("a profile published before release 38 has no picture", async () => {
    const a = await signIn();
    await env.DB.prepare("INSERT INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, ?, '{}', ?)")
      .bind(a.u.id, PROFILE, new Date().toISOString()).run();
    const p = await (await call("GET", `/u/${a.u.handle}`, anonHeaders())).json<any>();
    expect(p.pic).toBeNull();
  });
});

describe("public profile: your quarters (plans/quarters.md, Q2b)", () => {
  it("keeps a wallpaper and a flooring in their own places, and drops any other id (release 288)", () => {
    const places = (pl: Record<string, unknown>) => cleanSummary({ show: { quarters: true }, quarters: { step: 3, kind: "field", places: pl } }).quarters!.places;
    expect(places({ wallpaper: "wall-camo", flooring: "floor-herring" })).toEqual({ wallpaper: "wall-camo", flooring: "floor-herring" });
    // A flooring is not a wallpaper, and a made-up id, a number or a wall thing is dropped.
    expect(places({ wallpaper: "floor-tile", flooring: "wall-stone" })).toEqual({});
    expect(places({ wallpaper: "wall-nothing", flooring: 7 })).toEqual({});
    expect(places({ wallpaper: "wall-clock", flooring: "floor-mat" })).toEqual({});
    // The Wall and Floor places keep to their own things.
    expect(places({ wall: "wall-stone", floor: "floor-reed" })).toEqual({});
  });
  it("keeps the step, the kind, the style and each place as ids from the quarters' lists, only when it is on", () => {
    const on = cleanSummary({ show: { quarters: true }, quarters: {
      step: 2, kind: "field", style: "style-treehut", since: "2026-11-20", day: "2026-11-28", note: "hi",
      places: { shelf: "shelf-brass", floor: "shelf-bamboo", door: "not-a-thing", keyboard: "kb-nothing", wall: 7 },
    } });
    expect(on.quarters).toEqual({ step: 2, kind: "field", style: "style-treehut", places: { shelf: "shelf-brass" }, since: "2026-11-20", day: "2026-11-28" });
    // A style is for its own step of the field quarters only; an unknown kind drops the part.
    expect(cleanSummary({ show: { quarters: true }, quarters: { step: 3, kind: "field", style: "style-treehut" } }).quarters).toEqual({ step: 3, kind: "field", places: {} });
    expect(cleanSummary({ show: { quarters: true }, quarters: { step: 2, kind: "palace" } }).quarters).toBeUndefined();
    expect(cleanSummary({ show: { quarters: true }, quarters: { step: 9, kind: "tree" } }).quarters).toEqual({ step: 5, kind: "tree", places: {} });
    expect(cleanSummary({ show: { quarters: false }, quarters: { step: 2, kind: "field" } }).quarters).toBeUndefined();
  });

  it("keeps no arrangement: a layout, which the old room made, is dropped without an error (plans/back-to-2d.md, section 4)", () => {
    // A tab still open on the old site may send one; the cleaner keeps only the fields it knows.
    const layout = { v: 1, step: 3, kind: "field", things: [{ id: "desk-mug", desk: [4, 0] }, { id: "hero-desk", room: "main", at: [3, 0], r: 0 }] };
    const got = cleanSummary({ show: { quarters: true }, quarters: { step: 3, kind: "field", places: { shelf: "shelf-brass" }, layout } }).quarters!;
    expect(got).toEqual({ step: 3, kind: "field", places: { shelf: "shelf-brass" } });
    expect("layout" in got).toBe(false);
  });

  it("keeps the Art place's pictures and frame from the site's lists only, at most 50 (release 253)", () => {
    const art = (a: unknown) => cleanSummary({ show: { quarters: true }, quarters: { step: 3, kind: "field", places: { art: a } } }).quarters!.places.art;
    expect(art({ pieces: ["alps", "not-a-picture", "twilight", "alps", 7], frame: "frame-gilt", every: "hour", note: "hi" }))
      .toEqual({ pieces: ["alps", "twilight"], frame: "frame-gilt", every: "hour" });
    // An unknown frame is the free one; an unknown choice of how often is the default.
    expect(art({ pieces: ["alps"], frame: "frame-diamond", every: "weekly" })).toEqual({ pieces: ["alps"], frame: "frame-wood", every: "day" });
    // Nothing the site has, or not an object: no art.
    expect(art({ pieces: ["nope"], frame: "frame-gilt" })).toBeUndefined();
    expect(art("alps")).toBeUndefined();
    expect(art(["alps"])).toBeUndefined();
    // At most 50 pieces, each once.
    const ids = BACKGROUNDS.map((b: { id: string }) => b.id);
    expect(ids.length).toBeGreaterThan(60);
    expect((art({ pieces: [...ids.slice(0, 60), ...ids.slice(0, 5)], frame: "frame-oak", every: "visit" }) as { pieces: string[] }).pieces).toEqual(ids.slice(0, 50));
    // The other places stay as they were.
    expect(cleanSummary({ show: { quarters: true }, quarters: { step: 2, kind: "field", places: { shelf: "shelf-brass", art: { pieces: ["twilight"] } } } }).quarters!.places)
      .toEqual({ shelf: "shelf-brass", art: { pieces: ["twilight"], frame: "frame-wood", every: "day" } });
  });
});

describe("public profile: the curve and the places (release 36)", () => {
  it("keeps the curve's six lengths as numbers, only when it is on", () => {
    const on = cleanSummary({ show: { curve: true }, curve: { "1": 92.34, "5": 80, "10": "fast", "20": -3, "7": 50, "60": 999, note: 1 } });
    expect(on.show!.curve).toBe(true);
    expect(on.curve).toEqual({ "1": 92.3, "5": 80, "60": 400 });
    const off = cleanSummary({ show: { curve: false }, curve: { "1": 92 } });
    expect(off.curve).toBeUndefined();
    // A page published before release 36 has neither switch: both off.
    const old = cleanSummary({ show: { records: true, activity: true }, curve: { "1": 92 } });
    expect(old.show).toMatchObject({ curve: false, ranks: false });
    expect(old.curve).toBeUndefined();
  });

  it("adds the owner's places on the boards only when they chose them", async () => {
    const me = await signIn(), other = await signIn();
    const wk = periodOf("week", Date.now())!;
    await putEntry(me.u.id, "time-30", wk, 70, new Date().toISOString());
    await putEntry(other.u.id, "time-30", wk, 90, new Date().toISOString());
    await putEntry(me.u.id, "time-30~dvorak", wk, 70, new Date().toISOString());

    await call("PUT", "/me/public", me.h, { profileId: PROFILE, summary: { show: { records: true } } });
    const off = await (await call("GET", `/u/${me.u.handle}`, anonHeaders())).json<any>();
    expect(off.ranks).toBeUndefined();

    await call("PUT", "/me/public", me.h, { profileId: PROFILE, summary: { show: { records: true, ranks: true } } });
    const on = await (await call("GET", `/u/${me.u.handle}`, anonHeaders())).json<any>();
    expect(on.ranks.map((e: any) => [e.board, e.period, e.rank, e.total])).toEqual([["time-30", wk, 2, 2]]);
  });
});

describe("public profile: your keyboard (release 303)", () => {
  it("keeps a keyboard id only while Show my keyboard is on, and only a keyboard's id", () => {
    const kb = (show: Record<string, boolean>, keyboard: unknown) => cleanSummary({ show, keyboard }).keyboard;
    expect(kb({ keyboard: true }, "keyboard-form-60")).toBe("keyboard-form-60");
    // Off, an item that is no keyboard, or a made-up id, leaves it out.
    expect(kb({ keyboard: false }, "keyboard-form-60")).toBeUndefined();
    expect(kb({ keyboard: true }, "frame-rope")).toBeUndefined();
    expect(kb({ keyboard: true }, "keyboard-nothing")).toBeUndefined();
    expect(kb({ keyboard: true }, 7)).toBeUndefined();
    // The desk place goes with it: turned off, the quarters part no longer names the keyboard.
    const q = (on: boolean) => cleanSummary({ show: { quarters: true, keyboard: on }, quarters: { step: 3, kind: "field", places: { keyboard: "keyboard-form-60" } } }).quarters!.places;
    expect(q(true)).toEqual({ keyboard: "keyboard-form-60" });
    expect(q(false)).toEqual({});
  });
});

describe("public profile: the active build (release K7)", () => {
  const build = (show: boolean, b: unknown) => cleanSummary({ show: { keyboard: show }, build: b }).build;
  const good = { name: "Evening", settings: { form: "split", feel: "tactile", depth: "deep", legend: { size: "large", position: "front", shifted: true }, light: { mode: "wave", color: "blue", color2: "violet", brightness: "bright", speed: "fast" }, underglow: "amber" }, parts: ["keyboard-caps-olive", "keyboard-case-walnut", "keyboard-profile-round", "keyboard-artisan-gorilla", "keyboard-cable-red", "keyboard-rest-walnut", "keyboard-mat-sand", "keyboard-voice-deep", "keyboard-lights-wave"] };
  it("keeps the build only while Show my keyboard is on", () => {
    expect(build(true, good)).toEqual(good);
    expect(build(false, good)).toBeUndefined();
    expect(cleanSummary({ build: good }).build).toBeUndefined();
  });
  it("is well under 1 KB at its largest", () => {
    expect(JSON.stringify(build(true, good)).length).toBeLessThan(1024);
  });
  it("takes the name only from the site's list, never words", () => {
    expect(build(true, { ...good, name: "<b>Mine</b>" })).toBeUndefined();
    expect(build(true, { ...good, name: 7 })).toBeUndefined();
    expect(build(true, "Everyday")).toBeUndefined();
    expect(build(true, [good])).toBeUndefined();
  });
  it("drops what the schema does not allow and keeps the rest", () => {
    const b = build(true, { name: "Everyday", settings: { form: "triangle", feel: "clicky", extra: "x", legend: { size: "huge", position: "front", shifted: "yes" }, light: { mode: "disco", color: "pink", brightness: "bright" }, underglow: 5 }, parts: [] })!;
    expect(b.settings).toEqual({ feel: "clicky", legend: { position: "front" }, light: { brightness: "bright" } });
  });
  it("keeps one board and only parts the site sells, one of each kind, and nothing else", () => {
    const b = build(true, { name: "Everyday", settings: {}, parts: ["keyboard-caps-olive", "keyboard-caps-navy", "keyboard-form-60", "keyboard-form-75", "frame-rope", "keyboard-nothing", 7, "<b>", "keyboard-case-silver"] })!;
    expect(b.parts).toEqual(["keyboard-caps-olive", "keyboard-form-60", "keyboard-case-silver"]);
  });
  it("keeps a mark of 10, 50, or 100 hours, with a whole keyboard alone, and refuses any other", () => {
    const marked = (mark: unknown, parts = ["keyboard-form-60"]) => build(true, { name: "Everyday", settings: {}, parts, mark });
    for (const m of [10, 50, 100]) expect(marked(m)!.mark).toBe(m);
    for (const m of [0, 9, 11, 73, 1000, -10, 10.5, "50", "<b>", true, null, [50], { hours: 50 }]) expect(marked(m)).toEqual({ name: "Everyday", settings: {}, parts: ["keyboard-form-60"] });
    expect(marked(50, ["keyboard-caps-olive"])!.mark).toBeUndefined();
    expect(build(false, { name: "Everyday", settings: {}, parts: ["keyboard-form-60"], mark: 50 })).toBeUndefined();
  });
  it("the mark is on the page with the keyboard, and Show my keyboard off takes away one already kept", async () => {
    const { u, h } = await signIn();
    const publish = (show: boolean) => call("PUT", "/me/public", h, { profileId: PROFILE, summary: { streakDays: 1, bests: {}, achievements: 0, activity: {}, show: { keyboard: show }, build: { name: "Everyday", settings: {}, parts: ["keyboard-form-60"], mark: 100 } } });
    const seen = async () => (await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>()).summary;
    expect((await publish(true)).status).toBe(200);
    expect((await seen()).build.mark).toBe(100);
    expect((await publish(false)).status).toBe(200);
    expect((await seen()).build).toBeUndefined();
    const kept = await env.DB.prepare("SELECT summary FROM public_profiles WHERE user_id = ?").bind(u.id).first<{ summary: string }>();
    expect(kept!.summary).not.toMatch(/mark|keyboard-form-60/);
  });
  it("reads a sold light the build does not wear as Steady", () => {
    const b = build(true, { name: "Everyday", settings: { light: { mode: "ripple", color: "blue" } }, parts: [] })!;
    expect(b.settings).toEqual({ light: { color: "blue" } });
    const worn = build(true, { name: "Everyday", settings: { light: { mode: "ripple" } }, parts: ["keyboard-lights-ripple"] })!;
    expect(worn.settings).toEqual({ light: { mode: "ripple" } });
  });
  it("reaches the public page through publish and GET /u/:handle", async () => {
    const { u, h } = await signIn();
    const summary = { streakDays: 1, bests: {}, achievements: 0, activity: {}, show: { keyboard: true }, build: good };
    expect((await call("PUT", "/me/public", h, { profileId: PROFILE, summary })).status).toBe(200);
    const p = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(p.summary.build).toEqual(good);
  });
});

describe("public profile: the pet (release 308, WQ9)", () => {
  const pet = (places: Record<string, unknown>, look?: unknown, show = true) => cleanSummary({ show: { quarters: show }, quarters: { step: 3, kind: "field", places, pet: look } }).quarters;
  it("keeps the pet in the Pet's bed place with its looks, each from the site's lists", () => {
    const q = pet({ pet: "animal-cat" }, { name: "Pepper", coat: "plain", home: "cushion", cloth: "stars", collar: "blue" })!;
    expect(q.places).toEqual({ pet: "animal-cat" });
    expect(q.pet).toEqual({ name: "Pepper", coat: "plain", home: "cushion", cloth: "stars", collar: "blue" });
  });
  it("replaces a name that is not on the list, a coat, a home or a cloth that is not offered, and a home the pet does not live in", () => {
    const q = pet({ pet: "animal-dog" }, { name: "Hotdog <b>", coat: "plaid", home: "tank", cloth: "lava", collar: "ultraviolet" })!;
    expect(q.pet!.name).not.toBe("Hotdog <b>");
    expect(q.pet).toMatchObject({ cloth: "teal" });
    expect(q.pet!.home).not.toBe("tank");
    expect(q.pet!.coat).not.toBe("plaid");
  });
  it("has no pet part with no pet in the place, and none when Show my room is off", () => {
    expect(pet({ shelf: "shelf-brass" }, { name: "Pepper" })!.pet).toBeUndefined();
    expect(pet({ pet: "pet-dog" }, { name: "Pepper" })!.pet).toBeUndefined();
    expect(pet({ pet: "animal-cat" }, { name: "Pepper" }, false)).toBeUndefined();
  });
  it("keeps an earned pet too, since it is counted from the profile and not bought", () => {
    expect(pet({ pet: "animal-owl" }, {})!.places).toEqual({ pet: "animal-owl" });
  });
});

describe("public profile: your service points (release 323)", () => {
  const rows = async (userId: string, week: string) => {
    const at = new Date().toISOString();
    await env.DB.batch([
      env.DB.prepare("INSERT OR REPLACE INTO service_points (period, user_id, pts, ms, runs, at) VALUES (?, ?, 1840, 1900000, 12, ?)").bind(week, userId, at),
      env.DB.prepare("INSERT OR REPLACE INTO service_points (period, user_id, pts, ms, runs, at) VALUES ('all', ?, 52300, 54000000, 400, ?)").bind(userId, at),
    ]);
  };
  it("keeps the switch as a part, on unless the person turned it off", () => {
    expect(cleanSummary({ show: { service: true } }).show!.service).toBe(true);
    expect(cleanSummary({ show: { service: false } }).show!.service).toBe(false);
    expect(cleanSummary({ show: {} }).show!.service).toBe(false);
  });
  it("adds this week's and all time's points, from the service's own count, only while Show my service points is on", async () => {
    const { weekOf } = await import("../../../src/assets/js/engine/service.js");
    const { ensureService } = await import("../src/lb/service.js");
    const { u, h } = await signIn();
    await ensureService(env);
    await rows(u.id, weekOf(Date.now()));
    const put = (service: boolean) => call("PUT", "/me/public", h, { profileId: PROFILE, summary: { streakDays: 1, show: { service } } });
    expect((await put(true)).status).toBe(200);
    const on = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(on.service).toEqual({ week: 1840, all: 52300 });
    // A figure the browser publishes is never read: only the service's own rows are.
    expect((await put(false)).status).toBe(200);
    const off = await (await call("GET", `/u/${u.handle}`, anonHeaders())).json<any>();
    expect(off.service).toBeUndefined();
    // Nothing counted yet reads as zero, not as missing.
    const other = await signIn();
    await call("PUT", "/me/public", other.h, { profileId: "11111111-2222-4333-8444-666666666666", summary: { streakDays: 1, show: { service: true } } });
    const none = await (await call("GET", `/u/${other.u.handle}`, anonHeaders())).json<any>();
    expect(none.service).toEqual({ week: 0, all: 0 });
  });
});

describe("migration 0091 starts every quarters fresh (plans/back-to-2d.md, section 4)", () => {
  /* The statement the migration runs, as the test pool read it. */
  const migration = ((env as any).TEST_MIGRATIONS as { name: string; queries: string[] }[]).find((m) => m.name.startsWith("0091_"))!;
  const sql = migration.queries.find((q) => q.includes("UPDATE public_profiles"))!;
  const put = (id: string, summary: unknown) => env.DB.prepare("INSERT OR REPLACE INTO public_profiles (user_id, profile_id, summary, updated_at) VALUES (?, ?, ?, ?)").bind(id, PROFILE, JSON.stringify(summary), "2026-12-01T00:00:00.000Z");
  const read = async (id: string) => JSON.parse((await env.DB.prepare("SELECT summary FROM public_profiles WHERE user_id = ?").bind(id).first<{ summary: string }>())!.summary);

  it("removes the layout and the pet, empties the places, and keeps the rest, rows with no quarters included", async () => {
    const a = await signIn(), b = await signIn();
    await env.DB.batch([
      put(a.u.id, { streakDays: 3, quarters: { step: 3, kind: "field", style: "style-treehut", places: { shelf: "shelf-brass" }, pet: { name: "Biscuit" }, layout: { v: 1, step: 3, things: [] }, since: "2026-11-20", day: "2026-11-28" } }),
      put(b.u.id, { streakDays: 5 }),
    ]);
    await env.DB.prepare(sql).run();
    expect(await read(a.u.id)).toEqual({ streakDays: 3, quarters: { step: 3, kind: "field", style: "style-treehut", places: {}, since: "2026-11-20", day: "2026-11-28" } });
    expect(await read(b.u.id)).toEqual({ streakDays: 5 });
    // Its time is not moved, and running it again changes nothing.
    expect((await env.DB.prepare("SELECT updated_at FROM public_profiles WHERE user_id = ?").bind(a.u.id).first<{ updated_at: string }>())!.updated_at).toBe("2026-12-01T00:00:00.000Z");
    await env.DB.prepare(sql).run();
    expect((await read(a.u.id)).quarters.places).toEqual({});
  });
});
