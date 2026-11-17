import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { runSweep } from "../src/sweep.js";
import { REPORT_AFTER_REMOVAL_DAYS, REPORT_KEEP_DAYS, sweepReports } from "../src/lb/reports.js";
import { anonHeaders, call, clearAll, honestSubmission, putEntry, signIn } from "./social-helpers.js";

/* Release 89 (plans/boards.md, "Release 89, reports kept and caches
   cleared"): how long a report on an entry is kept, and what Remove my
   entries leaves in any cache. */

beforeEach(clearAll);

const DAY = 86_400_000;
const MIN = 60_000;
const ago = (ms: number) => new Date(Date.now() - ms).toISOString();

const report = (h: Record<string, string>, handle: string, reason = "bot") =>
  call("POST", "/lb/report", h, { board: "time-60", period: "all", handle, reason });

const flags = async () =>
  (await env.DB.prepare("SELECT user_id, reporter_id, reason, at, entry_gone_at FROM lb_flags ORDER BY at").all<any>()).results;

/* A report written straight into the table, made `madeAgo` before now,
   about an entry removed `goneAgo` before now (null: still standing). */
async function putFlag(userId: string, reporterId: string, madeAgo: number, goneAgo: number | null, period = "all") {
  await env.DB.prepare(
    `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at, entry_gone_at) VALUES ('time-60', ?, ?, ?, 'bot', ?, ?)`,
  ).bind(period, userId, reporterId, ago(madeAgo), goneAgo === null ? null : ago(goneAgo)).run();
}

