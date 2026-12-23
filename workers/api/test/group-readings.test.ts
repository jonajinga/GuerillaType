import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { addWeeks, scheduleAt } from "../src/social/group-readings.js";
import { weekOf } from "../src/social/groups.js";
import { call, clearAll, signIn } from "./social-helpers.js";

/* Group reading schedules (release 66; plans/boards.md, "Release 66,
   group reading schedules"): the maker picks a book, a chapter opens
   each Monday (UTC), each member's own device says how far they have
   typed, only members see it, and the group earns a mark when every
   member it has then has typed the book to its end. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const friends = async (a: Who, b: Who) => {
  await call("POST", `/friends/${b.u.handle}`, a.h);
  await call("POST", `/friends/${a.u.handle}`, b.h);
};
async function groupOf(maker: Who, ...others: Who[]) {
  const g = await (await call("POST", "/groups", maker.h)).json<any>();
  for (const o of others) {
    await friends(maker, o);
    await call("POST", `/groups/${g.id}/invite`, maker.h, { to: o.u.handle });
    await call("POST", `/groups/${g.id}/join`, o.h);
  }
  return g as { id: string; name: string };
}
const startReading = (a: Who, groupId: string, body: Record<string, unknown> = {}) =>
  call("POST", `/groups/${groupId}/reading`, a.h, { book: "the-39-steps", chapters: 10, starts: weekOf(), ...body });
const readings = async (a: Who) => (await call("GET", "/groups/readings", a.h)).json<any>();
const progress = (a: Who, book: string, ch: number, done?: boolean) =>
  call("PUT", "/groups/reading/progress", a.h, { book, ch, ...(done === undefined ? {} : { done }) });
const inbox = async (a: Who) => (await call("GET", "/inbox", a.h)).json<any>();

describe("the schedule", () => {
  it("opens one chapter each Monday (UTC), and earlier chapters stay open", () => {
    const starts = "2026-11-16"; // a Monday
    const at = (iso: string) => scheduleAt(starts, 3, Date.parse(iso));
    expect(at("2026-11-15T23:59:59Z")).toEqual({ week: 0, open: 0, next: "2026-11-16", last: "2026-11-30" });
    expect(at("2026-11-16T00:00:00Z")).toEqual({ week: 1, open: 1, next: "2026-11-23", last: "2026-11-30" });
    expect(at("2026-11-22T23:59:59Z")).toMatchObject({ week: 1, open: 1 });
    expect(at("2026-11-23T00:00:00Z")).toMatchObject({ week: 2, open: 2, next: "2026-11-30" });
    expect(at("2026-11-30T12:00:00Z")).toMatchObject({ week: 3, open: 3, next: null });
    expect(at("2027-01-04T12:00:00Z")).toMatchObject({ week: 8, open: 3, next: null });
    expect(addWeeks("2026-12-28", 1)).toBe("2027-01-04");
  });
});

describe("starting a reading", () => {
  it("is the maker's, needs two members, and one open at a time", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a);
    let r = await startReading(a, g.id);
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("alone");
    await friends(a, b);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: b.u.handle });
    await call("POST", `/groups/${g.id}/join`, b.h);
    r = await startReading(b, g.id);
    expect(r.status).toBe(403);
    r = await startReading(a, g.id);
    expect(r.status).toBe(200);
    const v = await r.json<any>();
    expect(v).toMatchObject({ book: "the-39-steps", chapters: 10, starts: weekOf(), week: 1, open: 1, next: addWeeks(weekOf(), 1), last: addWeeks(weekOf(), 9) });
    expect(v.members.map((m: any) => [m.handle, m.ch, m.done, m.me])).toEqual([
      [a.u.handle, null, false, true],
      [b.u.handle, null, false, false],
    ]);
    r = await startReading(a, g.id, { book: "walden" });
    expect(r.status).toBe(409);
    expect((await r.json<any>()).error).toBe("open");
  });

  it("starts this week or next, with a book of the library and its chapters", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    expect((await startReading(a, g.id, { starts: addWeeks(weekOf(), 2) })).status).toBe(400);
    expect((await startReading(a, g.id, { starts: addWeeks(weekOf(), -1) })).status).toBe(400);
    expect((await startReading(a, g.id, { book: "../etc" })).status).toBe(400);
    expect((await startReading(a, g.id, { chapters: 0 })).status).toBe(400);
    expect((await startReading(a, g.id, { chapters: 2.5 })).status).toBe(400);
    const r = await startReading(a, g.id, { starts: addWeeks(weekOf(), 1) });
    expect(r.status).toBe(200);
    expect(await r.json<any>()).toMatchObject({ week: 0, open: 0, next: addWeeks(weekOf(), 1) });
  });

  it("sends nothing to anyone", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    const before = (await inbox(b)).notices.length;
    await startReading(a, g.id);
    await progress(a, "the-39-steps", 2);
    expect((await inbox(b)).notices.length).toBe(before);
  });
});

describe("progress", () => {
  it("is each member's own, kept only in an open reading of that book, and never moves back", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b);
    let r = await (await progress(a, "the-39-steps", 1)).json<any>();
    expect(r.kept).toBe(false);
    await startReading(a, g.id);
    r = await (await progress(a, "walden", 1)).json<any>();
    expect(r.kept).toBe(false);
    r = await (await progress(a, "the-39-steps", 3)).json<any>();
    expect(r.kept).toBe(true);
    await progress(a, "the-39-steps", 1);
    expect((await progress(c, "the-39-steps", 5)).status).toBe(200);
    const seen = (await readings(b)).readings[0].reading.members;
    expect(seen.map((m: any) => [m.handle, m.ch, m.me])).toEqual([
      [b.u.handle, null, true],
      [a.u.handle, 3, false],
    ]);
    expect(seen.some((m: any) => m.handle === c.u.handle)).toBe(false);
    expect((await progress(a, "the-39-steps", -1)).status).toBe(400);
    expect((await progress(a, "the-39-steps", 1, "yes" as unknown as boolean)).status).toBe(400);
  });

  it("shows only to members of the group", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b);
    await startReading(a, g.id);
    await progress(a, "the-39-steps", 4);
    expect((await readings(c)).readings).toEqual([]);
    // Invited, not joined: still nothing.
    await friends(a, c);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: c.u.handle });
    expect((await readings(c)).readings).toEqual([]);
    // Signed out: nothing at all.
    expect((await call("GET", "/groups/readings")).status).toBe(401);
    // A member blocked by the viewer is left out of the viewer's list.
    await call("POST", `/blocks/${b.u.handle}`, c.h);
    await call("POST", `/groups/${g.id}/join`, c.h);
    const seen = (await readings(c)).readings[0];
    expect(seen.reading.members.map((m: any) => m.handle).sort()).toEqual([a.u.handle, c.u.handle].sort());
  });
});

describe("the mark", () => {
  it("is earned when every member has typed the book to its end", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await startReading(a, g.id, { chapters: 3 });
    await progress(a, "the-39-steps", 2, true);
    let box = (await readings(b)).readings[0];
    expect(box.reading.members.find((m: any) => m.handle === a.u.handle)).toMatchObject({ ch: 2, done: true });
    expect(box.marks).toEqual([]);
    await progress(b, "the-39-steps", 2, true);
    box = (await readings(a)).readings[0];
    expect(box.reading).toBeNull();
    expect(box.marks).toHaveLength(1);
    expect(box.marks[0].book).toBe("the-39-steps");
    // Its progress is gone; the mark stays; a new book may start.
    const left = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_reading_progress").first<{ n: number }>();
    expect(left?.n).toBe(0);
    expect((await startReading(a, g.id, { book: "walden" })).status).toBe(200);
    expect((await readings(b)).readings[0].marks).toHaveLength(1);
  });

  it("is not held back by a member who leaves", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    await startReading(a, g.id, { chapters: 3 });
    await progress(a, "the-39-steps", 2, true);
    await progress(b, "the-39-steps", 2, true);
    await progress(c, "the-39-steps", 0);
    expect((await readings(a)).readings[0].reading).not.toBeNull();
    await call("DELETE", `/groups/${g.id}`, c.h);
    const box = (await readings(a)).readings[0];
    expect(box.reading).toBeNull();
    expect(box.marks).toHaveLength(1);
  });

  it("waits for a member who joins while the group is reading", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b);
    await startReading(a, g.id, { chapters: 3 });
    await progress(a, "the-39-steps", 2, true);
    await friends(a, c);
    await call("POST", `/groups/${g.id}/invite`, a.h, { to: c.u.handle });
    await call("POST", `/groups/${g.id}/join`, c.h);
    await progress(b, "the-39-steps", 2, true);
    expect((await readings(a)).readings[0].reading).not.toBeNull();
    await progress(c, "the-39-steps", 2, true);
    expect((await readings(a)).readings[0].marks).toHaveLength(1);
  });
});

describe("stopping and closing", () => {
  it("lets only the maker stop a reading, which deletes it and its progress", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await startReading(a, g.id);
    await progress(b, "the-39-steps", 4);
    expect((await call("DELETE", `/groups/${g.id}/reading`, b.h)).status).toBe(403);
    expect((await call("DELETE", `/groups/${g.id}/reading`, a.h)).status).toBe(200);
    expect((await readings(b)).readings[0].reading).toBeNull();
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_reading_progress").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });

  it("deletes a member's progress when they are removed, and everything when the group closes", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    const g = await groupOf(a, b, c);
    await startReading(a, g.id);
    await progress(b, "the-39-steps", 4);
    await progress(c, "the-39-steps", 2);
    await call("DELETE", `/groups/${g.id}/members/${b.u.handle}`, a.h);
    const rows = await env.DB.prepare("SELECT user_id FROM group_reading_progress").all<{ user_id: string }>();
    expect(rows.results.map((r) => r.user_id)).toEqual([c.u.id]);
    /* The others are gone by now: a camp with someone in it stays. */
    await env.DB.prepare("DELETE FROM group_members WHERE group_id = ?1 AND user_id != (SELECT owner_id FROM friend_groups WHERE id = ?1)").bind(g.id).run();
    await call("DELETE", `/groups/${g.id}`, a.h);
    const left = await env.DB.prepare("SELECT (SELECT COUNT(*) FROM group_readings) + (SELECT COUNT(*) FROM group_reading_progress) AS n").first<{ n: number }>();
    expect(left?.n).toBe(0);
  });

  it("deletes progress between two people when one blocks the other", async () => {
    const a = await signIn(), b = await signIn();
    const g = await groupOf(a, b);
    await startReading(a, g.id);
    await progress(b, "the-39-steps", 4);
    await call("POST", `/blocks/${b.u.handle}`, a.h);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM group_reading_progress").first<{ n: number }>();
    expect(n?.n).toBe(0);
  });
});

