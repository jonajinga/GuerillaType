import { env } from "cloudflare:test";
import { seededPicture } from "../../../src/assets/js/util/default-picture.js";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { DAILY_SENDS } from "../src/social/inbox.js";
import { DAILY_EVENTS } from "../src/social/feed.js";
import { MAX_MEMBERS, weekOf } from "../src/social/groups.js";
import { call, clearAll, signIn } from "./social-helpers.js";
import { PHRASES } from "../../../src/assets/js/social/phrases.js";

/* The friends feed, phrases sent from a friend's sheet, and friend
   groups (release 39; plans/boards.md, F1 to F8 and Limits). */

beforeEach(clearAll);

const DAY = 86_400_000;
type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
const feed = async (a: Who) => (await call("GET", "/feed", a.h)).json<any>();
const share = (a: Who, p: Record<string, boolean>) => call("PUT", "/feed/prefs", a.h, p);
const best = (a: Who, wpm = 92) => call("POST", "/feed", a.h, { kind: "best", wpm, mode: "time" });
const groups = async (a: Who) => (await call("GET", "/groups", a.h)).json<any>();

describe("the friends feed", () => {
  it("shares from the start, until the one switch is off, then the kinds beneath it", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    const first = await feed(a);
    // Every switch starts on (the owner, 23 November 2026).
    expect(first.prefs).toEqual({ share: true, best: true, book: true, badge: true });
    await share(a, { share: false });
    expect((await best(a)).status).toBe(200);
    expect((await feed(b)).events).toEqual([]);

    await share(a, { share: true, book: false });
    await best(a, 92.456);
    await call("POST", "/feed", a.h, { kind: "book", id: "moby-dick" });
    await call("POST", "/feed", a.h, { kind: "badge", id: "first-run" });
    const seen = (await feed(b)).events;
    expect(seen.map((e: any) => e.kind).sort()).toEqual(["badge", "best"]);
    expect(seen.find((e: any) => e.kind === "best")).toMatchObject({ from: a.u.handle, data: { wpm: 92.46, mode: "time" } });
  });

  it("shows events only to friends whom neither has blocked", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    await call("POST", `/friends/${a.u.handle}`, c.h);   // c follows a; not returned
    await share(a, { share: true });
    await best(a);
    expect((await feed(b)).events).toHaveLength(1);
    expect((await feed(c)).events).toHaveLength(0);
    await call("POST", `/blocks/${a.u.handle}`, b.h);
    expect((await feed(b)).events).toHaveLength(0);
  });

  it("reads Share with friends saved off before everything started on as on, unless set since", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await env.DB.prepare(`INSERT INTO feed_prefs (user_id, share, best, book, badge, at) VALUES (?, 0, 0, 1, 1, ?)`)
      .bind(a.u.id, "2026-11-20T00:00:00.000Z").run();
    // best was turned off by the person (its old default was on); share was never touched.
    expect((await feed(a)).prefs).toEqual({ share: true, best: false, book: true, badge: true });
    await call("POST", "/feed", a.h, { kind: "badge", id: "first-run" });
    expect((await feed(b)).events.map((e: any) => e.kind)).toEqual(["badge"]);
    await share(a, { share: false });
    expect((await feed(a)).prefs.share).toBe(false);
    expect((await feed(b)).events).toEqual([]);
  });

  it("deletes one's events when the switch or a kind goes off", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await share(a, { share: true });
    await best(a);
    await call("POST", "/feed", a.h, { kind: "badge", id: "first-run" });
    await share(a, { badge: false });
    expect((await feed(b)).events.map((e: any) => e.kind)).toEqual(["best"]);
    await share(a, { share: false });
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM feed_events WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("refuses what the site does not make and keeps 20 a day", async () => {
    const a = await signIn();
    await share(a, { share: true });
    expect((await call("POST", "/feed", a.h, { kind: "note", text: "hello" })).status).toBe(400);
    expect((await call("POST", "/feed", a.h, { kind: "book", id: "Not An Id!" })).status).toBe(400);
    expect((await call("POST", "/feed", a.h, { kind: "best", wpm: 9000 })).status).toBe(400);
    for (let i = 0; i < DAILY_EVENTS + 3; i++) expect((await best(a, 50 + i)).status).toBe(200);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM feed_events WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(n?.n).toBe(DAILY_EVENTS);
  });

  it("is swept 14 days after an event was made", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await share(a, { share: true });
    await best(a);
    await best(a, 80);
    await env.DB.prepare("UPDATE feed_events SET at = ? WHERE rowid = (SELECT MIN(rowid) FROM feed_events)")
      .bind(new Date(Date.now() - 15 * DAY).toISOString()).run();
    expect((await feed(b)).events).toHaveLength(1);
    await runSweep(env);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM feed_events").first<{ n: number }>();
    expect(n?.n).toBe(1);
  });

  it("lets a person delete one of their own events", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await share(a, { share: true });
    await best(a);
    const [e] = (await feed(b)).events;
    expect((await call("DELETE", `/feed/${e.id}`, b.h)).status).toBe(200);   // not b's: nothing happens
    expect((await feed(b)).events).toHaveLength(1);
    await call("DELETE", `/feed/${e.id}`, a.h);
    expect((await feed(b)).events).toHaveLength(0);
  });
});