describe("a report's retention", () => {
  it("is 180 days from the report and 30 days from the entry's removal", () => {
    expect(REPORT_KEEP_DAYS).toBe(180);
    expect(REPORT_AFTER_REMOVAL_DAYS).toBe(30);
  });

  it("Remove my entries marks the reports on my entries, and only mine, and keeps them", async () => {
    const me = await signIn(), other = await signIn(), reporter = await signIn();
    await putEntry(me.u.id, "time-60", "all", 100, "2026-02-01T00:00:00.000Z");
    await putEntry(other.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z");
    expect((await report(reporter.h, me.u.handle)).status).toBe(200);
    expect((await report(reporter.h, other.u.handle)).status).toBe(200);
    expect((await flags()).every((f: any) => f.entry_gone_at === null)).toBe(true);

    const before = Date.now();
    expect((await call("DELETE", "/lb/me", me.h)).status).toBe(200);
    const rows = await flags();
    expect(rows).toHaveLength(2);
    const mine = rows.find((f: any) => f.user_id === me.u.id);
    const theirs = rows.find((f: any) => f.user_id === other.u.id);
    expect(Date.parse(mine.entry_gone_at)).toBeGreaterThanOrEqual(before - 1000);
    expect(theirs.entry_gone_at).toBeNull();

    // Removing again does not move the time on: the first removal counts.
    await env.DB.prepare("UPDATE lb_flags SET entry_gone_at = ? WHERE user_id = ?").bind(ago(5 * DAY), me.u.id).run();
    await call("DELETE", "/lb/me", me.h);
    const again = (await flags()).find((f: any) => f.user_id === me.u.id);
    expect(Date.parse(again.entry_gone_at)).toBeLessThan(Date.now() - 4 * DAY);
  });

  it("the sweep deletes a report on a removed entry 30 days after the removal, not before", async () => {
    const t = await signIn();
    const keep = await signIn(), drop = await signIn(), standing = await signIn();
    await putFlag(t.u.id, keep.u.id, 40 * DAY, 30 * DAY - MIN);
    await putFlag(t.u.id, drop.u.id, 40 * DAY, 30 * DAY + MIN);
    await putFlag(t.u.id, standing.u.id, 40 * DAY, null);
    await runSweep(env);
    const left = (await flags()).map((f: any) => f.reporter_id).sort();
    expect(left).toEqual([keep.u.id, standing.u.id].sort());
  });

  it("the sweep deletes any report 180 days after it was made, not before, the entry standing or not", async () => {
    const t = await signIn();
    const keep = await signIn(), drop = await signIn(), dropGone = await signIn(), keepGone = await signIn();
    await putFlag(t.u.id, keep.u.id, 180 * DAY - MIN, null);
    await putFlag(t.u.id, drop.u.id, 180 * DAY + MIN, null);
    // Removed a day ago, so inside its 30 days, but made 180 days ago.
    await putFlag(t.u.id, dropGone.u.id, 180 * DAY + MIN, DAY);
    await putFlag(t.u.id, keepGone.u.id, 180 * DAY - MIN, DAY);
    await runSweep(env);
    const left = (await flags()).map((f: any) => f.reporter_id).sort();
    expect(left).toEqual([keep.u.id, keepGone.u.id].sort());
  });

  it("sweeps in bounded batches", async () => {
    const t = await signIn();
    const reporters = [await signIn(), await signIn(), await signIn()];
    for (const r of reporters) await putFlag(t.u.id, r.u.id, 200 * DAY, null);
    expect(await sweepReports(env, Date.now(), 2)).toBe(2);
    expect(await sweepReports(env, Date.now(), 2)).toBe(1);
    expect(await flags()).toHaveLength(0);
  });

  it("reporting the entry again, once it stands again, makes the report anew", async () => {
    const t = await signIn(), r = await signIn();
    await putFlag(t.u.id, r.u.id, 100 * DAY, 20 * DAY);
    await putEntry(t.u.id, "time-60", "all", 100, "2026-02-01T00:00:00.000Z");
    expect((await report(r.h, t.u.handle, "impossible")).status).toBe(200);
    const [f] = await flags();
    expect(f.reason).toBe("impossible");
    expect(f.entry_gone_at).toBeNull();
    expect(Date.parse(f.at)).toBeGreaterThan(Date.now() - MIN);
  });

  it("deleting the reported account deletes the reports on it at once, and deleting a reporter's deletes theirs", async () => {
    const target = await signIn(), reporter = await signIn(), other = await signIn();
    await putEntry(target.u.id, "time-60", "all", 100, "2026-02-01T00:00:00.000Z");
    await putEntry(other.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z");
    await report(reporter.h, target.u.handle);
    await report(reporter.h, other.u.handle);
    await report(target.h, other.u.handle);
    expect(await flags()).toHaveLength(3);
    expect((await call("DELETE", "/auth/account", target.h)).status).toBe(200);
    const left = await flags();
    expect(left).toHaveLength(1);
    expect([left[0].user_id, left[0].reporter_id]).toEqual([other.u.id, reporter.u.id]);
    expect((await call("DELETE", "/auth/account", reporter.h)).status).toBe(200);
    expect(await flags()).toHaveLength(0);
  });
});

describe("before migration 0053 is applied", () => {
  it("reporting, Remove my entries and the sweep still work, keeping a report to its 180 days", async () => {
    await env.DB.batch([
      env.DB.prepare("DROP INDEX IF EXISTS idx_lb_flags_gone"),
      env.DB.prepare("ALTER TABLE lb_flags DROP COLUMN entry_gone_at"),
    ]);
    try {
      const me = await signIn(), r = await signIn(), old = await signIn();
      await putEntry(me.u.id, "time-60", "all", 100, "2026-02-01T00:00:00.000Z");
      expect((await report(r.h, me.u.handle)).status).toBe(200);
      expect((await report(r.h, me.u.handle, "other")).status).toBe(200);
      expect((await call("DELETE", "/lb/me", me.h)).status).toBe(200);
      await env.DB.prepare(
        `INSERT INTO lb_flags (board, period, user_id, reporter_id, reason, at) VALUES ('time-60', 'all', ?, ?, 'bot', ?)`,
      ).bind(me.u.id, old.u.id, ago(180 * DAY + MIN)).run();
      await runSweep(env);
      const left = (await env.DB.prepare("SELECT reporter_id, reason FROM lb_flags").all<any>()).results;
      expect(left).toEqual([{ reporter_id: r.u.id, reason: "other" }]);
    } finally {
      await env.DB.batch([
        env.DB.prepare("ALTER TABLE lb_flags ADD COLUMN entry_gone_at TEXT"),
        env.DB.prepare("CREATE INDEX IF NOT EXISTS idx_lb_flags_gone ON lb_flags(entry_gone_at)"),
      ]);
    }
  });
});

describe("caches, after Remove my entries", () => {
  it("a proof is kept by no cache, and is gone for everyone the moment its entry is removed", async () => {
    const { u, h } = await signIn();
    expect((await (await call("POST", "/lb/submit", h, (await honestSubmission(u.id, "time-15")).body)).json<any>()).accepted).toBe(true);
    const path = `/lb/time-15/proof/${u.handle}?period=all`;
    const r = await call("GET", path, anonHeaders());
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("no-store");
    expect((await call("DELETE", "/lb/me", h)).status).toBe(200);
    expect((await call("GET", path, anonHeaders())).status).toBe(404);
  });

  it("an answer that lists entries may be kept by the browser that asked, for a minute, and by no shared cache", async () => {
    const a = await signIn();
    await putEntry(a.u.id, "time-60", "all", 90, "2026-02-01T00:00:00.000Z");
    const paths = ["/lb/time-60", "/lb/hub", "/lb/hour", "/lb/improved?board=time-60", "/rating", "/lb/time-typed", "/lb/skill"];
    for (const p of paths) {
      const r = await call("GET", p, anonHeaders());
      expect(r.status, p).toBe(200);
      expect(r.headers.get("Cache-Control"), p).toBe("private, max-age=60");
      expect(r.headers.get("Vary"), p).toContain("Cookie");
    }
    const signedIn = await call("GET", "/lb/time-60", a.h);
    expect(signedIn.headers.get("Cache-Control")).toBe("private, no-store");
    expect((await call("DELETE", "/lb/me", a.h)).status).toBe(200);
    expect((await (await call("GET", "/lb/time-60", anonHeaders())).json<any>()).entries).toHaveLength(0);
  });
});