describe("phrases from a friend's sheet", () => {
  it("has all fifteen phrases, none with an exclamation mark", () => {
    expect(PHRASES).toHaveLength(15);
    expect(PHRASES.every((p: string) => !p.includes("!"))).toBe(true);
  });

  it("sends a phrase to a friend with reactions on, and to nobody else", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    await call("PUT", "/inbox/prefs", b.h, { reactions: false });
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 6 })).status).toBe(409);
    await call("PUT", "/inbox/prefs", b.h, { reactions: true });
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 99 })).status).toBe(400);
    expect((await call("POST", "/inbox/phrase", a.h, { to: c.u.handle, phrase: 6 })).status).toBe(404);
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 6 })).status).toBe(200);
    const inbox = await (await call("GET", "/inbox", b.h)).json<any>();
    expect(inbox.notices[0]).toMatchObject({ kind: "phrase", from: a.u.handle, data: { phrase: 6 } });
  });

  it("shares the day's 20 sends with race notices", async () => {
    const a = await signIn(), b = await signIn();
    await friends(a, b);
    await call("PUT", "/inbox/prefs", b.h, { reactions: true });
    for (let i = 0; i < DAILY_SENDS - 1; i++) {
      await call("POST", "/inbox/race", a.h, { to: b.u.handle, wpm: 70, acc: 97, theirs: 60 });
    }
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 0 })).status).toBe(200);
    expect((await call("POST", "/inbox/phrase", a.h, { to: b.u.handle, phrase: 0 })).status).toBe(429);
  });
});

describe("friend groups", () => {
  it("names a group, invites a friend, and shows members' handles and time this week", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await friends(a, b);
    const made = await (await call("POST", "/groups", a.h)).json<any>();
    expect(made.name).toMatch(/^[A-Z][a-z]+ [A-Z][a-z]+$/);
    expect((await call("POST", `/groups/${made.id}/invite`, a.h, { to: c.u.handle })).status).toBe(404);
    expect((await call("POST", `/groups/${made.id}/invite`, a.h, { to: b.u.handle })).status).toBe(200);

    const invited = await groups(b);
    expect(invited.groups).toEqual([]);
    expect(invited.invites).toEqual([{ id: made.id, name: made.name, from: a.u.handle }]);
    expect((await groups(a)).groups[0].invited).toEqual([b.u.handle]);

    // Time is kept only for someone in a group.
    expect((await (await call("PUT", "/groups/time", b.h, { secs: 600 })).json<any>()).kept).toBe(false);
    expect((await call("POST", `/groups/${made.id}/join`, b.h)).status).toBe(200);
    await call("PUT", "/groups/time", b.h, { secs: 1800.4 });
    await call("PUT", "/groups/time", a.h, { secs: 900 });
    const seen = await groups(a);
    expect(seen.week).toBe(weekOf());
    // Camps (release camps): members by codename, never ranked by time.
    expect(seen.groups[0].members).toEqual([
      { handle: b.u.handle, pic: seededPicture(b.u.handle), secs: null, me: false },
      { handle: a.u.handle, pic: seededPicture(a.u.handle), secs: 900, me: true },
    ].sort((x, y) => (x.handle < y.handle ? -1 : 1)));
    expect((await groups(b)).groups[0].invited).toBeUndefined();
  });

  it("lets only the maker invite, remove and close; anyone may leave", async () => {
    const a = await signIn(), b = await signIn(), d = await signIn();
    await friends(a, b);
    await friends(b, d);
    const { id } = await (await call("POST", "/groups", a.h)).json<any>();
    await call("POST", `/groups/${id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${id}/join`, b.h);
    expect((await call("POST", `/groups/${id}/invite`, b.h, { to: d.u.handle })).status).toBe(403);
    expect((await call("DELETE", `/groups/${id}/members/${a.u.handle}`, b.h)).status).toBe(403);

    await call("DELETE", `/groups/${id}`, b.h);   // b leaves
    expect((await groups(b)).groups).toEqual([]);
    expect((await groups(a)).groups[0].members).toHaveLength(1);

    await call("DELETE", `/groups/${id}`, a.h);   // a closes it
    expect((await groups(a)).groups).toEqual([]);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM friend_groups").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("holds up to eight people and a block takes each out of the other's groups", async () => {
    const a = await signIn();
    const { id } = await (await call("POST", "/groups", a.h)).json<any>();
    const others: Who[] = [];
    for (let i = 0; i < MAX_MEMBERS; i++) {
      const o = await signIn();
      await friends(a, o);
      others.push(o);
    }
    for (let i = 0; i < MAX_MEMBERS - 1; i++) {
      expect((await call("POST", `/groups/${id}/invite`, a.h, { to: others[i]!.u.handle })).status).toBe(200);
    }
    expect((await call("POST", `/groups/${id}/invite`, a.h, { to: others[MAX_MEMBERS - 1]!.u.handle })).status).toBe(409);

    await call("POST", `/groups/${id}/join`, others[0]!.h);
    await call("POST", `/blocks/${a.u.handle}`, others[0]!.h);
    expect((await groups(others[0]!)).groups).toEqual([]);
    expect((await groups(a)).groups[0].members.map((m: any) => m.handle)).toEqual([a.u.handle]);
  });

  it("sweeps a week's time two weeks after its week began", async () => {
    const a = await signIn();
    await call("POST", "/groups", a.h);
    await call("PUT", "/groups/time", a.h, { secs: 60 });
    await env.DB.prepare("INSERT INTO week_time (user_id, week, secs, at) VALUES (?, ?, 1, ?)")
      .bind(a.u.id, weekOf(Date.now() - 21 * DAY), new Date().toISOString()).run();
    await runSweep(env);
    const rows = await env.DB.prepare("SELECT week FROM week_time WHERE user_id = ?").bind(a.u.id).all<{ week: string }>();
    expect(rows.results.map((r) => r.week)).toEqual([weekOf()]);
  });
});
